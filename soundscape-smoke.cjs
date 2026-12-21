const {passReport}=require('./match-fixture.cjs')
// Drive the real mixer in Chromium. All instrumentation lives in this test bundle.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const audioFixture=`
// Identify sources by decoded buffer identity, not duration. Inspect the gain
// stages on the route to the master bus so a muted loop counts as silent.
const routes=new WeakMap(),connect=AudioNode.prototype.connect
AudioNode.prototype.connect=function(to,...args){
 routes.set(this,to)
 return connect.call(this,to,...args)
}
const played=[],play=AudioBufferSourceNode.prototype.start
AudioBufferSourceNode.prototype.start=function(...args){
 const key=[...buffers].find(([,b])=>b===this.buffer)?.[0]
 if(key){
   const entry={key,node:this,ended:false}
   this.addEventListener('ended',()=>entry.ended=true)
   played.push(entry)
 }
 return play.apply(this,args)
}
window.count=key=>played.filter(s=>s.key===key).length
function canHear(s){
 if(s.ended)return false
 let volume=1
 for(let n=s.node;n;n=routes.get(n))if(n instanceof GainNode)volume*=n.gain.value
 return volume>.0001
}
window.audible=key=>played.some(s=>s.key===key&&canHear(s))
window.audibleMusic=()=>played.filter(s=>['night-service','lobby','victory','defeat'].includes(s.key)&&canHear(s)).map(s=>s.key)
window.looping=key=>played.some(s=>s.key===key&&s.node.loop)
window.loaded=()=>unlocked
window.speaker=()=>speaking
`
const gameFixture=`
window.stepSound=seconds=>{
 for(const a of actors.slice(1))a.cd=999
 for(let i=0;i<Math.round(seconds*100);i++){
   simulate(.01)
   mixMatch(yaw,time)
 }
 return [player.hp,player.dead]
}
window.takeHit=value=>damage(actors[5],player,value)
// Keep the live audio clock, series, celebration and MVP transitions. The
// separate finale suite checks rendering. Skip drawing here so a software
// GPU cannot consume the entire music cue before we inspect the mixer.
window.endMusicRound=side=>{
 renderer.render=()=>{}
 for(const a of actors)a.cd=999
 for(let i=0;i<30;i++)simulate(.01)
 if(side!==null)damage(actors[side?5:0],actors[side?1:5],100)
 clock=.005
 tick(.01)
 for(let i=0;closing&&i<90;i++)tick(.02)
}
window.ambient=map=>{
 beginAudio(actors,map)
 const events=[]
 for(let i=0;i<=600;i++){
   const before=count('passby')+count('rail')
   mixMatch(yaw,i/10)
   if(count('passby')+count('rail')>before)events.push(i/10)
 }
 return events
}
// Advance only the mixer's clock, leaving actual browser playback in charge
// of the 'ended' event that schedules the other crew's reply.
window.dialogue=async()=>{
 settings.voices=100;settings.captions=true
 const t=ac.currentTime,delays=[],sides=[],lines=[]
 Object.defineProperty(ac,'currentTime',{configurable:true,writable:true,value:t})
 try{
   beginAudio(actors,1)
   for(let i=0;i<5;i++){
     if(i===4)beginAudio(actors,1,true)
     const start=ac.currentTime
     for(let j=0;j<410&&!speaker();j++){
       ac.currentTime=start+j/10
       // A busy round must not bring forward the next exchange.
       if(j%20===0)tagged(actors[1])
       mixMatch(yaw,ac.currentTime-t)
     }
     if(!speaker())throw Error('Banter never started')
     delays.push(ac.currentTime-start)
     sides.push(document.querySelector('#banter b').textContent)
     lines.push(document.querySelector('#banter span').textContent)
     await new Promise(done=>{speaker().addEventListener('ended',done);speaker().stop()})
   }
   const rivals=actors.filter(a=>a.team===1)
   const restore=rivals.map(a=>a.dead)
   rivals.forEach(a=>a.dead=1)
   ac.currentTime+=2
   mixMatch(yaw,ac.currentTime-t)
   rivals.forEach((a,i)=>a.dead=restore[i])
   for(let i=0;i<23;i++){
     ac.currentTime++
     mixMatch(yaw,ac.currentTime-t)
     if(speaker())throw Error('A missed reply triggered extra dialogue')
   }
   return {delays,sides,lines}
 }finally{delete ac.currentTime}
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'soundscape-test',setup(build){
     build.onLoad({filter:/[\\/]audio\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+audioFixture}))
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+gameFixture}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace(/^requestAnimationFrame\(frame\)$/m,'')}))
   }
 }]})).outputFiles[0].text
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const page=await browser.newPage({viewport:{width:1080,height:640}})
   const errors=[]
   page.setDefaultTimeout(120000)
   page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
   await page.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{}})
   await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'}))
   await page.goto('http://localhost:3000/index.html')
   const click=id=>page.click('#'+id),slider=(id,value)=>page.locator('#'+id).fill(String(value))
   const count=key=>page.evaluate(k=>count(k),key)
   const hear=(key,on=true)=>page.waitForFunction(([k,on])=>audible(k)===on,[key,on],{timeout:6000})
   // Allow the outgoing source's brief release, then require exactly one
   // audible music source in menus and none during gameplay.
   const score=async (key=null)=>{
     await page.waitForFunction(k=>{
       const tracks=audibleMusic()
       return k===null?!tracks.length:tracks.length===1&&tracks[0]===k
     },key,{timeout:6000})
   }
   const step=seconds=>page.evaluate(n=>stepSound(n),seconds)
   const theme='night-service'
   await click('settings')
   await page.evaluate(()=>loaded())
   await score(theme)
   assert.ok(await page.evaluate(k=>looping(k),theme))
   await slider('music',0);await hear(theme,false)
   await slider('music',80);await hear(theme)
   await slider('volume',0);await hear(theme,false)
   await slider('volume',60);await hear(theme)
   await slider('effectsVolume',0);await slider('voices',0);await page.uncheck('#captions')
   await hear(theme)
   const menus=await count(theme)
   await click('close');await click('play')
   await score('lobby')
   assert.equal(await count(theme),menus)
   assert.equal(await count('lobby'),1)
   await page.locator('.team').nth(0).click();await click('fcGo')
   await score('lobby')
   assert.ok(await page.evaluate(()=>looping('lobby')))
   const lobbyStarts=await count('lobby')
   await click('rackBack')
   await score('lobby')
   assert.equal(await count('lobby'),lobbyStarts)
   await click('close');await score(theme)
   await click('play');await score('lobby')
   assert.equal(await count(theme),menus+1)
   await page.locator('.team').nth(0).click();await click('fcGo')
   await click('mapRules')
   await page.locator('.stop').nth(1).click()
   await score('lobby')
   assert.equal(await count('lobby'),lobbyStarts+1)
   assert.equal(await count(theme),menus+1)
   await click('depart');await click('deploy');await page.waitForSelector('#hud:not([hidden])')
   await score()
   await page.evaluate(()=>takeHit(5))
   await hear('hurt',false);await hear('hurt-alt',false)
   await page.keyboard.press('p');await click('opts')
   await slider('effectsVolume',85)
   await page.click('#dialog button.back:last-child');await click('continue')
   console.log('Title and continuous faction, loadout and map music, master, music and effects controls passed')
   const held=page.keyboard
   await held.down('Shift');await step(1);await held.up('Shift')
   await held.down('w');await step(.8)
   await held.down('Shift');await step(.15)
   assert.equal(await count('pant'),0)
   await step(1);await hear('pant')
   await step(.7);assert.equal(await count('pant'),1)
   assert.ok(await page.evaluate(()=>looping('pant')))
   await held.up('Shift');await held.up('w');await step(4);await hear('pant',false)
   await held.down('Shift');await held.down('w');await step(1)
   await hear('pant');await held.press('p')
   await held.up('Shift');await held.up('w')
   await hear('pant',false);await hear('street',false);await score()
   await click('continue');await step(1);await hear('street')
   console.log('Idle, walking, sustained sprint, recovery and pause passed')
   const reactions=()=>page.evaluate(()=>count('hurt')+count('hurt-alt'))
   const hits=await reactions()
   await page.evaluate(()=>{takeHit(5);takeHit(5)})
   assert.equal(await reactions(),hits+1)
   await step(.8);await page.evaluate(()=>takeHit(5))
   assert.equal(await reactions(),hits+2)
   assert.ok(await count('hurt')&&await count('hurt-alt'))
   await page.evaluate(()=>{takeHit(100);takeHit(100)})
   assert.equal(await reactions(),hits+2);assert.equal(await count('down'),1)
   await hear('hurt',false);await hear('hurt-alt',false);await hear('down')
   assert.deepEqual(await step(7),[100,0])
   await hear('down',false);await hear('pant',false)
   console.log('Damage cooldown, lethal reaction and respawn passed')
   const beds=['arcade','street','tube','chinatown','street','street','hyde-park','westfield','granary','pembury']
   for(const [map,bed] of beds.entries()){
     const name=bed==='tube'||bed==='granary'?'rail':'passby',before=await count(name)
     const loops=await count(bed)
     const events=await page.evaluate(m=>ambient(m),map)
     assert.equal(await count(bed),loops+1,'Missing or duplicate loop for '+bed)
     assert.ok(await page.evaluate(k=>looping(k),bed))
     await hear(bed)
     assert.equal(await count(name)-before,events.length)
     assert.ok(events[0]<=12.1,'Missing ambience on map '+map)
     assert.ok(events.slice(1).every((t,i)=>t-events[i]>=17.9),'Overlapping events on map '+map)
     if(bed==='hyde-park'){
       const calls=await page.evaluate(()=>[0,1,2].map(n=>count('robin'+n)))
       assert.ok(calls.filter(Boolean).length>1&&calls.reduce((a,b)=>a+b)>=3,'Missing or repeated park birdsong')
     }
     if(bed==='pembury'){
       const bounces=await count('basketball')
       assert.ok(bounces>=3&&bounces<=4,'Missing or too frequent basketball echoes')
     }
   }
   await hear('hyde-park',false)
   const {delays:[first,reply,next,reply2,round],sides,lines}=await page.evaluate(()=>dialogue())
   await hear('westfield',false)
   await hear('granary',false)
   await hear('pembury',false)
   assert.ok(first>=4&&first<=6.1)
   for(const delay of [reply,reply2])assert.ok(delay>=1.2&&delay<=2)
   for(const delay of [next,round])assert.ok(delay>=24&&delay<=38.1)
   assert.notEqual(sides[0],sides[1])
   assert.notEqual(sides[2],sides[3])
   assert.equal(new Set(lines).size,5)
   await held.press('p');await click('quit');await score(theme)
   console.log('All ten districts, dialogue timing and return to menu passed')

   // Each defeat gets the new beat even before the series is decided.
   // Skipping the finale and opening the store keep the same track.
   await click('settings');await slider('effectsVolume',0);await click('close')
   await click('play');await score('lobby')
   await page.locator('.team').nth(0).click();await click('fcGo');await click('mapRules')
   await click('moreRounds')
   const play=async id=>{
     await click(id)
     if(id==='depart'||id==='again')await click('deploy')
     await page.waitForSelector('#hud:not([hidden])')
     await score()
   }
   const end=side=>page.evaluate(side=>endMusicRound(side),side)
   const starts=()=>page.evaluate(()=>[count('victory'),count('defeat')])
   await play('depart')
   for(const side of [1,0]){
     await end(side);await score(side?'defeat':'lobby')
     assert.deepEqual(await starts(),[0,1])
     await play('nextRound')
   }
   await end(0)
   assert.ok(await page.isVisible('#champions'))
   await score('victory')
   await click('advance');assert.ok(await page.isVisible('#slowMo'))
   await score('victory')
   await click('advance');await score('victory');await passReport(page);await score('victory')
   assert.equal(await page.textContent('#dialog h2'),'VICTORY')
   await click('openShop');await click('close')
   await click('watchAgain');await held.press('Escape')
   assert.deepEqual(await starts(),[1,1])
   await play('again')
   await end(1);await score('defeat')
   await play('nextRound');await end(1)
   await score('defeat')
   await held.press('Escape');await score('defeat');await passReport(page);await score('defeat')
   assert.equal(await page.textContent('#dialog h2'),'DEFEAT')
   assert.deepEqual(await starts(),[1,3])
   assert.ok(await page.evaluate(()=>!looping('victory')&&looping('defeat')))
   await play('again')
   for(let i=0;i<3;i++){
     await end(null)
     if(i<2){await score('lobby');await play('nextRound')}
   }
   await passReport(page)
   assert.equal(await page.textContent('#dialog h2'),'DRAW')
   assert.deepEqual(await starts(),[1,3])
   await click('quit');await score(theme)
   assert.deepEqual(errors,[])
   console.log('Round lobby, win, loss, draw, podium, replay, results, shop and rematch music passed')
 }finally{await browser.close()}
})()
