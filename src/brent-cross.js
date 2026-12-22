// Brent Cross Galleria. Two floors of shops round a clock court, a food hall to
// the north with a terrace above it, and a glass barrel vault over everything.
import * as T from 'three'
import {orb,round,batch} from './world.js'
import {escalatorPace} from './storeys.js'
import {masonry,slab} from './materials.js'
import {daylight} from './sky.js'
import {finish} from './new-districts.js'
import {glazing} from './breakables.js'
import {tiled,terrazzo,towerLighting} from './tower-light.js'
import {signs,iron,steel,cream,white,picture,lit,hex,up,maker,stairs,handrail,windowPane,fittings,horizon,at,rail,print,sign,box,cyl,pi} from './tower-kit.js'

const stone=0xe6ddcd,shade=0xcfc4b1,brass=0xb39358,dark=0x24292c,oak=0xa06d3f,green=0x1f5a45,leaf=[0x3f6d3a,0x587f3c,0x2f5a34,0x6d8f45]
const warm=lit(0xffd9a0),pale=lit(0xfff1d6),pane=new T.MeshBasicMaterial({color:0xa9dce2,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide})
// Four trades on each floor. Each has a sign, a colour and its own shelves.
const trades=[['STRIDE','SPORTS SHOES',0x21323f,'shoes'],['HARLOW & FINCH','MENSWEAR',0x33302b,'clothes'],['PAPER MOON','BOOKS',0x1f4a44,'books'],['OCTAVE','RECORDS',0x4a2436,'records'],
 ['LUMA','PHONES',0x263a5c,'phones'],['WILLOW','HOME',0x4a4a30,'home'],['BLOOM','BEAUTY',0x6a3444,'jars'],['TINKER & CO','TOYS',0x2a4f6b,'toys']]
const wares=kind=>picture('wares-'+kind,512,256,(c,W,H)=>{
 const rand=maker(kind.length*911+kind.charCodeAt(0)*37),g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffe9c2');g.addColorStop(1,'#a8764a');c.fillStyle=g;c.fillRect(0,0,W,H)
 const tones={shoes:['#f4f4ef','#c93f3a','#2f5d8e','#1f2426','#e7b23e'],clothes:['#2b3b4d','#8b8f90','#6d4b36','#d8cdb7','#354c3d'],books:['#a53b32','#2c5a77','#d8a441','#4b6b42','#ece0c2','#5b355a'],records:['#c9553a','#2c6c79','#e1b04a','#3b2c49','#d9d2c2'],phones:['#1b2129','#9fc9e6','#e5e9ec','#3a5f9e'],home:['#cfa779','#7b8f7d','#d9cdb9','#9c5b41'],jars:['#e9b9c4','#f6e6df','#c77b90','#d9b166'],toys:['#e24d3f','#3a8fc9','#f2c33d','#54a35c','#b56bc0']}[kind]
 for(let r=0;r<4;r++){
   const y=14+r*61;c.fillStyle='#fff3d0';c.fillRect(0,y-6,W,4);c.fillStyle='#4d3323';c.fillRect(0,y+48,W,6);c.fillStyle='#00000030';c.fillRect(0,y+54,W,7)
   for(let x=5;x<W-12;){const colour=tones[Math.floor(rand()*tones.length)];c.fillStyle=colour
     if(kind==='shoes'){c.beginPath();c.moveTo(x,y+47);c.lineTo(x,y+30);c.quadraticCurveTo(x+10,y+28,x+14,y+37);c.lineTo(x+34,y+42);c.lineTo(x+34,y+47);c.fill();c.fillStyle='#ffffffb0';c.fillRect(x,y+45,34,3);x+=44}
     else if(kind==='clothes'){const h=36+rand()*9;c.fillRect(x,y+2,13,h);c.fillStyle='#ffffff20';c.fillRect(x+2,y+2,2,h);x+=15}
     else if(kind==='records'){c.fillRect(x,y+4,42,43);c.fillStyle=tones[Math.floor(rand()*5)];c.beginPath();c.arc(x+21,y+25,12,0,7);c.fill();x+=49}
     else if(kind==='phones'){c.fillRect(x,y+12,20,35);c.fillStyle='#8fd3ff';c.fillRect(x+2,y+15,16,27);x+=37}
     else if(kind==='jars'){c.fillRect(x,y+22,14,25);c.fillStyle='#d3a14e';c.fillRect(x+2,y+15,10,8);x+=20}
     else{const w=9+rand()*(kind==='books'?9:24),h=18+rand()*26;c.fillRect(x,y+47-h,w,h);c.fillStyle='#ffffff2a';c.fillRect(x+1,y+47-h,2,h);x+=w+(kind==='books'?1:8)}}
 }
})
const grocery=n=>picture('grocery'+n,512,192,(c,W,H)=>{
 const rand=maker(501+n*313);c.fillStyle='#f3eee0';c.fillRect(0,0,W,H)
 for(let r=0;r<4;r++){const y=r*48;c.fillStyle='#fffbe8';c.fillRect(0,y,W,5);for(let x=3;x<W-8;){const w=8+rand()*15,h=20+rand()*17,k=['#d9433a','#efb92f','#3f8d4d','#2f6fae','#f3efe2','#e07b2f','#8a4a9a'][Math.floor(rand()*7)];const run=2+Math.floor(rand()*4);for(let i=0;i<run&&x<W-8;i++){c.fillStyle=k;c.fillRect(x,y+42-h,w,h);c.fillStyle='#ffffff90';c.fillRect(x+2,y+42-h*.65,w-4,h*.25);x+=w+1}x+=3}c.fillStyle='#c94b36';c.fillRect(0,y+42,W,6);c.fillStyle='#ffe58a';for(let i=0;i<14;i++)c.fillRect(i*38+6,y+43,13,4)}
})
const bakery=()=>picture('bakery',384,160,(c,W,H)=>{
 const rand=maker(91),g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffeec4');g.addColorStop(1,'#c98a4b');c.fillStyle=g;c.fillRect(0,0,W,H)
 for(let r=0;r<3;r++){c.fillStyle='#6b4426';c.fillRect(0,46+r*52,W,6);for(let i=0;i<14;i++){c.fillStyle=['#c57a34','#e0a052','#a85d28','#f0cc8d'][Math.floor(rand()*4)];c.beginPath();c.ellipse(16+i*27,36+r*52,12,8+rand()*5,0,0,7);c.fill()}}
})
const face=()=>picture('galleria-clock',256,256,c=>{
 c.fillStyle='#c79a4c';c.beginPath();c.arc(128,128,127,0,7);c.fill();c.fillStyle='#fff8e6';c.beginPath();c.arc(128,128,116,0,7);c.fill();c.translate(128,128)
 for(let i=0;i<12;i++){c.save();c.rotate(i*pi/6);c.fillStyle='#22282a';c.fillRect(-4,-106,8,24);c.restore()}
 c.strokeStyle='#22282a';c.lineCap='round';c.lineWidth=9;c.beginPath();c.moveTo(0,0);c.lineTo(-56,-14);c.stroke();c.lineWidth=6;c.beginPath();c.moveTo(0,0);c.lineTo(70,-46);c.stroke()
})
const advert=n=>picture('mall-ad'+n,256,384,(c,W,H)=>{
 const [a,b,t,u]=[['#1f4f66','#f0a24a','RUN','THE NIGHT'],['#7a2f45','#f2c9a0','BLOOM','NEW SEASON'],['#254a35','#e9d9a4','EAT','WELL. SLOWLY.']][n%3],g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H)
 c.strokeStyle='#ffffff40';c.lineWidth=10;for(let i=0;i<8;i++){c.beginPath();c.arc(W*.7,H*.45,30+i*24,0,7);c.stroke()}c.fillStyle='#fff6df';c.font='92px D';c.fillText(t,18,300,W-36);c.font='28px B';c.fillText(u,20,342,W-40)
})

function plant(p,x,y,z,size=1,tall=false){
 const rand=maker(Math.round(Math.abs(x*131+z*57))+911),n=tall?20:26
 for(let i=0;i<n;i++){
   const a=i*2.4,h=(tall?.5+rand()*1.15:.18+rand()*.72)*size,r=(.16+rand()*.42)*size,o=box(p,x+Math.cos(a)*r,y+h,z+Math.sin(a)*r,.13*size,.62*size,.035,leaf[(i*7)%4],new T.ConeGeometry(.5,1,4))
   o.rotation.set(.9*Math.sin(a),-a,-.9*Math.cos(a))
 }
 if(tall)cyl(p,x,y+.5*size,z,.07,size,.07,0x6d4c31)
}
// ---- Balustrades and escalators ------------------------------------------
const glass=(p,x,y,z,w,h,a=0)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),pane);o.position.set(x,y,z);o.rotation.y=a;p.add(o)}
function balustrade(p,[x,z,y,w,d,h]){
 const along=w>d,len=Math.max(w,d),q=at(p,x,z,along?0:pi/2,y),n=Math.max(1,Math.round(len/2.1))
 box(q,0,h-.03,0,len,.07,.1,brass);box(q,0,.05,0,len,.1,.13,0x8f7340);glass(q,0,h/2+.02,0,len-.04,h-.2)
 for(let i=0;i<=n;i++)box(q,(i/n-.5)*(len-.05),h/2,0,.045,h,.07,0xb08a49)
 // A deep pale band and a warm line of light run under every edge.
 if(y<9||len>9){box(q,0,-.27,0,len,.5,.24,stone);box(q,0,-.54,0,len,.045,.1,warm)}
}
// The treads are a moving part of their own. Each lane slips along by one step
// and starts again, under a comb plate at the top.
const lanes=[]
function escalator(stage,p,[x,w,a,b,lo,hi]){
 const run=b-a,len=Math.hypot(run,hi-lo),n=Math.round((hi-lo)/.21),way=Math.sign(run),lane=w/2-.42
 box(p,x,hi-.035,b-run/n/2,w-.2,.03,Math.abs(run)/n,0x98a1a5)
 for(const s of signs){const belt=at(stage,0,0);lanes.push({belt,up:s<0,rise:(hi-lo)/n,run:run/n});for(let i=0;i<n;i++){
   const top=lo+(hi-lo)*(i+.6)/n,z=a+run*(i+.5)/n;box(belt,x+s*w/4,top-.13,z,lane,.26,Math.abs(run)/n+.01,0x5d666b);box(belt,x+s*w/4,top+.003,z-run/n*.42,lane-.06,.01,.045,0xe5c24c)
   for(let k=-2;k<=2;k++)box(belt,x+s*w/4+k*lane*.18,top+.002,z,.05,.008,Math.abs(run)/n*.8,0x3b4347)
 }}
 for(const u of [-1,0,1]){
   const at0=x+u*(w/2-.035);rail(p,[at0,lo+.08,a],[at0,hi+.08,b],.24,0x9aa3a6);rail(p,[at0,lo+1.0,a],[at0,hi+1.0,b],.1,0x15191b);rail(p,[at0,lo+.93,a],[at0,hi+.93,b],.06,0xb9c0c2)
   const o=new T.Mesh(new T.PlaneGeometry(len,.8),pane);o.position.set(at0,(lo+hi)/2+.55,(a+b)/2);o.rotation.set(0,-way*pi/2,0);o.rotateZ(Math.atan2(hi-lo,Math.abs(run)));p.add(o)
   for(const [z,y] of [[a,lo],[b,hi]]){const e=z===a?-way:way;box(p,at0,y+.5,z+e*.24,.1,1.0,.5,0x9aa3a6);box(p,at0,y+1.02,z+e*.22,.1,.1,.56,0x15191b)}
 }
 for(const [z,y,e] of [[a,lo,-way],[b,hi,way]])box(p,x,y+.012,z+e*.5,w-.2,.02,1.05,0x98a1a5)
 rail(p,[x,lo-.32,a],[x,hi-.32,b],.4,stone).scale.x=w
}
// ---- Shops ----------------------------------------------------------------
function shop(p,s,k,f){
 const y=4.8*f,n=(s>0?1:0)+(k>0?2:0)+f*4,[name,line,c,kind]=trades[n],q=at(p,0,0,0,y),turn=-s*pi/2
 // Lit shelving fills the back wall, with real boards standing in front of it.
 for(let i=0;i<3;i++){const z=k*(4.4+i*4.5);print(q,s*20.95,1.95,z,4.2,3.1,wares(kind),turn);for(let j=0;j<4;j++)box(q,s*20.86,.62+j*.78,z,.24,.04,4.24,oak);for(const u of signs)box(q,s*20.86,1.95,z+u*2.16,.26,3.2,.07,dark);box(q,s*20.8,3.58,z,.1,.06,4.2,pale)}
 for(const z of [2.4,16.4])print(q,s*18.2,1.9,k*(z>9?18.88:.24),3,2.6,z>9?advert(n):wares(kind),(z>9)===(k>0)?pi:0)
 sign(q,s*14.72,3.98,k*9.5,8.4,.72,name,hex(c),'#ffe4b0',turn);sign(q,s*14.725,3.5,k*9.5,3.2,.24,line,hex(c),'#e9d8b6',turn)
 box(q,s*14.7,3.32,k*9.5,.08,.05,18.6,warm);box(q,s*18,.012,k*9.6,5.9,.02,18.5,masonry(slab,up(c,2.9)))
 // Display glass over each low wall. It breaks like every other window.
 for(const [z,w] of [[1.21,2.3],[9.61,7.1],[17.94,2.0]]){glazing(q,s*14.9,2.18,k*z,w,2.26,turn);box(q,s*14.9,1.04,k*z,.34,.06,w+.1,brass)
   const m=Math.max(1,Math.round(w/2.3));for(let i=0;i<m;i++){const v=k*z+(i-(m-1)/2)*2.2,o=at(q,s*15.6,v);cyl(o,0,.45,0,.75,.9,.75,shade)
     if(kind==='clothes'||kind==='toys'&&i%2){const t=[0x30475c,0x7a4637,0x54684a][i%3];orb(o,0,2.36,0,.2,.26,.22,0xe4d6c2);cyl(o,0,1.93,0,.42,.58,.28,t);cyl(o,0,1.35,0,.32,.64,.26,0x262d33);for(const u of signs)cyl(o,u*.25,1.9,0,.1,.58,.1,t)}
     else if(kind==='shoes')for(const u of signs){box(o,u*.17,1.0,0,.13,.12,.34,[0xf4f3ec,0xc73f39,0x2f5d8e][i%3]);box(o,u*.17,.925,.02,.14,.05,.4,white)}
     else{box(o,0,1.08,0,.44,.36,.34,up(c,2));box(o,.1,1.34,.05,.24,.18,.22,0xe5c67e)}}}
 for(const z of [4.2,14.8]){const o=at(q,s*14.6,k*z);box(o,0,.014,0,1.5,.02,2.1,0x4b4038)}
}
function shopPiece(p,[x,z,y,w,d,h]){
 const n=(x>0?1:0)+(z>0?2:0)+(y>3?4:0),[,,c,kind]=trades[n]
 if(d>4){box(p,x,y+h/2-.1,z,w-.1,h-.2,d-.1,oak);box(p,x,y+h-.03,z,w,.06,d,0xe6d2ad);for(const s of signs)print(p,x+s*(w/2-.03),y+.8,z,d-.3,1.2,wares(kind),s*pi/2);for(let i=0;i<6;i++)box(p,x+((i%2)-.5)*.8,y+h+.13,z+(i-2.5)*.72,.42,.24,.4,[up(c,2.2),0xe9dcc0,0xc9503f][i%3])}
 else{box(p,x,y+h/2-.03,z,w,h-.06,d,up(c,1.7));box(p,x,y+h-.03,z,w+.02,.07,d+.02,0xe4d3b4);box(p,x-.5,y+h+.16,z,.42,.32,.3,dark);print(p,x-.5,y+h+.17,z+.16,.34,.22,picture('till',64,48,(q,W,H)=>{q.fillStyle='#8fe0ff';q.fillRect(0,0,W,H);q.fillStyle='#164a63';for(let i=0;i<4;i++)q.fillRect(6,6+i*10,40-i*6,5)}));box(p,x+.5,y+h+.1,z,.5,.2,.3,0xead9b8)}
}
// ---- Kiosks and food hall -------------------------------------------------
function clock(p,[x,z,y,w,d,h]){
 box(p,x,y+.56,z,w,1.12,d,tiled(0x2d7a5c));box(p,x,1.15,z,w+.06,.08,d+.06,0xe9dcc2);box(p,x,.05,z,w+.04,.1,d+.04,brass)
 box(p,x,2.2,z,w-1.3,2.1,d-1.3,dark);box(p,x,2.95,z,w,.5,d,tiled(0x2d7a5c));box(p,x,2.68,z,w+.03,.05,d+.03,warm);box(p,x,h-.95,z,w*.52,1.9,d*.52,tiled(0x2d7a5c));box(p,x,h-.03,z,w*.55,.1,d*.55,brass)
 for(const a of [0,pi/2,pi,-pi/2]){const q=at(p,x,z,a);print(q,0,h-.88,d*.27,1.36,1.36,face(),0);print(q,0,1.95,d/2-.62,w-1.5,1.3,bakery());for(const u of signs)box(q,u*(w/2-.09),2,d/2-.09,.1,1.6,.1,brass)
   for(let i=0;i<4;i++)plant(q,-1.2+i*.8,3.1,d/2-.2,.62);box(q,-.9,1.35,d/2-.32,.6,.34,.4,0xb9c0c2);cyl(q,-.9,1.6,d/2-.32,.12,.2,.12,brass);for(let i=0;i<5;i++)cyl(q,.2+i*.16,1.28,d/2-.3,.09,.18,.09,white)}
}
function pot(p,[x,z,y,w,d,h]){
 if(w<2&&d<2){cyl(p,x,y+h*.32,z,w,h*.64,d,0xc4933f);for(let i=0;i<22;i++){const a=i*pi/11;box(p,x+Math.cos(a)*w/2,y+h*.32,z+Math.sin(a)*d/2,.06,h*.6,.06,0xe0b25a)}cyl(p,x,y+h*.65,z,w+.05,.05,d+.05,brass);cyl(p,x,y+h*.66,z,w-.16,.04,d-.16,0x2e241c);plant(p,x,y+h*.6,z,.95)}
 else{box(p,x,y+h*.3,z,w,h*.6,d,0xc4933f);const n=Math.round(w/.16);for(let i=0;i<n;i++)for(const s of signs)box(p,x+(i/(n-1)-.5)*(w-.06),y+h*.3,z+s*d/2,.06,h*.56,.04,0xe0b25a);box(p,x,y+h*.61,z,w+.05,.05,d+.05,brass);for(let i=0;i<Math.round(w);i++)plant(p,x+(i-(Math.round(w)-1)/2)*.95,y+h*.56,z,.85)}
}
function stall(p,[x,z,y,w,d,h],n){
 box(p,x,y+.42,z,w,.84,d,[0x8a5a34,0xe6d9c2][n%2]);if(n%2===0)for(let i=0;i<14;i++)for(const s of signs)box(p,x+(i/13-.5)*(w-.06),y+.42,z+s*d/2,.07,.8,.03,0xa8713f);box(p,x,y+.87,z,w+.05,.06,d+.05,brass);box(p,x,y+.03,z,w+.06,.05,d+.06,warm)
 for(let i=0;i<12;i++){const u=((i*.618)%1-.5)*(w-.5),v=((i*.382)%1-.5)*(d-.5);box(p,x+u,y+.98+.05*(i%2),z+v,.22,.18+.1*(i%2),.22,[0xf1e4d1,0xd28b96,0x2f3a44,0xe2b45f][i%4])}
 for(const s of signs)for(const t of signs)box(p,x+s*(w/2-.08),y+1.55,z+t*(d/2-.08),.035,1.4,.035,brass);for(const s of signs){box(p,x,y+2.25,z+s*(d/2-.08),w-.12,.035,.035,brass);box(p,x+s*(w/2-.08),y+2.25,z,.035,.035,d-.12,brass)}
}
function aisle(p,[x,z,y,w,d,h],n){
 box(p,x,y+h/2,z,w-.1,h,d,0xdcd9cf);box(p,x,y+.08,z,w,.16,d,0x9c3a2e);for(const s of signs)print(p,x+s*(w/2-.04),y+.9,z,d-.06,h-.2,grocery(n+(s>0?1:0)),s*pi/2)
 for(const s of signs){print(p,x,y+.9,z+s*(d/2+.008),w-.16,h-.24,grocery(n+2),s>0?0:pi);sign(p,x,y+2.75,z+s*(d/2-.3),.95,.36,['FRUIT','BREAD','TEA','PASTA','SNACKS','DAIRY'][n%6],'#1d3838','#ffe7b8',s>0?0:pi)}
 for(let i=0;i<7;i++)box(p,x,y+h+.11,z+(i-3)*.6,.5,.22,.46,[0xd9433a,0xefb92f,0x3f8d4d,0xe9e2d0][(i+n)%4])
}
function checkout(p,[x,z,y,w,d,h]){
 box(p,x,y+.42,z,w,.84,d,0x3a474b);box(p,x,y+.88,z,w,.08,d,0xd8d5c9);box(p,x,y+.93,z+d*.15,w*.62,.02,d*.6,0x1d2224);box(p,x-w*.2,y+1.15,z-d*.32,.4,.4,.12,dark);print(p,x-w*.2,y+1.17,z-d*.32+.065,.34,.28,wares('phones'));cyl(p,x+w*.36,y+1.5,z-d*.4,.05,1.4,.05,steel);cyl(p,x+w*.36,y+2.25,z-d*.4,.24,.28,.24,lit(0x9dffb6))
}
function table(p,[x,z,y,w,d,h]){
 cyl(p,x,y+.74,z,1.04,.06,1.04,0xc58d50);cyl(p,x,y+.37,z,.1,.74,.1,iron);cyl(p,x,y+.03,z,.6,.05,.6,iron)
 for(let i=0;i<4;i++){const a=i*pi/2+pi/4,q=at(p,x+Math.cos(a)*.72,z+Math.sin(a)*.72,-a-pi/2,y);round(q,0,.46,0,.44,.09,.42,0x8d5a3a,.03);round(q,0,.76,-.2,.44,.5,.06,0x8d5a3a,.03);for(const u of signs)for(const v of signs)box(q,u*.17,.22,v*.16,.035,.44,.035,iron)}
 cyl(p,x+.2,y+.83,z,.09,.12,.09,white);cyl(p,x-.2,y+.86,z+.1,.12,.18,.12,0x4d7a63);plant(p,x-.2,y+.88,z+.1,.24)
}
// ---- Roof -----------------------------------------------------------------
function vault(p){
 const point=(u,z)=>[-23.9*Math.cos(u*pi),14.05+5.6*Math.sin(u*pi),z],n=18,metal=0x59666d,sky=new T.MeshBasicMaterial({color:0x8db9d8,transparent:true,opacity:.09,depthWrite:false,side:T.DoubleSide})
 for(let j=0;j<=16;j++)for(let i=0;i<n;i++)rail(p,point(i/n,-32+j*4),point((i+1)/n,-32+j*4),j%4?.13:.26,metal)
 for(let i=1;i<n;i++){const [x,y]=point(i/n,0);box(p,x,y,0,.09,.09,64,metal)}
 const v=[],id=[];for(let i=0;i<=n;i++)for(const z of [-32,32])v.push(...point(i/n,z));for(let i=0;i<n;i++)id.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(id);p.add(new T.Mesh(g,sky))
 for(const s of signs){box(p,s*23.7,13.95,0,.5,.3,64,stone);for(let i=0;i<16;i++)box(p,s*23.72,12,-30+i*4,.22,4,.42,shade)
   // Gable ends close the vault.
   for(let i=1;i<n;i++){const [x,y]=point(i/n,0);box(p,x,(14+y)/2,s*31.9,.1,y-14,.1,metal)}}
}
function ring(p,x,y,z,r){
 const o=box(p,x,y,z,1,1,1,brass,new T.TorusGeometry(r,.075,6,40));o.rotation.x=pi/2;const g=box(p,x,y-.06,z,1,1,1,pale,new T.TorusGeometry(r,.05,6,40));g.rotation.x=pi/2
 for(let i=0;i<6;i++){const a=i*pi/3;rail(p,[x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(a)*r*.5,18.4,z+Math.sin(a)*r*.5],.018,0x8f7a4e)}
}
export function buildBrent(stage,data,lights){
 daylight(stage);stage.fog=new T.FogExp2(0xb9b0a2,.0046)
 lanes.length=0
 const root=new T.Group();stage.add(root);horizon(root,[[-52,-40,15,14,40],[56,-22,14,14,46],[48,58,15,13,36],[-60,36,16,15,44]])
 for(const [a,b,c,d,y,,t] of data.slabs){
   const w=b-a,l=d-c,x=(a+b)/2,z=(c+d)/2;box(root,x,y-t/2,z,w,t,l,terrazzo(y?0xf0ede6:0xeeebe4));if(y)box(root,x,y-t-.012,z,w,.02,l,stone)
 }
 // Dark inlaid bands lead to the clock, the food hall and the escalators.
 for(const x of [-10.2,-3.6,3.6,10.2])box(root,x,.008,0,.34,.014,38,0x6d5a4c);for(const z of [-18.6,-9,-.8,8,18.6])box(root,0,.0085,z,20.8,.014,.34,0x6d5a4c)
 // Lowered ceilings over the upper shops, walkway and south hall.
 for(const s of signs){box(root,s*17.35,9.56,4,12.9,.14,40,stone);box(root,s*10.98,9.62,4,.3,.6,40,stone);box(root,s*10.8,9.36,4,.08,.05,40,warm)}
 box(root,0,9.56,28,47.6,.14,8,stone);box(root,0,9.62,24,22,.6,.3,stone)
 for(const r of data.ramps)if(r[6]==='escalator')escalator(stage,root,r)
 else{stairs(root,r,masonry(slab,0xe2d8c7),0xe9bd55);handrail(root,Math.sign(r[0])*(18.8+Math.sign(Math.abs(r[0])-18.8)*.2),r[2],r[3],r[4],r[5],brass)}
 let stalls=0,aisles=0
 for(const o of data.solids){
   const [x,z,y,w,d,h,type,c,kind]=o,s=Math.sign(x)||1
   if(kind==='slope')continue
   if(kind==='glass'||kind==='steel')balustrade(root,o)
   else if(kind==='spine')box(root,x,y+h/2,z,w,h,d,tiled(0x5f9a86))
   else if(kind==='core')box(root,x,y+h/2,z,w,h,d,stone)
   else if(kind==='display'){box(root,x,y+h/2,z,w,h,d,0xd8ccb8);box(root,x,y+.06,z,w+.04,.12,d,brass)}
   else if(kind==='pillar'){round(root,x,y+h/2,z,w,h,d,0xddd2bf,.14);for(const u of [0,4.8])for(const v of [.16,2.6])if(u+v<h)box(root,x,u+v,z,w+.05,v<1?.3:.07,d+.05,v<1?0xb59d7c:brass)
     for(const u of [0,4.8]){const q=at(root,x-s*(w/2+.06),z,-s*pi/2,u+2.75);box(q,0,0,0,.2,.6,.14,brass);box(q,0,0,.05,.13,.48,.1,warm)}}
   else if(kind==='clock')clock(root,o)
   else if(kind==='potted')pot(root,o)
   else if(kind==='grocery')aisle(root,o,aisles++)
   else if(kind==='checkout')checkout(root,o)
   else if(kind==='diner')table(root,o)
   else if(kind==='security'){box(root,x,y+h/2,z,w,h,d,0x6d5943);box(root,x,y+1.65,z-d/2-.01,w-.4,1,.03,0x9adfff);print(root,x,y+1.65,z-d/2-.03,w-.5,.9,wares('phones'),pi);sign(root,x,y+h-.26,z-d/2-.02,2.4,.34,'SECURITY','#1d3838','#ffe7b8',pi);box(root,x,y+h-.03,z,w+.1,.08,d+.1,brass)}
   else if(kind==='cafe'){box(root,x,y+h/2,z,w,h,d,tiled(0x2d7a5c));print(root,x,y+1.75,z+d/2+.01,w-1,1.5,bakery());sign(root,x,y+2.66,z+d/2+.02,5.4,.36,'THE UPPER CRUST','#1d3a32','#ffe3ab');box(root,x,y+h-.02,z,w+.2,.1,d+.2,brass)}
   else if(kind==='counter'){
     if(type==='Oak'&&w<3)stall(root,o,stalls++)
     else if(w>4){box(root,x,y+h/2-.03,z,w,h-.06,d,tiled(type==='Oak'?0x2d7a5c:0x3f7f86));box(root,x,y+h-.03,z,w+.05,.08,d+.08,0xe9dcc2);print(root,x-w*.2,y+h+.24,z+d*.1,w*.4,.44,bakery());box(root,x-w*.2,y+h+.24,z-.05,w*.42,.5,.24,0xcfd6d4);for(let i=0;i<6;i++)cyl(root,x+.5+i*.3,y+h+.1,z,.12,.2,.12,white)}
     else{round(root,x,y+h*.38,z,w,h*.76,d,0xd9cdb9,.08);box(root,x,y+h*.79,z,w-.2,.08,d-.2,oak);pot(root,[x,z,y+h*.7,w*.42,w*.42,.6])}
   }else if(kind==='furniture'){
     if(type==='Paint'&&w>20){box(root,x,y+h/2,z,w,h,d,0x1d3838);sign(root,x,y+h/2,z+d/2+.01,6.4,.76,'FOOD HALL','#1d3838','#ffe7b8');box(root,x,y+.02,z+d/2,w,.05,.08,warm)}
     else if(type==='Paint')box(root,x,y+h/2,z,w,h,d,trades[(x>0?1:0)+(z>0?2:0)+(y>6?4:0)][2])
     else if(type==='Steel'){box(root,x,y+h/2,z,w,h,d,0xcfd6d6);print(root,x,y+.9,z+d/2+.01,w-.2,h-.35,grocery(9));box(root,x,y+h-.1,z+d/2,w,.12,.08,lit(0xdff6ff));sign(root,x,y+2.3,z+d/2-.3,2.6,.46,'CHILLED','#235c73','#e9fbff')}
     else shopPiece(root,o)
   }else if(type==='Steel')box(root,x,y+h/2,z,w,h,d,dark)
   else if(Math.abs(x)>23||Math.abs(z)>31){box(root,x,y+h/2,z,w,h,d,0xdacfbc);for(const v of [4.55,9.4])box(root,x,v,z,w+.06,.12,d+.06,brass)}
   else box(root,x,y+h/2,z,w,h,d,up(c,1.02))
 }
 for(const s of signs)for(const k of signs)for(const f of [0,1])shop(root,s,k,f)
 vault(root);ring(root,0,10.4,3.3,3.1);ring(root,0,9.3,3.3,2.1);ring(root,0,8.4,3.3,1.25);ring(root,0,10.2,16.9,2.1);ring(root,0,9.4,16.9,1.3);ring(root,0,10.4,-11.4,2.1);ring(root,0,9.6,-11.4,1.3)
 fittings(stage,root,'brent',data,[[-23.8,-10.9,-16,24,9.49],[10.9,23.8,-16,24,9.49],[-23.8,23.8,24,32,9.49]],([x,h,z],shine)=>{
   const under=data.slabs.some(q=>q[4]>h-.05&&x>q[0]&&x<q[1]&&z>q[2]&&z<q[3])||h<9.49&&(z>24||Math.abs(x)>10.9&&z>-16)
   if(under){const top=h<4.6?4.4:h<9.24&&z<-16?9.22:9.48;if(top-h<.9){cyl(root,x,top-.02,z,.34,.05,.34,brass);cyl(root,x,top-.05,z,.25,.03,.25,shine);return true}return false}
   if(h>12){cyl(root,x,h+2,z,.02,4,.02,iron);cyl(root,x,h+.2,z,.7,.3,.7,0x2f3b38);cyl(root,x,h+.03,z,.5,.1,.5,shine)}
   else if(h<4&&Math.abs(x)<5)for(const u of [0]){cyl(root,x,h,z,.24,.24,.24,shine);rail(root,[x,h+.1,z],[x*.42,3.3,2.8+(z-2.8)*.42],.03,brass)}
   return true
 })
 // Way-finding, adverts and the name over the south hall.
 sign(root,0,8.3,23.8,9,.95,'BRENT CROSS GALLERIA','#e9dcc6','#7a5a2b',pi);sign(root,0,12.2,-31.8,9,1,'FOOD TERRACE','#1d3838','#ffe7b8')
 for(const s of signs)for(const [z,y] of [[-23.6,3.7],[23.6,3.7],[23.6,8.5]]){const k=Math.sign(z);box(root,s*12.8,y,z,1.5,.4,.08,0x0f7a4b);sign(root,s*12.8,y,z-k*.05,1.4,.34,'EXIT   /   STAIRS','#0f7a4b','#f1fff4',k>0?pi:0)}
 for(const [n,x,z,a] of [[0,-15.38,24.6,0],[1,15.38,24.6,0],[2,-10.6,31.7,pi],[0,6.6,31.7,pi]]){const q=at(root,x,z,a);box(q,0,1.75,-.04,1.7,2.4,.08,brass);print(q,0,1.75,.012,1.56,2.26,advert(n))}
 for(const [x,z,a] of [[7.2,13.2,0],[-1.6,-15.2,pi/2]]){const q=at(root,x,z,a);round(q,0,.23,0,2.1,.46,.62,0xcfc3b0,.05);box(q,0,.03,0,2.0,.05,.5,warm)}
 const belts=[...lanes];for(const l of belts)batch(l.belt)
 finish(stage,root,t=>{
   for(const {belt,up,rise,run} of belts){
     const u=t*escalatorPace/Math.abs(run)%1,k=up?u-1:-u
     belt.position.set(0,rise*k,run*k);belt.updateMatrix();belt.updateMatrixWorld(true)
   }
 })
 stage.userData.lightTower=()=>towerLighting(stage,lights,data,'brent',true)
}
