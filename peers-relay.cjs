// Test-only TURN over TCP for browsers that cannot send UDP. Emulate a pair
// of relayed addresses in memory. The fixture accepts loopback connections
// on one ephemeral port and never opens outbound sockets. This is not a
// general TURN server. It is intentionally limited to these browser tests.
const net=require('node:net'),crypto=require('node:crypto')
const u16=n=>{const b=Buffer.alloc(2);b.writeUInt16BE(n);return b}
const u32=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
const align=n=>(n+3)&~3
const magic=0x2112A442
const attr=(type,value)=>Buffer.concat([u16(type),u16(value.length),value,Buffer.alloc(align(value.length)-value.length)])
const address=p=>Buffer.concat([u16(1),u16(p^0x2112),u32(0x7f000001^magic)])
const realm='local'

module.exports=async function loopback(){
 const clients=new Map()
 const credential=crypto.randomBytes(16).toString('hex')
 const key=crypto.createHash('md5').update('local:'+realm+':'+credential).digest()
 let index=55000
 const server=net.createServer(socket=>{
   if(index>65535||clients.size>=32){socket.destroy();return}
   const port=index++,channels=new Map()
   clients.set(port,{socket,channels})
   socket.on('error',()=>socket.destroy())
   socket.on('close',()=>clients.delete(port))
   let queue=Buffer.alloc(0)
   socket.on('data',packet=>{
     queue=Buffer.concat([queue,packet])
     while(queue.length>=4){
       // STUN transactions have a 20-byte header. Bound channel data has
       // a 4-byte channel number and length followed by opaque DTLS bytes.
       const op=queue.readUInt16BE(),length=queue.readUInt16BE(2),header=op<0x4000?20:4
       if(queue.length<header+align(length))break
       const body=queue.subarray(header,header+length),tx=queue.subarray(8,20)
       queue=queue.subarray(header+align(length))
       const attrs=new Map()
       let dest,channel
       if(header===20){
         for(let i=0;i+4<=length;){
           const type=body.readUInt16BE(i),n=body.readUInt16BE(i+2)
           attrs.set(type,body.subarray(i+4,i+4+n));i+=4+align(n)
         }
         if(attrs.get(0x12)?.length===8)dest=attrs.get(0x12).readUInt16BE(2)^0x2112
         if(attrs.get(0xc)?.length===4)channel=attrs.get(0xc).readUInt16BE()
       }else for(const [p,n] of channels)if(n===op)dest=p

       function reply(type,attributes,authenticate=true,receiver=socket){
         const data=Buffer.concat(attributes)
         const h=Buffer.concat([u16(type),u16(data.length+(authenticate?24:0)),u32(magic),tx,data])
         const wire=authenticate?Buffer.concat([h,attr(8,crypto.createHmac('sha1',key).update(h).digest())]):h
         receiver.write(wire)
       }
       if(op===3&&!attrs.has(8)){ // Allocate challenge
         reply(0x113,[attr(9,u32(0x401)),attr(0x14,Buffer.from(realm)),attr(0x15,Buffer.from('trial'))],false)
       }else if(op===3){ // Allocate a simulated 127.0.0.1 relay address
         reply(0x103,[attr(0x16,address(port)),attr(0x20,address(socket.remotePort)),attr(0xd,u32(600))])
       }else if(op===4)reply(0x104,[attr(0xd,u32(0))]) // Refresh
       else if(op===8)reply(0x108,[]) // CreatePermission
       else if(op===9){channels.set(dest,channel);reply(0x109,[])} // ChannelBind
       else if(op===0x16||header===4){
         const client=clients.get(dest),data=header===4?body:attrs.get(0x13)
         if(!client||!data||data.length>64000)continue
         const c=client.channels.get(port)
         if(c)client.socket.write(attr(c,data))
         else reply(0x17,[attr(0x12,address(port)),attr(0x13,data)],false,client.socket)
       }
     }
   })
 })
 await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))

 // Optional stand-in for PeerServer signalling. Neither the game packets
 // nor any RTC API are mocked.
 const sockets=new Map()
 function signal(ws){
   const id=new URL(ws.url()).searchParams.get('id')
   sockets.set(id,ws)
   ws.onMessage(raw=>{
     const packet=JSON.parse(raw)
     if(packet.type==='HEARTBEAT')return
     const recipient=sockets.get(packet.dst)
     if(recipient)recipient.send(JSON.stringify({...packet,src:id}))
     else ws.send(JSON.stringify({type:'EXPIRE',src:packet.dst}))
   })
   ws.onClose(()=>sockets.delete(id))
   ws.send('{"type":"OPEN"}')
 }
 async function init(page,localSignalling=false){
   if(localSignalling)await page.routeWebSocket('wss://0.peerjs.com/**',signal)
   await page.addInitScript(({port,credential})=>{
     window.rtcLinks=[]
     window.RTCPeerConnection=class extends RTCPeerConnection{
       constructor(config){
         super({...config,iceTransportPolicy:'relay',iceServers:[{urls:'turn:127.0.0.1:'+port+'?transport=tcp',username:'local',credential}]})
         rtcLinks.push(this)
       }
     }
   },{port:server.address().port,credential})
 }
 function close(){
   for(const {socket} of clients.values())socket.destroy()
   server.close()
 }
 return {init,close}
}
