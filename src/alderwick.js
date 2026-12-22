// Alderwick Estate. Two brick walk-up blocks face a wet courtyard, joined by a
// bridge on the first floor and a drying deck on the second. The yellow tiled
// stairs are on the west side and the blue ones on the east.
import * as T from 'three'
import {orb,round} from './world.js'
import {masonry,slab,brick,flags,asphalt} from './materials.js'
import {daylight} from './sky.js'
import {finish} from './new-districts.js'
import {tree} from './landmarks.js'
import {flowerBox} from './streetscape.js'
import {cable,downpipe,scatter} from './dressing.js'
import {tiled,towerLighting} from './tower-light.js'
import {signs,iron,steel,brass,cream,white,picture,lit,hex,up,maker,stairs,handrail,railing,windowPane,fittings,horizon,at,rail,print,sign,box,cyl,pi} from './tower-kit.js'

const doors=[0x1f4f4b,0x8c2630,0x24466f,0x2f5a35,0x7c4a20,0x57305e],yellow=0xf2b93a,teal=0x43a7a6
const tileOf=s=>s<0?yellow:teal
// Curtains, a lampshade and someone's shelves behind each window.
const room=n=>picture('room'+n,192,192,(c,W,H)=>{
 const rand=maker(811+n*977),warm=['#ffd894','#ffc879','#ffe6b8','#f6c27c'][n%4],g=c.createRadialGradient(W*.55,H*.3,6,W*.5,H*.5,W*.8)
 g.addColorStop(0,'#fff6dc');g.addColorStop(.3,warm);g.addColorStop(1,'#a8622f');c.fillStyle=g;c.fillRect(0,0,W,H)
 c.fillStyle='#6b3f26';c.fillRect(W*.1,H*.68,W*.8,5);for(let i=0;i<9;i++){c.fillStyle=['#8a3a31','#33586b','#d8a74d','#557048','#e8d9b4'][Math.floor(rand()*5)];const h=10+rand()*22;c.fillRect(W*.14+i*15,H*.68-h,11,h)}
 c.fillStyle='#fff4cf';c.beginPath();c.moveTo(W*.44,H*.2);c.lineTo(W*.64,H*.2);c.lineTo(W*.7,H*.36);c.lineTo(W*.38,H*.36);c.fill()
 const cloth=['#c9a27a','#8c4a4a','#6f8b8d','#d9c7a0'][(n+1)%4]
 for(const s of [0,1])for(let i=0;i<5;i++){c.fillStyle=cloth;c.globalAlpha=.78+.2*(i%2);c.fillRect(s?W-(i+1)*9:i*9,0,9,H)}
 c.globalAlpha=1
})
const night=()=>picture('estate-night',192,192,(c,W,H)=>{
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#16294a');g.addColorStop(1,'#5a5468');c.fillStyle=g;c.fillRect(0,0,W,H)
 const rand=maker(77);for(let i=0;i<7;i++){const x=i*29,h=40+rand()*70;c.fillStyle='#1d2938';c.fillRect(x,H-h,26,h);for(let k=0;k<10;k++)if(rand()<.6){c.fillStyle='#ffce84';c.fillRect(x+4+(k%3)*7,H-h+8+Math.floor(k/3)*13,4,6)}}
 c.fillStyle='#ffffff18';for(let i=0;i<60;i++)c.fillRect(rand()*W,rand()*H,1,5+rand()*10)
})
const boards=()=>picture('floorboards',512,512,(c,W,H)=>{
 const rand=maker(3121);for(let i=0;i<16;i++)for(let j=0,y=-rand()*200;y<H;j++){const l=150+rand()*150,v=150+rand()*52;c.fillStyle='rgb('+Math.round(v)+','+Math.round(v*.68)+','+Math.round(v*.42)+')';c.fillRect(i*32,y,31,l-2);c.fillStyle='#00000012';for(let k=0;k<5;k++)c.fillRect(i*32+rand()*30,y,1,l);y+=l}
})
const rug=n=>picture('rug'+n,256,160,(c,W,H)=>{
 const [a,b,d]=[['#7c2a26','#d9a45a','#26394a'],['#2c4d57','#d8b98a','#8c3b2c'],['#5a3350','#d5a873','#2d3c35']][n%3]
 c.fillStyle=a;c.fillRect(0,0,W,H);c.strokeStyle=b;c.lineWidth=7;c.strokeRect(12,12,W-24,H-24);c.lineWidth=2;c.strokeRect(24,24,W-48,H-48)
 for(let i=0;i<7;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?b:d;c.save();c.translate(42+i*29,38+j*28);c.rotate(pi/4);c.fillRect(-7,-7,14,14);c.fillStyle=a;c.fillRect(-3,-3,6,6);c.restore()}
})
const washers=()=>picture('washers',512,256,(c,W,H)=>{
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#eafcff');g.addColorStop(1,'#a9c8cc');c.fillStyle=g;c.fillRect(0,0,W,H)
 for(let j=0;j<2;j++)for(let i=0;i<6;i++){const x=8+i*84,y=24+j*112;c.fillStyle='#f6f8f5';c.fillRect(x,y,78,104);c.fillStyle='#33464d';c.fillRect(x+6,y+6,66,12);c.fillStyle='#7ae0ff';c.fillRect(x+48,y+8,18,7);c.fillStyle='#8fa1a6';c.beginPath();c.arc(x+39,y+60,29,0,7);c.fill();c.fillStyle='#22333d';c.beginPath();c.arc(x+39,y+60,22,0,7);c.fill();c.fillStyle=['#c25b4a','#4d7ea8','#d8c27a'][(i+j)%3];c.beginPath();c.arc(x+36,y+66,14,0,7);c.fill()}
})
const courtArt=()=>picture('ball-court',1024,820,(c,W,H)=>{
 const rand=maker(909);c.fillStyle='#8c3b36';c.fillRect(0,0,W,H);c.fillStyle='#2e6274';c.fillRect(W*.34,H*.52,W*.32,H*.48)
 c.strokeStyle='#eee6d2';c.lineWidth=9;c.strokeRect(18,18,W-36,H-36);c.strokeRect(W*.34,H*.52,W*.32,H*.46)
 c.beginPath();c.arc(W/2,H*.52,W*.16,pi,0);c.stroke();c.beginPath();c.arc(W/2,H*.93,W*.42,pi*1.02,pi*1.98);c.stroke();c.beginPath();c.arc(W/2,22,W*.13,0,pi);c.stroke()
 for(let i=0;i<2600;i++){c.fillStyle=rand()<.5?'#5f2a2a30':'#c9a79a26';c.fillRect(rand()*W,rand()*H,2+rand()*16,1+rand()*5)}
 c.strokeStyle='#4b202455';c.lineWidth=3;for(let i=0;i<9;i++){let x=rand()*W,y=rand()*H;c.beginPath();c.moveTo(x,y);for(let k=0;k<6;k++)c.lineTo(x+=rand()*70-35,y+=rand()*70-20);c.stroke()}
})
const mesh=()=>picture('court-mesh',256,128,(c,W,H)=>{
 c.clearRect(0,0,W,H);c.strokeStyle='#4f8a72';c.lineWidth=2.4;for(let i=-8;i<26;i++){c.beginPath();c.moveTo(i*12,0);c.lineTo(i*12+H,H);c.moveTo(i*12+H,0);c.lineTo(i*12,H);c.stroke()}
})
const notice=()=>picture('estate-map',384,256,(c,W,H)=>{
 c.fillStyle='#14444a';c.fillRect(0,0,W,H);c.fillStyle='#f4ead0';c.font='44px D';c.fillText('ALDERWICK ESTATE',18,50,W-36);c.font='19px B';c.fillText('FLATS 1 – 16  WEST      FLATS 17 – 32  EAST',18,78,W-36)
 c.fillStyle='#f2b93a';c.fillRect(30,98,62,132);c.fillStyle='#43a7a6';c.fillRect(W-92,98,62,132);c.fillStyle='#cfd8cf';c.fillRect(92,108,W-184,14);c.fillRect(92,206,W-184,14);c.fillStyle='#8c3b36';c.fillRect(128,160,82,42);c.fillStyle='#8a5a3b';c.fillRect(226,130,54,40)
 c.fillStyle='#f4ead0';c.font='17px B';c.fillText('BALL COURT',126,156);c.fillText('LAUNDERETTE',206,190,92)
})
const picturesOf=['#c5562f','#2d6675','#d6a23c','#5a6f3c','#7a3a52']
const framed=n=>picture('print'+n,128,160,(c,W,H)=>{
 c.fillStyle='#f0e6cf';c.fillRect(0,0,W,H);for(let i=0;i<5;i++){c.fillStyle=picturesOf[(i+n)%5];c.beginPath();c.arc(30+(i*47+n*21)%80,44+(i*31+n*13)%84,12+(i*7+n)%16,0,7);c.fill()}
 c.strokeStyle='#3a2a20';c.lineWidth=10;c.strokeRect(0,0,W,H)
})

// ---- Flats ----------------------------------------------------------------
// The balcony side. Local +z looks out over the courtyard.
function frontage(p,s,f){
 const y=3.6*f,out=-s*pi/2
 for(const k of signs){
   for(const [i,z] of [[0,2.5],[1,9.62]]){
     const q=at(p,s*13.57,k*z,out,y),n=(s<0?0:16)+f*5+(k<0?0:2)+i+1,colour=doors[(n*5+f)%6],hand=i?1:-1
     for(const u of signs)box(q,u*.93,1.17,0,.12,2.34,.36,colour)
     box(q,0,2.3,0,1.98,.1,.36,colour);box(q,0,.025,0,1.74,.05,.34,0x8d8678)
     // The leaf stands open into the flat.
     const leaf=at(q,hand*.86,-.16,0);box(leaf,0,1.12,-.78,.055,2.18,1.5,colour);print(leaf,-hand*.032,1.68,-.78,.78,.62,room(n%4),-hand*pi/2)
     box(leaf,-hand*.045,1.03,-1.4,.05,.16,.05,brass);box(leaf,-hand*.04,.92,-.78,.03,.09,.36,steel)
     sign(q,-hand*1.24,1.72,.165,.3,.22,String(n),hex(colour),'#f7ecd2')
     box(q,0,.03,.62,1.05,.03,.62,0x8a5b33);box(q,0,.036,.62,.93,.03,.5,0x9c6a3c)
   }
   const q=at(p,s*13.43,k*6,out,y)
   for(const u of signs)windowPane(q,u*1.42,1.58,1.5,1.28,room((f*3+(u>0?1:0)+(k>0?2:0)+(s>0?1:0))%4))
   box(q,0,1.5,.07,.34,.5,.17,0xaab0ab);box(q,0,1.18,.05,.05,.7,.05,steel);cable(q,[[0,1.75,.06],[.03,2.6,.05],[.4,3.12,.05],[2.6,3.14,.05]],.022,0x8b9291)
   const n=at(p,s*13.43,k*11.22,out,y);windowPane(n,0,1.72,.74,.92,room((f+1)%4),{bars:0})
   downpipe(p,s*13.36,y,k*.28,3.34)
   if(f)flowerBox(p,s*13.18,y+.98,k*6+1.42,1.4,out)
 }
 // One conduit run links every bulkhead under the slab.
 box(p,s*13.38,y+3.2,0,.05,.05,27.4,steel);box(p,s*13.38,y+3.08,0,.035,.035,27.4,iron)
}
// Skirting, a rug, pictures and a view, dressed round the solid furniture.
function interior(p,s,k,f){
 const y=3.6*f,q=at(p,0,0,0,y),wood=new T.MeshLambertMaterial({map:boards(),color:f?0xffffff:0xb7b2a6}),n=f*4+(k>0?2:0)+(s>0?1:0)
 box(q,s*18.66,.012,k*6.03,9.9,.02,11.7,wood)
 for(const z of [3.1,8.6]){const w=at(q,s*23.63,k*z,-s*pi/2);windowPane(w,0,1.95,1.9,1.15,night(),{bars:1});for(const u of signs)box(w,u*1.13,1.86,.09,.34,1.62,.08,[0xa75c47,0x4f7276,0xc49a55][n%3]);box(w,0,2.72,.1,2.8,.05,.05,brass)}
 const paper=[0xd7c49c,0xb9c6b4,0xd9b99b,0xbfc4cd][n%4]
 box(q,s*23.652,1.7,k*6,.012,3.4,11.7,paper);box(q,s*18.66,3.334,k*6,9.9,.012,11.7,0xe9e2d2)
 box(q,s*18.6,1.75,k*.112,9.7,3.4,.02,paper);box(q,s*18.6,1.75,k*11.84,9.7,3.4,.02,paper)
 box(q,s*18.6,.09,k*.13,9.7,.17,.03,white);box(q,s*18.6,.09,k*11.82,9.7,.17,.03,white)
 if(f){
   const mat=new T.Mesh(new T.PlaneGeometry(3.1,1.95),new T.MeshLambertMaterial({map:rug(n)}));mat.rotation.x=-pi/2;mat.position.set(s*20.3,.028,k*8.75);q.add(mat)
 }
 for(const [i,x] of [[0,15.4],[1,19.6]])print(q,s*x,1.86,k*.128,.62,.78,framed((n+i)%5),k>0?0:pi)
 print(q,s*21.6,1.9,k*11.82,.8,1,framed((n+2)%5),k>0?pi:0)
 if(f){const c=at(q,s*14.3,k*11.8,k>0?pi:0,1.5);box(c,0,.32,.04,.9,.07,.05,0x6d4a30);box(c,-.2,-.08,.12,.34,.8,.16,0x3d4a3c);box(c,.22,-.02,.1,.3,.66,.14,0x7d3030)}
}
const chair=(p,x,z,a)=>{const q=at(p,x,z,a);box(q,0,.45,0,.42,.05,.42,0x8a5a34);box(q,0,.74,-.19,.42,.5,.04,0x8a5a34);for(const i of signs)for(const j of signs)box(q,i*.17,.22,j*.17,.04,.45,.04,0x70472a)}
// Every piece fills the space its solid takes, so what you see is what stops you.
function furniture(p,[x,z,y,w,d,h,finish,c]){
 const q=at(p,x,z,0,y),s=Math.sign(x),k=Math.sign(z)
 if(finish==='Cloth'){
   const tone=[0x5f7486,0x7c4a3f,0x5d6b48,0x8a7350][(y>5?2:0)+(k>0?1:0)]
   round(q,0,.24,0,w,.36,d,tone,.08);round(q,0,h-.13,k*(d/2-.16),w,.52,.32,tone,.08);for(const u of signs)round(q,u*(w/2-.15),.34,0,.3,.58,d,up(tone,.9),.08)
   for(const u of [-.8,.05,.85])round(q,u,.48,-k*.08,.8,.17,d-.55,up(tone,1.14),.05);round(q,-.95,.68,k*.35,.5,.36,.16,0xd9a24e,.05);round(q,1,.68,k*.35,.46,.36,.16,0xa3473c,.05)
 }else if(finish==='Steel'){
   for(let i=0;i<4;i++){const u=(i-1.5)*d/4;box(q,0,h/2,u,w,h,d/4-.03,[0x3f6b73,0x4a757c][i%2]);box(q,-s*(w/2+.008),h*.55,u+.2,.02,.16,.04,brass);for(let j=0;j<3;j++)box(q,-s*(w/2+.006),h*.84+j*.05,u,.014,.018,.4,iron)}
   box(q,.1,h+.14,-.6,.7,.28,.6,0xb68a58);box(q,-.1,h+.1,.7,.9,.2,.5,0x7f8b8d)
 }else if(finish==='Metal'){
   // A pool table for the youth club and a workbench for the caretaker.
   box(q,0,h*.44,0,w*.82,h*.88,d*.82,k>0?0x4a2f20:0x3b4a4d);box(q,0,h-.13,0,w,.24,d,k>0?0x6a3f26:0x8a6540)
   if(k>0){box(q,0,h-.006,0,w-.3,.014,d-.3,0x1f7a58);for(let i=0;i<7;i++)orb(q,-.4+(i*.37)%.9,h+.03,-.7+(i*.53)%1.4,.07,.07,.07,[0xd23c33,0xf0c33c,0xffffff,0x2a4f9a][i%4]);rail(q,[-.5,h+.03,-.9],[.5,h+.05,.6],.025,0xd6a765)}
   else{box(q,-.4,h+.14,.4,.6,.3,.42,0xb23b2f);box(q,.4,h+.05,-.3,.5,.1,.7,steel);cyl(q,.2,h+.11,.75,.16,.24,.16,0xd8d2c0)}
 }else if(w>4){
   box(q,0,h/2-.03,0,w,h-.06,d,0x40565b);box(q,0,h-.03,0,w+.02,.08,d+.02,0xc19a63)
   for(let i=0;i<5;i++)box(q,(i-2)*w/5,h*.48,-k*(d/2+.008),w/5-.12,h*.72,.02,0x4d686c)
   cyl(q,-1.4,h+.13,.1,.2,.26,.2,0xe5dcc8);box(q,.3,h+.16,0,.62,.36,.4,0x2a3236);print(q,.3,h+.17,-k*.21,.52,.28,night(),k>0?pi:0);box(q,1.5,h+.04,.2,.5,.07,.34,0xf0ead8)
 }else if(d>4){
   box(q,s*.04,h/2-.03,0,w-.1,h-.06,d,0xd8cfb8);box(q,0,h-.02,0,w,.05,d,0x7b5438)
   for(let i=0;i<6;i++){const u=(i-2.5)*d/6;box(q,-s*(w/2-.02),h*.46,u,.03,h*.74,d/6-.06,[0x5e8a86,0xe2d7bb,0xa9583f][(k>0?1:0)+(y>5?1:0)]);box(q,-s*(w/2+.004),h*.72,u,.02,.03,.2,steel)}
   box(q,0,h+.012,-1,.6,.03,.62,0x20272b);for(const u of signs)for(const v of signs)cyl(q,u*.15,h+.03,-1+v*.16,.2,.02,.2,0x4a5357)
   box(q,0,h+.008,.8,.52,.02,.7,steel);cyl(q,s*.28,h+.2,.8,.04,.4,.04,steel);cyl(q,.1,h+.12,1.6,.15,.24,.15,0xc2533e);cyl(q,.1,h+.1,1.9,.13,.2,.13,0xe8d8b0)
   box(q,s*.2,h+1.25,0,.36,.62,d,0xcabfa6);for(let i=0;i<6;i++)box(q,s*.012,h+1.25,(i-2.5)*d/6,.02,.55,d/6-.06,0xe6dcc4)
 }else{
   box(q,0,h-.05,0,w*.72,.06,d*.72,0xa8713f);box(q,0,h-.012,0,w*.62,.02,d*.6,0xf2e6cf);for(let i=-2;i<=2;i++){box(q,i*.2,h,0,.07,.006,d*.6,0xc4483c);box(q,0,h+.001,i*.24,w*.62,.006,.07,0xc4483c)}
   for(const u of signs)for(const v of signs)box(q,u*w*.3,.4,v*d*.3,.07,.8,.07,0x8a5a34)
   for(const v of signs){chair(q,-.3,v*(d/2-.23),v>0?pi:0);chair(q,.34,v*(d/2-.23),v>0?pi:0)}
   cyl(q,.05,h+.13,.1,.13,.26,.13,0xe9efe9);for(let i=0;i<7;i++)orb(q,.05+.13*Math.cos(i*2.4),h+.36+.04*(i%3),.1+.13*Math.sin(i*2.4),.13,.12,.13,[0xe58aa0,0xf4d8de,0xd9596f][i%3]);cyl(q,-.3,h+.05,-.4,.09,.1,.09,0x3d6e8a)
 }
}
// ---- Courtyard ------------------------------------------------------------
function planter(p,[x,z,y,w,d,h]){
 box(p,x,y+h*.47,z,w,h*.94,d,masonry(brick,0xf0b48c));box(p,x,y+h-.05,z,w+.08,.12,d+.08,masonry(slab,0xe8dcc6));box(p,x,y+h+.005,z,w-.36,.03,d-.36,0x3b2c20)
 const long=w>=d
 for(const k of signs)flowerBox(p,long?x:x+k*(w/2-.28),y+h+.02,long?z+k*(d/2-.28):z,(long?w:d)-.5,long?(k>0?0:pi):k*pi/2)
 const rand=maker(Math.round(x*97+z*31)+5000);for(let i=0;i<w*d*3;i++)orb(p,x+(rand()-.5)*(w-.8),y+h+.12,z+(rand()-.5)*(d-.8),.4+rand()*.3,.34+rand()*.3,.4+rand()*.3,[0x587538,0x41682f,0x7a8f45][i%3])
 if(w>4)for(const k of signs){box(p,x+k*1.2,y+.47,z+d/2+.27,1.7,.07,.46,0x9c6a42);for(const u of signs)box(p,x+k*1.2+u*.7,y+.23,z+d/2+.27,.08,.46,.4,iron)}
}
function launderette(p){
 const cool=0xdff6ff
 // Rear lining, machines behind the glass, the shop sign and a lit fascia.
 box(p,4.7,1.56,-11.83,8.1,3.05,.03,0xd3e3de);for(const x of [.67,8.68])box(p,x,1.56,-8.6,.03,3.05,6.4,0xd3e3de)
 const floor=box(p,4.7,.012,-8.65,8,.02,6.4,tiled(0xb9d3cf));floor.name='tiles'
 sign(p,4.7,3.34,-5.14,6.2,.52,'BRIGHT WASH','#0f5a60','#fff1c4');box(p,4.7,3.05,-5.16,8.78,.07,.1,lit(cool));sign(p,7.6,3.34,-5.138,1.3,.26,'7 TIL LATE','#0f5a60','#ffb562')
 for(let i=0;i<7;i++)box(p,1.7+i,3.24,-8.7,.1,.12,6.6,0x596266)
 box(p,7.3,3.66,-9.4,1.2,.56,.8,0xbfb8aa);cyl(p,7.3,3.96,-9.4,.6,.05,.6,iron);cyl(p,2.2,3.5,-10.3,.5,.7,.5,steel)
}
function shopfront(p,[x,z,y,w,d,h]){
 box(p,x,y+.24,z,w,.48,d,0x2b5a60);box(p,x,y+h-.14,z,w,.28,d,0x2b5a60);for(let i=0;i<=3;i++)box(p,x+(i/3-.5)*(w-.1),y+h/2,z,.1,h,d+.02,0x2b5a60)
 for(const k of signs)print(p,x,y+1.62,z+k*(d/2-.03),w-.1,2.3,washers(),k>0?0:pi)
 sign(p,x-.8,y+1.1,z+d/2+.004,.7,.3,'OPEN','#0c2a30','#7dffd8')
}
function machines(p,[x,z,y,w,d,h]){
 for(let i=0;i<8;i++){const u=x+(i-3.5)*w/8;round(p,u,y+h/2,z,w/8-.03,h,d,0xe6e9e4,.03);box(p,u,y+h-.12,z+d/2+.006,w/8-.1,.14,.02,0x2f4249);box(p,u+.18,y+h-.12,z+d/2+.018,.16,.07,.01,lit(i%3?0x79e4ff:0xffb562))
   const ring=cyl(p,u,y+.6,z+d/2+.02,.54,.05,.54,0x98a5a8);ring.rotation.x=pi/2;const drum=cyl(p,u,y+.6,z+d/2+.04,.42,.04,.42,[0x32454f,0x5b4650,0x3b5667][i%3]);drum.rotation.x=pi/2}
}
function bins(p,[x,z,y,w,d,h]){
 for(let i=0;i<3;i++){const u=x+(i-1)*w/3,c=[0x2d5a43,0x3a464d,0x24526e][i];round(p,u,y+h*.45,z,w/3-.1,h*.78,d-.1,c,.06);round(p,u,y+h-.12,z,w/3-.05,.2,d,up(c,1.25),.06);for(const a of signs)cyl(p,u+a*.45,y+.09,z+.6,.18,.1,.18,iron).rotation.z=pi/2;box(p,u,y+h*.55,z+d/2-.04,.4,.3,.02,0xd8d4c4)}
 box(p,x+1.2,y+.14,z+1.2,.5,.28,.4,0xb98c5a)
}
function court(p){
 const q=at(p,.05,9.3),floor=new T.Mesh(new T.PlaneGeometry(13,10.3),new T.MeshLambertMaterial({map:courtArt()}));floor.rotation.x=-pi/2;floor.position.y=.016;q.add(floor)
 // The backboard hangs from the solid post.
 box(p,0,3.35,13.9,.1,.1,.72,iron);box(p,0,3.5,13.52,1.8,1.12,.05,0xe9e4d6);print(p,0,3.5,13.49,1.72,1.04,picture('board',256,160,(c,W,H)=>{c.fillStyle='#efe9da';c.fillRect(0,0,W,H);c.strokeStyle='#b8342c';c.lineWidth=9;c.strokeRect(7,7,W-14,H-14);c.strokeRect(88,62,80,64);c.fillStyle='#8a5b3a55';for(let i=0;i<14;i++)c.fillRect((i*53)%W,(i*37)%H,3,26)}),pi)
 const hoop=box(p,0,3.12,13.25,1,1,1,0xe0622f,new T.TorusGeometry(.23,.018,6,16));hoop.rotation.x=pi/2
 for(let i=0;i<10;i++){const a=i*pi/5;rail(p,[.23*Math.cos(a),3.1,13.25+.23*Math.sin(a)],[.13*Math.cos(a+.3),2.68,13.25+.13*Math.sin(a+.3)],.012,white)}
 // Fencing above head height, so it never looks solid where it is not.
 const net=new T.MeshBasicMaterial({map:mesh(),transparent:true,alphaTest:.3,side:T.DoubleSide})
 for(const [x,z,w,a] of [[-6.63,10.73,3.7,pi/2],[-4.3,14.48,4.7,0]]){const o=new T.Mesh(new T.PlaneGeometry(w,1.4),net);o.position.set(x,2.98,z);o.rotation.y=a;p.add(o);for(const h of [2.28,3.68])a?box(p,x,h,z,.06,.06,w,0x1f5a48):box(p,x,h,z,w,.06,.06,0x1f5a48)}
 for(const x of [-6.6,-4.3,-2])cyl(p,x,1.85,14.48,.07,3.7,.07,0x1f5a48)
 orb(p,2.6,.13,8.2,.25,.25,.25,0xd9772f)
}
function laundry(p){
 // Washing above head height on the drying deck.
 const cloth=[0xe9e2d1,0xb84c43,0x3f6f93,0xe0b14c,0x567f5c,0xd9d4e4]
 for(const [i,z] of [[0,17.1],[1,18.8]]){
   cable(p,[[-9.8,9.72,z],[0,9.6,z],[9.8,9.72,z]],.013,0xd8d4c6)
   for(let j=0;j<13;j++){const x=-8.7+j*1.42+i*.5;if(j%5===4)continue;const o=box(p,x,9.34,z,.46+.12*(j%3),.48,.025,cloth[(j*5+i*2)%6]);o.rotation.x=.06*Math.sin(j*2);for(const u of signs)box(p,x+u*.2,9.6,z,.02,.08,.04,0xb58352)}
 }
}
export function buildAlderwick(stage,data,lights){
 daylight(stage);stage.fog=new T.FogExp2(0x9aa6b5,.0074)
 const root=new T.Group();stage.add(root)
 // Walls outside the courtyard are the back of the next block, so the skyline
 // sits clear above them.
 horizon(root,[[-34,-62,15,13,46],[12,-82,17,14,62],[44,-54,13,13,38],[-58,8,14,16,52],[62,22,15,14,44],[-24,74,15,14,40],[30,80,16,13,56]])
 for(const s of data.slabs){
   const [a,b,c,d,y,type,t]=s,w=b-a,l=d-c,x=(a+b)/2,z=(c+d)/2
   const surface=type==='Pave'?masonry(y?slab:flags,y?0xc3bcaf:0xc9c5bd):type==='Roof'?masonry(asphalt,0x8d949b):masonry(slab,0xb9b1a4)
   box(root,x,y-t/2,z,w,t,l,surface)
   // A pale edge beam faces the courtyard on every balcony and bridge.
   if(y&&y<10&&Math.abs(x)>9&&w>5)box(root,Math.sign(x)*10.02,y-.17,z,.16,.44,l,masonry(slab,0xf0e6d2))
   if(type==='Walk')for(const k of signs)box(root,x,y-.17,z+k*(l/2-.05),w,.44,.16,masonry(slab,0xf0e6d2))
   if(type==='Roof'){for(const k of signs){box(root,x+k*(w/2-.1),y+.16,z,.24,.44,l,masonry(slab,0xe5dbc7));box(root,x,y+.16,k*20.9,w,.44,.24,masonry(slab,0xe5dbc7))}
     for(const k of [-9,2,11]){box(root,x,y+.5,k,1.6,1,1.3,masonry(brick,0xd99a78));cyl(root,x+1.7,y+1.4,k,.05,2.8,.05,steel);for(let i=0;i<5;i++)box(root,x+1.7,y+2.1+i*.13,k,.7-i*.08,.03,.03,steel)}}
 }
 for(const r of data.ramps){
   stairs(root,r,masonry(slab,0xc7bfb1),0xf0c94a)
   handrail(root,Math.sign(r[0])*(18.8+Math.sign(Math.abs(r[0])-18.8)*.2),r[2],r[3],r[4],r[5],r[0]<0?0x8a6417:0x1c5a60)
 }
 for(const o of data.solids){
   const [x,z,y,w,d,h,type,c,kind]=o,s=Math.sign(x)||1
   if(kind==='spine'||kind==='core')box(root,x,y+h/2,z,w,h,d,tiled(tileOf(s)))
   else if(kind==='steel')railing(root,x,z,y,w,d,h,0x24423f,{cap:0x303a3e})
   else if(kind==='bed')planter(root,o)
   else if(kind==='tree'){cyl(root,x,y+h/2,z,w,h,d,0x5b4633);tree(root,x,z,1.12)}
   else if(kind==='bins')bins(root,o)
   else if(kind==='shop')shopfront(root,o)
   else if(kind==='furniture')x>0&&x<9&&Math.abs(z)>8&&type==='Steel'?machines(root,o):x>0&&x<9?(box(root,x,y+h-.04,z,w,.08,d,0xd9b77e),box(root,x,y+h/2-.05,z,w-.2,h-.1,d-.2,0x4b7377),box(root,x-.4,y+h+.12,z,.7,.24,.46,0x6fa6b8),box(root,x+.5,y+h+.06,z,.5,.12,.4,0xf0e6d0)):furniture(root,o)
   else if(type==='Tar')box(root,x,y+h/2,z,w,h,d,masonry(asphalt,0x9aa0a6)),box(root,x,y+h/2,z,w+.1,h*.5,d+.1,0x2a3337)
   else if(type==='Metal'){
     if(h<.7||w<.3)cyl(root,x,y+h/2,z,w,h,d,0x1f5a48)
     else{box(root,x,y+h/2,z,w,h,d,0x3f6a68);for(let i=0;i<9;i++)box(root,x,y+.5+i*.09,z,w+.03,.03,d*.7,0x28484a);box(root,x,y+h*.7,z,w+.04,.16,.24,0xe5b63d)}
   }else if(type==='Slab')box(root,x,y+h/2,z,w,h,d,masonry(slab,up(c,1.35)))
   else if(type==='Brick'){
     box(root,x,y+h/2,z,w,h,d,masonry(brick,Math.abs(z)>20?0xe3a184:0xf4c39a))
     // Plaster on the room side of the balcony wall.
     if(Math.abs(Math.abs(x)-13.57)<.02)box(root,x+s*.152,y+h/2,z,.016,h,d,cream)
     if(Math.abs(Math.abs(x)-11.09)<.02)box(root,x,y+.12,z,w+.05,.24,d+.05,masonry(slab,0xd8cdb8))
   }else box(root,x,y+h/2,z,w,h,d,Math.abs(x)<23.5&&type==='Stock'?[0xe6d8bb,0xcfd6c4,0xe2c8ac][Math.round(y/3.6)%3]:masonry(slab,0xfff0d8))
 }
 for(const s of signs)for(let f=0;f<3;f++){
   frontage(root,s,f);for(const k of signs){
     interior(root,s,k,f)
     // Floor numbers face the stairs, coloured like their tiles.
     const back=s<0?'#7a5410':'#0e4c52';sign(root,s*20.4,3.6*f+1.9,k*12.1,1.5,1.2,['G','1','2'][f],back,'#fff2cd',k>0?0:pi)
     sign(root,s*20.4,3.6*f+1.12,k*12.1,1.5,.22,(s<0?'WEST   /   FLATS ':'EAST   /   FLATS ')+((s<0?0:16)+f*5+1)+' – '+((s<0?0:16)+f*5+4),back,'#fff2cd',k>0?0:pi)
   }
   const post=[doors[f],0xb98c5a];box(root,s*13.05,3.6*f+.2,-s*7.9,.44,.4,.56,post[1]);box(root,s*13.05,3.6*f+.41,-s*7.9,.46,.02,.1,0xe8dcc0)
 }
 // The bridge and the deck share light steel frames at each lamp.
 for(const [y,z] of [[3.6,-17.94],[7.2,17.94]])for(const x of [-9.6,-7,0,7,9.6]){for(const k of signs)box(root,x,y+1.35,z+k*1.72,.09,2.7,.09,0x24423f);box(root,x,y+2.72,z,.12,.12,3.6,0x24423f)}
 fittings(stage,root,'alderwick',data,[[.4,8.9,-12,-5.2,3.04]],([x,h,z,,,],shine)=>{
   if(Math.abs(Math.abs(z)-18)<.1&&Math.abs(x)<9){box(root,x,h+.03,z,.16,.07,1.5,shine);return true}
   if(x===1&&h>7){cable(root,[[-10,9.3,z],[-4,8.6,z],[1,8.25,z],[5,8.55,z],[10,9.3,z]],.018);cyl(root,x,h+.17,z,.6,.2,.6,iron);cyl(root,x,h+.03,z,.46,.12,.46,shine);return true}
 })
 launderette(root);court(root);laundry(root)
 sign(root,0,8.7,-20.75,9,1.05,'ALDERWICK ESTATE','#7c4a36','#f7e6c0');sign(root,0,5.2,20.75,7,.8,'NO BALL GAMES ON THE DECK','#7c4a36','#f1ddb7',pi)
 for(const [x,z,a] of [[-9.6,2.6,pi/2],[9.4,-3.4,-pi/2]]){const q=at(root,x,z,a);for(const u of signs)box(q,u*.62,.95,0,.07,1.9,.07,iron);box(q,0,1.45,0,1.3,.92,.06,iron);print(q,0,1.45,.034,1.22,.82,notice())}
 // Garage doors and a mural close the south wall under the deck.
 for(let i=0;i<3;i++){const x=-7+i*3.1;box(root,x,1.2,20.72,2.6,2.4,.05,[0x35606a,0x7a3b34,0x4c5a45][i]);for(let j=0;j<11;j++)box(root,x,.16+j*.21,20.69,2.5,.03,.03,0x1f2a2e);sign(root,x,2.6,20.7,.5,.24,'0'+(i+4),'#efe4c8','#26343a',pi)}
 print(root,5.4,1.75,20.74,6.6,2.7,picture('mural',768,320,(c,W,H)=>{const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#f2a93a');g.addColorStop(.5,'#c84a3c');g.addColorStop(1,'#24606e');c.fillStyle=g;c.fillRect(0,0,W,H);for(let i=0;i<9;i++){c.strokeStyle=i%2?'#fff0c833':'#10303a55';c.lineWidth=16;c.beginPath();c.arc(W*.78,H*1.05,60+i*52,pi,pi*2);c.stroke()}c.fillStyle='#fff3cf';c.font='132px D';c.fillText('ALL OF US',34,190,W*.8);c.font='38px B';c.fillText('ALDERWICK YOUTH CLUB',40,248)}),pi)
 scatter(root,true)
 finish(stage,root,()=>{})
 stage.userData.lightTower=()=>towerLighting(stage,lights,data,'alderwick',false)
}
