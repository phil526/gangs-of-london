// Walls, floors, doorways, bathrooms and bedrooms for the flats on Alderwick
// Estate, all drawn from the plan in flat-plan.js. Surfaces laid over a wall
// stand at least 6 mm clear of it, so no two ever fight for the same pixels.
import * as T from 'three'
import {surface} from './tower-textures.js'
import {tiled} from './tower-light.js'
import {faces,rooms,doorways,pieces,doorTop,leaves} from './flat-plan.js'
import {signs,iron,steel,brass,white,cream,lit,up,at,rail,picture,maker,windowPane,box,cyl,pi} from './tower-kit.js'
import {orb,can,bottle,mug,books} from './estate-life.js'

const ceiling=3.328
// A box against a wall: its face stands `out` from the wall and it is `deep`.
function panel(q,s,k,axis,at,dir,from,to,low,high,out,deep,m){
 const a=at+dir*(out-deep/2),b=(from+to)/2,l=to-from
 return axis==='x'?box(q,s*a,(low+high)/2,k*b,deep,high-low,l,m):box(q,s*b,(low+high)/2,k*a,l,high-low,deep,m)
}
// look: {room: {low, high, split, band, skirt, coving}}. Paint or paper to the
// split, then something plainer above it.
export function lineWalls(q,s,k,look){
 for(const [room,axis,at,dir,from,to] of faces){
   const l=look[room],deep=at>23.6?.09:.022
   for(const [a,b,low] of pieces(axis,at,from,to)){
     if(low<l.split){panel(q,s,k,axis,at,dir,a,b,low,l.split,.012,deep,l.low);panel(q,s,k,axis,at,dir,a,b,l.split,3.334,.012,deep,l.high)}
     else panel(q,s,k,axis,at,dir,a,b,low,3.334,.012,deep,l.high)
     if(!low&&l.skirt)panel(q,s,k,axis,at,dir,a,b,.012,.17,.03,.03,l.skirt),panel(q,s,k,axis,at,dir,a,b,.17,.185,.022,.02,l.skirt)
     if(l.band&&low<l.split)panel(q,s,k,axis,at,dir,a,b,l.split-.02,l.split+.02,.026,.024,l.band)
   }
   if(l.coving)for(const [h,out] of [[.045,.07],[.085,.036]])panel(q,s,k,axis,at,dir,from,to,ceiling-h,ceiling+.004,out,out,l.coving)
 }
}
export function layFloors(q,s,k,look,strip){
 for(const [name,list] of Object.entries(rooms))for(const [a,b,c,d] of list)box(q,s*(a+b)/2,.012,k*(c+d)/2,b-a,.02,d-c,look[name])
 for(const d of doorways){const m=(d.from+d.to)/2,l=d.to-d.from;d.x?box(q,s*d.x,.018,k*m,.23,.026,l,strip):box(q,s*m,.018,k*d.z,l,.026,.23,strip)}
 box(q,s*18.68,ceiling+.006,k*5.98,9.96,.012,11.82,surface('artex',0xf3eee2))
}
// A panelled door. Local x runs along it from the hinge, +z is the side to see.
// The mouldings are printed: real ones a few millimetres deep shimmer.
const doorFace=(bare,glass)=>picture('door '+bare+glass,680,1024,(c,W,H)=>{
 const r=maker(97),X=u=>u*W,Y=v=>v*H;c.fillStyle='#e6e2d9';c.fillRect(0,0,W,H)
 for(let i=0;i<(bare?420:150);i++){c.fillStyle=i%2?'#ffffff1a':bare?'#6d4a2418':'#5a50400c';c.fillRect(r()*W,0,1+r()*(bare?4:7),H)}
 for(const [y,h] of glass?[[.55,.37]]:[[.07,.44],[.57,.36]])for(const x of [.09,.54]){
   const x0=X(x),y0=Y(y),w=X(.37),l=Y(h),m=24
   const edge=(pts,k)=>{c.fillStyle=k;c.beginPath();pts.forEach(([u,v])=>c.lineTo(u,v));c.fill()}
   const bevel=(x,y,w,l,m,top,left,right,low)=>{edge([[x,y],[x+w,y],[x+w-m,y+m],[x+m,y+m]],top);edge([[x,y],[x+m,y+m],[x+m,y+l-m],[x,y+l]],left);edge([[x+w,y],[x+w,y+l],[x+w-m,y+l-m],[x+w-m,y+m]],right);edge([[x,y+l],[x+m,y+l-m],[x+w-m,y+l-m],[x+w,y+l]],low)}
   bevel(x0,y0,w,l,m,'#4e483c66','#4e483c48','#ffffff50','#ffffff78');c.fillStyle='#4e483c24';c.fillRect(x0+m,y0+m,w-2*m,l-2*m)
   bevel(x0+m+18,y0+m+18,w-2*m-36,l-2*m-36,m,'#ffffff80','#ffffff50','#4e483c40','#4e483c5c');c.fillStyle='#ffffff30';c.fillRect(x0+2*m+18,y0+2*m+18,w-4*m-36,l-4*m-36)
 }
 // Hands and boots wear the edge and the foot of it.
 for(let i=0;i<70;i++){c.fillStyle='#5a4a3512';c.beginPath();c.ellipse(W*(.9+r()*.1),H*(.44+r()*.16),8+r()*26,8+r()*30,0,0,7);c.fill();c.beginPath();c.ellipse(r()*W,H*(.95+r()*.06),20+r()*50,6+r()*18,0,0,7);c.fill()}
})
export function door(q,width,height,m,leaf,{glass=false,bare=false}={}){
 box(q,width/2,height/2+.02,0,width,height,.045,m)
 for(const z of signs){
   const face=new T.Mesh(new T.PlaneGeometry(width-.004,height-.004),new T.MeshLambertMaterial({map:doorFace(bare,glass),color:leaf}));face.position.set(width/2,height/2+.02,z*.0252);face.rotation.y=z>0?0:pi
   q.add(face);orb(q,width-.075,1.0,z*.06,.055,.055,.055,brass);box(q,width-.075,1.0,z*.028,.05,.16,.012,brass)
 }
}
// Frames round every opening, and doors standing open against a wall.
export function hangDoors(q,s,k,paint,leaf,bare){
 for(const d of doorways){
   const m=(d.from+d.to)/2,l=d.to-d.from
   for(const [u,e] of [[d.from-.01,1],[d.to+.01,-1]])d.x?box(q,s*d.x,doorTop/2,k*u,.275,doorTop+.02,.07,paint):box(q,s*u,doorTop/2,k*d.z,.07,doorTop+.02,.275,paint)
   d.x?box(q,s*d.x,doorTop+.015,k*m,.29,.085,l+.11,paint):box(q,s*m,doorTop+.015,k*d.z,l+.11,.085,.29,paint)
 }
 const wood=surface(bare?'wood':'gloss',leaf)
 for(const [x,z,dx,dz,w] of leaves)door(at(q,s*x,k*z,Math.atan2(-dz*k,dx*s)),w,2.1,wood,up(leaf,1.04),{bare:!!bare})
}
// Ceiling lights. A paper shade in the rooms, a sealed globe where it is damp.
export function ceilingLight(p,x,h,z,style,shine){
 const top=Math.floor((h+.3)/3.6)*3.6+ceiling
 if(style==='globe'){can(p,x,top-.02,z,.34,.04,white);orb(p,x,top-.09,z,.3,.17,.3,shine);return}
 can(p,x,top-.012,z,.16,.03,white);can(p,x,(top+h)/2,z,.014,top-h,iron)
 const cone=can(p,x,h+.02,z,1,1,cream);cone.scale.set(.42,.22,.42);can(p,x,h-.1,z,.36,.02,shine)
}
// A bulkhead lamp on the tiled wall beside the stairs, well clear of the steps.
export function stairLight(p,x,h,z,shine){
 const s=Math.sign(x),w=s*15.606
 box(p,w+s*.02,h,z,.04,.2,.46,iron);box(p,w+s*.075,h,z,.09,.13,.37,shine)
 for(const u of [-.12,0,.12])box(p,w+s*.126,h,z+u,.014,.17,.016,iron);box(p,w+s*.126,h,z,.014,.016,.42,iron)
 rail(p,[w+s*.02,h+.1,z],[w+s*.02,h+.62,z],.03,steel)
}
// ---- Bathroom ---------------------------------------------------------------
// The bath and the toilet are solid, so each is drawn to fill the space it takes.
export function bathtub(p,[x,z,y,w,d,h],ground){
 const q=at(p,x,z,0,y),s=Math.sign(x),k=Math.sign(z),shell=ground?0xb9bdb8:0xf3f1ea
 box(q,0,h/2-.02,0,w-.03,h-.04,d-.02,surface('gloss',ground?0x9aa09c:0xf0ece0))
 // The rim, with the water line below it.
 for(const u of signs){box(q,u*(w/2-.045),h-.02,0,.09,.05,d,shell);box(q,0,h-.02,u*(d/2-.05),w-.18,.05,.1,shell)}
 box(q,0,h-.055,0,w-.17,.02,d-.19,ground?0x6f7774:0xdfe6e4)
 const t=-k*(d/2-.12);for(const u of signs)can(q,u*.1,h+.05,t,.03,.1,steel);box(q,0,h+.1,t,.26,.035,.05,steel);box(q,0,h+.085,t+k*.09,.035,.03,.16,steel)
 if(ground){for(let i=0;i<3;i++)can(q,-.1+i*.12,h+.05,k*.4+i*.09,.09,.2,[0x2f6fae,0xd9b23a,0xb5432f][i]);return}
 for(let i=0;i<3;i++)bottle(q,s*(w/2-.05),h+.005,k*(.2+i*.12),[0x4f9aa8,0xe8a8b4,0xefe2b8][i],.2)
 // A shower rail with the curtain pushed along it.
 rail(q,[-s*(w/2-.02),1.98-0,-d/2],[-s*(w/2-.02),1.98,d/2],.022,steel)
 for(let i=0;i<7;i++){const o=box(q,-s*(w/2-.02)+.018*(i%2?1:-1),1.18,k*(d/2-.08-i*.075),.03,1.56,.085,[0xdfe9ea,0x9fc3cc][i%2]);o.rotation.y=.25*(i%2?1:-1)}
}
export function toilet(p,[x,z,y,w,d,h]){
 const q=at(p,x,z,0,y),k=Math.sign(z),c=0xf4f2ec
 box(q,0,h-.18,k*(d/2-.09),w,.34,.17,c);box(q,0,h+.0,k*(d/2-.09),w+.02,.035,.19,c);can(q,0,h+.02,k*(d/2-.09),.05,.02,steel)
 box(q,0,.17,k*.02,w*.52,.34,d*.62,c);const b=can(q,0,.34,-k*.07,1,1,c);b.scale.set(w*.92,.13,d*.74);const l=can(q,0,.415,-k*.07,1,1,0xe6e2d6);l.scale.set(w*.94,.025,d*.76)
}
export function bathroom(q,S,s,k,n,view){
 const X=u=>s*u,back=u=>at(q,X(u),k*6.3,k>0?pi:0),near=u=>at(q,X(u),k*4.57,k>0?0:pi),outer=u=>at(q,X(23.638),k*u,-s*pi/2)
 {const w=back(20.75);box(w,0,.42,.14,.16,.84,.16,0xf4f2ec);box(w,0,.86,.23,.56,.13,.42,0xf4f2ec);box(w,0,.929,.25,.42,.012,.27,0xcfd9d8);for(const u of signs)can(w,u*.13,.97,.08,.03,.07,steel);can(w,0,1.0,.1,.03,.13,steel)
   box(w,0,1.62,.075,.66,.62,.13,surface('gloss',0xf0ece0));box(w,0,1.62,.146,.58,.54,.014,0xa9bcc2);for(const [u,v,l] of [[-.1,.08,.34],[.02,.0,.4],[.12,-.07,.26]]){const g=box(w,u,1.62+v,.156,.018,l,.004,0xd8e6ea);g.rotation.z=-.7}
   mug(w,-.21,.93,.2,[0x3d6e8a,0xb5432f][n%2]);for(let i=0;i<2;i++)rail(w,[-.21+i*.02,.96,.2],[-.24+i*.06,1.13,.2],.012,[0xe0642f,0x4fae5a][i])}
 {const w=back(21.9);can(w,.33,.74,.07,.11,.1,0xf6f3ea).rotation.z=pi/2;box(w,.33,.8,.05,.16,.02,.08,steel);box(w,0,1.32,.1,.5,.025,.17,0xf0ece0);for(let i=0;i<3;i++)can(w,-.14+i*.13,1.39,.1,.11,.1,0xf6f3ea)}
 {const w=near(21.55);rail(w,[-.45,1.32,.08],[.45,1.32,.08],.022,steel);for(const u of signs)box(w,u*.45,1.32,.04,.03,.03,.08,steel);S.put(w,'towel'+n%4,-.14,1.0,.1,.42,.66);S.put(w,'towel'+(n+2)%4,.26,1.08,.106,.3,.5)}
 {const w=outer(5.43);windowPane(w,0,1.95,.9,.66,picture('frosted',96,72,(c,W,H)=>{c.fillStyle='#8fa9b4';c.fillRect(0,0,W,H);const r=maker(311);for(let i=0;i<900;i++){c.fillStyle=['#ffffff24','#40566626','#ffe2a81c'][i%3];const a=2+r()*7;c.beginPath();c.arc(r()*W,r()*H,a,0,7);c.fill()}}),{bars:0});for(let i=0;i<2;i++)bottle(w,-.25+i*.12,1.545,.1,[0x7a5a8a,0x4fae5a][i],.16)}
 box(q,X(22.35),.034,k*5.3,.62,.024,.92,up([0x4f8790,0xb87f6a,0x8ea28d,0xc49a55][n%4],1));can(q,X(20.05),.15,k*6.13,.26,.26,0xd9d2c0);can(q,X(20.05),.285,k*6.13,.27,.02,0xb9b3a2)
}
// ---- Bedroom ----------------------------------------------------------------
// A double bed with its head to the balcony wall and a blanket box beside it.
export function doubleBed(p,S,[x,z,y,w,d,h],n){
 const q=at(p,x,z,0,y),s=Math.sign(x),k=Math.sign(z),wood=surface('wood',[0xc49a6a,0x9a6a44,0xd8c3a0][n%3]),b=1.56,c=-k*(d-b)/2,e=k*(d/2-.25)
 box(q,0,.2,c,w,.26,b,wood);for(const u of signs)for(const v of signs)box(q,u*(w/2-.05),.05,c+v*(b/2-.05),.09,.1,.09,wood)
 box(q,-s*(w/2-.035),.6,c,.07,1.16,b+.04,wood);box(q,s*(w/2-.03),.32,c,.06,.6,b+.02,wood)
 box(q,0,.43,c,w-.12,.2,b-.08,surface('weave',0xf4f0e6))
 box(q,s*.22,.555,c,w-.62,.1,b+.05,surface('weave',[0xd7dfe4,0xe8d6c3,0x56648a][n%3]));S.put(q,'duvet'+n%3,s*.22,.613,c,w-.66,b,{flat:true})
 for(const u of signs)orb(q,-s*(w/2-.33),.6,c+u*.38,.42,.18,.62,0xf6f2e8)
 box(q,-s*.38,.585,c,.3,.09,b+.03,surface('weave',0xf4f0e6))
 box(q,0,.3,e,w-.08,.56,.46,wood);box(q,0,.6,e,w-.03,.05,.5,wood);for(const u of signs)box(q,u*.2,.36,e-k*.238,.1,.05,.02,brass)
 const l=-s*(w/2-.26);can(q,l,.64,e,.15,.03,brass);can(q,l,.75,e,.03,.22,brass);const f=can(q,l,.93,e,1,1,0xf0d9ae);f.scale.set(.27,.2,.27);can(q,l,.835,e,.2,.01,lit(0xffe0a8))
 mug(q,l+s*.3,.625,e,0x3d6e8a);books(q,s*.1,.625,e,0,n+11,{flat:true});for(let i=0;i<3;i++)box(q,s*.55,.655+i*.055,e,.42-.03*i,.05,.32,surface('weave',[0x4f7276,0xd8c39a,0xa5503f][(n+i)%3]))
}
