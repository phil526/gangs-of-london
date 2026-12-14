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
       window.car=()=>({mode,camera,foot:!!s.foot,transfer:!!s.transfer,gas:pad.gas,speed:s.p.speed,
         ammo:s.ammo,zoom:s.foot?.zoom,keys:[...keys]})
       const hud=drivingHUD`)}))
     build.onLoad({filter:/[/]main\.js$/},a=>({contents:fs.readFileSync(a.path,'utf8').replace(/^requestAnimationFrame\(frame\)$/m,`
       import {assign as remapDrive} from './bindings.js'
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
   await key.press('Escape')
   await page.click('#drive-quit')
   assert.equal(await page.locator('#drive').count(),0)
   assert.deepEqual(errors,[])
   console.log('Passed West End keyboard, gamepad, mouse chords, rebinding, hints and transition cleanup')
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
