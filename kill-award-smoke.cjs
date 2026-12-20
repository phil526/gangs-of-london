// Use real combat events and the match HUD with a deterministic clock.
const assert=require('node:assert/strict'),fs=require('node:fs'),esbuild=require('esbuild')
const {chromium}=require('playwright')
const fixture=`
window.awards={
 reset(mode){
   start([0,1],mode==='stash'?4:5,false,'TEST',{kills:mode==='kills',rounds:1,target:5})
   for(const a of actors)a.cd=99
   Object.assign(actors[5],{x:0,z:41})
   tick(.01)
 },
 hit(from,to,amount){
   damage(actors[from],actors[to],amount)
   updateHud()
   return scores.slice()
 },
 advance(seconds){time+=seconds;updateHud()},
 respawn(){spawn(player);player.guard=0;updateHud()},
 rush(){rush=10},
 carrier(){stash.carrier=actors[5]},
 draw(){tick(.01)}
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'award-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace(/^requestAnimationFrame\(frame\)$/m,'window.loadArena=()=>{settings.quality=70;venue=5;begin([0,1])}') }))
   }
 }]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const p=await browser.newPage({viewport:{width:1366,height:768}})
   p.setDefaultTimeout(90000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{}})
   await p.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}))
   await p.goto('http://localhost:3000/index.html')
   const act=(name,...args)=>p.evaluate(([name,args])=>awards[name](...args),[name,args])
   const hit=(id,amount=100)=>act('hit',0,id,amount)
   const txt=selector=>p.textContent(selector)
   const shot=async name=>{
     if(!process.env.SNAPSHOTS)return
     await p.screenshot({path:process.env.SNAPSHOTS+'/kill-'+name+'.jpg',quality:95})
   }
   await p.evaluate(()=>loadArena())
   await p.waitForSelector('#hud:not([hidden])')
   await act('reset')
   await hit(5,35)
   await act('hit',1,6,100)
   assert.ok(await p.isHidden('#killAward'))
   assert.equal(await txt('#scoreXP'),'0 XP')
   assert.deepEqual(await hit(5),[2,0])
   await act('draw')
   assert.ok(await p.isVisible('#killAward'))
   assert.equal(await txt('#killXP'),'100')
   assert.equal(await txt('#killLog strong'),'+1 PT')
   assert.equal(await p.locator('#killLog svg').count(),1)
   await hit(5)
   assert.equal(await txt('#scoreXP'),'100 XP')
   await shot('single')
   await act('advance',1.4)
   await act('rush')
   assert.deepEqual(await hit(7),[4,0])
   assert.equal(await txt('#killXP'),'200')
   assert.equal(await txt('#killLog>div:last-child strong'),'+2 PTS')
   assert.match(await txt('#killLog'),/DOUBLE KILL.*RUSH HOUR/)
   await shot('double')
   await act('advance',2.3)
   assert.ok(await p.isHidden('#killAward'))
   assert.deepEqual(await hit(8),[5,0])
   assert.equal(await txt('#killLog strong'),'+1 PT')
   assert.equal(await txt('#killXP'),'100')
   assert.equal(await txt('#scoreXP'),'300 XP')
   assert.ok(await p.locator('#ribbon').evaluate(el=>el.classList.contains('milestone')))
   console.log('Single, rapid double, Rush Hour, target cap, expiry, streak bonus and duplicate handling passed')
   await act('reset','stash')
   assert.equal(await txt('#scoreXP'),'0 XP')
   await act('carrier')
   assert.deepEqual(await hit(5),[0,0])
   assert.match(await txt('#killLog'),/CARRIER DOWN/)
   assert.equal(await p.locator('#killLog strong').count(),0)
   assert.equal(await txt('#scoreXP'),'100 XP')
   await act('hit',6,0,100)
   assert.ok(await p.isHidden('#killAward'))
   await act('respawn')
   await hit(6)
   assert.match(await txt('#killLog'),/REVENGE/)
   assert.equal(await txt('#killXP'),'100')
   await act('reset','kills')
   await p.emulateMedia({reducedMotion:'reduce'})
   await p.setViewportSize({width:844,height:390})
   await act('rush')
   for(let i=5;i<10;i++)assert.deepEqual(await hit(i),[i-4,0])
   assert.equal(await txt('#killXP'),'500')
   assert.equal(await p.locator('#killLog svg').count(),3)
   assert.equal(await txt('#killLog>div:last-child strong'),'+1')
   assert.equal(await p.locator('#killXP span').evaluate(el=>el.getAnimations().length),0)
   for(const width of [844,390]){
     await p.setViewportSize({width,height:width===844?390:844})
     const box=await p.locator('#killLog').boundingBox()
     assert.ok(box&&box.x+box.width<=width,'HUD fits at '+width)
     const ribbon=await p.locator('#ribbon').boundingBox()
     assert.ok(box.y+box.height<ribbon.y,'Skulls must clear the streak ribbon')
     await shot('compact-'+width)
   }
   assert.match(await txt('#careerXP'),/1,000 XP/)
   await act('draw')
   assert.ok(await p.isVisible('#killAward.ending'),'Final kill survives the transition to the podium')
   await p.keyboard.press('Escape')
   assert.equal(await txt('#matchXP'),'500 XP')
   assert.ok(await p.isHidden('#killAward'))
   await p.reload()
   await p.evaluate(()=>loadArena())
   await p.waitForSelector('#hud:not([hidden])')
   assert.match(await txt('#careerXP'),/1,000 XP/)
   assert.equal(await txt('#scoreXP'),'0 XP')
   assert.ok(await p.isHidden('#killAward'))
   assert.deepEqual(errors,[])
   console.log('Stash and Kills modes, carrier, revenge, compact screens, reduced motion and career XP across reload passed')
 }finally{await browser.close()}
})()
