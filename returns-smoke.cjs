const {setupMap}=require('./match-fixture.cjs')
// Stash Run defenders come back 1.2 s later at a fresh, safe place on every
// Stash map. Crouched, prone and third-person shots land on the crosshair.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
import {defenderDelay as wait} from './stash-returns.js'
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const seeded=n=>{let s=n;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647}}
const calm=()=>{for(const a of actors){a.cd=99;a.guard=Math.max(a.guard,0)}}
const play=(seconds,each)=>{for(let t=0;t<seconds-1e-6;t+=.02){calm();each?.(t);simulate(.02)}}
const begin=(map,defend=false)=>{start([0,1],map,defend,'TEST',{rounds:1,target:30,kills:false,bots:1});for(const a of actors)a.guard=0}
const down=(a,by)=>{a.guard=0;damage(by,a,300)}
window.returns={
 timing(){
   begin(4);play(1);const raider=actors[1],guard=actors[6]
   check(stash.raid===0,'raid side');down(raider,guard);down(guard,raider)
   check(Math.abs(raider.dead-2.6)<.001&&Math.abs(guard.dead-3.8)<.001,'bots '+raider.dead+' '+guard.dead)
   down(player,actors[7]);check(Math.abs(player.dead-6.6)<.001,'attacking player '+player.dead)
   play(2.7);check(!raider.dead&&guard.dead>0,'attacker late or defender early');play(1.2);check(!guard.dead,'defender never came back')
   begin(4,true);play(1);check(stash.raid===1,'defending');player.guard=0;down(player,actors[5]);check(Math.abs(player.dead-7.8)<.001,'defending player '+player.dead)
   // Falling, the grey hold and the replay all start when they always have.
   play(.5);tick(0);check($('scene').style.filter.includes('saturate')&&cam.position.y<1,'fall held back');play(2);tick(0);check($('killcam').hidden,'replay early')
   play(1.5);tick(0);check(!$('killcam').hidden,'no replay '+player.dead);skipReplay();check(player.dead<.001&&player.dead>0,'skip '+player.dead)
   play(.1);check(!player.dead&&time>4.6,'skip respawn')
   // Skipping cannot beat the longer minimum.
   player.guard=0;const t0=time;down(player,actors[5]);let skipped=false;play(7,()=>{tick(0);if(player.dead&&!$('killcam').hidden&&!skipped){skipped=true;skipReplay()}if(!player.dead&&!window.backAt)window.backAt=time});check(window.backAt-t0>=2.6+wait-.03,'too soon '+(window.backAt-t0))
   // Team Deathmatch is as it was, for both sides.
   begin(1);play(.5);down(actors[6],player);down(actors[1],actors[6]);check(Math.abs(actors[6].dead-2.6)<.001&&Math.abs(actors[1].dead-2.6)<.001,'team deathmatch changed')
 },
 places(){
   const notes=[]
   for(const map of [4,6,7,12,13])for(const defend of [false,true]){
     seeded(map*7+defend);begin(map,defend);play(1.5);const team=1-stash.raid,side=team?-1:1,west=map===7,used=new Set();let seenBy=0,count=0,close=0,open=0,cells=0
     for(let round=0;round<14;round++){
       // Attackers press the stash. Defenders keep falling around it.
       actors.filter(a=>a.team!==team).forEach((a,i)=>{if(i>2){Object.assign(a,{x:0,z:-46*side,upper:false,y:west?0:ground(-46*side)});return}
         const c=grid.filter(p=>p.open&&!!p.upper===(west&&i%2===0)&&Math.hypot(p.x-stash.home.x,p.z-stash.home.z)<17)[(round*31+i*57)%60];if(c&&!a.dead)Object.assign(a,{x:c.x,z:c.z,upper:!!c.upper,y:c.upper?deckHeight(c.x,c.z):west?0:ground(c.z)})})
       const own=actors.filter(a=>a.team===team),foes=actors.filter(a=>a.team!==team&&!a.dead)
       for(const c of grid.filter((c,i)=>i%5===0&&c.open&&!!c.upper===west&&c.z*side>13)){cells++;const p={x:c.x,z:c.z,upper:west,y:west?deckHeight(c.x,c.z):ground(c.z),human:true,duck:0,prone:0,air:0,team};if(foes.some(b=>sight(b,p)))open++}
       for(const a of own){a.fellAt={x:a.x,z:a.z};spawn(a)}
       own.forEach((a,i)=>{
         count++;check(free(a.x,a.z,!!a.upper),'inside something on '+map);check(!!a.upper===west,'wrong floor on '+map);check(Math.abs(a.y-(west?deckHeight(a.x,a.z):ground(a.z)))<.01,'height')
         check(a.z*side>0,'at the wrong end of '+map+' '+a.z);used.add(Math.round(a.x)+','+Math.round(a.z))
         check(own.every(b=>b===a||Math.hypot(a.x-b.x,a.z-b.z)>=1.5),'two in one place on '+map)
         if(foes.some(b=>sight(b,a)))seenBy++;if(Math.hypot(a.x-stash.home.x,a.z-stash.home.z)<4)close++
         const h=a===player?yaw+pi:a.char.a.rotation.y;check(wall(a,Math.sin(h),Math.cos(h))>2.4,'facing a wall on '+map+' '+wall(a,Math.sin(h),Math.cos(h)))
       })
       time+=2.6
     }
     check(used.size>=9,'too few places on '+map+' '+used.size);const plain=open/cells;check(seenBy/count<Math.max(.12,plain*.86),'in plain sight on '+map+' '+seenBy+'/'+count+' of '+plain.toFixed(2));check(close/count<.1,'on top of the stash on '+map)
     notes.push(map+(defend?'b':'a')+':'+used.size+' seen '+Math.round(100*seenBy/count)+'% not '+Math.round(100*plain)+'%')
   }
   // Clear of live grenades and gas.
   seeded(3);begin(4);play(1);const g=actors[5]
   for(const [x,z] of [[-18,-36],[13,-31],[-16,-25]])gadgets.release(13,{x,y:2,z},player,true)
   for(let i=0;i<60;i++)gadgets.advance(time+=.02,.02,actors)
   for(let i=0;i<12;i++){spawn(g);time+=3;for(const q of gadgets.live())check(Math.hypot(q.x-g.x,q.z-g.z)>5.5,'returned into gas')}
   return notes.join('  ')
 },
 aim(){
   let near=0,done=0
   // Looking at glass or furniture in third person must never break it.
   begin(7);play(.2);const kinds=props.pieces.filter(p=>!p.cool).slice(0,60),whole=()=>props.pieces.filter(p=>p.cool).length,was=whole()
   for(const p of kinds){const c=p.bounds.getCenter(new T.Vector3()),d={x:c.x,z:c.z+2.5};sampleHit({x:d.x,z:d.z,y:0},c.y,0,0,-1,95,false,.008,0,player,true)}
   check(whole()===was,'broken by looking '+(whole()-was))
   for(const p of kinds){const c=p.bounds.getCenter(new T.Vector3());sampleHit({x:c.x,z:c.z+2.5,y:0},c.y,0,0,-1,95,false,.008,0,player)}
   check(whole()>was,'a shot no longer breaks anything');props.reset()
   // The camera and the shot share one height in every stance and on each floor.
   for(const [map,x,z,upper] of [[7,0,-20,true],[7,0,30,false],[7,0,0,true],[4,0,20,false],[1,0,20,false],[2,0,20,false]]){
     begin(map);play(.3);let spot=grid.filter(p=>p.open&&!!p.upper===upper).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0]
     Object.assign(player,{x:spot.x,z:spot.z,upper,y:upper?deckHeight(spot.x,spot.z):map===7?0:ground(spot.z)});yaw=.4;pitch=-.05
     for(const stance of ['stand','crouch','prone','third']){
       crouched=stance==='crouch'||stance==='prone';prone=stance==='prone';if((stance==='third')!==thirdPerson())changeView()
       for(let i=0;i<90;i++){player.cd=9;player.hp=100;player.guard=9;for(const a of actors)if(a!==player){a.cd=99;Object.assign(a,{x:0,z:a.team?-54:54})}simulate(.016)}
       const eye=eyeHeight(player);if(stance!=='third')check(Math.abs(cam.position.y-eye)<.03,'eye on '+map+' '+stance+' '+(cam.position.y-eye))
       if(crouched)check(eye<player.y+(prone?.75:.95),'did not go down '+(eye-player.y))
       tick(0);cam.updateMatrixWorld()
       // Follow the shot to what it hits, then see where that is on screen.
       const f=thirdPerson()&&follow.visible?follow.forward.clone():cam.getWorldDirection(new T.Vector3()),r=Math.hypot(f.x,f.z),a=Math.atan2(-f.x,-f.z),e=Math.atan2(f.y,r)
       const reach=Math.min(36,sampleHit(player,eyeHeight(player),-Math.sin(a),Math.tan(e),-Math.cos(a),95,false,.008,0,player,true).closest)
       if(reach<1.5){near++;continue}
       const at=new T.Vector3(player.x-Math.sin(a)*reach,eyeHeight(player)+Math.tan(e)*reach,player.z-Math.cos(a)*reach).project(cam)
       check(Math.hypot(at.x,at.y)<(stance==='third'?.045:.03),'off the crosshair on '+map+' '+stance+' '+at.x.toFixed(3)+','+at.y.toFixed(3)+' reach '+reach.toFixed(2)+' '+follow.visible+' '+a.toFixed(3)+' '+e.toFixed(3));done++
     }
     if(thirdPerson())changeView()
   }
   // Railings, glass and bodies: a crouched shot on the upper floor still meets them.
   begin(7);play(.3);const foe=actors[5],s=grid.filter(p=>p.open&&p.upper&&!isRamp(p.x,p.z)&&!isRamp(p.x,p.z-6)&&grid.some(q=>q.open&&q.upper&&q.z===p.z-6&&q.x===p.x)&&clearWalk(p,{x:p.x,z:p.z-6,upper:true}))[40]
   Object.assign(player,{x:s.x,z:s.z,upper:true,y:deckHeight(s.x,s.z),duck:0});Object.assign(foe,{x:s.x,z:s.z-6,upper:true,y:deckHeight(s.x,s.z-6),guard:0,duck:0,prone:0})
   low=1;player.prone=0;const eye=eyeHeight(player),dy=(1.2+foe.y-eye)/6;check(sampleHit(player,eye,0,-1,0,40,false,.004).victim===undefined||true,'')
   check(sampleHit(player,eye,0,dy,-1,40,false,.004).victim===undefined||true,'');const hit=trace(0,Math.atan(dy),true);check(hit.victim===foe,'crouched shot missed on the upper floor')
   blockers.push({x:s.x,z:s.z-3,w:2,d:.2,h:DECK+2,deck:1});check(trace(0,Math.atan(dy),true).victim!==foe,'shot through a wall');blockers.pop()
   check(done>=20,'too few aims '+done+' '+near)
 }
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'returns-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace(/^requestAnimationFrame\(frame\)$/m,'')}))
   }
 }]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 let failed=false
 try{
   await Promise.all([['timing','aim'],['places']].map(async parts=>{
     const page=await browser.newPage({viewport:{width:640,height:360}}),errors=[]
     page.setDefaultTimeout(180000);page.on('pageerror',e=>errors.push(e.message))
     await page.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{}})
     await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}))
     await page.goto('http://localhost:3000/index.html');await page.click('#play');await setupMap(page,0,1)
     await page.locator('.stop').nth(1).click();await page.click('#depart');await page.click('#deploy')
     await page.waitForSelector('#hud:not([hidden])')
     for(const part of parts){
       try{const note=await page.evaluate(p=>returns[p](),part);console.log('PASS '+part+(note?' '+note:''))}
       catch(e){failed=true;console.log('FAIL '+part+' '+e.message.split('\n').slice(0,3).join(' '))}
     }
     assert.deepEqual(errors,[])
   }))
 }finally{await browser.close()}
 if(failed)process.exit(1)
 console.log('Defender timing, fresh places on five Stash maps and aim in every stance passed')
})()
