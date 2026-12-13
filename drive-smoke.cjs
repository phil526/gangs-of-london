// Browser coverage for the street scene, controls and the shared Bossman's wallet.
// Freeze the clock in this bundle only so a software GPU can inspect each camera.
const {chromium}=require('playwright'),esbuild=require('esbuild'),fs=require('node:fs'),assert=require('node:assert/strict')
const js=async()=> (await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
 name:'drive-test',setup(build){
   build.onLoad({filter:/[/]drive\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace('const hud=drivingHUD',`
     window.driver=()=>({model,mode,camera,wet,speed:s.p.speed,alert:s.alert,done:s.done,selected:s.selected,earned:s.earned})
     window.park=()=>Object.assign(s.p,{...s.jobs[s.selected],speed:0,yaw:0})
     window.cruise=(seconds,throttle=0)=>{for(let i=0;i<seconds/step;i++)tick(step,{throttle,reverse:0,steer:0},carSpecs[model])}
     const hud=drivingHUD`)}))
   build.onLoad({filter:/[/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
     .replace('requestAnimationFrame(frame);pollController','pollController')
     .replace('requestAnimationFrame(frame)\n','window.step=()=>frame(last+50)\n')}))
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
     const status=()=>page.evaluate(()=>driver())
     await page.route('**/index.html',r=>r.fulfill({body:html,contentType:'text/html'}))
     await page.goto('https://phil526.github.io/gangs-of-london/index.html')
     await page.evaluate(()=>document.fonts.ready)
     await shot('title')
     if(mobile)await click('#openWorld')
     else await press(2)
     await page.waitForSelector('#garage')
     await tick();await shot('garage')
     assert.equal(await page.locator('#drive-cars button').count(),4)
     if(!mobile){
       await press(15)
       assert.equal((await status()).model,1)
       await shot('red')
       await press(14)
       await press(0)
     }else{
       await click('[data-car="3"]')
       await click('#weather')
       await tick()
       const ev=await status()
       assert.ok(ev.model===3&&!ev.wet)
       await shot('ev')
       await click('#depart-drive')
     }
     await tick()
     assert.equal((await status()).mode,'drive')
     await shot('chase')
     if(mobile){
       const b=await page.locator('[data-drive=KeyW]').boundingBox()
       await page.mouse.move(b.x+15,b.y+15);await page.mouse.down();await tick()
       assert.ok((await status()).speed>0);await page.mouse.up()
       await click('#mini')
     }else{
       await page.keyboard.down('w');await tick();await page.keyboard.up('w')
       assert.ok((await status()).speed>0)
       await page.keyboard.press('v');await tick();await shot('wide')
       await press(3);assert.equal((await status()).camera,2);await shot('bonnet')
       await page.keyboard.press('v')
       await page.evaluate(()=>{cruise(1.3);step()})
       assert.equal((await status()).camera,3)
       await shot('cockpit')
       await page.keyboard.press('v')
       await page.keyboard.press('m')
     }
     assert.equal((await status()).mode,'map')
     await shot('map')
     await click('[data-route="-1"]')
     assert.equal((await status()).selected,-1)
     await click('#drive-pause')
     await click('[data-route="2"]')
     await page.evaluate(()=>{park();cruise(.5);step()})
     await shot('handoff')
     await page.evaluate(()=>{cruise(1.5);step()})
     const after=await status()
     assert.ok(after.done===1&&after.earned===150)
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
       await press(15)
       assert.equal((await status()).speed,0)
       await press(14);await press(0)
       await page.evaluate(()=>{cruise(3,1);step()})
       assert.equal((await status()).alert,true)
       await shot('police')
       await press(8)
       assert.ok(await page.locator('#garage-link').isDisabled())
       await press(1)
       await page.keyboard.press('r')
       assert.equal((await status()).alert,false)
     }
     await click('#drive-pause');await click('#drive-quit')
     assert.equal(await page.locator('#drive').count(),0)
     await click('#armoury')
     assert.equal(await page.innerText('#funds'),'£150')
     await click('#close');await click('#play')
     assert.equal(await page.locator('.team').count(),6)
     await page.reload()
     assert.equal(await page.innerText('#balance'),'£150')
     assert.deepEqual(errors,[])
     console.log((mobile?'Mobile':'Desktop')+' garage, driving, free roam, route change, hand-off, wallet and return to matches verified')
     await page.close()
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
