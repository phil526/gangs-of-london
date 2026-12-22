const {setupMap}=require('./match-fixture.cjs')
// Ten-player Deathmatch on Alderwick Estate and Brent Cross, in the production
// simulation: line-up, scoring, returns, floors, killstreaks, results, packets.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
import {validSnapshot as okPacket} from './match-sync.js'
import {factions as crews} from './factions.js'
import {ranked as order} from './solo.js'
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const seeded=n=>{let s=n;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647}}
const play=(seconds,each)=>{for(let t=0;t<seconds-1e-6;t+=.025){each?.(t);simulate(.025);if(matchOver())return t}return seconds}
const begin=(map,{kind,target=30,bots=1,pair=[0,1],gear}={})=>{
 bringCall(true,kind);start(pair,map,false,map===14?'ALDERWICK ESTATE':'BRENT CROSS GALLERIA',{rounds:3,target,kills:false,bots},false,null,gear);window.cues.length=0;check(series.target===30&&series.rounds===1,'the goal is always 30');series.target=target
}
const still=()=>{for(const a of actors){a.cd=99;a.avx=a.avz=0}}
const at=(a,[x,z,y])=>Object.assign(a,{x,z,y,upper:y,route:null,avx:0,avz:0,dead:0,hp:100,guard:0})
const pads=()=>maps[active].tower.pads
const down=(a,b)=>{b.guard=0;b.hp=100;damage(a,b,300)}
window.dm={
 corners(){
   // The gap between an open door, the wall and a sofa. Routes used to go through the wall there.
   begin(14);let longest=0
   for(const s of [-1,1])for(const y of [3.6,7.2])for(const [from,to] of [[[s*14.07,s*7.86,y],[s*13,s*2,y]],[[s*13,s*2,y],[s*14.07,s*7.86,y]],[[s*14.07,s*7.86,y],[s*19.15,s*3.15,y]]]){
     const a={x:from[0],z:from[1],y:from[2],upper:from[2]},b={x:to[0],z:to[1],y:to[2],upper:to[2]};let steps=0
     check(place.free(a.x,a.z,a.y),'the gap has gone '+from)
     while(Math.hypot(a.x-b.x,a.z-b.z)>.3&&steps++<600){const r=place.path(a,b),d=Math.max(.05,Math.hypot(r.x-a.x,r.z-a.z));place.move(a,(r.x-a.x)/d*Math.min(d,.1),(r.z-a.z)/d*Math.min(d,.1))}
     check(steps<600,'cannot walk from '+from+' to '+to+', left at '+[a.x,a.z,a.y].map(n=>n.toFixed(2)));longest=Math.max(longest,steps*.1)
   }
   return 'longest walk '+longest.toFixed(0)+' m'
 },
 lineup(){
   for(const map of [14,15]){
     seeded(3);begin(map);check(actors.length===10&&actors[0]===player&&scores.length===10,'seats')
     check(new Set(actors.map(a=>a.team)).size===10&&player.team===0,'teams '+actors.map(a=>a.team));check(new Set(actors.map(a=>a.faction)).size===10,'crews');check(new Set(actors.map(a=>a.netId)).size===10,'ids')
     check(series.rounds===1&&series.target===30,'one round');check(!stash&&!friendly(actors[1]),'someone is on my side')
     for(const a of actors)check(place.free(a.x,a.z,a.y)&&Math.abs(place.under(a.x,a.z,a.y)-a.y)<.03,'start inside something')
     let gap=99;for(const a of actors)for(const b of actors)if(a!==b)gap=Math.min(gap,Math.hypot(a.x-b.x,a.z-b.z)+2.4*Math.abs(a.y-b.y));check(gap>5,'starts too close '+gap)
     check(actors.slice(1).every(a=>!a.marker.visible),'a teammate marker');check($('board').textContent.includes('YOU')&&$('board').textContent.includes('BEST RIVAL'),'board')
     check($('scoreTeams').querySelectorAll('tbody tr').length===10,'table rows')
   }
 },
 matches(){
   const notes=[]
   for(const map of [14,15])for(const bots of [1,3]){
     seeded(map*10+bots);begin(map,{bots,target:bots>1?18:30});const floors=new Set(),moved=actors.map(()=>0),last=actors.map(a=>({x:a.x,z:a.z})),stuck=actors.map(()=>0);let climbs=0,worst=0
     const spent=play(1500,()=>{
       player.guard=9
       actors.forEach((a,i)=>{
         if(a.dead){last[i]=null;return}
         check(Number.isFinite(a.x+a.y+a.z),'lost '+i);check(Math.abs(a.x)<=24&&Math.abs(a.z)<=maps[active].tower.data.depth,'left the stage')
         const y=place.under(a.x,a.z,a.y,.1);check(y!==null&&Math.abs(y-a.y)<.12,'off the floor '+[a.x,a.z,a.y,y])
         floors.add(Math.round(a.y/maps[active].tower.data.level))
         if(last[i]){const d=Math.hypot(a.x-last[i].x,a.z-last[i].z);moved[i]+=d;stuck[i]=d<.002?stuck[i]+.025:0;worst=Math.max(worst,i?stuck[i]:0)}
         last[i]={x:a.x,z:a.z}
       })
     })
     const kills=actors.reduce((n,a)=>n+a.stats.kills,0),outs=actors.reduce((n,a)=>n+a.stats.deaths,0)
     check(matchOver()&&clock===240&&scores.filter(n=>n>=series.target).length===1&&Math.max(...scores)===series.target,'one winner '+scores);check(kills>25&&kills===outs,'too quiet on '+map+' '+kills+' '+outs);check(actors.every(a=>scores[a.team]===a.stats.kills),'score is not the KO count')
     check(floors.size===3,'floors used '+[...floors]);check(moved.slice(1).every(d=>d>120),'someone hardly moved '+moved.map(Math.round));check(worst<14,'stuck for '+worst.toFixed(1))
     check(actors.filter(a=>a.stats.kills).length>=7,'only a few can fight')
     notes.push(map+'/'+bots+': first to '+series.target+', '+kills+' KOs in '+Math.round(spent)+'s, longest pause '+worst.toFixed(1)+'s')
   }
   return notes.join('  ')
 },
 returns(){
   for(const map of [14,15]){
     seeded(map);begin(map);play(2);let seen=0,count=0,used=new Set()
     for(let round=0;round<30;round++){
       const a=actors[1+round%9],killer=actors[1+(round+4)%9];down(killer,a);check(Math.abs(a.dead-2.6)<.001,'respawn time '+a.dead)
       const b=actors[1+(round+2)%9];down(killer,b);const where={x:a.x,z:a.z,y:a.y};play(2.7,()=>{still();player.guard=9})
       check(!a.dead&&!b.dead,'not back');for(const q of [a,b]){count++;used.add(q.x.toFixed(0)+','+q.z.toFixed(0)+','+q.y.toFixed(0));if(actors.some(o=>o!==q&&!o.dead&&sight(o,q)))seen++}
       check(Math.hypot(a.x-b.x,a.z-b.z)+Math.abs(a.y-b.y)>1.4,'two in one place');check(Math.hypot(a.x-where.x,a.z-where.z)+2*Math.abs(a.y-where.y)>1,'back where they fell')
     }
     check(used.size>=14,'same few places '+used.size);check(seen/count<.42,'in plain sight '+seen+'/'+count)
   }
 },
 floors(){
   begin(14);still();const A=actors[1],B=actors[2]
   // Straight up through a floor: no sight, no shot, no blast.
   const p=pads().find(p=>p[2]===0&&place.surfaces(p[0],p[1]).some(h=>Math.abs(h-3.6)<.1)&&place.free(p[0],p[1],3.6));check(p,'no stacked place')
   at(A,p);at(B,[p[0],p[1],3.6]);check(!sight(A,B)&&!sight(B,A),'sees through a floor')
   check(wall(A,.0001,0,900,1.6,true)<.01,'shoots through a floor');const hp=B.hp;gadgets.release(GRENADE,{x:A.x+.6,y:1.2,z:A.z},actors[3],false);for(let i=0;i<30;i++)gadgets.advance(time+=.02,.02,actors);check(B.hp===hp&&A.hp<100,'blast through a floor '+A.hp+' '+B.hp)
   // Railings stop feet, not bullets.
   const rail=maps[14].tower.data.solids.find(s=>s[8]==='steel'||s[6]==='Metal'&&s[5]<1.2&&s[4]>8&&s[2]>3);check(rail,'no railing')
   for(const map of [14,15]){begin(map);still();at(player,pads().find(p=>p[2]>3));const y=player.y
     for(let k=0;k<16;k++){const s=pads().find(p=>p[2]>3);at(player,s);for(let i=0;i<260;i++)shift(player,.09*Math.sin(k*pi/8),.09*Math.cos(k*pi/8));check(player.y>-.01&&place.under(player.x,player.z,player.y,.1)!==null,'fell off')}}
   // Up a flight of stairs with the stick, smoothly.
   begin(15);still();const r=maps[15].tower.data.ramps[0];at(player,[r[0],r[2]+Math.sign(r[2]-r[3])*.6,r[4]]);yaw=0;let top=player.y,jump=0
   for(let i=0;i<200;i++){const was=player.y;shift(player,0,Math.sign(r[3]-r[2])*.05);jump=Math.max(jump,Math.abs(player.y-was));top=Math.max(top,player.y)}
   check(top>=r[5]-.05&&jump<.2,'stairs '+top+' '+jump)
   // Escalators: west lanes go north and up, east lanes south and down. Nobody in the air or on another floor is carried.
   for(const r of maps[15].tower.data.ramps.filter(r=>r[6]==='escalator')){
     const mid=(r[2]+r[3])/2,h=(r[4]+r[5])/2,A=actors[1]
     for(const side of [-1,1]){
       at(A,[r[0]+side,mid,h]);let n=0;while(place.ride(A,.05,blockers)&&n<400)n++;const end=side<0?r[5]:r[4]
       check(Math.abs(A.y-end)<.05&&Math.abs(n*.05-Math.abs(r[2]-r[3])/2/.82)<.4,'escalator '+side+' '+A.y+' '+n)
       at(player,[r[0]+side,mid,h]);altitude=0;shift(player,0,0,.5);check(Math.abs(player.z-mid-side*.41)<.03,'carried '+(player.z-mid));at(player,[r[0]+side,mid,h]);altitude=.5;shift(player,0,0,.5);check(player.z===mid,'carried in the air');altitude=0
     }
     at(A,[r[0]-1,mid,h]);const below=place.under(r[0]-1,mid,.1,.1);if(below===0){A.y=A.upper=0;check(place.ride(A,.5,blockers)===0&&A.z===mid,'carried on the floor below')}
   }
 },
 calls(){
   // Every killstreak targets nine rivals and never its caller.
   for(const [pair,kind,map] of [[[0,1],0,14],[[1,0],1,14],[[6,0],6,14],[[8,0],8,15],[[0,1],10,14],[[0,1],11,15],[[8,0],12,14],[[8,0],14,15],[[1,0],1,15],[[0,1],0,15]]){
     seeded(kind*7+map);begin(map,{pair,kind});stockRound([0,0,2,0,2]);play(1);let got='none'
     for(const p of [...pads()].filter(p=>p[2]<1)){at(player,p);for(const turn of [0,1.57,3.14,4.71]){yaw=turn;for(let i=0;i<5;i++)support.kill(player,actors[1+i],false);got=support.call(player);if(got==='called')break}if(got==='called')break}
     check(got==='called','call '+kind+' on '+map+' '+got+' '+$('msg').textContent);let live=0,hurt=false,ko=0
     // A second player can have a call of their own at the same time.
     const other=actors.find(a=>a!==player&&support.eligible(a)&&!a.dead);for(let i=0;i<5;i++)support.kill(other,player,false);const second=support.call(other)
     play(22,()=>{if(support.sides[0]?.live)live+=.025;player.guard=0;const h=player.hp;for(const a of actors)if(a!==player){a.cd=99}if(player.hp<h)hurt=true;ko=player.stats.kills})
     check(live>1.5,'never live '+kind);check(!support.sides[0],'left running '+kind);check(!player.alias&&!blockers.some(b=>b.police),'left behind '+kind)
     check(support.progress(player)===0||support.ready(player)===false,'support KO counted '+kind);check(okPacketFor(),'packet after '+kind)
   }
   // Seen from outside: a disguised officer is nobody's target.
   begin(14,{pair:[0,1],kind:10});play(.5);for(let i=0;i<5;i++)support.kill(player,actors[1+i],false);support.call(player);play(1);check(player.alias&&actors.slice(1).every(a=>fooled(a,player)),'disguise in a free-for-all')
 },
 ending(){
   // First to the target wins alone. Ties at the top are a draw.
   seeded(5);begin(14,{target:5});play(.5);for(let i=0;i<4;i++){down(player,actors[1+i])}
   tick(.01);check(!matchOver()&&$('pScore').textContent==='4'&&$('rScore').textContent==='0','board '+$('pScore').textContent);down(player,actors[5]);check(matchOver()&&scores[0]===5,'no winner');window.done=null
   tick(.02);check($('closingTitle').textContent==='VICTORY'&&$('closingScore').textContent.includes('5 – 0'),'title '+$('closingScore').textContent)
   begin(14,{target:5});play(.5);for(let i=0;i<5;i++)down(actors[3],actors[4+i%4]);tick(.02);check($('closingTitle').textContent==='DEFEAT'&&$('closingScore').textContent.includes('0 – 5'),'loss')
   // Level at 29 long after four minutes. One more KO ends it, and nothing after that counts.
   for(const [preset,winner] of [[5,0],[100,2],[30,7]]){
     begin(15,{target:preset});series.target=30;play(.5);time=412;scores[0]=scores[actors[2].team]=scores[actors[7].team]=29;for(const a of [player,actors[2],actors[7]])a.stats.kills=29
     tick(.01);check(!matchOver(),'ended on the clock');check($('time').textContent==='30'&&$('rule').textContent==='GOAL'&&$('matchWarning').textContent.includes('MATCH POINT')&&!/SECOND|MINUTE/.test($('matchWarning').textContent),'board at 29 '+$('matchWarning').textContent)
     check(okPacketFor(),'packet after four minutes')
     const last=actors[winner];down(last,actors[4]);down(actors[winner?0:2],actors[5]);check(matchOver()&&scores.filter(n=>n===30).length===1&&last.stats.kills===30&&order(actors)[0]===last,'one winner '+scores)
     tick(.02);check($('closingTitle').textContent===(winner?'DEFEAT':'VICTORY'),'result '+$('closingTitle').textContent)
   }
   // Kill Cam names the person who did it.
   for(const map of [14,15]){
     for(let i=map===14?1:5;i<=(map===14?5:9);i++){begin(map);play(1.5);const by=actors[i],spot=pads().find(p=>p[2]>3);still();at(player,spot);play(.2,still);down(by,player);play(3.2,still);tick(.001)
     check(!$('killcam').hidden&&$('killerName').textContent===crews[by.faction].names[by.n]&&$('killerCrew').textContent===crews[by.faction].name,'kill cam '+$('killerName').textContent)
     play(4,still);check(!player.dead&&$('killcam').hidden,'still out')}
   }
   // No assists, no crew skulls, and outs never lose points.
   begin(15);play(.5);const foe=actors[4];foe.guard=0;damage(player,foe,40);damage(actors[2],foe,80);check(scores[actors[2].team]===1&&scores[0]===0,'shared a KO');check(!fallen.size,'crew skull')
   let top=0;scores[0]=27;tick(.01);check($('matchWarning').textContent.includes('YOU')&&$('matchWarning').textContent.includes('3 TO WIN'),'warning '+$('matchWarning').textContent)
 }
}
const okPacketFor=()=>{
 const world=Array(10);for(const a of actors)world[a.netId]=a
 const people=world.map(a=>[a.x,a.y,a.z,0,a.duck||0,0,+a.upper,0,a.hp,a.dead,Math.max(0,a.guard),a.stunUntil,a.life,0,0,0,a.stats.kills,a.stats.deaths,a.stats.streak,a.stats.best])
 return okPacket(JSON.parse(JSON.stringify({time,clock,scores,people,events:[],support:support.snapshot()})))
}
window.view=(map,spot,turn,tilt=0,third=false,quiet=true)=>{
 if(active!==map||!player)begin(map);still();if(spot)at(player,spot);yaw=turn;pitch=tilt;if(third!==thirdPerson())changeView();for(let i=0;i<(third?14:3);i++){if(quiet)still();player.guard=9;simulate(.016)}if(spot){player.x=spot[0];player.z=spot[1]}tick(.001)
}
`
module.exports={fixture}
if(require.main!==module)return
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'deathmatch-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[\\/]audio\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace('radius=12,rate=1}={}){\n','radius=12,rate=1}={}){\n (window.cues??=[]).push(name)\n')}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace(/^requestAnimationFrame\(frame\)$/m,'')}))
   }
 }]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 let failed=false
 try{
   const wanted=process.env.PART?.split(',')
   await Promise.all([['matches'],['lineup','returns','floors'],['calls','ending','corners']].map(l=>l.filter(p=>!wanted||wanted.includes(p))).filter(l=>l.length).map(async parts=>{
     const page=await browser.newPage({viewport:{width:640,height:360}}),errors=[]
     page.setDefaultTimeout(240000);page.on('pageerror',e=>errors.push(e.stack.slice(0,400)))
     await page.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{};window.cues=[];localStorage.setItem('gangs-of-london.xp.v1','210000')})
     await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}))
     await page.goto('http://localhost:3000/index.html');await page.click('#play');await setupMap(page,0,1)
     await page.locator('.stop').nth(1).click();await page.click('#depart');await page.click('#deploy');await page.waitForSelector('#hud:not([hidden])')
     for(const part of parts){
       try{const note=await page.evaluate(p=>dm[p](),part);console.log('PASS '+part+(note?' '+note:''))}
       catch(e){failed=true;console.log('FAIL '+part+' '+e.message.split('\n').slice(0,5).join(' '))}
     }
     if(errors.length){failed=true;console.log(errors.slice(0,3).join('\n'))}
   }))
 }finally{await browser.close()}
 if(failed)process.exit(1)
 console.log('Ten-player Deathmatch: line-up, four full matches, returns, floors, killstreaks and results passed')
})()
