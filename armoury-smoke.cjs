// Exercise real menus with synthetic end-of-match events in the test bundle only.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const extras=[
 [5,'STUN GRENADE',400],[6,'GRENADE',600],[7,'SMOKE GRENADE',350],
 [13,'TEAR GAS',550],[14,'FLASH GRENADE',450],
 [8,'STUN GUN',850],[9,'TASER',1000]
]
const money=n=>'£'+n.toLocaleString('en-GB')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
   const src=fs.readFileSync('src/main.js','utf8')+`
   window.complete=(scores,objective,best=0)=>{
     home.hidden=true
     state='playing'
     finish(scores,Math.max(best,4),2,objective,best)
     finish(scores,Math.max(best,4),2,objective,best)
     for(let i=0;i<2;i++)document.getElementById('reportDone').click()
   }`
   const js=esbuild.buildSync({stdin:{contents:src,resolveDir:path.resolve('src')},bundle:true,write:false}).outputFiles[0].text
   const build=fs.readFileSync('index.html','utf8')
   const test=build.split('<script>')[0]+'<script>'+js+'</script>'
   for(const mobile of [false,true]){
     const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1366,height:768},hasTouch:mobile,isMobile:mobile})
     const errors=[]
     page.on('pageerror',e=>errors.push(e.message))
     const click=selector=>mobile?page.tap(selector):page.click(selector)
     const read=selector=>page.locator(selector).textContent()
     let instrument=true
     await page.route('**/gangs-of-london/',r=>r.fulfill({contentType:'text/html',body:instrument?test:build}))
     await page.goto('https://phil526.github.io/gangs-of-london/')
     await page.evaluate(()=>document.fonts.ready)
     const capture=async name=>{
       if(process.env.SHOP_SHOTS)await page.screenshot({path:path.join(process.env.SHOP_SHOTS,name+(mobile?'-phone':'')+'.jpg'),quality:91})
     }
     await capture('home')
     assert.match(await read('#armoury'),/^BOSSMAN’S /)
     await click('#controls')
     assert.match(await read('#dialog'),/Bossman’s Off Licence/)
     assert.doesNotMatch(await read('#dialog'),/tea toss|sausage roll/i)
     assert.match(await read('#dialog'),/killstreak resets on death/)
     await click('#close')
     await click('#armoury')
     assert.equal(await read('.shop h2'),'BOSSMAN’S OFF LICENCE')
     assert.equal(await read('#effect-9'),'One-hit KO · recharges')
     // Levels gate the grenade packs, and guns are not for sale.
     assert.equal(await read('[data-buy="7"]'),'LEVEL 10');assert.equal(await read('#availability-7'),'UNLOCKS AT LEVEL 10')
     for(const i of [1,2,3,10,11,12,15,16])assert.equal(await page.locator('[data-buy="'+i+'"]').count(),0)
     assert.equal(await read('#funds'),'£0')
     assert.equal(await page.locator('[data-buy]:disabled').count(),extras.length)
     await capture('locked')
     await click('#close')
     await page.evaluate(()=>localStorage.setItem('gangs-of-london.xp.v1','200000'))
     await page.evaluate(()=>complete([20,16]))
     assert.equal(await read('.receipt strong'),'+£450')
     await capture('victory')
     assert.match(await read('#openShop'),/^SHOP BOSSMAN’S£450/)
     await click('#openShop')
     assert.equal(await read('#funds'),'£450')
     for(const [i,,price] of extras){
       assert.equal(await page.isDisabled('[data-buy="'+i+'"]'),price>450)
       if(price>450)assert.equal(await read('#availability-'+i),money(price-450)+' TO GO')
     }
     await capture('ready')
     await click('[data-buy="7"]')
     assert.equal(await read('#funds'),'£100')
     assert.ok(await page.isDisabled('[data-buy="7"]'))
     await capture('purchased')
     await page.keyboard.press('Escape')
     assert.equal(await read('#openShop strong'),'£100')
     await click('#openShop')
     await click('#close')
     await click('#quit')
     assert.equal(await read('#balance'),'£100')
     await page.evaluate(()=>complete([1,0],{winner:0,raid:1}))
     assert.equal(await read('#openShop strong'),'£550')
     await click('#quit')
     await page.evaluate(()=>complete([6,6],null,5))
     assert.equal(await read('#matchBest'),'5')
     assert.equal(await read('.receipt strong'),'+£475')
     assert.match(await read('.receipt'),/£100 killstreak bonus/)
     await capture('streak')
     await click('#openShop')
     await click('#close')
     assert.equal(await read('#openShop strong'),'£1,025')
     instrument=false
     await page.reload()
     await click('#armoury')
     assert.equal(await read('#funds'),'£1,025')
     assert.equal(await page.locator('.paid').count(),1)
     await click('[data-buy="8"]')
     assert.equal(await read('#funds'),'£175')
     await page.reload()
     if(mobile){
       await page.setViewportSize({width:320,height:640})
       await page.evaluate(()=>document.fonts.ready)
       const link=await page.locator('#home .arcade-link').boundingBox()
       const bar=await page.locator('#toolbar').boundingBox()
       assert.ok(link.x+link.width<bar.x,'Arcade link overlaps balance')
     }
     await click('#armoury')
     assert.equal(await page.locator('.paid').count(),2)
     assert.equal(await read('#funds'),'£175')
     // Top up the existing wallet without replacing the two outstanding orders.
     const rest=extras.filter(([i])=>i!==7&&i!==8)
     let balance=rest.reduce((sum,[,,price])=>sum+price,0)
     await page.evaluate(cash=>{
       const key='gangs-of-london.armoury.v1',save=JSON.parse(localStorage.getItem(key))
       localStorage.setItem(key,JSON.stringify({...save,cash}))
     },balance)
     await page.reload()
     await click('#armoury')
     const stock=page.locator('.shop .stock')
     assert.ok(await stock.evaluate(s=>s.scrollWidth<=s.clientWidth+1),'Shop stock overflows horizontally')
     if(mobile)assert.ok(await stock.evaluate(s=>s.scrollHeight>s.clientHeight&&['auto','scroll'].includes(getComputedStyle(s).overflowY)),'Shop stock must scroll on a small phone')
     for(const [i,name,price] of rest){
       const buy='[data-buy="'+i+'"]'
       assert.equal(await page.getAttribute(buy,'aria-label'),name+' ORDER · '+money(price))
       if(name.endsWith('GRENADE')||name==='TEAR GAS')assert.equal(await read('#allocation-'+i),'3 PER LIFE')
       await click(buy)
       if(name.endsWith('GRENADE')||name==='TEAR GAS')assert.ok((await read('#shopStatus')).startsWith(name+' ×3 paid for.'))
       balance-=price
       assert.equal(await read('#funds'),money(balance))
       assert.ok(await page.isDisabled(buy))
       assert.equal(await read(buy),'ON ORDER')
     }
     if(mobile)assert.ok(await stock.evaluate(s=>s.scrollTop>0),'Touch purchases reached the bottom shelf')
     await page.reload()
     await click('#armoury')
     assert.equal(await read('#funds'),'£0')
     assert.equal(await page.locator('.paid [data-buy]:disabled').count(),extras.length)
     for(const [i] of extras)assert.equal(await read('[data-buy="'+i+'"]'),'ON ORDER')
     if(mobile){
       await click('#close')
       // Inspect the real touch layout without running a match clock.
       await page.evaluate(()=>{
         for(const id of ['hud','touch'])document.getElementById(id).hidden=false
         document.getElementById('home').hidden=true
       })
       for(const [width,height] of [[320,568],[360,740],[390,844],[430,930],[568,320],[640,360],[700,390],[812,375],[844,390],[915,414],[1024,768],[1140,700],[1280,720],[1920,1080]]){
         await page.setViewportSize({width,height})
         const tappable=await page.evaluate(()=>[...document.querySelectorAll('#kit button:not([hidden])')].filter(button=>{
           const {x,y,width,height}=button.getBoundingClientRect()
           return button.contains(document.elementFromPoint(x+width/2,y+height/2))
         }).length)
         assert.equal(tappable,4,'Touch slot obstructed at '+width+' x '+height)
       }
     }
     assert.deepEqual(errors,[])
     console.log(mobile?'Mobile':'Desktop','payouts, shop, re-entry and persistence verified')
     await page.close()
   }
 }finally{await browser.close()}
})()
