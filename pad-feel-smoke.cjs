// Aim help, rumble and hit direction, through the real menus and simulation.
// The pad and its motor are stand-ins. No test hooks ship in the game.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const {setupMap,launch}=require('./match-fixture.cjs')
const fixture=`
window.t={
 foe:()=>actors.find(a=>a.team!==player.team),
 mate:()=>actors.find(a=>a.team===player.team&&a!==player),
 // Everyone else goes away. One person stands in the open, dead ahead.
 stage(who,ahead=9,side=0){
   for(const a of actors)if(a!==player){a.dead=99;a.cd=99}
   const a=t[who]();Object.assign(player,{x:0,z:20,hp:100,guard:0,dead:0,flashUntil:0,stunUntil:0});yaw=0;pitch=-.04;vx=vz=0
   Object.assign(a,{x:side,z:20-ahead,y:player.y,dead:0,hp:100,duck:0,prone:0,guard:0,air:0});t.a=a
   return sight(player,a)
 },
 turn(){const was=yaw;for(let i=0;i<4;i++){player.guard=9;t.a.cd=99;Object.assign(t.a,t.a.pin||{});yaw=was;human(.01)}const moved=was-yaw;yaw=was;return moved},
 rest(){const was=[yaw,pitch];human(.01);return was[0]===yaw&&was[1]===pitch},
 hurt(who,value,guest,hp){const a=t[who]();player.guard=0;if(!guest)damage(a,player,value);else{const keep=sync;sync={guest:true};try{damage(a,player,0,hp)}finally{sync=keep}}},
 place(who,x,z){Object.assign(t[who](),{x,z})},
 yaw(v){yaw=v;updateHud()},pass(s){time+=s;updateHud()},hud:()=>updateHud(),
 blast(d){gadgets.release(GRENADE,new T.Vector3(player.x+d,player.y+.5,player.z),player,true);for(let i=0;i<40;i++)gadgets.advance(time+=.01,.01,actors)},
 shoot(){player.cd=0;reload=0;rounds=9;shoot()},
 mask(on){const a=t.a,side=support.sides[a.team];support.sides[a.team]=on?{live:true,kind:10,caller:a}:t.old;if(!on)return;t.old=side},
 respawn(){spawn(player);updateHud()},me:()=>[player.x,player.z,player.hp]
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{name:'feel-test',setup(b){
   b.onLoad({filter:/[\\/]game\.js$/},a=>({contents:fs.readFileSync(a.path,'utf8')+fixture}))
   b.onLoad({filter:/[\\/]main\.js$/},a=>({contents:fs.readFileSync(a.path,'utf8').replace('requestAnimationFrame(frame)\n','window.padFrame=t=>pollController(state,t,padActions)\n')}))
 }}]})).outputFiles[0].text
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const p=await browser.newPage({viewport:{width:1250,height:700}}),errors=[]
   p.setDefaultTimeout(120000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
   await p.addInitScript(()=>{
     window.buzz=[]
     const pad={id:'Xbox Wireless Controller',mapping:'standard',index:0,connected:true,
       vibrationActuator:{playEffect(kind,o){buzz.push({kind,...o});return Promise.resolve('complete')},reset(){buzz.push('reset');return Promise.resolve()}}}
     Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
     let clock=0
     window.send=(buttons=[],axes=[0,0,0,0])=>{pad.axes=axes;pad.buttons=Array.from({length:17},(_,i)=>({pressed:buttons.includes(i),value:+buttons.includes(i)}));padFrame(clock+=16)}
     // Clear the last shake, so each check stands alone.
     window.felt=async f=>{await new Promise(r=>setTimeout(r,480));buzz.length=0;f();return buzz.filter(b=>b!=='reset')}
   })
   await p.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'}))
   await p.goto('http://localhost:3000/index.html')
   // Settings: both rows, saved for next time.
   await p.click('#settings')
   assert.equal(await p.inputValue('#aimHelp'),'normal');assert.equal(await p.inputValue('#rumble'),'full')
   if(process.env.SNAPSHOTS)await p.screenshot({path:process.env.SNAPSHOTS+'/feel-settings.jpg',quality:92})
   await p.selectOption('#aimHelp','strong');await p.reload();await p.click('#settings')
   assert.equal(await p.inputValue('#aimHelp'),'strong');await p.selectOption('#aimHelp','normal');await p.click('#close')
   console.log('Both settings show, save and come back passed')

   await p.click('#play');await setupMap(p,1,0);await launch(p)
   await p.waitForFunction(()=>!document.getElementById('loadingBar')&&window.t&&(()=>{try{return t.me()[2]>0}catch{return false}})())
   await p.evaluate(()=>{send([],[0,0,1,0]);send()})
   if(await p.isHidden('#hud')){await p.evaluate(()=>{send([0]);send()})}
   await p.waitForSelector('#hud:not([hidden])')
   const E=(f,a)=>p.evaluate(f,a),right=[0,0,.6,0]
   // What the stick does over nobody, over a rival, and with the setting changed.
   const speed=(who,ahead,side=0)=>E(([who,ahead,side,right])=>{const clear=t.stage(who,ahead,side);send([],right);const v=t.turn();send();return [clear,v]},[who,ahead,side,right])
   const [,open]=await speed('foe',9,8),[seen,over]=await speed('foe',9),[,mate]=await speed('mate',9)
   assert.ok(open>0&&seen,'The rival must be in plain view')
   assert.ok(over<open*.62&&over>open*.45,'Normal help slows the stick: '+over/open)
   assert.ok(Math.abs(mate-open)<open*.01,'No help over a teammate')
   assert.ok(await E(()=>{t.stage('foe',9,.5);send();return t.rest()}),'A still stick never moves the aim')
   const masked=await E(right=>{t.stage('foe',9);t.mask(true);send([],right);const v=t.turn();t.mask(false);send();return v},right)
   assert.ok(Math.abs(masked-open)<open*.01,'A disguise is not given away')
   console.log('Aim help over a rival, not a teammate, a disguise or a still stick passed')

   // Shots, a hit, a knock-out and blasts near and far.
   const shot=await E(()=>felt(()=>t.shoot()))
   assert.equal(shot.length,1);assert.equal(shot[0].kind,'dual-rumble');assert.ok(shot[0].duration<120)
   const near=await E(()=>felt(()=>t.blast(2))),far=await E(()=>felt(()=>t.blast(30)))
   assert.ok(near.length&&near[0].strongMagnitude>.7,'A blast close by thumps');assert.equal(far.length,0,'A far one does not')
   const hit=await E(()=>felt(()=>{t.stage('foe',9);t.hurt('foe',30)}))
   assert.ok(hit.length===1&&hit[0].strongMagnitude>.4)
   assert.ok((await E(()=>felt(()=>{t.stage('foe',9);t.hurt('foe',40,true,60)}))).length===1,'A guest feels the hostÃ¢â‚¬â„¢s hit')
   // A light shot must not cut a heavy blast short.
   assert.equal((await E(()=>felt(()=>{t.blast(1);t.shoot()}))).length,1)
   console.log('Rumble for shots, hits, guests and blasts passed')

   // Two shooters make two arcs. They hold their place in the world.
   const arcs=()=>E(()=>[...document.querySelectorAll('#direction i:not([hidden])')].map(e=>{const v=parseFloat(e.style.transform.slice(7));return Math.atan2(Math.sin(v),Math.cos(v))}).sort())
   await E(()=>{t.respawn();t.stage('foe',9);t.yaw(0);t.hurt('foe',20);t.hud()})
   assert.ok(Math.abs((await arcs())[0])<.02,'Straight ahead points up')
   await E(()=>t.yaw(Math.PI/2));assert.ok(Math.abs((await arcs())[0]-Math.PI/2)<.02,'Turn left and it moves right')
   await E(()=>{t.yaw(0);t.hurt('foe',5);t.hud()});assert.equal((await arcs()).length,1,'The same rival keeps one arc')
   await E(()=>{const b=t.second=1;t.place('foe',9,20);t.hud()});assert.ok(Math.abs((await arcs())[0])<.02,'It marks where the shot came from, not where they went')
   if(process.env.SNAPSHOTS)await p.screenshot({path:process.env.SNAPSHOTS+'/feel-arc.jpg',quality:92})
   await E(()=>t.pass(2));assert.equal((await arcs()).length,0,'Gone in under two seconds')
   await E(()=>{t.hurt('foe',5);t.hud()});assert.equal((await arcs()).length,1)
   await E(()=>t.respawn());assert.equal((await arcs()).length,0,'A new life starts clean')
   console.log('Hit direction follows the turn, marks the spot, fades and clears passed')

   // Rumble off, then the keyboard. Neither shakes the pad.
   await E(()=>{localStorage.setItem('gangs-of-london.pad.v1',JSON.stringify({aimHelp:'off',rumble:'off'}))})
   await p.reload();await p.click('#play');await setupMap(p,1,0);await launch(p)
   await p.waitForFunction(()=>{try{return t.me()[2]>0}catch{return false}})
   await E(()=>{send([],[0,0,1,0]);send()});if(await p.isHidden('#hud'))await E(()=>{send([0]);send()})
   await p.waitForSelector('#hud:not([hidden])')
   assert.equal((await E(()=>felt(()=>t.shoot()))).length,0)
   const [,offOpen]=await speed('foe',9,8),[,offOver]=await speed('foe',9)
   assert.ok(Math.abs(offOver-offOpen)<offOpen*.01,'Off means off')
   assert.deepEqual(errors,[]);console.log('Both settings off passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
