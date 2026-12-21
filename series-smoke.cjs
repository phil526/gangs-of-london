const {setupMap,passReport}=require('./match-fixture.cjs')
// Exercise match setup and use the production damage, timeout and extraction
// paths to end rounds. Only the test bundle has a manual clock and gamepad.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
window.roundInfo=()=>({scores:[...scores],clock,tags,deaths,streak,ready:support.ready(player),raid:stash?.raid})
window.playStep=(event,count=1)=>{
 for(const a of actors)a.cd=999
 if(event==='timeout')clock=.005
 else if(event==='extract'){
   stash.carrier=player
   Object.assign(player,stash.base)
 }else{
   const attacker=actors[event==='rivals'?5:event==='ally'?1:0]
   for(let i=0;i<count;i++){
     if(matchOver())throw Error('Round ended before the chosen limit')
     const victim=actors[(attacker.team?0:5)+i%5]
     if(victim.dead)spawn(victim)
     victim.cd=999;victim.guard=0
     damage(attacker,victim,100)
     if(!matchOver())simulate(.01)
   }
 }
 tick(.01)
 for(let i=0;closing&&i<90;i++)tick(.02)
 return roundInfo()
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'series-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace('requestAnimationFrame(frame)\n','window.padFrame=t=>pollController(state,t,padActions)\n')+`
         window.screenName=()=>state
         window.fundsNow=()=>cash()
         settings.quality=50
       `}))
   }
 }]})).outputFiles[0].text
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const page=await browser.newPage({viewport:{width:1120,height:690},hasTouch:true})
   const errors=[]
   page.setDefaultTimeout(120000)
   page.on('pageerror',err=>{errors.push(err.message);console.error(err)})
   await page.addInitScript(()=>{
     HTMLElement.prototype.requestPointerLock=()=>{}
     const pad={buttons:[],axes:[],connected:true}
     Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
     let t=0
     window.padButton=n=>{pad.buttons[n]={pressed:true};padFrame(t+=17);pad.buttons=[];padFrame(t+=17)}
   })
   await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'}))
   await page.goto('http://localhost:3000/index.html')
   const pad=n=>page.evaluate(n=>padButton(n),n)
   const state=()=>page.evaluate(()=>screenName())
   const cash=()=>page.evaluate(()=>fundsNow())
   const play=(...args)=>page.evaluate(args=>playStep(...args),args)
   const read=id=>page.textContent('#'+id)
   const shot=async name=>{if(process.env.SNAPSHOTS)await page.screenshot({path:process.env.SNAPSHOTS+'/series-'+name+'.jpg',quality:93})}
   // Old Boys check that a crew without its own call still earns one.
   async function map(crew=0){
     await page.click('#play')
   await setupMap(page,crew,1)
     await page.locator('.stop').nth(5).click()
   }
   async function start(id){
     if(id==='pad')await pad(0)
     else await page.tap('#'+id)
     if(id==='depart'||id==='again')await page.tap('#deploy')
     await page.waitForFunction(()=>screenName()==='playing')
     const info=await page.evaluate(()=>roundInfo())
     assert.deepEqual(info.scores,[0,0])
     assert.equal(info.clock,240)
     assert.equal(info.streak,0)
     assert.ok(!info.ready,'A call carried into a new round')
     assert.ok(await page.isHidden('#killcam')&&await page.isHidden('#scores'))
     return info
   }

   await map()
   assert.equal(await read('roundCount'),'1')
   assert.equal(await read('pointCount'),'30')
   assert.match(await read('scoring'),/POINTS/)
   await pad(5);await pad(6);await pad(3)
   assert.equal(await read('roundCount'),'3')
   assert.equal(await read('pointCount'),'25')
   assert.match(await read('scoring'),/KILLS/)
   await page.focus('#lowerTarget');await page.keyboard.press('Enter')
   for(let n=0;n<3;n++)await page.tap('#lowerTarget')
   assert.equal(await read('pointCount'),'5')
   assert.ok(await page.isDisabled('#lowerTarget'))
   await shot('setup')
   await start('depart')
   assert.match(await read('rule'),/5/)
   assert.ok(await page.isVisible('#roundStatus'))
   assert.deepEqual((await play('player',4)).scores,[4,0])
   assert.equal(await state(),'playing')
   await page.keyboard.press('Tab')
   const one=await play('player')
   assert.deepEqual(one.scores,[5,0])
   assert.equal(await state(),'round')
   assert.ok(await page.isHidden('#scores')&&await page.isHidden('#finale'))
   assert.equal(await cash(),0)
   await shot('break')
   const scoreCard=await page.textContent('.roundTable')
   for(const open of [()=>page.tap('#openShop'),()=>page.keyboard.press('g'),()=>pad(4)]){
     await open()
     assert.equal(await state(),'shop')
     await page.click('#close')
     assert.equal(await state(),'round')
     assert.equal(await page.textContent('.roundTable'),scoreCard)
     assert.equal(await cash(),0)
   }
   await start('pad')
   await play('rivals',5)
   assert.equal(await state(),'round')
   assert.equal(await cash(),0)
   await start('nextRound')
   await play('ally',5)
   assert.equal(await state(),'finale')
   assert.equal(await read('winnerName'),'POLICE')
   assert.equal(await cash(),550) // Win plus one five-kill streak from round one.
   await page.keyboard.press('Escape');await passReport(page)
   assert.equal(await page.textContent('#dialog h2'),'VICTORY')
   assert.deepEqual(await page.locator('.matchStats b').allTextContents(),['5','1','5'])
   await shot('results')
   await pad(4)
   assert.equal(await state(),'shop')
   await pad(1)
   assert.equal(await state(),'over')
   assert.equal(await cash(),550)
   await page.click('#watchAgain');await page.keyboard.press('Escape');await passReport(page)
   assert.equal(await cash(),550)
   await start('again')
   assert.match(await read('rule'),/5/)
   await play('timeout')
   assert.equal(await state(),'round')
   await page.click('#quit')
   assert.equal(await cash(),550)
   console.log('Best of three, 5 kills, round reset, controller, totals, rewatch and early exit passed')

   await map(2)
   await pad(4);await pad(3)
   for(let i=0;i<4;i++)await pad(7)
   assert.equal(await read('roundCount'),'1')
   assert.equal(await read('pointCount'),'25')
   assert.match(await read('scoring'),/POINTS/)
   await start('depart')
   assert.ok(await page.isHidden('#roundStatus'))
   assert.ok((await play('player',6)).ready)
   await page.keyboard.down('e')
   assert.deepEqual((await play('player',0)).scores,[6,0])
   await page.keyboard.up('e')
   assert.deepEqual((await play('player',18)).scores,[24,0])
   assert.equal(await state(),'playing')
   assert.deepEqual((await play('player')).scores,[25,0])
   assert.equal(await state(),'finale')
   await page.keyboard.press('Escape');await passReport(page)
   assert.equal(await cash(),1200)
   await page.click('#quit')
   console.log('Single-round 25-point target, killstreak call and score cap passed')

   await map()
   await page.tap('#moreRounds')
   await page.locator('.stop').nth(4).click()
   assert.equal(await read('target'),'DELIVER 3 BAGS')
   for(const id of ['lowerTarget','higherTarget','scoring'])assert.ok(await page.isHidden('#'+id)||await page.isDisabled('#'+id))
   assert.equal((await start('depart')).raid,0)
   for(const n of [1,2]){
     await play('extract')
     assert.equal(await state(),'playing')
     assert.equal(await read('rule'),'STASH '+n+'/3')
   }
   await play('extract')
   assert.equal(await state(),'round')
   assert.equal(await cash(),1200)
   assert.equal((await start('nextRound')).raid,0)
   for(const n of [1,2]){
     await play('extract')
     assert.equal(await state(),'playing')
     assert.equal(await read('rule'),'STASH '+n+'/3')
   }
   await play('extract')
   assert.equal(await state(),'finale')
   assert.equal(await read('moment'),'STASH EXTRACTED')
   await page.keyboard.press('Escape');await passReport(page)
   assert.equal(await cash(),1650)
   console.log('Stash Run, early 2–0 win and single payout passed')

   // Spend real match payouts in the garage, then verify the shared till.
   await page.click('#quit')
   await page.click('#openWorld')
   await page.click('[data-car="3"]')
   assert.equal(await read('garage-cash'),'£1,650')
   await page.click('#depart-drive')
   assert.equal(await read('garage-remaining'),'£750')
   await page.keyboard.press('Escape');await passReport(page)
   assert.equal(await cash(),1650)
   await page.click('#depart-drive')
   await page.click('#garage-confirm')
   assert.equal(await cash(),750)
   assert.equal(await read('garage-action'),'Drive')
   await page.click('#drive-back')
   assert.equal(await read('balance'),'£750')
   await page.click('#armoury')
   assert.equal(await read('funds'),'£750')
   await page.click('[data-buy="6"]')
   assert.equal(await cash(),150)
   await page.reload()
   await page.click('#openWorld')
   await page.click('[data-car="3"]')
   assert.equal(await read('garage-cash'),'£150')
   assert.equal(await read('garage-action'),'Drive')
   assert.deepEqual(errors,[])
   console.log('Match payouts, garage cancellation, Ion S purchase and shared store balance after reload passed')
 }finally{await browser.close()}
})()
