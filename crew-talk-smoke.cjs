// Exercise the shipped audio bus with real MP3s and a controllable match
// clock. Each sight callback stands in for the map's cover and smoke checks.
const assert=require('node:assert/strict'),fs=require('node:fs'),esbuild=require('esbuild')
const {chromium}=require('playwright')
;(async()=>{
 const bundle=await esbuild.build({entryPoints:['src/audio.js'],bundle:true,globalName:'matchAudio',write:false,
   plugins:[{name:'observe-dialogue',setup(build){
     build.onLoad({filter:/[\\/]audio\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+
       '\nexport {buffers,spot,answer,factions,teamSize,lines};export const state=()=>({speaking,exchange,next,voices,fx})'}))
   }}]})
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
   const page=await browser.newPage()
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   const html=fs.readFileSync('index.html','utf8')
   await page.setContent(html.split('<script>')[0])
   await page.addScriptTag({content:bundle.outputFiles[0].text})
   const result=await page.evaluate(async()=>{
     const check=(ok,reason)=>{if(!ok)throw Error(reason)}
     const {factions,teamSize,lines,buffers,beginAudio,stopAudio,resumeAudio,mixMatch,state,loadAudio,syncAudio,spot}=matchAudio
     const ac=new AudioContext(),prefs={captions:true,voices:90,volume:60,effectsVolume:85,music:0}
     await ac.resume()
     await loadAudio(ac,prefs)
     const box=document.querySelector('#banter')
     const roster=(crew,rival)=>Array.from({length:teamSize*2},(_,i)=>({
       team:+(i>=teamSize),n:i%teamSize,faction:i<teamSize?crew:rival,dead:0,x:i+1,y:0,z:0
     }))
     const visible=()=>true
     const play=(t,sight=visible)=>{
       ac.currentTime=t
       mixMatch(0,t,null,sight)
       const s=state().speaking
       return s&&[...buffers].find(([,b])=>b===s.buffer)?.[0]
     }
     const stop=async()=>{
       const node=state().speaking
       await new Promise(resolve=>{
         node.addEventListener('ended',resolve,{once:true})
         node.stop()
       })
       check(box.hidden,'caption stayed visible')
     }
     const opening=async team=>{
       const now=ac.currentTime
       beginAudio(team,0)
       const search=state().next,first=search+11
       check(search-now>=4&&search-now<6,'opening delay')
       check(!play(search,()=>false),'opening through a wall')
       check(play(first,()=>false)==='v'+team[0].faction+'0','opening crew')
       await stop()
       const reply=state().next
       check(reply>first+1.2&&reply<first+2&&play(reply)==='v'+team[teamSize].faction+'1','opening answer')
       await stop()
       check(state().next>=reply+24&&state().next<=reply+38,'early exchange')
     }
     Object.defineProperty(ac,'currentTime',{configurable:true,writable:true,value:10})
     const patrol=roster(0,1)
     beginAudio(patrol,0)
     const first=state().next
     check(!play(first,()=>false),'early report')
     check(play(first+3,(a,b)=>b.n<3)==='radio2','missed first sighting')
     await stop()
     check(play(state().next).startsWith('copy0'),'missing radio response')
     await stop()
     check(play(state().next).startsWith('v'),'missing original banter after first sighting')
     stopAudio()
     let pairs=0
     const keys=new Set()
     for(const i of factions.keys())for(const j of factions.keys()){
       if(i===j)continue
       const team=roster(i,j)
       await opening(team)
       const t=state().next
       check(!play(t-.1),'spoke before cooldown')
       check(!play(t,()=>false),'spoke through cover')
       // Police report the number in view, independent of the rival's crew ID.
       const seen=Math.max(1,Math.min(j,teamSize))
       const report=play(t+.3,(a,b)=>a.n===1&&b.n<seen)
       check(report===(i?'call'+i+j:'radio'+(seen-1)),i+'/'+j+' incorrect report '+report)
       check(box.dataset.channel===(i?'crew':'radio')&&!box.hidden,'caption channel')
       const words=box.querySelector('span').textContent.toUpperCase()
       const expected=i?(j===0&&i===2?'OLD BILL':factions[j].name):['ONE','TWO','THREE','FOUR','FIVE'][seen-1]
       check(words.includes(expected),'caption '+words+' expected '+expected)
       keys.add(report)
       check(play(t+.4)===report,'overlap')
       await stop()
       check(state().exchange.caller===team[1],'wrong witness')
       const r=state().next
       check(r>t+1&&r<t+1.7,'reply delay')
       check(play(r).startsWith('copy'+i),'response by the wrong crew')
       if(i)check(box.querySelector('b').textContent.endsWith(factions[i].names[2].toUpperCase()),'same speaker')
       else check(box.querySelector('b').textContent.endsWith('CONTROL'),'missing Control')
       await stop()
       check(!play(r+23.99)&&play(state().next).startsWith('v'),'missing quiet gap or consecutive callouts')
       stopAudio()
       pairs++
     }
     const police=roster(0,3)
     const count=()=>spot(police,9,(a,b)=>a.n===1?b.n<3:b.n>=3,new Set())?.count
     check(count()===3,'combined officer counts')
     police[1].stunUntil=10
     check(count()===2,'stunned officer')
     police[7].dead=1;police[8].x=80;police[9].dead=2
     check(!count(),'reported a dead or distant rival')
     const gang=roster(1,0)
     await opening(gang)
     const due=state().next
     gang[0].dead=1
     check(!play(due),'contact while down')
     gang[0].dead=0
     prefs.voices=0;syncAudio()
     check(play(due+.5)==='call10'&&!box.hidden,'captions only')
     await stop()
     for(const mate of gang.slice(2,5))mate.dead=1
     check(!play(state().next)&&!state().exchange,'invented an answer')
     prefs.captions=false;syncAudio()
     check(!play(state().next+1)&&box.hidden,'mute')
     prefs.voices=100;syncAudio()
     await opening(gang)
     check(play(state().next)==='call10'&&box.hidden,'voice only')
     await stop()
     stopAudio()
     ac.currentTime+=15;resumeAudio()
     check(!play(ac.currentTime+1),'old reply survived pause')
     beginAudio(gang,0,true)
     check(!play(ac.currentTime+1),'cooldown lost between rounds')
     const restart=state().next
     check(!play(restart,()=>false)&&play(restart+11,()=>false).startsWith('v'),'no-sighting fallback')
     stopAudio()
     for(const i of factions.keys()){
       for(let j=0;j<2;j++)keys.add('copy'+i+j)
       check(lines[i].length===5&&lines[i].every(Boolean),'missing banter captions '+i)
       for(const j of lines[i].keys())keys.add('v'+i+j)
     }
     for(const key of keys){
       const b=buffers.get(key)
       check(b&&b.duration>.4&&b.duration<4.25,'duration '+key)
       check(b.getChannelData(0).some(v=>Math.abs(v)>.08),'silent '+key)
     }
     await ac.close()
     return [pairs,keys.size]
   })
   assert.deepEqual(result,[90,156])
   assert.deepEqual(errors,[])
   console.log('All 90 matchups and 156 clips, officer counts, replies, silence, sight, captions, pause and round continuity passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
