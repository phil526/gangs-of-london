// A host and a guest on opposite sides exchange the real packets for faction
// calls, Taser KOs, teammate markers and the closing shot. No server is used.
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
 forget(){cues.length=0}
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

   // The guest earns, sees and spends a charge the host keeps.
   await match([5,1])
   for(let i=0;i<5;i++)await run(host,'ko',5,i)
   await sync(3)
   let [h,g]=await see()
   assert.equal(g.progress,5);assert.ok(g.ready);assert.ok(g.cues.includes('ready'));assert.match(g.panel,/OFF THE LEAD.*CALL/)
   assert.match(h.panel,/EYE IN THE SKY0 \/ 5/,'the other side has nothing yet')
   await run(host,'ko',0,5);await sync(2);[,g]=await see();assert.ok(g.ready,'charge kept after a KO')
   await sync(36,4);[,g]=await see();assert.ok(!g.dead.includes(5),'guest back in')
   await run(host,'put',5,0,-30);await run(host,'put',0,0,0)
   await sync(2);await run(guest,'press');await sync(5)
   ;[h,g]=await see()
   assert.deepEqual([h.theirs?.kind,h.theirs?.caller,g.mine?.kind,g.mine?.caller],[1,5,1,5])
   await sync(11);[h,g]=await see()
   assert.ok(h.theirs.live&&g.mine.live&&!g.ready&&g.progress===0,'one charge spent on the host')
   assert.equal(h.dogs.length,2);assert.equal(g.dogs.length,2)
   assert.ok(g.dogs.every((d,i)=>d[4]===0&&h.dogs[i][4]===1&&Math.hypot(d[0]-h.dogs[i][0],d[1]-h.dogs[i][1])<1.6),'dogs follow the host')
   assert.equal(g.cues.filter(c=>c==='dogCall').length,1,'one phone call')
   assert.equal(g.cues.filter(c=>c==='loose').length,1,'dogs let loose for the guest')
   await run(host,'ko',5,1,true);await sync(3);[h,g]=await see()
   assert.equal(g.progress,0);assert.equal(g.kills,6);assert.equal(g.streak,0,'support KO never builds a streak')
   await run(host,'clear');await sync(3);[,g]=await see();assert.ok(!g.mine&&!g.dogs.length)
   console.log('Guest streak, kept charge, one call, mirrored dogs and support KO passed')

   // Dead Signal from the host jams the guest, with frozen markers for the host.
   await match([8,0])
   for(let i=5;i<10;i++)await run(host,'ko',0,i)
   await sync(36,4);await run(guest,'forget')
   await run(host,'put',0,0,34);await run(host,'put',5,3,-40);await sync(2);await run(host,'press');await sync(13)
   ;[h,g]=await see()
   assert.ok(h.mine.live&&g.theirs.live&&g.jammed&&!h.jammed,'jam')
   assert.ok(h.spots.some(Boolean),'snapshot');assert.ok(g.cues.includes('ring')&&g.cues.includes('jam'),'phones ring for the guest')
   await run(host,'ko',0,6);await run(host,'ko',0,7);await sync(3);[h,g]=await see()
   assert.equal(g.skulls,2,'guest sees both teammates while jammed');assert.equal(h.skulls,0)
   await sync(36,4);[,g]=await see();assert.equal(g.skulls,0,'marks end with each respawn')
   await run(host,'clear');await sync(2)

   // A guest Police call and a Taser KO, both confirmed by the host.
   for(let i=0;i<5;i++)await run(host,'ko',5,i)
   await sync(36,4);await run(guest,'press');await sync(14);[h,g]=await see()
   assert.ok(g.mine?.kind===0&&g.mine.live&&h.theirs.live,'guest helicopter')
   await run(host,'clear');await run(host,'put',0,0,20);await run(host,'put',5,0,28);await run(host,'put',1,9,40);await sync(3)
   const before=(await see())[0].scores[0]
   await run(host,'aim',5);await run(host,'taser');await sync(2);[h,g]=await see()
   assert.equal(h.scores[0],before+1);assert.equal(g.scores[1],before+1);assert.ok(g.dead.includes(5)&&g.cues.includes('shock'),'taser on the guest')
   console.log('Jam, frozen snapshots, ringing phones, guest skulls, helicopter and Taser passed')

   // The guest's own Two Up: one bike on both screens, its shots and its end.
   await match([1,6])
   for(let i=0;i<5;i++)await run(host,'ko',5,i)
   await sync(36,4);await run(host,'put',5,0,-20);await run(host,'put',0,0,4);await sync(2);await run(guest,'forget');await run(guest,'press');await sync(12)
   ;[h,g]=await see()
   assert.ok(g.mine?.kind===6&&g.mine.live&&h.theirs.live&&h.bike&&g.bike,'bike on both '+JSON.stringify([g.mine,h.theirs]))
   assert.ok(h.bike[4]===1&&g.bike[4]===0&&Math.hypot(h.bike[0]-g.bike[0],h.bike[1]-g.bike[1])<2.2,'bike follows the host')
   assert.match(h.rival,/ENEMY BIKE/);assert.equal(g.rival,'');assert.match(g.panel,/TWO UP/)
   for(let i=0;i<34&&!(await run(guest,'see')).bike?.[3];i++)await sync(1)
   await sync(6);[h,g]=await see()
   assert.ok(g.bike[3]>0&&Math.abs(g.bike[3]-h.bike[3])<=3,'guest sees the shots '+g.bike+' / '+h.bike)
   assert.equal(g.cues.filter(c=>c==='dispatch').length,1);assert.equal(g.cues.filter(c=>c==='bikeStart').length,1)
   await run(guest,'hitBike',0,60);await sync(2);[h,g]=await see();assert.equal(g.bike[2],450,'a guest cannot decide damage')
   await run(host,'hitBike',0,60);await sync(3);[h,g]=await see()
   assert.equal(h.bike[2],390);assert.equal(g.bike[2],390);assert.ok(g.cues.includes('bikeClank'))
   await run(host,'hitBike',0,400);await sync(3);[h,g]=await see()
   assert.ok(!h.bike&&!g.bike&&!g.mine,'wrecked on both');assert.equal(g.cues.filter(c=>c==='bikeCut').length,1);assert.equal(h.rival,'')
   assert.equal(g.progress,0)
   console.log('Guest bike, mirrored shots, host damage and wreck passed')

   // Undercover: the guest officer looks like the host's own crew to the host.
   await match([1,0],[undefined,10])
   for(let i=0;i<5;i++)await run(host,'ko',5,i)
   await sync(36,4);await run(host,'put',0,0,20);await run(host,'put',5,0,6);await sync(3);await run(guest,'forget');await run(guest,'press');await sync(13)
   let c=await run(host,'calls'),d=await run(guest,'calls');[h,g]=await see()
   assert.ok(g.mine?.kind===10&&g.mine.live&&h.theirs.kind===10,'disguise call '+JSON.stringify([g.mine,h.theirs]))
   assert.equal(c.faces.length,1);assert.deepEqual(c.faces,d.faces);assert.equal(c.faces[0][0],5);assert.ok(c.faces[0][1]<5,'copied a rival')
   assert.deepEqual(c.friends,[0,1,2,3,4,5],'host takes the guest for a friend');assert.deepEqual(d.friends,[5,6,7,8,9],'guest keeps its own side')
   assert.ok(!c.message.includes('UNDERCOVER')&&d.message.includes('YOU ARE'),'who was told: '+c.message+' / '+d.message)
   await run(host,'ko',0,5);await sync(2);c=await run(host,'calls');d=await run(guest,'calls')
   assert.ok(!c.faces.length&&!d.faces.length&&!c.masked.length,'real face on the knock-out')
   assert.equal((await see())[1].progress,0,'charge spent')

   // Call for Backup from the host: one solid line in both games, and gone after.
   await match([0,1],[11])
   for(let i=5;i<10;i++)await run(host,'ko',0,i)
   await sync(36,4);let clear=await run(guest,'calls');assert.equal(clear.walls,0)
   await run(host,'put',0,0,20);await run(host,'put',5,0,8);await run(host,'look',0,0,8);await sync(2);await run(host,'press');await sync(30,4)
   c=await run(host,'calls');d=await run(guest,'calls');[h,g]=await see()
   assert.ok(h.mine?.kind===11&&g.theirs?.kind===11&&c.lines[0]&&d.lines[1],'line on both '+c.message)
   assert.ok(Math.hypot(c.lines[0][0]-d.lines[1][0],c.lines[0][1]-d.lines[1][1])<.01&&c.walls>8&&c.walls===d.walls,'same walls '+c.walls+' '+d.walls)
   const [lx,lz]=c.lines[0];for(const p of [host,guest]){assert.equal(await run(p,'through',lx,lz-3,lx,lz+.8),false,'shot from the front');assert.equal(await run(p,'through',lx,lz+.8,lx,lz-3),false,'shot from behind')}
   await sync(80,4);c=await run(host,'calls');d=await run(guest,'calls');assert.deepEqual([c.walls,d.walls,c.lines[0]||null,d.lines[1]||null],[0,0,null,null],'line left behind')

   // A guest's drone: the host checks and spends the bag, and both see one drop.
   await match([1,8],[undefined,14],[0,0,1,0,0])
   for(let i=0;i<5;i++)await run(host,'ko',5,i)
   await sync(36,4);await run(host,'put',0,0,16);await run(host,'put',5,0,2);await sync(3)
   assert.equal(await run(guest,'bag',7),1);await run(guest,'forget');await run(guest,'press');await sync(13)
   c=await run(host,'calls');d=await run(guest,'calls');[h,g]=await see()
   assert.ok(g.mine?.kind===14&&c.drones[1]&&d.drones[0],'drone on both '+d.message);assert.equal(await run(guest,'bag',7),0,'one smoke from the bag');assert.equal(g.progress,0)
   await sync(70,2);c=await run(host,'calls');d=await run(guest,'calls');[h,g]=await see()
   assert.equal(g.cues.filter(k=>k==='droneDrop').length,1,'one drop on the guest');assert.ok(!c.drones[1]&&!d.drones[0],'drone stayed')
   // With an empty bag the guest hears why, and keeps the call.
   for(let i=0;i<5;i++)await run(host,'ko',5,i)
   await sync(36,4);await run(guest,'press');await sync(4);d=await run(guest,'calls');[h,g]=await see()
   assert.ok(d.message.includes('NO SMOKE')&&g.ready&&!g.mine&&!h.theirs,'refused '+d.message)
   console.log('Guest disguise, host shield line and guest drone on both screens passed')
   await match([8,0])

   // Each browser holds, settles and pays once from the final packet.
   await run(host,'end',[30,12]);await sync(3,1);[h,g]=await see()
   assert.ok(h.closing&&g.closing);assert.deepEqual([h.title,g.title],['VICTORY','DEFEAT'])
   assert.deepEqual([h.paid,g.paid],[[[30,12]],[[12,30]]])
   await sync(3,3);assert.equal(await run(guest,'skip'),true);await sync(1);[h,g]=await see()
   assert.equal(g.ends,1);assert.equal(h.ends,0,'a guest skip is local')
   await sync(6,4);[h,g]=await see();assert.deepEqual([h.ends,g.ends,h.paid.length,g.paid.length],[1,1,1,1])
   assert.deepEqual(errors,[])
   console.log('Closing shot, private skip and one settlement on each browser passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
