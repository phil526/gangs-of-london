// The police carrier, the riot officers and their shields, the Tech Bros' drone
// and the smoke that covers an undercover change. Built on first use, then kept.
import * as T from 'three'
import {box,round,orb,cyl,group,batch,paint} from './world.js'
import {officer,vanPlace,vanDoors,vanAway,vanLength,backupLength,formTime,holdTime} from './backup.js'
const {sin,cos,PI,min,max,abs}=Math
const navy=0x28478f,deep=0x182a5c,black=0x1f2530,cloth=0x2c3750,vest=0x1e2636,skin=0xc08a68,steel=0x8f9aa8
export function gloss(p,shine){
 batch(p)
 for(const m of p.children)if(m.isMesh&&m.material.vertexColors)m.material=new T.MeshPhongMaterial({vertexColors:true,shininess:shine,specular:shine>40?0x7d8798:0x1d2128})
}
const plate=(w,h,draw)=>paint(w,h,draw)
const flat=map=>new T.MeshLambertMaterial({map})
let police,chequer,chevron,back,smoke
function prints(){
 police??=plate(512,150,c=>{
   c.fillStyle='#1c3f9a';c.fillRect(0,0,512,150);c.fillStyle='#ffffff'
   for(let i=0;i<16;i++){c.fillRect(i*32+(i%2?0:0),i%2?0:9,32,9);c.fillRect(i*32,i%2?141:132,32,9)}
   c.textAlign='center';c.textBaseline='middle';c.font='900 100px Arial,sans-serif';c.fillText('POLICE',256,79,470)
 })
 chequer??=plate(512,128,c=>{for(let i=0;i<8;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#1f49b8':'#f1e23c';c.fillRect(i*64,j*64,64,64)}})
 chevron??=plate(256,256,c=>{
   c.fillStyle='#e8d53a';c.fillRect(0,0,256,256);c.fillStyle='#d5342f'
   for(let i=-5;i<9;i++){c.beginPath();c.moveTo(i*52,0);c.lineTo(i*52+26,0);c.lineTo(i*52+154,256);c.lineTo(i*52+128,256);c.fill()}
 })
 back??=plate(256,80,c=>{c.fillStyle='#10141d';c.fillRect(0,0,256,80);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='900 56px Arial,sans-serif';c.fillText('POLICE',128,43,230)})
}
// Faces +z, wheels on the ground. The rear doors are at +z, towards the rivals.
function carrier(){
 prints()
 const g=group(),body=group(),wheels=[],doors=[]
 g.add(body)
 round(body,0,1.45,.35,2.02,1.95,4.5,navy,.16);round(body,0,.95,-2.2,1.98,.95,.9,navy,.16)
 round(body,0,1.72,-1.86,1.84,.78,.6,0x223047,.1).rotation.x=.5
 box(body,0,.42,0,1.94,.2,5.05,black);round(body,0,.5,-2.62,2.02,.3,.16,black,.05);round(body,0,.44,2.6,2.02,.2,.14,black,.05)
 box(body,0,2.02,2.28,1.7,.24,.5,deep);box(body,0,1.4,1.9,1.72,1.62,.05,0x0a0e18)
 for(const s of [-1,1]){
   box(body,s*1.016,1.72,.55,.02,.52,2.9,0x0d1420);box(body,s*1.0,1.74,-1.42,.03,.52,.7,0x111b2b)
   box(body,s*1.13,1.62,-1.72,.2,.26,.1,black)
   const band=new T.Mesh(new T.PlaneGeometry(4.2,.5),flat(chequer));band.position.set(s*1.022,1.02,.3);band.rotation.y=s*PI/2;g.add(band)
   const name=new T.Mesh(new T.PlaneGeometry(1.35,.32),flat(police));name.position.set(s*1.026,2.2,.3);name.rotation.y=s*PI/2;g.add(name)
   round(body,s*.72,.98,-2.63,.36,.2,.06,0xf3f1df,.04);box(body,s*.88,1.0,2.59,.13,.5,.04,0xc4262b)
   for(const z of [-1.62,1.5]){
     const w=group();w.position.set(s*.88,.36,z);g.add(w)
     cyl(w,0,0,0,.72,.26,.72,0x14161b).rotation.z=PI/2;cyl(w,s*.12,0,0,.42,.05,.42,steel).rotation.z=PI/2
     for(let i=0;i<5;i++)box(w,s*.147,.12*sin(i*2*PI/5),.12*cos(i*2*PI/5),.02,.06,.06,0x31363f)
     gloss(w,30);wheels.push(w)
   }
   const door=group();door.position.set(s*.98,0,2.6);g.add(door)
   round(door,-s*.48,1.42,0,.95,1.72,.07,navy,.03);box(door,-s*.48,1.86,.03,.7,.5,.03,0x0d1420);box(door,-s*.88,1.35,.05,.05,.2,.04,black)
   gloss(door,50)
   const hatch=new T.Mesh(new T.PlaneGeometry(.92,.72),flat(chevron));hatch.position.set(-s*.48,.98,.041);door.add(hatch)
   doors.push([door,s])
 }
 gloss(body,55)
 const lights=[]
 for(const s of [-1,1]){
   const lamp=new T.Mesh(new T.BoxGeometry(.62,.13,.24),new T.MeshBasicMaterial({color:0x2a7bff,toneMapped:false}));lamp.position.set(s*.42,2.52,-.9);g.add(lamp);lights.push(lamp)
   const rear=new T.Mesh(new T.BoxGeometry(.2,.12,.1),lamp.material);rear.position.set(s*.86,2.4,2.5);g.add(rear)
 }
 const shade=new T.Mesh(new T.PlaneGeometry(2.7,5.9).rotateX(-PI/2),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.36,depthWrite:false}));shade.position.y=.02;g.add(shade)
 return {g,wheels,doors,lights}
}
export function limb(p,x,y,z,length,r,colour,boot){
 const l=group();l.position.set(x,y,z);p.add(l)
 cyl(l,0,-length/2,0,r*2,length,r*2,colour);orb(l,0,-length,0,r*2.05,r*2.05,r*2.05,colour)
 if(boot)round(l,0,-length+.02,.05,.13,.12,.29,black,.03)
 return l
}
export function riot(){
 prints()
 const g=group(),body=group(),head=group();g.add(body)
 round(body,0,1.18,0,.5,.62,.3,vest,.09);round(body,0,.9,0,.42,.2,.27,cloth,.07);box(body,0,.85,0,.46,.07,.3,black)
 for(const s of [-1,1]){orb(body,s*.29,1.4,0,.2,.2,.22,cloth);box(body,s*.15,1.05,.16,.12,.14,.06,black);round(body,s*.25,.78,.02,.09,.2,.12,black,.02)}
 cyl(body,0,1.52,0,.13,.14,.13,skin)
 gloss(body,14)
 const name=new T.Mesh(new T.PlaneGeometry(.34,.11),flat(back));name.position.set(0,1.29,-.156);name.rotation.y=PI;body.add(name)
 head.position.set(0,1.66,.01);body.add(head)
 orb(head,0,-.02,.025,.21,.25,.22,skin);orb(head,0,.05,-.015,.31,.29,.34,black);round(head,0,-.06,-.085,.25,.13,.13,black,.06);box(head,0,.045,-.172,.2,.028,.02,0x2b303b)
 for(const s of [-1,1]){round(head,s*.15,-.02,-.01,.04,.13,.12,0x2b303b,.02);box(head,s*.055,-.0,.13,.03,.02,.02,0x1a1411)}
 gloss(head,24)
 const visor=new T.Mesh(new T.SphereGeometry(.172,20,12,PI*.12,PI*.76,PI*.34,PI*.32),new T.MeshPhongMaterial({color:0xbfd8ea,transparent:true,opacity:.34,shininess:120,specular:0xffffff,side:T.DoubleSide,depthWrite:false}))
 visor.position.set(0,0,.02);head.add(visor)
 const legs=[-1,1].map(s=>limb(body,s*.12,.84,0,.76,.082,cloth,true)),arms=[-1,1].map(s=>limb(body,s*.3,1.4,0,.5,.062,cloth,false))
 for(const l of [...legs,...arms])gloss(l,14)
 // A clear shield as tall as the officer, with a blue POLICE band.
 const shield=group();g.add(shield)
 const clear=new T.Mesh(new T.CylinderGeometry(1.5,1.5,1.72,14,1,true,-.262,.524),new T.MeshPhongMaterial({color:0xa9c6da,transparent:true,opacity:.27,shininess:130,specular:0xffffff,side:T.DoubleSide,depthWrite:false}))
 clear.position.set(0,.99,-1.47);shield.add(clear)
 const print=new T.MeshBasicMaterial({map:police,side:T.FrontSide})
 const band=new T.Mesh(new T.CylinderGeometry(1.506,1.506,.235,14,1,true,-.258,.516),print);band.position.set(0,.98,-1.47);shield.add(band)
 const rear=new T.Mesh(new T.CylinderGeometry(1.503,1.503,.235,14,1,true,-.258,.516),new T.MeshBasicMaterial({color:0x27437f,side:T.BackSide}));rear.position.copy(band.position);shield.add(rear)
 const frame=group();shield.add(frame)
 for(const s of [-1,1])box(frame,s*.39,.99,-.02,.022,1.74,.03,0x4c5c6c);for(const y of [.13,1.85])box(frame,0,y,.02,.78,.025,.03,0x4c5c6c)
 for(const s of [-1,1])for(const y of [.75,1.24])orb(frame,s*.3,y,.03,.035,.035,.03,steel)
 box(frame,0,1.16,-.06,.3,.03,.05,black);gloss(frame,60)
 const shade=new T.Mesh(new T.CircleGeometry(.42,20).rotateX(-PI/2),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.32,depthWrite:false}));shade.position.y=.02;g.add(shade)
 return {g,body,head,legs,arms,shield}
}
function quad(){
 const g=group(),body=group(),rotors=[];g.add(body)
 round(body,0,0,0,.36,.13,.5,0x2b323d,.06);round(body,0,.07,-.03,.24,.07,.32,0x3d4655,.03);box(body,0,.03,.24,.16,.06,.05,black);orb(body,0,-.05,.22,.11,.11,.11,black)
 for(const x of [-1,1])for(const z of [-1,1]){
   const arm=box(body,x*.26,.02,z*.26,.05,.04,.46,0x39424f);arm.rotation.y=x*z*PI/4
   cyl(body,x*.42,.06,z*.42,.09,.11,.09,black);box(body,x*.2,-.17,z*.14,.02,.2,.02,black)
   const r=group();r.position.set(x*.42,.13,z*.42);g.add(r);box(r,0,0,0,.46,.008,.035,0x11141a);rotors.push(r)
   const disc=new T.Mesh(new T.CircleGeometry(.235,24).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xaeb8c4,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide}));disc.position.copy(r.position);g.add(disc)
 }
 for(const s of [-1,1])box(body,s*.2,-.27,0,.025,.02,.44,black)
 gloss(body,60)
 const eye=new T.Mesh(new T.SphereGeometry(.035,10,8),new T.MeshBasicMaterial({color:0x40ffc0,toneMapped:false}));eye.position.set(0,-.05,.28);g.add(eye)
 const load=orb(g,0,-.24,0,.15,.2,.15,0x4d5b3b)
 const shade=new T.Mesh(new T.CircleGeometry(.4,20).rotateX(-PI/2),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.26,depthWrite:false}))
 g.scale.setScalar(1.12)
 return {g,rotors,eye,load,shade}
}
export function backupFX(root){
 const vans=[],crews=[],flyers=[],veils=[],spare=[]
 function update(now,lines,flights,team,reduced,day,ground){
   while(vans.length<lines.length){const v=carrier();root.add(v.g);vans.push(v)}
   vans.forEach((v,i)=>{
     const line=lines[i]
     v.g.visible=!!line?.van
     if(!v.g.visible)return
     const t=line.age,p=vanPlace(line,t),far=vanAway(line,t)
     v.g.position.set(p.x,line.y,p.z);v.g.rotation.y=line.heading
     for(const w of v.wheels)w.rotation.x=-far/.36
     for(const [door,s] of v.doors)door.rotation.y=s*1.95*vanDoors(t)
     const beat=reduced?1:sin(now*13)>0?1:.25
     v.lights.forEach((l,n)=>l.material.color.setRGB(.12*beat,.42*(n?beat:1.25-beat),n?beat:1.25-beat))
   })
   while(crews.length<lines.length){const c=Array.from({length:4},riot);for(const m of c)root.add(m.g);crews.push(c)}
   crews.forEach((c,i)=>c.forEach((m,n)=>{
     const line=lines[i],o=line&&officer(line,n,line.age)
     m.g.visible=!!o?.shown
     if(!m.g.visible)return
     m.g.position.set(o.x,line.y+o.drop,o.z);m.g.rotation.y=o.heading
     const stride=o.moving?sin(o.stride*3.4+n)*.62:0,set=o.set
     m.body.position.y=-.13*set+(o.moving?abs(sin(o.stride*3.4+n))*.03:.004*sin(now*2.1+n))
     m.body.rotation.x=.1*set+(o.moving?.08:0)
     m.legs.forEach((l,k)=>{const s=k?1:-1;l.rotation.x=s*stride*(1-set)+(k?-.42:.26)*set;l.rotation.z=s*.06*set})
     // Both arms hold the shield. It swings to the side for the run.
     m.arms.forEach((a,k)=>{const s=k?1:-1;a.rotation.x=-1.05*set-(1-set)*(k?.35-.4*stride:.9);a.rotation.z=-s*.22*set})
     m.head.rotation.x=-.08*set
     m.shield.position.set(-.34*(1-set),.02*(1-set),.33*set+.12*(1-set));m.shield.rotation.y=-1.15*(1-set)
   }))
   while(flyers.length<flights.length){const f=quad();root.add(f.g,f.shade);flyers.push(f)}
   flyers.forEach((f,i)=>{
     const d=flights[i]
     f.g.visible=f.shade.visible=!!d
     if(!d)return
     f.g.position.set(d.x,d.y+(reduced?0:.035*sin(now*5.3)),d.z);f.g.rotation.set(min(.32,d.speed*.035),d.heading,-d.lean,'YXZ')
     f.rotors.forEach((r,n)=>{r.rotation.y=now*(n%2?-1:1)*(reduced?9:47)})
     f.eye.material.color.setHex(d.team===team?0x3df0c4:0xff4433);f.load.visible=!d.dropped
     f.shade.position.set(d.x,ground(d)+.03,d.z)
   })
   for(let i=veils.length-1;i>=0;i--){
     const v=veils[i],t=(now-v.born)/1.6
     if(t<0||t>=1){v.mesh.visible=false;spare.push(v.mesh);veils.splice(i,1);continue}
     v.mesh.position.set(v.x+v.dx*t,v.y+.35+v.up*t,v.z+v.dz*t);v.mesh.scale.setScalar((v.near?1.25:1)*(.9+1.7*min(1,t*3.4)+.7*t));v.mesh.material.rotation=v.turn+t*v.spin
     v.mesh.material.opacity=(v.near?.42:.9)*(1-t)**1.1*min(1,t*11);v.mesh.material.color.setScalar(day?1:.62)
   }
 }
 // A thick ring of smoke, wide enough to hide one person as they change.
 function veil(a,now,near=false){
   smoke??=paint(128,128,c=>{
     for(let i=0;i<26;i++){
       const a=i*2.4,r=33*Math.sqrt(i/26),x=64+r*cos(a),y=64+r*sin(a),w=17+11*abs(sin(i*7.3)),q=c.createRadialGradient(x,y,0,x,y,w),v=196+Math.round(38*sin(i*3.1))
       q.addColorStop(0,'rgba('+v+','+(v+4)+','+(v+10)+',.34)');q.addColorStop(1,'rgba('+v+','+(v+4)+','+(v+10)+',0)');c.fillStyle=q;c.fillRect(0,0,128,128)
     }
   })
   for(let i=0;i<20;i++){
     const mesh=spare.pop()||new T.Sprite(new T.SpriteMaterial({map:smoke,transparent:true,depthWrite:false}))
     root.add(mesh);mesh.visible=true
     const k=i*2.4,r=i<4?.1:.5+.12*(i%3)
     veils.push({mesh,born:now-(i%3)*.03,near,x:a.x+sin(k)*r,z:a.z+cos(k)*r,y:(a.y||0)+(i%4)*.44-.15,turn:i*1.7,spin:i%2?.5:-.5,dx:sin(k)*.5,dz:cos(k)*.5,up:.5+.2*(i%2)})
   }
 }
 function clear(){
   for(const v of vans)v.g.visible=false
   for(const c of crews)for(const m of c)m.g.visible=false
   for(const f of flyers)f.g.visible=f.shade.visible=false
   for(const v of veils){v.mesh.visible=false;spare.push(v.mesh)}
   veils.length=0
 }
 return {update,veil,clear}
}
