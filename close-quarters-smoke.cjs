// Bots on the two Deathmatch levels, in the production simulation: a mixture of guns, the right
// gun in their hands, and fights that happen up close. Other levels are unchanged.
const fs=require('node:fs')
const {chromium}=require('playwright'),esbuild=require('esbuild'),{setupMap}=require('./match-fixture.cjs'),{fixture}=require('./deathmatch-smoke.cjs')
const checks=`
import {deck as gunDeck,dealGuns as deal} from './rush.js'
const open=(map,level)=>map>=14?begin(map,{bots:level}):start([0,1],map,false,'BRIXTON',{rounds:1,target:30,kills:false,bots:level},false,null)
const bots=()=>actors.filter(a=>a!==player),fight=(map,level,seed,seconds,each)=>{
 seeded(seed);open(map,level);const kos=[],shots=[];window.onShot=(a,b)=>shots.push([a.shotSlot,dist(a,b)])
 play(seconds,()=>{
   player.guard=9
   for(const b of actors)if(b.dead&&b.fellTo&&b.logged!==b.stats.deaths){b.logged=b.stats.deaths;kos.push(Math.hypot(b.fellTo.x-b.x,b.fellTo.z-b.z))}
   each?.()
 })
 return {kos,shots,share:(list,f)=>list.filter(f).length/Math.max(1,list.length)}
}
window.close={
 guns(){
   const seats=new Set()
   for(let seed=1;seed<7;seed++){
     seeded(seed*31);begin(seed%2?14:15);const has=bots().map(a=>a.gun)
     for(const g of [SHOTGUN,SAWN_OFF,SNIPER,UZI,SKORPION,SW9])check(has.includes(g),'nobody has '+kit[g].name)
     check(has.filter(g=>g===SNIPER).length===1&&player.gun===undefined,'one sniper, and never the player');seats.add(has.indexOf(SNIPER))
     const before=has.join();for(const a of bots())down(player,a);play(3,()=>{player.guard=9});check(bots().map(a=>a.gun).join()===before,'a gun changed after coming back')
   }
   check(seats.size>2,'always the same sniper')
   // A bot that takes over a person's seat has a gun too, and three bots still have three guns.
   const room=Array.from({length:9},(_,i)=>({human:i>2}));deal(room);check(new Set(room.slice(0,3).map(a=>a.gun)).size===3&&room.every(a=>gunDeck.includes(a.gun)),'a room with six people')
 },
 hands(){
   begin(14);play(.3);still();const shown=a=>a.char.p.parent&&a.char.loose.children.filter(m=>m.visible).length
   const list=bots(),stock=list.find(a=>a.gun===SW9),sniper=list.find(a=>a.gun===SNIPER);check(shown(stock)>0&&stock.char.loose.children.every(m=>m.name!=='carried'||!m.visible),'the SW9 changed')
   const model=a=>a.char.loose.children.find(m=>m.name==='carried'&&m.visible)?.uuid
   for(const a of list)if(a.gun!==SW9)check(shown(a)===1&&model(a),'no model for '+kit[a.gun].name)
   // The sniper changes to a pistol up close and back again.
   const rifle=model(sniper),foe=list.find(a=>a!==sniper),p=pads()[0];at(sniper,p);at(foe,[p[0]+2,p[1],p[2]]);for(const a of actors)if(a!==sniper&&a!==foe){a.dead=9}
   sniper.route=null;sniper.roaming=false;simulate(.02);simulate(.02);check(sniper.arm===PISTOL&&model(sniper)&&model(sniper)!==rifle,'no pistol up close')
   // Everybody else in the game keeps the gun they were built with.
   open(1,1);play(.3);check(actors.every(a=>a.char.loose.children.every(m=>m.name!=='carried'||!m.visible)),'wrong gun on another level')
 },
 normal(){return close.range(1,14)},hardest(){return close.range(3,14)},mall(){return close.range(1,15)},mallHardest(){return close.range(3,15)},
 range(level,map){
   const floors=new Set(),{kos,shots,share}=fight(map,level,level*7+3,150,()=>{for(const a of bots())if(!a.dead)floors.add(Math.round(a.y/maps[map].tower.data.level))})
   const near=share(kos,d=>d<8),far=share(shots,s=>s[1]>17);check(kos.length>40&&near>.65,'KOs up close '+near.toFixed(2)+' of '+kos.length);check(far<.08,'long shots '+far.toFixed(2))
   for(const [slot,d] of shots)check(slot===SNIPER?d<31:d<17,'fired '+kit[slot]?.name+' from '+d.toFixed(1))
   check(new Set(shots.map(s=>s[0])).size>=6,'few guns used');check(floors.size===3,'floors '+[...floors])
   return Math.round(near*100)+'% of '+kos.length+' KOs within 8 m, '+Math.round(far*100)+'% long shots'
 },
chase(){return close.follow(14,[0,3.6,7.2])},mallChase(){return close.follow(15,[0,4.8,9.6])},
 follow(map,heights){
   // They come for a person who stands still, upstairs or down, and get close.
   for(const height of heights){
     seeded(9+height);begin(map,{bots:1});const spot=pads().find(p=>Math.abs(p[2]-height)<.3);check(spot,'no place at '+height);let best=99,seen=0
     const hunter=bots().find(a=>a.gun===SHOTGUN);for(const a of actors)if(a!==player&&a!==hunter)a.dead=99
     play(map===14?30:45,()=>{player.guard=9;at(player,spot);player.guard=9;for(const a of actors)if(a!==player&&a!==hunter)a.dead=99;const d=dist(hunter,player);if(Math.abs(hunter.y-player.y)<1&&sight(hunter,player)){seen++;best=Math.min(best,d)}})
     check(best<4.5&&seen>100,'never came to floor '+height+' '+best.toFixed(1)+' '+seen)
   }
 },
 grenades(){
   // Very Hard bots share one wait, on every kind of level. The others never throw.
   const notes=[]
   for(const [map,level] of [[14,3],[1,3],[1,2],[14,1]]){
     seeded(map+level);open(map,level);window.lobs=[];play(80,()=>{player.guard=9})
     const t=window.lobs.map(l=>l[0]);if(level<3){check(!t.length,'thrown on level '+level);continue}
     check(t.length>0&&t.length<=6,'grenades in 80 seconds '+t.length);check(t.every((at,i)=>!i||at-t[i-1]>=14),'too close together '+t.map(n=>n.toFixed(1)));notes.push(t.length)
   }
   return notes.join(' and ')+' in 80 seconds'
 },
 elsewhere(){   // Team levels keep their single gun below Very Hard.
   for(const map of [11,1]){const {shots}=fight(map,1,5,40);check(shots.length>10&&shots.every(s=>s[0]===SW9),'guns changed on '+map)}
 }
}
`
module.exports={checks}
if(require.main!==module)return
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{name:'close-test',setup(build){
   build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace('if(good)damage(a,target,',m=>'window.onShot?.(a,target)\n  '+m).replace('if(throwable)a.thrown=i',m=>'if(throwable)window.lobs?.push([time,a.netId])\n '+m)+fixture+checks}))
   build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace(/^requestAnimationFrame\(frame\)$/m,'')}))
 }}]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});let failed=false
 try{
   const wanted=process.env.PART?.split(',')
   await Promise.all([['guns','hands','elsewhere','grenades'],['normal','chase','mallChase'],['hardest','mall','mallHardest']].map(l=>l.filter(p=>!wanted||wanted.includes(p))).filter(l=>l.length).map(async parts=>{
     const page=await browser.newPage({viewport:{width:640,height:360}}),errors=[];page.setDefaultTimeout(240000);page.on('pageerror',e=>errors.push(e.stack.slice(0,400)))
     await page.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{};window.cues=[];localStorage.setItem('gangs-of-london.xp.v1','210000')})
     await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}));await page.goto('http://localhost:3000/index.html');await page.click('#play');await setupMap(page,0,1)
     await page.locator('.stop').nth(1).click();await page.click('#depart');await page.click('#deploy');await page.waitForSelector('#hud:not([hidden])')
     for(const part of parts){
       try{const note=await page.evaluate(p=>close[p](),part);console.log('PASS '+part+(note?' '+note:''))}
       catch(e){failed=true;console.log('FAIL '+part+' '+e.message.split('\n').slice(0,4).join(' '))}
     }
     if(errors.length){failed=true;console.log(errors.slice(0,3).join('\n'))}
   }))
 }finally{await browser.close()}
 if(failed)process.exit(1)
 console.log('Deathmatch bots: nine guns, matching models, close fights, chasing across floors, few grenades and unchanged levels passed')
})()
