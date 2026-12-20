// Browser coverage for the street scene, controls and the shared Bossman's wallet.
// Freeze the clock in this bundle only so a software GPU can inspect each camera.
const {chromium}=require('playwright'),esbuild=require('esbuild'),fs=require('node:fs'),assert=require('node:assert/strict')
const cars=[['Vesper GTR',0],['Sabre R',1800],['Apex V12',3000],['Ion S',900]]
const money=n=>'£'+n.toLocaleString('en-GB')
const js=async()=> (await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
 name:'drive-test',setup(build){
   build.onLoad({filter:/[\\/]drive\.js$/},args=>({contents:"import {focusHit,shoulderOffset} from './on-foot.js';"+fs.readFileSync(args.path,'utf8').replace('const hud=drivingHUD',`
     window.driver=()=>({model,mode,camera,wet,speed:s.p.speed,alert:s.alert,done:s.done,selected:s.selected,earned:s.earned})
     window.street=()=>({foot:!!s.foot,phase:s.transfer?.phase,opening:s.transfer?.open,x:s.focus.x,z:s.focus.z,yaw:s.focus.yaw,car:[s.p.x,s.p.z],ammo:s.ammo,
       reload:s.foot?.reload,zoom:s.foot?.zoom,down:s.people.filter(q=>q.down>=0).length,flee:s.people.filter(q=>q.flee).length})
     window.framePerson=()=>{
       const f=s.foot
       const pool=s.people.filter(q=>q.x>11&&q.x<14&&q.z<f.z-3&&q.z>f.z-16).sort((a,b)=>b.z-a.z)
       for(const p of pool){
         const d=Math.hypot(p.x-f.x,p.z-f.z)
         f.yaw=f.facing=Math.atan2(p.x-f.x,f.z-p.z)-Math.asin(shoulderOffset(s)/d)
         f.pitch=Math.atan2(p.y+p.height*.59-f.y-1.44,d)
         if(focusHit(s).hit===p)return
       }
       throw Error('No pedestrian visible for test')
     }
     window.walkView=(x,z,yaw,pitch)=>Object.assign(s.foot,{x,z,yaw,facing:yaw,pitch})
     window.bikeView=()=>{
       for(const p of s.phones){
         if(!p.phone)continue
         Object.assign(s.ride,{x:p.x-1.4*Math.sign(p.x),z:p.z,speed:0})
         cruise(.025)
         if(s.snatchReady){window.step();return}
       }
       throw Error('No live phone available on the kerb')
     }
     // Repeat the opening junction, then stage a later pass in a clear
     // lane. Leave detection, timing and the pursuit to the simulation.
     window.openingPatrol=()=>Object.assign(s.cars[7],cityRun().s.cars[7])
     window.laterPatrol=()=>{
       s.driveGrace=0
       Object.assign(s.p,newDriver(),{speed:27})
       Object.assign(s.cars[7],{x:3,z:35,yaw:0,speed:10,cruise:10,index:0,
         path:[{x:3,z:100},{x:3,z:0},{x:3,z:-300}]})
     }
     window.park=()=>Object.assign(s.p,{...s.jobs[s.selected],speed:0,yaw:0})
     window.cruise=(seconds,throttle=0)=>{for(let i=0;i<seconds/step;i++)tick(step,{throttle,reverse:0,steer:0},carSpecs[model])}
     window.riverside=seconds=>{
       for(let i=0;i<seconds/step;i++)tick(step,{throttle:+(s.p.speed<11),reverse:0,steer:0},carSpecs[model])
       if(s.collisions||s.alert)throw Error('Obstructed river route')
       window.step()
     }
     const hud=drivingHUD`)}))
   build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
     .replace('requestAnimationFrame(frame);pollController','pollController')
     .replace('requestAnimationFrame(frame)\n','window.step=()=>frame(last+50)\nwindow.payMatch=payMatch\n')}))
 }
}]})).outputFiles[0].text
;(async()=>{
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+await js()+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   for(const mobile of [false,true]){
     const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1350,height:760},isMobile:mobile,hasTouch:mobile})
     page.setDefaultTimeout(100000)
     const errors=[]
     page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
     page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,470))}})
     await page.addInitScript(()=>{
       const controller={axes:[0,0,0,0],buttons:[],connected:true}
       Object.defineProperty(navigator,'getGamepads',{value:()=>[controller]})
       window.pad=i=>{controller.buttons=[];if(i!=null)controller.buttons[i]={pressed:true,value:1};step()}
     })
     const press=async i=>page.evaluate(i=>{pad(i);pad()},i)
     const tick=()=>page.evaluate(()=>step())
     const shot=async name=>{
       if(process.env.SNAPSHOTS)await page.screenshot({path:process.env.SNAPSHOTS+'/drive-'+name+(mobile?'-phone':'')+'.jpg',quality:95})
     }
     const click=s=>mobile?page.tap(s):page.click(s)
     const street=()=>page.evaluate(()=>street())
     const status=()=>page.evaluate(()=>driver())
     const depart=page.locator('#depart-drive'),purchase=page.locator('#garage-purchase[open]')
     async function garage(model,cash,action){
       const current=await status()
       assert.equal(current.mode,'garage')
       assert.equal(current.model,model)
       const [name,price]=cars[model]
       assert.equal(await page.textContent('#drive-title'),name)
       assert.equal(await page.textContent('#garage-cash'),money(cash))
       assert.ok(await purchase.isHidden())
       assert.equal(await depart.isDisabled(),action==='locked')
       const label=action==='drive'?'Drive':action==='locked'?money(price-cash)+' to go':'Unlock · '+money(price)
       assert.equal(await page.textContent('#garage-action'),label)
     }
     async function unlock(model,before,activate,cancel){
       const [name,price]=cars[model],after=before-price
       await garage(model,before,'unlock')
       await activate()
       assert.ok(await purchase.isVisible())
       assert.ok((await page.textContent('#garage-question')).includes(name))
       assert.equal(await page.textContent('#garage-before'),money(before))
       assert.ok((await page.textContent('#garage-cost')).includes(money(price)))
       assert.equal(await page.textContent('#garage-remaining'),money(after))
       assert.equal(await page.textContent('#garage-cash'),money(before))
       if(cancel){
         await shot('confirm')
         await cancel()
         await garage(model,before,'unlock')
         await activate()
         assert.ok(await purchase.isVisible())
       }
       if(mobile)await click('#garage-confirm')
       else await activate()
       await garage(model,after,'drive')
     }
     async function transition(enter){
       const begin=await street()
       assert.ok(Number.isFinite(begin.phase)&&begin.foot)
       assert.ok(await page.locator('#vehicle-toggle').isDisabled())
       assert.ok(await page.locator('#on-foot').isHidden())
       await page.evaluate(()=>{cruise(.68);step()})
       const mid=await street()
       assert.equal(mid.opening,1)
       assert.equal(mid.phase<begin.phase,enter)
       assert.deepEqual(mid.car,begin.car)
       await shot(enter?'boarding':'alighting')
       if(!enter){
         if(mobile)await click('#drive-pause')
         else await press(9)
         assert.equal((await status()).mode,'map')
         assert.ok(await page.locator('#garage-link').isDisabled())
         await tick()
         assert.equal((await street()).phase,mid.phase)
         if(mobile)await click('#resume-drive')
         else await press(9)
       }
       await page.evaluate(()=>{cruise(1.35);step()})
       const end=await street()
       assert.equal(end.phase,undefined)
       assert.equal(end.foot,!enter)
       assert.ok(await page.locator('#vehicle-toggle').isEnabled())
     }
     await page.route('**/index.html',r=>r.fulfill({body:html,contentType:'text/html'}))
     await page.goto('https://phil526.github.io/gangs-of-london/index.html')
     await page.evaluate(()=>document.fonts.ready)
     await shot('title')
     if(mobile)await click('#openWorld')
     else await press(2)
     await page.waitForSelector('#garage')
     await tick();await shot('garage')
     assert.equal(await page.locator('#drive-cars button').count(),4)
     await garage(0,0,'drive')
     if(mobile){
       await click('[data-car="3"]')
       await garage(3,0,'locked')
       await click('[data-car="0"]')
     }else{
       await page.keyboard.press('ArrowRight')
       await page.keyboard.press('Enter')
       await garage(1,0,'locked')
       await press(5);await press(0);await press(9)
       await garage(2,0,'locked')
       await press(4);await press(14)
     }
     await garage(0,0,'drive')
     // Take the two new starts with touch, controller and keyboard. Drive
     // continuously through both landmarks using the live traffic simulation.
     if(mobile)await click('#drive-start')
     else await press(2)
     assert.equal((await street()).z,408)
     if(!mobile){
       await page.keyboard.press('l')
       assert.equal((await street()).z,291)
     }
     await tick();await shot('river-garage')
     await click('#depart-drive');await tick()
     assert.equal((await status()).selected,-1)
     if(!mobile){
       await shot('approach')
       await page.evaluate(()=>riverside(4))
       assert.equal(await page.textContent('#street-name'),'Monument Underpass')
       await shot('underpass')
       await page.evaluate(()=>riverside(7.4))
     }
     assert.equal(await page.textContent('#street-name'),'London Bridge')
     await shot('london-bridge')
     await page.evaluate(()=>riverside(3.4))
     await shot('crossing')
     await page.evaluate(()=>{cruise(4);step()})
     await click('#vehicle-toggle')
     await page.evaluate(()=>{cruise(1.9);walkView(412.9,434,2.05,-.13);step()})
     assert.ok((await street()).foot)
     await shot('thames')
     if(mobile)await click('#mini')
     else await page.keyboard.press('m')
     await tick();await shot('river-map')
     await click('#drive-quit')
     console.log('River garage, London Bridge and Thames footway passed')
     // Earn the exact cost of these cars through the shared match wallet.
     await page.evaluate(mobile=>{
       for(let i=0;i<(mobile?2:10);i++)payMatch([1,0])
       if(!mobile)payMatch([0,1])
     },mobile)
     await click('#openWorld');await page.waitForSelector('#garage');await tick()
     assert.equal((await street()).z,60)
     if(!mobile){
       await press(15);await press(9)
       await shot('red')
       await unlock(1,4800,()=>press(0),()=>press(1))
       await page.keyboard.press('ArrowRight')
       await unlock(2,3000,()=>page.keyboard.press('Enter'))
       await press(14);await press(14);await press(0)
     }else{
       await click('[data-car="3"]')
       await click('#weather')
       await tick()
       const ev=await status()
       assert.ok(ev.model===3&&!ev.wet)
       await shot('ev')
       await unlock(3,900,()=>click('#depart-drive'),()=>click('#garage-cancel'))
       await click('#depart-drive')
     }
     await tick()
     assert.equal((await status()).mode,'drive')
     const driven=mobile?3:0
     assert.equal((await status()).model,driven)
     assert.equal(await page.innerText('#drive-cash'),'£0')
     await shot('chase')
     if(mobile)await click('#vehicle-toggle')
     else await press(3)
     await tick()
     await transition(false)
     const parked=await street()
     assert.ok(parked.foot)
     assert.ok(await page.locator('#on-foot').isVisible())
     assert.ok(await page.locator('#dial').isHidden())
     await shot('walk')
     if(mobile){
       await click('#walk-aim');await tick()
       assert.ok((await street()).zoom>.3)
       const stick=await page.locator('#walk-stick').boundingBox()
       await page.mouse.move(stick.x+stick.width/2,stick.y+6);await page.mouse.down();await tick()
       await page.mouse.up()
       assert.ok((await street()).z<parked.z)
       await click('#walk-aim')
       await click('#vehicle-toggle')
     }else{
       await press(6)
       assert.ok((await street()).zoom>0)
       await press(3)
     }
     await transition(true)
     assert.deepEqual((await street()).car,parked.car)
     assert.equal((await street()).foot,false)
     await tick()
     if(mobile){
       const b=await page.locator('[data-drive=KeyW]').boundingBox()
       await page.mouse.move(b.x+15,b.y+15);await page.mouse.down();await tick()
       assert.ok((await status()).speed>0);await page.mouse.up()
       await click('#mini')
     }else{
       await page.keyboard.down('w');await tick();await page.keyboard.up('w')
       assert.ok((await status()).speed>0)
       await page.keyboard.press('v');await tick();await shot('wide')
       await press(13);assert.equal((await status()).camera,2);await shot('bonnet')
       await page.keyboard.press('v')
       await page.evaluate(()=>{cruise(1.3);step()})
       assert.equal((await status()).camera,3)
       await shot('cockpit')
       await page.keyboard.press('v')
       await page.keyboard.press('m')
     }
     assert.equal((await status()).mode,'map')
     await shot('map')
     // Back out of a locked preview and resume the original car via the map.
     await click('#garage-link')
     const preview=mobile?1:3
     await click('[data-car="'+preview+'"]')
     await garage(preview,0,'locked')
     if(mobile)await click('#drive-back')
     else await press(1)
     assert.equal((await status()).mode,'map')
     assert.equal((await status()).model,driven)
     await click('[data-route="-1"]')
     assert.equal((await status()).selected,-1)
     assert.equal((await status()).model,driven)
     await click('#drive-pause')
     for(const [index,crew,contact,fee] of [[5,'E BLOCK','Milan',225],[6,'THE TURKS','Kerem',250],[7,'TECH BROS','Josh',275],[8,'PUNKS','Kit',300]]){
       const selector='[data-route="'+index+'"]'
       assert.ok((await page.textContent(selector)).includes(crew))
       await click(selector)
       await page.evaluate(()=>{park();step()})
       assert.equal((await status()).selected,index)
       assert.equal(await page.textContent('#mission-crew'),crew+'   /   '+contact)
       assert.ok((await page.textContent('#mission-fee')).includes(money(fee)))
       assert.match(await page.textContent('#drive-count'),/0 \/ 9 DROPS/)
       await click('#drive-pause')
     }
     await click('[data-route="2"]')
     await page.evaluate(()=>{park();cruise(.5);step()})
     await shot('handoff')
     await page.evaluate(()=>{cruise(1.5);step()})
     const after=await status()
     assert.ok(after.done===1&&after.earned===150)
     assert.match(await page.textContent('#drive-count'),/1 \/ 9 DROPS/)
     assert.equal(await page.innerText('#drive-cash'),'£150')
     if(!mobile){
       await page.keyboard.press('r')
       await press(7)
       assert.ok((await status()).speed>0)
       await press(9)
       assert.match(await page.innerText('[data-route="0"]'),/£125/)
       await press(12);await press(12);await press(12);await press(0)
       assert.equal((await status()).mode,'garage')
       assert.equal(await page.evaluate(()=>document.activeElement.id),'depart-drive')
       const speed=(await status()).speed
       assert.ok(speed>0)
       await press(15)
       await garage(1,150,'drive')
       assert.equal((await status()).speed,speed)
       await press(0)
       assert.equal((await status()).mode,'drive')
       assert.equal((await status()).speed,0)
       await page.keyboard.press('g')
       await press(14);await press(0)
       await page.evaluate(()=>{openingPatrol();cruise(3,1);step()})
       assert.equal((await status()).alert,false)
       assert.ok(await page.locator('#drive-status').isHidden())
       await page.evaluate(()=>{laterPatrol();cruise(.6,.05);step()})
       assert.equal((await status()).alert,false)
       assert.equal(await page.textContent('#drive-status span'),'SLOW DOWN · 55 MPH')
       const warning=await page.locator('#drive-status i').evaluate(el=>parseFloat(el.style.width))
       assert.ok(warning>45&&warning<55)
       await shot('warning')
       await page.evaluate(()=>{cruise(.75,.05);step()})
       assert.equal((await status()).alert,true)
       assert.equal(await page.textContent('#drive-status span'),'POLICE PURSUIT')
       await shot('police')
       await press(8)
       assert.ok(await page.locator('#garage-link').isDisabled())
       await press(1)
       await page.keyboard.press('r')
       assert.equal((await status()).alert,false)
     }
     if(mobile){
       await click('#drive-pause');await click('#drive-reset');await click('#vehicle-toggle')
       await page.evaluate(()=>{cruise(1.85);step()})
     }else{
       await page.keyboard.press('f')
       await page.keyboard.press('f');await page.keyboard.press('Space')
       await page.evaluate(()=>{cruise(1.85);step()})
       assert.equal((await street()).ammo,12)
       await page.keyboard.down('w');await tick();await page.keyboard.up('w')
       assert.ok((await street()).z<parked.z)
       await page.keyboard.press('m')
       assert.equal((await status()).mode,'map')
       assert.ok(await page.locator('#garage-link').isDisabled())
       await click('#resume-drive')
     }
     // Use the live walkers. Select a clear view through the centre of the
     // screen, then trigger a real input and check both animation states.
     await page.evaluate(()=>{
       walkView(8.4,57,.18,-.074)
       cruise(.28);step()
     })
     await shot('pavement')
     if(mobile)await click('#walk-aim')
     else await page.mouse.down({button:'right'})
     await tick()
     await page.evaluate(()=>{
       window.framePerson();step()
     })
     await shot('aim')
     if(mobile)await click('#walk-fire')
     else {await page.mouse.down();await page.mouse.up()}
     await tick()
     const reaction=await street()
     assert.equal(reaction.ammo,11)
     assert.ok(reaction.down===1&&reaction.flee>0,JSON.stringify(reaction))
     assert.equal((await status()).alert,true)
     await shot('reaction')
     if(mobile)await click('#walk-load')
     else {await page.mouse.up({button:'right'});await page.keyboard.press('r')}
     assert.ok((await street()).reload>1)
     await page.evaluate(()=>{cruise(.55);step()})
     await shot('fall')
     await page.evaluate(()=>{cruise(1);step()})
     assert.equal((await street()).ammo,12)
     if(mobile)await click('#drive-pause')
     else await page.keyboard.press('m')
     await click('#drive-reset');await tick()
     assert.equal((await street()).foot,false)
     assert.equal((await status()).alert,false)
     console.log('Door opening and closing, pause, on-foot inputs, parked car, re-entry, aim, hit, crowd flight, police response, reload and reset passed')
     // Use the actual keyboard, pad and touch handlers. Interrupt the
     // countdown with reset so the previous wallet balance must survive.
     if(mobile)await click('#vehicle-toggle')
     else await page.keyboard.press('f')
     await page.evaluate(()=>{cruise(1.85);walkView(10,56,0,0);step()})
     assert.equal(await page.textContent('#vehicle-label'),'E-bike')
     if(mobile)await click('#vehicle-toggle')
     else await page.keyboard.press('f')
     await tick()
     assert.equal(await page.textContent('#drive-model'),'E-bike')
     assert.ok(await page.locator('#walk-kit').isHidden())
     assert.equal(await page.locator('#pedals').isVisible(),mobile)
     await shot('bike')
     await page.evaluate(()=>{cruise(1,1);step()})
     assert.ok((await street()).z<54)
     await page.evaluate(()=>bikeView())
     assert.match(await page.textContent('#spot-use'),/Snatch phone/)
     if(mobile)await click('#spot-use')
     else await press(4)
     await tick()
     assert.ok(await page.locator('#phone-run').isVisible())
     await shot('snatch')
     if(mobile)await click('#vehicle-toggle')
     else await press(3)
     await tick()
     assert.ok(await page.locator('#walk-kit').isVisible())
     if(mobile)await click('#drive-pause')
     else await press(8)
     await click('#drive-reset');await tick()
     assert.ok(await page.locator('#phone-run').isHidden())
     console.log('Riding, snatch input, dismount and interrupted reward passed')
     await click('#drive-pause');await click('#drive-quit')
     assert.equal(await page.locator('#drive').count(),0)
     await click('#armoury')
     assert.equal(await page.innerText('#funds'),'£150')
     await click('#close');await click('#play')
     assert.equal(await page.locator('.team').count(),10)
     await page.reload()
     assert.equal(await page.innerText('#balance'),'£150')
     await click('#openWorld');await page.waitForSelector('#garage');await tick()
     const owned=mobile?[0,3]:[0,1,2]
     assert.equal(await page.textContent('#garage-count'),owned.length+' / '+cars.length)
     for(const i of cars.keys()){
       await click('[data-car="'+i+'"]')
       await garage(i,150,owned.includes(i)?'drive':'locked')
     }
     await click('#drive-back')
     assert.equal(await page.innerText('#balance'),'£150')
     assert.deepEqual(errors,[])
     console.log((mobile?'Mobile':'Desktop')+' garage locks, purchases, previews, driving, free roam, route change, hand-off and shared wallet verified')
     await page.close()
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
