import {DECK} from './decks.js'

// Sound and indicators read the same sequence on the match clock.
export const alarmDuration=7
const intro=.5,chirp=.105,repeat=.18,period=.5,high=.22
export function alarmFlash(age){
 if(!(age>=0&&age<alarmDuration))return false
 if(age<intro)return age<chirp||age>=repeat&&age<repeat+chirp
 return (age-intro)%period<high-1e-9
}

// A pair of sharp upwards chirps, then a high-low electronic warble. The
// pitch bends briefly at each change and the loudspeaker adds harmonics.
export function alarmClip(ac){
 const rate=24000,tau=2*Math.PI
 const clip=ac.createBuffer(1,rate*alarmDuration,rate),wave=clip.getChannelData(0)
 let hz=880,phase=0
 for(let i=0;i<wave.length;i++){
   const t=i/rate,on=alarmFlash(t)
   let target,level
   if(t<intro){
     if(!on)continue
     const u=t<repeat?t:t-repeat
     target=1090+610*Math.sin(2.32*u/chirp)+(t>=repeat?62:0)
     level=Math.min(1,u/.004,(chirp-u)/.022)
   }else{
     const u=(t-intro)%period
     target=(on?1235:822)+13*Math.sin(tau*12*t)+6*Math.sin(tau*2*t)
     level=(on?.92:.71)*Math.min(1,(t-intro)/.009,(alarmDuration-t)/.076)
     level*=1+.065*Math.sin(tau*34*t)-.19*Math.exp(-145*(on?u:u-high))
   }
   hz+=(target-hz)*.011
   phase+=tau*hz/rate
   wave[i]=level*(.58*Math.sin(phase)+.18*Math.sin(2*phase-.4)+.12*Math.sin(3*phase)+.054*Math.sin(5*phase+.2))
 }
 return clip
}

// Share a recording across cars. The caller routes the voices through the
// garage reflections and owns their lifecycle alongside other match effects.
export function alarmMixer(ac,play,release){
 const voices=new Map()
 return (time,yaw,listener,cars)=>{
   if(!cars?.length&&!voices.size)return
   const nearest=[],now=ac.currentTime
   for(const {x,y=0,z,start} of cars||[]){
     const age=time-start
     if(!(age>=0&&age<alarmDuration))continue
     const dx=x-listener.x,dz=z-listener.z,dy=y-(listener.y||0)
     const distance=Math.hypot(dx,dy,dz)
     if(distance>=72)continue
     const floor=Math.min(1,Math.abs(dy)/DECK)
     const level=.17*(1-.57*floor)*Math.min(1,(72-distance)/32)/(1+.095*distance)
     const pan=.84*(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(2,distance)
     const cutoff=(6600-5630*floor)/(1+.025*distance)
     const key=x+':'+y+':'+z+':'+start
     // A small preference for the current pair prevents chatter at a tie.
     const score=level*(voices.has(key)?1.08:1)
     nearest.push({key,age,level,pan,cutoff,score})
   }
   nearest.sort((a,b)=>b.score-a.score)
   if(nearest.length>2)nearest.length=2
   for(const [key,voice] of voices){
     if(!nearest.some(a=>a.key===key)){
       release(voice.node,.035)
       voices.delete(key)
     }
   }
   const scale=nearest.length<2?1:1/Math.hypot(1,nearest[1].level/nearest[0].level)
   for(const {key,age,level,pan,cutoff} of nearest){
     let voice=voices.get(key)
     // Start at the current light phase after pause, or crossfade to it
     // when a stalled frame leaves the audio clock ahead of the match.
     const seek=!voice||Math.abs(now-voice.origin-age)>.075
     if(seek){
       if(voice)release(voice.node,.021)
       const node=play(age,pan,cutoff)
       voice={node,origin:now-age}
       voices.set(key,voice)
       node.addEventListener('ended',()=>{
         if(voices.get(key)===voice)voices.delete(key)
       })
     }
     const {node}=voice
     node.level.setTargetAtTime(level*scale,now,seek?.006:.041)
     node.pan?.setTargetAtTime(pan,now,.035)
     node.cutoff.setTargetAtTime(cutoff,now,.065)
   }
 }
}
