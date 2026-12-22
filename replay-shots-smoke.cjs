const {setupMap}=require('./match-fixture.cjs')
// Kill Cam and the match highlight must show the guns that were fired. Use
// the real triggers, the real bots and the real render passes.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
import {SMOKE_GRENADE} from './kit.js'
let drawn
window.setupShots=()=>{
 const draw=renderer.render.bind(renderer),root=scene.getObjectByName('Replay shots')
 renderer.render=(world,camera)=>{
   if(world===scene&&root.visible){
     drawn??={flash:0,smoke:0,bullets:0,sparks:0,cloud:0,lit:0,gun:0,frames:0}
     drawn.frames++
     const seen=name=>root.children.filter(o=>o.name===name&&o.visible&&o.material.opacity>0).length
     drawn.flash=Math.max(drawn.flash,seen('Replay flash'));drawn.smoke=Math.max(drawn.smoke,seen('Replay smoke'))
     for(const name of ['bullets','sparks'])drawn[name]=Math.max(drawn[name],root.getObjectByName('Replay '+name).count)
     const clouds=root.getObjectByName('Gadget effects').children.filter(o=>o.isGroup&&o.visible&&o.children[0].material.opacity>.2)
     drawn.cloud=Math.max(drawn.cloud,clouds.length);drawn.lit=Math.max(drawn.lit,effects.lights.burst.w)
   }
   if(world===hands&&drawn&&!$('killcam').hidden)drawn.gun+=models.some(m=>m.root.visible&&m.flash.visible)
   draw(world,camera)
 }
}
const leaked=()=>{
 const root=scene.getObjectByName('Replay shots');let n=+root.visible
 root.traverse(o=>{if(o.isSprite&&o.visible&&o.parent.visible||o.isInstancedMesh&&o.count)n++})
 return n
}
const quiet=()=>{for(const a of actors){a.cd=99;a.guard=0}player.cd=0}
window.duel=()=>{
 start([0,1],1,false,'BRIXTON');quiet()
 for(const a of actors)if(a!==player&&a!==actors[5])Object.assign(a,{x:10,z:-50})
}
// Hold two people on an open street and keep the clock moving.
const hold=(n,extra)=>{
 const foe=actors[5]
 for(let i=0;i<n;i++){
   Object.assign(player,{x:0,y:0,z:12,guard:0});yaw=0;pitch=0
   Object.assign(foe,{x:0,y:0,z:0,avx:0,avz:0,route:null});if(!foe.dead)foe.hp=Math.max(foe.hp,100)
   extra?.(i,foe);simulate(.01)
 }
}
window.botKill=()=>{
 duel();const foe=actors[5];foe.char.a.rotation.y=0
 for(let i=0;i<3000&&!player.dead;i++)hold(1,()=>{foe.cd=Math.min(foe.cd,.4);if(i<150)player.hp=100})
 return {dead:!!player.dead,killer:lastKiller===foe}
}
window.knifeKill=()=>{duel();hold(200);damage(actors[5],player,100)}
window.smokeKill=()=>{duel();hold(60);gadgets.activate(SMOKE_GRENADE,actors,Math.PI,0,time,actors[5]);hold(240);damage(actors[5],player,100)}
window.watch=(n,dt=.01)=>{
 drawn=null;const before=JSON.stringify([scores,actors.map(a=>a.stats)]),light=effects.lights.burst
 for(let i=0;i<n&&player.dead;i++){quiet();simulate(dt);const w=light.w;tick(0);if(light.w!==w)throw Error('live light changed')}
 return {drawn,leaked:leaked(),same:before===JSON.stringify([scores,actors.map(a=>a.stats)])}
}
window.playerKill=()=>{
 duel();const foe=actors[5];hold(200)
 scores[0]=series.target-1
 for(let i=0;i<500&&!foe.dead;i++){hold(1);if(player.cd<=0){foe.hp=20;shoot()}}
 if(!foe.dead)throw Error('player never hit')
 tick(.01);for(let i=0;closing&&i<90;i++)tick(.02)
}
window.leakedShots=leaked
window.lastDrawn=()=>{const d=drawn;drawn=null;return d}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'replay-shots-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace(/^requestAnimationFrame\(frame\)$/m,'')+`
       window.live=()=>{state='playing'}
       window.film=dt=>{if(state!=='finale')throw Error(state);return lastMatch.show.draw(dt)}
       window.endFilm=()=>{while(!lastMatch.show.advance());results()}`}))
   }
 }]})).outputFiles[0].text
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const page=await browser.newPage({viewport:{width:640,height:360}})
   const errors=[]
   page.setDefaultTimeout(120000)
   page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
   await page.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{}})
   await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'}))
   await page.goto('http://localhost:3000/index.html')
   await page.click('#play')
   await setupMap(page,0,1)
   await page.locator('.stop').nth(1).click()
   await page.click('#depart');await page.click('#deploy')
   await page.waitForSelector('#hud:not([hidden])')
   await page.evaluate(()=>setupShots())

   assert.deepEqual(await page.evaluate(()=>botKill()),{dead:true,killer:true})
   let {drawn,leaked,same}=await page.evaluate(()=>watch(700))
   assert.ok(drawn.frames>100&&drawn.bullets&&drawn.smoke&&drawn.lit>1,'Kill Cam gunfire '+JSON.stringify(drawn))
   // Seen from behind the shoulder, the flash is on the gun in the picture.
   assert.ok(drawn.flash>0&&drawn.gun===0,'the attacker\'s gun must flash in the picture '+JSON.stringify(drawn))
   assert.equal(leaked,0);assert.ok(same)

   await page.evaluate(()=>knifeKill());({drawn,leaked}=await page.evaluate(()=>watch(700)))
   assert.deepEqual([drawn.bullets,drawn.flash,drawn.smoke,drawn.gun,leaked],[0,0,0,0,0],'no gunfire without a gun')

   await page.evaluate(()=>smokeKill());({drawn,leaked}=await page.evaluate(()=>watch(700)))
   assert.ok(drawn.cloud>0,'smoke grenade missing');assert.equal(leaked,0)

   await page.evaluate(()=>{live();playerKill()})
   await page.evaluate(()=>{film(5.79);film(.02);lastDrawn()})
   const seen=await page.evaluate(()=>{for(let i=0;i<260;i++)film(.02);return lastDrawn()})
   assert.ok(seen.flash&&seen.smoke&&seen.bullets&&seen.lit>1,'highlight gunfire '+JSON.stringify(seen))
   await page.evaluate(()=>endFilm())
   assert.equal(await page.evaluate(()=>leakedShots()),0)
   assert.deepEqual(errors,[])
   console.log('Replayed bullets, muzzle flash, smoke, impacts, grenade clouds and cleanup passed')
 }finally{await browser.close()}
})()
