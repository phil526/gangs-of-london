// Everything the crew jobs put in the street: the claret saloon, the amps, the
// e-bikes, the caravan and its pickup, the boom car, the Cleaner, the serving
// hatch and the shield officers. Built on first use, then kept.
import * as T from 'three'
import {box,round,orb,cyl,group,paint} from './world.js'
import {riot,gloss,limb} from './backup-fx.js'
import {SOUND,RIDE,TOW,BOOM,CLEANER,SAFE,ARMED,arriveTime,safeReach,jobCalls} from './crew-jobs.js'
const {sin,cos,PI,max,min,abs}=Math
const black=0x14171d,rubber=0x15161a,steel=0x9aa5b1,chrome=0xd6dde6,glass=0x18222f,claret=0x7a1730,plum=0x7b2fae,gold=0xe0ad3c,skin=0xc08a68,pink=0xff4fa6,purple=0xc86bff
const glowing=(colour,opacity=1)=>new T.MeshBasicMaterial({color:colour,transparent:opacity<1,opacity,toneMapped:false,depthWrite:opacity===1})
const mesh=(p,geometry,material,x=0,y=0,z=0)=>{const m=new T.Mesh(geometry,material);m.position.set(x,y,z);p.add(m);return m}
const lamp=(p,x,y,z,w,h,d,colour)=>mesh(p,new T.BoxGeometry(w,h,d),glowing(colour),x,y,z)
const shade=(p,w,d)=>mesh(p,new T.PlaneGeometry(w,d).rotateX(-PI/2),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.36,depthWrite:false}),0,.02)
function wheel(p,x,z,r,rim=steel){
 const w=group();w.position.set(x,r,z);p.add(w)
 cyl(w,0,0,0,r*2,.22,r*2,rubber).rotation.z=PI/2
 const s=Math.sign(x)||1
 cyl(w,s*.09,0,0,r*1.3,.06,r*1.3,rim).rotation.z=PI/2
 for(let i=0;i<5;i++)box(w,s*.125,r*.36*sin(i*2*PI/5),r*.36*cos(i*2*PI/5),.02,.06,.06,0x2c323b)
 gloss(w,60);return w
}
// A seated or leaning figure from the waist up.
function bust(p,cloth,hair){
 const g=group();p.add(g)
 round(g,0,.3,0,.44,.6,.27,cloth,.1);for(const s of [-1,1])orb(g,s*.22,.5,0,.2,.2,.2,cloth)
 cyl(g,0,.66,0,.12,.13,.12,skin);orb(g,0,.82,.02,.21,.26,.23,skin);orb(g,0,.89,-.02,.24,.17,.27,hair)
 gloss(g,14);return g
}
function pistol(p,long=false){
 const g=group();p.add(g)
 round(g,0,.02,.1,.036,.05,.24,black,.01);box(g,0,-.06,0,.034,.12,.055,0x22262e)
 if(long)cyl(g,0,.022,.31,.045,.2,.045,0x2b3038).rotation.x=PI/2
 gloss(g,60);return g
}
let spark
function flare(p,colour,size){
 spark??=paint(64,64,c=>{const q=c.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.2,'#fffa');q.addColorStop(1,'#fff0');c.fillStyle=q;c.fillRect(0,0,64,64)})
 const m=new T.Sprite(new T.SpriteMaterial({map:spark,color:colour,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.scale.setScalar(size);p.add(m);return m
}
// A rounded saloon from the crew's own era, facing +z.
function saloon(paintwork,trim,{boot=true,spoiler=false}={}){
 const g=group(),body=group(),wheels=[];g.add(body)
 round(body,0,.62,.05,1.78,.46,4.25,paintwork,.18);round(body,0,.82,1.32,1.6,.26,1.55,paintwork,.12)
 if(boot)round(body,0,.86,-1.62,1.58,.28,.98,paintwork,.12)
 round(body,0,1.16,-.22,1.42,.58,1.98,glass,.2);round(body,0,1.42,-.3,1.36,.12,1.5,paintwork,.06)
 for(const s of [-1,1]){
   for(const z of [.62,-.2,-1.08])box(body,s*.69,1.18,z,.06,.5,.07,paintwork).rotation.x=z>.5?-.5:z<-1?.45:0
   box(body,s*.9,.74,.02,.02,.05,3.6,trim);box(body,s*.88,.42,0,.08,.16,2.3,black)
   round(body,s*.98,1.02,.72,.16,.11,.09,trim,.03);box(body,s*.905,.92,-.25,.02,.03,.16,trim)
   lamp(g,s*.62,.72,2.13,.3,.18,.05,0xfff2c9);lamp(g,s*.68,.74,-2.1,.26,.14,.05,0xff2a30)
   for(const z of [1.36,-1.34]){round(body,s*.86,.56,z,.12,.5,.96,paintwork,.1);wheels.push(wheel(g,s*.8,z,.34,spoiler?gold:chrome))}
 }
 round(body,0,.42,2.2,1.76,.14,.14,trim,.05);round(body,0,.42,-2.14,1.76,.14,.14,trim,.05)
 round(body,0,.7,2.13,.72,.26,.06,trim,.04);box(body,0,.7,2.17,.62,.18,.03,black)
 if(spoiler){round(body,0,1.24,-1.98,1.5,.05,.3,paintwork,.02);for(const s of [-1,1])box(body,s*.55,1.1,-1.95,.05,.26,.18,paintwork)}
 gloss(body,90);shade(g,2.3,4.9)
 return {g,body,wheels}
}
function getaway(){
 const m=saloon(claret,chrome),driver=bust(m.g,0x2b2f38,0x2b2f38);driver.position.set(-.36,.62,.15);driver.scale.setScalar(.8)
 // The shooter sits up out of the window on whichever side the target is.
 const man=group();m.g.add(man);const who=bust(man,claret,0x4a4238);who.position.set(-.12,.72,0)
 round(man,-.12,1.16,.02,.26,.1,.24,0xe9d6b2,.04)
 const arm=group();arm.position.set(0,1.2,0);man.add(arm)
 limb(arm,0,0,0,.52,.055,claret,false).rotation.x=-PI/2;gloss(arm,14)
 const gun=pistol(arm);gun.position.set(0,0,.5)
 const flash=flare(arm,0xffc65a,.55);flash.position.set(0,.02,.78)
 return {...m,man,arm,flash}
}
function amps(){
 const g=group(),body=group(),cones=[];g.add(body)
 for(const [x,y,w,h] of [[-.62,.5,1.16,1],[.62,.5,1.16,1],[-.62,1.38,1.16,.72],[.62,1.38,1.16,.72]]){
   round(body,x,y,0,w,h-.02,.86,0x17181e,.04);box(body,x,y,.44,w-.12,h-.14,.02,0x0b0c10)
   for(const s of [-1,1])for(const t of [-1,1])round(body,x+s*(w/2-.05),y+t*(h/2-.06),.42,.09,.09,.06,steel,.02)
   const r=h>.9?.4:.26,list=h>.9?[0]:[-.27,.27]
   for(const dx of list){
     const c=group();c.position.set(x+dx,y,.46);g.add(c)
     mesh(c,new T.TorusGeometry(r,.03,8,28),glowing(pink))
     const cone=mesh(c,new T.CircleGeometry(r*.94,28),new T.MeshLambertMaterial({color:0x2a2030}),0,0,-.005);mesh(c,new T.SphereGeometry(r*.3,14,10),new T.MeshLambertMaterial({color:0x4a3550}))
     cones.push([c,cone])
   }
 }
 round(body,-.5,1.86,0,.9,.18,.6,0x24262e,.03);for(let i=0;i<5;i++)cyl(body,-.82+i*.16,1.87,.31,.05,.03,.05,gold).rotation.x=PI/2
 box(body,.55,1.8,0,.8,.03,.5,0xe9347f);gloss(body,40);shade(g,2.9,1.5)
 return {g,cones}
}
function ebike(){
 const g=group(),lean=group(),body=group(),wheels=[];g.add(lean);lean.add(body)
 for(const z of [-.55,.55]){const w=group();w.position.set(0,.33,z);lean.add(w);mesh(w,new T.TorusGeometry(.28,.05,8,24).rotateY(PI/2),new T.MeshLambertMaterial({color:rubber}));for(let i=0;i<3;i++)box(w,0,0,0,.02,.52,.02,steel).rotation.x=i*PI/3;wheels.push(w)}
 round(body,0,.6,-.02,.13,.17,.62,0x2b2f38,.05);round(body,0,.8,-.32,.2,.08,.46,black,.03);round(body,0,.42,-.1,.17,.18,.34,0x20242c,.04)
 for(const s of [-1,1]){box(body,s*.06,.62,.47,.03,.62,.04,0xffb81c).rotation.x=-.24;box(body,s*.18,.96,.36,.24,.03,.03,black);box(body,s*.05,.42,-.34,.03,.05,.44,0xffb81c)}
 lamp(lean,0,.84,.52,.12,.07,.04,0xfff6da);const tail=lamp(lean,0,.76,-.58,.12,.05,.04,0xff2a30)
 // Rider: puffer jacket, hood up, one arm out for the bag. The pale strips
 // and orange lining keep them readable under street lights.
 const puffer=0x566179,hood=0x465068,strip=0xdfe6ee
 round(body,0,1.18,-.04,.46,.56,.34,puffer,.13).rotation.x=.32;for(const s of [-1,1])orb(body,s*.23,1.32,.03,.2,.22,.22,puffer)
 for(const y of [1.04,1.2])round(body,0,y,-.06+(y-1.04)*.3,.475,.025,.36,strip,.01).rotation.x=.32
 orb(body,0,1.55,.1,.31,.33,.31,hood);orb(body,0,1.54,.16,.24,.26,.22,0xd2692a);orb(body,0,1.53,.205,.19,.21,.17,0x2a2f3b);orb(body,0,1.575,.235,.165,.05,.125,skin)
 round(body,0,1.2,-.25,.3,.36,.14,0x39425a,.05)
 for(const s of [-1,1]){const l=limb(body,s*.13,.86,-.2,.42,.075,0x4b5468,true);l.rotation.x=-.8}
 const left=limb(lean,-.24,1.32,.05,.5,.055,puffer,false);left.rotation.x=-1.15;gloss(left,14)
 const grab=limb(lean,.25,1.32,.03,.52,.055,puffer,false);gloss(grab,14)
 gloss(body,24);shade(g,.8,1.7)
 return {g,lean,wheels,grab,tail}
}
function caravan(){
 const g=group(),body=group(),wheels=[];g.add(body)
 // Long side across the road. Its silver panels catch the light.
 round(body,0,1.3,0,4.7,1.96,2,0xc5ced8,.5);round(body,0,.5,0,4.4,.34,1.84,0x8d98a5,.1);box(body,0,.34,0,4.1,.12,1.5,black)
 for(let i=-3;i<=3;i++)for(const s of [-1,1])box(body,i*.62,1.3,s*1.004,.025,1.5,.012,0x9ba6b3)
 for(const s of [-1,1]){
   for(const x of [-1.45,1.35]){round(body,x,1.55,s*1.005,1,.56,.05,0x6d7885,.05);lamp(g,x,1.55,s*1.035,.86,.42,.012,0xffc877)}
   round(body,0,1.2,s*1.006,.68,1.42,.04,0xb3bdc8,.05);box(body,.24,1.15,s*1.04,.05,.16,.03,black)
   box(body,0,.82,s*1.01,4.3,.1,.02,0x166477)
   for(const x of [-.55,.2]){const w=wheel(g,0,0,.3);w.position.set(x,.3,s*.92);w.rotation.y=PI/2;wheels.push(w)}
 }
 box(body,2.6,.42,0,.5,.09,.12,black);cyl(body,2.75,.24,0,.07,.44,.07,steel);gloss(body,110);shade(g,5.4,2.5)
 const smoke=flare(g,0x555555,2.2);smoke.material.blending=T.NormalBlending;smoke.position.set(.6,2.7,0)
 return {g,wheels,smoke}
}
function pickup(){
 const g=group(),body=group(),wheels=[];g.add(body)
 round(body,0,.72,0,1.78,.44,4.5,0x36503f,.12);round(body,0,1.24,.55,1.6,.62,1.5,glass,.16);round(body,0,1.55,.5,1.52,.1,1.2,0x36503f,.05);round(body,0,.96,1.6,1.62,.24,1.2,0x36503f,.1)
 for(const s of [-1,1]){box(body,s*.84,1.02,-1.25,.08,.28,1.9,0x36503f);lamp(g,s*.64,.86,2.26,.28,.18,.05,0xfff2c9);lamp(g,s*.74,.86,-2.26,.18,.24,.05,0xff2a30);for(const z of [1.42,-1.36])wheels.push(wheel(g,s*.8,z,.37))}
 box(body,0,1.02,-2.18,1.7,.28,.08,0x36503f);round(body,0,.46,2.28,1.74,.16,.14,black,.05);gloss(body,50);shade(g,2.3,5)
 return {g,wheels}
}
function sheets(){
 const g=group(),body=group();g.add(body)
 for(let i=0;i<5;i++){round(body,-2+i,.98,i%2?.05:-.05,1.04,1.92,.07,i%2?0x8b949f:0x7a848f,.01);for(let j=0;j<6;j++)box(body,-2.4+i+j*.16,.98,(i%2?.05:-.05)+.045,.05,1.84,.02,0xa3adb8)
   for(const s of [-1,1])box(body,-2+i,.7,s*.2,.07,1.4,.06,0x6b4a2c).rotation.x=s*-.18}
 for(const y of [.5,1.5])box(body,0,y,0,4.9,.08,.2,0x6b4a2c);gloss(body,60);shade(g,5.4,.9)
 return {g}
}
function boomcar(){
 const m=saloon(plum,gold,{boot:false,spoiler:false}),cones=[]
 // The boot stands open on a wall of speakers, at the back of the car.
 round(m.g,0,.95,-1.72,1.44,.5,.7,black,.04)
 const lid=round(m.g,0,1.62,-1.5,1.5,.07,1,plum,.03);lid.rotation.x=.95
 for(const x of [-.42,.42]){const c=group();c.position.set(x,.96,-2.1);c.rotation.y=PI;m.g.add(c);mesh(c,new T.TorusGeometry(.27,.03,8,26),glowing(purple));mesh(c,new T.CircleGeometry(.25,26),new T.MeshLambertMaterial({color:0x1d1426}));mesh(c,new T.SphereGeometry(.09,12,8),new T.MeshLambertMaterial({color:0x5b4368}));cones.push([c])}
 const under=mesh(m.g,new T.PlaneGeometry(2.7,5).rotateX(-PI/2),new T.MeshBasicMaterial({color:purple,transparent:true,opacity:.4,depthWrite:false,blending:T.AdditiveBlending}),0,.035)
 return {...m,cones,under}
}
function trolley(){
 const g=group(),body=group(),cones=[];g.add(body)
 round(body,0,.84,0,.86,1.38,.62,0x1a1520,.05);box(body,0,.12,0,.94,.06,.74,steel);for(const s of [-1,1]){box(body,s*.4,.95,-.38,.04,1.5,.04,steel);for(const z of [-.28,.28])cyl(body,s*.36,.06,z,.12,.06,.12,rubber).rotation.z=PI/2}
 for(const [y,r] of [[.56,.3],[1.2,.21]]){const c=group();c.position.set(0,y,.32);g.add(c);mesh(c,new T.TorusGeometry(r,.028,8,26),glowing(purple));mesh(c,new T.CircleGeometry(r*.93,26),new T.MeshLambertMaterial({color:0x1d1426}));mesh(c,new T.SphereGeometry(r*.34,12,8),new T.MeshLambertMaterial({color:0x5b4368}));cones.push([c])}
 gloss(body,40);shade(g,1.3,1.1)
 return {g,cones}
}
// Long navy coat, hood and a blank dark mask. One silenced pistol.
function hitman(){
 const g=group(),body=group(),coat=0x2f3f70,dark=0x232f56;g.add(body)
 round(body,0,1.22,0,.5,.62,.31,coat,.1);cyl(body,0,.76,0,.62,.62,.44,coat,new T.CylinderGeometry(.34,.44,1,18));box(body,0,.94,0,.5,.07,.34,black)
 for(const s of [-1,1]){orb(body,s*.25,1.42,0,.19,.2,.23,coat);box(body,s*.11,1.24,.158,.11,.52,.02,dark).rotation.z=s*.1}
 orb(body,0,1.7,-.02,.31,.34,.33,dark);orb(body,0,1.68,.055,.22,.27,.2,0x596274);for(const s of [-1,1])box(body,s*.05,1.71,.15,.05,.02,.02,0xbfd4ff)
 round(body,0,1.5,-.05,.34,.12,.3,dark,.05);gloss(body,34)
 const legs=[-1,1].map(s=>limb(body,s*.12,.84,0,.76,.08,black,true)),arms=[-1,1].map(s=>limb(body,s*.3,1.42,0,.52,.062,coat,false))
 for(const l of [...legs,...arms])gloss(l,20)
 const gun=pistol(arms[1],true);gun.position.set(0,-.56,.02);gun.rotation.x=PI/2
 const flash=flare(arms[1],0xffd58a,.34);flash.position.set(0,-1.02,.02);shade(g,.9,.9)
 return {g,body,legs,arms,flash}
}
let shelves,sign
const words=(text,bg,fg)=>paint(512,96,c=>{c.fillStyle=bg;c.fillRect(0,0,512,96);c.strokeStyle=fg;c.lineWidth=5;c.strokeRect(8,8,496,80);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='900 58px Arial,sans-serif';c.fillText(text,256,50,470)})
function stockroom(){
 return paint(512,300,c=>{
   const q=c.createLinearGradient(0,0,0,300);q.addColorStop(0,'#ffcf86');q.addColorStop(1,'#a3561f');c.fillStyle=q;c.fillRect(0,0,512,300)
   for(const y of [92,186,280]){c.fillStyle='#4a2411';c.fillRect(0,y,512,12)
     // Jars with lids, tins and bottles, in turn.
     for(let i=0;i<11;i++){const k=(i*5+y)%3,x=26+i*46,h=[40,30,58][k],w=[30,34,15][k],col=['#a8352c','#5f7d3a','#d9a63c','#7a3f8f','#3f6f94'][(i*3+y)%5]
       c.fillStyle=col;c.beginPath();c.roundRect(x-w/2,y-h,w,h,k===1?2:7);c.fill();c.fillStyle='#fff6';c.fillRect(x-w/2+4,y-h+6,3,h-12)
       if(k===0){c.fillStyle='#e8dcc0';c.fillRect(x-w/2+1,y-h-7,w-2,8);c.fillStyle='#fff3d6';c.fillRect(x-w/2+3,y-h+14,w-6,14)}
       if(k===1){c.fillStyle='#e9e2d2';c.fillRect(x-w/2,y-h+9,w,11)}
       if(k===2){c.fillStyle=col;c.fillRect(x-3,y-h-15,6,17);c.fillStyle='#e8dcc0';c.fillRect(x-4,y-h-18,8,5)}}}
   for(let i=0;i<5;i++){const x=50+i*103,l=c.createRadialGradient(x,26,2,x,26,30);l.addColorStop(0,'#fff6cf');l.addColorStop(.5,'#ff9a4a');l.addColorStop(1,'#ff9a4a00');c.fillStyle=l;c.fillRect(x-30,-4,60,60)}
 })
}
// A counter in the wall. The sill and the grille say plainly it is not a door.
function hatch(){
 shelves??=stockroom();sign??=words('AÇIK  ·  OPEN','#7a1f16','#ffd58a')
 const g=group(),body=group();g.add(body)
 for(const s of [-1,1])round(body,s*1.06,1.55,.04,.12,1.5,.16,0x5a3220,.03)
 round(body,0,2.3,.05,2.24,.2,.22,0x5a3220,.04);round(body,0,.98,.12,2.3,.1,.42,0x7a4a2a,.03);box(body,0,.5,.05,2.12,.92,.08,0x6b2a22)
 for(let i=0;i<5;i++)box(body,-.84+i*.42,.5,.1,.3,.7,.03,0x86382c)
 for(const x of [-.7,-.45,.6])round(body,x,1.12,.16,.18,.2,.14,x>0?0x3f5a34:0x4d5b3b,.03)
 gloss(body,30);mesh(g,new T.PlaneGeometry(2,1.22),new T.MeshBasicMaterial({map:shelves,toneMapped:false}),0,1.63,.03)
 mesh(g,new T.PlaneGeometry(1.7,.3),new T.MeshBasicMaterial({map:sign,toneMapped:false}),0,2.56,.09)
 const shutter=mesh(g,new T.PlaneGeometry(2,1.22),new T.MeshLambertMaterial({map:paint(64,256,c=>{for(let i=0;i<16;i++){c.fillStyle=i%2?'#8d97a3':'#69737f';c.fillRect(0,i*16,64,16)}})}),0,1.63,.05)
 return {g,shutter,ring:zone()}
}
function cart(){
 sign??=words('AÇIK  ·  OPEN','#7a1f16','#ffd58a')
 const g=group(),body=group();g.add(body)
 round(body,0,.6,0,1.8,.86,.84,0x8e2f2a,.05);round(body,0,1.05,0,1.88,.08,.94,0xd9c7a0,.02);for(const s of [-1,1])for(const z of [-.36,.36])box(body,s*.84,1.5,z,.05,.9,.05,0x5a3220)
 for(let i=0;i<6;i++)box(body,-.8+i*.32,1.99,0,.32,.08,1.02,i%2?0xf0e2c4:0x8e2f2a);for(const x of [-.5,-.2,.35])round(body,x,1.2,0,.22,.24,.3,x>0?0x3f5a34:0xc79a3a,.04)
 gloss(body,30);for(const s of [-1,1])for(const z of [-.44,.44]){const w=wheel(g,0,0,.24);w.position.set(s*.55,.24,z);w.rotation.y=PI/2}
 for(const s of [-1,1]){const m=mesh(g,new T.PlaneGeometry(1.4,.26),new T.MeshBasicMaterial({map:sign,toneMapped:false}),0,.68,s*.43);if(s<0)m.rotation.y=PI}
 shade(g,2.3,1.4)
 return {g,ring:zone()}
}
const zone=()=>new T.Mesh(new T.RingGeometry(safeReach-.09,safeReach,56).rotateX(-PI/2),glowing(0x3df0c4,.55))

export function crewJobsFX(root){
 const pools=new Map(),used=new Map(),builders={getaway,amps,ebike,caravan,pickup,sheets,boomcar,trolley,hitman,hatch,cart,officer:riot}
 function take(name){
   if(!pools.has(name))pools.set(name,[])
   const list=pools.get(name),i=used.get(name)||0
   used.set(name,i+1)
   if(!list[i]){list[i]=builders[name]();root.add(list[i].g);if(list[i].ring)root.add(list[i].ring)}
   list[i].g.visible=true;if(list[i].ring)list[i].ring.visible=true
   return list[i]
 }
 const waves=[],figures=[],halos=[]
 // Rings that spread along the ground from each beat.
 function wave(i,b,t,reach,colour){
   while(waves.length<=i){const m=new T.Mesh(new T.RingGeometry(.94,1,64).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide}));root.add(m);waves.push(m)}
   const m=waves[i];m.visible=t<1
   if(t>=1)return
   m.position.set(b.x,b.y+.12+.5*t,b.z);m.scale.setScalar(.8+reach*t);m.material.color.setHex(colour);m.material.opacity=.75*(1-t)**1.3
 }
 const shape=new T.CapsuleGeometry(.27,1.15,6,14)
 function figure(i,{a,colour},eye){
   while(figures.length<=i){const m=new T.Mesh(shape,new T.MeshBasicMaterial({transparent:true,opacity:.42,depthTest:false,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}));m.renderOrder=60;root.add(m);figures.push(m)}
   const m=figures[i],top=eye(a)+.2-(a.y||0),flat=a.prone||0
   m.visible=true;m.material.color.setHex(colour)
   m.position.set(a.x,(a.y||0)+top/2,a.z);m.scale.set(1,max(.35,top/1.72),1);m.rotation.set(0,0,0)
   if(flat>.5){m.position.y=(a.y||0)+.28;m.scale.set(1,1,1);m.rotation.set(PI/2,0,a.char.a?-a.char.a.rotation.y:0)}
 }
 function halo(i,a,now,reduced,eye){
   while(halos.length<=i){const g=group();mesh(g,new T.TorusGeometry(.3,.035,8,36).rotateX(PI/2),glowing(0xffd23c));flare(g,0xffb82e,1.3);const ring=mesh(g,new T.RingGeometry(.62,.7,44).rotateX(-PI/2),glowing(0xffd23c,.7));g.ring=ring;root.add(g);halos.push(g)}
   const g=halos[i],high=eye(a)+.52
   g.visible=true;g.position.set(a.x,high+(reduced?0:.04*sin(now*2.4)),a.z);g.ring.position.y=(a.y||0)+.05-g.position.y
 }
 // Lights Out. A sheet over the finished picture, so signs, lamps and sky all
 // go down together. Whoever it was called on keeps a small pool of torchlight.
 const curtain=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,
   uniforms:{amount:{value:0},tint:{value:new T.Color()},torch:{value:0},aspect:{value:1.7}},
   vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:'varying vec2 p;uniform float amount,torch,aspect;uniform vec3 tint;void main(){float r=length(p*vec2(aspect,1.));vec3 low=mix(tint,vec3(.92,.96,1.),torch*(1.-smoothstep(.1,.72,r)));gl_FragColor=vec4(mix(vec3(1.),low,amount),1.);}'}))
 curtain.frustumCulled=false;curtain.renderOrder=50;curtain.visible=false
 function walk(m,b,now,n){
   const stride=min(1,b.speed/2),swing=sin((b.stride||0)*3.5+n)*.58*stride
   m.body.position.y=stride*abs(sin((b.stride||0)*3.5+n))*.03;m.legs.forEach((l,k)=>{l.rotation.x=(k?1:-1)*swing})
   return swing
 }
 const place=(m,b)=>{m.g.position.set(b.x,b.y||0,b.z);m.g.rotation.set(0,b.heading,0)}
 function pump(cones,t){for(const [c] of cones)c.scale.setScalar(1+.16*max(0,1-t*3.2))}
 function update(now,sides,cars,seen,{team,reduced,day,dark,eye}){
   used.clear()
   let ringed=0,shown=0,marked=0
   for(const b of cars){
     const m=take('getaway'),raise=b.raise||0,side=b.aim<0?-1:1
     place(m,b);m.body.rotation.z=-b.roll*.25;m.body.rotation.x=reduced?0:.004*sin(now*61)
     for(const w of m.wheels)w.rotation.x=b.spin
     m.man.position.set(side*.86,.12*raise-.16,-.12);m.man.rotation.y=b.aim*.55*raise
     m.arm.position.set(side*.06,1.24,0);m.arm.rotation.set(-b.lift*raise+(1-raise)*1.1,b.aim*(1-.55*raise),0,'YXZ')
     m.flash.visible=b.age-b.fired<.05;m.flash.material.rotation=b.shots*2.4
   }
   for(const s of sides){
     const {kind,job,age}=s,length=jobCalls[kind].length
     for(const [n,b] of job.bodies.entries()){
       if(b.hp<=0)continue
       if(kind===SOUND){
         const m=take('amps'),drop=max(0,1-age/.3)
         place(m,b);m.g.position.y+=drop*drop*4
         pump(m.cones,age-b.fired);wave(ringed++,b,(age-b.fired)/.62,9,pink)
       }else if(kind===RIDE){
         const m=take('ebike'),go=min(1,b.speed/6)
         place(m,b);b.roll=(b.roll||0)+(max(-.4,min(.4,(b.was??b.heading)-b.heading))*6-(b.roll||0))*.12;b.was=b.heading
         m.lean.rotation.z=max(-.4,min(.4,b.roll));for(const w of m.wheels)w.rotation.x=now*b.speed/.33%(2*PI)
         m.grab.rotation.set(-.9-.5*go,0,.75+.2*sin(now*5+n))
       }else if(kind===TOW){
         const m=take(b.variant?'sheets':'caravan')
         place(m,b)
         if(b.variant){const up=min(1,age/.5);m.g.rotation.set(-(1-up)*1.2,b.heading,0,'YXZ');continue}
         for(const w of m.wheels)w.rotation.z=(b.off||0)*3
         m.smoke.visible=b.hp<b.full*.45;m.smoke.material.opacity=.5+.15*sin(now*3);m.smoke.position.y=2.6+.15*sin(now*1.7)
         // The pickup backs it in, then clears off the way it came.
         const run=abs(b.run),way=Math.sign(b.run)
         if(run>=6&&age<arriveTime+1.6){
           const left=max(0,age-arriveTime)/1.6,far=(b.off||0)+way*(4.9+left*left*(run-4.9)),t=take('pickup'),c=cos(b.heading),z=sin(b.heading)
           t.g.position.set(b.base.x+far*c,b.y,b.base.z-far*z);t.g.rotation.set(0,b.heading+way*PI/2,0);for(const w of t.wheels)w.rotation.x=far*3
         }
       }else if(kind===BOOM){
         const m=take(b.variant?'trolley':'boomcar')
         place(m,b);pump(m.cones,age-b.fired);wave(ringed++,b,(age-b.fired)/.8,16,purple)
         if(m.wheels)for(const w of m.wheels)w.rotation.x=(b.off||0)*3
         if(m.under)m.under.material.opacity=(day?.18:.4)*(reduced?1:.75+.25*max(0,1-(age-b.fired)*2))
         if(m.body&&!reduced)m.body.position.y=.025*max(0,1-(age-b.fired)*4)
       }else if(kind===CLEANER){
         const m=take('hitman'),swing=walk(m,b,now,n),aim=age-b.fired<.55||b.seen>.2?1:0
         place(m,b);b.lift=(b.lift??0)+(aim-(b.lift??0))*.2
         m.arms[0].rotation.x=swing*.7;m.arms[1].rotation.x=-1.52*b.lift-swing*.6*(1-b.lift);m.flash.visible=age-b.fired<.05
       }else if(kind===SAFE){
         const m=take(b.variant?'cart':'hatch'),mine=b.team===team
         place(m,b);const up=min(1,age/.7)*min(1,max(0,(length-age)/.7))
         if(m.shutter){m.shutter.scale.y=max(.04,1-up);m.shutter.position.y=1.63+.61*up}
         m.ring.visible=mine;const out=b.variant?0:.7
         m.ring.position.set(b.x+sin(b.heading)*out,b.y+.04,b.z+cos(b.heading)*out)
       }else if(kind===ARMED){
         const m=take('officer');place(m,b);walk(m,b,now,n)
         m.body.rotation.x=.1;m.body.position.y-=.1
         m.arms.forEach((a,k)=>{a.rotation.x=-1.05;a.rotation.z=(k?-1:1)*.22})
         m.shield.position.set(0,0,.33);m.shield.rotation.y=0;m.shield.scale.setScalar(age-b.lastHit<.08&&!reduced?1.02:1)
       }
     }
   }
   for(const v of seen)if(v.gold)halo(marked++,v.a,now,reduced,eye);else figure(shown++,v,eye)
   for(const [name,list] of pools)for(let i=used.get(name)||0;i<list.length;i++){list[i].g.visible=false;if(list[i].ring)list[i].ring.visible=false}
   for(const [list,n] of [[waves,ringed],[figures,shown],[halos,marked]])for(let i=n;i<list.length;i++)list[i].visible=false
   curtain.visible=dark.amount>.01
   if(curtain.visible){if(!curtain.parent)root.add(curtain);const u=curtain.material.uniforms;u.amount.value=dark.amount;u.torch.value=dark.torch?.62:0;u.aspect.value=innerWidth/innerHeight;u.tint.value.setRGB(...dark.torch?day?[.17,.19,.23]:[.11,.14,.19]:day?[.32,.35,.39]:[.24,.29,.35])}
 }
 function clear(){
   for(const list of pools.values())for(const m of list){m.g.visible=false;if(m.ring)m.ring.visible=false}
   for(const list of [waves,figures,halos])for(const m of list)m.visible=false
   curtain.visible=false
 }
 return {update,clear}
}
