// Exercise the actual hotkeys and game loop in a test-only bundle. Hold the
// other crew members in place to isolate the duration of each arcade effect.
const fs=require('node:fs'),assert=require('node:assert/strict')
const esbuild=require('esbuild'),{chromium}=require('playwright')
const fixture=`
let fixed=true
window.setupItems=()=>{
 settings.cinema=false
 settings.blood=false
 settings.quality=95
 const p=player,enemy=actors[5],mate=actors[1]
 Object.assign(p,{x:0,z:44,y:0})
 for(const a of actors.slice(1)){
   a.char.a.visible=false;a.marker.visible=false
   a.x=a.team===1?11:-11;a.z=24;a.cd=99
 }
 for(const [a,x] of [[enemy,0],[mate,2]]){
   Object.assign(a,{x,y:0,z:36,guard:0,duck:0,roaming:false})
   a.char.a.visible=true
   a.char.a.position.set(x,0,36)
   a.char.a.rotation.y=0
 }
 if(!sight(p,enemy))throw Error('Blocked fixture')
 yaw=pitch=0
}
window.setDistance=d=>{
 const a=actors[5]
 Object.assign(a,{x:player.x,z:player.z-d,duck:0,stunUntil:0})
 a.char.a.position.set(a.x,a.y,a.z)
}
window.stepItem=(frames,fire=false,draw=false)=>{
 keys.fire=fire
 for(let i=0;i<frames;i++)simulate(.01)
 if(draw)tick(0)
 else updateHud()
 const rival=actors[5]
 return {slot,rounds,reload,stun:rival.stunUntil>time,x:rival.x,z:rival.z,
   visible:sight(player,rival),hp:rival.hp,friend:actors[1].hp,
   points:scores[0],charges:ammo.slice(5,10),state:document.querySelector('#model').textContent}
}
window.resetItems=()=>{spawn(player);setupItems()}
window.rematch=()=>{start([0,1],3);setupItems()}
window.blockPath=()=>blockers.push({x:0,z:41,w:5,d:1,h:6})
window.unblockPath=()=>blockers.pop()
window.cycleItem=n=>{cycleSlot(n);return slot}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'gadget-test',setup(build){
     build.onLoad({filter:/[/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace('else bot(a,dt)','else if(!fixed||a.stunUntil>time)bot(a,dt)')+fixture}))
     build.onLoad({filter:/[/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace('requestAnimationFrame(frame)\n','window.inGame=()=>state==="playing"\n')}))
   }
 }]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const errors=[]
   const p=await browser.newPage({viewport:{width:1280,height:720}})
   p.setDefaultTimeout(90000)
   p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
   await p.addInitScript(()=>{
     HTMLElement.prototype.requestPointerLock=()=>{}
     localStorage.setItem('gangs-of-london.armoury.v1',JSON.stringify({cash:15,owned:['STUN GRENADE','GRENADE','SMOKE GRENADE','STUN GUN','TASER']}))
   })
   await p.route('**/index.html',r=>r.fulfill({body:html,contentType:'text/html'}))
   await p.goto('http://localhost:3000/index.html')
   await p.click('#play')
   await p.locator('.team').nth(0).click()
   await p.locator('.team').nth(1).click()
   await p.click('#depart')
   await p.waitForFunction(()=>window.inGame?.())
   await p.evaluate(()=>setupItems())
   const step=(frames=0,fire=false,draw=false)=>p.evaluate(args=>stepItem(...args),[frames,fire,draw])
   const shot=async name=>{
     if(process.env.SNAPSHOTS)await p.screenshot({path:process.env.SNAPSHOTS+'/gadget-'+name+'.jpg',quality:94})
   }
   const pick=async i=>{
     await p.keyboard.press('Digit'+(i+1)%10)
     const active=await step(31,false,true)
     assert.equal(active.slot,i)
     assert.equal(await p.innerText('#fire'),i<8?'THROW':'ZAP')
     assert.ok(await p.isHidden('#aim')&&await p.isHidden('#reload'))
     await shot(i)
   }
   assert.equal(await p.locator('#kit button').count(),13)
   await pick(5)
   await step(1,true)
   let s=await step(86,false,true)
   assert.ok(s.stun&&s.hp===100&&s.friend===100&&s.charges[0]===0&&s.slot===0)
   await shot('stunned')
   await p.keyboard.press('Digit6')
   assert.equal((await step(1)).slot,0)
   assert.equal(await p.evaluate(()=>cycleItem(-1)),9)
   assert.equal(await p.evaluate(()=>cycleItem(1)),0)
   const held=await step(95)
   assert.ok(held.stun&&held.z===s.z&&held.x===s.x)
   assert.ok(!(await step(170)).stun)
   console.log('Stun, automatic return, cooldown, wheel and depleted slot passed')
   await pick(7)
   await step(1,true)
   assert.ok(!(await step(125,false,true)).visible)
   await shot('smoke')
   assert.ok((await step(700)).visible)
   await pick(8)
   assert.ok(!(await step(1,true)).stun)
   await p.keyboard.press('r')
   assert.equal((await step(20)).reload,0)
   await p.evaluate(()=>setDistance(1.9))
   await step(255)
   s=await step(8,true,true)
   assert.ok(s.stun&&s.rounds===0)
   await shot('touch')
   await p.evaluate(()=>setDistance(8))
   await pick(9)
   await p.evaluate(()=>blockPath())
   assert.ok(!(await step(1,true)).stun)
   await p.evaluate(()=>unblockPath())
   await p.keyboard.press('Digit1')
   await step(130)
   await pick(9)
   assert.equal((await step(1,true)).rounds,0)
   await step(400)
   s=await step(7,true,true)
   assert.ok(s.stun&&s.rounds===0&&s.hp===100)
   await shot('pulse')
   s=await step(530,true)
   assert.ok(!s.stun&&s.rounds===1,'Holding fire should not repeat pulses')
   console.log('Smoke expiry, both electric effects, walls, trigger release and recharge passed')
   await pick(6)
   await step(1,true)
   s=await step(86,false,true)
   await shot('burst')
   assert.equal(s.points,1)
   assert.equal(s.friend,100)
   assert.deepEqual(s.charges,[0,0,0,1,1])
   await p.evaluate(()=>resetItems())
   assert.deepEqual((await step()).charges,[1,1,1,1,1])
   await pick(7)
   await step(1,true);await step(121)
   await p.evaluate(()=>rematch())
   s=await step(1,false,true)
   assert.ok(s.visible&&s.points===0&&s.slot===0)
   assert.deepEqual(s.charges,[1,1,1,1,1])
   assert.deepEqual(errors,[])
   console.log('Area score, ally immunity, refill, match cleanup and rendered models passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
