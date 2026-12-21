const {setupMap}=require('./match-fixture.cjs')
// E Block's Two Up on every map, in the production simulation: arrival,
// driving, shots, credit, shared health, limits, sounds and the panels.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
import {bikeHealth,shotDamage as uzi,validBike,bikes} from './two-up.js'
import {GRENADE as FRAG,STUN_GRENADE as STUN,FLASH_GRENADE as FLASH} from './kit.js'
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const seeded=n=>{let s=n;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647}}
const counted=name=>window.cues.filter(c=>c===name).length
const bike=()=>support.sides[0]?.bike||support.sides[1]?.bike
const put=(a,x,z)=>Object.assign(a,{x,z,y:ground(z),upper:false,route:null,cover:null,avx:0,avz:0})
const earn=a=>{const foes=actors.filter(b=>b.team!==a.team);for(let i=0;i<5;i++)support.kill(a,foes[i],false)}
// Hold everyone still and unarmed, so only the bike acts.
const still=()=>{for(const a of actors){a.cd=99;a.avx=a.avz=0}}
const begin=(pair,map=1,defend=false,bots=1)=>{
 start(pair,map,defend,'TEST',{rounds:1,target:30,kills:false,bots});window.cues.length=0
 for(const a of actors)a.guard=0
}
const play=(seconds,each)=>{for(let t=0;t<seconds-1e-6;t+=.025){each?.();simulate(.025)}}
const line=()=>{
 put(player,0,20);actors.forEach((a,i)=>{if(i)put(a,(a.n-2)*1.7,a.team?-14:44)});still()
}
const ride=(pair=[6,1],map=1)=>{begin(pair,map);line();earn(player);check(support.call(player)==='called','call');play(1,line);check(bike(),'no bike');return bike()}
window.twoUp={
 maps(){
   for(let map=0;map<10;map++){
     seeded(700+map);begin([6,1],map);play(3,()=>{player.guard=9});earn(player)
     check(support.call(player)==='called','call on map '+map)
     let shots=0,travel=0,stuck=0,last=null,live=0
     play(11.5,()=>{
       player.guard=9;const b=bike()
       if(!b)return
       live+=.025
       check(free(b.x,b.z,b.upper)&&Number.isFinite(b.x+b.z+b.heading+b.aim),'bike in a wall on map '+map)
       if(last){const go=dist(b,last);check(go<.5,'jumped on map '+map+' '+go);travel+=go;if(go<.003&&!b.stopping)stuck+=.025}
       last={x:b.x,z:b.z};shots=b.shots
     })
     check(live>3&&live<10.1,'ride length on map '+map+' '+live);check(!bike(),'left behind on map '+map)
     check(travel>12,'barely moved on map '+map+' '+travel);check(stuck<1.6,'stuck on map '+map+' '+stuck)
     check(shots>=7,'no shots on map '+map+' '+shots);check(support.progress(player)===0,'support KO counted')
   }
 },
 fight(){
   seeded(5);const b=ride();check(b.hp===450&&bikeHealth===450&&uzi===21,'numbers')
   check(counted('dispatch')===1&&counted('bikeStart')===1,'arrival sounds '+window.cues)
   tick(0);check($('supportName').textContent==='TWO UP'&&!$('supportBike').hidden&&$('rivalBike').hidden,'own panel')
   const before=player.stats.kills,score=scores[0];let gap=9,then=0,shots=b.shots,fired=[],moving=0
   play(9.4,()=>{
     for(const a of actors)if(a!==player&&!a.dead){const h=a.hp;put(a,(a.n-2)*1.7,a.team?-14:44);a.hp=h}
     put(player,0,20);still();const c=bike()
     if(c&&c.shots>shots){fired.push(time);if(c.speed)moving++;shots=c.shots}
   })
   for(let i=1;i<fired.length;i++)gap=Math.min(gap,fired[i]-fired[i-1])
   check(fired.length>=14&&gap>=.099,'fire rate '+fired.length+' '+gap);check(!moving,'fired while moving')
   check(player.stats.kills>before&&scores[0]>score,'caller credit');check(support.progress(player)===0&&!support.ready(player),'charge from support')
   check(actors.slice(1,5).every(a=>a.hp===100),'friendly hit')
   play(1.4,still);check(!support.sides[0]&&!support.hounds.length&&!counted('bikeCut'),'timeout')
 },
 health(){
   seeded(9);let b=ride();const foe=actors[5]
   damage(player,b,50);check(sampleHit({x:b.x,z:b.z+5,y:0},1,0,0,-1,20,false,.004,0,player).victim!==b,'own side can hit it')
   // One line through the front wheel, both riders and the rear wheel counts once.
   b.hp=450;b.heading=0;b.speed=0
   const shot=(h,dx,limit=20)=>sampleHit({x:b.x+(dx||0),z:b.z+6,y:b.y,upper:false},b.y+h,0,0,-1,limit,false,0,0,foe)
   for(const h of [.32,.8,1.2,1.65])check(shot(h).victim===b,'missed at '+h)
   check(shot(2.2).victim!==b&&shot(1,.8).victim!==b,'hit the air');check(!shot(1).headshot,'headshot on a bike')
   const hit=shot(1.2);damage(foe,hit.victim,30);check(b.hp===420&&counted('bikeClank')===1,'one hit '+b.hp)
   damage(foe,b,12.6);check(b.hp===407,'rounded')
   gadgets.clear()
   for(const kind of [STUN,FLASH]){
     put(foe,b.x+4,b.z);gadgets.activate(kind,actors,Math.PI/2,-.6,time,foe);const hp=b.hp
     for(let i=0;i<70;i++){const p={x:b.x,z:b.z};gadgets.advance(time+=.02,.02,actors);Object.assign(b,p)}
     check(b.hp===hp&&!b.stunUntil,'stopped by a stun or flash')
   }
   const hp=b.hp;put(foe,b.x+2.4,b.z);gadgets.activate(FRAG,actors,Math.PI/2,-.9,time,foe)
   for(let i=0;i<70;i++)gadgets.advance(time+=.02,.02,actors)
   check(b.hp<hp&&b.hp>=hp-112,'blast '+b.hp+' '+hp)
   const progress=support.progress(foe),kills=foe.stats.kills
   damage(foe,b,900);tick(.02)
   check(!support.sides[0]&&!support.hounds.length&&counted('bikeCut')===1,'wreck')
   check(foe.stats.kills===kills&&support.progress(foe)===progress,'a wreck is not a KO')
 },
 limits(){
   // A rival bike: warning, time and a health bar only with a clear view.
   seeded(3);begin([1,6]);line();earn(actors[5]);check(support.call(actors[5])==='called','rival call')
   play(1,line);const b=bike();check(b&&b.team===1,'rival bike')
   put(player,b.x,b.z+6);yaw=0;tick(0);check(!$('rivalBike').hidden&&!$('rivalHealth').hidden&&$('rivalBike').textContent.includes('ENEMY BIKE'),'warning')
   put(player,b.x,b.z+40);tick(0);check(!$('rivalBike').hidden&&$('rivalHealth').hidden,'health seen from afar')
   // Both sides can call at once. A second call on one side waits.
   earn(player);check(support.call(player)==='called','other side blocked')
   earn(actors[6]);check(support.call(actors[6])==='busy'&&support.ready(actors[6]),'duplicate spent')
   play(1.2,still);check(support.sides[0].live&&support.sides[1].live,'both live')
   support.clear();check(!support.hounds.length,'cleanup')
   // No safe lane keeps the charge.
   begin([6,1]);line();earn(player);const real=blockers.slice();support.call(player)
   blockers.push({x:0,z:0,w:80,d:140,h:3});play(1.1,still);blockers.splice(0,blockers.length,...real)
   check(!support.sides[0]&&support.ready(player),'charge lost with no room');check($('msg').textContent.includes('CALL KEPT'),'message')
   // Dying mid-call keeps it too, and a new round starts clean.
   support.call(player);play(.3,still);player.guard=0;damage(actors[5],player,200);play(.1,still)
   check(!support.sides[0]&&support.ready(player),'cut off')
   ride();begin([6,1]);check(!support.sides[0]&&!support.hounds.length,'new round')
   // Stash Run and the winning KO.
   seeded(12);begin([6,1],1,true);line();earn(player);support.call(player);play(1.2,line);check(bike(),'Stash call')
   const c=ride();scores[0]=series.target-1;c.owner=player
   damage(player,actors[5],200,undefined,undefined,false,0,true);tick(.02);check(matchOver()&&scores[0]===series.target,'winning KO')
   check(!support.sides[0],'bike after the final KO')
   // Very Hard bots earn and call their own.
   seeded(21);begin([1,6],1,false,3);earn(actors[7]);let called=false
   play(6,()=>{player.guard=9;called||=!!support.sides[1]});check(called,'bot call')
 },
 packets(){
   const b=ride(),all=support.snapshot(),row=all.sides[0][4]
   check(validBike(row)&&row.length===12,'packet '+row)
   for(const bad of [null,[],row.slice(1),row.map(()=>NaN),row.map((v,i)=>i===4?451:v),row.map((v,i)=>i===0?99:v),row.map((v,i)=>i===9?12:v),row.map((v,i)=>i===8?1e3:v)])
     check(!validBike(bad),'bad packet accepted '+bad)
 }
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'two-up-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[\\/]audio\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace('radius=12,rate=1}={}){\n','radius=12,rate=1}={}){\n (window.cues??=[]).push(name)\n')}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace(/^requestAnimationFrame\(frame\)$/m,'')}))
   }
 }]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 let failed=false
 try{
   await Promise.all([['maps'],['fight','health','limits','packets']].map(async parts=>{
     const page=await browser.newPage({viewport:{width:640,height:360}}),errors=[]
     page.setDefaultTimeout(120000);page.on('pageerror',e=>errors.push(e.message))
     await page.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{};window.cues=[]})
     await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}))
     await page.goto('http://localhost:3000/index.html');await page.click('#play');await setupMap(page,6,1)
     await page.locator('.stop').nth(1).click();await page.click('#depart');await page.click('#deploy')
     await page.waitForSelector('#hud:not([hidden])')
     for(const part of parts){
       try{await page.evaluate(p=>twoUp[p](),part);console.log('PASS '+part)}
       catch(e){failed=true;console.log('FAIL '+part+' '+e.message.split('\n').slice(0,3).join(' '))}
     }
     assert.deepEqual(errors,[])
   }))
 }finally{await browser.close()}
 if(failed)process.exit(1)
 console.log('Two Up riding, shots, credit, shared health, limits and packets passed')
})()
