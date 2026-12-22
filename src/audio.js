import {factions,teamSize} from './factions.js'
import {spot,answer,label} from './crew-talk.js'
import {SHOTGUN,SKORPION,SAWN_OFF,CROSSBOW,UZI,DUAL_UZI} from './kit.js'
import {leverCues,pairCues} from './load-cues.js'
import {HYDE_PARK,WESTFIELD,GRANARY,PEMBURY,REGENT,SOHO,ALDERWICK,BRENT,site} from './venues.js'
import {venueBed,distantTraffic,birdsong,courtBounce,deckImpulse,deckSound} from './venue-audio.js'
import {alarmClip,alarmMixer} from './car-alarm.js'
import {renderCue} from './match-cues.js'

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
 ],
 [
  "That's your best? Keep the receipt!",
  "All that noise and no one home!",
  "You're a long way from your stop, mate!",
  "I thought you lot were meant to be good!",
  "Next time, bring the first team!"
 ],
 [
  "You lot lost? I'll draw you a map!",
  "That was painful to watch, bruv!",
  "Mate, even your mates are laughing!",
  "Go on, send the rest of them!",
  "That's enough for today, yeah?"
 ],
 [
  "Mate, you're still on mute!",
  "Can we circle back when you're good?",
  "Your free trial's up!",
  "That could've been an email!",
  "I'll log that as a bug!"
 ],
 [
  "Soundcheck! One, two, you're rubbish!",
  "Still waiting for the good bit!",
  "Go on, get off the stage!",
  "My drummer's got better timing!",
  "You're all fans really!"
 ]
]
// Each crew with dogs has two lines for letting them go, and takes them in turn.
const dogLines={
 1:["Dogs are out, fam! You'd better run!","Off the lead, bruv! Go get 'em!"],
 4:["Go on, lads! Fetch!","Mind your ankles, boys! The dogs are loose!"]
}
const dogTurn={}
const level=[1,.90,.97,1,.98,.97,.98,.97,.98,.97]
// Loop, base level, passing traffic level and its low-pass cutoff.
const ambience={
 0:['arcade',.054,.046,930],1:['street',.092,.17,7000],2:['tube',.18,.148,5400],
 3:['chinatown',.125,.08,3000],4:['street',.078,.068,1600],5:['street',.096,.126,4900],
 [HYDE_PARK]:['hyde-park',.16,.046,1050],[WESTFIELD]:['westfield',0,.116,2450],
 [GRANARY]:['granary',.17,.078,2050],[PEMBURY]:['pembury',.135,.086,1850],
 // The rooftops hear the same streets from four floors up.
 [REGENT]:['street',.094,.13,5200],[SOHO]:['street',.05,.05,1500],
 // The estate at night, and a shopping centre after closing.
 [site(ALDERWICK)]:['street',.072,.06,1500],[site(BRENT)]:['arcade',.05,.03,820]
}
const renderedBeds=new Set([HYDE_PARK,WESTFIELD,GRANARY,PEMBURY])
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const caption=document.getElementById('banter')
const buffers=new Map(),active=new Set()
let ac,settings,master,fx,hearing,voices,bed,listener,actors,angle=0,venue,playing=false
let speaking,exchange,next,unlocked,lead=0,cycles,step=0
export function loadAudio(context,options){
 if(ac)return unlocked
 ac=context;settings=options
 const compressor=ac.createDynamicsCompressor()
 compressor.threshold.value=-10;compressor.knee.value=10
 compressor.ratio.value=5;compressor.attack.value=.003;compressor.release.value=.18
 master=ac.createGain();master.connect(compressor).connect(ac.destination)
 fx=ac.createGain();voices=ac.createGain()
 // A flash dulls the effects without touching their volume setting.
 hearing=ac.createGain();fx.connect(hearing);hearing.connect(master)
 voices.connect(master)
 music=ac.createGain();music.connect(master)
 syncAudio()
 if(playing)prepareAmbience()
 const bank=JSON.parse(document.getElementById('samples').textContent)
 unlocked=Promise.all(Object.entries(bank).map(([key,source])=>{
  // Match tracks stay packed until a stage asks for one, to save memory.
  if(matchLevels[key]&&key!==selection){packed.set(key,source);return}
  return decode(key,source)
 }))
 return unlocked
}
async function decode(key,source){
 try{
  const bytes=Uint8Array.from(atob(source),c=>c.charCodeAt(0))
  buffers.set(key,await ac.decodeAudioData(bytes.buffer))
  if(key===selection)startMusic()
 }catch(e){console.warn('Audio unavailable',key,e.message)}
}
function unpack(key){
 const source=packed.get(key)
 if(source&&ac){packed.delete(key);decode(key,source)}
}
export function syncAudio(){
 if(!ac)return
 master.gain.setTargetAtTime(settings.volume/100,ac.currentTime,.018)
 music.gain.setTargetAtTime(document.hidden?0:settings.music/100,ac.currentTime,.024)
 voices.gain.setTargetAtTime(settings.voices/100,ac.currentTime,.018)
 fx.gain.setTargetAtTime(settings.effectsVolume/100*(speaking&&settings.voices ? .46 : 1),ac.currentTime,.045)
 if(!settings.captions)caption.hidden=true
}
function sound(key,...args){
 const buffer=buffers.get(key)
 if(!playing||!buffer)return
 return playBuffer(buffer,...args)
}
function playBuffer(buffer,volume,rate=1,pan=0,bus=fx,loop=false,cutoff=0,offset=0,wait=0){
 const source=ac.createBufferSource(),gain=ac.createGain()
 source.buffer=buffer;source.playbackRate.value=rate;source.loop=loop
 source.level=gain.gain
 gain.gain.value=volume
 let end=source.connect(gain)
 if(cutoff){
   const filter=ac.createBiquadFilter()
   filter.frequency.value=cutoff;filter.Q.value=-2
   source.cutoff=filter.frequency
   end=end.connect(filter)
 }
 if((pan||cutoff)&&ac.createStereoPanner){
   const stereo=ac.createStereoPanner()
   source.pan=stereo.pan
   stereo.pan.value=Math.max(-1,Math.min(1,pan))
   end=end.connect(stereo)
 }
 end.connect(bus)
 source.onended=()=>{active.delete(source);end.disconnect()}
 active.add(source);source.start(wait&&ac.currentTime+wait,offset)
 return source
}
// Music changes with the screen, independently of the match effects.
// Remember the intent during async decoding, even if the player passes
// through several screens before the first buffer is ready.
let selection='night-service',track,music
const levels={'night-service':.78,lobby:.72,victory:.94,defeat:.88}
// The two Deathmatch stages have a track under the fighting, about half as loud
// as the menus. Both recordings carry a tenth of a second of the loop on either
// side, so the join is clean whatever padding a browser's decoder adds.
const matchTracks={[site(ALDERWICK)]:'rear-view',[site(BRENT)]:'night-rate'}
const matchLevels={'rear-view':.4,'night-rate':.365},LOOP=24*12/7,LEAD=.1
const packed=new Map()
let place=0
// Start the stage's track, or carry on from where a pause left it.
export function matchMusic(map){
 const key=matchTracks[site(map)]
 if(key)playMusic(key)
}
export function playMusic(key){
 if(key===selection)return
 // Only a pause remembers its place. Any other music starts the next match afresh.
 if(track&&matchLevels[selection])place=(track.place+ac.currentTime-track.began)%LOOP
 if(key&&!matchLevels[key])place=0
 selection=key
 if(track){
   release(track,key?.32:.16)
   track=null
 }
 startMusic()
}
function startMusic(){
 const key=selection,buffer=buffers.get(key),fight=matchLevels[key]
 if(!buffer)unpack(key)
 if(!buffer||track)return
 const repeat=!!fight||key==='night-service'||key==='lobby'||key==='defeat'
 const source=playBuffer(buffer,0,1,0,music,repeat,0,fight?LEAD+place:0)
 if(fight){source.loopStart=LEAD;source.loopEnd=LEAD+LOOP;source.place=place;source.began=ac.currentTime}
 // stopAudio clears gameplay and replay effects at each cut. Keep the
 // music going through those cuts. Only the victory cue plays once.
 active.delete(source)
 track=source
 source.level.setTargetAtTime(fight||levels[key],ac.currentTime,repeat?.115:.015)
 source.addEventListener('ended',()=>{if(track===source)track=null})
}

let breath,exertion=0,reaction,nextGrunt=0,alternate=false,reload
function release(node,seconds){
 if(!node)return
 node.level.setTargetAtTime(0,ac.currentTime,seconds/5)
 node.stop(ac.currentTime+seconds)
}
export function resetPlayerAudio(){
 cancelReload()
 release(breath,.08);release(reaction,.035)
 breath=reaction=null;exertion=nextGrunt=0
}
// Trigger only on sustained movement. Build intensity on the simulation
// clock, then smooth the loop volume and cadence on the Web Audio clock.
export function breathing(run,dt,t){
 if(!ac||!playing)return
 exertion=Math.max(0,Math.min(4,exertion+dt*(run>.64?run:-2.5)))
 if(!breath&&exertion>.37&&settings.volume&&settings.effectsVolume){
   breath=sound('pant',0,1,0,fx,true)
 }
 if(!breath)return
 if(!exertion){
   release(breath,.52);breath=null
   return
 }
 const level=(.17+.26*exertion/4)*(t<nextGrunt?.22:1)
 breath.level.setTargetAtTime(level,ac.currentTime,.12)
 breath.playbackRate.setTargetAtTime(.94+.035*exertion,ac.currentTime,.26)
}
export function playerHurt(fatal,t){
 if(!ac||!playing||!fatal&&t<nextGrunt)return
 if(fatal)resetPlayerAudio()
 else release(reaction,.04)
 if(!settings.volume||!settings.effectsVolume)return
 nextGrunt=t+.65
 const clip=fatal?'down':alternate?'hurt-alt':'hurt'
 if(!fatal)alternate=!alternate
 const pitch=[1,1.05,.93,1.01,.95,1.04,.96,1.03,1.06,.98][listener.faction]
 reaction=sound(clip,fatal?.75:.61,pitch*(.975+.05*Math.random()))
}

// A moving source passes across the stereo field over the existing bed.
// The train follows Camden Vale's 36-second cycle. Granary Square hears
// a quieter, more distant pass from the tracks at King's Cross.
let nextPass,panSide,nextCall,phrase,deck,impulse,road,nextRobin,nightCall
function nightSounds(time,dark,shelter){
 if(!dark){
   if(road){release(road,.38);road=null}
   return
 }
 if(!road){
   if(!buffers.has('city-bed')&&!buffers.has('night-road'))buffers.set('night-road',distantTraffic(ac))
   road=sound(buffers.has('city-bed')?'city-bed':'night-road',0,1,0,fx,true,0,(3*venue+time)%31)
 }
 const gain=(shelter?.018:venue===3||venue===WESTFIELD||venue===GRANARY?.033:.061)
 if(road.last!==gain){road.last=gain;road.level.setTargetAtTime(gain,ac.currentTime,.19)}
 if(time<nextRobin)return
 if(shelter||speaking||listener.dead||listener.flinch>0||!settings.volume||!settings.effectsVolume){
   nextRobin=time+3.84;return
 }
 nightCall=(nightCall+1+Math.floor(2*Math.random()))%3
 nextRobin=time+17+Math.random()*16
 const clip=(buffers.has('city-robin'+nightCall)?'city-robin':'robin')+nightCall
 if(!buffers.has(clip))buffers.set(clip,birdsong(ac,nightCall))
 sound(clip,.024,.94+.096*Math.random(),(.65-nightCall*.61)*Math.cos(angle),fx,false,4400)
}
// Warm the filters during match loading, before the first gameplay frame.
function prepareAmbience(){
 if(!ac||!renderedBeds.has(venue))return
 const [name]=ambience[venue]
 if(!buffers.has(name))buffers.set(name,venueBed(ac,venue))
 if(venue===WESTFIELD){
   deck=deckSound(ac,fx,impulse??=deckImpulse(ac))
   if(!buffers.has('car-alarm'))buffers.set('car-alarm',alarmClip(ac))
   deck.alarms=alarmMixer(ac,(age,pan,cutoff)=>sound('car-alarm',0,1,pan,deck.input,false,cutoff,age),release)
 }
}
function city(time,night,shelter){
 const [name,level,passing,cutoff]=ambience[venue]
 const park=venue===HYDE_PARK,square=venue===GRANARY
 const dark=night&&venue!==0&&venue!==2&&!park
 nightSounds(time,dark,shelter)
 if(!bed){
   if(renderedBeds.has(venue)){
     bed=sound(name,0,1,0,fx,true,square?2000:0,time%buffers.get(name).duration)
     if(!deck&&!square)bed.level.setTargetAtTime(level,ac.currentTime,.11)
   }else bed=sound(name,name==='street'&&dark?.03:level,1,0,fx,true,0,venue===2?time%36:0)
 }
 if(bed&&name==='street'){
   const gain=dark?(shelter?.012:.03):level
   if(bed.last!==gain){bed.last=gain;bed.level.setTargetAtTime(gain,ac.currentTime,.16)}
 }
 deck?.update(listener,bed)
 if(square){
   // Each quadrant has a fountain. Bring the top end back as the player
   // walks into the spray and soften it across the rest of the square.
   const range=Math.hypot(Math.abs(listener.x)-5.24,Math.abs(listener.z)-5.31)
   const spray=Math.min(1,9/(5+range))
   if(spray!==bed.spray){
     bed.spray=spray
     bed.level.setTargetAtTime(level*(.23+.77*spray),ac.currentTime,.13)
     bed.cutoff.setTargetAtTime(800+6400*spray*spray,ac.currentTime,.13)
   }
 }
 if(park&&time>=nextCall){
   nextCall=time+9+Math.random()*10
   phrase=(phrase+1+Math.floor(Math.random()*2))%3
   if(settings.volume&&settings.effectsVolume){
     const key='robin'+phrase
     if(!buffers.has(key))buffers.set(key,birdsong(ac,phrase))
     const pan=bearing([{x:-17,z:-21},{x:16,z:8},{x:-14,z:39}][phrase])
     sound(key,.048,.94+.12*Math.random(),.72*pan)
   }
 }
 if(venue===PEMBURY&&time>=nextCall){
   nextCall=time+17+Math.random()*10
   if(settings.volume&&settings.effectsVolume&&!speaking){
     if(!buffers.has('basketball'))buffers.set('basketball',courtBounce(ac))
     const hoop={x:0,z:phrase?9.7:-9.7}
     phrase=1-phrase
     sound('basketball',.092/(1+.045*dist(hoop,listener)),.9+.19*Math.random(),.67*bearing(hoop))
   }
 }
 if(time<nextPass)return
 const train=venue===2||square
 nextPass=time+(train?36:20+Math.random()*13)
 if(!settings.volume||!settings.effectsVolume)return
 panSide*=-1
 const pan=panSide*Math.cos(angle)*.72||.01
 const rate=train?1:(deck?.76:.94)+Math.random()*.12
 const node=sound(train?'rail':'passby',passing*(dark&&!train?(shelter?.1:.23):1),rate,pan,deck?.input||fx,false,cutoff)
 if(node?.pan){
   node.pan.setValueAtTime(pan,ac.currentTime)
   node.pan.linearRampToValueAtTime(-pan,ac.currentTime+node.buffer.duration/node.playbackRate.value)
 }
}

function bearing(a){
 return ((a.x-listener.x)*Math.cos(angle)-(a.z-listener.z)*Math.sin(angle))/Math.max(1,dist(a,listener))
}
// The street mixer owns a separate AudioContext. Only share the decoded
// recording, so its pause and disposal never touch the match graph.
export function streetKitBuffer(loading){
 return buffers.get(loading?'kit-load':take(1))
}
export function gadgetLayer(slot,at,event='pulse'){
 if(!ac||!playing||!settings.volume||!settings.effectsVolume)return true
 const d=at?dist(at,listener):0,pan=at?bearing(at)*.9:0
 const burst=event==='burst',range=[89,128,39][slot-5]||72
 if(d>range)return true
 const volume=burst?[.411,.598,.344][slot-5]:[.33,.37,.34,.37,.36][slot-5]
 const radius=burst?[25,32,13][slot-5]:14
 const gain=volume*sat((range-d)/(.24*range))/(1+(d/radius)**1.45)
 return !!sound((burst?'burst':'kit')+slot,gain,.986+.028*Math.random(),pan,deck?.input||fx,false,d?15000/(1+d*.07):0)
}
// Render each arcade cue once. A single buffer lets the mixer cut an entire
// sequence on a pause or item switch without leaving timers running.
function stockCue(slot,loading=false){
 if(slot!==SKORPION&&slot!==SAWN_OFF&&slot!==CROSSBOW)return
 const key=(loading?'ready':'play')+slot
 if(buffers.has(key))return key
 const rate=24000,length=loading?1.36:slot===SKORPION?.116:slot===SAWN_OFF?.53:.39
 const buffer=ac.createBuffer(1,Math.round(rate*length),rate)
 const wave=buffer.getChannelData(0)
 // A pitch glide or a moving band of noise, with a soft attack and decay.
 function layer(start,seconds,from,to,level,air=false,rise=.002){
   const first=Math.round(start*rate),count=Math.round(seconds*rate)
   let phase=0,fast=0,slow=0
   for(let i=0;i<count&&first+i<wave.length;i++){
     const t=i/rate,hz=to+(from-to)*(1-i/count)**3
     const env=t<rise?t/rise:((seconds-t)/(seconds-rise))**3
     const step=2*Math.PI*hz/rate
     if(air){
       const a=1-Math.exp(-step)
       fast+=a*(Math.random()*2-1-fast)
       slow+=a*.23*(fast-slow)
     }else phase+=step
     wave[first+i]+=level*env*(air?fast-slow:Math.sin(phase))
   }
 }
 function click(at,hz){
   layer(at,.092,5600,810,.98,true)
   layer(at,.12,hz,hz*.72,.38)
   layer(at+.012,.059,hz*2.7,hz*1.8,.17)
 }
 if(!loading){
   if(slot===SKORPION){
     // Bright, clipped syncopation leaves space between consecutive notes.
     layer(0,.075,372,105,.66)
     layer(0,.091,6300,1020,1.1,true)
     layer(.027,.089,1130,543,.19)
   }else if(slot===SAWN_OFF){
     // A low synth kick with a ragged second accent and a rolling tail.
     layer(0,.45,142,39,.8)
     layer(0,.19,5100,620,1.3,true)
     layer(.024,.32,244,85,.36)
     layer(.034,.496,1330,195,.85,true)
   }else{
     // Inharmonic string overtones over a short rush of air.
     layer(0,.05,6800,830,1.18,true)
     layer(0,.332,319,211,.42)
     layer(.002,.205,649,442,.25)
     layer(.004,.114,1328,960,.14)
     layer(.012,.378,3800,340,.88,true,.048)
   }
 }else if(slot===SKORPION){
   click(.11,710);click(.18,905)
   layer(.41,.51,980,3260,.59,true,.17)
   click(.96,523)
 }else if(slot===SAWN_OFF){
   layer(.14,.38,1590,270,.8,true)
   click(.36,321);click(.66,276)
   layer(.99,.33,167,68,.44)
   click(1,415)
 }else{
   // This cue begins on the same frame as the pluck. Leave its attack clear.
   layer(.255,.78,520,2710,.52,true,.48)
   layer(.38,.71,124,325,.11,false,.41)
   click(1.08,588)
   layer(1.12,.24,882,882,.17)
 }
 for(let i=0;i<wave.length;i++)wave[i]=Math.tanh(1.28*wave[i])
 buffers.set(key,buffer)
 return key
}
// The recordings include the muzzle transient. Play a single direct
// take plus one early reflection, independent of the input/aim clock.
const takes=['','B','C','B','','C','','B','C','','C','B'],counters=new Map()
// Both Uzis share the Skorpion's recordings, tuned a little lower.
const voiced={[UZI]:SKORPION,[DUAL_UZI]:SKORPION},tuned={[UZI]:.93,[DUAL_UZI]:.965}
const reportLevel={0:1,1:.97,2:.925,3:.93,10:.93,11:.85,12:.79}
const colour=[1.03,1.085,.94,.99,.96,1.045,.94,1.069,.98,1.04]
const sat=t=>Math.max(0,Math.min(1,t))
function take(slot,remote=false){
 const key='kit'+slot,id=slot+(remote?20:0)
 const n=counters.get(id)||0
 counters.set(id,(n+1)%takes.length)
 const name=key+takes[n]
 return buffers.has(name)?name:key
}
function field(actor,weapon,d,pan,blocked,quiet=false){
 const slot=voiced[weapon]??weapon
 if(weapon===DUAL_UZI)pan+=.24*(actor.hand||0)/(1+d*.1)
 const local=actor===listener,remote=!local,room=venue===2?'tile':venue===WESTFIELD?'deck':
   venue===0||venue===3||venue===4?'arcade':'street'
 const distant=d>=14||blocked
 const dry=distant&&buffers.has('distant'+slot)?'distant'+slot:take(slot,remote)
 const tone=colour[actor.faction]||1
 const pitch=(tuned[weapon]||1)*(1+.42*(tone*(.948+.105*Math.random())-1))
 const gain=(local?.49:.323*sat((144-d)/30)/(1+d*.076))*(blocked?.57:1)*reportLevel[slot]*(quiet?.34:1)
 const open=d>30?1/((1-sat((d-30)/16))/18000+sat((d-30)/16)*(1+.09*d)/14000):d?17500:0
 const filter=quiet?Math.min(open||3400,3400/(1+.03*d)):open
 const source=sound(dry,gain,pitch,pan,fx,false,filter)
 if(!source)return false
 const covered=sat((40-Math.abs(listener.z))/6)*sat(1-(listener.y||0)/4.5)
 const wet=(room==='tile'?.579:room==='deck'?.11+.66*covered:room==='arcade'?.573:venue===HYDE_PARK?.255:.54)
 const amount=wet*sat((18-d)/4)*(local?1:.70)
 const early=room==='tile'?129:room==='arcade'?82:0
 if(amount>.001)sound(room+slot,gain*amount/1.035,early?early/(early+d):1,pan*.51,fx)
 return true
}
export function signalPing(enemy){
 if(!ac||!playing||!settings.volume||!settings.effectsVolume)return false
 return !!sound('cue-ping',.31,enemy?1.09:.96)
}
export function contactSound(point){
 if(!ac||!playing||!settings.volume||!settings.effectsVolume)return false
 const d=dist(point,listener)
 if(d>=24)return true
 return !!sound('contact4',.36/(1+(d/6)**1.45),.986+.028*Math.random(),bearing(point)*.8)
}
export function fireSound(a,slot=0,blocked=false,quiet=false){
 if(!ac||!playing||!settings.volume||!settings.effectsVolume)return false
 const close=a===listener,d=dist(a,listener)
 const pan=close?0:bearing(a)*.88
 if(d>=144)return true
 if(reportLevel[voiced[slot]??slot]&&buffers.has('kit'+(voiced[slot]??slot)))return field(a,slot,d,pan,blocked&&!close,quiet)
 // Short fallback until the selected recording decodes.
 const variation=([1.03,1.13,.92,.99,.96,1.06,.94,1.09,1.02,1.12][a.faction]??1)*(.948+Math.random()*.105)
 const pitch=([1,1.27,.71,.85][slot]??1)*variation
 const volume=close ? .53 : .39/(1+d*.079)
 const heavy=a.faction===2||a.faction===0
 const key=stockCue(voiced[slot]??slot)||(slot===1?'snap':slot>=2||heavy?'crack':'snap')
 const v=volume*(key==='crack'?.69:slot===SAWN_OFF?.84:1)*(quiet?.34:1)
 if(slot===2)sound('snap',.26,.86)
 if(slot===3)sound('snap',.24,1.14,0,fx,false,3200)
 const bus=deck?.input||fx,cutoff=close?0:14000/(1+.09*d)
 const s=sound(key,v,pitch,pan,bus,false,cutoff)
 if(!s)return false
 // The tiled station has a longer echo than the arcade.
 if(venue!==1&&venue!==5&&venue!==HYDE_PARK&&venue!==WESTFIELD&&d<18){
   const echo=ac.createDelay(.2)
   echo.delayTime.value=(venue===2?.129:.082)+d*.001
   const damp=ac.createGain()
   damp.gain.value=v*.12
   s.connect(echo).connect(damp).connect(fx)
 }
 return true
}
// Sleeves brushing the ground and hedges share a noise envelope. Only
// foliage has the quick, sharper transients of snapping twigs.
function rustle(foliage){
 const rate=24000,b=ac.createBuffer(1,rate*.36,rate),wave=b.getChannelData(0)
 function brush(at,length,level,hz=0){
   const start=Math.round(at*rate),count=Math.round(length*rate)
   let fast=0,slow=0
   for(let i=0;i<count;i++){
     const t=i/rate,u=i/count
     fast+=(.82-.37*u)*(Math.random()*2-1-fast)
     slow+=.17*(fast-slow)
     const snap=hz?.51*Math.sin(2*Math.PI*hz*t):0
     const env=hz?Math.min(1,t*1800)*(1-u)**4:Math.sin(Math.PI*u)**2
     wave[start+i]+=level*env*(fast-slow+snap)
   }
 }
 brush(0,.149,.68);brush(.072,.288,.39)
 if(foliage){
   brush(.007,.044,.86,745);brush(.049,.032,.52,1220);brush(.159,.061,.48,517)
 }
 return b
}
export function breakSound(hit){
 if(!playing||!ac||!settings.effectsVolume||!settings.volume)return false
 const glass=hit.kind==='glass',cup=hit.kind==='cup',pot=hit.kind==='pot'
 const d=dist(hit.hit,listener)
 const key=hit.kind==='hedge'?'hedge':glass||cup||pot?'glass':'wood'
 if(key==='hedge'&&!buffers.has(key))buffers.set(key,rustle(true))
 return !!sound(key,(pot?.65:cup?.42:.72)/(1+d*.08),
   (pot?.76:cup?1.64:hit.kind==='chair'?1.21:1)*(.93+Math.random()*.14),bearing(hit.hit)*.85,deck?.input||fx)
}
export function footsteps(run,crawling=false){
 if(crawling){
   if(!playing||!ac||!settings.effectsVolume||!settings.volume)return false
   if(!buffers.has('crawl'))buffers.set('crawl',rustle(false))
   return !!sound('crawl',.12,.87+Math.random()*.12,++step%2?.16:-.16,deck?.input||fx,false,1800)
 }
 return !!sound('step'+(++step%2),.12+run*.055,.97+run*.13+Math.random()*.1,step%2 ? .16 : -.16,
   deck?.input||fx,false,venue===HYDE_PARK?3400:0)
}
export function cancelReload(){
 if(reload)for(const node of reload)if(node&&active.has(node))release(node,.03)
 reload=null
}
export function reloadSound(speed=1,slot=0){
 if(!ac||!playing||!settings.volume||!settings.effectsVolume)return false
 cancelReload()
 const own=loadCue(slot,1.36/speed)
 if(own){
   reload=[sound(own,.62)]
   return !!reload[0]
 }
 const buffer=buffers.get('kit-load')
 const key=buffer?null:stockCue(slot,true)
 const base=buffer?null:key?sound(key,.39,speed):sound('reload',.39,.89*speed)
 // Finish just before the ready cue. The automatic reload on slot 12
 // starts with the action itself, so fade in under the initial pluck.
 const load=buffer&&sound('kit-load',slot===CROSSBOW?0:.46,speed*buffer.duration/1.28)
 if(load&&slot===CROSSBOW)load.level.setTargetAtTime(.36,ac.currentTime,.104)
 reload=[base,load]
 return !!(base||load)
}
// The Thames and the pair of Uzis reload to their own recordings. Lay each cue
// at its place in the animation, in one buffer, so a swap or a pause cuts it all.
function loadCue(slot,seconds){
 const key='load'+slot
 if(buffers.has(key))return key
 const parts=slot===SHOTGUN?leverCues.map((at,i)=>['lever'+i,at,0]):
   slot===DUAL_UZI?pairCues.flatMap((row,i)=>row.map((at,n)=>['paired'+i,at,n?.5:-.5])):[]
 if(!parts.length||!parts.every(([name])=>buffers.has(name)))return
 const rate=buffers.get(parts[0][0]).sampleRate
 const mix=ac.createBuffer(2,Math.ceil(rate*(seconds+.5)),rate)
 for(const [name,at,pan] of parts){
   const from=buffers.get(name).getChannelData(0),first=Math.round(at*seconds*rate)
   for(const side of [0,1]){
     const to=mix.getChannelData(side),gain=side?.75+pan*.5:.75-pan*.5
     for(let i=0;i<from.length&&first+i<to.length;i++)to[first+i]+=from[i]*gain
   }
 }
 buffers.set(key,mix)
 return key
}
// A short band of moving air under each swing, routed via the effects slider.
export function swish(team,at){
 if(!ac||!playing||!settings.volume||!settings.effectsVolume)return
 const d=at?dist(at,listener):0
 if(sound('kit4',.36/(1+d*.1),[1,1.07,.96,1.09,.94,1.04,.97,1.06,1.015,1.085][team]??1,at?bearing(at)*.86:0,deck?.input||fx))return
 const t=ac.currentTime,b=ac.createBuffer(1,Math.ceil(ac.sampleRate*.25),ac.sampleRate)
 const data=b.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const n=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter()
 n.buffer=b;f.type='bandpass';f.Q.value=.83
 f.frequency.setValueAtTime([1250,2450,940,2660,650,1670,1090,2170,1410,2580][team],t)
 f.frequency.exponentialRampToValueAtTime(240,t+.24)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55,t+.113);g.gain.exponentialRampToValueAtTime(.001,t+.25)
 n.connect(f).connect(g).connect(fx)
 n.onended=()=>{active.delete(n);g.disconnect()}
 active.add(n);n.start()
}
let quiet=0
const reports=new Set()
let tryReport=false,checkAt=0,replyIndex=0
export function stopAudio(roundEnd=false){
 if(playing&&ac)quiet=speaking||exchange?25:Math.max(2,next-ac.currentTime)
 // Let a final death reaction trail off as the round screen comes up.
 const tail=roundEnd&&listener?.dead?reaction:null
 playing=false
 reload=null
 breath=reaction=null;exertion=nextGrunt=0
 if(hearing){hearing.gain.cancelScheduledValues(ac.currentTime);hearing.gain.value=1}
 for(const node of active){
   if(node===tail)release(node,.95)
   else if(node===road||node===bed&&renderedBeds.has(venue))release(node,.03)
   else{node.stop();active.delete(node)}
 }
 deck?.stop();deck=null
 road=bed=speaking=exchange=null
 caption.hidden=true;syncAudio()
}
export function beginAudio(team,map,continuing=false){
 stopAudio()
 actors=team;listener=team[0];venue=site(map);angle=0
 counters.clear()
 nextRobin=4.5+Math.random()*4;nightCall=Math.floor(Math.random()*3)
 nextPass=map===2?8.5:6+Math.random()*5;panSide=1
 unpack(matchTracks[venue])
 if(map===HYDE_PARK){nextCall=1.8+Math.random()*2;phrase=Math.floor(Math.random()*3)}
 if(map===PEMBURY){nextCall=2+Math.random()*1.5;phrase=Math.floor(Math.random()*2)}
 // Carry the cooldown and unused lines across rounds of the same match.
 const opening=4+Math.random()*1.8
 if(continuing)quiet=Math.max(quiet,opening)
 else{
   lead=0;quiet=opening;cycles=factions.map(()=>[])
   replyIndex=Math.floor(Math.random()*2)
 }
 reports.clear()
 // The opening slot is the first chance to recognise the other team.
 // A quiet approach gets the usual exchange if nobody makes contact.
 tryReport=true
 resumeAudio()
}
export function resumeAudio(){
 if(playing)return
 prepareAmbience()
 playing=true
 next=(ac?.currentTime||0)+quiet
 checkAt=next
}
// A short back-and-forth, with a quiet interval before another event can
// start one. Choose a living squad member on each side and avoid repeats.
export function tagged(a){
 // Let a recent point influence who speaks without shortening the break.
 if(!ac||!playing||exchange||speaking||ac.currentTime<next-3)return
 lead=a.team
}
// Two crews take turns. Among ten lone players, somebody else always answers.
function another(team){
 const teams=[...new Set(actors.filter(a=>a!==listener&&!a.dead).map(a=>a.team))]
 if(teams.length<3)return 1-team
 const others=teams.filter(t=>t!==team)
 return others[Math.floor(Math.random()*others.length)]
}
const voiceOf=team=>actors.find(a=>a.team===team&&a!==listener)||actors.find(a=>a!==listener)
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
 speak(node,f,lines[f][index],null,()=>{
   if(!reply){exchange={team:another(team)};next=ac.currentTime+1.24+Math.random()*.6}
   else endExchange(team)
 })
 return true
}
function speak(node,f,text,channel,done){
 speaking=node
 syncAudio()
 caption.dataset.channel=channel?(f===0?'radio':'crew'):'banter'
 caption.querySelector('b').textContent=channel||factions[f].name
 caption.querySelector('b').style.color=factions[f].color
 caption.querySelector('span').textContent=text
 caption.hidden=!settings.captions
 const cleanup=node.onended
 node.onended=()=>{
   cleanup()
   if(node!==speaking)return
   speaking=null;caption.hidden=true
   syncAudio()
   done()
 }
}
function crewLine(cue,reply){
 if(!cue)return false
 const f=listener.faction,{speaker,key,line}=cue
 // The radio stays centred. A local teammate's voice comes from their side.
 const pan=f===0?0:bearing(speaker)*.48
 const gain=f===0?.85:level[f]*(.65+.21/(1+dist(listener,speaker)*.06))
 const node=sound(key,gain,1,pan,voices)
 if(!node)return false
 if(reply)replyIndex=1-replyIndex
 else reports.add(key)
 speak(node,f,line,label(f,speaker),()=>{
   if(reply)endExchange(1,true)
   else{
     exchange={caller:speaker}
     next=ac.currentTime+.76+Math.random()*.42
   }
 })
 return true
}
// One of a crew's own lines, as its bike arrives.
export function gangLine(a,index){
 const f=a.faction
 if(!callOut(a,'v'+f+index,lines[f][index]))return false
 if(cycles?.[f]){cycles[f]=Object.assign(cycles[f].filter(i=>i!==index),{last:index})}
 return true
}
export function dogLine(a){
 const f=a.faction,turn=dogTurn[f]||0
 if(!dogLines[f]||!callOut(a,'v'+f+'-dogs'+turn,dogLines[f][turn]))return false
 dogTurn[f]=1-turn
 return true
}
// A shout takes over from any banter, and the usual conversation waits a while afterwards.
function callOut(a,key,text){
 if(!ac||!playing||!settings.voices&&!settings.captions||!buffers.has(key))return false
 const f=a.faction,own=a===listener
 const last=speaking
 speaking=exchange=null
 if(last)release(last,.05)
 const node=sound(key,level[f]*(own?.9:.7+.26/(1+dist(a,listener)*.06)),1,own?0:bearing(a)*.55,voices)
 speak(node,f,text,null,()=>{lead=another(a.team);next=Math.max(next,ac.currentTime+14)})
 return true
}
function endExchange(team,local=false){
 exchange=null;lead=team
 // Give a live sighting the next dialogue slot, never an extra one.
 // No consecutive reports and no repeat count or rival name this round.
 tryReport=!local&&reports.size<(listener.faction===0?2:1)
 next=ac.currentTime+24+Math.random()*(tryReport?3:14)
 checkAt=next
}
export function mixMatch(yaw,time,alarms,sight,night=false,shelter=false){
 angle=yaw
 if(!ac||!playing)return
 city(time,night,shelter)
 deck?.alarms(time,yaw,listener,settings.volume&&settings.effectsVolume?alarms:null)
 if(speaking||ac.currentTime<next||(!settings.voices&&!settings.captions))return
 if(exchange?.caller){
   if(ac.currentTime-next>2||!crewLine(answer(actors,time,exchange.caller,replyIndex),true))endExchange(1,true)
   return
 }
 if(!exchange&&tryReport&&sight){
   // Wait briefly for a genuine contact before falling back to banter.
   // Query sight only inside this window, at most four times per second.
   if(ac.currentTime<checkAt)return
   checkAt=ac.currentTime+.25
   if(crewLine(spot(actors,time,sight,reports),false)||ac.currentTime<next+10.5)return
 }
 const side=exchange?.team??lead
 if(!buffers.has('v'+(actors[side*teamSize]?.team===side?actors[side*teamSize]:voiceOf(side)).faction+'0'))return
 if(!shout(side,!!exchange)){
   // If nobody can answer, don't give the first crew a second shout.
   if(exchange)endExchange(side)
   else{lead=another(side);next=ac.currentTime+1.2}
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

// Short objective, warning and support cues. With no position they play in
// the centre. Otherwise they pan and fall away with distance.
const recorded={pickup:'stash-lift',pickupRival:'stash-lift',bank:'stash-bank',bankRival:'stash-bank',
 drop:'stash-drop',shock:'taser-impact',whine:'flash-ring',ring:'hacked-phone',
 dogCall:'dog-call',loose:'dog-loose',bark0:'dog-bark0',bark1:'dog-bark1',growl:'dog-snarl',bite:'dog-bite',
 dispatch:'two-up-dispatch',bikeStart:'two-up-ignition',engine:'two-up-twin',bikeTyre:'two-up-tyre',bikeClank:'two-up-clank',bikeCut:'two-up-cut',
 veil:'unit-veil',droneRotor:'unit-rotor',droneDrop:'unit-latch',vanArrive:'unit-carrier',vanDoors:'unit-hinges',boots:'unit-boots',shields:'unit-shields',vanLeave:'unit-depart'}
function cueClip(name){
 if(recorded[name])return recorded[name]
 const key='match-'+name
 if(!buffers.has(key))buffers.set(key,renderCue(ac,name))
 return key
}
export function matchCue(name,at=null,{level=.4,radius=12,rate=1}={}){
 if(!ac||!playing||!settings.volume||!settings.effectsVolume)return false
 const d=at?dist(at,listener):0,gain=level/(1+(d/radius)**1.45)
 if(gain<.006)return true
 return !!sound(cueClip(name),gain,rate,at?bearing(at)*.85:0,at&&deck?.input||fx,false,d>2?16000/(1+d*.06):0)
}
// A source that follows something in the match. It reports itself as stopped
// after a pause or a cut, and the caller starts another. A recording that is
// not looped can pick up again from where it had got to.
export function cueLoop(name,{loop=true,offset=0}={}){
 if(!ac||!playing||!settings.volume||!settings.effectsVolume)return null
 const node=sound(cueClip(name),0,1,.001,fx,loop,loop?2600:12000,offset)
 if(!node)return null
 return {
   get active(){return active.has(node)},
   move(at,level,radius,open=1,rate=0){
     if(!active.has(node))return
     const d=dist(at,listener),t=ac.currentTime
     node.level.setTargetAtTime(level*open/(1+(d/radius)**1.45),t,.09)
     if(rate)node.playbackRate.setTargetAtTime(rate,t,.08)
     node.pan?.setTargetAtTime(bearing(at)*.7,t,.09)
     node.cutoff?.setTargetAtTime(600+(loop?3000:13000)*open/(1+d*.03),t,.09)
   },
   stop(){if(active.has(node))release(node,.3)}
 }
}
// Two seconds of ringing over muffled effects, for a flash grenade only.
export function flashRinging(){
 if(!ac||!playing||!settings.volume||!settings.effectsVolume)return false
 const t=ac.currentTime
 hearing.gain.cancelScheduledValues(t)
 hearing.gain.setTargetAtTime(.24,t,.02)
 hearing.gain.setTargetAtTime(1,t+1.35,.28)
 const clip=buffers.get(cueClip('whine'))
 return !!clip&&!!playBuffer(clip,settings.effectsVolume/100,1,0,master)
}

// Keep the replay sweep and impact on the effects bus.
// The flight over a level: an air wash and station chime, then the radio says
// which match it is and how to win. It belongs to the flight, so it stops with it.
let arrival=[]
export function levelIntro(line){
 stopIntro()
 if(!ac||!settings.volume)return false
 const flight=buffers.get('flight-cut'),brief=buffers.get('brief'+line)
 if(flight&&settings.effectsVolume)arrival.push(playBuffer(flight,.68))
 if(brief&&settings.voices)arrival.push(playBuffer(brief,.91,1,0,voices,false,0,0,.265))
 return !!flight
}
export function stopIntro(){
 for(const node of arrival)if(active.has(node))release(node,.12)
 arrival=[]
}
export function finaleCue(event){
 if(!ac||!settings.volume||!settings.effectsVolume)return
 if(!buffers.has(event))buffers.set(event,scoreCue(event))
 playBuffer(buffers.get(event),.8)
}
function scoreCue(event){
 const hz=16000,seconds={replay:5.4,impact:1.4}[event]
 const buffer=ac.createBuffer(1,seconds*hz,hz),wave=buffer.getChannelData(0)
 const sin=cycles=>Math.sin(2*Math.PI*cycles)
 function layer(start,length,voice){
   const first=Math.round(start*hz),end=Math.min(wave.length,first+Math.round(length*hz))
   for(let i=first;i<end;i++){
     const t=(i-first)/hz
     wave[i]+=voice(t)*Math.min(1,t*500,(end-i-1)/480)
   }
 }
 const thump=t=>sin(50*t+2.7*(1-Math.exp(-45*t)))*Math.exp(-15*t)
 const noise=()=>Math.random()*2-1
 // Let the tape wind down before the impact. The animation triggers
 // its own accent so a slow render frame cannot make the hit play early.
 let air=0
 const drop=event==='impact'
 layer(0,seconds,t=>{
   air+=.16*(noise()-air)
   if(drop)return .47*thump(t)+(.21*air+.28*sin(41*t+8*(1-Math.exp(-5*t))))*Math.exp(-3.9*t)
   const sweep=Math.exp(-4*t)+Math.exp(-3*Math.abs(3.93-t))
   return .26*air*sweep+.1*(sin(55*t)+sin(55.7*t))*Math.min(1,t*7)*Math.exp(-.43*t)
 })
 return buffer
}
