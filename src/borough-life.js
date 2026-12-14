// Details on and around the existing landmarks. Keep the animated geometry
// separate from the world-space batches and use the match clock throughout.
import * as T from 'three'
import {box,cyl,orb,paint,group,batch,pi} from './world.js'
import {fixture} from './streetlights.js'

const both=[-1,1],ink=0x182638,gold=0xe5aa44,ivory=0xffedcc,chrome=0x9badb9
const lamp=new T.MeshBasicMaterial({color:0xffdf94})
const dot=new T.IcosahedronGeometry(.5,1)
const bead=new T.IcosahedronGeometry(.5)
function at(root,x,y,z,yaw=0){
 const p=group();p.position.set(x,y,z);p.rotation.y=yaw;root.add(p);return p
}
function print(p,x,y,z,w,h,map,geometry=new T.PlaneGeometry(w,h)){
 const face=new T.Mesh(geometry,new T.MeshBasicMaterial({map}))
 face.position.set(x,y,z);p.add(face)
}
function tube(p,a,b,d,c){
 const v=new T.Vector3(...b).sub(new T.Vector3(...a))
 const rod=cyl(p,...a,d,v.length(),d,c)
 rod.position.addScaledVector(v,.5)
 rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
}
function line(p,points,r,c){
 const path=new T.CatmullRomCurve3(points.map(pt=>new T.Vector3(...pt)))
 box(p,0,0,0,1,1,1,c,new T.TubeGeometry(path,points.length*3,r,5))
}
// A single moving model can still share one draw across many copies.
function copies(stage,model,n,side=T.FrontSide){
 batch(model)
 const geo=model.children.find(o=>o.isMesh).geometry
 const mesh=new T.InstancedMesh(geo,new T.MeshPhongMaterial({vertexColors:true,shininess:6,side}),n)
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.frustumCulled=false;stage.add(mesh)
 return mesh
}
function motion(material,clock,deform){
 material.customProgramCacheKey=()=>deform
 material.onBeforeCompile=shader=>{
   shader.uniforms.localSeconds=clock
   shader.vertexShader='uniform float localSeconds;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+deform)
 }
}
function text(c,label,x,y,font,colour,max){
 c.textAlign='center';c.font=font;c.fillStyle=colour;c.fillText(label,x,y,max)
}
function disc(c,x,y,r,colour){
 c.fillStyle=colour;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()
}
function polygon(c,colour,coords){
 c.fillStyle=colour;c.beginPath()
 for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
 c.fill()
}

// Screen-printed suns and tower silhouettes follow the painted brickwork
// around the lock-ups. The staggered joints stay visible through the paint.
function mural(north){
 const blue=north?'#172a58':'#133a4e',coral=north?'#ce435e':'#f06533'
 const map=paint(1024,496,(c,w,h)=>{
   c.fillStyle=north?'#6983d0':'#159590';c.fillRect(0,0,w,h)
   disc(c,740,235,204,'#fec740')
   for(let j=0;j<6;j++){
     const y=120+37*j
     polygon(c,'#ffea9a',[345+j*34,y,870+j*14,y,795+j*18,y+9,223+j*32,y+6])
   }
   for(let k=0;k<9;k++){
     const x=463+69*k,y=119+110*(.5+.5*Math.cos(2.74*k))
     c.fillStyle=k%2?coral:blue;c.fillRect(x,y,65,h-y)
     c.fillRect(x+8,y-13,24,16);c.fillRect(x+11,y-36,3,28)
     for(let j=0;j<3;j++)for(let t=0;t<9;t++){
       c.fillStyle=(k*j+t)%4?'#ffe79b':'#559799'
       c.fillRect(x+7+j*18,y+7+t*21,13,10)
     }
   }
   for(let i=0;i<4;i++){
     c.fillStyle=[blue,'#ffe4af',coral,blue][i];c.beginPath()
     c.moveTo(-10,220+i*42);c.bezierCurveTo(415,22+i*102,526,630-i*52,w+9,264+i*35)
     c.lineTo(w+9,h);c.lineTo(-10,h);c.fill()
   }
   c.save();c.translate(237,245);c.rotate(-.126)
   text(c,'NW9',8,68,'248px D',blue,412)
   text(c,'NW9',0,58,'248px D','#fff1c9',412)
   c.restore()
   text(c,north?'N O R T H   C O U R T':'S O U T H   C O U R T',271,463,'56px D','#ffbf43',464)
   for(let i=0;i<15;i++)for(let j=0;j<17;j++){
     const x=78*j-39*(i%2),y=i*34
     c.fillStyle='#12132538';c.fillRect(x,y,77,2);c.fillRect(x,y,2,35)
     c.fillStyle='#fffbd120';c.fillRect(x+2,y+3,75,1.5)
   }
 })
 map.name='NW9 lock-ups'
 return new T.MeshLambertMaterial({map})
}
function posters(){
 return paint(800,608,(c,w,h)=>{
   c.fillStyle='#644636';c.fillRect(0,0,w,h)
   // Wheat-pasted layers at the edge of the board and torn tabs beneath.
   for(let i=0;i<28;i++){
     c.save();c.translate(245+289*Math.sin(1.86*i),207+300*Math.cos(i*.97))
     c.rotate(.19*Math.sin(i))
     c.fillStyle=['#68aeb0','#c94266','#e3c796','#d98153'][i%4]
     c.fillRect(0,0,183,311)
     for(let j=0;j<11;j++){c.fillStyle='#172934b0';c.fillRect(9,153+j*13,159,6)}
     c.restore()
   }
   c.save();c.translate(252,294);c.rotate(-.055)
   c.fillStyle='#162443';c.fillRect(-201,-246,402,505)
   for(let i=0;i<16;i++){
     const a=i*pi/8
     polygon(c,'#38669f',[0,0,174*Math.cos(a),206*Math.sin(a),174*Math.cos(a+.162),206*Math.sin(a+.162)])
   }
   for(let i=0;i<9;i++)disc(c,0,5,128-8*i,i%2?'#344254':'#13202f')
   disc(c,0,5,47,'#ff6453');disc(c,0,5,8,'#17203e')
   text(c,'BLOCK PARTY',0,-141,'96px D','#ffc743',369)
   text(c,'C O U R T   /   N W 9',0,208,'37px B','#fff4cb',363)
   c.restore()
   c.save();c.translate(594,303);c.rotate(.075)
   c.fillStyle='#fbcc58';c.fillRect(-129,-183,282,382)
   text(c,'RISE',12,-58,'122px D','#bf392f',221)
   text(c,'MARKET',12,21,'73px D','#152b39',229)
   text(c,'SAT  /  10–4',12,122,'45px B','#152b39',209)
   for(let i=0;i<4;i++)disc(c,-59+48*i,64,12,'#d35030')
   c.restore()
   for(let i=0;i<15;i++){
     c.fillStyle='#ddcea6';c.fillRect(i*25+516,500,22,71-17*Math.cos(i*1.9))
   }
 })
}
function estate(stage,root){
 const positions=[],colours=[],uv=[]
 const notices=posters()
 const palette=[0xff9540,0xfef0d0,0x269aaa,0xcf204b,0xffde48].map(c=>new T.Color(c))
 for(const s of both){
   const p=at(root,0,0,0,s>0?0:pi),art=mural(s<0)
   for(const side of both){
     const garage=at(p,side*10,1.22,36.689,pi)
     box(garage,0,0,0,1,1,1,art,new T.PlaneGeometry(4.94,2.395))
     const board=at(p,side*7.499,1.28,38,-side*pi/2)
     box(board,0,0,.035,2.321,1.789,.078,ink)
     box(board,0,0,.082,2.264,1.724,.029,chrome)
     print(board,0,0,.099,2.196,1.651,notices)
     box(board,0,.964,.101,1.254,.103,.204,ink)
     box(board,0,.912,.14,1.136,.047,.103,lamp)
     fixture(stage,side*s*7.348,2.18,38*s,3.22,'#fac489',.44)
     // Metal rails and festoon poles anchored to the lock-up parapets.
     cyl(p,side*7.62,3.74,38,.089,2.64,.089,ink)
     cyl(p,side*7.62,5,38,.166,.11,.166,gold)
     box(p,side*7.62,2.75,38,.25,.18,.25,ink)
   }
   // Laundry pegged over the deck-access railings, outside the court.
   // Leave the centre and the entrances to the flats open.
   for(let floor=1;floor<=3;floor++)for(let k=0;k<3;k++){
     const z=(k*12+24+4*(floor%2))*s,side=k===1?-s:s
     const y=floor*3.15+1.17
     for(let j=0;j<3;j++){
       const w=.79+.24*Math.sin(k*6+j*4+floor)
       const height=.71+.172*Math.cos(j*9+k*2)
       const x=24.176*side,b=z+1.067*(j-1),col=palette[(k+j+floor*2)%palette.length]
       for(const u of both){
         box(root,x+side*.13,y-.026,b+u*.31*w,.333,.062,.04,0xb9815e)
       }
       box(root,x+side*.136,y-.055,b,.28,.053,w,col)
       for(const [u,v] of [[-1,0],[1,0],[-1,height],[1,0],[1,height],[-1,height]]){
         positions.push(x,y-.066-v,b+u*w*.5)
         col.toArray(colours,colours.length)
         uv.push(u,v)
       }
     }
   }
   for(const [z,height,span] of [[38,4.93,7.62],[22.25,5.83,4.88]]){
     const y=x=>height-.61*(1-(x/span)**2)
     line(p,[-1,-.5,0,.5,1].map(k=>[span*k,y(span*k),z]),.019,ink)
     if(z<30)for(const side of both)box(p,side*span,height,22.19,.16,.18,.44,ink)
     const count=Math.round(span*3.2),width=2*span/count
     for(let i=0;i<count;i++){
       const x=(i+.5)*width-span
       for(const [u,v] of [[-.43,0],[.43,0],[0,.61]]){
         const X=x+u*width
         positions.push(X*s,y(X)-v,z*s)
         palette[(i+(s>0?2:0))%palette.length].toArray(colours,colours.length)
         uv.push(u,v)
       }
       if(i%2===0){
         box(p,x,y(x)+.045,z,.065,.126,.065,ink)
         box(p,x,y(x)+.142,z,.132,.153,.132,lamp,bead)
         if(i%6===2)fixture(stage,x*s,y(x)+.14,z*s,3.65,'#ffad51',.52)
       }
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
 const mat=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:2})
 const clock={value:0}
 motion(mat,clock,`
   float a=localSeconds*3.2+position.x*1.39+position.z;
   float tilt=.4+.44*sin(a)+.14*sin(1.35*a);
   if(abs(position.x)>20.)transformed.x-=sign(position.x)*uv.y*sin(tilt)*.37;
   else transformed.z+=uv.y*sin(tilt);
   transformed.y+=uv.y*(1.-cos(tilt));`)
 stage.add(new T.Mesh(g,mat))
 return t=>{clock.value=t}
}

function unionFlag(){
 return paint(512,256,c=>{
   c.scale(512/60,256/30)
   c.fillStyle='#193665';c.fillRect(0,0,60,30)
   const stripe=(x,y,u,v,w,col)=>{
     c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
   }
   const red='#ca2441',white='#fff6e5'
   for(const y of [0,30])stripe(-2,y?31:-1,62,y?-1:31,6,white)
   for(let i=0;i<2;i++){
     stripe(-2,.12,30,16.12,2,red);stripe(-2,29.88,30,13.88,2,red)
     c.translate(60,30);c.rotate(pi)
   }
   for(const [w,col] of [[10,white],[6,red]]){
     stripe(0,15,60,15,w,col);stripe(30,0,30,30,w,col)
   }
 })
}
// The flag's stitched edge stays on its staff while ripples move to the fly.
function flags(stage,root,clock){
 const mat=new T.MeshPhongMaterial({map:unionFlag(),side:T.DoubleSide,shininess:4})
 motion(mat,clock,`
   float a=position.x*5.-localSeconds*4.+float(gl_InstanceID);
   transformed.z+=uv.x*(.24*sin(a)+.15*sin(a*.63+uv.y*1.6));
   transformed.y-=uv.x*(.15+.12*sin(a*.67));
   transformed.x-=uv.x*.082*(1.+cos(a));`)
 const cloth=new T.InstancedMesh(new T.PlaneGeometry(2.24,1.12,15,5).translate(1.12,-.58,0),mat,8)
 stage.add(cloth)
 let n=0
 for(const s of both)for(const end of both)for(const [x,z] of [[5.57,18],[11.65,29]]){
   const p=at(root,s*x,0,end*z,s<0?0:pi)
   for(const y of [2.71,3.53]){
     cyl(p,0,y,0,.215,.101,.215,gold);box(p,.27,y,0,.54,.069,.069,ink)
   }
   cyl(p,.53,3.794,0,.058,2.51,.058,gold)
   orb(p,.53,5.08,0,.131,.19,.131,gold)
   const staff=at(p,.53,4.96,0)
   staff.updateWorldMatrix(true,false)
   cloth.setMatrixAt(n++,staff.matrixWorld)
 }
}

// Each pair leaves a plinth, banks over the paving and lands on the same
// stone. The folded primaries swing back over the tail as the feet settle.
function pigeons(stage,clock){
 const model=group()
 const bead=(x,y,z,w,h,d,c)=>box(model,x,y,z,w,h,d,c,dot)
 bead(0,.117,0,.142,.155,.271,0x919cad)
 bead(0,.195,.076,.116,.149,.114,0x2d5856)
 bead(0,.251,.101,.103,.1,.119,0x53546c)
 bead(0,.24,.17,.033,.037,.067,ink)
 box(model,0,.111,-.144,.094,.026,.13,0x455163).rotation.x=.17
 for(const s of both){
   bead(s*.046,.26,.119,.011,.016,.016,0xffb62f)
   box(model,s*.033,.038,.008,.014,.079,.016,0xc65d4a)
   box(model,s*.033,.008,.033,.033,.012,.062,0xd1776a)
   bead(s*.069,.135,-.035,.034,.114,.212,0x50586c)
   const wing=new T.Shape([[.06,.072],[.184,.092],[.32,-.05],[.231,-.089],[.073,-.085]].map(([x,z])=>new T.Vector2(x*s,z)))
   box(model,0,.149,0,1,1,1,0x788599,new T.ShapeGeometry(wing)).rotation.x=pi*.5
 }
 const flock=copies(stage,model,12,T.DoubleSide),bird=new T.Object3D()
 motion(flock.material,clock,`
   float id=float(gl_InstanceID),air=smoothstep(1.69,2.21,instanceMatrix[3].y);
   if(abs(position.x)>.095){
     float reach=abs(position.x)-.06;
     float beat=air*.86*sin(localSeconds*29.+id*4.);
     transformed.x=sign(position.x)*(.06+reach*(.04+.96*air)*cos(beat));
     transformed.y+=reach*sin(beat);
     transformed.z-=reach*(1.-air)*.59;
   }
   if(position.y>.19)transformed.z+=.017*sin(localSeconds*7.+id);
   transformed.y+=air*max(0.,.086-position.y);`)
 return t=>{
   for(let i=0;i<flock.count;i++){
     const k=i%3,pair=Math.floor(i/3),s=pair%2?1:-1,end=pair<2?1:-1
     const a=Math.min(1,((t+pair*4.75+k*.31)%20)/9.8)*2*pi,r=1-Math.cos(a)
     const x=s*(3.42+.61*k+r*(4.49+k*.451)),z=end*(21+end+(k%2)*.37-(8.42+k*.76)*Math.sin(a))
     const y=1.686+(1-Math.exp(-5*r))*(2.6+1.24*k+2.1*r)
     bird.position.set(x,y,z)
     bird.rotation.set(.13*Math.sin(a),Math.atan2(s*Math.sin(a),-end*Math.cos(a)),.27*s*Math.sin(a),'YXZ')
     bird.updateMatrix();flock.setMatrixAt(i,bird.matrix)
   }
   flock.instanceMatrix.needsUpdate=true
 }
}

// A small outdoor print exhibition on the low stone plinths. Three original
// views of the Thames in the flat colours of London transport posters.
function riverPrint(index){
 const [sky,haze,river,tower,accent,title]=[
   ['#164178','#f09760','#285374','#142944','#f34a36','RIVER LIGHT'],
   ['#201f59','#986da6','#38377a','#161538','#ffa449','SOUTHBANK'],
   ['#488fa9','#f8c798','#207174','#343754','#da4031','BATTERSEA']
 ][index]
 return paint(960,490,(c,w,h)=>{
   const grad=c.createLinearGradient(0,0,0,340)
   grad.addColorStop(0,sky);grad.addColorStop(1,haze);c.fillStyle=grad;c.fillRect(0,0,w,h)
   disc(c,435,195,106,'#ffdd92')
   for(let j=0;j<32;j++){
     const height=38+85*Math.cos(j*7)**2
     c.fillStyle=sky;c.fillRect(j*31,338-height,32,height)
   }
   c.fillStyle=tower
   if(index===0){
     for(const x of [148,368]){
       c.fillRect(x-41,139,82,205)
       polygon(c,tower,[x-31,142,x,47,x+31,142])
       for(const s of both){
         const u=x+36*s
         c.fillRect(u-10,106,20,174)
         polygon(c,tower,[u-12,106,u,61,u+12,106])
         c.fillStyle=accent;c.fillRect(x+s*22-4,161,8,46);c.fillStyle=tower
       }
     }
     c.fillRect(149,146,220,16);c.fillRect(0,268,550,17)
     c.strokeStyle=tower;c.lineWidth=8
     for(const x of [148,368]){
       c.beginPath();c.moveTo(x,166);c.quadraticCurveTo(273-x*.03,308,516-x,166)
       c.moveTo(x,166);c.lineTo(x+(x===148?-163:163),268);c.stroke()
     }
   }else if(index===1){
     c.strokeStyle=tower;c.lineWidth=10;c.beginPath();c.arc(254,201,156,0,2*pi);c.stroke()
     c.lineWidth=1.5
     for(let i=0;i<30;i++){
       const a=i*pi/15,x=254+156*Math.sin(a),y=201+156*Math.cos(a)
       c.beginPath();c.moveTo(254,201);c.lineTo(x,y);c.stroke();disc(c,x,y,7,tower)
     }
     polygon(c,tower,[199,345,254,184,309,345,286,345,254,232,222,345])
   }else{
     for(const x of [78,151,331,404]){
       c.fillStyle='#f9dfba';c.fillRect(x-9,71,18,125);c.fillRect(x-12,72,24,6)
       c.fillStyle=tower;c.fillRect(x-19,176,38,155)
       c.fillStyle=accent;c.fillRect(x-5,192,10,100)
     }
     for(const x of [79,331])c.fillRect(x,210,73,118)
     c.fillStyle=tower;c.fillRect(167,231,165,97)
     for(let i=0;i<8;i++){
       c.fillStyle=accent;c.fillRect(177+19*i,248,8,62)
     }
   }
   c.fillStyle=river;c.fillRect(0,323,w,180)
   for(let k=0;k<133;k++){
     c.fillStyle=k%3?tower:accent
     c.fillRect(250+248*Math.sin(k*4.2),333+163*Math.cos(k*8.1)**2,24+39*Math.cos(k),4)
   }
   polygon(c,tower,[580,0,w,0,w,h,481,h])
   text(c,'T H E    T H A M E S',759,103,'30px B','#fff2cc',320)
   text(c,title,739,248,'112px D','#fff6ce',354)
   c.fillStyle=accent;c.fillRect(595,287,297,9)
   text(c,'S W 1    /    P R I N T   0'+(index+1),738,379,'32px B','#fff2cc',324)
   c.strokeStyle='#ffefbf';c.lineWidth=11;c.strokeRect(5,5,w-10,h-10)
 })
}
function square(stage,root){
 const series=[0,1,2].map(riverPrint),clock={value:0}
 for(const s of both)for(const [i,z] of [-31,-20,22].entries()){
   const x=4.03*s
   for(const side of both){
     const p=at(root,x,.815,z+side*.914,side>0?0:pi)
     box(p,0,0,.027,2.326,1.234,.081,0x4e4330)
     box(p,0,0,.068,2.259,1.172,.036,gold)
     print(p,0,0,.088,2.2,1.119,series[(i+(s+side+2)/2)%3])
     box(p,0,.602,.089,1.84,.05,.11,ink)
     box(p,0,.574,.116,1.72,.017,.031,lamp)
   }
   fixture(stage,x,1.4,z,3.28,'#ffc15a',0)
 }
 flags(stage,root,clock)
 const move=pigeons(stage,clock)
 return t=>{clock.value=t;move(t)}
}

function doubleBass(p){
 const wood=0xed7526,body=at(p,0,.94,0)
 body.rotation.z=.094
 const outline=new T.Shape()
 outline.moveTo(0,-.632)
 outline.bezierCurveTo(.47,-.619,.481,-.225,.263,-.071)
 outline.bezierCurveTo(.17,-.128,.17,.141,.254,.121)
 outline.bezierCurveTo(.384,.429,.08,.458,.064,.559)
 outline.lineTo(-.064,.559)
 outline.bezierCurveTo(-.08,.458,-.384,.429,-.254,.121)
 outline.bezierCurveTo(-.17,.141,-.17,-.128,-.263,-.071)
 outline.bezierCurveTo(-.481,-.225,-.47,-.619,0,-.632)
 const shape=new T.ExtrudeGeometry(outline,{depth:.233,bevelSegments:2,bevelSize:.025,bevelThickness:.031,curveSegments:8})
 box(body,0,0,-.123,1,1,1,0x7f2d19,shape)
 box(body,0,0,.087,1,1,.22,0xffbf67,shape)
 box(body,0,0,.102,.975,.981,.171,wood,shape)
 cyl(p,.058,.189,0,.021,.373,.021,chrome)
 box(body,0,.771,.041,.092,.781,.098,wood)
 box(body,0,.562,.139,.101,1,.045,ink)
 orb(body,0,1.177,.072,.141,.206,.132,wood)
 box(body,0,-.219,.178,.217,.057,.108,ivory)
 box(body,0,-.461,.156,.118,.319,.057,ink)
 for(const s of both){
   for(let k=0;k<2;k++){
     const x=s*(.015+.026*k)
     tube(body,[x,-.217,.231],[x,1.04,.147],.007,ivory)
     tube(body,[x,-.217,.231],[x,-.542,.176],.007,ivory)
     box(body,.08*s,1.122+.078*k,.07,.082,.049,.043,chrome)
   }
   line(body,[[s*.102,.025,.152],[s*.144,.036,.152],[s*.161,-.102,.152],[s*.188,-.225,.152],[s*.221,-.191,.152]],.012,ink)
 }
}
function kit(p){
 const head=paint(384,384,c=>{
   c.fillStyle='#f5d9a1';c.fillRect(0,0,384,384)
   disc(c,192,192,184,'#641f32');disc(c,192,192,168,'#f9e7b8')
   text(c,'S W I N G',192,156,'56px D','#9c3429',244)
   text(c,'CLUB',192,266,'123px D','#173039',243)
 })
 const drum=cyl(p,0,.414,0,.808,.59,.808,0xa52031)
 drum.rotation.x=pi/2
 for(const s of both){
   const face=at(p,0,.414,.301*s,s>0?0:pi)
   cyl(face,0,0,0,.791,.037,.791,chrome).rotation.x=pi/2
   print(face,0,0,.021,1,1,head,new T.CircleGeometry(.379,32))
   for(let i=0;i<8;i++){
     const a=i*pi/4
     box(face,.401*Math.cos(a),.401*Math.sin(a),-.159,.046,.049,.363,chrome)
   }
   for(const [x,y,z,r] of [[.235,.88,0,.205],[.614,.548,-.13,.251]]){
     const tom=at(p,x*s,y,z)
     cyl(tom,0,0,0,r*2,.291,r*2,0xb02738)
     for(const h of [-.148,.148])cyl(tom,0,h,0,2*r+.019,.028,2*r+.019,chrome)
     cyl(tom,0,.065-y*.5,0,.031,y,.031,chrome)
   }
   const cymbal=at(p,.897*s,s>0?1.21:1.392,-.19)
   cyl(cymbal,0,-cymbal.position.y*.5,0,.023,cymbal.position.y,.023,chrome)
   const cap=at(cymbal,0,0,0);cap.rotation.z=-s*.18
   box(cap,0,0,0,1,1,1,gold,new T.ConeGeometry(.337,.048,24));orb(cap,0,.029,0,.094,.058,.094,gold)
   for(let j=0;j<3;j++){
     const a=j*2*pi/3
     tube(cymbal,[0,.31-cymbal.position.y,0],[.256*Math.cos(a),-cymbal.position.y,.256*Math.sin(a)],.017,chrome)
   }
 }
 cyl(p,0,.51,-.753,.38,.121,.38,ink)
 cyl(p,0,.236,-.753,.059,.475,.059,chrome)
}
function bandstand(stage,root){
 const p=at(root,-2.5,1.067,0)
 // A low riser for the drums keeps the cymbals above the old ironwork.
 box(p,0,.294,-.656,2.37,.588,2.083,ink)
 for(const h of [.119,.54])box(p,0,h,-.656,2.388,.042,2.097,gold)
 kit(at(p,0,.594,-.546,.21))
 doubleBass(at(p,1.68,0,.211,-.65))
 const keys=at(p,-1.783,0,.27,.88)
 box(keys,0,.913,0,1.475,.164,.432,0xb51d35)
 box(keys,0,1.017,-.127,1.414,.079,.16,ink)
 for(let i=0;i<35;i++){
   box(keys,(i-17)*.039,1.019,.074,.037,.065,.233,ivory)
   if(![2,6].includes(i%7))box(keys,(i-16.5)*.039,1.067,.032,.018,.043,.146,ink)
 }
 for(const s of both){
   // The two downlights on each side pick up warm and cool stage colours.
   for(const z of both){
     const socket=[s*1.85,2.92,z*1.32],lens=[s*1.695,2.56,z*1.19]
     tube(p,socket,lens,.294,ink)
     tube(p,lens,[s*1.677,2.521,z*1.178],.253,lamp)
     fixture(stage,-2.5+lens[0],lens[1]+1.02,lens[2],2.82,s>0?'#fe8e44':'#5eefff',.57)
   }
   tube(keys,[s*.49,0,0],[-s*.49,.884,0],.075,ink)
   box(keys,s*.49,.037,0,.068,.064,.527,ink)
   const mic=at(p,s*.881,0,1.37,s*.27)
   cyl(mic,0,.727,0,.025,1.454,.025,chrome)
   cyl(mic,0,.03,0,.312,.06,.312,ink)
   tube(mic,[0,1.319,.103],[0,1.572,-.31],.034,ink)
   orb(mic,0,1.583,-.332,.102,.117,.111,chrome)
   line(mic,[[0,1.482,-.112],[0,.66,.128],[0,.061,.181],[.313,.018,.153],[.683,.018,-.218]],.011,ink)
   const amp=at(p,s*2.381,0,.876,s*.8)
   box(amp,0,.563,0,.593,1.126,.39,ink)
   for(const y of [.326,.794]){
     cyl(amp,0,y,.203,.431,.039,.431,chrome).rotation.x=pi/2
     cyl(amp,0,y,.23,.386,.028,.386,0x262126).rotation.x=pi/2
     box(amp,0,y,.241,.166,.166,.11,0x49505c,dot)
   }
 }
 // Suspended marquees sit above the railing and below the original valance.
 const poster=paint(844,202,(c,w,h)=>{
   c.fillStyle='#0b4351';c.fillRect(0,0,w,h)
   for(let i=0;i<6;i++)disc(c,89,109,84-13*i,i%2?'#12333b':'#20596b')
   disc(c,89,109,29,'#f99f68')
   text(c,'SUMMER JAZZ',495,141,'129px D','#ffe6a6',588)
   c.strokeStyle='#f8bb63';c.lineWidth=9;c.strokeRect(5,5,w-10,h-10)
 })
 for(const s of both){
   const q=at(p,0,2.415,2.83*s,s>0?0:pi)
   for(const x of both)cyl(q,.718*x,.462,0,.023,.493,.023,ink)
   box(q,0,0,0,2.19,.558,.048,0x194443)
   print(q,0,0,.028,2.16,.523,poster)
   fixture(stage,-2.5,2.59,s*1.89,3.39,s>0?'#ef7830':'#fa546d',0)
 }
}

// A pair of wings opens about each thorax. Keep the insects low on
// the garden verges and let the daylight species settle after dusk.
function park(stage,root){
 bandstand(stage,root)
 // A warm row of bulbs follows the valances of the two concession stands.
 for(const end of both)for(const side of both)for(let i=-7;i<=7;i++){
   box(root,10.8+i*.269,2.595,25*end+2.475*side,.092,.122,.092,lamp,bead)
 }
 const insect=group(),clock={value:0}
 box(insect,0,0,0,.018,.019,.095,ink,bead)
 for(const s of both){
   for(const [x,z,w,d] of [[.052,-.021,.094,.067],[.063,.038,.107,.079]]){
     const wing=box(insect,s*x,0,z,w,.012,d,0x351f2d,bead)
     wing.rotation.y=-s*.42
     box(insect,s*x,.003,z,w*.758,.013,d*.71,0xff9229,bead).rotation.y=-s*.42
   }
   box(insect,.089*s,.007,.059,.017,.01,.017,ivory,bead)
 }
 const flock=copies(stage,insect,24),body=new T.Object3D()
 motion(flock.material,clock,`
    float a=.7+.91*sin(localSeconds*33.+float(gl_InstanceID)*5.);
    transformed.x*=cos(a);
    transformed.y+=abs(position.x)*sin(a);`)
 const meadow=[[-10,32],[4.7,34],[2,21],[-13.9,18],[-19,5],[5,10]]
 return t=>{
   clock.value=t
   flock.visible=stage.userData.timeOfDay.value!==2
   if(!flock.visible)return
   for(let i=0;i<flock.count;i++){
     const [x,z]=meadow[i%6],a=t*(.61+.11*(i%3))+i*2.57
     body.position.set(x+1.49*Math.sin(a),1.69+.39*Math.sin(a*3.5+i)+.16*Math.sin(8*a),
       (i%12<6?z:-z)+1.65*Math.cos(a*.88))
     body.rotation.set(.15*Math.sin(a*6),a+pi*.5,.38*Math.sin(a*2.2),'YXZ')
     body.scale.setScalar(.58+.24*(i%4))
     body.updateMatrix();flock.setMatrixAt(i,body.matrix)
   }
   flock.instanceMatrix.needsUpdate=true
 }
}

// Map the actual occupied slots to the LEDs directly above them. The
// arrivals and the roof each have a separate supply of parking spaces.
function parkingGuides(stage,root){
 const red=new T.MeshBasicMaterial({color:0xff3249})
 const green=new T.MeshBasicMaterial({color:0x48ff99})
 const vehicles=stage.userData.vehicles
 const rows=[-11.667,-8.333,-5,-1.667,1.667,5,8.333,11.667]
 for(const z of [23.333,26.667,30,33.333,36.667])rows.push(z,-z)
 // P1 also has three outdoor spaces on each side of both entrances.
 const available=[2*rows.length+12,2*rows.length]
 for(const v of vehicles)available[v.deck]--
 const display=paint(768,242,(c,w,h)=>{
   c.fillStyle='#132332';c.fillRect(0,0,w,h)
   c.fillStyle='#050f14';c.fillRect(221,7,535,228)
   for(let i=0;i<2;i++){
     const y=9+116*i
     c.fillStyle=i?'#16569b':'#325b7d';c.fillRect(8,y,202,107)
     text(c,'P'+(i+1),109,y+87,'101px D','#f6faff',178)
     text(c,String(available[i]).padStart(2,'0'),338,y+87,'99px monospace','#59fdae',166)
     text(c,'SPACES',587,y+83,'65px B','#d9eed9',288)
   }
   for(let x=220;x<w;x+=5){
     c.fillStyle='#060c133b';c.fillRect(x,0,1,h)
   }
   for(let y=4;y<h;y+=6)c.fillRect(220,y,w-220,1)
 })
 for(const s of both){
   for(const z of rows){
     const full=vehicles.some(v=>!v.deck&&Math.abs(v.x-s*5.97)<.1&&Math.abs(v.z-z)<.1)
     const p=at(root,s*3.28,3.49,z)
     box(p,0,.221,0,.045,.426,.045,chrome)
     cyl(p,0,0,0,.242,.136,.242,ink)
     cyl(p,0,-.078,0,.254,.055,.254,full?red:green)
     box(p,0,-.122,0,.188,.158,.188,full?red:green,dot)
   }
   for(const end of both){
     const x=5.71*s,z=17.6*end,y=3.29
     const p=at(root,x,y,z,end>0?0:pi)
     for(const a of both)box(p,a,.572,0,.049,.581,.043,chrome)
     box(p,0,0,0,2.753,.921,.169,ink)
     box(p,0,-.43,0,2.725,.031,.176,s<0?0x14afa1:0xdb6a34)
     for(const a of both)print(at(p,0,0,.088*a,a<0?pi:0),0,0,0,2.631,.819,display)
   }
 }
}

// A separate railway behind the west parapet. The bridge runs into the
// dark portals at either end, keeping the train clear of the driving lanes.
function viaduct(root){
 const p=at(root,-27.83,0,0)
 box(p,0,2.85,0,4.35,.607,114,0x5d6466)
 box(p,0,3.113,0,3.63,.154,114,0x4e4540)
 for(const s of both){
   box(p,0,5.32,56.86*s,4.92,4.831,.43,ink)
   box(p,0,7.678,56.78*s,5.187,.37,.591,chrome)
   for(const a of both){
     box(p,a*2.35,5.38,56.81*s,.27,4.7,.571,chrome)
     box(p,a*2,7.181,56.61*s,.166,.249,.116,lamp)
   }
   box(p,s*.736,3.31,0,.088,.131,114,0x988479)
   box(p,s*2,2.923,0,.22,.612,114,0x2d3b41)
   box(p,s*2,3.29,0,.29,.17,114,0xb1b6b3)
 }
 for(let j=-70;j<=70;j++)box(p,0,3.222,j*.8,2.63,.103,.297,0x2f2d2a)
 for(let j=-5;j<=5;j++){
   box(p,0,1.291,j*11,1.52,2.624,1.26,0x6d7976)
   box(p,0,2.376,j*11,3.88,.54,1.327,0x899390)
 }
}
// One small texture covers all the window bays of a carriage. Interior
// pillars, passengers and reflected tower blocks sit behind the glazing.
function saloon(){
 return paint(1024,192,(c,w,h)=>{
   const grad=c.createLinearGradient(0,0,0,h)
   grad.addColorStop(0,'#ffefd0');grad.addColorStop(.54,'#8c9b99');grad.addColorStop(1,'#1a2a3a')
   c.fillStyle=grad;c.fillRect(0,0,w,h)
   for(let k=0;k<11;k++){
     const x=17+k*97,y=58+24*Math.sin(4.2*k)
     c.fillStyle='#192836';c.fillRect(x,41,78,107)
     c.fillStyle='#567482';c.fillRect(x+7,48,64,87)
     c.fillStyle='#ffe9b8';c.fillRect(x+13,8,70,17)
     disc(c,x+32,y+15,16,'#2a3946')
     c.fillStyle=['#3e4654','#76574d','#313641'][k%3]
     c.beginPath();c.ellipse(x+32,y+85,29,59,.08,0,2*pi);c.fill()
     c.fillStyle='#f89031';c.fillRect(x-5,9,6,h)
     c.fillStyle='#21333e';c.fillRect(x-13,0,10,h)
   }
   c.transform(1,0,-.4,1,0,0)
   for(let j=0;j<10;j++){
     c.fillStyle='#c2eff528';c.fillRect(j*164,0,41,h);c.fillRect(j*164+53,0,13,h)
   }
 })
}
function train(stage){
 const carriage=group(),orange=0xf37829,blue=0x194c7f
 const shell=0xf6f4e9
 box(carriage,0,1.906,0,2.88,2.95,16.36,shell)
 box(carriage,0,.536,0,2.909,.388,16.4,blue)
 box(carriage,0,3.288,0,2.935,.106,16.414,orange)
 box(carriage,0,3.5,0,2.517,.293,16.28,chrome)
 box(carriage,0,1.851,-8.248,2.202,2.716,.28,ink)
 for(const s of both){
   const x=s*1.453
   box(carriage,x,2.03,0,.032,1.542,15.929,ink)
   box(carriage,x,1.186,0,.041,.118,16.063,orange)
   box(carriage,x,3.047,0,.033,.339,16.049,shell)
   box(carriage,0,3.746,s*4.7,1.758,.316,3.49,0x707d83)
   box(carriage,0,.319,s*5.97,1.923,.362,2.258,ink)
   for(const k of both){
     const z=k*4.727
     box(carriage,x,1.751,z,.099,2.731,2.24,orange)
     box(carriage,s*1.51,1.751,z,.027,2.722,.052,ink)
     for(const a of both){
       box(carriage,s*1.51,2.025,z+.564*a,.032,1.339,.719,ink)
       box(carriage,s*1.532,2.055,z+.564*a,.021,1.158,.59,0x465b68)
       cyl(carriage,s*.736,.35,k*5.97+.672*a,.728,.203,.728,ink).rotation.z=pi/2
     }
     box(carriage,s*1.485,1.782,k*6.529,.026,1.118,.072,chrome)
   }
   box(carriage,0,1.702,s*8.204,2.855,2.411,.069,0xf4be22)
   box(carriage,0,2.291,s*8.258,2.741,1.352,.083,ink)
   box(carriage,0,2.252,s*8.307,2.546,.917,.076,0x34495f)
   box(carriage,0,2.789,s*8.317,1.441,.134,.042,orange)
   for(const a of both)box(carriage,a*.94,.921,s*8.302,.482,.161,.133,ivory)
 }
 const body=copies(stage,carriage,4)
 const windows=new T.InstancedMesh(new T.PlaneGeometry(15.49,1.296),new T.MeshBasicMaterial({map:saloon()}),8)
 windows.frustumCulled=false;windows.instanceMatrix.setUsage(T.DynamicDrawUsage);stage.add(windows)
 const matrix=new T.Matrix4()
 return t=>{
   const head=(t*9.8+113)%267-110
   body.visible=windows.visible=head<120&&head>-68
   if(!body.visible)return
   for(let i=0;i<4;i++){
     const z=head-i*16.95
     matrix.makeTranslation(-27.83,3.39,z)
     body.setMatrixAt(i,matrix)
     for(let k=0;k<2;k++){
       const s=2*k-1
       matrix.makeRotationY(s*pi/2).setPosition(-27.83+s*1.479,5.421,z)
       windows.setMatrixAt(2*i+k,matrix)
     }
   }
   body.instanceMatrix.needsUpdate=windows.instanceMatrix.needsUpdate=true
 }
}

function westfield(stage,root){
 parkingGuides(stage,root)
 viaduct(root)
 return train(stage)
}

export function boroughLife(stage,index){
 const build=[estate,square,park,westfield][index-4]
 if(!build)return
 const root=at(stage,0,0,0)
 const move=build(stage,root)
 batch(root,true)
 move(0)
 return move
}
