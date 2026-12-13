const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:864,height:486}})
 p.setDefaultTimeout(90000)
 const errs=[]
 p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)})
 p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,100))})
 await p.addInitScript(()=>{
 const start=AudioBufferSourceNode.prototype.start
 const decode=AudioContext.prototype.decodeAudioData
 window.decoded=0;window.sources=[];window.caps=[]
 AudioContext.prototype.decodeAudioData=async function(...args){
   const buf=await decode.apply(this,args);window.decoded++;return buf
 }
 AudioBufferSourceNode.prototype.start=function(...args){
   window.sources.push({loop:this.loop,t:this.context.currentTime,len:this.buffer.duration,rate:this.playbackRate.value})
   return start.apply(this,args)
 }
 window.addEventListener('load',()=>{
 const el=document.getElementById('banter')
 new MutationObserver(()=>{if(!el.hidden)window.caps.push(el.innerText)}).observe(el,{attributes:true,childList:true,subtree:true})
 })
 })
 await p.goto('http://localhost:3000/Gangs-of-London.html')
 await p.click('#settings')
 if(!await p.isChecked('#blood'))throw Error('Default blood preference')
 await p.uncheck('#blood')
 await p.reload()
 await p.click('#settings')
 if(await p.isChecked('#blood'))throw Error('Blood preference did not persist')
 await p.locator('#voices').fill('85')
 await p.uncheck('#captions');await p.check('#captions')

 await p.click('#close');await p.click('#play')
 await p.waitForSelector('.venues button[aria-pressed=true]:has-text("CHINATOWN")')
 await p.locator('.team').nth(2).click();await p.locator('.team').nth(1).click()
 await p.waitForFunction(()=>window.caps.length>0)
 await p.mouse.down()
 await p.waitForFunction(()=>window.sources.some(a=>Math.abs(a.len-.58)<.02))
 await p.waitForFunction(()=>window.caps.length>1)
 await p.mouse.up()
 await p.keyboard.press('p')
 await p.waitForSelector('#continue')
 const state=await p.evaluate(()=>({captions:window.caps,hidden:document.querySelector('#banter').hidden,decoded:window.decoded,samples:Object.keys(JSON.parse(document.getElementById('samples').textContent)).length,ambient:window.sources.filter(a=>a.loop&&Math.abs(a.len-18)<.1).length,shots:window.sources.filter(a=>Math.abs(a.len-.58)<.02).length}))
 console.log(JSON.stringify(state))
 if(!state.hidden||state.decoded!==state.samples||!state.ambient||!state.shots||!state.captions.some(t=>t.includes('OLD BOYS'))||!state.captions.some(t=>t.includes('ROADMEN')))throw Error('Audio check failed')
 await p.click('#opts');await p.locator('#voices').fill('0');await p.uncheck('#captions')
 if(await p.isChecked('#blood'))throw Error('Pause menu lost blood preference')
 await p.check('#blood')
 await p.click('button.back:last-child');await p.click('#continue')
 await p.waitForFunction(()=>window.sources.filter(x=>x.loop).length===2)
 await p.keyboard.press('p');await p.click('#quit')
 await p.waitForSelector('#home')
 await p.click('#settings')
 if(!await p.isChecked('#blood'))throw Error('Pause menu did not enable blood')
 await p.click('#close')
 console.log('Blood preference saved and restored across reload, pause and home')
 for(const venue of [3,0,1,2]){
   await p.click('#play')
   await p.locator('.venues button').nth(venue).click()
   await p.locator('.team').nth(0).click();await p.locator('.team').nth(1).click()
   await p.waitForSelector('#pulse')
   await p.evaluate(()=>window.sources.length=0)
   await p.keyboard.down('Shift');await p.keyboard.down('w')
   await p.waitForFunction(()=>window.sources.some(a=>!a.loop&&Math.abs(a.len-.34)<.0002&&a.rate>1))
   await p.keyboard.up('w');await p.keyboard.up('Shift')
   await p.keyboard.press('p');await p.waitForSelector('#continue')
   console.log('Sprint heartbeat verified on map '+venue)
   await p.click('#quit');await p.waitForSelector('#home')
 }
 if(errs.length)throw Error(errs)
 console.log('Pause, resume, controls and return verified')
 }finally{await browser.close()}
})()
