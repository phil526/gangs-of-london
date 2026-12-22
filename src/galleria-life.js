// Stock, fittings and everyday mess for Brent Cross Galleria. As on the estate,
// nothing here blocks a player: it stands on solid furniture, hangs overhead or
// sits within arm's length of a wall.
import * as T from 'three'
import {surface} from './tower-textures.js'
import {signs,iron,steel,cream,white,lit,up,maker,at,rail,sign,hex,box,cyl,pi} from './tower-kit.js'
import {pane} from './estate-glass.js'
import {mannequin} from './mannequins.js'
import {bayHeader,corridor,doorway,feature} from './mall-fittings.js'
import {cable} from './dressing.js'
import {orb,can,bottle,mug,books,plant as potted} from './estate-life.js'

const brass=0xb39358,dark=0x24292c,oak=0xa06d3f,warm=lit(0xffd9a0),pale=lit(0xfff1d6),cone=new T.CylinderGeometry(.36,.5,1,8)
// Broad leaves on arching stems, in place of spikes.
export function foliage(p,S,x,y,z,size=1,seed=1){
 const r=maker(911+Math.round(Math.abs(x*131+z*57))+seed),n=15,kind=Math.floor(r()*3)
 for(let i=0;i<n;i++){
   const a=i*2.4+r(),ring=i/n,l=(.62+.5*r())*size*(1-.25*ring),lean=.95-.75*ring,q=at(p,x+Math.cos(a)*.1*size,z+Math.sin(a)*.1*size,pi/2-a,y)
   // Two leaves of the same print, the outer one bent over.
   S.put(q,'frond'+(kind+i%2)%3,0,l*.5*Math.cos(lean*.6),l*.5*Math.sin(lean*.6),l*.4,l,{tilt:lean*.6})
 }
}
// ---- Goods -----------------------------------------------------------------
const tones={shoes:[0xf4f4ef,0xc93f3a,0x2f5d8e,0x2a2f33,0xe7b23e,0x7d8f7a],clothes:[0x2b3b4d,0x8b8f90,0x6d4b36,0xd8cdb7,0x354c3d,0x7a3a38],home:[0xcfa779,0x7b8f7d,0xd9cdb9,0x9c5b41,0x4f6a78],jars:[0xe9b9c4,0xf6e6df,0xc77b90,0xd9b166,0x9fb7a8],toys:[0xe24d3f,0x3a8fc9,0xf2c33d,0x54a35c,0xb56bc0]}
function goods(w,S,kind,y,len,r){
 const pick=()=>tones[kind][Math.floor(r()*tones[kind].length)]
 for(let u=-len/2+.08;u<len/2-.05;){
   if(kind==='shoes'){const c=pick();for(const k of [0,.115]){box(w,u+k,y+.018,.13,.085,.036,.25,0xf1efe8);box(w,u+k,y+.07,.09,.08,.08,.15,c);orb(w,u+k,y+.056,.2,.08,.07,.12,c)}u+=.3}
   else if(kind==='home'){const t=Math.floor(r()*4),c=pick();if(t===0){can(w,u+.07,y+.12,.13,.13,.24,c);can(w,u+.07,y+.26,.13,.06,.06,c)}else if(t===1){can(w,u+.07,y+.09,.13,.04,.18,brass);box(w,u+.07,y+.24,.13,.2,.16,.2,0xf0dcb4,cone)}else if(t===2){const o=box(w,u+.12,y+.13,.11,.26,.26,.1,c);o.rotation.x=-.14}else for(let i=0;i<3;i++)can(w,u+.08,y+.03+i*.05,.13,.17-.01*i,.045,c);u+=[.2,.27,.32,.24][t]}
   else if(kind==='jars'){const t=Math.floor(r()*3),c=pick();for(let i=0;i<3;i++){if(t===0){can(w,u+.03,y+.05,.17,.062,.1,c);can(w,u+.03,y+.115,.17,.064,.03,brass)}else if(t===1){box(w,u+.03,y+.08,.17,.05,.16,.05,c);can(w,u+.03,y+.18,.17,.026,.05,dark)}else{can(w,u+.03,y+.075,.17,.04,.15,c);can(w,u+.03,y+.165,.17,.05,.03,white)}u+=.078}u+=.03}
   else{const t=Math.floor(r()*4),c=pick();if(t===0)orb(w,u+.1,y+.1,.14,.2,.2,.2,c);else if(t===1){box(w,u+.12,y+.13,.13,.24,.26,.18,c);box(w,u+.12,y+.15,.222,.17,.12,.004,0xfff3cf)}else if(t===2){orb(w,u+.08,y+.08,.14,.14,.16,.13,0xb07a48);orb(w,u+.08,y+.2,.14,.12,.12,.12,0xb07a48);for(const k of signs)orb(w,u+.08+k*.045,y+.26,.14,.045,.045,.03,0x8a5a34)}else for(let i=0;i<4;i++)box(w,u+.06+(i%2)*.07,y+.035+Math.floor(i/2)*.07,.14,.065,.065,.065,tones.toys[(i+Math.floor(u*9+40))%5]);u+=[.24,.28,.2,.22][t]}
 }
}
export function shelving(w,S,kind,len,rows,seed,first=.62,gap=.78){
 const r=maker(seed)
 if(kind==='clothes'){
   // Two rails of jackets and shirts, each on its own hanger.
   for(const y of rows>2?[1.35,2.72]:[1.3]){rail(w,[-len/2,y,.14],[len/2,y,.14],.028,brass);for(let u=-len/2+.06;u<len/2-.04;u+=.062+r()*.03){const c=tones.clothes[Math.floor(r()*6)],h=.62+r()*.24;box(w,u,y-.1-h/2,.15,.045,h,.21,c);box(w,u,y-.07,.15,.05,.05,.13,up(c,1.25));rail(w,[u,y-.05,.14],[u,y+.03,.14],.008,steel)}}
   for(let u=-len/2+.2;u<len/2-.1;u+=.42)for(let i=0;i<4;i++)box(w,u,.32+i*.045,.15,.34,.04,.24,tones.clothes[Math.floor(r()*6)]);box(w,0,.28,.14,len,.04,.27,oak);return
 }
 for(let j=0;j<rows;j++){
   const y=first+j*gap;box(w,0,y-.02,.135,len,.035,.27,oak);box(w,0,y-.045,.265,len,.02,.012,pale)
   if(kind==='books'){let u=-len/2+.05;while(u<len/2-.3){const n=.5+r()*.5;const l=Math.min(n,len/2-u-.04);books(w,u+l/2,y,.14,l,Math.floor(r()*9999)+1);u+=l+.05;if(r()<.28&&u<len/2-.34){box(w,u+.12,y+.13,.15,.18,.25,.03,[0xa53b32,0x2c5a77,0xd8a441][Math.floor(r()*3)]).rotation.x=-.16;u+=.27}}}
   else if(kind==='records')for(let u=-len/2+.18;u<len/2-.12;u+=.35){for(let i=0;i<4;i++)box(w,u,y+.16,.05+i*.016,.31,.31,.006,[0x23344a,0xc9553a,0xe1b04a,0x2c6c79][(i+j)%4]);S.put(w,'sleeve'+Math.floor(r()*6),u,y+.165,.135,.31,.31,{tilt:-.12})}
   else if(kind==='phones')for(let u=-len/2+.16;u<len/2-.1;u+=.3){box(w,u,y+.03,.15,.12,.06,.1,0xe9ecee);const o=box(w,u,y+.13,.14,.082,.165,.012,0x14181c);o.rotation.x=-.24;const g=box(w,u,y+.131,.148,.07,.145,.004,lit([0x8fd3ff,0xffc98a,0xb7a4ff][Math.floor(r()*3)]));g.rotation.x=-.24}
   else goods(w,S,kind,y,len,r)
   // Prices, slipped into the edge of the shelf.
   if(len>3)for(let i=0;i<6;i++)S.put(w,'price'+(i+j)%4,-len/2+.35+i*.7+r()*.12,y-.012,.279,.13,.07)
 }
}
// Who stands in each window. The gaps are for goods.
const dressed={clothes:[0,1,2],shoes:[3,4,3,5],records:[6,undefined,5],phones:[5,undefined,1],toys:[undefined,5,undefined,3],jars:[7,undefined],home:[undefined,7,undefined],books:[undefined,2]}
// ---- A shop ----------------------------------------------------------------
export function shop(stage,p,S,s,k,f,n,trade){
 const [name,line,c,kind]=trade
 const y=4.8*f,q=at(p,0,0,0,y),turn=-s*pi/2,seed=1700+n*331,r=maker(seed)
 // The shop's colour stops where the wall does, at the ways to the corridor.
 box(q,s*20.955,2.05,k*9.65,.012,4,13.48,up(c,2.1));doorway(q,S,s,k,trade);if(k>0)corridor(q,S,s,f);feature(stage,q,S,s,k,n,trade)
 for(let i=0;i<3;i++){const z=k*(5.18+i*4.47),w=at(q,s*20.945,z,turn);box(w,0,1.95,.01,4.24,3.3,.02,0xe8dcc6);for(const u of signs)box(w,u*2.16,1.95,.14,.07,3.34,.28,dark);box(w,0,3.6,.14,4.38,.08,.3,dark);shelving(w,S,kind,4.2,4,seed+i*17);bayHeader(w,kind,i,c);if(kind!=='toys')S.put(w,'sale'+(n+i)%5,(i-1)*.9,3.98,.03,.44,.6)}
 // The end walls: the brand, a mirror, changing room or staff door.
 {const w=at(q,s*18.2,k*18.88,k>0?pi:0);if(kind==='books')S.put(w,'sale'+(n+2)%5,-1.7,2.1,.02,1.3,1.82);sign(w,1.1,3.3,.02,2.6,.5,name,hex(c),'#ffe4b0');box(w,1.1,1.25,.03,1.3,2.4,.05,kind==='clothes'?0x7a3a45:0x8a6a48);if(kind==='clothes')for(let i=0;i<9;i++)box(w,.5+i*.15,1.25,.06+.02*(i%2),.13,2.35,.03,up(0x7a3a45,i%2?.86:1.1));else{box(w,1.1,1.25,.06,1.1,2.2,.02,up(c,1.6));can(w,1.5,1.15,.09,.05,.05,brass);sign(w,1.1,1.9,.075,.7,.16,'STAFF ONLY','#e9e2d2','#23282a')}}
 {const w=at(q,s*18.2,k*.25,k>0?0:pi);if(kind!=='records')box(w,0,1.75,.02,2.4,2.5,.03,brass);if(kind!=='records')S.put(w,'mirror',0,1.75,.041,2.28,2.38);shelving(at(w,-1.88,.0),S,kind==='clothes'?'home':kind,1.1,3,seed+91);shelving(at(w,1.88,.0),S,kind==='clothes'?'shoes':kind,1.1,3,seed+92)}
 // Fascia, floor and a track of spotlights.
 sign(q,s*14.72,3.98,k*9.5,8.4,.72,name,hex(c),'#ffe4b0',turn);sign(q,s*14.725,3.5,k*9.5,3.2,.24,line,hex(c),'#e9d8b6',turn);box(q,s*14.7,3.32,k*9.5,.08,.05,18.6,warm)
 box(q,s*18,.012,k*9.6,5.9,.02,18.5,n%2?surface('worn boards',0xe8d2b0):surface('carpet',up(c,3.1)));box(q,s*18,4.36,k*9.55,6,.02,18.8,surface('ceiling tiles',0xe6e2d8))
 for(const x of [16.4,19.6]){box(q,s*x,4.2,k*9.5,.05,.05,17,dark);for(let i=0;i<8;i++){const o=can(q,s*x+(x>18?s*.08:0),4.07,k*(1.8+i*2.2),.1,.18,dark);o.rotation.z=(x>18?-s:s)*.6;const g=can(q,s*x+(x>18?s*.13:-s*.05),3.995,k*(1.8+i*2.2),.075,.02,warm);g.rotation.z=(x>18?-s:s)*.6}}
 // Window displays behind breakable glass, with stickers on the inside.
 for(const [z,w] of [[1.21,2.3],[9.61,7.1],[17.94,2.0]]){pane(at(q,s*14.9,k*z,turn),0,2.18,0,w,2.26);box(q,s*14.9,1.04,k*z,.34,.06,w+.1,brass)
   const m=Math.max(1,Math.round(w/1.75));for(let i=0;i<m;i++){const v=k*z+(i-(m-1)/2)*1.72,o=at(q,s*15.2,v,turn),who=dressed[kind]?.[(i+Math.round(z))%dressed[kind].length];box(o,0,1.03,-.02,1.2,.04,.5,brass);box(o,0,1.045,-.02,1.14,.03,.45,up(c,2.6))
     if(who!==undefined)mannequin(o,(i%2?.05:-.05),1.06,0,(i%3-1)*.22,who,kind==='toys'?.72:1)
     else{shelving(at(o,0,-.12),S,kind==='clothes'?'home':kind,.62,1,seed+200+i,1.09);S.put(o,'sale'+(i+n)%5,0,2.2,-.05,.6,.84);for(const u of signs)rail(o,[u*.26,2.62,-.05],[u*.26,3.3,-.05],.008,steel)}
     // A spotlight for each, on the underside of the fascia.
     const l=can(o,.34,3.2,-.12,.1,.16,dark);l.rotation.x=.5;can(o,.34,3.12,-.075,.075,.02,warm).rotation.x=.5}
   if(w<3)S.put(q,'notice',s*14.885,1.5,k*z+.6,.34,.23,{yaw:turn})}
 // Security gates and a mat at each doorway.
 for(const z of [4.2,14.8]){const o=at(q,s*14.6,k*z);box(o,0,.02,0,1.5,.02,2.1,0x3f3632);for(let i=0;i<7;i++)box(o,0,.034,(i-3)*.28,1.44,.006,.05,0x574b44);for(const u of signs){const g=at(q,s*15.12,k*z+u*1.42);box(g,0,.72,0,.42,1.42,.05,0xd3dadb);box(g,0,.72,0,.3,1.26,.06,0x9fb4ba);box(g,0,1.36,.0,.1,.03,.07,lit(0xff5a48))}}
 // Tags, bags and a box somebody meant to unpack.
 for(let i=0;i<5;i++)S.put(q,['receipt','leaflet0','leaflet1','leaflet2'][i%4],s*(15.6+r()*4.6),.032,k*(1+r()*17.4),.12,.17,{flat:true,turn:r()*6})
 for(let i=0;i<2;i++)box(q,s*(20.5),.17,k*(.55+i*.0)+i*k*17.9,.34,.3,.34,0xb68a58)
}
export function shopPiece(p,S,[x,z,y,w,d,h],n,[,,c,kind]){
 if(d>4){
   box(p,x,y+.1,z,w,.2,d,dark);box(p,x,y+h/2,z,.1,h-.1,d-.1,oak);for(const u of signs)box(p,x,y+h/2,z+u*(d/2-.03),w-.04,h-.04,.05,oak);box(p,x,y+h-.03,z,w,.05,d,0xe6d2ad)
   for(const s of signs){const g=at(p,x+s*.62,z,s*pi/2,y);shelving(g,S,kind,d-.24,2,900+n*13+(s>0?1:0),.24,.68)}
   const g=at(p,x,z,pi/2,y+h);shelving(at(g,0,-.6),S,kind==='clothes'?'home':kind,d-.5,1,950+n,.01);shelving(at(g,0,.24),S,kind==='clothes'?'shoes':kind,d-.5,1,960+n,.01)
 }else{
   box(p,x,y+h/2-.03,z,w,h-.06,d,up(c,1.7));for(let i=0;i<9;i++)box(p,x+(i-4)*w/9.4,y+h/2-.05,z+(z>0?-1:1)*d/2,.05,h-.2,.02,up(c,2.2));box(p,x,y+h-.03,z,w+.02,.07,d+.02,0xe4d3b4)
   const g=at(p,x,z,0,y+h);box(g,-.5,.17,0,.42,.32,.05,dark).rotation.x=-.15;box(g,-.5,.02,.02,.2,.03,.18,dark);S.put(g,'notice',-.5,.175,.035,.36,.25,{tilt:-.15,tint:0xa9d6e8});box(g,-.12,.05,.1,.1,.06,.17,0x3a4146);for(let i=0;i<3;i++)box(g,.28+i*.2,.15,-.12,.16,.3,.1,up(c,1.5+i*.5));for(let i=0;i<3;i++)rail(g,[.22+i*.2,.3,-.12],[.34+i*.2,.3,-.12],.012,cream);can(g,.62,.07,.22,.1,.14,brass);for(let i=0;i<4;i++)rail(g,[.6+i*.012,.08,.22],[.57+i*.03,.22,.22],.01,[0xc93f3a,0x2f5d8e][i%2]);S.put(g,'receipt',-.02,.012,-.2,.07,.19,{flat:true,turn:.5})
 }
}
// ---- Food hall ---------------------------------------------------------------
const packs=[0xd9433a,0xefb92f,0x3f8d4d,0x2f6fae,0xf3efe2,0xe07b2f,0x8a4a9a,0xc9d64a]
export function aisle(p,S,[x,z,y,w,d,h],n){
 const r=maker(4100+n*71);box(p,x,y+h/2,z,w-.24,h,d,0xdcd9cf);box(p,x,y+.07,z,w,.14,d+.016,0x7d2f27);box(p,x,y+h-.012,z,w-.04,.04,d+.016,0xb9b5a8)
 for(const s of signs){S.put(p,'grocery'+(n+(s>0?1:0))%4,x+s*(w/2-.105),y+.86,z,d-.06,h-.22,{yaw:s*pi/2})
   // Real packets stand proud of the printed rows behind them.
   for(let j=0;j<4;j++){const by=y+.13+j*.358;box(p,x+s*(w/2-.05),by-.012,z,.11,.02,d-.06,0xe9e4d6);for(let u=-d/2+.12;u<d/2-.14;){const kind=Math.floor(r()*3),c=packs[Math.floor(r()*8)],m=1+Math.floor(r()*3);if(r()<.42){u+=.2+r()*.3;continue}for(let i=0;i<m&&u<d/2-.12;i++){const px=x+s*(w/2-.055);if(kind===0){can(p,px,by+.06,z+u,.075,.11,c);can(p,px,by+.06,z+u,.077,.05,cream);u+=.085}else if(kind===1){box(p,px,by+.1,z+u,.07,.2,.13,c);box(p,px+s*.036,by+.11,z+u,.004,.08,.1,0xfff8e4);u+=.14}else{can(p,px,by+.08,z+u,.07,.16,c);can(p,px,by+.18,z+u,.03,.05,white);u+=.08}}u+=.03}}
 }
 for(const s of signs){S.put(p,'grocery'+(n+2)%4,x,y+.86,z+s*(d/2+.012),w-.1,h-.24,{yaw:s>0?0:pi});sign(p,x,y+2.75,z+s*(d/2-.3),.95,.36,['FRUIT','BREAD','TEA','PASTA','SNACKS','DAIRY'][n%6],'#1d3838','#ffe7b8',s>0?0:pi);for(const u of signs)rail(p,[x+u*.4,y+2.93,z+s*(d/2-.3)],[x+u*.4,4.4,z+s*(d/2-.3)],.012,steel)}
 // Crates along the top: fruit in some, spare stock in others.
 for(let i=0;i<7;i++){const cz=z+(i-3)*.6,t=y+h;if((i+n)%2){box(p,x,t+.02,cz,.56,.03,.5,0xb68a58);for(const u of signs){box(p,x+u*.28,t+.09,cz,.02,.17,.5,0xb68a58);box(p,x,t+.09,cz+u*.25,.56,.17,.02,0xc49a66)}const c=[0xe07b2f,0xc23a34,0x8db03f,0xf0c33c][(i+n)%4];for(let a=0;a<4;a++)for(let b=0;b<4;b++)orb(p,x-.19+a*.125,t+.11+.03*((a+b)%2),cz-.17+b*.115,.12,.12,.12,c)}else{box(p,x,t+.13,cz,.46,.26,.4,0xc49a66);box(p,x,t+.262,cz,.07,.004,.4,0xe3d3ae)}}
}
export function freezer(p,S,[x,z,y,w,d,h]){
 box(p,x,y+h/2,z,w,h,d,0xb7c1c3);S.put(p,'freezer',x,y+.88,z+d/2+.012,w-.1,h-.24);box(p,x,y+h-.06,z+d/2+.02,w,.08,.05,lit(0xdff6ff));box(p,x,y+.07,z+d/2+.02,w,.13,.05,dark);sign(p,x,y+2.3,z+d/2-.3,2.6,.46,'CHILLED','#235c73','#e9fbff');for(let i=0;i<6;i++)box(p,x+(i-2.5)*1.1,y+h+.12,z,.7,.24,.6,[0xc49a66,0xb68a58,0xdfe4e2][i%3])
}
export function checkout(p,S,[x,z,y,w,d,h]){
 box(p,x,y+.42,z,w,.84,d,0x3a474b);for(let i=0;i<6;i++)box(p,x+(i-2.5)*w/6.4,y+.42,z+d/2+.006,.05,.7,.01,0x526267);box(p,x,y+.88,z,w,.08,d,0xd8d5c9);box(p,x,y+.932,z+d*.15,w*.62,.02,d*.6,0x1d2224)
 box(p,x-w*.2,y+1.15,z-d*.32,.4,.3,.05,dark);S.put(p,'notice',x-w*.2,y+1.15,z-d*.32+.03,.35,.25,{tint:0xa9d6e8});box(p,x-w*.2,y+.96,z-d*.32,.1,.12,.1,dark);cyl(p,x+w*.36,y+1.5,z-d*.4,.05,1.4,.05,steel);cyl(p,x+w*.36,y+2.25,z-d*.4,.24,.28,.24,lit(0x9dffb6))
 for(let i=0;i<5;i++){const u=x+(i%2-.5)*.28,v=z+d*.38-i*.16;i%3===0?can(p,u,y+.99,v,.075,.11,packs[i]):i%3===1?box(p,u,y+1.0,v,.09,.13,.15,packs[i+2]):orb(p,u,y+.98,v,.1,.1,.1,0xe07b2f)}
 for(let i=0;i<4;i++)box(p,x+w*.34,y+1.0+i*.05,z+d*.34,.3,.05,.22,i%2?0x2f7a4a:0x2a6b42);for(let i=0;i<6;i++)box(p,x-w*.38,y+.98+(i%3)*.0,z+d*.1+i*.09,.12,.1,.07,packs[(i*3)%8])
}
// ---- Kiosks and terrace ----------------------------------------------------------
export function stallGoods(p,S,x,y,z,w,d,n){const r=maker(7300+n*37);for(let i=0;i<18;i++){const u=((i*.618)%1-.5)*(w-.44),v=((i*.382)%1-.5)*(d-.44),t=(i+n)%4,c=[0xf1e4d1,0xd28b96,0x2f3a44,0xe2b45f,0x6d8f86][Math.floor(r()*5)];if(t===0){can(p,x+u,y+.1,z+v,.11,.2,c);can(p,x+u,y+.22,z+v,.05,.05,brass)}else if(t===1){box(p,x+u,y+.06,z+v,.2,.12,.15,c).rotation.y=r();box(p,x+u,y+.123,z+v,.04,.006,.15,brass)}else if(t===2)orb(p,x+u,y+.07,z+v,.15,.13,.15,c);else{box(p,x+u,y+.012,z+v,.24,.02,.18,0x3a2c22);for(let j=0;j<4;j++)can(p,x+u-.08+j*.05,y+.035,z+v,.035,.03,brass)}}S.put(p,'notice',x+w*.3,y+.12,z+d*.34,.2,.14,{tilt:-.3,both:true})}
export function tableTop(p,S,x,y,z,n){for(let i=0;i<2+n%2;i++){const a=i*2.1+n,u=x+.27*Math.cos(a),v=z+.27*Math.sin(a);can(p,u,y+.782,v,.22,.014,white);if((i+n)%2)orb(p,u,y+.81,v,.13,.06,.1,[0xc98236,0xd99a4a,0x8a5a34][(i+n)%3]);mug(p,u+.17,y+.775,v+.04,[0xe9e2d0,0x2d5a45][i%2])}box(p,x,y+.82,z,.11,.09,.07,brass);S.put(p,'receipt',x+.12,y+.782,z-.2,.06,.16,{flat:true,turn:n});bottle(p,x-.06,y+.775,z+.14,0xa8342a,.18)}
export function counterTop(p,S,x,y,z,w,d,n){for(let i=0;i<6;i++){can(p,x+.5+i*.2,y+.05,z+.1*(i%2),.08,.1,[white,0x2d5a45][i%2])}box(p,x+w*.36,y+.22,z,.5,.44,.4,0xb9c0c2);for(const u of signs)can(p,x+w*.36+u*.12,y+.12,z+.22,.05,.1,iron);box(p,x+w*.36,y+.47,z,.44,.05,.34,brass);for(let i=0;i<3;i++)can(p,x-.1-i*.17,y+.1,z,.13,.2,[0x6d4a2a,0xe0b46a,0x8a3a31][i]);S.put(p,'menu',x+w*.18,y+.2,z+d*.3,.4,.27,{tilt:-.25,both:true})}
// ---- The mall itself -------------------------------------------------------------
export function dressGalleria(p,S,data){
 const r=maker(20261)
 // Banners in the void, well above anybody's head.
 for(const [i,x,z] of [[0,-4.8,9.4],[3,4.8,9.4],[1,-5.2,-9],[4,5.2,-7.2],[2,-3.6,20.4],[0,3.6,20.4]]){S.put(p,'sale'+i,x,7.9,z,1.7,2.4,{both:true});rail(p,[x-.9,9.13,z],[x+.9,9.13,z],.04,brass);for(const u of signs)rail(p,[x+u*.8,9.13,z],[x+u*.8,15.5,z],.012,steel)}
 // Plants trail over the edges of the gallery and the terrace.
 for(const s of signs)for(let i=0;i<8;i++){const z=-17+i*5.4+(i%2);if(s<0&&z>-6&&z<5)continue;box(p,s*10.62,5.02,z,.24,.18,1.3,0x8f7340);for(let j=0;j<8;j++)S.put(p,'frond'+(j%3),s*10.5,4.86-(j%3)*.13,z-.55+j*.16,.26,.62,{yaw:-s*pi/2,turn:pi+(j%2?.3:-.3),tilt:.22})}
 for(let i=0;i<7;i++){const x=-9+i*3;if(Math.abs(x-6.8)<2.6)continue;for(let j=0;j<6;j++)S.put(p,'frond'+(j%3),x-.5+j*.18,9.44-(j%3)*.13,-15.93,.26,.62,{turn:pi+(j%2?.3:-.3),tilt:.22})}
 // Ceilings under the gallery: vents, detectors, speakers and cameras.
 for(const s of signs)for(const y of [4.38,9.46])for(let i=0;i<9;i++){const z=-19+i*5,x=s*(12.2+(i%2)*1.5);if(y>9&&z<-14)continue;if(i%3===0){box(p,x,y,z,.7,.03,.7,0xc9c4b8);for(let j=0;j<6;j++)box(p,x,y-.018,z-.27+j*.11,.6,.01,.05,0x7f7c74)}else if(i%3===1){can(p,x,y-.02,z,.16,.05,white);can(p,x,y-.05,z,.05,.02,lit(0xff6a5a))}else{can(p,x,y-.02,z,.26,.04,0xd8d3c6);orb(p,x,y-.08,z,.2,.18,.2,0x22282c)}}
 // On the walls: cash machine, vending, first aid, plans and paperwork.
 const wall=(x,z,yaw,y=0)=>at(p,x,z,yaw,y)
 for(const s of signs){let w=wall(s*11,31.84,pi);S.put(w,s>0?'atm':'vending',0,s>0?1.35:1.05,.24,s>0?.95:1.05,s>0?1.55:2.0);box(w,0,s>0?1.35:1.05,.115,s>0?1.05:1.12,s>0?1.65:2.08,.22,s>0?0x173a60:0x7d2022);w=wall(s*3.4,31.84,pi);S.put(w,'directory',0,1.7,.05,1.1,1.95);box(w,0,1.7,.02,1.2,2.05,.05,brass)
   for(const y of [0,4.8]){w=wall(s*23.72,0,-s*pi/2,y);for(let i=0;i<3;i++)S.put(w,['notice','directory','leaflet1'][i],-.8+i*.8,1.6,.02,[.6,.5,.3][i],[.4,.9,.42][i])}
   w=wall(s*13,-23.9,0,4.8);box(w,0,1.3,0,1.06,2.6,.14,dark);box(w,0,.06,0,1.1,.12,.18,brass);box(w,0,2.52,0,1.08,.08,.16,brass);for(const a of [0,pi])S.put(at(w,0,0,a),'directory',0,1.4,.076,.94,1.76)}
 {const w=wall(8.4,31.84,pi);box(w,0,1.4,.1,.44,.56,.18,0x2f8a4a);sign(w,0,1.4,.2,.36,.2,'DEFIB','#2f8a4a','#fff');const v=wall(-8.2,31.84,pi);can(v,0,.75,.16,.18,.62,0xc42b26);can(v,0,1.1,.16,.06,.1,iron);sign(v,0,1.5,.02,.5,.24,'FIRE POINT','#c42b26','#fff')}
 // Bins and a cleaner's sign, tight against the pillars and planters.
 const solid=data.solids.filter(o=>o[8]==='pillar'),beds=data.solids.filter(o=>o[8]==='potted')
 solid.forEach(([x,z,y,w,d],i)=>{for(const f of [0,4.8]){const s=Math.sign(x)||1,q=at(p,x,z+(i%2?1:-1)*(d/2+.17),0,f);can(q,0,.42,0,.3,.84,0x59636a);can(q,0,.86,0,.32,.05,brass);can(q,0,.89,0,.18,.02,0x15191b);S.put(p,'sale'+(i+(f?2:0))%5,x+(-s)*(w/2+.02),f+1.55,z,.62,.87,{yaw:-s*pi/2});if(f)potted(at(p,x,z-(i%2?1:-1)*(d/2+.18),0,f),0,0,0,S,1.25,i+2)}})
 beds.forEach(([x,z,y,w,d],i)=>{const q=at(p,x+(i%2?.55:-.55),z+d/2+.1,.2*(i%3-1),y);if(i%3===0){S.put(q,'wet',0,.3,.09,.3,.56,{tilt:-.2});S.put(q,'wet',0,.3,-.02,.3,.56,{yaw:pi,tilt:-.2})}else{can(q,0,.06,0,.08,.12,0xefe9da).rotation.z=pi/2;can(q,.14,.05,.05,.075,.1,[0x2d5a45,0xc23a34][i%2])}})
 // Benches along the south wall, and what people left behind.
 for(const x of [-6,6]){const q=at(p,x,31.66,pi);box(q,0,.44,0,1.9,.07,.34,oak);for(const u of signs)box(q,u*.8,.2,0,.08,.4,.3,iron);box(q,.4,.55,0,.3,.16,.18,0x39506b)}
 const gap=(x,z,y)=>{let d=9;for(const s of data.solids)if(s[2]<y+.3&&s[2]+s[5]>y+.2&&s[8]!=='slope'){const u=Math.max(0,Math.abs(x-s[0])-s[3]/2),v=Math.max(0,Math.abs(z-s[1])-s[4]/2);d=Math.min(d,Math.hypot(u,v))}return d}
 const floors=[[0,()=>[(r()-.5)*28,(r()-.5)*62]],[4.8,()=>[signs[Math.floor(r()*2)]*(11.1+r()*3.5),(r()-.5)*46]],[9.6,()=>[(r()-.5)*30,-16.3-r()*7]]]
 for(const [y,spot] of floors)for(let i=0,n=0;i<1500&&n<(y?46:120);i++){const [x,z]=spot(),d=gap(x,z,y);if(d<.07||r()>Math.exp(-d*1.1)+.07)continue;n++;const a=r()*6.3,t=r()
   if(t<.34)S.put(p,'receipt',x,y+.017,z,.06,.16,{flat:true,turn:a});else if(t<.66)S.put(p,'leaflet'+n%3,x,y+.018,z,.15,.21,{flat:true,turn:a});else if(t<.82)S.put(p,'leaf'+n%4,x,y+.017,z,.12,.12,{flat:true,turn:a});else if(t<.94){const o=can(p,x,y+.04,z,.08,.12,[0xefe9da,0x2d5a45,0xc23a34][n%3]);o.rotation.set(pi/2,0,a)}else{const o=can(p,x,y+.034,z,.064,.122,0xd9dcdc);o.rotation.set(pi/2,0,a)}}
 // Upstairs at the south end, where people wait for a lift home.
 for(const s of signs){let w=wall(s*11.6,31.84,pi,4.8);S.put(w,'vending',0,1.05,.24,1.05,2.0);box(w,0,1.05,.115,1.12,2.08,.22,0x7d2022);w=wall(s*3.2,31.84,pi,4.8);S.put(w,'sale'+(s>0?1:4),0,1.75,.05,1.5,2.1);box(w,0,1.75,.02,1.62,2.22,.05,brass)
   for(const x of [6.2,9]){const q=at(p,s*x,31.66,pi,4.8);box(q,0,.44,0,1.9,.07,.34,oak);for(const u of signs)box(q,u*.8,.2,0,.08,.4,.3,iron)}potted(at(p,s*13.2,31.6,0,4.8),0,0,0,S,1.5,3);potted(at(p,s*4.7,31.6,0,4.8),0,0,0,S,1.3,5)
   for(const y of [0,4.8]){const v=wall(s*15.4,27+s,-s*pi/2,y);S.put(v,'sale'+(y?2:3),0,1.75,.04,1.2,1.68);box(v,0,1.75,.01,1.3,1.78,.04,brass);S.put(v,'notice',1.4,1.7,.02,.6,.4)}}
 {const w=wall(0,31.84,pi,4.8);S.put(w,'menu',0,1.8,.05,1.9,1.27);box(w,0,1.8,.02,2.0,1.37,.05,brass)}
 // The south hall counters and the terrace boards.
 S.put(p,'menu',-8.5,13.5,-23.62,2.6,1.75);S.put(p,'menu',8.5,13.5,-23.62,2.6,1.75)
}
