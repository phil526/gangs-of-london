import {factions,teamSize} from './factions.js'

// The same index selects both the recording and its optional caption.
const lines=[
 [
  "Oi! Pack it in, you muppets!",
  "That's enough out of you, sunshine!",
  "All that running, still no licence!",
  "I've seen quicker queues at the post office!",
  "You're nicked, you absolute donut!"
 ],
 [
  "Oi, bruv! Who let you lot out?",
  "Allow it, mate! You're embarrassing yourself!",
  "Big talk for a bloke in those trainers!",
  "Your whole crew's a joke, fam!",
  "Go on then, you melt!"
 ],
 [
  "Come on then, you bunch of plonkers!",
  "Give it a rest, you muppet!",
  "My nan moves quicker than you!",
  "You couldn't finish a full English!",
  "Back to the pub, you mugs!"
 ],
 [
  "Is that the best you've got, you clowns?",
  "Oh, give over, you absolute lemon!",
  "All that noise for a bunch of amateurs!",
  "Did you get dressed in the dark, mate?",
  "Off you pop, you little chancer!"
 ],
 [
  "Go on then, let's see the fancy footwork!",
  "Ah, would you give it a rest!",
  "My granny's quicker in her slippers!",
  "You're all talk and no trousers!",
  "That's you done, pal!"
 ],
 [
  "Oi, mind the jacket, yeah?",
  "Mate, your stylist owes you a refund!",
  "Those trainers are a criminal offence!",
  "You've got all that chat on finance!",
  "Table for three, boys. We're done here!"
 ]
]
const level=[1,.90,.97,1,.98,.97]
const names=['arcade','street','tube','chinatown','street','street']
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const caption=document.getElementById('banter')
const buffers=new Map(),active=new Set()
let ac,settings,master,fx,voices,bed,listener,actors,angle=0,venue,playing=false
let speaking,exchange,next,unlocked,lead=0,cycles,step=0
export function loadAudio(context,options){
 if(ac)return unlocked
 ac=context;settings=options
 const compressor=ac.createDynamicsCompressor()
 compressor.threshold.value=-10;compressor.knee.value=10
 compressor.ratio.value=5;compressor.attack.value=.003;compressor.release.value=.18
 master=ac.createGain();master.connect(compressor).connect(ac.destination)
 fx=ac.createGain();voices=ac.createGain()
 fx.connect(master);voices.connect(master)
 syncAudio()
 const bank=JSON.parse(document.getElementById('samples').textContent)
 unlocked=Promise.all(Object.entries(bank).map(async ([key,source])=>{
   try{
     const bytes=Uint8Array.from(atob(source),c=>c.charCodeAt(0))
     buffers.set(key,await ac.decodeAudioData(bytes.buffer))
   }catch(e){console.warn('Audio unavailable',key,e.message)}
 }))
 return unlocked
}
export function syncAudio(){
 if(!ac)return
 master.gain.setTargetAtTime(settings.volume/100,ac.currentTime,.018)
 voices.gain.setTargetAtTime(settings.voices/100,ac.currentTime,.018)
 fx.gain.setTargetAtTime(settings.effectsVolume/100*(speaking&&settings.voices ? .46 : 1),ac.currentTime,.045)
 if(!settings.captions)caption.hidden=true
}
function sound(key,volume,rate=1,pan=0,bus=fx,loop=false,cutoff=0,offset=0){
 const buffer=buffers.get(key)
 if(!playing||!buffer)return
 const source=ac.createBufferSource(),gain=ac.createGain()
 source.buffer=buffer;source.playbackRate.value=rate;source.loop=loop
 gain.gain.value=volume
 let end=source.connect(gain)
 if(cutoff){
   const filter=ac.createBiquadFilter()
   filter.frequency.value=cutoff;filter.Q.value=-2
   end=end.connect(filter)
 }
 if(pan&&ac.createStereoPanner){
   const stereo=ac.createStereoPanner()
   stereo.pan.value=Math.max(-1,Math.min(1,pan))
   end=end.connect(stereo)
 }
 end.connect(bus)
 source.onended=()=>{active.delete(source);end.disconnect()}
 active.add(source);source.start(0,offset)
 return source
}
function bearing(a){
 return ((a.x-listener.x)*Math.cos(angle)-(a.z-listener.z)*Math.sin(angle))/Math.max(1,dist(a,listener))
}
export function fireSound(a,slot=0){
 if(!ac||!playing||!settings.volume||!settings.effectsVolume)return false
 const close=a===listener,d=dist(a,listener)
 const pitch=[1,1.27,.71,.85][slot]*[1.03,1.13,.92,.99,.96,1.06][a.faction]*(.948+Math.random()*.105)
 const pan=close?0:bearing(a)*.88
 const volume=close ? .53 : .39/(1+d*.079)
 const heavy=a.faction===2||a.faction===0
 const key=slot===1?'snap':slot>=2||heavy?'crack':'snap'
 const v=volume*(key==='crack'?.69:1)
 if(slot===2)sound('snap',.26,.86)
 if(slot===3)sound('snap',.24,1.14,0,fx,false,3200)
 const s=sound(key,v,pitch,pan,fx,false,close?0:14000/(1+.09*d))
 if(!s)return false
 // The tiled station has a longer echo than the arcade.
 if(venue!==1&&venue!==5&&d<18){
   const echo=ac.createDelay(.2)
   echo.delayTime.value=(venue===2?.129:.082)+d*.001
   const damp=ac.createGain()
   damp.gain.value=v*.12
   s.connect(echo).connect(damp).connect(fx)
 }
 return true
}
export function breakSound(hit){
 if(!playing||!ac||!settings.effectsVolume||!settings.volume)return false
 const glass=hit.kind==='glass',cup=hit.kind==='cup'
 const d=dist(hit.hit,listener)
 return !!sound(glass||cup?'glass':'wood',(cup ? .42 : .72)/(1+d*.08),
   (cup?1.64:hit.kind==='chair'?1.21:1)*(.93+Math.random()*.14),bearing(hit.hit)*.85)
}
export function footsteps(run){
 return !!sound('step'+(++step%2),.12+run*.055,.97+run*.13+Math.random()*.1,step%2 ? .16 : -.16)
}
export function reloadSound(speed=1){return !!sound('reload',.39,.89*speed)}
// A short band of moving air under each swing, routed via the effects slider.
export function swish(team){
 if(!ac||!playing||!settings.volume||!settings.effectsVolume)return
 const t=ac.currentTime,b=ac.createBuffer(1,Math.ceil(ac.sampleRate*.25),ac.sampleRate)
 const data=b.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const n=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter()
 n.buffer=b;f.type='bandpass';f.Q.value=.83
 f.frequency.setValueAtTime([1250,2450,940,2660,650,1670][team],t)
 f.frequency.exponentialRampToValueAtTime(240,t+.24)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55,t+.113);g.gain.exponentialRampToValueAtTime(.001,t+.25)
 n.connect(f).connect(g).connect(fx)
 n.onended=()=>{active.delete(n);g.disconnect()}
 active.add(n);n.start()
}
export function stopAudio(){
 playing=false
 for(const node of active)node.stop()
 active.clear();bed=speaking=exchange=null
 caption.hidden=true;syncAudio()
}
export function beginAudio(team,map){
 stopAudio()
 actors=team;listener=team[0];venue=map;angle=lead=0
 cycles=factions.map(()=>[])
 resumeAudio()
}
export function resumeAudio(){
 if(playing)return
 playing=true
 next=(ac?.currentTime||0)+.85
}
// A short back-and-forth, with a quiet interval before another event can
// start one. Choose a living squad member on each side and avoid repeats.
export function tagged(a){
 if(!ac||!playing||exchange||speaking||ac.currentTime<next-4)return
 lead=a.team;next=ac.currentTime+.32
}
function shout(team,reply){
 const [speaker]=actors.filter(a=>a!==listener&&a.team===team&&!a.dead)
   .sort((a,b)=>dist(a,listener)-dist(b,listener))
 if(!speaker)return false
 const f=speaker.faction,bag=cycles[f]
 if(!bag.length){
   const first=bag.last===undefined?(reply?1:0):null
   const order=lines[f].map((_,i)=>i).filter(i=>i!==first)
   for(let k=order.length-1;k>0;k--){
     const n=Math.floor(Math.random()*(k+1))
     ;[order[k],order[n]]=[order[n],order[k]]
   }
   if(first!==null)order.push(first)
   else if(order.at(-1)===bag.last)order.reverse()
   bag.push(...order)
 }
 const index=bag.pop(),key='v'+f+index
 bag.last=index
 const gain=level[f]*(.66+.26/(1+dist(speaker,listener)*.08))
 const node=sound(key,gain,1,bearing(speaker)*.55,voices)
 if(!node)return false
 speaking=node
 syncAudio()
 caption.querySelector('b').textContent=factions[f].name
 caption.querySelector('b').style.color=factions[f].color
 caption.querySelector('span').textContent=lines[f][index]
 caption.hidden=!settings.captions
 const cleanup=node.onended
 node.onended=()=>{
   cleanup()
   if(node!==speaking)return
   speaking=null;caption.hidden=true
   syncAudio()
   if(!reply){exchange={team:1-team};next=ac.currentTime+.38}
   else{exchange=null;lead=team;next=ac.currentTime+9+Math.random()*6}
 }
 return true
}
export function mixMatch(yaw,time){
 angle=yaw
 if(!ac||!playing)return
 if(!bed)bed=sound(names[venue],[.054,.092,.18,.125,.078,.096][venue],1,0,fx,true,0,venue===2?time%36:0)
 if(speaking||ac.currentTime<next||(!settings.voices&&!settings.captions))return
 const side=exchange?.team??lead
 if(!buffers.has('v'+actors[side*teamSize].faction+'0'))return
 if(!shout(side,!!exchange)){
   exchange=null;lead=1-side;next=ac.currentTime+1.2
 }
}

// Render a soft double beat once. Using the existing effects bus respects
// mute, voice ducking and the immediate stop on pause or map change.
let pulseBuffer
export function heartbeat(strength){
 if(!ac||!playing||!settings.volume||!settings.effectsVolume)return
 if(!pulseBuffer){
   pulseBuffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*.34),ac.sampleRate)
   const wave=pulseBuffer.getChannelData(0)
   for(let i=0;i<wave.length;i++){
     const t=i/ac.sampleRate
     const beat=(x,hz)=>x<0?0:Math.sin(2*Math.PI*(hz-60*x)*x)*Math.min(1,x*230)*Math.exp(-x*25)
     wave[i]=beat(t,71)+.7*beat(t-.137,84)
   }
   buffers.set('pulse',pulseBuffer)
 }
 sound('pulse',.26*strength,1+strength*.13)
}
