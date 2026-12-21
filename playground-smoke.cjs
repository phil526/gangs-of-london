const {setupMap}=require('./match-fixture.cjs')
// Send real keyboard events to main.js. The test owns the simulation clock
// so a slow renderer cannot skip the middle of a ladder or a bridge crossing.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const esbuild=require('esbuild'),{chromium}=require('playwright')
const {CHROMIUM_PATH,SNAPSHOTS}=process.env
const fixture=`
window.fortTest={
 prepare(carry){
   if(active!==HYDE_PARK)throw Error('Wrong park')
   for(const a of actors.slice(1)){
     a.dead=120;a.char.a.visible=a.marker.visible=false
   }
   if(carry){
     spawn(player)
     Object.assign(player,stash.home)
     stash.step(.01,clock)
     if(stash.carrier!==player)throw Error('No stash pickup')
   }
   // Start on the ground beyond the ladder. Never set fort mode or lift
   // the player into the air in the fixture.
   Object.assign(player,{x:20.9,z:-4.4})
   yaw=pi/2;pitch=0
 },
 look(angle,tilt){
   yaw=angle;pitch=tilt
 },
 advance(frames,axis,target,sign){
   let peak=player.y,headroom=0
   for(let i=0;i<frames;i++){
     if(axis&&(player[axis]-target)*sign>=0)break
     simulate(.01)
     peak=Math.max(peak,player.y)
     headroom=Math.max(headroom,altitude)
   }
   const {x,y,z,fort,dead}=player
   return {x,y,z,fort:!!fort,dead,peak,headroom,eye:cam.position.y}
 },
 prompt(){
   updateHud()
   const hint=$('fortHint')
   return hint.hidden?'':hint.textContent
 },
 bridgeSight(){
   const {x,y,z}=player
   const below={x,y:0,z},ahead={x,y,z:z+1}
   return {
     across:sight(player,ahead),
     down:sight(player,below),
     up:sight(below,player),
     diagonal:sight(below,ahead)
   }
 },
 render(){
   tick(0)
   if(renderer.getContext().getError())throw Error('WebGL error at the fort')
 },
 drop(){
   const rival=actors[teamSize]
   if(stash.carrier!==player||!player.fort)throw Error('Missing tower carrier')
   rival.dead=0
   damage(rival,player,100)
   stash.step(.01,clock)
   const p=stash.drop
   if(!player.dead||!p||stash.carrier||!free(p.x,p.z))throw Error('Inaccessible stash drop')
   return {x:p.x,z:p.z}
 }
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'playground-input',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace(/^requestAnimationFrame\(frame\)$/m,'window.inGame=()=>state==="playing"')}))
   }
 }]})).outputFiles[0].text
 const body=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const page=await browser.newPage({viewport:{width:1280,height:720}})
   page.setDefaultTimeout(120000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,600))})
   await page.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{}})
   await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body}))
   await page.goto('http://localhost:3000/index.html')
   await page.click('#play')
   await setupMap(page,0,1)
   await page.click('.stop[aria-label="HYDE PARK"]')
   await page.click('#depart');await page.click('#deploy')
   await page.waitForFunction(()=>window.inGame?.())
   await page.evaluate(()=>fortTest.prepare(false))

   const turn=(angle,tilt=0)=>page.evaluate(args=>fortTest.look(...args),[angle,tilt])
   const advance=(...args)=>page.evaluate(args=>fortTest.advance(...args),args)
   const prompt=()=>page.evaluate(()=>fortTest.prompt())
   const check=(ok,label,p)=>assert.ok(ok,label+' '+JSON.stringify(p))
   async function move(axis,target,sign,key='w'){
     await page.keyboard.down(key)
     const p=await advance(450,axis,target,sign)
     await page.keyboard.up(key)
     check((p[axis]-target)*sign>=0,'Blocked approaching '+axis+'='+target,p)
     return p
   }
   async function shot(name){
     if(!SNAPSHOTS)return
     await page.evaluate(()=>fortTest.render())
     await page.screenshot({path:path.join(SNAPSHOTS,'playground-'+name+'.jpg'),quality:95})
   }
   async function platform(z){
     const p=await advance(56)
     check(p.fort&&Math.abs(p.x-16.8)<.32&&Math.abs(p.z-z)<.32&&Math.abs(p.y-2.505)<.04,'Tower floor',p)
     check(Math.abs(p.eye-p.y-1.59)<.05,'Tower eye height',p)
     assert.equal(await prompt(),'')
   }
   async function clearance(ceiling){
     await page.keyboard.down('Space')
     const p=await advance(80)
     await page.keyboard.up('Space')
     check(Math.abs(p.headroom-ceiling)<.01,'Jump clearance',p)
   }
   await advance(6)
   assert.match(await prompt(),/ladder/i)
   await shot('ladder')
   await move('y',1,1)
   const rung=await advance(45),still=await advance(90)
   check(rung.fort&&rung.y>.9&&rung.y<2.1&&Math.abs(rung.y-still.y)<.005,'Stopped on ladder',still)
   await move('x',16.99,-1)
   await platform(-4.4)
   await clearance(0)
   await turn(Math.PI,-.29)
   await advance(5)
   await shot('bridge')
   await move('z',-.78,1)
   const middle=await advance(45)
   check(middle.fort&&middle.y>2.2&&middle.y<2.4&&Math.abs(middle.z+.6)<.3,'Bridge dip',middle)
   assert.deepEqual(await page.evaluate(()=>fortTest.bridgeSight()),{
     across:true,down:false,up:false,diagonal:false
   })
   await page.keyboard.down('d')
   const rail=await advance(45)
   await page.keyboard.up('d')
   check(rail.fort&&rail.y>2.2&&rail.x<16.6&&rail.x>=16.25,'Bridge guard rail',rail)
   await move('x',16.62,1,'a')
   await advance(45)
   await move('z',3.03,1)
   await platform(3.2)
   await turn(-Math.PI/2,-.47)
   const down=await move('y',1.4,-1)
   check(down.fort&&down.y>1.12&&down.x>18,'Controlled descent',down)
   await move('x',20.55,1)
   const bottom=await advance(45)
   check(!bottom.fort&&bottom.y===0&&bottom.x>19.5,'Ladder exit',bottom)
   assert.match(await prompt(),/ladder/i)

   // Walk back under the very same bridge in both directions.
   await turn(0)
   await move('z',-.43,-1)
   await advance(45)
   await turn(Math.PI/2)
   const below=await move('x',16.99,-1)
   check(!below.fort&&below.peak===0,'No snap onto bridge from below',below)
   await advance(45)
   await clearance(.38)
   for(const sign of [-1,1]){
     const p=await move('x',sign<0?13:20.55,sign,sign<0?'w':'s')
     check(!p.fort&&p.peak===0,'Ground passage',p)
     await advance(45)
   }
   await turn(Math.PI)
   await move('z',3.03,1)
   await advance(45)
   await turn(Math.PI/2)
   await move('x',16.99,-1)
   await platform(3.2)
   await turn(0)
   await move('z',-4.23,-1)
   await platform(-4.4)
   await turn(Math.PI/2,-.49)
   await advance(8)
   await shot('slide')
   const bend=await move('x',13.1,-1)
   check(bend.y>.95&&bend.y<1.72&&bend.z< -4.6,'Slide bend',bend)
   const landing=await advance(140)
   check(!landing.fort&&landing.y===0&&Math.abs(landing.x-9.06)<.2&&Math.abs(landing.z+5.5)<.2,'Slide exit',landing)

   await page.evaluate(()=>fortTest.prepare(true))
   await move('x',16.99,-1)
   await platform(-4.4)
   const drop=await page.evaluate(()=>fortTest.drop())
   check(Math.abs(drop.x-19.96)<.15&&Math.abs(drop.z+4.4)<.15,'Recovery near ladder',drop)
   const respawn=await advance(700)
   check(!respawn.dead&&!respawn.fort&&respawn.y===0&&respawn.z>40,'Ground respawn',respawn)
   assert.equal(await prompt(),'')
   assert.deepEqual(errors,[])
   console.log('Both ladders, rung hold, two bridge crossings, ground passage, slide, stash drop and respawn passed')
 }finally{await browser.close()}
})()
