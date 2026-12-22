// Windows, televisions, washing machines and mannequins on the two Deathmatch
// stages: what can be seen through, what breaks, what is left, and that every
// way out of the staff corridors at Brent Cross is open and looks it.
const fs=require('node:fs'),{chromium}=require('playwright'),esbuild=require('esbuild')
const {setupMap}=require('./match-fixture.cjs'),{fixture}=require('./deathmatch-smoke.cjs')
const tests=`
import {windows} from './flat-plan.js'
import {ways} from './mall-plan.js'
import {drums} from './estate-glass.js'
import {trains} from './mall-fittings.js'
const setting=(map)=>{begin(map);still();for(const a of actors)a.guard=0;for(const a of actors.slice(1))at(a,pads().at(-1));check(props.pieces.every(p=>!p.cool),'something starts broken')}
const reach=(x,z,y,dx,dz,h=1.5)=>wall({x,z,y,upper:y},dx,dz,0,y+h)
const hitAt=(x,z,y,dx,dz,h=1.5,max=6)=>props.strike({x,z,y},y+h,dx,0,dz,max)
const mend=()=>props.reset(),env=()=>maps[active].stage.userData
window.gl={
 windows(){
   setting(14);let n=0
   for(const s of [-1,1])for(const k of [-1,1])for(let f=0;f<3;f++)for(const o of windows){
     const y=3.6*f,h=(o.low+o.top)/2,w=o.to-o.from,x=s*(o.x-.9),where=[s*o.x,k*(o.from+o.to)/2,y].map(v=>v.toFixed(1)).join()
     for(const u of o.to-o.from>1?[.25,.75]:[.3]){
       const z=k*(o.from+w*u)
       // Nothing solid in the opening, and plenty of wall round it.
       check(reach(x,z,y,s,0,h)>1.6,'the window at '+where+' is bricked up');check(reach(x,z,y,s,0,o.low-.12)<1,'no wall under '+where);check(reach(x,z,y,s,0,o.top+.12)<1,'no wall over '+where)
       const hit=hitAt(x,z,y,s,0,h);check(hit?.kind==='glass'&&hit.distance<1.1,'no glass at '+where+' '+hit?.distance);const again=hitAt(x,z,y,s,0,h,1.6);check(!again,'glass behind the glass at '+where);n++
     }
     check(reach(x,k*(o.from-.25),y,s,0,h)<1,'no wall beside '+where)
   }
   check(n===12*8,'panes '+n);const gone=props.pieces.filter(p=>p.cool);check(gone.length===n&&gone.every(p=>p.cool>50&&p.fringe?.visible),'nothing left in the frame')
   // They come back, and a joiner is sent every one of them.
   const sent=props.snapshot();check(sent.length===2*n,'sent '+sent.length);mend();check(props.pieces.every(p=>!p.cool&&!p.fringe?.visible),'not mended');check(props.restore(sent)&&props.pieces.filter(p=>p.cool).length===n,'a joiner sees them whole');check(!props.restore([0,90001]),'too long is accepted');mend()
   // People stay in: a window is a way for bullets, not feet.
   for(const s of [-1,1])for(const x of [13.57,23.83])check(!place.free(s*x,x<20?4.6:8.6,3.6),'walks out of a window')
   return n+' panes'
 },
 sight(){
   // One shot takes the glass, the next one takes the person behind it.
   setting(14);const A=actors[1],B=actors[2];at(A,[-12,4.6,3.6]);at(B,[-15.4,4.6,3.6]);check(sight(A,B)&&sight(B,A),'cannot see in');at(B,[-15.4,6,3.6]);at(A,[-12,6,3.6]);check(!sight(A,B),'sees through the brick between')
   at(player,[-12,4.3,3.6]);at(B,[-15.4,4.6,3.6]);at(A,pads().at(-1));const eye=1.5,shot=()=>{const p=propHit(player,3.6+eye,-1,0,0,9);return p?p.distance:Infinity};const one=shot();check(one<2,'the first shot missed the glass');check(shot()>3.2,'the second shot stops at nothing')
   // A grenade goes through too, and a blast breaks what it can see.
   mend();const before=props.pieces.filter(p=>p.cool).length;gadgets.release(GRENADE,{x:-14.6,y:5,z:4.6},player,false);for(let i=0;i<40;i++)gadgets.advance(time+=.02,.02,actors);const now=props.pieces.filter(p=>p.cool);check(now.length>before&&now.every(p=>Math.abs(p.bounds.min.y-3.6)<3.4),'the blast left the glass '+now.length);mend()
 },
 sets(){
   const out=[]
   for(const [map,least] of [[14,18],[15,3]]){
     setting(map);tick(.02);const list=props.pieces.filter(p=>p.obj.material.map?.image?.width===256&&p.obj.material.map.image.height===144);check(list.length>=least,'televisions on '+map+' '+list.length)
     const look=()=>[...new Set(list.map(p=>p.obj.material.map))].map(m=>{const d=m.image.getContext('2d').getImageData(0,0,256,144).data;let n=0;for(let i=0;i<d.length;i+=52)n=(n*31+d[i])%1e9;return n})
     const a=look();for(let i=0;i<80;i++)env().animate(time+=.05);const b=look();check(a.every((v,i)=>v!==b[i]),'a set is frozen on '+map+' '+a+' '+b)
     // Each can be shot from the middle of the room and leaves a dead screen.
     for(const p of list){const c=p.bounds.getCenter(new T.Vector3()),n=new T.Vector3(0,0,1).transformDirection(p.matrix),hit=props.strike({x:c.x+n.x*.7,z:c.z+n.z*.7},c.y,-n.x,0,-n.z,2);check(hit&&p.cool>80&&p.fringe?.visible,'a set will not break at '+c.toArray().map(v=>v.toFixed(1)))}
     mend();out.push(list.length)
   }
   return out.join(' and ')+' televisions'
 },
 washing(){
   setting(14);env().animate(100);check(drums.length===12,'machines '+drums.length);const was=drums.map(o=>[o.drum.rotation.z,o.load.rotation.z]);let turned=drums.map(()=>0)
   for(let i=1;i<=40;i++){env().animate(100+i*.05);drums.forEach((o,j)=>{turned[j]+=Math.abs(o.drum.rotation.z-was[j][0]);was[j][0]=o.drum.rotation.z})}
   check(turned.every(v=>v>1),'a drum is still '+turned.map(v=>v.toFixed(1)));check(drums.every(o=>o.drum.matrixWorld.elements.every(Number.isFinite)),'lost a drum')
   // Eight doors in a row, each its own piece.
   let n=0;for(let i=0;i<8;i++){const x=4.14+(i-3.5)*6.13/8,hit=props.strike({x,z:-9.6},.61,0,0,-1,3);if(hit?.kind==='glass')n++}check(n===8,'washer doors '+n);mend()
   check(cueLoop,'no sound');check(env().hum?.name==='laundry','no hum')
 },
 corridor(){
   setting(15);const cast=new T.Raycaster(),stage=maps[15].stage;stage.updateMatrixWorld(true);const solid=[];stage.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.material.transparent)solid.push(o)})
   const nodes=place.build(),seen=place.reach({x:0,z:12,y:0});let n=0
   for(const s of [-1,1])for(const k of [-1,1])for(const y of [0,4.8]){
     const p=pads().find(p=>Math.sign(p[0])===s&&Math.abs(p[0])>22&&Math.sign(p[1])===k&&p[2]===y&&Math.abs(p[1])<12);check(p&&seen.has(place.near({x:p[0],z:p[1],y})),'shut in at '+[s,k,y])
     for(const [z,w] of ways){
       for(let i=0;i<24;i++)check(place.free(s*(22.4-i*.1),k*z,y),'blocked at '+[s*(22.4-i*.1),k*z,y])
       check(reach(s*22.4,k*z,y,-s,0)>2.5,'a wall in the way');check(reach(s*22.4,k*z,y,-s,0,3)<1.4,'no lintel')
       // What is drawn agrees: only air from one side to the other.
       for(const u of [-.4,-.2,0,.2,.4])for(const h of [.5,1.3,2.2]){
         cast.set(new T.Vector3(s*22,y+h,k*(z+u*w)),new T.Vector3(-s,0,0));cast.far=1.3;const hit=cast.intersectObjects(solid,false)[0];check(!hit,'something is drawn across the way at '+hit?.point.toArray().map(v=>v.toFixed(2)));n++
       }
     }
     // And between them the wall is there to be seen.
     cast.set(new T.Vector3(s*22,y+2.8,k*8.4),new T.Vector3(-s,0,0));cast.far=1.6;check(cast.intersectObjects(solid,false).length,'the wall is missing')
   }
   // A player who starts there faces along the corridor, not at a wall.
   for(const p of pads().filter(p=>Math.abs(p[0])>22)){at(player,p);faceOut(player);check(wall(player,-Math.sin(yaw),-Math.cos(yaw),0,p[2]+1.3)>8,'faces a wall at '+p)}
   return n+' looks through 16 ways'
 },
 mannequins(){
   setting(15);const list=props.pieces.filter(p=>p.kind==='pot'),tall=list.filter(p=>p.bounds.max.y-p.bounds.min.y>1.1);check(tall.length>=20,'mannequins '+tall.length);check(new Set(tall.map(p=>p.obj.geometry)).size>=7,'all alike')
   for(const p of list){const c=p.bounds.getCenter(new T.Vector3()),floor=place.under(c.x,c.z,c.y,.1);check(floor!==null&&p.bounds.min.y-floor<1.85&&p.bounds.min.y>floor-.02,'one is in the air at '+c.toArray())
     // Straight down on the head, which nothing else is in front of.
     const hit=props.strike({x:c.x-.6*Math.sign(c.x),z:c.z},c.y+.25,Math.sign(c.x),0,0,1.4)||p.cool;check(hit,'one will not break at '+c.toArray().map(v=>v.toFixed(1)))}
   mend();const x=trains[0].position.x;let far=0;for(let i=0;i<60;i++){env().animate(200+i*.1);far=Math.max(far,Math.abs(trains[0].position.x-x))}check(far>1,'the train is stuck');check(trains.length===1,'trains '+trains.length)
   return tall.length+' mannequins'
 }
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{name:'glass-test',setup(b){
   b.onLoad({filter:/[\\/]game\.js$/},a=>({contents:fs.readFileSync(a.path,'utf8')+fixture+tests}))
   b.onLoad({filter:/[\\/]audio\.js$/},a=>({contents:fs.readFileSync(a.path,'utf8').replace('radius=12,rate=1}={}){\n','radius=12,rate=1}={}){\n (window.cues??=[]).push(name)\n')}))
   b.onLoad({filter:/[\\/]main\.js$/},a=>({contents:fs.readFileSync(a.path,'utf8').replace(/^requestAnimationFrame\(frame\)$/m,'')}))
 }}]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>',browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 let failed=false
 try{
   const wanted=process.env.PART?.split(',')
   await Promise.all([['windows','sight','washing'],['sets','corridor','mannequins']].map(l=>l.filter(p=>!wanted||wanted.includes(p))).filter(l=>l.length).map(async parts=>{
     const page=await browser.newPage({viewport:{width:640,height:360}}),errors=[];page.setDefaultTimeout(180000);page.on('pageerror',e=>errors.push(e.stack.slice(0,400)))
     await page.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{};window.cues=[];localStorage.setItem('gangs-of-london.xp.v1','210000')})
     await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}))
     await page.goto('http://localhost:3000/index.html');await page.click('#play');await setupMap(page,0,1);await page.locator('.stop').nth(1).click();await page.click('#depart');await page.click('#deploy');await page.waitForSelector('#hud:not([hidden])')
     for(const part of parts)try{const note=await page.evaluate(p=>gl[p](),part);console.log('PASS '+part+(note?' '+note:''))}catch(e){failed=true;console.log('FAIL '+part+' '+e.message.split('\n').slice(0,4).join(' '))}
     if(errors.length){failed=true;console.log(errors.slice(0,3).join('\n'))}
   }))
 }finally{await browser.close()}
 if(failed)process.exit(1)
 console.log('Windows, televisions, washing machines, corridors and mannequins passed')
})()
