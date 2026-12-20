const {setupMap,launch}=require('./match-fixture.cjs')
// Run real match input and rendering with a deterministic clock and still bots.
const fs=require('node:fs'),assert=require('node:assert/strict')
const esbuild=require('esbuild'),{chromium}=require('playwright')
const fixture=`
window.placeRival=(d,x=0)=>{
 const a=actors[5]
 Object.assign(a,{x,y:0,z:player.z-d,hp:100,dead:0,guard:0,duck:0})
 a.char.a.visible=true
 a.char.a.position.set(x,0,a.z)
 a.char.a.rotation.y=0
}
window.prepare=(team)=>{
 if(team!=null)start([team,(team+1)%factions.length],3)
 settings.cinema=false
 settings.blood=false
 settings.quality=100
 Object.assign(player,{x:0,z:44,y:0})
 for(const a of actors.slice(1)){
   a.char.a.visible=false;a.marker.visible=false
   a.x=a.team===1?11:-11;a.z=24;a.cd=99
 }
 placeRival(8)
 if(!sight(player,actors[5]))throw Error('Blocked fixture')
 yaw=pitch=0
}
window.stepWeapon=(frames,fire,draw)=>{
 keys.fire=fire
 for(let i=0;i<frames;i++)simulate(.01)
 if(draw)tick(0)
 else updateHud()
 gun.root.updateMatrixWorld(true)
 gun.root.traverse(o=>{
   if(!o.matrixWorld.elements.every(Number.isFinite))throw Error('Invalid pose at '+slot)
 })
 return {slot,rounds,reload,aim,run,hp:actors[5].hp,points:scores[0],flash:gun.flash.visible,
   left:gun.sleeves.left.matrixWorld.toArray(),right:gun.sleeves.right.matrixWorld.toArray(),
   model:gun.weapon.matrixWorld.toArray()}
}
window.blockPath=()=>blockers.push({x:0,z:41,w:5,d:1,h:6})
window.unblockPath=()=>blockers.pop()
window.cycleItem=n=>{cycleSlot(n);return slot}
// Switch just the test primary between firing sequences, like a shop replacement.
window.setPrimary=id=>{loadout[0]=id}
window.aimItem=on=>{keys.aim=on}
window.faceTeaHouse=()=>{player.x=5;player.z=0;yaw=-pi/2;pitch=0}
window.panes=()=>props.pieces.filter(p=>p.kind==='glass'&&p.cool).length
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'specials-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace('else bot(a,dt)','')+fixture}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace('requestAnimationFrame(frame)\n','window.inGame=()=>state==="playing"\n')}))
   }
 }]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const errors=[]
   const p=await browser.newPage({viewport:{width:1366,height:768}})
   p.setDefaultTimeout(90000)
   p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
   await p.addInitScript(()=>{
     HTMLElement.prototype.requestPointerLock=()=>{}
     localStorage.setItem('gangs-of-london.armoury.v1',JSON.stringify({cash:0,owned:['SKORPION','SAWN-OFF','CROSSBOW']}))
   })
   await p.route('**/index.html',r=>r.fulfill({body:html,contentType:'text/html'}))
   await p.goto('http://localhost:3000/index.html')
   await p.click('#play')
   const crewCount=await p.locator('.team').count()
   assert.equal(crewCount,10)
   await setupMap(p,3,1)
   await p.locator('.stop').nth(3).click()
   await launch(p)
   await p.waitForFunction(()=>window.inGame?.())
   await p.evaluate(()=>prepare())
   const step=(frames=0,fire=false,draw=false)=>p.evaluate(args=>stepWeapon(...args),[frames,fire,draw])
   const shot=async name=>{
     if(process.env.SNAPSHOTS)await p.screenshot({path:process.env.SNAPSHOTS+'/'+name+'.jpg',quality:95})
   }
   const names=['skorpion','sawn-off','crossbow']
   const pick=async i=>{
     await p.evaluate(i=>setPrimary(10+i),i)
     await p.keyboard.press('Digit1')
     const draw=await step(4)
     assert.equal(draw.slot,i+10)
     const rest=await step(34)
     assert.notDeepEqual(rest.model,draw.model)
     assert.equal(await p.innerText('#fire'),'FIRE')
     assert.equal(await p.getAttribute('#hud','data-slot'),String(i+10))
     return rest
   }
   assert.equal(await p.evaluate(()=>cycleItem(-1)),1)
   assert.equal(await p.evaluate(()=>cycleItem(1)),0)
   for(let i=0;i<3;i++){
     const rest=await pick(i)
     assert.equal(rest.rounds,[24,2,1][i])
     const still=await step(70,false,true)
     await shot(names[i])
     assert.deepEqual(still.left,rest.left)
     assert.deepEqual(still.right,rest.right)
     await p.evaluate(()=>aimItem(true))
     const aimed=await step(50)
     assert.ok(aimed.aim>.98)
     assert.notDeepEqual(aimed.model,rest.model)
     await p.evaluate(()=>aimItem(false))
     await step(80)
   }
   console.log('Rendered three distinct draw, steady idle and aim poses in Chinatown')
   await pick(0)
   let s=await step(1,true)
   assert.equal(s.rounds,23)
   assert.equal(s.hp,74)
   assert.ok(s.flash)
   s=await step(16,true)
   assert.equal(s.rounds,21)
   assert.equal(s.hp,22)
   await p.keyboard.press('r')
   s=await step(56,false,true)
   assert.ok(s.reload>0)
   await shot('skorpion-load')
   await pick(1)
   s=await pick(0)
   assert.equal(s.rounds,21)
   assert.equal(s.reload,0)
   await p.keyboard.press('r')
   assert.equal((await step(130)).rounds,24)
   console.log('Rapid fire, manual reload and interruption preserved the correct count')
   const twin=await pick(1)
   await p.evaluate(()=>placeRival(1.5))
   s=await step(1,true)
   assert.equal(s.rounds,1)
   assert.equal(s.points,1)
   assert.ok(s.flash)
   await step(45)
   s=await step(1,true)
   assert.ok(s.reload>0&&s.rounds===0)
   s=await step(71,false,true)
   assert.notDeepEqual(twin.left,s.left)
   await shot('sawn-off-load')
   await pick(0)
   await step(170)
   s=await pick(1)
   assert.ok(s.reload>0&&s.rounds===0)
   assert.equal((await step(152)).rounds,2)
   console.log('Sawn-off, grouped scoring and interrupted automatic reload passed')
   await p.evaluate(()=>placeRival(11))
   const bow=await pick(2)
   s=await step(1,true)
   assert.ok(s.reload>0&&!s.flash&&s.rounds===0&&s.hp===100)
   await p.keyboard.press('Digit2')
   assert.equal((await step(9)).hp,100)
   s=await step(2)
   assert.equal(s.points,2)
   assert.equal(s.hp,0)
   await p.evaluate(()=>{placeRival(8);blockPath()})
   await pick(2)
   await step(145)
   await step(1,true)
   s=await step(60,false,true)
   assert.notDeepEqual(bow.left,s.left)
   await shot('crossbow-load')
   assert.equal(s.hp,100)
   await p.evaluate(()=>unblockPath())
   assert.equal((await step(85)).rounds,1)
   await step(1,true)
   await p.evaluate(()=>placeRival(8,3))
   assert.equal((await step(22)).points,2)
   await step(145)
   await p.evaluate(()=>placeRival(8))
   await step(1,true)
   await p.evaluate(()=>prepare(0))
   assert.equal((await step(90)).points,0)
   console.log('Delayed impact, slot swap, cover, moving rivals and rematch cleanup passed')
   await p.evaluate(()=>faceTeaHouse())
   await pick(2)
   await step(1,true)
   assert.equal(await p.evaluate(()=>panes()),0)
   await step(12)
   assert.equal(await p.evaluate(()=>panes()),1)
   for(let crew=0;crew<crewCount;crew++){
     await p.evaluate(i=>prepare(i),crew)
     for(let i=0;i<3;i++){
       const idle=await pick(i)
       if(process.env.SNAPSHOTS&&crew===[1,2,5][i]){
         await step(20,false,true);await shot(names[i]+"-crew")
       }
       await step(1,true)
       await p.keyboard.press('r')
       const load=await step(65)
       assert.ok(load.reload>0)
       assert.notDeepEqual(idle.left,load.left)
       assert.notDeepEqual(idle.right,load.right)
       assert.equal((await step(185)).rounds,idle.rounds)
     }
   }
   for(let i=0;i<3;i++){
     await p.evaluate(()=>prepare(3))
     const idle=await pick(i)
     await p.keyboard.down('ShiftLeft')
     await p.keyboard.down('w')
     const sprint=await step(45)
     assert.ok(sprint.run>.9)
     assert.notDeepEqual(sprint.left,idle.left)
     await p.keyboard.up('w')
     await p.keyboard.up('ShiftLeft')
     assert.ok((await step(110)).run<.001)
   }
   console.log('Glazing, sprint poses and return to rest passed')
   await p.setViewportSize({width:390,height:844})
   await p.evaluate(()=>{prepare(5);document.getElementById('touch').hidden=false})
   await step(1,false,true)
   for(let i=0;i<3;i++){
     const s=await pick(i)
     assert.equal(s.slot,10+i)
     await step(10,false,true)
     await shot(names[i]+'-portrait')
   }
   assert.deepEqual(errors,[])
   console.log('All ten crew finishes, animated arms, refills and portrait rendering passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
