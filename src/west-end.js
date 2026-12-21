// Regent Quarter and Soho Roof Gardens. Both follow the desktop levels: the
// same walls, planters, cars and lamps, drawn with the web game's own scenery.
import * as T from 'three'
import {box,cyl,orb,round,paint,sign,blockers,pi} from './world.js'
import {masonry,slab,brick,flags,asphalt} from './materials.js'
import {daylight} from './sky.js'
import {fixture} from './streetlights.js'
import {glazing} from './breakables.js'
import {tree,bistro} from './landmarks.js'
import {flowerBox} from './streetscape.js'
import {cable,downpipe,scatter} from './dressing.js'
import {parked} from './westfield-cars.js'
import {at,rail,print,finish} from './new-districts.js'
import {places,cover} from './west-end-data.js'
import {roofHeight,terrace as high,landing} from './west-end-ground.js'
import {REGENT} from './venues.js'

const signs=[-1,1],iron=0x20272e,steel=0x79868d,stone=0xe9dcc0,shade=0xcbbd9f,brass=0xc59a4e,plank=0x8d4f33,slate=0x3b434d
const lit=new T.MeshBasicMaterial({color:0xffd59b}),glowing=[lit,new T.MeshBasicMaterial({color:0xf0bd7c}),new T.MeshBasicMaterial({color:0xd9dfd8})],clay=0xf0a08a,cool=new T.MeshBasicMaterial({color:0x8fd6ff}),dim=0x2f3d4c
const bulb=new T.IcosahedronGeometry(.5,0)
const hex=c=>'#'+c.toString(16).padStart(6,'0')

// ---- Printed panels -------------------------------------------------------
const art=new Map()
function picture(key,w,h,draw){
 if(!art.has(key))art.set(key,paint(w,h,draw))
 return art.get(key)
}
const watch=()=>picture('watch',1024,512,(c,W,H)=>{
 const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0a4f8d');g.addColorStop(.6,'#1385b8');g.addColorStop(1,'#0c3462')
 c.fillStyle=g;c.fillRect(0,0,W,H)
 c.strokeStyle='#7fe0ff22';c.lineWidth=3
 for(let i=0;i<30;i++){c.beginPath();c.moveTo(735,250);c.lineTo(735+900*Math.cos(i*.21),250+900*Math.sin(i*.21));c.stroke()}
 c.fillStyle='#eafcff';c.textAlign='center';c.font='104px D';c.fillText('CAVENDISH',285,285,500)
 c.font='40px B';c.fillText('S E A   /   7 2',285,350);c.font='24px B';c.fillText('LONDON    •    GENEVA',285,410)
 c.beginPath();c.moveTo(225,150);c.lineTo(240,95);c.lineTo(268,130);c.lineTo(285,82);c.lineTo(302,130);c.lineTo(330,95);c.lineTo(345,150);c.closePath();c.fill()
 c.save();c.translate(765,255)
 c.fillStyle='#c4d5dd';c.fillRect(-75,-290,150,580)
 for(const [r,k] of [[212,'#dbe7ec'],[190,'#0b2f4b'],[176,'#0f3e60']]){c.fillStyle=k;c.beginPath();c.arc(0,0,r,0,7);c.fill()}
 for(let i=0;i<60;i++){c.rotate(pi/30);c.fillStyle='#f3fbff';c.fillRect(-(i%5?1:4),-170,i%5?2:8,i%5?10:30)}
 for(const [x,y] of [[-74,0],[74,0],[0,80]]){
   c.fillStyle='#092338';c.beginPath();c.arc(x,y,42,0,7);c.fill();c.strokeStyle='#d9eef6';c.lineWidth=4;c.stroke()
   c.beginPath();c.moveTo(x,y);c.lineTo(x+20,y-24);c.stroke()
 }
 c.strokeStyle='#ffffff';c.lineWidth=13;c.lineCap='round'
 c.beginPath();c.moveTo(0,0);c.lineTo(-62,-84);c.moveTo(0,0);c.lineTo(104,-92);c.stroke()
 c.strokeStyle='#ffb347';c.lineWidth=4;c.beginPath();c.moveTo(0,36);c.lineTo(0,-160);c.stroke();c.restore()
})
const hours=()=>picture('hours',1024,512,(c,W,H)=>{
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1c5fb3');g.addColorStop(1,'#0d8fcb');c.fillStyle=g;c.fillRect(0,0,W,H)
 c.fillStyle='#ffcf73';c.beginPath();c.arc(800,130,74,0,7);c.fill()
 c.strokeStyle='#8fe3ff70';c.lineWidth=5
 for(let i=0;i<26;i++){c.beginPath();for(let x=0;x<=W;x+=16)c.lineTo(x,70+i*19+34*Math.sin(x/140+i*.23)*Math.sin(i*.16));c.stroke()}
 c.fillStyle='#ffffff';c.textAlign='left';c.font='178px D';c.fillText('AFTER HOURS',46,300,930)
 c.font='46px B';c.fillText('NIGHTJAR    /    LONDON    W1',54,380,860)
})
const posters=[['TATE ROAD','#c5492f','#ffd9b0'],['MIDNIGHT','#14506f','#8fe0e6'],['SOHO','#0f5a4b','#ff9b52'],['MAYA','#273b59','#e9d7b2'],['LATE SHOW','#5b2430','#ffb45c'],['CARNABY','#1d5d8c','#ffe7bd']]
function poster(p,x,y,z,w,h,n,yaw=0){
 const [name,back,ink]=posters[(n+60)%posters.length]
 const map=picture('p'+name,256,384,(c,W,H)=>{
   c.fillStyle=back;c.fillRect(0,0,W,H);c.strokeStyle=ink;c.lineWidth=3
   for(let i=0;i<14;i++){c.beginPath();c.arc(W/2+34*Math.cos(i*.45),215+34*Math.sin(i*.45),64,0,7);c.stroke()}
   c.fillStyle=ink;c.textAlign='center';c.font='54px D';c.fillText(name,W/2,74,W-30);c.font='19px B';c.fillText('LONDON  W1',W/2,H-22);c.strokeRect(8,8,W-16,H-16)
 })
 const q=at(p,x,z,yaw,y)
 box(q,0,0,-.03,w+.1,h+.1,.05,iron);print(q,0,0,.002,w,h,map)
}
const jack=()=>picture('jack',240,140,(c,W,H)=>{
 c.fillStyle='#1b2f6e';c.fillRect(0,0,W,H)
 for(const [k,t] of [['#ffffff',28],['#c8202f',11]]){c.strokeStyle=k;c.lineWidth=t;c.beginPath();c.moveTo(0,0);c.lineTo(W,H);c.moveTo(W,0);c.lineTo(0,H);c.stroke()}
 for(const [k,t] of [['#ffffff',46],['#c8202f',27]]){c.fillStyle=k;c.fillRect(W/2-t/2,0,t,H);c.fillRect(0,H/2-t/2,W,t)}
})
function flag(p,x,y,s){
 rail(p,[x,y,.1],[x,y+1.1,1.9],.05,brass)
 const o=new T.Mesh(new T.PlaneGeometry(1.75,1.02),new T.MeshBasicMaterial({map:jack(),side:T.DoubleSide}))
 o.position.set(x,y+.36,1.05);o.rotation.set(0,pi/2,-.5*s,'YXZ');p.add(o)
}
function billboard(p,x,y,z,w,h,map){
 box(p,x,y,z-.2,w+.4,h+.4,.34,iron);print(p,x,y,z,w,h,map)
 for(const s of signs)rail(p,[x+s*w*.34,y+h*.5,z-.1],[x+s*w*.34,y+h*.5+.5,z+.8],.05,iron)
 box(p,x,y+h*.5+.45,z+.8,w*.8,.09,.16,lit)
}

// ---- Buildings ------------------------------------------------------------
// Portland stone or brick, facing local +z. One storey is 3.4 metres.
function facade(p,w,h,seed,{bays=4,arches=true,deep=9,style=seed%4}={}){
 const red=style===3,wall=red?masonry(brick,0xf0a08a):[stone,0xded0b2,0xd6cbb8][style]
 const floors=Math.max(1,Math.round((h-1.2)/3.4)),step=(h-1)/floors,span=w/bays
 box(p,0,h/2,-deep/2,w,h,deep,wall)
 for(let i=0;i<=bays;i++)if(!red||i%bays===0)box(p,(i/bays-.5)*w*.985,h/2,.05,.34,h,.16,red?0xd8c6a4:shade)
 for(let f=0;f<floors;f++){
   const y=step*(f+.5)+.2
   box(p,0,step*f+.1,.12,w,.2,.42,red?0xdcc9a6:stone)
   for(let i=0;i<bays;i++){
     const x=(i-(bays-1)/2)*span,on=(i*7+f*5+seed*3)%5<2,ww=span*.43,hh=step*.6
     box(p,x,y,.05,ww+.32,hh+.3,.14,red?0xe4d6b8:0xf3ead6)
     box(p,x,y,.13,ww,hh,.05,on?glowing[(i*3+f+seed)%3]:(i+f+seed)%3?dim:0x4b6272)
     box(p,x,y,.17,.06,hh,.05,0xe8e2d2);for(const k of [-.18,.2])box(p,x,y+hh*k,.17,ww,.05,.05,0xe8e2d2)
     box(p,x,y-hh/2-.16,.2,ww+.5,.12,.34,0xf3ead6)
     if(f===0&&arches){
       // A round head over each first-floor window and an iron balcony.
       const arch=cyl(p,x,y+hh/2,.05,ww+.32,.14,ww+.32,0xf3ead6);arch.rotation.x=pi/2
       const pane=cyl(p,x,y+hh/2,.11,ww,.06,ww,on?lit:dim);pane.rotation.x=pi/2
       box(p,x,y-hh/2-.2,.42,ww+.9,.13,.84,0xefe4ca)
       for(const u of [-.02,.7])box(p,x,y-hh/2+u,.8,ww+.86,.05,.05,iron)
       for(let k=-4;k<=4;k++)box(p,x+k*(ww+.8)/8.4,y-hh/2+.32,.8,.035,.7,.035,iron)
     }else if(f&&!red)box(p,x,y+hh/2+.22,.2,ww+.55,.1,.3,stone)
   }
 }
 box(p,0,h-.2,.2,w+.1,.42,.66,stone);box(p,0,h+.2,0,w,.5,.4,shade)
 // Mansard roof with dormers and chimneys.
 box(p,0,h+1.3,-1.6,w-.2,2.4,.3,slate).rotation.x=-.42;box(p,0,h+2.3,-deep/2-.6,w-.2,.3,deep-3.4,slate)
 for(let i=0;i<bays;i+=2){
   const x=(i-(bays-1)/2)*span
   box(p,x,h+1.3,-.95,1.3,1.6,1,0xd9cdb1);box(p,x,h+1.3,-.43,.9,1.1,.06,(i+seed)%3?dim:lit)
 }
 for(const s of signs)stack(p,s*w*.4,-deep*.5,h+1.9,1.2,1.7,2.1)
 downpipe(p,w/2-.24,0,.18,h)
}
function stack(p,x,z,y,w,d,h){
 box(p,x,y+h/2,z,w,h,d,masonry(brick,clay));box(p,x,y+h-.05,z,w+.16,.2,d+.16,0xcdb893);box(p,x,y+h*.72,z,w+.08,.1,d+.08,0xcdb893)
 const n=Math.max(2,Math.round(d/.62))
 for(let i=0;i<n;i++)cyl(p,x,y+h+.3,z+(i-(n-1)/2)*d/n,.32,.55,.32,0xa9583a)
}
const trades=[['ALBA','FIORENTINA  /  TRATTORIA',0x7c2437],['CAVENDISH','WATCHES & FINE JEWELLERY',0x1e2732],['THE ROYAL ARCADE','MASTER SHOEMAKERS',0x14463c],
 ['No. 12','TAILORS',0x6b1e26],['BELL & CO','ART DEALERS',0x2d3a2f],['FOLEY MEWS','FLOWERS  /  WINE',0x213b56],['HART & SONS','STATIONERS',0x4d2c1d],['LUMEN','LIGHTING',0x222a35]]
const interior=k=>{const n=(k%4+4)%4;return picture('shop'+n%4,384,256,(c,W,H)=>{
 let seed=7919+n%4*431
 const rand=()=>(seed=seed*16807%2147483647)/2147483647,warm=['#e7b878','#e9c48e','#dcb381','#efc99a'][n%4]
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#fff0cd');g.addColorStop(.3,warm);g.addColorStop(1,'#7a4b2c');c.fillStyle=g;c.fillRect(0,0,W,H)
 for(let row=0;row<4;row++){
   const y=62+row*45;c.fillStyle='#5a3420';c.fillRect(0,y+30,W,5);c.fillStyle='#00000026';c.fillRect(0,y+35,W,9)
   for(let x=6;x<W-14;){const w=7+rand()*17,h=11+rand()*18;c.fillStyle=['#8d3b2f','#2f5668','#d9a24b','#516b41','#efe2c4','#6b3550','#23313f'][Math.floor(rand()*7)];c.fillRect(x,y+30-h,w,h);x+=w+2+rand()*7}
 }
 for(let i=0;i<4;i++){const x=48+i*96,q=c.createRadialGradient(x,30,2,x,30,60);q.addColorStop(0,'#ffffff');q.addColorStop(.25,'#fff2cfb0');q.addColorStop(1,'#fff2cf00');c.fillStyle=q;c.fillRect(x-60,0,120,96);c.fillStyle='#4a2d1c';c.fillRect(x-1,0,2,22)}
 c.fillStyle='#1d1a1c';for(let i=0;i<2;i++){const x=70+rand()*230;c.beginPath();c.arc(x,128,12,0,7);c.fill();c.fillRect(x-17,140,34,90)}
})}
// A shopfront with lit windows, a fascia and, on alternate units, an awning.
function store(p,w,h,n,glass=true){
 const [name,line,c]=trades[(n+80)%trades.length],bays=Math.max(1,Math.round(w/3.1)),span=w/bays,top=h-1.35
 box(p,0,h/2,-.16,w,h,.3,c);box(p,0,h-.62,.1,w-.2,.92,.24,c);box(p,0,h-.1,.16,w,.16,.5,brass);box(p,0,h-1.16,.16,w,.1,.4,brass)
 sign(p,0,h-.56,.232,Math.min(w-.6,8),.56,name,hex(c),'#ffe2ad');sign(p,0,h-.94,.232,Math.min(w-.8,5),.2,line,hex(c),'#f0dcb8')
 for(let i=0;i<bays;i++){
   const x=(i-(bays-1)/2)*span,door=i===Math.floor(bays/2)
   for(const s of signs)box(p,x+s*(span/2-.09),top/2,.06,.18,top,.26,c)
   box(p,x,door?top/2:top/2+.3,.02,span-.42,door?top-.1:top-.7,.06,0x3a2a20)
   print(p,x,door?top/2:top/2+.3,.056,span-.46,door?top-.16:top-.76,interior(n+i))
   if(door){box(p,x,1.15,.07,1.15,2.3,.06,0x2a333c);box(p,x+.42,1.15,.13,.05,.4,.06,brass)}
   if(glass&&!door)glazing(p,x,top/2+.3,.17,span-.42,top-.7)
   else box(p,x,top*.62,.1,span-.42,.06,.06,brass)
 }
 if(n%2===0)for(let i=0;i<Math.round(w/.55);i++)box(p,(i+.5-Math.round(w/.55)/2)*.55,top+.02,.78,.55,.06,1.34,i%2?0xf2e6cf:c).rotation.x=.42
 for(const s of signs){box(p,s*(w/2-.2),2.5,.34,.24,.42,.24,iron);box(p,s*(w/2-.2),2.5,.34,.18,.3,.26,lit)}
}
// Far towers beyond the rooftops, with a printed grid of lit offices.
function skyline(p,y=0){
 const windows=picture('towers',256,512,(c,W,H)=>{
   c.fillStyle='#24364a';c.fillRect(0,0,W,H)
   for(let i=0;i<16;i++)for(let j=0;j<40;j++){c.fillStyle=(i*13+j*7)%5<2?'#ffe3ad':(i+j)%3?'#3d566e':'#5a7a94';c.fillRect(i*16+2,j*12.8+2,12,9)}
 }),face=new T.MeshLambertMaterial({map:windows})
 const tower=(x,z,w,h,top)=>box(p,x,y+h/2,z,1,1,1,face,new T.CylinderGeometry(w*top,w,h,14,1))
 for(const s of signs){
   tower(-14*s,s*104,8,54,.05);tower(9*s,s*108,8,38,.38);tower(29*s,s*101,9,44,1.18);tower(-36*s,s*98,8,31,.95);tower(46*s,s*94,7,27,.9)
 }
}
function strings(p,a,b,dip){
 const n=Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/1.05),point=u=>a.map((v,i)=>v+(b[i]-v)*u-(i===1?dip*4*u*(1-u):0))
 cable(p,[0,.25,.5,.75,1].map(point),.018,iron)
 for(let i=1;i<n;i++){const q=point(i/n);box(p,q[0],q[1]-.12,q[2],.13,.16,.13,lit,bulb)}
}

// ---- Street furniture -----------------------------------------------------
const petals=[0xc8313a,0xe58a92,0xd8543f,0xf0c4b0]
function garden(p,x,z,y,w,d,h,s,red=0xb3a58c){
 box(p,x,y+h*.45,z,w-.06,h*.9,d-.06,plank)
 for(let i=0;i<5;i++)box(p,x,y+.1+i*h*.17,z,w,h*.13,d,i%2?0x9a5a3b:plank)
 box(p,x,y+h-.06,z,w+.08,.13,d+.08,red);box(p,x,y+h,z,w-.22,.04,d-.22,0x33271d)
 const q=at(p,x,z,d>w?pi/2:0,y+h),long=Math.max(w,d),deep=Math.min(w,d)
 for(const k of signs)flowerBox(q,0,-.04,k*(deep*.5-.25),long-.24,k>0?0:pi)
 for(let i=0;i<Math.round(w*d*9);i++){
   const a=((i*.618)%1-.5)*(long-.3),b=((i*.382+.13)%1-.5)*(deep-.3),k=.2+.26*((i*.271)%1)
   box(q,a,k*.5,b,.025,k,.025,0x3f6a35)
   box(q,a,k,b,.105,.085,.105,petals[i%4],bulb)
 }
 if(s){
   const q=at(p,x,z,0,y+h*.5-.5);cyl(q,0,1.7,0,.24,3.4,.24,0x5c4632);tree(q,0,0,.62+s*.4)
 }
}
function lamp(p,x,z,y,h){
 cyl(p,x,y+h/2,z,.12,h,.12,iron);cyl(p,x,y+.45,z,.3,.9,.3,iron);cyl(p,x,y+.92,z,.36,.08,.36,brass);cyl(p,x,y+h-.9,z,.2,.1,.2,brass)
 for(const s of signs){
   rail(p,[x,y+h-.5,z],[x+s*.75,y+h-.2,z],.05,iron);box(p,x+s*.8,y+h-.62,z,.3,.5,.3,lit)
   for(const k of [-.3,.28])box(p,x+s*.8,y+h-.62+k,z,.38,.07,.38,iron)
   box(p,x+s*.8,y+h-.24,z,.2,.12,.2,iron)
 }
}
function signal(p,x,z,s){
 const q=at(p,x,z,s>0?pi:0)
 cyl(q,0,2.3,0,.13,4.6,.13,iron);cyl(q,0,.4,0,.26,.8,.26,0xd9a43b)
 for(const f of [0,pi/2]){
   const g=at(q,0,0,f,3.7);box(g,0,0,.2,.42,1.24,.24,iron)
   for(let i=0;i<3;i++){cyl(g,0,.38-i*.38,.33,.26,.05,.26,i===(f?0:2)?new T.MeshBasicMaterial({color:f?0xff4a36:0x4dffb0}):0x242b2f).rotation.x=pi/2;box(g,0,.52-i*.38,.38,.3,.04,.16,iron)}
 }
}
function phonebox(p,x,z,s){
 const q=at(p,x,z,-s*pi/2),red=0xb81f26
 box(q,0,.1,0,1.05,.2,1.05,0x2a2a2c);box(q,0,2.36,0,1.06,.3,1.06,red);box(q,0,2.55,0,.9,.16,.9,red)
 for(let i=0;i<4;i++){
   const f=at(q,0,0,i*pi/2)
   for(const k of signs)box(f,k*.46,1.2,.46,.12,2.1,.12,red)
   box(f,0,.42,.5,.8,.4,.06,red);sign(f,0,2.36,.545,.9,.2,'TELEPHONE','#f5efe0','#1b1b1d')
   for(let j=0;j<6;j++)box(f,0,.72+j*.26,.5,.8,.035,.05,red)
   for(const k of [-.14,.14])box(f,k,1.38,.5,.035,1.5,.05,red)
   glazing(f,0,1.38,.53,.8,1.5)
 }
 box(q,0,1.4,0,.06,1.9,.7,0x1d2329);box(q,0,2.16,0,.7,.06,.7,lit)
}
function barrier(p,x,z,y,w,red){
 const c=red?0xc83a22:0xe9e7df,b=red?0xf3efe4:0xc83a22
 box(p,x,y+.3,z,w,.56,.52,c);box(p,x,y+.78,z,w,.46,.36,c);box(p,x,y+.82,z,w-.1,.16,.4,b)
 for(const s of signs){box(p,x+s*w*.32,y+.08,z,.26,.15,.54,iron);box(p,x+s*w*.34,y+1.1,z,.12,.14,.12,lit);for(let i=0;i<4;i++)box(p,x+(i-1.5)*w*.22,y+.34,z+s*.262,.06,.34,.03,b)}
}
// Hoarding round a lift of scaffolding, as on half the streets in the W1s.
function worksite(p,x,z,y,w,d,h){
 box(p,x,y+h*.42,z,w-.12,h*.84,d-.12,0x23506a);box(p,x,y+h*.92,z,w,h*.16,d,0x7a5233)
 for(const s of signs){
   for(let i=0;i<Math.round(w/.5);i++)box(p,x+(i+.5-Math.round(w/.5)/2)*.5,y+.4,z+s*d/2,.5,.42,.05,i%2?0xf0ebdf:0xc64a22)
   for(let i=0;i<Math.round(d/.5);i++)box(p,x+s*w/2,y+.4,z+(i+.5-Math.round(d/.5)/2)*.5,.05,.42,.5,i%2?0xf0ebdf:0xc64a22)
   sign(p,x,y+1.42,z+s*(d/2+.02),Math.min(w-.3,2.6),.5,'DIVERSION   →','#f0b52c','#1b1b1b',s>0?0:pi)
   sign(p,x+s*(w/2+.02),y+1.42,z,Math.min(d-.3,3),.5,'DIVERSION   →','#f0b52c','#1b1b1b',s*pi/2)
   for(const k of signs){box(p,x+s*(w/2-.1),y+h+1.1,z+k*(d/2-.1),.06,2.3,.06,steel);box(p,x+s*(w/2-.15),y+h+.1,z+k*(d/2-.15),.14,.2,.14,lit)}
   for(const u of [1,2.1]){box(p,x,y+h+u,z+s*(d/2-.1),w,.05,.05,steel);box(p,x+s*(w/2-.1),y+h+u,z,.05,.05,d,steel)}
   rail(p,[x-w/2,y+h,z+s*(d/2-.1)],[x+w/2,y+h+2.1,z+s*(d/2-.1)],.045,steel)
 }
 for(let i=-2;i<=2;i++)box(p,x,y+h+1.04,z+i*d*.19,w,.06,d*.17,0x9f8463)
}
function kiosk(p,x,z,w,d,h,n){
 const c=n?0x1d3a36:0x472029
 box(p,x,h*.48,z,w-.1,h*.94,d-.1,c)
 for(const s of signs){
   const f=at(p,x,z+s*d/2,s>0?0:pi),g=at(p,x+s*w/2,z,s*pi/2)
   sign(f,0,2.02,.03,w-.2,.52,n?'LAST BOOKS':'ELECTRIC STUDIO',hex(c),'#ffd79a');sign(f,0,1.66,.03,2.4,.2,n?'SECOND-HAND  •  RARE':'RECORDS  •  PRINT  •  UPSTAIRS',hex(c),'#e9d7b2')
   for(let i=-1;i<=1;i++)poster(f,i*w*.31,.86,.03,w*.24,1.26,i+3*n+1);for(const i of signs)poster(g,i*.78,1.2,.03,1.2,1.7,i+4+n)
   box(f,0,.12,.06,w,.1,.08,brass)
 }
 box(p,x,h-.1,z,w+.16,.14,d+.18,iron);box(p,x,h-.2,z,w+.1,.05,d+.12,lit)
 for(let i=0;i<6;i++)box(p,x,h+.03+i*.065,z,w+.2-i*.3,.075,d+.2-i*.3,c)
}
function shelter(p,x,z){
 box(p,x,2.89,z,1.62,.14,2.5,iron);box(p,x,2.8,z,.14,.05,2.4,lit)
 for(const s of signs)box(p,x,1.4,z+s*1.21,.1,2.8,.1,iron)
 for(const s of signs)glazing(p,x+s*.02,1.5,z,2.3,2.2,s*pi/2)
}
const bodies={porter:0,relay:1,swiftbox:1}
// Three solid blocks for each vehicle: bonnet, cabin and boot.
function vehicle(p,[model,x,z,y,yaw,colour],n,solid){
 const turn=yaw*pi/180,q=at(p,x,z,turn,y),kind=bodies[model]
 let w=1.92,l=4.6,blocks=[[-.5,-.26,1.02],[-.26,.26,1.44],[.26,.5,1]]
 if(kind===undefined){
   const v=at(q,0,0),height=parked(v,n)
   w=v.userData.vehicle.width;l=v.userData.vehicle.length
   blocks=[[-.5,-.27,v.userData.vehicle.waist],[-.27,.24,height],[.24,.5,v.userData.vehicle.waist]]
 }else{
   // A panel van, or a box lorry with a separate cab.
   const lorry=!kind;w=lorry?2.3:2;l=lorry?7.2:5.4
   const front=l/2,back=lorry?front-1.75:front-1.25,h=lorry?3.05:2.3,box1=lorry?0x20272d:colour
   round(q,0,lorry?1.3:1.2,front-(front-back)/2,w-.1,lorry?2:1.7,front-back,colour,.14)
   if(!lorry)round(q,0,1,front-.35,w-.12,.75,.8,colour,.12)
   box(q,0,(h+.5)/2,(back-l/2)/2,w,h-.5,back+l/2,box1);box(q,0,.52,0,w-.3,.2,l-.3,iron)
   if(lorry)for(const s of signs)for(let i=0;i<14;i++)box(q,s*w/2,1.75,back-.3-i*.38,.04,2.4,.06,0x3b444c)
   else for(const s of signs){box(q,s*(w/2+.005),1.45,back-1.1,.02,.6,1.5,0x24313d);box(q,s*(w/2+.01),1.02,-.6,.02,.06,3,steel)}
   box(q,0,1.62,front-.05-(lorry?0:.55),w-.36,.62,.08,0x28394a).rotation.x=lorry?0:-.5
   for(const s of signs){
     box(q,s*(w/2-.02),1.66,back+.6,.05,.55,.8,0x28394a);box(q,s*(w/2+.16),1.6,back+1.05,.2,.34,.12,iron)
     box(q,s*(w/2-.3),.86,front+.02,.34,.2,.06,lit);box(q,s*(w/2-.2),.8,-l/2-.02,.2,.3,.05,new T.MeshBasicMaterial({color:0xe23328}))
     for(const u of [.33,-.3]){const r=lorry?.46:.36;cyl(q,s*(w/2-.1),r,u*l,2*r,.26,2*r,0x14171b).rotation.z=pi/2;cyl(q,s*(w/2+.03),r,u*l,r,.05,r,steel).rotation.z=pi/2}
   }
   blocks=[[-.5,(back)/l,h],[(back)/l,.5,lorry?2.35:1.75]]
 }
 if(!solid)return
 const across=Math.abs(Math.sin(turn))>.5
 for(const [a,b,h] of blocks){
   const mid=(a+b)/2*l,long=(b-a)*l
   blockers.push({x:x+mid*Math.sin(turn),z:z+mid*Math.cos(turn),w:across?long:w-.12,d:across?w-.12:long,h:y+h})
 }
}
// The loose cover: planters, flight cases, a hedge, crates and bins.
function loose(p,kind,x,z,turn,y){
 const q=at(p,x,z,-turn*pi/2,y),n=Math.round(x+z)
 const solid=(u,w,d,h)=>{
   const a=turn*pi/2,odd=turn%2
   blockers.push({x:x+u*Math.cos(a),z:z+u*Math.sin(a),w:odd?d:w,d:odd?w:d,h:y+h})
 }
 if(kind==='planter'){garden(q,0,0,0,3.21,1.18,1.1,0);solid(0,3.21,1.18,1.29)}
 else if(kind==='screen'){
   garden(q,0,0,0,3.58,1.11,.75,0)
   for(let i=0;i<190;i++)box(q,((i*.618)%1-.5)*3.35,.84+((i*.37)%1)*1.02,((i*.29)%1-.5)*.86,.27,.24,.27,[0x3d6632,0x527a3c,0x2e5230][i%3],bulb)
   solid(0,3.58,1.11,1.93)
 }else if(kind==='cases'){
   const c=(u,h,w)=>{
     box(q,u,h+.42,0,w,.8,.88,0x15181c);for(const s of signs){for(const k of signs)box(q,u+s*(w/2-.02),h+.42,k*.43,.07,.86,.07,steel);for(const v of [.04,.8])box(q,u,h+v,s*.44,w,.06,.04,steel);box(q,u,h+.42,s*.45,w,.05,.03,steel);sign(q,u,h+.24,s*.455,.62,.16,'KEEP LOCKED','#e8e4d8','#15181c',s>0?0:pi)}
     for(const s of signs)for(const k of signs)cyl(q,u+s*w*.38,h-.02,k*.32,.12,.09,.12,0x2a2a2c)
   }
   c(-.64,.08,1.26);c(-.64,.98,1.26);c(.64,.08,1.24);solid(-.64,1.26,.89,1.87);solid(.64,1.25,.89,.93)
 }else if(kind==='boxes'){
   const c=(u,h)=>{for(let i=0;i<3;i++)for(const s of signs){box(q,u,h+.09+i*.15,s*.38,.94,.12,.04,0xb07a45);box(q,u+s*.46,h+.09+i*.15,0,.04,.12,.78,0xa06c3b)}box(q,u,h+.2,0,.86,.36,.7,0x4a2f1d);for(let i=0;i<9;i++)box(q,u+(i%3-1)*.27,h+.43,(Math.floor(i/3)-1)*.22,.2,.17,.2,n%2?0xd06a2c:0x7a9a3a,bulb)}
   for(let i=0;i<4;i++)c(-.48,i*.44);for(let i=0;i<2;i++)c(.51,i*.44);solid(-.48,.96,.81,1.76);solid(.51,.98,.81,1.06)
 }else{
   for(const s of signs){
     const c=s>0?0x24523f:0x24405c
     box(q,s*.72,.72,0,1.3,1.06,.94,c);box(q,s*.72,1.32,-.04,1.36,.13,1.04,c).rotation.x=.1;box(q,s*.72,.98,.49,1.3,.07,.05,iron)
     sign(q,s*.72,.72,.475,.8,.24,s>0?'GLASS':'PAPER',hex(c),'#f2f0e6')
     for(const k of signs)for(const v of signs)cyl(q,s*.72+k*.5,.1,v*.36,.2,.1,.2,0x15181b).rotation.z=pi/2
     solid(s*.72,1.38,1,1.42)
   }
 }
}
function solids(place,venue){
 // The scenery above may have placed blocks of its own. Use the level's.
 for(const [x,z,w,d,h] of place.walls)blockers.push({x,z,w,d,h})
 return cover[venue-REGENT]
}
function lights(stage,place){for(const [x,y,z,r,c] of place.lamps)fixture(stage,x,y,z,Math.min(12,r),c,y>6?.4:.85)}

// ---- Regent Quarter -------------------------------------------------------
export function regent(stage,_,venue=REGENT){
 const place=places[0],first=blockers.length
 daylight(stage);stage.fog=new T.FogExp2(0xa9b4c0,.0085)
 const root=at(stage,0,0)
 box(root,0,-.1,0,18.52,.2,150,masonry(asphalt,0xd9dde0))
 for(const s of signs){
   box(root,s*16.7,-.085,0,14.8,.2,112,masonry(flags,0xeae0cf));box(root,s*20.2,.018,0,7.6,.012,110,masonry(slab,s<0?0xe6d9c2:0xd9d4cc))
   for(let j=-55;j<56;j+=2)box(root,s*9.3,.02,j,.3,.05,1.96,0xd8cdb8)
   for(const x of [8.72,8.94])box(root,s*x,.006,0,.1,.011,112,0xe0b440)
   for(let j=-8;j<=8;j++)if(![-5,0,5].includes(j))box(root,s*4.3,.006,j*6.4,.11,.011,2,0xe8e2d2)
   for(const x of [15.52,16.65,23.48])if(s<0)box(root,-x,.028,0,.06,.012,110,brass)
   box(root,s*16.7,-.2,s*62,60,.38,12,masonry(flags,0xcfc7ba))
 }
 for(let j=-8;j<=8;j++)if(![-5,0,5].includes(j))box(root,0,.006,j*6.4,.13,.011,3.6,0xe8e2d2)
 for(const z of [-31.97,0,31.89]){
   for(let k=0;k<18;k++)box(root,(k-8.5)*.956,.008,z,.51,.012,3.2,0xe8e1cf)
   for(const s of signs)for(let i=0;i<9;i++)box(root,s*10.1,.024,z+(i-4)*.36,.9,.02,.2,0xb98343)
 }
 // The west side stands over a colonnade. The east side has two deep blocks
 // with an open forecourt between them for the Crown & Finch.
 for(let i=0;i<8;i++){
   const z=(i-3.5)*14,h=[18.4,21.2,20.4,23.8,22.6,20,18.6,16.9][i],mid=Math.abs(z)<14
   facade(at(root,-15.87,z,pi/2,5.47),14.03,h-2,i,{style:[1,0,0,2,2,0,0,1][i]})
   store(at(root,-24.2,z,pi/2),14,5.1,[3,5,6,1,2,0,7,4][i],i%2===0)
   if(!mid){
     facade(at(root,19.22,z,-pi/2,5.47),14.03,h-1.6,i+9,{style:[0,2,3,0,0,1,3,0][i]})
     store(at(root,24.2,z,-pi/2),14,5.2,[1,4,5,0,0,2,3,6][i],i%2===1)
   }
 }
 box(root,-19.9,5.32,0,9.2,.34,111,0xf0e6cf);box(root,-15.5,5.14,0,.1,.06,110,lit)
 for(const s of signs)box(root,21.5,5.38,s*35,5.2,.34,42,0xe6d8bb)
 for(let i=0;i<8;i++){const z=-47.7+i*12.72;cyl(root,-18.04,4.83,z,.04,.7,.04,iron);cyl(root,-18.04,4.52,z,.8,.16,.8,brass);orb(root,-18.04,4.42,z,.4,.26,.4,lit)}
 billboard(at(root,-15.87,-7,pi/2),0,14.2,1.2,14.5,7.2,watch());billboard(at(root,19.22,28,-pi/2),0,13.4,1.1,11.6,5.8,hours())
 for(const s of signs)for(let i=0;i<4;i++)flag(at(root,s<0?-15.6:18.9,(i*2-3)*13.6+s*3,-s*pi/2),0,9.2,s)
 for(const [i,z] of [-44.5,-32.4,-19.1,-6.8,6.8,19.5,31.7,44.5].entries())strings(root,[-15.4,8.6+i%2*1.4,z],[Math.abs(z)>14?18.9:23.9,9.4,z+.3],1.2)
 for(const [kind,x,z,w,d,h,s] of place.parts){
   if(kind==='pier'){
     const top=x<0?5.16:5.22,q=at(root,x,z)
     box(q,0,.15,0,w,.3,d,shade);box(q,0,.36,0,w-.1,.12,d-.1,stone);cyl(q,0,top/2,0,.58,top,.58,stone)
     for(const [y,r] of [[top-.55,.7],[top-.36,.78]])cyl(q,0,y,0,r,.12,r,stone);box(q,0,top-.14,0,w,.28,d,stone)
     if(s%3===0){box(q,.36,3.2,0,.24,.4,.24,iron);box(q,.37,3.2,0,.26,.28,.2,lit)}
   }else if(kind==='shop'){
     const face=x<0?1:-1
     box(root,x,h/2,z,w-.1,h,d-.1,shade)
     store(at(root,x+face*w/2,z,face*pi/2),d,5.1,Math.round(x+z)+4)
     for(const k of signs)store(at(root,x,z+k*d/2,k>0?0:pi),w,5.1,Math.round(z)+k+8,false)
   }else if(kind==='island')kiosk(root,x,z,w,d,h,s)
   else if(kind==='barrier')barrier(root,x,z,0,w,s)
   else if(kind==='signal')signal(root,x,z,s)
   else if(kind==='redbox')phonebox(root,x,z,s)
   else if(kind==='worksite')worksite(root,x,z,0,w,d,h)
   else if(kind==='lamp')lamp(root,x,z,0,h-.4)
   else if(kind==='garden')garden(root,x,z,0,w,d,h,s)
 }
 for(const [x,z] of place.glass)shelter(root,x,z)
 for(const [x,z] of place.tables)bistro(root,x,z,Math.sign(-x))
 for(const [x,z] of place.pots)pot(root,x,z,0)
 // Each end is closed with works barriers, a fence and the next street.
 for(const s of signs){
   for(const k of signs){
     for(let j=0;j<4;j++)barrier(root,k*(5.4+j*1.95),s*55.6,0,1.88,j%2)
     facade(at(root,k*14.05,s*72.8,s>0?pi:0),28,24+k*3,k+5,{bays:8,style:(k+s+2)%3})
     facade(at(root,k*13.6,s*60.2,s>0?pi:0,0),11,22+k,k+s+8,{bays:3,style:3})
   }
   billboard(at(root,s*13,s*59.9,s>0?pi:0),0,13,.6,9,4.5,s>0?hours():watch())
 }
 skyline(root);scatter(root)
 blockers.length=first
 for(const [i,c] of place.cars.entries())vehicle(root,c,i*3+1,true)
 for(const [k,x,z,t] of solids(place,venue))loose(root,k,x,z,t,0)
 for(const [x,z] of place.pots)blockers.push({x,z,w:.62,d:.62,h:1.3})
 lights(stage,place)
 finish(stage,root,()=>{})
}
function pot(p,x,z,y){
 cyl(p,x,y+.36,z,.72,.72,.72,0x8f4a30);cyl(p,x,y+.7,z,.8,.1,.8,0xa65a3a)
 for(let i=0;i<44;i++)box(p,x+.36*Math.sqrt((i*.37)%1)*Math.cos(i*2.4),y+1.06+.4*Math.sin(i*1.7),z+.36*Math.sqrt((i*.37)%1)*Math.sin(i*2.4),.23,.21,.23,[0x46703a,0x5b8542,0x335c31][i%3],bulb)
}

// ---- Soho Roof Gardens ----------------------------------------------------
function unit(p,x,z,y,w,d,h){
 // Air handling plant with fans on top and louvres on every side.
 box(p,x,y+h/2,z,w,h,d,0x8c989c);box(p,x,y+.07,z,w+.12,.14,d+.12,iron);box(p,x,y+h,z,w+.06,.08,d+.06,steel)
 for(const s of signs){
   for(let i=0;i<8;i++){box(p,x,y+.36+i*(h-.6)/8,z+s*(d/2+.02),w*.82,.06,.05,0x55636a);box(p,x+s*(w/2+.02),y+.36+i*(h-.6)/8,z,.05,.06,d*.78,0x55636a)}
   cyl(p,x+s*w*.24,y+h+.08,z,Math.min(w*.4,d*.8),.12,Math.min(w*.4,d*.8),iron)
   for(let k=0;k<3;k++)box(p,x+s*w*.24,y+h+.15,z,Math.min(w*.36,d*.72),.03,.12,steel).rotation.y=k*pi/3
   sign(p,x,y+h*.86,z+s*(d/2+.05),.9,.16,'CAUTION','#e98a24','#1b1b1b',s>0?0:pi)
 }
}
function lifthouse(p,x,z,y,w,d,h,s){
 box(p,x,y+h/2,z,w,h,d,masonry(brick,clay));box(p,x,y+h,z,w+.3,.22,d+.3,0xd3c3a1);box(p,x,y+h+.16,z,w+.1,.14,d+.1,slate)
 for(const k of signs){
   poster(p,x+k*(w/2+.05),y+1.85,z-.95,1.35,2.1,k+s+3,k*pi/2)
   box(p,x+k*(w/2+.03),y+1.9,z+1.1,.08,1.35,1.5,iron);for(let i=0;i<8;i++)box(p,x+k*(w/2+.08),y+1.34+i*.16,z+1.1,.07,.05,1.36,steel).rotation.z=k*.5
   box(p,x,y+1.1,z+k*(d/2+.03),1.05,2.2,.08,k>0?0x2c4a52:0x6d2c24);box(p,x+1.1,y+2.3,z+k*(d/2+.12),.22,.3,.2,lit)
 }
 cyl(p,x+w*.25,y+h+.9,z-d*.2,.5,1.7,.5,0x39434c);cyl(p,x-w*.2,y+h+.8,z+d*.2,.07,1.4,.07,steel);dish(p,x-w*.2,y+h+1.6,z+d*.2,1.6,s)
}
function dish(p,x,y,z,r,s){
 const o=box(p,x,y,z,r,r*.34,r,0xd6dee0,new T.SphereGeometry(.5,14,6,0,pi*2,0,pi/2));o.rotation.set(-1,s*.7,0,'YXZ')
}
function attic(p,x,z,y,w,d,h){
 const wall=h-1.5
 box(p,x,y+wall/2,z,w,wall,d,masonry(brick,0xe9b49a));box(p,x,y+wall,z,w+.2,.2,d+.2,stone)
 const gable=new T.Shape();gable.moveTo(-w/2-.25,0);gable.lineTo(w/2+.25,0);gable.lineTo(0,1.5);gable.closePath()
 box(p,x,y+wall+.08,z-d/2-.2,1,1,1,0x59606a,new T.ExtrudeGeometry(gable,{depth:d+.4,bevelEnabled:false}))
 for(const s of signs)for(const k of [-.27,.27]){
   for(const [f,u] of [[at(p,x,z+s*d/2,s>0?0:pi,y),w],[at(p,x+s*w/2,z,s*pi/2,y),d]]){box(f,u*k,1.55,.03,u*.36,1.6,.1,stone);box(f,u*k,1.55,.09,u*.29,1.34,.05,k>0?lit:0x3a6a86);box(f,u*k,1.55,.13,.05,1.34,.05,stone);box(f,u*k,1.55,.13,u*.29,.05,.05,stone)}
 }
}
// A trellis of climbing peppers, in a pair of tall planters.
function trellis(p,x,z,y,w,d,h,s){
 for(const k of signs){
   garden(p,x,z+k*(d/2-.36),y,w,.72,.7,0);for(const u of [-.48,.48])box(p,x+u*w,y+h/2,z+k*(d/2-.36),.09,h,.09,plank)
   for(let i=0;i<4;i++)box(p,x,y+.95+i*(h-1)/3.2,z+k*(d/2-.36),w,.05,.05,plank)
   for(let i=0;i<Math.round(w*17);i++)box(p,x+((i*.618)%1-.5)*w*.94,y+.9+((i*.382)%1)*(h-1),z+k*(d/2-.36)+((i*.27)%1-.5)*.4,.34,.4,.3,(i+s)%7===0?0xc2372b:[0x5d7d34,0x46682f,0x758f3c][i%3],bulb)
 }
}
function flue(p,x,z,y,w,d,h){
 box(p,x,y+h/2,z,w,h,d,0x9aa5a8);for(let i=1;i<4;i++)box(p,x,y+h*i/4,z,w+.05,.06,d+.05,steel)
 cyl(p,x,y+h+1,z,.9,2.1,.9,0xaab4b6);cyl(p,x,y+h+2.1,z,1.2,.16,1.2,steel);cyl(p,x,y+h+2.5,z,1.3,.1,1.3,steel)
}
function crane(p,x,z,y,h,turn){
 const c=0xdc8a28,q=at(p,x,z,turn,y)
 for(const a of signs)for(const b of signs)box(q,a,h/2,b,.2,h,.2,c)
 for(let i=0;i<h/4;i++)for(const a of signs){rail(q,[a,i*4,-1],[a,i*4+4,1],.1,c);rail(q,[-1,i*4,a],[1,i*4+4,a],.1,c)}
 box(q,0,h+.4,0,3.4,1,3.4,c);box(q,1.5,h+1.9,0,1.4,2,2,0x3c4d58);box(q,0,h+2.6,-10.6,2.6,2.6,4.6,0xe6dcc6)
 for(const a of signs)box(q,a*.8,h+3,13,.16,.16,52,c);box(q,0,h+4.4,13,.16,.16,52,c)
 for(let i=0;i<20;i++)for(const a of signs)rail(q,[a*.8,h+3,-12+i*2.6],[0,h+4.4,-10.7+i*2.6],.09,c)
 rail(q,[0,h+4.4,-12],[0,h+10,0],.08,iron);rail(q,[0,h+10,0],[0,h+4.4,34],.08,iron);box(q,0,h-6,25,.05,18,.05,iron);box(q,0,h+10,0,.4,.4,.4,new T.MeshBasicMaterial({color:0xff4131}))
}
// One stretch of roof, level or sloping, laid across the given widths.
function surface(p,z1,z2,spans,mat,boards){
 const y1=roofHeight(z1),y2=roofHeight(z2),long=Math.hypot(z2-z1,y2-y1),tilt=-Math.atan2(y2-y1,z2-z1)
 for(const [a,b] of spans){
   const q=at(p,(a+b)/2,(z1+z2)/2,0,(y1+y2)/2);q.rotation.x=tilt
   box(q,0,-.16,0,b-a,.32,long,mat)
   if(boards)for(let i=0;i<Math.round(long/.42);i++)box(q,0,.008,(i+.5-Math.round(long/.42)/2)*.42,b-a,.02,.36,[0x54483f,0x4b4139,0x5e5147][i%3])
 }
}
export function soho(stage,_,venue=REGENT+1){
 const place=places[1],first=blockers.length
 daylight(stage);stage.fog=new T.FogExp2(0xa6b2c1,.0072)
 const root=at(stage,0,0),paving=masonry(slab,0xd8c3ac),tar=masonry(asphalt,0xaeb2b8)
 const slots=[[-24,-11.69],[-6.95,6.95],[11.69,24]]
 surface(root,-18,18,[[-24,24]],paving)
 for(const s of signs){
   surface(root,s>0?40:-56,s>0?56:-40,[[-24,24]],tar);surface(root,s>0?26:-32,s>0?32:-26,[[-24,24]],paving)
   for(const [a,b] of [[32,40],[18,26]]){
     surface(root,s>0?a:-b,s>0?b:-a,slots,0x4a4038,true)
     // The openings between the ramps drop into the light wells below.
     for(const k of signs){
       const x=k*9.32,z=s*(a+b)/2,low=Math.min(roofHeight(a),roofHeight(b)),q=at(root,x,z)
       box(q,0,low-3.6,0,4.74,.1,b-a,0x11161c)
       for(const u of signs){box(q,u*2.42,low-1.5,0,.12,4.2,b-a,masonry(brick,0x8c6a5a));box(q,0,low-1.6,u*(b-a)/2,4.8,4,.12,masonry(brick,0x7c5e50));box(q,u*1.2,low-2.7,0,.7,.08,1.6,lit)}
       for(const u of signs){
         const y1=roofHeight(s*a),y2=roofHeight(s*b),slope=(t,h)=>[u*2.44,(s>0?y1+(y2-y1)*t:y2+(y1-y2)*t)+h,(t-.5)*(b-a)]
         for(const h of [.62,1.1])rail(q,slope(0,h),slope(1,h),h>1?.09:.05,0xe0a63a)
         rail(q,slope(0,.3),slope(1,.3),.04,iron)
         for(let i=0;i<=5;i++){const v=slope(i/5,0);box(q,v[0],v[1]+.55,v[2],.07,1.1,.07,0xe0a63a)}
         const h=roofHeight(z+u*(b-a)/2);box(q,0,h+.5,u*(b-a)/2,4.86,1,.08,0x1d2b36);box(q,0,h+1.08,u*(b-a)/2,4.9,.09,.09,0xe0a63a)
         for(const v of signs)box(q,v*2.4,h+1.24,u*(b-a)/2,.2,.2,.2,lit)
       }
     }
     for(const x of [-23.8,23.8])for(let i=0;i<5;i++)box(root,x,roofHeight(s*(a+(i+.5)*1.6))+.09,s*(a+(i+.5)*1.6),.08,.06,.3,lit)
   }
   // Parapets, the outer rail and the drop to the street behind them.
   for(let j=-14;j<14;j++){
     const z=(j+.5)*4,y=roofHeight(z)
     if(s>0&&Math.abs(z)<14)continue
     box(root,s*24.1,y+.28,z,.36,.6,4.02,masonry(brick,clay));box(root,s*24.1,y+.6,z,.46,.1,4.04,stone)
     for(const h of [.86,1.16])box(root,s*24.1,y+h,z,.06,.06,4,iron);box(root,s*24.1,y+.88,z,.07,.6,.07,iron)
     box(root,s*24.35,y/2-6.2,z,.3,y+11.8,4,masonry(brick,0xe2a78f))
   }
   for(let j=-6;j<6;j++){
     const x=(j+.5)*4;box(root,x,.28,s*56.1,4.02,.6,.36,masonry(brick,clay));for(const h of [.86,1.16])box(root,x,h,s*56.1,4,.06,.06,iron);box(root,x,.88,s*56.1,.07,.6,.07,iron)
   }
   // The streets far below, with terraces and shops on the opposite side.
   box(root,s*31.3,-12.04,0,11.2,.2,150,masonry(asphalt,0xbfc4c9));box(root,s*38.6,-11.9,0,4,.2,150,masonry(flags))
   box(root,s*25.4,-11.9,0,1.9,.2,150,masonry(flags))
   for(let j=-10;j<=10;j++)box(root,s*31.3,-11.93,j*7,.14,.02,3,0xe8e2d2)
   for(let i=0;i<9;i++){
     const z=(i-4)*14.4,h=[17.4,21,16.6,19.4,12.2,18.2,22.6,16.8,20.2][i]
     store(at(root,s*40.2,z,-s*pi/2,-11.9),14.2,4.4,i+4*s+4,false)
     facade(at(root,s*40.6,z,-s*pi/2,-7.5),14.3,h-4,i+s+3,{style:i%3===1?0:3,arches:i%2===0})
     if(i%2){const l=at(root,s*26,z,0,-11.9);cyl(l,0,2.3,0,.11,4.6,.11,iron);box(l,0,4.7,0,.4,.5,.4,lit)}
   }
   for(let i=0;i<5;i++)facade(at(root,(i-2)*15.4,s*70.8,s>0?pi:0,-11.9),15.3,17+((i*7+s*3)%5)*2.4,i+s+6,{style:(i+s+4)%4,arches:false})
   for(let i=0;i<5;i++)facade(at(root,s*62,(i-2)*22,-s*pi/2,-6),21,20+((i*5+s+6)%4)*3.4,i+4,{bays:6,style:i%4,arches:false})
   for(const z of [-14.61,-5.42,5.88,14.36]){box(root,s*22.91,5.6,z,.1,4.4,.1,iron);box(root,s*22.1,7.45,z,.34,.42,.4,lit);box(root,s*22.5,7.7,z,.9,.05,.05,iron)}
   for(const z of [14.38*s,5.42*s]){strings(root,[-22.96,7.8,z],[4.63*s,8.4,z+.4],1.5);strings(root,[4.63*s,8.4,z+.4],[22.96,7.8,z],1.2)}
   box(root,4.63*s,5.95,5.82*s,.1,5.1,.1,iron)
 }
 billboard(at(root,-28,-23.7,pi/2),0,7.3,.1,16.6,8.3,hours());billboard(at(root,28.2,34.1,-pi/2),0,6.8,.1,14,7,watch())
 billboard(at(root,3.1,-60,0),0,7.6,.1,17.6,8.8,watch());billboard(at(root,2.8,60,pi),0,6.6,.1,15,7.5,hours())
 for(const [x,z] of [[-28.6,-23.7],[29,34.1]])for(const k of signs)box(root,x,-1,z+k*5,.5,21,.5,iron)
 for(const z of [-60.6,60.6])for(const k of signs)box(root,3+k*6,-2,z,.5,20,.5,iron)
 crane(root,46,-52,-12,42,2.4);crane(root,-56,19,-12,50,.9);skyline(root,-12)
 for(const [kind,x,z,w,d,h,s] of place.parts){
   const y=roofHeight(z)
   if(kind==='plant')unit(root,x,z,y,w,d,h)
   else if(kind==='dormer')attic(root,x,z,y,w,d,h)
   else if(kind==='shaft')lifthouse(root,x,z,y,w,d,h,s)
   else if(kind==='gates')trellis(root,x,z,y,w,d,h,s)
   else if(kind==='worksite')worksite(root,x,z,y,w,d,h)
   else if(kind==='lamp')lamp(root,x,z,y,h-.4)
   else if(kind==='chimney')stack(root,x,z,y,w,d,h-.6)
   else if(kind==='garden')garden(root,x,z,y,w,d,h,s)
   else if(kind==='flue')flue(root,x,z,y,w,d,h)
   else if(kind==='post')box(root,x,y+h/2,z,w,h,d,0x2c3b43)
 }
 // The west pergola: slatted cedar over a lounge, with glass at each end.
 for(let i=0;i<24;i++)box(root,-18.9,6.85,(i-11.5)*.84,9.6,.3,.16,i%2?0xa05f3a:0x8f5232)
 for(const x of [-23.6,-14.2])box(root,x,6.62,0,.2,.26,19.7,plank);strings(root,[-23.4,6.5,-9],[-14.4,6.5,9],.4);strings(root,[-14.4,6.5,-9],[-23.4,6.5,9],.4)
 for(const [x,z,y,w,d,h] of place.glass)for(const s of signs)glazing(root,x,y,z+s*.02,w>d?w:d,h,s>0?0:pi)
 for(const s of signs)for(const x of [14.3,-14.3]){box(root,x,2.75,s*41.48,2.9,.12,.9,iron);box(root,x,2.66,s*41.48,2.6,.05,.1,lit)}
 for(const [x,z] of place.tables)bistro(at(root,0,0,0,roofHeight(z)),x,z,Math.sign(-x))
 for(const [x,z] of place.pots)pot(root,x,z,roofHeight(z))
 blockers.length=first
 for(const [i,c] of place.cars.entries()){
   if(c[3]>=0){vehicle(root,c,i*3+2,true);continue}
   const q=at(root,c[1],c[2],0,-11.93);round(q,0,.7,0,1.8,.7,4.4,c[5],.18);round(q,0,1.25,-.2,1.55,.5,2.2,0x25303a,.16);for(const s of signs)box(q,s*.6,.75,2.2,.34,.16,.06,lit)
 }
 for(const [k,x,z,t] of solids(place,venue))loose(root,k,x,z,t,roofHeight(z))
 for(const [x,z] of place.pots)blockers.push({x,z,w:.62,d:.62,h:roofHeight(z)+1.3})
 lights(stage,place)
 stage.userData.debrisHeight=p=>roofHeight(p.z)
 finish(stage,root,()=>{})
}
