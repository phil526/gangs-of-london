// Crew outfits: what each crew stocks, one purchase per jacket, the shop on a
// computer and a phone, the match, and how each side of a private room sees them.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const {setupMap,allGear}=require('./match-fixture.cjs')
const wallet='gangs-of-london.armoury.v1',url='http://localhost:3000/index.html'
async function rules(){
 const js=esbuild.buildSync({entryPoints:['src/clothes.js'],bundle:true,format:'esm',write:false}).outputFiles[0].text
 const C=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
 assert.deepEqual([0,1,2,3,4,5,6,7,8,9].map(C.fitsFor),[[4,5,6,7],[1,2,3],[],[],[],[1,2,3],[1,2,3],[1,2,3],[],[]])
 assert.deepEqual(C.fits.slice(1).map(f=>[f.name,f.price]),[['Redline',1200],['North Seven',1400],['Kingsland',1750],['Undercover',850],['Armed Response',1650],['Met Constable',1150],['High Vis Patrol',0]])
 const p={cash:1300,style:undefined}
 assert.equal(C.fitOutfit(p,6,4),false,'E Block cannot wear Police kit');assert.equal(C.fitOutfit(p,6,3),false,'Too expensive')
 assert.equal(C.fitOutfit(p,6,1),true);assert.equal(p.cash,100)
 // The same jacket is free for the other three crews. Each keeps its own choice.
 for(const crew of [1,5])assert.equal(C.fitOutfit(p,crew,1),true)
 assert.equal(p.cash,100);assert.equal(C.fitOutfit(p,0,7),true);assert.equal(C.fitOutfit(p,5,0),true)
 assert.deepEqual(p.style.fits,{owned:[1],worn:[7,1,0,0,0,0,1,0,0,0]});assert.equal(p.style.equipped[13],1)
 // A tracksuit goes on instead of the Roadmen's jacket. Trainers do not.
 p.cash=5000;assert.ok(C.fit(p,1,1));assert.equal(p.style.fits.worn[1],1);assert.ok(C.fit(p,0,6));assert.deepEqual([p.style.fits.worn[1],p.style.equipped[13]],[0,0])
 // Saves from before outfits, edited saves, and looks from another player.
 const old=C.cleanWardrobe({equipped:[4,2,3,154,73,41,2,208,82,76,356,91,82],owned:[4,12,23,32]})
 assert.equal(old.equipped.length,14);assert.deepEqual(old.equipped.slice(0,3),[4,2,3]);assert.deepEqual(old.fits.owned,[])
 assert.deepEqual(C.cleanWardrobe({fits:{owned:[1,1.5,99,'2'],worn:[5,2,3,0,0,4,1,'x',{},9]}}).fits,{owned:[1],worn:[0,0,0,0,0,0,1,0,0,0]})
 const look=id=>[...C.plain.slice(0,13),id]
 assert.deepEqual(C.visibleLook(0,look(6)),look(6));assert.equal(C.visibleLook(6,look(6)),null);assert.equal(C.visibleLook(2,look(1)),null)
 assert.equal(C.visibleLook(0,[6,2,3,0,0,8,1,0,0,8,0,0,8,0]),null,'Only Roadmen mix and match')
 for(const bad of [look(8),look(-1),look(1.5),look('1'),[1],null])assert.equal(C.visibleLook(6,bad),null)
 console.log('Crew stock, shared jackets, saves, tracksuits and remote looks passed')
}
;(async()=>{
 await rules()
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{name:'outfits-test',setup(b){
   b.onLoad({filter:/[\\/]game\.js$/},a=>({contents:fs.readFileSync(a.path,'utf8')+`
window.cast=()=>[...actors].sort((a,b)=>a.netId-b.netId).map(a=>[a.netId,a.faction,a.wear?.[13]??0])
window.sleeve=()=>{let c;gun.root.traverse(o=>{if(!c&&o.userData.wardrobe)c=[gun.clothing]});return c?.[0]}
window.beat=dt=>{for(const a of actors)if(!a.human)a.cd=99;tick(dt)}
window.walk=()=>{for(let i=0;i<90;i++){for(const a of actors)a.cd=99;simulate(.05)}
 for(const a of actors)a.char.a.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))throw Error('Invalid pose')
  const p=o.geometry?.attributes?.position;if(p&&!p.array.every(Number.isFinite))throw Error('Invalid cloth')});return true}`}))
   b.onLoad({filter:/[\\/]main\.js$/},a=>({contents:fs.readFileSync(a.path,'utf8')
     .replace(/^requestAnimationFrame\(frame\)$/m,'window.screenName=()=>state;settings.cinema=false;settings.quality=50')}))
 }}]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}),errors=[]
 async function open(context,save,own=''){
   const p=await context.newPage();p.setDefaultTimeout(60000);p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
   await p.addInitScript(([key,save,own])=>{
     HTMLElement.prototype.requestPointerLock=()=>{}
     if(own)for(const name of ['getItem','setItem']){const real=Storage.prototype[name];Storage.prototype[name]=function(k,...rest){return real.call(this,k===key?own+k:k,...rest)}}
     if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(save))
   },[wallet,save,own])
   await p.route('**/*',r=>r.request().url()===url?r.fulfill({contentType:'text/html',body:html}):r.abort())
   await p.goto(url);return p
 }
 try{
   const shopper=await browser.newContext({viewport:{width:1250,height:700}})
   const p=await open(shopper,{cash:2700,owned:[]})
   const profile=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),wallet)
   const rows=()=>p.locator('#fcRows button').evaluateAll(b=>b.map(x=>x.childNodes[1].textContent+' '+x.querySelector('small').textContent))
   // Bossman's: every crew's rail, forwards and back.
   await p.click('#armoury');await p.click('#openCloset')
   assert.match(await p.textContent('.locker h2'),/ROADMEN/);assert.equal(await p.locator('.fcTabs button').count(),5)
   await p.click('[data-rack="4"]');assert.deepEqual(await rows(),['Original ON','Redline £1,200','North Seven £1,400','Kingsland £1,750'])
   await p.click('#fcPrev');assert.match(await p.textContent('.locker h2'),/POLICE/)
   assert.deepEqual(await rows(),['Original ON','Undercover £850','Armed Response £1,650','Met Constable £1,150','High Vis Patrol OWNED'])
   await p.click('[data-item="4"]');await p.click('#fcBuy');assert.equal((await profile()).cash,2700,'High Vis Patrol is free');assert.equal((await rows())[4],'High Vis Patrol ON')
   await p.click('[data-item="3"]');await p.click('#fcBuy');assert.equal((await profile()).cash,2700,'Asks first');await p.click('#fcBuy');assert.equal((await profile()).cash,1550)
   await p.click('#fcNext');await p.click('#fcNext');assert.match(await p.textContent('.locker h2'),/OLD BOYS/);assert.ok(await p.isVisible('.locker.fixed'));assert.ok(await p.isHidden('#fcBuy'))
   for(let i=0;i<4;i++)await p.keyboard.press('x')
   assert.match(await p.textContent('.locker h2'),/E BLOCK/);await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.keyboard.press('Enter')
   assert.equal((await profile()).cash,350);assert.deepEqual((await profile()).style.fits,{owned:[6,1],worn:[6,0,0,0,0,0,1,0,0,0]})
   await p.keyboard.press('x');assert.match(await p.textContent('.locker h2'),/THE TURKS/);assert.equal((await rows())[1],'Redline OWNED');assert.match(await p.textContent('#fcInfo'),/The Turks next round/)
   // Every rail fits, on a computer and on phones.
   for(const [w,h] of [[1250,700],[844,390],[390,844],[360,640]]){
     await p.setViewportSize({width:w,height:h});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
     const bad=await p.locator('#fcPrev,#fcNext,#fcBuy,#fcReturn,#fcZoom,#fcRows button').evaluateAll(b=>b.filter(x=>{const r=x.getBoundingClientRect();return !x.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}).map(x=>x.id||x.textContent))
     assert.deepEqual(bad,[],'Shop at '+w+'x'+h)
   }
   await p.setViewportSize({width:1250,height:700})
   // The match wears it, and so do the sleeves in view. Rivals stay as they were.
   await p.click('#fcReturn');await p.click('#close');await p.click('#play');await setupMap(p,6,0);await p.click('#depart');await p.click('#deploy');await p.waitForSelector('#hud:not([hidden])').catch(()=>{})
   assert.deepEqual(await p.evaluate(()=>cast()),Array.from({length:10},(_,i)=>[i,i<5?6:0,i?0:1]));assert.equal(await p.evaluate(()=>sleeve()),11);assert.ok(await p.evaluate(()=>walk()))
   await shopper.close()

   // Private room: a Constable hosts and an E Block guest arrives in Kingsland.
   const room=await browser.newContext({viewport:{width:960,height:600}});await room.routeWebSocket('**/*',ws=>ws.close())
   const worn=(crew,id)=>({cash:0,owned:[],style:{fits:{owned:[3,6],worn:Array.from({length:10},(_,i)=>i===crew?id:0)}}})
   const host=await open(room,worn(0,6)),guest=await open(room,worn(6,3),'guest.'),both=[host,guest]
   await allGear(host);await host.click('#multiplayer');await host.click('#hostRoom');await setupMap(host,0,6);await host.click('#depart');await host.click('#deploy')
   const code=(await host.textContent('#inviteCode')).trim()
   await guest.click('#multiplayer');await guest.fill('#roomCode',code);await guest.click('#joinRoom')
   await host.waitForSelector('[data-seat="5"].human');await host.click('#startRoom');await guest.waitForSelector('#deploy');await guest.click('#deploy')
   await Promise.all(both.map(p=>p.waitForFunction(()=>screenName()==='playing'||screenName()==='flyover')))
   for(const page of both){
     const seats=await page.evaluate(()=>cast())
     assert.deepEqual(seats.filter(s=>s[2]),[[0,0,6],[5,6,3]],'Both screens show both outfits')
     assert.ok(await page.evaluate(()=>walk()))
   }
   await room.close()
   assert.deepEqual(errors,[]);console.log('Shop rails, prices, crew switching, phones, match, sleeves and private room outfits passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
