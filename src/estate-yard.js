// Alderwick's courtyard and what lies past its walls: a phone box, a moped, a
// skip, a climbing frame, pigeons, puddles, and the street behind the flats that
// you can see now that the windows are real.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {round,paint} from './world.js'
import {masonry,slab,brick,asphalt} from './materials.js'
import {orb,can} from './estate-life.js'
import {cable} from './dressing.js'
import {pane} from './estate-glass.js'
import {signs,iron,steel,white,cream,picture,lit,up,maker,at,rail,sign,box,cyl,pi} from './tower-kit.js'

// Glass on three sides and the back boarded, with the telephone inside.
export function phoneBox(p,[x,z,y,w,d,h]){
 const q=at(p,x,z,-pi/2,y),red=0xc4261f,deep=0x8f1a16
 box(q,0,.07,0,w+.06,.14,d+.06,0x4a4a48);box(q,0,.3,0,w-.06,.34,d-.06,red)
 for(const u of signs)for(const v of signs)box(q,u*(w/2-.05),h/2,v*(d/2-.05),.1,h-.1,.1,red)
 box(q,0,h-.18,0,w,.36,d,red);box(q,0,h+.03,0,w-.1,.08,d-.1,red);box(q,0,h+.09,0,w-.3,.07,d-.3,deep)
 for(let i=0;i<4;i++){const f=at(q,0,0,i*pi/2);sign(f,0,h-.17,d/2+.008,.66,.17,'TELEPHONE','#f3eee0','#1c1c1c');if(i===2){box(f,0,1.2,d/2-.09,w-.2,1.5,.04,deep);continue}
   pane(f,0,1.22,d/2-.05,w-.2,1.46);for(let j=1;j<6;j++)box(f,0,.49+j*.243,d/2-.05,w-.2,.026,.05,red);for(const u of signs)box(f,u*.19,1.22,d/2-.05,.026,1.46,.05,red)}
 box(q,0,1.28,-d/2+.2,.46,.7,.2,0x22282c);box(q,.05,1.36,-d/2+.305,.2,.2,.02,steel);for(let i=0;i<9;i++)box(q,-.01+(i%3)*.055,1.42-Math.floor(i/3)*.055,-d/2+.32,.035,.035,.012,white);box(q,-.15,1.34,-d/2+.33,.06,.26,.06,0x101416);cable(q,[[-.15,1.2,-d/2+.33],[-.1,.96,-d/2+.36],[.1,1.02,-d/2+.32]],.012,steel)
 for(let i=0;i<5;i++)box(q,-.28+i*.13,1.72+(i%2)*.06,-d/2+.12,.1,.14,.004,[0xf2d95c,0xf0a0b8,0x9fd6c0,0xf4f0e4,0xf0a65a][i]);box(q,0,h-.38,0,.4,.03,.4,lit(0xfff2cc))
}
export function moped(p,[x,z,y,w,d]){
 const q=at(p,x,z,0,y),c=0x2f6f8c,wheel=v=>{const o=box(q,0,.25,v,1,1,1,0x17191b,new T.TorusGeometry(.19,.062,8,20));o.rotation.y=pi/2;const h=can(q,0,.25,v,.2,.09,steel);h.rotation.z=pi/2}
 wheel(-.62);wheel(.62);round(q,0,.36,0,.36,.12,.72,c,.04);round(q,0,.56,.45,.38,.44,.62,c,.1);round(q,0,.62,-.46,.44,.68,.12,c,.05);round(q,0,.83,.4,.32,.12,.72,0x1f2326,.05)
 rail(q,[0,.3,-.64],[0,.98,-.42],.07,steel);round(q,0,.99,-.42,.24,.2,.2,c,.06);const l=can(q,0,1.0,-.54,.15,.05,0xf6f3dc);l.rotation.x=pi/2;rail(q,[-.3,1.06,-.38],[.3,1.06,-.38],.035,iron);for(const u of signs){rail(q,[u*.2,1.06,-.4],[u*.27,1.24,-.44],.014,steel);const m=can(q,u*.28,1.27,-.44,.11,.02,steel);m.rotation.x=pi/2}
 round(q,0,1.0,.78,.4,.36,.36,0xd9342b,.04);box(q,0,1.02,.965,.3,.14,.006,cream);box(q,0,.5,.85,.18,.12,.02,0xf2d84a);box(q,0,.62,.77,.14,.05,.03,lit(0xff4a3a));rail(q,[.16,.3,.2],[.3,.02,.28],.025,iron);can(q,.2,.28,.5,.08,.5,steel).rotation.x=pi/2-.1
}
export function skip(p,[x,z,y,w,d,h]){
 const q=at(p,x,z,0,y),c=0xe2b32c,r=maker(6607)
 // Sloping ends, ribs down the sides, and more in it than it should take.
 box(q,0,.1,0,w-.7,.12,d-.1,0x9a7a1e);for(const s of signs){box(q,0,h*.52,s*(d/2-.03),w-.36,h*.9,.05,c);for(let i=0;i<5;i++)box(q,(i-2)*.5,h*.5,s*(d/2+.005),.07,h*.86,.05,up(c,.86));const e=box(q,s*(w/2-.2),h*.52,0,.05,h*.98,d-.06,c);e.rotation.z=-s*.34;box(q,s*(w/2-.02),h-.05,0,.08,.09,d,up(c,.86));box(q,0,h-.04,s*(d/2-.02),w,.08,.09,up(c,.86));for(const v of signs)can(q,s*.7,h*.62,v*(d/2+.05),.09,.1,iron).rotation.x=pi/2}
 sign(q,0,h*.6,-d/2-.035,1.1,.34,'SKIPS 4 U','#1c2226','#f2cf4a',pi)
 for(let i=0;i<34;i++){const o=box(q,(r()-.5)*(w-.7),h-.16+r()*.2,(r()-.5)*(d-.4),.2+r()*.36,.12+r()*.18,.18+r()*.3,[0x8c4a34,0x9a968c,0xb68a58,0x5d6466,0xd8d2c0,0x3d5a66][Math.floor(r()*6)],i%3?undefined:new T.IcosahedronGeometry(.5,0));o.rotation.set(r(),r()*3,r())}
 for(let i=0;i<5;i++)rail(q,[-.9+i*.36,h-.2,-.3+r()*.5],[-.5+i*.4+r()*.5,h+.22+r()*.2,.1+r()*.4],.05+.03*r(),0xa8713f);const door=box(q,-.5,h+.12,.25,.7,.05,1.1,0xe9e4d4);door.rotation.set(.2,.5,.16)
 const lamp=can(q,w/2-.05,h+.06,-d/2+.1,.1,.12,0xf08a2c);lamp.name='';round(q,.7,h+.1,-.1,.7,.3,.5,0x6d5f7a,.09).rotation.z=.3
}
// Coloured bars over the solid platform, then the slide in two steps down.
export function climber(p,[x,z,y,w,d,h]){
 const q=at(p,x,z,0,y),post=[0xd8402f,0x2f6fae,0xe8b431,0x2f8f5a];let i=0
 for(const u of signs)for(const v of signs)cyl(q,u*(w/2-.05),1.25,v*(d/2-.05),.09,2.5,.09,post[i++])
 box(q,0,h-.05,0,w,.1,d,0x3a474d);box(q,0,h*.48,0,w-.16,h*.9,d-.16,0x2f7f86);for(const s of signs){const g=at(q,0,0,s>0?0:pi);for(const [u,v,c] of [[-.35,.75,0xe8b431],[.3,.5,0xd8402f],[.02,.3,0xf2ede0]]){const o=can(g,u,v,d/2-.07,.28,.03,c);o.rotation.x=pi/2}}
 for(let j=0;j<4;j++)rail(q,[-w/2-.02,.24+j*.28,-d/2+.2],[-w/2-.02,.24+j*.28,d/2-.2],.045,0xe8b431)
 for(const v of signs)for(const l of [1.6,1.95])rail(q,[-w/2+.05,l,v*(d/2-.05)],[w/2-.05,l,v*(d/2-.05)],.04,0xd8402f)
 for(const s of signs){const o=box(q,s*.4,2.68,0,.95,.05,d+.24,s<0?0xe8b431:0xd8402f);o.rotation.z=-s*.42}
 // Soft tiles under it all, and one swing seat somebody has thrown over the bar.
 for(let a=0;a<6;a++)for(let b=0;b<4;b++)box(p,x-1.1+a*.88,.006,z-1.32+b*.88,.86,.018,.86,(a+b)%2?0x7d3a34:0x34545c)
}
export function slide(p,[x,z,y,w,d,h]){
 // Both solids share one chute, drawn with the higher of them.
 if(h<.7)return
 const q=at(p,x,z,0,y);for(const s of signs)rail(q,[-w/2-.05,1.28,s*.28],[w/2+1.0,.36,s*.28],.05,0xe8b431)
 const run=w+1.05,o=box(q,.5,.76,0,Math.hypot(run,.94),.035,.54,0xc3cbcd);o.rotation.z=-Math.atan2(.94,run)
 for(const u of [-.3,.6,1.3])for(const s of signs)rail(q,[u,0,s*.24],[u,1.06-(u+.6)*.42,s*.24],.045,0x2f6fae)
 box(q,.3,.24,0,w+.5,.46,.44,0x2f7f86)
}
// ---- Birds, water and brickwork ----------------------------------------------
export function pigeons(p){
 const r=maker(3319),flock=[[-1.6,-9.4],[-1.1,-9.9],[-.7,-9.2],[-2.1,-10.1],[-1.3,-10.6],[2.4,-14.4],[2.9,-14.9],[8.3,4.7],[7.7,5.3],[-8.6,4.2]].map(([x,z])=>[x,0,z]).concat([[-9.97,4.7,-6.4],[-9.97,4.7,-7],[9.97,8.3,3.3],[9.97,8.3,9.1],[4.3,4.72,-16.18],[4.8,4.72,-16.18]])
 for(const [x,y,z] of flock){
   const q=at(p,x,z,r()*6.3,y),peck=!y&&r()<.5,c=[0x7d868f,0x8f98a0,0x6a7078,0xa9a49c][Math.floor(r()*4)]
   const body=orb(q,0,.13,0,.13,.12,.24,c);body.rotation.x=peck?.5:-.25;orb(q,0,peck?.09:.21,.11,.075,.085,.085,0x3d4f58);orb(q,0,peck?.12:.17,.085,.085,.07,.07,0x4f7a6a);box(q,0,peck?.07:.205,.16,.018,.016,.05,0x2a2a2c)
   box(q,0,.13,-.16,.07,.02,.14,0x3a4046);for(const s of signs){const w=orb(q,s*.055,.145,-.02,.035,.085,.2,up(c,.82));w.rotation.x=-.2;box(q,s*.03,.035,0,.012,.07,.012,0xc0604a)}
 }
}
// Standing water: a patch of pale sky with a soft edge, just above the paving.
export function puddles(p){
 const map=paint(256,256,(c,W,H)=>{
   const r=maker(7717);c.save();c.beginPath();for(let i=0;i<=40;i++){const a=i/40*2*pi,q=92+16*Math.sin(a*3+1)+11*Math.sin(a*5)+6*Math.sin(a*9+2);c.lineTo(128+q*Math.cos(a),128+q*Math.sin(a))}c.clip()
   const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#c4d6e252');g.addColorStop(.5,'#8ea6b83c');g.addColorStop(1,'#2a3a4866');c.fillStyle=g;c.fillRect(0,0,W,H);for(let i=0;i<10;i++){c.fillStyle='#ffffff12';c.beginPath();c.ellipse(r()*W,r()*H,20+r()*46,3+r()*9,-.5,0,7);c.fill()}c.restore()
 }),g=[]
 for(const [x,z,w,d,a] of [[-1.2,-14.2,2.3,1.5,.4],[1.6,-3.2,1.7,1.2,1.3],[6.9,-3.4,1.9,1.1,.1],[-8.5,-5.6,1.5,2.1,.2],[-2.9,.2,1.6,1,.9],[8.6,7.6,1.3,2.3,.1],[-8.3,10.6,1.4,2.4,0],[5.6,16.6,2.4,1.3,.2],[-5.2,16.8,2.1,1.2,.5],[9.2,-13.9,1.4,1.8,.6]]){const o=new T.PlaneGeometry(w,d);o.rotateX(-pi/2);o.rotateY(a);o.translate(x,.02,z);g.push(o)}
 const o=new T.Mesh(mergeGeometries(g),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));p.add(o)
}
// Air bricks, a burglar alarm, tie plates and an old painted sign on the walls.
export function facades(p,S){
 const r=maker(5501)
 for(const s of signs)for(let f=0;f<3;f++){
   const y=3.6*f,X=s*13.4,yaw=-s*pi/2
   for(const k of signs){const v=at(p,X,k*5.98,yaw,y);for(let i=0;i<2;i++){box(v,.62*(i?1:-1)*-1,.36,.012,.22,.14,.02,0x9a5a44);for(let j=0;j<4;j++)box(v,.62*(i?1:-1)*-1-.075+j*.05,.36,.024,.026,.1,.004,0x2a1a14)}
     const b=at(p,X,k*9.62-k*1.02,yaw,y);if(f===1){box(b,0,2.72,.08,.24,.28,.13,k>0?0xf2e9d0:0xd23c33);box(b,0,2.56,.09,.05,.04,.1,lit(0x5ab0ff))}
     // A light over each front door, on the side the letterbox is not.
     for(const z of [2.4,9.62]){const d=at(p,X,k*z,yaw,y);box(d,0,2.62,.07,.16,.1,.12,iron);box(d,0,2.55,.08,.12,.05,.09,lit(0xffe2ae))}}
   for(const z of [-13.6,13.6]){const v=at(p,s*13.4,z,yaw,y);box(v,0,1.4,.03,.02,2.6,.02,steel)}
 }
 // Iron tie plates in rows across the end walls, and a pipe run low down.
 for(const k of signs){const v=at(p,0,k*20.75,k>0?pi:0);for(const y of [3.1,6.7])for(let i=0;i<7;i++){const u=-9+i*3+(y>5?.6:0),o=box(v,u,y+.35,.02,.34,.05,.03,0x2c3336);o.rotation.z=.78;const e=box(v,u,y+.35,.02,.34,.05,.03,0x2c3336);e.rotation.z=-.78;can(v,u,y+.35,.04,.08,.04,iron).rotation.x=pi/2}
   rail(v,[-9.4,.34,.07],[9.4,.34,.07],.055,0x7d5a44);for(let i=0;i<7;i++)box(v,-9+i*3,.34,.05,.08,.12,.1,iron)}
}
// ---- Behind the flats ------------------------------------------------------------
const terrace=()=>picture('terrace',1024,512,(c,W,H)=>{
 const r=maker(1907)
 for(let i=0;i<4;i++){
   const x=i*256,brickwork=['#8a5140','#9a6a4e','#7d4a3c','#a5806a'][i];c.fillStyle=brickwork;c.fillRect(x,0,256,H);for(let j=0;j<900;j++){c.fillStyle=j%2?'#00000018':'#ffffff10';c.fillRect(x+Math.floor(r()*32)*8,Math.floor(r()*64)*8,7,3)}
   c.fillStyle='#e6dcc6';c.fillRect(x,H*.49,256,7);c.fillRect(x+250,0,6,H)
   const win=(u,v,w,h,on)=>{c.fillStyle='#e9e3d2';c.fillRect(x+u-7,v-9,w+14,h+20);const g=c.createLinearGradient(0,v,0,v+h);g.addColorStop(0,on?'#ffe3a4':'#33475a');g.addColorStop(1,on?'#d98f48':'#1b2733');c.fillStyle=g;c.fillRect(x+u,v,w,h);if(on){c.fillStyle='#7a3a3a90';c.fillRect(x+u,v,w*.2,h);c.fillRect(x+u+w*.8,v,w*.2,h)}c.fillStyle='#e9e3d2';c.fillRect(x+u+w/2-3,v,6,h);c.fillRect(x+u,v+h*.45,w,5)}
   win(30,62,76,112,r()<.5);win(150,62,76,112,r()<.5);win(26,300,104,124,r()<.6)
   c.fillStyle='#e9e3d2';c.fillRect(x+160,278,70,H);c.fillStyle=['#1f4f4b','#8c2630','#24466f','#2f5a35'][i];c.fillRect(x+168,300,54,H);c.fillStyle='#ffdf9c';c.fillRect(x+176,310,38,28);c.fillStyle='#c79a4c';c.fillRect(x+212,400,5,9)
 }
})
export function backStreet(p){
 const front=terrace(),map=new T.MeshBasicMaterial({map:front,color:0x9c9a98})
 for(const s of signs){
   const q=at(p,s*24,0,s*pi/2)
   // Local +z runs away from the flats: yards, a wall, the road and the houses.
   box(q,0,-.08,4,64,.14,8,masonry(slab,0xb9b2a4));box(q,0,-.1,14,64,.14,12,masonry(asphalt,0x7d848a));box(q,0,-.04,8.6,64,.16,1.3,masonry(slab,0xcfc6b4));box(q,0,-.04,19.6,64,.16,1.6,masonry(slab,0xcfc6b4))
   for(let i=0;i<12;i++)box(q,-30+i*5.4,-.02,14,2.4,.02,.14,0xd8d4c4)
   box(q,0,.85,5.6,64,1.7,.24,masonry(brick,0xd99a7c));box(q,0,1.73,5.6,64,.08,.34,masonry(slab,0xd8cdb8));for(const u of [-26,-15.7,-5.2,5.2,15.7,26])box(q,u,.9,2.9,.12,1.8,5.3,0x7a5a3c)
   for(let i=0;i<4;i++){const u=-24+i*16;const o=new T.Mesh(new T.PlaneGeometry(16,8),map);o.position.set(u,4,21.4);o.rotation.y=pi;q.add(o)
     box(q,u,4,24.5,16,8,6,0x5f4238);const roof=box(q,u,8.9,22.9,16.2,.16,4.2,0x3d434b);roof.rotation.x=-.52;const rear=box(q,u,8.9,26.4,16.2,.16,4.2,0x343a42);rear.rotation.x=.52
     for(const v of [-7.6,0]){box(q,u+v,10.6,24.6,1.1,1.9,.7,masonry(brick,0xc98a70));for(const w of signs)can(q,u+v+w*.25,11.75,24.6,.24,.45,0xb5633c)}}
   // Parked cars, lamp posts and small trees along the kerb.
   const r=maker(8101+s);for(let i=0;i<8;i++){const u=-27+i*7.6+r()*1.6,k=[0x9aa3aa,0x8c2f2a,0x24364f,0xd8d4c8,0x2f5a48,0x1c2024][Math.floor(r()*6)],c=at(q,u,i%2?18.2:10.2,0);round(c,0,.62,0,4.1,.56,1.7,k,.16);round(c,-.1,1.08,0,2.2,.52,1.46,0x1a242c,.16);box(c,-.1,1.33,0,1.7,.05,1.3,k);for(const a of signs)for(const b of signs)can(c,a*1.28,.33,b*.8,.62,.2,0x15171a).rotation.x=pi/2;for(const b of signs){box(c,2.03,.68,b*.6,.05,.13,.26,lit(0xffb090));box(c,-2.03,.68,b*.6,.05,.13,.26,0xf4f2e6)}}
   for(let i=0;i<4;i++){const u=-22+i*15;cyl(q,u,3,19.1,.11,6,.11,iron);rail(q,[u,5.9,19.1],[u,6.1,17.9],.07,iron);box(q,u,6.06,17.7,.2,.09,.5,lit(0xffd08a))}
   for(let i=0;i<5;i++){const u=-25+i*12.4,h=2.4+r();cyl(q,u,h/2,7.6,.16,h,.16,0x4a3a2c);for(let j=0;j<7;j++)orb(q,u+(r()-.5)*1.6,h+.5+r()*1.2,7.6+(r()-.5)*1.4,1.3+r()*.8,1.1+r()*.6,1.3+r()*.8,[0x4f6b36,0x5f7a3c,0x3f5a30][j%3])}
   // Sheds, a line of washing and a trampoline in the yards.
   for(const [u,c] of [[-20.6,0x7a5a3c],[10.4,0x4f6a5a]]){box(q,u,1.05,4.3,2,2.1,1.7,c);const o=box(q,u,2.2,4.3,2.3,.08,2.1,0x33393c);o.rotation.x=.1}cable(q,[[-14.8,1.9,2.4],[-10.4,1.75,2.6],[-6.2,1.9,2.4]],.014,0xd8d4c6);for(let i=0;i<6;i++)box(q,-13.6+i*1.2,1.45,2.5,.5,.62,.02,[0xe9e2d1,0xb84c43,0x3f6f93,0xe0b14c][i%4])
   cyl(q,0,.62,3.2,2.6,.08,2.6,0x22282c);const e=box(q,0,.66,3.2,1,1,1,0x2f7fc1,new T.TorusGeometry(1.3,.09,6,24));e.rotation.x=pi/2;for(let i=0;i<6;i++)can(q,1.25*Math.cos(i*pi/3),.3,3.2+1.25*Math.sin(i*pi/3),.05,.62,steel)
 }
}
