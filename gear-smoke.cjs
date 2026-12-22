// Gun parts, crew perks and daily challenges: the rules, a match on your own
// and a private guest. No test hooks ship.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
let sent=[]
const room={input:data=>sent.push(['input',data]),frame:(data,ended)=>sent.push(['frame',data,ended])}
const rules={rounds:1,target:30,kills:false,bots:1}
const at=id=>sync?sync.world[id]:actors[id]
window.s={
 solo(crew,rival,gear){init(()=>{},()=>{});start([crew,rival],0,false,'',rules,false,null,gear);s.calm()},
 load(hosting,guestCrew,gear){init(()=>{},()=>{});start(hosting?[1,guestCrew]:[guestCrew,1],0,false,'',rules,false,{room,hosting,seat:hosting?0:5,seats:[0,5],time:'day'},gear);sent=[];s.calm()},
 calm(){for(const a of actors){a.guard=0;a.cd=a===player?0:999}clock=230},
 step(inbox=[],count=1,dt=.05){
   for(const [kind,data,ended] of inbox)if(kind==='input')onlineInput(5,data);else onlineFrame(data,ended)
   for(let i=0;i<count;i++){for(const a of actors){if(!a.human&&a!==player){a.cd=999;if(!sync?.guest){a.dead=3;a.gone=true}}}clock=230;tick(dt)}
   const out=sent;sent=[];return out
 },
 gun:()=>({name:item.name,capacity:item.capacity,load:item.load,lift:item.lift,zoom:item.zoom,delay:item.delay,draw:item.draw,rounds,quiet:!!item.quiet}),
 fire(on){keys.fire=on},equip,
 fired:()=>({spent:[...sync.world[5].remote.spent],parts:sync.world[5].remote.parts}),
 ko(id,headshot=false,slot){const b=at(id);b.dead=0;b.gone=false;b.hp=50;b.guard=0;player.shotSlot=slot??player.shotSlot;damage(player,b,200,undefined,undefined,headshot)},
 shotBy(id,slot,value=5){const a=at(id);a.shotSlot=slot;player.guard=0;player.hp=100;arcs.clear?.();const n=document.querySelectorAll('#hud *').length;damage(a,player,value);return {recover:player.recover,n}},
 quiet:id=>silenced(at(id)),slotOf(id,slot){at(id).shotSlot=slot},
 award:()=>matchReward(),note:()=>document.getElementById('awardNote').hidden?null:document.getElementById('awardNote').textContent,
 run(){player.x=0;player.z=30;yaw=0;keys.KeyW=1;keys.ShiftLeft=1},pos:()=>[player.x,player.z],
 frag(id){const b=at(id);b.dead=0;b.gone=false;b.hp=100;b.guard=0;return b.faction}
}
`
const memory=`globalThis.localStorage??={d:{},getItem(k){return this.d[k]??null},setItem(k,v){this.d[k]=String(v)},removeItem(k){delete this.d[k]}};`
;(async()=>{
 // The rules on their own.
 const bundle=(await esbuild.build({stdin:{contents:`export * from './src/attachments.js';export * as P from './src/perks.js';export * as C from './src/challenges.js';export * as R from './src/ranks.js';export * as K from './src/kit.js'`,resolveDir:__dirname},bundle:true,write:false,format:'cjs',platform:'node',banner:{js:memory}})).outputFiles[0].text
 const m={exports:{}};new Function('module','exports','require',bundle)(m,m.exports,require)
 const {parts,partsOf,validBits,validRows,fitted,recordGun,knockouts,togglePart,cycleParts,fittedBits,fittedRows,partOpen,gunKey,SIGHT,GRIP,SUPPRESSOR,MAGAZINE,P,C,R,K}=m.exports,store=globalThis.localStorage
 const {kit,SW9,PISTOL,SHOTGUN,SNIPER,MELEE,CROSSBOW,SAWN_OFF}=K
 const unlocked=[];for(let i=1;i<=50;i++){const p=recordGun(SW9);if(p)unlocked.push([i,p])}
 assert.deepEqual(unlocked,[[5,SIGHT],[15,GRIP],[30,SUPPRESSOR],[50,MAGAZINE]]);assert.equal(knockouts(SW9),50);assert.equal(knockouts(PISTOL),0)
 assert.equal(recordGun(MELEE),null);assert.equal(togglePart(PISTOL,SIGHT),false,'Not earned yet')
 togglePart(SW9,SIGHT);togglePart(SW9,GRIP);togglePart(SW9,MAGAZINE);assert.equal(fittedBits(SW9),GRIP|MAGAZINE,'Two at most')
 togglePart(SW9,GRIP);assert.equal(fittedBits(SW9),MAGAZINE);assert.deepEqual(fittedRows(),[[SW9,MAGAZINE]])
 const seen=new Set();for(let i=0;i<11;i++){cycleParts(SW9);seen.add(fittedBits(SW9))}
 assert.equal(seen.size,11,'One button reaches nothing, four parts and six pairs')
 assert.ok(validBits(SW9,3)&&!validBits(SW9,7)&&!validBits(CROSSBOW,MAGAZINE)&&!validBits(MELEE,1)&&!validBits(SW9,1.5)&&!validBits(SW9,-1))
 assert.ok(validRows([[SW9,3]])&&validRows([])&&!validRows([[SW9,3],[SW9,1]])&&!validRows([[99,1]])&&!validRows([[SW9]])&&!validRows({}))
 for(const bad of ['nonsense','{"ko":{"SW9":-4},"fit":{"SW9":99}}','null','{"ko":5}']){store.setItem(gunKey,bad);if(bad!=='nonsense')assert.equal(knockouts(SW9),0);assert.equal(typeof fittedBits(SW9),'number')}
 store.setItem(gunKey,'{"ko":{"SW9":1},"fit":{"SW9":1}}');assert.equal(fittedBits(SW9),0,'A part has to be earned')
 for(let slot=0;slot<kit.length;slot++)for(let bits=0;bits<16;bits++)if(validBits(slot,bits)){
   const g=fitted(slot,bits);assert.equal(g.points,kit[slot].points,'Damage never changes');assert.ok(g.capacity>=kit[slot].capacity)
   for(let crew=0;crew<10;crew++){const h=P.handling(slot,crew,bits);assert.equal(h.points,kit[slot].points);assert.equal(h.capacity,g.capacity);assert.equal(h.name,kit[slot].name)
     assert.equal(h.load!==g.load,crew===9&&!kit[slot].gadget&&slot!==MELEE);assert.equal(h.delay!==g.delay,crew===4&&slot===MELEE)}
 }
 assert.equal(P.perks.length,10);assert.equal(new Set(P.perks.map(p=>p.name)).size,10)
 console.log('Gun part and perk rules passed')

 const days=new Set()
 for(let i=0;i<400;i++){const day=C.today(new Date(2027,0,1+i)),hand=C.deal(day,()=>true);assert.deepEqual(hand,C.deal(day,()=>true));assert.equal(new Set(hand).size,3);hand.forEach(id=>days.add(id))
   assert.ok(C.deal(day,()=>false).every(id=>C.pool[id].item===undefined))}
 assert.equal(days.size,Object.keys(C.pool).length,'Every challenge comes up')
 const put=(ids,have,day=C.today())=>store.setItem(C.challengeKey,JSON.stringify({day,ids,have}))
 put(['knife','kos','wins'],[4,0,0]);const ko={kind:'ko',slot:MELEE,streak:1}
 assert.deepEqual(C.track(ko).map(c=>c.id),['knife']);assert.deepEqual(C.track(ko),[],'Paid once');assert.deepEqual(C.challenges().map(c=>c.have),[5,2,0]);assert.ok(C.challenges()[0].done)
 put(['knife','kos','wins'],[5,9,1],'2020-01-01');assert.ok(C.challenges().every(c=>c.have===0),'A new day starts again')
 for(const bad of ['{','{"day":"x"}',JSON.stringify({day:C.today(),ids:['a','b','c'],have:[0,0,0]}),JSON.stringify({day:C.today(),ids:['knife','kos','wins'],have:[99,0,0]})]){store.setItem(C.challengeKey,bad);assert.equal(C.challenges().length,3)}
 const report=R.report(0,1000,25,50,400);assert.equal(report.kos,525);assert.equal(report.bonus,400);assert.throws(()=>R.report(0,100,0,0,200))
 console.log('Challenge rules passed')

 const js=(await esbuild.build({entryPoints:['src/game.js'],bundle:true,write:false,plugins:[{name:'gear-test',setup(b){b.onLoad({filter:/[\\/]game\.js$/},a=>({contents:"import {matchReward} from './kill-award.js'\n"+fs.readFileSync(a.path,'utf8')+fixture}))}}]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}),errors=[]
 const day=C.today()
 const open=async(guns,challenge)=>{
   const p=await (await browser.newContext({viewport:{width:480,height:270}})).newPage()
   p.setDefaultTimeout(120000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
   await p.addInitScript(([guns,challenge])=>{if(guns)localStorage.setItem('gangs-of-london.guns.v1',guns);if(challenge)localStorage.setItem('gangs-of-london.challenges.v1',challenge);localStorage.setItem('gangs-of-london.xp.v1','200000')},[guns,challenge])
   await p.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}));await p.goto('http://localhost:3000/index.html')
   await p.evaluate(()=>{document.getElementById('home').hidden=true;document.getElementById('hud').hidden=false})
   return p
 }
 const call=p=>(name,...args)=>p.evaluate(([name,args])=>s[name](...args),[name,args])
 const gear=[SW9,PISTOL,MELEE,6],all=JSON.stringify({ko:{SW9:60,PISTOL:14},fit:{SW9:MAGAZINE|SUPPRESSOR}})
 try{
   const alone=async()=>{
     const p=await open(all,JSON.stringify({day,ids:['pistol','heads','assists'],have:[7,0,0]})),run=call(p)
     await run('solo',9,1,gear);await run('step',[],2)
     let g=await run('gun');assert.equal(g.name,'SW9');assert.equal(g.capacity,Math.ceil(kit[SW9].capacity*4/3));assert.equal(g.rounds,g.capacity);assert.ok(g.quiet);assert.ok(Math.abs(g.load-kit[SW9].load*.88)<1e-9,'Punks reload faster')
     assert.equal(await run('quiet',0),false);await run('slotOf',0,SW9);assert.equal(await run('quiet',0),true);await run('slotOf',0,PISTOL);assert.equal(await run('quiet',0),false)
     // The fifteenth pistol KO unlocks a part and the eighth today ends a challenge.
     await run('ko',5,true,PISTOL);await run('step',[],1)
     assert.match(await run('note'),/CHALLENGE DONE.*8 pistol KOs/);await run('step',[],70);assert.match(await run('note'),/PISTOL.*UNLOCKED/);await run('step',[],70);assert.equal(await run('note'),null)
     const saved=await p.evaluate(()=>[JSON.parse(localStorage.getItem('gangs-of-london.guns.v1')),JSON.parse(localStorage.getItem('gangs-of-london.challenges.v1')),Number(localStorage.getItem('gangs-of-london.xp.v1'))])
     assert.equal(saved[0].ko.PISTOL,15);assert.equal(saved[0].ko.SW9,60);assert.deepEqual(saved[1].have,[8,1,0])
     const award=await run('award');assert.equal(award.bonus,400);assert.equal(award.after-award.before,462.5);assert.equal(saved[2],200462,'The half is kept under its own key')
     console.log('Parts, unlocks and challenge XP in a match passed')
     // Crews.
     const pace=async crew=>{await run('solo',crew,crew===1?2:1,gear);await run('step',[],2);await run('run');await run('step',[],8);const a=await run('pos');await run('step',[],20);const b=await run('pos');return Math.hypot(a[0]-b[0],a[1]-b[1])}
     assert.equal((await run('shotBy',5,SW9)).recover,4)
     const plain=await pace(7),quick=await pace(1);assert.ok(quick>plain*1.02&&quick<plain*1.07,'Roadmen sprint faster: '+[plain,quick])
     await run('solo',5,1,gear);await run('step',[],2);assert.equal((await run('shotBy',5,SW9)).recover,3)
     await run('solo',7,1,gear);await run('step',[],2);g=await run('gun');assert.ok(Math.abs(g.lift-kit[SW9].lift*.85)<1e-9)
     await run('solo',3,1,gear);await run('step',[],2);g=await run('gun');assert.ok(Math.abs(g.draw-.235*.75)<1e-9)
     console.log('Crew perks in a match passed')
   }
   const together=async()=>{
     const [host,guest]=await Promise.all([open(),open(all)]),h=call(host),g=call(guest)
     let toHost=[],toGuest=[]
     const sync=async(n,count=2,dt)=>{for(let i=0;i<n;i++)[toGuest,toHost]=await Promise.all([h('step',toHost,count,dt),g('step',toGuest,count,dt)])}
     await Promise.all([h('load',true,9,gear),g('load',false,9,gear)]);await sync(4)
     const big=Math.ceil(kit[SW9].capacity*4/3)
     assert.deepEqual((await h('fired')).parts,[[SW9,MAGAZINE|SUPPRESSOR]]);assert.equal((await g('gun')).capacity,big)
     // Empty the bigger magazine. The host counts every round of it.
     await g('fire',true);let most=0
     for(let i=0;i<160&&most<big;i++){await sync(1,1);most=Math.max(most,(await h('fired')).spent[SW9])}
     assert.equal(most,big,'The host allows the bigger magazine');await g('fire',false)
     await sync(3);assert.equal(await h('quiet',5),true);assert.equal(await g('quiet',5),true)
     await h('slotOf',0,SW9);assert.equal(await g('quiet',0),false,'The host has no suppressor')
     await sync(24);assert.equal((await g('gun')).rounds,big);await g('fire',true);await sync(3,1);await g('fire',false);await sync(2)
     assert.ok((await h('fired')).spent[SW9]<8,'The quicker Punk reload is accepted')
     console.log('Private guest parts passed')
     // A later claim changes nothing, and a false one is refused.
     const packet=toHost.find(p=>p[0]==='input');assert.ok(packet)
     const tries=[[[SW9,15]],[[MELEE,1]],[[SW9,1],[SW9,2]],'all']
     for(const parts of tries){const before=await h('fired');await h('step',[['input',{...packet[1],parts}]],1);assert.deepEqual((await h('fired')).parts,before.parts)}
     await sync(2);assert.deepEqual((await h('fired')).parts,[[SW9,MAGAZINE|SUPPRESSOR]]);console.log('Host checks on guest parts passed')
   }
   await Promise.all([alone(),together()])
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
