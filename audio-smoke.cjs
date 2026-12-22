const {setupMap,launch}=require('./match-fixture.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')

// Check the release against disk and keep the original bank mandatory even
// if a recording disappears from both the audio directory and the build.
async function checkSamples(page){
 const {factions}=await import('./src/factions.js')
 const required=['arcade','chinatown','crack','defeat','down','glass','hurt-alt','hurt',
   'lobby','night-service','pant','passby','rail','reload','snap','step0','step1',
   'street','tube','victory','wood']
 for(const crew of factions.keys()){
   for(let line=0;line<5;line++)required.push('v'+crew+line)
   required.push('copy'+crew+'0','copy'+crew+'1')
   if(crew===0)continue
   for(const rival of factions.keys())if(crew!==rival)required.push('call'+crew+rival)
 }
 for(let count=0;count<5;count++)required.push('radio'+count)
 for(let slot=0;slot<13;slot++)required.push('kit'+slot)
 required.push('kit-load','cue-ping','city-bed','contact4','city-robin0','city-robin1','city-robin2','burst5','burst6','burst7',
   'stash-lift','stash-drop','stash-bank','taser-impact','flash-ring','hacked-phone',
   'dog-call','dog-loose','dog-bark0','dog-bark1','dog-snarl','dog-bite','v1-dogs0','v1-dogs1','v4-dogs0','v4-dogs1',
   'lever0','lever1','lever2','lever3','paired0','paired1','paired2','paired3',
   'two-up-dispatch','two-up-ignition','two-up-twin','two-up-tyre','two-up-clank','two-up-cut')
 for(const s of [0,1,2,3,10,11,12]){
   required.push('kit'+s+'B','kit'+s+'C')
   for(const tail of ['street','tile','deck','arcade','distant'])required.push(tail+s)
 }
 const files=fs.readdirSync('audio').filter(f=>f.endsWith('.mp3')).map(f=>f.slice(0,-4)).sort()
 const embedded=await page.evaluate(()=>Object.keys(JSON.parse(document.getElementById('samples').textContent)).sort())
 assert.deepEqual(embedded,files,'Standalone audio bank differs from the audio folder')
 for(const key of required)assert.ok(embedded.includes(key),'Missing recording '+key)
 return embedded.length
}

// On a faster machine there can already be a witness in the opening
// window. In that case the two voices must belong to distinct teammates
// and the first must identify the correct rival.
function checkOpening([call,reply],[home,away]){
 if(call.startsWith(home+' · ')){
   assert.ok(call.toUpperCase().includes(away))
   assert.ok(reply.startsWith(home+' · '))
   assert.notEqual(call.split('|')[0],reply.split('|')[0])
 }else{
   assert.ok(call.startsWith(home+'|')&&call.length>home.length+1)
   assert.ok(reply.startsWith(away+'|')&&reply.length>away.length+1)
 }
}

// Render the real mixer with no recordings loaded. The new cues should be
// audible even before the first asynchronous MP3 decode has completed.
async function offlineAudio(p){
 const bundle=await esbuild.build({stdin:{resolveDir:process.cwd(),contents:`
   export * from './src/audio.js'
   export {factions} from './src/factions.js'
   export * from './src/kit.js'
   export * from './src/venues.js'
 `},bundle:true,globalName:'audio',write:false})
 await p.setContent('<div id="banter"></div><script type="application/json" id="samples">{}</script>')
 await p.addScriptTag({content:bundle.outputFiles[0].text})
 await p.evaluate(async()=>{
   const rate=44100,ac=new OfflineAudioContext(2,rate*22,rate)
   const settings={volume:100,effectsVolume:100,voices:0,music:0}
   await audio.loadAudio(ac,settings)
   const player={faction:0,x:0,z:0},buffers=new Set(),events=[],checks=[]
   audio.beginAudio([player],2)
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
     if(!(this.playbackRate.value>0&&Number.isFinite(this.playbackRate.value)))throw Error('Invalid cue pitch')
     buffers.add(this.buffer)
     return start.apply(this,args)
   }
   function at(time,fn){
     events.push(ac.suspend(time).then(()=>{try{fn()}finally{ac.resume()}}))
   }
   const {SKORPION,SAWN_OFF,CROSSBOW,kit}=audio
   for(const [slot,t] of [[SKORPION,.15],[SAWN_OFF,3.4],[CROSSBOW,5.6]]){
     const item=kit[slot]
     for(let n=0;n<item.capacity;n++){
       const when=t+n*item.delay
       checks.push([when,when+.07,item.name])
       at(when,()=>{
         player.faction=n%audio.factions.length
         if(!audio.fireSound(player,slot))throw Error('Missing sound for '+item.name)
         if(n===item.capacity-1&&!audio.reloadSound(1.36/item.load,slot))throw Error('Missing reload')
       })
     }
     const refill=t+(item.capacity-1)*item.delay
     checks.push([refill+item.load*.65,refill+item.load,item.name+' reload'])
   }
   at(7.3,()=>audio.reloadSound(1,CROSSBOW))
   at(7.95,()=>audio.cancelReload())
   at(8.1,()=>{
     settings.effectsVolume=0
     if(audio.fireSound(player,SKORPION)||audio.reloadSound(1,SAWN_OFF))throw Error('Muted cue started')
     settings.effectsVolume=100
   })
   at(9,()=>audio.reloadSound(1,SAWN_OFF))
   at(9.25,()=>audio.stopAudio())
   at(10,()=>{
     if(buffers.size!==6)throw Error('Expected exactly six cached arcade cues')
     audio.beginAudio([player],audio.HYDE_PARK)
     audio.mixMatch(0,0)
   })
   const hedge=x=>audio.breakSound({kind:'hedge',hit:{x,z:0}})
   at(10.06,()=>hedge(-2))
   at(11,()=>{settings.effectsVolume=0;audio.syncAudio()})
   at(11.2,()=>{if(hedge(2))throw Error('Muted hedge sound started')})
   at(11.6,()=>{settings.effectsVolume=100;audio.syncAudio();audio.mixMatch(0,4)})
   at(12.7,()=>audio.stopAudio())
   at(13.1,()=>{audio.resumeAudio();audio.mixMatch(0,5)})
   at(13.16,()=>hedge(18))
   at(14,()=>{audio.beginAudio([player],audio.WESTFIELD);audio.mixMatch(0,0)})
   at(15,()=>{player.y=4.5;audio.mixMatch(0,1)})
   at(16,()=>{audio.fireSound(player,SKORPION)})
   at(16.04,()=>audio.stopAudio())
   at(17,()=>{player.z=45;audio.beginAudio([player],audio.GRANARY);audio.mixMatch(0,0)})
   at(18,()=>{player.x=5;player.z=5;audio.mixMatch(0,1)})
   at(19,()=>{audio.beginAudio([player],audio.PEMBURY);audio.mixMatch(0,0)})
   at(20,()=>audio.stopAudio())
   at(21,()=>{
     if(audio.footsteps(0,true))throw Error('Crawl sound played while paused')
     audio.beginAudio([player],2)
     if(!audio.footsteps(0,true))throw Error('Crawl sound missing')
   })
   at(21.5,()=>{
     settings.effectsVolume=0
     if(audio.footsteps(0,true))throw Error('Crawl sound played while muted')
   })
   const [render]=await Promise.all([ac.startRendering(),...events])
   const samples=(from,to,channel=0)=>render.getChannelData(channel).subarray(from*rate,to*rate)
   const peak=(from,to)=>samples(from,to).reduce((m,x)=>Math.max(m,Math.abs(x)),0)
   const power=(from,to,channel)=>samples(from,to,channel).reduce((m,x)=>m+x*x,0)/((to-from)*rate)
   if(!(peak(0,22)<1))throw Error('Clipped or invalid audio samples')
   if(!(peak(21.01,21.4)>.002&&peak(21.5,22)<.0001))throw Error('Crawl sound missing or sustained')
   for(const [from,to,name] of checks)if(peak(from,to)<.015)throw Error('Silent cue '+name)
   if(peak(8.05,8.9)>.0001||peak(9.4,10)>.0001)throw Error('Interrupted reload continued playing')
   if(peak(10.5,11)<.015||peak(13.5,14)<.015)throw Error('Park ambience missing before or after pause')
   const near=power(10.07,10.21),far=power(13.17,13.31,1)
   if(!(near>power(10.07,10.21,1)*3&&far>power(13.17,13.31)*2&&near>far*2))throw Error('Hedge rustle failed pan or distance check')
   if(peak(11.45,11.59)>.0001||peak(12.8,13.1)>.0001||peak(16.2,17)>.0001)throw Error('Ambience or echo leaked during mute or pause')
   const lower=power(14.5,15),roof=power(15.5,16)
   if(!(lower>roof*1.5&&roof>.00001))throw Error('Car park ambience did not follow elevation')
   const distant=power(17.5,18),jets=power(18.5,19)
   if(!(jets>4*distant&&distant>.000001))throw Error('Fountains did not follow player distance')
   if(!(power(19.5,20)>.00001&&peak(20.2,21)<.0001))throw Error('Courtyard ambience or pause failed')
 })
 console.log('Six arcade cues, park, deck, fountains and courtyard ambience, crawling, playback rates, mute, reload cancellation and pause verified')
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:864,height:486}})
 p.setDefaultTimeout(90000)
 const errs=[]
 p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)})
 p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,100))})
 await offlineAudio(p)
 await p.addInitScript(()=>{
 // This suite exercises every sound. The gameplay suite earns these slots.
 localStorage.setItem('gangs-of-london.armoury.v1',JSON.stringify({cash:0,
   owned:['PISTOL','SHOTGUN','SNIPER','SKORPION','SAWN-OFF','CROSSBOW']}))
 const start=AudioBufferSourceNode.prototype.start
 const decode=AudioContext.prototype.decodeAudioData
 window.decoded=0;window.sources=[];window.caps=[]
 AudioContext.prototype.decodeAudioData=async function(...args){
   // Identify the actual clip by its encoded bytes. Alternate recordings vary in length.
   const bank=window.cueBank??=new Map(Object.entries(JSON.parse(document.getElementById('samples').textContent))
     .filter(([name])=>/^kit/.test(name)).map(([name,data])=>[data,name]))
   const src=new Uint8Array(args[0])
   let text=''
   if(src.length<200000)for(let i=0;i<src.length;i+=8192)text+=String.fromCharCode(...src.subarray(i,i+8192))
   const id=text&&bank.get(btoa(text))
   const buf=await decode.apply(this,args);window.decoded++;buf.cue=id;return buf
 }
 AudioBufferSourceNode.prototype.start=function(...args){
   window.sources.push({cue:this.buffer.cue,loop:this.loop,t:this.context.currentTime,len:this.buffer.duration,rate:this.playbackRate.value})
   return start.apply(this,args)
 }
 window.addEventListener('load',()=>{
 const el=document.getElementById('banter')
 new MutationObserver(()=>{if(!el.hidden)window.caps.push(el.querySelector('b').innerText+'|'+el.querySelector('span').innerText)}).observe(el,{attributes:true,childList:true,subtree:true})
 })
 })
 await p.route('**/Gangs-of-London.html',r=>r.fulfill({path:'index.html',contentType:'text/html'}))
 await p.goto('http://localhost:3000/Gangs-of-London.html')
 const sampleCount=await checkSamples(p)
 await p.click('#settings')
 if(!await p.isChecked('#blood'))throw Error('Default blood preference')
 await p.uncheck('#blood')
 await p.reload()
 await p.click('#settings')
 if(await p.isChecked('#blood'))throw Error('Blood preference did not persist')
 await p.locator('#voices').fill('85')
 await p.uncheck('#captions');await p.check('#captions')

 await p.click('#close');await p.click('#play')
 await setupMap(p,2,1)
 await p.waitForSelector('.stop[aria-pressed=true][aria-label="CHINATOWN"]')
 await p.evaluate(()=>window.sources.length=0)
 await launch(p)
 await p.waitForFunction(()=>window.caps.length>0)
 await p.mouse.down()
 await p.waitForFunction(()=>window.sources.some(a=>/^kit0[BC]?$/.test(a.cue)))
 await p.waitForFunction(()=>window.caps.length>1)
 await p.mouse.up()
 await p.keyboard.press('p')
 await p.waitForSelector('#continue')
 const state=await p.evaluate(()=>({captions:window.caps,hidden:document.querySelector('#banter').hidden,decoded:window.decoded,samples:Object.keys(JSON.parse(document.getElementById('samples').textContent)).length,ambient:window.sources.filter(a=>a.loop&&Math.abs(a.len-18)<.1).length,shots:window.sources.filter(a=>/^kit0[BC]?$/.test(a.cue)).length}))
 console.log(JSON.stringify(state))
 // The two Deathmatch tracks stay packed until their level loads. match-music-smoke plays both.
 if(state.samples!==sampleCount||!state.hidden||state.decoded!==state.samples-2||!state.ambient||!state.shots)throw Error('Audio check failed')
 checkOpening(state.captions,['OLD BOYS','ROADMEN'])
 await p.click('#opts');await p.locator('#voices').fill('0');await p.uncheck('#captions')
 if(await p.isChecked('#blood'))throw Error('Pause menu lost blood preference')
 await p.check('#blood')
 await p.click('button.back:last-child');await p.click('#continue')
 await p.waitForFunction(()=>window.sources.filter(x=>x.loop&&Math.abs(x.len-18)<.1).length===2)
 await p.keyboard.press('p');await p.click('#quit')
 await p.waitForSelector('#home')
 await p.click('#settings')
 if(!await p.isChecked('#blood'))throw Error('Pause menu did not enable blood')
 await p.click('#close')
 console.log('Blood preference saved and restored across reload, pause and home')
 // Check the crew pairs on both sides of the match.
 const {factions}=await import('./src/factions.js')
 await p.click('#settings');await p.locator('#voices').fill('90');await p.check('#captions');await p.click('#close')
 for(const venue of [3,0,1,2]){
   await p.click('#play')
   const pair=[[5,4],[6,7],[7,6],[4,5]][venue]
   await p.evaluate(()=>window.caps.length=0)
   await setupMap(p,pair[0],pair[1])
   await p.locator('.stop').nth(venue).click()
   await p.click('#depart')
   await p.click('[data-item="'+[0,2,3,0][venue]+'"]')
   await p.click('#deploy')
   await p.waitForSelector('#pulse')
   const names=await p.locator('#board div:not(:nth-child(2)) small').allTextContents()
   assert.deepEqual(names,pair.map(i=>factions[i].name),'Scoreboard mismatch')
   if(venue===3||venue===1){
     await p.waitForFunction(()=>window.caps.length>=2)
     const exchange=await p.evaluate(()=>window.caps.slice(0,2))
     checkOpening(exchange,names)
     console.log(exchange)
   }
   await p.keyboard.press(['Digit2','Digit1','Digit1','v'][venue])
   await p.waitForSelector('#hud[data-slot="'+(venue+1)+'"]')
   const selected=await p.locator('#kit button[aria-pressed=true]').getAttribute('aria-label')
   if(selected!==['PISTOL','THAMES','SNIPER','BOXING GLOVES'][venue])throw Error('Hotkey '+venue)
   await p.evaluate(()=>window.sources.length=0)
   await p.mouse.down()
   await p.waitForFunction(i=>i===3?window.sources.some(a=>a.cue==='kit4'):+document.querySelector('#rounds').textContent<=[11,6,4][i],venue)
   await p.mouse.up()
   console.log('Selected and played '+selected)
   if(venue<3){
     const [id,name,load]=[[10,'SKORPION',1.25],[11,'SAWN-OFF',1.51],[12,'CROSSBOW',1.4]][venue]
     await p.keyboard.press('p');await p.click('#quit')
     await p.click('#play')
     await setupMap(p,...pair)
     await p.locator('.stop').nth(venue).click()
     await p.click('#depart')
     await p.click('[data-item="'+id+'"]')
     await p.click('#deploy')
     await p.waitForSelector('#hud:not([hidden])')
     await p.waitForSelector('#kit button[aria-pressed=true][aria-label="'+name+'"]')
     await p.evaluate(()=>window.sources.length=0)
     await p.mouse.down()
     await p.waitForFunction(id=>window.sources.some(a=>new RegExp('^kit'+id+'[BC]?$').test(a.cue)),id)
     await p.mouse.up()
     if(name!=='CROSSBOW')await p.keyboard.press('r')
     await p.waitForFunction(load=>window.sources.some(a=>a.cue==='kit-load'&&Math.abs(a.len/a.rate-load*1.28/1.36)<.001),load)
     console.log('Verified action and reload audio for '+name)
   }
   await p.keyboard.press('Digit1')
   await p.evaluate(()=>window.sources.length=0)
   await p.keyboard.down('Shift');await p.keyboard.down('w')
   await p.waitForFunction(()=>window.sources.some(a=>!a.loop&&Math.abs(a.len-.34)<.0002&&a.rate>1))
   await p.keyboard.up('w');await p.keyboard.up('Shift')
   await p.keyboard.press('p');await p.waitForSelector('#continue')
   console.log('Sprint heartbeat verified on map '+venue)
   await p.click('#quit');await p.waitForSelector('#home')
 }
 for(const [map,seconds] of [['GRAHAME RISE',9.75],['HYDE PARK',19],['WESTFIELD CAR PARK',17]]){
   await p.click('#play')
   await setupMap(p,0,1)
   await p.getByRole('button',{name:map,exact:true}).click()
   await p.getByRole('button',{name:'DEFEND',exact:true}).click()
   await p.evaluate(()=>window.sources.length=0)
   await launch(p)
   await p.waitForSelector('#objective:has-text("DEFEND THE STASH")')
   await p.waitForFunction(len=>window.sources.some(a=>a.loop&&Math.abs(a.len-len)<.1),seconds)
   await p.keyboard.press('p')
   await p.click('#quit');await p.waitForSelector('#home')
   console.log(map+' defence, ambience and pause verified')
 }
 for(const [map,slug,home,away,seconds] of [
   ['TRAFALGAR SQUARE','trafalgar',0,1,9.75],
   ['GRANARY SQUARE','granary',8,9,21],
   ['PEMBURY ESTATE','pembury',9,8,23]
 ]){
   await p.click('#play')
   await setupMap(p,home,away)
   await p.getByRole('button',{name:map,exact:true}).click()
   await p.evaluate(()=>{window.sources.length=window.caps.length=0})
   await launch(p)
   await p.waitForSelector('#scene[data-venue="'+slug+'"]')
   await p.waitForFunction(len=>window.sources.some(a=>a.loop&&Math.abs(a.len-len)<.1),seconds)
   if(home){
     await p.waitForFunction(()=>window.caps.length>=2)
     checkOpening(await p.evaluate(()=>window.caps.slice(0,2)),[factions[home].name,factions[away].name])
   }
   await p.keyboard.press('Tab')
   await p.waitForSelector('#scoreVenue:has-text("'+map+'")')
   await p.keyboard.press('p')
   await p.waitForSelector('#scores',{state:'hidden'})
   await p.click('#quit');await p.waitForSelector('#home')
   console.log(map+' ambience, live scoreboard and pause verified')
 }
 if(errs.length)throw Error(errs)
 console.log('Pause, resume, controls and return verified')
 }finally{await browser.close()}
})()
