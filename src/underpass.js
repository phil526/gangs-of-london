// Monument. The masonry, signs and lighting share a single atlas. The train
// uses the same UVs, but moves independently of the viaduct.
import * as T from 'three'
import {block,halfStreet} from './boulevard.js'
import {streetRandom} from './street-props.js'

const {PI,abs}=Math
const white=0xffffff,iron=0x20515c,steel=0x64818e,navy=0x142132,black=0x0b1221
const gold=0xfdb957,amber=0xffb146,ice=0xbdeaff
const TILES=1,ROOF=2,IRON=3,HAZARD=4,NAME=5,BRIDGE=6,CITY=7,LIMIT=8,
 PASS=9,STOP=10,PHONE=11,VENT=12,WINDOW=13,DOOR=14,EXIT=15
function atlas(){
 const rand=streetRandom(1666),canvas=document.createElement('canvas')
 canvas.width=2048;canvas.height=1536
 const c=canvas.getContext('2d')
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const disc=(x,y,r,col)=>{
   c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
 }
 const line=(x,y,X,Y,w,col)=>{
   c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 const label=(t,x,y,size,w,col,font='B')=>{
   c.fillStyle=col;c.font=size+'px '+font+',sans-serif';c.textAlign='center';c.fillText(t,x,y,w)
 }
 function cell(id,fn){
   c.save();c.translate(id%4*512,Math.floor(id/4)*384)
   c.beginPath();c.rect(0,0,512,384);c.clip();fn();c.restore()
 }
 function dirt(n){
   for(let i=0;i<n;i++)rect(rand()*512,rand()*384,rand()*3,rand()*5,i%3?'#090d1d33':'#f3e2cc1f')
 }
 function pool(x,y,rx,ry,col){
   c.save();c.translate(x,y);c.scale(rx,ry)
   const g=c.createRadialGradient(0,0,0,0,0,1)
   g.addColorStop(0,col);g.addColorStop(1,'#ffb44d00')
   rect(-1,-1,2,2,g);c.restore()
 }
 cell(0,()=>rect(0,0,512,384,'#fff'))
 cell(TILES,()=>{
   // Dark plinth and two courses of black glaze on the ochre tiles.
   rect(0,0,512,384,'#2d241f')
   for(let i=0;i<24;i++)for(let j=-1;j<16;j++){
     const x=(j+(i%2)*.5)*32,y=i*16
     const dark=i<5||i===7||i===14||i===15||i>20
     const col=dark?'#17202b':i<14?'#c79552':'#dbc9a3'
     rect(x+.5,y+1,31,15,col)
     rect(x+1,y+1,30,1.1,dark?'#495468':'#ffebaf')
     rect(x+1,y+2,30,14,'rgba(2,13,28,'+rand()*.19+')')
   }
   const edge=c.createLinearGradient(0,0,0,384)
   for(const [a,col] of [[0,'#00030bfc'],[.21,'#19132410'],[.49,'#36251835'],[1,'#0b1735cc']])edge.addColorStop(a,col)
   rect(0,0,512,384,edge)
   const rib=c.createLinearGradient(0,0,512,0)
   for(const [a,col] of [[0,'#060d1bd8'],[.2,'#1d152037'],[.5,'#17142800'],[.8,'#1d152037'],[1,'#060d1bd8']])rib.addColorStop(a,col)
   rect(0,0,512,384,rib)
   pool(256,94,232,244,'#ffba53c9')
   for(let i=0;i<95;i++)rect(rand()*512,65,rand()*6,rand()*210,'#4726060e')
   dirt(8500)
 })
 cell(ROOF,()=>{
   rect(0,0,512,384,'#1c2430')
   for(let i=0;i<8;i++){
     rect(i*64+2,0,61,384,'#444957')
     rect(i*64+2,0,2,384,'#697383')
     for(const y of [38,346])disc(i*64+32,y,4,'#262c39')
   }
   const g=c.createLinearGradient(0,0,0,384)
   for(const [a,col] of [[0,'#0b0e19fe'],[.25,'#0f121f77'],[.75,'#0f121f77'],[1,'#0b0e19fe']])g.addColorStop(a,col)
   rect(0,0,512,384,g)
   pool(256,192,110,206,'#ffeec2bc');dirt(12000)
 })
 cell(IRON,()=>{
   rect(0,0,512,384,'#24515a')
   for(const y of [7,335]){
     rect(0,y,512,46,'#173a46')
     rect(0,y,512,6,'#5b7a7e')
     for(let i=0;i<9;i++){
       disc(28+i*57,y+26,10,'#0d2635');disc(28+i*57,y+21,8,'#6d8c89')
     }
   }
   for(let i=0;i<100;i++)rect(rand()*512,51,rand()*9,rand()*205,'#130c2415')
   dirt(10000)
 })
 cell(HAZARD,()=>{
   rect(0,0,512,384,'#ffbd27')
   for(let i=-1;i<6;i++)line(i*128-80,398,i*128+36,-14,60,'#101421')
   dirt(8800)
 })
 cell(NAME,()=>{
   rect(0,0,512,384,'#ebc076');rect(4,13,504,358,'#11212d')
   rect(8,24,496,336,'#af905a');rect(10,30,492,324,'#122b36')
   c.save();c.scale(1,5.1)
   label('MONUMENT  UNDERPASS',256,58,57,473,'#ffecbc','D')
   c.restore()
 })
 for(const [id,place] of [[BRIDGE,'London Bridge'],[CITY,'The City']])cell(id,()=>{
   rect(0,0,512,384,'#faffef');rect(8,13,496,358,'#00604c')
   c.save();c.scale(1,2.9)
   label(place,248,55,57,446,'#fff')
   label('A3',245,108,51,132,'#ffdb50')
   for(const x of [66,444]){
     line(x,108,x,75,10,'#fff')
     for(const s of [-1,1])line(x-3*s,75,x+17*s,90,9,'#fff')
   }
   c.restore()
 })
 cell(LIMIT,()=>{
   c.scale(4/3,1)
   disc(192,192,187,'#f72233');disc(192,192,150,'#fff')
   label('40',192,259,196,260,'#0f121a')
 })
 for(const id of [PASS,STOP])cell(id,()=>{
   rect(0,0,512,384,'#030912')
   for(let i=0;i<25;i++)for(let j=0;j<19;j++)disc(i*20+16,j*20+12,7,'#192435')
   for(const s of [-1,1]){
     if(id===PASS){
       line(256,49,256,300,47,'#52ff99')
       line(256-s*13,317,256+s*153,168,48,'#52ff99')
     }else line(256+s*130,63,256-s*130,321,55,'#ff2428')
   }
 })
 cell(PHONE,()=>{
   rect(0,0,512,384,'#f35321')
   rect(20,22,472,129,'#f5efdf')
   label('S O S',256,128,121,416,'#182232','D')
   rect(78,181,356,170,'#263039')
   for(let j=0;j<6;j++)rect(116,200+j*22,134,8,'#65879a')
   disc(349,265,50,'#eadabb');disc(349,265,37,'#ea351a')
 })
 cell(VENT,()=>{
   rect(0,0,512,384,'#121824')
   for(let i=0;i<14;i++){
     rect(12,14+i*26,488,17,'#293745')
     rect(12,14+i*26,488,3,'#697c84')
   }
 })
 cell(WINDOW,()=>{
   const glow=c.createLinearGradient(0,0,0,384)
   glow.addColorStop(0,'#fafdeb');glow.addColorStop(1,'#e0a969')
   rect(0,0,512,384,glow)
   for(let i=0;i<3;i++)rect(i*208+37,108,139,178,'#627179')
   for(const x of [65,185,402]){
     disc(x,235,37,'#303448');disc(x,351,85,'#303448')
   }
   for(const x of [62,329])rect(x,0,5,384,'#ffcc60')
   rect(0,0,512,38,'#ffffec');rect(0,296,512,88,'#424357')
   rect(0,61,512,13,'#74727b');rect(248,0,16,384,'#13243a')
 })
 cell(DOOR,()=>{
   rect(0,0,512,384,'#db1c31');rect(248,0,16,384,'#301629')
   for(const x of [40,294]){
     rect(x,56,174,144,'#401726');rect(x+11,61,152,133,'#fee6ae')
     rect(x+11,96,152,68,'#586474');rect(x+58,163,105,32,'#2b3446')
     rect(x+64,61,14,133,'#ffd17c')
   }
 })
 cell(EXIT,()=>{
   rect(0,0,512,384,'#f7fef5');rect(10,21,492,342,'#007151')
   c.scale(1,2.35)
   label('Way out',195,111,92,306,'#fff')
   line(380,82,468,82,18,'#fff')
   for(const s of [-1,1])line(466,82-s*6,423,82+s*38,17,'#fff')
 })
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}

function lining({flat,box,quad,panel,rod}){
 // Thirteen six-metre bays. The road shader uses the same lamp positions.
 for(let i=-6;i<=6;i++){
   const z=i*6
   for(const s of [-1,1]){
     const a=-s*PI/2
     panel(s*14.31,3.35,z,6,6.4,a,white,TILES)
     flat(s*12.64,6.54,z,3.3,6,0x665649,ROOF)
     for(const x of [2.75,8.25]){
       const col=x<5?ice:amber
       flat(s*x,6.54,z,5.5,6,col,ROOF)
       box(s*x,6.39,z,.63,.29,4.96,navy)
       flat(s*x,6.23,z,.61,4.95,steel)
       for(const j of [-1,1]){
         flat(s*x+j*.131,6.22,z,.17,4.66,col,0,3)
         panel(s*x+j*.316,6.283,z,4.72,.068,a,col,0,1.8)
       }
     }
     // Sconce, enamel skirting, emergency intercom and louvred air returns.
     box(s*14.127,4.86,z,.335,.358,3.48,navy)
     panel(s*13.95,4.84,z,3.2,.174,a,amber,0,2.8)
     flat(s*14.08,4.67,z,.28,3.14,amber,0,2.3)
     if(i%3===0){
       box(s*14.15,1.53,z,.25,.998,.78,black)
       panel(s*14.015,1.53,z,.725,.935,a,white,PHONE)
       // On each wall the right arrow points towards a different portal.
       if(s*i>=0){
         box(s*14.18,3.39,z,.18,.699,2.23,navy)
         panel(s*14.076,3.39,z,2.15,.629,a,white,EXIT,1.3)
       }
     }else{
       panel(s*14.29,3.82,z,2.6,.54,a,white,VENT)
     }
   }
 }
 for(const s of [-1,1]){
   box(s*14.165,.34,0,.345,.39,78,navy)
   panel(s*13.98,.49,0,77.99,.036,-s*PI/2,gold,0,1.24)
   for(const y of [.79,.92,5.54])rod([s*14.14,y,-39],[s*14.14,y,39],.05,y<1?steel:gold)
   for(const x of [5.37,5.63,10.99]){
     rod([s*x,6.285,-39],[s*x,6.285,39],.082,x>10?gold:steel)
   }
 }
 for(let i=0;i<=13;i++){
   const z=i*6-39
   box(0,6.32,z,28.48,.427,.23,navy)
   box(0,6.09,z,28.48,.085,.444,iron)
   flat(0,6.045,z,28.48,.445,0x0e1722)
   for(const s of [-1,1]){
     box(s*14.14,3.13,z,.36,5.98,.443,iron)
     panel(s*13.95,2.89,z,.207,5.16,-s*PI/2,navy)
     for(const y of [.88,1.22,2.84])panel(s*13.94,y,z,.24,.186,-s*PI/2,gold,0,1.6)
     // The tapered haunches stay above the carriageway's clear headroom.
     const pt=(x,y,d)=>[s*x,y,z+d]
     for(const j of [-.176,.176])quad(pt(10.85,6.06,j),pt(14,5.76,j),pt(14,6.32,j),pt(10.85,6.32,j),iron)
     quad(pt(10.85,6.06,-.2),pt(14,5.76,-.2),pt(14,5.76,.2),pt(10.85,6.06,.2),steel)
   }
 }
}

function portal({box,panel,flat,rod,quad},s){
 const a=s>0?0:PI
 const sign=(x,y,d,w,h,id,col=white,light=1)=>panel(s*x,y,s*d,w,h,a,col,id,light)
 // Riveted plate girders carry the track over the road. A short return on
 // each side masks the train as it heads into the next block.
 box(0,7.19,s*38.55,29.85,2.23,.92,iron)
 for(let i=-5;i<=5;i++){
   sign(i*2.58,7.21,39.02,2.58,2.12,IRON)
   box(s*(i*2.58+1.29),7.29,s*39.08,.11,2.05,.165,steel)
   sign(i*2.58,5.985,39.23,2.58,.263,HAZARD)
 }
 for(const y of [6.14,8.3]){
   box(0,y,s*38.94,30,.184,.55,navy)
   sign(0,y+.041,39.232,29.95,.047,0,gold)
 }
 flat(0,5.847,s*38.96,28.3,.55,navy)
 box(0,7.38,s*39.21,11.74,1.76,.28,navy)
 sign(0,7.38,39.36,11.52,1.59,NAME)
 box(-s*9.16,7.38,s*39.22,5.68,1.76,.27,black)
 sign(-9.16,7.38,39.37,5.56,1.61,s>0?CITY:BRIDGE,white,1.18)
 sign(9.14,7.38,39.37,1.63,1.63,LIMIT)
 for(const j of [-1,1]){
   box(j*14.272,3,s*38.72,.68,6,.91,iron)
   sign(j*14.27,3,39.2,.46,5.62,0,black)
   for(let k=0;k<9;k++){
     const y=.23+k*.61
     const p=(x,h)=>[j*(14.27+x),y+h,s*39.23]
     quad(p(-.23,0),p(.23,.37),p(.23,.655),p(-.23,.285),gold)
   }
   box(j*15.56,9.74,s*36.57,3.12,7.86,4.96,iron)
   for(let k=0;k<3;k++)sign(j*15.56,7.12+2.6*k,39.064,3.11,2.6,IRON)
   for(const y of [5.92,8.34,12.86,13.69]){
     box(j*15.56,y,s*36.58,3.35,.22,5.16,navy)
     sign(j*15.56,y+.04,39.174,3.36,.059,0,gold)
   }
   sign(j*15.56,10.7,39.09,2.33,2.84,VENT)
   for(const x of [14.29,16.81]){
     box(x*j,10.68,s*39.164,.17,4.14,.192,navy)
     sign(x*j,10.68,39.27,.09,3.88,0,amber,2.1)
   }
   for(const x of [2.75,8.25]){
     box(s*j*x,6.1,s*39.41,1.07,.796,.39,black)
     sign(j*x,6.1,39.615,.98,.722,j===1?STOP:PASS,white,2.14)
   }
 }
 for(const y of [8.72,9.17])rod([-14.17,y,s*38.73],[14.17,y,s*38.73],.045,steel)
 for(let i=-6;i<=6;i++)box(i*2.15,8.796,s*38.73,.086,.943,.089,steel)
 // The track and lines remain visible above the parapet between services.
 for(const x of [-12.8,0,12.8]){
   box(x,11.49,s*32.8,.149,6.45,.16,steel)
   box(x,13.99,s*32.8,.34,.22,.25,navy)
 }
 for(const y of [13.97,14.58])rod([-14.1,y,s*32.8],[14.1,y,s*32.8],.041,navy)
 box(0,8.24,s*35.2,28.6,.28,6.98,navy)
 for(const z of [35.23,36.77])box(0,8.48,s*z,28.6,.21,.15,steel)
}

function train(){
 const b=block(),{box,panel,quad}=b
 for(let i=-2;i<=2;i++){
   const x=i*14
   box(x,9.15,0,13.36,.91,2.54,black)
   box(x,10.686,0,13.67,2.62,2.905,0xe6edf7)
   box(x,12.164,0,13.52,.31,2.5,steel)
   if(i<2)box(x+7,10.69,0,.43,2.78,2.56,black)
   for(const s of [-1,1]){
     const face=(dx,y,z,w,h,col,id,light)=>panel(x+s*dx,y,s*z,w,h,s>0?0:PI,col,id,light)
     quad([x-6.825,11.98,s*1.456],[x+6.825,11.98,s*1.456],[x+6.76,12.32,s*1.237],[x-6.76,12.32,s*1.237],0x79909a)
     face(0,11.92,1.462,13.65,.087,0xff9237)
     face(0,9.58,1.462,13.65,.43,0x184488)
     face(0,11.073,1.46,13.64,1.286,0x152033)
     face(0,9.872,1.468,13.64,.054,0xf32336)
     for(const offset of [-3.65,3.65])face(offset,10.823,1.49,1.43,2.32,white,DOOR,1.23)
     for(const dx of [-5.53,-1.39,1.39,5.53]){
       face(dx,11.075,1.476,abs(dx)>4?1.87:2.45,1.04,white,WINDOW,(i+dx)%2>1?1.16:1.74)
     }
   }
 }
 for(const j of [-1,1]){
   box(j*34.76,10.62,0,.415,2.64,2.89,0xd31a31)
   panel(j*34.98,11.136,0,2.64,1.47,j*PI/2,navy)
   panel(j*34.98,9.832,0,2.67,.864,j*PI/2,gold)
   for(const s of [-1,1])panel(j*34.99,9.86,s*.96,.372,.243,j*PI/2,white,0,2)
 }
 return b.finish().geometry
}

export function underpass(scene,lamps){
 const root=new T.Group()
 root.name='Monument Underpass'
 root.position.set(400,0,350);scene.add(root)
 const street=block()
 halfStreet(street,false,false)
 const pavement=street.finish().geometry
 for(const yaw of [0,PI]){
   const mesh=new T.Mesh(pavement,lamps.streetMaterial)
   mesh.rotation.y=yaw;root.add(mesh)
 }
 const shell=block()
 lining(shell)
 portal(shell,-1);portal(shell,1)
 const material=new T.MeshBasicMaterial({map:atlas(),vertexColors:true,alphaTest:.4,side:T.DoubleSide})
 root.add(new T.Mesh(shell.finish().geometry,material))
 const coach=material.clone()
 // Keep both ends behind the wing walls without enabling clipping planes
 // across the whole scene or touching the geometry every frame.
 coach.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float offset=modelMatrix[3].x-400.;
     transformed.x=clamp(transformed.x+offset,-15.,15.)-offset;
   `)
 }
 const coaches=train()
 const trains=[-1,1].map(s=>{
   const m=new T.Mesh(coaches,coach)
   m.position.z=s*36;root.add(m);return m
 })
 return (time,cam)=>{
   root.visible=root.position.distanceToSquared(cam.position)<((scene.fog?.far??243)+44)**2
   if(!root.visible)return
   // One 70 m train at each end. The street sound uses the same 16 s cycle.
   for(let i=0;i<2;i++){
     const m=trains[i],x=12*((time+8-8*i)%16-8)
     m.position.x=i?-x:x
     m.visible=abs(x)<50
   }
 }
}
