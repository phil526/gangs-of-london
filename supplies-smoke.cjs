// Buy extra grenades through the real menus, then play the rounds they are for.
// Covers keyboard, touch, both match modes and a private guest. The clock is
// driven by hand. The shop, wallet, match rules and room protocol are real.
const {setupMap,lineup,allGear}=require('./match-fixture.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const wallet='gangs-of-london.armoury.v1'
const game=`
const launches=[]
window.stocks=()=>[5,6,7].map(stockOf)
window.launched=()=>launches.splice(0)
window.report=()=>({slot,hp:player.hp,dead:!!player.dead,scores:[...scores],time})
function watch(){
 if(gadgets.watched)return
 const {activate}=gadgets
 gadgets.watched=true
 gadgets.activate=(id,actors,yaw,pitch,now,owner,visual,power)=>{
   if(kit[id].throwable)launches.push([id,owner.netId,Math.round(100*power)])
   return activate(id,actors,yaw,pitch,now,owner,visual,power)
 }
}
window.step=n=>{
 watch()
 for(const a of actors.slice(1))if(!a.human)a.cd=99
 for(let i=0;i<n;i++)simulate(.01)
 updateHud()
 return report()
}
window.beat=(dt=.05)=>{watch();for(const a of actors)if(!a.human)a.cd=99;tick(dt);return report()}
window.fall=()=>{player.guard=0;damage(actors[5],player,100);step(1);return !!player.dead}
window.revive=()=>{for(let i=0;player.dead&&i<1500;i++)simulate(.01);updateHud();return !player.dead}
window.timeout=()=>{clock=.005;tick(.02);for(let i=0;closing&&i<90;i++)tick(.02)}
// A guest that lies about its stock must still be held to what it declared.
window.cheat=id=>{extra[id]=3;updateHud()}
`
async function bundle(){
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'supplies-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+game}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace(/^requestAnimationFrame\(frame\)$/m,'window.screenName=()=>state;settings.cinema=false;settings.quality=50')}))
   }
 }]})).outputFiles[0].text
 return fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
}
const url='http://localhost:3000/index.html',errors=[]
async function open(context,html,save){
 const p=await context.newPage()
 p.setDefaultTimeout(45000)
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 await p.route('**/*',r=>r.request().url()===url?r.fulfill({contentType:'text/html',body:html}):r.abort())
 await p.addInitScript(([key,save])=>{
   HTMLElement.prototype.requestPointerLock=()=>{}
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(save))
 },[wallet,save])
 await p.goto(url)
 return p
}
const read=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),wallet)
const buy=slot=>'[data-supply="'+slot+'"]'
const playing=p=>p.waitForFunction(()=>screenName()==='playing')
const stocks=p=>p.evaluate(()=>stocks())
const step=(p,n)=>p.evaluate(n=>step(n),n)
const shot=async(p,name)=>{if(process.env.SNAPSHOTS)await p.screenshot({path:process.env.SNAPSHOTS+'/supplies-'+name+'.jpg',quality:93})}

async function solo(browser,html){
 const context=await browser.newContext({viewport:{width:1280,height:720}})
 const p=await open(context,html,{cash:640,owned:['PISTOL','TASER']})
 const funds=()=>p.textContent('#funds'),note=()=>p.textContent('#shopStatus')
 await p.click('#play')
 await setupMap(p,0,1)
 await p.click('[data-stop="0"]')
 await p.click('#moreRounds')
 await p.click('#depart')
 await p.keyboard.press('g')
 assert.equal(await funds(),'£640')
 await p.dblclick(buy(6))
 assert.equal(await funds(),'£540','A double click buys one')
 // Hold Enter on the focused button. Only the first press counts.
 await p.focus(buy(5))
 for(let i=0;i<5;i++)await p.keyboard.down('Enter')
 await p.keyboard.up('Enter')
 assert.equal(await funds(),'£465','A held key buys one')
 for(let i=0;i<3;i++)await p.click(buy(7))
 assert.equal(await funds(),'£315')
 assert.equal(await p.textContent(buy(7)),'FULL')
 assert.ok(await p.isDisabled(buy(7)))
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.supply),'6','Focus moves off a full item')
 // Storage that refuses the save must not cost anything.
 await p.evaluate(()=>{window.save=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('Full')}})
 await p.click(buy(6))
 assert.match(await note(),/Nothing was charged/)
 assert.equal(await funds(),'£315')
 await p.evaluate(()=>{Storage.prototype.setItem=window.save})
 await shot(p,'shop')
 assert.deepEqual((await read(p)).supplies,{'STUN GRENADE':1,GRENADE:1,'SMOKE GRENADE':3})
 // Browsing, going back and reloading keep the order without using it.
 await p.keyboard.press('Escape')
 assert.equal(await p.textContent('[data-item="7"] small'),'×1 +3')
 await p.reload()
 await p.click('#play');await lineup(p,0,1)
 assert.match(await p.textContent('#supplies'),/£315/)
 await p.click('[data-item="6"]')
 await p.click('[data-secondary="2"]')
 await p.click('[data-item="9"]')
 await shot(p,'loadout')
 assert.ok((await read(p)).supplies)
 await p.click('#mapRules');await p.click('#moreRounds');await p.click('#depart')
 await p.click('#deploy');await playing(p)
 assert.deepEqual(await stocks(p),[1,3,3])
 const issued=await read(p)
 assert.deepEqual([issued.cash,issued.supplies],[315,undefined],'Issued once, and paid for once')
 // Shotgun second, Taser on V, back to the last gun.
 await p.keyboard.press('2');assert.equal((await step(p,40)).slot,2)
 await p.keyboard.press('v');assert.equal((await step(p,40)).slot,9)
 await p.mouse.wheel(0,100);assert.equal((await step(p,40)).slot,2)
 await p.keyboard.press('1');assert.equal((await step(p,40)).slot,0)
 // Use one smoke, fall, and come back with one fewer.
 await p.keyboard.press('4');await p.keyboard.press('3');await step(p,90)
 assert.deepEqual(await p.evaluate(()=>launched()),[[7,0,0]])
 assert.deepEqual(await stocks(p),[1,3,2])
 assert.ok(await p.evaluate(()=>fall()))
 await p.keyboard.press('3')
 assert.ok(await p.evaluate(()=>revive()))
 await step(p,40)
 assert.deepEqual(await stocks(p),[1,3,2],'A death refills nothing that was bought')
 assert.deepEqual(await p.evaluate(()=>launched()),[],'No throw while down')
 // Focus loss drops a held throw.
 await p.keyboard.down('3');await step(p,50)
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
 await p.keyboard.up('3');await step(p,40)
 assert.deepEqual(await p.evaluate(()=>launched()),[])
 if(await p.evaluate(()=>screenName())==='paused')await p.click('#continue')
 // Next round: earlier extras are gone. New ones come from this screen.
 await p.evaluate(()=>timeout())
 await p.waitForFunction(()=>screenName()==='round')
 await shot(p,'round')
 await p.click('#supplies')
 assert.equal(await funds(),'£315')
 await p.click(buy(5))
 await p.click('#supplyDone')
 assert.equal(await p.evaluate(()=>screenName()),'round')
 assert.match(await p.textContent('#supplies'),/£240/)
 await p.click('#nextRound');await playing(p)
 assert.deepEqual(await stocks(p),[1,2,0])
 assert.deepEqual(await read(p),{cash:240,owned:['PISTOL','TASER'],orders:[],cars:[]})
 await p.evaluate(()=>timeout())
 await p.waitForFunction(()=>['round','finale','over'].includes(screenName()))
 await context.close()
 console.log('Keyboard shop, repeats, cap, failed save, reload, one issue, deaths, focus loss and next round passed')
}

async function short(browser,html){
 // Stash Run, with too little cash for a second purchase.
 const context=await browser.newContext({viewport:{width:1000,height:640}})
 const p=await open(context,html,{cash:120,owned:[]})
 await p.click('#play')
 await setupMap(p,0,1)
 await p.click('[data-stop="4"]')
 await p.click('#depart')
 await p.click('#supplies')
 await p.click(buy(6))
 assert.equal(await p.textContent('#funds'),'£20')
 assert.deepEqual(await p.locator('[data-supply]').allTextContents(),['£80 SHORT','£55 SHORT','£30 SHORT','£105 SHORT','£55 SHORT'])
 assert.equal(await p.locator('[data-supply]:disabled').count(),5)
 assert.equal(await p.evaluate(()=>document.activeElement.id),'supplyDone')
 await p.keyboard.press('Enter')
 await p.click('#deploy');await playing(p)
 const [,frags]=await stocks(p)
 assert.equal(frags,3)
 await context.close()
 console.log('Short of cash and Stash Run passed')
}

async function touch(browser,html){
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
 const p=await open(context,html,{cash:200,owned:[]})
 await allGear(p)
 await p.tap('#play');await p.tap('.team:nth-child(1)');await p.tap('#fcGo')
 await p.tap('#supplies');await p.tap(buy(7));await p.tap('#supplyDone')
 await p.tap('[data-item="6"]');await p.tap('#deploy');await playing(p)
 assert.deepEqual(await stocks(p),[0,2,1])
 await step(p,5)
 const icon=n=>'#kit button:nth-child('+(n+1)+')'
 await p.tap(icon(6));assert.equal((await step(p,3)).slot,6);await step(p,90)
 const session=await context.newCDPSession(p)
 const b=await p.locator(icon(7)).boundingBox()
 const finger=(type,points)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points})
 const point={id:1,x:b.x+b.width/2,y:b.y+b.height/2}
 await finger('touchStart',[point])
 assert.equal((await step(p,110)).slot,0)
 assert.ok(await p.isVisible('#throwRange'))
 await shot(p,'touch-hold')
 await finger('touchEnd',[])
 assert.equal((await step(p,3)).slot,7);await step(p,90)
 await finger('touchStart',[{...point,x:point.x-b.width}])
 await step(p,60)
 await finger('touchCancel',[])
 await step(p,60)
 assert.deepEqual(await p.evaluate(()=>launched()),[[6,0,0],[7,0,100]])
 assert.deepEqual(await stocks(p),[0,1,0])
 await context.close()
 console.log('Touch shop, quick throw, hold for distance and cancelled touch passed')
}

async function guests(browser,html){
 // One context shares the same-browser room transport. Give the guest its own
 // wallet key, as on a separate computer.
 const context=await browser.newContext({viewport:{width:960,height:600}})
 await context.routeWebSocket('**/*',ws=>ws.close())
 const host=await open(context,html,{cash:75,owned:[]})
 const guest=await context.newPage()
 await guest.addInitScript(key=>{
   for(const name of ['getItem','setItem']){
     const real=Storage.prototype[name]
     Storage.prototype[name]=function(k,...rest){return real.call(this,k===key?'guest.'+k:k,...rest)}
   }
   localStorage.setItem(key,JSON.stringify({cash:300,owned:[]}))
   HTMLElement.prototype.requestPointerLock=()=>{}
 },wallet)
 guest.setDefaultTimeout(45000)
 guest.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 await guest.route('**/*',r=>r.request().url()===url?r.fulfill({contentType:'text/html',body:html}):r.abort())
 await guest.goto(url)
 const both=[host,guest],together=state=>Promise.all(both.map(p=>p.waitForFunction(s=>screenName()===s,state)))
 const beat=(p,dt)=>p.evaluate(dt=>beat(dt),dt)
 async function pass(n=1,dt=.05){
   for(let i=0;i<n;i++){
     await beat(guest,dt)
     await guest.waitForTimeout(8)
     await beat(host,dt)
     await host.waitForTimeout(8)
   }
 }
 await host.click('#multiplayer');await host.click('#hostRoom')
 await setupMap(host,0,1)
 await host.click('[data-stop="5"]')
 await host.click('#moreRounds')
 await host.click('#depart')
 await host.click('#supplies');await host.click(buy(5));await host.click('#supplyDone')
 await host.click('[data-item="6"]');await host.click('#deploy')
 const code=(await host.textContent('#inviteCode')).trim()
 await guest.click('#multiplayer');await guest.fill('#roomCode',code);await guest.click('#joinRoom')
 // The first guest to join takes the rival captain's seat.
 await host.waitForSelector('[data-seat="5"].human')
 await host.click('#startRoom')
 await guest.click('#supplies')
 assert.equal(await guest.textContent('#funds'),'£300')
 await guest.click(buy(7));await guest.click(buy(7))
 await guest.waitForFunction(()=>/DONE.*\d+ S/.test(document.getElementById('supplyDone').textContent))
 await shot(guest,'guest')
 await guest.click('#supplyDone')
 await guest.click('[data-item="7"]');await guest.click('#deploy')
 await together('playing')
 assert.deepEqual([await stocks(host),await stocks(guest)],[[1,2,0],[0,0,3]])
 await pass(4)
 // A held throw reaches the host at full power.
 await guest.keyboard.down('3');await pass(24)
 assert.deepEqual(await host.evaluate(()=>launched()),[])
 await guest.keyboard.up('3');await pass(24)
 assert.deepEqual(await host.evaluate(()=>launched()),[[7,5,100]])
 for(let i=0;i<3;i++){await guest.keyboard.press('3');await pass(24)}
 assert.deepEqual(await host.evaluate(()=>launched()),[[7,5,0],[7,5,0]])
 assert.deepEqual(await stocks(guest),[0,0,0])
 await guest.evaluate(()=>cheat(7))
 await guest.keyboard.press('3');await pass(24)
 assert.deepEqual(await host.evaluate(()=>launched()),[],'The host refuses stock that was never declared')
 // The host's own extra shows up on the guest's screen too.
 await guest.evaluate(()=>launched())
 await host.keyboard.press('4');await host.keyboard.press('3');await pass(24)
 assert.deepEqual(await host.evaluate(()=>launched()),[[5,0,0]])
 assert.deepEqual(await guest.evaluate(()=>launched()),[[5,0,0]])
 await host.evaluate(()=>timeout())
 // The guest runs its own closing shot, so its clock has to move as well.
 for(let i=0;i<60;i++){await beat(guest,.05);await guest.waitForTimeout(8)}
 await together('round')
 assert.ok(await guest.isDisabled('#nextRound'))
 await guest.click('#supplies');await guest.click(buy(6))
 assert.equal(await guest.textContent('#funds'),'£100')
 // The host starts the round while the guest is still in the shop.
 await host.click('#nextRound')
 await together('playing')
 assert.deepEqual([await stocks(host),await stocks(guest)],[[0,2,0],[0,1,1]])
 const save=await guest.evaluate(key=>JSON.parse(localStorage.getItem(key)),wallet)
 assert.deepEqual([save.cash,save.supplies],[100,undefined])
 await pass(4)
 await guest.keyboard.press('4');await guest.keyboard.press('3');await pass(24)
 assert.deepEqual(await host.evaluate(()=>launched()),[[6,5,0]])
  await guest.evaluate(()=>cheat(6))
  await guest.keyboard.press('3');await pass(24)
  assert.deepEqual(await host.evaluate(()=>launched()),[],'The guest has smoke equipped, so a bought frag has no free refill')
 await context.close()
 console.log('Private guest shop, countdown, throw power, host limits, round change and separate stock passed')
}

;(async()=>{
 const html=await bundle()
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   // Separate browser contexts, so these can share the machine safely.
   await Promise.all([solo,short,touch,guests].map(check=>check(browser,html)))
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
