const {setupMap,passReport}=require('./match-fixture.cjs')
// Real game, recorded plays and post-match render passes with a test clock.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
window.round=(mode)=>{
 const estate=mode==='extract'||mode==='defend'||mode==='timeout'
 if(mode==='loss')start([2,5],2,false,'CAMDEN VALE TUBE')
 else if(mode!=='player')start(estate?[0,4]:[2,5],estate?4:5,true,estate?'GRAHAME RISE':'TRAFALGAR SQUARE')
 const human=mode==='player',loss=mode==='loss',star=human?player:actors[loss||estate?9:3]
 const victim=loss?player:actors[human?7:6]
 for(const a of actors)a.cd=999
 if(mode==='extract')for(let k=1;k<=2;k++){
   stash.carrier=star
   Object.assign(star,stash.base)
   stash.step(.01,clock)
   if(stash.delivered!==k||matchOver())throw Error('Premature win')
 }
 for(let i=0;i<315;i++){
   if(mode==='extract'){
     stash.carrier=star
     Object.assign(star,{x:0,z:-27-i*.043})
   }else if(!estate){
     Object.assign(star,{x:-1+i*.005,z:26-i*.015})
     Object.assign(victim,{x:1.75-i*.005,z:12})
   }
   simulate(.01)
   if(matchOver())break
 }
 if(mode==='draw'||mode==='empty'){
   if(mode==='draw'){damage(star,victim,100);damage(actors[9],actors[4],100)}
   clock=.005
 }else if(mode==='defend'){
   damage(actors[2],actors[6],100);damage(actors[2],actors[7],100)
   stash.carrier=actors[9];damage(actors[4],actors[9],100);clock=.005
 }else if(mode==='timeout')clock=.005
 else if(!estate){
   if(loss){
     const prev=[player.x,player.y,player.z,pitch,yaw]
     // Hit the platform tiles alongside the exhibition, clear of the shutter.
     player.x=12;player.z=8.9;player.y=pitch=0;yaw=-pi/2
     shoot()
     ;[player.x,player.y,player.z,pitch,yaw]=prev
     if(!window.dust())throw Error('Missing station dust in fixture')
   }
   if(human)damage(star,actors[6],100)
   damage(star,victim,100)
   if(human){
     // Keep this streak highlight through the MVP's death and a later winner.
     damage(actors[9],player,100)
     for(let i=0;i<550;i++)simulate(.01)
     scores[0]=series.target-1;damage(actors[1],actors[8],100)
   }else scores[star.team]=series.target
 }
 tick(0.01)
 // The player's own deciding fall is replayed first, so allow for both.
 for(let i=0;closing&&i<400;i++)tick(.02)
 return scores
}
window.snapshot=()=>({clock,time,scores,tags,deaths,hp:actors.map(a=>a.hp),stats:actors.map(a=>a.stats),funds:cash()})
window.spray=()=>blood.visible
window.dust=()=>maps[2].stage.children.some(o=>o.isSprite&&o.visible)
window.playerX=()=>player.char.a.position.x
window.disableBlood=()=>setBlood(false)
window.poses=()=>actors.map(a=>[a.char.a.visible,a.char.p.rotation.x,a.char.p.position.y,a.char.a.parent===scene,a.char.p.rotation.y,a.char.p.rotation.z,a.char.p.position.x])
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'finale-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture+"\nimport {cash} from './progression.js'"}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace('requestAnimationFrame(frame)\n','window.padFrame=t=>pollController(state,t,padActions)\n')+`
         window.stageRound=mode=>{dismiss();state='playing';return round(mode)}
         window.advanceFilm=dt=>{if(state!=='finale')throw Error(state);if(lastMatch.show.draw(dt))afterFinale()}
         window.screenName=()=>state
       `}))
   }
 }]})).outputFiles[0].text
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const page=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true})
   const errors=[]
   page.setDefaultTimeout(120000)
   page.on('pageerror',err=>{errors.push(err.message);console.error(err)})
   await page.addInitScript(()=>{
     HTMLElement.prototype.requestPointerLock=()=>{}
     const pad={buttons:[],axes:[],connected:true}
     Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
     window.pressPad=n=>{pad.buttons[n]={pressed:true};padFrame(100);pad.buttons=[];padFrame(120)}
     const original=AudioBufferSourceNode.prototype.start
     window.cues=[]
     AudioBufferSourceNode.prototype.start=function(...args){
       if(this.buffer?.sampleRate===16000)window.cues.push(this.buffer.duration)
       return original.apply(this,args)
     }
   })
   await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'}))
   await page.goto('http://localhost:3000/index.html')
   const shot=async name=>{
     if(process.env.SNAPSHOTS)await page.screenshot({path:process.env.SNAPSHOTS+'/'+name+'.jpg',quality:95,animations:'disabled'})
   }
   const draw=t=>page.evaluate(t=>advanceFilm(t),t)
   const round=mode=>page.evaluate(mode=>stageRound(mode),mode)
   const data=()=>page.evaluate(()=>snapshot())
   const poses=()=>page.evaluate(()=>poses())
   const read=id=>page.textContent('#'+id)
   await page.click('#play')
   await setupMap(page,2,5)
   await page.locator('.stop').nth(5).click()
   await page.tap('#depart');await page.tap('#deploy')
   await page.waitForSelector('#hud:not([hidden])')
   await page.keyboard.press('Tab')
   await round('player')
   const first=await data()
   assert.equal(first.funds,450)
   assert.equal(await read('winnerName'),'OLD BOYS')
   assert.equal(await read('starName'),'BIG LEN · YOU')
   assert.ok(await page.isHidden('#scores')&&await page.isHidden('#hud'))
   assert.equal(await page.locator('#lineup span').count(),5)
   assert.equal(await page.textContent('#lineup .star'),'BIG LEN')
   const before=await poses()
   assert.equal(before.filter(p=>p[0]&&!p[3]).length,5)
   await shot('winners')
   await draw(.71)
   const after=await poses()
   for(let i=0;i<5;i++)assert.notDeepEqual(before[i],after[i])
   await shot('winners2')
   for(const [width,height,name] of [[390,844,'portrait'],[430,770,'portrait-mid'],[480,650,'tablet'],[812,375,'landscape']]){
     await page.setViewportSize({width,height})
     await draw(name==='portrait'?.9:.06)
     const overlap=await page.evaluate(()=>{
       const bounds=[...document.querySelectorAll('#lineup span, #winnerName, #starRibbon, #advance')].map(el=>el.getBoundingClientRect())
       return bounds.some((b,i)=>bounds.slice(i+1).some(c=>b.left<c.right&&b.right>c.left&&b.top<c.bottom&&b.bottom>c.top))
     })
     await shot(name)
     assert.ok(!overlap,'Overlapping winner labels at '+width+' × '+height)
   }
   await page.setViewportSize({width:1366,height:768});await draw(4.2)
   assert.ok(await page.isVisible('#slowMo article'))
   const x=await page.evaluate(()=>playerX())
   await draw(1.53);await shot('mvp')
   // The fixture moves 0.5 m per game second. Playback is half speed.
   assert.ok(Math.abs(await page.evaluate(()=>playerX())-x-.25*1.53)<.01)
   await draw(1.89);await shot('reverse')
   await draw(.89);await shot('hit')
   assert.equal(await page.evaluate(()=>spray()),true)
   assert.equal(await read('moment'),'ELIMINATED AMAN')
   await draw(.91);await shot('fall')
   await draw(.4)
   await passReport(page)
   assert.ok(await page.isVisible('#again'))
   assert.deepEqual(await data(),first)
   assert.deepEqual(await page.evaluate(()=>cues),[5.4,1.4])
   await shot('results')
   await page.click('#watchAgain')
   await page.keyboard.press('Space')
   assert.ok(await page.isVisible('#slowMo article'))
   await page.tap('#advance')
   await page.click('#openShop');await page.click('#close')
   assert.deepEqual(await data(),first)
   await page.click('#again');await page.click('#deploy')
   await page.waitForSelector('#hud:not([hidden])')
   const fresh=await poses()
   assert.ok(fresh.every(p=>p[3])&&fresh.filter(p=>p[0]).length===9)
   assert.deepEqual((await data()).scores,[0,0])
   console.log('Celebration, rewatch, single payout, audio and clean rematch passed')
   await page.evaluate(()=>disableBlood())
   await round('loss')
   assert.equal(await read('winnerName'),'SPICE BOYS')
   assert.equal(await read('starName'),'IMRAN')
   await shot('loss')
   await page.evaluate(()=>pressPad(0))
   assert.ok(await page.isVisible('#slowMo article'))
   assert.equal(await page.evaluate(()=>dust()),false)
   await draw(4.34)
   assert.equal(await page.evaluate(()=>spray()),false)
   assert.equal(await read('moment'),'ELIMINATED BIG LEN')
   await page.evaluate(()=>pressPad(1))
   assert.equal(await page.evaluate(()=>screenName()),'report');await passReport(page)
   assert.equal(await page.evaluate(()=>screenName()),'over')
   await round('draw')
   assert.ok(await page.isHidden('#champions')&&await page.isVisible('#slowMo article'))
   await page.keyboard.press('Escape')
   await round('empty')
   assert.ok(await page.isHidden('#finale'))
   await passReport(page)
   assert.equal(await page.textContent('#dialog h2'),'DRAW')
   console.log('Rival MVP, controller and draws passed')
   await round('extract')
   assert.equal(await read('starName'),'RORY')
   await page.tap('#advance')
   await draw(4.7)
   assert.equal(await read('moment'),'STASH EXTRACTED')
   await shot('extraction')
   await page.keyboard.press('Escape')
   await round('defend')
   assert.equal(await read('starName'),'PC JONES')
   assert.equal(await read('moment'),'CARRIER STOPPED')
   await page.evaluate(()=>pressPad(1))
   await round('timeout')
   assert.equal(await read('moment'),'STASH DEFENDED')
   await page.tap('#advance');await draw(2)
   await page.tap('#advance')
   assert.deepEqual(errors,[])
   console.log('Stash extraction, defending MVP and scoreless defence passed')
 }finally{await browser.close()}
})()
