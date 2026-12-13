// Hand-built landmarks for the outer bays, plus trim carried through the
// original streets. All fixed parts join the district's existing batches.
import * as T from 'three'
import {box,cyl,orb,pi,sign,paint,blockers} from './world.js'
import {at,rod,panel,roof} from './chinatown-art.js'
import {fragile,glazing} from './breakables.js'

const sides=[-1,1],iron=0x16262e,brass=0xc89b54,oak=0x8a4e30,stone=0xcfc3aa,green=0x18463f,red=0x82232c
const lit=color=>new T.MeshBasicMaterial({color})
const milk=lit(0xffebba),tube=lit(0xeaf5ff)
const solid=(x,z,w,d,h)=>blockers.push({x,z,w,d,h})
function seat(root,x,y,z,yaw=0){
 const p=at(root,x,y,z,yaw)
 fragile(p,'bench',Math.abs(Math.sin(yaw))>.5?[.74,2.64,y+1.02]:[2.64,.74,y+1.02])
 for(const k of sides){
   box(p,k*1.01,.27,0,.092,.53,.46,iron)
   box(p,k*1.01,.74,-.27,.084,.64,.085,iron)
   box(p,k*1.01,.7,.03,.086,.052,.62,brass)
 }
 for(let j=0;j<6;j++)box(p,0,.46,j*.105-.26,2.62,.082,.096,j%2?0xb87843:oak)
 for(let j=0;j<4;j++)box(p,0,.586+j*.122,-.245,2.62,.111,.068,j%2?oak:0xc6834b)
}
function kioskPrint(title,subtitle,base,accent){
 return paint(480,704,(c,w,h)=>{
   c.fillStyle=base;c.fillRect(0,0,w,h)
   c.strokeStyle=accent;c.lineWidth=3;c.strokeRect(15,15,450,674)
   c.fillStyle=accent;c.beginPath();c.arc(240,277,182,0,2*pi);c.fill()
   c.fillStyle='#1a2233'
   for(let i=0;i<22;i++){
     const y=295+62*Math.cos(i*2.94)+42*Math.sin(i)
     c.fillRect(24+i*20,y,20,463-y)
     if(i===9)c.fillRect(204,y-79,10,81)
     c.fillStyle=accent
     for(let j=0;j<5;j++)c.fillRect(28+i*20,y+8+j*16,7,7)
     c.fillStyle='#1a2233'
   }
   c.fillStyle='#fff1d2';c.textAlign='center'
   c.font='28px B';c.fillText('L O N D O N',240,62)
   c.font='80px D';c.fillText(title,240,563,409)
   c.font='32px B';c.fillText(subtitle,240,630,384)
   for(let j=0;j<4800;j++){c.fillStyle=j%2?'#14080328':'#fff4db21';c.fillRect(Math.random()*w,Math.random()*h,2,3)}
 })
}
function monogram(p,x,y,z,r){
 const frame=new T.TorusGeometry(r,.035,6,36)
 box(p,x,y,z,1,1,1,brass,frame)
 for(let k=0;k<8;k++)box(p,x+r*.5*Math.cos(k*pi/4),y+r*.5*Math.sin(k*pi/4),z,r,.027,.042,brass).rotation.z=k*pi/4
}
function shopKiosk(root,x,z,books){
 const p=at(root,x,0,z,x>0?-pi/2:pi/2)
 const color=books?red:green
 solid(x,z,2.18,4.1,3.19)
 box(p,0,1.47,0,4,2.94,2.12,color)
 for(const [y,w,h,d,c] of [[.13,4.12,.24,2.17,iron],[.95,4.18,.09,2.33,brass],[2.77,4.31,.095,2.48,brass],[3.06,4.41,.49,2.6,color],[3.36,4.47,.1,2.68,brass],[3.51,4.18,.23,2.42,iron]])box(p,0,y,0,w,h,d,c)
 for(const s of sides){
   cyl(p,s*1.91,1.86,1.13,.144,1.88,.144,brass)
   for(const y of [1.04,2.643])cyl(p,s*1.91,y,1.13,.22,.15,.22,brass)
   const q=at(p,s*2.03,1.78,0,s*pi/2)
   box(q,0,0,0,1.44,1.86,.085,brass)
   panel(q,0,0,.05,1.36,1.78,kioskPrint(books?'RARE BOOKS':'IN BLOOM',books?'PRINTS & MAPS':'FLOWER MARKET',books?'#602635':'#154343','#f4ad5c'))
   for(let j=-1;j<=1;j++)box(p,s*1.13+j*.47,.53,1.075,.391,.47,.062,oak)
 }
 box(p,0,1.81,1.08,3.58,1.64,.085,iron)
 box(p,0,2.692,1.205,3.75,.043,.077,milk)
 sign(p,0,3.06,1.311,3.94,.396,books?'FOLIO   •   BOOKSELLERS':'THE   WINTER   GARDEN',books?'#602635':'#154343','#ffdea0')
 const stock=[0xb65a35,0xe1bc78,0x32665b,0x933943,0x55718a,0xb59c71]
 for(let j=0;j<3;j++){
   const y=1.039+j*.532
   box(p,0,y,1.26,3.64,.064,.37,oak)
   if(books)for(let i=0;i<26;i++){
     const h=.318+.14*Math.abs(Math.sin(i*31+j)),u=(i-12.5)*.134
     box(p,u,y+h*.5+.03,1.267,.124,h,.256,stock[(i*5+j)%6])
     box(p,u,y+.116,1.401,.097,.021,.014,brass)
   }
   else for(let i=-4;i<=4;i++){
     const u=i*.386
     cyl(p,u,y+.134,1.265,.247,.21,.247,oak)
     for(let k=-1;k<=1;k++)box(p,u+k*.065,y+.348,1.276,.079,.246,.056,0x44754b).rotation.z=-k*.65
     orb(p,u,y+.419,1.312,.154,.132,.149,stock[(i+6+j)%6])
   }
 }
 for(let k=-1;k<=1;k++)glazing(p,k*1.18,1.835,1.46,1.152,1.595)
}
export function arcadeBays(root){
 for(const s of sides){
   for(const k of sides){
     shopKiosk(root,k*6.22,s*45,s<0)
     seat(root,k*10.5,0,s*49.7,s>0?pi:0)
   }
   const arch=at(root,0,0,39*s,s>0?0:pi)
   for(const k of sides){
     solid(k*6.55,s*39,.72,.74,8.3)
     cyl(arch,k*6.55,3.3,0,.49,6.5,.49,green)
     for(const y of [.23,.66,5.72,6.13,6.48])cyl(arch,k*6.55,y,0,.735,.199,.735,brass)
   }
   for(let i=-7;i<=7;i++){
     const u=i*.862
     const h=6.52+1.81*(1-(u/6.55)**2)
     for(const d of [-.18,.18])box(arch,u,h,d,.934,.123,.081,brass).rotation.z=-.083*u
     box(arch,u,(h+5.82)/2,0,.056,h-5.82,.062,green)
     if(Math.abs(i)>3)monogram(arch,u,6.24,.056,.325)
   }
   box(arch,0,5.77,0,13.67,.165,.54,green)
   box(arch,0,5.65,0,13.48,.049,.22,milk)
   for(const k of sides){
     sign(arch,0,6.47,k*.32,5.95,1.048,s>0?'WINTER   GARDEN':'BOOK   MARKET','#173634','#ffe3a0',k<0?pi:0)
     for(const x of [-2.97,2.97])box(arch,x,6.47,.334*k,.063,1.123,.065,brass)
   }
 }
 // Cut-glass pendant rings at the roof trusses.
 for(const z of [-47,-32,-19,19,32,47]){
   cyl(root,0,9.73,z,.05,4.31,.05,brass)
   for(const r of [1.1,1.84]){
     const y=6.37+r
     box(root,0,y,z,1,1,1,brass,new T.TorusGeometry(r,.061,6,48)).rotation.x=pi/2
     for(let i=0;i<20;i++){
       const a=i*pi/10,x=r*Math.cos(a),v=r*Math.sin(a)
       box(root,x,y-.232,z+v,.077,.449,.077,milk).rotation.y=a
       if(i%5===0)rod(root,[0,9.63,z],[x,y,z+v],.029,brass)
     }
   }
 }
}
function shelter(root,x,z,poster){
 const p=at(root,x,0,z,x>0?-pi/2:pi/2)
 const side=x>0?1:-1
 for(let k=-1;k<=1;k++)glazing(p,1.55*k,1.37,-.61,1.484,2.18)
 for(const k of [-1.5,-.5,.5,1.5]){
   box(p,k*1.55,1.244,-.61,.087,2.488,.12,iron)
   solid(x+side*.61,z+side*k*1.55,.13,.13,2.48)
 }
 box(p,0,2.548,0,5.34,.178,2.13,iron)
 box(p,0,2.673,0,5.4,.128,2.18,0xc81f2f)
 box(p,0,2.437,.715,4.46,.043,.114,tube)
 for(const k of sides){
   const q=at(p,2.32*k,1.207,.14,k*pi/2)
   solid(x-side*.14,z+side*2.32*k,1.472,.153,2.48)
   box(q,0,0,0,1.47,2.431,.158,iron)
   for(const d of sides)panel(q,0,0,d*.087,1.34,2.18,poster,d<0?pi:0)
 }
 box(p,0,1.133,-.55,4.68,.088,.04,0xd02433)
 sign(p,0,2.045,-.514,2.94,.283,z>0?'Electric Avenue':'Brixton Station','#172539')
 seat(root,x-side*.11,0,z,x>0?-pi/2:pi/2)
}
export function streetBays(root){
 const print=kioskPrint('AFTER DARK','BRIXTON   •   LIVE','#233f5b','#f78351')
 for(const s of sides){
   shelter(root,s*8.14,s*45.8,print)
   for(const k of sides){
     const x=k*5.93,z=41*s
     solid(x,z,.28,.28,4.15)
     cyl(root,x,2.016,z,.139,4.03,.139,iron)
     for(let i=0;i<6;i++)cyl(root,x,.498+i*.43,z,.152,.212,.152,stone)
     orb(root,x,4.17,z,.45,.45,.45,lit(0xffb841))
     for(let i=0;i<5;i++)box(root,x,.026,z+(i-2)*.43,.254,.022,.274,0xf7e9b1)
   }
   const p=at(root,-s*8.81,0,s*46.7)
   solid(-s*8.81,s*46.7,1.456,4.08,2.59)
   box(p,0,1.27,0,1.37,2.54,4.032,green)
   for(const d of sides){
     box(p,0,2.57,d*1.67,1.55,.103,.744,brass)
     for(const f of sides){
       const q=at(p,f*.706,1.32,d*.962,f*pi/2)
       panel(q,0,0,0,1.483,2.129,print)
     }
     sign(p,0,1.948,2.026*d,1.174,.48,'RECORDS','#612336','#fff5d9',d<0?pi:0)
     for(let i=0;i<10;i++)box(p,0,.284+i*.114,d*2.039,1.05,.055,.04,iron)
   }
 }
 // Drain gratings, cast-iron utility covers and inset studs.
 for(const k of sides)for(let z=-51;z<54;z+=8){
   const x=k*5.03
   box(root,x,.01,z,.514,.024,.76,iron)
   for(let i=0;i<10;i++)box(root,x,.031,z+i*.067-.3,.458,.012,.026,0x777777)
   box(root,x,.043,z-.34,.458,.012,.03,0x989591)
   if(z%3===0){
     cyl(root,x*.61,.012,z,.836,.025,.836,iron)
     cyl(root,x*.61,.023,z,.74,.019,.74,0x544f50)
     for(let j=-3;j<=3;j++)box(root,x*.61,.036,z+j*.086,.68-Math.abs(j)*.067,.01,.017,iron)
   }
 }
}

export function stationBays(root,art,y){
 const print=kioskPrint('NIGHT TUBE','FRIDAYS  &  SATURDAYS','#192846','#bb5886')
 for(const s of sides){
   const hall=at(root,0,y,0,s>0?0:pi)
   for(const k of sides){
     const x=7*k
     const p=at(hall,x,0,44)
     solid(x*s,s*44,5.28,2.35,y+3.54)
     box(p,0,1.67,0,5.24,3.34,2.29,art.tile)
     for(const [h,d,c] of [[.195,.39,iron],[1.04,.121,brass],[2.89,.187,green],[3.36,.25,iron],[3.548,.095,brass]])box(p,0,h,0,5.41,d,2.46,c)
     for(const f of sides){
       const frame=at(p,0,0,1.21*f,f<0?pi:0)
       box(frame,0,1.94,0,4.91,1.72,.108,oak)
       box(frame,0,1.081,.18,5.03,.087,.51,brass)
       for(let j=-1;j<=1;j++){
         const u=j*1.614
         box(frame,u,1.965,.055,1.486,1.487,.056,0x203846)
         box(frame,u,2.615,.106,1.407,.05,.041,tube)
         for(let n=0;n<3;n++)box(frame,u,1.73+n*.13,.088,1.191,.015,.016,0x657b83)
         box(frame,u,1.377,.117,.529,.222,.051,iron)
         sign(frame,u,2.379,.102,.994,.289,'0'+(j+2)+'   •   OPEN','#0b3038','#a8f9df')
         glazing(frame,u,1.932,.154,1.451,1.431)
         cyl(frame,u,1.135,.331,.206,.04,.206,0x224d86)
       }
       sign(frame,0,3.115,.015,4.94,.273,k>0?'London travel information':'Tickets and enquiries','#0c2450')
       const end=at(p,2.639*f,0,0,f*pi/2)
       panel(end,0,1.905,.012,1.25,1.84,print)
     }
     seat(root,k*10.35,y,s*49.8,s>0?pi:0)
     const q=at(hall,k*14.944,0,45,-k*pi/2)
     for(let i=-3;i<=3;i++)art.poster(q,i*2.89,2.02,0,0,(i+4)%4,1.385)
     for(let i=0;i<4;i++)box(hall,k*(10.83+i*.117),4.875,40.5,.075,.092,30.91,iron)
     for(let z=27;z<55;z+=3)box(hall,k*11.01,4.805,z,.721,.081,.104,brass)
   }
   const board=at(hall,0,0,39.74)
   for(const k of sides)cyl(board,1.87*k,4.49,0,.052,1.31,.052,iron)
   box(board,0,3.567,0,4.83,.823,.226,iron)
   sign(board,0,3.56,.119,4.71,.713,'↓    All platforms','#081b43')
   sign(board,0,3.56,-.119,4.71,.713,'↑    Way out','#101519','#fed351',pi)
   for(const k of sides)for(let i=0;i<7;i++){
     const strip=at(hall,k*3.04,0,37.2+i*.39)
     for(let j=0;j<4;j++)box(strip,-.12+j*.08,.012,0,.031,.019,.35,0xc79532)
   }
 }
}
export function lanternCourts(root,anchors){
 for(const s of sides){
   // Lacquer pavilion, with a round fretwork window and illuminated ribs.
   for(const k of sides){
     const x=k*8.9,z=s*46.9
     const p=at(root,x,0,z,-k*pi/2)
     solid(x,z,3.19,5.48,4.8)
     box(p,0,.45,0,5.46,.9,3.18,0x38404b)
     box(p,0,.94,0,5.59,.127,3.31,brass)
     box(p,0,2.19,0,5.11,2.4,2.82,green)
     roof(p,3.19,6.38,4.49,.82)
     for(const d of sides){
       for(const f of sides){
         cyl(p,d*2.623,1.896,f*1.521,.201,3.563,.201,red)
         for(const h of [.34,.934,2.92,3.232])cyl(p,d*2.623,h,f*1.521,.26,.123,.26,brass)
       }
       const q=at(p,d*2.58,2.064,0,d*pi/2)
       monogram(q,0,0,.045,.891)
       for(let j=-3;j<=3;j++)box(q,j*.183,0,.033,.034,1.583-j*j*.048,.029,brass)
       const front=at(p,0,0,1.446*d,d<0?pi:0)
       box(front,0,1.983,0,4.77,1.839,.038,lit(s>0?0xfcb769:0x62a8a3))
       for(let i=-11;i<=11;i++){
         box(front,i*.206,1.971,.057,.039,1.854,.046,0x56252a)
         for(const h of [1.32,2.65])box(front,i*.206,h,.102,.264,.039,.059,red).rotation.z=i%2?-.71:.71
       }
       for(const h of [1.17,1.52,2.475,2.84])box(front,0,h,.096,4.84,.072,.074,red)
       sign(front,0,2.048,.135,3.94,.765,s>0?'LANTERN   COURT':'MOON   COURT','#482026','#ffda83')
     }
     for(let j=-2;j<=2;j++)anchors.push([x-k*1.94,2.837,z+j*1.14,.58])
   }
   for(const k of sides){
     const x=k*4.82,z=s*41.3
     solid(x,z,.41,.41,5.91)
     for(const [y,w,h,c] of [[2.83,.263,5.63,red],[.418,.472,.836,stone],[.96,.364,.18,brass],[4.75,.443,.32,brass]])cyl(root,x,y,z,w,h,w,c)
   }
   for(let j=0;j<3;j++)box(root,0,4.827+j*.32,s*41.3,10.36-j*.15,.151,.28,j===1?brass:red)
   for(const k of sides)sign(root,0,5.13,s*41.3+k*.162,3.94,1.035,s>0?'LANTERN   COURT':'MOON   COURT','#193636','#ffe092',k<0?pi:0)
 }
}
