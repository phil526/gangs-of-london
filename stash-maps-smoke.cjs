const {chromium}=require('playwright'),fs=require('fs'),esbuild=require('esbuild')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1050,height:600}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text());else if(m.type()==='log')console.log(m.text())})
const src=fs.readFileSync('src/game.js','utf8')+`
import {rampGuide} from './decks.js'
window.sim=()=>{
 init(()=>{})
 const check=(ok,msg)=>{if(!ok)throw Error(active+' / '+msg)}
 for(const venue of [HYDE_PARK,WESTFIELD])for(const defend of [false,true]){
   const begin=()=>start([0,1],venue,defend)
   begin()
   const {home,base,raid}=stash
   check(raid===+defend&&!$('objective').hidden&&$('rule').textContent==='STASH 0/3','role')
   check(actors.length===10&&actors.every(a=>!a.upper&&free(a.x,a.z)&&actors.every(b=>a===b||dist(a,b)>2)),'spawn')
   check(free(base.x,base.z)&&free(home.x,home.z,home.upper),'objective positions')
   for(const s of [-1,1])check(atShop({x:0,z:52*s})&&free(0,52*s),'shop')
   const open=grid.filter(p=>p.open)
   const reached=new Set([open[0]])
   for(const p of reached)for(const i of p.edges)reached.add(grid[i])
   check(reached.size===open.length&&open.length>(venue===WESTFIELD?6800:3700),'disconnected arena '+reached.size+'/'+open.length)
   check(props.pieces.some(p=>p.kind==='glass'),'missing glass')
   if(venue===HYDE_PARK){
     const benches=props.pieces.filter(p=>p.kind==='chair')
     check(benches.length>=8&&benches.some(p=>coverWorld.spots.some(s=>s.b===p.block)),'park bench cover')
   }
   if(venue===WESTFIELD){
     check(coverWorld.roof.length>0&&coverWorld.roof.every(p=>p.hide.upper&&p.hide.y===DECK),'roof cover')
     check(coverWorld.spots.every(p=>!p.hide.upper&&p.hide.y===0),'indoor cover')
     updateHud()
     check($('objective').textContent.includes('RAMP ↑'),'upstairs directions')
     for(const s of [-1,1])for(const x of [-14,14]){
       Object.assign(player,{x,z:s*41,y:0,upper:false})
       for(const sign of [-1,1])for(let i=0;i<96;i++){
         shift(player,0,s*sign*.25)
         const height=DECK*clamp((40-Math.abs(player.z))/22,0,1)
         check(Math.abs(player.y-height)<.001&&player.upper===(height>0),'ramp surface')
         if(i===48){
           const via=rampGuide(player,sign===1?base:home)
           check(via.x===x&&via.z*s*(sign===1?1:-1)>(sign===1?40:-18),'incorrect ramp exit')
           check(!rampGuide(player,{x,z:s*25,upper:true}),'target on same ramp')
         }
         if(i===95)check(sign===1?player.y===0:player.y===DECK,'ramp transition')
       }
     }
     const below={x:0,z:home.z+1,y:0}
     check(free(below.x,below.z)&&!sight(below,home)&&!sight(home,below),'deck occlusion')
     begin()
   }
   if(!defend){
     // Walk the player's whole route, including the crossings between
     // parked rows. Only the normal movement and pickup code moves the bag.
     const path=venue===HYDE_PARK?[[0,9],[3,9],[3,-9],[0,-9],[0,-34]]:
       [[14,47],[14,16],[0,16],[0,-29]]
     function walk([x,z]){
       for(let i=0;i<750&&Math.hypot(player.x-x,player.z-z)>.01;i++){
         shift(player,clamp(x-player.x,-.12,.12),clamp(z-player.z,-.12,.12))
         stash.step(.02,clock)
       }
       check(Math.hypot(player.x-x,player.z-z)<.01,'blocked near '+player.x+','+player.z)
     }
     path.forEach(walk)
     check(stash.carrier===player,'player pickup')
     const back=venue===HYDE_PARK?[[0,-9],[3,-9],[3,9],[0,9],[0,43]]:
       [[0,16],[-14,16],[-14,43],[0,43]]
     back.forEach(walk)
     for(const run of [1,2]){
       check(stash.delivered===run&&!stash.carrier&&stash.winner===null,'banked bag '+run)
       path.forEach(walk)
       check(stash.carrier===player,'repeat pickup')
       back.forEach(walk)
     }
     check(stash.winner===0,'player extraction')
     begin()
   }
   const runner=actors[raid*teamSize],guard=actors[(1-raid)*teamSize]
   Object.assign(guard,home)
   if(venue===WESTFIELD)Object.assign(runner,{x:0,z:home.z})
   stash.step(.01,clock)
   check(!stash.carrier,'unauthorised pickup')
   Object.assign(runner,home);stash.step(.01,clock)
   check(stash.carrier===runner,'pickup')
   if(venue===WESTFIELD){
     if(!defend){
       updateHud()
       check($('objective').textContent.includes('RAMP ↓'),'downstairs directions')
     }
     Object.assign(guard,{upper:false,y:0})
   }else guard.x=6
   damage(guard,runner,100);stash.step(.01,clock)
   check(stash.drop&&!stash.carrier&&!scores.some(Boolean),'drop')
   Object.assign(guard,stash.drop);stash.step(.01,clock)
   check(!stash.drop&&!stash.carrier,'defender return')
   const second=actors[raid*teamSize+1]
   Object.assign(second,home);stash.step(.01,clock)
   Object.assign(second,venue===WESTFIELD?{x:14,z:29,y:DECK/2}:{x:0,z:14})
   damage(guard,second,100);stash.step(.01,clock);updateHud()
   check(stash.drop&&stashView.bag.position.y>second.y+.72,'start of bag fall')
   stash.step(.86,clock);updateHud()
   check(Math.abs(stashView.bag.position.y-(second.y+.022))<.006,'floating bag')
   if(venue===WESTFIELD)check(Math.abs(stashView.bag.rotation.x-Math.atan(DECK/22))<.001,'bag slope')
   stash.step(12,clock)
   check(!stash.carrier&&!stash.drop,'timed reset')
   const last=actors[raid*teamSize+2]
   for(let k=0;k<3;k++){
     Object.assign(last,home);stash.step(.01,clock)
     Object.assign(last,base,{upper:false,y:0});simulate(.01)
     check(stash.delivered===k+1,'banked')
     if(k<2)check(!matchOver()&&!scores.some(Boolean)&&!stash.carrier&&!stash.drop,'early payout')
   }
   check(matchOver()&&stash.winner===raid&&scores[raid]===1,'extraction')
   begin()
   for(const k of [1,2]){
     Object.assign(last,home);stash.step(.01,clock)
     Object.assign(last,base,{upper:false,y:0});simulate(.01)
   }
   check(stash.delivered===2,'two carried')
   clock=.005;simulate(.01)
   check(matchOver()&&stash.winner===1-raid&&scores[1-raid]===1,'timeout defence')
   begin()
   if(!defend){
     // Check the animation against the moving pelvis in local coordinates.
     const courier=actors[1],local=new T.Vector3(),bag=stashView.bag
     for(const a of actors)if(a!==courier)a.dead=90
     Object.assign(courier,home)
     courier.char.a.position.set(home.x,courier.y,home.z)
     stash.step(.01,clock);updateHud()
     check(stash.carrier===courier&&dist(bag.position,home)<.01,'visible pickup')
     let minimum=2,maximum=-2,lean=0,frames=0
     for(let i=0;i<130;i++){
       simulate(.02);updateHud()
       check(stash.carrier===courier&&bag.visible&&!stashView.shade.visible,'missing held bag')
       if(i<30)continue
       const spine=courier.char.p
       local.copy(bag.position);spine.worldToLocal(local)
       check(local.z<-.29&&local.z>-.42&&Math.abs(local.x)<.09,'carry offset')
       check(local.y>.009&&local.y<.12,'bag height')
       minimum=Math.min(minimum,local.y);maximum=Math.max(maximum,local.y)
       lean+=spine.rotation.x;frames++
     }
     check(maximum-minimum>.045&&lean/frames>.45,'stride and weight transfer')
     begin()
     // Let both squads leave their gates before the fifth opponent tags us.
     for(const a of actors)a.cd=99
     for(let i=0;i<120;i++)simulate(.05)
     check(actors.slice(1).every(a=>Math.abs(a.z)<41.5),'opening routes')
     const killer=actors[9]
     Object.assign(player,home)
     for(let i=0;i<24;i++)simulate(.05)
     check(stash.carrier===player,'carrier before replay')
     damage(killer,player,100)
     for(let i=0;i<650;i++){
       simulate(.01)
       if(i===269||i===649){
         updateHud()
         check(!$('killcam').hidden&&$('killerName').textContent===names[1][4],'kill cam')
         if(i===649){
           // Inspect the historical pose at render time, before live play resumes.
           let seen=false
           const inspect={clear(){},clearDepth(){},render(world){
             if(world!==scene)return
             local.copy(bag.position);player.char.p.worldToLocal(local)
             seen=stashView.root.visible&&bag.visible&&!stashView.marker.visible&&
               !stashView.shade.visible&&local.z<-.29&&local.z>-.42
           }}
           drawReplay(inspect,scene,maps[active].stage,hands,eye,actors,models,cam.aspect,true,null,stashView)
           check(seen&&stash.carrier!==player,'recorded carrier pose during replay')
         }
       }
     }
     for(let i=0;i<20;i++)simulate(.01)
     updateHud()
     check($('killcam').hidden&&killer.stats.kills===1&&player.stats.deaths===1&&!player.dead&&!player.upper&&!scores.some(Boolean),'respawn or scoring')
     begin()
   }
   // A bot must complete the whole trip without steering or teleportation.
   for(const a of actors)if(a.team!==raid)a.dead=250
   for(let i=0;i<4801&&!matchOver();i++)simulate(.05)
   if(!matchOver())for(const a of actors)if(a.team===raid)console.log(a.n,a.x,a.z,a.y,'route',a.route?.x,a.route?.z,a===stash.carrier)
   check(stash.winner===raid,'bot failed to extract, role '+raid)
   console.log('Map '+venue+' role '+raid+' passed, '+reached.size+' connected cells, bot capture in '+time.toFixed(1)+'s')
 }
 start([0,1],0)
 check(!stash&&!stashView.root.visible&&$('objective').hidden&&!actors.some(a=>a.upper),'stale objective after map switch')
}`
let js=esbuild.buildSync({stdin:{contents:src,resolveDir:require('node:path').resolve('src')},bundle:true,write:false}).outputFiles[0].text
await p.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'}))
await p.goto('http://localhost:3000/index.html',{timeout:120000})
await p.evaluate(()=>document.fonts.load('48px Han'))
await p.evaluate(()=>sim())
if(errors.length)throw Error(errors.join("\n"))
}finally{await browser.close()}
})()
