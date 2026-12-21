// No renderer needed. Run the production prediction, input and snapshot
// paths for a full 5v5 room, including delayed acknowledgements.
const assert=require('node:assert/strict'),{test,before}=require('node:test')
const esbuild=require('esbuild')
let matchSync,validSnapshot
before(async()=>{
 const js=esbuild.buildSync({entryPoints:['src/match-sync.js'],bundle:true,write:false,format:'esm'}).outputFiles[0]
 ;({matchSync,validSnapshot}=await import('data:text/javascript;base64,'+Buffer.from(js.contents).toString('base64')))
})
const seats=Array.from({length:10},(_,id)=>id)
const roster=()=>seats.map(netId=>({
 netId,life:0,dead:0,x:0,y:0,z:0,air:0,duck:0,look:0,hp:100,guard:0,stunUntil:0,
 fort:false,chute:0,upper:false,char:{a:{rotation:{y:0}}},stats:{kills:0,deaths:0,streak:0,best:0}
}))
const shift=(a,x,z)=>{a.x+=x;a.z+=z}
const state={time:0,clock:240,scores:[0,0],yaw:0,pitch:0,altitude:0,
 hall:{snapshot:()=>[null,false]},props:{snapshot:()=>[]}}
const row=(action=-1,refill=-1)=>[.01,.04,0,.55,.2,0,0,0,action,refill]
function simulation(){
 let latest
 const actions=[]
 const actors=roster()
 const host=matchSync({room:{frame:packet=>latest=JSON.parse(JSON.stringify(packet))},seats,seat:0,hosting:true},actors)
 actors.forEach(host.life)
 function step(){
   for(const a of actors)if(a.remote)host.advance(a,.01,shift,(a,slot)=>actions.push([a.netId,slot]),()=>{})
 }
 return {host,actors,step,actions,frame:()=>{host.send(.05,state,false);return latest}}
}
test('all nine guests predict, reconcile and share one bounded world snapshot',()=>{
 const {host,actors,step,actions,frame}=simulation()
 const guests=seats.slice(1).map(seat=>{
   const team=roster()
   const guest=matchSync({room:{input:p=>host.receive(seat,p)},seats,seat,hosting:false},team)
   team.forEach(guest.life)
   for(let i=0;i<4;i++)guest.move(...row(!i?0:-1))
   guest.send(.04)
   // One more step is locally visible before the next packet leaves.
   guest.move(...row())
   team[seat].x=2
   return guest
 })
 step()
 const snapshot=frame()
 assert.ok(validSnapshot(snapshot))
 assert.ok(JSON.stringify(snapshot).length<2000)
 assert.equal(actions.length,9)
 for(const id of seats.slice(1)){
   const guest=guests[id-1]
   assert.equal(actors[id].x,.16)
   assert.equal(actors[id].air,.2)
   guest.correct(snapshot.people[id],shift)
   assert.equal(guest.world[id].x,.2)
   assert.equal(guest.flip,id>=5)
 }
 snapshot.people[0][2]=Infinity
 assert.ok(!validSnapshot(snapshot))
 host.seats([0,3])
 assert.equal(actors[1].remote,null)
 assert.ok(actors[3].human)
})
test('reject malformed, duplicate, over-budget and previous-life moves',()=>{
 const {host,actors,step,actions,frame}=simulation()
 const rec={id:1,life:1,buttons:0,moves:[row(0)]}
 for(const value of [Infinity,NaN,1,'0',null]){
   const bad=row(0)
   bad[1]=value
   host.receive(5,{...rec,moves:[bad]})
 }
 host.receive(5,{...rec,moves:[row(15)]})
 step()
 assert.equal(actors[5].x,0)
 host.receive(5,rec);host.receive(5,rec)
 step()
 assert.equal(actions.length,1)
 host.receive(5,{...rec,id:2,moves:Array.from({length:25},()=>row(0))})
 step()
 assert.equal(actors[5].x,.04)
 for(let n=0;n<25;n++)step()
 assert.equal(actions.length,3)
 host.life(actors[5])
 host.receive(5,{...rec,id:3})
 step()
 assert.equal(actions.length,3)
 host.event(0,5,1,0)
 const packet=frame()
 assert.equal(packet.events.length,1)
 packet.events[0][2]=32
 assert.ok(!validSnapshot(packet))
 assert.equal(frame().events.length,0)
})
test('prone follows each movement step and resets on standing, respawn and bot takeover',()=>{
 const {host,actors,step,frame}=simulation()
 const team=roster(),inputs=[]
 const guest=matchSync({room:{input:p=>inputs.push(p)},seats,seat:5,hosting:false},team)
 team.forEach(guest.life)
 for(const flat of [.15,.5,.875,1])guest.move(.01,.01,0,1,0,0,0,false,-1,-1,flat)
 guest.send(.04)
 const packet=inputs[0]
 assert.deepEqual(packet.prone,[.15,.5,.875,1])
 assert.deepEqual(packet.stock,[0,2,0,0,0])
 for(const bad of [1,[],[.1],[-1,0,0,0],[1.1,0,0,0],[0,0,,0],[0,0,null,0]])
   host.receive(5,{...packet,prone:bad})
 assert.equal(actors[5].remote.queue.length,0)
 host.receive(5,packet)
 const poses=[]
 host.advance(actors[5],.04,a=>poses.push(a.prone),()=>{},()=>{})
 assert.deepEqual(poses,[0,.15,.5,.875])
 assert.equal(actors[5].prone,1)
 actors[0].prone=.58342
 const snapshot=frame()
 assert.ok(validSnapshot(snapshot))
 assert.deepEqual(snapshot.prone,[.583,0,0,0,0,1,0,0,0,0])
 for(const bad of [null,{},[1],seats,seats.map(()=>NaN),Array(10)])
   assert.ok(!validSnapshot({...snapshot,prone:bad}))
 host.life(actors[0])
 assert.equal(actors[0].prone,0)
 guest.move(...row())
 guest.send(.04)
 assert.ok(!('prone' in inputs[1]))
 host.receive(5,inputs[1]);step()
 assert.equal(actors[5].prone,0)
 assert.ok(!('prone' in frame()))
 actors[5].prone=1
 host.seats([0])
 assert.equal(actors[5].prone,0)
})
test('guest throwable choices, limits, collected upgrades and respawn stock',()=>{
 const {host,actors,step,actions}=simulation()
 const a=actors[4]
 let id=0
 function move(shot,stock,refill=-1){
   host.receive(4,{id:++id,life:a.life,moves:[row(shot,refill)],buttons:0,stock})
   step()
 }
 function attempt(shot,stock,refill){
   move(shot,stock,refill)
   for(let i=0;i<56;i++)move(-1,stock)
 }
 for(const bad of [null,{},[],[1,2,1],[0,2,0],[0,1,1],[1,4,0],[1,2,2],[1,2,'0']])move(6,bad)
 assert.equal(a.x,0)
 const smoke=[0,2,1],stun=[1,2,0],paid=[0,3,1]
 for(const slot of [5,6,6,6,7,7])attempt(slot,smoke)
 attempt(5,stun) // No free swap partway through a life.
 attempt(6,smoke,6)
 assert.deepEqual(actions.map(([,slot])=>slot),[6,6,7])
 // A paid frag pack refills only that slot and cannot be replayed.
 for(const slot of [6,6,7,6,6])attempt(slot,paid)
 attempt(6,smoke)
 attempt(6,paid)
 assert.deepEqual(actions.map(([,slot])=>slot),[6,6,7,6,6,6])
 host.life(a)
 for(const slot of [5,5,7,6,6,6])attempt(slot,stun)
 assert.deepEqual(actions.slice(6).map(([,slot])=>slot),[5,6,6])
})
test('only the chosen slot is free, paid gas, flash and frag each spend once',()=>{
 const {host,actors,step,actions,frame}=simulation()
 const a=actors[4],stock=[0,0,1,0,0],extra=[0,1,0,1,1]
 let id=0
 function send(shot=-1,data={stock,extra}){
   host.receive(4,{id:++id,life:a.life,moves:[row(shot)],buttons:0,...data});step()
 }
 for(const bad of [[1,2,0,0,0],[0,0,0,0,0],[0,0,0,2,0],[0,1,0,0,0],[0,0,0,1,,],[0,0,0,,1]]){
   send(6,{stock:bad})
 }
 for(const bad of [[0,0,0,,0],[0,0,0,4,0],[0,0,0,NaN,0]])send(6,{stock,extra:bad})
 assert.equal(a.x,0)
 const attempt=i=>{send(i);for(let j=0;j<65;j++)send()}
 for(const i of [7,6,6,13,13,14,14,5,7])attempt(i)
 assert.deepEqual(actions.map(e=>e[1]),[7,6,13,14])
 host.life(a)
 for(const i of [7,6,13,14])attempt(i)
 assert.deepEqual(actions.map(e=>e[1]),[7,6,13,14,7])
 a.flashUntil=1.34;a.gasUntil=3.1
 const snap=frame()
 assert.ok(validSnapshot(snap))
 assert.equal(snap.gas[4],3.1);assert.equal(snap.flash[4],1.34)
 for(const bad of [null,[],Array(10),Array(10).fill(-1),Array(10).fill(250),Array(10).fill(Infinity)]){
   assert.ok(!validSnapshot({...snap,gas:bad}))
   assert.ok(!validSnapshot({...snap,flash:bad}))
 }
})
test('missing stock only supplies the starter frag pair',()=>{
 const {host,actors,step,actions}=simulation()
 let id=0
 function send(shot=-1){
   host.receive(4,{id:++id,life:actors[4].life,moves:[row(shot)],buttons:0})
   step()
 }
 for(const i of [13,14,5,7,6,6,6]){send(i);for(let j=0;j<60;j++)send()}
 assert.deepEqual(actions.map(e=>e[1]),[6,6])
})
test('bought grenades are fixed for the round, spent after free ones and never refilled',()=>{
 const {host,actors,step,actions}=simulation()
 const a=actors[4]
 let id=0
 function move(shot,extra){
   host.receive(4,{id:++id,life:a.life,moves:[row(shot)],buttons:0,stock:[0,2,1],...(extra!==undefined&&{extra})})
   step()
 }
 function attempt(shots,extra){
   const from=actions.length
   for(const shot of shots){
     move(shot,extra)
     for(let i=0;i<56;i++)move(-1,extra)
   }
   return actions.slice(from).map(([,slot])=>slot)
 }
 for(const bad of [null,{},[],[1,2],[0,0,0,0],[4,0,0],[-1,0,0],[.5,0,0],['1',0,0]])move(6,bad)
 assert.equal(a.x,0)
 // Two free frags and a free smoke, plus a bought stun and frag.
 assert.deepEqual(attempt([6,6,6,6,5,5,7,7],[1,1,0]),[6,6,6,5,7])
 // Later claims in the same round add nothing, before or after a death.
 assert.deepEqual(attempt([5,6,7],[3,3,3]),[])
 host.life(a)
 assert.deepEqual(attempt([6,6,6,5,7,7],[3,3,3]),[6,6,7])
 // One stock covers the whole round, so an unused extra outlives a death.
 const next=simulation(),b=next.actors[4]
 let n=0
 const send=(shot,extra)=>{next.host.receive(4,{id:++n,life:b.life,moves:[row(shot)],buttons:0,stock:[0,2,1],extra});next.step()}
 send(-1,[0,0,2])
 next.host.life(b)
 for(const shot of [7,7,7,7]){send(shot,[0,0,2]);for(let i=0;i<56;i++)send(-1,[0,0,2])}
 assert.deepEqual(next.actions.map(([,slot])=>slot),[7,7,7])
})
test('throw power and bought stock travel with the moves they belong to',()=>{
 const {host,actors,frame}=simulation()
 const team=roster(),inputs=[]
 const guest=matchSync({room:{input:p=>inputs.push(p)},seats,seat:5,hosting:false},team)
 team.forEach(guest.life)
 guest.supply([0,1,0])
 guest.move(...row())
 guest.move(...row(6),0,.62)
 guest.send(.04)
 const [packet]=inputs
 assert.deepEqual([packet.power,packet.extra],[[0,.62],[0,1,0]])
 for(const power of [1,[],[0],[-.1,0],[0,1.1],[0,,],[0,null],[0,NaN]])host.receive(5,{...packet,power})
 assert.equal(actors[5].remote.queue.length,0)
 host.receive(5,packet)
 const throws=[]
 host.advance(actors[5],.04,shift,(a,slot,yaw,pitch,aim,power)=>throws.push([slot,power]),()=>{})
 assert.deepEqual(throws,[[6,.62]])
 host.event(1,5,6,0,0,.62)
 const snapshot=frame()
 assert.ok(validSnapshot(snapshot))
 for(const power of [-.1,1.1,NaN,null])assert.ok(!validSnapshot({...snapshot,events:[[1,5,6,0,0,power]]}))
 // An ordinary packet stays as small as before.
 guest.supply([0,0,0])
 guest.move(...row(6))
 guest.send(.04)
 assert.ok(!('power' in inputs[1])&&!('extra' in inputs[1]))
})
test('only confirmed lethal hits carry the host point gain, in order, with legacy hit rows',()=>{
 const {host,frame}=simulation()
 host.hit(0,7,0,2)
 host.hit(5,1,28)
 host.event(1,5,0,0,0,0)
 host.hit(5,1,0,1,true)
 host.hit(3,8,0,0)
 const packet=frame()
 assert.deepEqual(packet.events,[[0,0,7,0],[0,5,1,28],[1,5,0,0,0,0],[0,5,1,0],[0,3,8,0]])
 assert.deepEqual(packet.killPoints,[2,1,0])
 assert.deepEqual(packet.killHeads,[false,true,false])
 for(const killHeads of [null,'010',false,[],[true,false],[true,false,null],[true,,false],[true,0,true],[false,false,false,true]]){
   assert.ok(!validSnapshot({...packet,killHeads}))
   assert.ok(!validSnapshot({...packet,killPoints:undefined,killHeads}))
 }
 assert.ok(validSnapshot(packet))
 for(const killPoints of [null,'210',[],[2,1],[2,1,0,0],[2,1,-1],[2,1,3],[2,1,.5],[2,1,'0'],[2,,0]]){
   assert.ok(!validSnapshot({...packet,killPoints}))
 }
 delete packet.killHeads
 assert.ok(validSnapshot(packet))
 delete packet.killPoints
 assert.ok(validSnapshot(packet),'older host without point gains')
 host.hit(1,8,.0001)
 const partial=frame()
 assert.ok(validSnapshot(partial))
 assert.ok(partial.events[0][3]>0)
 assert.ok(!('killPoints' in partial))
 assert.ok(!('killHeads' in partial))
 assert.ok(!validSnapshot({...partial,killPoints:[0]}))
})
test('only contributing allies receive assist credit, bound to the lethal event',()=>{
 const {host,frame}=simulation()
 host.hit(1,9,80)
 host.hit(0,9,0,1,false,2)
 host.hit(9,0,0,1,true,(1<<5)|(1<<7))
 const p=frame()
 assert.deepEqual(p.killHelpers,[2,160])
 assert.ok(validSnapshot(p))
 for(const killHelpers of [null,'2,160',false,[2],[],[2,160,0],[2,160.1],[1,160],[32,160],[512,160],[2,-1],[2,1024],[2,,],[2,2]])assert.ok(!validSnapshot({...p,killHelpers}))
 assert.ok(!('killHelpers' in frame()))
})
test('event cap discards hit and points together and does not leak into the next frame',()=>{
 const {host,frame}=simulation()
 for(let n=0;n<255;n++)host.event(1,0,0,0,0,0)
 host.hit(4,6,0,1)
 host.hit(8,1,0,2)
 const full=frame()
 assert.equal(full.events.length,256)
 assert.deepEqual(full.killPoints,[1])
 assert.ok(validSnapshot(full))
 assert.ok(!('killPoints' in frame()))
})
test('delays between actions, early reload, throwable stock, replay skip and respawn',()=>{
 const {host,actors,step,actions}=simulation()
 let id=0
 const send=(shot=-1,refill=-1,buttons=0)=>{
   host.receive(4,{id:++id,life:actors[4].life,moves:[row(shot,refill)],buttons,stock:[3,0,0,0,0]})
   step()
 }
 const wait=n=>{for(let j=0;j<n;j++)send()}
 for(let i=0;i<3;i++){send(11);wait(43)}
 assert.equal(actions.length,2)
 wait(170);send(11,11)
 assert.equal(actions.length,3)
 wait(30)
 for(let i=0;i<4;i++){send(5);wait(56)}
 assert.equal(actions.length,6)
 actors[4].dead=4.6
 send(-1,-1,1);send(-1,-1,1)
 assert.ok(Math.abs(actors[4].dead-2.6)<.001)
 host.life(actors[4]);actors[4].dead=0
 send(5)
 assert.equal(actions.length,7)
})
