// Music under the two Deathmatch levels: the right track, a clean loop, pause and
// resume, the Music setting, the result, and no match music anywhere else.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild'),{setupMap}=require('./match-fixture.cjs')
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{name:'music-test',setup(build){
   build.onLoad({filter:/[\\/]audio\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+`
const started=[],begin=AudioBufferSourceNode.prototype.start
AudioBufferSourceNode.prototype.start=function(when,offset){
 const key=[...buffers].find(([,b])=>b===this.buffer)?.[0]
 if(['night-service','lobby','victory','defeat','rear-view','night-rate'].includes(key)){const s={key,node:this,offset,on:true};started.push(s);this.addEventListener('ended',()=>s.on=false)}
 return begin.apply(this,arguments)
}
window.ready=()=>unlocked.then(()=>true)
window.unpacked=()=>['rear-view','night-rate'].filter(k=>buffers.has(k))
window.now=()=>started.filter(s=>s.on&&s.node.level.value>.002).map(s=>s.key)
window.starts=()=>started.map(s=>[s.key,s.offset])
window.volume=()=>[track?.level.value,music.gain.value]
window.spot=()=>track&&(track.place+ac.currentTime-track.began)%LOOP
window.loopSpan=()=>[track.loop,track.loopStart,track.loopEnd,track.buffer.duration]
// The recording repeats after exactly one loop, and the jump back is no bigger
// than the steps between neighbouring samples elsewhere.
window.seam=()=>[...['rear-view','night-rate']].map(key=>{
 const b=buffers.get(key),d=b.getChannelData(0),r=b.sampleRate,n=Math.round(LOOP*r),a=Math.round(LEAD*r)
 const error=lag=>{let diff=0,power=0;for(let i=a-1500;i<a+1500;i++){diff+=(d[i]-d[i+n+lag])**2;power+=d[i]**2}return diff/power}
 const errors=[...Array(41).keys()].map(i=>error(i-20)),match=Math.min(...errors),lag=errors.indexOf(match)-20
 let step=0;for(let i=a;i<a+n-1;i++)step=Math.max(step,Math.abs(d[i+1]-d[i]))
 return {key,match,lag,jump:Math.abs(d[a+n-1]-d[a]),step}
})
`}))
   build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+`
window.finishMatch=win=>{renderer.render=()=>{};scores[0]=win?29:0;scores[actors[3].team]=win?0:29;player.guard=0;for(const a of actors){a.cd=999;a.guard=0}
 const [a,b]=win?[player,actors[2]]:[actors[3],player];b.hp=100;damage(a,b,300);tick(.01)}
window.closeShot=()=>{for(let i=0;i<400;i++)tick(.02)}
`}))
   build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace(/^requestAnimationFrame\(frame\)$/m,'')+`
window.screenName=()=>state;window.mix=(k,v)=>{settings[k]=v;syncAudio()};settings.quality=50;settings.cinema=false`}))
 }}]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']})
 const visit=async run=>{
   const page=await browser.newPage({viewport:{width:640,height:360}}),errors=[];page.setDefaultTimeout(90000);page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{};window.onblur=null})
   await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}));await page.goto('http://localhost:3000/index.html');await page.click('#play');await page.evaluate(()=>ready())
   const hear=(...keys)=>page.waitForFunction(k=>JSON.stringify(now())===k,JSON.stringify(keys),{timeout:8000}).catch(async()=>{throw Error('expected '+keys+', heard '+await page.evaluate(()=>now()+' after '+JSON.stringify(starts())+' on '+screenName()))})
   const go=async stop=>{await setupMap(page,0,1);await page.locator('.stop').nth(stop).click();await page.click('#depart');await page.click('#deploy')}
   const skipIn=async()=>{await page.waitForFunction(()=>screenName()==='flyover');await page.keyboard.press('Space');await page.waitForFunction(()=>screenName()==='playing')}
   await run({page,hear,go,skipIn});assert.deepEqual(errors,[]);await page.close()
 }
 try{
   await Promise.all([visit(async({page,hear,go,skipIn})=>{
     await hear('lobby');assert.deepEqual(await page.evaluate(()=>unpacked()),[],'decoded before it was needed')
     await go(12);await page.waitForFunction(()=>screenName()==='flyover');await hear();await page.keyboard.press('Space')
     await hear('rear-view');assert.deepEqual(await page.evaluate(()=>unpacked()),['rear-view'])
     const [loop,from,to,length]=await page.evaluate(()=>loopSpan());assert.ok(loop&&Math.abs(to-from-288/7)<1e-6&&from>=.1&&length>=to+.05,'loop '+[from,to,length])
     await page.waitForTimeout(1200);const [level,bus]=await page.evaluate(()=>volume());assert.ok(level>.36&&level<=.401,'level '+level)
     // The Music setting works on its own, down to silence.
     await page.evaluate(()=>mix('music',0));await page.waitForFunction(()=>volume()[1]<.001);await page.evaluate(b=>mix('music',Math.round(b*100)),bus);await page.waitForFunction(b=>Math.abs(volume()[1]-b)<.01,bus)
     // A pause holds the place, and so does a look at the settings from there.
     const left=await page.evaluate(()=>spot());await page.keyboard.press('p');await hear();await page.click('#opts');await page.waitForTimeout(900);await page.click('#dialog button.back:last-child');await page.click('#continue');await hear('rear-view')
     const back=(await page.evaluate(()=>starts())).filter(s=>s[0]==='rear-view');assert.equal(back.length,2);assert.equal(back[0][1],.1);assert.ok(back[1][1]-.1>=left&&back[1][1]-.1<left+.8,'resumed at '+back[1][1]+' after '+left)
     // The last KO ends it, then the result has its own track.
     await page.evaluate(()=>finishMatch(true));assert.equal(await page.evaluate(()=>screenName()),'ending');await hear();await page.evaluate(()=>closeShot());await hear('victory')
     // The next match starts from the top. Quitting goes back to the title track.
     await page.keyboard.press('Escape');await page.waitForTimeout(200);await page.evaluate(()=>{for(let i=0;i<2;i++)document.getElementById('reportDone')?.click()});await page.click('#quit');await hear('night-service')
     await page.click('#play');await go(12);await skipIn();await hear('rear-view');assert.equal((await page.evaluate(()=>starts())).at(-1)[1],.1)
     await page.keyboard.press('p');await page.click('#quit');await hear('night-service')
     console.log('Rear View at Alderwick: start, loop, volume, pause, result and a fresh start passed')
   }),visit(async({page,hear,go,skipIn})=>{
     await go(13);await skipIn();await hear('night-rate');await page.evaluate(()=>finishMatch(false));await hear();await page.evaluate(()=>closeShot());await hear('defeat')
     await page.keyboard.press('Escape');await page.waitForTimeout(200);await page.evaluate(()=>{for(let i=0;i<2;i++)document.getElementById('reportDone')?.click()});await page.click('#quit');await hear('night-service')
     // Every other level keeps its own sounds and no music.
     for(const stop of [1,11]){await page.click('#play');await hear('lobby');await go(stop);await skipIn();await page.waitForTimeout(700);await hear();await page.keyboard.press('p');await page.click('#quit');await hear('night-service')}
     await page.click('#play');await go(12);await skipIn();await hear('rear-view')
     for(const s of await page.evaluate(()=>seam())){assert.ok(s.lag===0&&s.match<.1,s.key+' does not repeat '+[s.lag,s.match]);console.log(s.key,'lag',s.lag,'error',s.match.toFixed(3),'jump',s.jump.toFixed(4),'largest step',s.step.toFixed(4));assert.ok(s.jump<=s.step,s.key+' clicks at the join '+s.jump)}
     console.log('Night Rate at Brent Cross, defeat, quiet team levels and both joins passed')
   })])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
