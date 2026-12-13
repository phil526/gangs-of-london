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
 // This suite exercises every sound. The gameplay suite earns these slots.
 localStorage.setItem('gangs-of-london.armoury.v1',JSON.stringify({cash:0,owned:['PISTOL','SHOTGUN','SNIPER']}))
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
 if(state.samples!==41||!state.hidden||state.decoded!==state.samples||!state.ambient||!state.shots||!state.captions.some(t=>t.includes('OLD BOYS'))||!state.captions.some(t=>t.includes('ROADMEN')))throw Error('Audio check failed')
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
 // Check that both new teams can initiate or answer an exchange.
 await p.click('#settings');await p.locator('#voices').fill('90');await p.check('#captions');await p.click('#close')
 for(const venue of [3,0,1,2]){
   await p.click('#play')
   await p.locator('.venues button').nth(venue).click()
   const pair=venue%2?[4,5]:[5,4]
   await p.evaluate(()=>window.caps.length=0)
   await p.locator('.team').nth(pair[0]).click();await p.locator('.team').nth(pair[1]).click()
   await p.waitForSelector('#pulse')
   const names=await p.locator('#board div:not(:nth-child(2)) small').allTextContents()
   if(names.join('|')!==(venue%2?'TRAVELLERS|SPICE BOYS':'SPICE BOYS|TRAVELLERS'))throw Error('Scoreboard mismatch')
   if(venue===3||venue===0){
     await p.waitForFunction(()=>window.caps.length>=2)
     const exchange=await p.evaluate(()=>window.caps.slice(0,2))
     if(!exchange.every((s,i)=>s.startsWith(names[i])&&s.length>names[i].length))throw Error('Missing new team dialogue')
     console.log(exchange)
   }
   await p.keyboard.press(['Digit2','Digit3','Digit4','v'][venue])
   await p.waitForSelector('#hud[data-slot="'+(venue+1)+'"]')
   const selected=await p.locator('#kit button[aria-pressed=true]').getAttribute('aria-label')
   if(selected!==['PISTOL','SHOTGUN','SNIPER','BOXING GLOVES'][venue])throw Error('Hotkey '+venue)
   await p.evaluate(()=>window.sources.length=0)
   await p.mouse.down()
   await p.waitForFunction(i=>i===3?window.sources.some(a=>Math.abs(a.len-.25)<.0002):+document.querySelector('#rounds').textContent<=[11,5,4][i],venue)
   await p.mouse.up()
   console.log('Selected and played '+selected)
   await p.keyboard.press('Digit1')
   await p.evaluate(()=>window.sources.length=0)
   await p.keyboard.down('Shift');await p.keyboard.down('w')
   await p.waitForFunction(()=>window.sources.some(a=>!a.loop&&Math.abs(a.len-.34)<.0002&&a.rate>1))
   await p.keyboard.up('w');await p.keyboard.up('Shift')
   await p.keyboard.press('p');await p.waitForSelector('#continue')
   console.log('Sprint heartbeat verified on map '+venue)
   await p.click('#quit');await p.waitForSelector('#home')
 }
 await p.click('#play')
 await p.locator('.venues button').nth(4).click()
 await p.getByRole('button',{name:'DEFEND',exact:true}).click()
 await p.evaluate(()=>window.sources.length=0)
 await p.locator('.team').nth(0).click();await p.locator('.team').nth(1).click()
 await p.waitForSelector('#objective:has-text("DEFEND THE STASH")')
 await p.waitForFunction(()=>window.sources.some(a=>a.loop))
 await p.keyboard.press('p')
 await p.click('#quit');await p.waitForSelector('#home')
 console.log('Grahame Rise defence, ambience and pause verified')
 if(errs.length)throw Error(errs)
 console.log('Pause, resume, controls and return verified')
 }finally{await browser.close()}
})()
