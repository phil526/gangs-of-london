import {DECK} from './decks.js'
import {HYDE_PARK,GRANARY,PEMBURY} from './venues.js'

// Keep the noise independent of match randomness. Warming up the filters
// for an extra half second lets us overlap the ends of each stereo loop.
function noise(seed){
 return ()=>{
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   return seed/2147483648-1
 }
}
const tau=2*Math.PI
export function venueBed(ac,venue){
 const park=venue===HYDE_PARK,square=venue===GRANARY,estate=venue===PEMBURY
 const rate=16000,length=(park?19:square?21:estate?23:17)*rate,fade=rate/2
 const buffer=ac.createBuffer(2,length,rate),random=noise(park?540:square?808:estate?938:776)
 for(let c=0;c<2;c++){
   const wave=buffer.getChannelData(c)
   let low=0,mid=0,top=0,breeze=0,target=0,jet=0,splash=0
   for(let i=0;i<length+fade;i++){
     const t=i/rate,n=random()
     low+=.029*(n-low)
     mid+=.19*(n-mid)
     top+=.72*(n-top)
     if(i%128===0){
       target=.52+.26*Math.sin(1.38*t+c*.44)+.22*Math.sin(.63*t)+.08*random()
       if(square){
         // Same rise rate as the travelling jets in the square. Scatter
         // short splashes across the two channels as the water falls.
         jet=.5+.5*Math.sin(t*2.25+c*.89+Math.sin(t+c))
         if(random()>.74)splash=.22+.14*random()
       }
     }
     breeze+=.002*(target-breeze)
     let sample
     if(square){
       splash*=.995
       sample=.68*low+(.38+.26*jet)*(mid-low)+(.17+.16*jet+splash)*(top-mid)
     }else if(estate){
       // Wind through the walkways and low road noise behind the flats.
       sample=(.77+.47*breeze)*low+(.19+.15*breeze)*(mid-low)+.052*breeze*(top-mid)
     }else if(park){
       sample=.81*low+(.14+.23*breeze)*(mid-low)+(.062+.19*breeze*breeze)*(top-mid)
     }else{
       // Slow beating between two fan motors below the wash of moving air.
       sample=.86*low+.27*(mid-low)+(.042+.021*breeze)*Math.sin(tau*98*t+c*.28)
         +.033*Math.sin(tau*99.25*t-c*.44)+.015*Math.sin(tau*196*t)
     }
     if(i<length)wave[i]=sample
     else{
       const j=i-length,a=j*Math.PI/(2*fade)
       wave[j]=wave[j]*Math.sin(a)+sample*Math.cos(a)
     }
   }
 }
 return buffer
}

// A hollow rubber bounce and two softer returns off the walls of the
// courtyard. Each successive bounce loses height and arrives sooner.
export function courtBounce(ac){
 const rate=16000,b=ac.createBuffer(1,rate*2,rate),wave=b.getChannelData(0),random=noise(480)
 for(const [at,level] of [[0,1],[.62,.76],[1.06,.55],[1.38,.38]]){
   let shell=0
   for(let i=0;i<rate*.36;i++){
     const t=i/rate,j=Math.round(rate*at)+i
     shell+=.44*(random()-shell)
     const ring=.47*Math.sin(tau*(146*t+.4*(1-Math.exp(-90*t))))+.135*Math.sin(tau*291*t)
     const value=level*(Math.exp(-18*t)*ring+Math.exp(-87*t)*.54*shell)
     wave[j]+=value
     wave[j+960]+=.23*value
     wave[j+1904]+=.1*value
   }
 }
 return b
}

// A separate outdoor bed keeps the distant road sound steady between pass-bys.
// Low, irregular swells in each ear suggest tyres a few streets away.
export function distantTraffic(ac){
 const rate=12000,length=31*rate,blend=rate
 const b=ac.createBuffer(2,length,rate),random=noise(349)
 for(let c=0;c<2;c++){
   const out=b.getChannelData(c)
   let bass=0,road=0,air=0,envelope=0
   for(let i=0;i<length+blend;i++){
     const n=random()
     bass+=.032*(n-bass)
     road+=.137*(n-road)
     air+=.41*(n-air)
     if(!(i%48)){
       const t=i/rate
       envelope=.46+.13*Math.sin(t*.89+c*.45)+.17*Math.sin(t*.61+c*.31)
     }
     const value=(road-bass)*(.63+.34*envelope)+(air-road)*.15*envelope+.16*bass
     if(i<length)out[i]=value
     else{
       const j=i-length,v=j*Math.PI/(2*blend)
       out[j]=out[j]*Math.sin(v)+value*Math.cos(v)
     }
   }
 }
 return b
}

// Short phrases from different trees, with a sliding note and a trill.
export function birdsong(ac,phrase){
 const rate=16000,b=ac.createBuffer(1,rate*1.4,rate),wave=b.getChannelData(0)
 function note(at,length,from,to,level){
   let phase=0
   for(let i=0;i<rate*length;i++){
     const t=i/rate,u=t/length
     const hz=from+(to-from)*u+230*Math.sin(Math.PI*u)+61*Math.sin(tau*21*t)
     phase+=tau*hz/rate
     wave[Math.round(rate*at)+i]+=level*Math.sin(Math.PI*u)**2*(Math.sin(phase)+.13*Math.sin(phase*2))
   }
 }
 if(phrase===0){
   note(0,.22,1960,1430,.61);note(.29,.127,1600,2190,.57);note(.48,.264,1980,1350,.45)
 }else if(phrase===1){
   note(0,.126,2730,1970,.47)
   for(let i=0;i<6;i++)note(.27+.083*i,.069,2460-i*76,1900-i*52,.37-.031*i)
 }else{
   note(0,.25,1680,1990,.38);note(.38,.133,2230,1590,.48)
   note(.85,.225,1980,1290,.39);note(1.13,.104,2120,2600,.27)
 }
 return b
}

// Early reflections off concrete pillars, then a short diffuse tail. One
// stereo return serves all world sounds without affecting voices or music.
export function deckImpulse(ac){
 const rate=ac.sampleRate,b=ac.createBuffer(2,Math.ceil(rate*.64),rate),random=noise(833)
 for(let c=0;c<2;c++){
   const wave=b.getChannelData(c)
   for(const [ms,level] of [[14,.28],[28,-.19],[46,.15],[82,-.11],[134,.079]]){
     wave[Math.round(rate*(ms+c*3.7)/1000)]=level
   }
   let decay=.012*Math.sqrt(44100/rate)
   const falloff=Math.exp(-9.7/rate)
   for(let i=Math.round(.033*rate);i<wave.length;i++){
     wave[i]+=random()*decay
     decay*=falloff
   }
 }
 return b
}
export function deckSound(ac,fx,impulse){
 const input=ac.createGain(),wall=ac.createBiquadFilter(),room=ac.createConvolver(),wet=ac.createGain()
 wall.frequency.value=3900;wall.Q.value=-2
 room.normalize=false;room.buffer=impulse
 wet.gain.value=0
 input.connect(fx)
 input.connect(wall).connect(room).connect(wet).connect(fx)
 let last=-1
 return {
   input,
   update({z,y=0},bed){
     const clamp=x=>Math.max(0,Math.min(1,x))
     const cover=clamp((40-Math.abs(z))/6)*clamp(1-y/DECK)
     if(last===cover)return
     last=cover
     wet.gain.setTargetAtTime(.11+.66*cover,ac.currentTime,.1)
     bed.level.setTargetAtTime(.108+.068*cover,ac.currentTime,.14)
   },
   stop(){
     input.disconnect()
     wet.gain.setTargetAtTime(0,ac.currentTime,.005)
   }
 }
}
