// Everything on Alderwick Estate that somebody dropped, hung up or lives with.
// Nothing here blocks a player, so things stay low, hang on a wall within arm's
// length of it, or sit inside furniture that is already solid.
import * as T from 'three'
import {surface} from './tower-textures.js'
import {signs,iron,steel,brass,cream,white,lit,up,maker,at,rail,box,cyl,pi} from './tower-kit.js'
import {cable} from './dressing.js'
import {tiled} from './tower-light.js'
import {windows} from './flat-plan.js'
import {casement,television} from './estate-glass.js'
import {lineWalls,layFloors,hangDoors,bathroom} from './home-fittings.js'

const ball=new T.IcosahedronGeometry(.5,1),rock=new T.IcosahedronGeometry(.5,0),tube=new T.CylinderGeometry(.5,.5,1,8),cone=new T.CylinderGeometry(.36,.5,1,8)
// Small things get fewer faces. Nobody can count them at arm's length.
export const orb=(p,x,y,z,w,h,d,c)=>box(p,x,y,z,w,h,d,c,Math.max(w,h,d)<.19?rock:ball)
const slim=new T.CylinderGeometry(.5,.5,1,6)
export const can=(p,x,y,z,w,h,c)=>box(p,x,y,z,w,h,w,c,w<.1?slim:tube)
const lump=(p,x,y,z,w,h,d,c,a=0)=>{const o=box(p,x,y,z,w,h,d,c,rock);o.rotation.y=a;return o}
export function bottle(p,x,y,z,c,h=.26){can(p,x,y+h*.36,z,.07,h*.72,c);can(p,x,y+h*.84,z,.028,h*.32,c)}
export function mug(p,x,y,z,c){can(p,x,y+.05,z,.075,.1,c);box(p,x+.05,y+.05,z,.03,.05,.014,c)}
export function books(p,x,y,z,length,seed,{flat=false}={}){
 const r=maker(seed),k=[0x8a3a31,0x33586b,0xd8a74d,0x557048,0xe8d9b4,0x51304a,0x26343f,0xb56b3a]
 if(flat){for(let i=0;i<4;i++)box(p,x+r()*.02,y+.02+i*.038,z+r()*.02,.2+r()*.05,.035,.15,k[Math.floor(r()*8)]).rotation.y=r()*.5;return}
 for(let u=-length/2;u<length/2-.03;){const w=.022+r()*.034,h=.16+r()*.1;const o=box(p,x+u+w/2,y+h/2,z,w-.003,h,.15,k[Math.floor(r()*8)]);if(r()<.07)o.rotation.z=.16;u+=w;if(r()<.05)u+=.06+r()*.1}
}
export function radiator(p){box(p,0,.44,.05,1,.52,.05,0xe9e6da);for(let i=0;i<11;i++)box(p,(i-5)*.09,.44,.082,.045,.5,.02,0xf4f1e6);can(p,-.54,.18,.05,.03,.36,0xd9d5c8);can(p,.54,.18,.05,.05,.08,white)}
export function plant(p,x,y,z,S,size=1,seed=3){
 const r=maker(seed),k=[0xb5633c,0xe9e2d0,0x3f5d66,0x7a4a35][seed%4];box(p,x,y+.09*size,z,.22*size,.18*size,.22*size,k,cone).rotation.x=pi;const n=7+seed%4,kind='frond'+seed%3
 for(let i=0;i<n;i++){const a=i*2.4,l=(.34+r()*.3)*size;S.put(p,kind,x+Math.cos(a)*l*.24,y+.18*size+l*.42,z+Math.sin(a)*l*.24,l*.42,l,{yaw:pi/2-a,tilt:.35+r()*.45})}
}
function shoes(p,x,z,a,c){const q=at(p,x,z,a);for(const s of signs){box(q,s*.06,.022,0,.09,.03,.27,0xe9e6dc);box(q,s*.06,.065,-.03,.085,.06,.18,c);orb(q,s*.06,.055,.08,.085,.06,.1,c)}}
// ---- Outside ---------------------------------------------------------------
function litterOne(p,S,x,y,z,r,indoor=false){
 // The painted ball court lies above the paving.
 if(!y&&Math.abs(x)<6.7&&z>4&&z<14.6)y=.014
 const k=r(),a=r()*6.3,put=(key,w,h,lift=.012)=>S.put(p,key,x,y+lift+r()*.012,z,w,h,{flat:true,turn:a})
 if(k<.18)put('crisps'+Math.floor(r()*4),.15,.19,.02);else if(k<.3)put('butts',.2,.12);else if(k<.4)put('receipt',.06,.16);else if(k<.47)put('news',.42,.31,.018)
 else if(k<.53)put('flyer'+Math.floor(r()*3),.17,.23)
 else if(k<.68){const c=[0xc23a34,0x2f66a3,0xd9dcdc,0x2f8a4f][Math.floor(r()*4)],o=can(p,x,y+.034,z,.064,.122,c);o.rotation.set(pi/2,0,a);const e=can(p,x+.062*Math.sin(a)*-1,y+.034,z+.0,.05,.004,0xd9dcdc);e.rotation.set(pi/2,0,a)}
 else if(k<.78){const q=at(p,x,z,a,y+.034);const o=can(q,0,0,0,.068,.2,[0x2f6b45,0x6d4a2a,0xbfd6d6][Math.floor(r()*3)]);o.rotation.x=pi/2;const n=can(q,0,0,.14,.028,.1,0x2f6b45);n.rotation.x=pi/2}
 else if(k<.88){const o=can(p,x,y+.04,z,.08,.12,[0xeee9dc,0xb5432f,0x8a5a34][Math.floor(r()*3)]);o.rotation.set(pi/2,0,a)}
 else if(k<.94)lump(p,x,y+.04,z,.13,.08,.11,[0xe6e2d4,0xc9d0d2,0xb8402f][Math.floor(r()*3)],a)
 else if(!indoor){S.put(p,'pizza',x,y+.016,z,.34,.34,{flat:true,turn:a})}
}
// How far it is to something solid at ground level. Rubbish drifts to edges.
const gap=(solids,x,z,y=0)=>{let d=9;for(const s of solids)if(s[2]<y+.3&&s[2]+s[5]>y+.2){const u=Math.max(0,Math.abs(x-s[0])-s[3]/2),v=Math.max(0,Math.abs(z-s[1])-s[4]/2);d=Math.min(d,Math.hypot(u,v))}return d}
function courtyard(p,S,data){
 const r=maker(90211);let n=0
 for(let i=0;i<9000&&n<440;i++){const x=(r()-.5)*25,z=(r()-.5)*40,d=gap(data.solids,x,z);if(d<.08||x>.8&&x<8.7&&z<-5.4&&z>-11.9||r()>Math.exp(-d*1.4)+.085)continue;litterOne(p,S,x,0,z,r);n++}
 // Leaves lie thickest under the tree and catch along the walls.
 for(let i=0;i<260;i++){const near=i<170,a=r()*6.3,q=1.2+4.8*r()**.7,x=near?-4.7+q*Math.cos(a):(r()-.5)*25,z=near?-5.4+q*Math.sin(a):(r()-.5)*40,d=gap(data.solids,x,z);if(d<.03||!near&&d>.7||x>.8&&x<8.7&&z<-5.4&&z>-11.9)continue;S.put(p,'leaf'+i%4,x,.012+r()*.016,z,.1+r()*.07,.1+r()*.07,{flat:true,turn:r()*6.3,tilt:(r()-.5)*.3})}
 // Weeds push up where walls meet the ground, and round every raised bed.
 for(let i=0,k=0;i<2600&&k<120;i++){const x=(r()-.5)*26.6,z=(r()-.5)*41.2,d=gap(data.solids,x,z);if(d<.015||d>.1||Math.abs(x)>13.3)continue;k++;const h=.1+r()*.22;for(const t of [0,pi/2])S.put(p,'tuft',x,h*.46,z,h*1.4,h,{yaw:t+r()})}
 for(const [x,z,a] of [[-8.9,-9.7,0],[9.1,9.2,0],[2.6,3.1,.4],[-2.4,-13.2,0]])S.put(p,'drain',x,.012,z,.46,.46,{flat:true,turn:a})
 for(const [x,z] of [[3.4,-2.2],[-7.4,-14.1],[8.7,13.8]])S.put(p,'manhole',x,.011,z,.72,.72,{flat:true,turn:x})
 for(const [x,z,w,h,a] of [[1.9,-14.6,1.7,1.1,.1],[9.2,-1.6,1.1,1.9,.05],[-9,5.6,.9,1.5,0],[6.3,.7,1.3,.9,.3]])S.put(p,'patch',x,.0095,z,w,h,{flat:true,turn:a})
 S.put(p,'hopscotch',8.6,.0125,-13.6,1.05,3.7,{flat:true,turn:pi/2})
 // Fly-tipping by the bins, tight against them and the back wall.
 const bin=(x,z,w,h,c)=>{lump(p,x,h*.46,z,w,h,w*.9,c,x*3);lump(p,x+.03,h*.96,z,w*.24,h*.24,w*.24,c,1)}
 for(const [x,z,c] of [[-7.86,-17.4,0x1d2124],[-7.9,-16.75,0x23282b],[-3.24,-17.6,0x1d2124],[-3.2,-16.9,0x2d4a35],[-5.2,-20.5,0x1d2124],[-4.7,-20.48,0x23282b],[-6.4,-20.5,0xb9bec0],[-12.9,-20.4,0x1d2124]])bin(x,z,.44,.42,c)
 const flap=(x,z,w,h,yaw,lean)=>{const q=at(p,x,z,yaw);const o=box(q,0,h/2,.06,w,h,.03,0xb48a58);o.rotation.x=-lean;box(q,.1,h*.55,.085,w*.3,.06,.004,0xd8c08a).rotation.x=-lean}
 flap(-2,-20.72,1.1,.95,0,.16);flap(3.4,-20.72,.8,1.2,0,.12);flap(9.4,20.72,.9,1.1,pi,.14)
 // A mattress nobody has collected, a trolley wheel's width from the wall.
 const q=at(p,1.35,20.72,pi);const m=box(q,0,.68,.12,1.35,1.36,.17,0xd6cfbd);m.rotation.x=-.1;for(let i=0;i<6;i++){const s=box(q,(i-2.5)*.22,.68,.215,.05,1.34,.006,0x9fb0b5);s.rotation.x=-.1}lump(q,.3,.5,.21,.4,.3,.02,0x9a7a4c)
 // Kerbside life.
 for(const [x,z] of [[-6.15,-2.62],[-1.0,1.42]]){can(p,x,.16,z+.16,.24,.02,0xd9602f);box(p,x,.3,z+.16,.17,.42,.17,0xe0642f,cone);box(p,x,.32,z+.16,.155,.08,.155,0xf0ece0,cone)}
}
function bike(p,x,z,yaw,c){
 const q=at(p,x,z,yaw),wheel=u=>{const o=box(q,u,.34,.12,1,1,1,iron,new T.TorusGeometry(.32,.022,5,18));o.rotation.y=0;for(let i=0;i<5;i++){const s=box(q,u,.34,.12,.012,.62,.008,steel);s.rotation.z=i*pi/5}can(q,u,.34,.12,.06,.05,steel).rotation.x=pi/2}
 wheel(-.52);wheel(.52);for(const [a,b] of [[[-.52,.34],[-.14,.78]],[[-.14,.78],[.4,.8]],[[-.02,.32],[-.17,.84]],[[-.02,.32],[.4,.8]],[[-.52,.34],[-.02,.32]],[[.52,.34],[.38,.92]]])rail(q,[a[0],a[1],.12],[b[0],b[1],.12],.03,c)
 box(q,-.19,.88,.12,.24,.05,.12,iron);rail(q,[.36,.98,.02],[.36,.98,.24],.03,iron);cable(q,[[.2,.5,.12],[.1,.38,.16],[-.1,.44,.12]],.016,0xd9b23a)
}
function pots(p,S,x,y,z,n,seed,yaw){const q=at(p,x,z,yaw,y);for(let i=0;i<n;i++)plant(q,(i-(n-1)/2)*.32,0,.18,S,.62+.2*((seed+i)%3)/2,seed+i)}
function dish(p,x,y,z,yaw){const q=at(p,x,z,yaw,y);rail(q,[0,0,0],[0,.06,.3],.03,steel);const o=box(q,0,.1,.32,.56,.56,.1,0xc9ccc8,ball);o.rotation.x=-.4;rail(q,[0,-.12,.3],[0,.06,.6],.018,steel);box(q,0,.08,.6,.06,.06,.08,iron);cable(q,[[0,0,.02],[.1,-.4,.02],[.06,-1.1,.02]],.012,0x2b3033)}
// Outside every front door: what the people inside leave there.
function doorsteps(p,S,s,f){
 const y=3.6*f,out=-s*pi/2,face=s*13.42,r=maker(700+f*31+(s>0?9:0))
 for(const k of signs)for(const [i,z] of [[0,2.5],[1,9.62]]){
   const n=(k>0?2:0)+i+f*4+(s>0?5:0);S.put(p,'mat'+n%3,s*12.86,y+.05,k*z,1,.6,{flat:true,turn:s*pi/2+pi})
   if(n%3===0)shoes(p,s*13.2,k*(z+1.25),out,[0xe9e6dc,0x2a2f38,0xa8402f][n%3])
   if(f&&n%4===1)S.put(p,'post',s*12.9+r()*.2,y+.06,k*z+.2,.2,.13,{flat:true,turn:r()*3})
   // House letters, junk mail and a bell.
   box(p,face,y+1.42,k*z-1.12,.03,.09,.06,white);orb(p,s*13.4,y+1.42,k*z-1.12,.02,.03,.03,brass)
 }
 const set=(z,fn)=>{const q=at(p,face,z,out,y);fn(q)}
 for(const k of signs){
   const v=(f*2+(k>0?1:0)+(s>0?3:0))%6
   set(k*4.35,q=>{if(v===0)bikeOn(q,0x2f6b8a);else if(v===1)pots(q,S,0,0,0,3,4+f,0);else if(v===2){for(const [u,c] of [[-.2,0x2d6a9a],[.2,0x2f7a4a]]){box(q,u,.17,.18,.36,.34,.28,c);for(let i=0;i<3;i++)bottle(q,u-.1+i*.1,.25,.18,[0x2f6b45,0xbfd6d6,0x6d4a2a][i])}}else if(v===3)airer(q,S);else if(v===4){can(q,-.2,.3,.17,.3,.58,0xd9582f);can(q,-.2,.62,.17,.14,.08,steel);box(q,.25,.14,.18,.34,.26,.26,0x5c7a8a)}else{for(let i=0;i<4;i++)box(q,0,.55+i*.0,.05+i*.035,.42,.9,.02,i%2?0xe4e0d2:0x9aa3a5);pots(q,S,.5,0,0,1,7,0)}})
   set(k*7.75,q=>{if(v===1)bikeOn(q,0xb5402f);else if(v===4)pots(q,S,0,0,0,4,2+f,0);else if(v===3){box(q,0,.2,.17,.5,.38,.3,0xb68a58);box(q,.02,.45,.17,.36,.14,.26,0xc49a66)}else if(v===0){rail(q,[.1,.02,.2],[.02,1.3,.04],.03,0xa8713f);box(q,.1,.07,.2,.3,.12,.07,0xc9a25a);can(q,-.25,.14,.17,.26,.28,0x9b3b34)}else if(v===5){const c=0x2b3d57;box(q,0,.62,.14,.42,.5,.12,c);box(q,0,.3,.16,.42,.08,.26,c);for(const u of signs){rail(q,[u*.2,.95,.05],[u*.2,.08,.26],.03,steel);can(q,u*.2,.07,.27,.14,.04,iron).rotation.z=pi/2}}else pots(q,S,0,0,0,2,5,0)})
   if(f){
     // Washing, banners and a few baskets over the balcony rail.
     const z=k*(3.3+(v%3)*3.7);if(v%2===0){S.put(p,'towel'+v%4,s*9.97,y+.74,z,.95,.72,{yaw:out});S.put(p,'towel'+(v+1)%4,s*9.97,y+.66,z+1.12,.8,.86,{yaw:out})}
     else for(const u of [-.7,.1,.9]){box(p,s*9.92,y+.86,z+u,.18,.16,.55,0x6b4a34);for(let i=0;i<4;i++)S.put(p,'frond'+(i%3),s*9.88,y+.78-(i%2)*.12,z+u-.2+i*.13,.2,.44,{yaw:out,turn:i%2?2.6:3.6,tilt:.3})}
     if((v+f)%3===0)dish(p,s*10.36,y+2.2,k*5.68,out)
   }
 }
 // Loose cables, junction boxes and vents clipped along the brickwork.
 for(let i=0;i<5;i++){const z=(i-2)*5.3+.55;cable(p,[[s*13.38,y+3.02,z-2.4],[s*13.38,y+2.9-r()*.09,z-1.2],[s*13.38,y+3.02,z]],.012,0x24292c);if(i%2)S.put(p,'meter',s*13.36,y+1.05,k5(z),.26,.33,{yaw:out})}
 for(let i=0;i<48;i++){const z=(r()-.5)*27,x=s*(r()<.6?13.3-r()*.3:10.35+r()*.5);if(!f&&Math.abs(x)<11)continue;litterOne(p,S,x,y,z,r)}
 for(let i=0;i<14;i++)S.put(p,'leaf'+i%4,s*(10.3+r()*2.8),y+.014,(r()-.5)*27,.12,.12,{flat:true,turn:r()*6})
}
const k5=z=>Math.abs(z)<1?.62:z
const bikeOn=(q,c)=>bike(q,0,0,0,c)
function airer(q,S){for(const u of signs)rail(q,[u*.44,0,.3],[u*.44,1.1,.06],.02,white);for(let i=0;i<4;i++){const y=.42+i*.21,z=.215-i*.046;rail(q,[-.44,y,z],[.44,y,z],.014,white)}S.put(q,'towel0',-.2,.86,.09,.36,.44);S.put(q,'towel2',.2,.62,.16,.34,.42);box(q,.02,.4,.21,.2,.24,.02,0x39506b)}
function stairwells(p,S){
 const r=maker(6123)
 for(const s of signs)for(const k of signs){
   for(let f=0;f<2;f++){
     const y=3.6*f+1.8;for(let i=0;i<9;i++)litterOne(p,S,s*(15.9+r()*5.8),y,k*(18.25+r()*2.3),r,true)
     for(let i=0;i<6;i++)S.put(p,'leaf'+i%4,s*(15.9+r()*5.8),y+.014,k*(18.2+r()*2.4),.12,.12,{flat:true,turn:r()*6})
     // Paint on the tiles, facing whoever comes up.
     S.put(p,'tag'+((f+(s>0?2:0)+(k>0?1:0))%4),s*15.625,y+1.5,k*19.2,1.2,.68,{yaw:s*pi/2})
   }
   for(let i=0;i<14;i++)litterOne(p,S,s*(16+r()*5.6),0,k*(12.4+r()*1.4),r,true)
    S.put(p,'spray'+((s>0?1:0)+(k>0?2:0))%3,s*18.9,2.9,k*20.74,2.6,1.1,{yaw:k>0?pi:0})
   S.put(p,'intercom',s*15.38,1.45,k*14.35,.2,.42,{yaw:-s*pi/2});S.put(p,'notice'+(s>0?0:1),s*15.38,1.9,k*15.4,.72,.4,{yaw:-s*pi/2})
 }
}
function walls(p,S){
 // The long back walls and the launderette take the big pieces.
 S.put(p,'spray3',-5.2,1.75,-20.74,4.4,1.18);S.put(p,'spray0',4.9,1.6,-20.74,3.4,1.42);S.put(p,'tag1',8.6,1.4,-20.73,1.3,.73);S.put(p,'spray1',-3.9,1.3,20.66,2.3,.95,{yaw:pi});S.put(p,'tag0',-7,1.5,20.66,1.4,.8,{yaw:pi})
 S.put(p,'spray2',4.6,1.55,-12.07,3.2,1.34,{yaw:pi});S.put(p,'tag2',8.92,1.5,-9.4,1.3,.75,{yaw:pi/2});S.put(p,'board0',.435,1.55,-10.5,1.5,.98,{yaw:-pi/2})
 for(const [i,x] of [[0,-1.3],[2,-.55],[4,.2]])S.put(p,'poster'+i,x,1.55,-20.735,.62,.9,{turn:(i-2)*.02});for(let i=0;i<3;i++)S.put(p,'flyer'+i,-9.1+i*.42,1.5+.06*(i%2),-20.73,.27,.36,{turn:.05*(i-1)})
 // Inside the launderette: rules, flyers, powder and a row of baskets.
 for(const [k,x,y,w,h] of [['notice1',2.2,1.95,.9,.5],['poster1',3.4,1.9,.6,.87],['flyer0',4.3,1.8,.3,.4],['flyer2',4.7,1.86,.3,.4],['clock',5.8,2.35,.36,.36],['poster3',7.4,1.9,.6,.87]])S.put(p,k,x,y,-11.805,w,h);S.put(p,'board1',.692,1.75,-10.2,1.3,.86,{yaw:pi/2});S.put(p,'notice0',8.658,1.8,-8.4,.9,.5,{yaw:-pi/2})
 for(let i=0;i<3;i++){const q=at(p,8.5,-7+i*.62,-pi/2);box(q,0,.16,0,.46,.3,.28,[0x3a7f9a,0xd9d2c0,0xb5432f][i]);for(let j=0;j<4;j++)lump(q,-.13+j*.09,.33,0,.16,.12,.18,[0xe9e2d1,0xb84c43,0x3f6f93,0xe0b14c][(i+j)%4],j)}for(let i=0;i<5;i++)box(p,1.6+i*1.4,1.43,-11.5,.16,.2,.1,[0xd9433a,0x2f6fae,0xefb92f,0x3f8d4d,0xf3efe2][i])
 for(const s of signs){S.put(p,'notice2',s*13.4,2.62,s*.6,1,.55,{yaw:-s*pi/2});const q=at(p,s*10.34,s*-5.68,-s*pi/2,2.5);box(q,0,0,.1,.12,.12,.2,0xd9dcd9);box(q,0,.03,.24,.13,.11,.24,0xe9ebe8);orb(q,0,.03,.37,.07,.07,.03,iron);box(q,0,.2,0,.05,.4,.05,steel)}
}
// ---- Homes -----------------------------------------------------------------
const homes=[
 {paper:'paper0',tint:0xf6ead6,floor:'carpet',carpet:0xb98f78,curtain:0xa75c47,rug:0,tv:0,bed:false,who:'gran'},
 {paper:'paper3',tint:0xe9eef0,floor:'worn boards',carpet:0xe6d6bd,curtain:0x3f5a70,rug:1,tv:3,bed:false,who:'gamer'},
 {paper:'paper1',tint:0xf2f2e4,floor:'carpet',carpet:0x8ea28d,curtain:0xc49a55,rug:2,tv:1,bed:false,who:'family'},
 {paper:'paper5',tint:0xf4e8d4,floor:'worn boards',carpet:0xd8bfa0,curtain:0x7a3a45,rug:3,tv:2,bed:true,who:'dj'},
 {paper:'paper4',tint:0xfaf0ea,floor:'carpet',carpet:0xa99aa6,curtain:0x8c5a6a,rug:0,tv:2,bed:true,who:'plants'},
 {paper:'paper2',tint:0xf6dcc0,floor:'carpet',carpet:0xb8763f,curtain:0xd08a3a,rug:3,tv:1,bed:false,who:'fan'},
 {paper:'paper3',tint:0xf3ecd8,floor:'worn boards',carpet:0xead9b8,curtain:0x4f7276,rug:1,tv:0,bed:false,who:'reader'},
 {paper:'paper1',tint:0xe2e9ee,floor:'carpet',carpet:0x6f8497,curtain:0x5d6b48,rug:2,tv:3,bed:true,who:'student'}
]
export const homeAt=(s,k,f)=>homes[((f-1)*4+(k>0?2:0)+(s>0?1:0))%8]
export function flat(p,S,s,k,f,view){
 const n=(f-1)*4+(k>0?2:0)+(s>0?1:0),h=homes[n],y=3.6*f,q=at(p,0,0,0,y),r=maker(3000+n*577),X=u=>s*u,Z=u=>k*u,mid=(a,b)=>(a+b)/2
 const paper=surface(h.paper,h.tint),plain=surface('paper3',0xf6f0e2),bare=surface('paper3',n%2?0xf3ead6:0xe2ebe4),glaze1=tiled([0xf4f2ea,0xcfe3e0,0xf0dcd4,0xdfe6c8][n%4])
 // Hall, bedroom or dining room, porch, kitchen, bathroom and living room.
 const papered={low:paper,high:plain,split:2.62,band:white,skirt:white,coving:0xf4efe2},painted={low:surface('paper3',up([0xb9cbb8,0xd8c39a,0xb8c6cf,0xd9b8a4][n%4],1.08)),high:plain,split:1.2,band:white,skirt:white,coving:0xf4efe2}
 lineWalls(q,s,k,{hall:painted,porch:painted,front:papered,living:papered,kitchen:{low:bare,high:bare,split:2.62,skirt:white},bath:{low:glaze1,high:plain,split:2.12,band:glaze1}})
 layFloors(q,s,k,{hall:surface('quarry',0xffffff),porch:surface('quarry',0xffffff),front:surface(n%2?'carpet':'worn boards',n%2?up(h.carpet,1.1):0xf0dcc0),kitchen:surface('lino',n%2?0xf2e9d4:0xe4ece6),bath:tiled(0x9fb0ae),living:surface(h.floor,h.carpet)},surface('wood',0xb98a5c))
 hangDoors(q,s,k,surface('gloss',0xf8f4ea),n%3?0xf6f0e2:0xc48a56,!(n%3))
 bathroom(q,S,s,k,n,view)
 for(const z of [2.7,9.0]){const c=can(q,X(18.6),3.31,Z(z),.16,.03,white);c.name=''}
 // Hang things on a wall: x runs along it and z comes out into the room.
 const on={party:u=>at(q,X(u),Z(.125),k>0?0:pi),end:u=>at(q,X(u),Z(11.838),k>0?pi:0),outer:u=>at(q,X(23.638),Z(u),-s*pi/2),hall:u=>at(q,X(17.155),Z(u),-s*pi/2),back:u=>at(q,X(17.365),Z(u),s*pi/2),tv:u=>at(q,X(u),Z(6.515),k>0?0:pi),cook:u=>at(q,X(u),Z(4.355),k>0?pi:0),front:u=>at(q,X(13.745),Z(u),s*pi/2),porch:u=>at(q,X(u),Z(3.615),k>0?pi:0),bed:u=>at(q,X(u),Z(8.315),k>0?pi:0)}
 const socket=w=>{box(w,0,.32,.008,.15,.09,.012,white);box(w,0,1.28,.008,.09,.09,.012,white)}
 for(const [w,u] of [['party',16.6],['end',18.2],['hall',4.1],['hall',2.95],['back',8.35],['back',2.9],['tv',19.3],['end',16.9]])socket(on[w](u))
 // Windows: the courtyard side and the back, with nets, curtains and a sill full of things.
 const glaze=(w,sill)=>{rail(w,[-1.32,2.72,.13],[1.32,2.72,.13],.03,brass);for(const u of signs)for(let i=0;i<4;i++){const o=box(w,u*(1.27-i*.115),1.8,.1+.025*(i%2),.12,1.8,.05,up(h.curtain,i%2?.86:1.05));o.rotation.y=.2*(i%2?1:-1)}sill?.(w)}
 glaze(on.outer(8.6),w=>{box(w,0,1.0,.09,2.0,.035,.2,white);plant(w,-.72,1.02,.1,S,.42,n+1);mug(w,.4,1.02,.1,0x3d6e8a);books(w,.7,1.02,.09,.26,n*7+2)})
 for(const z of [4.58,7.42]){const w=on.front(z);for(const u of signs)for(let i=0;i<3;i++)box(w,u*(.68-i*.1),1.6,.09+.02*(i%2),.11,1.5,.045,up(h.curtain,i%2?.86:1.05));box(w,0,2.36,.09,1.52,.05,.05,brass)}
 if(h.bed)radiator(on.front(6));radiator(on.outer(10.75))
 // The hallway and table end.
 {const w=on.hall(6.05);for(const u of [-1.0,1.0])box(w,u,.98,.14,.03,1.9,.26,0x9a6a3c);for(let i=0;i<5;i++){box(w,0,.06+i*.47,.14,2.0,.03,.26,0xa8743f);if(i<4){if((i+n)%4===3){for(let j=0;j<5;j++)[orb,can][j%2](w,-.7+j*.34,.16+i*.47,.14,.13,j%2?.18:.15,j%2?up(h.curtain,1.2):.13,j%2?undefined:[0xd9a24e,0x4f7276,0xb5432f][j%3])}else{books(w,-.45,.08+i*.47,.14,.9,n*41+i);if(i%2)plant(w,.5,.08+i*.47,.14,S,.4,n+i);else books(w,.42,.08+i*.47,.13,.8,n*17+i)}}}S.put(w,'photo'+n%6,.2,2.12,.16,.17,.21);S.put(w,'photo'+(n+2)%6,-.3,2.12,.16,.17,.21)}
 {const w=on.party(15.5);S.put(w,'clock',.9,2.2,.02,.32,.32);S.put(w,'calendar',-.9,1.72,.012,.3,.46);for(let i=0;i<4;i++)S.put(w,'photo'+(n+i)%6,-.32+(i%2)*.32,1.5+Math.floor(i/2)*.4,.014,.24,.3)}
 {const w=on.end(14.35);box(w,0,1.72,.03,1.1,.08,.04,0x6d4a30);for(let i=0;i<4;i++){const u=-.42+i*.28;box(w,u,1.68,.07,.04,.04,.06,brass);box(w,u,1.32,.11,.26,.7,.14,[0x3d4a3c,0x7d3030,0x2b3d57,0xc49a55][(n+i)%4]);orb(w,u,1.64,.11,.2,.1,.13,[0x3d4a3c,0x7d3030,0x2b3d57,0xc49a55][(n+i)%4])}box(w,1.15,.3,.14,.7,.03,.24,0xa8743f);box(w,1.15,.12,.14,.7,.03,.24,0xa8743f)
   for(let i=0;i<3;i++)shoes(w,.94+i*.22,.15,0,[0x2a2f38,0xe9e6dc,0xa8402f,0x5c7a4a][(n+i)%4]);shoes(w,-.3,.2,.3,0x6d4a30);can(w,-.75,.22,.14,.2,.44,0x4f7276);rail(w,[-.75,.1,.14],[-.7,.86,.12],.026,0x24303f)}
 h.bed?S.put(q,'rug'+(n+1)%4,X(14.67),.03,Z(6.15),2.6,1.75,{flat:true,turn:pi/2}):S.put(q,'rug'+(n+1)%4,X(16.35),.03,Z(6),2.3,.95,{flat:true,turn:pi/2});S.put(q,'mat'+n%3,X(14.2),.03,Z(2.4),.95,.56,{flat:true,turn:s*pi/2});S.put(q,'mat'+(n+1)%3,X(14.2),.03,Z(9.62),.95,.56,{flat:true,turn:s*pi/2})
 // The hall: a telephone shelf under a mirror, and the electricity meter.
 {const w=on.hall(11.05);box(w,0,.74,.14,.9,.04,.26,surface('wood',0xb8794a));for(const u of signs)box(w,u*.4,.37,.13,.05,.74,.2,surface('wood',0xb8794a));box(w,-.2,.79,.14,.2,.07,.17,h.curtain);box(w,-.2,.85,.14,.24,.045,.06,h.curtain);books(w,.2,.76,.14,0,n+31,{flat:true});box(w,0,1.62,.03,.62,.82,.04,surface('wood',0xc99a62));box(w,0,1.62,.056,.52,.72,.012,0xa9bcc2);for(const [u,l] of [[-.09,.42],[.03,.5]]){const g=box(w,u,1.64,.066,.02,l,.004,0xd8e6ea);g.rotation.z=-.7}S.put(on.end(16.4),'meter',0,2.1,.03,.3,.38)}
 // The porch keeps the mop, the ironing board and whatever has nowhere else to go.
 {const w=on.porch(14.5);const b=box(w,-.3,.82,.1,.36,1.5,.035,surface('weave',up(h.curtain,1.2)));b.rotation.x=-.08;rail(w,[.12,.04,.22],[.12,1.4,.05],.03,0xa8713f);can(w,.12,.07,.22,.2,.12,0xd8d2c0);can(w,.42,.16,.18,.27,.3,0x4f7f9a);box(w,.78,.16,.18,.36,.3,.26,0xb68a58);box(w,.78,.42,.18,.32,.2,.24,0xc49a66);box(w,0,1.9,.12,1.5,.03,.22,surface('wood',0xc99a62));for(let i=0;i<5;i++)box(w,-.6+i*.29,2.01,.12,.22,.19,.18,[0x7f8b8d,0xb68a58,0x4f7276,0xc9b28a,0xa3473c][(n+i)%5])}
 {const w=on.bed(14.0);S.put(w,'poster'+(n+3)%6,.0,1.8,.012,.44,.62)}
 // Living room, or a bedsit with the bed in it.
 S.put(q,'rug'+h.rug,X(20.5),.03,Z(8.8),2.9,1.9,{flat:true})
 {const w=on.tv(20.62);box(w,0,1.42,.05,1.36,.8,.05,0x15181a);television(w,0,1.42,.082,1.28,.72,h.tv);box(w,0,.24,.15,1.9,.42,.28,0x6d4a30);box(w,0,.46,.15,1.94,.03,.3,0x8a5f3c);box(w,-.5,.52,.15,.42,.07,.22,0x1c2022);books(w,.62,.48,.13,.5,n+90);orb(w,.2,.53,.15,.1,.1,.1,0xd9a24e);cable(w,[[0,1.04,.04],[.06,.8,.05],[.1,.5,.05]],.01,0x1c2022);box(w,-.5,.572,.2,.03,.012,.02,lit(0x6affc0))}
 {const w=on.end(22.95);can(w,.2,.02,.17,.27,.03,iron);can(w,.2,.85,.17,.03,1.66,iron);box(w,.2,1.74,.17,.34,.28,.34,0xf0d9ae,cone);box(w,.2,1.72,.17,.22,.18,.22,lit(0xffe0a8),cone)}
 for(let i=0;i<2;i++)S.put(on.end(18.25+i*3.8),'poster'+(n+i*2)%6,0,1.95,.012,.62,.9,{turn:.01*(i-.5)})
 const w=on.back(7.45);
 if(h.who==='gran'){for(let i=0;i<9;i++)S.put(on.end(20.3),'photo'+i%6,-.95+(i%5)*.42,1.5+Math.floor(i/5)*.42,.013,.25,.31);can(w,0,.4,.17,.5,.03,0x8a5f3c);can(w,0,.2,.17,.05,.4,0x6d4a30);mug(w,.08,.42,.17,0xe7c3c6);orb(w,-.09,.47,.17,.1,.1,.1,0xb0506a)}
 if(h.who==='gamer'){for(let i=0;i<3;i++)box(w,-.4+i*.36,.06,.16,.3,.1,.26,[0x2a3240,0x39465c,0x1f252d][i]);S.put(on.end(20.3),'poster4',0,1.92,.012,.62,.9);box(q,X(20.2),.05,Z(9.55),.22,.05,.14,0x22272d);can(q,X(21.1),.09,Z(9.4),.07,.12,0x2f8a4f)}
 if(h.who==='family'){for(let i=0;i<4;i++)S.put(on.end(20.3),'kid'+i,-.75+(i%2)*.5,1.5+Math.floor(i/2)*.42,.012,.42,.32,{turn:(i-1.5)*.05});for(let i=0;i<26;i++){const u=19.2+r()*2.6,z=7.4+r()*2.2,c=[0xd23c33,0xf0c33c,0x2f7fc1,0x3e9b4f][i%4];i%3?box(q,X(u),.06,Z(z),.07,.06,.07,c).rotation.y=r()*3:can(q,X(u),.05,Z(z),.07,.05,c)}const c=at(q,X(21.9),Z(7.5),1.1);box(c,0,.08,0,.16,.06,.3,0xc8342a);box(c,0,.13,-.02,.13,.06,.14,0x9fd4e8);for(const a of signs)for(const b of signs)can(c,a*.08,.05,b*.1,.07,.03,iron).rotation.z=pi/2;orb(q,X(19),.12,Z(7.2),.2,.2,.2,0xe0b23a);S.put(on.cook(20.2),'kid2',-.6,1.6,.012,.42,.32)}
 if(h.who==='dj'){box(w,0,.4,.16,.9,.78,.28,0x5f4630);for(const u of signs){box(w,u*.24,.82,.16,.36,.05,.28,0x23282b);const o=can(w,u*.24,.852,.16,.24,.012,0x101214);can(w,u*.24,.86,.16,.08,.006,u>0?0xe07b2f:0x4f9aa8)}S.put(w,'spines0',0,.4,.305,.82,.5);for(let i=0;i<3;i++)S.put(on.end(20.4),'poster'+[2,0,4][i],-1+i*.95,2.05,.012,.6,.86)}
 if(h.who==='plants'){for(let i=0;i<5;i++)plant(q,X([17.62,17.64,23.35,23.3,19.45][i]),.02,Z([7,8,11.4,7,6.75][i]),S,[1.1,.8,1.3,1,.9][i],n+i*3);for(let i=0;i<4;i++){const v=at(q,X(18+i*1.6),Z(11.6),0,2.5);cable(v,[[0,.8,0],[0,.3,0]],.008,0xcbb38a);plant(v,0,0,0,S,.55,i+2)}}
 if(h.who==='fan'){S.put(on.end(20.3),'poster5',0,1.92,.012,.66,.95);const v=on.back(7.5);S.put(v,'towel1',0,1.7,.02,1.5,.42);for(let i=0;i<3;i++){can(w,-.3+i*.3,.12,.16,.07,.2,0xd9a441);orb(w,-.3+i*.3,.25,.16,.09,.08,.09,0xd9a441)}for(let i=0;i<4;i++)can(q,X(19.1+i*.17),.08,Z(10.05),.066,.12,[0xc23a34,0xd9dcdc][i%2]);S.put(q,'pizza',X(20),.036,Z(9.6),.36,.36,{flat:true,turn:.5})}
 if(h.who==='reader'){for(let i=0;i<4;i++)books(q,X(17.62+(i%2)*.3),.02+0*i,Z(7+i*.36),0,n+i,{flat:true});books(q,X(22.9),.02,Z(9.4),0,5,{flat:true});const v=on.end(20.4);for(let j=0;j<2;j++){box(v,0,1.4+j*.42,.11,2.3,.03,.2,0x8a5f3c);books(v,-.1,1.42+j*.42,.11,2.0,n*3+j)}}
 if(h.who==='student'){box(w,0,.7,.16,1.1,.04,.3,0xb98a55);for(const u of signs)box(w,u*.5,.35,.16,.04,.7,.26,0x8a5f3c);S.put(w,'laptop',0,.86,.12,.36,.24,{tilt:-.2});box(w,0,.73,.2,.36,.015,.2,0x9aa3a8);mug(w,.36,.72,.16,0xb5432f);for(let i=0;i<5;i++)S.put(w,'post',-.4+i*.16,1.3+(i%2)*.16,.01,.12,.12,{tint:0xf7e38a,turn:.06*(i-2)});for(let i=0;i<5;i++)lump(q,X(18.2+r()*1.4),.05,Z(7.2+r()*1.3),.1,.08,.1,0xeeeae0,r()*3)}
 // Slippers, a magazine and yesterday's mug on the floor.
 shoes(q,X(19.4),Z(9.72),.4,[0xb0506a,0x39506b,0x8a6a3a][n%3]);S.put(q,'news',X(21.7),.036,Z(9.5),.36,.26,{flat:true,turn:.7});mug(q,X(22.0),.03,Z(9.76),0xe9e2d0)
 // The kitchen: a proper fridge at the end of the units, tiles, and the washing-up.
 {const u=on.outer(2.25);S.put(u,'towel3',1.34,.78,1.48,.3,.42);box(u,0,1.3,.012,4.1,.42,.01,surface('lino',0xffffff));for(let i=0;i<27;i++)box(u,(i-13)*.152,1.3,.02,.006,.42,.004,0xb8b3a4)
   const g=at(u,-1.78,.34,0,0);box(g,0,.93,.54,.66,1.86,1.12,0xe6e8e5);S.put(g,'fridge',0,.93,1.108,.64,1.84);box(g,.27,1.1,1.125,.03,.5,.03,steel);for(let i=0;i<3;i++)box(g,-.14+i*.14,1.96,.8,.13,.2,.2,[0xd9433a,0xefb92f,0x3f8d4d][(n+i)%3])
   const t=1.08,z=.62;box(u,1.62,t+.15,z,.46,.28,.34,0x22282b);television(u,1.56,t+.15,z+.178,.28,.18,(n+1)%3);can(u,1.05,t+.12,z,.17,.24,[0xc9ced0,0xb5432f][n%2]);box(u,1.05,t+.19,z+.12,.03,.12,.05,iron);box(u,.62,t+.09,z-.08,.32,.17,.18,[0xc9ced0,0x4f7276,0xc49a55][n%3])
   for(let i=0;i<6;i++){const o=can(u,-1.1+i*.055,t+.11,z,.2,.012,i%2?0xf0ece0:0x9fc0c8);o.rotation.z=pi/2-.1}box(u,-.96,t+.02,z,.44,.03,.32,steel);for(let i=0;i<3;i++)mug(u,-.62+i*.12,t,z-.14,[0xb5432f,0xe9e2d0,0x3d6e8a][i])
   bottle(u,-.62,t,z+.18,0x4fae5a,.22);bottle(u,.3,t,z-.16,0x2f6b45,.3);bottle(u,.22,t,z-.18,0xd9b23a,.26);can(u,-.05,t+.09,z-.02,.26,.16,0x59636a);rail(u,[.06,t+.15,z-.02],[.36,t+.17,z+.1],.028,iron);can(u,.4,t+.03,z+.14,.24,.05,0x2a2f32)
   can(u,1.36,t+.04,z+.2,.26,.07,0xd8c9a4);for(let i=0;i<5;i++)orb(u,1.36+.07*Math.cos(i*1.3),t+.1,z+.2+.07*Math.sin(i*1.3),.08,.08,.08,[0xe07b2f,0xc23a34,0x8db03f][i%3])
   box(u,0,2.02,.2,.62,.16,.36,steel);box(u,0,2.4,.12,.22,.6,.2,steel)}
 {const v=on.cook(20.2);can(v,.9,.3,.16,.28,.58,0x9aa3a5);can(v,.9,.6,.16,.29,.03,iron);S.put(v,'notice0',.1,1.95,.012,.0001,.0001);S.put(v,'calendar',-.95,1.7,.012,.26,.4);for(let i=0;i<4;i++){box(v,-.3+i*.17,1.62,.05,.02,.02,.09,brass);can(v,-.3+i*.17,1.44,.06,.15,.03,[0x59636a,0x9aa3a5,0xb5432f][i%3]).rotation.x=pi/2}box(v,.02,1.64,.02,.8,.03,.02,0x8a5f3c)}
 {const v=on.party(20.6);if(n%2)airer(v,S);else{box(v,0,.44,.16,.58,.86,.3,0xeceeec);const o=can(v,0,.46,.315,.36,.02,0x59636a);o.rotation.x=pi/2;const d=can(v,0,.46,.33,.28,.02,0x24303a);d.rotation.x=pi/2;box(v,0,.95,.16,.44,.16,.26,0xc9b28a);for(let i=0;i<4;i++)lump(v,-.12+i*.08,1.05,.16,.14,.1,.16,[0xe9e2d1,0xb84c43,0x3f6f93,0xe0b14c][i],i)}}
}
export function bed(q,S,w,d,h,k,n){
 box(q,0,.17,0,w,.2,d,0x7a5236);box(q,0,.36,0,w-.06,.22,d-.06,0xeee9dc);const o=box(q,.22,.5,-k*.02,w-.62,.12,d+.02,[0xd7dfe4,0xe8d6c3,0x38445c][n%3]);S.put(q,'duvet'+n%3,.22,.566,-k*.02,w-.64,d,{flat:true});S.put(q,'duvet'+n%3,.22,.36,-k*(d/2+.004),w-.64,.38,{yaw:k>0?pi:0});box(q,-w/2+.03,.46,0,.06,.9,d,0x7a5236)
 for(const u of signs){const g=orb(q,-w/2+.34,.55,u*.4,.42,.2,.62,0xf6f2e8)}orb(q,-w/2+.62,.66,.1,.17,.2,.17,0xb07a48);orb(q,-w/2+.62,.8,.1,.13,.13,.13,0xb07a48)
}
// Sofa cushions, a blanket, the controller and somebody's dinner.
export function sofaLife(q,S,w,d,k,n){
 const y=.46;S.put(q,'duvet'+(n+1)%3,.9,.735,k*(d/2-.17),.9,.62,{flat:true});S.put(q,'duvet'+(n+1)%3,.9,.52,k*(d/2-.335),.9,.44,{yaw:k>0?pi:0})
 box(q,.1,y+.13,-k*.4,.2,.04,.06,0x1c2022);if(n%2)S.put(q,'pizza',-.5,y+.12,-k*.34,.34,.34,{flat:true,turn:.3});else books(q,-.5,y+.1,-k*.36,0,n+3,{flat:true})
}
export function tableLife(q,S,w,d,h,n){
 for(const v of signs){const x=(n%2?.12:-.1),z=v*d*.18;can(q,x,h+.012,z,.24,.014,0xf4f1e6);if((n+v)%3){lump(q,x,h+.035,z,.12,.05,.1,[0xb5702f,0xd9a24e,0x7a8f45][n%3],n);box(q,x+.17,h+.012,z,.02,.008,.18,steel)}mug(q,-x*2.2,h,z+.1,[0xb5432f,0x3d6e8a,0xe9e2d0][(n+(v>0?1:0))%3])}
 for(let i=0;i<4;i++)S.put(q,'post',-.28+i*.05,h+.012+i*.004,.06+i*.05,.2,.13,{flat:true,turn:i*.7});bottle(q,.3,h,-.08,0xa8342a,.2)
}
// The ground floor belongs to the caretaker on one side and the youth club on the other.
export function groundRoom(p,S,s,k,view){
 const q=at(p,0,0,0,0),X=u=>s*u,Z=u=>k*u,club=k>0,r=maker(515+(s>0?7:0)+(club?31:0)),paint=club?0xdfe6d8:0xd9d6c8
 {const wall={low:club?0x2f6f73:0x6d7f78,high:surface('paper3',paint),split:1.23,band:club?0xf2b93a:0x39464a,skirt:club?0x24565a:0x4a5650},tile={...wall,low:tiled(club?0xd6e8e2:0xe9e4d4),split:2.12,band:tiled(club?0x3f8d8a:0x6d7f78),skirt:0}
   lineWalls(q,s,k,{hall:wall,porch:wall,front:wall,kitchen:wall,living:wall,bath:tile});const lino=surface('lino',club?0xd5e2da:0xcfc9ba),red=surface('quarry',0xffffff)
   layFloors(q,s,k,{hall:red,porch:red,front:lino,kitchen:lino,living:lino,bath:tiled(0x9fb0ae)},surface('wood',0x8f7355));hangDoors(q,s,k,surface('gloss',club?0x4f9a9c:0x93a59c),club?0xf2c25a:0x9fb3aa)}
 const on={party:u=>at(q,X(u),Z(.13),k>0?0:pi),end:u=>at(q,X(u),Z(11.83),k>0?pi:0),outer:u=>at(q,X(23.63),Z(u),-s*pi/2),hall:u=>at(q,X(17.15),Z(u),-s*pi/2),back:u=>at(q,X(17.37),Z(u),s*pi/2),tv:u=>at(q,X(u),Z(6.52),k>0?0:pi),front:u=>at(q,X(13.735),Z(u),s*pi/2)}
 radiator(on.front(6));for(let i=0;i<20;i++)litterOne(q,S,X(14+r()*9.2),.02,Z(.4+r()*11),r,true)
 if(club){
   S.put(on.party(15.6),'board1',0,1.85,.012,1.5,.98);S.put(on.hall(5.2),'darts',0,1.8,.03,.5,.5);box(on.hall(5.2),0,1.8,.012,.8,.8,.02,0x3a2a20);for(let i=0;i<6;i++)S.put(on[['party','end','tv'][i%3]]([19.4,16.6,22.3,21.8,18.4,23][i]),'poster'+i,0,1.95,.014,.6,.87,{turn:.02*(i%3-1)})
   for(let i=0;i<4;i++)S.put(on.back([3.2,3.85,7,7.7][i]),'kid'+i,0,1.8,.012,.42,.32,{turn:.04*(i-1.5)});const g=on.end(19.0);box(g,0,1.5,.12,1.6,.03,.22,0x8a5f3c);for(let i=0;i<5;i++){can(g,-.6+i*.3,1.6,.12,.08,.14,0xd9a441);orb(g,-.6+i*.3,1.72,.12,.12,.12,.12,0xd9a441)}
   const v=on.hall(7.6);for(let i=0;i<5;i++)for(let j=0;j<2;j++){box(v,0,.2+i*.1,.17,.42,.04,.3,i%2?0xd9602f:0x2f7f86)}orb(q,X(22.8),.14,Z(7.1),.24,.24,.24,0xd9772f);orb(q,X(23.2),.12,Z(7.7),.2,.2,.2,white);S.put(q,'rug1',X(20.4),.028,Z(8.6),2.8,1.8,{flat:true})
   const t=on.tv(20.62);box(t,0,1.5,.05,1.36,.8,.05,0x15181a);television(t,0,1.5,.082,1.28,.72,3);box(t,0,.3,.15,1.4,.5,.28,0x4a5a60)
 }else{
   S.put(on.party(15.6),'board0',0,1.8,.012,1.5,.98);const g=on.hall(6);box(g,0,1.75,.015,2.2,1.1,.02,0x9a7a50);for(let i=0;i<9;i++){const u=-.95+i*.24;if(i%3===0){rail(g,[u,1.4,.05],[u,2.05,.05],.03,0xa8713f);box(g,u,2.08,.05,.2,.07,.06,steel)}else if(i%3===1){box(g,u,1.7,.05,.05,.5,.02,steel);box(g,u,1.42,.05,.06,.16,.04,0xc8342a)}else{const o=box(g,u,1.75,.05,1,1,1,steel,new T.TorusGeometry(.09,.02,5,12));o.rotation.z=1;box(g,u,1.52,.05,.04,.3,.02,steel)}}
   for(let i=0;i<4;i++){can(g,-.8+i*.32,.13,.17,.24,.25,[0xc9ccc8,0x2f6f73,0xe9e2d0,0xb5432f][i]);can(g,-.8+i*.32,.262,.17,.2,.01,[0x2f6f73,0xf0e6cf,0x8a3a31,0xb5432f][i])}const m=on.end(14.6);can(m,0,.15,.17,.28,.3,0xd9b23a);rail(m,[0,.1,.16],[.12,1.5,.04],.03,0xa8713f);rail(m,[.5,.04,.16],[.46,1.5,.04],.03,0x3a6f9a);box(m,.5,.06,.17,.36,.1,.08,0xc9a25a)
   S.put(on.end(19.2),'calendar',0,1.8,.012,.32,.5);S.put(on.end(20.1),'notice1',0,1.8,.012,.8,.44);S.put(on.tv(20.6),'notice0',0,1.9,.012,.9,.5);for(let i=0;i<4;i++)S.put(on.back([4.4,5.3,7.1,7.9][i]),'meter',0,1.5,.03,.34,.44);S.put(on.party(20),'clock',0,2.1,.02,.34,.34);const v=on.tv(21.4);for(let i=0;i<3;i++)box(v,0,.18+i*.3,.16,.44,.28,.3,[0xb68a58,0xc49a66,0xa97c4c][i])
 }
}
export function dressEstate(p,S,data){
 // Every back window is a hole in the wall with a frame in it.
 for(const s of signs)for(const k of signs)for(let f=0;f<3;f++)for(const o of windows)if(o.x>20)casement(at(p,s*23.83,k*(o.from+o.to)/2,s*pi/2,3.6*f),0,(o.low+o.top)/2,o.to-o.from,o.top-o.low,{deep:.34,parts:o.room==='bath'?1:2,kind:o.room==='bath'?'frosted':'clear'})
 courtyard(p,S,data);stairwells(p,S);walls(p,S)
 for(const s of signs)for(let f=0;f<3;f++)doorsteps(p,S,s,f)
 // Leaves and rubbish blown along the bridge and the drying deck.
 const r=maker(4409);for(const [y,z] of [[3.6,-17.94],[7.2,17.94]])for(let i=0;i<34;i++){const x=(r()-.5)*19.4,e=r()<.7?signs[i%2]*(1.45+r()*.2):(r()-.5)*2.8;i%2?S.put(p,'leaf'+i%4,x,y+.014,z+e,.12,.12,{flat:true,turn:r()*6}):litterOne(p,S,x,y,z+e,r,true)}
 for(let i=0;i<4;i++){const w=at(p,-7+i*4.5,17.94-1.55,0,7.2);box(w,0,.13,0,.42,.26,.28,[0xc9b28a,0x4f8790,0xb5432f,0xd9d2c0][i]);for(let j=0;j<4;j++)lump(w,-.12+j*.08,.28,0,.16,.12,.18,[0xe9e2d1,0xb84c43,0x3f6f93,0xe0b14c][(i+j)%4],j)}
}
