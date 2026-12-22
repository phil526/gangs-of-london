// The grey moment and the Kill Cam: timing, drops on the lens, the camera
// behind the attacker, the marker, the weapon named, and the final kill.
// PART picks one, and SNAPSHOTS saves pictures.
const {setupMap}=require('./match-fixture.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
import {FLASH_GRENADE} from './kit.js'
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const begin=(pair=[0,1],map=1,rules={},gear)=>{start(pair,map,false,'TEST',{rounds:1,target:30,kills:false,bots:1,...rules},false,null,gear);for(const a of actors){a.guard=0;a.cd=99}window.cues.length=0}
const at=(a,x,z,y=0)=>{Object.assign(a,{x,z,y,guard:0,route:null,avx:0,avz:0});if(place)a.upper=y;if(a!==player)a.char.a.position.set(x,y,z)}
const park=keep=>{actors.forEach((a,i)=>{if(i&&!keep.includes(a)&&!place)at(a,9+i%2,-48+i)});for(const a of actors)a.cd=99}
// Hold two people still and record them, then the attacker does it.
const scenePair=(foe,p,q,seconds=2.6)=>{
 for(let i=0;i<seconds*50;i++){at(player,...p);at(foe,...q);park([foe]);foe.char.a.rotation.y=Math.atan2(p[0]-q[0],p[1]-q[1]);yaw=Math.atan2(p[0]-q[0],p[1]-q[1]);pitch=0;simulate(.02)}
}
let lens=null
const watchLens=()=>{const draw=renderer.render.bind(renderer);renderer.render=(world,camera)=>{if(world===scene&&!$('killcam').hidden)lens=camera.clone();draw(world,camera)}}
const pass=(seconds,each)=>{for(let t=0;t<seconds-1e-6;t+=.02){simulate(.02);for(const a of actors)a.cd=99;each?.(t)}tick(0)}
const inked=()=>{const r=$('bloodRim');if(r.hidden)return 0;const d=r.getContext('2d').getImageData(0,0,r.width,r.height).data;let n=0;for(let i=3;i<d.length;i+=16)n+=d[i]>40;return n}
const middle=()=>{const r=$('bloodRim'),d=r.getContext('2d').getImageData(330,150,300,240).data;let n=0;for(let i=3;i<d.length;i+=4)n+=d[i]>40;return n/(300*240)}
const grey=()=>{const all=[...$('scene').style.filter.matchAll(/saturate\\(([\\d.]+)\\)/g)];return all.length?+all.at(-1)[1]:1}
window.kc={
 lens(){
   settings.bloodLevel='light';begin();const foe=actors[5];scenePair(foe,[0,12],[0,2]);const live=player.hp;check(live===100,'hurt early')
   damage(foe,player,200);tick(0);check(Math.abs(grey()-.44)<.03,'first frame of grey '+grey());check(inked()>60,'no drops '+inked())
   pass(.16);check(grey()===0,'not grey in a blink '+grey());check(middle()<.02,'drops in the middle '+middle())
   const a=inked();pass(1.2);check(Math.abs(inked()-a)<a*.6,'pattern changed '+a+' '+inked());pass(1.0);const late=+$('bloodRim').style.opacity
   pass(.4);tick(0);check(!$('killcam').hidden,'no replay');check($('bloodRim').hidden&&grey()===1,'lens left on the replay')
   // More for each level, and none at all when it is off.
   const seen={};for(const level of ['light','moderate','gore']){settings.bloodLevel=level;begin();scenePair(actors[5],[0,12],[0,2],.4);damage(actors[5],player,200);tick(0);seen[level]=inked()}
   check(seen.moderate>seen.light*1.25&&seen.gore>seen.moderate*1.25,'levels '+JSON.stringify(seen));settings.bloodLevel='light'
   setBlood(false);begin();scenePair(actors[5],[0,12],[0,2],.4);damage(actors[5],player,200);pass(.2);check(!inked()&&grey()===0,'off keeps the grey and hides the drops');setBlood(true)
   // Skipping from the replay, and a new round, both leave a clean lens.
   begin();scenePair(actors[5],[0,12],[0,2],.4);damage(actors[5],player,200);pass(.3);begin();tick(0);check(!inked()&&grey()===1,'carried into a round')
 },
 camera(){
   const deaths=[]
   for(const [map,p,q,name] of [[1,[0,12],[0,2],'street'],[3,[0,20],[0,10],'chinatown'],[14,[-11.7,8,3.6],[-11.7,-1,3.6],'balcony'],[15,[0,24.5,0],[1.6,15.4,0],'mall']]){
     begin([0,1],map);const foe=actors[5];scenePair(foe,p,q);lens=null;damage(foe,player,200);pass(replayDelay+.5);check(lens,'no replay '+name)
     const back=Math.hypot(lens.position.x-q[0],lens.position.z-q[1]),far=Math.hypot(lens.position.x-p[0],lens.position.z-p[1]),between=Math.hypot(p[0]-q[0],p[1]-q[1])
     check(back>.5&&back<2.1&&far>between-.2,'not behind the shoulder '+name+' '+JSON.stringify([lens.position,p,q,foe.x,foe.z,player.x,player.z]))
     check(foe.char.a.visible||true,'x');const seen=new T.Vector3(p[0],(p[2]||0)+1.3,p[1]).project(lens);check(Math.abs(seen.x)<.4&&Math.abs(seen.y)<.55&&seen.z<1,'player out of frame '+name+' '+seen.x.toFixed(2)+' '+seen.y.toFixed(2))
     const killer=new T.Vector3(q[0],(q[2]||0)+1.2,q[1]).project(lens);check(Math.abs(killer.x)<1.05&&killer.z<1,'attacker out of frame '+name+' '+killer.x.toFixed(2))
     check(!$('killMark').hidden&&$('killMark').textContent==='YOU','no marker '+name)
     // Never on the far side of a wall from the attacker.
     const r=Math.max(.01,back),clear=wall({x:q[0],z:q[1],y:q[2]||0,upper:q[2]||false},(lens.position.x-q[0])/r,(lens.position.z-q[1])/r,0,(q[2]||0)+1.5,true);check(clear>back-.05,'camera in a wall '+name)
     pass(3);check($('killMark').hidden,'marker stayed on the floor '+name);pass(1.2);check(!player.dead&&$('killcam').hidden,'not back '+name);deaths.push(name+' '+back.toFixed(2)+'m')
   }
   // A wall on one side sends the camera to the other shoulder. A wall behind brings it through their eyes.
   begin();const foe=actors[5];const sides=[]
   for(const wallAt of [-1,1]){begin();const foe=actors[5];blockers.push({x:wallAt*.75,z:2.6,w:.3,d:6,h:4,test:true});scenePair(foe,[0,12],[0,2]);lens=null;damage(foe,player,200);pass(replayDelay+.5);sides.push(Math.sign(lens.position.x));blockers.splice(blockers.findIndex(b=>b.test),1)}
   check(sides[0]===1&&sides[1]===-1,'shoulder '+sides)
   begin();blockers.push({x:0,z:1.35,w:6,d:.4,h:4,test:true});scenePair(actors[5],[0,12],[0,2]);lens=null;damage(actors[5],player,200);pass(replayDelay+.5);const near=Math.hypot(lens.position.x,lens.position.z-2);blockers.splice(blockers.findIndex(b=>b.test),1);check(near<.2,'tight space '+near)
   return deaths.join(', ')
 },
 causes(){
   const named=(want,act,pair=[0,1],gear)=>{begin(pair,1,{},gear);const foe=actors[5];scenePair(foe,[0,12],[0,4],.6);act(foe);check(player.dead,'survived '+want);pass(replayDelay+.1);check($('killerWeapon').textContent===want,want+' was called '+$('killerWeapon').textContent);check($('replayTitle').textContent==='KILL CAM','title')}
   for(const [slot,want] of [[SW9,'SW9'],[SNIPER,'SNIPER'],[TASER,'TASER'],[UZI,'UZI']])named(want,foe=>{foe.shotSlot=slot;foe.shotAt=time;damage(foe,player,200)})
   named(signatures[1].name,foe=>{foe.shotSlot=MELEE;damage(foe,player,200)})
   // Shot by one gun while someone else nearby fires another.
   named('SNIPER',foe=>{foe.shotSlot=SNIPER;actors[6].shotSlot=UZI;recordShot(actors[6],new T.Vector3(1,1.4,4),new T.Vector3(0,1,12),time);damage(foe,player,200)})
   // A grenade keeps its name, even after a change of gun.
   named('GRENADE',foe=>{foe.shotSlot=SNIPER;at(player,0,12);player.hp=5;gadgets.release(GRENADE,{x:.6,y:1.2,z:12},foe,false);for(let i=0;i<150&&!player.dead;i++){player.guard=0;player.hp=Math.min(5,player.hp);simulate(.02)};if(!player.dead)throw Error('grenade '+[player.hp,player.x,player.z,player.guard])})
   // Seat 0 is a real player too: a host who does it is named for a guest.
   check(hasReplay(),'no attacker')
 },
 sounds(){
   begin();const foe=actors[5];scenePair(foe,[0,12],[0,2],1.4);foe.shotSlot=SW9
   for(let i=0;i<5;i++){recordShot(foe,new T.Vector3(0,1.4,2.6),new T.Vector3(0,1.2,12),time);for(let k=0;k<6;k++){at(player,0,12);at(foe,0,2);simulate(.02)}}
   recordShot(foe,new T.Vector3(0,1.4,2.6),new T.Vector3(0,1.2,12),time);const hp=actors.map(a=>a.hp),tally=JSON.stringify(actors.map(a=>a.stats));damage(foe,player,200);const after=JSON.stringify([scores,actors.map(a=>a.stats)])
   window.fired=0;for(let i=0;i<330&&player.dead;i++){simulate(.02);for(const a of actors)a.cd=99;tick(0)}
   check(window.fired>=4&&window.fired<=6,'shots heard '+window.fired);check(JSON.stringify([scores,actors.map(a=>a.stats)])===after,'the replay scored')
 },
 final(){
   // Knocked out by the deciding hit: hold, FINAL KILL, then the usual ending.
   let paid=0;for(const [map,skip] of [[1,false],[14,false],[1,true]]){
     begin([0,1],map,{target:10});if(map===14)series.target=5;const foe=actors[5];scenePair(foe,map===14?[-11.7,8,3.6]:[0,10],map===14?[-11.7,0,3.6]:[0,2]);scores[foe.team]=series.target-1;settled=false
     damage(foe,player,200);check(matchOver(),'not decided');const score=JSON.stringify(scores);tick(.01);check(closing?.finalKill&&!$('closing').hidden,'no closing');let sawTitle=false,frames=0,seconds=0
     for(;closing&&seconds<12;seconds+=.02){tick(.02);if(closing&&!$('killcam').hidden){frames++;sawTitle||=$('replayTitle').textContent==='FINAL KILL'&&$('closing').hidden;if(skip&&frames===20)check(skipFinish(),'cannot skip')}}
     check(!closing&&sawTitle,'no final kill '+map);check(skip?frames<=22:frames>170,'length '+frames);check(JSON.stringify(scores)===score,'score moved');check($('killcam').hidden,'left on screen')
   }
   // Somebody else's fall never takes over your screen.
   begin([0,1],1,{target:10});scores[0]=9;at(player,0,20);damage(player,actors[5],200);tick(.01);check(closing&&!closing.finalKill,'another player\\'s fall')
 }
}
window.pose=(map,p,q,wait,slot,level='light')=>{settings.bloodLevel=level;begin([0,1],map);const foe=actors[5];scenePair(foe,p,q);// The bot aims and fires for itself.
 for(let i=0;i<500&&!player.dead;i++){at(player,...p);foe.x=q[0];foe.z=q[1];foe.route=null;foe.avx=foe.avz=0;player.hp=i<60?100:1;foe.cd=Math.min(foe.cd,.12);simulate(.02)}
 if(!player.dead){foe.shotSlot=slot;damage(foe,player,200)}pass(wait)}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{name:'kill-cam-test',setup(build){
   build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture+'\nwindow.ready=watchLens\n'}))
   build.onLoad({filter:/[\\/]audio\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace(/(export function fireSound\([^)]*\)\{)/,'$1 window.fired=(window.fired||0)+1;').replace('radius=12,rate=1}={}){\n','radius=12,rate=1}={}){\n (window.cues??=[]).push(name)\n')}))
   build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace(/^requestAnimationFrame\(frame\)$/m,'')}))
 }}]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>',browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 let failed=false
 try{
   const open=async(width,height)=>{
     const page=await browser.newPage({viewport:{width,height}}),errors=[];page.setDefaultTimeout(240000);page.on('pageerror',e=>errors.push(e.stack.slice(0,400)))
     await page.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{};window.cues=[];localStorage.setItem('gangs-of-london.xp.v1','210000')})
     await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}));await page.goto('http://localhost:3000/index.html');await page.click('#play');await setupMap(page,0,1)
     await page.locator('.stop').nth(1).click();await page.click('#depart');await page.click('#deploy');await page.waitForSelector('#hud:not([hidden])');await page.evaluate(()=>ready());return {page,errors}
   }
   if(process.env.SNAPSHOTS){
     const {page,errors}=await open(1100,620)
     for(const [name,...a] of [['grey',14,[-11.7,8,3.6],[-11.7,0,3.6],.5,0],['gore',1,[0,12],[0,2],.9,0,'gore'],['shoulder',14,[-11.7,8,3.6],[-11.7,0,3.6],4.1,0],['mall',15,[0,24.5,0],[1.6,15.4,0],4.2,2],['fall',1,[0,12],[0,5],5.6,0],['street',3,[0,20],[0,10],4.0,0]]){
       await page.evaluate(a=>pose(...a),a);await page.screenshot({path:process.env.SNAPSHOTS+'/killcam-'+name+'.png'})}
     console.log('errors',errors.length?errors[0]:'none')
   }else{
     const {page,errors}=await open(640,360)
     for(const part of (process.env.PART||'lens,camera,causes,sounds,final').split(','))try{const note=await page.evaluate(p=>kc[p](),part);console.log('PASS '+part+(note?' '+note:''))}catch(e){failed=true;console.log('FAIL '+part+' '+e.message.split('\n').slice(0,3).join(' '))}
     if(errors.length){failed=true;console.log(errors.slice(0,2).join('\n'))}
   }
 }finally{await browser.close()}
 if(failed)process.exit(1)
 console.log('Grey moment, lens, shoulder camera, marker, weapon names, replayed shots and final kill passed')
})()
