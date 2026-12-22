// Turf War on every team level, with bots and for a private guest, and the
// practice range. No test hooks ship.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
let sent=[]
const room={input:data=>sent.push(['input',data]),frame:(data,ended)=>sent.push(['frame',data,ended])}
const rules={rounds:1,target:30,kills:false,bots:1,turf:true}
const at=id=>sync?sync.world[id]:actors[id]
window.s={
 solo(venue,extra={}){init(()=>{},()=>{});start([1,2],venue,false,'',{...rules,...extra},false);return !!turf},
 load(hosting){init(()=>{},()=>{});start(hosting?[1,2]:[2,1],0,false,'',rules,false,{room,hosting,seat:hosting?0:5,seats:[0,5],time:'day'});sent=[]},
 step(inbox=[],count=1,dt=.05,quiet=true){
   for(const [kind,data,ended] of inbox)if(kind==='input')onlineInput(5,data);else onlineFrame(data,ended)
   for(let i=0;i<count;i++){if(quiet)for(const a of actors){a.guard=9;if(!a.human&&a!==player)a.cd=999}tick(dt)}
   const out=sent;sent=[];return out
 },
 // Take everyone away except these, and stand them somewhere.
 only(ids){for(const [i,a] of (sync?sync.world:actors).entries())if(!ids.includes(i)){a.dead=3;a.gone=true}},
 put(id,x,z){const a=at(id);Object.assign(a,{x,z,y:ground(z),upper:false,route:null,roaming:false,cover:null,dead:0,gone:false,hp:100});a.char.a.position.set(x,a.y,z)},
 hold(){for(const [i,a] of (sync?sync.world:actors).entries())if(a.gone)a.dead=3},
 turf:()=>turf&&{at:turf.at,x:turf.zone.x,z:turf.zone.z,y:turf.zone.y,owner:turf.owner,contested:turf.contested,left:turf.left,scores:[...scores],clock,text:$('objective').lastChild.textContent,hidden:$('objective').hidden,seen:turfView.root.visible,rule:$('rule').textContent},
 left(v){turf.left=v},score(a,b){scores=[a,b]},over:()=>matchOver(),
 spots:()=>zoneSpots(groundCells()),inside:()=>actors.filter(a=>turf.inside(a)).map(a=>a.team),
 reach(){const c=groundCells();return zoneSpots(c).map(p=>c.filter(q=>dist(p,q)<=zoneRadius-.6).length)},
 ko(id){const b=at(id);b.dead=0;b.hp=50;b.guard=0;damage(player,b,200);return [...scores]},
 // The range
 people:()=>actors.map(a=>({team:a.team,x:a.x,z:a.z,dead:a.dead===Infinity?-1:a.dead,seen:a.char.a.visible,benched:!!a.benched})),
 hp:()=>player.hp,hurt(){damage(actors.find(a=>a.team!==player.team),player,60);return player.hp},
 gun:()=>({slot,rounds,name:item.name,stock:supplyTypes.map(stockOf),gear:[...loadout]}),
 rangeStock,rangeTake,call(){keys.answer=true},ready:()=>support.ready(player),side:()=>support.sides[player.team]?.kind??null,
 face(x,z){yaw=Math.atan2(player.x-x,player.z-z);pitch=0},throwOne(){beginThrow();releaseThrow()},time:()=>$('time').textContent,
 kills:()=>player.stats.kills,yaw:()=>yaw,
 seen:()=>actors.filter(a=>a.team!==player.team).map(a=>sight(player,a)&&Math.abs(Math.atan2(player.x-a.x,player.z-a.z)-yaw)<.6)
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/game.js'],bundle:true,write:false,plugins:[{name:'turf-test',setup(b){b.onLoad({filter:/[\\/]game\.js$/},a=>({contents:fs.readFileSync(a.path,'utf8')+fixture}))}}]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}),errors=[]
 const open=async()=>{
   const p=await (await browser.newContext({viewport:{width:480,height:270}})).newPage()
   p.setDefaultTimeout(180000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
   await p.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}));await p.goto('http://localhost:3000/index.html')
   await p.evaluate(()=>{document.getElementById('home').hidden=true;document.getElementById('hud').hidden=false})
   return p
 }
 const call=p=>(name,...args)=>p.evaluate(([name,args])=>s[name](...args),[name,args])
 try{
   const zones=async venues=>{
     const p=await open(),run=call(p)
     for(const venue of venues){
       assert.equal(await run('solo',venue),true);await run('step',[],2)
       const t=await run('turf'),spots=await run('spots'),room=await run('reach')
       assert.ok(spots.length>=4,'Level '+venue+' has enough places');assert.ok(room.every(n=>n>=18),'Level '+venue+' has room to stand: '+room)
       assert.ok(!t.hidden&&t.seen);assert.match(t.rule,/TURF/)
       // Real bots, left alone, get there and fight over it.
       let filled=0,both=0
       for(let i=0;i<60;i++){await run('step',[],8,.05,false);const here=await run('inside');if(here.length>=2)filled++;if(new Set(here).size===2)both++}
       const end=await run('turf');assert.ok(filled>=12,'Level '+venue+' bots reach the zone: '+filled)
       console.log('Level',venue,'places',spots.length,'busy',filled,'fought over',both,'score',end.scores.join('-'))
     }
   }
   const scoring=async()=>{
     const p=await open(),run=call(p)
     // Levels for Stash Run and Deathmatch keep their own game.
     assert.equal(await run('solo',4),false);assert.equal(await run('solo',14),false)
     await run('solo',0);await run('step',[],2)
     let t=await run('turf');const foe=(await run('people')).findIndex(a=>a.team===1)
     const settle=async(ids,n)=>{for(let i=0;i<n;i++){await run('hold');await run('step',[],1)}}
     await run('only',[0,foe]);await run('put',0,t.x,t.z);await run('put',foe,t.x+20,t.z+20);await run('left',59)
     await settle([],42);t=await run('turf');assert.equal(t.owner,0);assert.ok(t.scores[0]===2&&t.scores[1]===0,'A point a second: '+t.scores);assert.match(t.text,/HOLDING/)
     await run('put',foe,t.x+1.5,t.z);await settle([],2);t=await run('turf');assert.ok(t.contested);assert.match(t.text,/EVEN/)
     const before=t.scores;await run('put',foe,t.x+1.5,t.z);await settle([],10);assert.deepEqual((await run('turf')).scores,before,'Nobody scores while both are in it')
     assert.deepEqual(await run('ko',foe),before,'A KO scores nothing')
     await run('left',.04);await run('step',[],2);const moved=await run('turf');assert.equal(moved.at,1);assert.ok(Math.hypot(moved.x-t.x,moved.z-t.z)>4,'It moves');assert.equal(moved.owner,-1)
     await run('score',100,40);assert.equal(await run('over'),true);console.log('Turf War scoring passed')
   }
   const together=async()=>{
     const [host,guest]=await Promise.all([open(),open()]),h=call(host),g=call(guest)
     let toHost=[],toGuest=[]
     const sync=async(n,count=2)=>{for(let i=0;i<n;i++){await h('hold');[toGuest,toHost]=await Promise.all([h('step',toHost,count),g('step',toGuest,count)])}}
     await Promise.all([h('load',true),g('load',false)]);await sync(3)
     let t=await h('turf');await h('only',[0,5]);await h('put',0,t.x+20,t.z+20);await h('put',5,t.x,t.z);await g('put',5,t.x,t.z);await sync(26)
     t=await h('turf');const seen=await g('turf')
     assert.ok(t.scores[1]>=1&&t.scores[0]===0,'The guest scores on the host: '+t.scores);assert.equal(t.owner,1)
     assert.equal(seen.owner,0,'The guest sees its own crew');assert.ok(seen.scores[0]>=1&&seen.scores[1]===0);assert.equal(seen.x,t.x);assert.equal(seen.z,t.z)
     await h('left',.04);await sync(4);assert.equal((await g('turf')).at,1);assert.equal((await g('turf')).x,(await h('turf')).x);console.log('Private guest Turf War passed')
     // A false zone is refused.
     const frame=toGuest.find(p=>p[0]==='frame'),was=await g('turf')
     for(const bad of [[0,900,0,0,0,9],[0,0,0,5,0,9],'x',[0,0,0,0,0]])await g('step',[['frame',{...frame[1],turf:bad},false]],0)
     assert.equal((await g('turf')).x,was.x);console.log('Guest checks passed')
   }
   const range=async()=>{
     const p=await open(),run=call(p),xp=()=>p.evaluate(()=>[...Object.entries(localStorage)].filter(([k])=>/xp|guns|challenges|wallet|cash/.test(k)).sort().join('|'))
     await run('solo',5,{range:true,turf:false});await run('step',[],3,.05,false)
     let all=await run('people');assert.equal(all.filter(a=>a.benched).length,4);assert.ok(all.filter(a=>a.benched).every(a=>!a.seen))
     const targets=all.filter(a=>a.team);assert.equal(targets.length,5);const me=all[0],away=targets.map(a=>Math.hypot(a.x-me.x,a.z-me.z)).sort((a,b)=>a-b)
     assert.ok(away[0]<14&&away[4]>36,'Near and far: '+away.map(n=>n.toFixed(0)))
     await run('step',[],40,.05,false);for(let i=0;i<20;i++){assert.deepEqual(await run('seen'),[true,true,true,true,true],'All five stay in view of the start line');await run('step',[],6,.05,false)}
     const later=(await run('people')).filter(a=>a.team);assert.ok(later.every((a,i)=>Math.abs(a.x-targets[i].x)+Math.abs(a.z-targets[i].z)>.15),'All of them move')
     await run('step',[],200,.05,false);assert.equal(await run('hp'),100,'Nobody shoots back');assert.equal(await run('hurt'),100);assert.equal(await run('time'),'∞')
     const saved=await xp(),stock=await run('rangeStock');assert.equal(stock.guns.length,9);assert.equal(stock.throwables.length,5);assert.ok(stock.streaks.length>=18)
     for(const [id,name] of [...stock.guns,...stock.melee]){await run('rangeTake','item',id);await run('step',[],8);const g=await run('gun');assert.equal(g.slot,id<0?-1:(stock.melee.some(m=>m[0]===id)?id:g.gear[0]),name);assert.ok(g.gear.includes(id))}
     for(const [id] of stock.throwables){await run('rangeTake','item',id);await run('step',[],4);for(let i=0;i<3;i++){await run('throwOne');await run('step',[],30)}}
     await run('step',[],60);assert.ok((await run('gun')).stock.some(n=>n>=2),'Grenades come back')
     for(const [id,name] of stock.streaks){
       await run('rangeTake','streak',id);assert.ok(await run('ready'),name)
       await run('step',[],4,.05,false);await run('call');await run('step',[],3,.05,false);let kind=await run('side')
       for(let i=0;i<260&&await run('side')!==null;i++)await run('step',[],10,.05,false)
       assert.equal(await run('side'),null,name+' ends');assert.equal(kind,id,name+' can be called')
     }
     await run('ko',all.findIndex(a=>a.team));assert.ok(await run('kills')>0);await run('step',[],80);assert.equal((await run('people')).filter(a=>a.team&&!a.dead).length,5,'They get up again')
     assert.equal(await xp(),saved,'Nothing is saved');console.log('Practice range passed')
   }
   // node turf-smoke.cjs [part...] runs only those parts.
   const parts={zones:()=>Promise.all([zones([0,1,2,3,5]),zones([8,9,10,11])]),scoring,together,range},pick=process.argv.slice(2)
   await Promise.all(Object.keys(parts).filter(k=>!pick.length||pick.includes(k)).map(k=>parts[k]()))
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
