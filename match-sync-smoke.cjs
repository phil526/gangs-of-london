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
 host.receive(5,{...rec,moves:[row(13)]})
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
test('only confirmed lethal hits carry the host point gain, in order, with legacy hit rows',()=>{
 const {host,frame}=simulation()
 host.hit(0,7,0,2)
 host.hit(5,1,28)
 host.event(1,5,0,0,0,0)
 host.hit(5,1,0,1)
 host.hit(3,8,0,0)
 const packet=frame()
 assert.deepEqual(packet.events,[[0,0,7,0],[0,5,1,28],[1,5,0,0,0,0],[0,5,1,0],[0,3,8,0]])
 assert.deepEqual(packet.killPoints,[2,1,0])
 assert.ok(validSnapshot(packet))
 for(const killPoints of [null,'210',[],[2,1],[2,1,0,0],[2,1,-1],[2,1,3],[2,1,.5],[2,1,'0'],[2,,0]]){
   assert.ok(!validSnapshot({...packet,killPoints}))
 }
 delete packet.killPoints
 assert.ok(validSnapshot(packet),'older host without point gains')
 host.hit(1,8,.0001)
 const partial=frame()
 assert.ok(validSnapshot(partial))
 assert.ok(partial.events[0][3]>0)
 assert.ok(!('killPoints' in partial))
 assert.ok(!validSnapshot({...partial,killPoints:[0]}))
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
   host.receive(4,{id:++id,life:actors[4].life,moves:[row(shot,refill)],buttons})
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
