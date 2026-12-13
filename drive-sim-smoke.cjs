// Deterministic checks at the driving simulation's fixed time step. No WebGL or
// storage is needed. Payouts are observed through the same callback as the HUD.
const assert=require('node:assert/strict'),esbuild=require('esbuild')
const bundle=esbuild.buildSync({stdin:{resolveDir:__dirname,contents:`
  export * from './src/drive-sim.js'
  export {carSpecs} from './src/motorcars.js'
`},format:'esm',bundle:true,write:false})

;(async()=>{
 const {cityRun,route,roads,distance,newDriver,carSpecs,deliveryFee}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
 const dt=1/120,idle={throttle:0,reverse:0,steer:0,handbrake:false}
 function street({x,z}){
   assert.ok(Math.max(Math.abs(x),Math.abs(z))<=roads.at(-1)+11,'Outside city')
   assert.ok(roads.some(r=>Math.abs(x-r)<=11||Math.abs(z-r)<=11),'Cut through building')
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
   const {s,tick,select,reset}=cityRun((name,data)=>events.push({name,data}))
   const count=name=>events.filter(e=>e.name===name).length
   function run(seconds,controls={}){
     for(let i=0;i<Math.round(seconds/dt);i++){
       tick(dt,{...idle,...(typeof controls==='function'?controls(s.p):controls)},spec)
       street(s.p)
     }
   }
   return {s,events,run,select,reset,count}
 }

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
   assert.ok(launch.s.p.z< -150&&launch.s.alert)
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
 const patrol=session()
 patrol.run(3,{throttle:1})
 const officer=patrol.s.cars.find(c=>c.pursuing)
 assert.ok(officer)
 patrol.reset()
 patrol.run(6)
 assert.ok(!officer.returning&&!officer.pursuing,'Patrol failed to rejoin traffic')
 console.log('Clear opening straight, convoy spacing and police return passed')
 console.log('All four cars, traffic, first delivery, reverse, handbrake and reset passed')

 // Exercise every contact and loading bay without other vehicles between stops.
 const shift=session(),{s,run,select,count,events}=shift,bays=[]
 s.cars.length=0
 for(let lap=0;lap<3;lap++){
   const jobs=s.jobs
   assert.equal(new Set(jobs.map(j=>j.crew)).size,5)
   for(const [i,j] of jobs.entries()){
     bays.push(j);street(j)
     select(i);assert.equal(s.selected,i)
     const before=s.earned
     const preview=deliveryFee(s,j)
     assert.equal(preview,j.fee+25*Math.min(4,s.streak)+(i===4?250:0))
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
   assert.equal(s.done,(lap+1)*5)
 }
 assert.equal(count('drop'),15)
 assert.equal(events.filter(e=>e.name==='drop'&&e.data.complete).length,3)
 assert.equal(s.earned,events.filter(e=>e.name==='drop').reduce((sum,e)=>sum+e.data.amount,0))
 assert.equal(new Set(bays.map(j=>j.name)).size,15)
 for(const a of [newDriver(),...bays])for(const b of bays)checkRoute(a,b)
 console.log('15 destinations, street routes, parking, payment and new circuits passed')

 const blocked=session()
 blocked.run(3,{throttle:1})
 assert.ok(blocked.s.alert)
 const job=blocked.s.jobs[blocked.s.selected]
 Object.assign(blocked.s.p,{x:job.x,z:job.z,speed:0})
 blocked.run(1.5)
 assert.equal(blocked.s.hold,0)
 assert.equal(blocked.count('drop'),0)

 // Isolate the first police encounter and its possible outcomes.
 for(const outcome of ['bust','escape','reset']){
   const sim=session(),{s,run,count,reset}=sim
   run(3,{throttle:1})
   assert.ok(s.alert&&s.siren>0)
   assert.equal(count('chase'),1)
   if(outcome==='reset')reset()
   else if(outcome==='bust')run(6,p=>({reverse:+(p.speed>1)}))
   else{
     // A clear run to the edge of the map.
     for(let k=s.cars.length-1;k>=0;k--)if(!s.cars[k].pursuing)s.cars.splice(k,1)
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
 console.log('Police chase, pull-over, escape, pursuit reset and city bounds passed')
})().catch(e=>{console.error(e);process.exitCode=1})
