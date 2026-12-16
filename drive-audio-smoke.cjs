// Render all four engines and the street mix, then test the real-time mixer lifecycle.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),esbuild=require('esbuild')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
 const p=await b.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.setContent('<button>START</button>')
 const mixer=await esbuild.build({entryPoints:['src/motorsound.js'],bundle:true,globalName:'streetSound',write:false})
 await p.addScriptTag({content:mixer.outputFiles[0].text})
 const data=await p.evaluate(async()=>{
   // Hold each view for a second, with simulation time fixed to the ferry
   // or train position under test. The last view omits location entirely.
   const views=[[0,450,0],[448,410,0],[448,410,8],[400,450,8],[600,450,8],[500,490,8],
     [400,314,0],[400,314,8],[400,386,8],[400,386,0],[0,350,4],[400,350,4],[]]
   const seconds=24+views.length+6,sampleRate=44100
   const ac=new OfflineAudioContext(2,sampleRate*seconds,sampleRate)
   const Old=window.AudioContext
   window.AudioContext=function(){return ac}
   const settings={volume:60,effectsVolume:85}
   const s=streetSound.motorSound(settings)
   const cues=new Map([[18.7,'fire'],[19.2,'hit'],[19.7,'reload'],[20.7,'fire'],[21.2,'fire'],
     [21.7,'doorOpen'],[22.15,'seat'],[22.65,'doorClose']])
   function step(t){
     if(t>=37){
       if(t===40)s.event('snatch')
       if(t===41)s.event('bankPhone')
       const ride=t<38?{kind:'bike',speed:14,limit:14}:t<39?{kind:'scooter',speed:11,limit:11}:null
       s.update(.05,{foot:{speed:ride?.speed||0,steps:3,slide:t>=42&&t<42.75},ride,throttle:1})
       return
     }
     if(t>=24){
       const [x,z,time]=views[Math.floor(t)-24]
       // Hold the electric car's 1 kHz whine steady across the tunnel entrance.
       const vehicle=t>=34&&t<36?{model:3,speed:(1000-380)/19,throttle:1}:{foot:{speed:0,steps:0}}
       s.update(.05,{x,z,time,...vehicle})
       return
     }
     if(t>=16){
       if(t===20.5)s.pause(true)
       if(t===21)s.pause(false)
       settings.effectsVolume=t>=21&&t<21.5?0:85
       if(cues.has(t))s.event(cues.get(t))
       // Keep the car inputs active even when walking to catch engine bleed.
       const steps=+(t>=17.2)+(t>=18.2)+(t>=21.2)
       const foot=t<23?{speed:3.3,steps}:null
       s.update(.05,{model:0,speed:28,throttle:1,slip:.6,foot,rain:t>=17.5&&t<18.5})
       return
     }
     const model=Math.min(3,Math.floor(t/3))
     const speed=Math.min(56,Math.max(0,(t%3-.55)*28))
     const throttle=speed?1:0,slip=t>6&&t<6.8?.52:0
     if(t>13&&t<14)settings.effectsVolume=0;else settings.effectsVolume=85
     if(t>14&&t<15)settings.volume=0;else settings.volume=60
     if(t===12)s.pause(true)
     if(t===12.5)s.pause(false)
     if(t===10)s.event('horn')
     if(t===11)s.event('impact')
     if(t===15)s.event('drop')
     s.update(.05,{speed,throttle,slip,model,siren:t>7&&t<8.5?.6:0,rain:t<13})
   }
   step(0)
   for(let i=1;i<seconds*20;i++)ac.suspend(i/20).then(()=>{step(i/20);ac.resume()})
   const buf=await ac.startRendering(),samples=buf.getChannelData(0),right=buf.getChannelData(1)
   // Isolate the ferry whistle and engine whine from water and rail noise.
   function tone(t,hz){
     let a=0,b=0
     for(let i=t*sampleRate;i<(t+.4)*sampleRate;i++){
       const phase=i*2*Math.PI*hz/sampleRate
       a+=samples[i]*Math.sin(phase)
       b+=samples[i]*Math.cos(phase)
     }
     return Math.hypot(a,b)
   }
   // A single raindrop can be louder than a step. Check the low heel
   // thud and the higher splash separately around each ground contact.
   function contact(t){
     let low=0,high=0
     for(const channel of [samples,right]){
       let smooth=0
       for(let i=Math.round(t*sampleRate);i<(t+.05)*sampleRate;i++){
         const x=channel[i]
         smooth+=.05*(x-smooth)
         low+=smooth*smooth
         high+=(x-channel[i-1])**2
       }
     }
     return {low,high}
   }
   const segments=[]
   for(let k=0;k<seconds*2;k++){
     const part=samples.subarray(k*sampleRate/2+6600,(k+1)*sampleRate/2)
     const val=part.reduce((p,x)=>p+x*x,0)
     let peak=0
     for(let i=k*sampleRate/2;i<(k+1)*sampleRate/2;i++)peak=Math.max(peak,Math.abs(samples[i]),Math.abs(right[i]))
     segments.push([k/2,Math.round(10*Math.log10(val/part.length)),20*Math.log10(peak)])
   }
   window.AudioContext=Old
   return {segments,dry:contact(17.2),wet:contact(18.2),street:contact(16.7),rain:contact(17.7),
     open:contact(21.7),swing:contact(21.95),seat:contact(22.15),slam:contact(22.65),
     whistle:tone(25.5,137),wake:tone(26.5,137),outdoor:tone(34.5,1000),underpass:tone(35.5,1000),
     bike:tone(37.5,540),scooter:tone(38.5,800),parkedBike:tone(39.5,540),parkedScooter:tone(39.5,800)}
 })
 const {segments,dry,wet,street,rain}=data
 for(const [start,mean,peak] of segments){
   assert.ok(peak<0,'Audio clipped at '+start)
   if([12,13.5,14.5,20.5,21].includes(start))assert.ok(mean < -70,'Master, pause or effects did not mute at '+start)
   else if(start<12)assert.ok(mean > -65,'Silent engine at '+start)
 }
 const mean=t=>segments[2*t][1],peak=t=>segments[2*t][2]
 assert.ok(mean(16.5)>-65&&mean(16.5)<mean(23.5)-12,'Street ambience or car fade failed')
 assert.ok(dry.low>street.low*3,'Missing dry step')
 assert.ok(wet.low>rain.low*3,'Missing wet step')
 assert.ok(wet.high>rain.high*2&&wet.high>dry.high*2,'Missing splash')
 assert.ok(data.open.high>street.high*3,'Missing door release')
 assert.ok(data.swing.low<street.low*3,'Door slammed before the close event')
 assert.ok(data.seat.low>street.low*3,'Missing seat movement')
 assert.ok(data.slam.low>data.seat.low*2&&data.slam.high>street.high*3,'Missing door slam or latch at contact')
 for(const [t,cue] of [[18.5,'fire'],[19,'hit'],[19.5,'reload']]){
   assert.ok(peak(t)>peak(16.5)+5,'Missing cue '+cue)
 }
 for(const t of [26.5,27.5,28.5,29.5])assert.ok(mean(t)>mean(24.5)+4,'Missing river wash at '+t)
 assert.ok(data.whistle>data.wake*3,'Missing ferry call')
 assert.ok(mean(30.5)>mean(31.5)+4&&mean(32.5)>mean(33.5)+4,'Rail sounds out of sync')
 assert.ok(data.underpass>data.outdoor*1.5,'Engine reflections missing in the tunnel')
 assert.ok(Math.abs(mean(36.5)-mean(24.5))<2,'Location ambience lingered with no coordinates')
 assert.ok(data.bike>data.parkedBike*4&&data.scooter>data.parkedScooter*4,'Missing motor note or it persisted after dismounting')
 assert.ok(peak(42)>peak(39.5)+5,'Missing sliding scrape')
 for(const t of [40,41])assert.ok(peak(t)>peak(39.5)+5,'Missing phone cue '+t)
 await p.evaluate(()=>{
  document.querySelector('button').onclick=()=>{
    const settings={volume:60,effectsVolume:90}
    window.live=streetSound.motorSound(settings)
    for(let i=0;i<4;i++)live.update(.1,{model:i,speed:14,throttle:.75,slip:.18,siren:0,rain:true})
    live.update(.1,{x:400,z:450,time:0})
    live.update(.1,{x:400,z:314,time:0})
    for(const name of ['horn','start','drop','impact','escape','bust','select','unlock','doorOpen','seat','doorClose','fire','hit','reload'])live.event(name)
    live.pause(true)
  }
 })
 await p.click('button')
 await p.waitForTimeout(1200)
 await p.evaluate(()=>live.pause(false))
 await p.waitForTimeout(80)
 await p.evaluate(()=>{ live.dispose();live.dispose() })

 assert.deepEqual(errors,[])
 console.log("Four engines, both ride motors, phone cues, door and seat timing, Thames and tunnel audio, street ambience, footsteps, effects, mute, pause, resume and disposal passed")
 } finally{await b.close()}
})()
