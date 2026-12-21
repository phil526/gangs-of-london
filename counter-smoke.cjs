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
   [10,'SKORPION',24],[11,'SAWN-OFF',2],[12,'CROSSBOW',1],
   [5,'STUN GRENADE',3],[6,'GRENADE',3],[7,'SMOKE GRENADE',3],[8,'STUN GUN'],[9,'TASER']
 ]
 await p.addInitScript(()=>{if(!localStorage.getItem('gangs-of-london.armoury.v1'))localStorage.setItem('gangs-of-london.armoury.v1',JSON.stringify({cash:750,owned:[],orders:['SKORPION','SAWN-OFF','CROSSBOW','STUN GRENADE','GRENADE','SMOKE GRENADE','STUN GUN','TASER']}));localStorage.setItem('gangs-of-london.xp.v1','80000')})
 await p.route('**/gangs-of-london/',r=>r.fulfill({contentType:'text/html',path:'index.html'}))
 await p.goto('https://phil526.github.io/gangs-of-london/')
 await p.click('#armoury')
 // Paid for before levels came in. The orders wait, and guns are no longer sold.
 for(const [i] of prepaid)assert.equal(await p.textContent('[data-buy="'+i+'"]'),'ON ORDER')
 for(const i of [1,2,3,15,16])assert.equal(await p.locator('[data-buy="'+i+'"]').count(),0)
 assert.equal(await p.textContent('#funds'),'£750')
 await p.reload()
 await p.click('#play')
 await p.locator('.team').nth(0).click()
   await p.click('#fcGo')
 for(const [id] of prepaid)assert.equal(await p.getAttribute('[data-item="'+id+'"]','aria-disabled'),String(![5,6,7,10].includes(id)))
 await p.click('#deploy')
 await p.waitForSelector('#pulse')
 console.log('Playing in Chinatown')
 // Pending orders leave the chosen base supply usable.
 assert.deepEqual(await p.locator('#kit small:visible').allTextContents(),['2'])
 assert.equal(await p.locator('#kit button:visible').count(),4)
 await p.keyboard.press('Digit2')
 await p.waitForSelector('#hud[data-slot="1"]')
 await p.keyboard.press('KeyV')
 await p.waitForSelector('#hud[data-slot="4"]')
 await p.keyboard.press('Digit1')
 await p.waitForSelector('#hud[data-slot="0"]')
 await p.evaluate(()=>document.querySelector('#scene').dispatchEvent(new MouseEvent('mousemove',{bubbles:true,movementX:1415,movementY:-21})))
 await p.waitForFunction(()=>document.querySelector('#msg').innerText==='')
 if(process.env.SHOP_SHOTS)await p.screenshot({path:process.env.SHOP_SHOTS+'/storefront.jpg',quality:94})
 console.log('Approaching')
 await p.keyboard.down('w')
 await p.waitForSelector('#shopPrompt:enabled')
 await p.keyboard.up('w')
 for(const [i,name,capacity] of prepaid){
   await p.keyboard.press('f')
   await p.waitForSelector('#funds')
   assert.equal(await p.textContent('#funds'),'£750')
   const buy='[data-buy="'+i+'"]'
   assert.equal(await p.textContent(buy),'COLLECT')
   await p.click(buy)
   const stack=name.endsWith('GRENADE')
   if(!stack)await p.waitForSelector('#hud[data-slot="'+i+'"]')
   const picked=p.locator('#kit button').nth(i)
   assert.ok(await picked.isVisible())
   assert.equal(await picked.getAttribute('aria-label'),stack?name+' · Throw · 3 left':name)
   if(stack){
     assert.equal(await picked.locator('small').innerText(),'3')
     assert.equal(await p.locator('#kit small:visible').count(),1)
     assert.equal(await p.getAttribute('#hud','data-slot'),'12')
   }
   if(capacity&&!stack){
     assert.equal(await p.textContent('#capacity'),'/ '+capacity)
     await p.waitForFunction(n=>document.querySelector('#rounds').textContent===String(n),capacity)
   }
 }
 await p.waitForSelector('#shopPrompt:enabled:has-text("BOSSMAN’S")')
 console.log('Collected at no extra cost')
 await p.keyboard.press('f')
 await p.waitForSelector('#funds')
 assert.equal(await p.textContent('#funds'),'£750')
 assert.equal(await p.textContent('[data-buy="13"]'),'BUY · £550')
 await p.click('[data-buy="13"]')
 await p.waitForSelector('#kit button[aria-label="TEAR GAS · Throw · 3 left"]:visible')
 await p.keyboard.press('p')
 await p.click('#quit')
 await p.waitForSelector('#home')
 const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('gangs-of-london.armoury.v1')))
 const account=await save()
 account.owned.sort()
 assert.deepEqual(account,{cash:200,cars:[],orders:[],owned:[...prepaid.map(([,name])=>name),'TEAR GAS'].sort()})
 await p.reload()
 await p.click('#armoury')
 assert.equal(await p.textContent('#funds'),'£200')
 assert.equal(await p.locator('.owned [data-buy]:disabled').count(),6)
 for(const [i] of prepaid)if(i<10)assert.equal(await p.textContent('[data-buy="'+i+'"]'),'✓ OWNED')
 assert.deepEqual(errors,[])
 console.log('Order, reload, visit, F, collection, in-person purchase, equip, early exit and save verified')
 }finally{await browser.close()}
})()
