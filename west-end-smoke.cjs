// Regent Quarter and Soho Roof Gardens in both modes, in the production
// simulation: layout, spawns, routes, heights, ceilings, rooms, bots and Stash.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
import {places,cover} from './west-end-data.js'
import {bothModes,inMode,siteCount} from './venues.js'
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const seeded=n=>{let s=n;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647}}
const near=(a,b,e=.02)=>Math.abs(a-b)<=e
const reach=()=>{
 const from=grid.findIndex(c=>c.open&&Math.abs(c.x)<1&&c.z>50),seen=new Set([from]),list=[from]
 for(let i=0;i<list.length;i++)for(const n of grid[list[i]].edges)if(!seen.has(n)){seen.add(n);list.push(n)}
 return seen
}
window.west={
 layout(venue){
   const place=places[site(venue)-REGENT],roof=isRoof(venue)
   for(let round=0;round<3;round++){
     start([1,8],venue,!!(round%2))
     check(actors.every(a=>free(a.x,a.z)&&near(a.y,ground(a.z))&&actors.every(b=>a===b||dist(a,b)>=2)),'spawn '+actors.map(a=>[a.x,a.z].map(v=>v.toFixed(1))))
     check(!!stash===(venue>SOHO),'mode')
   }
   check($('scene').dataset.venue===venueKeys[venue]&&hall.y===(roof?3.4:0),'room floor')
   for(const [x,z,w,d,h] of place.walls)check(blockers.some(b=>near(b.x,x)&&near(b.z,z)&&near(b.w,w)&&near(b.d,d)&&near(b.h,h)),'missing wall '+[x,z])
   for(const [,x,z] of cover[venue-REGENT])check(blockers.some(b=>Math.hypot(b.x-x,b.z-z)<1.4),'missing cover '+[x,z])
   const seen=reach(),open=grid.filter(c=>c.open).length
   check(seen.size===open&&open>3900,'cut off '+seen.size+' of '+open)
   check([...seen].some(i=>grid[i].x>30),'room cannot be reached')
   for(const s of [-1,1])for(let z=47;z<=52;z+=.25)check(free(0,z*s),'shop approach '+z*s)
   check(blockers.every(b=>b.prop||[b.x,b.z,b.w,b.d,b.h].every(Number.isFinite)&&b.w>0&&b.d>0),'bad wall')
   tick(.016);check(!renderer.getContext().getError(),'WebGL')
 },
 heights(){
   start([0,1],SOHO)
   for(const [z,y] of [[0,3.4],[17.9,3.4],[22,2.5],[29,1.6],[36,.8],[41,0],[55,0]])for(const s of [-1,1])check(near(ground(z*s),y),'height at '+z*s+' '+ground(z*s))
   const lane=[...Array(13)].map((_,i)=>i-6).find(x=>Array.from({length:66},(_,i)=>41-i*.4).every(z=>free(x,z)))
   check(lane!==undefined,'no straight way up');Object.assign(player,{x:lane,z:41})
   for(let i=0;i<125;i++){shift(player,0,-.2);check(near(player.y,ground(player.z)),'feet left the ramp')}
   check(player.y===3.4,'did not reach the terrace')
   const down=wall({x:lane,z:41},0,-1,0,.8,true);check(near(down,5,.1),'shot through the ramp '+down)
 },
 ceilings(){
   start([0,1],REGENT)
   const from={x:-19,z:27,y:0}
   check(near(wall(from,0,0,1,1.5,true),3.65,.1),'arcade ceiling '+wall(from,0,0,1,1.5,true));check(wall({x:0,z:-2.2+30,y:0},0,0,1,1.5,true)>40,'sky over the road')
   check(sheltered({x:-19,z:27,y:0})&&!sheltered({x:0,z:27,y:0}),'helicopter shelter')
   start([0,1],SOHO);check(sheltered({x:-19,z:3,y:3.4})&&!sheltered({x:3,z:0,y:3.4}),'pergola');check(near(wall({x:-19,z:3,y:3.4},0,0,1,5,true),1.62,.1),'pergola roof')
 },
 room(venue){
   start([0,1],venue);const s=hall
   check(!free(s.x,0),'shutter should start closed')
   Object.assign(player,{x:s.consoleX-1.6,z:0,y:s.y});check(hall.use(player,time),'switch')
   for(let i=0;i<120;i++)simulate(.01)
   check(free(s.x,0),'shutter did not open');player.guard=9;tick(.016)
 },
 battle(venue){
   seeded(400+venue);start([6,1],venue);let stuck=0,last=new Map()
   for(let i=0;i<1500;i++){
     player.guard=9;simulate(.05)
     if(matchOver())break
     check(actors.every(a=>a===player||a.dead||Number.isFinite(a.x+a.z+a.y)),'position')
     if(i%60===59){for(const a of actors.slice(1))if(!a.dead){const p=last.get(a);if(p&&Math.hypot(p.x-a.x,p.z-a.z)<.25&&Math.abs(a.z)>40)stuck++;last.set(a,{x:a.x,z:a.z})}}
   }
   const kills=actors.reduce((n,a)=>n+a.stats.kills,0)
   check(kills>=8,'no fight '+kills);check(stuck<12,'stuck at the start '+stuck);return kills
 },
 raid(venue,defend){
   seeded(90+venue);start([0,1],venue,defend);const {base,home,raid}=stash
   check(free(home.x,home.z)&&free(base.x,base.z)&&(raid===+defend),'bag or exit blocked')
   check(near(stash.snapshot()[3]===null?ground(home.z):0,ground(home.z)),'bag height')
   // Unopposed runners must find the bag and bring it home three times.
   for(const a of actors)if(a.team!==raid)a.dead=900
   for(let i=0;i<4790&&!matchOver();i++)simulate(.05)
   check(stash.winner===raid&&stash.delivered===3,'bots delivered '+stash.delivered);return time.toFixed(0)
 },
 calls(){
   // The helicopter, dogs, jammer and motorcycle all work here.
   for(const venue of [REGENT,SOHO])for(const crew of [0,1,6,8]){
     seeded(7);start([crew,2],venue);for(let i=0;i<40;i++){player.guard=9;simulate(.05)}
     for(let i=0;i<5;i++)support.kill(player,actors[5+i],false)
     check(support.call(player)==='called','call '+crew);for(let i=0;i<60;i++){player.guard=9;simulate(.05)}
     check(support.sides[0]?.live,'crew '+crew+' call on '+venue);tick(.016)
   }
 },
 names(){
   check(siteCount===14&&bothModes(10)&&bothModes(13)&&!bothModes(9),'sites');check(inMode(10,true)===12&&inMode(13,false)===11&&site(12)===10&&site(4)===4,'ids')
   check(isStash(12)&&isStash(13)&&!isStash(10)&&!isStash(11),'modes')
 }
}
init(()=>{})
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/game.js'],bundle:true,write:false,plugins:[{
   name:'west-end-test',setup(build){build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))}
 }]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 let failed=false
 try{
   const groups=[[['names'],['layout',10],['layout',12],['ceilings'],['room',10],['battle',10]],[['layout',11],['layout',13],['heights'],['room',11],['battle',11]],
     [['raid',12,false],['raid',12,true]],[['raid',13,false],['raid',13,true]],[['calls']]]
   await Promise.all(groups.map(async list=>{
     const page=await browser.newPage({viewport:{width:640,height:360}}),errors=[]
     page.setDefaultTimeout(150000);page.on('pageerror',e=>errors.push(e.message))
     await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}))
     await page.goto('http://localhost:3000/index.html')
     for(const [name,...args] of list)try{
       const out=await page.evaluate(([n,a])=>west[n](...a),[name,args]);console.log('PASS '+name+' '+args.join(' ')+(out?' '+out:''))
     }catch(e){failed=true;console.log('FAIL '+name+' '+args.join(' ')+' '+e.message.split('\n').slice(0,3).join(' '))}
     assert.deepEqual(errors,[])
   }))
 }finally{await browser.close()}
 if(failed)process.exit(1)
 console.log('Both West End levels passed in Team Deathmatch and Stash Run')
})()
