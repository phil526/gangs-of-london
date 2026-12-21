const {passReport}=require('./match-fixture.cjs')
// The real page from the last KO to the results, with the keyboard, mouse,
// touch and a simulated pad. Only the test bundle advances the frames.
const fs=require('node:fs'),assert=require('node:assert/strict'),esbuild=require('esbuild')
const {chromium}=require('playwright')
const game=`
window.flowTest={
 kill(count=1){for(let i=0;i<count;i++){const v=actors[5+i%5];if(v.dead)spawn(v);v.guard=0;v.hp=100;damage(player,v,100)}},
 score(n){scores=n},
 calm(){for(const a of actors){a.cd=999;if(a!==player){a.z=a.team?-44:44}}},
 see(){return {scores,closing:!!closing,call:support.sides[0]&&support.sides[0].kind,ready:support.ready(player),throwType:loadout[4],slot,calls:cancelled}}
}
let cancelled=0
`
const main=`
let clockNow=1000
window.go=(n=1,ms=16)=>{for(let i=0;i<n;i++){clockNow+=ms;last=clockNow-ms;frame(clockNow)}return state}
window.stateNow=()=>state
window.money=()=>cash()
window.load=(pair,options)=>{settings.quality=45;settings.cinema=false;venue=5;Object.assign(matchOptions,{rounds:1,target:5,kills:false,bots:1,...options});begin(pair)}
window.play=()=>{resume();flowTest.calm()}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'ending-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+game}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace(' requestAnimationFrame(frame);poll',' poll').replace('requestAnimationFrame(frame)\n','')+main}))
   }
 }]})).outputFiles[0].text
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 const errors=[]
 async function open(options={}){
   const page=await (await browser.newContext({viewport:{width:844,height:480},...options})).newPage()
   page.setDefaultTimeout(90000)
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>{
     window.locks=0;window.releases=0
     HTMLElement.prototype.requestPointerLock=()=>{locks++}
     Document.prototype.exitPointerLock=()=>{releases++}
     const pad={buttons:[],axes:[0,0,0,0],connected:true,id:'Xbox Wireless Controller'}
     Object.defineProperty(navigator,'getGamepads',{value:()=>window.padOn?[pad]:[]})
     window.hold=(...list)=>{window.padOn=true;pad.buttons=Array.from({length:17},(_,i)=>({pressed:list.includes(i),value:+list.includes(i)}))}
   })
   await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'}))
   await page.goto('http://localhost:3000/index.html')
   return page
 }
 const go=(page,n,ms)=>page.evaluate(([n,ms])=>window.go(n,ms),[n,ms])
 const see=page=>page.evaluate(()=>flowTest.see())
 async function match(page,pair=[4,5],options){
   await page.evaluate(([pair,options])=>load(pair,options),[pair,options])
   await page.waitForFunction(()=>stateNow()==='playing')
   await page.evaluate(()=>play());await go(page,3)
 }
 async function keyboard(){
   const page=await open()
   await match(page)
   const before=await page.evaluate(()=>money()),released=await page.evaluate(()=>releases)
   await page.keyboard.down('Space');await page.mouse.move(400,200);await page.mouse.down()
   await page.evaluate(()=>{flowTest.score([4,0]);flowTest.kill()})
   assert.equal(await go(page),'ending')
   assert.ok(await page.evaluate(()=>releases)>released,'pointer released')
   const paid=await page.evaluate(()=>money());assert.ok(paid>before,'paid at the final KO')
   assert.ok(await page.isVisible('#closing'));assert.ok(await page.isHidden('#ammo'))
   await go(page,30)
   // Holding a key, or letting go of fire, is not a skip.
   await page.keyboard.down('Space');await page.mouse.up()
   assert.equal(await go(page,2),'ending')
   await page.keyboard.up('Space');await page.keyboard.press('Space')
   assert.equal(await go(page,1),'finale')
   assert.equal(await page.evaluate(()=>money()),paid)
   await page.keyboard.down('Enter');await go(page);await page.keyboard.up('Enter')
   await page.keyboard.press('Escape');await go(page)
   assert.equal(await page.evaluate(()=>stateNow()),'report','XP report before the results')
   await passReport(page);await go(page)
   assert.equal(await page.evaluate(()=>stateNow()),'over')
   assert.equal(await page.evaluate(()=>document.activeElement.id),'again','primary button focused')
   assert.ok(await page.evaluate(()=>document.getElementById('dialog').classList.contains('reveal')))
   await page.keyboard.down('Enter').catch(()=>{});await page.keyboard.up('Enter')
   assert.notEqual(await page.evaluate(()=>stateNow()),'over','a fresh Enter presses Rematch')
   // Enter held all the way from the closing shot must not press it.
   await match(page)
   const funds=await page.evaluate(()=>money())
   await page.evaluate(()=>{flowTest.score([0,4]);flowTest.kill(5)});await go(page,25)
   await page.keyboard.press('Escape');await go(page);await page.keyboard.press('Escape');await go(page);await passReport(page);await go(page)
   assert.equal(await page.evaluate(()=>stateNow()),'over')
   await page.keyboard.down('Enter');await page.waitForTimeout(20)
   await page.keyboard.up('Enter')
   assert.ok(await page.evaluate(()=>money())>=funds)
   await page.close()
   console.log('Keyboard and mouse: pointer release, one payout, held keys, skip, focus and Rematch passed')
 }
 async function pad(){
   const page=await open({reducedMotion:'reduce'})
   await match(page,[4,5],{rounds:3})
   await page.evaluate(()=>hold(0));await go(page,2)
   await page.evaluate(()=>{flowTest.score([4,1]);flowTest.kill()})
   assert.equal(await go(page),'ending')
   await go(page,26);assert.equal(await page.evaluate(()=>stateNow()),'ending','held A skipped')
   await go(page,50);assert.equal(await page.evaluate(()=>stateNow()),'round','reduced hold is 1.12 seconds')
   assert.ok(!(await page.locator('#dialog>*').first().evaluate(el=>el.getAnimations().length)))
   await go(page,3);assert.equal(await page.evaluate(()=>stateNow()),'round','held A pressed Next Round')
   await page.evaluate(()=>hold());await go(page,2)
   assert.equal(await page.evaluate(()=>document.activeElement.id),'nextRound')
   await page.evaluate(()=>hold(0));await go(page);await page.evaluate(()=>hold());await go(page)
   await page.waitForFunction(()=>stateNow()==='playing');await page.evaluate(()=>play());await go(page,3)
   await page.evaluate(()=>{flowTest.score([4,1]);flowTest.kill()});await go(page,25)
   await page.evaluate(()=>hold(0));assert.equal(await go(page),'finale');await page.evaluate(()=>hold());await go(page)
   await page.evaluate(()=>hold(1));await go(page,2);await page.evaluate(()=>hold());await go(page,2)
   assert.equal(await page.evaluate(()=>stateNow()),'report')
   await page.evaluate(()=>hold(0));await go(page,2);await page.evaluate(()=>hold());await go(page,2)
   assert.equal(await page.evaluate(()=>stateNow()),'over')
   const buttons=await page.locator('#dialog button').evaluateAll(list=>list.map(b=>b.id))
   for(const id of ['again','nextMatch','supplies','openShop','watchAgain','quit'])assert.ok(buttons.includes(id),id)
   // LB calls. D-pad right keeps its tap and hold, and D-pad up still pings.
   await match(page,[1,5],{target:100})
   await page.evaluate(()=>{flowTest.kill(5)});await go(page,2)
   assert.ok((await see(page)).ready);assert.match(await page.textContent('#supportPrompt'),/CALL/)
   await page.evaluate(()=>hold(15));await go(page,35);await page.evaluate(()=>hold());await go(page,3)
   let s=await see(page);assert.ok(s.ready&&s.call===null,'holding D-pad right placed a call')
   for(const button of [12,15]){
     await page.evaluate(i=>hold(i),button);await go(page,3);await page.evaluate(()=>hold());await go(page,3)
     s=await see(page);assert.ok(s.ready&&s.call===null,'D-pad '+button+' placed a call')
   }
   const slot=s.slot
   assert.match(await page.textContent('#supportPrompt'),/LB/)
   await page.evaluate(()=>hold(4));await go(page,3);await page.evaluate(()=>hold());await go(page,3)
   s=await see(page);assert.equal(s.call,1);assert.equal(s.slot,slot,'calling changed guns')
   await page.close()
   console.log('Controller: held A, reduced hold, round board, series result, actions, LB call and D-pad passed')
 }
 async function touch(){
   const page=await open({hasTouch:true,isMobile:true,viewport:{width:844,height:390}})
   await match(page,[0,5],{target:100})
   await page.evaluate(()=>flowTest.kill(5));await go(page,2)
   const box=await page.locator('#support').boundingBox(),map=await page.locator('#map').boundingBox()
   assert.ok(box.y>=map.y+map.height&&box.height>=24,'panel below the map '+JSON.stringify(box))
   if(process.env.SNAPSHOTS)await page.screenshot({path:process.env.SNAPSHOTS+'/ending-touch.png'})
   await page.tap('#support');await go(page,2)
   assert.equal((await see(page)).call,0)
   await page.evaluate(()=>{flowTest.score([99,0]);flowTest.kill()});await go(page,24)
   await page.tap('#closing');assert.equal(await go(page),'finale')
   // E on a keyboard, then a portrait phone.
   await page.keyboard.press('Escape');await go(page)
   await match(page,[8,5],{target:100});await page.evaluate(()=>flowTest.kill(5));await go(page,2)
   await page.keyboard.press('e');await go(page,2);assert.equal((await see(page)).call,8)
   await page.setViewportSize({width:390,height:844});await go(page,2)
   if(process.env.SNAPSHOTS)await page.screenshot({path:process.env.SNAPSHOTS+'/ending-portrait.png'})
   const small=await page.locator('#support').boundingBox(),radar=await page.locator('#map').boundingBox()
   assert.ok(small.y>=radar.y+radar.height&&small.x+small.width<=390,'portrait panel '+JSON.stringify([small,radar]))
   await page.close()
   console.log('Touch: call panel, skip and small screens passed')
 }
 try{
   await Promise.all([keyboard(),pad(),touch()])
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
