// Synthesised West End street audio. Initialise on the click that enters
// the mode, feed car controls or the player's gait to update each frame,
// pause with the game, and dispose on exit. No match audio nodes are shared.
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
 let level=-1
 function volume(){
   const v=paused||document.hidden?0:clamp(settings.volume/100)*clamp(settings.effectsVolume/100)
   if(v!==level){target(master.gain,v,.012);level=v}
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
 // Short, damped returns from the two sides of a city street.
 const street=filter('lowpass',2550,-3)
 for(const [seconds,amount] of [[.043,.105],[.071,.068]]){
   const delay=ac.createDelay(.1),send=ac.createGain()
   delay.delayTime.value=seconds;send.gain.value=amount
   street.connect(delay).connect(send).connect(mix)
 }
 function route(out,gain,pan,reflect){
   if(pan&&ac.createStereoPanner){
     const stereo=ac.createStereoPanner()
     stereo.pan.value=pan
     out.connect(stereo).connect(gain)
   }else out.connect(gain)
   gain.connect(mix)
   if(reflect)gain.connect(street)
 }
 function layer(source,band,pan=0,reflect=false){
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
 function wash(type,hz,q,buf=noise){
   const source=ac.createBufferSource()
   source.buffer=buf
   return layer(source,filter(type,hz,q))
 }
 const road=wash('lowpass',650,-1),wind=wash('bandpass',330,.8)
 const spray=wash('bandpass',3200,1.4),skid=wash('bandpass',900,7)
 const drops=wash('lowpass',6700,-1,texture(ac,true))
 const throat=filter('lowpass',560,-1),pipe=filter('lowpass',980,-2)
 const left=ac.createOscillator(),right=ac.createOscillator()
 const bankA=layer(left,throat,-.29,true),bankB=layer(right,pipe,.29,true)
 const waves=[8,10,12].map(n=>[exhaust(ac,n,0),exhaust(ac,n,1)])
 const hum=layer(ac.createOscillator()),whine=layer(ac.createOscillator())
 // A slow high/low tone with overtones and a slightly wandering pitch.
 const sirenSource=ac.createOscillator()
 sirenSource.type='triangle'
 const sirenVoice=layer(sirenSource,filter('lowpass',2100,-2),0,true)
 const alternator=ac.createOscillator(),depth=ac.createGain()
 alternator.type='square';alternator.frequency.value=1.43;depth.gain.value=84
 alternator.connect(depth).connect(sirenSource.frequency);alternator.start()

 // One-shots are scheduled on the audio clock, including on slow frames.
 function hit(type,from,to,amount,duration,offset=0,pan=0,reflect=false){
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
   hit('sine',126*pitch,53,.085+.088*run,.137,0,pan)
   hit('grit',690*pitch,245,.24+.17*run,.16,0,pan)
   hit('grit',1950*pitch,800,.075+.095*run,.119,.052-.022*run,pan)
   if(wet){
     hit('grit',5100*pitch,1550,.19+.13*run,.211,.014,pan)
     hit('grit',2840*pitch,4850,.10,.114,.076,pan)
   }
 }
 const cues={start:[330,494],drop:[659,831,988,1319],bust:[220,196,147],chase:[494,370],escape:[392,587,784],select:[784]}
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
     hit('sine',138,46,.345,.296,0,.18,true)
     hit('grit',860,210,.66,.28,0,.18,true)
     hit('grit',2670,980,.25,.083,.022,.18)
     hit('triangle',481,292,.066,.089,.026,.18)
   }else if(name==='fire'){
     const pitch=.96+Math.random()*.08
     hit('grit',5600*pitch,680,.68,.155,0,0,true)
     hit('triangle',211*pitch,44,.44,.255,0,0,true)
     hit('grit',1320,260,.39,.46,.018,0,true)
   }else if(name==='hit'){
     hit('sine',1320,1175,.14,.112,.042)
     hit('sine',1976,1976,.092,.135,.076)
   }else if(name==='reload'){
     hit('grit',3520,890,.22,.159,0,.19)
     hit('triangle',680,433,.08,.113,.024,.19)
     hit('grit',1270,4650,.32,.133,.34,.19)
     hit('grit',3800,680,.38,.165,.415,.19)
     hit('triangle',375,182,.135,.12,.415,.19)
   }else if(cues[name]){
     const short=name==='select'
     cues[name].forEach((note,i)=>{
       const when=i*(name==='bust'?.155:.086)
       hit('triangle',note,note,short?.105:.21,short?.125:.47,when)
       hit('sine',note*2,note*2,.057,.112,when)
     })
   }
 }

 let model=-1,gear=0,shift=0,rpm=900,previousLoad=0,lastStep=null
 function update(dt,{speed:signed=0,throttle=0,slip:slide=0,model:index=0,rain:wet=false,siren=0,foot=null}){
   if(closed||paused||document.hidden)return
   volume()
   const speed=Math.abs(signed),roll=clamp(speed/42)
   const load=clamp(throttle),slip=clamp(slide),rain=wet?1:0
   const t=ac.currentTime
   drops(6300,.18*rain)
   sirenVoice(596+Math.sin(7*t)*7,.149*clamp(siren))
   if(foot){
     if(lastStep===null){
       // Fade all car-specific sources without losing the street ambience.
       bankA();bankB();hum();whine();spray();skid()
       model=-1
     }
     road(370,.068)
     wind(295,.092+.043*clamp(foot.speed/6.4))
     // The avatar and sound share the same distance-based contact phase.
     const step=Math.floor(foot.steps)
     if(level&&lastStep!==null&&step>lastStep&&foot.speed>0)footfall(step,foot.speed,wet)
     lastStep=step
     return
   }
   lastStep=null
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
