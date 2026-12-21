const {setupMap}=require('./match-fixture.cjs')
// Off the Lead with its real recordings and the real mixer: the whistle, the
// release, both barks, the snarl, the bite and one line from the gang.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
window.release=(faction,rival,side=0,{voices=100,captions=true}={})=>{
 start([faction,rival],1,false,'BRIXTON')
 settings.voices=voices;settings.captions=captions;syncAudio()
 for(const a of actors){a.cd=99;a.guard=0}
 window.played.length=0;window.captions=new Set()
 const caller=side?actors[5]:player,foe=side?player:actors[5]
 for(let i=0;i<5;i++)support.kill(caller,actors[(side?0:5)+i],false)
 if(support.call(caller)!=='called')throw Error('not called')
 for(let i=0;i<900&&support.sides[side];i++){
   for(const a of actors){a.cd=99;a.guard=9;a.hp=100;if(a.team!==caller.team&&a!==foe)Object.assign(a,{x:12,z:-50})}
   Object.assign(player,{x:0,z:20});Object.assign(actors[5],{x:0,z:side?28:8});foe.guard=0
   simulate(.02)
   const box=document.getElementById('banter');if(!box.hidden)window.captions.add(box.innerText.replace(/\\s+/g,' ').trim())
 }
 const names=window.played.map(nameOf),count=k=>names.filter(n=>n===k).length
 return {captions:[...window.captions],lines:names.filter(n=>/^v\\d/.test(n)),
   ...Object.fromEntries(['dog-call','dog-loose','dog-bark0','dog-bark1','dog-snarl','dog-bite','match-phone'].map(k=>[k,count(k)]))}
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'dog-audio-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[\\/]audio\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+`
       window.nameOf=b=>[...buffers].find(([,v])=>v===b)?.[0]
       window.decoded=()=>[...buffers.keys()].filter(k=>k.startsWith('dog-')||/^v\\d/.test(k)).length`}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace(/^requestAnimationFrame\(frame\)$/m,'')}))
   }
 }]})).outputFiles[0].text
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']})
 try{
   const page=await browser.newPage({viewport:{width:640,height:360}}),errors=[]
   page.setDefaultTimeout(120000)
   page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
   await page.addInitScript(()=>{
     HTMLElement.prototype.requestPointerLock=()=>{}
     window.played=[]
     const original=AudioBufferSourceNode.prototype.start
     AudioBufferSourceNode.prototype.start=function(...args){window.played.push(this.buffer);return original.apply(this,args)}
   })
   await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'}))
   await page.goto('http://localhost:3000/index.html')
   await page.click('#play')
   await setupMap(page,0,1)
   await page.locator('.stop').nth(1).click()
   await page.click('#depart');await page.click('#deploy')
   await page.waitForSelector('#hud:not([hidden])')
   await page.waitForFunction(()=>decoded()===60)

   const check=(r,name,line,text)=>{
     assert.equal(r['dog-call'],1,name+' whistle '+JSON.stringify(r));assert.equal(r['dog-loose'],1,name+' release')
     assert.equal(r['match-phone'],0,name+' old dial tone')
     assert.ok(r['dog-bark0']>=2&&r['dog-bark1']>=2,name+' barks '+JSON.stringify(r))
     assert.ok(r['dog-bark0']<=9&&r['dog-bark1']<=9,name+' barks too often '+JSON.stringify(r))
     assert.ok(r['dog-snarl']&&r['dog-bite'],name+' attack')
     assert.equal(r.lines.filter(k=>k===line).length,1,name+' line '+r.lines)
     assert.ok(r.captions.some(c=>c.includes(text)),name+' caption '+r.captions)
   }
   // Each crew takes its two lines in turn, whichever side it is on.
   check(await page.evaluate(()=>release(1,0)),'Roadmen','v1-dogs0','Dogs are out, fam!')
   check(await page.evaluate(()=>release(4,0)),'Travellers','v4-dogs0','Go on, lads! Fetch!')
   check(await page.evaluate(()=>release(0,1,1)),'Rival Roadmen','v1-dogs1','Off the lead, bruv!')
   check(await page.evaluate(()=>release(0,4,1)),'Rival Travellers','v4-dogs1','Mind your ankles, boys!')
   check(await page.evaluate(()=>release(1,0)),'Roadmen again','v1-dogs0','Dogs are out, fam!')
   // Voices off, captions off: the dogs still bark and nobody speaks.
   const quiet=await page.evaluate(()=>release(1,0,0,{voices:0,captions:false}))
   assert.ok(quiet['dog-bark0']&&!quiet.lines.some(k=>k.includes('dogs')),'muted voices')
   assert.deepEqual(errors,[])
   console.log('Whistle, release, barks, snarl, bite, gang lines, captions and voice settings passed')
 }finally{await browser.close()}
})()
