// Bot teamwork: answering a marker, helping a teammate, arriving together and
// looking after the bag, offline and for a private guest. No test hooks ship.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
let sent=[]
const room={input:data=>sent.push(['input',data]),frame:(data,ended)=>sent.push(['frame',data,ended])}
const rules={rounds:1,target:30,kills:false,bots:1}
window.s={
 solo(venue,stashed){init(()=>{},()=>{});start([1,2],venue,!!stashed,'',rules,false);s.calm()},
 load(hosting){init(()=>{},()=>{});start(hosting?[1,2]:[2,1],0,false,'',rules,false,{room,hosting,seat:hosting?0:5,seats:[0,5],time:'day'});sent=[];s.calm()},
 calm(){for(const a of actors){a.guard=0;a.cd=999;a.order=null}clock=230},
 step(inbox=[],count=1,dt=.05){
   for(const [kind,data,ended] of inbox)if(kind==='input')onlineInput(5,data);else onlineFrame(data,ended)
   for(let i=0;i<count;i++){for(const a of actors){if(!a.human)a.cd=999;a.guard=9;if(a.gone&&!sync?.guest)a.dead=3}tick(dt)}
   const out=sent;sent=[];return out
 },
 put(id,x,z){const a=sync?sync.world[id]:actors[id];Object.assign(a,{x,z,y:ground(z),upper:false,route:null,roaming:false,cover:null,order:null,dead:0,gone:false,hp:100,guard:9});a.char.a.position.set(x,a.y,z)},
 away(ids){for(const [i,a] of (sync?sync.world:actors).entries())if(ids.includes(i)){a.dead=3;a.gone=true}},
 // Look at a rival or a spot on the ground and press the real marker button.
 mark(id,x,z){
   const a=id===null?{x,z}:sync?sync.world[id]:actors[id],r=Math.hypot(player.x-a.x,player.z-a.z)
   yaw=Math.atan2(player.x-a.x,player.z-a.z);pitch=id===null?-Math.atan(eyeHeight(player)/r):0
   human(.0001);contacts.ready=0;keys.ping=true
 },
 see(){return actors.map((a,i)=>({id:a.netId??i,n:a.n,team:a.team,x:a.x,z:a.z,order:a.order&&[a.order.x,a.order.z,a.order.actor?(a.order.actor.netId??actors.indexOf(a.order.actor)):-1],human:!!a.human||a===player,carrier:stash?.carrier===a}))},
 text:()=>$('msg').textContent,ping(){keys.ping=true},
 raw(mark){const by=sync.world[5];by.markAt=0;for(const a of actors)a.order=null;crewMark(by,mark);return actors.filter(a=>a.order).map(a=>a.netId)},
 twice(mark){const by=sync.world[5];by.markAt=0;for(const a of actors)a.order=null;crewMark(by,mark);for(const a of actors)a.order=null;crewMark(by,mark);return actors.filter(a=>a.order).length},
 bag(id){stash.carrier=actors[id];stash.age=9;stash.drop=null},
 raid:()=>stash.raid,sees:(a,b)=>sight(sync?sync.world[a]:actors[a],sync?sync.world[b]:actors[b]),
 interest,pacing,escorts,validMark:squadMark
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/game.js'],bundle:true,write:false,plugins:[{name:'squad-test',setup(b){b.onLoad({filter:/[\\/]game\.js$/},a=>({contents:"import {validMark as squadMark} from './squad.js'\n"+fs.readFileSync(a.path,'utf8')+fixture}))}}]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}),errors=[]
 const open=async()=>{
   const p=await (await browser.newContext({viewport:{width:480,height:270}})).newPage()
   p.setDefaultTimeout(120000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
   await p.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}));await p.goto('http://localhost:3000/index.html')
   await p.evaluate(()=>{document.getElementById('home').hidden=true;document.getElementById('hud').hidden=false})
   return p
 }
 const call=p=>(name,...args)=>p.evaluate(([name,args])=>s[name](...args),[name,args])
 const gap=(a,x,z)=>Math.hypot(a.x-x,a.z-z)
 try{
   const alone=async()=>{
     const p=await open(),run=call(p)
     // Small decisions first.
     const rules=await p.evaluate(()=>{
       const T=(o)=>({team:0,x:0,z:0,...o}),foe={team:1,x:20,z:0},out={}
       const lead=T({x:10}),back=T({x:-4}),near=T({x:9})
       out.waits=s.pacing(lead,foe,[lead,back],1,.05);out.together=s.pacing(lead,foe,[lead,near],1,.05)
       let n=0;const slow=T({x:10});for(let i=0;i<200;i++)if(s.pacing(slow,foe,[slow,back],i*.05,.05)<1)n++;out.wait=n*.05
       const mate=T({spotted:foe});out.help=s.interest(lead,foe,true,[lead,mate],null);out.plain=s.interest(lead,foe,true,[lead],null)
       out.bag=s.interest(lead,foe,true,[lead],T({x:12}));out.marks=[[0,0,0,-1],[0,0,0,9],[0,0,0,10],[99,0,0,1],[0,0,0,1.5],[0,0,0],null].map(s.validMark)
       return out
     })
     assert.equal(rules.waits,.5);assert.equal(rules.together,1);assert.ok(rules.wait>3&&rules.wait<7,'Never waits for long: '+rules.wait)
     assert.ok(rules.help>rules.plain&&rules.bag>rules.plain);assert.deepEqual(rules.marks,[true,true,false,false,false,false,false])
     console.log('Waiting, helping and marker rules passed')

     // Mark a rival: the two nearest free teammates go, and nobody else.
     await run('solo',0);await run('put',0,0,30);await run('step',[],2)
     let all=await run('see');const mates=all.filter(a=>a.team===all[0].team&&a.id).map(a=>a.id),foes=all.filter(a=>a.team!==all[0].team).map(a=>a.id)
     await run('away',foes.slice(1))
     await run('put',foes[0],0,18);for(const [i,m] of mates.entries())await run('put',m,i%2?4:-4,33+i)
     assert.ok(await run('sees',0,foes[0]),'The rival is in plain view')
     await run('mark',foes[0]);await run('step',[],1,.01)
     all=await run('see');const sent=all.filter(a=>a.order)
     assert.equal(sent.length,2,'Two answer');assert.ok(sent.every(a=>a.team===all[0].team&&a.order[2]===foes[0]))
     assert.match(await run('text'),/ARE ON IT/);console.log('Marking a rival sends two teammates passed')

     // Mark the ground: they walk to it, then carry on as before.
     await run('away',foes)
     for(const [i,m] of mates.entries())await run('put',m,i%2?4:-4,34+i)
     await run('put',0,0,30);await run('mark',null,0,21);await run('step',[],1,.01)
     all=await run('see');const going=all.filter(a=>a.order);assert.equal(going.length,2)
     const [x,z]=going[0].order,start=going.map(a=>gap(a,x,z)),closest=[...start]
     for(let i=0;i<30;i++){await run('step',[],4);const now=await run('see');going.forEach((g,k)=>{closest[k]=Math.min(closest[k],gap(now.find(a=>a.id===g.id),x,z))})}
     assert.ok(closest.some(v=>v<2)&&closest.every((v,i)=>v<start[i]*.6),'They reach the mark: '+closest)
     await run('step',[],60);assert.ok((await run('see')).every(a=>!a.order),'It ends');console.log('Marking a place passed')

     // Stash Run: at least two stay with the runner.
     await run('solo',4,true);await run('step',[],2)
     all=await run('see');const raid=await run('raid'),raiders=all.filter(a=>a.team===raid),runner=raiders.find(a=>!a.human)
     await run('away',all.filter(a=>a.team!==raid).map(a=>a.id))
     await run('bag',runner.id);await run('step',[],110)
     all=await run('see');const c=all.find(a=>a.carrier)||all.find(a=>a.id===runner.id)
     assert.ok(all.filter(a=>a.team===raid&&!a.human&&a.id!==c.id&&gap(a,c.x,c.z)<9).length>=2,'Two go with the bag: '+all.filter(a=>a.team===raid).map(a=>gap(a,c.x,c.z).toFixed(1)))
     console.log('Stash escort passed')

     // Everyone for themselves: a marker is only a marker.
     await run('solo',14);await run('step',[],2);await run('ping');await run('step',[],1)
     assert.ok((await run('see')).every(a=>!a.order));console.log('Deathmatch has no orders passed')
   }
   const together=async()=>{
     const [host,guest]=await Promise.all([open(),open()]),h=call(host),g=call(guest)
     let toHost=[],toGuest=[]
     const sync=async(n,count=2,dt)=>{for(let i=0;i<n;i++)[toGuest,toHost]=await Promise.all([h('step',toHost,count,dt),g('step',toGuest,count,dt)])}
     await Promise.all([h('load',true),g('load',false)]);await sync(3)
     // The guest is seat 5. Seats 6 to 9 are the guest's crew, 0 to 4 the rivals.
     await h('away',[1,2,3,4]);await h('put',0,0,-14);await h('put',5,0,-30)
     for(const i of [6,7,8,9])await h('put',i,(i%2?4:-4),-30-i%3)
     await sync(6);await g('put',5,0,-30);await sync(2)
     await g('mark',0);await sync(3,1,.02)
     const seen=(await h('see')).filter(a=>a.order)
     assert.equal(seen.length,2,'The host sends two');assert.ok(seen.every(a=>a.id>5&&a.order[2]===0),'From the crew of the guest')
     assert.match(await g('text'),/ARE ON IT/);console.log('Private guest marker passed')
     // Things a guest cannot do.
     await h('put',5,0,-30);await h('put',0,0,-14)
     assert.ok((await h('raw',[0,-14,0,0])).every(i=>i>5));assert.equal((await h('raw',[0,-14,0,7])).length,0,'Not a teammate')
     await h('away',[0]);assert.equal((await h('raw',[0,-14,0,0])).length,0,'Not somebody already down')
     assert.equal(await h('twice',[0,-20,0,-1]),0,'Not many at once');console.log('Host checks on guest markers passed')
   }
   await Promise.all([alone(),together()])
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
