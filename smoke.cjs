const {chromium}=require('playwright'),fs=require('fs'),esbuild=require('esbuild')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
const p=await browser.newPage({viewport:{width:1050,height:600}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text());else if(m.type()==='log')console.log(m.text())})
const src=fs.readFileSync('src/game.js','utf8')+`
import {payMatch,order,collect,cash,pending} from './progression.js'
import {GRENADE as frag} from './kit.js'
window.sim=quick=>{
 init(()=>{})
 const deathmatches=[0,1,2,3,5,GRANARY,PEMBURY,REGENT,SOHO]
 if(factions.length!==10||venueKeys.length!==16||
   venueKeys.some((key,id)=>!isSolo(id)&&isStash(id)===deathmatches.includes(id))||!isSolo(14)||!isSolo(15))throw Error('Map or crew registration')
 function checkTeams(){
   if(actors.length!==10||new Set(actors.map(a=>factions[a.faction].names[a.n])).size!==10)throw Error('Missing or duplicate player name')
   if(actors.some((a,i)=>a.team!==Math.floor(i/5)||a.n!==i%5||!free(a.x,a.z)||actors.some(b=>b!==a&&dist(a,b)<2)))throw Error('Crowded start on map '+active)
   if($('scoreTeams').querySelectorAll('tbody tr').length!==10)throw Error('Incomplete scoreboard')
   if(ammo[frag]!==2||ammo[STUN_GRENADE]!==1)throw Error('Missing starter grenades on map '+active)
 }
 const scans=['red_brick_03','asphalt_02','concrete_pavement_02','concrete_floor_worn_02','brick_pavement_02','marble_01','terrazzo_tiles']
 for(const stem of scans)for(const suffix of ['','_n']){
   const tex=$('tex-'+stem+suffix)
   const pixels=suffix?512:1024
   if(!tex?.src.startsWith('data:image/webp;')||tex.naturalWidth!==pixels||tex.naturalHeight!==pixels)throw Error('Missing embedded scan '+stem+suffix)
 }
 function checkStage(id){
   const stage=maps[id].stage
   for(const s of [-1,1]){
     for(let z=47;z<=52;z+=.25)if(!free(0,z*s))throw Error('Shop approach blocked '+id+' '+z*s)
     if(free(0,54*s)||!atShop({x:0,z:52*s})||atShop({x:0,z:47*s}))throw Error('Shop boundary '+id)
   }
   const materials=new Set()
   stage.traverse(o=>{if(o.isMesh)materials.add(o.material)})
   const images=new Set()
   for(const material of materials){
     if(material.map?.isTexture)images.add(material.map.image?.id)
     if(!material.isMeshBasicMaterial||!material.onBeforeCompile)continue
     const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_fragment> #include <opaque_fragment>'}
     material.onBeforeCompile(shader)
     for(const {value} of Object.values(shader.uniforms))if(value?.isTexture)images.add(value.image?.id)
   }
   const street=['red_brick_03','asphalt_02','concrete_pavement_02','concrete_floor_worn_02']
   const expected={
     0:['marble_01'],1:street.slice(0,3),2:['terrazzo_tiles'],3:['brick_pavement_02','red_brick_03'],
     4:['concrete_floor_worn_02','concrete_pavement_02','red_brick_03'],5:street,
     [GRANARY]:street,[PEMBURY]:street,[REGENT]:street,[SOHO]:['red_brick_03','asphalt_02','concrete_floor_worn_02']
   }[id]
   for(const stem of expected)for(const suffix of ['','_n'])if(!images.has('tex-'+stem+suffix))throw Error('Unbound material on '+id+' '+stem+suffix)
   if([0,1,4,5,GRANARY,PEMBURY,REGENT,SOHO].includes(id)&&!stage.userData.sunMap?.depthTexture)throw Error('No shadow map on '+id)
   console.log('Surface materials verified on map '+id)
 }
 // Grahame Rise uses an asymmetric objective and a wider navigation grid.
 for(const defend of [false,true]){
   start(defend?[0,1]:[1,0],4,defend)
   checkTeams()
   const {base,home,raid}=stash
   if(raid!==+defend||$('objective').hidden||!free(home.x,home.z)||!free(base.x,base.z))throw Error('Stash setup')
   const visited=new Set(),q=[grid.findIndex(n=>n.open)]
   for(let i=0;i<q.length;i++)for(const n of grid[q[i]].edges)if(!visited.has(n)){visited.add(n);q.push(n)}
   if(visited.size!==grid.filter(n=>n.open).length||visited.size<3800)throw Error('Disconnected estate')
   if(!props.pieces.some(p=>p.kind==='glass')||!props.pieces.some(p=>p.kind==='chair'))throw Error('Estate props missing')
   for(const x of [-16.5,0,16.5])for(const s of [-1,1]){
     Object.assign(player,{x,z:24*s,y:0})
     for(let i=0;i<64;i++)shift(player,0,-s*.25)
     if(player.y!==4||Math.abs(player.z)!==8)throw Error('Stairwell ascent')
     for(let i=0;i<64;i++)shift(player,0,s*.25)
     if(player.y!==0)throw Error('Court descent')
   }
   if(sight({x:0,z:28,y:0},{x:0,z:-28,y:0}))throw Error('Concourse occlusion')
   const runner=actors[raid*teamSize],guard=actors[(1-raid)*teamSize]
   Object.assign(guard,home);stash.step(.01,clock)
   if(stash.carrier)throw Error('Wrong team took bag')
   Object.assign(runner,home);stash.step(.01,clock)
   if(stash.carrier!==runner)throw Error('Pickup')
   runner.z*=.7;damage(guard,runner,100);stash.step(.02,clock)
   if(!stash.drop||stash.carrier||scores.some(Boolean))throw Error('Drop or tag scoring')
   Object.assign(guard,stash.drop);stash.step(.02,clock)
   if(stash.drop||stash.carrier)throw Error('Defender return')
   const teammate=actors[raid*teamSize+1]
   Object.assign(teammate,home);stash.step(.02,clock)
   teammate.z=0;damage(guard,teammate,100);stash.step(.01,clock);stash.step(12,clock)
   if(stash.drop||stash.carrier)throw Error('Timed return')
   const last=actors[raid*teamSize+2]
   for(let run=1;run<=3;run++){
     Object.assign(last,home);stash.step(.01,clock)
     Object.assign(last,base);simulate(.01)
     if(stash.delivered!==run||run<3&&(matchOver()||scores.some(Boolean)||stash.carrier||stash.drop))throw Error('Partial delivery')
   }
   if(stash.winner!==raid||scores[raid]!==1||!matchOver())throw Error('Extraction')
   start([0,1],4,defend);clock=.005;simulate(.01)
   if(stash.winner!==1-raid||scores[1-raid]!==1)throw Error('Defence on time')
   start([0,1],4,defend)
   // Unopposed runners must navigate to the bag, pick it up and return it.
   for(const a of actors)if(a.team!==raid)a.dead=250
   for(let n=0;n<4801&&!matchOver();n++)simulate(.05)
   if(stash.winner!==raid)throw Error('Bot failed to extract '+raid)
   console.log('Stash Run '+raid+' verified, '+visited.size+' connected cells, bot capture in '+time.toFixed(1)+'s')
 }
 start([0,1],4)
 for(const a of actors.slice(1))a.dead=250
 for(let run=1;run<=3;run++){
 keys.KeyS=false;keys.KeyW=keys.ShiftLeft=true
 for(let i=0;i<2000&&!stash.carrier;i++)simulate(.01)
 updateHud()
 if(stash.carrier!==player||!$('objective').textContent.includes('EXTRACTION'))throw Error('Player pickup')
 keys.KeyW=false;keys.KeyS=true
 for(let i=0;i<2000&&stash.delivered<run;i++)simulate(.01)
 if(stash.delivered!==run)throw Error('Failed return '+run)
 }
 if(stash.winner!==0||!scores[0]||tags)throw Error('Round trip without tags')
 start([0,1],4);tick(.016);checkStage(4)
 if(stash.carrier||stash.drop||stash.delivered!==0||stash.winner!==null||clock<239||scores.some(Boolean))throw Error('Rematch did not reset')
 console.log('Player raid, return and rematch verified')
 if(renderer.getContext().getError()||!stashView.root.visible)throw Error('Estate rendering')
 start([0,1],3)
 if(stash||stashView.root.visible||!$('objective').hidden||$('rule').textContent!=='FIRST TO 30'||gridWidth!==29)throw Error('Stash state leaked into team deathmatch')
 for(const venue of deathmatches){
   start([1,2],venue);checkStage(venue)
   if(stash||$('rule').textContent!=='FIRST TO 30'||$('scene').dataset.venue!==venueKeys[venue])throw Error('Wrong match on '+venue)
   const other=actors[5]
   const rim=$('bloodRim')
   if(!settings.blood||blood.visible||!rim.hidden)throw Error('Blood not reset on map '+venue)
   damage(player,other,7)
   damage(other,player,7)
   tick(.016)
   if(!blood.visible||rim.hidden)throw Error('Missing hit effects on map '+venue)
   setBlood(false)
   if(blood.visible||!rim.hidden)throw Error('Blood did not clear when disabled')
   damage(player,other,7)
   damage(other,player,7)
   updateHud()
   if(blood.visible||!rim.hidden||player.hp!==86||other.hp!==86||$('direction').hidden)throw Error('Blood toggle changed hit feedback or damage')
   setBlood(true)
   damage(player,other,7)
   damage(other,player,7)
   if(!blood.visible||rim.hidden)throw Error('Blood did not resume')
   blood.update(time+1.6)
   if(blood.visible||!rim.hidden)throw Error('Blood failed to fade')
   console.log('Blood switch and fade verified on map '+venue)
   if(renderer.getContext().getError())throw Error('WebGL error')
 }
 for(const pair of [[4,5],[5,4],[6,7],[7,6],[8,9],[9,8]]){
   start(pair,3)
   checkTeams()
   tick(.016)
   if(renderer.getContext().getError())throw Error('New crew rendering error')
 }
 for(let sx of [-1,1])for(let sz of [-1,1]){
   start([2,1],0)
   player.z=sz*15;player.x=stairX*sx
   yaw=sz>0?0:pi;keys.KeyW=true
   let maxY=0,botHeight=0
   for(let i=0;i<1200;i++){
     if(i>730)keys.KeyW=false
     if(i===26)keys.ShiftLeft=keys.slide=true
     if(i===27)keys.ShiftLeft=false
     if(i===52&&(low<.9||!slide))throw Error('Sprint slide')
     // The player released Shift on step 27 and kept moving forward.
     if(i===165&&(slide||crouched||low>.03||!followSprint||Math.hypot(vx,vz)<7))
       throw Error('Slide did not flow straight into a sprint')
     if(i===210&&low>.03)throw Error('Stand after slide')
     for(let a of actors)a.guard=1
     simulate(.01)
     maxY=Math.max(maxY,player.y);botHeight=Math.max(botHeight,actors[1].y,actors[6].y)
   }
   console.log('Crossing '+sx+' '+sz+' peak '+maxY+' final '+player.y+' '+player.z+' bots '+botHeight)
   if(maxY<4.8||player.y>0||player.z*sz> -12||botHeight<4.8)throw Error('Crossing failed')
 }
 for(const venue of deathmatches){
  start([1,0],venue)
  // Parked cars and flight cases stand on the centre line in the West End.
  const lane=venue===REGENT?2.5:venue===SOHO?1.5:0;player.x=lane
  keys.Space=true;keys.KeyW=true;keys.ShiftLeft=true
  for(let k=0;k<30;k++)simulate(.01)
  if(altitude<.6)throw Error('jump')
  for(let k=0;k<95;k++)simulate(.01)
  if(!grounded||Math.abs(player.z-openingZ)<8)throw Error('land')
  for(let k=0;k<600;k++)simulate(.01)
  console.log('Traversal '+venue+' '+player.z.toFixed(1)+'m')
  const visited=new Set(),q=[grid.findIndex(n=>n.open)]
  for(let i=0;i<q.length;i++)for(const n of grid[q[i]].edges)if(!visited.has(n)){visited.add(n);q.push(n)}
  if(visited.size!==grid.filter(x=>x.open).length)throw Error('Isolated ground zone')
  const baseline=[1718,1818,1596,1572][venue] // Connected metre grid in v1.12
  if(venue===5&&(visited.size<4000||free(0,8)||free(-9,-6)||free(9,-6)))throw Error('Square geometry')
  if(baseline&&visited.size<baseline*1.2)throw Error('Arena expansion below 20%')
  if(venue>=GRANARY&&(visited.size<4000||!props.pieces.some(p=>p.kind==='glass')))throw Error('Missing floor or glazing on '+venue)
  for(const side of [-1,1]){
    if(!q.some(i=>grid[i].z*side>=54))throw Error('Outer end of arena missing')
    for(let z=38;z<=openingZ;z+=.25)if(!free(lane,z*side))throw Error('Opening lane obstructed '+venue+' '+z*side)
  }
  console.log('Connected '+visited.size+' of '+grid.filter(x=>x.open).length+(baseline?' (+'+((visited.size/baseline-1)*100).toFixed(1)+'%)':' ('+venueKeys[venue]+')'))
 }
 for(const [i,name] of ['BLUE GLOVES','AMBER CANE','LAPTOP BAG','STAGE MIC'].entries()){
   if(signatures[6+i]?.name!==name)throw Error('Missing crew signature '+name)
 }
 for(let i=0;i<factions.length;i++){
   start([i,(i+1)%factions.length],i%4)
   cycleSlot(-1)
   if(slot!==PISTOL||rounds!==12)throw Error('Secondary '+i)
   equip(MELEE);updateHud()
   if(slot!==MELEE||$('model').textContent!==signatures[i].name||!$('aim').hidden||!$('reload').hidden)throw Error('Crew slot '+i)
   if(getComputedStyle($('kit').querySelector('svg')).fill==='none'||$('kit').querySelectorAll('button[aria-pressed=true]').length!==1)throw Error('Selector icons')
   for(const expected of [PISTOL,SW9]){
     cycleSlot(1)
     if(slot!==expected)throw Error('Slot wrap '+i)
   }
   if($('fire').textContent!=='FIRE'||$('aim').hidden||$('reload').hidden)throw Error('Starter control reset')
 }
 {
   start([0,1],0,false,'',undefined,false,null,validKit([SNIPER,PISTOL,frag]))
   if(cash()||order(SNIPER)||loadout[0]!==SW9||!owns(SW9)||!owns(PISTOL)||!owns(MELEE))throw Error('Starter kit')
   for(const i of kit.keys()){
     if(!kit[i].price&&!kit[i].unlock)continue
     if(i===frag){
       if(owns(i)||$('kit').children[i].ariaDisabled!=='false')throw Error('Free starter upgrade state')
       continue
     }
     equip(i)
     $('kit').children[i].click()
     if(slot!==SW9||owns(i)||!$('kit').children[i].hidden||keys.toss)throw Error('Unselected item acquired')
   }
   cycleSlot(1)
   if(slot!==PISTOL)throw Error('Wheel did not skip locked slots')
   cycleSlot(-1)
   if(slot!==SW9)throw Error('Reverse wheel did not skip locked slots')
   payMatch([1,2])
   if(cash()!==300||order(STUN_GRENADE)||order(PISTOL))throw Error('Locked stock was sold')
   payMatch([2,2]);payMatch([20,17])
   if(cash()!==1125||!order(STUN_GUN)||cash()!==275||order(STUN_GUN)||owns(STUN_GUN)||!pending(STUN_GUN))throw Error('First purchase')
   if(!collect(STUN_GUN)||pending(STUN_GUN)||cash()!==275||collect(STUN_GUN))throw Error('Prepaid collection')
   loadout=validKit([SW9,PISTOL,STUN_GUN,frag])
   refreshKit()
   if(loadout[2]!==STUN_GUN||$('kit').children[STUN_GUN].hidden)throw Error('Purchased slot')
   for(let i=0;i<2;i++)payMatch([1,0])
   if(collect(SNIPER)||cash()!==1175||!collect(TASER)||cash()!==175)throw Error('Final purchase')
   localStorage.setItem('gangs-of-london.xp.v1','200000')
   if(validKit([SNIPER,SHOTGUN,MELEE,frag])[0]!==SNIPER)throw Error('Level did not unlock the guns')
   console.log('Starter kit, locked inputs, payout amounts, purchase limits and wheel verified')
 }
 {
   start([4,5],0)
   const target=actors[5],wait=n=>{for(let k=0;k<n;k++)simulate(.01)}
   const prepare=(i,d=1.5)=>{
     for(const a of actors.slice(1))a.dead=99
     if(i===SNIPER||i===SHOTGUN)loadout[0]=i
     equip(i);wait(32)
     Object.assign(target,{x:player.x,y:0,z:player.z-d,dead:0,hp:100,duck:0,guard:0})
     yaw=0;pitch=-.16
   }
   prepare(PISTOL);shoot();press()
   if(!reload||target.hp!==52||rounds!==11)throw Error('Pistol')
   prepare(SHOTGUN)
   if(reload||rounds!==7)throw Error('Switch during reload')
   shoot()
   if(scores[0]!==1||target.hp||rounds!==6)throw Error('Shotgun scoring')
   prepare(PISTOL)
   if(rounds!==11)throw Error('Magazine retention')
   press();wait(100)
   if(reload||rounds!==12)throw Error('Reload')
   keys.aim=1;prepare(SNIPER);wait(30);updateHud()
   if($('scope').hidden||cam.fov>21)throw Error('Sniper zoom')
   prepare(SNIPER);target.cd=5;shoot()
   if(target.hp!==50||target.dead||scores[0]!==1||rounds!==4)throw Error('First sniper body hit')
   wait(115)
   // Re-centre the moving bot without resetting its health.
   Object.assign(target,{x:player.x,z:player.z-1.5,duck:0})
   pitch=-.16;shoot()
   if(target.hp||!target.dead||scores[0]!==2||rounds!==3)throw Error('Second sniper body hit')
   wait(85);prepare(SNIPER);pitch=0;shoot()
   if(target.hp||!target.dead||scores[0]!==3||rounds!==2)throw Error('Sniper headshot')
   equip(PISTOL);equip(SNIPER)
   if(player.cd<1)throw Error('Slot switch bypassed recovery')
   prepare(MELEE);updateHud();press();shoot()
   if(!contactAt||reload||!$('scope').hidden||target.hp!==100)throw Error('Melee timing')
   time+=.14;human(.01)
   if(target.hp!==30||contactAt||rounds)throw Error('Melee contact')
   prepare(MELEE,5);wait(30);shoot();time+=.14;human(.01)
   if(target.hp!==100)throw Error('Distant melee contact')
   prepare(MELEE);wait(30);shoot();equip(SNIPER)
   if(contactAt)throw Error('Stale melee contact')
   player.dead=.01;simulate(.02)
   if(slot!==SNIPER||rounds!==5||ammo[SHOTGUN]!==7||reload)throw Error('Kit respawn')
   console.log('All crew slots, magazine retention, reload, zoom, contact, scoring and respawn verified')
 }
 {
   start([6,7],4)
   const far=actors[5],near=actors[6]
   for(const a of actors.slice(1))a.dead=99
   // The farther actor's upper zone is lined up behind a jumping opponent.
   // The nearer body must win, even though it is visited later in the loop.
   Object.assign(far,{x:player.x,z:player.z-3,dead:0,guard:0})
   Object.assign(near,{x:player.x,z:player.z-1.5,dead:0,guard:0,air:.45})
   resolveAttack(player,SNIPER,0,0,false)
   if(near.hp!==50||far.hp!==100||tags)throw Error('Nearest body hit')
   near.air=0;near.duck=1;near.hp=100;near.guard=1
   const crouchAim=Math.atan2(1.1-eyeHeight(player),1.5)
   resolveAttack(player,SNIPER,0,crouchAim,true)
   if(near.hp!==100)throw Error('Sniper bypassed spawn protection')
   near.guard=0
   resolveAttack(player,SNIPER,0,crouchAim,true)
   if(near.hp||tags!==1||scores[0])throw Error('Crouched headshot in Stash Run')
   resolveAttack(player,PISTOL,0,0,true)
   if(far.hp!==52)throw Error('Sniper damage leaked to pistol')
   console.log('Sniper body hits, headshots, jumping, crouching, protection and Stash Run scoring verified')
 }
 // Exercise the same shot selection and timer path used by a live match.
 for(const venue of [0,1]){
   const setup=()=>{
     start([0,2],venue)
     for(const a of actors.slice(1)){a.dead=99;a.char.a.visible=false}
   }
   setup()
   const x=venue?8.55:9.133,z=venue?10:11
   const shot=(tx,ty,tz)=>{
     yaw=Math.atan2(player.x-tx,player.z-tz)
     pitch=Math.atan2(ty-eyeHeight(player),Math.hypot(player.x-tx,player.z-tz))
     shoot()
   }
   const wait=n=>{for(let k=0;k<n;k++)simulate(.05)}
   const table=props.pieces.find(p=>p.kind==='table'&&Math.abs(p.block.x-x)<.01&&p.block.z===z)
   const chairs=props.pieces.filter(p=>p.kind==='chair'&&Math.abs(p.block.x-x)<.01&&Math.abs(p.block.z-z)<1)
   if(!table||chairs.length!==2||free(x,z))throw Error('Missing café objects')
   player.x=x-2.89;player.z=z-.09
   shot(x-.3,.89,z+.146)
   if(table.cool||table.children.filter(p=>p.cool).length!==1)throw Error('Isolated tumbler')
   wait(202)
   if(table.children.some(p=>p.cool))throw Error('Tumbler reset')
   shot(x,.785,z)
   if(!table.cool||!table.block.gone||!free(x,z)||table.children.some(p=>!p.cool)||chairs.some(p=>p.cool))throw Error('Table and contents')
   shot(x,.859,z-1.01)
   if(chairs.filter(p=>p.cool).length!==1)throw Error('Independent chair')
   shot(x,.859,z+1.01)
   if(chairs.some(p=>!p.cool||!p.block.gone)||!props.fx.particles.length)throw Error('Second chair or debris')
   player.x=x;player.z=z
   wait(240)
   if(table.children.some(p=>!p.cool)||props.fx.particles.length)throw Error('Floating dishes or debris')
   wait(160)
   if(!table.cool||!free(x,z))throw Error('Respawn in occupied space')
   player.x=x-2.89;wait(2)
   if(table.cool||free(x,z)||table.children.some(p=>p.cool)||chairs.some(p=>p.cool))throw Error('Furniture reset')
   const px=venue?8.88:3.9,pz=venue?19.6:18.9
   player.x=px;player.z=pz+3
   const rival=actors[5]
   Object.assign(rival,{x:px,z:pz-2,dead:0,guard:0})
   shot(px,1.59,pz)
   const panes=props.pieces.filter(p=>p.cool)
   if(panes.length!==1||panes[0].kind!=='glass'||rival.hp!==100)throw Error('First shot should break only one pane')
   shot(px,1.59,pz)
   if(rival.hp!==64)throw Error('Broken pane still blocks shots')
   rival.dead=99
   wait(240)
   if(!panes[0].cool)throw Error('Early pane reset')
   wait(22)
   if(panes[0].cool)throw Error('Pane reset')
   shot(px,1.59,pz)
   if(!panes[0].cool)throw Error('Respawned pane')
   setup()
   if(props.pieces.some(p=>p.cool||p.block?.gone)||props.fx.particles.length)throw Error('Dirty rematch')
   // Put the bot close enough to the pane that even a miss crosses it.
   Object.assign(rival,{x:px,z:pz-.8,dead:0,cd:0,roaming:false})
   player.x=px;player.z=pz+7
   bot(rival,.01)
   if(!panes[0].cool||player.hp!==100)throw Error('Bot pane interaction on map '+venue)
   player.x=12;player.z=25.8
   shot(12,.48,28)
   if(!props.pieces.some(p=>p.kind==='bench'&&p.cool&&p.block.gone))throw Error('Bench')
   console.log('Glass, bot interaction, furniture, debris, occupancy and reset verified on map '+venue)
 }
 // Walk each flight from both landings. The rail leaves x=0 clear.
 for(const side of [-1,1])for(const lane of [-10,0,10]){
   start([0,1],2)
   player.x=lane;player.z=side*26;player.y=ground(player.z)
   for(let i=0;i<170;i++){
     shift(player,0,-side*.1)
     if(!free(player.x,player.z)||Math.abs(player.y-ground(player.z))>.001)throw Error('Tube stair height')
   }
   if(player.y!==0||side*player.z>9.1)throw Error('Tube descent')
   for(let i=0;i<170;i++)shift(player,0,side*.1)
   if(player.y!==4.5)throw Error('Tube ascent')
 }
 start([0,1],2)
 const station=maps[2].stage
 const train=station.getObjectByName('Camden Vale train')
 for(const [seconds,visible,direction] of [[0,true,0],[16,true,-1],[20,false,0],[24,true,1],[36,true,0]]){
   station.userData.animate(seconds)
   if(train.visible!==visible||visible&&Math.sign(train.position.z)!==direction)throw Error('Tube train cycle')
 }
 if(tubeLimit(0,26,6,0,-1,0)>15.01||tubeLimit(0,10,1.5,0,1,0)>5.01)throw Error('Sight through stair or arch')
 for(const a of actors.slice(1)){a.dead=99;a.char.a.visible=false}
 player.y=0;player.x=8.086;player.z=3.2
 shoot()
 if(props.pieces.filter(p=>p.cool&&p.kind==='glass').length!==1)throw Error('Tube glass')
 player.x=4.1;player.z=9.53;pitch=Math.atan2(.46-1.59,3)
 shoot()
 if(!props.pieces.some(p=>p.cool&&p.kind==='bench')||!free(4.1,6.53))throw Error('Tube bench')
 // The centre is now a steel shutter. Aim at the tiled platform return.
 player.x=12;player.z=8.9;pitch=0;yaw=-pi/2
 shoot()
 const fx=effects
 if(!fx.lights.burst.w||!fx.lights.impact.w)throw Error('Missing Tube flash or tile reflection')
 const puffs=station.children.filter(o=>o.isSprite)
 if(!puffs.some(o=>o.visible))throw Error('Missing chip dust')
 for(let n=0;n<400;n++)simulate(.05)
 station.userData.animate(time)
 if(puffs.some(o=>o.visible)||props.pieces.some(p=>p.cool)||free(4.1,6.53))throw Error('Station cleanup')
 if(fx.lights.burst.w>.001||fx.lights.impact.w>.001)throw Error('Lingering Tube glow')
 console.log('Tube stairs, occlusion, tile chips, glass, seating and cleanup verified')
 // Test both scoring modes, with multiple lives and a first-to-ten streak.
 if($('tea')||$('brew')||$('roll'))throw Error('Old abilities still present')
 for(const venue of [0,4]){
   start([1,2],venue)
   if(streak||bestStreak||+$('bestStreak').textContent)throw Error('Stale killstreak')
   const enemy=actors[5]
   const kill=()=>{
     spawn(enemy);enemy.guard=0
     damage(player,enemy,100);damage(player,enemy,100)
     updateHud()
   }
   damage(actors[1],actors[6],100)
   damage(player,enemy,10)
   if(streak||bestStreak)throw Error('Team or partial hit counted')
   player.hp=60
   for(let i=1;i<=10;i++){
     kill()
     if(streak!==i||bestStreak!==i||+$('streak').textContent!==i||+$('bestStreak').textContent!==i||player.hp!==60)throw Error('Streak count or health '+i)
     const amount=({3:50,5:100,10:200})[i]
     if(!!amount!==$('ribbon').classList.contains('milestone')||amount&&!$('ribbon').textContent.includes('£'+amount+' '))throw Error('Streak tier '+i)
   }
   damage(actors[9],player,100);updateHud()
   if(streak||bestStreak!==10||deaths!==1||+$('streak').textContent||$('ribbon').textContent)throw Error('Streak on death')
   spawn(player)
   kill();kill();kill()
   if(streak!==3||bestStreak!==10||tags!==13||$('ribbon').classList.contains('milestone'))throw Error('Best streak lost or repeated bonus')
   if(stash&&scores.some(Boolean))throw Error('Stash objective changed')
 }
 console.log('Killstreak tiers, deaths, respawn, rematch and both modes verified')
 // A player death opens a finite replay. The simulation continues underneath.
 for(const venue of [...venueKeys.keys()].filter(id=>!isSolo(id))){
   start([0,1],venue)
   checkTeams()
   const killer=actors[9]
   for(const a of actors)a.cd=99
   for(let i=0;i<400;i++)simulate(.01)
   const stuck=actors.slice(1).filter(a=>Math.abs(a.z)>41.5)
   if(stuck.length)throw Error('Opening route blocked on map '+venue+' for '+stuck.map(a=>a.team+'/'+a.n+' at '+a.x+','+a.z))
   damage(killer,player,100)
   for(let i=0;i<266;i++)simulate(.01)
   updateHud()
   if($('killcam').hidden||$('killerName').textContent!==names[1][4]||killer.stats.kills!==1||player.stats.deaths!==1)throw Error('Replay source '+venue)
   for(let i=0;i<384;i++)simulate(.01)
   updateHud()
   if($('killcam').hidden||$('killerName').textContent!==names[1][4]||$('killerCrew').textContent!==factions[1].name||$('respawnIn').textContent!=='0.1s')throw Error('Extended replay '+venue)
   for(let i=0;i<20;i++)simulate(.01)
   updateHud()
   if(!$('killcam').hidden||player.dead||player.hp!==100||killer.stats.kills!==1)throw Error('Replay release '+venue)
 }
 console.log('Kill Cam timing, responsible opponent and score integrity verified on all maps')
 // Check the actual foreground transforms, including a cancelled animation.
 for(const team of factions.keys()){
   start([team,(team+1)%factions.length],0)
   for(const a of actors.slice(1)){a.dead=99;a.char.a.visible=false}
   const advance=n=>{for(let i=0;i<n;i++)simulate(.01)}
   equip(PISTOL);advance(5)
   const {left,right,top}=gun.gloves
   if(left.arm===right.arm||!left.fingers.rotation.y||gun.root.position.y>-.3)throw Error('Pistol entry')
   advance(41)
   if(gun.root.position.x<.12||gun.root.position.x>.2||gun.root.position.z>-1.25||left.fingers.rotation.y)throw Error('Pistol framing')
   keys.aim=true;advance(62)
   if(Math.abs(gun.root.position.x)>.003||gun.root.position.y<0||gun.weapon.scale.z!==1)throw Error('Pistol raised')
   const centre=gun.root.position.y
   shoot();advance(5)
   if(top.position.z<.06||gun.root.position.y<centre+.02||yaw||pitch)throw Error('Pistol feedback')
   advance(38)
   if(top.position.z||Math.abs(gun.root.position.y-centre)>.005)throw Error('Pistol recovery')
   keys.aim=false;press();advance(44)
   if(gun.root.rotation.y<1||left.fingers.rotation.y<.7||gun.hand.position.length()<.15)throw Error('Pistol hand turn')
   equip(SW9);advance(30)
   shoot();press();advance(57)
   if(gun.root.rotation.z>-.9||gun.hand.position.y>-.3)throw Error('SW9 turn')
   advance(85)
   if(reload||gun.hand.position.length()>.01||rounds!==30)throw Error('SW9 return')
   equip(PISTOL);advance(40)
   if(left.fingers.rotation.y||gun.hand.position.length()>.01||rounds!==11)throw Error('Stale hand pose')
   keys.ShiftLeft=keys.KeyW=true;advance(36)
   if(gun.root.rotation.y>-.35||!left.fingers.rotation.y)throw Error('Sprint')
   resetKeys()
 }
 console.log('Pistol framing, wrist movement, recovery, sprint, swaps and SW9 turn verified for all crews')
 // Compare the whole first-person pose so a stable local wrist cannot hide
 // drift from its parent. Include high pulse after stopping a sprint.
 for(const rifle of [SW9,SNIPER]){
   start([0,1],0,false,'',undefined,false,null,[rifle,PISTOL,frag])
   for(const a of actors.slice(1)){a.dead=99;a.char.a.visible=false}
   equip(rifle)
   const advance=n=>{for(let i=0;i<n;i++)simulate(.01)}
   function sample(){
     gun.root.updateMatrixWorld(true)
     return [gun.root,gun.hand,...(gun.sleeves?Object.values(gun.sleeves):[])].flatMap(o=>o.matrixWorld.elements)
   }
   function steady(label){
     advance(120)
     const rest=sample()
     let drift=0
     for(let i=0;i<200;i++){
       simulate(.01)
       sample().forEach((x,j)=>{drift=Math.max(drift,Math.abs(x-rest[j]))})
     }
     if(!(drift<1e-6))throw Error(item.name+' '+label+' idle drift '+drift)
   }
   steady('standing')
   keys.aim=true
   steady('raised')
   keys.aim=false
   advance(110)
   keys.KeyW=keys.ShiftLeft=true
   advance(75)
   if(run<.1||vitals.rate<95)throw Error('Missing sprint motion')
   resetKeys()
   steady('after sprint')
   shoot()
   steady('after shot')
   console.log(item.name+' steady at rest, raised and after sprint and shot')
 }
 // Sample the actual rendered transforms over a burst and a full recovery.
 function measureShake(venue,zoom,dt){
   start([0,1],venue)
   for(const a of actors.slice(1)){a.dead=99;a.char.a.visible=false}
   keys.aim=zoom
   for(let j=0;j<80;j++)simulate(.01)
   const rest=gun.root.position.z
   const grip=new T.Vector3(-.09,-.16,-.39)
   let peak=0,roll=0,shake=0
   for(let j=0;j<Math.round(1.8/dt);j++){
     keys.fire=j*dt<.52
     simulate(dt)
     const contact=grip.clone().applyQuaternion(gun.hand.quaternion).add(gun.hand.position)
     if(contact.distanceTo(grip)>1e-6||yaw||pitch)throw Error('Hand contact or aim drift')
     peak=Math.max(peak,gun.root.position.z-rest)
     roll=Math.max(roll,Math.abs(gun.hand.rotation.z))
     if(j*dt>.53&&j*dt<.78)shake+=dt*Math.abs(gun.root.rotation.x-.079*(1-aim))
   }
   if(rounds!==25||Math.abs(gun.root.position.z-rest)>.0001||Math.abs(gun.hand.rotation.z)>.006)throw Error('Recovery after burst on '+venue)
   return {peak,roll,shake}
 }
 for(const venue of deathmatches){
   const hipMotion=measureShake(venue,false,.01),fineMotion=measureShake(venue,false,.005),aimMotion=measureShake(venue,true,.01)
   if(!(hipMotion.peak>.07&&hipMotion.peak<.13&&hipMotion.roll>.025&&hipMotion.shake>.0004&&
     aimMotion.peak<hipMotion.peak*.5&&aimMotion.shake<hipMotion.shake*.5&&
     Math.abs(fineMotion.peak-hipMotion.peak)<.004))throw Error('Motion response '+venue+' '+JSON.stringify([hipMotion,fineMotion,aimMotion]))
   start([0,1],venue)
   for(const a of actors.slice(1)){a.dead=99;a.char.a.visible=false}
   if(vitals.rate!==72||getComputedStyle($('pulse')).display==='none'||!$('pulse').ariaLabel.includes('100% health'))throw Error('Monitor missing on '+venue)
   keys.KeyW=keys.ShiftLeft=true
   for(let i=0;i<140;i++)simulate(.01)
   resetKeys()
   if(vitals.rate<105)throw Error('No pulse response to sprint')
   damage(actors[5],player,72)
   simulate(.01);updateHud()
   if(Math.abs(vitals.tilt)<.7||+$('injury').style.opacity<.5)throw Error('Missing directional reaction')
   damage(actors[5],player,100)
   for(let i=0;i<65;i++)simulate(.01)
   updateHud()
   if(vitals.rate||Math.abs(cam.rotation.z)<.5||!$('hud').classList.contains('out'))throw Error('Knockdown on '+venue)
   for(let i=0;i<605;i++)simulate(.01)
   updateHud()
   if(vitals.rate!==72||player.hp!==100||vitals.tilt||+$('injury').style.opacity||$('hud').classList.contains('out'))throw Error('Recovery on '+venue)
   shoot()
   if(!fx.lights.burst.w)throw Error('Missing flash on '+venue)
   start([0,1],venue)
   if(fx.lights.burst.w)throw Error('Glow on rematch')
   console.log('Pulse, recoil, wrist contact, camera response and recovery verified on map '+venue)
 }
 start([0,3],3)
 const night=maps[3].stage
 const lamps=night.getObjectByName('Festival lanterns')
 const rest=lamps.instanceMatrix.array.slice()
 night.userData.animate(1)
 if(lamps.count<150||rest.every((v,i)=>v===lamps.instanceMatrix.array[i]))throw Error('Lantern swing')
 for(const s of [-1,1]){
   if(!clearWalk({x:12.7*s,z:34},{x:12.7*s,z:-34}))throw Error('Blocked service lane')
   for(const z of [-8,8]){
     if(!clearWalk({x:4*s,z},{x:13*s,z}))throw Error('Blocked Chinatown crossing')
   }
   // Enter the restaurant, pass the tables and leave by its back door.
   for(const z of [-2.9,2.9]){
     for(const [x,end] of [[5.4,7.94],[10.65,12.5]]){
       if(!clearWalk({x:x*s,z},{x:end*s,z}))throw Error('Restaurant doorway')
     }
   }
 }
 for(const a of actors.slice(1)){a.dead=99;a.char.a.visible=false}
 player.x=5;player.z=0;yaw=-pi/2
 shoot()
 const broken=props.pieces.filter(p=>p.cool)
 if(broken.length!==1||broken[0].kind!=='glass')throw Error('Tea house glazing')
 player.x=7.94;player.z=3;pitch=Math.atan2(.785-1.59,1.36)
 shoot()
 const table=props.pieces.find(p=>p.kind==='table'&&p.cool)
 if(!table||!free(9.3,3)||table.children.length!==2||table.children.some(c=>!c.cool))throw Error('Chinatown tea set')
 for(let n=0;n<390;n++)simulate(.05)
 if(free(9.3,3)||props.pieces.some(p=>p.cool))throw Error('Chinatown prop cleanup')
 console.log('Chinatown lights, lanes, restaurant doors, glazing, table and cups verified')
 const actions=[new Set(),new Set()]
 // QUICK_SMOKE=1 plays one pairing in both directions per Team Deathmatch
 // map. Every crew takes each side at least once, including both new teams.
 let panels=0,fixtures=0
 for(const [index,venue] of deathmatches.entries())for(let i=0;i<factions.length;i++)for(let j=0;j<factions.length;j++){
 if(i===j)continue
 if(quick){
   const first=venue>=GRANARY?8:index*2
   if(Math.min(i,j)!==first||Math.max(i,j)!==first+1)continue
 }
 start([i,j],venue)
 if(player.faction!==i||actors[5].faction!==j||actors.length!==10)throw Error('wrong side')
 if(actors.some((a,n)=>a.faction!==(n<5?i:j)||a.n!==n%5))throw Error('Roster mismatch')
 if(!gun.root.visible||gun!==models[i])throw Error('Wrong first-person colours')
 checkTeams()
 keys.fire=true
 for(let k=0;k<4800&&Math.max(...scores)<30;k++){
   simulate(.05)
   for(const a of actors.slice(1)){
     const seen=actions[a.team],c=a.cover
     if(c)seen.add(c.phase)
     if(c?.phase==='hide'&&a.duck>.9)seen.add(c.spot.low?'low':'tall')
     if(a.dead&&a.lastFall)seen.add(a.lastFall)
     if(!a.dead&&a.char.loose.visible)throw Error('Dropped prop still visible after respawn')
     if(a.dead>0&&a.dead<1.15&&!a.char.loose.visible)throw Error('Fall missed its release')
     if(k%20)continue
     // Simulate the rendering pass for the continuously deformed clothing.
     if(k%60===0){
       a.char.project(a.char,venue,a.dead,a.upper)
       a.char.a.traverseVisible(o=>{
         const geo=o.geometry
         if(geo?.attributes.position.usage!==T.DynamicDrawUsage)return
         for(const stream of [geo.attributes.position,geo.attributes.normal]){
           if(!stream?.array.every(Number.isFinite))throw Error('Invalid clothing vertex')
         }
         panels++
       })
     }
     a.char.a.updateMatrixWorld(true)
     a.char.a.traverse(o=>{
       if(!o.matrixWorld.elements.every(Number.isFinite))throw Error('Invalid transform in faction '+a.faction+' on map '+venue+' at step '+k)
     })
   }
 }
 updateHud()
 if(Math.max(...scores)<30&&clock>0.1)throw Error("Score limit")
 fixtures++
 console.log(venue+" "+i+" "+j+" "+scores.join(" - "))
 }
 if(fixtures!==deathmatches.length*(quick?2:90))throw Error('Incomplete fixture coverage '+fixtures)
 console.log(fixtures+' Team Deathmatch simulations passed')
 if(!panels)throw Error('Clothing test did not run')
 console.log(panels+' clothing surfaces checked')
 actions.forEach((seen,i)=>console.log('Team '+i+' actions '+[...seen].join(' ')))
 start([2,3],0)
 damage(player,actors[5],100)
 simulate(.02);damage(player,actors[6],100)
 if(scores[0]!==2||streak!==2)throw Error("Score mismatch")
 for(let k=0;k<60;k++)simulate(.05)
 if(actors[5].dead>0)throw Error("respawn failed")
 console.log("Score and respawn verified")
}`
let js=esbuild.buildSync({stdin:{contents:src,resolveDir:require('node:path').resolve('src')},bundle:true,write:false}).outputFiles[0].text
await p.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'}))
await p.goto('http://localhost:3000/index.html')
await p.evaluate(()=>document.fonts.load('48px Han'))
await p.evaluate(quick=>sim(quick),process.env.QUICK_SMOKE==='1')
if(errors.length)throw Error(errors.join("\n"))
}finally{await browser.close()}
})()
