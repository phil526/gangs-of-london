// Brent Cross Galleria. Two floors of shops round a clock court, a food hall to
// the north with a terrace above it, and a glass barrel vault over everything.
import * as T from 'three'
import {orb,round,batch} from './world.js'
import {escalatorPace} from './storeys.js'
import {masonry,slab} from './materials.js'
import {daylight} from './sky.js'
import {finish} from './new-districts.js'
import {sheet,surface} from './tower-textures.js'
import {galleriaArt} from './tower-print.js'
import {runTrains,trains} from './mall-fittings.js'
import {runScreens} from './estate-glass.js'
import {aisle,checkout,counterTop,dressGalleria,foliage,freezer,shop,shopPiece,stallGoods,tableTop} from './galleria-life.js'
let S
import {tiled,terrazzo,towerLighting} from './tower-light.js'
import {signs,iron,steel,cream,white,picture,lit,hex,up,maker,stairs,handrail,windowPane,fittings,horizon,at,rail,print,sign,box,cyl,pi} from './tower-kit.js'

const stone=0xe6ddcd,shade=0xcfc4b1,brass=0xb39358,dark=0x24292c,oak=0xa06d3f,green=0x1f5a45,trim=0x8f7340
const warm=lit(0xffd9a0),pale=lit(0xfff1d6),pane=new T.MeshBasicMaterial({color:0xa9dce2,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide})
// Four trades on each floor. Each has a sign, a colour and its own shelves.
const trades=[['STRIDE','SPORTS SHOES',0x21323f,'shoes'],['HARLOW & FINCH','MENSWEAR',0x33302b,'clothes'],['PAPER MOON','BOOKS',0x1f4a44,'books'],['OCTAVE','RECORDS',0x4a2436,'records'],
 ['LUMA','PHONES',0x263a5c,'phones'],['WILLOW','HOME',0x4a4a30,'home'],['BLOOM','BEAUTY',0x6a3444,'jars'],['TINKER & CO','TOYS',0x2a4f6b,'toys']]
const face=()=>picture('galleria-clock',256,256,c=>{
 c.fillStyle='#c79a4c';c.beginPath();c.arc(128,128,127,0,7);c.fill();c.fillStyle='#fff8e6';c.beginPath();c.arc(128,128,116,0,7);c.fill();c.translate(128,128)
 for(let i=0;i<12;i++){c.save();c.rotate(i*pi/6);c.fillStyle='#22282a';c.fillRect(-4,-106,8,24);c.restore()}
 c.strokeStyle='#22282a';c.lineCap='round';c.lineWidth=9;c.beginPath();c.moveTo(0,0);c.lineTo(-56,-14);c.stroke();c.lineWidth=6;c.beginPath();c.moveTo(0,0);c.lineTo(70,-46);c.stroke()
})
// ---- Balustrades and escalators ------------------------------------------
const glass=(p,x,y,z,w,h,a=0)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),pane);o.position.set(x,y,z);o.rotation.y=a;p.add(o)}
function balustrade(p,[x,z,y,w,d,h]){
 const along=w>d,len=Math.max(w,d),q=at(p,x,z,along?0:pi/2,y),n=Math.max(1,Math.round(len/2.1))
 box(q,0,h-.03,0,len,.07,.1,brass);box(q,0,.05,0,len,.1,.13,0x8f7340);glass(q,0,h/2+.02,0,len-.04,h-.2)
 for(let i=0;i<=n;i++)box(q,(i/n-.5)*(len-.05),h/2,0,.045,h,.07,0xb08a49)
 // A deep pale band and a warm line of light run under every edge.
 if(y<9||len>9){box(q,0,-.27,0,len,.5,.24,surface('travertine',0xeae1d0));box(q,0,-.54,0,len,.045,.1,warm)}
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
// ---- Kiosks and food hall -------------------------------------------------
function clock(p,[x,z,y,w,d,h]){
 box(p,x,y+.56,z,w,1.12,d,tiled(0x2d7a5c));box(p,x,1.15,z,w+.06,.08,d+.06,0xe9dcc2);box(p,x,.05,z,w+.04,.1,d+.04,brass)
 box(p,x,2.2,z,w-1.3,2.1,d-1.3,dark);box(p,x,2.95,z,w,.5,d,tiled(0x2d7a5c));box(p,x,2.68,z,w+.03,.05,d+.03,warm);box(p,x,h-.95,z,w*.52,1.9,d*.52,tiled(0x2d7a5c));box(p,x,h-.03,z,w*.55,.1,d*.55,brass)
 for(const a of [0,pi/2,pi,-pi/2]){const q=at(p,x,z,a);print(q,0,h-.88,d*.27,1.36,1.36,face(),0);S.put(q,'bakery',0,1.95,d/2-.62,w-1.5,1.3);for(const u of signs)box(q,u*(w/2-.09),2,d/2-.09,.1,1.6,.1,brass)
   for(let i=0;i<4;i++)foliage(q,S,-1.2+i*.8,3.1,d/2-.2,.85,i);S.put(q,'menu',w/2-.62,2.1,d/2-.12,.62,.42);box(q,-.9,1.35,d/2-.32,.6,.34,.4,0xb9c0c2);cyl(q,-.9,1.6,d/2-.32,.12,.2,.12,brass);for(let i=0;i<5;i++)cyl(q,.2+i*.16,1.28,d/2-.3,.09,.18,.09,white)}
}
function pot(p,[x,z,y,w,d,h]){
 if(w<2&&d<2){cyl(p,x,y+h*.32,z,w,h*.64,d,0xc4933f);for(let i=0;i<22;i++){const a=i*pi/11;box(p,x+Math.cos(a)*w/2,y+h*.32,z+Math.sin(a)*d/2,.06,h*.6,.06,0xe0b25a)}cyl(p,x,y+h*.65,z,w+.05,.05,d+.05,brass);cyl(p,x,y+h*.66+.006,z,w-.16,.04,d-.16,0x2e241c);foliage(p,S,x,y+h*.6,z,1.35);for(let i=0;i<3;i++)foliage(p,S,x+.45*Math.cos(i*2.1),y+h*.58,z+.45*Math.sin(i*2.1),.85,i)}
 else{box(p,x,y+h*.3,z,w,h*.6,d,0xc4933f);const n=Math.round(w/.16);for(let i=0;i<n;i++)for(const s of signs)box(p,x+(i/(n-1)-.5)*(w-.06),y+h*.3,z+s*d/2,.06,h*.56,.04,0xe0b25a);box(p,x,y+h*.61,z,w+.05,.05,d+.05,brass);for(let i=0;i<Math.round(w);i++)foliage(p,S,x+(i-(Math.round(w)-1)/2)*.95,y+h*.56,z,1.15,i)}
}
function stall(p,[x,z,y,w,d,h],n){
 box(p,x,y+.42,z,w,.84,d,[0x8a5a34,0xe6d9c2][n%2]);if(n%2===0)for(let i=0;i<14;i++)for(const s of signs)box(p,x+(i/13-.5)*(w-.06),y+.42,z+s*d/2,.07,.8,.03,0xa8713f);box(p,x,y+.87,z,w+.05,.06,d+.05,brass);box(p,x,y+.03,z,w+.06,.05,d+.06,warm)
 stallGoods(p,S,x,y+.9,z,w,d,n)
 for(const s of signs)for(const t of signs)box(p,x+s*(w/2-.08),y+1.55,z+t*(d/2-.08),.035,1.4,.035,brass);for(const s of signs){box(p,x,y+2.25,z+s*(d/2-.08),w-.12,.035,.035,brass);box(p,x+s*(w/2-.08),y+2.25,z,.035,.035,d-.12,brass)}
}
function table(p,[x,z,y,w,d,h]){
 cyl(p,x,y+.74,z,1.04,.06,1.04,0xc58d50);cyl(p,x,y+.37,z,.1,.74,.1,iron);cyl(p,x,y+.03,z,.6,.05,.6,iron)
 for(let i=0;i<4;i++){const a=i*pi/2+pi/4,q=at(p,x+Math.cos(a)*.72,z+Math.sin(a)*.72,-a-pi/2,y);round(q,0,.46,0,.44,.09,.42,0x8d5a3a,.03);round(q,0,.76,-.2,.44,.5,.06,0x8d5a3a,.03);for(const u of signs)for(const v of signs)box(q,u*.17,.22,v*.16,.035,.44,.035,iron)}
 tableTop(p,S,x,y,z,Math.round(Math.abs(x*7+y)));foliage(p,S,x-.05,y+.79,z-.06,.26)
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
 lanes.length=trains.length=0;S=sheet();galleriaArt(S)
 const root=new T.Group();stage.add(root);horizon(root,[[-52,-40,15,14,40],[56,-22,14,14,46],[48,58,15,13,36],[-60,36,16,15,44]])
 for(const [a,b,c,d,y,,t] of data.slabs){
   const w=b-a,l=d-c,x=(a+b)/2,z=(c+d)/2;box(root,x,y-t/2,z,w,t,l,surface('chips',y?0xb8b1a5:0xb2aca0));if(y)box(root,x,y-t-.012,z,w,.02,l,surface('ceiling tiles',0xe4dfd3))
 }
 // Dark inlaid bands lead to the clock, the food hall and the escalators.
 for(const x of [-10.2,-3.6,3.6,10.2])box(root,x,.008,0,.34,.014,38,0x6d5a4c);for(const z of [-18.6,-9,-.8,8,18.6])box(root,0,.0085,z,20.8,.014,.34,0x6d5a4c)
 // Lowered ceilings over the upper shops, walkway and south hall.
 for(const s of signs){box(root,s*17.35,9.56,4,12.9,.14,40,surface('ceiling tiles',0xe4dfd3));box(root,s*10.98,9.62,4,.3,.6,40,stone);box(root,s*10.8,9.36,4,.08,.05,40,warm)}
 box(root,0,9.56,28,47.6,.14,8,surface('ceiling tiles',0xe4dfd3));box(root,0,9.62,24,22,.6,.3,stone)
 for(const r of data.ramps)if(r[6]==='escalator')escalator(stage,root,r)
 else{stairs(root,r,surface('travertine',0xd9cfbd),0xe9bd55);handrail(root,Math.sign(r[0])*(18.8+Math.sign(Math.abs(r[0])-18.8)*.2),r[2],r[3],r[4],r[5],brass)}
 let stalls=0,aisles=0
 for(const o of data.solids){
   const [x,z,y,w,d,h,type,c,kind]=o,s=Math.sign(x)||1
   if(kind==='slope'||kind==='gate'||kind==='board')continue
   if(kind==='glass'||kind==='steel')balustrade(root,o)
   else if(kind==='spine')box(root,x,y+h/2,z,w,h,d,tiled(0x5f9a86))
   else if(kind==='core')box(root,x,y+h/2,z,w+.012,h,d+.012,surface('travertine',0xe6dece))
   else if(kind==='display'){box(root,x,y+h/2,z,w,h,d,surface('travertine',0xe2d8c6));box(root,x,y+.06,z,w+.04,.12,d,brass)}
   else if(kind==='pillar'){round(root,x,y+h/2,z,w,h,d,surface('travertine',0xe9e0cf),.14);for(const u of [0,4.8])for(const v of [.16,2.6])if(u+v<h)box(root,x,u+v,z,w+.05,v<1?.3:.07,d+.05,v<1?0xb59d7c:brass)
     for(const u of [0,4.8]){const q=at(root,x-s*(w/2+.06),z,-s*pi/2,u+2.75);box(q,0,0,0,.2,.6,.14,brass);box(q,0,0,.05,.13,.48,.1,warm)}}
   else if(kind==='clock')clock(root,o)
   else if(kind==='potted')pot(root,o)
   else if(kind==='grocery')aisle(root,S,o,aisles++)
   else if(kind==='checkout')checkout(root,S,o)
   else if(kind==='diner')table(root,o)
   else if(kind==='security'){box(root,x,y+h/2,z,w,h,d,0x6d5943);box(root,x,y+1.65,z-d/2-.01,w-.4,1,.03,0x9adfff);for(let i=0;i<8;i++)S.put(root,['notice','directory','sale1','notice'][i%4],x+(i%4-1.5)*.78,y+1.88-Math.floor(i/4)*.46,z-d/2-.03,.7,.4,{yaw:pi,tint:0x9fc6d6});sign(root,x,y+h-.26,z-d/2-.02,2.4,.34,'SECURITY','#1d3838','#ffe7b8',pi);box(root,x,y+h-.03,z,w+.1,.08,d+.1,brass)}
   else if(kind==='cafe'){box(root,x,y+h/2,z,w,h,d,tiled(0x2d7a5c));S.put(root,'bakery',x-w*.12,y+1.75,z+d/2+.012,w*.66,1.5);S.put(root,'menu',x+w*.36,y+1.8,z+d/2+.014,1.9,1.28);sign(root,x,y+2.66,z+d/2+.02,5.4,.36,'THE UPPER CRUST','#1d3a32','#ffe3ab');box(root,x,y+h-.02,z,w+.2,.1,d+.2,brass)}
   else if(kind==='counter'){
     if(type==='Oak'&&w<3)stall(root,o,stalls++)
     else if(w>4){box(root,x,y+h/2-.03,z,w,h-.06,d,tiled(type==='Oak'?0x2d7a5c:0x3f7f86));box(root,x,y+h-.03,z,w+.05,.08,d+.08,0xe9dcc2);box(root,x-w*.2,y+h+.24,z-.05,w*.42,.5,.24,0xcfd6d4);S.put(root,'bakery',x-w*.2,y+h+.24,z+.075,w*.4,.44);counterTop(root,S,x,y+h,z,w,d,0)}
     else{round(root,x,y+h*.38,z,w,h*.76,d,0xd9cdb9,.08);box(root,x,y+h*.79,z,w-.2,.08,d-.2,oak);pot(root,[x,z,y+h*.7,w*.42,w*.42,.6])}
   }else if(kind==='furniture'){
     if(type==='Paint'&&w>20){box(root,x,y+h/2,z,w,h,d,0x1d3838);sign(root,x,y+h/2,z+d/2+.01,6.4,.76,'FOOD HALL','#1d3838','#ffe7b8');box(root,x,y+.02,z+d/2,w,.05,.08,warm)}
     else if(type==='Paint')box(root,x,y+h/2,z,w,h,d,trades[(x>0?1:0)+(z>0?2:0)+(y>6?4:0)][2])
     else if(type==='Steel'){freezer(root,S,o)}
     else{const n=(x>0?1:0)+(z>0?2:0)+(y>3?4:0);shopPiece(root,S,o,n,trades[n])}
   }else if(type==='Steel')box(root,x,y+h/2,z,w+.024,h,d+.024,dark)
   else if(Math.abs(x)>23||Math.abs(z)>31){box(root,x,y+h/2,z,w,h,d,surface('travertine',0xe4dac8));for(const v of [4.55,9.4])box(root,x,v,z,w+.06,.12,d+.06,brass)}
   else box(root,x,y+h/2,z,w,h,d,surface('paper3',up(c,1.18)))
 }
 for(const s of signs)for(const k of signs)for(const f of [0,1]){const n=(s>0?1:0)+(k>0?2:0)+f*4;shop(stage,root,S,s,k,f,n,trades[n])}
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
 for(const [n,x,z,a] of [[0,-15.38,24.6,0],[1,15.38,24.6,0],[2,-10.6,31.7,pi],[0,6.6,31.7,pi]]){const q=at(root,x,z,a);box(q,0,1.75,-.04,1.7,2.4,.08,brass);S.put(q,'sale'+n,0,1.75,.012,1.56,2.2)}
 dressGalleria(root,S,data)
 const belts=[...lanes];for(const l of belts)batch(l.belt)
 finish(stage,root,t=>{
   runTrains(t);runScreens(t)
   for(const {belt,up,rise,run} of belts){
     const u=t*escalatorPace/Math.abs(run)%1,k=up?u-1:-u
     belt.position.set(0,rise*k,run*k);belt.updateMatrix();belt.updateMatrixWorld(true)
   }
 })
 S.cut(root)
 stage.userData.lightTower=()=>towerLighting(stage,lights,data,'brent',true)
}
