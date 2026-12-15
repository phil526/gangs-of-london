// Run the game's movement and bot decisions in isolation on real map geometry.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
import {posePlayer} from './replay.js'
window.testCrouch=()=>{
 init(()=>{})
 function advancePlayer(frames){
   for(let i=0;i<frames;i++){
     vitals.tick(.02,player.hp,0,0,player.dead)
     time+=.02;human(.02)
   }
 }
 function toggle(){
   keys.slide=true
   advancePlayer(35)
 }
 function scenario(map,label,x,z,bx,bz,upper=false){
   start([0,1],map)
   const check=(ok,msg)=>{if(!ok)throw Error(label+' '+msg)}
   const rival=actors[teamSize]
   for(const a of actors)if(a!==player&&a!==rival)a.dead=99
   check(free(x,z,upper)&&free(bx,bz,upper),'invalid positions')
   Object.assign(player,{x,z,y:upper?DECK:ground(z),upper})
   Object.assign(rival,{x:bx,z:bz,y:upper?DECK:ground(bz),upper,roaming:false,waitCover:99})
   function visibility(exposed,phase){
     const d=dist(rival,player)
     const range=wall(rival,(player.x-rival.x)/d,(player.z-rival.z)/d,(eyeHeight(player)-eyeHeight(rival))/d)
     check(exposed?range>d:range<d,phase+' obstruction')
     check(sight(rival,player)===exposed,phase+' bot sight')
     const hp=player.hp
     rival.cd=0
     window.botTurn=true
     bot(rival,0) // Keep the observer in the same place for each comparison.
     window.botTurn=false
     check((rival.cd>0)===exposed&&(player.hp<hp)===exposed,phase+' bot damage')
   }
   visibility(true,'standing')
   toggle()
   visibility(false,'crouched')
   advancePlayer(100)
   const height=eyeHeight(player)-player.y
   check(low>.99&&height>=.8&&height<=.85&&Math.abs(cam.position.y-eyeHeight(player))<.04,'persistent low view')
   check(Math.abs(cam.rotation.z)<.01&&Math.abs(cam.fov-68)<.1,'level camera')
   visibility(false,'waiting')
   if(map===HYDE_PARK){
     const sample={pace,walk,run,low,pitch}
     posePlayer(player,{...player,heading:yaw+pi,kick},sample,sample,0,0,time,true,0)
     player.char.a.updateMatrixWorld(true)
     for(const foot of player.char.feet){
       const floor=new T.Box3().setFromObject(foot,true).min.y
       check(Math.abs(floor-player.y)<.02,'replay foot placement '+floor)
     }
   }
   toggle()
   check(low<.01,'stand toggle')
   visibility(true,'standing again')
   if(map===SQUARE){
     toggle()
     keys.aim=true;advancePlayer(30)
     check(aim>.95&&low>.99,'aiming raised player')
     visibility(false,'aiming')
     keys.aim=false
     keys.KeyD=true;advancePlayer(85);keys.KeyD=false
     check(low>.99&&player.x>x+3,'crouch movement')
     visibility(true,'in the open')
     keys.Space=true;advancePlayer(1)
     check(!grounded,'jump')
     advancePlayer(40)
     check(grounded&&low<.01,'jump clears crouch')
     toggle()
     spawn(player)
     advancePlayer(35)
     check(low<.01&&eyeHeight(player)-player.y>1.5,'respawn clears crouch')

     // Hold sprint through the slide, resume it from cover, or stop moving
     // until the slide ends. None should require a second crouch press.
     for(const input of ['held sprint','fresh sprint','restart movement','touch sprint']){
       resetKeys()
       spawn(player)
       Object.assign(player,{x:0,z:52})
       if(input==='touch sprint'){keys.y=-1;keys.stickSprint=true}
       else keys.KeyW=keys.ShiftLeft=true
       advancePlayer(20)
       keys.slide=true
       advancePlayer(10)
       check(slide>0&&low>.95,input+' did not slide')
       if(input==='fresh sprint')keys.ShiftLeft=false
       if(input==='restart movement')keys.KeyW=false
       for(let i=0;i<50&&slide>0;i++)advancePlayer(1)
       check(!slide,input+' slide did not end')
       if(input==='fresh sprint'||input==='restart movement'){
         advancePlayer(10)
         check(low>.99&&run<.01,input+' left cover prematurely')
         keys.KeyW=keys.ShiftLeft=true
         advancePlayer(1)
       }
       check(run>.1&&low<.9,input+' did not resume on the first free frame')
       const from=player.z
       advancePlayer(15)
       check(from-player.z>2&&run>.95&&low<.02,input+' failed to regain full sprint')
     }
     resetKeys()
     console.log('Sprint recovery after slides passed for keyboard and touch movement')
   }
   console.log(label+' passed')
 }
 scenario(0,'Arcade palm planter',5.5,16.4,5.5,8.5)
 scenario(1,'Brixton planter',11.9,-14.4,3,-14.4)
 scenario(2,'Tube bench',4.1,7.35,4.1,-.5)
 scenario(3,'Chinatown counter',1.15,1.7,1.15,-7)
 scenario(ESTATE,'Grahame Rise raised bed',10,52,10,43)
 scenario(SQUARE,'Trafalgar Square planter',7,34.2,7,25)
 scenario(HYDE_PARK,'Hyde Park fixed bench',-7.65,43,0,43)
 scenario(HYDE_PARK,'Hyde Park loose bench',7.65,43,0,43)
 scenario(WESTFIELD,'Westfield lower car',-8.55,-1.667,0,-1.667)
 scenario(WESTFIELD,'Westfield upper car',-8.55,-5,0,-5,true)
 scenario(GRANARY,'Granary Square planter',5.43,18,5.43,9)
 scenario(PEMBURY,'Pembury court wall',1.6,11.8,1.6,3)
}
`
;(async()=>{
 const js=esbuild.buildSync({stdin:{contents:fs.readFileSync('src/game.js','utf8')+fixture,
   resolveDir:path.resolve('src')},bundle:true,write:false}).outputFiles[0].text
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const page=await browser.newPage({viewport:{width:960,height:540}})
   const errors=new Set()
   page.on('pageerror',e=>errors.add(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.add(m.text());else if(m.type()==='log')console.log(m.text())})
   // Eliminate random misses during each bot decision only.
   await page.addInitScript(()=>{const roll=Math.random;Math.random=()=>window.botTurn?.1:roll()})
   const body=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
   await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body}))
   await page.goto('http://localhost:3000/index.html',{timeout:120000})
   await page.evaluate(()=>document.fonts.ready)
   await page.evaluate(()=>testCrouch())
   assert.deepEqual([...errors],[])
 }finally{await browser.close()}
})()
