const {lineup}=require('./match-fixture.cjs')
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
window.rematch=(next=false)=>{
 if(next)series.record([1,0])
 start([0,1],3,false,'Chinatown',{rounds:3,target:20,kills:false},next,null,loadout)
 setupItems()
}
window.blockPath=()=>blockers.push({x:0,z:41,w:5,d:1,h:6})
window.unblockPath=()=>blockers.pop()
window.cycleItem=n=>{cycleSlot(n);return slot}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'gadget-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace('else bot(a,dt)','else if(!fixed||a.stunUntil>time)bot(a,dt)')+fixture}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace('requestAnimationFrame(frame)\n','window.inGame=()=>state==="playing"\n')}))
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
   await p.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{}})
   await p.route('**/index.html',r=>r.fulfill({body:html,contentType:'text/html'}))
   await p.goto('http://localhost:3000/index.html')
   const map=async()=>{
     await p.click('#play')
     await lineup(p,0,1)
   }
   const start=async()=>{
     await p.click('#deploy')
     await p.waitForFunction(()=>window.inGame?.())
     await p.evaluate(()=>setupItems())
   }
   const step=(frames=0,fire=false,draw=false)=>p.evaluate(args=>stepItem(...args),[frames,fire,draw])
   const shot=async name=>{
     if(process.env.SNAPSHOTS)await p.screenshot({path:process.env.SNAPSHOTS+'/gadget-'+name+'.jpg',quality:94})
   }
   const choose=id=>p.click('[data-item="'+id+'"]')
   const quit=async()=>{await p.keyboard.press('p');await p.click('#quit')}
   async function prepare(primary,orb){
     await quit();await map();await choose(primary);await choose(orb);await start()
   }
   async function toss(){
     await p.keyboard.press('Digit3')
     return step(1)
   }
   async function zap(id){
     await prepare(id,6)
     assert.equal((await step(31,false,true)).slot,id)
     assert.equal(await p.innerText('#fire'),'ZAP')
     assert.ok(await p.isHidden('#aim')&&await p.isHidden('#reload'))
     await shot(id)
   }
   const stack=async (i,n,s,capacity=3)=>{
     assert.equal(s.slot,i)
     assert.equal(s.rounds,n)
     assert.equal(s.charges[i-5],n)
     assert.equal(await p.textContent('#rounds'),String(n))
     assert.equal(await p.textContent('#capacity'),'/ '+capacity)
     assert.ok(Math.abs(await p.locator('#ticks i').evaluate(el=>parseFloat(el.style.width))-100*n/capacity)<.01)
     const button=p.locator('#kit button').nth(i)
     assert.equal(await button.getAttribute('aria-label'),s.state+' · Throw · '+n+' left')
     assert.equal(await button.locator('small').innerText(),String(n))
     assert.equal(await button.evaluate(b=>b.classList.contains('spent')),n===0)
   }
   // Each life carries exactly one grenade type. Exercise every choice,
   // both inputs, returning to the previous weapon and the series boundary.
   const counts=()=>p.locator('#kit small:visible').allTextContents()
   for(const id of [6,5,7]){
     await map()
     const full=id===6?2:1
     await choose(id)
     assert.equal(await p.getAttribute('[data-item="'+id+'"]','aria-pressed'),'true')
     await start()
     const supply=[String(full)]
     assert.deepEqual(await counts(),supply)
     assert.equal(await p.locator('#kit button:visible').count(),4)
     await p.keyboard.press('Digit'+(id===5?8:6))
     assert.equal((await step(1)).slot,0)
     for(let left=full-1;left>=0;left--){
       if(left===full-1)await p.locator('#kit button').nth(id).evaluate(el=>el.click())
       else await p.keyboard.press('Digit3')
       await stack(id,left,await step(1,false,true),full)
       assert.equal(await p.innerText('#fire'),'THROW')
       assert.ok(await p.isHidden('#aim')&&await p.isHidden('#reload'))
       await shot(id)
       assert.equal((await step(80)).slot,0)
     }
     assert.equal((await toss()).slot,0)
     assert.equal(await p.evaluate(()=>cycleItem(-1)),1)
     await step(720)
     await p.evaluate(()=>resetItems())
     assert.deepEqual(await counts(),supply)
     await toss()
     await p.evaluate(()=>rematch())
     assert.deepEqual(await counts(),supply)
     await quit()
   }
   await p.evaluate(()=>localStorage.setItem('gangs-of-london.armoury.v1',JSON.stringify({cash:15,owned:['STUN GRENADE','GRENADE','SMOKE GRENADE','STUN GUN','TASER']})))
   await p.reload()
   await map()
   assert.equal(await p.getAttribute('[data-item="7"]','aria-pressed'),'true')
   for(const id of [5,6,7])assert.equal(await p.textContent('[data-item="'+id+'"] small'),'×3')
   await choose(5)
   await start()
   const full=[3,3,3,1,1]
   assert.deepEqual((await step()).charges,full)
   console.log('Exclusive supplies, HUD, key and touch throws, respawn, saved choice and upgrades passed')
   await stack(5,2,await toss())
   let s=await step(87,false,true)
   assert.equal(s.slot,0)
   assert.deepEqual(await counts(),['2'])
   assert.ok(s.stun&&s.hp===100&&s.friend===100)
   await shot('stunned')
   const held=await step(95)
   assert.ok(held.stun&&held.z===s.z&&held.x===s.x)
   assert.ok(!(await step(170)).stun)
   await p.keyboard.press('Digit5')
   await stack(5,1,await toss())
   await step(10)
   await stack(5,1,await toss()) // Still cooling down.
   await step(46)
   await stack(5,0,await toss())
   assert.ok((await step(18)).stun,'A second launch displaced the first one')
   assert.equal((await step(80)).slot,4)
   assert.equal((await toss()).slot,4)
   assert.equal(await p.evaluate(()=>cycleItem(1)),0)
   assert.equal(await p.evaluate(()=>cycleItem(-1)),1)
   assert.equal(await p.evaluate(()=>cycleItem(-1)),0)
   console.log('Stun, partial stacks, overlapping throws, cooldown, return and depletion passed')
   await prepare(0,7)
   await stack(7,2,await toss())
   s=await step(125,false,true)
   assert.equal(s.slot,0)
   assert.ok(!s.visible)
   await shot('smoke')
   assert.ok((await step(700)).visible)
   await zap(8)
   assert.ok(!(await step(1,true)).stun)
   await p.keyboard.press('r')
   assert.equal((await step(20)).reload,0)
   await p.evaluate(()=>setDistance(1.9))
   await step(255)
   s=await step(8,true,true)
   assert.ok(s.stun&&s.rounds===0)
   await shot('touch')
   await p.evaluate(()=>setDistance(8))
   await zap(9)
   await p.evaluate(()=>blockPath())
   assert.ok(!(await step(1,true)).stun)
   await p.evaluate(()=>unblockPath())
   await p.keyboard.press('Digit2')
   await step(130)
   await p.keyboard.press('Digit1')
   await step(31)
   assert.equal((await step(1,true)).rounds,0)
   await step(400)
   s=await step(7,true,true)
   assert.ok(s.stun&&s.rounds===0&&s.hp===100)
   await shot('pulse')
   s=await step(530,true)
   assert.ok(!s.stun&&s.rounds===1,'Holding fire should not repeat pulses')
   console.log('Smoke expiry, both electric effects, walls, trigger release and recharge passed')
   await prepare(0,6)
   await stack(6,2,await toss())
   s=await step(86,false,true)
   await shot('burst')
   assert.equal(s.points,1)
   assert.equal(s.friend,100)
   assert.deepEqual(s.charges,[3,2,3,1,1])
   for(const i of [6,7]){
     if(i===7)await prepare(0,7)
     for(let left=i===6?1:2;left>=0;left--){
       await stack(i,left,await toss())
       assert.equal((await step(90)).slot,0)
     }
     assert.equal((await step()).charges[i-5],0)
   }
   await step(700)
   await p.evaluate(()=>resetItems())
   assert.deepEqual((await step()).charges,full)
   await toss();await step(121)
   await p.evaluate(()=>rematch())
   s=await step(1,false,true)
   assert.ok(s.visible&&s.points===0&&s.slot===0)
   assert.deepEqual(s.charges,full)
   await stack(7,2,await toss())
   await p.evaluate(()=>rematch(true))
   assert.deepEqual((await step()).charges,full)
   assert.deepEqual(await counts(),['3'])
   assert.deepEqual(errors,[])
   console.log('Area score, ally immunity, refill, match cleanup and rendered models passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
