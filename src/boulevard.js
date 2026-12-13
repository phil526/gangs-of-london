// Street details share an atlas and a handful of reusable, spatially culled
// blocks. Geometry is always built along the west kerb, then rotated in pairs.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {streetRandom as random,streetLayout,kerb,oppositeKerb} from './street-props.js'
const {PI,sin,cos}=Math
const WHITE=0,STONE=1,LEAVES=2,MARK=3,PHONE=4,RAIL=5,FLAG=6,TUBE=7,AD=8,
 TIMETABLE=9,BUS=10,DRAIN=11,TACTILE=12,CROSS=13,LIMIT=14,SLATS=15
function streetAtlas(){
 const rand=random(192),canvas=document.createElement('canvas')
 canvas.width=canvas.height=2048
 const c=canvas.getContext('2d')
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const disc=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 const stroke=(x,y,a,b,w,col)=>{
   c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 const label=(txt,y,size,col,font='D')=>{
   c.fillStyle=col;c.textAlign='center';c.font=size+'px '+font+',sans-serif';c.fillText(txt,256,y,450)
 }
 function paint(index,fn){
   c.save();c.translate(512*(index%4),512*Math.floor(index/4))
   c.beginPath();c.rect(0,0,512,512);c.clip();fn();c.restore()
 }
 function speckle(n){
   for(let i=0;i<n;i++)rect(rand()*512,rand()*512,.3+rand()*3,rand()*2,i%2?'#00092730':'#dde5ff30')
 }
 paint(WHITE,()=>rect(0,0,512,512,'white'))
 paint(STONE,()=>{
   rect(0,0,512,512,'#333943')
   for(let i=0;i<6;i++)for(let j=-1;j<6;j++){
     const x=(j+(i%2)*.5)*128,y=i*512/6
     const tone=68+rand()*15
     rect(x+1,y+1,126,83,'rgb('+tone+','+(tone+8)+','+(tone+19)+')')
     rect(x+1,y+1,126,1.5,'#8493ac')
   }
   speckle(18000)
   // Wet patches break up the regular York stone flags.
   for(let i=0;i<70;i++){
     c.beginPath();c.ellipse(rand()*512,rand()*512,rand()*40,rand()*8,0,0,2*PI)
     c.fillStyle=i%3?'#1c283521':'#a4c7e21e';c.fill()
   }
 })
 paint(LEAVES,()=>{
   // A leaf cluster has an irregular edge and holes between the twigs.
   for(let i=0;i<43;i++){
     const a=rand()*2*PI,r=rand()**.57*171,x=256+r*sin(a),y=256+r*cos(a)
     stroke(256,292,x,y,4,'#4b4b47')
     const tone=120+rand()*72
     disc(x,y,rand()*19+14,'rgb('+tone+','+tone+','+tone+')')
     for(let j=0;j<90;j++){
       const u=rand()*PI*2,d=rand()**.55*58
       const light=Math.floor(58+rand()*114+i*1.8-cos(u)*45)
       c.fillStyle='rgb('+light+','+light+','+light+')'
       c.beginPath();c.ellipse(x+d*sin(u),y+d*cos(u),7+rand()*9,3+rand()*6,u,0,2*PI);c.fill()
     }
   }
 })
 paint(MARK,()=>{
   rect(0,0,512,512,'#c3cbd0')
   for(let i=0;i<3800;i++)rect(rand()*512,rand()*512,rand()*6,rand()*16,rand()<.4?'#66737b88':'#fbf7ee3a')
   for(let i=0;i<650;i++)c.clearRect(rand()*512,rand()*512,rand()*10,rand()*4)
 })
 paint(PHONE,()=>{
   rect(0,0,512,512,'#bd162a')
   rect(32,12,448,41,'#ffefbd');label('T E L E P H O N E',46,35,'#271b25','B')
   for(let i=0;i<8;i++)for(let j=0;j<3;j++){
     const w=[76,236,76][j],x=[48,138,388][j],y=76+i*50
     rect(x-5,y-2,w+9,48,'#891b29')
     rect(x,y,w,44,['#31425d','#4f435b','#433646'][(i+j)%3])
     rect(x+3,y,w,2,'#7c7e98')
     rect(x+14,y+1,8,42,'#fff6d357')
     if(i<3)rect(x+32,y+3,w-38,11,'#edd69666')
   }
 })
 paint(RAIL,()=>{
   for(let i=0;i<18;i++){
     rect(i*29,0,8,512,'#111c2b')
     rect(i*29,0,3,512,'#6d8697')
     rect(i*29,0,3,130,'#a5b2ad')
   }
   for(const y of [4,102,462])rect(0,y,512,20,'#273746')
 })
 paint(FLAG,()=>{
   rect(0,0,512,512,'#153e84')
   for(const s of [0,512])stroke(s,0,512-s,512,87,'#f5f3ed')
   for(const s of [0,512])stroke(s,0,512-s,512,32,'#b81e35')
   rect(200,0,112,512,'#faf6eb');rect(0,164,512,184,'#faf6eb')
   rect(223,0,66,512,'#bf1637');rect(0,199,512,114,'#bf1637')
   for(let j=0;j<512;j++){
     c.globalAlpha=.13+.11*cos(j*.03)
     rect(j,0,1,512,'#101124')
   }
 })
 paint(TUBE,()=>{
   c.beginPath();c.arc(256,256,198,0,2*PI);c.strokeStyle='#ff273c';c.lineWidth=75;c.stroke()
   rect(0,190,512,132,'#153fb6')
   label('UNDERGROUND',284,78,'#fffae0','B')
 })
 paint(AD,()=>{
   const g=c.createLinearGradient(0,0,460,490)
   g.addColorStop(0,'#180542');g.addColorStop(.52,'#661793');g.addColorStop(1,'#e62664')
   rect(0,0,512,512,g)
   for(let i=0;i<14;i++){
     c.strokeStyle='#fd93eb';c.lineWidth=3;c.beginPath()
     c.ellipse(255,192,113+i*7,106-i*3,i*.13,0,PI*2);c.stroke()
   }
   label('SOHO',240,154,'#fffa9e')
   label('AFTER DARK',401,88,'#fff')
   label('T H E   N I G H T   L I N E',467,31,'#fcdfed','B')
 })
 paint(TIMETABLE,()=>{
   rect(0,0,512,512,'#cdd7d8');rect(0,0,512,99,'#bd1730')
   label('West End',73,64,'#fff','B')
   for(let i=0;i<12;i++){
     rect(34,122+29*i,52,21,'#27385c')
     for(let j=0;j<7;j++)rect(107+55*j,130+i*29,15+rand()*33,9,'#57768a')
   }
 })
 paint(BUS,()=>{
   rect(0,0,512,512,'#f3ebde');disc(256,172,149,'#e01828');disc(256,172,98,'#fff')
   rect(57,134,398,76,'#de1a28');label('BUS STOP',196,59,'#fff','B')
   rect(0,350,512,162,'#13243d');label(' 12   38   N19 ',472,117,'#fff','B')
 })
 paint(DRAIN,()=>{
   rect(0,0,512,512,'#4a5264');rect(18,18,476,476,'#262d39')
   for(let i=0;i<9;i++)for(let j=0;j<2;j++){
     rect(36+j*230,40+50*i,210,31,'#090d15')
     rect(36+j*230,70+50*i,210,4,'#697180')
   }
   speckle(5200)
 })
 paint(TACTILE,()=>{
   rect(0,0,512,512,'#a88462')
   for(let i=0;i<10;i++)for(let j=0;j<10;j++){
     disc(25+i*51,25+j*51,18,'#695244');disc(25+i*51,22+j*51,16,'#d4b284')
   }
 })
 paint(CROSS,()=>{
   rect(0,0,512,512,'#182232');rect(22,0,468,512,'#384451')
   for(let i=0;i<3;i++){
     disc(256,92+i*164,79,'#08111a')
     disc(256,92+i*164,62,i===2?'#63ffbe':'#261f2e')
   }
 })
 paint(LIMIT,()=>{
   disc(256,256,247,'#e32432');disc(256,256,196,'#fff7d5')
   label('20',338,264,'#1e1c26','B')
 })
 paint(SLATS,()=>{
   rect(0,0,512,512,'#533722')
   for(let i=0;i<5;i++){
     rect(0,102*i,512,88,'#995934');rect(0,102*i,512,9,'#c69157')
     for(let j=0;j<50;j++)rect(rand()*512,102*i+rand()*82,rand()*155,rand()*3,'#ffce8c36')
   }
 })
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}

// Bake soft sky fill and lamplight into the vertex colours. Static props share
// one unlit material so each street segment costs a single draw in both views.
export function block(){
 const positions=[],uv=[],colour=[],indices=[],lights=[]
 const tint=new T.Color()
 function quad(a,b,c,d,col,art=WHITE,light=1,shade=1){
   const i=positions.length/3
   positions.push(...a,...b,...c,...d)
   const u=(art%4)*.25,v=1-Math.floor(art/4)*.25,m=art===WHITE?.124:.002
   uv.push(u+m,v-.25+m,u+.25-m,v-.25+m,u+.25-m,v-m,u+m,v-m)
   tint.set(col).multiplyScalar(light)
   for(let j=0;j<4;j++){
     const k=j<2?shade:1
     colour.push(k*tint.r,k*tint.g,k*tint.b)
   }
   indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 const flat=(x,y,z,w,d,col,art=WHITE,light=1)=>quad(
   [x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],col,art,light)
 function panel(x,y,z,w,h,a,col,art=WHITE,light=1,shade=1){
   const dx=cos(a)*w/2,dz=-sin(a)*w/2
   quad([x-dx,y-h/2,z-dz],[x+dx,y-h/2,z+dz],[x+dx,y+h/2,z+dz],[x-dx,y+h/2,z-dz],col,art,light,shade)
 }
 function box(x,y,z,w,h,d,col,art=WHITE){
   flat(x,y+h/2,z,w,d,col)
   panel(x,y,z+d/2,w,h,0,col,art,.83,.64)
   panel(x,y,z-d/2,w,h,PI,col,art,.72,.61)
   panel(x+w/2,y,z,d,h,PI/2,col,art,.97,.78)
   panel(x-w/2,y,z,d,h,-PI/2,col,art,.52,.67)
 }
 function rod(a,b,r,col,tip=r,sides=7){
   const u=new T.Vector3(...a),v=new T.Vector3(...b),axis=v.clone().sub(u).normalize()
   const right=new T.Vector3(Math.abs(axis.x)>.95?0:1,0,Math.abs(axis.x)>.95?1:0).cross(axis).normalize()
   const up=axis.clone().cross(right)
   let last,top
   for(let i=0;i<=sides;i++){
     const t=2*PI*i/sides,dir=up.clone().multiplyScalar(cos(t)).addScaledVector(right,sin(t))
     const p=u.clone().addScaledVector(dir,r).toArray(),q=v.clone().addScaledVector(dir,tip).toArray()
     if(i)quad(last,p,q,top,col,WHITE,.82+.43*dir.x+.07*dir.z,.77)
     last=p;top=q
   }
 }
 const post=(x,z,y,h,r,col,tip=r)=>rod([x,y,z],[x,y+h,z],r,col,tip)
 // Keep the flag inside the usual street batch. The top row runs along
 // the brass pole and the remaining rows can bend independently in the wind.
 function unionJack(z){
   const x=-14.31,cols=10,rows=5
   rod([x,4.72,z],[x+2.84,6.27,z],.045,brass)
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
     const u=i/cols,v=j/rows,k=positions.length/3,light=1.14-.31*v
     positions.push(x+.24+2.54*u,4.85+1.39*u-1.84*v,z)
     uv.push(.502+.246*u,.748-.246*v)
     colour.push(light,light,light)
     if(i&&j)indices.push(k-1,k,k-cols-1,k-1,k-cols-1,k-cols-2)
   }
 }
 function finish(){
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geometry.setAttribute('color',new T.Float32BufferAttribute(colour,3))
   geometry.setIndex(indices)
   return {geometry,lights}
 }
 return {quad,flat,panel,box,rod,post,unionJack,lights,finish}
}
const metal=0x344556,black=0x172332,brass=0xb38952,silver=0x93a3ac,red=0xe41e3d
function lamp(b,x,z,accent,far){
 const {post,box,flat,panel,rod}=b
 // Past the next junction the base trim is subpixel. Keep the same
 // silhouette and bright light strip on a pair of crossed planes.
 if(far){
   for(const a of [0,PI/2])panel(x,3.09,z,.19,5.94,a,metal)
   panel(x+.044,3.64,z+.012,.063,3.72,0,accent,WHITE,1.7)
   b.quad([x-.096,5.99,z],[x+.096,5.99,z],[x+.76,6.73,z],[x+.53,6.73,z],metal)
   panel(x+1.4,6.72,z,1.79,.19,0,black)
   panel(x+1.87,6.66,z+.017,1.01,.092,0,0xffedc8,WHITE,1.8)
   return
 }
 post(x,z,.15,.16,.29,black)
 post(x,z,.31,1.13,.19,metal,.154)
 post(x,z,1.44,.15,.18,brass)
 post(x,z,1.59,4.48,.099,metal,.078)
 for(const y of [.35,1.22,1.64,5.54,5.94])post(x,z,y,.045,y<1.5?.2:.12,brass)
 box(x+.163,1.05,z,.03,.31,.081,0xffb445)
 for(const s of [-1,1])panel(x+.022,3.64,z+s*.101,.063,3.72,0,accent,WHITE,2.35)
 rod([x,5.95,z],[x+.68,6.7,z],.12,metal,.085)
 rod([x,5.44,z],[x+.84,6.69,z],.037,brass)
 rod([x+.63,6.67,z],[x+1.69,6.72,z],.1,metal,.08)
 box(x+1.87,6.75,z,1.1,.186,.47,black)
 flat(x+1.87,6.65,z,.98,.38,0xffebcf,WHITE,3.5)
 for(const s of [-1,1])panel(x+1.87,6.675,z+s*.237,.97,.056,0,0xffedc8,WHITE,2.9)
 b.lights.push([x+1.87,6.57,z])
}
function railing(b,x,z,length){
 b.panel(x,.69,z,length,.86,PI/2,0xffffff,RAIL)
 b.box(x,1.106,z,.08,.075,length,metal)
 b.panel(x+.044,1.109,z,length,.03,PI/2,0x7ce6e8,WHITE,1.4)
 for(const s of [-1,0,1]){
   const v=z+s*length/2
   b.box(x,.604,v,.1,.99,.1,metal)
   b.box(x,1.12,v,.105,.067,.105,brass)
   b.box(x+.048,1.01,v,.022,.084,.085,0xfadb97)
 }
}
function tree(b,rand,x,z,pink){
 const {rod,box,flat,quad}=b
 const size=.78+rand()*.25
 box(x,.366,z,1.51,.422,2.37,0x23313c)
 box(x,.554,z,1.58,.086,2.44,0x526670)
 flat(x,.603,z,1.38,2.26,0x173934)
 box(x+.764,.326,z,.017,.028,2.28,0x65d5d5)
 const bark=pink?0x724338:0x594337
 rod([x,.59,z],[x,3.65*size,z+.08],.21,bark,.105)
 const foliage=pink?[0xff8b9d,0xef5279,0xed7394,0xffadbf]:[0x2da16d,0x34aa93,0x66bd7d,0x7fc25c]
 for(let i=0;i<11;i++){
   const a=i*2.4+z,r=(i<7?2.19:.96)*size
   const tx=x+sin(a)*r*.76,ty=(i<7?4.3+rand()*1.33:5.65+rand())*size,tz=z+cos(a)*r
   if(i<7){
     const bend=[x+(tx-x)*.81,ty*.71,z+(tz-z)*.77]
     rod([x,(2.2+rand()*.9)*size,z],bend,.113,bark,.071,5)
     rod(bend,[tx,ty,tz],.081,bark,.035,4)
   }
   const leaf=foliage[Math.floor(rand()*foliage.length)]
   // Interlocking inclined boughs retain volume overhead and from the side.
   for(let j=0;j<4;j++){
     const q=a+j*PI/4,h=size*(1.44+rand()*.67),c=h*cos(q),s=h*sin(q)
     const y=ty-(.62+rand()*.3)*h
     quad([tx-c+s*.4,y,tz+s+c*.4],[tx+c+s*.4,y,tz-s+c*.4],
       [tx+c-s*.5,y+h*1.55,tz-s-c*.5],[tx-c-s*.5,y+h*1.55,tz+s-c*.5],
       leaf,LEAVES,i<7?1:1.37,.38)
     if(i<7)b.panel(tx+cos(q)*.97,ty-1.07+rand()*.56,tz+sin(q)*.84,1.53,1.89,q,leaf,LEAVES,.98,.38)
   }
 }
 for(let j=-2;j<=2;j++)b.panel(x+.43,.83,z+j*.38,.69,.57,PI/2,0x60a878,LEAVES,.62)
}
function phone(b,x,z){
 b.box(x,.23,z,1.18,.16,1.18,black)
 b.box(x,1.325,z,1.09,2.08,1.09,0xff6356)
 for(let j=0;j<4;j++){
   const a=j*PI*.5
   b.panel(x+.55*sin(a),1.33,z+.55*cos(a),1.055,2.02,a,0xffffff,PHONE,1.26,.59)
 }
 b.box(x,2.39,z,1.22,.097,1.22,red)
 b.box(x,2.49,z,1.13,.12,1.13,0xcc1430)
 b.box(x,2.578,z,.92,.08,.92,red)
 b.box(x,2.636,z,.64,.046,.64,red)
 b.box(x+.58,1.28,z+.41,.052,.3,.048,brass)
 b.panel(x+.578,2.48,z,.19,.085,PI/2,0xffdb86)
}
function bench(b,x,z){
 for(const s of [-1,1]){
   b.box(x-.22,.63,z+s*.76,.075,.91,.099,black)
   b.box(x+.2,.365,z+s*.76,.068,.43,.099,black)
 }
 b.flat(x,.61,z,.55,1.87,0xecc785,SLATS)
 b.panel(x-.24,.932,z,1.87,.4,PI/2,0xffddcb,SLATS)
 b.post(x,z+1.61,.15,.89,.276,black)
 for(const y of [.35,.86,1.016])b.post(x,z+1.61,y,.034,.282,brass)
 b.flat(x,1.055,z+1.61,.4,.38,0x141b29)
}
function shelter(b,x,z){
 b.box(x,2.67,z,1.72,.128,4.71,red)
 b.flat(x,2.59,z,1.61,4.53,0xffefcd)
 b.box(x-.59,1.44,z,.076,2.45,4.36,0x2a3f55)
 b.panel(x-.53,1.55,z-1.24,1.1,1.1,PI/2,0xffffff,TIMETABLE)
 b.box(x-.28,.75,z,.52,.122,2.93,red)
 for(const s of [-1,1]){
   b.box(x-.28,.428,z+s,.09,.59,.14,black)
   b.box(x,1.43,z+s*2.1,1.39,2.37,.18,black)
   b.panel(x,1.43,z+s*2.199,1.27,2.18,s>0?0:PI,0xffffff,AD,1.56)
   b.panel(x,1.43,z+s*2,1.27,2.18,s>0?PI:0,0xffffff,AD,1.22)
 }
 b.post(x+.53,z+2.73,.15,3.33,.052,silver)
 b.panel(x+.53,3.02,z+2.73,.84,.94,0,0xffffff,BUS,1.25)
}
function tube(b,x,z){
 b.post(x,z,.15,3.25,.079,metal)
 b.post(x,z,.15,1.02,.14,black)
 for(const y of [1.17,3.26])b.post(x,z,y,.077,.122,brass)
 b.panel(x,4.14,z+.027,1.87,1.87,0,0xffffff,TUBE,1.61)
 b.panel(x,4.14,z-.027,1.87,1.87,PI,0xffffff,TUBE,1.61)
}

// The driver keeps left. UK edge markings and crossings repeat in the local
// direction of travel, so both sides of the road share the same geometry.
export function halfStreet(b,horizontal,far){
 const {flat,box,quad}=b
 const d=horizontal?35.5:39
 box(-12.76,.06,0,3.52,.16,d*2,0x495464)
 if(!far){
   const count=horizontal?18:20
   for(let i=0;i<count;i++){
     const z=d*(2*i+1-count)/count
     flat(-12.84,.15,z,3.36,d*2/count,0xffffff,STONE)
   }
   for(let i=0;i<52;i++){
     const z=-38.25+1.5*i
     flat(-11.11,.154,z,.222,1.467,i%4?0x82909d:0x9da4ac)
   }
   for(const s of [-1,1]){
     flat(-10.675,.017,s*7.36,.503,.73,0xffffff,DRAIN)
     for(let i=-1;i<=1;i++)flat(-11.61,.161,s*36.73+i,.87,1,0xffffff,TACTILE)
   }
 }
 const white=0xdadfed,yellow=0xffce46
 for(const x of [-10.18,-10.4])flat(x,.017,0,.11,69.5,yellow,MARK,1.2)
 for(let j=-4;j<=4;j++){
   flat(-5.5,.017,j*7.4,.173,3,white,MARK)
   flat(-.102,.017,j*7.4,.112,5.35,white,MARK)
 }
 for(let i=0;i<16;i++)flat(-10.2+i*1.36,.017,-36.85,.71,3.16,white,MARK,1.03)
 flat(-5.25,.017,-34.61,9.71,.36,white,MARK)
 if(far)return
 for(const x of [-2.75,-8.25]){
   flat(x,.017,-24.6,.23,4.39,white,MARK)
   for(const s of [-1,1]){
     const side=x+s*1.03
     quad([side,.017,-25.2],[side,.017,-25.9],[x,.017,-27.62],[x,.017,-26.72],white,MARK)
   }
 }
 // Reflective studs straddle the lane dividers.
 for(let j=-4;j<=4;j++)flat(-5.5,.019,j*7.4+2.15,.141,.114,0xfffaed)
}
function signal(b,x,z){
 b.post(x,z,.15,3.73,.062,metal)
 b.box(x,3.39,z,.44,1.22,.22,black)
 b.panel(x,3.39,z+.12,.44,1.21,-.097,0xffffff,CROSS,1.56)
}
function beacon(b,x,z){
 // Belisha beacon and banded post on the far pavement.
 for(let i=0;i<7;i++)b.post(x,z,.15+i*.349,.35,.059,i%2?0xafb9bc:black)
 b.post(x,z,2.56,.391,.181,0xffad27)
 b.flat(x,2.95,z,.28,.28,0xffb63e)
}
function speedLimit(b,x,z){
 b.post(x,z,.15,2.84,.049,silver)
 b.panel(x,2.82,z+.07,.73,.73,-.22,0xffffff,LIMIT)
}
const props={railing,signal,beacon,tube,bench,speedLimit,shelter,phone}
function furniture(b,kind,far){
 kerb(kind,(type,x,z,param,rand)=>{
   if(type==='lamp')lamp(b,x,z,kind%2?0x51dfdb:0x59becc,far)
   else if(type==='tree'){
     if(!far)tree(b,rand,x,z,param)
     else for(let i=0;i<3;i++){
       b.panel(-12,2.2,Math.sign(z)*19,.3,4.1,i*PI/3,0x614035)
       b.panel(-12,4.99,Math.sign(z)*19,6.18,5.39,i*PI/3,param?0xed819b:0x51aa79,LEAVES,.95,.43)
     }
   }else if(!far)props[type](b,x,z,param)
 })
 if(!far&&(kind%2===0||kind===1||kind===5))b.unionJack(kind===0?-22:kind===5?11:24)
}
function makeSegment(horizontal,index,far){
 const b=block()
 halfStreet(b,horizontal,far)
 furniture(b,index,far)
 const side=b.finish()
 const c=block()
 halfStreet(c,horizontal,far)
 furniture(c,oppositeKerb(index),far)
 const opposite=c.finish()
 opposite.geometry.rotateY(PI)
 // Only one shared material is needed across both carriageways.
 side.geometry=mergeGeometries([side.geometry,opposite.geometry])
 side.lights.push(...opposite.lights.map(([x,y,z])=>[-x,y,-z]))
 return side
}

function boxJunction(){
 const b=block()
 for(const s of [-1,1]){
   b.flat(s*9.9,.017,0,.113,19.8,0xf0c35a,MARK)
   b.flat(0,.017,s*9.9,19.8,.113,0xf0c35a,MARK)
   for(let i=-4;i<=4;i++){
     const offset=i*3.97,lo=Math.max(-9.87,-9.87-offset),hi=Math.min(9.87,9.87-offset)
     const p=(x,w)=>[x,.017,s*(x+offset+w)]
     b.quad(p(lo,-.077),p(lo,.077),p(hi,.077),p(hi,-.077),0xefbe52,MARK)
   }
 }
 return b.finish().geometry
}
// End streets are bounded by a footway, reflectors and iron railings.
function endCap(){
 const b=block()
 b.box(-12.765,.06,0,3.53,.18,29.04,0x657383)
 for(let i=-3;i<=3;i++)b.flat(-12.762,.154,i*4.14,3.49,4.14,0xfafaff,STONE)
 for(const z of [-8,-4,0,4,8]){
   railing(b,-11.28,z,3.96)
   for(const s of [-1,1])b.box(-11.19,.732,z+s*1.72,.065,.092,.28,0xffcc51)
 }
 return b.finish().geometry
}
export function halos(scene,points){
 const c=document.createElement('canvas');c.width=c.height=64
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'#fffdece7');g.addColorStop(.18,'#ffeab75c')
 g.addColorStop(.49,'#fcd8ad22');g.addColorStop(1,'#ffe6a900')
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const material=new T.PointsMaterial({size:5.1,map,depthWrite:false,transparent:true,blending:T.AdditiveBlending})
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 scene.add(new T.Points(geometry,material))
}

export function boulevard(scene,roads){
 const material=new T.MeshBasicMaterial({map:streetAtlas(),vertexColors:true,side:T.DoubleSide,alphaTest:.41})
 const wind={value:0}
 material.onBeforeCompile=shader=>{
   shader.uniforms.uWind=wind
   shader.vertexShader='uniform float uWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     // Tile 6 is the Union Flag. Opposite kerbs share this local street axis.
     if(uv.x>.5 && uv.x<.75 && uv.y>.5 && uv.y<.75){
       vec2 cloth=(vec2(uv.x,.75-uv.y)-vec2(.502,.002))/.246;
       float phase=dot(modelMatrix[3].xz,vec2(.27,.38))+position.z*.11;
       float billow=sin(uWind*2.8+phase-2.*cloth.y);
       float ripple=sin(9.*cloth.x-4.*cloth.y+phase-uWind*5.2);
       transformed.z+=cloth.y*(.35+.27*billow+.12*ripple);
       transformed.y+=cloth.y*cloth.y*(.075+.06*billow+.036*ripple);
       vColor.rgb*=1.+cloth.y*(.17*ripple+.07*billow);
     }
   `)
 }
 const near=[],far=[makeSegment(false,2,true),makeSegment(true,2,true)]
 const lamps=[],points=[],segments=[],junctions=boxJunction(),edges=endCap()
 function add(geometry,x,z,yaw){
   const m=new T.Mesh(geometry,material)
   m.position.set(x,0,z);m.rotation.y=yaw
   m.updateMatrix();m.matrixAutoUpdate=false;scene.add(m)
   return m
 }
 streetLayout(roads,(tx,tz,axis,pattern)=>{
   const tile=near[pattern+axis*8]??=makeSegment(!!axis,pattern,false)
   const mesh=add(tile.geometry,tx,tz,axis*PI/2)
   segments.push({mesh,detail:tile.geometry,distant:far[axis].geometry})
   for(const [lx,y,lz] of tile.lights){
     const x=tx+(axis?lz:lx),z=tz+(axis?-lx:lz)
     points.push(x,y,z);lamps.push({x,z})
   }
 },(x,z,turn)=>add(edges,x,z,turn*PI/2),(x,z)=>add(junctions,x,z,0))
 halos(scene,points)
 lamps.cull=(camera,time=0)=>{
   wind.value=time
   const range=(scene.fog?.far??243)+42
   for(const {mesh,detail,distant} of segments){
     const d=mesh.position.distanceToSquared(camera.position)
     mesh.visible=d<range*range
     mesh.geometry=d<122*122?detail:distant
   }
 }
 lamps.streetMaterial=material
 return lamps
}
