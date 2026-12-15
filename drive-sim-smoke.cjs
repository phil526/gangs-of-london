// Deterministic checks at the driving simulation's fixed time step. No WebGL or
// storage is needed. Payouts are observed through the same callback as the HUD.
const assert=require('node:assert/strict'),esbuild=require('esbuild')
const bundle=esbuild.buildSync({stdin:{resolveDir:__dirname,contents:`
  export * from './src/drive-sim.js'
  export {focusHit,shoulderView,floor,footClear} from './src/on-foot.js'
  export {roadDistance} from './src/street-props.js'
  export {carSpecs} from './src/motorcars.js'
`},format:'esm',bundle:true,write:false})

;(async()=>{
 const {focusHit,shoulderView,floor,footClear,cityRun,route,roads,roadDistance,distance,newDriver,carSpecs,deliveryFee}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
 const dt=1/120,idle={throttle:0,reverse:0,steer:0,handbrake:false}
 function street({x,z}){
   assert.ok(Math.min(x,z)>=roads[0]-11&&Math.max(x,z)<=roads.at(-1)+11,'Outside city')
   assert.ok(roadDistance(x,z)<=11,'Cut through building or river')
 }
 function checkRoute(p,q){
   const path=route(p,q)
   assert.equal(distance(path[0],p),0)
   assert.equal(distance(path.at(-1),q),0)
   for(let i=1;i<path.length;i++){
     const a=path[i-1],b=path[i],n=Math.ceil(distance(a,b))
     for(let k=0;k<n;k++)street({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n})
   }
 }
 function session(spec=carSpecs[0]){
   const events=[]
   const {s,tick,select,reset,vehicle,reload,fire,snatch}=cityRun((name,data)=>events.push({name,data}))
   const count=name=>events.filter(e=>e.name===name).length
   function run(seconds,controls={}){
     for(let i=0;i<Math.round(seconds/dt);i++){
       tick(dt,{...idle,...(typeof controls==='function'?controls(s.p):controls)},spec)
       street(s.p)
     }
   }
   return {s,events,run,select,reset,count,vehicle,reload,fire,snatch}
 }

 // Count connected 100 m links in the actual road mask, without counting
 // dead ends as crossings. Test both approaches to each riverside road.
 const banks=[]
 let network=0
 for(const x of roads)for(const z of roads){
   if(x<roads.at(-1)&&roadDistance(x+50,z)===0)network+=100
   if(z<roads.at(-1)&&roadDistance(x,z+50)===0)network+=100
   if(z>=300){
     banks.push({x,z})
     if(z<600&&roadDistance(x,z+50)===0)banks.push({x:x+3,z:z+50})
   }
 }
 assert.equal(network,21800)
 assert.ok(network>=14400*1.5)
 for(const a of banks)for(const b of banks)checkRoute(a,b)
 const river=session(),city=river.s
 assert.equal(city.cars.length,72)
 assert.ok(city.people.length>2500)
 for(const car of city.cars){
   // Check the entire loop, including the closing leg back to the start.
   for(let i=0;i<car.path.length;i++){
     const a=car.path[i],b=car.path[(i+1)%car.path.length],n=Math.ceil(distance(a,b))
     for(let k=0;k<n;k++)street({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n})
   }
 }
 Object.assign(city.p,newDriver(2))
 for(let sec=0;sec<21;sec++){
   river.run(1,p=>({throttle:+(p.speed<11)}))
   for(const person of city.people){
     assert.ok(roadDistance(person.x,person.z)<14.5)
     if(Math.abs(person.x-400)<14&&Math.abs(person.z-350)<39)assert.ok(!person.canopy)
   }
 }
 assert.ok(city.p.z>510&&!city.collisions&&!city.alert)
 assert.ok(city.cars.filter(car=>car.speed>1).length>54)
 city.cars.length=0
 for(const x of [300,500])for(const sign of [1,-1]){
   Object.assign(city.p,newDriver(),{x,z:450-60*sign,yaw:sign>0?Math.PI:0})
   river.run(3,{throttle:1})
   assert.ok((450-city.p.z)*sign>=40,'Drove off the quay')
   assert.ok(!footClear(city,x,450-35*sign))
   assert.equal(floor(x,450-37*sign),.156)
 }
 for(const x of [400,600]){
   Object.assign(city.p,newDriver(),{x:x+7,z:285,yaw:Math.PI})
   assert.equal(river.vehicle(),'exit')
   river.run(2)
   Object.assign(city.foot,{x:x-13,z:285,yaw:Math.PI})
   river.run(36,{forward:1,run:true})
   assert.ok(city.foot.z>509,'Interrupted footway on '+x)
   river.reset()
 }
 console.log(network+' m of roads, '+city.people.length+' pedestrians, both decks, tunnel, quays and 72 vehicle loops passed')

 // Drive the first job from spawn with the actual surrounding traffic.
 assert.equal(carSpecs.length,4)
 for(const spec of carSpecs){
   const {s,count,run,reset}=session(spec),target=s.jobs[s.selected]
   const start=s.cars.map(({x,z})=>({x,z}))
   run(26,p=>{
     const speed=Math.min(10,Math.sqrt(20*Math.max(0,p.z-target.z)))
     return {throttle:+(p.speed<speed),reverse:+(p.speed>speed+1)}
   })
   assert.equal(count('drop'),1,spec.name+' first delivery')
   assert.equal(s.earned,target.fee)
   assert.equal(count('chase'),0)
   assert.ok(s.cars.some((car,i)=>distance(car,start[i])>50))
   s.cars.forEach(street)
   reset()
   assert.deepEqual(s.p,newDriver())
   assert.equal(s.done,1)
   run(.8,{reverse:1})
   assert.ok(s.p.z>newDriver().z&&s.p.speed<0)
   // Approach the same junction twice to compare grip to a handbrake turn.
   s.cars.length=0
   function corner(handbrake){
     Object.assign(s.p,newDriver(),{z:7,speed:12})
     run(1,{steer:1,throttle:1,handbrake})
     assert.ok(s.p.x>0&&s.p.yaw>0)
     return {...s.p}
   }
   const normal=corner(false),slide=corner(true)
   assert.ok(slide.yaw>normal.yaw&&slide.slip>normal.slip&&slide.speed<normal.speed)
   const launch=session(spec)
   launch.run(8,{throttle:1})
   assert.ok(launch.s.p.z< -150&&!launch.s.alert&&launch.s.warning===0)
   assert.equal(launch.count('chase'),0,spec.name+' chased on the opening straight')
   assert.equal(launch.s.collisions,0,spec.name+' blocked on the opening straight')
 }
 // A faster car must stay behind a bus on a shared stretch of road.
 const convoy=session(),cars=convoy.s.cars
 const bus=cars.find(c=>c.kind==='bus'),cab=cars.find(c=>c.kind==='cab')
 cars.splice(0,cars.length,bus,cab)
 const path=[{x:-203,z:300},{x:-203,z:-300}]
 for(const car of cars)Object.assign(car,{x:-203,z:car===bus?0:24,path,index:0,yaw:0,speed:car.cruise})
 for(let i=0;i<150;i++){
   convoy.run(.1)
   assert.ok(cab.z-bus.z>7.5,'Cab ran into the bus')
 }
 assert.ok(bus.z< -100&&cab.z< -90,'Convoy stalled')
 // Cross at right angles with similar arrival times. Both must clear.
 Object.assign(bus,{z:21,yaw:0,speed:bus.cruise})
 Object.assign(cab,{x:-224,z:-3,yaw:Math.PI/2,speed:cab.cruise,path:[{x:-300,z:-3},{x:300,z:-3}]})
 for(let i=0;i<60;i++){
   convoy.run(.1)
   assert.ok(Math.abs(cab.x-bus.x)>4||Math.abs(cab.z-bus.z)>6.2,'Overlapping traffic at junction')
 }
 assert.ok(bus.z< -10&&cab.x> -193,'Junction deadlock')
 // Isolate a later encounter on the same street. The other lane leaves
 // enough room for the player to pass without hitting the patrol.
 const cruise={throttle:.05}
 function encounter(){
   const sim=session(),{s}=sim
   const patrol=s.cars.find(c=>c.kind==='police')
   s.cars.splice(0,s.cars.length,patrol)
   Object.assign(patrol,{x:3,z:35,yaw:0,speed:10,cruise:10,index:0,
     path:[{x:3,z:100},{x:3,z:0},{x:3,z:-300}]})
   s.driveGrace=0
   s.p.speed=27
   return sim
 }
 function pursuit(){
   const sim=encounter()
   sim.run(1.24,cruise)
   assert.ok(!sim.s.alert&&sim.s.warning>.95&&sim.s.warning<=1,'Expected a warning before pursuit')
   sim.run(.03,cruise)
   assert.ok(sim.s.alert&&sim.s.siren>0,'Sustained speeding never drew a pursuit')
   assert.equal(sim.count('chase'),1)
   return sim
 }
 const patrol=pursuit()
 const officer=patrol.s.cars.find(c=>c.pursuing)
 assert.ok(officer)
 patrol.reset()
 assert.equal(patrol.s.driveGrace,15)
 patrol.run(6)
 assert.equal(patrol.s.driveGrace,15,'Waiting in a parked car used up the grace period')
 assert.ok(!officer.returning&&!officer.pursuing,'Patrol failed to rejoin traffic')
 console.log('Clear opening straight, convoy spacing and police return passed')
 console.log('All four cars, traffic, first delivery, reverse, handbrake and reset passed')

 // Exercise every contact and loading bay without other vehicles between stops.
 const shift=session(),{s,run,select,count,events}=shift,bays=[]
 s.cars.length=0
 for(let lap=0;lap<4;lap++){
   const jobs=s.jobs
   assert.deepEqual(jobs.map(j=>j.crew),['ROADMEN','OLD BOYS','TRIADS','TRAVELLERS','SPICE BOYS','E BLOCK','THE TURKS','TECH BROS','PUNKS'])
   assert.deepEqual(jobs.map(j=>j.fee),[100,125,150,175,200,225,250,275,300])
   for(const [i,j] of jobs.entries()){
     bays.push(j);street(j)
     assert.equal(roadDistance(j.x,j.z),7,'Invalid loading bay at '+j.name)
     select(i);assert.equal(s.selected,i)
     const before=s.earned
     const preview=deliveryFee(s,j)
     assert.equal(preview,j.fee+25*Math.min(4,s.streak)+(i===jobs.length-1?250:0))
     Object.assign(s.p,{x:j.x,z:j.z})
     run(.6)
     assert.equal(s.earned,before)
     s.p.speed=10;run(.1);s.p.speed=0
     assert.equal(s.hold,0)
     run(1.2)
     assert.ok(j.done&&s.earned>before)
     assert.equal(s.earned-before,preview)
     const expected=s.earned
     run(2)
     assert.equal(s.earned,expected,'Duplicate payout at '+j.name)
     if(s.jobs===jobs){
       select(i)
       assert.notEqual(s.selected,i,'Reselected a completed handoff')
     }
   }
   assert.equal(s.lap,lap+1)
   assert.equal(s.jobs.filter(j=>j.done).length,0)
   assert.equal(s.done,(lap+1)*jobs.length)
 }
 assert.equal(count('drop'),36)
 assert.equal(events.filter(e=>e.name==='drop'&&e.data.complete).length,4)
 assert.equal(s.earned,events.filter(e=>e.name==='drop').reduce((sum,e)=>sum+e.data.amount,0))
 assert.equal(new Set(bays.map(j=>j.name)).size,36)
 assert.equal(new Set(bays.map(j=>j.x+','+j.z)).size,36)
 assert.equal(new Set(bays.map(j=>j.contact)).size,36)
 for(const a of [newDriver(),...bays])for(const b of bays)checkRoute(a,b)
 console.log('36 destinations, street routes, parking, payment and new circuits passed')

 const blocked=pursuit()
 const job=blocked.s.jobs[blocked.s.selected]
 Object.assign(blocked.s.p,{x:job.x,z:job.z,speed:0})
 blocked.run(1.5)
 assert.equal(blocked.s.hold,0)
 assert.equal(blocked.count('drop'),0)

 // A warning can be cancelled by slowing down. After the initial grace
 // period it still takes a continuous infraction to start a pursuit.
 const boundary=encounter()
 boundary.s.p.speed=55.2/2.237
 boundary.run(1.5,{throttle:.04})
 assert.equal(Math.round(boundary.s.p.speed*2.237),55)
 assert.ok(!boundary.s.alert&&!boundary.s.warning,'Warned while speedometer still read 55')
 boundary.s.p.speed=55.6/2.237
 boundary.run(.2,cruise)
 assert.ok(boundary.s.warning>0,'No warning at 56 mph')
 const warning=encounter()
 warning.run(.65,cruise)
 assert.ok(warning.s.warning>.45&&warning.s.warning<.6)
 warning.run(.3,{reverse:1})
 assert.equal(warning.s.warning,0)
 warning.run(1.6,cruise)
 assert.equal(warning.count('chase'),0)
 warning.reset()
 assert.equal(warning.s.driveGrace,15)
 warning.s.p.speed=10
 warning.run(14.96,cruise)
 assert.ok(warning.s.driveGrace>0&&warning.s.driveGrace<.1)
 warning.run(.1,cruise)
 assert.equal(warning.s.driveGrace,0)
 for(const speed of [8,16]){
   const {s,run,count}=encounter()
   s.cars[0].z=68
   Object.assign(s.p,{x:-9.4,yaw:-Math.PI/2,speed})
   run(.6)
   assert.equal(count('impact'),1)
   assert.equal(count('chase'),speed>12?1:0,'Impact severity ignored')
 }
 // An active pursuit should not recruit every passing patrol. A single
 // contact must not drain the player's speed on every simulation step.
 const contact=pursuit(),lead=contact.s.cars[0],driver=contact.s.p
 contact.s.cars.push({...lead,x:3,z:driver.z-9,pursuing:false})
 contact.run(.2,cruise)
 assert.equal(contact.s.cars.filter(c=>c.pursuing).length,1)
 Object.assign(lead,{x:driver.x,z:driver.z-3,yaw:0,speed:0})
 driver.speed=0
 contact.run(1,{throttle:1})
 assert.ok(driver.speed>5&&!contact.s.busts,'Continued contact pinned an accelerating car')

 // Compare breaking sight around a corner with opening a gap on a straight.
 // Hold the positions steady to test the two-second clock independently.
 for(const hidden of [false,true]){
   const {s,run,count}=pursuit(),patrol=s.cars[0]
   Object.assign(s.p,{x:8,z:31,speed:0})
   const position=hidden?{x:31,z:8}:{x:8,z:68}
   assert.equal(distance(s.p,position)<35,hidden)
   function hold(){
     Object.assign(patrol,position,{speed:0})
     return idle
   }
   run(1,hold)
   assert.ok(s.alert&&Math.abs(s.escape-.5)<.01,'Escape progress at one second')
   run(.97,hold)
   assert.equal(count('escape'),0)
   run(.05,hold)
   assert.ok(!s.alert&&count('escape')===1&&s.driveGrace>11.9&&s.driveGrace<=12)
   Object.assign(s.p,newDriver(),{speed:27})
   Object.assign(patrol,{x:3,z:35,yaw:0,speed:10,index:0,returning:false})
   run(1.5,cruise)
   assert.equal(count('chase'),1,'Police immediately restarted the chase')
 }

 // Keep the unmodified patrol AI in motion. The starter car can now
 // shake it by settling at 45 mph, without racing to the map boundary.
 const moderate=pursuit()
 moderate.run(8,p=>({throttle:+(p.speed<20),reverse:+(p.speed>20.2)}))
 assert.equal(Math.round(moderate.s.p.speed*2.237),45)
 assert.ok(moderate.count('escape')===1&&!moderate.s.alert&&!moderate.s.collisions)

 // Exercise the remaining outcomes, including a run to the city bounds.
 for(const outcome of ['bust','escape','reset']){
   const {s,run,count,reset}=pursuit()
   if(outcome==='reset')reset()
   else if(outcome==='bust'){
     s.p.speed=0
     Object.assign(s.cars[0],{x:s.p.x,z:s.p.z+6,yaw:0,speed:0})
     run(1.75)
     assert.ok(Math.abs(s.stop-.5)<.01,'Pull-over timer at its midpoint')
     run(1.72)
     assert.equal(count('bust'),0)
     run(.06)
     assert.equal(s.driveGrace,15)
   }else{
     run(9,{throttle:1})
     assert.ok(count('impact')>0,'No collision at city edge')
   }
   assert.equal(count('bust'),outcome==='escape'?0:1)
   assert.equal(count('escape'),outcome==='escape'?1:0)
   assert.equal(s.alert,false)
   assert.equal(s.siren,0)
   assert.ok(s.cars.every(c=>!c.pursuing))
   assert.equal(s.earned,0)
 }
 console.log('Driving grace, warnings, impacts, single patrol, pull-over, both escapes, cooldown, reset and city bounds passed')

 // Both ends of the animation should be closed. The same pose and sound
 // contacts play in either direction. Check across several car headings.
 for(const [i,spec] of carSpecs.entries()){
   const sim=session(spec),{s,run,vehicle,events,count}=sim
   s.cars.length=0
   const yaw=s.p.yaw=.19+i*1.55
   const parked={...s.p}
   assert.equal(vehicle(),'exit')
   assert.equal(s.transfer.open,0)
   assert.equal(s.transfer.side,1)
   run(.22,{throttle:1,fire:true,aim:true,run:true})
   assert.equal(vehicle(),'busy')
   assert.ok(s.transfer.open>0&&s.transfer.open<1)
   run(.67,{steer:1,forward:1,turn:2,fire:true})
   assert.equal(s.transfer.open,1)
   assert.ok(Math.abs(s.transfer.phase-.5)<.01)
   assert.ok(!s.alert&&s.ammo===12&&count('fire')===0)
   assert.deepEqual(s.p,parked)
   run(.8)
   assert.ok(s.transfer.open>0&&s.transfer.open<1)
   run(.12)
   assert.equal(s.transfer,null)
   assert.ok(s.foot)
   assert.deepEqual(events.map(e=>e.name),['doorOpen','seat','doorClose','exit'])
   assert.equal(vehicle(),'enter')
   run(.89)
   assert.equal(s.transfer.open,1)
   assert.equal(vehicle(),'busy')
   run(.95)
   assert.equal(s.transfer,null)
   assert.equal(s.foot,null)
   assert.deepEqual(events.slice(4).map(e=>e.name),['doorOpen','seat','doorClose','enter'])
   assert.deepEqual(s.p,parked)
   // Return from the bonnet or boot. The approach must go around the car.
   vehicle();run(1.8)
   const start=i%2?3:-3
   Object.assign(s.foot,{x:s.p.x-start*Math.sin(yaw),z:s.p.z+start*Math.cos(yaw)})
   assert.equal(vehicle(),'enter')
   assert.ok(s.transfer.walking)
   while(s.transfer?.walking){
     run(.025)
     const dx=s.foot.x-s.p.x,dz=s.foot.z-s.p.z
     assert.ok(Math.abs(dx*Math.cos(yaw)+dz*Math.sin(yaw))>1.34||
       Math.abs(dz*Math.cos(yaw)-dx*Math.sin(yaw))>2.64)
   }
   run(2)
   assert.equal(s.foot,null)
   vehicle();run(.67);sim.reset()
   assert.ok(!s.transfer&&!s.foot)
 }
 // Pressing up against the car puts the actor exactly on the collision
 // boundary. World-to-local round-off must not block the nearest door.
 const tight=session()
 tight.s.cars.length=0
 for(let i=0;i<64;i++){
   const yaw=i*Math.PI/32,a=Math.cos(yaw),b=Math.sin(yaw)
   for(const side of [-1,1])for(const d of [-1,0,1]){
     const p=tight.s.p
     p.yaw=yaw
     tight.s.foot={x:p.x+side*1.36*a-d*b,z:p.z+side*1.36*b+d*a,facing:yaw,yaw,pitch:0,zoom:0}
     assert.equal(tight.vehicle(),'enter')
     assert.equal(tight.s.transfer.side,side)
     tight.reset()
   }
 }
 console.log('Door travel, 384 close contacts, approach, busy controls and reset passed on all four cars')

 // Vehicle handoff, parked state and camera clearance on foot.
 const walk=session()
 const van=walk.s.cars.find(c=>c.kind==='van')
 walk.s.cars.splice(0,walk.s.cars.length,van)
 walk.s.p.speed=8
 assert.equal(walk.vehicle(),'moving')
 walk.s.p.speed=0
 Object.assign(van,{x:-1.24,z:60,yaw:0})
 assert.equal(walk.vehicle(),'exit')
 assert.ok(walk.s.foot.x<walk.s.p.x,'Occupied pavement side')
 assert.equal(walk.s.transfer.side,-1)
 assert.equal(walk.vehicle(),'busy')
 walk.s.cars.length=0
 walk.run(1.8)
 assert.equal(walk.vehicle(),'enter')
 walk.run(1.8)
 assert.equal(walk.s.foot,null)
 walk.vehicle();walk.run(1.8)
 const f=walk.s.foot
 assert.ok(f.x>walk.s.p.x)
 f.yaw=0
 walk.run(1,{strafe:-1})
 assert.ok(f.x>walk.s.p.x+1.32,'Walked into parked car')
 walk.run(2,{forward:1,run:true})
 assert.ok(f.z<50&&f.steps>3)
 assert.equal(walk.vehicle(),'far')
 assert.deepEqual(walk.s.p,newDriver())
 Object.assign(f,{x:12,z:50,yaw:Math.PI/2})
 walk.run(.6,{forward:1})
 assert.ok(f.x>13&&f.x<13.8)
 f.yaw=-Math.PI/2
 assert.ok(shoulderView(walk.s).x<14.01,'Camera inside shop')
 const target=walk.s.jobs[0]
 Object.assign(f,{x:target.x,z:target.z})
 walk.run(1.4)
 assert.equal(walk.s.earned,target.fee)
 walk.reset()
 assert.equal(walk.s.foot,null)
 assert.equal(walk.s.done,1)
 console.log('Stop, exit, alternate door, sprint, car and shop collisions, on-foot handoff and reset passed')

 // Use an isolated line of sight with a bus parked between two characters.
 const play=session()
 play.vehicle();play.run(1.8)
 const actor=play.s.foot
 Object.assign(actor,{yaw:0,pitch:0})
 const bystander=play.s.people[0]
 Object.assign(bystander,{x:actor.x+.57,z:actor.z-14})
 assert.equal(focusHit(play.s).hit,bystander)
 const blocker=play.s.cars.find(c=>c.kind==='bus')
 Object.assign(blocker,{x:actor.x,z:actor.z-8,yaw:0})
 assert.equal(focusHit(play.s).hit,null)
 blocker.x=103
 play.fire();play.fire()
 assert.equal(play.count('fire'),1)
 assert.equal(play.count('hit'),1)
 assert.ok(play.s.people.some(q=>q.flee>0)&&bystander.down===0)
 assert.ok(play.s.alert&&play.s.cars.some(c=>c.pursuing))
 // A click arrives before a slow renderer processes the queued release.
 play.run(.25,{fire:true})
 assert.equal(play.count('fire'),1,'Repeated tap on a single slow frame')
 play.run(.15)
 assert.ok(bystander.down>.3)
 play.reload();play.fire()
 assert.equal(play.s.ammo,11)
 play.run(1.5)
 assert.equal(play.s.ammo,12)
 assert.equal(play.vehicle(),'enter')
 assert.ok(play.s.alert)
 play.reset()
 assert.equal(play.count('bust'),1)
 assert.equal(play.s.transfer,null)
 assert.equal(play.s.alert,false)
 const capture=session()
 capture.vehicle();capture.run(1.8);capture.fire()
 capture.run(12)
 assert.equal(capture.count('bust'),1)
 assert.equal(capture.s.foot,null)
 assert.deepEqual(capture.s.p,newDriver())
 const empty=session()
 empty.vehicle();empty.run(1.8)
 empty.s.cars.length=0
 empty.run(3.35,{fire:true})
 assert.equal(empty.count('fire'),12)
 assert.equal(empty.count('reload'),1)
 assert.ok(empty.s.foot.reload>0)
 empty.run(1.5)
 assert.equal(empty.s.ammo,12)
 console.log('Vehicle occlusion, hit, crowd flight, reload, pursuit on re-entry and arrest on foot passed')

 // Both parked rides use the same controls. Leave the car where it was,
 // lock the sidearm and respect solid walls, including open hall thresholds.
 for(const kind of ['bike','scooter']){
   const {s,run,vehicle,fire,snatch,reset,count}=session()
   for(const r of s.cycles)assert.ok(footClear(s,r.x,r.z),'Obstructed rack')
   assert.ok(!snatch())
   vehicle();run(1.85)
   s.cars.length=s.riders.length=0
   const parked=s.cycles.find(q=>q.kind===kind),{x,z}=parked
   Object.assign(s.foot,{x,z});run(.03)
   assert.equal(s.rideReady,parked)
   assert.equal(vehicle(),'mount')
   assert.equal(s.ride,parked)
   fire();run(1.3,{throttle:1,fire:true})
   assert.equal(count('fire'),0)
   assert.ok(s.foot.z<z-4&&s.foot.z===parked.z&&parked.spin>0&&parked.phase>0)
   assert.equal(vehicle(),'moving')
   run(.18,{steer:1})
   assert.ok(parked.yaw>0&&parked.lean>0)
   run(1,{handbrake:true})
   Object.assign(parked,{x:-10,z:50,yaw:-Math.PI/2})
   run(1.3,{throttle:1})
   assert.ok(parked.x>=-13.62&&parked.x< -11,'Rode into the arcade')
   run(1,{handbrake:true})
   assert.equal(vehicle(),'dismount')
   assert.ok(!s.ride&&distance(s.foot,parked)>.4)
   assert.deepEqual(s.p,newDriver())
   assert.equal(vehicle(),'mount')
   reset()
   assert.ok(!s.foot&&!s.ride&&!s.loot&&!parked.speed)
 }
 for(const mounted of [false,true]){
   const {s,run,vehicle,snatch,count}=session()
   s.cars.length=s.riders.length=0
   vehicle();run(1.85)
   const r=s.cycles[0]
   Object.assign(s.foot,{x:r.x,z:r.z})
   if(mounted)vehicle()
   const p=s.phones.find(p=>p.x>12&&p.z>44&&p.z<54)
   Object.assign(s.ride||s.foot,{x:11,z:p.z})
   run(.025)
   const victim=s.snatchReady
   assert.ok(victim?.phone)
   assert.ok(snatch()&&!snatch())
   assert.ok(!victim.phone&&victim.snatched&&victim.flee>0&&(s.ride||s.foot).grab>0)
   run(7.9)
   assert.ok(s.loot&&!s.earned&&!victim.snatched)
   run(2)
   assert.equal(s.earned,75)
   assert.equal(count('bankPhone'),1)
   assert.ok(!s.loot&&!s.done&&!s.streak)
 }
 // Live rivals compete for phones on the opening street. The player can
 // intercept one, then lose the phone to a different rider before banking.
 const race=session()
 race.vehicle();race.run(4.2)
 const [bike,scooter]=race.s.riders
 assert.ok(bike.carry&&scooter.carry)
 assert.deepEqual([bike.team,scooter.team],[8,9])
 Object.assign(race.s.foot,{x:bike.x,z:bike.z})
 race.run(.05)
 assert.equal(race.s.snatchReady,bike)
 assert.ok(race.snatch()&&!bike.carry)
 Object.assign(scooter,{x:bike.x,z:bike.z+5,yaw:0,carry:false})
 race.run(2)
 assert.equal(race.count('lostPhone'),1)
 assert.ok(scooter.carry&&!race.s.loot)
 race.run(8)
 assert.equal(race.s.earned,0)
 console.log('Both rides, pedestrian and rival snatches, cash, cooldowns, dismount and reset passed')
})().catch(e=>{console.error(e);process.exitCode=1})
