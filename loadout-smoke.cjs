// Browser-independent contract checks for menu state, timing and sight offsets.
const assert=require('node:assert/strict')
;(async()=>{
 const storage=new Map()
 globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
 const {groups,validKit,readGear,rememberGear,cycle,rack,rival,swapGesture}=await import('./src/loadout.js')
 const {kit}=await import('./src/kit.js')
 const {identifyPad,hint,entries}=await import('./src/bindings.js')
 for(const [pad,expected] of [['DualSense Wireless Controller',['△','R1','○','□']],['Xbox Wireless Controller',['Y','RB','B','X']]]){
   identifyPad(pad)
   assert.deepEqual([3,5,1,2].map(id=>hint('match',id)),expected)
 }
 for(const mode of ['match','foot','drive'])for(const {standard,value} of entries(mode,'pad'))assert.equal(value,standard)
 const {impulse}=await import('./src/impulse.js')
 const {loadTimes,saveTimes}=await import('./src/time-menu.js')
 const {defaults}=await import('./src/daylight.js')
 assert.equal(new Set(groups.flat()).size,kit.length)
 assert.deepEqual(validKit([4,10,3]),[0,1,6])
 assert.deepEqual(validKit([2,1,7],true),[0,4,7])
 assert.deepEqual(validKit([2,1,7]),[2,1,7])
 for(const a of groups[0])for(const b of groups[1])for(const c of groups[2]){
   const gear=[a,b,c]
   assert.deepEqual(validKit(gear),gear)
   assert.equal(cycle(gear,a,a),b)
   assert.equal(cycle(gear,b,a),a)
   assert.equal(cycle(gear,4,b),b===4?a:b)
   const order=rack(gear)
   assert.equal(order.length,b===4?3:4)
   assert.equal(order.at(-1),c)
   assert.ok(order.includes(4))
 }
 for(let team=0;team<10;team++){
   const results=Array.from({length:9},(_,i)=>rival(team,10,()=>(i+.5)/9))
   assert.equal(new Set(results).size,9)
   assert.ok(!results.includes(team))
 }
 const pad=swapGesture()
 assert.equal(pad.step(0,true,true),undefined)
 assert.equal(pad.step(329,false,false),'swap')
 pad.step(1000,true,true)
 assert.equal(pad.step(1330,false,true),'melee')
 assert.equal(pad.step(2450,false,false),undefined)
 pad.step(2700,true,true)
 assert.equal(pad.step(3070,false,false),'melee')
 pad.step(4000,true,true);pad.cancel()
 assert.equal(pad.step(4010,false,false),undefined)
 const wallet='gangs-of-london.armoury.v1'
 assert.equal(storage.has(wallet),false)
 let prefs=readGear()
 assert.deepEqual(prefs.play,[0,1,6])
 prefs.play=[11,1,7];rememberGear(prefs)
 prefs=readGear()
 prefs.career=true;prefs.owned=[0,4,5]
 assert.deepEqual(rememberGear(prefs),[0,4,5])
 assert.deepEqual(readGear().play,[11,1,7])
 assert.ok(readGear().career)
 assert.equal(storage.has(wallet),false)
 const times=Array(10).fill('night')
 assert.deepEqual(defaults,times)
 storage.set('gangs-of-london.time-of-day',JSON.stringify(['day','evening','random','day']))
 loadTimes(times)
 assert.deepEqual(times.slice(0,5),['night','evening','random','day','night'])
 times[0]='day';saveTimes(times)
 const again=[...defaults];loadTimes(again)
 assert.deepEqual(again,times)
 console.log('48 combinations, 90 rivals, tap/hold, independent modes, wallet and time migration passed')

 // Measure actual game angles, including full automatic bursts and the
 // interval just before a subsequent shot. Frame count must not affect them.
 const deg=angle=>Math.abs(angle)*180/Math.PI
 for(const [id,item] of kit.entries()){
   const test=impulse(),once=impulse(),time=1.4
   once.kick(time,id,item.lift)
   const rest=impulse().sample(0)
   if(!item.lift){
     assert.deepEqual(once.sample(time+.03),rest)
     continue
   }
   const single=once.sample(time+.03)
   assert.ok(single.pitch>0&&deg(single.pitch)<1.5)
   assert.ok(once.sample(time+.03,1).pitch<single.pitch*.45)
   assert.ok(once.sample(time+.03,0,true).pitch<single.pitch*.8)
   assert.equal(once.sample(time+.03,0,false,true).pitch,0)
   assert.deepEqual(once.sample(time+.501),rest)
   let peak=0,side=0,last
   const count=Math.min(item.capacity,20),baseline=impulse()
   for(let n=0;n<count;n++){
     last=time+n*item.delay
     test.kick(last,id,item.lift)
     baseline.kick(last,id,item.lift)
     for(let t=0;t<item.delay;t+=1/240){
       const view=test.sample(last+t)
       peak=Math.max(peak,deg(view.pitch))
       side=Math.max(side,deg(view.yaw))
     }
     assert.deepEqual(test.sample(last+.03),baseline.sample(last+.03))
   }
   assert.ok(peak<1.5&&side<.17)
   if([0,10].includes(id))assert.ok(test.sample(last+.08).pitch>once.sample(time+.08).pitch)
   assert.deepEqual(test.sample(last+.51),rest)
   test.reset()
   assert.deepEqual(test.sample(last+.01),rest)
   console.log(item.name,'max pitch / yaw in degrees',peak.toFixed(3),side.toFixed(3))
 }
})().catch(e=>{console.error(e);process.exitCode=1})
