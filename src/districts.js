import {halfLength} from './bounds.js'
import {fragile,glazing} from './breakables.js'
import {display} from './ambience.js'
import * as T from 'three'
import {box,cyl,orb,group,sign,pi,blockers,paint} from './world.js'
const brass=0xc79b55,cream=0xffefcc,iron=0x1c3637,maroon=0x832331,oak=0xa16136
const solid=(x,z,w,d,h)=>blockers.push({x,z,w,d,h})
const hex=c=>'#'+c.toString(16).padStart(6,'0')
function light(p,x,z,h){
 cyl(p,x,h+.51,z,.034,1.08,.034,brass)
 cyl(p,x,h,z,.31,.18,.31,iron)
 orb(p,x,h-.13,z,.27,.27,.27,0xfff6bd)
}
function stall(root,x,z,n,indoor){
 const p=group(),tone=[maroon,iron,0x254479,0xc45328][n%4]
 root.add(p);p.position.set(x,0,z)
 const titles=indoor?['PIE & MASH','THE TEA ROOM','BAKERY','ESPRESSO']:['FLOWERS','FRUIT & VEG','BRIXTON RECORDS','HOT BAGELS']
 box(p,0,.53,0,4,1.06,2.62,tone)
 box(p,0,1.08,0,4.16,.124,2.76,oak)
 box(p,0,.14,0,4.03,.08,2.66,brass)
 for(let s of [-1,1]){
   for(let r of [-1,1])box(p,r*1.85,1.83,s*1.16,.105,1.78,.105,iron)
   sign(p,0,.61,s*1.319,3.24,.44,titles[n],hex(tone),'#fff4ce',s>0?0:pi)
   for(let j=0;j<12;j++){
     const col=j%2?cream:tone,u=(j-5.5)*.369
     box(p,u,2.76,s*.824,.37,.093,1.748,col).rotation.x=s*.264
     box(p,u,2.43,s*1.644,.37,.24,.066,col)
   }
 }
 display(p,indoor,n,tone)
 light(p,-1,0,2.32);light(p,1,0,2.32)
 solid(x,z,4.12,2.72,indoor?1.16:1.53)
}
function station(p,indoor){
 const z=.24-halfLength
 // Station frontage with a glazed fanlight and a tiled base.
 box(p,0,4,z,17,8,.46,indoor?iron:0x733f32)
 for(let n=-2;n<=2;n++){
   box(p,n*3,1.99,z+.31,2.73,3.98,.21,0x192932)
   for(let j of [-1,1]){
     fragile(box(p,n*3+j*.6,1.53,z+.48,1.13,2.83,.03,0x44636d))
     box(p,n*3+j*.119,1.32,z+.52,.052,.54,.056,brass)
   }
   box(p,n*3,3.41,z+.48,2.51,.55,.13,0x84b2b4)
   sign(p,n*3,3.42,z+.557,2.437,.453,n===0?'↓   PLATFORMS':n>0?'↑   WAY OUT':'↓   TRAINS',n>0?'#1c242f':'#1f3746',n>0?'#ffd854':'#ffefd2')
   for(const j of [-1,1]){
     const u=n*3+j*.612
     box(p,u,.29,z+.498,1.117,.354,.036,brass)
     for(const k of [-1,1])box(p,u+k*.52,1.58,z+.502,.032,2.69,.032,brass)
     for(const h of [1.1,2.16])box(p,u,h,z+.506,1.086,.048,.032,cream)
     box(p,u,1.706,z+.499,.815,.083,.017,0x315160)
     box(p,u,1.801,z+.499,.815,.024,.018,cream)
   }
   box(p,n*3,4.014,z+1.526,1.7,.073,.268,0xfff4c6)
 }
 for(let i=-5;i<=5;i++)box(p,i*1.39,6.38,z+.3,1.18,1.48,.08,0x5e838a)
 box(p,0,4.18,z+1.4,17.6,.29,3.25,iron)
 box(p,0,4.31,z+2.98,17.63,.075,.08,brass)
 for(let s of [-1,1]){
   for(let i of [1,2,3]){
     const x=s*(i*3-1.56)
     cyl(p,x,2,z+2.4,.177,4,.177,iron)
     cyl(p,x,.35,z+2.4,.267,.7,.267,brass)
     solid(x,z+2.4,.23,.23,4)
   }
   const badge=new T.Mesh(new T.RingGeometry(.805,1.16,48),new T.MeshBasicMaterial({color:0xd21b31}))
   badge.position.set(s*6,5.84,z+1.55);p.add(badge)
   sign(p,s*6,5.84,z+1.56,2.79,.53,indoor?'RAIL':'BRIXTON','#152956')
 }
 sign(p,0,5.62,z+1.2,8.72,.91,indoor?'CROWN • TERMINUS':'BRIXTON STATION','#162940')
 solid(0,z+.25,17,.44,8)
 for(let s of [-1,1]){
   const x=s*7,z=-28
   box(p,x,1.57,z,5.22,3.14,1.52,iron)
   box(p,x,3.21,z,5.64,.21,1.98,brass)
   box(p,x,1.18,z,5.31,.16,1.86,brass)
   box(p,x,.108,z,5.276,.196,1.614,0x102328)
   for(const end of [-1,1]){
     const edge=x+end*2.637
     box(p,edge,1.998,z,.055,1.18,.906,brass)
     sign(p,edge+.033*end,1.998,z,.812,1.091,s<0?'£':'i','#193748','#ffda93',end*pi/2)
   }
   for(let j of [-1,1]){
     sign(p,x,2.716,z+.787*j,4.93,.414,s<0?'01     TICKETS':'02     INFORMATION','#17363b','#fff6ce',j<0?pi:0)
     for(let k=-2;k<=2;k++){
       const u=x+k*.92
       box(p,u,1.83,z+.779*j,.824,1.04,.074,0x637b7d)
       fragile(box(p,u,1.83,z+.846*j,.726,.94,.024,0x35545d))
       box(p,u,1.346,z+.853*j,.247,.136,.077,0x101e2a)
       box(p,u,1.35,z+.899*j,.206,.023,.022,brass)
       box(p,u,2.143,z+.835*j,.555,.058,.01,0x98a998)
       for(let r of [-1,1])box(p,u+r*.394,.65,z+.773*j,.013,.695,.022,brass)
     }
   }
   solid(x,z,5.28,1.69,3.32)
 }
 box(p,0,2.95,-32,4.24,1.48,.29,iron)
 const board=paint(768,256,(c,w,h)=>{
 c.fillStyle='#091523';c.fillRect(0,0,w,h);c.fillStyle='#ffb747';c.font='bold 36px monospace'
 ;['18:10  VICTORIA      2 MIN','18:17  OXFORD CIRCUS 9 MIN','18:21  EUSTON       13 MIN'].forEach((s,i)=>c.fillText(s,44,60+68*i))})
 const m=new T.Mesh(new T.PlaneGeometry(4.1,1.37),new T.MeshBasicMaterial({map:board}));m.position.set(0,2.94,-31.84);p.add(m)
 const reverse=m.clone()
 reverse.position.z=-32.16;reverse.rotation.y=pi;p.add(reverse)
 for(const h of [2.236,3.644])box(p,0,h,-32,4.27,.057,.36,brass)
 for(let s of [-1,1]){
   cyl(p,s*1.94,1.32,-32,.099,2.69,.099,iron)
   solid(s*1.94,-32,.18,.18,4)
 }
}
export function extensions(root,indoor){
 const p=group();root.add(p)
 station(p,indoor)
 // Low tiled partitions at the entrances to each shopping concourse.
 for(const side of [-1,1])for(const dir of [-1,1]){
   const x=side*(indoor?3.9:8.88),z=dir*(indoor?18.9:19.6)
   const base=indoor?0xddd0b5:0x834932,w=indoor?3.54:3.16
   box(p,x,.69,z,w,1.38,.68,base)
   box(p,x,.129,z,w+.08,.19,.74,iron)
   box(p,x,1.38,z,w+.14,.115,.79,indoor?brass:cream)
   for(const f of [-1,1]){
     const edge=x+f*(w/2+.009)
     box(p,edge,.749,z,.023,1.047,.47,iron)
     box(p,edge+f*.014,.749,z,.021,.958,.391,brass)
     box(p,edge+f*.028,.749,z,.012,.923,.365,iron)
     for(let k of [-1,0,1])box(p,edge+f*.039,.75+.269*k,z,.029,.127,.127,brass).rotation.x=pi/4
     box(p,x,.755,z+f*.349,w-.19,.862,.033,iron)
     box(p,x,.756,z+f*.375,w-.27,.792,.022,indoor?0x335a53:maroon)
     for(const r of [-1,1])box(p,x,.755+.32*r,z+f*.39,w-.43,.018,.02,brass)
     sign(p,x,.76,z+f*.399,w-.58,.267,indoor?'♛   C R O W N    A R C A D E':'B R I X T O N    •    S W 9',indoor?'#335a53':'#832331','#ffedbc',f>0?0:pi)
   }
   for(let k=-1;k<=1;k++){
     glazing(p,x+k*(w/3),1.779,z,w/3-.035,.683)
     for(let side of [-1,1])box(p,x+(k+side*.5)*w/3,1.471,z,.048,.12,.109,brass)
   }
   solid(x,z,w+.14,.79,1.437)
 }
 for(let s of [-1,1]){
   stall(p,s*6,24.5,s>0?0:1,indoor)
   stall(p,s*10.2,32.6,s>0?2:3,indoor)
   for(let z of [-33,28]){
     const x=s*12
     const seat=group();p.add(seat);seat.position.set(x,0,z)
     fragile(seat,'bench',[3.47,1.29,.56])
     for(let k=-3;k<=3;k++)box(seat,0,.48,.181*k,3.47,.166,.164,k%2?oak:0xb87548)
     for(let t of [-1,1])box(seat,t*1.28,.213,0,.13,.441,1.19,iron)
   }
   for(let z of [22,31]){
      cyl(p,9.35*s,2.31,z,.155,4.62,.155,iron)
      solid(9.35*s,z,.18,.18,4.62)
      if(s>0)for(let i=-10;i<=10;i++){
       const x=i*.88,h=3.96+.66*(x/9.35)**2
       box(p,x,h,z,.9,.033,.032,iron).rotation.z=x*.015
       box(p,x,h-.216,z,.532,.391,.027,[maroon,cream,0x29446f][(i+12)%3])
         .rotation.y=.15*Math.sin(i)
      }
   }
 }
 for(let s of [-1,1]){
   box(p,s*3.8,2.18,25.8,.14,4.36,.14,iron)
   solid(s*3.8,25.8,.2,.2,4.36)
 }
 box(p,0,3.67,25.8,7.76,1.31,.234,iron)
 for(let k of [-1,1])sign(p,0,3.67,25.8+k*.125,7.54,1.08,indoor?'THE FOOD HALL':'BRIXTON MARKET','#173634','#ffe4a1',k<0?pi:0)
}
