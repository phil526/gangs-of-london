// Drive the shipped room protocol through ordered, manually flushed links.
// peers-smoke.cjs exercises the underlying WebRTC channels in Chromium.
const assert=require('node:assert/strict'),{before,beforeEach,test}=require('node:test')
const esbuild=require('esbuild')
let createRoom
before(async()=>{
 const js=esbuild.buildSync({entryPoints:['src/rooms.js'],format:'esm',bundle:true,write:false}).outputFiles[0]
 ;({createRoom}=await import('data:text/javascript;base64,'+Buffer.from(js.contents).toString('base64')))
})
beforeEach(t=>t.mock.timers.enable({apis:['setTimeout']}))
const config={match:[0,1],venue:5,rules:{rounds:3,target:20,kills:true},defend:false,time:'day'}
const code='DEJK2345'
function network(){
 const clients=[],packets=[]
 function connect(){
   const id=clients.length
   const player={lobbies:[],errors:[],loads:[],plays:0,inputs:[],frames:[],rosters:[]}
   clients.push(player)
   player.room=createRoom({
     ...(id?{code}:{config}),
     onLobby:s=>player.lobbies.push(s),
     onError:(...args)=>player.errors.push(args),
     onLoad:(...args)=>player.loads.push(args),
     onPlay:()=>player.plays++,
     onInput:(...args)=>player.inputs.push(args),
     onFrame:(...args)=>player.frames.push(args),
     onSeats:s=>player.rosters.push(s)
   },callbacks=>{
     player.port=callbacks
     return {code,send(to,data){
       if(player.fail===to){callbacks.onDisconnect(to);return false}
       packets.push([id,to,structuredClone(data)])
       return true
     },close(){player.closed=true},drop(to){clients[to].dropped=true}}
   })
   if(id){
     player.port.onConnect(0)
     clients[0].port.onConnect(id)
   }
   return player
 }
 function flush(){
   while(packets.length){
     const [from,to,p]=packets.shift()
     clients[to].port.onData(from,p)
   }
 }
 function join(){const player=connect();flush();return player}
 return {connect,flush,join}
}

test('host fallback, seating races, capacity and departure',()=>{
 const {connect,join,flush}=network(),host=connect()
 host.port.onError('Only local tabs can join.',false)
 host.port.onOpen()
 assert.equal(host.lobbies.length,1)
 assert.equal(host.lobbies[0].hosting,true)
 assert.equal(host.room.start(),false)
 const a=join(),b=join()
 assert.equal(a.lobbies.at(-1).seat,5)
 assert.equal(b.lobbies.at(-1).seat,1)
 a.room.seat(3);b.room.seat(3);flush()
 assert.equal(a.lobbies.at(-1).seat,3)
 assert.equal(b.lobbies.at(-1).seat,1)
 host.port.onData(1,{type:'seat',seat:0})
 host.port.onData(2,{type:'seat',seat:10})
 assert.deepEqual(host.lobbies.at(-1).seats,[0,1,3])
 for(let i=0;i<7;i++)join()
 assert.deepEqual(host.lobbies.at(-1).seats,[0,1,2,3,4,5,6,7,8,9])
 const extra=join()
 assert.ok(extra.closed&&extra.dropped)
 assert.match(extra.errors[0][0],/full/)
 a.room.close();flush()
 assert.equal(join().lobbies.at(-1).seat,3)
 host.room.close();flush()
 assert.equal(b.errors[0][1],true)
 assert.match(b.errors[0][0],/closed/)
 assert.ok(b.closed)
})

test('load barrier, sender identity, guest departure, round isolation and all ten maps',()=>{
 const {join,flush}=network(),host=join()
 host.port.onOpen()
 const a=join(),b=join()
 assert.equal(a.room.start(),false)
 assert.equal(host.room.start({...config,venue:10}),false)
 assert.ok(host.room.start());flush()
 assert.equal(host.room.start(),false)
 assert.equal(a.loads[0][0].seat,5)
 assert.equal(a.loads[0][1],false)
 host.room.ready();a.room.ready();a.room.ready();flush()
 assert.equal(host.plays,0)
 b.room.close();flush()
 assert.deepEqual(a.rosters,[[0,5]])
 assert.equal(host.plays,1)
 assert.equal(a.plays,1)
 assert.match(join().errors[0][0],/started/)
 host.port.onData(2,{type:'input',round:1,data:{}})
 host.port.onData(1,{type:'input',round:1,data:{bad:'x'.repeat(8300)}})
 host.port.onData(1,{type:'seat',seat:9})
 a.port.onData(2,{type:'frame',round:1,ended:true,data:{}})
 a.room.frame({scores:[20,0]},true)
 a.room.seat(4);a.room.input({seat:4});flush()
 assert.deepEqual(host.inputs,[[5,{seat:4}]])
 assert.equal(a.frames.length,0)
 host.room.frame({clock:12})
 host.room.frame({clock:0},true)
 host.room.frame({clock:0},true)
 assert.ok(host.room.start(undefined,true));flush()
 assert.deepEqual(a.frames,[[{clock:12},false],[{clock:0},true]])
 assert.equal(a.loads[1][1],true)
 a.room.ready();flush();host.room.ready();flush()
 assert.equal(a.plays,2)
 host.port.onData(1,{type:'input',round:1,data:{}})
 a.port.onData(0,{type:'frame',round:1,data:{},ended:true})
 assert.equal(host.inputs.length,1)
 assert.equal(a.frames.length,2)
 for(let i=0;i<200;i++)a.room.input({id:i})
 flush()
 assert.ok(host.inputs.length>10&&host.inputs.length<=161)
 for(let venue=0;venue<10;venue++){
   const setup={...config,venue,match:[4,5],defend:true,time:'night'}
   host.room.frame({clock:0},true)
   assert.ok(host.room.start(setup));flush()
   assert.deepEqual(a.loads.at(-1),[{...setup,hosting:false,code,seat:5,seats:[0,5]},false])
   host.room.ready();a.room.ready();flush()
   assert.equal(a.plays,venue+3)
 }
 a.room.close();flush()
 assert.deepEqual(host.rosters.at(-1),[0])
 host.room.frame({clock:0},true)
 assert.ok(host.room.start())
 host.room.ready()
 assert.equal(host.plays,13)
 host.room.close()
})

test('E Block, The Turks, Tech Bros and Punks can swap sides between matches',()=>{
 const {join,flush}=network(),host=join()
 host.port.onOpen()
 const guest=join()
 assert.equal(host.room.start({...config,match:[6,6]}),false)
 assert.equal(host.room.start({...config,match:[9,10]}),false)
 for(const match of [[6,7],[7,6],[8,9],[9,8]]){
   assert.ok(host.room.start({...config,match}));flush()
   for(const player of [host,guest]){
     assert.deepEqual(player.loads.at(-1)[0].match,match)
     player.room.ready()
   }
   flush()
   host.room.frame({clock:0},true);flush()
 }
 assert.equal(guest.plays,4)
 assert.equal(host.plays,4)
 host.room.close();flush()
})

test('missing welcome, invalid settings and unresponsive guest loading',t=>{
 const {join,connect,flush}=network(),host=join()
 host.port.onOpen()
 const stalled=connect()
 t.mock.timers.tick(15001);flush()
 assert.ok(stalled.closed)
 assert.match(stalled.errors[0][0],/reply/)
 for(const bad of [{rules:{}},{match:[0,0]},{match:[7,7]},{match:[9,9]},{match:[6,10]},{venue:10},{defend:0},{time:'bad'}]){
   const guest=connect()
   guest.port.onData(0,{type:'lobby',settings:{...config,...bad},seat:5,seats:[0,5]})
   flush()
   assert.ok(guest.closed)
   assert.equal(guest.lobbies.length,0)
 }
 const slow=join(),fast=join()
 host.room.start();flush()
 fast.room.ready();host.room.ready();flush()
 assert.equal(fast.plays,0)
 t.mock.timers.tick(90001);flush()
 assert.ok(slow.closed&&slow.dropped)
 assert.equal(fast.plays,1)
 assert.deepEqual(fast.rosters,[[0,1]])
 host.room.close();flush()
})

test('dropping a channel inside a send keeps the new roster in round order',async()=>{
 const {join,flush}=network(),host=join()
 host.port.onOpen()
 join()
 const other=join()
 host.fail=1
 host.room.start()
 await Promise.resolve()
 flush()
 assert.deepEqual(other.rosters,[[0,1]])
 host.room.ready();other.room.ready();flush()
 assert.equal(other.plays,1)
 other.port.onDisconnect(0)
 other.port.onDisconnect(0)
 await Promise.resolve()
 assert.equal(other.errors.length,1)
 assert.equal(other.errors[0][1],true)
 assert.match(other.errors[0][0],/Lost connection/)
 host.room.close()
})
