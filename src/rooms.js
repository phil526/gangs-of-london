import {correctWear} from './clothes.js'
import {validLevel} from './difficulty.js'
import {venueKeys,isSolo} from './venues.js'
import {openPeers} from './peers.js'
import {factions,teamSize} from './factions.js'

const capacity=2*teamSize
const index=(n,count)=>Number.isInteger(n)&&n>=0&&n<count
const object=v=>v!==null&&typeof v==='object'
const guestSeat=n=>index(n,capacity)&&n!==0

// Only accept settings reachable from the match menu. Strip extra fields
// before passing a network packet to a UI, game or subsequent rematch.
function configuration(value){
 if(!object(value))return
 const {match,venue,rules,time,defend}=value
 if(!index(venue,venueKeys.length)||!Array.isArray(match)||match.length!==2||
    !match.every(n=>index(n,factions.length))||match[0]===match[1]||
    typeof defend!=='boolean'||!['day','evening','night'].includes(time)||!object(rules))return
 const {rounds,target,kills,bots,turf}=rules
 if(bots!==undefined&&!validLevel(bots))return
 if(![1,3,5,7,9].includes(rounds)||![5,10,15,20,25,30,40,50,75,100].includes(target)||
    typeof kills!=='boolean'||turf!==undefined&&typeof turf!=='boolean')return
 return {match:[...match],venue,rules:{rounds,target,kills,...(bots==null?{}:{bots}),...(turf?{turf}:{})},time,defend}
}
function validSeats(list,me){
 return Array.isArray(list)&&list.length<=capacity&&list.includes(0)&&list.includes(me)&&
   list.every(n=>index(n,capacity))&&new Set(list).size===list.length
}

// The room host owns the roster, round number and load barrier. Only that
// host may send frames. Guest controls are attributed by channel, never by
// an ID in the payload. A round number also separates back-to-back rematches.
export function createRoom({code,config,onLobby,onError,onLoad,onPlay,onInput,onFrame,onKickoff,onSeats},transport=openPeers){
 const hosting=code==null
 const guests=new Map()
 let settings=configuration(config),seats=[0],me=0,hostId=null
 let phase='connecting',round=0,loaded=false,timer,ownLook
 const selection=look=>correctWear(look)&&(look.slice(0,3).some(Boolean)||look[6]||look[13])?look.slice():null
 // Cosmetic choices are locked before play. The room assigns their seats.
 function readLooks(values){
   const result=Array(capacity).fill(null)
   if(Array.isArray(values)&&values.length===capacity)
     for(const id of seats)result[id]=selection(values[id])
   return result
 }
 // A stalled channel can close synchronously inside send(). Finish the
 // current broadcast before publishing the resulting roster change.
 const peers=transport({code:code??undefined,onOpen,onConnect,onData,
   onDisconnect:id=>queueMicrotask(()=>onDisconnect(id)),onError:report})
 globalThis.addEventListener?.('pagehide',close)

 function info(){
   return {...configuration(settings),code:peers.code,hosting,seat:me,seats:[...seats]}
 }
 function broadcast(packet){
   for(const id of guests.keys())peers.send(id,packet)
 }
 function kickoff(){
   if(hosting&&phase==='playing')broadcast({type:'kickoff',round})
 }
 function close(){
   if(phase==='closed')return
   phase='closed'
   clearTimeout(timer)
   globalThis.removeEventListener?.('pagehide',close)
   if(hosting)broadcast({type:'closed'})
   else if(hostId!==null)peers.send(hostId,{type:'leave'})
   guests.clear()
   peers.close()
 }
 function report(message,fatal=true){
   if(phase==='closed')return
   if(fatal)close()
   else if(hosting)onOpen() // A local room can still work without cloud signalling.
   onError(message,fatal)
 }
 function onOpen(){
   if(!hosting||phase!=='connecting')return
   if(!settings)return report('Choose a valid map and two different crews.')
   phase='lobby'
   onLobby(info())
 }
 function publish(){
   seats=[0,...Array.from(guests.values(),g=>g.seat)].sort((a,b)=>a-b)
   if(phase==='lobby'){
     for(const [id,g] of guests)peers.send(id,{type:'lobby',settings,seats,seat:g.seat})
     onLobby(info())
   }else{
     broadcast({type:'seats',seats,round})
     onSeats(seats.slice())
   }
 }
 function reject(id,reason){
   peers.send(id,{type:'reject',reason})
   peers.drop(id)
 }
 function onConnect(id){
   if(phase==='closed')return
   if(!hosting){
     if(hostId!==null)return
     hostId=id
     timer=setTimeout(()=>report('No reply from the host. Check the room code and try again.'),15000)
     return
   }
   if(guests.has(id))return
   onOpen()
   if(phase==='closed')return
   if(phase!=='lobby')return reject(id,'started')
   if(seats.length>=capacity)return reject(id,'full')
   const allies=seats.filter(n=>n<teamSize).length
   // Nobody shares a side in Deathmatch, so the seats simply fill in order.
   let seat=isSolo(settings.venue)?1:allies>seats.length-allies?teamSize:1
   while(seats.includes(seat))seat++
   guests.set(id,{seat,ready:false,since:performance.now(),requests:0})
   publish()
 }
 function onDisconnect(id){
   if(phase==='closed')return
   if(!hosting){
     if(id===hostId)report('Lost connection to the host. Join a new room to play again.')
   }else if(guests.delete(id)){
     publish()
     checkReady()
   }
 }

 function start(next,continuing=false){
   if(!hosting||!(phase==='over'||phase==='lobby'&&seats.length>=2))return false
   continuing=phase==='over'&&continuing
   const chosen=continuing||next===undefined?settings:configuration(next)
   if(!chosen)return false
   settings=chosen
   phase='loading';loaded=false;round++
   for(const g of guests.values())g.ready=false
   broadcast({type:'load',settings,round,continuing})
   onLoad(info(),continuing)
   return true
 }
 function ready(wear){
   if(phase!=='loading'||loaded)return
   ownLook=selection(wear)
   loaded=true
   if(!hosting){
     timer=setTimeout(()=>report('The match did not start. Join a new room to try again.'),120000)
     peers.send(hostId,{type:'ready',round,...(ownLook?{wear:ownLook}:{})})
     return
   }
   timer=setTimeout(()=>{
     for(const [id,g] of guests)if(!g.ready){
       reject(id,'timeout')
       onDisconnect(id)
     }
   },90000)
   checkReady()
 }
 function checkReady(){
   if(phase!=='loading'||!loaded)return
   for(const g of guests.values())if(!g.ready)return
   clearTimeout(timer)
   phase='playing'
   const looks=Array(capacity).fill(null)
   looks[0]=ownLook
   for(const g of guests.values())looks[g.seat]=g.look
   broadcast({type:'play',round,...(looks.some(Boolean)?{looks}:{})})
   onPlay(looks)
 }
 function seat(n){
   if(!hosting&&phase==='lobby'&&guestSeat(n)&&!seats.includes(n))peers.send(hostId,{type:'seat',seat:n})
 }
 function input(data){
   if(!hosting&&phase==='playing')peers.send(hostId,{type:'input',round,data})
 }
 function frame(data,ended=false){
   if(!hosting||phase!=='playing')return
   if(ended)phase='over'
   broadcast({type:'frame',round,data,ended})
 }
 function fromGuest(id,p){
   const g=guests.get(id)
   if(!g)return
   if(p.type==='leave')return onDisconnect(id)
   if(phase==='loading'&&p.type==='ready'&&p.round===round&&!g.ready){
     g.look=selection(p.wear)
     g.ready=true
     return checkReady()
   }
   const now=performance.now()
   if(now-g.since>=1000){g.since=now;g.requests=0}
   if(++g.requests>(phase==='lobby'?10:160))return
   if(phase==='lobby'&&p.type==='seat'&&guestSeat(p.seat)&&!seats.includes(p.seat)){
     g.seat=p.seat
     publish()
   }
   if(p.round!==round)return
   if(phase==='playing'&&p.type==='input'&&object(p.data)){
     // A slow frame can batch up to 32 movement steps.
     try{if(JSON.stringify(p.data).length>8192)return}catch{return}
     onInput(g.seat,p.data)
   }
 }
 function onData(id,p){
   if(phase==='closed'||!object(p))return
   if(hosting)return fromGuest(id,p)
   if(id!==hostId||hostId===null)return
   if(p.type==='closed')return report('The host closed the room.')
   if(p.type==='reject')return report(p.reason==='full'?'That room is full. Ask the host for a place.':
     p.reason==='timeout'?'Loading took too long. Join another room to try again.':'That match has already started.')
   if(p.type==='lobby'&&(phase==='connecting'||phase==='lobby')){
     settings=configuration(p.settings)
     if(!settings||!guestSeat(p.seat)||!validSeats(p.seats,p.seat))return report('Invalid room details. Check your game version.')
     clearTimeout(timer)
     phase='lobby';seats=p.seats;me=p.seat
     onLobby(info())
   }
   if(p.type==='load'&&(phase==='lobby'||phase==='over')&&p.round===round+1){
     if(typeof p.continuing!=='boolean'||p.continuing&&phase!=='over')return
     if(!p.continuing)settings=configuration(p.settings)
     if(!settings)return report('Invalid match settings. Check your game version.')
     phase='loading';loaded=false;round++
     onLoad(info(),p.continuing)
   }
   if(p.round!==round)return
   if(p.type==='seats'&&phase!=='connecting'&&phase!=='lobby'&&validSeats(p.seats,me)&&
      p.seats.length<seats.length&&p.seats.every(n=>seats.includes(n))){
     seats=p.seats;onSeats(seats.slice())
   }
   if(p.type==='play'&&phase==='loading'&&loaded){
     clearTimeout(timer)
     phase='playing'
     onPlay(readLooks(p.looks))
   }
   if(p.type==='kickoff'&&phase==='playing'&&p.round===round)onKickoff?.()
   if(p.type==='frame'&&phase==='playing'&&object(p.data)&&typeof p.ended==='boolean'){
     if(p.ended)phase='over'
     onFrame(p.data,p.ended)
   }
 }
 return {code:peers.code,close,seat,start,ready,input,frame,kickoff}
}
