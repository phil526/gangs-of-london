import {fixture} from './streetlights.js'
import {cable,courtWindows,downpipe,scatter} from './dressing.js'
import {flowerBox,leafCutouts,urbanGarden} from './streetscape.js'
import {daylight} from './sky.js'
import {masonry,brick as redBrick,flags,slab} from './materials.js'
import {plank} from './timber.js'
// Grahame Rise. Each approach has two covered stairwells and open central steps.
// Shared landings keep paths, falling debris and the camera on the same surface.
import * as T from 'three'
import {box,cyl,orb,group,batch,sign,paint,pi,blockers} from './world.js'
import {tree,foliage,wind} from './landmarks.js'
import {glazing,collectProps,fragile} from './breakables.js'
export const ESTATE=4,estateWidth=24
const sides=[-1,1],edges=[-56,-22,-17,-15,-10,10,15,17,22,56]
export function estateHeight(z){
 const d=Math.abs(z)
 return .4*(Math.min(5,Math.max(0,22-d))+Math.min(5,Math.max(0,15-d)))
}
const slopes=edges.slice(1).map((end,i)=>{
 const start=edges[i],height=estateHeight(start)
 return {start,end,height,slope:(estateHeight(end)-height)/(end-start)}
})
export function estateLimit(z,y,dz,dy){
 let closest=95
 for(const {start,end,height,slope} of slopes){
   const rate=dz*slope-dy
   if(rate<=0)continue
   const t=(y-height-(z-start)*slope)/rate,at=z+t*dz
   if(t>0&&t<closest&&at>=start-.001&&at<=end+.001)closest=t
 }
 return closest
}
const ink=0x22323e,teal=0x147476,cream=0xffedc7,sand=0xc5baa6,yellow=0xf9b42b,red=0xb53f28
const lamp=new T.MeshBasicMaterial({color:0xffe9ae})
function local(parent,x,y,z,angle=0){
 const g=group();parent.add(g);g.position.set(x,y,z);g.rotation.y=angle;return g
}
function block(x,z,w,d,h){blockers.push({x,z,w,d,h})}
function rail(p,x,y,z,d,dy=0){
 const length=Math.hypot(d,dy)
 for(let k=0;k<=4;k++)box(p,x,y+.49+dy*k/4,z+d*k/4,.052,1,.052,ink)
 for(const h of [.46,1])box(p,x,y+h+dy/2,z+d/2,.08,.075,length,h===1?yellow:ink).rotation.x=-Math.atan2(dy,d)
}
// Printed tile frieze on the stair landings, in the colours of each court.
function mural(p,x,s){
 const map=paint(1024,256,(c,w,h)=>{
   c.fillStyle=s>0?'#164e59':'#843628';c.fillRect(0,0,w,h)
   for(let i=0;i<12;i++){
     c.fillStyle=['#e49a37','#df5939','#2c9991','#eedbbe'][i%4]
     c.beginPath();c.arc(i*96,245-i%3*43,78,pi,2*pi);c.fill()
   }
   c.fillStyle='#fff7db';c.font='110px D';c.fillText('GRAHAME RISE',34,116)
   c.font='28px B';c.fillText('NORTH WEST LONDON     /     '+(s>0?'SOUTH COURT':'NORTH COURT'),39,154)
   c.font='128px D';c.fillText('NW9',790,127)
   c.fillStyle='#13213255'
   for(let j=0;j<w;j+=32)c.fillRect(j,0,2,h)
   for(let j=0;j<h;j+=32)c.fillRect(0,j,w,2)
   for(let x=0;x<w;x+=32)for(let y=0;y<h;y+=32){
     const shade=Math.sin(.592*x+1.24*y)
     c.fillStyle=shade>0?'#fff5d410':'#11203515'
     c.fillRect(x+2,y+2,30,30)
     c.fillStyle='#ffeec65c';c.fillRect(x+2,y+2,29,1)
     c.fillStyle='#07122252';c.fillRect(x+2,y+30,29,1)
   }
 })
 const panel=new T.Mesh(new T.PlaneGeometry(6.45,1.61),new T.MeshBasicMaterial({map}))
 panel.rotation.y=x>0?-pi/2:pi/2;panel.position.set(x,4.35,16);p.add(panel)
}
// The four lock-ups in each court share one sheet. Bake the numbers and
// chipped enamel into the doors so the existing ribs cast across the paint.
function garageDoors(){
 const map=paint(1024,512,c=>{
   let seed=1927
   const random=()=>((seed=seed*16807%2147483647)/2147483647)
   for(let i=0;i<8;i++){
     c.save();c.translate(i%4*256,i<4?0:256)
     c.beginPath();c.rect(0,0,256,256);c.clip()
     const base=i%2?'#21777c':'#1b706e'
     c.fillStyle=base;c.fillRect(0,0,256,256)
     c.fillStyle='#ffedc5';c.textAlign='center';c.font='86px D'
     c.fillText('0'+(i+1),128,98)
     c.fillStyle=base
     for(const x of [109,147])c.fillRect(x,29,2,72)
     for(let j=0;j<12;j++){
       const y=256-(.12+j*.17)*256/2.2
       c.fillStyle='#08192488';c.fillRect(0,y-2,256,3)
       c.fillStyle='#caf0d24d';c.fillRect(0,y+1,256,1.6)
     }
     for(let j=0;j<680;j++){
       const x=256*random(),a=random()
       c.fillStyle=['#0c2f3566','#a6c7b754','#b28048aa'][j%3]
       c.fillRect(x,256*(1-a**3),.5+4*random(),.5+2*random())
       if(j%9===0)c.fillRect(x,0,.6+random(),random()**2*100)
     }
     const wash=c.createLinearGradient(0,0,0,256)
     wash.addColorStop(0,'#0c1c2b9a');wash.addColorStop(.21,'#202b2a00')
     wash.addColorStop(.68,'#12253200');wash.addColorStop(1,'#42231995')
     c.fillStyle=wash;c.fillRect(0,0,256,256)
     c.restore()
   }
 })
 map.name='estate garage enamel'
 const material=new T.MeshLambertMaterial({map})
 return (p,x,z,index)=>{
   const g=new T.BoxGeometry(),{uv,normal}=g.attributes
   for(let k=0;k<uv.count;k++){
     const u=normal.getZ(k)>0?uv.getX(k):.01
     uv.setXY(k,(index%4+.006+.988*u)/4,((index<4?1:0)+.006+.988*uv.getY(k))/2)
   }
   box(p,x,1.1,z,2.19,2.2,.06,material,g)
 }
}
export function estate(stage){
 const root=local(stage,0,0,0)
 daylight(stage)
 stage.fog=new T.FogExp2(0xb3bdc4,.0092)
 stage.userData.debrisHeight=p=>estateHeight(p.z)
 const brick=masonry(redBrick,0xe1d0c5),paving=masonry(flags),tiles=masonry(slab)
 // Counter the dark floor scan so precast steps keep their pale finish.
 const concrete=masonry(slab,new T.Color(0xb3ac9d).multiplyScalar(6.15))
 const garage=garageDoors()
 // Recessed windows, kitchen curtains, balcony panels and services on the deck-access flats.
 function flats(x,z,angle,bays,levels,colour,base=0){
   const p=local(root,x,base,z,angle),length=bays*4,high=3.15*levels
   box(p,0,high/2,-3,length,high,6,brick)
   for(let j=0;j<levels;j++){
     const y=j*3.15
     box(p,0,y, .62,length+.16,.24,1.87,sand)
     box(p,0,y+.16,1.43,length,.11,.13,ink)
     for(let k=0;k<bays;k++){
       const a=4*k-length/2+2,lit=(j*7+k*13+bays)%5<2
       box(p,a,y+1.56,.046,3.44,2.49,.13,0x373942)
       box(p,a-.53,y+1.76,.14,2.01,1.51,.07,lit?lamp:0x57788c)
       box(p,a-.73,y+1.75,.208,.09,1.57,.11,cream)
       box(p,a-.53,y+2.13,.22,2.12,.071,.1,cream)
       box(p,a-1.42,y+1.55,.21,.25,1.08,.08,lit?0xb77557:0x99b3b7)
       box(p,a+1.06,y+1.31,.155,.95,2.22,.08,(j+k)%3?colour:teal)
       box(p,a+1.06,y+1.93,.206,.64,.49,.05,0x263a47)
       box(p,a+1.32,y+1.09,.225,.13,.055,.06,yellow)
       if(j){
         box(p,a,y+.62,1.42,3.91,.78,.14,(k+j)%5?colour:sand)
         box(p,a,y+1.14,1.44,4,.062,.062,ink)
         if((j+k)%4===1){
           const dish=cyl(p,a-.94,y+1.34,1.72,.65,.105,.65,cream);dish.rotation.x=1.28
           box(p,a-.94,y+1.21,1.92,.042,.04,.44,ink)
         }
       }
       box(p,a-1.95,y+1.62,1.13,.18,3.15,.46,sand)
     }
   }
   for(let i=1;i<bays;i+=3)downpipe(p,4*i-length/2,0,1.655,high)
   box(p,0,high,.5,length+.34,.39,2.41,cream)
   for(let k=0;k<bays;k+=3){
     box(p,4*k-length/2+2,high+.67,-1,2.6,1.43,2.73,ink)
     cyl(p,4*k-length/2+2,high+2.3,-1,.058,3,.058,ink)
   }
 }
 for(const s of sides){
   flats(s*25.8,-39,-s*pi/2,9,s===1?6:5,teal)
   flats(s*25.8,39,-s*pi/2,9,s===1?5:6,red)
   if(s<0)flats(s*26,0,-s*pi/2,10,9,0x456879)
   else{
     // A community hall occupies the podium below the central flats.
     flats(26,0,-pi/2,10,6,0x456879,8.18)
     for(const end of sides)box(root,29,4.09,end*15,6,8.18,10,brick)
     box(root,29,2,0,6,4,20,brick)
   }
   flats(0,s*58,s===1?pi:0,13,4,s===1?teal:red)
   for(let i=0;i<4;i++){
     const x=(i-1.5)*19,high=[35,23,39,30][i]
     box(root,x,high/2,s*68,13,high,10,0x998d87)
     for(let y=12;y<high;y+=2.6)box(root,x,y,s*62.9,12,1.31,.19,0x3b495b)
   }
 }
 // Upper shopping parade.
 box(root,0,3.85,0,49,.3,20,paving)
 for(const s of sides){
   if(s<0){
     const p=local(root,s*22,4,0,-s*pi/2)
     block(s*22,0,4,20,9)
     box(p,0,1.93,-.5,20,4.1,5,brick)
     box(p,0,3.83,2.64,20,.34,2.31,concrete)
     const shops=s<0?['R I S E   C A F É','NORTHWAY NEWS','KEBABS']:['FRESH CUTS','COIN WASH','NORTH LONDON FOOD']
     shops.forEach((label,i)=>{
       const x=(i-1)*6.56
       sign(p,x,3.08,2.09,6.36,.91,label,['#99412d','#135958','#26364d'][i])
       box(p,x,1.36,2.035,6.29,2.49,.06,0x182937)
       for(let j=0;j<4;j++){
         box(p,x-2.29+1.53*j,1.46,2.082,1.36,1.94,.043,j===2?teal:0x407081)
         box(p,x-2.31+1.53*j,2.14,2.12,1.37,.065,.05,cream)
       }
       for(let j=0;j<4;j++){
         const u=x-2.29+1.53*j
         box(p,u,1.33,2.117,1.26,1.49,.024,0x203740)
         if(j===2){
           box(p,u+.52,1.05,2.185,.043,.51,.07,cream)
           sign(p,u,1.73,2.154,.54,.215,'OPEN','#304447')
         }else{
           for(const h of [.77,1.17,1.57]){
             box(p,u,h,2.14,1.25,.049,.066,ink)
             for(let k=-2;k<=2;k++)box(p,u+k*.23,h+.147,2.143,.178,.206+.06*Math.cos(k*j),.049,[0xb59162,0xb96045,0x8aadb1,0x405f5a][(k+j+i+2)%4])
           }
         }
       }
       box(p,x,3.64,2.92,3.7,.061,.19,lamp)
     })
   }
   for(let i=-1;i<=1;i++){
     const x=s*13.1,z=i*7
     block(x,z,3.4,1.48,4.96)
     box(root,x,4.43,z,3.4,.86,1.48,brick)
     box(root,x,4.9,z,3.52,.12,1.57,cream)
     for(const a of sides)flowerBox(root,x,5.092,z+a*.31,2.82,a>0?0:pi)
   }
   const x=s*5,z=s*3
   block(x,z,4.1,3.62,7.65)
   box(root,x,5.66,z,4.1,3.32,3.62,teal)
   box(root,x,7.41,z,4.5,.28,4,cream)
   const roof=local(root,x,7.64,z)
   for(let j=0;j<13;j++){
     const stripe=j%2?cream:s<0?red:teal
     box(roof,(j-6)*.344,0,0,.343,.13,4.45,stripe)
     for(const side of sides)box(roof,(j-6)*.344,-.124,2.23*side,.341,.23,.06,stripe)
   }
   const clock=local(root,x,8.89,z)
   cyl(clock,0,-.64,0,.142,1.28,.142,ink)
   cyl(clock,0,0,0,1.83,.25,1.83,ink).rotation.x=pi/2
   for(const face of sides){
     const dial=local(clock,0,0,face*.14,face<0?pi:0)
     cyl(dial,0,0,0,1.63,.055,1.63,lamp).rotation.x=pi/2
     for(let k=0;k<12;k++){
       const t=k*pi/6
       box(dial,.68*Math.sin(t),.68*Math.cos(t),.043,.056,.14,.035,ink).rotation.z=-t
     }
     box(dial,-.23,.14,.076,.068,.62,.05,ink).rotation.z=1
     box(dial,.18,.11,.079,.078,.45,.055,ink).rotation.z=-1
     box(root,x,5.54,z+face*1.83,3.89,2.27,.05,ink)
     sign(root,x,7.03,z+face*1.88,3.99,.54,s<0?'FLOWERS  &  FRUIT':'RISE COFFEE',s<0?'#c0402a':'#1c6262','#fff3cd',face<0?pi:0)
     for(let j=0;j<3;j++){
       box(root,x,4.55+j*.46,z+face*1.91,3.81,.066,.28,sand)
       for(let i=-7;i<=7;i++){
         const u=x+i*.246,v=4.69+j*.46,b=z+face*1.92
         if(s<0)orb(root,u,v,b,.24,.23,.24,[0xd25423,0xf6be2d,0x88ab38][j])
         else{
           cyl(root,u,v,b,.166,.235,.166,i%2?red:cream)
           cyl(root,u,v+.12,b,.191,.041,.191,cream)
         }
       }
     }
   }
 }
 // South and north stairs share the same two flights and a flat landing.
 for(const s of sides){
   const p=local(root,0,0,0,s===1?0:pi)
   const colour=s===1?teal:red,css=s===1?'#0e5858':'#98361f',name=s===1?'SOUTH':'NORTH'
   box(p,0,-.11,39,49,.22,34,tiles)
   for(const side of sides)box(p,side*15.4,-.05,39,17.8,.11,34,paving)
   for(const side of sides){
     for(const [x,w,h] of [[8.75,8.5,12.1],[22,4,8.35]]){
       block(x*side,16*s,w,12,h)
       box(p,x*side,h/2,16,w,h,12,brick)
       box(p,x*side,h,16,w+.17,.27,12.34,sand)
       courtWindows(p,x*side,w)
     }
     mural(p,side*4.485,s)
     const services=local(p,side*4.48,0,16,-side*pi/2)
     for(const x of [-4.94,4.94]){
       downpipe(services,x,estateHeight(16+side*x),.12,11.9-estateHeight(16+side*x))
       for(let i=0;i<11;i++)box(services,x+.47,6.84+i*.071,.049,.64,.048,.118,ink)
     }
     for(let i=0;i<2;i++)cable(services,[[-6,7.65,.135],[-3,7.47-i*.12,.146],[1,7.51-i*.16,.162],[6,7.72,.135]],.033)
     for(const a of sides)for(let k=0;k<7;k++)box(services,a*2.36+(.48*k-1.44),9.51,.063,.423,1.71,.18,k%3?0x3d5060:0x637889)

     const x=side*8.75
     sign(p,x,9.92,22.1,7.82,1.61,name+'  •  '+(side<0?'01':'02'),css)
     sign(p,x,6.02,9.93,7.82,1.29,name+' COURT   ↓',css,'white',pi)
     box(p,side*16.5,7.91,16,7.21,.36,12.1,concrete)
     for(let z=11;z<22;z+=3){
       box(p,side*16.5,7.66,z,3.56,.08,.21,lamp)
       fixture(stage,side*16.5,7.53,s*z,4.8,'#a3daff',.66)
     }
     sign(p,side*16.5,5.17,22.06,6.98,1,'↑   THE CONCOURSE',css)
     box(p,side*16.5,5.17,21.95,7,1,.19,colour)
   }
   box(p,0,8.57,16,9.1,.41,4,cream)
   for(const side of sides){
     box(p,side*2.43,8.32,15.5,2.29,.09,.32,lamp)
     fixture(stage,side*2.43,8.23,15.5*s,6.7,'#ffe5a3',.75)
   }
   box(p,0,7.83,17.6,9.1,1.18,.49,ink)
   sign(p,0,7.84,17.86,8.94,1.08,'G R A H A M E    R I S E','#173747','#ffda85')
   sign(p,0,7.84,17.34,8.94,1.08,name+' COURT   ↓',css,'white',pi)
   for(const x of [-16.5,0,16.5]){
     const w=x?7:9
     if(x){
       const a=Math.sign(x)
       sign(p,x+a*3.462,4.02,16,3.84,1.01,'THE CONCOURSE  /  L1',css,'white',-a*pi/2)
       for(const side of sides){
         box(p,x+side*3.46,6.73,16,.065,.24,12,colour)
         box(p,x+side*3.42,6.49,16,.065,.063,12,yellow)
       }
     }
     box(p,x,1.91,16,w,.18,2,tiles)
     for(const z of [10,17]){
       for(let k=0;k<12;k++){
         const b=z+5*k/12,h=estateHeight(b)
         box(p,x,h-.117,b+.2084,w,.234,.418,concrete)
         box(p,x,h+.004,b+.37,w,.012,.073,k===0||k===11?yellow:cream)
       }
       for(const a of sides)rail(p,x+a*(w/2-.16),estateHeight(z),z,5,-2)
     }
     for(const a of sides)rail(p,x+a*(w/2-.16),2,15,2)
     box(p,x,.009,22.53,w,.018,.74,0xc88539)
     for(let i=0;i<13;i++)box(p,x,.023,22.22+i*.05,w,.014,.016,yellow)
   }
   // Courts, raised beds, street lamps, wind screens and estate furniture.
   for(const side of sides){
     for(const [u,z] of [[9,28],[19,41],[9,50]]){
       const x=u*side
       block(x,z*s,4.4,3,1.03)
       box(p,x,.45,z,4.4,.9,3,brick)
       box(p,x,.93,z,4.48,.13,3.12,concrete)
       box(p,x,1,z,4.04,.11,2.72,0x627437)
       cyl(p,x,2,z,.38,3.6,.38,0x4f423c);tree(p,x,z,z===28?.8:1)
       urbanGarden(p,x,z)
       for(let j=0;j<4;j++)plank(p,x,.49+j*.031,z-1.81-j*.13,3.9,.085,.119,j)
       block(x,s*(z-2),3.91,.52,.62)
       for(const a of sides)box(p,x+1.55*a,.23,z-1.98,.13,.52,.55,ink)
     }
     for(const z of [24,36,48]){
       const x=side*21.8
       cyl(p,x,2.93,z,.145,5.86,.145,ink)
       box(p,x-side*.56,5.79,z,1.35,.12,.14,ink)
       box(p,x-side*1.05,5.68,z,.82,.14,.45,lamp)
       fixture(stage,x-side*1.05,5.55,z*s,8.4)
       for(let i=0;i<8;i++)box(p,side*21.9,.02,z-4+i,.08,.024,.6,cream)
     }
     const x=side*10,z=38
     block(x,z,5,2.6,2.76)
     box(p,x,1.21,z,5,2.43,2.6,brick)
     box(p,x,2.56,z,5.28,.27,2.91,ink)
     for(const a of sides){
       garage(p,x+1.2*a,z+1.32,(s>0?4:0)+(side>0?2:0)+(a>0?1:0))
       for(let j=0;j<12;j++)box(p,x+1.2*a,.12+j*.17,z+1.36,2.15,.019,.031,ink)
     }
     sign(p,x,2.54,z+1.47,4.99,.24,'RESIDENTS ONLY    •    NO PARKING','#1e3240')
     for(const a of sides){
       box(p,x+1.2*a,1.24,z+1.395,.39,.124,.043,ink)
       box(p,x+a*2.396,1.13,z+1.364,.09,2.24,.18,sand)
       for(let k=0;k<6;k++)box(p,x+a*1.38,2.13+k*.039,z+1.389,.55,.02,.073,ink)
     }
     const u=side*4.4,v=31
     sign(p,u,2.58,v+.964,4.18,.38,name+' COURT   •   NW9',css)
     sign(p,u,2.58,v-.964,4.18,.38,name+' COURT   •   NW9',css,'white',pi)
     box(p,u,2.61,v,4.22,.16,1.9,colour)
     for(let j=-1;j<=1;j++)box(p,u+j*1.98,1.29,v,.105,2.6,.13,ink)
     for(const a of sides)glazing(p,u+a*.99,1.36,v,1.88,2.27)
     block(u,v*s,4.08,.13,.16)
     box(p,u,.08,v,4.08,.16,.13,sand)
     for(const a of sides){
       const bench=local(p,side*15.8,0,30+a*3)
       for(let j=0;j<5;j++)plank(bench,0,.55,j*.12,2.41,.092,.105,j)
       for(const f of sides)box(bench,f*.86,.26,.25,.13,.52,.57,ink)
       fragile(bench,'chair',[2.42,1.08,.65])
     }
     for(let j=0;j<6;j++)box(p,side*3.44,.014,24+j*4,.074,.026,2.16,cream)
   }
   for(let j=0;j<7;j++){
     if(j===3)continue // Leave the middle of the row open for the shop.
     const x=(j-3)*1.7
     cyl(p,x,.51,51,.22,1.02,.22,ink)
     cyl(p,x,.87,51,.225,.12,.225,yellow)
     block(x,s*51,.22,.22,1.02)
   }
 }
 scatter(root,true)
 collectProps(stage,root);batch(root,true);foliage(root);leafCutouts(root)
 stage.userData.animate=t=>{wind.value=t}
}
