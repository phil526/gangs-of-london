// Match XP, levels, unlocks, the report, the reset hold, crosshairs and the new
// guns. The first half checks the rules against Unreal's own example outcomes.
// The second half plays them through the real menus on throwaway profiles.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const {lineup}=require('./match-fixture.cjs')
const xpKey='gangs-of-london.xp.v1',halfKey='gangs-of-london.xp.half',wallet='gangs-of-london.armoury.v1',gear='gangs-of-london.loadouts.v1'

async function rules(){
 const store=new Map()
 let broken=null
 globalThis.localStorage={getItem:k=>store.get(k)??null,removeItem:k=>store.delete(k),
   setItem(k,v){if(k===broken)throw Error('Full');store.set(k,String(v))}}
 const js=esbuild.buildSync({stdin:{contents:"export * from './src/ranks.js';export * from './src/loadout.js';export * from './src/progression.js'",resolveDir:__dirname},
   bundle:true,format:'esm',write:false}).outputFiles[0].text
 const R=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
 const examples=JSON.parse(fs.readFileSync('progression-examples.json'))
 const ours=id=>({20:13,21:14,22:15,24:16})[id]??id,all=[0,1,2,3,5,6,7,10,11,12,13,14,15,16]
 const next=n=>n&&{...n,items:n.items.map(ours)}
 store.set(wallet,JSON.stringify({cash:0,owned:['STUN GUN','TASER']}));R.refreshWallet()
 for(const p of examples.profiles){
   store.set(xpKey,String(Math.floor(p.xp)));p.xp%1?store.set(halfKey,'1'):store.delete(halfKey)
   assert.equal(R.careerXP(),p.xp);assert.equal(R.level(p.xp),p.level)
   assert.deepEqual(R.nextDrop(p.xp),next(p.next))
   assert.deepEqual(all.filter(R.eligible),p.eligible.map(ours).sort((a,b)=>a-b),'Unlocked at '+p.xp)
   for(const [saved,allowed] of p.kits){
     const [a,b,thrown,melee]=saved.map(ours),want=allowed.map(ours)
     assert.deepEqual(R.validKit([a,b,melee,thrown]),[want[0],want[1],want[3],want[2]],'Kit '+saved+' at '+p.xp)
   }
 }
 for(const s of examples.scores){
   const r=R.report(...s.input)
   assert.deepEqual(r.unlocked,s.rewards.map(next));assert.equal(r.levels,s.levels)
   assert.equal(r.gain,r.kos+r.head+r.assist)
   assert.deepEqual([0,.5,1,2].map(t=>r.sample(r.duration*t).xp),[r.before,s.half,r.after,r.after])
   assert.equal(r.sample(r.duration).toLevel,s.toLevel)
 }
 assert.throws(()=>R.report(1230,1229));assert.throws(()=>R.report(1425,1450,25,25))
 for(const bad of [1.25,NaN,true,-.5,Infinity,'5'])assert.equal(R.validXP(bad),false)
 // Halves survive, a bad save counts as none, and an old whole total is untouched.
 store.set(xpKey,'24960');store.delete(halfKey)
 assert.equal(R.earnXP(12.5),24972.5);assert.deepEqual([store.get(xpKey),store.get(halfKey)],['24972','1'])
 assert.equal(R.earnXP(12.5),24985);assert.equal(store.has(halfKey),false);assert.equal(store.get(xpKey),'24985')
 store.set(xpKey,'cheese');assert.equal(R.careerXP(),0)

 // Guns bought before levels stay usable. Locked grenades cost and issue nothing.
 store.set(xpKey,'0');store.set(wallet,JSON.stringify({cash:500,owned:['SHOTGUN','SNIPER'],orders:['CROSSBOW'],supplies:{'SMOKE GRENADE':2,GRENADE:1}}));R.refreshWallet()
 assert.deepEqual([2,3,12,10,15].map(R.eligible),[true,true,false,false,false])
 assert.ok(R.pending(12)&&R.collect(12)&&R.eligible(12));assert.equal(R.cash(),500)
 assert.equal(R.collect(10),false);assert.equal(R.order(5),false)
 assert.equal(R.buySupply(7,2),'rank');assert.equal(R.cash(),500)
 assert.deepEqual(R.takeSupplies(),[0,1,0,0,0]);assert.equal(R.supplied(7),2,'Paid smoke waits for its level')
 assert.deepEqual(JSON.parse(store.get(wallet)).owned.sort(),['CROSSBOW','SHOTGUN','SNIPER'])
 store.set(xpKey,'50000');assert.deepEqual(R.takeSupplies(),[0,0,2,0,0])
 // One of the Skorpion and Uzi family at a time.
 store.set(xpKey,'175000')
 assert.deepEqual(R.validKit([16,15,4,6]),[16,1,4,6]);assert.deepEqual(R.validKit([10,16,4,6]),[10,1,4,6]);assert.deepEqual(R.validKit([2,16,4,6]),[2,16,4,6])

 // The reset clears the career only, and a failed write changes nothing.
 const style={equipped:[1,0,0,0],owned:[1]}
 store.set(wallet,JSON.stringify({cash:900,owned:['SNIPER'],orders:['TASER'],cars:['vesper'],supplies:{GRENADE:3},style}));store.set(halfKey,'1')
 store.set(gear,JSON.stringify({kit:[16,2,4,14],quiet:[6],calls:{0:10}}));store.set('gangs-of-london.crosshair','lined_target');store.set('gangs-of-london.blood','off')
 for(const key of [wallet,xpKey,gear]){
   R.refreshWallet();const before=[...store].sort()
   broken=key;assert.equal(R.resetProgress(),false);broken=null
   assert.deepEqual([...store].sort(),before,'Failed write on '+key);assert.equal(R.cash(),900)
 }
 assert.equal(R.resetProgress(),true);R.forgetGear()
 assert.deepEqual([R.careerXP(),R.cash(),R.supplied(6),R.eligible(3),R.pending(9)],[0,0,0,false,false])
 assert.deepEqual(R.readGear(),{kit:[0,1,4,6],quiet:[6],calls:{0:10}})
 const kept=JSON.parse(store.get(wallet));assert.ok(kept.style);assert.deepEqual([kept.owned,kept.orders,kept.supplies],[[],[],undefined])
 assert.deepEqual([store.get('gangs-of-london.crosshair'),store.get('gangs-of-london.blood')],['lined_target','off'])

 // A fresh, unbroken hold.
 const hold=R.resetHold();hold.open()
 for(let t=0;t<3000;t+=50)assert.equal(hold.sample(t,'x').state,'release')
 hold.sample(3000);assert.equal(hold.sample(3010,'x').state,'holding');assert.equal(hold.sample(5100,'x').state,'release','A stall')
 hold.sample(5200);hold.sample(5210,'mouse');assert.equal(hold.sample(5310,'mouse',false).state,'closed')
 hold.open();hold.sample(5500)
 for(let t=0;t<2000;t+=20)assert.equal(hold.sample(5600+t,'pad').state,'holding')
 assert.equal(hold.sample(7600,'pad').state,'commit')
 delete globalThis.localStorage
 console.log('45 XP profiles, 8 match outcomes, old purchases, supplies, reset and hold rules passed')
}

const fixture=`
window.info=()=>({kit:[...loadout],slot,rounds,hand:player.hand,item:item.name,time,ready:support.ready(player),progress:support.status(player)?.progress})
window.quiet=()=>{for(const a of actors.slice(1)){a.cd=99;a.guard=0;Object.assign(a,{x:14,z:a.team?-50:50})}}
window.step=n=>{for(let i=0;i<n;i++){for(const a of actors.slice(1))a.cd=99;simulate(.01)};updateHud();return info()}
window.ko=(head=false)=>{const b=actors.find(a=>a.team&&!a.dead);b.guard=0;player.shotSlot=slot;damage(player,b,200,undefined,undefined,head);updateHud();return info()}
window.timeout=()=>{clock=.005;tick(.02)}
window.range=(id,d,aiming)=>{
 quiet();const b=actors[5];b.dead=0;b.hp=100;b.guard=0
 Object.assign(player,{x:0,z:22,hp:100});Object.assign(b,{x:0,z:22-d,duck:0,prone:0});b.char.a.rotation.y=0
 altitude=0;keys.aim=+aiming;resolveAttack(player,id,0,-Math.atan2(.32,d),aiming);keys.aim=0
 const hurt=100-b.hp;b.hp=100;if(b.dead){b.dead=0}
 return hurt
}
window.burst=n=>{
 const out=[],from=[]
 const seen=recordShotSeen.length
 for(let i=0;i<n;i++){player.cd=0;shoot();out.push(player.hand);human(.001)}
 return {hands:out,rounds}
}
const recordShotSeen=[]
window.sight=()=>{const r=$('reticle'),s=getComputedStyle(r,':after');return {inset:parseFloat(s.top),border:s.borderTopWidth,ticks:s.backgroundImage.split('linear-gradient').length-1,dot:getComputedStyle(r).backgroundColor,zoom:r.classList.contains('zoom')}}
window.aimAt=on=>{keys.aim=+on;for(let i=0;i<60;i++)human(.02);updateHud()}
`
async function play(){
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{name:'progress-test',setup(b){
   b.onLoad({filter:/[\\/]game\.js$/},a=>({contents:fs.readFileSync(a.path,'utf8')+fixture}))
   b.onLoad({filter:/[\\/]main\.js$/},a=>({contents:fs.readFileSync(a.path,'utf8')+'\nwindow.screenName=()=>state;settings.quality=50;settings.cinema=false'}))
 }}]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const errors=[]
   async function open(save){
     const p=await (await browser.newContext({viewport:{width:900,height:560}})).newPage()
     p.setDefaultTimeout(45000);p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
     await p.route('**/*',r=>r.request().url().endsWith('index.html')?r.fulfill({contentType:'text/html',body:html}):r.abort())
     await p.addInitScript(save=>{
       HTMLElement.prototype.requestPointerLock=()=>{}
       window.testPad={id:'Xbox Wireless Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
       navigator.getGamepads=()=>[window.testPad]
       if(!localStorage.getItem('seeded')){localStorage.setItem('seeded','1');for(const [k,v] of Object.entries(save))localStorage.setItem(k,v)}
     },save)
     await p.goto('http://localhost:3000/index.html')
     return p
   }
   const saved=(p,key)=>p.evaluate(k=>localStorage.getItem(k),key)
   const state=(p,name)=>p.waitForFunction(n=>screenName()===n,name)
   const pad=async(p,i,ms=70)=>{
     await p.evaluate(i=>{testPad.buttons[i]={pressed:true,value:1}},i);await p.waitForTimeout(ms)
     await p.evaluate(i=>{testPad.buttons[i]={pressed:false,value:0}},i);await p.waitForTimeout(70)
   }
   const p=await open({[xpKey]:'24960',[wallet]:JSON.stringify({cash:3000,owned:[]})})
   await p.click('#play');await lineup(p,6,1)
   assert.equal(await p.textContent('#rankChip strong'),'4');assert.match(await p.textContent('#rankChip'),/24,960 XP/)
   // A locked card previews with its level and never equips.
   for(const [sel,text] of [['[data-item="10"]','LEVEL 5'],['[data-item="16"]','LEVEL 35'],['[data-secondary="15"]','LEVEL 15'],['[data-item="14"]','LEVEL 20']]){
     await p.click(sel,{force:true});assert.equal(await p.getAttribute(sel,'aria-pressed'),'false');assert.equal(await p.getAttribute(sel,'aria-disabled'),'true')
     assert.match(await p.textContent('.rackLegend b'),new RegExp('UNLOCKS AT '+text))
   }
   assert.equal(await p.getAttribute('[data-item="0"]','aria-pressed'),'true')
   await p.click('#supplies');assert.ok(await p.isDisabled('[data-supply="7"]'));assert.equal(await p.textContent('[data-supply="7"]'),'LEVEL 10')
   assert.ok(await p.isEnabled('[data-supply="6"]'));await p.click('#supplyDone')
   // The killstreak row: Up from Primary, then left or right, saved per crew.
   assert.equal(await p.textContent('#streakRow strong'),'TWO UP')
   await p.keyboard.press('ArrowUp');assert.ok(await p.locator('#streakRow.emphasis').count())
   for(const name of ['THE CLEANER','BOUNTY','NONE']){await p.keyboard.press('ArrowRight');assert.equal(await p.textContent('#streakRow strong'),name)}
   await p.click('#deploy');await p.waitForSelector('#hud:not([hidden])')
   assert.deepEqual((await p.evaluate(()=>{quiet();return info()})).kit,[0,1,4,6])
   for(let i=0;i<5;i++)await p.evaluate(()=>ko())
   assert.equal((await p.evaluate(()=>info())).ready,false,'None earns no call');assert.ok(await p.isHidden('#support'))
   assert.equal(await p.textContent('#scoreXP'),'250 XP');assert.match(await p.textContent('#careerXP'),/LEVEL 5 .*25,210 XP/)
   await p.keyboard.press('p');await p.click('#quit')
   assert.equal(await saved(p,xpKey),'25210','XP earned in a match you leave is kept')
   assert.deepEqual(JSON.parse(await saved(p,gear)).quiet,[6])

   // Report: straight after a win, once, with the unlock and the fresh press.
   await p.evaluate(k=>localStorage.setItem(k,'24960'),xpKey)
   await p.click('#play');await lineup(p,6,1);assert.equal(await p.textContent('#streakRow strong'),'NONE');await p.click('#nextCall');await p.click('#deploy')
   await p.waitForSelector('#hud:not([hidden])')
   await p.evaluate(()=>{quiet();ko(true)})
   assert.equal(await p.textContent('#killXP'),'62.5');assert.match(await p.textContent('#killLog .precision'),/\+12\.5 XP/)
   assert.deepEqual([await saved(p,xpKey),await saved(p,halfKey)],['25022','1'])
   await p.evaluate(()=>timeout());await p.waitForTimeout(200);await p.keyboard.press('Space')
   if(await p.waitForFunction(()=>['finale','report'].includes(screenName())).then(()=>p.evaluate(()=>screenName()))==='finale')await p.keyboard.press('Escape')
   await state(p,'report')
   assert.equal(await p.textContent('#reportXP'),'+62.5 XP');assert.ok(await p.evaluate(()=>document.activeElement.id==='reportDone'))
   await p.keyboard.press('Enter');await state(p,'report')
   assert.equal(await p.textContent('.levelReport h2'),'LEVEL UP');assert.equal(await p.textContent('#reportLevel'),'5')
   assert.equal(await p.textContent('#reportLeft'),'4,977.5');assert.match(await p.textContent('#reportNew'),/SKORPION {2}\+ {2}STUN GRENADE/)
   assert.match(await p.textContent('.levelNext'),/LEVEL 10.*THAMES.*24,977\.5/s)
   await p.keyboard.press('Enter');await state(p,'over')
   assert.equal(await p.textContent('#matchXP'),'62.5 XP')
   if(await p.locator('#watchAgain').count()){await p.click('#watchAgain');await state(p,'finale');await p.keyboard.press('Escape');await state(p,'over')}
   assert.deepEqual([await saved(p,xpKey),await saved(p,halfKey)],['25022','1'],'Nothing pays twice')
   await p.click('#again');await p.waitForSelector('#deploy');await p.click('[data-item="10"]');assert.equal(await p.getAttribute('[data-item="10"]','aria-pressed'),'true')
   assert.equal(await p.textContent('#streakRow strong'),'TWO UP')
   await p.click('#rackBack');await p.click('#quit')

   // The new guns, at the top level.
   await p.evaluate(k=>localStorage.setItem(k,'175000'),xpKey)
   await p.click('#play');await lineup(p,6,1);for(let i=0;i<2;i++)await p.click('#prevMap')
   await p.click('[data-item="16"]');await p.click('[data-secondary="2"]');await p.click('#deploy');await p.waitForSelector('#hud:not([hidden])')
   await p.evaluate(()=>quiet());await p.evaluate(()=>step(60))
   const twin=await p.evaluate(()=>burst(32))
   assert.deepEqual(twin,{hands:Array.from({length:32},(_,i)=>i%2?-1:1),rounds:0})
   const loading=await p.evaluate(()=>{const a=step(200).rounds;return [a,step(25).rounds]});assert.deepEqual(loading,[0,32],'A pair reloads in 2.18 s')
   assert.equal(await p.textContent('#model'),'DUAL UZI  /  STEEL & WALNUT')
   const damage=await p.evaluate(()=>[6,10,15,24].map(d=>[range(2,d,false),range(2,d,true)]))
   assert.deepEqual(damage.slice(0,3),[[100,100],[63,100],[54,54]],'Thames at 6, 10 and 15 m '+JSON.stringify(damage))
   assert.ok(damage[3][1]>0&&damage[3][1]<30)
   // Each crosshair at the hip and on aim, from Pause. It only changes the display.
   for(const [id,hip,aim] of [['red_circle',.014,.023],['lined_target',.09,.043]]){
     await p.keyboard.press('p');await p.click('#sightPick [data-sight='+id+']');assert.equal(await saved(p,'gangs-of-london.crosshair'),id);await p.click('#continue')
     for(const [on,part] of [[false,hip],[true,aim]]){
       const s=await p.evaluate(on=>{aimAt(on);return sight()},on),r=2-s.inset-(id==='lined_target'?3.5:0)
       assert.ok(Math.abs(r-part*560)<1.2,id+' radius '+r+' for '+part*560)
       if(id==='lined_target')assert.equal(s.ticks,4)
     }
     await p.evaluate(()=>aimAt(false))
   }
   await p.keyboard.press('p');await p.click('#quit')
   await p.evaluate(([a,b])=>{localStorage.setItem(a,'175000');localStorage.removeItem(b)},[xpKey,halfKey])
   await p.reload();assert.equal(await p.evaluate(()=>document.body.dataset.sight),'lined_target')

   // Reset from Settings. A tap, an early release and Cancel all change nothing.
   await p.click('#settings');assert.match(await p.textContent('#account'),/LEVEL35/)
   await p.click('#resetAccount');await state(p,'reset');await p.waitForTimeout(100)
   await p.click('#resetHold');await p.keyboard.down('KeyR');await p.waitForTimeout(900);await p.keyboard.up('KeyR');await p.waitForTimeout(80)
   await p.keyboard.press('Enter');await state(p,'reset');await p.click('#resetCancel');await state(p,'settings');assert.equal(await saved(p,xpKey),'175000')
   await p.click('#resetAccount');await p.waitForTimeout(100)
   for(let i=0;i<8&&await p.evaluate(()=>screenName())!=='resetDone';i++){await p.keyboard.down('KeyR');await p.waitForFunction(()=>screenName()==='resetDone',null,{timeout:4500}).catch(()=>{});await p.keyboard.up('KeyR');await p.waitForTimeout(80)}
   await state(p,'resetDone')
   assert.equal(await saved(p,xpKey),'0');assert.equal(JSON.parse(await saved(p,wallet)).cash,0);assert.equal(await p.evaluate(()=>document.body.dataset.sight),'lined_target')
   await p.click('#resetDone');assert.match(await p.textContent('#account'),/LEVEL0/)
   await p.click('#close');await p.click('#play');await lineup(p,6,1)
   assert.equal(await p.getAttribute('[data-item="16"]','aria-disabled'),'true');assert.equal(await p.getAttribute('[data-item="0"]','aria-pressed'),'true')
   await p.context().close()

   // The same on an Xbox pad: Up to the killstreak, the report, then hold X.
   const q=await open({[xpKey]:'174960',[wallet]:JSON.stringify({cash:50,owned:[]})})
   await q.click('#play');await lineup(q,6,1);await pad(q,12);assert.ok(await q.locator('#streakRow.emphasis').count())
   await pad(q,15);assert.equal(await q.textContent('#streakRow strong'),'THE CLEANER');await pad(q,14);assert.equal(await q.textContent('#streakRow strong'),'TWO UP')
   await pad(q,0);await q.waitForFunction(()=>screenName()==='flyover');await pad(q,0);await state(q,'playing')
   await q.evaluate(()=>{quiet();ko();ko();timeout()});await q.waitForTimeout(150);await pad(q,0)
   if(await q.waitForFunction(()=>['finale','report'].includes(screenName())).then(()=>q.evaluate(()=>screenName()))==='finale')await pad(q,1)
   await state(q,'report');await pad(q,0);await state(q,'report');assert.match(await q.textContent('#reportNew'),/LEVEL 35\s+DUAL UZI/);assert.match(await q.textContent('.levelNext'),/COMPLETE/)
   await pad(q,0);await state(q,'over');await pad(q,1);await state(q,'home')
   await q.click('#settings');await pad(q,2);await state(q,'reset')
   assert.match(await q.textContent('#resetHold'),/HOLD X/);await pad(q,2,600);assert.equal(await saved(q,xpKey),'175060')
   await pad(q,1);await state(q,'settings');await pad(q,2);await q.waitForTimeout(80)
   for(let i=0;i<8&&await q.evaluate(()=>screenName())!=='resetDone';i++){
     await q.evaluate(()=>{testPad.buttons[2]={pressed:true,value:1}});await q.waitForFunction(()=>screenName()==='resetDone',null,{timeout:4500}).catch(()=>{})
     await q.evaluate(()=>{testPad.buttons[2]={pressed:false,value:0}});await q.waitForTimeout(80)
   }
   await state(q,'resetDone')
   assert.equal(await saved(q,xpKey),'0')
   assert.deepEqual(errors,[])
   console.log('Locked cards, killstreak choice, match report, new guns, crosshairs, reset, keyboard and pad passed')
 }finally{await browser.close()}
}
;(async()=>{await rules();await play()})().catch(e=>{console.error(e);process.exitCode=1})
