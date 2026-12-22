// Things made of glass on the Deathmatch stages, all of which can be smashed:
// windows you can see and shoot through, televisions that are on, and washing
// machines with a load going round behind the door.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {fragile} from './breakables.js'
import {paint} from './world.js'
import {signs,iron,steel,white,lit,maker,at,box,pi} from './tower-kit.js'

// ---- What is left in the frame ---------------------------------------------
const shardMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.74,side:T.DoubleSide,depthWrite:false})
shardMat.forceSinglePass=true
const rims=new Map()
// Long splinters still held by the putty, pointing inwards.
function rim(kind,n){
 const key=kind+n;if(rims.has(key))return rims.get(key)
 const r=maker(4391+n*977+kind.length*131),v=[],c=[],tone=new T.Color()
 const tri=(a,b,t)=>{v.push(...a,0,...b,0,...t,0);tone.setHex([0xa9c9d2,0xd5e8ec,0x86aebb][Math.floor(r()*3)]);for(let i=0;i<2;i++)c.push(tone.r,tone.g,tone.b);c.push(.92,.98,1)}
 if(kind==='round')for(let i=0;i<26;i++){if(r()<.24)continue;const a=i/26*2*pi,b=(i+1)/26*2*pi,m=(a+b)/2+(r()-.5)*.2,l=.5-.05-.2*r()**2;tri([.5*Math.cos(a),.5*Math.sin(a)],[.5*Math.cos(b),.5*Math.sin(b)],[l*Math.cos(m),l*Math.sin(m)])}
 else for(let e=0;e<4;e++){
   const p=(u,d)=>[[u-.5,-.5+d],[u-.5,.5-d],[-.5+d,u-.5],[.5-d,u-.5]][e]
   for(let u=0;u<1;){const w=.05+r()*.11,b=Math.min(1,u+w),deep=e===1?.7:1;if(r()>.22)tri(p(u,0),p(b,0),p(u+w*(.2+.6*r()),(.03+.22*r()**2)*deep));u=b}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));rims.set(key,g)
 return g
}
function leftover(geometry,material){
 return pane=>{const o=new T.Mesh(geometry,material);o.matrixAutoUpdate=false;o.matrix.copy(pane.matrixWorld);return o}
}
// ---- Panes ------------------------------------------------------------------
const kinds=new Map()
// Nearly clear: a sheen from corner to corner and dirt where a cloth never goes.
const looks={
 clear:(c,W,H,r)=>{
   c.fillStyle='#bfdde612';c.fillRect(0,0,W,H)
   for(const [x,w,k] of [[-.1,.16,'#ffffff20'],[.14,.05,'#ffffff2c'],[.62,.22,'#ffffff14'],[.9,.04,'#ffffff24']]){c.fillStyle=k;c.beginPath();c.moveTo(W*x+W*.42,0);c.lineTo(W*(x+w)+W*.42,0);c.lineTo(W*(x+w),H);c.lineTo(W*x,H);c.fill()}
   for(let i=0;i<420;i++){const u=r()**2.6,v=r();const [x,y]=i%2?[v*W,H-u*H*.4]:[(i%4?u*.22:1-u*.22)*W,v*H];c.fillStyle=i%3?'#6f695420':'#ffffff1c';c.fillRect(x,y,1+r()*4,1+r()*4)}
   c.strokeStyle='#ffffff50';c.lineWidth=3;c.strokeRect(1,1,W-2,H-2)
 },
 frosted:(c,W,H,r)=>{c.fillStyle='#b4cad4a8';c.fillRect(0,0,W,H);for(let i=0;i<1500;i++){c.fillStyle=['#ffffff38','#5f859438','#ffe9bd2c'][i%3];const a=3+r()*9;c.beginPath();c.arc(r()*W,r()*H,a,0,7);c.fill()}},
 // The front of a drum: suds up to the third, a highlight round the rim.
 wet:(c,W,H,r)=>{
   c.beginPath();c.arc(W/2,H/2,W/2,0,7);c.clip();c.fillStyle='#a9d3e226';c.fillRect(0,0,W,H)
   c.fillStyle='#7fc0dc78';c.fillRect(0,H*.66,W,H);for(let i=0;i<190;i++){c.fillStyle=i%3?'#ffffffa0':'#d9f1fab0';c.beginPath();c.arc(r()*W,H*(.655+.075*(r()+r()-.8)),2+r()*8,0,7);c.fill()}
   c.strokeStyle='#ffffff88';c.lineWidth=7;c.beginPath();c.arc(W/2,H/2,W*.41,pi*1.08,pi*1.42);c.stroke();c.lineWidth=4;c.beginPath();c.arc(W/2,H/2,W*.41,.15,.5);c.stroke()
 },
 dry:(c,W,H)=>{
   c.beginPath();c.arc(W/2,H/2,W/2,0,7);c.clip();c.fillStyle='#ffd9a01c';c.fillRect(0,0,W,H);c.strokeStyle='#ffffff80';c.lineWidth=7;c.beginPath();c.arc(W/2,H/2,W*.41,pi*1.08,pi*1.46);c.stroke()
   c.fillStyle='#ffffff18';c.beginPath();c.moveTo(W*.3,0);c.lineTo(W*.5,0);c.lineTo(W*.3,H);c.lineTo(W*.12,H);c.fill()
 }
}
function look(kind){
 if(!kinds.has(kind)){const map=paint(256,256,(c,W,H)=>looks[kind](c,W,H,maker(2203+kind.length)));kinds.set(kind,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))}
 return kinds.get(kind)
}
let count=0
export function pane(p,x,y,z,w,h,kind='clear'){
 return fragile(box(p,x,y,z,w,h,.014,look(kind)),'glass',null,null,{hold:60,rest:leftover(rim('square',count++%4),shardMat)})
}
const disc=new T.CircleGeometry(.5,28)
export function porthole(p,x,y,z,size,kind){
 return fragile(box(p,x,y,z,size,size,1,look(kind),disc),'glass',null,null,{hold:60,rest:leftover(rim('round',count++%4),shardMat)})
}
// A glazed frame that fills an opening. Local +z is outside; `deep` is the wall.
export function casement(p,x,y,w,h,{deep=.28,parts=2,kind='clear',frame=white,sill=true}={}){
 const e=.065
 for(const s of signs){box(p,x+s*(w/2-e/2),y,0,e,h,.1,frame);box(p,x,y+s*(h/2-e/2),0,w-2*e,e,.1,frame)}
 const inner=w-2*e,each=inner/parts
 for(let i=0;i<parts;i++){if(i)box(p,x-inner/2+i*each,y,0,.055,h-2*e,.085,frame);pane(p,x-inner/2+(i+.5)*each,y,0,each-(parts>1?.045:0),h-2*e,kind)}
 // Boards line the hole, so the cut edge of the wall never shows.
 for(const s of signs){box(p,x+s*(w/2-.007),y,0,.016,h,deep+.034,frame);box(p,x,y+s*(h/2-.007),0,w,.016,deep+.03,frame)}
 if(sill)for(const s of signs)box(p,x,y-h/2+.018,s*(deep/2+.012),w+.02,.036,s>0?.2:.16,s>0?0xd8cdb8:frame)
}

// ---- Televisions ------------------------------------------------------------
const W=256,H=144,sets=[]
const text=(c,t,x,y,size,k='#fff',font='B')=>{c.fillStyle=k;c.font=size+'px '+font;c.fillText(t,x,y)}
const programmes=[
 // Football: the camera follows the ball up and down the pitch.
 (c,t)=>{
   const pan=46*Math.sin(t*.42),ball=[W/2+58*Math.sin(t*.9)+14*Math.sin(t*2.3),76+24*Math.sin(t*1.3)]
   for(let i=-1;i<9;i++){c.fillStyle=(i+20)%2?'#2f8c3c':'#3a9c46';c.fillRect(i*36-(pan%72),0,37,H)}
   c.fillStyle='#38424e';c.fillRect(0,0,W,20);for(let i=0;i<64;i++){c.fillStyle=['#d9dfe2','#b5402f','#2f66a3','#e8c14b'][(i*7)%4];c.fillRect((i*4.1-pan*.4+260)%W,4+(i%3)*5+1.6*Math.abs(Math.sin(t*5+i)),3,4)}
   c.strokeStyle='#eaf3e8';c.lineWidth=2;c.beginPath();c.moveTo(W/2-pan,20);c.lineTo(W/2-pan-10,H);c.stroke();c.beginPath();c.ellipse(W/2-pan,82,34,19,0,0,7);c.stroke()
   for(let i=0;i<12;i++){const red=i%2,x=(i*47%W)-pan*.8+22*Math.sin(t*(.6+.07*i)+i*2)+.18*(ball[0]-W/2),y=34+(i*31)%92+7*Math.cos(t*.8+i),leg=3*Math.sin(t*11+i);c.fillStyle='#12361a80';c.fillRect(x-4,y+13,10,3);c.fillStyle='#e6b894';c.fillRect(x-1,y-4,5,5);c.fillStyle=red?'#d8322c':'#f3f3ee';c.fillRect(x-3,y+1,9,7);c.fillStyle=red?'#f3f3ee':'#1d2a4a';c.fillRect(x-2+leg*.4,y+8,3,6);c.fillRect(x+2-leg*.4,y+8,3,6)}
   c.fillStyle='#fff';c.beginPath();c.arc(ball[0]-pan*.3,ball[1],3,0,7);c.fill()
   c.fillStyle='#10182acc';c.fillRect(8,8,92,17);text(c,'EAST 2-1 WEST',13,21,13);c.fillStyle='#e8c14b';c.fillRect(102,8,34,17);text(c,(67+Math.floor(t/20)%23)+"'",108,21,13,'#10182a')
 },
 // The late news, with a picture over the reader's shoulder.
 (c,t)=>{
   const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0d2348');g.addColorStop(1,'#275a93');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#ffffff10';for(let i=0;i<6;i++)c.fillRect((i*52+t*7)%(W+30)-30,0,18,H)
   const p=Math.floor(t/5)%3;c.fillStyle=['#7a8d99','#c06a3a','#3f7a5a'][p];c.fillRect(140,16,98,66);if(p===0)for(let i=0;i<7;i++){c.fillStyle='#24303c';c.fillRect(142+i*14,82-18-(i*17)%38,12,18+(i*17)%38)}else if(p===1){c.fillStyle='#ffd27a';c.beginPath();c.arc(189,54,15+2*Math.sin(t*4),0,7);c.fill()}else for(let i=0;i<8;i++){c.fillStyle='#cfe6d4';c.fillRect(148+i*11,74-6*i-4*Math.sin(t+i),8,6+6*i)}
   c.strokeStyle='#e9eef2';c.lineWidth=2;c.strokeRect(140,16,98,66)
   const b=1.2*Math.sin(t*3.1);c.fillStyle='#22262e';c.beginPath();c.roundRect(34,78+b,78,50,16);c.fill();c.fillStyle='#e9eef2';c.fillRect(66,78+b,14,18);c.fillStyle='#a3262c';c.fillRect(70,82+b,6,22);c.fillStyle='#9a6240';c.fillRect(65,64+b,16,16);c.beginPath();c.ellipse(73,50+b,17,21,0,0,7);c.fill();c.fillStyle='#1c1512';c.beginPath();c.ellipse(73,38+b,19,14,0,pi,2*pi);c.fill();c.fillRect(54,37+b,6,12);c.fillRect(86,37+b,6,12)
   c.fillStyle='#1c1512';c.fillRect(65,48+b,4,3);c.fillRect(77,48+b,4,3);c.fillStyle='#5a2420';c.fillRect(68,60+b,10,1.5+2.6*Math.abs(Math.sin(t*9)*Math.sin(t*2.3)))
   c.fillStyle='#b3202a';c.fillRect(0,112,W,15);text(c,'LATE NEWS',8,124,13);c.fillStyle='#f3f1ea';c.fillRect(0,127,W,17);const line='ROADWORKS ON THE HIGH ROAD   //   RAIN MOVING IN FROM THE WEST   //   ESTATE LAUNDERETTE STAYS OPEN LATE   //   ';text(c,line+line,-((t*34)%560),140,12,'#1c2430')
 },
 // A cartoon: a round cat after a very quick biscuit.
 (c,t)=>{
   c.fillStyle='#8ed6f2';c.fillRect(0,0,W,H);c.fillStyle='#ffe27a';c.beginPath();c.arc(212,28,15,0,7);c.fill();c.fillStyle='#ffffffd0';for(let i=0;i<3;i++){const x=(i*110-t*13+900)%(W+70)-40;c.beginPath();c.ellipse(x,26+i*9,22,8,0,0,7);c.fill()}
   for(const [k,v,y] of [['#7cc56a',22,84],['#4fa354',46,100]]){c.fillStyle=k;for(let i=0;i<5;i++){c.beginPath();c.ellipse((i*92-t*v+4600)%(W+140)-60,y+26,64,30,0,0,7);c.fill()}}c.fillStyle='#e6b873';c.fillRect(0,116,W,28);c.fillStyle='#c8935a';for(let i=0;i<9;i++)c.fillRect((i*34-t*95+3400)%(W+34)-20,122+(i%3)*7,13,3)
   const hop=Math.abs(Math.sin(t*7)),y=96-15*hop;c.fillStyle='#8a4f9e';c.beginPath();c.ellipse(82,y,27,23-3*hop,0,0,7);c.fill();for(const s of signs){c.beginPath();c.moveTo(82+s*8,y-17);c.lineTo(82+s*22,y-36);c.lineTo(82+s*24,y-11);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(90+s*7,y-6,6,7,0,0,7);c.fill();c.fillStyle='#181420';c.beginPath();c.arc(92+s*7,y-5,2.7,0,7);c.fill();c.fillStyle='#8a4f9e'}
   c.fillStyle='#fff';c.beginPath();c.arc(90,y+6,7,0,pi);c.fill();c.strokeStyle='#5d2f70';c.lineWidth=5;for(const s of signs){c.beginPath();c.moveTo(82+s*10,y+20);c.lineTo(82+s*10+12*Math.sin(t*14+s),119);c.stroke()}
   const z=100-24*Math.abs(Math.sin(t*5+1));c.fillStyle='#d19a55';c.beginPath();c.arc(182+12*Math.sin(t*1.7),z,12,0,7);c.fill();c.fillStyle='#5a3620';for(let i=0;i<5;i++)c.fillRect(175+12*Math.sin(t*1.7)+(i*5)%14,z-6+(i*7)%12,3,3)
 },
 // A racing game, somebody's lap in progress.
 (c,t)=>{
   const g=c.createLinearGradient(0,0,0,70);g.addColorStop(0,'#2a1b52');g.addColorStop(1,'#ff7d57');c.fillStyle=g;c.fillRect(0,0,W,70);c.fillStyle='#1c1536';for(let i=0;i<16;i++)c.fillRect(i*18-(t*5)%18,58-((i*29)%31),15,40);c.fillStyle='#173a33';c.fillRect(0,66,W,H)
   const bend=38*Math.sin(t*.55);for(let i=0;i<26;i++){const d=i/26,y=66+78*d*d,n=66+78*((i+1)/26)**2,w=7+176*d*d,x=W/2+bend*(1-d)**2,on=Math.floor(9/(d+.12)+t*9)%2;c.fillStyle=on?'#e8e6e0':'#d23c33';c.fillRect(x-w/2-6*d-1,y,w+12*d+2,n-y+1);c.fillStyle=on?'#3c3f49':'#363943';c.fillRect(x-w/2,y,w,n-y+1);if(on){c.fillStyle='#f0ecd8';c.fillRect(x-1-2*d,y,2+4*d,n-y+1)}}
   const x=W/2+24*Math.sin(t*.9),y=112+Math.sin(t*22);c.fillStyle='#00000060';c.fillRect(x-25,y+17,50,6);c.fillStyle='#ffd23a';c.beginPath();c.roundRect(x-23,y,46,18,5);c.fill();c.fillStyle='#22283a';c.beginPath();c.roundRect(x-15,y-10,30,13,5);c.fill();c.fillStyle='#ff4a3a';c.fillRect(x-20,y+5,9,4);c.fillRect(x+11,y+5,9,4);c.fillStyle='#15171f';c.fillRect(x-22,y+15,9,7);c.fillRect(x+13,y+15,9,7)
   text(c,'LAP '+(1+Math.floor(t/18)%3)+'/3',8,18,15,'#fff','D');text(c,Math.round(168+22*Math.sin(t*.7))+' MPH',182,136,15,'#ffe27a','D');text(c,'2ND',218,18,15,'#7dffd8','D')
 },
 // A phone turning on a coloured stage, for the shop that sells it.
 (c,t)=>{
   const h=(t*18)%360,g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'hsl('+h+' 70% 58%)');g.addColorStop(1,'hsl('+(h+70)%360+' 72% 34%)');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#ffffff1c';for(let i=0;i<4;i++){c.beginPath();c.arc(74,74,(i*30+t*16)%120,0,7);c.fill()}
   const w=40*Math.abs(Math.cos(t*.9))+5;c.fillStyle='#10131a';c.beginPath();c.roundRect(74-w/2-3,20,w+6,104,8);c.fill();c.fillStyle=Math.cos(t*.9)>0?'hsl('+(h+180)%360+' 80% 70%)':'#38404c';c.fillRect(74-w/2,26,w,92)
   text(c,'LUMA 7',134,64,33,'#fff','D');text(c,'SEE IN THE DARK',134,84,14,'#ffffffd8');text(c,'FROM 19 A MONTH',134,104,14,'#ffffffa8')
 }
]
function station(n){
 if(!sets[n]){
   const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter
   sets[n]={c:canvas.getContext('2d'),map,mat:new T.MeshBasicMaterial({map})};programmes[n](sets[n].c,n*3)
 }
 return sets[n]
}
let cracked
// The dead screen behind the glass, crazed from where it was hit.
function dead(pane){
 cracked??=new T.MeshBasicMaterial({map:paint(256,144,(c,w,h)=>{
   const r=maker(8123);c.fillStyle='#0a0d10';c.fillRect(0,0,w,h);const x=w*.44,y=h*.46
   for(let i=0;i<9;i++){c.fillStyle=['#1c2b3a','#3a2030','#1a3328'][i%3]+'90';c.fillRect(r()*w,0,1+r()*5,h)}
   c.strokeStyle='#9fb6c2b0';for(let i=0;i<19;i++){let a=i/19*2*pi+r()*.2,u=x,v=y;c.lineWidth=.6+r()*1.5;c.beginPath();c.moveTo(u,v);for(let k=0;k<7;k++){u+=Math.cos(a)*(8+r()*18);v+=Math.sin(a)*(8+r()*18);a+=(r()-.5)*.5;c.lineTo(u,v)}c.stroke()}
   for(const q of [9,20,36]){c.lineWidth=.8;c.beginPath();for(let i=0;i<=12;i++){const a=i/12*2*pi;c.lineTo(x+Math.cos(a)*q*(.8+r()*.4),y+Math.sin(a)*q*(.8+r()*.4))}c.stroke()}
   c.fillStyle='#d7e6ec';c.beginPath();c.arc(x,y,3.5,0,7);c.fill()
 })})
 const o=new T.Mesh(new T.PlaneGeometry(1,1),cracked);o.position.z=.5;const g=new T.Group();g.add(o);g.matrixAutoUpdate=false;g.matrix.copy(pane.matrixWorld);return g
}
// Local +z faces the room. Programmes: football, news, cartoon, racing, advert.
export function television(p,x,y,z,w,h,n){
 return fragile(box(p,x,y,z,w,h,.012,station(n).mat),'glass',null,null,{hold:90,rest:dead})
}

// ---- Washing machines ---------------------------------------------------------
const lining=(()=>{const g=new T.CylinderGeometry(.5,.5,1,22,1,true).toNonIndexed(),{position:p,normal:n}=g.attributes
 // Turned inside out: this is the inside of the drum.
 for(let i=0;i<p.count;i+=3)for(const a of [p,n]){const b=[a.getX(i+1),a.getY(i+1),a.getZ(i+1)];a.setXYZ(i+1,a.getX(i+2),a.getY(i+2),a.getZ(i+2));a.setXYZ(i+2,...b)}
 for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));g.rotateX(pi/2);return g})()
const lump=new T.IcosahedronGeometry(.5,1)
const plates=new Map()
function plate(w,h,cy,r){
 const key=[w,h,cy,r].join();if(!plates.has(key)){const s=new T.Shape([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(q=>new T.Vector2(...q))),hole=new T.Path();hole.absarc(0,cy,r,0,2*pi,true);s.holes.push(hole);plates.set(key,new T.ShapeGeometry(s,26))}
 return plates.get(key)
}
const cloths=[[0xe9e2d1,0x3f6f93,0xb84c43,0xf2f0e8,0x567f5c],[0x2f3f5c,0x8fa3b8,0xe0b14c,0x39506b,0xd9d4e4],[0xf4f1e8,0xe8a8b4,0xf4f1e8,0xc9dbe6,0xe9d8a8],[0x7a3a45,0x2a2f38,0xc49a55,0x5c7a4a,0xb8563c]]
// drums: every turning load, moved by turnDrums. dials: one strip of digits.
export const drums=[]
const dials=[];let digits
export function washer(stage,p,S,x,y,z,yaw,w,h,d,{cy=0,r=.24,dry=false,seed=0,shell=0xe6e9e4}={}){
 const q=at(p,x,z,yaw,y),t=.03,rand=maker(5077+seed*613),deep=Math.min(.36,d-.08)
 box(q,0,h/2,-deep/2,w,h,d-deep,shell)
 for(const s of signs)box(q,s*(w-t)/2,h/2,(d-deep)/2,t,h,deep,shell);box(q,0,h-t/2,(d-deep)/2,w-2*t,t,deep,shell);box(q,0,t/2,(d-deep)/2,w-2*t,t,deep,shell)
 box(q,0,h/2,d/2,1,1,1,shell,plate(w,h,cy,r));box(q,0,h/2+cy,d/2-deep/2,1,1,1,0x8d999d,lining).scale.set(2*r,2*r,deep)
 // The door ring, its hinge and handle.
 const ring=box(q,0,h/2+cy,d/2+.012,1,1,1,dry?0x4a5357:0xaeb9bc,new T.TorusGeometry(r+.028,.032,7,26));ring.scale.z=.8
 box(q,-r-.055,h/2+cy,d/2+.02,.05,.16,.035,steel);box(q,r+.045,h/2+cy,d/2+.045,.035,.13,.03,iron)
 porthole(q,0,h/2+cy,d/2+.022,2*r+.01,dry?'dry':'wet')
 // The control panel, with a drawer, a dial and the minutes left.
 const top=h/2+Math.min(.5,h/2-.09);box(q,0,top,d/2+.006,w-.08,.13,.016,0x27363c);box(q,-w*.29,top,d/2+.018,w*.26,.085,.012,dry?0x3a474c:0xd5dbd8)
 const knob=box(q,w*.01,top,d/2+.028,.075,.03,.075,0xcfd6d6,new T.CylinderGeometry(.5,.5,1,12));knob.rotation.x=pi/2;box(q,w*.38,top,d/2+.018,.022,.022,.012,lit(dry?0xffb562:0x7dffb0))
 const cell=dials.length,dial=new T.PlaneGeometry(.15,.075),uv=dial.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i),(cell+uv.getY(i))/16)
 q.updateWorldMatrix(true,false);dial.applyMatrix4(new T.Matrix4().makeTranslation(w*.23,top,d/2+.022).premultiply(q.matrixWorld));dials.push({geometry:dial,seed,dry})
 // The drum turns; the load inside it climbs and falls.
 const centre=new T.Vector3(0,h/2+cy,d/2-deep/2).applyMatrix4(q.matrixWorld),outer=at(stage,centre.x,centre.z,yaw,centre.y),drum=at(outer,0,0),load=at(outer,0,0)
 S.put(drum,'drum',0,0,-deep/2+.012,2*r,2*r);for(let i=0;i<3;i++){const a=i*2*pi/3,o=box(drum,Math.cos(a)*(r-.028),Math.sin(a)*(r-.028),0,.055,.05,deep-.04,0xb9c3c6);o.rotation.z=a}
 const k=cloths[seed%4];for(let i=0;i<7;i++){const a=-pi/2+(i-3)*.3+rand()*.2,u=r*(.44+.24*rand()),o=box(load,Math.cos(a)*u,Math.sin(a)*u,(rand()-.5)*deep*.6,r*(.52+.3*rand()),r*(.4+.24*rand()),r*(.6+.4*rand()),k[i%5],lump);o.rotation.set(rand()*3,rand()*3,rand()*3)}
 drums.push({drum,load,dry,seed,spin:!dry&&seed%4===2,parts:[drum,load]})
}
// Once every machine is in place, their minutes become one mesh.
export function finishDials(stage){
 if(!dials.length)return
 const canvas=document.createElement('canvas');canvas.width=64;canvas.height=512;const c=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const mesh=new T.Mesh(mergeGeometries(dials.map(d=>d.geometry.toNonIndexed())),new T.MeshBasicMaterial({map}));stage.add(mesh)
 digits={c,map,list:[...dials],second:-1};dials.length=0
}
export function turnDrums(t){
 for(const o of drums){
   const {drum,load,dry,seed}=o,lap=2*pi/3
   if(o.spin){drum.rotation.z=load.rotation.z=-t*24-seed}
   else{
     // Washers stop and turn the other way; dryers keep going.
     const speed=dry?4.6:3.3,span=9+seed%3,part=(t+seed*2.3)%(2*span),way=dry||part<span?1:-1,rest=dry?1:Math.min(1,(part%span)*1.4,(span-part%span)*1.4),turn=dry?t*speed:(way>0?part:2*span-part)*speed*.96
     const u=(turn/lap+seed*.37)%1,climb=u<.68?u/.68:(1-u)/.32
     drum.rotation.z=turn;load.rotation.z=way*(-.25+1.55*climb*rest);load.position.y=(u>.68?-.02:.0)
   }
   for(const g of o.parts){g.updateMatrix();g.updateMatrixWorld(true)}
 }
 const now=Math.floor(t);if(digits&&digits.second!==now){
   digits.second=now;const {c,map,list}=digits;c.fillStyle='#08161a';c.fillRect(0,0,64,512)
   list.forEach(({seed,dry},i)=>{const left=(480+seed*197-now%1500+3000)%1500;text(c,String(Math.floor(left/60)).padStart(2,'0')+(now%2?':':' ')+String(left%60).padStart(2,'0'),4,512-i*32-7,27,dry?'#ffb562':'#79e4ff','D')});map.needsUpdate=true
 }
}
let shown=-1
// One set is redrawn at a time, so all of them together cost very little.
export function runScreens(t){
 const live=sets.filter(Boolean),n=Math.floor(t*26);if(!live.length||n===shown)return
 shown=n;const set=live[n%live.length];programmes[sets.indexOf(set)](set.c,t);set.map.needsUpdate=true
}
