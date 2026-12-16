// Synthesised West End street audio. Initialise on the click that enters
// the mode, feed car controls or the player's gait to update each frame,
// pause with the game, and dispose on exit. No match audio nodes are shared.
import {riverBoat} from './river-traffic.js'
import {streetKitBuffer} from './audio.js'

const clamp=x=>Math.min(1,Math.max(0,x))
const shiftSpeeds=[16,26,38,52,68,84,103] // m/s
const redlines=[7100,8200,9050]

// A waveform spans two crankshaft revolutions. The stagger and strength
// of the pulses in each exhaust bank give the cars different voices.
function exhaust(ac,cylinders,bank){
 const real=new Float32Array(97),imag=new Float32Array(97)
 const pulses=cylinders===8?[0,3,5,6]:Array.from({length:cylinders/2},(_,i)=>2*i)
 for(let n=1;n<real.length;n++){
   const falloff=Math.min(1,n/5)*Math.exp(-n/(cylinders*3))
   for(const p of pulses){
     const angle=n*2*Math.PI*((p+bank)/cylinders+.004*Math.sin(7*p+bank))
     const level=falloff*(1+.23*Math.cos(3*p+bank))
     real[n]+=level*Math.cos(angle)
     imag[n]+=level*Math.sin(angle)
   }
 }
 return ac.createPeriodicWave(real,imag)
}

// A shared stereo noise loop feeds separate air, tarmac and tyre filters.
// Offset the tape heads so their resonances don't reinforce one another.
function texture(ac,rain){
 const buffer=ac.createBuffer(2,Math.ceil(ac.sampleRate*3.81),ac.sampleRate)
 for(let channel=0;channel<2;channel++){
   const data=buffer.getChannelData(channel)
   if(!rain){
     for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
     continue
   }
   // Advance a damped sine by recurrence so initialising the rain loop
   // doesn't require millions of trig calls on the title-screen click.
   const decay=Math.exp(-.021)
   for(let j=0;j<3100;j++){
     const offset=Math.floor(Math.random()*(data.length-512))
     const pitch=(1000+Math.random()*5400)*2*Math.PI/ac.sampleRate
     const level=.045+.48*Math.random()**6
     const coeff=2*decay*Math.cos(pitch)
     let prev=0,value=level*decay*Math.sin(pitch)
     for(let k=1;k<512;k++){
       data[offset+k]+=value
       const next=coeff*value-decay*decay*prev
       prev=value;value=next
     }
   }
 }
 return buffer
}

export function motorSound(settings){
 let ac
 try{ac=new AudioContext()}catch{return {update(){},event(){},pause(){},dispose(){}}}
 const master=ac.createGain(),mix=ac.createDynamicsCompressor()
 master.gain.value=0
 mix.threshold.value=-12;mix.knee.value=9;mix.ratio.value=4
 mix.attack.value=.004;mix.release.value=.16
 mix.connect(master).connect(ac.destination)
 let paused=false,closed=false,suspendTimer
 function target(param,value,lag=.043){
   param.setTargetAtTime(value,ac.currentTime,lag)
 }
 let level=-1,loading
 const recordings=new Set()
 function fade(node){
   if(!node)return
   target(node.level,0,.006)
   node.stop(ac.currentTime+.032)
   recordings.delete(node)
   if(node===loading)loading=null
 }
 function volume(){
   const v=paused||document.hidden?0:clamp(settings.volume/100)*clamp(settings.effectsVolume/100)
   if(v!==level){
     target(master.gain,v,.012);level=v
     if(!v)recordings.forEach(fade)
   }
 }
 function visibility(){
   clearTimeout(suspendTimer)
   volume()
   if(paused||document.hidden){
     // Allow a fading cue to finish before suspending the context.
     suspendTimer=setTimeout(()=>ac.suspend().catch(()=>{}),1100)
   }else if(ac.state!=='running')ac.resume().catch(()=>{})
 }
 document.addEventListener('visibilitychange',visibility)
 visibility()

 const noise=texture(ac,false)
 function filter(type,hz,q){
   const f=ac.createBiquadFilter()
   f.type=type;f.frequency.value=hz;f.Q.value=q
   return f
 }
 // Short street reflections give way to a longer flutter from the tunnel
 // walls. Fade the send so the last reflections can ring out at the exit.
 const street=filter('lowpass',2550,-3)
 const tunnel=ac.createGain()
 tunnel.gain.value=0
 street.connect(tunnel)
 function reflections(input,taps){
   for(const [seconds,amount] of taps){
     const delay=ac.createDelay(.2),send=ac.createGain()
     delay.delayTime.value=seconds;send.gain.value=amount
     input.connect(delay).connect(send).connect(mix)
   }
 }
 reflections(street,[[.043,.105],[.071,.068]])
 reflections(tunnel,[[.027,.36],[.059,.29],[.108,.19],[.169,.12]])
 function route(out,gain,pan,reflect){
   if(pan&&ac.createStereoPanner){
     const stereo=ac.createStereoPanner()
     stereo.pan.value=pan
     out.connect(stereo).connect(gain)
   }else out.connect(gain)
   gain.connect(mix)
   if(reflect)gain.connect(reflect)
 }
 function recording(load,pitch){
   fade(loading)
   const buffer=streetKitBuffer(load)
   if(!buffer)return
   const node=ac.createBufferSource(),gain=ac.createGain()
   node.buffer=buffer
   node.playbackRate.value=load?buffer.duration/1.35:pitch
   gain.gain.value=load?.28:.34
   node.level=gain.gain
   route(node,gain,load?.19:0,load?null:street)
   if(load)loading=node
   recordings.add(node)
   node.onended=()=>{
     recordings.delete(node)
     if(node===loading)loading=null
     gain.disconnect()
   }
   node.start()
 }
 function layer(source,band,pan=0,reflect=null){
   const gain=ac.createGain()
   gain.gain.value=0
   route(band?source.connect(band):source,gain,pan,reflect)
   if(source.buffer){source.loop=true;source.start(0,Math.random()*3)}
   else source.start()
   return (hz,amount=0)=>{
     target(gain.gain,amount)
     if(hz===undefined)return
     if(source.frequency)target(source.frequency,hz,.027)
     else target(band.frequency,hz)
   }
 }
 function wash(type,hz,q,buf=noise,reflect=null){
   const source=ac.createBufferSource()
   source.buffer=buf
   return layer(source,filter(type,hz,q),0,reflect)
 }
 const road=wash('lowpass',650,-1),wind=wash('bandpass',330,.8)
 const spray=wash('bandpass',3200,1.4),skid=wash('bandpass',900,7)
 const drops=wash('lowpass',6700,-1,texture(ac,true))
 const throat=filter('lowpass',560,-1),pipe=filter('lowpass',980,-2)
 const left=ac.createOscillator(),right=ac.createOscillator()
 const bankA=layer(left,throat,-.29,street),bankB=layer(right,pipe,.29,street)
 const waves=[8,10,12].map(n=>[exhaust(ac,n,0),exhaust(ac,n,1)])
 const hum=layer(ac.createOscillator(),null,0,tunnel),whine=layer(ac.createOscillator(),null,0,tunnel)
 // A slow high/low tone with overtones and a slightly wandering pitch.
 const sirenSource=ac.createOscillator()
 sirenSource.type='triangle'
 const sirenVoice=layer(sirenSource,filter('lowpass',2100,-2),0,street)
 const alternator=ac.createOscillator(),depth=ac.createGain()
 alternator.type='square';alternator.frequency.value=1.43;depth.gain.value=84
 alternator.connect(depth).connect(sirenSource.frequency);alternator.start()

 // Allocate the extra layers only on the first visit to each area.
 let river,rail
 const ferry={}
 function riverside(x,z,time,amount){
   if(!amount&&!river?.active)return
   if(!river){
     const motor=ac.createOscillator(),horn=ac.createOscillator()
     motor.type=horn.type='triangle'
     river={wash:wash('lowpass',720,-2),ripples:wash('bandpass',2050,1.2),
       motor:layer(motor),horn:layer(horn,null,-.18,street),overtone:layer(ac.createOscillator(),null,-.18,street)}
   }
   river.active=amount
   // Two overlapping swells spread the hiss of the wake over the lower wash.
   const swell=.5+.28*Math.sin(time*1.57+x*.03)+.22*Math.sin(time*2.79+z*.09)
   let nearest=0,approach=0,call=0
   for(let i=0;i<4;i++){
     riverBoat(time,i,ferry)
     const dx=x-ferry.x,dz=z-ferry.z,d=Math.hypot(dx,dz)
     const strength=amount*clamp(1-d/119)
     if(strength>nearest){
       nearest=strength
       approach=(dx*ferry.dx+dz*ferry.dz)/Math.max(1,d)
     }
     // A distant two-note call as the eastbound ferry clears London Bridge.
     if(ferry.dx>0)call+=strength*clamp((6-Math.abs(ferry.x-448))/3)
   }
   river.wash(590+swell*420,amount*(.116+.091*swell))
   river.ripples(1780+swell*770,amount*(.041+.066*swell*swell)+.043*nearest)
   river.motor(67+1.18*approach+.52*Math.sin(time*7),nearest*(.062+.011*Math.sin(time*22)))
   river.horn(137,.094*call)
   river.overtone(205,.047*call)
 }
 function railway(x,z,time,inside){
   const across=Math.abs(x-400)
   const nearby=across<58&&Math.abs(z-350)<79
   if(!nearby&&!rail?.active)return
   if(!rail)rail={rumble:wash('bandpass',150,.7,noise,tunnel),wheels:wash('bandpass',1460,6,noise,tunnel)}
   rail.active=nearby
   target(tunnel.gain,inside)
   let passing=0,joint=0
   // The two 70 m trains run in opposite directions, eight seconds apart.
   for(const side of [-1,1]){
     const offset=((time+(side<0?8:0))%16-8)*12
     const along=offset+side*(x-400)
     const distance=Math.hypot(Math.max(0,Math.abs(along)-35,across-15),z-(350+36*side))
     const strength=clamp(1-distance/43)*clamp((67-Math.abs(offset))/24)
     if(strength>passing){
       passing=strength
       // Twin bogies pass in a short-long rhythm under each 14 m coach.
       const centre=Math.abs(along-14*Math.round(along/14))
       joint=clamp(1-Math.abs(centre-5)/1.4)**2
     }
   }
   rail.rumble(140+23*joint,.22*inside+passing*(.46+.35*joint))
   rail.wheels(1350+170*Math.sin(time*2.4),passing*(.083+.16*joint))
 }

 // One-shots are scheduled on the audio clock, including on slow frames.
 function hit(type,from,to,amount,duration,offset=0,pan=0,reflect=null){
   const start=ac.currentTime+offset,stop=start+duration
   const grain=type==='grit'
   const node=type==='noise'||grain?ac.createBufferSource():ac.createOscillator()
   const env=ac.createGain()
   let pitch,output=node
   if(type==='noise'||grain){
     node.buffer=noise
     output=node.connect(grain?filter('bandpass',from,1.2):filter('lowpass',from,0))
     pitch=output.frequency
   }else{
     node.type=type;pitch=node.frequency
     if(type==='sawtooth')output=node.connect(filter('lowpass',1750,-1))
   }
   pitch.setValueAtTime(from,start)
   pitch.exponentialRampToValueAtTime(to,stop)
   env.gain.setValueAtTime(0,start)
   env.gain.linearRampToValueAtTime(amount,start+.006)
   if(type==='sawtooth')env.gain.setValueAtTime(amount,stop-.048)
   env.gain.exponentialRampToValueAtTime(.0001,stop)
   route(output,env,pan,reflect)
   node.onended=()=>env.disconnect()
   if(grain)node.start(start,Math.random()*(noise.duration-duration))
   else node.start(start)
   node.stop(stop)
 }
 function footfall(step,speed,wet){
   const pan=step%2?.18:-.18,run=clamp(speed/6.4)
   const pitch=.92+Math.random()*.16
   // Weight on the heel, then the rub of the sole and a lighter toe sound.
   hit('sine',126*pitch,53,.085+.088*run,.137,0,pan,tunnel)
   hit('grit',690*pitch,245,.24+.17*run,.16,0,pan,tunnel)
   hit('grit',1950*pitch,800,.075+.095*run,.119,.052-.022*run,pan,tunnel)
   if(wet){
     hit('grit',5100*pitch,1550,.19+.13*run,.211,.014,pan)
     hit('grit',2840*pitch,4850,.10,.114,.076,pan)
   }
 }
 const cues={start:[330,494],drop:[659,831,988,1319],bust:[220,196,147],chase:[494,370],escape:[392,587,784],select:[784],unlock:[523,784,1047],
   mount:[1319,1760],snatch:[987,1480],lostPhone:[587,440,294],bankPhone:[740,988,1480,1976]}
 let lastImpact=-1,lastHorn=-1
 function event(name){
   if(closed||paused||document.hidden)return
   volume()
   if(!level)return
   if(name==='impact'&&ac.currentTime-lastImpact>.22){
     lastImpact=ac.currentTime
     hit('sine',152,38,.54,.31)
     hit('noise',4700,220,.54,.34)
     hit('triangle',420,110,.13,.16,.03)
   }else if(name==='horn'&&ac.currentTime-lastHorn>.33){
     lastHorn=ac.currentTime
     hit('sawtooth',393,391,.11,.27)
     hit('sawtooth',468,466,.09,.254,.009)
   }else if(name==='doorOpen'){
     fade(loading)
     // The simulation triggers each contact independently as the door swings.
     hit('grit',3600,740,.31,.089,0,.16)
     hit('triangle',552,354,.075,.083,.031,.16)
     hit('grit',720,360,.27,.34,.052,.21)
     hit('grit',1180,1730,.072,.21,.114,.23)
   }else if(name==='seat'){
     // A soft shift of weight against the cushion and a brush of fabric.
     hit('sine',106,57,.128,.204)
     hit('grit',1980,690,.149,.267,0,.07)
     hit('grit',820,2140,.113,.215,.053,-.06)
   }else if(name==='doorClose'){
     hit('sine',138,46,.345,.296,0,.18,street)
     hit('grit',860,210,.66,.28,0,.18,street)
     hit('grit',2670,980,.25,.083,.022,.18)
     hit('triangle',481,292,.066,.089,.026,.18)
   }else if(name==='fire'){
     const pitch=.96+Math.random()*.08
     recording(false,pitch)
     hit('grit',5600*pitch,680,.68,.155,0,0,street)
     hit('triangle',211*pitch,44,.44,.255,0,0,street)
     hit('grit',1320,260,.39,.46,.018,0,street)
   }else if(name==='hit'){
     hit('sine',1320,1175,.14,.112,.042)
     hit('sine',1976,1976,.092,.135,.076)
   }else if(name==='reload'){
     recording(true)
     hit('grit',3520,890,.22,.159,0,.19)
     hit('triangle',680,433,.08,.113,.024,.19)
     hit('grit',1270,4650,.32,.133,.34,.19)
     hit('grit',3800,680,.38,.165,.415,.19)
     hit('triangle',375,182,.135,.12,.415,.19)
   }else if(name==='gong'){
     hit('grit',1280,420,.23,.19)
     for(const [hz,gain,tail] of [[109,.31,3.6],[162,.17,3.2],[220,.16,2.8],[330,.11,2],[461,.08,1.85],[677,.055,1.4]])
       hit('sine',hz*1.06,hz,gain,tail,.017)
   }else if(cues[name]){
     const short=name==='select'
     cues[name].forEach((note,i)=>{
       const when=i*(name==='bust'?.155:.086)
       hit('triangle',note,note,short?.105:.21,short?.125:.47,when)
       hit('sine',note*2,note*2,.057,.112,when)
     })
   }
 }

 let model=-1,gear=0,shift=0,rpm=900,previousLoad=0,lastStep=null,riding=false,sliding=false
 function update(dt,{speed:signed=0,throttle=0,slip:slide=0,model:index=0,rain:wet=false,siren=0,foot=null,
   ride=null,x=0,z=0,time=ac.currentTime}){
   if(closed||paused||document.hidden)return
   volume()
   if(!foot)fade(loading)
   const speed=Math.abs(signed),roll=clamp(speed/42)
   const load=clamp(throttle),slip=clamp(slide),rain=wet?1:0
   const t=ac.currentTime
   const inside=clamp((14-Math.abs(x-400))/3)*clamp((39-Math.abs(z-350))/7)
   const bank=Math.hypot(Math.max(214.5-x,0,x-850),Math.max(0,Math.abs(z-450)-35.5))
   riverside(x,z,time,clamp(1-bank/32)*(1-inside))
   railway(x,z,time,inside)
   drops(6300,.18*rain*(1-.9*inside))
   sirenVoice(596+Math.sin(7*t)*7,.149*clamp(siren))
   if(level&&foot?.slide&&!sliding)hit('grit',wet?2600:1670,310,.17,.63,0,0,tunnel)
   sliding=!!foot?.slide
   if(foot){
     if(lastStep===null){
       // Fade all car-specific sources without losing the street ambience.
       bankA();bankB();hum();whine();spray();skid()
       model=-1
     }
     if(ride){
       const pace=clamp(Math.abs(ride.speed)/ride.limit)
       // The smaller scooter wheels give it a brighter motor and tyre note.
       const bike=ride.kind==='bike'
       whine((bike?240:350)+pace*(bike?300:450),pace*(.01+.015*load))
       spray(2100+1650*pace,pace*(.013+.064*rain))
       road((bike?365:495)+205*pace,.068+.107*pace)
       wind(295+228*pace,.092+.134*pace)
       riding=true;lastStep=Math.floor(foot.steps)
       return
     }
     if(riding){whine();spray();riding=false}
     road(370,.068)
     wind(295,.092+.043*clamp(foot.speed/6.4))
     // The avatar and sound share the same distance-based contact phase.
     const step=Math.floor(foot.steps)
     if(level&&lastStep!==null&&step>lastStep&&foot.speed>0){
       // A sliding sleeve replaces the hard heel strike during a crawl.
       if(foot.prone>.5)hit('grit',wet?1540:970,380,.085,.29,0,step%2?.14:-.14,tunnel)
       else footfall(step,foot.speed,wet)
     }
     lastStep=step
     return
   }
   lastStep=null;riding=false
   if(model!==index){
     model=index
     if(waves[model]){
       left.setPeriodicWave(waves[model][0]);right.setPeriodicWave(waves[model][1])
     }
     gear=0;shift=0;rpm=900;previousLoad=0
   }
   const electric=model===3
   if(!electric){
     const prev=gear
     while(gear<shiftSpeeds.length-1&&speed>shiftSpeeds[gear])gear++
     while(gear&&speed<shiftSpeeds[gear-1]*.79)gear--
     if(prev!==gear&&shift<=0){
       shift=.145
       hit('sine',107,54,.15,.161)
       hit('noise',2300,350,.092,.175)
     }
     shift=Math.max(0,shift-dt)
     const redline=redlines[model]
     const idle=880+model*90+23*Math.sin(t*9)+11*Math.sin(t*19)
     const goal=idle+(redline-idle)*clamp(speed/shiftSpeeds[gear])
       +load*(300+900*(1-roll))+slip*560
     rpm+=(Math.min(redline,goal)-rpm)*(1-Math.exp(-dt*(shift?24:10)))
     if(model===0&&previousLoad-load>.6&&rpm>3800){
       hit('noise',5600,480,.103,.32)
       hit('noise',3200,410,.058,.21,.096)
     }
     previousLoad=load
   }
   const hz=rpm/120
   const torque=electric?0:(.24+load*.47+roll*.16)*(1-shift*4.4)
   target(throat.frequency,365+rpm*.12+load*700)
   target(pipe.frequency,520+rpm*.16+load*1850)
   bankA(hz,torque*.6);bankB(hz*1.0013,torque*.49)
   hum(electric?69+speed*4.2:hz*(4+model),electric?.009+.04*roll+.058*load:.137*torque)
   whine(380+speed*19,electric?.017*roll+.027*load:load*.007*roll)
   road(530+roll*390,.062+roll*.37)
   wind(280+roll*510,.08+.22*roll**2)
   spray(2400+1100*roll,.026*rain+roll*(.048+rain*.125)+load*.033)
   skid(740+slip*310+22*Math.sin(29*t),slip*clamp(speed/5)*1.13)
 }
 return {
   update,event,
   pause(value){if(!closed){paused=value;visibility()}},
   dispose(){
     if(closed)return
     closed=true
     clearTimeout(suspendTimer)
     document.removeEventListener('visibilitychange',visibility)
     ac.close().catch(()=>{})
   }
 }
}
