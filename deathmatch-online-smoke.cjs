// A private Deathmatch room through the real menus: a host and a guest pick
// seats, start on Alderwick Estate, climb the floors, score and see the result.
// Uses the same-browser room transport, so no server is contacted.
const {setupMap}=require('./match-fixture.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
window.world=()=>({venue:active,solo,clock,seat:player.netId,scores:[...scores],over:matchOver(),
 people:actors.map(a=>({id:a.netId,team:a.team,faction:a.faction,n:a.n,x:a.x,y:a.y,z:a.z,upper:+a.upper,hp:a.hp,dead:!!a.dead,kills:a.stats.kills,deaths:a.stats.deaths})).sort((a,b)=>a.id-b.id),
 mine:$('pScore').textContent,best:$('rScore').textContent,friends:actors.filter(a=>a!==player&&friendly(a)).length})
window.step=(dt=.05,count=1)=>{for(let i=0;i<count;i++){for(const a of actors)if(!a.human){a.cd=999;a.route=null}tick(dt)}return world()}
// Only the host's word counts, so places and knockouts are set there.
window.put=(id,x,z,y)=>{const a=sync.world[id];Object.assign(a,{x,z,y,upper:y,guard:0,route:null});a.char.a.position.set(x,y,z)}
window.down=(from,to)=>{const a=sync.world[from],b=sync.world[to];if(b.dead)spawn(b);b.guard=0;b.hp=100;damage(a,b,300)}
window.goal=n=>{series.target=n}
window.table=()=>[...document.querySelectorAll('#scoreTeams tbody tr')].map(r=>r.textContent.replace(/\\s+/g,' ').trim())
setInterval(()=>{if(closing)tick(.05)},20)
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{name:'online-deathmatch',setup(build){
   build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
   build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace(/^requestAnimationFrame\(frame\)$/m,'\nwindow.screenName=()=>state\nsettings.quality=50\nsettings.cinema=false\n')}))
 }}]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>',url='http://localhost:3000/index.html'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const context=await browser.newContext({viewport:{width:960,height:600}}),errors=[]
   context.setDefaultTimeout(120000)
   await context.route('**/*',r=>r.request().url()===url?r.fulfill({contentType:'text/html',body:html}):r.abort());await context.routeWebSocket('**/*',ws=>ws.close())
   await context.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{};localStorage.setItem('gangs-of-london.xp.v1','210000')})
   const host=await context.newPage(),guest=await context.newPage(),both=[host,guest]
   for(const p of both)p.on('pageerror',e=>errors.push(e.stack.slice(0,400)))
   await Promise.all(both.map(p=>p.goto(url)))
   const step=(p,...a)=>p.evaluate(a=>step(...a),a),shot=async(p,name)=>{if(process.env.SNAPSHOTS)await p.screenshot({path:process.env.SNAPSHOTS+'/deathmatch-'+name+'.png'})}
   // Both clocks have to run for a packet to be drawn on the other screen.
   const settle=async(ok,what)=>{let w;for(let i=0;i<80;i++){await step(host);w=await step(guest);if(ok(w))return w}throw Error('Never reached the guest: '+what+' '+JSON.stringify([w.mine,w.scores,w.people[4]]))}
   for(const [stop,map,seat] of [[12,14,7],[13,15,3]]){
     await host.click('#multiplayer');await host.click('#hostRoom');await setupMap(host,0,1)
     await host.click('[data-stop="'+stop+'"]');await host.click('#depart');await host.click('#deploy')
     const code=(await host.textContent('#inviteCode')).trim();assert.match(code,/^[A-HJ-NP-Z2-9]{8}$/)
     await guest.click('#multiplayer');await guest.fill('#roomCode',code);await guest.click('#joinRoom');await guest.waitForSelector('#inviteCode')
     for(const p of both){
       assert.equal(await p.locator('[data-seat]').count(),10,'Ten places in the room')
       const crews=await p.locator('.roomTeams em').allTextContents();assert.equal(new Set(crews).size,10,'Ten different crews: '+crews.join())
     }
     await guest.click('[data-seat="'+seat+'"]');await guest.waitForSelector('[data-seat="'+seat+'"][aria-pressed="true"]');await host.waitForSelector('[data-seat="'+seat+'"].human')
     await shot(guest,'room-'+map)
     await host.click('#startRoom');await guest.waitForSelector('#deploy');await guest.click('#deploy')
     await Promise.all(both.map(p=>p.waitForFunction(()=>screenName()==='playing')))
     let a=await step(host),b=await step(guest)
     assert.deepEqual([a.venue,b.venue,a.solo,b.solo,a.seat,b.seat],[map,map,true,true,0,seat])
     for(const w of [a,b]){
       assert.equal(new Set(w.people.map(p=>p.faction)).size,10,'Ten crews');assert.equal(new Set(w.people.map(p=>p.team)).size,10,'Ten sides');assert.equal(w.scores.length,10)
       assert.equal(w.people[w.seat].team,0,'Every player sees themselves as their own side');assert.equal(w.friends,0,'Nobody is a teammate')
     }
     for(let i=0;i<10;i++)assert.deepEqual([a.people[i].faction,a.people[i].n],[b.people[i].faction,b.people[i].n],'The same person in seat '+i)
     // Heights reach the other screen, on every floor.
     const level=map===14?3.6:4.8,spot=map===14?[-11.8,4]:[-12.4,18]
     for(const floor of [1,map===14?2:1,0]){
       const y=floor*level;await host.evaluate(a=>put(...a),[4,...spot,y]);a=await step(host);b=await settle(w=>Math.abs(w.people[4].y-y)<.4&&Math.abs(w.people[4].x-a.people[4].x)<.6,'floor '+floor)
       assert.ok(Math.abs(a.people[4].y-y)<.1,'The host keeps floor '+floor+' '+a.people[4].y);assert.ok(Math.abs(b.people[4].x-a.people[4].x)<.6,'Place on floor '+floor)
     }
     // A guest walks with their own keys and the host agrees.
     const from=(await guest.evaluate(()=>world())).people[seat]
     await guest.keyboard.down('w');for(let i=0;i<6;i++){await step(guest);await step(host)}await guest.keyboard.up('w');await step(guest);a=await step(host)
     assert.ok(Math.hypot(a.people[seat].x-from.x,a.people[seat].z-from.z)>.25,'The guest moved on the host')
     // Two for the guest, one for the host, one for a bot against the host.
     for(const [x,y] of [[seat,1],[seat,2],[0,5],[9,0]])await host.evaluate(([x,y])=>down(x,y),[x,y])
     a=await step(host);b=await settle(w=>w.mine==='2'&&w.people[9].kills===1,'scores')
     assert.deepEqual([a.mine,a.best,b.mine,b.best],['1','2','2','1'],'Both boards')
     assert.equal(a.people[0].deaths,1);assert.equal(b.people[0].deaths,1);assert.equal(b.people[9].kills,1)
     await guest.keyboard.press('Tab');await step(guest,.01);const rows=await guest.evaluate(()=>table());assert.equal(rows.length,10,'Ten rows');assert.match(rows[0],/YOU/,'The guest leads the table: '+rows[0]);await shot(guest,'table-'+map);await guest.keyboard.press('Tab')
     await host.evaluate(seat=>{goal(3);down(seat,6)},seat);await step(host,.05,2)
     await Promise.all(both.map(p=>p.waitForFunction(()=>document.getElementById('closingTitle').textContent)))
     assert.equal(await host.textContent('#closingTitle'),'DEFEAT');assert.equal(await guest.textContent('#closingTitle'),'VICTORY')
     console.log('PASS '+(map===14?'Alderwick Estate':'Brent Cross Galleria')+', guest in seat '+seat)
     // A fresh page leaves the finished room behind.
    await Promise.all(both.map(p=>p.reload()))
   }
   assert.deepEqual(errors,[])
   console.log('Private Deathmatch: seats, floors, scores, table and results agree between a host and a guest')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
