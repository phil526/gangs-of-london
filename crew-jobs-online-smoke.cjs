// The crew jobs between a real host and a real guest, on opposite sides, with
// the packets the game sends. Each one is called by the guest, then by the host.
const {chromium}=require('playwright'),fs=require('node:fs'),esbuild=require('esbuild'),assert=require('node:assert/strict')
const fixture=`
window.cues=[]
let sent=[]
const ends=[],paid=[]
const room={input:data=>sent.push(['input',data]),frame:(data,ended)=>sent.push(['frame',data,ended])}
window.net={
 load(hosting,pair,call,extras){
   bringCall(true,hosting?call?.[0]:call?.[1])
   init((...a)=>ends.push(a),(...a)=>paid.push(a));ends.length=paid.length=0
   start(hosting?pair:[...pair].reverse(),1,false,'',{rounds:1,target:30,kills:false,bots:1},false,{room,hosting,seat:hosting?0:5,seats:[0,5],time:'night'})
   if(extras)stockRound(extras)
   sent=[];cues.length=0
   for(const a of actors){a.guard=0;a.cd=999}
 },
 // Seats are shared between both browsers, so 0 is the host and 5 the guest.
 step(inbox=[],count=1,dt=.05){
   for(const [kind,data,ended] of inbox)if(kind==='input')onlineInput(5,data)
   else if(onlineFrame(data,ended)&&ended)tick(0)
   for(let i=0;i<count;i++){for(const a of actors)if(!a.human)a.cd=999;tick(dt)}
   const out=sent;sent=[]
   return out
 },
 ko(from,to,extra){const a=sync.world[from],b=sync.world[to];if(b.dead)spawn(b);b.guard=0;b.hp=100;damage(a,b,100,undefined,undefined,false,0,!!extra)},
 put(id,x,z){const a=sync.world[id];a.x=x;a.z=z;a.y=ground(z);a.guard=0;a.route=null;a.char.a.position.set(x,a.y,z)},
 press(){keys.answer=true},
 taser(){const [me]=actors;me.shotSlot=9;me.shotAt=time;sync.event(1,0,9,yaw,-.05,0);gadgets.activate(9,actors,yaw,-.05,time,me)},
 hitBike(id,value){damage(sync.world[id],support.hounds.find(b=>b.bike),value)},
 aim(id){const a=sync.world[id];yaw=Math.atan2(player.x-a.x,player.z-a.z);pitch=0},
 clear(){support.clear()},
 look(id,x,z){const a=sync.world[id];yaw=Math.atan2(a.x-x,a.z-z);pitch=0},
 bag:i=>stockOf(i),
 calls(){
   const out={walls:blockers.filter(b=>b.police).length,faces:actors.map(a=>[a.netId,a.alias?.netId??-1]).filter(p=>p[1]>=0),masked:actors.filter(a=>support.masked(a)).map(a=>a.netId),
     friends:actors.filter(a=>friendly(a)).map(a=>a.netId).sort((a,b)=>a-b),message:$('msg').textContent,lines:support.sides.map(s=>s?.line&&[s.line.x,s.line.z,!!s.line.van]),drones:support.sides.map(s=>s?.drone&&[s.drone.x,s.drone.z,s.drone.phase,s.drone.dropped])}
   return out
 },
 through(ax,az,bx,bz){const r=Math.hypot(bx-ax,bz-az);return wall({x:ax,z:az,y:0},(bx-ax)/r,(bz-az)/r,0,1.2,true)>r},
 end(score){scores=score},
 skip(){return skipFinish()},
 see(){
   const mine=support.sides[0],theirs=support.sides[1]
   return {progress:support.progress(player),ready:support.ready(player),
     mine:mine&&{kind:mine.kind,live:mine.live,age:mine.age,caller:mine.caller.netId},theirs:theirs&&{kind:theirs.kind,live:theirs.live,age:theirs.age,caller:theirs.caller.netId},
     bike:support.hounds.filter(d=>d.bike).map(b=>[b.x,b.z,b.hp,b.shots,b.team])[0],rival:$('rivalBike').hidden?'':$('rivalBike').textContent,
     dogs:support.hounds.map(d=>[d.x,d.z,d.hp,d.mode,d.team]),jammed:support.jammed(0),
     spots:actors.filter(a=>a.team===1).map(a=>{const p=support.spot(a);return p&&[p.x,p.z]}),
     skulls:fallen.size,scores,streak:player.stats.streak,kills:player.stats.kills,hp:actors.map(a=>[a.netId,a.hp]),
     flash:player.flashUntil>time,glare:!!player.glare,panel:$('support').hidden?'':$('support').textContent,
     closing:!!closing,title:$('closingTitle').textContent,ends:ends.length,paid:paid.map(p=>p[0]),cues:[...cues],arcs:actors.filter(a=>a.shockUntil>time).map(a=>a.netId),dead:actors.filter(a=>a.dead).map(a=>a.netId)}
 },
 forget(){cues.length=0},
 job(team){const s=support.sides[team];return s&&{kind:s.kind,live:s.live,age:s.age,car:!!s.bike?.form.car,bodies:(s.job?.bodies||[s.bike].filter(Boolean)).map(b=>[b.x,b.z,b.hp]),mark:s.job?.target?.netId??-1,won:s.job?.won?.netId??-1,took:[...s.job?.taken||[]].map(([a,i])=>[a.netId,i])}},
 solid:()=>blockers.length,
 purse:()=>bounties,
 tell:()=>$('msg').textContent,
 shaken:()=>player.shakeUntil>time,
 fakes:()=>[support.hacked(player.team),support.fakes(player.team)?.length||0],
 dim:()=>support.dimmed(player.team),
 spend(i){while(stockOf(i))spendPayload(player,i)},
 hurtJob(id,value){for(const b of support.hounds.filter(b=>b.tough))damage(sync.world[id],b,value)},
 wound(id,hp){sync.world[id].hp=hp}
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/game.js'],bundle:true,write:false,plugins:[{
   name:'online-support-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[\\/]audio\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace('radius=12,rate=1}={}){\n','radius=12,rate=1}={}){\n window.cues.push(name)\n')
       .replace('export function flashRinging(){\n',"export function flashRinging(){\n window.cues.push('whine')\n")
       .replace('offset=0}={}){\n',"offset=0}={}){\n if(name==='ring')window.cues.push(name)\n")}))
   }
 }]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const errors=[]
   const [host,guest]=await Promise.all([0,1].map(async()=>{
     const page=await (await browser.newContext({viewport:{width:520,height:300}})).newPage()
     page.setDefaultTimeout(120000)
     page.on('pageerror',e=>errors.push(e.message))
     await page.addInitScript(()=>localStorage.setItem('gangs-of-london.xp.v1','210000'))
     await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}))
     await page.goto('http://localhost:3000/index.html')
     await page.evaluate(()=>{document.getElementById('home').hidden=true;document.getElementById('hud').hidden=false})
     return page
   }))
   let toHost=[],toGuest=[]
   const run=(page,name,...args)=>page.evaluate(([name,args])=>net[name](...args),[name,args])
   async function sync(steps=1,count=2,dt){
     for(let i=0;i<steps;i++){
       const [a,b]=await Promise.all([run(host,'step',toHost,count,dt),run(guest,'step',toGuest,count,dt)])
       toGuest=a;toHost=b
     }
   }
   async function match(pair,call,extras){
     toHost=[];toGuest=[]
     await Promise.all([run(host,'load',true,pair,call,extras),run(guest,'load',false,pair,call,extras)])
     await run(host,'put',0,0,30);await run(host,'put',5,0,-30)
     await sync(3)
   }
   const see=async()=>Promise.all([run(host,'see'),run(guest,'see')])

   const crews={15:2,16:9,17:1,18:3,19:4,20:5,21:6,22:7,23:8,24:0,25:2}
   const job=async caller=>Promise.all([run(host,'job',caller?1:0),run(guest,'job',caller?0:1)])
   // caller 1 is the guest in seat 5, caller 0 the host in seat 0.
   async function begin(kind,caller){
     const crew=crews[kind],other=crew===8?5:8,seat=caller?5:0,rival=caller?0:5
     await match(caller?[other,crew]:[crew,other],caller?[undefined,kind]:[kind])
     for(let i=0;i<5;i++)await run(host,'ko',seat,caller?i:5+i)
     await sync(36,4);await run(host,'put',0,0,14);await run(host,'put',5,0,2);await sync(2)
     const me=caller?guest:host;await run(me,'look',seat,0,caller?14:2);await sync(1);await run(guest,'forget');await run(host,'forget')
     await run(me,'press');await sync(13)
     const [h,g]=await job(caller)
     assert.ok(h?.kind===kind&&g?.kind===kind&&h.live&&g.live,'not on both '+JSON.stringify([kind,caller,h,g,await run(me,'tell')]))
     return {me,them:caller?host:guest,seat,rival,h,g}
   }
   const close=(h,g,gap)=>h.bodies.length===g.bodies.length&&h.bodies.every((b,i)=>Math.hypot(b[0]-g.bodies[i][0],b[1]-g.bodies[i][1])<gap)
   const only=process.env.ONLY?.split(',').map(Number)
   for(let kind=15;kind<=25;kind++)if(!only||only.includes(kind))for(const caller of [1,0]){
     const at=kind+' called by the '+(caller?'guest':'host')
     let {me,them,seat,rival,h,g}=await begin(kind,caller)
     assert.ok(close(h,g,2.4),'bodies apart '+at+JSON.stringify([h.bodies,g.bodies]))
     const [wh,wg]=await Promise.all([run(host,'solid'),run(guest,'solid')])
     if([16,19,20,22].includes(kind))assert.equal(wh,wg,'different walls '+at)
     if(kind===16){let felt=false;for(let i=0;i<30&&!felt;i++){const b=(await job(caller))[0].bodies[0];await run(host,'put',rival,b[0],b[1]+(caller?3:-3));await sync(1);felt=await run(them,'shaken')}assert.ok(felt,'aim not spoiled '+at);assert.ok(!await run(me,'shaken'),'own aim spoiled')}
     if(kind===17){
       const had=await run(them,'bag',6);await run(me,'spend',6);assert.equal(await run(me,'bag',6),0)
       for(let i=0;i<60&&!(await job(caller))[0].took.some(t=>t[0]===rival);i++)await sync(1);await sync(3)
       // A second robbery can land just now. The guest hears of it a moment later.
       for(let i=0;i<10;i++){;[h,g]=await job(caller);if(g.took.length===h.took.length)break;await sync(1)}
       assert.ok(h.took.some(t=>t[0]===rival)&&g.took.length===h.took.length,'nobody robbed '+at+JSON.stringify([h,g]))
       assert.equal(await run(them,'bag',6),had-1,'bag of the robbed '+at);assert.ok(await run(me,'bag',6)>=1,'nothing delivered '+at)
     }
     if(kind===18){assert.ok(await run(them,'dim')&&!await run(me,'dim'),'dark '+at)}
     if(kind===21){assert.equal(h.mark,g.mark)
       await run(guest,'hurtJob',caller?0:5,50);await sync(2);assert.equal((await job(caller))[1].bodies[0][2],220,'a guest decided damage');await run(host,'hurtJob',rival,50);await sync(3);[h,g]=await job(caller);assert.deepEqual([h.bodies[0][2],g.bodies[0][2]],[170,170],'health '+at)}
     if(kind===22){await run(host,'put',seat,h.bodies[0][0]+0,h.bodies[0][1]+(caller?-1.4:1.4));await run(host,'wound',seat,20);await sync(20);const hp=(await see())[caller].hp.find(p=>p[0]===seat)[1];assert.ok(hp>30,'not healed '+at+' '+hp)}
     if(kind===23){assert.deepEqual(await run(them,'fakes'),[true,6],'map '+at);assert.deepEqual(await run(me,'fakes'),[false,0])}
     if(kind===25){
       assert.equal(h.mark,g.mark);const hers=h.mark;assert.ok(caller?hers<5:hers>4,'own side marked')
       await run(host,'ko',seat,hers);await sync(5);[h,g]=await job(caller);assert.deepEqual([h?.won,g?.won],[seat,seat],'winner '+at)
       assert.equal(await run(me,'purse'),1,'not paid '+at);assert.equal(await run(them,'purse'),0,'paid the wrong one '+at);await sync(20);assert.equal(await run(me,'purse'),1,'paid twice '+at)
       continue
     }
     // It ends for both, and leaves nothing solid behind.
     await sync(115,4);[h,g]=await job(caller);assert.ok((!h||h.kind!==kind)&&(!g||g.kind!==kind),'stayed '+at+JSON.stringify([h,g]))
     assert.equal(await run(host,'solid'),await run(guest,'solid'),'walls left '+at)
     console.log('PASS '+at)
   }
   assert.deepEqual(errors,[])
   console.log('Crew jobs on a host and a guest: bodies, walls, robbery, healing, damage and bounty passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
