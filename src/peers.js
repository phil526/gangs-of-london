// The code names a private invitation, never a player profile. Keep the protocol
// prefix versioned so incompatible builds cannot share a match.
export const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const roomPrefix='gol-v14-room-',guestPrefix='gol-v14-guest-'
const makeCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>alphabet[n&31]).join('')
const isGuest=id=>typeof id==='string'&&id.startsWith(guestPrefix)&&id.length===guestPrefix.length+16
export const normalizeCode=code=>String(code??'').replace(/[\s-]/g,'').toUpperCase()
export const validCode=code=>/^[A-HJ-NP-Z2-9]{8}$/.test(normalizeCode(code))

// One ordered channel per guest. No signalling, connection checks or external
// scripts run on the title screen, in offline matches or in Open World.
export function openPeers({code:invite,onOpen,onConnect,onData,onDisconnect,onError}){
 const host=invite===undefined
 const code=host?makeCode():normalizeCode(invite)
 const room=roomPrefix+code,self=host?room:guestPrefix+makeCode()+makeCode()
 const links=new Map(),pending=new Set()
 let tabs,peer,closed=false,warning=false,discovery,deadline,heartbeat
 const maxSize=49152
 function fail(message){
   if(closed)return
   close()
   onError(message,true)
 }
 function offline(){
   if(closed||warning)return
   warning=true
   if(!host){
     if(!links.size)fail('Cannot reach the room. Check your connection and try again.')
   }else if(tabs||links.size)onError(tabs?'Online invites unavailable. Players can still join in another tab on this browser.':'Online invites unavailable. Existing players can keep playing.',false)
   else fail('Online invites unavailable. Check your connection and try again.')
 }
 function lost(id,link){
   if(!link||link!==links.get(id))return
   links.delete(id)
   link.channel?.close()
   if(!closed)onDisconnect(id)
 }
 function write(id,wire){
   const link=links.get(id)
   if(!link)return false
   try{
     if(link.channel){
       // Avoid queuing seconds of obsolete snapshots behind a stalled connection.
       if(link.channel.dataChannel.bufferedAmount>512*1024){lost(id,link);return false}
       link.channel.send(wire)
     }else tabs.postMessage({from:self,to:id,wire})
     return true
   }catch{lost(id,link);return false}
 }
 function send(id,data){
   const link=links.get(id)
   if(!link)return false
   let wire
   try{if(data&&typeof data==='object')wire=JSON.stringify(data)}catch{}
   // Losing the round start or final frame would leave a guest stuck.
   if(!wire||wire.length>maxSize){drop(id);return false}
   return write(id,wire)
 }
 function read(id,channel,wire){
   const link=links.get(id)
   if(!link||link.channel!==channel||typeof wire!=='string'||wire.length>maxSize)return
   if(wire==='bye'){lost(id,link);return}
   link.last=performance.now()
   if(wire==='ping')return
   let obj
   try{obj=JSON.parse(wire)}catch{return}
   if(obj&&typeof obj==='object')onData(id,obj)
 }
 function connected(id,channel){
   if(closed||links.has(id)||links.size>=12){channel?.close();return}
   links.set(id,{channel,last:performance.now()})
   if(!host){clearTimeout(discovery);clearTimeout(deadline)}
   if(!channel&&host)write(id,'welcome')
   onConnect(id)
 }
 function drop(id){
   // Flush a room rejection before closing its channel.
   const link=links.get(id)
   if(!link)return
   write(id,'bye')
   setTimeout(()=>lost(id,link),250)
 }
 function close(){
   if(closed)return
   closed=true
   window.removeEventListener('pagehide',close)
   clearTimeout(discovery);clearTimeout(deadline);clearInterval(heartbeat)
   for(const [id,link] of links){write(id,'bye');lost(id,link)}
   for(const timer of pending)clearTimeout(timer)
   tabs?.close()
   peer?.destroy()
 }
 function attach(channel){
   const id=channel.peer
   if(closed||pending.size>=12||links.has(id)||channel.serialization!=='raw'||
      (host?!isGuest(id):id!==room)){
     channel.close();return
   }
   const timer=setTimeout(()=>{pending.delete(timer);channel.close()},20000)
   pending.add(timer)
   channel.on('open',()=>{
     clearTimeout(timer);pending.delete(timer)
     connected(id,channel)
   })
   channel.on('data',wire=>read(id,channel,wire))
   const end=()=>{
     clearTimeout(timer);pending.delete(timer)
     const link=links.get(id)
     if(link?.channel===channel)lost(id,link)
   }
   channel.on('close',end)
   channel.on('error',()=>{end();channel.close()})
 }
 async function online(){
   try{
     const {Peer}=await import('peerjs')
     if(closed)return
     peer=new Peer(self)
     peer.on('open',()=>{
       if(closed)return
       if(host){
         clearTimeout(deadline)
         warning=false
         onOpen()
       }else attach(peer.connect(room,{reliable:true,serialization:'raw'}))
     })
     peer.on('connection',channel=>host?attach(channel):channel.close())
     peer.on('call',call=>call.close())
     peer.on('error',error=>{
       if(error.type==='unavailable-id')fail('Room code in use. Please open a new room.')
       else if(!host&&error.type==='peer-unavailable')fail('Room not found. Check the code and ask the host to keep the room open.')
       else if(error.type!=='webrtc'&&error.type!=='peer-unavailable')offline()
     })
   }catch{offline()}
 }
 // Same-origin tabs have an ordered local channel even when signalling is
 // unavailable. Discover locally first so a guest never joins a room twice.
 function start(){
   if(closed)return
   if(!validCode(code)){fail('Enter an eight-character room code.');return}
   heartbeat=setInterval(()=>{
     for(const [id,link] of links){
       if(performance.now()-link.last>60000)lost(id,link)
       else write(id,'ping')
     }
   },4000)
   try{tabs=new BroadcastChannel(room)}catch{}
   if(tabs)tabs.onmessage=({data})=>{
     if(closed||!tabs||data?.to!==self||typeof data.from!=='string')return
     const {from,wire}=data
     // A delayed discovery cannot occupy a seat once the guest has moved
     // on to WebRTC. Only the guest's confirmed local join reserves one.
     if(host&&wire==='find'&&isGuest(from))tabs.postMessage({from:self,to:from,wire:'here'})
     else if(!host&&wire==='here'&&from===room){
       clearTimeout(discovery)
       tabs.postMessage({from:self,to:room,wire:'join'})
     }
     else if(host&&wire==='join'&&isGuest(from))connected(from,null)
     else if(!host&&wire==='welcome'&&from===room)connected(room,null)
     else read(from,null,wire)
   }
   deadline=setTimeout(()=>{
     if(host)offline()
     else fail('Connection timed out. Check the code or try a different network.')
   },host?10000:20000)
   if(host||!tabs)online()
   else{
     tabs.postMessage({from:self,to:room,wire:'find'})
     discovery=setTimeout(()=>{tabs.close();tabs=null;online()},300)
   }
 }
 window.addEventListener('pagehide',close)
 queueMicrotask(start)
 return {code,send,drop,close}
}
