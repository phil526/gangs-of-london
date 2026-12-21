// Match endings, teammate markers, Stash cues, faction streaks, the Taser,
// flash and stun effects and Very Hard bots, using the production simulation.
// Only the test bundle gets a manual clock and a cue log.
const {chromium}=require('playwright'),fs=require('node:fs'),esbuild=require('esbuild')
const fixture=`
import {beamRadius,jamSeconds,callKills,validSupport} from './support.js'
import {holdSeconds,reducedHold} from './round-finish.js'
import {FLASH_RANGE,STUN_RANGE} from './tactical.js'
import {botWeapon as pickArm,botThrow as pickThrow} from './bot-kit.js'
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const near=(a,b,slack=.02)=>Math.abs(a-b)<=slack
const rules=(extra={})=>({rounds:1,target:30,kills:false,bots:1,...extra})
let results=[],settled1=[]
const begin=(match,map,defend=false,r=rules())=>{
 start(match,map,defend,'',r)
 results=[];settled1=[];window.cues=[]
 for(const a of actors){a.guard=0;a.cd=999}
}
const calm=()=>{for(const a of actors)a.cd=999}
const heard=name=>window.cues.filter(c=>c===name).length
const elapse=(seconds,dt=.05)=>{for(let t=0;t<seconds-1e-6;t+=dt){calm();tick(dt)}}
const wake=a=>{if(a.dead)spawn(a);a.guard=0;a.hp=100}
const ko=(a,b,...rest)=>{wake(b);damage(a,b,100,...rest)}
const alertText=()=>$('matchWarning').hidden?'':$('matchWarning').textContent
const place=(a,x,z)=>{a.x=x;a.z=z;a.y=ground(z);a.upper=false;a.route=null;a.char.a.position.set(x,a.y,z)}
const park=()=>actors.forEach((a,i)=>place(a,-10+(i%5)*2,a.team?-44:44))
const finishHold=()=>{for(let i=0;i<80&&closing;i++)tick(.05)}
window.flow={
 setup(){init((...a)=>results.push(a),(...a)=>settled1.push(a));Math.random=()=>.5},
 endings(){
   begin([1,8],1)
   scores=[27,27];clock=200;tick(.01)
   check(alertText().includes('BOTH SIDES')&&alertText().includes('3 TO WIN'),'27 each: '+alertText())
   check(heard('approach')===1,'approach cue')
   scores=[28,27];tick(.01);check(alertText().includes('YOUR TEAM')&&alertText().includes('2 TO WIN'),'28-27 '+alertText())
   elapse(1);scores=[29,29];tick(.01)
   check(alertText().includes('BOTH SIDES')&&alertText().includes('MATCH POINT'),'29 each: '+alertText())
   check(heard('point')===1&&heard('approach')===1,'match point cue '+window.cues)
   elapse(1);check(heard('point')===1,'cue repeated')
   const victim=actors[5];ko(player,victim)
   check(scores[0]===30&&matchOver(),'30-29')
   const kills=player.stats.kills
   tick(.016);const at=clock
   check(closing&&!results.length&&settled1.length===1&&settled1[0][0].join()==='30,29','settled once at the event')
   check($('closingTitle').textContent==='VICTORY'&&$('closingScore').textContent.includes('30 – 29'),'banner')
   check(getComputedStyle($('reticle')).display==='none','reticle during hold')
   const cd=actors[6].x,p=[player.x,player.z];keys.KeyW=1
   check(!skipFinish(),'accidental skip')
   let t=0;while(closing&&t<5){tick(.02);t+=.02}
   check(near(t,holdSeconds,.05),'hold length '+t)
   check(heard('win')===1,'sting')
   check(results.length===1&&results[0][0].join()==='30,29'&&settled1.length===1,'one result')
   check(clock===at&&player.stats.kills===kills&&actors[6].x===cd&&player.x===p[0],'match moved during hold')
   tick(.05);check(results.length===1,'finished twice')
   // The clock can end a match level, and a loss reads as one.
   for(const [score,title,cue] of [[[4,4],'DRAW','draw'],[[3,9],'DEFEAT','lose']]){
     begin([1,8],1);scores=score;clock=.02;tick(.05)
     check(closing&&$('closingTitle').textContent===title,'timeout '+title)
     finishHold();check(heard(cue)===1&&results[0][0].join()===score.join(),'timeout result')
   }
   // Every KO is worth one, even straight after a call is earned.
   begin([4,5],1);scores=[28,3];tick(.01)
   check(alertText().includes('2 TO WIN'),'two away '+alertText())
   ko(player,actors[5]);check(scores[0]===29&&!matchOver(),'one point for one KO');tick(.01);check(alertText().includes('MATCH POINT'),'match point '+alertText())
   ko(player,actors[6]);check(scores[0]===30&&matchOver(),'clinch')
   tick(.01);elapse(.4);check(skipFinish(),'skip');tick(.01);check(results.length===1,'skipped result')
   // Kills only. Short targets warn once near the end.
   begin([4,5],1,false,rules({kills:true,target:10}));scores=[7,1];tick(.01)
   check(!alertText(),'short target warned early '+alertText());scores=[8,1];tick(.01)
   check(alertText().includes('2 TO WIN')&&!alertText().includes('FINAL'),'kills only '+alertText())
   scores=[9,1];tick(.01);check(alertText().includes('FINAL KILL'),'final kill')
   // A series clinches early and settles each round once.
   begin([1,8],1,false,rules({rounds:3}));scores=[30,1];tick(.01)
   check(settled1[0][2]===false&&$('closingTitle').textContent==='ROUND WON','round banner')
   finishHold();check(results.length===1&&!results[0][6].complete,'round board')
   start([1,8],1,false,'',series,true);scores=[30,2];tick(.01)
   check(settled1.length===2&&settled1[1][2]===true&&settled1[1][0].join()==='2,0'&&$('closingTitle').textContent==='SERIES WON','clinch')
   finishHold()
 },
 clock(){
   begin([1,8],1);clock=60.02;tick(.05)
   check(alertText()==='ONE MINUTE LEFT'&&heard('minute')===1,'one minute '+alertText())
   elapse(2.95);check(alertText()==='ONE MINUTE LEFT','minute notice short')
   elapse(.25);check(!alertText(),'minute notice long')
   clock=10.02;scores=[27,20];tick(.05)
   check(alertText().startsWith('10 SECONDS LEFT')&&heard('final')===1&&!heard('approach'),'final ten '+alertText()+window.cues)
   elapse(1);check(heard('approach')===1&&alertText().startsWith('9 SECONDS'),'queued cue '+alertText())
   elapse(5);check(/^4 SECONDS|^5 SECONDS/.test(alertText()),'countdown '+alertText())
   clock=.9;tick(.01);check(alertText().startsWith('1 SECOND LEFT'),'one second')
 },
 stash(){
   for(const defend of [false,true]){
     begin([1,8],4,defend)
     const {base,home,raid}=stash,runner=defend?actors[6]:player,other=defend?actors[7]:actors[1]
     const mine=defend?'Rival':''
     park();tick(.01)
     Object.assign(runner,{x:home.x,z:home.z,y:home.y??ground(home.z)});tick(.01)
     check(stash.carrier===runner&&heard('pickup'+mine)===1,'pickup '+window.cues)
     check($('msg').textContent.includes('0 / 3'),'pickup tally '+$('msg').textContent)
     tick(.01);damage(defend?player:actors[5],runner,20);tick(.01);check(!heard('drop'),'thud on ordinary damage')
     const health=player.hp,left=clock
     ko(defend?player:actors[5],runner);tick(.01)
     check(stash.drop&&heard('drop')===1,'drop thud')
     if(runner===player)spawn(player)
     Object.assign(other,{x:stash.drop.x,z:stash.drop.z,y:stash.drop.y,upper:stash.drop.upper});tick(.01)
     check(stash.carrier===other&&heard('pickup'+mine)===2,'recovery pickup')
     for(let n=1;n<=3;n++){
       const a=stash.carrier||other
       if(!stash.carrier){Object.assign(other,{x:home.x,z:home.z,y:home.y??ground(home.z),upper:!!home.upper});tick(.01)}
       check(stash.carrier===a,'carrier '+n)
       window.cues=[]
       const inward=base.z>0?-1:1
       place(a,base.x,base.z+inward*12.5);tick(.01)
       check(alertText().includes(defend?'INTERCEPT':'BRING IT HOME'),'near exit '+n+alertText())
       if(!defend||n)elapse(.8)
       const cue=(n===3?'point':'approach')+mine
       check(heard(cue)===1,'near cue '+cue+window.cues)
       a.upper=false;place(a,base.x,base.z+inward*14.5);tick(.01);check(alertText().includes(defend?'INTERCEPT':'BRING IT HOME'),'hysteresis')
       place(a,base.x,base.z+inward*16.5);tick(.01);check(!alertText().includes('INTERCEPT')&&!alertText().includes('HOME'),'cleared')
       const before=clock
       place(a,base.x,base.z);Object.assign(a,{y:base.y??a.y,upper:!!base.upper});window.cues=[];tick(.01)
       check(heard('bank'+mine)===1&&!heard('drop'),'bank cue '+window.cues)
       if(n<3)check(!closing&&!stash.carrier&&stash.delivered===n&&near(before-clock,.01,.02),'rearm '+n)
     }
     check(closing&&stash.winner===raid&&$('closingScore').textContent.includes('3 / 3'),'third delivery')
     check($('closingTitle').textContent===(defend?'DEFEAT':'VICTORY'),'stash result')
     check(closing.shot===other&&stash.carrier===other,'carrier in shot')
     elapse(.7);check(cam.position.distanceTo(new T.Vector3(other.x,other.y+1.2,other.z))<5.2,'carrier camera')
     finishHold();check(results.length===1,'stash finish')
     for(const banked of [1,2]){
       begin([1,8],4,defend);park();tick(.01)
       for(let n=0;n<banked;n++){
         Object.assign(other,{x:home.x,z:home.z,y:home.y??ground(home.z)});tick(.01)
         place(other,base.x,base.z);tick(.01)
       }
       clock=.02;tick(.05)
       check(closing&&stash.winner===1-raid&&stash.delivered===banked&&$('closingScore').textContent.includes('DEFENDED'),'under three')
       finishHold()
     }
   }
 },
 deaths(){
   begin([1,8],1);park();place(player,0,20);yaw=0;tick(.01)
   const [,a,b]=actors
   place(a,-3,8);place(b,-3,8);tick(.01);ko(actors[5],a);const at=[a.x,a.z]
   check(fallen.size===1,'mark');elapse(1);wake(b);place(b,-3,8);ko(actors[5],b)
   check(fallen.size===2,'second mark');a.x+=5
   tick(.01)
   check(fallen.at(a).x===at[0]&&fallen.at(a).z===at[1],'mark followed')
   a.x-=5
   const tags=[...$('fallen').children].map(e=>e.getBoundingClientRect())
   check(!$('fallen').hidden&&tags.length===2&&(Math.abs(tags[0].top-tags[1].top)>=45||Math.abs(tags[0].left-tags[1].left)>=40),'overlapping marks')
   check(/^\\d+ m$/.test($('fallen').lastChild.lastChild.textContent),'metres')
   yaw=pi;tick(.01);check($('fallen').querySelectorAll('.edge').length===2,'edge direction')
   ko(player,actors[6]);check(fallen.size===2,'rival marked')
   for(let t=0;t<3&&a.dead;t+=.05){calm();tick(.05);check(!!a.dead===fallen.has(a),'cleared early')}
   check(!fallen.has(a)&&fallen.has(b)&&b.dead,'staggered');elapse(1.4);check(!fallen.size,'second respawn')
   // Local death: red, then grey until the replay, then colour again.
   wake(player);killerDeath(false)
   wake(player);killerDeath(true)
   ko(actors[5],actors[3]);begin([1,8],1);check(!fallen.size,'rematch kept a mark')
 },
 streaks(){
   // Every crew earns and places one of the three calls. The old phone is gone.
   check(!document.getElementById('phone'),'rush hour phone')
   for(const [faction,name] of ['EYE IN THE SKY','OFF THE LEAD','EYE IN THE SKY','DEAD SIGNAL','OFF THE LEAD','EYE IN THE SKY','OFF THE LEAD','DEAD SIGNAL','DEAD SIGNAL','DEAD SIGNAL'].entries()){
     begin([faction,faction===5?4:5],1);park();calm()
     for(let i=0;i<5;i++)ko(player,actors[5+i])
     tick(.01);check(scores[0]===5&&support.ready(player)&&$('supportName').textContent===name,'call for crew '+faction)
     keys.answer=true;tick(.01);check(support.sides[0]?.caller===player,'crew '+faction+' could not call')
     elapse(1.2);check(support.sides[0].live&&!support.ready(player),'crew '+faction+' call')
   }
   for(const [faction,name] of [[0,'EYE IN THE SKY'],[1,'OFF THE LEAD'],[8,'DEAD SIGNAL']]){
     begin([faction,5],1);park();calm()
     for(let i=0;i<4;i++)ko(player,actors[5+i])
     tick(.01);check($('supportName').textContent===name&&$('supportCount').textContent==='4 / 5'&&$('supportSteps').querySelectorAll('.on').length===4,'progress')
     ko(actors[5],player);check(support.progress(player)===0,'partial kept');spawn(player);player.guard=0
     damage(player,actors[6],20);ko(actors[1],actors[6]);check(support.progress(player)===0,'assist counted')
     for(let i=0;i<4;i++)ko(player,actors[5+i])
     ko(player,actors[9],undefined,undefined,false,0,true);check(support.progress(player)===4,'support KO counted')
     ko(player,actors[9]);check(support.ready(player)&&heard('ready')===1,'ready')
     tick(.01);check($('supportPrompt').textContent.includes('CALL')&&$('support').classList.contains('ready'),'prompt')
     ko(actors[5],player);spawn(player);player.guard=0;check(support.ready(player),'charge lost on death')
     // A team mate's call holds the slot. The refused press costs nothing.
     for(let i=0;i<5;i++)ko(actors[1],actors[5+i])
     check(support.ready(actors[1])&&support.call(actors[1])==='called','ally call')
     keys.answer=true;tick(.01);check(support.ready(player)&&heard('denied')===1,'duplicate spent')
     support.clear();park();actors.forEach(wake)
     keys.answer=true;tick(.01);const side=support.sides[0]
     check(side&&!side.live&&side.caller===player,'dialling')
     let t=0;while(!side.live&&t<2){tick(.02);t+=.02}
     check(near(t,{0:1,1:1.06,8:.96}[faction],.04),name+' delay '+t)
     check(!support.ready(player)&&support.progress(player)===0,'charge')
     this['run'+faction](side)
   }
 },
 // The phone comes up before every call lands, and the helicopter that
 // follows is somewhere the caller can see it without looking up.
 calls(){
   const rig=()=>hands.children.filter(o=>o.isGroup&&o.visible&&o!==gun.root).length
   for(let faction=0;faction<10;faction++){
     begin([faction,faction===5?4:5],1);park();calm();tick(.02)
     const idle=rig(),rest=gun.root.position.y
     for(let i=0;i<5;i++)ko(player,actors[5+i])
     support.call(player);for(let i=0;i<9;i++){calm();tick(.05)}
     check(support.phone(player)?.amount>.99&&rig()===idle+1,'phone for crew '+faction)
     check(gun.root.position.y<rest-.12,'weapon stayed up for crew '+faction)
     check(phonePose(player).phone>.99,'phone to the ear')
     elapse(.75);check(support.sides[0].live&&!support.phone(player)&&rig()===idle,'phone put away by crew '+faction)
   }
   begin([1,5],1);park();calm();for(let i=0;i<5;i++)ko(actors[1],actors[5+i])
   support.call(actors[1]);elapse(.45);check(phonePose(actors[1]).phone>.99&&!support.phone(player),'teammate on the phone')
   for(let i=0;i<5;i++)ko(actors[5],actors[i])
   begin([1,5],1);park();calm();for(let i=0;i<5;i++)ko(player,actors[5+i])
   support.call(player);elapse(.4);ko(actors[5],player);tick(.05)
   check(!support.sides[0]&&!support.phone(player)&&support.ready(player),'cut off call')
   const at=new T.Vector3()
   for(const map of [0,1,2,3,4,5,6,7,8,9]){
     begin([0,1],map);calm();for(let i=0;i<5;i++)ko(player,actors[5+i])
     actors.forEach(wake);support.call(player);let seen=false
     for(let i=0;i<80;i++){
       player.guard=9;calm();tick(.05)
       const craft=scene.getObjectByName('Faction support').children[0]
       if(!support.sides[0]?.live||!craft?.visible)continue
       cam.updateMatrixWorld();at.copy(craft.position).project(cam)
       seen||=Math.abs(at.x)<.95&&Math.abs(at.y)<.95&&at.z<1
     }
     check(seen===(map!==2),'helicopter in view on map '+map+' '+seen)
     check(!!support.sides[0].marks.length||map!==2,'underground radar')
   }
   // Crown Arcade: open to the sky in the middle, covered along the sides.
   begin([0,1],0);for(let i=0;i<5;i++)ko(player,actors[5+i]);actors.forEach(wake);support.call(player);elapse(1.2)
   const side=support.sides[0],foe=actors[5];for(const a of actors.slice(6))place(a,0,-50)
   const air=(x,z)=>{place(foe,x,z);side.x=x;side.z=z;side.seen.clear();side.scan=side.age;foe.avx=foe.avz=0;tick(.01);return side.seen.has(foe)}
   side.age=3;check([[0,14],[0,18],[2,22],[-2,26]].some(p=>air(...p)),'nave');check(!air(11,14)&&!air(-11,22),'covered side')
 },
 run0(side){
   check(!side.dogs,'police');const foe=actors[5]
   for(const a of actors.slice(6))place(a,12,-50)
   place(foe,0,0);side.x=0;side.z=0;foe.guard=0
   let clear=false
   for(let i=0;i<40&&!foe.flashUntil;i++){foe.avx=foe.avz=0;place(foe,0,0);calm();tick(.05);clear||=support.spot(foe)===foe}
   check(clear,'open rival on radar');check(near(foe.flashUntil-time,2,.12)&&foe.glare,'glare')
   const until=foe.flashUntil;place(foe,side.x,side.z);tick(.05);check(foe.flashUntil===until,'glare repeated inside the beam')
   check(!heard('whine')&&!player.flashUntil,'ally glare or ringing')
   const shield=actors[6];shield.guard=9;place(shield,side.x+.5,side.z);tick(.05);check(!shield.flashUntil,'shield');place(shield,12,-50)
   // Smoke and roofs both hide a rival from the air.
   window.airTest=(p)=>{place(foe,p[0],p[1]);side.seen.clear();side.scan=side.age;tick(.01);return side.seen.has(foe)}
   gadgets.activate(SMOKE_ID,actors,0,-1.2,time,foe);elapse(1.4);const cloud=!airTest([foe.x,foe.z-.4])
   window.smoked=cloud
   let t=side.age;while(support.sides[0]&&t<17){calm();tick(.1);t+=.1}
   check(near(t,15,.25),'orbit length '+t)
 },
 run1(side){
   check(side.dogs.length===2&&support.hounds.length===2,'dogs');for(const d of side.dogs)check(free(d.x,d.z)&&d.hp===79,'dog start')
   place(player,0,30);place(actors[5],-2,18);place(actors[6],3,18);for(const a of actors.slice(7))place(a,10,-50)
   side.dogs.forEach((d,i)=>Object.assign(d,{x:i*2-1,z:28,route:null,think:0}))
   tick(.05);check(side.dogs[0].target!==side.dogs[1].target,'both on one rival')
   const foe=actors[5];let bites=0,wind=false,leap=null,last=foe.hp
   for(let i=0;i<120&&bites<1;i++){
     for(const a of [actors[5],actors[6]]){a.avx=a.avz=0;a.recover=9}
     place(actors[5],-2,18);place(actors[6],3,18);calm();tick(.02)
     const d=side.dogs.find(d=>d.target===foe)
     if(d?.mode==='wind')wind=true
     if(d?.mode==='leap'){leap??=[d.vx,d.vz];check(leap[0]===d.vx&&leap[1]===d.vz,'jump steered')}
     if(foe.hp<last){check(near(last-foe.hp,28,.01),'bite '+(last-foe.hp));last=foe.hp;bites++}
   }
   check(wind&&leap&&bites===1,'telegraph and bite '+wind+leap+bites)
   // Move out of the landing spot and the jump misses.
   const before=player.stats.streak;foe.hp=20;foe.recover=9
   for(let i=0;i<150&&!foe.dead;i++){place(actors[6],3,18);calm();foe.recover=9;foe.avx=foe.avz=0;tick(.02)}
   check(foe.dead&&player.stats.streak===before&&support.progress(player)===0,'dog KO built a streak')
   // Rivals can shoot them down.
   const dog=side.dogs[0],shooter=actors[6];dog.hp=79;dog.mode='rest';dog.clock=-9
   place(shooter,0,10);Object.assign(dog,{x:0,z:14,y:ground(14),speed:0})
   const shot=sampleHit(shooter,eyeHeight(shooter),0,(dog.y+.45-eyeHeight(shooter))/4,1,40,false,0,Infinity,shooter)
   check(shot.victim===dog,'dog not hit');damage(shooter,dog,40);check(dog.hp===39,'dog health');damage(shooter,dog,40)
   check(heard('dogCall')&&heard('loose')&&heard('growl')&&heard('bite')&&heard('bark0')+heard('bark1')>0,'dog recordings '+window.cues)
   tick(.01);check(!support.hounds.includes(dog)&&heard('yelp')===1,'dog repelled')
   gadgets.activate(9,actors,0,0,time,shooter)
   damage(shooter,side.dogs[1],100);tick(.02);check(!support.sides[0],'call ends with both dogs')
 },
 run8(side){
   side.age=0;side.taken=0;side.marks=[]
   check(support.jammed(1)&&!support.jammed(0),'jam side')
   const foe=actors[5];place(foe,3,-20);tick(.01)
   const first=support.spot(foe);check(first&&first!==foe&&near(first.z,-20,.6),'first snapshot')
   place(foe,3,-26);tick(.01);check(near(support.spot(foe).z,-20,.6),'live tracking')
   while(side.age<2.9)tick(.05);check(!support.spot(foe),'snapshot too long')
   while(side.age<3.2)tick(.05);check(support.spot(foe),'second snapshot')
   while(side.age<5.9)tick(.05);check(support.spot(foe)&&support.jammed(1),'jam at 5.9');while(side.age<6.05)tick(.05)
   check(!support.spot(foe)&&!support.jammed(1),'jam ends with the snapshot')
   window.cues=[];const gone=side.phones.size;ko(player,foe);tick(.05);check(side.phones.size===gone-1,'ringing after KO')
   check(phoneTones.filter(t=>t.live).length===gone-1&&phoneTones.length===gone,'one recording for each phone, stopped on KO '+phoneTones.length)
   while(side.age<8)tick(.05);check(phoneTones.filter(t=>t.live).length>0&&phoneTones.length===gone,'phones after the jam');while(support.sides[0])tick(.05)
   tick(.05);check(!phoneTones.some(t=>t.live),'phones left ringing')
   // The jam covers the receiver's map only.
   player.guard=0;const rival=actors[5];wake(rival);actors[2].dead||ko(rival,actors[2])
   support.sides[1]={kind:8,caller:rival,live:true,age:1,marks:[],taken:1,phones:new Map()}
   check(support.jammed(0),'jammed receiver');tick(.01);check(!$('fallen').hidden,'world skull hidden by a jam')
   window.jamShown=true
 },
 weapons(){
   begin([4,5],1);park();const foe=actors[5]
   const line=()=>{place(player,0,20);place(foe,0,12);foe.hp=100;foe.guard=0;yaw=0;pitch=-.06}
   line();player.shotSlot=9;player.shotAt=time;gadgets.activate(9,actors,yaw,pitch,time,player)
   check(foe.dead&&scores[0]===1&&player.stats.kills===1&&foe.shockUntil>time&&heard('shock')===1,'taser KO')
   gadgets.activate(9,actors,yaw,pitch,time,player);check(scores[0]===1,'second KO');elapse(.3)
   wake(foe);line();foe.guard=2;gadgets.activate(9,actors,yaw,pitch,time,player);check(foe.hp===100,'taser through a shield')
   line();place(actors[1],0,15);gadgets.activate(9,actors,yaw,pitch,time,player);check(!actors[1].dead,'taser on an ally');place(actors[1],8,44)
   wake(foe);line();place(foe,0,1);gadgets.activate(9,actors,yaw,-.02,time,player);check(!foe.dead,'taser range')
   line();place(foe,0,18);gadgets.activate(8,actors,yaw,-.2,time,player);check(foe.hp===100&&near(foe.stunUntil-time,2),'stun gun')
   check(FLASH_RANGE===11.7875&&STUN_RANGE===6.44,'ranges')
   // The flash is on or off: a wall, distance, side and shield all matter.
   player.flashUntil=0
   const burst=(slot,by,d)=>{for(const a of actors)a.flashUntil=a.stunUntil=0;place(player,0,20);yaw=0;pitch=-1.2;place(foe,0,20-d);foe.guard=0
     gadgets.activate(slot,actors,0,-1.3,time,by);for(let i=0;i<60&&!foe.flashUntil&&!foe.stunUntil&&!player.flashUntil&&!player.stunUntil;i++){calm();place(foe,0,20-d);foe.avx=foe.avz=0;gadgets.advance(time,.03,actors);time+=.03}}
   burst(14,player,9);check(near(foe.flashUntil-time,2,.1)&&!player.flashUntil&&!actors[1].flashUntil,'flash')
   burst(14,player,13.5);check(!foe.flashUntil,'flash range')
   burst(5,player,5);check(near(foe.stunUntil-time,2,.1)&&foe.hp===100,'stun grenade')
   wake(player);place(foe,0,11);burst(14,foe,9);check(near(player.flashUntil-time,2,.1),'own flash');tick(.01)
   check(heard('whine')===1&&!$('tacticalHaze').hidden,'ringing');elapse(1);check(heard('whine')===1,'ringing twice')
   // Stunned: the stick still moves you, but nothing drifts on its own.
   wake(player);player.flashUntil=0;player.stunUntil=time+2;place(player,0,30);place(foe,10,-50)
   const y=yaw,p=[player.x,player.z];delete keys.KeyW;for(let i=0;i<20;i++){calm();tick(.02)}
   check(player.x===p[0]&&player.z===p[1]&&yaw===y&&!$('stunNoise').hidden,'drift at rest')
   keys.KeyW=1;for(let i=0;i<40;i++){calm();tick(.02)}delete keys.KeyW
   check(dist(player,{x:p[0],z:p[1]})>.8&&dist(player,{x:p[0],z:p[1]})<3,'stunned movement '+dist(player,{x:p[0],z:p[1]}))
 },
 bots(){
   for(const bots of [0,1,2,3]){
     begin([1,8],1,false,rules({bots}));check(!!skill.tactics===(bots===3),'tactics level '+bots)
   }
   const a={cd:0,team:0},b={x:0,z:0,team:1}
   check(pickArm(a,4,0).slot===SHOTGUN&&pickArm(a,7.5,0).slot===SHOTGUN&&pickArm(a,12,0).slot===SW9&&pickArm(a,26,0).slot===SNIPER&&pickArm(a,20,0).slot===SNIPER,'weapon by range')
   const bot={x:0,z:14,team:0,frags:2,tossAt:0}
   check(!pickThrow({...bot},b,false,14,5,[])&&!pickThrow({...bot},b,true,6,5,[])&&!pickThrow({...bot},b,true,14,5,[{x:2,z:3,team:0}]),'unsafe throw')
   // The real throw lands near a rival and spares the thrower's team.
   begin([1,8],1,false,rules({bots:3}));park();const [,me]=actors,foe=actors[5]
   for(const d of [10,14,18]){
     wake(foe);wake(me);place(me,0,20);place(foe,0,20-d);me.frags=1;me.tossAt=0
     const lob=botThrow(me,foe,true,d,time,[me,foe]);check(lob,'throw at '+d)
     remoteAction(me,GRENADE,lob.yaw,lob.pitch,false,lob.power)
     for(let i=0;i<120&&foe.hp===100;i++){gadgets.advance(time,.03,actors);time+=.03}
     check(foe.hp<100&&me.hp===100,'grenade landing at '+d+' '+foe.hp)
   }
   actors.forEach(wake);for(let i=0;i<5;i++)ko(me,actors[5+i])
   check(support.ready(me),'bot charge');for(let i=0;i<90&&!support.sides[0];i++){actors.forEach(x=>{if(!x.dead)x.hp=100});calm();tick(.05)}
   check(support.sides[0]?.caller===me,'bot call')
   check(validSupport(JSON.parse(JSON.stringify(support.snapshot()))),'snapshot')
   for(const bad of [null,{},{...support.snapshot(),people:Array(10).fill(9)},{...support.snapshot(),sides:[[1,0,1,2,[[0,0,0,0,900,0,0,0],null]],null]}])check(!validSupport(bad),'bad snapshot')
 },
 pose(name){
   begin(name==='jam'?[1,8]:name==='heli'?[0,5]:name==='dogs'?[1,5]:[1,8],1);place(player,0,26);yaw=0;pitch=name==='heli'?.12:-.04
   for(const [i,a] of actors.entries())if(i)place(a,(i%5)*2.6-6,a.team?4:14)
   tick(.01)
   if(name==='pins'){for(const i of [1,2,3])ko(actors[5],actors[i]);tick(.05)}
   if(name==='heli'||name==='dogs'){
     support.sides[0]=null;for(let i=0;i<5;i++)ko(player,actors[5+i]);actors.slice(5).forEach(wake)
     support.call(player);for(let i=0;i<30;i++){calm();for(const [i,a] of actors.entries())if(i)place(a,(i%5)*2.6-6,a.team?4:14);tick(.05)}
     if(name==='dogs')support.hounds.forEach((d,i)=>{Object.assign(d,{x:i*2.2-1.4,z:21.6,heading:.5+i*1.6});d.mode=i?'run':'wind';d.clock=.2;d.speed=i?5:0});else{const s=support.sides[0];s.x=2;s.z=8;s.angle=-1.9}
     support.update(time);tick(0)
   }
   if(name==='jam'){support.sides[1]={kind:8,caller:actors[5],live:true,age:1,marks:[],taken:1,phones:new Map()};ko(actors[5],actors[1]);tick(.02)}
   if(name==='grey'){killer(actors[5]);for(let i=0;i<8;i++)tick(.05)}
   if(name==='stun'){player.stunUntil=time+2;tick(.02)}
   if(name==='taser'){place(actors[5],0,22.4);player.shotSlot=9;player.shotAt=time;gadgets.activate(9,actors,0,-.1,time,player);tick(.05);tick(.05)}
   if(name==='end'){scores=[30,22];tick(.01);for(let i=0;i<8;i++)tick(.05)}
   if(name==='carrier'){begin([1,8],4);tick(.01);const {home,base}=stash;stash.restore&&0
     for(let n=0;n<3;n++){Object.assign(player,{x:home.x,z:home.z,y:home.y??ground(home.z)});calm();tick(.6);place(player,base.x,base.z);player.y=base.y??player.y;calm();tick(.01)}
     for(let i=0;i<9;i++)tick(.05)}
 }
}
const SMOKE_ID=7
function killer(a){wake(player);damage(a,player,100)}
function killerDeath(skip){
 const plain=getComputedStyle($('scene')).filter
 player.guard=0;damage(actors[5],player,100);tick(.02)
 check(!$('deathFlash').hidden,'red impact')
 for(let i=0;i<120;i++)tick(.02)
 check($('killcam').hidden&&$('scene').style.filter.includes('saturate(0)')&&$('deathFlash').hidden,'grey hold '+$('scene').style.filter)
 check(getComputedStyle($('scene')).filter!==plain,'grade')
 for(let i=0;i<14;i++)tick(.02)
 check(!$('killcam').hidden&&!$('scene').style.filter,'colour at the cut')
 if(skip){
   skipReplay();keys.Space=true;let t=2.7;while(player.dead&&t<9){tick(.02);t+=.02}
   check(t<=2.8&&!player.air&&!altitude,'skip respawn '+t+' '+altitude);tick(.02);check(!altitude,'skip jumped')
 }else{let t=2.7;while(player.dead&&t<9){tick(.02);t+=.02}check(near(t,6.6,.1),'full respawn '+t)}
 check(!$('scene').style.filter,'colour after respawn')
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/game.js'],bundle:true,write:false,plugins:[{
   name:'flow-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[\\/]audio\.js$/},args=>{
       let text=fs.readFileSync(args.path,'utf8')
       for(const [a,b] of [['radius=12,rate=1}={}){\n','radius=12,rate=1}={}){\n (window.cues??=[]).push(name)\n'],['export function flashRinging(){\n',"export function flashRinging(){\n (window.cues??=[]).push('whine')\n"],['offset=0}={}){\n','offset=0}={}){\n if(name===\'ring\'){const t={live:true,offset,get active(){return t.live},move(){},stop(){t.live=false}};(window.phoneTones??=[]).push(t);return t}\n']]){
         if(!text.includes(a))throw Error('audio hook')
         text=text.replace(a,()=>b)
       }
       return {contents:text}
     })
   }
 }]})).outputFiles[0].text
 const parts=(process.env.PART||'endings,clock,stash,deaths,streaks,weapons,bots,calls').split(',')
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
   const open=async()=>{
     const page=await browser.newPage({viewport:process.env.SNAPSHOTS?{width:1440,height:810}:{width:900,height:506}})
     page.setDefaultTimeout(200000)
     page.on('pageerror',e=>{throw e})
     await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}))
     await page.goto('http://localhost:3000/index.html')
     await page.evaluate(()=>{document.getElementById('home').hidden=true;document.getElementById('hud').hidden=false;flow.setup()})
     return page
   }
   const failed=[]
   await Promise.all([parts.filter((_,i)=>i%2),parts.filter((_,i)=>!(i%2))].map(async list=>{
     const page=await open()
     for(const part of list)try{
       await page.evaluate(p=>flow[p](),part)
       console.log('PASS',part)
     }catch(e){failed.push(part);console.log('FAIL',part,e.message.split('\n').slice(0,6).join('\n'))}
     await page.close()
   }))
   if(process.env.SNAPSHOTS){
     const page=await open()
     for(const name of ['pins','grey','heli','dogs','jam','stun','taser','end','carrier']){
       await page.evaluate(n=>flow.pose(n),name)
       await page.waitForTimeout(450)
       await page.screenshot({path:process.env.SNAPSHOTS+'/flow-'+name+'.png'})
     }
   }
   if(failed.length)throw Error('Failed: '+failed)
   console.log('Match endings, markers, Stash cues, streaks, gadgets and Very Hard bots passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
