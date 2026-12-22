const {setupMap,passReport}=require('./match-fixture.cjs')
// Default to the same-browser room transport. PEERJS_CLOUD=1 uses separate
// browser contexts, internet signalling and WebRTC via a loopback TURN relay.
// Only the test bundle gets these controls for spawning events and driving
// the clock. No networking, input handling or game rules are stubbed.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const cloud=process.env.PEERJS_CLOUD==='1'

const fixture=`
window.world=()=>({
 venue:active,light:$('scene').dataset.timeOfDay,clock,seat:player.netId,
 people:actors.map(a=>({id:a.netId,team:a.team,faction:a.faction,n:a.n,x:a.x,z:a.z,
   prone:a.prone,hp:a.hp,dead:!!a.dead,stats:{...a.stats}})).sort((a,b)=>a.id-b.id),
 kit:ammo.slice(5,8),guestSpent:sync.world[5].remote?.spent.slice(5,8),
 bots:series.bots,scores:[...scores],wins:[...series.wins],target:series.target,rounds:series.rounds,kills:series.kills,
 stash:stash&&{raid:stash.raid,delivered:stash.delivered,base:stash.base,home:stash.home,carrier:stash.carrier?.netId,winner:stash.winner}
})
window.guestInputReady=()=>sync.world[5].remote.queue.length>0
window.step=(dt,action)=>{
 if(action==='lineUp'){
   // The guest is walking up the unobstructed north approach in Trafalgar.
   Object.assign(player,{x:0,z:-41})
 }else if(action==='observe'){
   // The guest is still at their own spawn. View the pose from the side.
   const other=sync.world[5]
   Object.assign(player,{x:other.x+2.15,z:other.z+1.2})
   yaw=Math.atan2(2.15,1.2);pitch=-.32
 }else if(action==='body'||action==='head'){
   pitch=action==='body'?-.06:0
   keys.fireTap=.13
 }else if(action==='isolate'){
   for(const a of actors)if(!a.human)a.cd=10
 }else if(action==='firstBot'||action==='secondBot'){
   // Place one opponent in the clear lane without resetting their health.
   const target=sync.world[action==='firstBot'?1:2]
   Object.assign(target,{x:0,z:-41,duck:0})
 }else if(action==='timeout')clock=.005
 else if(action==='limit'){
   for(const a of actors.filter(a=>a.team===0))damage(actors[5],a,100)
 }else if(action==='collect')Object.assign(actors[2],stash.home)
 else if(action==='extract')Object.assign(stash.carrier,stash.base)
 tick(dt)
 return world()
}
// The closing shot runs on each browser after the last packet.
setInterval(()=>{if(closing)tick(.05)},20)
`

async function bundle(){
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'multiplayer-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       // After Grahame Rise, draw Trafalgar, Granary and then Pembury.
       .replace('random=Math.random','random=()=>window.draws.shift()')
       .replace(/^requestAnimationFrame\(frame\)$/m,`
         window.screenName=()=>state
         window.draws=[0,0, .25,.95, 0,.85, 0,.95,0, 0,.85,.6]
         settings.quality=50
         settings.cinema=false
       `)}))
   }
 }]})).outputFiles[0].text
 return fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
}

;(async()=>{
 const html=await bundle()
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 let relay
 try{
   const createContext=()=>browser.newContext({viewport:{width:960,height:600}})
   const context=await createContext(),other=cloud?await createContext():context
   const url='http://localhost:3000/index.html'
   let sockets=0
   if(cloud)relay=await require('./peers-relay.cjs')()
   for(const ctx of new Set([context,other])){
     ctx.setDefaultTimeout(90000)
     await ctx.route('**/*',r=>r.request().url()===url?r.fulfill({contentType:'text/html',body:html}):r.abort())
     if(cloud)await relay.init(ctx)
     else await ctx.routeWebSocket('**/*',ws=>{sockets++;ws.close()})
     await ctx.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{}})
   }
   const errors=[]
   const host=await context.newPage(),guest=await other.newPage(),both=[host,guest]
   await guest.addInitScript(()=>localStorage.setItem('gangs-of-london.armoury.v1',JSON.stringify({owned:['SNIPER']})))
   for(const page of both){
     page.on('pageerror',error=>{errors.push(error.message);console.error(error)})
     if(cloud)page.on('websocket',()=>sockets++)
   }
   await Promise.all(both.map(page=>page.goto(url)))
   assert.equal(sockets,0)

   const wait=(page,state)=>page.waitForFunction(s=>screenName()===s,state)
   const together=state=>Promise.all(both.map(p=>wait(p,state)))
   const world=page=>page.evaluate(()=>world())
   const step=(page,dt=.065,action)=>page.evaluate(args=>step(...args),[dt,action])
   const press=(page,key)=>page.keyboard.press(key)
   const awardHidden=page=>page.locator('#killAward').evaluate(el=>el.hidden)
   const shot=async(page,name)=>{
     if(process.env.SNAPSHOTS)await page.screenshot({path:process.env.SNAPSHOTS+'/multiplayer-'+name+'.jpg',quality:93})
   }
   async function checkXP(page,expected){
     await press(page,'Tab')
     await step(page,.01)
     assert.equal(await page.textContent('#scoreXP'),expected)
     await press(page,'Tab')
   }
   async function choose(id){
     await guest.click('[data-seat="'+id+'"]')
     await guest.waitForSelector('[data-seat="'+id+'"][aria-pressed="true"]')
     await host.waitForSelector('[data-seat="'+id+'"].human')
   }
   async function room(map,crews){
     await host.click('#multiplayer')
     await host.click('#hostRoom')
     await setupMap(host,...crews)
     assert.equal(await host.locator('.stop').count(),14)
     await host.click('[data-stop="'+map+'"]')
     if(map===5){
       await host.click('#moreRounds')
       for(let i=0;i<5;i++)await host.click('#lowerTarget')
       await host.click('#scoring')
     }else if(await host.textContent('#roundCount')==='3')await host.click('#fewerRounds')
     await host.click('[data-mode="evening"]')
     await host.click('#depart')
     await host.click('[data-item="0"]')
     await host.click('[data-item="5"]')
     if(map===5){
       assert.match(await host.innerText('#botLevel'),/NORMAL/i)
       await host.keyboard.press('h')
       await host.click('#botLevel')
       assert.match(await host.innerText('#botLevel'),/VERY HARD/i)
     }
     await host.click('#deploy')
     const code=(await host.textContent('#inviteCode')).trim()
     assert.match(code,/^[A-HJ-NP-Z2-9]{8}$/)
     assert.ok(await host.isDisabled('#startRoom'))
     await guest.click('#multiplayer')
     await guest.fill('#roomCode',map===5?code.toLowerCase():url+'#room='+code)
     await guest.click('#joinRoom')
     await guest.waitForFunction(()=>document.getElementById('inviteCode')||document.getElementById('roomCode'))
     assert.ok(await guest.isVisible('#inviteCode'),await guest.textContent('#roomNotice'))
     assert.equal((await guest.textContent('#inviteCode')).trim(),code)
     if(map===4)for(const page of both){
       assert.match(await page.textContent('[data-seat="0"]'),/^Milan/)
       assert.match(await page.textContent('[data-seat="5"]'),/^Emre/)
     }
     if(cloud)for(const page of both)assert.ok(await page.evaluate(()=>rtcLinks.some(pc=>pc.connectionState==='connected')))
     await choose(2)
     if(map===5){
       await choose(5)
     }
     await shot(guest,'lobby-'+map)
     await host.click('#startRoom')
     await guest.waitForSelector('#deploy')
     assert.equal(await guest.getAttribute('#phase','data-phase'),'evening')
     assert.ok(await guest.isDisabled('#phase'))
     assert.ok(await guest.isDisabled('#botLevel'))
     if(map===5)assert.match(await guest.innerText('#botLevel'),/VERY HARD/i)
     await guest.click('[data-item="0"]')
     await guest.click('[data-item="7"]')
     await guest.click('#deploy')
     await together('playing')
     const [a,b]=await Promise.all(both.map(world))
     assert.equal(a.seat,0)
     assert.equal(b.seat,map===5?5:2)
     assert.equal(a.bots,b.bots)
     if(map===5)assert.equal(b.bots,3)
     for(const w of [a,b]){
       assert.equal(w.venue,map)
       assert.equal(w.light,'evening')
       assert.deepEqual(w.scores,[0,0])
       assert.deepEqual(w.people.map(p=>p.id),[0,1,2,3,4,5,6,7,8,9])
       assert.equal(w.people[w.seat].team,0)
     }
     for(const [i,p] of a.people.entries()){
       const q=b.people[i]
       assert.equal(p.faction,crews[Math.floor(i/5)])
       assert.deepEqual([p.faction,p.n,p.x,p.z],[q.faction,q.n,q.x,q.z])
       assert.equal(q.team,map===5?1-p.team:p.team)
     }
     return [a,b]
   }

   const [a,b]=await room(5,[0,1])
   assert.deepEqual(a.kit,[1,2,0])
   assert.deepEqual(b.kit,[0,2,1])
   for(const p of [a,b])assert.deepEqual([p.rounds,p.target,p.kills],[3,5,true])
   await guest.keyboard.down('w')
   await host.keyboard.down('w')
   for(let i=0;i<3;i++){
     await step(guest)
     await step(host)
   }
   await guest.keyboard.up('w')
   await host.keyboard.up('w')
   await step(guest)
   await step(host)
   for(const page of both){
     const {people}=await world(page)
     assert.ok(people[0].z<a.people[0].z-.2,'Host moved on both screens')
     assert.ok(people[5].z>b.people[5].z+.2,'Guest moved on both screens')
   }

   await step(host,.065,'lineUp')
   await guest.locator('#scene').dispatchEvent('mousedown',{button:0})
   for(let i=0;i<7;i++){
     await step(guest)
     assert.ok(await awardHidden(guest),'No award before host confirmation')
     const {people}=await step(host)
     if(people[0].dead)break
   }
   await guest.mouse.up()
   assert.deepEqual((await world(host)).scores,[0,1])
   await guest.waitForFunction(()=>world().scores[0]===1)
   assert.deepEqual((await world(guest)).scores,[1,0])
   await step(guest,.01)
   assert.ok(await awardHidden(host),'The victim gets no award')
   assert.equal(await awardHidden(guest),false)
   assert.equal(await guest.textContent('#killXP'),'62.5')
   assert.match(await guest.textContent('#killLog .precision'),/HEADSHOT\s+\+12\.5 XP/)
   assert.equal(await guest.locator('#killLog svg').count(),1)
   assert.match(await guest.textContent('#killLog'),/KILL/)
   await shot(guest,'award')
   for(const page of both){
     const {people}=await world(page)
     assert.equal(people[0].stats.deaths,1)
     assert.equal(people[5].stats.kills,1)
     assert.ok(people[0].dead)
   }
   await press(guest,'Tab')
   await step(guest)
   assert.match(await guest.textContent('#scoreTeams .self th'),/Big Gaz.*YOU/i)
   assert.equal(await guest.textContent('#scoreXP'),'62.5 XP')
   await shot(guest,'scores')
   await press(guest,'Tab')
   await checkXP(host,'0 XP')
   // A later snapshot still contains the kill in the stats. It must not
   // trigger a second award or credit the victim sharing this browser.
   const next=await step(host)
   await guest.waitForFunction(clock=>world().clock===clock,next.clock)
   await checkXP(guest,'62.5 XP')
   await press(guest,'p')
   await wait(guest,'paused')
   await step(host,.01,'timeout')
   await together('round')
   assert.deepEqual((await world(host)).wins,[0,1])
   assert.deepEqual((await world(guest)).wins,[1,0])
   await guest.click('#openShop')
   assert.ok(await guest.isVisible('#close'))
   await host.click('#openShop')
   await host.click('#close')
   assert.deepEqual((await world(host)).wins,[0,1])
   await host.click('#nextRound')
   await together('playing')
   assert.deepEqual((await world(guest)).scores,[0,0])
   assert.ok(await awardHidden(guest))
   await checkXP(guest,'62.5 XP')
   await step(host,.01,'limit')
   await together('finale')
   for(const page of both){
     assert.equal(await page.textContent('#winnerName'),'ROADMEN')
     await press(page,'Escape')
   }
   // Both sides see their own report, whichever of them won.
   await together('report')
   assert.equal(await guest.textContent('#reportXP'),'+312.5 XP')
   assert.match(await host.textContent('.levelReport header'),/NO XP EARNED/)
   for(const page of both)await passReport(page)
   await together('over')
   assert.equal(await host.textContent('#dialog h2'),'DEFEAT')
   assert.equal(await guest.textContent('#dialog h2'),'VICTORY')
   assert.equal(await host.textContent('.receipt strong'),'+£300')
   assert.equal(await guest.textContent('.receipt strong'),'+£550')
   assert.deepEqual(await guest.locator('.matchStats b').allTextContents(),['6','0','5'])
   assert.equal(await guest.textContent('#matchXP'),'312.5 XP')
   assert.equal(await host.textContent('#matchXP'),'0 XP')
   await host.click('#again')
   assert.equal(await host.getAttribute('[data-item="5"]','aria-pressed'),'true')
   await host.click('#deploy')
   assert.equal(await guest.getAttribute('[data-item="7"]','aria-pressed'),'true')
   await guest.click('[data-item="3"]')
   await guest.click('#deploy')
   await together('playing')
   for(const page of both){
     const reset=await world(page)
     assert.deepEqual(reset.wins,[0,0])
     assert.equal(reset.people[5].stats.kills,0)
     assert.ok(await awardHidden(page))
     await checkXP(page,'0 XP')
   }
   // Use the guest's actual input stream and cooldown. The host keeps its
   // starter slot, determines the hit zone and sends back health and score.
   assert.equal(await guest.getAttribute('#hud','data-slot'),'3')
   async function pairedStep(dt,guestAction,hostAction){
     await step(guest,dt,guestAction)
     await host.waitForFunction(()=>guestInputReady())
     return step(host,dt,hostAction)
   }
   await pairedStep(.3,null,'isolate')
   for(const [zone,id,before,after,kills] of [['body',1,100,50,0],['body',1,50,0,1],['head',2,100,0,2]]){
     assert.equal((await world(host)).people[id].hp,before)
     const snapshot=await pairedStep(.05,zone,id===1?'firstBot':'secondBot')
     assert.equal(snapshot.people[id].hp,after)
     assert.deepEqual(snapshot.scores,[0,kills])
     await guest.waitForFunction(([id,hp])=>world().people[id].hp===hp,[id,after])
     const confirmed=await world(guest)
     assert.deepEqual(confirmed.scores,[kills,0])
     assert.equal(confirmed.people[5].stats.kills,kills)
     if(!kills)assert.ok(await awardHidden(guest))
     if(kills<2)for(let i=0;i<4;i++)await pairedStep(.3)
   }
   await checkXP(guest,'112.5 XP')
   assert.match(await guest.textContent('#killLog .precision'),/HEADSHOT\s+\+12\.5 XP/)
   await checkXP(host,'0 XP')
   console.log('Guest sniper body and head hits, host health confirmation, scoring and XP passed')
   // Both directions must carry a held crouch and preserve the guest's
   // own loadout after a rematch, even in a shared browser context.
   for(const page of both)await page.keyboard.down('c')
   for(let i=0;i<4;i++)await pairedStep(.25,null,'isolate')
   for(const page of both)await page.keyboard.up('c')
   await pairedStep(.1,null,'observe')
   for(const page of both){
     const {people}=await world(page)
     for(const id of [0,5])assert.ok(people[id].prone>.98)
   }
   await shot(host,'prone')
   assert.deepEqual((await world(guest)).kit,[0,2,1])
   await guest.keyboard.down('3')
   const heldThrow=await pairedStep(.05)
   assert.deepEqual((await world(guest)).kit,[0,2,1])
   assert.deepEqual(heldThrow.guestSpent,[0,0,0])
   assert.ok(await guest.isVisible('#throwRange'))
   await guest.keyboard.up('3')
   const thrown=await pairedStep(.05)
   assert.deepEqual((await world(guest)).kit,[0,2,0])
   assert.deepEqual(thrown.guestSpent,[0,0,1])
   console.log('Host and guest prone poses, separate tactical choices and confirmed smoke throw passed')
   await press(guest,'p')
   await guest.click('#quit')
   await wait(guest,'home')
   const before=(await world(host)).people[5]
   for(let i=0;i<4;i++)await step(host,.1)
   assert.equal((await world(host)).people[5].prone,0)
   assert.notEqual((await world(host)).people[5].z,before.z,'A bot took over the vacated seat')
   await press(host,'p')
   await host.click('#quit')
   console.log('Rivals, guest movement and scoring, pause, round progression, results, rematch and bot takeover passed')

   const [c,d]=await room(4,[6,7])
   assert.equal(c.stash.raid,0)
   assert.deepEqual(c.stash,d.stash)
   await step(host,.065,'collect')
   await guest.waitForFunction(()=>world().stash.carrier===2)
   await step(guest)
   assert.match(await guest.textContent('#objective'),/GET TO EXTRACTION/)
   assert.match(await host.textContent('#objective'),/ESCORT THE CARRIER/)
   await shot(guest,'stash')
   for(const run of [1,2]){
     await step(host,.065,'extract')
     await guest.waitForFunction(n=>world().stash.delivered===n,run)
     for(const page of both){
       const {stash,scores}=await world(page)
       assert.equal(stash.delivered,run)
       assert.equal(stash.winner,null)
       assert(!stash.carrier)
       assert.deepEqual(scores,[0,0])
     }
     await step(host,.065,'collect')
     await guest.waitForFunction(()=>world().stash.carrier===2)
   }
   await step(host,.065,'extract')
   await together('finale')
   for(const page of both){
     assert.equal(await page.textContent('#winnerName'),'E BLOCK')
     assert.equal(await page.textContent('#moment'),'STASH EXTRACTED')
     await press(page,'Escape');await passReport(page)
     assert.equal(await page.textContent('#dialog h2'),'VICTORY')
   }
   assert.equal(await guest.locator('#nextMatch').count(),0)
   await host.click('#nextMatch')
   await host.click('#deploy')
   await guest.click('#deploy')
   await together('playing')
   for(const page of both){
     const next=await world(page)
     assert.equal(next.venue,5)
     assert.deepEqual(next.people.map(p=>p.faction),[6,6,6,6,6,0,0,0,0,0])
     assert.equal(next.stash,null)
     assert.equal(next.seat,page===host?0:2)
   }
   // Retain the same connection while switching to the new districts. The last
   // two are Team Deathmatch at Regent Quarter and Stash Run on the Soho roofs.
   for(const [venue,side,rival] of [[8,6,9],[9,6,8],[10,6,9],[13,6,8]]){
     await step(host,.01,'timeout')
     await together('report')
     for(const page of both)await passReport(page)
     await together('over')
     await host.click('#nextMatch')
     await host.click('#deploy')
     await guest.click('#deploy')
     await together('playing')
     const [a,b]=await Promise.all(both.map(world))
     for(const w of [a,b]){
       assert.equal(w.venue,venue)
       assert.equal(w.light,'night')
       assert.equal(!!w.stash,venue===13)
       assert.deepEqual(w.people.map(p=>p.faction),[...Array(5).fill(side),...Array(5).fill(rival)])
     }
     assert.deepEqual(b.people,a.people)
     const snapshot=await step(host)
     await guest.waitForFunction(clock=>world().clock===clock,snapshot.clock)
   }
   console.log('Shared Granary Square, Pembury Estate, Regent Quarter and Soho Roof Gardens matches with E Block retained and random opponents passed')
   await press(host,'p')
   await host.click('#quit')
   await wait(guest,'online')
   assert.match(await guest.textContent('#roomNotice'),/host/i)
   await guest.click('#leaveRoom')
   await together('home')
   const connections=sockets
   await guest.click('#openWorld')
   await wait(guest,'drive')
   await guest.click('#drive-back')
   await together('home')
   assert.equal(sockets,connections)
   assert.deepEqual(errors,[])
   console.log('Teammates, Stash Run pickup, extraction, shared victory, next match, host departure and solo Open World passed')
 }finally{relay?.close();await browser.close()}
})()
