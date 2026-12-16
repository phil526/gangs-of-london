// Run the actual West End simulation and controller poll with a manual clock.
// Leave out the street renderer and engine audio for this input-only check.
const assert=require('node:assert/strict'),fs=require('node:fs'),esbuild=require('esbuild')
const {chromium}=require('playwright')
;(async()=>{
 const bundle=await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'west-end-controls',setup(build){
     build.onLoad({filter:/[/]drive-scene\.js$/},()=>({contents:'export const drivingScene=()=>({draw(){},dispose(){}})'}))
     build.onLoad({filter:/[/]motorsound\.js$/},()=>({contents:'export const motorSound=()=>({update(){},event(){},pause(){},dispose(){}})'}))
     build.onLoad({filter:/[/]drive\.js$/},a=>({contents:fs.readFileSync(a.path,'utf8').replace('const hud=drivingHUD',`
       window.atScooter=()=>{
         // Keep the payout deterministic here. The simulation tests
         // separately exercise the competing riders and patrols.
         s.riders.length=0
         s.immunity=30
         Object.assign(s.foot,{x:8.1,z:51,yaw:0})
       }
       window.atPhone=()=>{
         const actor=s.ride||s.foot
         for(const p of s.phones){
           if(!p.phone)continue
           Object.assign(actor,{x:p.x-1.3*Math.sign(p.x),z:p.z,speed:0})
           window.driveTicks(1)
           if(s.snatchReady)return
         }
         throw Error('No accessible phone')
       }
       window.car=()=>({mode,camera,foot:!!s.foot,transfer:!!s.transfer,gas:pad.gas,speed:s.p.speed,
         stance:s.foot?.stance,slide:s.foot?.slide,prone:s.foot?.prone,pace:s.foot?.speed,
         riding:s.ride?.kind,rideSpeed:s.ride?.speed,loot:!!s.loot,balance:cash(),
         ammo:s.ammo,zoom:s.foot?.zoom,keys:[...keys]})
       const hud=drivingHUD`)}))
     build.onLoad({filter:/[/]main\.js$/},a=>({contents:fs.readFileSync(a.path,'utf8').replace(/^requestAnimationFrame\(frame\)$/m,`
       import {assign as remapDrive,physical as loadedBinding} from './bindings.js'
       window.footBindings=()=>['KeyR','KeyC',7,11].map(id=>loadedBinding('foot',id))
       window.setButtons=changes=>{
         for(const [mode,id,value] of changes){
           const result=remapDrive(mode,typeof id==='number'?'pad':'key',id,value)
           if(!result.saved)throw Error(result.error||'Unable to save bindings')
         }
       }
       window.driveTicks=(count,pressures)=>{
         for(let i=0;i<count;i++){
           if(pressures){
             controller.buttons=Array.from({length:16},(_,i)=>({value:pressures[i]||0,pressed:!!pressures[i]}))
             pollController(state,last+=50,padActions)
           }
           drive.frame(.05)
         }
         return car()
       }`)}))
   }
 }]})
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+bundle.outputFiles[0].text+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
   const page=await browser.newPage({viewport:{width:1152,height:720}})
   const errors=[]
   page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
   await page.addInitScript(()=>{
     HTMLElement.prototype.requestPointerLock=()=>{}
     window.controller={axes:[],buttons:[],connected:true}
     Object.defineProperty(navigator,'getGamepads',{value:()=>[window.controller]})
   })
   await page.route('http://localhost/game',r=>r.fulfill({contentType:'text/html',body:html}))
   await page.goto('http://localhost/game')
   const tick=(n=1,pad)=>page.evaluate(([count,pad])=>driveTicks(count,pad),[n,pad])
   const buttons=changes=>page.evaluate(changes=>setButtons(changes),changes)
   const key=page.keyboard,mouse=page.mouse
   await buttons([
     ['drive','KeyW','Mouse0'],['drive','KeyV','KeyL'],['drive','KeyF','KeyJ'],['drive','KeyM','KeyN'],
     ['drive',7,11],['drive',8,13],['drive',4,6],['drive',3,5],
     ['foot',7,11],['foot',6,4],['foot','KeyF','KeyK'],['foot','Space','KeyI'],['foot','KeyQ','KeyU']
   ])
   await page.click('#openWorld')
   await page.click('#depart-drive')
   await mouse.move(500,360)
   assert.equal(await page.textContent('#vehicle-toggle b'),'J')
   await key.down('w')
   assert.equal((await tick()).speed,0)
   await key.up('w')
   await mouse.down()
   assert.ok((await tick(3)).speed>0)
   await mouse.up()
   assert.deepEqual((await tick()).keys,[])
   await key.press('v')
   assert.equal((await tick()).camera,0)
   await key.press('l')
   assert.equal((await tick()).camera,1)
   await key.press('n')
   assert.match(await page.textContent('#drive-guide'),/L for camera, N for map. Press J/)
   await key.press('p')
   assert.equal((await tick(1,{11:.68,5:1})).gas,.68)
   assert.equal((await tick(1,{})).camera,2)
   assert.equal((await tick(1,{13:1})).mode,'map')
   assert.equal((await tick(1,{9:1})).mode,'drive')
   await key.press('r')

   // The accelerator is also the new fire button. Holding it across a
   // transition should be harmless until that button alone is released.
   assert.equal((await tick(1,{6:1,11:1})).transfer,true)
   const out=await tick(40,{4:1,11:1})
   assert.ok(out.foot&&!out.transfer&&out.ammo===12)
   assert.ok((await tick(4,{4:1})).zoom>.8)
   assert.equal((await tick(1,{4:1,11:1})).ammo,11)
   assert.equal((await tick(7,{4:1})).ammo,11)
   assert.match(await page.textContent('#drive-help'),/LBAIMRSFIRE/)
   await tick(7,{})
   await key.down('u')
   assert.ok((await tick(4)).zoom>.8)
   await key.press('Space')
   assert.equal((await tick()).ammo,11)
   await key.press('i')
   assert.equal((await tick(7)).ammo,10)
   await key.up('u')
   assert.equal(await page.textContent('#vehicle-toggle b'),'K')

   await mouse.down({button:'right'})
   assert.ok((await tick(4)).zoom>.8)
   await mouse.down()
   await mouse.up()
   const held=await tick(7)
   assert.ok(held.ammo===9&&held.zoom>.95)
   await mouse.up({button:'right'})
   await buttons([['foot','Mouse0','Mouse2']])
   await mouse.down()
   await mouse.down({button:'right'})
   assert.equal((await tick()).ammo,8)
   await key.press('m')
   await mouse.up()
   await mouse.up({button:'right'})
   assert.match(await page.textContent('#drive-guide'),/Left click to aim, Right click to fire/)
   await key.press('Escape')
   const cleared=await tick(8)
   assert.ok(cleared.zoom<.05&&cleared.ammo===8&&!cleared.keys.length)
   await key.press('k')
   assert.equal((await tick()).transfer,true)
   assert.equal((await tick(44)).foot,false)
   await key.press('r') // End the pursuit triggered by the earlier input tests.
   await key.press('j')
   assert.equal((await tick(38)).foot,true)
   // A short tap between frames still counts. Holding the remapped key
   // from cover must not raise the avatar on its way to the ground.
   await key.press('c')
   assert.equal((await tick()).stance,1)
   await buttons([['foot','KeyC','KeyZ']])
   await key.press('c')
   assert.equal((await tick()).stance,1)
   await key.down('z')
   assert.equal((await tick(8)).stance,1)
   assert.equal((await tick()).stance,2)
   await key.up('z')
   assert.equal((await tick(8)).prone,1)
   assert.equal(await page.textContent('#walk-stance'),'Prone')
   await key.down('ShiftLeft')
   await key.down('w')
   const crawl=await tick(6)
   assert.ok(crawl.pace>.9&&crawl.pace<=1.001)
   await key.up('w')
   await key.up('ShiftLeft')
   await key.press('z')
   assert.equal((await tick()).stance,1)
   await key.press('z')
   assert.equal((await tick()).stance,0)
   await key.down('ShiftLeft')
   await key.down('w')
   await tick(5)
   await key.press('z')
   assert.ok((await tick()).slide>0)
   assert.equal((await tick(17)).stance,0)
   await key.up('w')
   await key.up('ShiftLeft')
   await tick(12)
   await page.evaluate(()=>controller.axes=[0,-1,0,0])
   await tick(6,{0:1})
   assert.ok((await tick(1,{0:1,7:1})).slide>0)
   assert.equal((await tick(17,{0:1})).stance,0)
   await page.evaluate(()=>controller.axes=[])
   await tick(12,{})
   // The right stick now fires, so its former crouch action moved to RT.
   assert.equal((await tick(10,{7:1})).stance,2)
   assert.equal((await tick(8,{})).prone,1)
   await buttons([['foot','KeyE','KeyO'],['foot',3,5],['foot','KeyW','KeyT']])
   await page.evaluate(()=>atScooter())
   await tick()
   assert.equal(await page.textContent('#vehicle-label'),'Scooter')
   await key.press('k')
   assert.equal((await tick()).riding,'scooter')
   await key.down('t')
   assert.ok((await tick(6)).rideSpeed>0)
   await key.up('t')
   await page.evaluate(()=>atPhone())
   assert.match(await page.textContent('#spot-use'),/O.*Snatch phone/)
   await key.press('o')
   assert.equal((await tick()).loot,true)
   assert.equal((await tick(156)).balance,0)
   assert.equal((await tick(4)).balance,75)
   await key.press('k')
   assert.equal((await tick()).riding,undefined)
   assert.equal((await tick()).stance,0)
   await page.evaluate(()=>atPhone())
   assert.equal((await tick(1,{5:1})).loot,true)
   assert.equal((await tick(163,{})).balance,150)
   await key.press('Escape')
   await page.click('#drive-quit')
   assert.equal(await page.locator('#drive').count(),0)
   await page.reload()
   assert.equal(await page.innerText('#balance'),'£150')
   const touch=await browser.newPage({hasTouch:true,viewport:{width:844,height:390}})
   touch.on('pageerror',e=>errors.push(e.message))
   // In existing saves C and RS were free for any on-foot action.
   await touch.addInitScript(()=>localStorage.setItem('gangs-of-london.bindings.v1',
     JSON.stringify({foot:{key:{KeyR:'KeyC'},pad:{7:11}}})))
   await touch.route('http://localhost/game',r=>r.fulfill({contentType:'text/html',body:html}))
   await touch.goto('http://localhost/game')
   assert.deepEqual(await touch.evaluate(()=>footBindings()),['KeyC','KeyR',11,7])
   await touch.click('#openWorld')
   await touch.click('#depart-drive')
   const pedal=touch.locator('[data-drive="KeyW"]')
   const before=await pedal.boundingBox()
   await touch.tap('#drive-pause')
   await touch.getByRole('slider',{name:'Joystick size'}).fill('130')
   await touch.getByRole('slider',{name:'Action buttons size'}).fill('125')
   await touch.tap('#resume-drive')
   assert.ok((await pedal.boundingBox()).width>before.width)
   await touch.tap('#vehicle-toggle')
   await touch.evaluate(()=>driveTicks(38))
   const control=touch.locator('#walk-crouch')
   const box=await control.boundingBox()
   assert.equal(box.width,67.5)
   assert.equal((await touch.locator('#walk-stick').boundingBox()).width,136.5)
   const mini=await touch.locator('#mini').boundingBox()
   assert.ok(mini.y+mini.height<(await touch.locator('#walk-stick').boundingBox()).y)
   await touch.mouse.move(box.x+box.width/2,box.y+box.height/2)
   await touch.mouse.down()
   assert.equal((await touch.evaluate(()=>driveTicks(18))).prone,1)
   await touch.mouse.up()
   await touch.evaluate(()=>driveTicks(2))
   assert.equal(await control.getAttribute('aria-pressed'),'true')
   await control.tap()
   assert.equal((await touch.evaluate(()=>driveTicks(8))).stance,1)
   await control.tap()
   assert.equal((await touch.evaluate(()=>driveTicks(8))).stance,0)
   // Two fingers, including a resized stick and a tap between ticks.
   const stick=await touch.locator('#walk-stick').boundingBox()
   const cdp=await touch.context().newCDPSession(touch)
   const fingers=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
   const move={id:1,x:stick.x+stick.width/2,y:stick.y+4}
   const crouch={id:2,x:box.x+box.width/2,y:box.y+box.height/2}
   await fingers('touchStart',move)
   await touch.evaluate(()=>driveTicks(5))
   assert.equal(await control.textContent(),'Slide')
   await fingers('touchStart',move,crouch)
   await fingers('touchEnd')
   assert.ok((await touch.evaluate(()=>driveTicks(4))).slide>0)
   assert.equal(await touch.textContent('#walk-stance'),'Sliding')
   assert.equal((await touch.evaluate(()=>driveTicks(14))).stance,1)
   await cdp.detach()
   await touch.close()
   assert.deepEqual(errors,[])
   console.log('Passed West End keyboard, gamepad, mouse chords, rebinding, touch and remapped prone, hints, scooter, phone grabs on foot and riding, saved payouts and transitions')
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
