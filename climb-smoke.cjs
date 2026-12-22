// Climbing over waist-high things, with the keyboard, the pad and the touch
// button, and as a private guest whose host has to agree. No test hooks ship.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const {setupMap,launch}=require('./match-fixture.cjs')
const fixture=`
window.c={
 quiet(){for(const a of actors)if(a!==player){a.dead=99;a.char.a.visible=false}clock=900;player.guard=99},
 // Something low with open ground on both sides, and something too high.
 find(low){
   for(const b of blockers)if(!b.gone&&!b.stair&&!b.car&&!b.vehicle&&!b.deck&&b.w<3&&b.d<1.6&&(low?b.h>.7&&b.h<=highest:b.h>1.8))for(const s of [1,-1]){
     const p={x:b.x,z:b.z+s*(b.d/2+.75)},q={x:b.x,z:b.z-s*(b.d/2+.75)}
     if(free(p.x,p.z)&&free(q.x,q.z)&&onFoot({...p,y:0,upper:false})&&onFoot({...q,y:0,upper:false}))return {b:{x:b.x,z:b.z,h:b.h,d:b.d},p,q,yaw:s>0?0:Math.PI}
   }
 },
 stand(f){Object.assign(player,{...f.p,y:0,upper:false,over:false,hp:100,dead:0,stunUntil:0});vault=null;vaultWish=0;altitude=rise=0;grounded=true;crouched=prone=false;low=0;vx=vz=0;yaw=f.yaw;pitch=0},
 // Step the real movement code and keep what happened on the way.
 run(f,n=130){
   const out={climbed:false,top:0,shots:0,frames:0,inside:0}
   for(let i=0;i<n;i++){
     const had=rounds,was=!!vault;human(.01)
     if(vault){out.climbed=true;out.frames++;if(was&&rounds<had)out.shots++}
     out.top=Math.max(out.top,altitude);f.after?.()
   }
   return {...out,side:Math.sign(player.z-f.b.z)===Math.sign(f.q.z-f.b.z),free:free(player.x,player.z),altitude,over:!!player.over,at:[player.x,player.z]}
 },
 stun(){player.stunUntil=time+9},fire(){keys.fire=1;keys.Mouse0=1},half(){let i=0;while(i++<90){human(.01);if(vault&&vault.left<vault.length*.55)break}tick(0)},clear(){for(const k in keys)keys[k]=0}
}
`
const online=`
let sent=[]
const room={input:data=>sent.push(['input',data]),frame:(data,ended)=>sent.push(['frame',data,ended])}
window.net={
 load(hosting){init(()=>{},()=>{});start(hosting?[1,2]:[2,1],0,false,'',{rounds:1,target:30,kills:false,bots:1},false,{room,hosting,seat:hosting?0:5,seats:[0,5],time:'day'});sent=[];for(const a of actors){a.guard=99;a.cd=999}},
 step(inbox=[],count=1,dt=.02){
   for(const [kind,data,ended] of inbox)if(kind==='input')onlineInput(5,data);else onlineFrame(data,ended)
   for(let i=0;i<count;i++){for(const a of actors){if(!a.human){a.cd=999;if(!sync.guest)a.dead=3}a.guard=9}tick(dt)}
   const out=sent;sent=[];return out
 },
 find:()=>c.find(true),high:()=>c.find(false),
 put(id,f){const a=sync.world[id];Object.assign(a,{...f.p,y:0,upper:false,over:false})},
 begin(f){c.stand(f);keys.KeyW=1;keys.Space=true},
 cheat(f){c.stand(f);keys.KeyW=1;const real=sync.move;sync.move=(...a)=>{a[13]=true;return real(...a)};player.climbLie=1},
 lodge(f){sync.move=Object.getPrototypeOf(sync).move||sync.move;c.stand(f);player.z=f.b.z;keys.KeyW=1},
 stop(){keys.KeyW=0;keys.Space=false},
 see(id){const a=sync.world[id];return {x:a.x,z:a.z,air:a.air||altitude,over:!!a.over,free:free(a.x,a.z)}},
 climbing:()=>!!vault
}
`
;(async()=>{
 const bundle=async(entry,extra)=>(await esbuild.build({entryPoints:[entry],bundle:true,write:false,plugins:[{name:'climb-test',setup(b){b.onLoad({filter:/[\\/]game\.js$/},a=>({contents:fs.readFileSync(a.path,'utf8')+extra}));b.onLoad({filter:/[\\/]main\.js$/},a=>({contents:fs.readFileSync(a.path,'utf8').replace('requestAnimationFrame(frame)\n','window.padFrame=t=>pollController(state,t,padActions)\n')}))}}]})).outputFiles[0].text
 const [js,net]=await Promise.all([bundle('src/main.js',fixture),bundle('src/game.js',fixture+online)])
 const page=code=>({contentType:'text/html',body:fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+code+'</script>'})
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const errors=[]
   const solo=async()=>{
     const p=await browser.newPage({viewport:{width:900,height:520}})
     p.setDefaultTimeout(120000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
     await p.addInitScript(()=>{
       HTMLElement.prototype.requestPointerLock=()=>{}
       const pad={id:'Xbox Wireless Controller',mapping:'standard',index:0,connected:false,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
       Object.defineProperty(navigator,'getGamepads',{value:()=>pad.connected?[pad]:[]})
       let clock=0
       window.send=(buttons=[],axes=[0,0,0,0])=>{pad.connected=true;pad.axes=axes;pad.buttons=Array.from({length:17},(_,i)=>({pressed:buttons.includes(i),value:+buttons.includes(i)}));padFrame(clock+=16)}
       window.press=(code,down=true)=>document.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true}))
     })
     await p.route('**/index.html',r=>r.fulfill(page(js)))
     await p.goto('http://localhost:3000/index.html');await p.click('#play');await setupMap(p,1,0);await launch(p)
     await p.waitForSelector('#approach:not([hidden])');await p.keyboard.press('Space');await p.waitForSelector('#hud:not([hidden])')
     const E=(f,a)=>p.evaluate(f,a)
     await E(()=>c.quiet())
     // Keyboard, through the page's own key handling.
     const over=await E(()=>{const f=c.find(true);c.stand(f);press('KeyW');press('Space');const r=c.run(f);press('KeyW',false);press('Space',false);return {...r,h:f.b.h}})
     assert.ok(over.climbed&&over.side&&over.free,'Over and standing clear: '+JSON.stringify(over))
     assert.ok(over.top>.35&&over.top<=1.12,'Lifted by the height of it');assert.equal(over.altitude,0);assert.equal(over.over,false)
     assert.ok(over.frames*.01<.75,'Never takes long')
     console.log('Keyboard climb passed')
     // Walking into it without a jump stops, and so does anything too high.
     const walk=await E(()=>{const f=c.find(true);c.clear();c.stand(f);press('KeyW');const r=c.run(f);press('KeyW',false);return r})
     assert.ok(!walk.climbed&&!walk.side,'Walking never climbs')
     const high=await E(()=>{const f=c.find(false);if(!f)return null;c.stand(f);press('KeyW');press('Space');const r=c.run(f);press('KeyW',false);press('Space',false);return r})
     assert.ok(high&&!high.climbed&&!high.side,'A tall thing is still a wall')
     const still=await E(()=>{const f=c.find(true);c.stand(f);press('Space');const r=c.run(f);press('Space',false);return r})
     assert.ok(!still.climbed&&still.top>.4,'Standing still is an ordinary jump')
     const stunned=await E(()=>{const f=c.find(true);c.stand(f);c.stun();press('KeyW');press('Space');const r=c.run(f);press('KeyW',false);press('Space',false);return r})
     assert.ok(!stunned.climbed,'Not while stunned')
     // Holding fire on the way over does nothing until landing.
     const fire=await E(()=>{const f=c.find(true);c.stand(f);press('KeyW');press('Space');c.fire();const r=c.run(f);c.clear();return r})
     assert.ok(fire.climbed);assert.equal(fire.shots,0,'No shots part of the way over')
     console.log('Walking, tall walls, standing jumps, stuns and shooting passed')
     // The touch button uses the same jump.
     const touch=await E(()=>{const f=c.find(true);c.stand(f);press('KeyW');document.getElementById('jump').onpointerdown(new Event('pointerdown'));const r=c.run(f);press('KeyW',false);c.clear();return r})
     assert.ok(touch.climbed&&touch.side,'Touch climb')
     if(process.env.SNAPSHOTS){
       await E(()=>{const f=c.find(true);c.stand(f);press('KeyW');press('Space');c.half()})
       await p.screenshot({path:process.env.SNAPSHOTS+'/climb.jpg',quality:92});await E(()=>{press('KeyW',false);c.clear()})
     }
     // Xbox: left stick forward and A.
     await E(()=>{send([],[0,0,1,0]);send()});if(await p.isHidden('#hud'))await E(()=>{send([0]);send()})
     await p.waitForSelector('#hud:not([hidden])')
     const pad=await E(()=>{c.quiet();const f=c.find(true);c.stand(f);f.after=()=>send([],[0,-1,0,0]);send([],[0,-1,0,0]);send([0],[0,-1,0,0]);const r=c.run(f);send();return r})
     assert.ok(pad.climbed&&pad.side&&pad.free,'Pad climb: '+JSON.stringify(pad))
     console.log('Touch and Xbox climb passed')
   }
   const guests=async()=>{
     const [host,guest]=await Promise.all([0,1].map(async()=>{
       const p=await (await browser.newContext({viewport:{width:480,height:270}})).newPage()
       p.setDefaultTimeout(120000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
       await p.route('**/index.html',r=>r.fulfill(page(net)));await p.goto('http://localhost:3000/index.html')
       await p.evaluate(()=>{document.getElementById('home').hidden=true;document.getElementById('hud').hidden=false})
       return p
     }))
     const run=(p,name,...args)=>p.evaluate(([name,args])=>net[name](...args),[name,args])
     let toHost=[],toGuest=[]
     const sync=async(steps,count=2)=>{let top=0;for(let i=0;i<steps;i++){[toGuest,toHost]=await Promise.all([run(host,'step',toHost,count),run(guest,'step',toGuest,count)]);top=Math.max(top,(await run(host,'see',5)).air)}return top}
     await Promise.all([run(host,'load',true),run(guest,'load',false)]);await sync(3)
     const f=await run(guest,'find');assert.deepEqual(f,await run(host,'find'),'Both sides have the same walls')
     await run(host,'put',5,f);await run(guest,'begin',f)
     const top=await sync(24);await run(guest,'stop');await sync(8)
     const h=await run(host,'see',5),g=await run(guest,'see',5)
     assert.ok(Math.sign(h.z-f.b.z)===Math.sign(f.q.z-f.b.z)&&h.free&&!h.over,'The host sees the guest over it: '+JSON.stringify(h))
     assert.ok(Math.hypot(h.x-g.x,h.z-g.z)<.12,'Both agree where the guest is: '+Math.hypot(h.x-g.x,h.z-g.z))
     assert.ok(top>.3&&top<=1.2,'The host shows the climb: '+top)
     console.log('Private guest climb passed')
     // A guest that claims to climb everything still cannot pass a tall wall.
     const w=await run(host,'high');await run(host,'put',5,w);await run(guest,'cheat',w);await sync(24)
     const held=await run(host,'see',5)
     // Set down half way over by the host with no climb left to replay: walk out.
     await run(host,'put',5,f);await sync(3);await run(guest,'lodge',f);await sync(20);await run(guest,'stop')
     assert.ok((await run(guest,'see',5)).free,'Never left stuck inside')
     assert.ok(Math.sign(held.z-w.b.z)!==Math.sign(w.q.z-w.b.z),'The host holds a false climb')
     console.log('False climb refused passed')
   }
   await Promise.all([solo(),guests()])
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
