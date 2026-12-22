const {setupMap,launch,passReport}=require('./match-fixture.cjs')
// Drive the real results buttons, round transitions, payouts and controller.
// Only the test bundle controls the clock and the draw for the next fixture.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')

const game=`
window.info=()=>({
 map:active,teams:actors.map(a=>a.faction),raid:stash?.raid??null,
 clock,scores,wins:series.wins,rounds:series.rounds,target:series.target,kills:series.kills,
 played:series.history.length,clean:actors.every(a=>Object.values(a.stats).every(n=>!n))
})
window.expire=scored=>{
 for(const a of actors)a.cd=999
 if(scored){actors[6].guard=0;damage(actors[0],actors[6],100)}
 clock=.005
 tick(.01)
 for(let i=0;closing&&i<90;i++)tick(.02)
}
`
const main=`
window.screenName=()=>state
window.fundsNow=cash
window.pickMatch=(previous,random,own)=>{
 const saved=match
 try{match=[own,null];return randomMatch(previous,random)}finally{match=saved}
}
window.drawNext=values=>{window.roll=()=>values.shift()}
settings.quality=50
settings.cinema=false
`

// Cover the full draw without constructing every scene on the GPU.
const crewCount=10,mapCount=12
async function checkDraw(page){
 const draws=await page.evaluate(([count,venues])=>Array.from({length:venues},(_,previous)=>
   Array.from({length:venues-1},(_,k)=>{
     const pairs=new Set(),roles=new Set(),maps=new Set()
     for(let a=0;a<count;a++)for(let b=0;b<count-1;b++)for(const role of [0,.6,.99]){
       const rolls=[(k+.5)/(venues-1),(b+.5)/(count-1),role]
       const {map,crews,defend}=pickMatch(previous,()=>rolls.shift(),a)
       if(crews[0]!==a)throw Error('Lost your faction')
       maps.add(map)
       roles.add(defend)
       pairs.add(crews.join('-'))
     }
     return {maps:[...maps],roles:[...roles],pairs:[...pairs]}
   })),[crewCount,mapCount])
 const expected=new Set()
 for(let a=0;a<crewCount;a++)for(let b=0;b<crewCount;b++)if(a!==b)expected.add(a+'-'+b)
 for(const [previous,options] of draws.entries()){
   const maps=new Set()
   for(const option of options){
     // Two places come up in either team mode. Never repeat a place.
     const [map]=option.maps,both=map===10||map===11
     assert.deepEqual(option.maps,both?[map,map+2]:[map])
     // Teams stay in team places. Deathmatch is never sprung on anyone.
     assert.ok(map>=0&&map<mapCount&&map!==previous)
     maps.add(map)
     assert.deepEqual(new Set(option.pairs),expected)
     assert.deepEqual(new Set(option.roles),new Set([4,6,7,10,11].includes(map)?[true,false]:[false]))
   }
   assert.equal(maps.size,mapCount-1)
 }
 // After one Deathmatch stage comes the other.
 assert.deepEqual(await page.evaluate(()=>[14,15].map(m=>pickMatch(m,Math.random,0).map)),[15,14])
}

;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'next-match-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+game}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace('requestAnimationFrame(frame)\n','window.padFrame=t=>pollController(state,t,padActions)\n')
       .replace('random=Math.random','random=window.roll||Math.random')+main}))
   }
 }]})).outputFiles[0].text
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const page=await browser.newPage({viewport:{width:1024,height:690},hasTouch:true})
   const errors=[]
   page.setDefaultTimeout(120000)
   page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
   await page.addInitScript(()=>{
     HTMLElement.prototype.requestPointerLock=()=>{}
     const pad={buttons:[],axes:[],connected:true}
     Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
     let t=0
     window.padButton=n=>{pad.buttons[n]={pressed:true};padFrame(t+=17);pad.buttons=[];padFrame(t+=17)}
   })
   const html=fs.readFileSync('index.html','utf8').split('<script>')[0]
   await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html+'<script>'+js+'</script>'}))
   await page.goto('http://localhost:3000/index.html')
   const pad=n=>page.evaluate(n=>padButton(n),n)
   const state=()=>page.evaluate(()=>screenName())
   const cash=()=>page.evaluate(()=>fundsNow())
   const focused=()=>page.evaluate(()=>document.activeElement.id)
   const wait=()=>page.waitForFunction(()=>screenName()==='playing')
   const shot=async name=>{if(process.env.SNAPSHOTS)await page.screenshot({path:process.env.SNAPSHOTS+'/next-match-'+name+'.jpg',quality:93})}
   async function fresh(map,side,rival,raid=null){
     await wait()
     assert.deepEqual(await page.evaluate(()=>info()),{
       map,teams:[...Array(5).fill(side),...Array(5).fill(rival)],raid,
       clock:240,scores:[0,0],wins:[0,0],rounds:3,target:15,kills:true,played:0,clean:true
     })
     assert.equal(await page.textContent('#rule'),raid===null?'15 KILLS':'STASH 0/3')
     assert.ok(await page.isVisible('#hud')&&await page.isHidden('#scores')&&await page.isHidden('#killcam'))
   }
   async function finish(rounds,scored=false){
     const before=await cash()
     for(let i=1;i<=rounds;i++){
       await page.evaluate(score=>expire(score),scored)
       if(i===rounds)break
       assert.equal(await state(),'round')
       assert.equal(await page.locator('#nextMatch').count(),0)
       assert.equal(await cash(),before)
       await page.click('#nextRound')
       await wait()
     }
   }
   async function results(title,balance){
     await passReport(page)
     assert.equal(await state(),'over')
     assert.equal(await page.textContent('#dialog h2'),title)
     assert.equal(await cash(),balance)
     for(const id of ['again','nextMatch','openShop','quit'])assert.ok(await page.isVisible('#'+id))
     assert.equal(await focused(),'again')
     assert.ok(await page.locator('.matchActions button').evaluateAll(buttons=>
       buttons.length===2&&buttons.every(b=>b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1)))
   }

   await checkDraw(page)
   await page.click('#play')
   await setupMap(page,0,1)
   await page.click('[data-stop="5"]')
   await page.click('#moreRounds')
   for(let i=0;i<3;i++)await page.click('#lowerTarget')
   await page.click('#scoring')
   await launch(page)
   await fresh(5,0,1)
   await finish(2,true)
   assert.equal(await state(),'finale')
   await page.keyboard.press('Escape')
   await results('VICTORY',450)
   assert.deepEqual(await page.locator('.matchStats b').allTextContents(),['2','0','1'])
   await shot('win')
   await page.click('#watchAgain')
   await page.keyboard.press('Escape')
   await results('VICTORY',450)
   await page.click('#openShop')
   await page.keyboard.press('Escape')
   await results('VICTORY',450)
   await page.evaluate(()=>drawNext([0,.25,.75]))
   await page.keyboard.press('Tab')
   assert.equal(await focused(),'nextMatch')
   await page.keyboard.press('Enter')
   assert.equal(await state(),'loadout')
   await page.keyboard.press('Escape')
   await results('VICTORY',450)
   await page.evaluate(()=>drawNext([0,.25,.75]))
   await page.click('#nextMatch')
   await page.keyboard.press('Enter')
   await fresh(6,0,3,0)
   console.log('Win, rewatch, shop and keyboard Next Match passed')

   await finish(2)
   assert.equal(await state(),'finale')
   await pad(1)
   await results('DEFEAT',750)
   await pad(15)
   assert.equal(await focused(),'nextMatch')
   await shot('pad')
   await page.evaluate(()=>drawNext([.94,0,0]))
   await pad(0)
   assert.equal(await state(),'loadout')
   await pad(0)
   await fresh(5,0,1)
   console.log('Loss, controller focus, Next Match and restored scoring passed')

   await finish(3)
   await page.setViewportSize({width:320,height:568})
   await results('DRAW',1125)
   assert.ok(await page.locator('#nextMatch').evaluate(button=>{
     const bounds=button.getBoundingClientRect(),panel=button.closest('#dialog').getBoundingClientRect()
     return bounds.top>=panel.top&&bounds.bottom<=panel.bottom
   }))
   await shot('mobile')
   await page.evaluate(()=>drawNext([0,.65,.1]))
   await page.tap('#nextMatch')
   await page.tap('#deploy')
   await fresh(6,0,6,1)
   await finish(2)
   await page.keyboard.press('Escape')
   await results('VICTORY',1575)
   await page.tap('#again')
   await page.tap('#deploy')
   await fresh(6,0,6,1)
   await page.keyboard.press('p')
   assert.equal(await page.locator('#nextMatch').count(),0)
   await page.click('#quit')
   assert.equal(await state(),'home')
   assert.equal(await cash(),1575)
   assert.deepEqual(errors,[])
   console.log('Draw, mobile Next Match, Stash roles, Rematch, cash and all ten map draws passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
