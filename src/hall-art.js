// Local X runs across the frontage. Visitors look down -Z towards the
// moving exhibit. Keep the moving parts out of the baked scenery.
import * as T from 'three'
import {box,orb,cyl,group,pi,batch,paint,sign} from './world.js'
import {fixture} from './streetlights.js'
import {exhibit,furnish} from './hall-exhibits.js'

const sides=[-1,1],brass=0xb78b55,ebony=0x211e29,cream=0xeedec4
const hex=c=>'#'+c.toString(16).padStart(6,'0')
const lamp=new T.MeshBasicMaterial({color:0xffedc1})
function polishedFloor(p,{index,half,depth,door,colour,trim},feet){
 const boards=[0,1,4,7].includes(index)
 const map=paint(1024,1024,(c,w,h)=>{
   let seed=632+index
   const random=()=>((seed=seed*16807%2147483647)/2147483647)
   c.fillStyle='#1c2028';c.fillRect(0,0,w,h)
   const cols=boards?52:22,rows=boards?5:18,dx=w/cols,dy=h/rows
   for(let i=0;i<cols;i++){
     const s=boards?random():0
     for(let j=-1;j<rows;j++){
       const x=i*dx,z=(j+s)*dy,k=!!((i+j)%2)
       c.fillStyle=boards?(index===4?'#cd9158':index===7?'#594764':'#8f5940'):
         k?(index===6?'#5d9283':'#c0ab91'):(index===5?'#bda98b':hex(colour))
       c.fillRect(x,z,dx-1,dy-1)
       c.fillStyle='rgba(15,11,20,'+(.14+random()*.26)+')';c.fillRect(x,z,dx-1,dy-1)
       if(boards)for(let m=0;m<14;m++){
         c.fillStyle=m%2?'#f8ca9720':'#29161929'
         c.fillRect(x+random()*dx,z+random()*dy,.4+random(),random()*112)
       }
     }
   }
   for(let i=0;i<9500;i++){
     c.fillStyle=i%2?'#130e1725':'#eedac020'
     c.fillRect(random()*w,random()*h,.7+random(),1+random()*3)
   }
   c.strokeStyle=hex(trim)
   for(const i of [42,51]){
     c.lineWidth=i===42?4:1.6;c.strokeRect(i,i,w-2*i,h-2*i)
   }
   c.save();c.translate(w/2,h*.65);c.scale(depth/(2*half),1)
   for(const r of [115,122,145]){
     c.beginPath();c.arc(0,0,r,0,2*pi);c.stroke()
   }
   for(let j=0;j<48;j++){
     c.rotate(pi/24);c.fillStyle=hex(trim);c.fillRect(-1,125,2,j%4?8:17)
   }
   c.fillStyle=hex(colour);c.beginPath();c.arc(0,0,112,0,pi*2);c.fill()
   c.textAlign='center';c.font='bold 104px D';c.fillStyle='#fff1ce'
   c.fillText(['XII','45','01','88','RBC','SW1','K','08','N1C','E8','W1','W1'][index],0,23,169)
   c.font='23px D';c.fillText(['HOROLOGY','RPM','PLATFORM','LOTUS','LONDON','STRAND','PALMS','LANE','WORKS','SOCIAL','FINCH','NIGHTJAR'][index],0,65)
   c.restore()
   for(const s of sides){
     for(let j=0;j<4;j++){
       const x=w*(.5+s*door/(half*2)),z=(j+.58)*h/4
       const g=c.createRadialGradient(x,z,0,x,z,155)
       g.addColorStop(0,hex(trim)+'55');g.addColorStop(1,hex(trim)+'00')
       c.fillStyle=g;c.fillRect(x-155,z-155,310,310)
     }
     for(let j=0;j<3;j++){
       c.save();c.translate(w*(.5+s*door/(half*2)),h-78-j*23)
       c.strokeStyle='#ffefcf';c.lineWidth=5;c.beginPath()
       c.moveTo(-21,10);c.lineTo(0,0);c.lineTo(21,10);c.stroke();c.restore()
     }
   }
   for(const [x,y] of [[w,0],[0,h]]){
     const g=c.createLinearGradient(0,0,x,y)
     for(const [k,a] of [[0,.63],[.1,.05],[.9,.05],[1,.63]])g.addColorStop(k,'rgba(11,8,21,'+a+')')
     c.fillStyle=g;c.fillRect(0,0,w,h)
   }
   // Bake soft shadows directly under the furniture. Use the same
   // footprints as the walking grid so a display can move with its shade.
   c.shadowColor='#08091c';c.fillStyle='#11101e'
   for(const [u,d,b,l] of feet){
     const x=w*(.5+(u-b*.46)/(2*half)),z=h*(1-(d+l*.46)/depth)
     for(const blur of [13,36]){
       c.shadowBlur=blur
       c.fillRect(x,z,w*.92*b/(2*half),h*.92*l/depth)
     }
   }
 })
 const mat=new T.MeshPhongMaterial({map,emissiveMap:map,emissive:0x8a7771,shininess:31,specular:0x28212a})
 const floor=new T.Mesh(new T.PlaneGeometry(half*2,depth+.38),mat)
 floor.position.set(0,.032,-depth/2+.18);floor.rotation.x=-pi/2;p.add(floor)
}

// Each shutter slat rolls into the header individually.
function shutter(live,trim){
 const rail=new T.InstancedMesh(new T.BoxGeometry(3.18,.14,.118),
   new T.MeshPhongMaterial({shininess:44,specular:0xaea182}),22)
 const colour=new T.Color(),m=new T.Matrix4()
 rail.frustumCulled=false
 for(let i=0;i<22;i++)rail.setColorAt(i,colour.setHex(i<2?trim:i%2?0x435164:0x394352))
 live.add(rail)
 let last=-1
 return elapsed=>{
   const amount=T.MathUtils.smoothstep(elapsed,0,.94)
   if(last===amount)return
   last=amount
   for(let i=0;i<22;i++)rail.setMatrixAt(i,m.makeTranslation(0,Math.min(3.16,.07+i*.143+3.12*amount),0))
   rail.instanceMatrix.needsUpdate=true
 }
}
function street(p,spec){
 const {index,name,byline,colour,trim,half,door,wall}=spec
 const tint=hex(colour),accent=hex(trim)
 const led=new T.MeshBasicMaterial({color:trim})
 const width=2*half
 // Backlit glazing on the floors over the shop.
 if(index===0||index===1||index===5||index===10){
   const floors=index===0?2:3
   box(p,0,4.14+1.46*floors,-2,width,2.92*floors,4.3,index===1?0x9f6151:cream)
   const n=Math.floor(width/2.6)
   for(let j=0;j<floors;j++){
     const y=5.6+2.92*j
     for(let k=0;k<n;k++){
       const u=(k-(n-1)/2)*width/n
       box(p,u,y,.17,1.72,2.22,.18,0x867867)
       box(p,u,y,.28,1.48,1.97,.12,(k+2*j)%5===0?lamp:0x2e4658)
       box(p,u,y,.355,.065,2.03,.08,ebony)
       box(p,u,y+.28,.355,1.51,.06,.08,ebony)
       box(p,u,y-1.11,.31,1.94,.16,.38,cream)
     }
     box(p,0,y+1.37,.184,width,.15,.36,0xcdbeab)
   }
 }
 if(index===4){
   box(p,0,4.01,-3.14,width,.34,6.75,cream)
   for(const s of sides)box(p,s*9.61,1.94,.11,.78,3.88,.6,cream)
 }
 if(index===6){
   for(const s of sides){
     box(p,s*5,5.16,-7,10.41,.14,14.36,colour).rotation.z=-s*.218
     for(let j=-3;j<=3;j++)box(p,s*5,5.264,-7+j*2,10.51,.09,.078,trim).rotation.z=-s*.218
   }
   box(p,0,4.86,-.136,19,1.58,.62,colour)
   cyl(p,0,5.32,.28,1.86,.16,1.86,trim).rotation.x=pi/2
   cyl(p,0,5.32,.391,1.67,.12,1.67,colour).rotation.x=pi/2
   for(const s of sides)orb(p,s*.24,5.37,.473,.39,.93,.089,trim).rotation.z=-s*.46
 }
 box(p,0,3.62,0,width,1.033,.53,colour)
 box(p,0,4.121,0,width+.12,.122,.74,brass)
 box(p,0,3.115,0,width+.09,.092,.83,led)
 sign(p,0,3.66,.282,Math.min(10.6,width*.64),.82,name,tint,'#fff0cb')
 sign(p,0,3.64,-.282,7.41,.69,'←     WAY OUT     →',tint,accent,pi)
 for(const s of sides){
   // Always-open bays. The central shutter is an extra route.
   for(const [a,b] of [[1.56,door-1.48],[door+1.48,half]]){
     const u=s*(a+b)*.5
     box(p,u,1.55,0,b-a,3.106,.32,colour)
     wall(u,0,b-a,.32,3.97)
     for(const v of [a+.086,b-.086]){
       box(p,s*v,1.54,0,.102,3.08,.43,brass)
       box(p,s*v,1.52,.234,.039,2.79,.035,led)
     }
     const w=b-a-.39
     box(p,u,1.52,.176,w+.045,2.32,.052,brass)
     box(p,u,1.52,.211,w,2.26,.035,ebony)
     if(a===1.56){
       for(let i=-1;i<=1;i++)for(const k of sides){
         box(p,u-.124*s,1.47+.41*i+k*.126,.248,.351,.071,.042,led).rotation.z=-s*k*.76
       }
     }else{
       sign(p,u,1.921,.24,w-.08,.51,'OPEN','#102431','#80ffe4')
       sign(p,u,1.258,.242,w-.08,.265,byline,'#102431','#ffdb9c')
     }
   }
   box(p,s*door,.034,0,2.98,.021,.44,brass)
   for(const v of [-1,1])box(p,s*door+v*1.44,1.56,0,.07,3.12,.37,ebony)
   for(let i=0;i<12;i++)box(p,s*door-1.34+i*.245,3.035,.104,.124,.039,.205,lamp)
 }
}
// Give each shop a recognisable silhouette above the sight lines,
// visible through the side doors even with the metal shutter closed.
function ceiling(p,spec,warm){
 const {index,half,depth,door,colour}=spec
 const width=half*2
 const neon=new T.MeshBasicMaterial({color:[0xfff7dd,0xff8c56,0xd9faff,0xff6432,0xffbe67,0xfff8df,0xcee9da,0xfa71d7,0xffe9a6,0xffbe87,0xffd9a0,0xffb877][index]})
 if(index===6){
   // Frosted roof lights with a spine, rafters and glazing bars.
   const gable=new T.Shape()
   gable.moveTo(-10,0);gable.lineTo(10,0);gable.lineTo(0,2.24);gable.closePath()
   for(const z of [-depth,-.22]){
     box(p,0,4.025,z,1,1,1,colour,new T.ExtrudeGeometry(gable,{depth:.18,bevelEnabled:false}))
     for(const s of sides)box(p,s*5,5.09,z+.21,10.27,.11,.089,brass).rotation.z=-s*.218
   }
   for(const s of sides){
     box(p,s*5,5.055,-7,10.28,.049,13.91,neon).rotation.z=-s*.218
     for(let i=1;i<=9;i++)
       box(p,i*s,6.09-i*.222,-7,.068,.116,14,colour)
     for(let j=-3;j<=3;j++)
       box(p,s*5,4.97,-7+2*j,10.37,.19,.139,colour).rotation.z=-s*.218
   }
   for(let j=-2;j<=2;j++){
     box(p,0,3.93,-7+2*j,20,.127,.124,colour)
     for(let k=-3;k<=3;k++){
       const h=2.18-Math.abs(k)*.562
       box(p,k*2.5,3.93+h/2,-7+2*j,.045,h,.044,brass)
     }
   }
   return
 }
 box(p,0,4.005,-depth/2,width,.211,depth,index===5?cream:0x34323c)
 if(index===5||index===8){
   // Suspended light rings over the Strand's open central floor.
   const tube=new T.TorusGeometry(.5,.008,5,48)
   for(const size of [5.2,6.6,8]){
     box(p,0,3.15+(size-5)*.173,-6,size,size,size,neon,tube).rotation.x=pi/2
     for(const s of sides){
       const h=.75-(size-5)*.173
       box(p,s*size/2,3.9-h/2,-6,.027,h,.027,brass)
     }
   }
 }else if(index===2){
   // Raised diagram of the interchange, with enamel station discs.
   for(const s of sides){
     const x=s*(door-1)
     box(p,x,3.632,-depth/2,.22,.09,depth-.51,s>0?0xe44535:0x26b3b2)
     for(let j=1;j<=5;j++){
       cyl(p,x,3.554,-j*2.35,.61,.077,.61,ebony)
       cyl(p,x,3.5,-j*2.35,.45,.065,.45,neon)
     }
   }
 }else if(index===7){
   // Chevron lighting above the return lanes.
   for(let i=0;i<7;i++)for(const s of sides){
     box(p,s*1.42,3.53,-(1.5+i*1.45),3.09,.072,.144,i%2?warm:neon).rotation.y=-s*.401
   }
 }
 for(let i=0;i<5;i++){
   const d=depth*(i+.5)/5
   box(p,0,3.833,-d-1.2,width,.151,.248,ebony)
   for(const s of sides){
     const x=s*door
     if(index===0||index===3||index>=10){
       const lantern=index===3
       const y=lantern?3.13+i%2*.15:3.24
       for(const u of lantern?[x,s*1.73]:[x]){
         cyl(p,u,(3.93+y)/2,-d,.038,3.93-y,.038,brass)
         orb(p,u,y,-d,.539,lantern?.66:.424,.539,neon)
         for(const k of sides)cyl(p,u,y+k*(lantern?.297:.17),-d,.286,.084,.286,brass)
         if(lantern){
           cyl(p,u,y-.444,-d,.067,.234,.067,warm)
           for(let j=-1;j<=1;j++)cyl(p,u,y+j*.141,-d,j?.505:.558,.018,j?.505:.558,0x942f21)
         }else cyl(p,u,y+.183,-d,.737,.081,.737,brass)
       }
       if(lantern)box(p,0,3.78,-d,width,.18,.136,0x8d2625)
     }else{
       box(p,x,3.788,-d,.74,.159,1.759,ebony)
       box(p,x,3.697,-d,.578,.046,1.66,index===7?warm:lamp)
       for(const k of [-1,0,1])box(p,x,3.67,-d+k*.44,.612,.023,.029,brass)
     }
     if(index===1){
       for(let k=0;k<9;k++){
         const h=.28+.47*Math.sin(i*1.7+k*.83)**2,u=s*(.91+k*.29)
         box(p,u,3.91-h/2,-d,.169,h,1.91,ebony)
         box(p,u,3.89-h,-d,.121,.051,1.87,k%2?neon:warm)
       }
     }
     if(index===4){
       // Inter-club championship banners.
       const u=s*(door+1.53),c=(i+(s>0))%2?0x982f34:0x14456e
       box(p,u,3.131,-d,1.15,1.45,.044,c)
       for(const k of sides)box(p,u+.525*k,3.13,-d,.05,1.45,.075,brass)
       for(const k of [0,1])box(p,u,2.487+k*.1,-d,1.15,.054,.066,cream)
       for(const k of sides)sign(p,u,3.135,-d+.026*k,.99,.49,'20'+(14+i*2+(s>0)),hex(c),'#ffd485',k<0?pi:0)
     }
   }
 }
}
export function buildHall(stage,spec){
 const {index,x,y,name,byline,colour,trim,depth,half,door,wall}=spec
 function space(){
   const q=group();q.position.set(x,y,0);q.rotation.y=-pi/2;stage.add(q);return q
 }
 const p=space(),live=space(),width=2*half
 const warm=new T.MeshBasicMaterial({color:trim})
 const power=new T.MeshBasicMaterial({color:0x926449,transparent:true})
 street(p,spec)
 const feet=[]
 const furnishing={...spec,wall:(...a)=>{feet.push(a);return wall(...a)}}
 box(p,0,2,-depth,width,4.13,.28,colour);wall(0,depth,width,.28,4)
 ceiling(p,spec,warm)
 for(const s of sides){
   box(p,s*half,2,-depth/2,.22,4.03,depth,colour);wall(s*half,depth/2,.22,depth,4)
   for(const h of [.21,1.04,3.33,3.61]){
     box(p,s*(half-.117),h,-depth/2,.079,.087,depth,h<3?brass:warm)
     if(s>0)box(p,0,h,-depth+.139,width,.087,.045,h<3?brass:warm)
   }
   box(p,s*(half-.099),.593,-depth/2,.091,.91,depth,ebony)
   for(let j=0;j<depth*3;j++)box(p,s*(half-.156),.56,-(j+.5)/3,.069,.83,.04,brass)
   for(let i=0;i<3;i++){
     const d=depth*(i+.5)/3
     box(p,s*(half-.21),1.91,-d,.29,3.79,.34,ebony)
     box(p,s*(half-.381),1.91,-d,.079,3.79,.143,brass)
   }
   // Softly lit aisles terminate at the matching end of the back wall.
   if(index!==2&&index!==3)fixture(stage,x+1.28,y+3.07,s*door,5.1,hex(trim),.48)
   sign(p,s*door,3.113,-depth+.165,4.15,.361,byline,hex(colour),'#fff1da')
 }
 const open=shutter(live,trim)
 const d=depth-4
 box(p,0,.598,-d,1.63,1.164,1.02,colour)
 furnishing.wall(0,d,1.64,1.02,1.24)
 box(p,0,.171,-d,1.71,.211,1.08,ebony)
 box(p,0,1.17,-d,1.73,.159,1.09,brass)
 sign(p,0,.812,-d+.522,1.42,.33,'POWER','#0d222e','#fff6d4')
 box(live,0,.456,-d+.526,1.414,.09,.032,power)
 for(let i=-2;i<=2;i++)cyl(p,i*.188,1.269,-d+.32,.107,.046,.107,i%2?ebony:warm)
 box(p,0,1.34,-d-.07,1.31,.16,.551,ebony).rotation.x=.27
 box(live,0,1.41,-d-.038,1.15,.034,.423,power).rotation.x=.27
 sign(p,0,3.19,-d,3.53,.423,'◆   POWER   ◆','#162e39','#ffde6a')
 box(p,0,3.19,-d-.04,3.63,.532,.07,brass)
 for(const s of sides)box(p,.96*s,3.65,-d,.034,.53,.034,brass)
 const move=exhibit(p,live,furnishing,power)
 furnish(p,furnishing)
 polishedFloor(p,spec,feet)
 batch(p,true)
 let previous
 return (elapsed,on,time)=>{
   open(elapsed)
   if(on!==previous){power.color.setHex(on?0x64ffda:0xffbf34);previous=on}
   move(elapsed,time,on)
 }
}
