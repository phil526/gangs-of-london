// Seed exactly enough cash for the prepaid orders and one purchase at the till.
// All interactions run against the built game, including the walk to the shop.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1050,height:600}})
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.setDefaultTimeout(150000)
 const prepaid=[
   [1,'PISTOL',12],[10,'SKORPION',24],[11,'SAWN-OFF',2],[12,'CROSSBOW',1],
   [5,'STUN GRENADE',3],[6,'GRENADE',3],[7,'SMOKE GRENADE',3],[8,'STUN GUN'],[9,'TASER']
 ]
 await p.addInitScript(()=>{if(!localStorage.getItem('gangs-of-london.armoury.v1'))localStorage.setItem('gangs-of-london.armoury.v1',JSON.stringify({cash:7550,owned:[]}))})
 await p.route('**/gangs-of-london/',r=>r.fulfill({contentType:'text/html',path:'index.html'}))
 await p.goto('https://phil526.github.io/gangs-of-london/')
 await p.click('#armoury')
 for(const [i] of prepaid)await p.click('[data-buy="'+i+'"]')
 assert.equal(await p.textContent('#funds'),'£750')
 await p.reload()
 await p.click('#play')
 await p.locator('.team').nth(0).click()
 await p.locator('.team').nth(1).click()
 await p.click('#depart')
 await p.waitForSelector('#pulse')
 console.log('Playing in Chinatown')
 // Pending upgrades must leave the free supplies usable. Other orders
 // stay locked until collection, including the unselected extra grenade.
 assert.deepEqual(await p.locator('#kit small:visible').allTextContents(),['1','2'])
 for(const [i,name] of prepaid){
   if(i===5||i===6){
     const button=p.locator('#kit button').nth(i)
     assert.equal(await button.getAttribute('aria-disabled'),'false')
     assert.equal(await button.getAttribute('aria-label'),name+' · '+(i===5?1:2)+' left')
     continue
   }
   assert.equal(await p.locator('#kit [aria-disabled=true][aria-label="'+name+' · Collect at Bossman’s"]').count(),1,name+' must stay locked until pickup')
 }
 await p.keyboard.press('Digit2')
 await p.waitForSelector('#msg:has-text("COLLECT PISTOL AT BOSSMAN’S")')
 assert.equal(await p.locator('#hud').getAttribute('data-slot'),'0')
 await p.evaluate(()=>document.querySelector('#scene').dispatchEvent(new MouseEvent('mousemove',{bubbles:true,movementX:1415,movementY:-21})))
 await p.waitForFunction(()=>document.querySelector('#msg').innerText==='')
 if(process.env.SHOP_SHOTS)await p.screenshot({path:process.env.SHOP_SHOTS+'/storefront.jpg',quality:94})
 console.log('Approaching')
 await p.keyboard.down('w')
 await p.waitForSelector('#shopPrompt:enabled')
 await p.keyboard.up('w')
 for(const [i,name,capacity] of prepaid){
   if(i===6){
     // Collection must refresh the active slot even without switching.
     await p.keyboard.press('Digit7')
     await p.waitForSelector('#hud[data-slot="6"]')
     await p.waitForFunction(()=>document.querySelector('#rounds').textContent==='2')
   }
   await p.keyboard.press('f')
   await p.waitForSelector('#funds')
   assert.equal(await p.textContent('#funds'),'£750')
   const buy='[data-buy="'+i+'"]'
   assert.equal(await p.textContent(buy),'COLLECT')
   await p.click(buy)
   await p.waitForSelector('#hud[data-slot="'+i+'"]')
   const picked=p.locator('#kit [aria-pressed=true]')
   const stack=name.endsWith('GRENADE')
   assert.equal(await picked.getAttribute('aria-label'),stack?name+' · 3 left':name)
   if(stack)assert.equal(await picked.locator('small').innerText(),'3')
   if(capacity){
     assert.equal(await p.textContent('#capacity'),'/ '+capacity)
     await p.waitForFunction(n=>document.querySelector('#rounds').textContent===String(n),capacity)
   }
 }
 await p.waitForSelector('#shopPrompt:enabled:has-text("BOSSMAN’S")')
 console.log('Collected at no extra cost')
 await p.keyboard.press('f')
 await p.waitForSelector('#funds')
 assert.equal(await p.textContent('#funds'),'£750')
 assert.equal(await p.textContent('[data-buy="2"]'),'BUY · £750')
 await p.click('[data-buy="2"]')
 await p.waitForSelector('#hud[data-slot="2"]')
 await p.keyboard.press('p')
 await p.click('#quit')
 await p.waitForSelector('#home')
 const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('gangs-of-london.armoury.v1')))
 const account=await save()
 account.owned.sort()
 assert.deepEqual(account,{cash:0,cars:[],orders:[],owned:[...prepaid.map(([,name])=>name),'SHOTGUN'].sort()})
 await p.reload()
 await p.click('#armoury')
 assert.equal(await p.textContent('#funds'),'£0')
 assert.equal(await p.locator('.owned [data-buy]:disabled').count(),prepaid.length+1)
 for(const [i] of prepaid)assert.equal(await p.textContent('[data-buy="'+i+'"]'),'✓ OWNED')
 assert.deepEqual(errors,[])
 console.log('Order, reload, visit, F, collection, in-person purchase, equip, early exit and save verified')
 }finally{await browser.close()}
})()
