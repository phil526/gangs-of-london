import {stationBays} from './quarters.js'
import {halfLength} from './bounds.js'
import * as T from 'three'
import {box,cyl,round,group,batch,blockers,pi,paint} from './world.js'
import {fragile,glazing,collectProps} from './breakables.js'
import {stationName,stationArt,stationLighting} from './tube-art.js'

// Two six-metre flights and a flat landing. Locomotion and visibility
// share this continuous profile so the camera never snaps between treads.
const rise=4.5
export function tubeHeight(z){
 const d=Math.abs(z)
 return .375*(Math.min(6,Math.max(0,d-11))+Math.min(6,Math.max(0,d-19)))
}
const breaks=[-25,-19,-17,-11,11,17,19,25]
export function tubeLimit(x,z,y,dx,dz,dy){
 let nearest=95
 for(let i=0;i<=breaks.length;i++){
   const a=breaks[i-1]??-halfLength,b=breaks[i]??halfLength
   const slope=(tubeHeight(b)-tubeHeight(a))/(b-a)
   // Clip high sight lines where the sloping vault meets a landing.
   if(dz&&i>0){
     const t=(a-z)/dz
     if(t>0&&t<nearest){
       const lane=Math.abs(x+t*dx-Math.round((x+t*dx)/10)*10)
       const top=spring+Math.sqrt(Math.max(0,9.61-lane*lane))
       if(y+t*dy>=tubeHeight(a)+top)nearest=t
     }
   }
   if(dy>=dz*slope)continue
   const t=(y-tubeHeight(a)-(z-a)*slope)/(dz*slope-dy)
   if(t>0&&t<nearest&&z+t*dz>=a-.001&&z+t*dz<=b+.001)nearest=t
 }
 return nearest
}
const sides=[-1,1],lanes=[-10,0,10],r=3.1,spring=1.64
const iron=0x243138,steel=0xa4adb0,navy=0x092958,ink=0x111920,brass=0x987d52,red=0xc42326
const lit=color=>new T.MeshBasicMaterial({color})
const white=lit(0xfffff5),aqua=lit(0x7bffea),green=lit(0x48ff97),amber=lit(0xffbe3c)
function block(x,z,w,d,h=11){
 blockers.push({x,z,w,d,h})
}
function at(p,x,y,z,yaw=0){
 const o=group();o.position.set(x,y,z);o.rotation.y=yaw;p.add(o);return o
}
function pipe(p,a,b,d,c){
 const start=new T.Vector3(...a),end=new T.Vector3(...b),mid=start.clone().lerp(end,.5)
 const m=cyl(p,mid.x,mid.y,mid.z,d,start.distanceTo(end),d,c)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize())
}
// Ruled strips for tiled vaults, curved portal surrounds and the spandrels
// above the tunnel mouths. Each row runs across a semicircle.
function strip(p,mat,a,b,n=40){
 const g=new T.PlaneGeometry(1,1,n,1),pos=g.attributes.position
 for(let i=0;i<=n;i++){
   const t=pi*i/n
   for(const [j,fn] of [[i,a],[i+n+1,b]])pos.setXYZ(j,...fn(Math.cos(t),Math.sin(t)))
 }
 g.computeVertexNormals()
 return box(p,0,0,0,1,1,1,mat,g)
}
function rib(p,z,y,radius,width,c){
 const arc=(rad,offset)=>(x,h)=>[rad*x,y+spring+rad*h,z+offset]
 strip(p,c,arc(radius,0),arc(radius+width,0))
 strip(p,c,arc(radius,-.056),arc(radius,.056))
}
export function tube(stage,lights){
 const root=at(stage,0,0,0),art=stationArt()
 const {tile,stone,ceiling,wall,floor,panel,poster,roundel,board,light,tactile}=art
 stage.background=new T.Color(0x101821)
 const bright={ground:new T.Color(0xbfc2c9),fill:2.26,key:1.18,fog:0x384351,density:.023}
 const evening={ground:new T.Color(0x9f9aa4),fill:1.92,key:1.03,fog:0x222026,density:.032}
 const dim={value:false}
 stage.fog=new T.FogExp2(bright.fog,bright.density)
 const sky=new T.HemisphereLight(0xfffaf2,bright.ground,bright.fill)
 const key=new T.DirectionalLight(0xfff5df,bright.key);key.position.set(-2,6,1);stage.add(sky,key)
 stage.userData.alternateLight=evening
 stage.userData.setEvening=on=>{
   if(on===dim.value)return
   dim.value=on
   const rig=on?evening:bright
   stage.userData.switchBakedLight(on)
   sky.groundColor.copy(rig.ground);sky.intensity=rig.fill;key.intensity=rig.key
   stage.fog.color.setHex(rig.fog);stage.fog.density=rig.density
 }
 stage.userData.debrisHeight=p=>tubeHeight(p.z)
 function trim(p,x,y,z,w,yaw=0){
   const m=at(p,x,y,z,yaw)
   for(const [h,d,c] of [[.16,.32,iron],[.37,.065,navy],[1.06,.08,navy],[1.16,.029,brass],[2.85,.11,navy],[2.96,.04,brass]]){
     box(m,0,h,0,w,d,.048,c)
   }
 }
 function passage(x,s){
   const p=at(root,x,0,0,s===1?0:pi)
   for(const [a,b] of [[11,17],[17,19],[19,25]]){
     const h=tubeHeight(a),v=tubeHeight(b),dz=b-a
     const arc=z=>(u,t)=>[u*r,tubeHeight(z)+spring+t*r,z]
     strip(p,tile,arc(a),arc(b))
     const middle=(a+b)/2,Y=(h+v)/2
     if(h===v)floor(p,0,h,middle,r*2,dz)
     else for(let i=0;i<15;i++){
       const y=h+.15*(i+.5),z=a+.4*i
       box(p,0,y-.105,z+.2,6.2,.21,.4,stone)
       box(p,0,y-.02,z+.033,6.2,.04,.075,i===0||i===14?0xeabf4d:0xa19d91)
       box(p,0,y+.001,z+.092,6.2,.006,.022,iron)
     }
     for(const k of sides){
       const side=y=>(u,t)=>[k*r,y+Y+u*(v-h)*.5,middle+u*dz*.5]
       strip(p,tile,side(-.22),side(spring),1)
       for(const [e,w,c] of [[.07,.32,iron],[.28,.051,navy],[1.22,.12,navy],[1.32,.035,brass]]){
         const band=at(p,k*(r-.019),Y+e,middle)
         band.rotation.x=-Math.atan2(v-h,dz)
         box(band,0,0,0,.045,w,Math.hypot(dz,v-h)+.04,c)
       }
       const X=k*(r-.24)
       for(const offset of [.55,.98])pipe(p,[X,h+offset,a],[X,v+offset,b],offset>.6?.074:.04,offset>.6?brass:steel)
       for(let z=a;z<b;z+=1.5){
         const y=tubeHeight(z)
         cyl(p,X,y+.46,z,.058,1.06,.058,steel)
         cyl(p,X,y+.05,z,.118,.24,.118,iron)
       }
     }
     // Offset the divider so the central approach stays clear.
     if(!x){
       pipe(p,[-1,h+1,a],[-1,v+1,b],.096,iron)
       pipe(p,[-1,h+1.039,a],[-1,v+1.039,b],.035,steel)
       for(let z=a;z<b;z+=1.2){
         cyl(p,-1,tubeHeight(z)+.48,z,.075,1.06,.075,iron)
         cyl(p,-1,tubeHeight(z)+.04,z,.155,.15,.155,steel)
       }
     }
     const canopy=at(p,0,Y+4.45,middle)
     canopy.rotation.x=-Math.atan2(v-h,dz)
     for(const k of sides)box(canopy,k*.36,.084,0,.055,.082,Math.hypot(dz,v-h)+.05,iron)
     // Conduit rails follow the pitch of each vaulted flight.
     const span=Math.hypot(dz,v-h)
     for(const k of sides){
       for(let j=0;j<3;j++)box(canopy,k*(.66+j*.082),.12-j*.024,0,.046,.057,span,j===1?steel:iron)
       for(let z=.38;z<span;z+=1.52)box(canopy,k*.601,.045,z-span/2,.573,.036,.061,iron)
       for(let z=a+.31;z<b;z+=.8){
         const y=tubeHeight(z)
         box(p,k*3.005,y+.176,z,.204,.078,.236,iron)
         box(p,k*2.899,y+.173,z,.017,.043,.149,white)
       }
     }
     const count=h===v?1:2
     for(let i=0;i<count;i++)light(canopy,0,0,((i+.5)/count-.5)*Math.hypot(dz,v-h),count===1?1.45:2.5,0,!x&&a===11&&i===1?1:-1)
   }
   if(!x)blockers.push({x:-s,z:18*s,w:.107,d:14,h:0,stair:true})
   for(const z of [11,17,19,25]){
     const y=tubeHeight(z),end=z===11||z===25
     rib(p,z,y,3.005,.18,iron)
     for(const k of sides)box(p,k*3.08,y+.8,z,.15,1.7,.145,iron)
     if(!end)continue
     const f=z===11?-1:1
     strip(p,tile,(u,t)=>[u*r,y+spring+r*t,z],u=>[u*r,y+5.3,z])
     rib(p,z+f*.076,y,3.076,.205,navy)
     rib(p,z+f*.09,y,3.24,.035,brass)
     for(const k of sides)box(p,k*3.155,y+.82,z+f*.041,.205,1.65,.112,navy)
     tactile(p,0,y,z+f*.48,6.04,.65)
   }
   for(const k of sides)for(const z of [13.55,22.45]){
     const frame=at(p,k*2.814,tubeHeight(z)+2.22,z,-k*pi/2)
     frame.rotation.order='YXZ';frame.rotation.x=.274
     poster(frame,0,0,0,0,(Math.floor(z)+k+s+x+20)%4,1.09)
   }
   for(const k of sides){
     const q=at(p,k*3.036,tubeHeight(18),18,-k*pi/2)
     panel(q,0,1.58,0,1.26,.37,'Keep left','#123351','#efe9df')
     for(let i=0;i<5;i++){
       const z=11.38+3.28*i
       box(p,k*.496,tubeHeight(z)+4.52,z,.14,.15,.085,steel)
     }
   }
 }
 function bench(x,z,yaw){
   const p=at(root,x,0,z,yaw)
   fragile(p,'bench',[2.6,.68,1.06])
   for(const k of sides){
     box(p,k*.9,.23,0,.13,.46,.47,iron)
     box(p,k*.9,.74,-.26,.09,.63,.084,iron)
     box(p,k*.9,.635,.015,.075,.055,.56,steel)
   }
   for(let i=0;i<5;i++){
     box(p,0,.46,i*.115-.22,2.6,.07,.104,i%2?0xac662e:0xce8642)
     box(p,0,.57+.108*i,-.23,2.6,.095,.063,i%2?0xb96928:0xe6984f)
   }
 }
 function column(x,z,y){
   block(x,z,1.34,1.34)
   const p=at(root,x,y,z)
   box(p,0,2.56,0,1.32,5.12,1.32,tile)
   for(const [h,w,d,c] of [[.15,1.42,.3,iron],[.4,1.35,.06,navy],[1.12,1.35,.095,navy],[2.87,1.38,.22,navy],[3.04,1.37,.05,brass],[4.7,1.46,.34,iron],[4.91,1.65,.22,steel]]){
     box(p,0,h,0,w,d,w,c)
   }
   for(let j=0;j<4;j++){
     const q=at(p,0,0,0,j*pi/2)
     if(j%2===0)roundel(q,0,2,.68,1.14)
     else if(j===1)art.line(at(q,0,.12,.703))
     else{
       box(q,0,1.77,.739,.68,1.02,.163,steel)
       panel(q,0,2.12,.828,.634,.233,'Help point','#1475ae','#ffffff')
       for(let i=0;i<8;i++)box(q,0,1.983-i*.03,.827,.42,.014,.02,ink)
       for(const k of sides)cyl(q,.156*k,1.532,.842,.183,.07,.183,k===1?green:red).rotation.x=pi/2
     }
   }
 }
 const glow=new T.MeshBasicMaterial({
   map:paint(128,128,c=>{
     const g=c.createLinearGradient(0,0,0,128)
     g.addColorStop(0,'#47ffea00');g.addColorStop(.5,'#47ffea69');g.addColorStop(1,'#47ffea00')
     c.fillStyle=g;c.fillRect(0,0,128,128)
     c.globalCompositeOperation='destination-in'
     const ends=c.createLinearGradient(0,0,128,0)
     for(const t of [0,.08,.92,1])ends.addColorStop(t,t===0||t===1?'#fff0':'#fff')
     c.fillStyle=ends;c.fillRect(0,0,128,128)
   }),transparent:true,depthWrite:false,blending:T.AdditiveBlending
 })
 function ticketBank(x,s){
   const p=at(root,x,rise,33*s,x<0?pi/2:-pi/2)
   block(x-Math.sign(x)*.23,33*s,2.95,8.4)
   box(p,0,2.55,0,8.4,5.1,2.4,tile)
   box(p,0,1.64,1.21,8.4,3.28,.08,navy)
   box(p,0,3.45,1.32,8.6,.46,.36,aqua)
   panel(p,0,3.45,1.51,4.1,.43,'Tickets  &  top up','#71ffed','#082b3b').material.color.setScalar(.95)
   const halo=new T.Mesh(new T.PlaneGeometry(9.56,1.75),glow)
   halo.position.set(0,3.45,1.535);p.add(halo)
   for(let i=-2;i<=2;i++){
     const m=at(p,i*1.62,0,1.32)
     box(m,0,1.42,0,1.45,2.84,.51,steel)
     box(m,0,1.49,.265,1.33,2.17,.064,iron)
     panel(m,0,2.24,.3,1.23,.32,'Tickets','#043776','#fffff6')
     box(m,-.21,1.6,.317,.79,.78,.075,ink)
     panel(m,-.21,1.6,.36,.685,.54,'Touch to start','#b0edff','#082857')
     cyl(m,.395,1.73,.335,.25,.082,.25,amber).rotation.x=pi/2
     for(const h of [.74,1.17,1.38])box(m,.36,h,.335,.32,.071,.086,steel)
     box(m,-.21,.81,.34,.72,.21,.09,ink)
   }
 }
 function hall(s){
   const p=at(root,0,rise,0,s>0?0:pi)
   const depth=halfLength-25,mid=25+depth/2
   floor(p,0,0,mid,30,depth)
   box(p,0,5.18,mid,30,.22,depth,ceiling)
   wall(p,0,2.58,halfLength,30,5.16,pi);trim(p,0,0,halfLength-.02,30)
   block(0,s*halfLength,30,.15)
   for(let i=-5;i<=5;i++){
     const x=i*2.5
     if(Math.abs(i)===4)roundel(at(p,x,0,halfLength-.06,pi),0,1.96,0,2.25)
     else if(!i){
       const m=at(p,x,0,halfLength-.085,pi)
       box(m,0,1.52,0,2.258,3.04,.142,iron)
       for(const k of sides){
         box(m,k*.52,1.41,.08,1.012,2.82,.071,0x394957)
         box(m,k*.52,1.24,.141,.95,.1,.1,steel)
         box(m,k*.52,1.963,.13,.452,.623,.035,ink)
       }
       panel(m,0,3.34,.05,1.64,.405,'↑    Way out','#096b52','white')
       art.clock(m,0,4.21,.071)
     }else poster(p,x,1.86,halfLength-.09,pi,(i+8)%4,1.65)
   }
   for(const k of sides){
     wall(p,15*k,2.58,mid,depth,5.16,-k*pi/2);trim(p,15*k,0,mid,depth,pi/2)
     block(15*k,mid*s,.15,depth)
     ticketBank(k*13.73,s)
     column(k*6,33*s,rise)
     for(const x of [1.31,3.94,6.57,9.2]){
       const q=at(p,k*x,0,29.3)
       block(k*x,29.3*s,.59,1.55,rise+1.12)
       box(q,0,.49,0,.55,.98,1.53,steel)
       box(q,0,.18,0,.56,.32,1.54,iron)
       round(q,0,1.015,0,.585,.21,1.59,iron,.085)
       for(const d of sides){
         cyl(q,0,1.122,d*.53,.283,.028,.283,amber)
         box(q,0,.807,d*.777,.405,.34,.042,ink)
         for(const j of sides)box(q,j*.054,.835,d*.803,.15,.042,.015,green).rotation.z=-j*.8
         box(q,0,.77,d*.805,.044,.134,.015,green)
       }
     }
   }
   for(const x of lanes){
     board(p,x,3.55,26.15,x===0?'↓   Victoria line':x<0?'↓   Platform 1':'↓   Trains',x===0?4.3:3.7)
     for(const k of sides){
       const X=x+k*5
       if(Math.abs(X)>14)continue
       poster(p,X+k*.79,1.84,25.095,0,((x+10)/10+(k>0?1:2))%4,1.23)
     }
   }
   for(let x=-12;x<=12;x+=6)for(let z=27;z<halfLength;z+=6)light(p,x,4.78,z,3.9,pi/2,x===0&&z===33?0:-1)
   for(let z=28;z<halfLength;z+=5)box(p,0,4.97,z,30,.23,.38,iron)
   for(const k of sides){
     for(let j=0;j<4;j++)box(p,k*(7.68+.16*j),4.731,mid,.103,.121,depth,j===2?steel:iron)
     for(let z=27;z<halfLength;z+=3){
       box(p,k*7.93,4.63,z,.867,.051,.09,iron)
       for(const x of [7.53,8.31])box(p,k*x,4.854,z,.041,.45,.059,steel)
     }
     for(let z=27;z<halfLength;z+=6){
       const vent=at(p,k*14.936,3.94,z,-k*pi/2)
       box(vent,0,0,0,3.57,.63,.09,iron)
       for(let n=-3;n<=3;n++)box(vent,0,n*.08,.072,3.45,.035,.086,steel).rotation.x=-.37
       for(const d of sides)box(vent,d*1.67,0,.115,.06,.64,.063,iron)
     }
     // Directional floor markings between the barriers and stairs.
     for(const lane of lanes)for(const a of sides){
       box(p,lane+k*1.46+a*.142,.009,32.47,.084,.008,.426,0xc8b774).rotation.y=-a*k*.8
       box(p,lane+k*1.46,.009,32.47+k*.191,.086,.009,.686,0xc8b774)
     }
   }
 }
 function platform(){
   floor(root,0,0,0,30,22)
   box(root,-1.6,5.22,0,33.4,.24,22,ceiling)
   wall(root,15,2.55,0,22,5.1,-pi/2);trim(root,15,0,0,22,pi/2)
   block(15,0,.18,22);block(-15.2,0,.25,22)
   for(const s of sides){
     const p=at(root,0,0,0,s>0?0:pi)
     for(const x of [-5,5]){
       poster(p,x-.83,1.88,10.912,pi,x>0?0:2,1.39)
       poster(p,x+.83,1.88,10.912,pi,x>0?3:1,1.39)
     }
     for(const x of lanes)board(p,x,3.61,9.97,'↑   Way out',3.1,true,pi)
     for(const x of [-7,7])column(x,s*4.85,0)
     bench(4.1,s*6.53,s>0?pi:0)
     bench(-4.1,s*6.53,s>0?pi:0)
     roundel(at(root,14.92,0,s*6,-pi/2),0,2,0,3.25)
     poster(root,14.9,1.83,s*2,-pi/2,s>0?1:2,2.1)
     // Glazed platform windscreens, with a solid lower kick panel.
     const q=at(root,s*8.9,0,0)
     block(s*8.9,0,3.38,.42,1.39)
     box(q,0,.68,0,3.38,1.36,.42,navy)
     for(const k of sides){
       panel(at(q,0,0,0,k>0?0:pi),0,.77,.222,3.1,.36,stationName.toUpperCase()+'   •   NW1','#102e64','white')
       glazing(q,k*.814,1.97,0,1.56,1.16)
     }
     for(let k=-1;k<=1;k++)box(q,k*1.63,1.98,0,.075,1.28,.1,steel)
     for(const y of [1.36,2.6])box(q,0,y,0,3.39,.075,.13,steel)
   }
   // A freestanding station totem blocks the long view between entrances.
   box(root,0,2.56,0,4.6,5.12,1.2,tile);block(0,0,4.6,1.2)
   for(const y of [.21,3.71,4.69])box(root,0,y,0,4.68,.33,1.28,navy)
   for(const s of sides){
     const q=at(root,0,0,0,s>0?0:pi)
     roundel(q,0,2,.646,3.35)
     art.arrivals(q,0,4.21,.695)
     art.line(at(root,2.34*s,0,0,s*pi/2))
   }
   for(let z=-9;z<=9;z+=6){
     box(root,-.8,4.96,z,31.6,.26,.31,iron)
     for(let x=-12;x<=12;x+=6)light(root,x,4.65,z,3.75,pi/2,x===-6&&z===3?2:-1)
   }
   for(const z of [-5,5]){
     board(root,-12.87,3.27,z,'1    Northbound',3.47,false,pi/2)
   }
   box(root,-14.22,.012,0,.116,.02,22,0xffc923)
   box(root,-14.93,.012,0,.14,.02,22,0xffffff)
   tactile(root,-14.62,.008,0,21.98,.41,pi/2)
   for(const z of [-8,-3,3,8]){
     panel(root,-13.83,.022,z,2,.33,'MIND THE GAP','#393940','#f8d561',pi/2,-pi/2)
   }
   box(root,-17,-.98,0,4.1,.11,22,iron)
   box(root,-19,2,0,.21,7,22,ink)
   for(const s of sides){
     box(root,-17,2,s*11,4,7,.1,ink)
     box(root,-17+s*.81,-.71,0,.12,.2,22,steel)
     box(root,-15.1,4.43,s*5.5,.28,1.42,11,navy)
     roundel(at(root,-18.8,0,5*s,pi/2),0,1.93,0,3.1)
   }
   for(const x of [-14.5,14.5]){
     for(let i=0;i<4;i++)pipe(root,[x,3.9+i*.132,-11],[x,3.9+i*.132,11],.076,i===1?0x83745d:iron)
     for(let z=-10;z<=10;z+=2)box(root,x,4.46,z,.11,1.27,.067,steel)
   }
   for(let z=-10;z<=10;z+=.62)box(root,-17,-.82,z,3,.1,.21,iron)
   for(let i=0;i<5;i++)box(root,-18.7,3.5+i*.14,0,.14,.09,22,steel)
 }
 for(const s of sides){
   for(const x of lanes)passage(x,s)
   for(const x of [-14.05,-5,5,14.05]){
     const w=Math.abs(x)>10?1.9:3.8
     box(root,x,4.85,18*s,w,9.7,14,tile)
     block(x,18*s,w,14)
     trim(root,x,0,s*10.98,w);trim(root,x,rise,s*25.02,w)
     if(w>2){
       light(root,x,3.48,s*10.68,2.55,pi/2)
       light(root,x,rise+3.48,s*25.32,2.55,pi/2)
     }
   }
   hall(s)
 }
 platform()
 stationBays(root,art,rise)
 collectProps(stage,root)
 batch(root,true)
 stationLighting(root,blockers,lights,art.load,dim)
 // Keep moving stock separate from the static station batches.
 const train=group();train.name=stationName+' train'
 for(let j=-2;j<=2;j++){
   const car=at(train,-15.44,0,j*13,pi/2)
   box(car,0,1.44,-1.48,12.86,3,2.77,0xf2eee6)
   box(car,0,.26,-.076,12.86,.58,.105,navy)
   box(car,0,-.34,-.38,12.76,.54,.45,ink)
   round(car,0,2.91,-1.51,12.84,.71,2.7,0xbac3c7,.32)
   box(car,0,2.79,-.066,12.86,.13,.11,red)
   for(const k of sides){
     const door=at(car,k*3.66,0,0)
     box(door,0,1.24,0,2.24,2.52,.18,red)
     box(door,0,1.24,.099,.065,2.52,.02,ink)
     for(const d of sides){
       round(door,d*.556,1.63,.098,.82,1.29,.105,ink,.05)
       box(door,d*.556,1.63,.155,.69,1.14,.02,0x233e4d)
       box(door,d*.556,2.1,.17,.56,.045,.02,white)
       box(door,d*1.026,.93,.1,.068,.42,.07,steel)
     }
     box(door,0,2.55,.097,.26,.09,.034,amber)
     for(const x of [1.14,5.57]){
       const w=x>4?1.26:2.08
       round(car,k*x,1.61,-.043,w,1.35,.123,ink,.055)
       box(car,k*x,1.61,.023,w-.14,1.19,.026,0x254152)
       box(car,k*x,2.066,.041,w-.3,.051,.02,white)
       box(car,k*x,1.85,.045,w-.15,.035,.034,steel)
       for(const d of sides)box(car,k*x+d*w*.23,1.6,.042,.021,1.1,.017,0xaf8a4a)
     }
   }
   roundel(car,0,.751,.005,.59)
   for(const k of sides){
     const panel=at(car,k*4.986,.754,-.012)
     for(let b=0;b<5;b++)box(panel,0,b*.043,0,.576,.017,.026,iron)
     box(car,k*2.39,1.367,-.02,.104,.177,.07,steel)
     box(car,k*2.39,1.382,.02,.06,.054,.02,green)
   }
 }
 batch(train)
 stage.userData.afterBake=()=>{
   stage.add(train)
 }
 stage.userData.animate=t=>{
   art.flicker(t,stage.userData.flicker)
   const u=(t+6)%36
   train.position.z=u<16?0:u<26?-.56*(u-16)**2:.56*(36-u)**2
   train.visible=Math.abs(train.position.z)<44
 }
}
