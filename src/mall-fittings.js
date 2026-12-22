// Brent Cross: the ways between each shop and the staff corridor behind it, the
// corridor itself, and what makes one shop different from the next.
import * as T from 'three'
import {round,batch} from './world.js'
import {ways,head} from './mall-plan.js'
import {television} from './estate-glass.js'
import {tailorBust} from './mannequins.js'
import {orb,can} from './estate-life.js'
import {cable} from './dressing.js'
import {signs,iron,steel,cream,white,lit,at,rail,sign,hex,box,cyl,pi} from './tower-kit.js'

const brass=0xb39358,dark=0x24292c,oak=0xa06d3f,warm=lit(0xffd9a0),pale=lit(0xfff1d6)
export function doorway(q,S,s,k,[name,,c]){
 for(const [z,w,on] of ways){
   // Local +z looks out into the corridor. The door is latched back, flat
   // against the wall, so that what is left is plainly a hole.
   const g=at(q,s*21.06,k*z,s*pi/2),e=-s*k*on
   for(const u of signs){box(g,u*(w/2-.045),head/2,0,.09,head,.27,cream);box(g,u*(w/2-.1),head/2,0,.02,head-.1,.05,pale)}
   box(g,0,head-.04,0,w,.09,.27,cream);box(g,0,head-.095,0,w-.2,.02,.12,pale);box(g,0,.018,0,w-.1,.022,.34,0xa9b0b0)
   const d=at(g,e*(w/2+.68),.135,0);box(d,0,1.2,0,1.28,2.36,.05,0x7fa3ab);box(d,0,.2,.028,1.16,.3,.008,steel);box(d,e*.38,1.62,.028,.24,.7,.008,0x2f4148);box(d,e*.38,1.62,.034,.18,.64,.006,lit(0xd6ecec));box(d,-.05,1.05,.05,.9,.05,.05,steel);box(d,-e*.1,1.95,.03,.5,.2,.006,0xf2efe6);S.put(d,'notice',-e*.1,1.95,.036,.42,.16)
   for(const y of [.3,1.2,2.1])cyl(g,e*(w/2+.02),y,.12,.05,.14,.05,steel);box(g,e*(w/2+1.36),2.0,.12,.05,.05,.14,brass)
   sign(g,0,2.86,.105,w-.3,.42,'TO THE SHOP','#0f7a4b','#f1fff4');sign(g,0,3.34,.105,w-.3,.36,name,hex(c),'#ffe4b0');box(g,0,2.62,.12,w-.2,.03,.05,warm)
   sign(g,0,2.86,-.105,w-.5,.34,'STAFF CORRIDOR','#26343c','#ffe7b8',pi)
   S.put(g,'arrow',0,.026,.95,1.1,1.1,{flat:true});for(const u of signs)box(g,u*(w/2-.12),.018,.85,.08,.012,1.35,0xe0b23c)
 }
}
export function corridor(q,S,s,f){
 const wall=(x,z,yaw)=>at(q,x,z,yaw),low=0x64858d,line=0xe0b23c
 for(const k of signs){
   box(q,s*21.158,.58,k*9.65,.012,1.16,13.48,low);box(q,s*21.16,1.19,k*9.65,.014,.07,13.48,line)
   const e=wall(s*22.45,k*18.89,k>0?pi:0);box(e,0,.58,.006,2.56,1.16,.012,low);box(e,0,1.19,.007,2.56,.07,.014,line);S.put(e,'directory',-.5,1.85,.02,.62,1.1);box(e,.5,1.75,.1,.44,.6,.18,0xc42b26);sign(e,.5,1.75,.2,.36,.18,'HOSE','#c42b26','#fff')
   // Boxes in the corner away from the way through.
   const far=-s*k;for(let i=0;i<4;i++){const o=box(e,far*(.62+(i%2)*.36),.17+Math.floor(i/2)*.32,.2,.34,.3,.32,[0xb68a58,0xc49a66][i%2]);o.rotation.y=(i-1.5)*.05;box(e,far*(.62+(i%2)*.36),.325+Math.floor(i/2)*.32,.2,.05,.004,.3,0xe3d3ae)}
   // On the wall opposite the start: which way the shops are.
   const o=wall(s*21.17,k*11.1,s*pi/2);box(o,0,2.05,.01,2.7,.76,.03,dark);sign(o,0,2.2,.03,1.7,.34,'SHOP DOORS','#24292c','#ffe7b8');sign(o,0,1.86,.03,1.7,.2,'BOTH ENDS OF THIS CORRIDOR','#24292c','#d9d2c2');for(const u of signs)S.put(o,'arrow',u*1.1,2.05,.03,.42,.42,{turn:-u*pi/2})
   for(const [z,turn] of [[7.4,k>0?0:pi],[4.6,k>0?0:pi],[14.2,k>0?pi:0]])S.put(q,'arrow',s*22.45,.026,k*z,.7,.7,{flat:true,turn})
   // Coats and hard hats on hooks, a rota, a clock and flattened boxes.
   const w=wall(s*23.72,k*6.2,-s*pi/2);box(w,0,1.72,.02,1.5,.1,.03,oak);for(let i=0;i<4;i++){const u=(i-1.5)*.36;can(w,u,1.7,.06,.03,.07,brass).rotation.x=pi/2;if(i%3)round(w,u,1.3,.09,.34,.74,.13,[0xe9ff5a,0xe07b2f][i%2],.05),box(w,u,1.2,.157,.33,.06,.006,0xf1f1ea);else{orb(w,u,1.68,.13,.26,.19,.2,[0xf2f0e6,0xe8b431][Math.floor(i/3)])}}
   const m=wall(s*23.72,k*9.6,-s*pi/2);S.put(m,'notice',-.5,1.72,.02,.7,.46);S.put(m,'leaflet1',.05,1.7,.02,.3,.42);S.put(m,'notice',.55,1.66,.02,.42,.3);cyl(m,0,2.6,.03,.42,.05,.42,dark).rotation.x=pi/2;cyl(m,0,2.6,.045,.36,.05,.36,0xf6f2e6).rotation.x=pi/2;box(m,.04,2.63,.075,.012,.12,.004,dark).rotation.z=-.6;box(m,-.05,2.6,.075,.012,.15,.004,dark).rotation.z=1.4
   const b=wall(s*23.7,k*13.6,-s*pi/2);for(let i=0;i<3;i++){const o=box(b,i*.12-.1,.62-.05*i,.07+i*.035,1.1,1.2-.12*i,.025,[0xb68a58,0xc49a66,0xa87d4e][i]);o.rotation.x=-.05}
 }
 box(q,s*23.73,.58,0,.012,1.16,37.7,low);box(q,s*23.728,1.19,0,.014,.07,37.7,line)
 rail(q,[s*23.5,3.86,-18.8],[s*23.5,3.86,18.8],.13,0xb8372c);rail(q,[s*23.5,3.62,-18.8],[s*23.5,3.62,18.8],.08,steel);box(q,s*21.42,3.95,0,.34,.05,37.6,0x8d979a);for(let i=0;i<13;i++){const z=-18+i*3;box(q,s*23.5,3.9,z,.24,.34,.05,iron);box(q,s*21.42,4.15,z,.04,.4,.04,iron)}
}
// ---- One shop and the next ------------------------------------------------------
const bays={shoes:['RUNNING','COURT','TRAIL'],clothes:['SUITS','SHIRTS','COATS'],books:['CRIME','TRAVEL','POETRY'],records:['SOUL','JUNGLE','DUB'],phones:['NEW IN','REFURBISHED','CASES'],home:['LIGHTING','KITCHEN','BEDROOM'],jars:['SKIN','COLOUR','SCENT'],toys:['BUILD','CUDDLE','PLAY OUTSIDE']}
export function bayHeader(w,kind,i,c){box(w,0,3.43,.15,4.2,.32,.26,dark);sign(w,0,3.43,.29,2.7,.26,bays[kind][i],hex(c),'#ffe4b0');box(w,0,3.255,.27,4.1,.025,.03,pale)}
function guitar(p,x,y,z,c){const g=at(p,x,z,0,y);for(const [v,r,h] of [[0,.36,.34],[.24,.27,.28]])orb(g,0,v,.05,r,h,.09,c);orb(g,0,.09,.095,.12,.12,.012,dark);box(g,0,.62,.07,.055,.72,.03,0x3a2618);box(g,0,1.02,.07,.08,.14,.03,c);box(g,0,-.06,.1,.13,.025,.02,dark);for(let i=0;i<4;i++)box(g,-.018+i*.012,.5,.092,.003,1.0,.003,0xe9e4d6)}
export const trains=[]
export function feature(stage,q,S,s,k,n,[name,,c,kind]){
 const X=s*18.26,Z=k*9.54,end=at(q,s*18.2,k*18.88,k>0?pi:0),turn=-s*pi/2
 // A set on the end wall in the shops that would have one.
 const programme={shoes:0,phones:4,toys:2}[kind]
 if(programme!==undefined){box(end,-1.7,2.2,.05,1.86,1.08,.08,dark);television(end,-1.7,2.2,.097,1.76,.98,programme)}
 // Pay here, over each till.
 for(const z of [5.18,14.23]){for(const a of [turn,turn+pi]){const g=at(q,s*18.68,k*z,a);sign(g,0,3.12,.026,1.3,.3,'PAY HERE',hex(c),'#ffe4b0')}box(q,s*18.68,3.12,k*z,.04,.34,1.34,dark);for(const u of signs)rail(q,[s*18.68,3.28,k*z+u*.5],[s*18.68,4.36,k*z+u*.5],.014,steel)
   const g=at(q,s*18.68,k*z,0,1.09);box(g,.86,.06,.0,.1,.1,.16,dark).rotation.x=-.3;box(g,.86,.125,-.01,.07,.004,.07,lit(0x9fe8d8)).rotation.x=-.3}
 const over=(x,z,y,len,make)=>{rail(q,[X+x,y,Z+z],[X+x,4.36,Z+z],.012,dark);make(X+x,y-len,Z+z)}
 if(kind==='shoes'){
   // Balls in a wire bin, and trainers hung by their laces.
   for(let i=0;i<9;i++)orb(q,X-.3+(i%3)*.3,1.78+(i>5?.2:0),Z-1.6+Math.floor(i%6/3)*.3,.27,.27,.27,[0xe07b2f,0xf4f4ee,0xd6e04a][i%3])
   for(let i=0;i<6;i++)over((i%2-.5)*.9,-1.8+i*.72,3.7-(i%3)*.18,.12,(x,y,z)=>{for(const u of signs){orb(q,x+u*.05,y,z,.085,.12,.27,tint(i,[0xe0503a,0x2a7fa8,0xe9ff5a]));box(q,x+u*.05,y-.06,z,.085,.025,.28,white)}})
 }else if(kind==='clothes'){
   for(const [u,v] of [[-.35,-1.9],[.35,-.65],[-.35,.65],[.35,1.9]])tailorBust(q,X+u,1.58,Z+v,u<0?-pi/2:pi/2,n+Math.round(v*3+9))
   // Ties laid out on the wall and hats above the rails.
   for(let i=0;i<11;i++){const u=-2.35+i*.12;box(end,u,2.1,.035,.07,.62,.014,[0x7a3a45,0x2f5d8e,0xd9a441,0x354c3d][i%4]);box(end,u,2.43,.04,.05,.05,.024,[0x8a4a55,0x3f6d9e,0xe9b451,0x456c4d][i%4])}box(end,-1.75,2.5,.035,1.5,.04,.05,brass)
   for(const z of [5.18,9.65,14.12]){const w=at(q,s*20.945,k*z,turn);for(let i=0;i<7;i++){const u=-1.8+i*.6,h=[0x3b3226,0x7a6a50,0x22282c][i%3];cyl(w,u,3.02,.16,.31,.015,.29,h);can(w,u,3.09,.16,.19,.13,h);can(w,u,3.045,.16,.195,.03,0xb39358)}box(w,0,3.0,.16,4.2,.025,.3,oak)}
 }else if(kind==='books'){
   // Paper moons, and a ladder on the middle bay.
   for(let i=0;i<7;i++)over(Math.sin(i*2.4)*.7,-2.1+i*.7,3.86-(i*37%5)*.12,.2,(x,y,z)=>orb(q,x,y,z,.36+.1*(i%3),.36+.1*(i%3),.36+.1*(i%3),pale))
   const w=at(q,s*20.945,k*10.7,turn);for(const u of signs)rail(w,[u*.22,0,.72],[u*.22,3.2,.31],.05,oak);for(let i=0;i<9;i++)box(w,0,.3+i*.34,.68-i*.0435,.42,.035,.07,0xb98350);orb(q,X,1.82,Z,.42,.42,.42,0x3f7f9a);can(q,X,1.6,Z,.24,.05,oak)
 }else if(kind==='records'){
   for(let i=0;i<9;i++)over(Math.cos(i*2.2)*.7,-2.2+i*.55,3.95-(i*3%4)*.14,.2,(x,y,z)=>{const o=can(q,x,y,z,.36,.012,0x15161a);o.rotation.set(pi/2,0,i*.4);const m=can(q,x,y,z,.12,.016,tint(i,[0xe0503a,0xe1b04a,0x2c8c89]));m.rotation.set(pi/2,0,i*.4)})
   for(let i=0;i<3;i++)guitar(end,-2.35+i*.62,1.7,.03,[0xa8402c,0xd9a24e,0x2f6f8c][i])
   // Listening posts, with headphones on their hooks.
   const m=at(q,s*18.2,k*.25,k>0?0:pi);for(let i=0;i<3;i++){const u=-.75+i*.75;box(m,u,1.15,.09,.42,.5,.14,dark);box(m,u,1.26,.165,.3,.16,.01,lit([0xffc98a,0x9fe8d8,0xffa0b4][i]));for(let j=0;j<4;j++)can(m,u-.12+j*.08,1.03,.17,.035,.02,brass).rotation.x=pi/2;const o=box(m,u,1.62,.12,1,1,1,0x1d1e24,new T.TorusGeometry(.1,.014,6,18,pi));for(const v of signs)orb(m,u+v*.1,1.6,.12,.05,.1,.09,0xd8432f);cable(m,[[u+.1,1.55,.12],[u+.2,1.3,.2],[u+.14,1.0,.17]],.01,dark)}
 }else if(kind==='phones'){
   // Tall lit handsets on the middle unit and rings of light above it.
   for(const v of [-1.4,0,1.4])for(const u of signs){const g=at(q,X,Z+v,u*pi/2,1.58);if(u>0)round(g,0,.62,0,.62,1.2,.06,0x10131a,.03);box(g,0,.62,.034,.55,1.1,.006,lit([0x7fd0ff,0xffa8c4,0xb3a2ff][Math.round(v/1.4)+1]));for(let i=0;i<8;i++)box(g,-.18+(i%4)*.12,.42+Math.floor(i/4)*.14,.04,.08,.08,.004,[0xffffff,0x25364a,0xf2c33d,0x3fae7a][i%4]);sign(g,0,.92,.041,.4,.16,'09:41','#20304a','#ffffff')}
   for(const v of [-1.5,0,1.5]){const o=box(q,X,3.75,Z+v,1,1,1,pale,new T.TorusGeometry(.62,.03,6,36));o.rotation.x=pi/2;for(const u of signs)rail(q,[X+u*.6,3.76,Z+v],[X,4.36,Z+v],.008,steel)}
 }else if(kind==='home'){
   for(let i=0;i<8;i++)over((i%2-.5)*.8,-2+i*.57,3.7-(i*5%4)*.13,.16,(x,y,z)=>{const h=[0xc9553a,0xe1c27a,0x4f7f78,0xeee3cd][i%4];i%3?box(q,x,y,z,.42,.24,.42,h,new T.CylinderGeometry(.24,.5,1,14)):orb(q,x,y,z,.36,.36,.36,h);orb(q,x,y-.13,z,.13,.1,.13,warm)})
   for(let i=0;i<5;i++){const o=can(end,-2.45+i*.24,.72,.16,.2,1.44-.12*(i%2),[0x7a3a35,0xc7a468,0x3f6470,0x8f8f86,0xb8643c][i]);o.rotation.x=-.06;can(end,-2.45+i*.24,.72,.16,.205,.08,cream).rotation.x=-.06}
 }else if(kind==='jars'){
   // Round mirrors with lights behind them, and scent on glass shelves.
   for(let i=0;i<3;i++){const u=-2.35+i*.68;box(end,u,1.95,.04,1,1,1,warm,new T.TorusGeometry(.27,.03,6,30));cyl(end,u,1.95,.035,.52,.03,.52,0xd3e3e6).rotation.x=pi/2;box(end,u,1.3,.15,.56,.02,.26,0xe9d3d6);for(let j=0;j<4;j++){can(end,u-.18+j*.12,1.37,.15,.055,.11,tint(i+j,[0xe9b9c4,0xd9b166,0x9fb7a8]));can(end,u-.18+j*.12,1.45,.15,.03,.04,brass)}}
   for(let i=0;i<5;i++)over(0,-1.9+i*.95,3.75,.14,(x,y,z)=>{orb(q,x,y,z,.3,.3,.3,pale);box(q,x,y+.17,z,.08,.05,.08,brass)})
 }else if(kind==='toys'){
   // A bear nobody can afford, balloons, and a train that goes round all day.
   const b=at(q,X,Z,turn,1.58),f=0xb07a48,g=0xe0bd8c;orb(b,0,.42,0,.72,.8,.62,f);orb(b,0,.38,.19,.46,.52,.32,g);orb(b,0,.98,.04,.52,.48,.46,f);orb(b,0,.92,.25,.22,.17,.17,g);orb(b,0,.96,.34,.07,.05,.05,dark);for(const u of signs){orb(b,u*.21,1.2,.02,.17,.17,.1,f);orb(b,u*.1,1.03,.26,.045,.05,.03,dark);orb(b,u*.38,.55,.12,.22,.42,.24,f).rotation.z=u*.5;orb(b,u*.25,.14,.32,.27,.26,.5,f);orb(b,u*.25,.14,.56,.17,.17,.05,g)}orb(b,0,.74,.2,.3,.1,.08,0xc93f3a)
   for(let i=0;i<9;i++){const x=X+(i%3-1)*.5,z=Z-2+i*.5,y=3.7+(i*7%4)*.12;orb(q,x,y,z,.3,.36,.3,tint(i,[0xe24d3f,0x3a8fc9,0xf2c33d,0x54a35c]));rail(q,[x,y-.18,z],[X+(i%2?.2:-.2),1.62,Z-1.8+(i%3)*.2],.006,white)}
   const w=at(q,s*20.945,k*9.65,turn);box(w,0,3.66,.2,13,.03,.38,oak);for(const u of signs)rail(w,[-6.5,3.69,.2+u*.08],[6.5,3.69,.2+u*.08],.012,steel);for(let i=0;i<60;i++)box(w,-6.4+i*.217,3.68,.2,.04,.012,.24,0x6b4a30)
   w.updateWorldMatrix(true,false);const e=new T.Vector3().setFromMatrixPosition(w.matrixWorld),track=at(stage,e.x,e.z,turn,e.y),train=at(track,0,.2,0,3.7)
   for(let i=0;i<5;i++){const c=[0xc93f3a,0x2f6fae,0xf2c33d,0x54a35c,0xe07b2f][i],x=-i*.36;round(train,x,.12,0,.3,.12,.16,c,.02);for(const u of signs)for(const v of signs)can(train,x+u*.09,.045,v*.085,.08,.025,dark).rotation.x=pi/2;if(i)for(let j=0;j<3;j++)orb(train,x-.08+j*.08,.2,0,.08,.08,.08,[0xf4f4ee,0xe24d3f,0x3a8fc9][j]);else{can(train,x+.08,.2,0,.1,.18,c).rotation.z=pi/2;box(train,x-.09,.23,0,.12,.16,.16,c);can(train,x+.12,.3,0,.05,.1,brass);orb(train,x+.17,.19,0,.05,.05,.05,lit(0xffe9a8))}}
   trains.push(train);batch(train)
 }
}
const tint=(i,list)=>list[i%list.length]
export function runTrains(t){
 for(const g of trains){
   // To one end, a pause, and back with the engine in front again.
   const u=t*.085%1,there=u<.5,v=Math.min(1,(there?u:u-.5)*2.3),x=-5+v*11.2
   g.position.x=there?x:-x;g.rotation.y=there?0:pi;g.updateMatrix();g.updateMatrixWorld(true)
 }
}
