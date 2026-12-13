// A single offline render exercises the real match mixer without loading a map.
const {chromium}=require('playwright'),esbuild=require('esbuild'),assert=require('node:assert/strict')
;(async()=>{
 const js=await esbuild.build({stdin:{resolveDir:process.cwd(),contents:`
   export * from './src/audio.js'
   export {WESTFIELD} from './src/venues.js'
   export {DECK} from './src/decks.js'
   export {alarmDuration,alarmFlash} from './src/car-alarm.js'
 `},bundle:true,globalName:'audio',write:false})
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
   const p=await browser.newPage()
   await p.setContent('<div id="banter"></div><script type="application/json" id="samples">{}</script>')
   await p.addScriptTag({content:js.outputFiles[0].text})
   const result=await p.evaluate(async()=>{
     const rate=24000,ac=new OfflineAudioContext(2,rate*9,rate)
     const settings={volume:100,effectsVolume:100,music:0,voices:0}
     await audio.loadAudio(ac,settings)
     const starts=[],start=AudioBufferSourceNode.prototype.start
     AudioBufferSourceNode.prototype.start=function(...args){
       if(this.buffer.duration===7&&!this.loop)starts.push([ac.currentTime,args[1]])
       return start.apply(this,args)
     }
     const listener={x:0,y:audio.DECK,z:0},car={x:2,y:audio.DECK,z:0,start:0}
     const cars=[car,{...car,x:-3},{...car,x:28},{...car,x:-80}]
     const events=[]
     function at(time,fn){
       events.push(ac.suspend(time).then(()=>{try{fn()}finally{ac.resume()}}))
     }
     const mix=(time,alarms=[{...car}])=>audio.mixMatch(Math.PI,time,alarms)
     audio.beginAudio([listener],audio.WESTFIELD)
     audio.mixMatch(0,0,[car])
     at(1,()=>mix(1))
     at(1.5,()=>{listener.x=-29;mix(1.5)})
     at(2,()=>{listener.x=0;listener.y=0;mix(2)})
     at(2.4,()=>{listener.y=audio.DECK;mix(2.4)})
     at(2.6,()=>audio.stopAudio())
     at(3.1,()=>{audio.resumeAudio();mix(2.6)})
     at(3.5,()=>{settings.effectsVolume=0;audio.syncAudio();mix(3)})
     at(4,()=>{settings.effectsVolume=100;audio.syncAudio();mix(3.5)})
     at(4.5,()=>mix(4,cars))
     at(4.8,()=>mix(4.3,cars.map(c=>({...c}))))
     at(5,()=>mix(5)) // Jump the match clock, discarding the extra car.
     at(7,()=>mix(7))
     at(7.4,()=>mix(7.4,cars.map(c=>({...c,start:7.4}))))
     at(7.7,()=>{audio.beginAudio([listener],audio.WESTFIELD);mix(0,[])})
     at(8.1,()=>{audio.beginAudio([listener],1);mix(0)})
     const [buffer]=await Promise.all([ac.startRendering(),...events])
     function rms(a,b,ch=0){
       const samples=buffer.getChannelData(ch).subarray(a*rate,b*rate)
       return Math.sqrt(samples.reduce((sum,x)=>sum+x*x,0)/samples.length)
     }
     function pitch(a,b){
       const samples=buffer.getChannelData(1).subarray(a*rate,b*rate)
       let up=0
       for(let i=1;i<samples.length;i++)if(samples[i-1]<0&&samples[i]>=0)up++
       return up/(b-a)
     }
     return {
       duration:audio.alarmDuration,flashes:[-.1,0,.105,.18,.285,.5,.72,1,6.6,6.85,7].map(audio.alarmFlash),
       starts:starts.map(([t,offset])=>[+t.toFixed(1),offset]),
       chirps:[rms(.025,.09,1),rms(.13,.16,1),rms(.202,.266,1)],
       pitches:[pitch(.56,.68),pitch(.79,.92)],
       right:rms(.56,.68,1),left:rms(.56,.68),turned:rms(1.1,1.2),other:rms(1.1,1.2,1),
       far:rms(1.61,1.7),lower:rms(2.11,2.2),paused:rms(2.8,3.05),muted:rms(3.85,3.99),
       ended:rms(7.2,7.38),rematch:rms(7.9,8.1),away:rms(8.3,9),
       peaks:[0,1].map(c=>buffer.getChannelData(c).reduce((m,x)=>Math.max(m,Math.abs(x)),0))
     }
   })
   const {chirps,pitches,right,left,turned,other,far,lower}=result
   assert.equal(result.duration,7)
   assert.deepEqual(result.flashes,[false,true,false,true,false,true,false,true,true,false,false])
   assert.deepEqual(result.starts,[[0,0],[3.1,2.6],[4,3.5],[4.5,4],[5,5],[7.4,0],[7.4,0]])
   assert.ok(Math.min(chirps[0],chirps[2])>3*chirps[1],'Missing double chirp')
   assert.ok(pitches[0]>1100&&pitches[1]<950&&pitches[1]>700,'Missing high-low alternation')
   assert.ok(right>left*2&&turned>other*2,'Bearing did not follow listener')
   assert.ok(turned>2*Math.max(far,lower),'Insufficient distance or deck attenuation')
   assert.ok(Math.max(result.paused,result.muted,result.away)<.0001,'Audio leaked into pause, mute or another venue')
   assert.ok(Math.max(result.ended,result.rematch)<turned*.4,'Alarm lingered after expiry or rematch')
   assert.ok(result.peaks.every(p=>p>0&&p<1),'Clipped or invalid samples')
   console.log('Westfield alarm timing, panning, distance, floor, two-voice limit, pause, mute and rematch passed')
 }finally{await browser.close()}
})()
