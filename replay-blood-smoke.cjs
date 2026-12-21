const {setupMap}=require('./match-fixture.cjs')
// Run a controlled life and inspect the actual Kill Cam render pass. The
// production mixer, damage handler and replay clock run unmodified.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
window.setupReplay=()=>{
 const draw=renderer.render.bind(renderer)
 const sprays=scene.children.filter(o=>o.name==='Kill Cam impact')
 let shown
 renderer.render=(world,camera)=>{
   if(world===scene&&!$('killcam').hidden){
     shown=sprays.filter(o=>o.visible&&o.material.opacity>0).length
   }
   draw(world,camera)
 }
 window.playReplay=(steps,enabled=true)=>{
   setBlood(enabled)
   shown=0
   for(let i=0;i<steps;i++)simulate(.01)
   tick(0)
   return {shown,leaked:sprays.some(o=>o.visible),replaying:!$('killcam').hidden,
     hp:player.hp,kills:actors[9].stats.kills,deaths:player.stats.deaths}
 }
}
window.recordLife=(short=false)=>{
 for(const a of actors)a.cd=99
 const shooter=actors[9]
 Object.assign(player,{x:11.35,y:0,z:4.65,guard:0})
 Object.assign(shooter,{x:8.05,y:0,z:4.65,duck:0})
 yaw=Math.PI/2
 // Fixed positions on Camden Vale's platform keep the target in frame.
 // Use a real assist and a real non-lethal hit before the terminal event.
 for(let i=0;i<(short?4:420);i++){
   time+=.01
   if(i===119)damage(actors[8],player,13)
   if(i===249)damage(shooter,player,13)
   capture(actors,time,eyeHeight,yaw,pitch,walk,run,pace,low,altitude,kick)
 }
 shooter.pulse=1
 damage(shooter,player,100)
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'replay-blood-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace(/^requestAnimationFrame\(frame\)$/m,'')}))
   }
 }]})).outputFiles[0].text
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const page=await browser.newPage({viewport:{width:1250,height:700}})
   const errors=[]
   page.setDefaultTimeout(120000)
   page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
   await page.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{}})
   await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'}))
   await page.goto('http://localhost:3000/index.html')
   await page.click('#play')
   await setupMap(page,0,1)
   await page.locator('.stop').nth(2).click()
   await page.click('#depart');await page.click('#deploy')
   await page.waitForSelector('#hud:not([hidden])')
   await page.evaluate(()=>{setupReplay();recordLife()})
   let life=1
   async function check(steps,shown,enabled=true,replaying=true){
     const state=await page.evaluate(args=>playReplay(...args),[steps,enabled])
     assert.deepEqual(state,{shown,leaked:false,replaying,hp:replaying?0:100,kills:life,deaths:life})
   }
   await check(320,0) // The assisting rival's hit must not be attributed to the killer.
   assert.equal(await page.textContent('#killerName'),'Marlo')
   await check(138,2) // First hit from Marlo.
   await check(0,0,false)
   await check(0,2)
   await check(56,0) // Faded.
   await check(102,0) // No early burst before the lethal frame.
   await check(21,2)
   if(process.env.SNAPSHOTS)await page.screenshot({path:process.env.SNAPSHOTS+'/killcam.jpg',quality:95})
   await check(0,0,false)
   await check(30,0,true,false)
   console.log('Confirmed killer hits, lethal timing, toggle, score integrity and normal respawn passed')
   life++
   await page.evaluate(()=>recordLife(true))
   await check(458,0) // No retained hit from the previous life.
   await check(179,2)
   await page.click('#skipReplay')
   await check(1,0,true,false)
   assert.deepEqual(errors,[])
   console.log('Short replay, late skip and cleanup passed')
 }finally{await browser.close()}
})()
