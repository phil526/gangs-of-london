const {setupMap}=require('./match-fixture.cjs')
// The eleven crew jobs in the production simulation: rules, limits, every map,
// guest packets and the bounty payout. PART picks parts, SNAPSHOTS takes pictures.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
import {crewOptions,validSupport as okSupport,calls as callList} from './support.js'
import {boxHit as boxed,gapTo as gapOf} from './crew-jobs.js'
import {payMatch as paying} from './progression.js'
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const seeded=n=>{let s=n;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647}}
const counted=name=>window.cues.filter(c=>c===name).length
const put=(a,x,z)=>Object.assign(a,{x,z,y:ground(z),upper:false,route:null,cover:null,avx:0,avz:0,dead:0,hp:100})
const earn=a=>{const foes=actors.filter(b=>b.team!==a.team);for(let i=0;i<5;i++)support.kill(a,foes[i],false)}
const still=()=>{for(const a of actors){a.cd=99;a.avx=a.avz=0}}
const play=(seconds,each,dt=.025)=>{for(let t=0;t<seconds-1e-6;t+=dt){each?.(t);simulate(dt)}}
const crewFor={15:2,16:9,17:1,18:3,19:4,20:5,21:6,22:7,23:8,24:0,25:2}
const begin=(kind,map=1,{defend=false,bots=1,mode}={})=>{
 const crew=crewFor[kind];bringCall(true,kind)
 start([crew,crew===1?2:1],map,defend,'TEST',{rounds:1,target:60,kills:false,bots},false,null)
 window.cues.length=0
 for(const a of actors)a.guard=0
}
const lane=(foeZ=8)=>{
 put(player,0,20);yaw=pitch=0
 actors.forEach((a,i)=>{if(i)put(a,a.team?-10+a.n*1.2:9+(a.n%2)*1.1,a.team?-44:44)})
 put(actors[5],0,foeZ);still()
}
const ring=(a=player)=>{earn(a);return support.call(a)}
const live=(team=0)=>support.sides[team]?.live?support.sides[team]:null
const go=(kind,foeZ=8,wait=1)=>{seeded(11+kind);begin(kind);lane(foeZ);const got=ring();check(got==='called',kind+' not called: '+got+' '+$('msg').textContent);play(wait,still);check(live()?.kind===kind,kind+' did not start '+$('msg').textContent);return live()}
const hold=(foe,x,z)=>{const h=foe.hp;put(foe,x,z);foe.hp=h}
const fireAt=(from,b,high=b.mid)=>{const dx=b.x-from.x,dz=b.z-from.z,r=Math.hypot(dx,dz);return sampleHit(from,eyeHeight(from),dx/r,(b.y+high-eyeHeight(from))/r,dz/r,60,false,.004,0,from)}
window.jobs={
 choice(){
   const want=['0,10,11,24,25','1,17,25','0,15,25','8,18,25','1,19,25','0,20,25','6,21,25','8,22,25','8,12,13,14,23,25','8,16,25']
   want.forEach((w,i)=>check(crewOptions(i).join()===w,'options '+i+' '+crewOptions(i)))
   begin(15);check(callOf(player)===15,'pick');bringCall(true,16);start([2,1],1,false,'TEST',{rounds:1,target:60,kills:false,bots:1},false,null);check(callOf(player)===0,'another crew took it')
   // Bots use the new ones as well as the old.
   skill={...skill,tactics:true};const used=new Set();for(let i=0;i<60&&used.size<3;i++){seeded(900+i*77);support.clear();const b=actors[1];lane();put(b,2,22);earn(b);play(.1,still);for(let k=0;k<60&&!support.sides[0];k++)simulate(.1);if(support.sides[0])used.add(support.sides[0].kind)}
   check(used.has(0)&&used.has(15)&&used.has(25),'bots only used '+[...used])
 },
 getaway(){
   let s=go(15),b=s.bike;const foe=actors[5];check(b.form.car&&b.hp===600,'no car');check(counted('bikeStart')===1,'engine')
   let hurt=0,far=0,last={x:b.x,z:b.z};play(7.6,()=>{still();hurt=Math.max(hurt,100-foe.hp);if(foe.hp<40)foe.hp=100;hold(foe,0,8);player.guard=9;far+=Math.hypot(b.x-last.x,b.z-last.z);last={x:b.x,z:b.z}})
   check(hurt>0&&far>12,'harmless or parked '+[hurt,far]);play(1.5,still);check(!support.sides[0],'stayed')
   // Shots land on the bodywork and stop there. Enough of them end it.
   s=go(15);b=s.bike;const f=actors[5];hold(f,b.x+Math.cos(b.heading)*6,b.z-Math.sin(b.heading)*6);const h=fireAt(f,b,.8);check(h.victim===b,'bullet missed the car');damage(f,b,599);check(live(),'early');damage(f,b,2);play(.1,still);check(!support.sides[0],'wreck drove on')
   check(support.progress(player)===0,'charge')
 },
 sound(){
   const n0=(begin(16),blockers.length),s=go(16,12),b=s.job.bodies[0],foe=actors[5],pal=actors[1]
   check(blockers.length>n0,'not solid');const c=Math.sin(b.heading),d=Math.cos(b.heading)
   hold(foe,b.x-c*3,b.z-d*3);hold(pal,b.x+c*2.2,b.z+d*2.2);play(1.4,()=>{still();hold(foe,b.x-c*3,b.z-d*3)})
   check(foe.shakeUntil>time&&!(pal.shakeUntil>time),'pulse '+[foe.shakeUntil-time,pal.shakeUntil]);hold(foe,b.x-c*13,b.z-d*13);play(2.6,()=>{still();hold(foe,b.x-c*13,b.z-d*13)});check(!(foe.shakeUntil>time),'reached 13 m')
   check(!sight({...foe,x:b.x-c*2,z:b.z-d*2,char:player.char},{...player,x:b.x+c*2,z:b.z+d*2}),'seen through')
   put(player,9,40);hold(foe,b.x-c*4,b.z-d*4);check(fireAt(foe,b).victim===b,'cannot be shot');damage(foe,b,301);play(.1,still);check(!support.sides[0]&&blockers.length===n0&&counted('smash')===1,'left something behind')
   go(16,12);play(14.2,still);check(!support.sides[0]&&blockers.length===n0,'did not end')
   // A rival set spoils the player's aim, gently, and then lets go.
   begin(16);lane();const y=yaw;player.shakeUntil=time+1;let most=0;play(1.2,()=>{still();most=Math.max(most,Math.abs(yaw-y))});check(most>.01&&Math.abs(yaw-y)<.12,'sway '+[most,yaw-y])
 },
 ride(){
   const s=go(17,14,.1+.96),foe=actors[5];foe.frags=1;ammo[GRENADE]=1;const had=stockOf(GRENADE)
   check(s.job.bodies.length===3,'three riders');let shaken=0;play(8,()=>{still();hold(foe,0,8);shaken=Math.max(shaken,foe.shakeUntil-time||0)})
   check(s.job.taken.has(foe)&&foe.frags===0&&shaken>.5,'never robbed '+[s.job.taken.size,foe.frags]);check(stockOf(GRENADE)===had+1,'not delivered '+stockOf(GRENADE))
   check(foe.hp===100,'riders hurt someone');play(2,still);check(!support.sides[0],'stayed')
   const t=go(17),f=actors[5];damage(f,t.job.bodies[0],91);play(.05,still);check(live()&&t.job.bodies[0].hp===0,'one down ends all');for(const b of t.job.bodies)if(b.hp>0)damage(f,b,95);play(.05,still);check(!support.sides[0],'empty call')
   // The player can be robbed once, and only of what is really there.
   begin(15);lane();const them=actors[5];them.streakCall=17;ammo[GRENADE]=2;const all=supplyTypes.reduce((n,i)=>n+stockOf(i),0);put(them,0,6);earn(them)
   support.sides[1]=null;const got=support.call(them,17);play(9,()=>{still();player.hp=100;put(player,0,20)});const now=supplyTypes.reduce((n,i)=>n+stockOf(i),0);check(got!=='called'||now===all-1,'bag '+[got,all,now])
 },
 dark(){
   go(18);check(support.dimmed(1)&&!support.dimmed(0),'side');check(counted('blackout')===1,'sound');tick(.016);play(10.2,still);check(!support.sides[0]&&!support.dimmed(1),'stayed dark')
 },
 tow(){
   const n0=(begin(19),blockers.length),s=go(19,2,2.4),b=s.job.bodies[0],n=blockers.length;check(n>n0,'not solid');check(b.kind===19&&b.w===5,'shape')
   const c=Math.sin(b.heading),d=Math.cos(b.heading),near=wall({x:b.x-c*4,z:b.z-d*4,y:0},c,d,0,1.2,true);check(near<4,'open middle '+near)
   for(const y of [.4,1.2,1.7])check(wall({x:b.x-c*4,z:b.z-d*4,y:0},c,d,0,y,true)<4.2,'hole at '+y)
   // There is always a way round on foot.
   let me={x:b.x-c*3.2,z:b.z-d*3.2,y:0,upper:false},goal={x:b.x+c*3.6,z:b.z+d*3.6,y:0,upper:false};check(free(me.x,me.z)&&free(goal.x,goal.z),'ends');for(let i=0;i<60&&Math.hypot(me.x-goal.x,me.z-goal.z)>.5;i++){const p=path(me,goal);const r=Math.hypot(p.x-me.x,p.z-me.z)||1,go=Math.min(r,.5);me={...me,x:me.x+(p.x-me.x)/r*go,z:me.z+(p.z-me.z)/r*go}};check(Math.hypot(me.x-goal.x,me.z-goal.z)<=.5,'boxed in')
   const f=actors[5];hold(f,b.x+c*5,b.z+d*5);damage(f,b,100);check(b.hp===875,'bullets '+b.hp)
   play(16.9,still);check(live(),'left early');play(2.2,still);check(!support.sides[0]&&blockers.length===n0,'stayed')
   // Three frags clear it.
   const t=go(19,2,2.4),v=t.job.bodies[0];for(let i=0;i<3;i++){check(v.hp>0,'too weak at '+i);damage(actors[5],v,112*v.blast)};play(.05,still);check(!support.sides[0]&&blockers.length===n0,'survived three frags')
 },
 boom(){
   const n0=(begin(20),blockers.length),s=go(20,6),b=s.job.bodies[0],foe=actors[5];let seen=0,dark=0;play(6,()=>{still();hold(foe,0,6);if(support.spot(foe))seen++;else dark++});check(seen>20&&dark>20,'drops '+[seen,dark]);check(counted('bass')>=3,'bass')
   hold(foe,b.x,b.z-24);play(2.4,()=>{still();hold(foe,b.x,b.z-24)});check(!support.spot(foe),'too far');hold(foe,b.x+5,b.z-3);damage(foe,b,401);play(.05,still);check(!support.sides[0]&&blockers.length===n0,'wreck stayed')
 },
 cleaner(){
   seeded(5);begin(21);lane(4);const [,,,,,foe,other]=actors;put(other,0,-12);other.stats.kills=9;foe.stats.kills=2;check(ring()==='called','call');play(1.1,still);const s=live(),b=s.job.bodies[0];check(s.job.target===other,'wrong mark')
   let hits=[],was=100;play(16,t=>{still();hold(other,0,-12);hold(foe,-9,-40);if(other.hp<was)hits.push([t,was-other.hp]);was=other.hp});check(hits.length>1,'never got there '+[b.x,b.z,hits.length]);check(hits[0][0]>1.5,'too quick '+hits[0]);for(let i=1;i<hits.length;i++)check(hits[i][0]-hits[i-1][0]>1,'too fast');check(counted('step')>4&&counted('silenced')>=hits.length,'quiet as a mouse')
   // Turns on whoever shoots at it, then falls.
   begin(21);lane(4);const f=actors[5];ring();play(1.1,still);const c=live().job.bodies[0];damage(f,c,50);check(c.angry===f&&c.hp===170,'grudge');damage(f,c,171);play(.05,still);check(!support.sides[0],'walked on')
 },
 safe(){
   const s=go(22),b=s.job.bodies[0],p=b.variant?{x:b.x,z:b.z}:{x:b.x+Math.sin(b.heading)*1.3,z:b.z+Math.cos(b.heading)*1.3},spot=b.variant?{x:b.x+Math.sin(b.heading)*1.4,z:b.z+Math.cos(b.heading)*1.4}:p
   check(free(spot.x,spot.z),'cannot stand there');s.job.stocked.clear();put(player,spot.x,spot.z);player.hp=20;ammo[GRENADE]=0;ammo[SW9]=1;if(slot===SW9)rounds=1;play(.7,()=>{still();put(player,spot.x,spot.z);player.hp=20});play(2,()=>{still();const h=player.hp;put(player,spot.x,spot.z);player.hp=h})
   check(player.hp>55&&player.hp<66,'heals '+player.hp);check(stockOf(GRENADE)===2&&stockOf(SW9)===30,'restock '+[stockOf(GRENADE),stockOf(SW9)]);ammo[GRENADE]=0;play(1,()=>{still();put(player,spot.x,spot.z)});check(stockOf(GRENADE)===0,'twice')
   const foe=actors[5];put(foe,spot.x,spot.z);foe.hp=20;play(1,()=>{still();hold(foe,spot.x,spot.z)});check(foe.hp<=31,'healed a rival '+foe.hp);put(player,0,20);player.hp=20;play(1,still);if(Math.hypot(player.x-b.x,player.z-b.z)>4)check(player.hp===20,'healed from afar')
 },
 hack(){
   go(23);check(support.hacked(1)&&!support.hacked(0),'side');play(.2,still);const list=support.fakes(1);check(list.length===6,'dots');const at=list.map(f=>[f.x,f.z]);play(4,still);check(list.filter((f,i)=>Math.hypot(f.x-at[i][0],f.z-at[i][1])>1).length>3,'standing still');for(const f of list)check(Number.isFinite(f.x+f.z),'lost')
   const them=actors[5];earn(them);check(support.call(them)==='called','rival');play(2,still);check(!support.sides[1]?.live,'not slowed');play(2.2,still);check(support.sides[1]?.live||!support.sides[1],'never came');play(6,still);check(!support.sides[0]&&!support.hacked(1),'stayed')
 },
 armed(){
   const s=go(24),[a,b]=s.job.bodies,z0=a.z,foe=actors[5];check(a&&b,'pair');put(foe,a.x,a.z-6);check(fireAt(foe,a).victim===undefined,'shield does nothing')
   const r=fireAt(foe,a).distance;const behind={...foe,x:a.x,z:a.z+4,char:foe.char};check(fireAt({...behind,team:1},a).victim===a,'back is safe');play(4,()=>{still();hold(foe,20,-44)});check(z0-a.z>4,'did not advance '+(z0-a.z))
   // A bot's shot stops at the shield too.
   check(support.screen(Object.assign(foe,{x:a.x,z:a.z-5}),1.4,0,0,1,20),'bots shoot through');damage(foe,a,251);play(.05,still);check(live(),'one down');damage(foe,b,251);play(.05,still);check(!support.sides[0],'both down')
 },
 bounty(){
   let s=go(25);const foe=actors[5];check(bounties===0,'start');const mark=s.job.target;check(mark.team===1,'own side');damage(player,mark,500);play(.1,still);check(s.job.won===player&&bounties===1,'not paid '+bounties);play(1.2,still);check(!support.sides[0],'stayed')
   // Survived: the marked side gets it, so nothing here.
   lane();ring();play(1,still);s=live();check(s,'second');play(20.2,()=>{still();for(const a of actors)a.guard=9});check(s.job.won===s.job.target&&bounties===1,'survivor '+bounties);play(1.2,still);check(!support.sides[0],'stayed 2')
   // The player can be the one marked, and there is a limit.
   for(let i=0;i<3;i++){claimBounty(player,true)};check(bounties===2,'limit '+bounties)
   check(paying([3,1],0,300).bounty===300&&paying([3,1],0,900).bounty===0,'payout')
   check(paying([3,1],0,150).total===paying([3,1],0,0).total+150,'sum')
 },
 packets(){
   const bad=(s,change)=>{const c=JSON.parse(JSON.stringify(s));change(c.sides[0]);return !okSupport(c)},sizes=[]
   for(let kind=15;kind<=25;kind++){
     go(kind,8,2.6);const s=JSON.parse(JSON.stringify(support.snapshot()));sizes.push(kind+':'+JSON.stringify(s.sides[0]).length);check(okSupport(s),'own packet '+kind+' '+JSON.stringify(s.sides[0]))
     check(bad(s,r=>r[4]=null)&&bad(s,r=>r[4]=[])&&bad(s,r=>r[3]=99),'bad '+kind)
     if(s.sides[0][4]?.[0]?.length)check(bad(s,r=>r[4][0][0]=[1,2])&&bad(s,r=>r[4][0].push(r[4][0][0]))&&(!r8(s)||bad(s,r=>r[4][0][0][4]=99999)&&bad(s,r=>r[4][0][0][0]=NaN)),'bad body '+kind)
     const n=blockers.length;support.reset(true);const clean=blockers.length;window.cues.length=0;support.restore(s,time);check(live()?.kind===kind,'guest '+kind)
     for(let i=0;i<20;i++)support.step(.025);tick(.016);check(blockers.length===n,'guest walls '+kind+' '+[blockers.length,n])
     s.sides[0]=null;support.restore(s,time);tick(.016);check(blockers.length===clean&&!support.sides[0],'guest left something '+kind)
   }
   return sizes.join(' ')
 },
 // Every job on a range of maps with everyone playing.
 maps(from,to){
   const notes=[]
   for(let map=from;map<to;map++){
     const row=[]
     for(let kind=15;kind<=25;kind++){
       seeded(500+map*20+kind);begin(kind,map,{bots:2});play(2.5,()=>{player.guard=9},.05);const n=blockers.length
       let placed=0,went='';const spots=grid.filter(p=>p.open)
       for(let i=0;i<10&&(placed<1||i<4);i++){
         const c=spots[Math.floor(Math.random()*spots.length)];if(player.dead)play(6,null,.05)
         Object.assign(player,{x:c.x,z:c.z,upper:c.upper??false,air:0,riding:false});player.y=typeof c.upper==='number'?c.upper:c.y??ground(c.z,c.upper);yaw=Math.random()*2*pi;player.guard=9
         support.clear();earn(player);if(support.call(player)!=='called')continue
         play(1.05,()=>{player.guard=9},.05);if(!live())continue
         placed++;if(placed>1){support.clear();check(blockers.length===n,'walls on map '+map+' job '+kind);continue}
         const thing=live();went=(thing.bike?thing.bike.form.car?'c':'m':thing.job.bodies[0]?.variant??'')+'';let most=0
         play(callList[kind].length+.6,()=>{player.guard=9;for(const b of [thing.bike,...thing.job?.bodies||[]])if(b?.hp>0){check(Number.isFinite(b.x+b.y+b.z+b.heading),'lost body map '+map+' job '+kind);most=Math.max(most,Math.abs(b.x),Math.abs(b.z))}},.05)
         check(support.sides[0]!==thing,'never ended map '+map+' job '+kind);check(most<70,'left the map '+most)
         support.clear();check(blockers.length===n,'walls left on map '+map+' job '+kind+' '+(blockers.length-n))
         for(const a of actors)check(a.dead||a.fort||a.riding||a.air||a.chute>0||free(a.x,a.z,a.upper)||a.upper,'stuck on map '+map+' job '+kind+' '+[a.x,a.z])
       }
       check(placed>0,'never fits on map '+map+' job '+kind+' '+$('msg').textContent);row.push(kind-15+went)
     }
     notes.push(map+'['+row.join(' ')+']')
   }
   return notes.join(' ')
 }
}
const r8=s=>s.sides[0][4][0][0]?.length===8
window.pose=(kind,wait,shot)=>{
 seeded(shot.seed??5);if(shot.rival){bringCall(true,1);start([crewFor[kind]===1?2:1,crewFor[kind]],shot.map??1,false,'TEST',{rounds:1,target:60,kills:false,bots:1},false,null)}else begin(kind,shot.map??1);lane(shot.foe??8);if(shot.at)put(player,...shot.at);yaw=shot.yaw??0;pitch=shot.pitch??0
 const caller=shot.rival?actors[5]:player
 if(shot.rival)caller.streakCall=kind
 earn(caller);const got=support.call(caller,shot.rival?kind:undefined)
 play(wait,()=>{still();if(!actors[5].dead){const h=actors[5].hp;put(actors[5],shot.fx??0,shot.foe??8);actors[5].hp=h}player.guard=9})
 const b=support.sides[shot.rival?1:0]?.job?.bodies.find(b=>b.hp>0)||support.sides[shot.rival?1:0]?.bike
 if(shot.look&&b){const [ox,oz]=shot.look,h=b.heading;put(player,b.x+ox*Math.cos(h)+oz*Math.sin(h),b.z-ox*Math.sin(h)+oz*Math.cos(h));yaw=Math.atan2(-(b.x-player.x),-(b.z-player.z));pitch=shot.pitch??-.08;yaw-=shot.aside??.33}
 if(shot.yaw2!==undefined)yaw=shot.yaw2
 if(!!shot.third!==thirdPerson())changeView()
 simulate(.01);tick(.016);if(shot.third)for(let i=0;i<12;i++)tick(.016)
 return got+' '+(b?[b.x,b.z,b.variant].map(n=>+(+n).toFixed(1)):'')+' '+$('msg').textContent.replace(/\\n/g,' / ')
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'crew-jobs-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[\\/]audio\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace('radius=12,rate=1}={}){\n','radius=12,rate=1}={}){\n (window.cues??=[]).push(name)\n')}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace(/^requestAnimationFrame\(frame\)$/m,'')}))
   }
 }]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}),shots=process.env.SNAPSHOTS
 let failed=false
 const open=async size=>{
   const page=await browser.newPage({viewport:size}),errors=[]
   page.setDefaultTimeout(300000);page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{};window.cues=[];localStorage.setItem('gangs-of-london.xp.v1','210000')})
   await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}))
   await page.goto('http://localhost:3000/index.html');await page.click('#play');await setupMap(page,0,1)
   await page.locator('.stop').nth(1).click();await page.click('#depart');await page.click('#deploy')
   await page.waitForSelector('#hud:not([hidden])')
   return {page,errors}
 }
 try{
   if(shots){
     const {page}=await open({width:1280,height:720})
     const list=[['getaway',15,2,{look:[4.5,3]}],['getaway-side',15,3,{look:[5,-1]}],['sound',16,2.45,{look:[2,5]}],['ride',17,1.4,{look:[2.2,3]}],['ride-close',17,1.8,{look:[1.6,1.8]}],
       ['dark-caller',18,2.5,{}],['dark-rival',18,3.5,{rival:true}],['dark-day',18,2.5,{map:0}],['tow',19,3.5,{look:[2,7]}],['tow-arrive',19,1.6,{look:[3,8]}],['sheets',19,3,{look:[1,5],map:2}],
       ['boom',20,3.4,{look:[3.5,-4.5]}],['boom-front',20,3.4,{look:[3,5]}],['trolley',20,3.4,{look:[.8,2.6],map:2}],['cleaner',21,2.6,{look:[.5,2.6]}],['safe',22,2.4,{look:[.7,4]}],['safe-close',22,2.4,{look:[0,2.2]}],['cart',22,2.4,{look:[1,3.4],map:4}],
       ['hack',23,3,{rival:true}],['armed',24,2,{look:[1.2,3.6]}],['armed-back',24,2,{look:[.6,-3]}],['bounty',25,2.4,{foe:13}]]
     for(const [name,kind,wait,shot] of list.filter(l=>!process.env.ONLY||process.env.ONLY.split(',').includes(l[0]))){
       try{console.log(name,await page.evaluate(([k,w,s])=>pose(k,w,s),[kind,wait,shot]));await page.screenshot({path:path.join(shots,'job-'+name+'.png')})}catch(e){console.log(name,'FAILED',e.message.split('\n')[0])}
     }
     return
   }
   const wanted=process.env.PART?.split(',')
   const lists=[['choice','getaway','sound','ride','dark','tow'],['boom','cleaner','safe','hack','armed','bounty','packets'],['maps:0:3','maps:3:5'],['maps:5:7','maps:7:10'],['maps:10:12','maps:12:14'],['maps:14:15'],['maps:15:16']]
   await Promise.all(lists.map(l=>l.filter(p=>!wanted||wanted.includes(p.split(':')[0])||wanted.includes(p))).filter(l=>l.length).map(async parts=>{
     const {page,errors}=await open({width:640,height:360})
     for(const part of parts){
       const [name,...args]=part.split(':'),began=Date.now()
       try{const note=await page.evaluate(([p,a])=>jobs[p](...a),[name,args.map(Number)]);console.log('PASS '+part+' '+((Date.now()-began)/1000).toFixed(0)+'s'+(note?' '+note:''))}
       catch(e){failed=true;console.log('FAIL '+part+' '+e.message.split('\n').slice(0,5).join(' '))}
     }
     assert.deepEqual(errors,[])
   }))
 }finally{await browser.close()}
 if(failed)process.exit(1)
 if(!shots)console.log('Eleven crew jobs: rules, every map, limits, payout and packets passed')
})()
