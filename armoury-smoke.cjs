// Exercise real menus with synthetic end-of-match events in the test bundle only.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
   const src=fs.readFileSync('src/main.js','utf8')+`
   window.complete=(scores,objective,best=0)=>{
     home.hidden=true
     state='playing'
     finish(scores,Math.max(best,4),2,objective,best)
     finish(scores,Math.max(best,4),2,objective,best)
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
     assert.equal(await read('#funds'),'£0')
     assert.equal(await page.locator('[data-buy]:disabled').count(),3)
     await capture('locked')
     await click('#close')
     await page.evaluate(()=>complete([20,16]))
     assert.equal(await read('.receipt strong'),'+£450')
     await capture('victory')
     assert.match(await read('#openShop'),/^BOSSMAN’S · SHOP/)
     await click('#openShop')
     assert.equal(await read('#funds'),'£450')
     await capture('ready')
     await click('[data-buy="1"]')
     assert.equal(await read('#funds'),'£150')
     assert.ok(await page.isDisabled('[data-buy="1"]'))
     await capture('purchased')
     await page.keyboard.press('Escape')
     assert.equal(await read('#openShop strong'),'£150')
     await click('#openShop')
     await click('#close')
     await click('#quit')
     assert.equal(await read('#balance'),'£150')
     await page.evaluate(()=>complete([1,0],{winner:0,raid:1}))
     assert.equal(await read('#openShop strong'),'£600')
     await click('#quit')
     await page.evaluate(()=>complete([6,6],null,5))
     assert.equal(await read('#matchBest'),'5')
     assert.equal(await read('.receipt strong'),'+£475')
     assert.match(await read('.receipt'),/£100 killstreak bonus/)
     await capture('streak')
     await click('#openShop')
     await click('#close')
     assert.equal(await read('#openShop strong'),'£1,075')
     instrument=false
     await page.reload()
     await click('#armoury')
     assert.equal(await read('#funds'),'£1,075')
     assert.equal(await page.locator('.paid').count(),1)
     await click('[data-buy="2"]')
     assert.equal(await read('#funds'),'£325')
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
     assert.equal(await read('#funds'),'£325')
     assert.deepEqual(errors,[])
     console.log(mobile?'Mobile':'Desktop','payouts, shop, re-entry and persistence verified')
     await page.close()
   }
 }finally{await browser.close()}
})()
