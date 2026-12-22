// The spoken intro over each level: the right line for the mode, target and
// role, the volume settings, and silence as soon as the flight is skipped.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild'),{setupMap}=require('./match-fixture.cjs')
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{name:'intro-test',setup(build){
   build.onLoad({filter:/[\\/]audio\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+`
window.introLog=[]
window.loaded=()=>buffers.has('flight-cut')&&Array.from({length:22},(_,i)=>buffers.has('brief'+i)).every(Boolean)
window.lengths=()=>[...Array(22).keys()].map(i=>buffers.get('brief'+i).duration).concat(buffers.get('flight-cut').duration)
window.sounding=()=>arrival.filter(n=>active.has(n)).map(n=>[...buffers].find(([,b])=>b===n.buffer)[0])
window.playingNow=()=>[...active].map(n=>[...buffers].find(([,b])=>b===n.buffer)?.[0]).filter(k=>/^(brief|flight)/.test(k||''))
`}))
   build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+`
window.lineFor=briefing;window.screenName=()=>state;window.mix=(k,v)=>{settings[k]=v;syncAudio()};settings.quality=50;settings.cinema=false`}))
 }}]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']})
 try{
   const page=await browser.newPage({viewport:{width:640,height:360}}),errors=[];page.setDefaultTimeout(120000);page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{}})
   await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}));await page.goto('http://localhost:3000/index.html')
   // Every target has its own line, for points and for kills.
   const targets=[5,10,15,20,25,30,40,50,75,100]
   assert.deepEqual(await page.evaluate(t=>[false,true].flatMap(kills=>t.map(target=>lineFor(false,false,{target,kills}))),targets),[...Array(20).keys()])
   assert.deepEqual(await page.evaluate(()=>[lineFor(true,false,{target:30}),lineFor(true,true,{target:30}),lineFor(false,false,{target:30},true),lineFor(false,false,{target:7})]),[20,21,-1,-1])
   await page.click('#play');await page.waitForFunction(()=>loaded())
   const lengths=await page.evaluate(()=>lengths());assert.ok(lengths.slice(0,22).every(s=>s>2.4&&s+.265<4.65),'a line outlasts the flight '+lengths);assert.ok(lengths[22]>4.4&&lengths[22]<4.9)
   const fly=async(stop,setup)=>{
     await setupMap(page,0,1);await page.locator('.stop').nth(stop).click();await setup?.();await page.click('#depart');await page.click('#deploy');await page.waitForFunction(()=>screenName()==='flyover')
     return page.evaluate(()=>sounding().sort())
   }
   const home=async()=>{await page.waitForFunction(()=>screenName()==='playing');await page.keyboard.press('p');await page.click('#quit');await page.click('#play')}
   assert.deepEqual(await fly(1),['brief5','flight-cut'],'thirty points')
   await page.keyboard.press('Space');await page.waitForFunction(()=>screenName()==='playing');await page.waitForTimeout(400);assert.deepEqual(await page.evaluate(()=>playingNow()),[],'still talking after a skip');await home()
   assert.deepEqual(await fly(5,async()=>{await page.click('#lowerTarget');await page.click('#scoring')}),['brief14','flight-cut'],'twenty-five kills');await page.keyboard.press('Space');await home()
   assert.deepEqual(await fly(4,()=>page.click('#roles button:nth-child(1)')),['brief20','flight-cut'],'attackers');await page.keyboard.press('Space');await home()
   assert.deepEqual(await fly(4,()=>page.click('#roles button:nth-child(2)')),['brief21','flight-cut'],'defenders');await page.keyboard.press('Space');await home()
   assert.deepEqual(await fly(12),['flight-cut'],'Deathmatch has no team line')
   // Left alone, it ends with the flight and the match begins.
   await page.waitForFunction(()=>screenName()==='playing');await page.waitForTimeout(500);assert.deepEqual(await page.evaluate(()=>playingNow()),[]);await home()
   // Each volume control has its own part. Muted means silent.
   await page.evaluate(()=>mix('voices',0));assert.deepEqual(await fly(1),['flight-cut']);await page.keyboard.press('Space');await home()
   await page.evaluate(()=>{mix('voices',100);mix('effectsVolume',0)});assert.equal((await fly(1)).length,1);assert.match((await page.evaluate(()=>sounding()))[0]||'brief',/^brief/);await page.keyboard.press('Space');await home()
   await page.evaluate(()=>{mix('effectsVolume',85);mix('volume',0)});assert.deepEqual(await fly(1),[]);await page.keyboard.press('Space')
   assert.deepEqual(errors,[]);console.log('All 22 briefing lines, both roles, Deathmatch, skipping, the natural ending and volume settings passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
