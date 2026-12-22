// Browser-independent contract checks for menu state, timing and sight offsets.
const assert=require('node:assert/strict')
;(async()=>{
 const storage=new Map()
 globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
 storage.set('gangs-of-london.xp.v1','200000');storage.set('gangs-of-london.armoury.v1',JSON.stringify({cash:0,owned:['STUN GUN','TASER']}))
 const {groups,family,validKit,readGear,rememberGear,cycle,rack,rival,swapGesture,throwGesture,throwPower}=await import('./src/loadout.js')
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
 // Kits saved before the melee slot held [primary, secondary, throwable].
 for(const [saved,expected] of [
   [[2,1,7],[2,1,4,7]],[[2,4,5],[2,1,4,5]],[[1,4,6],[1,0,4,6]],
   [[8,1,7],[0,1,8,7]],[[9,4,6],[0,1,9,6]],[[4,10,3],[0,10,4,6]]
 ])assert.deepEqual(validKit(saved),expected,'Saved kit '+saved)
 for(const [gear,expected] of [
   [[0,0,4,6],[0,1,4,6]],[[1,1,8,5],[1,0,8,5]],[[8,9,0,6],[0,1,8,6]],[[2,1,4,99],[2,1,4,6]],
   [null,[0,1,4,6]],['0146',[0,1,4,6]],[[],[0,1,4,6]]
 ])assert.deepEqual(validKit(gear),expected)
 // A new player has the SW9, pistol, melee and frag. Never lend anything locked.
 {
   const {refreshWallet}=await import('./src/progression.js'),account=storage.get('gangs-of-london.armoury.v1')
   storage.set('gangs-of-london.xp.v1','0');storage.set('gangs-of-london.armoury.v1','{}');refreshWallet()
   for(const gear of [[2,1,7],[8,1,7],[2,1,9,7],[0,null,4,7],[16,15,8,14]])assert.deepEqual(validKit(gear),[0,1,4,6])
   storage.set('gangs-of-london.xp.v1','200000');storage.set('gangs-of-london.armoury.v1',account);refreshWallet()
 }
 let combinations=0
 for(const a of groups[0])for(const b of groups[1])for(const m of groups[2])for(const c of groups[3]){
   if(family(a)===family(b)){assert.notEqual(validKit([a,b,m,c])[1],b);continue}
   const gear=[a,b,m,c]
   combinations++
   assert.deepEqual(validKit(gear),gear)
   assert.equal(cycle(gear,a,a),b)
   assert.equal(cycle(gear,b,b),a)
   assert.equal(cycle(gear,m,a),a)
   assert.equal(cycle(gear,m,b),b)
   assert.deepEqual(rack(gear),gear)
   assert.deepEqual(rack(gear,[5,6,7]),[a,b,m,c,...[5,6,7].filter(i=>i!==c)])
 }
 assert.equal(combinations,990)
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
 const side=throwGesture()
 side.step(0,true,true)
 assert.equal(side.step(200,false,false),'swap')
 side.step(500,true,true)
 assert.equal(side.step(859,false,true),undefined)
 assert.equal(side.step(860,false,true),'next')
 assert.equal(side.step(900,false,false),undefined)
 // A tap keeps the original lob. Power rises to full and stays there.
 assert.deepEqual([0,.1,.15,1.05,9].map(throwPower),[0,0,0,1,1])
 assert.ok(Math.abs(throwPower(.6)-.5)<1e-9)
 const wallet='gangs-of-london.armoury.v1'
 const before=storage.get(wallet)
 // The two old kits become one: whichever was last in use.
 const gearKey='gangs-of-london.loadouts.v1',old={play:[11,2,9,7],owned:[3,null,4,5]}
 storage.set(gearKey,JSON.stringify({...old,career:false}));assert.deepEqual(readGear(),{kit:[11,2,9,7],quiet:[],calls:{}})
 storage.set(gearKey,JSON.stringify({...old,career:true}));assert.deepEqual(readGear().kit,[3,1,4,5])
 const prefs=readGear();prefs.kit=[16,2,9,7];prefs.quiet=[6];prefs.calls={0:11,8:13}
 assert.deepEqual(rememberGear(prefs),[16,2,9,7])
 assert.deepEqual(readGear(),{kit:[16,2,9,7],quiet:[6],calls:{0:11,8:13}})
 assert.equal(storage.get(wallet),before)
 const times=Array(12).fill('night')
 assert.deepEqual(defaults,times)
 storage.set('gangs-of-london.time-of-day',JSON.stringify(['day','evening','random','day']))
 loadTimes(times)
 assert.deepEqual(times.slice(0,5),['night','evening','random','day','night'])
 times[0]='day';saveTimes(times)
 const again=[...defaults];loadTimes(again)
 assert.deepEqual(again,times)
 console.log(combinations+' combinations, old kits, 90 rivals, tap/hold, one saved kit, wallet and time migration passed')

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
