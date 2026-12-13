// Render all four engines into a buffer, then test the real-time mixer lifecycle.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
 const p=await b.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.setContent('<button>START</button>')
 await p.addScriptTag({content:fs.readFileSync('src/motorsound.js','utf8').replace('export function motorSound','function motorSound')+'\nwindow.engine=motorSound'})
 const data=await p.evaluate(async()=>{
   const seconds=16,sampleRate=44100
   const ac=new OfflineAudioContext(2,sampleRate*seconds,sampleRate)
   const Old=window.AudioContext
   window.AudioContext=function(){return ac}
   const settings={volume:60,effectsVolume:85}
   const s=engine(settings)
   function step(t){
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
   const buf=await ac.startRendering(),samples=buf.getChannelData(0)
   const segments=[]
   for(let k=0;k<32;k++){
     const part=samples.subarray(k*sampleRate/2+6600,(k+1)*sampleRate/2)
     const val=part.reduce((p,x)=>p+x*x,0)
     segments.push([k/2,Math.round(10*Math.log10(val/part.length)),Math.round(20*Math.log10(Math.max(...part)))])
   }
   window.AudioContext=Old
   return segments
 })
 for(const [start,mean,peak] of data){
   assert.ok(peak<0,'Audio clipped at '+start)
   if(start===12||start===13.5||start===14.5)assert.ok(mean < -70,'Master, pause or effects did not mute at '+start)
   else if(start<12)assert.ok(mean > -65,'Silent engine at '+start)
 }
 await p.evaluate(()=>{
  document.querySelector('button').onclick=()=>{
    const settings={volume:60,effectsVolume:90}
    window.live=engine(settings)
    for(let i=0;i<4;i++)live.update(.1,{model:i,speed:14,throttle:.75,slip:.18,siren:0,rain:true})
    for(const name of ['horn','start','drop','impact','escape','bust','select'])live.event(name)
    live.pause(true)
  }
 })
 await p.click('button')
 await p.waitForTimeout(1200)
 await p.evaluate(()=>live.pause(false))
 await p.waitForTimeout(80)
 await p.evaluate(()=>{ live.dispose();live.dispose() })

 assert.deepEqual(errors,[])
 console.log("Four engine sounds, effects, mute, pause, resume and disposal passed")
 } finally{await b.close()}
})()
