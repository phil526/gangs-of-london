// Exercise the production mixers in a browser without loading a 3D scene.
// Expose the decoded bank only in this test so cues of equal length cannot
// be mistaken for one another.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')

;(async()=>{
 const keys=[...Array.from({length:13},(_,i)=>'kit'+i),'kit-load']
 const keysOnDisk=fs.readdirSync('audio').filter(f=>/^(kit\w*|kit-load|snap|crack|reload|burst\d|contact4|(distant|street|arcade|tile|deck)\d+)\.mp3$/.test(f)).map(f=>f.slice(0,-4))
 const bank=Object.fromEntries(keysOnDisk.map(key=>
   [key,fs.readFileSync('audio/'+key+'.mp3','base64')]))
 assert.equal(new Set(keys.map(k=>bank[k])).size,keys.length,'Duplicate kit recording')
 const bundle=await esbuild.build({stdin:{resolveDir:process.cwd(),contents:`
   export * from './src/audio.js'
   export {factions} from './src/factions.js'
   export {kit} from './src/kit.js'
   export {gadgetSound} from './src/gadget-audio.js'
   export {motorSound} from './src/motorsound.js'
 `},plugins:[{name:'kit-bank',setup(build){
   build.onLoad({filter:/[\\/]audio\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+'\nexport {buffers}'}))
 }}],bundle:true,write:false,globalName:'mixer'})
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
   const page=await browser.newPage(),errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.setContent('<div id="banter"><b></b><span></span></div><script type="application/json" id="samples">'+JSON.stringify(bank)+'</script>')
   await page.addScriptTag({content:bundle.outputFiles[0].text})
   await page.evaluate(async()=>{
     const check=(ok,msg)=>{if(!ok)throw Error(msg)}
     const rate=44100,ac=new OfflineAudioContext(2,rate*28,rate)
     const settings={volume:60,effectsVolume:85,voices:0,music:0,captions:false}
     const player={faction:0,x:0,z:0},events=[],sources=[]
     await mixer.loadAudio(ac,settings)
     const {buffers,kit}=mixer
     for(const key of Object.keys(JSON.parse(document.getElementById('samples').textContent))){
       check(buffers.has(key),'Unable to decode '+key)
     }
     const start=AudioBufferSourceNode.prototype.start
     let isolate=true
     AudioBufferSourceNode.prototype.start=function(...args){
       const key=[...buffers].find(([,buf])=>buf===this.buffer)?.[0]??'synthetic'
       const pitch=this.playbackRate.value
       check(Number.isFinite(pitch)&&pitch>0,'Invalid playback rate on '+key)
       sources.push({key,node:this,pitch})
       // Audition the dry recordings first, then the complete spatial mix.
       if(isolate&&/^(street|arcade|tile|deck)/.test(key))this.disconnect()
       return start.apply(this,args)
     }
     function capture(fn){
       const index=sources.length
       fn()
       return sources.slice(index)
     }
     function at(t,fn){
       events.push(ac.suspend(t).then(()=>{try{fn()}finally{ac.resume()}}))
     }
     const begin=()=>mixer.beginAudio([player],1)
     const reload=i=>mixer.reloadSound(1.36/kit[i].load,i)
     function action(i,actor=player){
       if(i===4)mixer.swish(actor.faction)
       else if(kit[i].gadget){
         let tones=0
         mixer.gadgetSound(i,kit[i].throwable?'burst':'pulse',()=>tones++,actor)
         check(tones===(buffers.has(kit[i].throwable?'burst'+i:'kit'+i)?0:i===7||i===8||i===9?2:3),'Unexpected backing cue '+kit[i].name)
       }else mixer.fireSound(actor,i)
     }
     const bases=['crack','snap','crack,snap','crack,snap','synthetic','','','','','','play10','play11','play12']
     function original(i,list){
       const old=list.map(s=>s.key).filter(k=>!k.startsWith('kit')).sort().join(',')
       check(old===bases[i],'Original cue changed for '+kit[i].name+' ('+old+')')
     }
     function layer(list,key){
       const added=list.filter(s=>/^(kit|distant|burst)/.test(s.key))
       check(added.length===1&&added[0].key===key&&!added[0].node.loop,'Expected one '+key+' layer')
       return added[0]
     }
     for(let i=0;i<13;i++){
       const t=.1+i
       at(t,()=>{
         begin()
         const list=capture(()=>action(i))
         const direct=i>=5&&i<=7?'burst'+i:'kit'+i
         layer(list,direct)
         check(list.map(s=>s.key).join(',')===direct+(loaders.includes(i)?',street'+i:''),'Unwanted synthetic cue for '+i)
       })
       at(t+.81,()=>mixer.stopAudio())
     }
     const loaders=[0,1,2,3,10,11,12]
     for(const [n,i] of loaders.entries()){
       const t=13.1+n
       at(t,()=>{
         begin()
         const list=capture(()=>reload(i))
         const sample=layer(list,'kit-load')
         check(list.length===1,'Unexpected layer on recorded reload '+i)
         const duration=sample.node.buffer.duration/sample.pitch
         check(duration<kit[i].load&&duration>kit[i].load*.9,'Reload out of sync '+i)
       })
       at(t+.58,()=>mixer.cancelReload())
     }
     // A passing actor and a gadget in the scene use positional playback.
     for(const [n,i] of [0,5].entries())for(const [j,x] of [-2,22].entries()){
       const t=20.1+n*2+j
       at(t,()=>{
         begin()
         const source=layer(capture(()=>action(i,{faction:0,x,z:0})),i===5?'burst5':x>14?'distant0':'kit0')
         check(source.node.pan?.value*x>0&&source.node.cutoff?.value>0,'Missing spatial cue '+i)
       })
       at(t+.81,()=>mixer.stopAudio())
     }
     at(24.1,()=>{
       begin()
       const tones=capture(()=>{
         for(let i=5;i<=9;i++){
           mixer.gadgetSound(i,'ready',()=>{})
           if(i<=7)mixer.gadgetSound(i,'launch',()=>{})
         }
       })
       check(tones.map(v=>v.key).join(',')==='kit5,kit6,kit7','One physical launch per throw')
       const rates=new Set()
       for(const crew of mixer.factions.keys())rates.add(layer(capture(()=>mixer.swish(crew)),'kit4').pitch)
       check(rates.size===mixer.factions.length,'Crew swing rates lost')
       mixer.stopAudio()
       const probe=()=>{for(let i=0;i<13;i++)action(i);reload(0)}
       check(!capture(probe).length,'Match audio started while paused')
       begin()
       for(const key of ['effectsVolume','volume']){
         const old=settings[key];settings[key]=0;mixer.syncAudio()
         check(!capture(probe).length,'Playback ignored '+key)
         settings[key]=old;mixer.syncAudio()
       }
       // Simulate an unavailable recording without muting the old sounds.
       for(let i=0;i<13;i++){
         const key=(i>=5&&i<=7?'burst':'kit')+i,sample=buffers.get(key)
         buffers.delete(key)
         const list=capture(()=>action(i))
         original(i,list)
         check(list.every(s=>!s.key.startsWith('kit')),'Wrong fallback '+i)
         buffers.set(key,sample)
       }
       const sample=buffers.get('kit-load')
       buffers.delete('kit-load')
       check(capture(()=>reload(0)).map(s=>s.key).join(',')==='reload','Lost reload fallback')
       buffers.set('kit-load',sample)
       mixer.stopAudio()
       // Check what the production mixer actually selected, including
       // obstruction at close range and complete replacement of old layers.
       for(const [map,tail] of [[0,'arcade'],[1,'street'],[2,'tile'],[7,'deck']]){
         mixer.beginAudio([player],map)
         for(const slot of loaders){
           const near=capture(()=>mixer.fireSound(player,slot))
           check(near.length===2&&near[0].key==='kit'+slot&&near[1].key===tail+slot,'Room '+map+' slot '+slot)
           const peer={faction:1,x:4,z:2}
           const hidden=capture(()=>mixer.fireSound(peer,slot,true))
           check(hidden[0]?.key==='distant'+slot,'Wall '+map+' slot '+slot)
           check(!capture(()=>mixer.fireSound({...peer,x:155},slot)).length,'Beyond hearing range')
         }
         mixer.stopAudio()
       }
       isolate=false
     })
     for(let n=0;n<12;n++)at(25+n*kit[0].delay,()=>{
       if(n===0)begin()
       const list=capture(()=>action(0))
       const pattern=['','B','C','B','','C','','B','C','','C','B']
       layer(list,'kit0'+pattern[n])
       check(list[1]?.key==='street0'&&list.length===2,'Shot should have a single reflection')
     })
     at(26.24,()=>mixer.stopAudio())
     const [render]=await Promise.all([ac.startRendering(),...events])
     const pcm=(from,to,ch=0)=>render.getChannelData(ch).subarray(Math.round(from*rate),Math.round(to*rate))
     const peak=(from,to,ch)=>pcm(from,to,ch).reduce((m,v)=>Math.max(m,Math.abs(v)),0)
     const power=(t,ch)=>pcm(t,t+.68,ch).reduce((sum,v)=>sum+v*v,0)
     for(let i=0;i<13;i++)check(peak(i+.1,i+.91)>.001,'Silent kit layer '+i)
     for(let n=0;n<loaders.length;n++){
       const t=13.1+n
       check(peak(t,t+.58)>.001,'Silent reload layer '+loaders[n])
       check(peak(t+.68,t+.98)<.0001,'Reload not cancelled '+loaders[n])
     }
     for(const t of [20.1,22.1]){
       const near=power(t,0),far=power(t+1,1)
       check(near>power(t,1)*2&&far>power(t+1,0)*2&&near>far*1.5,'Pan or distance failed at '+t)
     }
     for(const ch of [0,1]){
       check(peak(0,28,ch)<1,'Clipped or invalid kit mix')
       check(peak(25,26.23,ch)>.01&&peak(26.4,28,ch)<.0001,'Rapid layers or pause failed')
     }

     // Open World has a separate effects graph but shares decoded samples.
     const Native=window.AudioContext,road=new OfflineAudioContext(2,rate*3,rate)
     window.AudioContext=function(){return road}
     road.close=async()=>{}
     const street=mixer.motorSound(settings)
     window.AudioContext=Native
     const both=()=>{street.event('fire');street.event('reload')}
     const shots=capture(()=>street.event('fire')),loads=capture(()=>street.event('reload'))
     const shot=layer(shots,shots[0].key),load=layer(loads,'kit-load')
     check(/^kit1[BC]?$/.test(shots[0].key),'Wrong pistol take')
     check(shot.node.context===road&&load.node.context===road,'Wrong street mixer')
     check(shot.node.level.value>0&&load.node.level.value>0,'Silent street recordings')
     check(Math.abs(load.node.buffer.duration/load.pitch-1.35)<.001,'Incorrect street reload timing')
     check(shots.length===1&&loads.length===1,'Synthetic duplicate in street kit')
     street.pause(true)
     check(!capture(both).length,'Street cues during pause')
     street.pause(false)
     for(const key of ['volume','effectsVolume']){
       const old=settings[key];settings[key]=0
       check(!capture(both).length,'Street cues ignored '+key)
       settings[key]=old
     }
     street.dispose()
     check(!capture(both).length,'Street cues after disposal')
   })
   assert.deepEqual(errors,[])
   console.log('All 13 recorded kit slots, alternates, reflections, ten crew rates, reload timing, cancellation, spatial playback, fallback, mute, pause and Open World passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
