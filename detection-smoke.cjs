const assert=require('node:assert/strict')
;(async()=>{
 const {Detection,radarPoint,target}=await import('./src/detection.js')
 const me={x:0,z:0,y:0,hp:100,team:0},friend={...me,z:-5}
 const guy={...me,team:1,z:-31},dead={...guy,dead:1,z:-7}
 const actors=[me,friend,guy,dead],tracker=new Detection()
 const eye={x:0,y:1.59,z:0},dir={x:0,y:0,z:-1}
 const scan=(time,sight=true)=>tracker.scan(me,actors,time,27,true,()=>sight)
 const pick=(visible,look=dir)=>target(me,actors,eye,look,()=>1.59,()=>visible)
 function invisible(){
   assert.equal(tracker.exposed.size,0)
   assert.equal(tracker.radar.size,0)
 }
 assert.equal(pick(true),guy)
 assert.equal(pick(false),null)
 assert.equal(pick(true,{...dir,z:1}),null)
 scan(.05);invisible()
 guy.pulse=1;guy.shot=1;guy.cd=1
 scan(.07);invisible()
 tracker.hit(me,guy,me,.08)
 scan(.09);invisible()
 guy.z=-20
 scan(.1)
 assert.deepEqual([...tracker.exposed],[guy])
 scan(.12,false);invisible()
 guy.y=4.5
 scan(.13);invisible()
 guy.y=0;guy.z=-40
 assert.ok(tracker.ping(.2,pick(true)))
 scan(.22)
 assert.ok(tracker.exposed.has(guy))
 assert.equal(tracker.ping(.24,null,{x:0,y:1,z:-6}),false)
 guy.x=2;scan(.5,false)
 assert.equal(tracker.radar.get(guy).x,0)
 assert.equal(tracker.exposed.size,0)
 scan(1)
 assert.equal(tracker.pin.x,2)
 assert.equal(tracker.exposed.size,1)
 assert.ok(Math.abs(Math.hypot(...Object.values(radarPoint(me,tracker.pin,27)))-27)<.001)
 scan(4.2);invisible()
 for(const ally of [me,friend]){
   tracker.hit(me,ally,guy,5)
   scan(6.9)
   assert.ok(tracker.exposed.has(guy))
   scan(7);invisible()
 }
 tracker.ping(9,guy)
 tracker.hit(me,friend,guy,9.1)
 guy.hp=0;scan(9.2);invisible()
 assert.equal(tracker.pin,null)
 guy.hp=100
 scan(9.3);invisible()
 assert.ok(tracker.ping(10,null,{x:1,z:-3,y:0}))
 scan(10.5);invisible()
 assert.equal(tracker.pin.z,-3)
 me.dead=2;scan(11);invisible()
 assert.equal(tracker.pin,null)
 const seed={match:{key:{KeyR:'KeyZ',Mouse2:'Mouse1'}}}
 globalThis.localStorage={getItem:()=>JSON.stringify(seed)}
 const {resolve,entries}=await import('./src/bindings.js')
 assert.equal(resolve('match','KeyZ'),'KeyR')
 assert.equal(resolve('match','Mouse1'),'Mouse2')
 const keys=entries('match','key')
 assert.equal(new Set(keys.map(row=>row.value)).size,keys.length)
 assert.equal(keys.filter(row=>row.label.startsWith('Ping')).length,2)
 assert.ok(entries('match','pad').some(r=>r.id===12&&r.value===12&&r.label==='Ping'))
 const {distantTraffic}=await import('./src/venue-audio.js')
 const bed=distantTraffic({createBuffer:(n,size)=>Array.from({length:n},()=>new Float32Array(size)).reduce(
   (b,x,i)=>{b[i]=x;return b},{getChannelData(i){return this[i]}})})
 for(const x of [bed[0],bed[1]]){
   const power=Math.sqrt(x.reduce((s,q)=>s+q*q,0)/x.length)
   assert.ok(power>.02&&power<.14)
   assert.ok(x.every(q=>Math.abs(q)<1))
   assert.ok(Math.abs(x[0]-x.at(-1))<.22)
 }
 console.log('Radar, cover, hits, no fire reveal, ping, expiry, respawn, remap and street bed passed')
})().catch(error=>{console.error(error);process.exitCode=1})
