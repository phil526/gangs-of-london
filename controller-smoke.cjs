// Test the browser's standard Xbox layout against the real menus and simulation.
// Inject the pad and clock into this bundle only. No test hooks ship in the game.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
window.advance=n=>{
 for(const bot of actors.slice(1))bot.cd=99
 for(let j=0;j<n;j++)simulate(.01)
 updateHud()
 return {x:player.x,z:player.z,yaw,pitch,altitude,slide,aim,slot,rounds,reload,rush,dead:player.dead,run}
}
window.callNow=()=>{call=4}
window.counter=()=>{player.x=0;player.z=52;updateHud()}
window.knockdown=()=>{damage(actors[5],player,100);advance(60)}
window.endRound=()=>finish([20,8],2,1,null,2)
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'pad-test',setup(build){
     build.onLoad({filter:/[/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace('requestAnimationFrame(frame)\n','window.padFrame=t=>pollController(state,t,padActions)\n')+
       '\nwindow.screenName=()=>state'}))
   }
 }]})).outputFiles[0].text
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const p=await browser.newPage({viewport:{width:1250,height:700}})
   const errors=[]
   p.setDefaultTimeout(120000)
   p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
   await p.addInitScript(()=>{
     const pad={id:'Xbox Wireless Controller',mapping:'standard',index:1,connected:true}
     window.plug=true
     Object.defineProperty(navigator,'getGamepads',{value:()=>[null,window.plug?pad:null]})
     localStorage.setItem('gangs-of-london.armoury.v1',JSON.stringify({cash:1050,owned:[]}))
     let t=0
     window.send=(buttons=[],axes=[],n=0)=>{
       pad.axes=axes
       pad.buttons=Array.from({length:17},(_,i)=>({pressed:buttons.includes(i),value:buttons.includes(i)?1:0}))
       padFrame(t+=16)
       return screenName()==='playing'?advance(n):screenName()
     }
   })
   await p.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'}))
   await p.goto('http://localhost:3000/index.html')
   const shot=async name=>{if(process.env.SNAPSHOTS)await p.screenshot({path:process.env.SNAPSHOTS+'/pad-'+name+'.jpg',quality:93})}
   const send=(...args)=>p.evaluate(args=>send(...args),args)
   const tap=async i=>{await send([i]);return send()}
   const focus=()=>p.evaluate(()=>document.activeElement.id)
   await send([],[.07,-.06,.06,.06])
   assert.ok(await p.isHidden('#padHelp'))
   await tap(13);assert.equal(await focus(),'controls')
   await tap(0);assert.match(await p.innerText('#mappings'),/LT \/ RT/)
   await shot('controls')
   await tap(1);await tap(13);await tap(13);await tap(0)
   assert.equal(await focus(),'volume')
   await tap(14);assert.equal(await p.inputValue('#volume'),'55')
   for(let i=0;i<9;i++)await tap(13)
   assert.equal(await focus(),'timeMap')
   const mode=()=>p.locator('#timeOfDay [aria-pressed=true]').getAttribute('data-mode')
   assert.equal(await mode(),'night')
   await tap(14)
   assert.equal(await p.inputValue('#timeMap'),'2')
   assert.equal(await mode(),'day')
   await tap(13);await tap(15);await tap(0)
   assert.equal(await mode(),'evening')
   await tap(1);await tap(3)
   assert.equal(await p.evaluate(()=>screenName()),'shop')
   await tap(0);assert.equal(await p.textContent('#funds'),'£750')
   await tap(1)
   await shot('home')
   await send([0]);await send([0]);await send()
   assert.equal(await p.locator('.chosen').count(),0)
   await tap(0);await tap(1);assert.equal(await p.locator('.chosen').count(),0)
   await tap(0);await tap(0)
   assert.equal(await p.textContent('#district'),'CHINATOWN')
   assert.equal(await mode(),'night')
   await send([], [0,-1]);await send()
   assert.equal(await p.textContent('#district'),'CAMDEN VALE TUBE')
   assert.equal(await mode(),'evening')
   for(const next of ['night','random','day','evening','night','random']){
     await tap(2)
     assert.equal(await mode(),next)
   }
   await shot('station')
   await tap(14);assert.equal(await p.textContent('#district'),'GRAHAME RISE')
   assert.equal(await mode(),'day')
   await tap(2);assert.equal(await p.textContent('#target'),'HOLD THE STASH')
   assert.equal(await mode(),'day')
   await tap(3);assert.equal(await mode(),'evening')
   assert.equal(await p.textContent('#target'),'HOLD THE STASH')
   await shot('map')
   await tap(13);assert.equal(await p.textContent('#district'),'CHINATOWN')
   assert.equal(await mode(),'night')
   await tap(2);assert.equal(await mode(),'random')
   assert.equal(await p.textContent('#scoring'),'POINTS')
   console.log('Controller menus, settings, purchases, crews, map and roles passed')
   await tap(0)
   await p.waitForSelector('#hud:not([hidden])')
   const start=await send([],[],2)
   const idle=await send([],[.09,-.08,.07,-.08],30)
   assert.deepEqual([idle.x,idle.z,idle.yaw,idle.pitch],[start.x,start.z,start.yaw,start.pitch])
   const walk=await send([],[.6,0,0,0],20)
   assert.ok(walk.x>start.x+.15&&walk.x<start.x+.65)
   const run=await send([10],[0,-1,0,0],50)
   assert.ok(run.run>.65&&run.z<start.z-3)
   assert.ok((await send([1],[0,-1],5)).slide>0)
   await send([],[],90)
   assert.ok((await send([0],[],15)).altitude>.2)
   await send([],[],75)
   const view=await send([],[0,0,.7,-.6],30)
   assert.ok(view.yaw<-.1&&view.pitch>.05)
   const fire=await send([6,7],[],25)
   assert.ok(fire.rounds<30&&fire.aim>.8)
   await send([],[],10)
   assert.ok((await send([2],[],5)).reload>0)
   await send([],[],150)
   assert.equal((await tap(3)).slot,4)
   assert.equal((await tap(4)).slot,0)
   assert.equal((await tap(11)).slot,4)
   assert.equal((await tap(5)).slot,0)
   await p.evaluate(()=>callNow());await send([12],[],3)
   assert.ok((await send()).rush>11)
   await send([8]);await send([8]);await send()
   assert.ok(await p.isVisible('#scores'))
   await tap(1);assert.ok(await p.isHidden('#scores'))
   await send([9],[0,-1]);await send([],[0,-1])
   assert.equal(await focus(),'continue')
   await send()
   await tap(9);await p.evaluate(()=>counter())
   assert.match(await p.textContent('#shopPrompt'),/X/)
   await tap(2);await tap(0)
   assert.equal((await send()).slot,1)
   await p.evaluate(()=>knockdown())
   assert.ok(await p.isVisible('#killcam'))
   await tap(0);assert.ok(await p.isHidden('#killcam'))
   assert.equal((await send([],[],220)).dead,0)
   await send([7],[0,-1],2)
   await p.evaluate(()=>window.plug=false)
   assert.equal(await send(),'paused')
   await p.evaluate(()=>window.plug=true)
   await tap(9)
   const fresh=await send([],[],25)
   assert.equal((await send([],[],25)).rounds,fresh.rounds)
   await p.keyboard.down('w')
   const mixed=await send([],[],10)
   await p.keyboard.up('w')
   assert.ok(mixed.z<fresh.z)
   await p.evaluate(()=>endRound());await tap(13)
   assert.equal(await p.evaluate(()=>screenName()),'over')
   await tap(1);assert.equal(await p.evaluate(()=>screenName()),'home')
   assert.deepEqual(errors,[])
   console.log('Sticks, triggers, actions, slots, scoreboard, shop, replay, hot-plug, keyboard and results passed')
 }finally{await browser.close()}
})()
