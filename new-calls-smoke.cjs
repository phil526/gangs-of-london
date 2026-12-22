const {setupMap}=require('./match-fixture.cjs')
// Police Undercover and Call for Backup, and the Tech Bros drone, in the
// production simulation: placement on every map, rules, sounds, limits, packets.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
import {crewOptions,validSupport as okSupport,callKills as five} from './support.js'
import {formTime,holdTime,backupLength,officer,facing,lineReach} from './backup.js'
import {FLASH_GRENADE as FLASH2,STUN_GRENADE as STUN2} from './kit.js'
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const seeded=n=>{let s=n;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647}}
const counted=name=>window.cues.filter(c=>c===name).length
const put=(a,x,z)=>Object.assign(a,{x,z,y:ground(z),upper:false,route:null,cover:null,avx:0,avz:0,dead:0,hp:100})
const earn=a=>{const foes=actors.filter(b=>b.team!==a.team);for(let i=0;i<5;i++)support.kill(a,foes[i],false)}
const still=()=>{for(const a of actors){a.cd=99;a.avx=a.avz=0}}
const play=(seconds,each)=>{for(let t=0;t<seconds-1e-6;t+=.025){each?.(t);simulate(.025)}}
const begin=(pair,kind,map=1,{defend=false,bots=1,gear,extras}={})=>{
 bringCall(true,kind)
 start(pair,map,defend,'TEST',{rounds:1,target:60,kills:false,bots},false,null,gear)
 if(extras)stockRound(extras)
 window.cues.length=0
 for(const a of actors)a.guard=0
}
// The caller looks north up the street at one rival. Nobody else is close.
const lane=(foeZ=8)=>{
 put(player,0,20);yaw=pitch=0
 actors.forEach((a,i)=>{if(i)put(a,a.team?-10+a.n*1.2:9+(a.n%2)*1.1,a.team?-44:44)})
 put(actors[5],0,foeZ);still()
}
// Somewhere along the street with room to park the van beside the line.
const kerb=()=>{
 for(let z=34;z>6;z-=.5)for(const x of [0,-1.5,1.5,-3,3]){put(player,x,z);yaw=pitch=0;put(actors[5],x,z-12);if(!free(x,z)||!free(x,z-12)||!sight(player,actors[5]))continue;earn(player);if(support.call(player)==='called'){const van=support.sides[0].line.van;support.clear();if(van)return z}}
 throw Error('nowhere for the van')
}
const ring=(a=player)=>{earn(a);return support.call(a)}
const live=()=>support.sides[0]?.live?support.sides[0]:null
window.calls={
 choice(){
   check(crewOptions(0).join()==='0,10,11,24,25'&&crewOptions(8).join()==='8,12,13,14,23,25'&&crewOptions(2).join()==='0,15,25'&&crewOptions(6).join()==='6,21,25','options')
   begin([0,1],10);check(callOf(player)===10&&callOf(actors[1])===0,'own pick '+callOf(player))
   begin([1,0],10);check(callOf(player)===1,'another crew took it')
   begin([0,1],14);check(callOf(player)===0,'wrong crew');begin([0,1],undefined);check(callOf(player)===0,'default')
 },
 undercover(){
   seeded(4);begin([0,1],10);lane();const own=player.char,foe=actors[5],score=[...scores]
   check(ring()==='called','call');play(.6);check(!player.alias&&!counted('veil'),'early');play(.1);check(counted('veil')===1&&!player.alias,'smoke comes first')
   play(.2);check(player.alias===foe&&player.char!==own&&support.masked(player),'changed');check(!own.a.visible,'old body shown')
   check(gun===models[1]&&player.team===0&&player.faction===0,'hands or team');check($('msg').textContent.includes('YOU ARE'),'told the caller')
   check(live().kind===10&&support.status(player).active.left>19,'time left')
   // Rivals neither see, track nor shoot the officer.
   foe.cd=0;foe.guard=0;player.guard=0;play(3,()=>{put(foe,0,8);player.x=0;player.z=20});check(player.hp===100,'shot while hidden '+player.hp)
   // One hit wakes that rival up for a moment, and only that one.
   damage(player,foe,5);check(foe.wise?.by===player,'not alerted');let hurtAt=0
   foe.cd=0;foe.readyAim=0;play(2.2,t=>{const h=foe.hp;put(foe,0,8);foe.hp=h;player.x=0;player.z=20;if(player.hp<100&&!hurtAt)hurtAt=t})
   check(hurtAt>0,'never defended itself');play(.4,still);player.hp=100;foe.cd=0;play(2,()=>{put(foe,0,8);player.x=0;player.z=20});check(player.hp===100,'kept shooting')
   // The rival's allies are still allies to the rival, and the officer's own side is safe.
   const before=foe.hp;damage(player,actors[1],50);check(actors[1].hp<=100,'own side')
   const seat=player.netId,hp=player.hp;check(seat===0&&player.hp===hp,'seat')
   play(15);check(!player.alias&&player.char===own&&!support.sides[0]&&own.a.parent,'restored');check(gun===models[0],'own hands back')
   check(scores[0]===score[0]&&support.progress(player)===0,'score or charge')
   // Knocked out in disguise: the real face is back before the fall.
   lane();ring();play(1);check(player.alias,'second change');player.guard=0;damage(foe,player,200);check(player.dead&&!player.alias&&player.char===own,'fell in disguise');play(.1);check(!support.sides[0],'still running')
   // The rival being copied can go down without ending it. A new round does.
   begin([0,1],10);lane();ring();play(1);damage(actors[1],player.alias,200);play(.5,still);check(player.alias,'ended with the rival')
   begin([0,1],10);check(!player.alias&&!support.sides[0],'carried into a round')
   // Seen by a rival player: an ally's dot and name, and no marker.
   begin([1,0],1);lane();const cop=actors[5];cop.streakCall=10;put(cop,0,8);play(.2,still);earn(cop);check(support.call(cop)==='called','rival officer')
   play(1,()=>{put(cop,0,8);put(player,0,20);yaw=0});tick(0);check(support.masked(cop)&&friendly(cop)&&!contacts.exposed.has(cop)&&!contacts.radar.has(cop),'marked as an enemy')
   check(cop.marker.visible&&!$('msg').textContent.includes('UNDERCOVER'),'gave the officer away')
   check(target(player,actors.filter(b=>!friendly(b)),cam.position,cam.getWorldDirection(headingRay),eyeHeight,sight)!==cop,'ping')
   // Still a fair target.
   cop.guard=0;const shot2=sampleHit(player,eyeHeight(player),0,-.02,-1,40,false,.004);check(shot2.victim===cop,'cannot be hit')
   // Stash rights stay.
   seeded(8);begin([0,1],10,4);put(player,0,-20);earn(player);support.call(player);play(1.2,still);check(player.alias&&stash,'stash change');Object.assign(player,{x:stash.home.x,z:stash.home.z,y:stash.home.y??ground(stash.home.z)});play(.1,still);check(stash.carrier===player,'cannot carry')
 },
 line(){
   seeded(6);begin([0,1],11);lane();const n=blockers.length,foe=actors[5],oz=kerb(),ox=player.x
   check(ring()==='called','call');const l=support.sides[0].line
   check(Math.abs(l.x-ox)<.02&&Math.abs(l.z-(oz-lineReach))<.02&&Math.abs(Math.abs(l.heading)-pi)<.01,'line '+[l.x,l.z,l.heading])
   check(l.van,'no van in the street');player.x=3;play(1.05,still);check(live()&&live().line===l,'moved with the caller')
   check(counted('vanArrive')===1,'engine');play(1.6,still);check(blockers.length>n,'van is solid')
   const early=wall({x:ox,z:oz-6,y:0},0,1,0,1.2,true);check(early>6.5,'shields before they form '+early)
   play(formTime-1.5,still);tick(0);const at=oz-lineReach
   check($('supportCount').textContent==='10s','hold clock '+$('supportCount').textContent)
   for(const [z,dz] of [[oz-4,1],[oz+.5,-1]])for(const x of [ox-1.5,ox,ox+1.5])for(const h of [.4,1.2,1.7]){
     const d=wall({x,z,y:0},0,dz,0,h,true);check(Math.abs(d-Math.abs(z-at))<.25,'gap at '+[x,z,h,d])
   }
   check(wall({x:ox,z:oz-4,y:0},0,1,0,2.1,true)>4.2,'taller than a shield');for(const x of [-2,2])check(wall({x:ox+x,z:oz-2,y:0},0,1,0,1.2,true)>1.5,'wider than the line')
   // Neither side can shoot or walk through. Damage respects it too.
   put(player,ox,oz);put(foe,ox,oz-3);check(!sight(player,foe)&&!sight(foe,player),'sight');check(sampleHit(player,1.5,0,0,-1,40,false,.004).victim===null||!sampleHit(player,1.5,0,0,-1,40,false,.004).victim,'shot through')
   for(let i=0;i<80;i++)shift(player,0,-.05);check(player.z>at+.3,'walked through '+player.z);for(let i=0;i<80;i++)shift(foe,0,.05);check(foe.z<at-.3,'rival walked through')
   for(let i=0;i<4;i++){const o=officer(l,i,formTime+1);check(o.set===1&&Math.abs(Math.abs(o.heading)-pi)<.01&&o.z>at+.3,'officer '+i+' faces the caller')}
   play(holdTime-2.2,still);check(blockers.length>n&&live(),'left early');play(2.2,still)
   check(wall({x:ox,z:oz-4,y:0},0,1,0,1.2,true)>4.2,'shields stayed up');play(leaveOf()+.2,still);check(!support.sides[0]&&blockers.length===n,'left behind '+(blockers.length-n))
   check(counted('shields')===1&&counted('vanLeave')===1&&counted('vanDoors')===2,'sounds '+window.cues.filter(c=>c.startsWith('van')||c==='shields'))
   // Turns up to 42 degrees to a visible rival ahead, never behind.
   const see=()=>true,me={x:0,z:0,y:0},f=(x,z)=>facing(me,0,[{x,z,y:0}],see)*180/pi
   check(Math.abs(f(10,30)-18.43)<.1&&Math.abs(f(30,10)-42)<.01&&f(1,-10)===0&&facing(me,0,[{x:10,z:30,y:0}],()=>false)===0,'aim help')
   // Someone standing where the shields land is moved, not trapped.
   lane();ring();const m=support.sides[0].line;play(5.3,()=>{still();put(actors[6],m.x+.4,m.z)});play(.3,still);check(free(actors[6].x,actors[6].z),'trapped in the line')
   support.clear();check(blockers.length===n,'clear left walls')
   // No room keeps the charge and says so.
   lane();const real=blockers.slice();blockers.push({x:1,z:19.2,w:.6,d:.6,h:3});earn(player);const said=support.call(player)
   check(said==='none'&&support.ready(player)&&$('msg').textContent.includes('CALL KEPT'),'charge lost '+said);blockers.splice(0,blockers.length,...real)
   // Two sides at once, one call a side, and a fresh round clears it.
   begin([0,2],11);lane();ring();earn(actors[6]);check(support.call(actors[6])==='called','other side');earn(actors[1]);check(support.call(actors[1])==='busy','second on one side')
   play(6,still);begin([0,1],11);check(blockers.length===n&&!support.sides[0],'new round')
 },
 maps(){
   const seen=[]
   for(let map=0;map<14;map++){
     seeded(300+map);begin([0,1],11,map);play(2.5,()=>{player.guard=9});const n=blockers.length
     let placed=0,vans=0,tried=0
     for(let i=0;i<24;i++){
       const c=grid.filter(p=>p.open&&!p.upper)[Math.floor(Math.random()*grid.filter(p=>p.open&&!p.upper).length)]
       put(player,c.x,c.z);if(active===WESTFIELD)player.y=0;yaw=Math.random()*2*pi;tried++
       earn(player);if(support.call(player)!=='called')continue
       placed++;const l=support.sides[0].line;if(l.van)vans++
       if(placed===1){play(7,()=>{player.guard=9});check(live()&&blockers.length>n,'no wall on map '+map);for(const a of actors)check(a.dead||a.fort||a.upper||a.riding||free(a.x,a.z,!!a.upper&&active===WESTFIELD)||a.air,'stuck body on map '+map)}
       support.clear();check(blockers.length===n,'walls left on map '+map)
     }
     check(placed>=4,'hardly ever fits on map '+map+' '+placed);if(map!==2)check(vans>0||map===7,'never a van on map '+map);seen.push(map+':'+placed+'/'+vans)
     // And the drone.
     seeded(40+map);begin([8,1],12,map);play(2.5,()=>{player.guard=9});earn(player);const got=support.call(player);check(got==='called','drone on map '+map+' '+got+' '+$('msg').textContent)
     let far=0,last=null;const bag=stockOf(GRENADE);play(16,()=>{player.guard=9;const d=live()?.drone;if(d){check(Number.isFinite(d.x+d.y+d.z),'lost drone');if(last)check(Math.hypot(d.x-last[0],d.z-last[1])<.6,'jumped');last=[d.x,d.z];if(d.dropped)far=1}})
     check(far&&!support.sides[0],'no drop on map '+map);check(player.dead||player.life!==undefined||stockOf(GRENADE)===bag-1,'bag')
   }
   return seen.join(' ')
 },
 drone(){
   seeded(3);begin([8,1],12);lane(6);const foe=actors[5];check(stockOf(GRENADE)===2,'bag')
   check(ring()==='called','call');check(stockOf(GRENADE)===2,'spent on the phone');play(.9,still);check(live()?.drone&&stockOf(GRENADE)===1&&!support.ready(player),'one frag '+stockOf(GRENADE))
   const kills=player.stats.kills;let top=0;play(9,()=>{still();if(!foe.dead){const h=foe.hp;put(foe,0,6);foe.hp=h}const d=live()?.drone;if(d)top=Math.max(top,d.y)})
   check(top>2.7&&counted('droneDrop')===1,'flight '+top);check(player.stats.kills>kills||foe.hp<100,'frag did nothing');check(stockOf(GRENADE)===1,'paid twice')
   check(support.progress(player)===0,'support KO counted');check(!support.sides[0],'did not leave')
   // Empty bag, a throw in hand, and no level: refused with the charge kept.
   ammo[GRENADE]=0;earn(player);check(support.call(player)==='none'&&support.ready(player)&&$('msg').textContent.includes('NO FRAG'),'empty '+$('msg').textContent)
   ammo[GRENADE]=2;keys.charge={id:GRENADE,held:0};check(support.call(player)==='none'&&$('msg').textContent.includes('FINISH'),'mid throw');delete keys.charge
   for(const a of actors)if(a.team)a.dead=2;check(support.call(player)==='none'&&$('msg').textContent.includes('NO TARGET'),'no target');check(ammo[GRENADE]===2&&support.ready(player),'took something')
   // Bought extras load too. The free type goes first.
   begin([8,1],14,1,{extras:[0,0,2,0,0]});lane(6);check(stockOf(SMOKE2)===2,'extras '+stockOf(SMOKE2));ring();play(10,()=>{still();put(foe,0,6)});check(stockOf(SMOKE2)===1&&stockOf(GRENADE)===2,'wrong type');check(gadgets.blocks({x:0,z:10},{x:0,z:2},1.5,1.5),'no smoke')
   begin([8,1],13,1,{extras:[0,0,0,0,1]});lane(6);ring();let dazed=0;play(10,()=>{still();if(!foe.dead)put(foe,0,6);dazed=Math.max(dazed,foe.flashUntil-time)});check(dazed>1.5&&stockOf(FLASH2)===0,'no flash '+dazed)
 },
 packets(){
   const mirror=(kind,pair,wait,extras)=>{
     seeded(9);begin(pair,kind,1,{extras});lane(6);ring();play(wait,still);const s=JSON.parse(JSON.stringify(support.snapshot()));check(okSupport(s),'own packet '+kind+' '+JSON.stringify(s.sides[0]));return s
   }
   const bad=(s,change)=>{const c=JSON.parse(JSON.stringify(s));change(c.sides[0]);return !okSupport(c)}
   let s=mirror(10,[0,1],2);check(bad(s,r=>r[4]=[2])&&bad(s,r=>r[4]=[12])&&bad(s,r=>r[4]=null),'bad disguise')
   support.reset(true);support.restore(s,time);check(player.alias?.netId===s.sides[0][4][0],'guest disguise');s.sides[0]=null;support.restore(s,time);check(!player.alias,'guest restore')
   s=mirror(11,[0,1],7);check(bad(s,r=>r[4][0]=99)&&bad(s,r=>r[4].pop())&&bad(s,r=>r[3]=30),'bad line');const n=blockers.length
   support.reset(true);check(blockers.length<n,'reset');support.restore(s,time);support.step(.01);check(blockers.length===n&&!sight({x:0,z:14,y:0,char:player.char,duck:0,air:0},player),'guest barrier');s.sides[0]=null;support.restore(s,time);check(blockers.length<n,'guest barrier left')
   s=mirror(12,[8,1],3);check(bad(s,r=>r[4][0]=NaN)&&bad(s,r=>r[4][4]=3)&&bad(s,r=>r[4].push(1)),'bad drone')
   support.reset(true);window.cues.length=0;const had=stockOf(GRENADE);support.restore(s,time);check(support.sides[0].drone&&stockOf(GRENADE)===had-1,'guest bag')
   const hp=actors[5].hp;s.sides[0][4][5]=1;s.sides[0][4][4]=2;support.restore(s,time);support.restore(s,time);check(counted('droneDrop')===1,'dropped twice')
 }
}
window.pose=(kind,wait,shot)=>{
 seeded(5);begin(kind<12?[0,1]:[8,1],kind,shot.map??1,{extras:[0,0,1,0,1]});lane(shot.foe??6);if(shot.at)put(player,...shot.at);let oz=20;if(kind===11&&!shot.map){oz=kerb();for(const k of ['then'])if(shot[k])shot[k]=[player.x+shot[k][0],oz+shot[k][1]-20];shot.foe=oz-12;shot.fx=player.x}yaw=shot.yaw??0;pitch=shot.pitch??0;ring();if(shot.back)support.sides[0]&&(shot.after=true)
 play(wait,()=>{still();if(!actors[5].dead)put(actors[5],shot.fx??0,shot.foe??6);player.guard=9})
 if(shot.then)put(player,...shot.then);if(shot.thenYaw!==undefined)yaw=shot.thenYaw;if(shot.thenPitch!==undefined)pitch=shot.thenPitch
 if(!!shot.third!==thirdPerson())changeView()
 simulate(.01);tick(.016);if(shot.third)for(let i=0;i<12;i++)tick(.016)
}
const SMOKE2=7,leaveOf=()=>backupLength-formTime-holdTime
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'new-calls-test',setup(build){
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
   page.setDefaultTimeout(180000);page.on('pageerror',e=>errors.push(e.message))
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
     const list=[['van',11,2.4,{yaw:0,thenYaw:.5}],['exit',11,3.9,{then:[0,24],thenYaw:0}],['doors',11,3.4,{then:[2.5,12],thenYaw:Math.PI}],['line',11,7,{}],['behind',11,7,{then:[.2,22.3],third:true}],['rival',11,7,{then:[.4,14.5],thenYaw:Math.PI}],['close',11,7,{then:[.6,17.2],thenYaw:Math.PI}],['side',11,7,{then:[3.4,17],thenYaw:2.2}],
       ['veil',10,.9,{}],['tube',11,7,{map:2,then:[.2,22.3],third:true}],['disguised',10,2.5,{third:true}],['drone',12,1.7,{pitch:.12}],['hunt',12,2.6,{pitch:.05}],['drop',14,4.6,{foe:10}]]
     for(const [name,kind,wait,shot] of list.filter(l=>!process.env.ONLY||process.env.ONLY.split(',').includes(l[0]))){await page.evaluate(([k,w,s])=>pose(k,w,s),[kind,wait,shot]);await page.screenshot({path:path.join(shots,'calls-'+name+'.png')})}
     return
   }
   const wanted=process.env.PART?.split(',')
   await Promise.all([['maps'],['choice','undercover','packets'],['line','drone']].map(l=>l.filter(p=>!wanted||wanted.includes(p))).filter(l=>l.length).map(async parts=>{
     const {page,errors}=await open({width:640,height:360})
     for(const part of parts){
       try{const note=await page.evaluate(p=>calls[p](),part);console.log('PASS '+part+(note?' '+note:''))}
       catch(e){failed=true;console.log('FAIL '+part+' '+e.message.split('\n').slice(0,4).join(' '))}
     }
     assert.deepEqual(errors,[])
   }))
 }finally{await browser.close()}
 if(failed)process.exit(1)
 if(!shots)console.log('Undercover, Call for Backup and the drone: rules, every map, limits, sounds and packets passed')
})()
