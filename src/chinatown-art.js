import {fullLength,halfLength} from './bounds.js'
import * as T from 'three'
import {box,cyl,paint,pi,group} from './world.js'

export const gold=0xffbf4f,red=0xb61b25,jade=0x147873,ink=0x152037
export const lit=color=>new T.MeshBasicMaterial({color})
export function at(parent,x,y,z,a=0){
 const p=group();p.position.set(x,y,z);p.rotation.y=a;parent.add(p);return p
}
export function rod(p,a,b,d,c){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),m=A.clone().lerp(B,.5)
 const line=cyl(p,m.x,m.y,m.z,d,A.distanceTo(B),d,c)
 line.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize())
 return line
}
export function panel(p,x,y,z,w,h,map,angle=0){
 const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 o.position.set(x,y,z);o.rotation.y=angle;p.add(o);return o
}
function label(c,msg,x,y,sz,width,colour,font){
 c.fillStyle=colour;c.font=sz+'px '+font;c.textAlign='center';c.textBaseline='middle'
 c.fillText(msg,x,y,width)
}
export const shops=[
 ['GOLDEN PEARL','金珠酒家','#8d1420','#ffe79d'],
 ['LOTUS TEA','蓮花茶室','#064548','#91ffdc'],
 ['MOON BAKERY','明月餅家','#f4d197','#ad2432'],
 ['JADE GARDEN','翠園酒家','#0b5949','#ffd98b'],
 ['LUCKY EIGHT','八喜樓','#7b183b','#ffbade'],
 ['RED LANTERN','紅燈籠','#a91418','#ffda79'],
 ['SILK ROAD','絲路麵館','#1a2255','#93ecff'],
 ['PLUM BLOSSOM','梅花茶樓','#773054','#ffd2be'],
 ['ROAST DUCK','金龍燒味','#8e2126','#ffda94'],
 ['HARBOUR','海港海鮮','#0b3254','#9ef8ff'],
 ['DIM SUM','點心茶樓','#94241f','#ffedab'],
 ['NIGHT MARKET','夜市','#132748','#ff917a']
]
export function fascia([name,chars,bg,fg],vertical=false){
 return paint(vertical?280:1024,vertical?840:176,(c,w,h)=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h)
   c.strokeStyle=fg;c.lineWidth=4;c.strokeRect(7,7,w-14,h-14)
   c.lineWidth=1;c.strokeRect(13,13,w-26,h-26)
   for(const x of [11,w-37])for(const y of [11,h-37])c.strokeRect(x,y,26,26)
   c.shadowBlur=vertical?26:9;c.shadowColor=fg
   if(vertical){
     const a=Array.from(chars)
     a.forEach((s,i)=>label(c,s,w/2,42+(i+.53)*(h-84)/a.length,Math.min(202,740/a.length),w*.84,fg,'Han'))
   }else{
     label(c,chars,226,92,91,362,fg,'Han')
     c.fillStyle=fg;c.fillRect(428,35,3,h-70)
     label(c,name,718,93,90,516,fg,'D')
   }
 })
}
export function streetPlate(name,zh){
 return paint(896,292,(c,w,h)=>{
   c.fillStyle='#fff3e3';c.fillRect(0,0,w,h)
   c.strokeStyle='#11141f';c.lineWidth=12;c.strokeRect(5,5,w-10,h-10)
   label(c,'CITY OF WESTMINSTER',w/2,50,45,742,'#b0111d','B')
   label(c,name,380,146,106,650,'#0c1220','D')
   label(c,'W1',787,146,86,122,'#b0111d','B')
   label(c,zh,w/2,236,64,650,'#0c1220','Han')
 })
}
export function brick(){
 const map=paint(512,512,(c,w,h)=>{
   c.fillStyle='#bca8a1';c.fillRect(0,0,w,h)
   for(let y=0;y<24;y++)for(let x=-1;x<8;x++){
     const val=105+Math.random()*58
     c.fillStyle='rgb('+val+','+val*.64+','+val*.54+')'
     c.fillRect((x+y%2*.5)*64,y*h/24,62,h/24-1.6)
   }
   for(let i=0;i<18000;i++){
     c.fillStyle=i%2?'#ffefe81f':'#21152536';c.fillRect(Math.random()*w,Math.random()*h,3,2)
   }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.name='London brick'
 return map
}
export function windowPane(warm){
 return paint(256,400,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,90,h)
   g.addColorStop(0,warm?'#8d4837':'#0c132b')
   g.addColorStop(.6,warm?'#ffc26b':'#304062')
   g.addColorStop(1,warm?'#ffe3a1':'#142639')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   c.fillStyle='#19152672'
   for(let i=0;i<8;i++)c.fillRect(0,i*17,w,5)
   c.fillStyle='#0b1422';c.fillRect(119,0,14,h);c.fillRect(0,174,w,19)
   c.fillRect(0,82,w,6)
   c.strokeStyle='#152034';c.lineWidth=23;c.strokeRect(0,0,w,h)
 })
}
// Sweep tiled, upturned eaves along both pitches of a roof.
export function roof(p,y,w,d,scale=1){
 const edge=lit(0xffbc46)
 function point(u,v,s){
   return [u*(w/2-.52*scale*v),y+scale*(.59*Math.abs(u)**5+.87*v*v),s*d*(1-v)*.5]
 }
 for(const s of [-1,1]){
   const steps=Math.ceil(w/.21)
   const g=new T.PlaneGeometry(1,1,steps*2,6)
   for(let j=0;j<=6;j++)for(let i=0;i<=steps*2;i++){
     const pos=point(i/steps-1,j/6,s)
     pos[1]+=i%2?.054:0
     g.attributes.position.setXYZ(j*(steps*2+1)+i,...pos)
   }
   g.computeVertexNormals()
   box(p,0,0,0,1,1,1,0x13817a,g)
   for(let j=0;j<steps;j++){
     const u=2*j/steps-1
     const v=point(u,0,s),next=point(u+2/steps,0,s)
     rod(p,v,next,.106*scale,edge)
     cyl(p,v[0],v[1],v[2]+s*.039,.097*scale,.085,.097*scale,gold).rotation.x=pi/2
   }
   for(const k of [-1,1])for(let j=0;j<6;j++)rod(p,point(k,j/6,s),point(k,(j+1)/6,s),.122*scale,gold)
 }
 for(let i=0;i<20;i++)rod(p,point(i/10-1,1,1),point((i+1)/10-1,1,1),.142*scale,gold)
 for(const k of [-1,1]){
   const [x,h]=point(k,1,1)
   rod(p,[x,h,0],[x+k*.19,h+.37*scale,0],.118*scale,gold)
   cyl(p,x+k*.19,h+.36*scale,0,.207*scale,.16*scale,.207*scale,edge)
 }
}
export function gate(root,z,block){
 const p=at(root,0,0,z),trim=lit(0xffc05b)
 const pattern=paint(1024,128,(c,w,h)=>{
   c.fillStyle='#063954';c.fillRect(0,0,w,h);c.lineWidth=6
   for(let i=0;i<16;i++){
     c.save();c.translate(32+i*64,64);c.rotate(pi/4)
     for(let j=0;j<3;j++){
       c.strokeStyle=['#66ebd1','#ffc747','#ee4b21'][j]
       c.strokeRect(-32+9*j,-32+9*j,64-18*j,64-18*j)
     }
     c.restore()
   }
 })
 const plaque=paint(1024,234,(c,w,h)=>{
   c.fillStyle='#102964';c.fillRect(0,0,w,h)
   c.lineWidth=12;c.strokeStyle='#ffbf4a';c.strokeRect(7,7,w-14,h-14)
   label(c,'倫 敦 華 埠',w/2,119,158,934,'#ffe589','Han')
 })
 for(const s of [-1,1])for(const X of [3.45,6.28]){
   const x=s*X,h=X<4?6.6:4.83
   block(x,z,.97,1.06,9)
   box(p,x,.45,0,1, .9,1.08,0x9c9489)
   box(p,x,.12,0,1.12,.24,1.18,ink)
   cyl(p,x,h*.5,0,.553,h,.553,red)
   for(const a of [.83,.98,1.15,3.29,3.44,h-.26])cyl(p,x,a,0,.64,.096,.64,trim)
   for(let j=0;j<4;j++)box(p,x,h-1.1+j*.22,0,.8+j*.32,.17,.95+j*.21,j%2?jade:0xb43522)
 }
 for(const [x,y,w,d] of [[0,6.53,8.86,2.68],[-4.99,4.61,3.96,2.15],[4.99,4.61,3.96,2.15]]){
   const q=at(p,x,0,0)
   roof(q,y,w,d,x?.76:1)
   box(q,0,y-.37,0,w-.92,.76,1.42,jade)
   box(q,0,y-.94,0,w-1.21,.46,.81,red)
   for(const s of [-1,1]){
     panel(q,0,y-.527,s*.72,w-.72,.379,pattern,s<0?pi:0)
     for(const h of [-.75,-.28,-.072])box(q,0,y+h,s*.738,w-.68,.062,.058,trim)
     for(let i=-Math.floor(w*.5)+1;i<w*.5;i++){
       box(q,i,y-.145,s*.872,.256,.222,.828,red)
       box(q,i,y-.145,s*1.294,.183,.163,.054,gold)
     }
   }
 }
 for(const s of [-1,1]){
   box(p,0,5.01,s*.45,6.95,.28,.24,jade)
   box(p,0,4.75,s*.45,7.03,.105,.23,trim)
   panel(p,0,5.48,s*.884,4.69,1.074,plaque,s<0?pi:0)
   for(const k of [-1,1])for(let i=0;i<4;i++)
     box(p,k*(3.13-i*.276),4.265+i*.18,s*.298,.43,.442,.28,i%2?red:jade).rotation.z=k*.63
 }
}

// One instanced mesh for the lanterns, with the origin at each suspension point.
export function lanterns(stage,anchors){
 const rows=[[0,.066,0xffc341],[-.1,.091,0x6c2610],[-.118,.147,0xffcb54],
 [-.17,.276,0xe0170b],[-.27,.356,0xff3014],[-.415,.383,0xff5c1b],
 [-.54,.352,0xff3512],[-.65,.244,0xf61f0a],[-.69,.137,0x9c130c],
 [-.71,.104,0xffc14a],[-.79,.093,0xffb438],[-.84,.032,0xca1611],[-1.04,.056,0xff5a14]]
 const pos=[],rgb=[],index=[],color=new T.Color(),N=24
 for(let j=0;j<rows.length;j++){
   const [h,r,col]=rows[j]
   for(let i=0;i<=N;i++){
     const u=2*pi*i/N,a=j*(N+1)+i
     pos.push(r*Math.sin(u),h,r*Math.cos(u))
     color.setHex(col).multiplyScalar(i%2?1.2:.68).toArray(rgb,rgb.length)
     if(i<N&&j>0)index.push(a,a-N-1,a+1,a+1,a-N-1,a-N)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(index)
 const lamps=new T.InstancedMesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),anchors.length)
 const dummy=new T.Object3D()
 const step=t=>{
   anchors.forEach(([x,y,z,size],i)=>{
     dummy.position.set(x,y,z);dummy.scale.setScalar(size)
     dummy.rotation.z=.092*Math.sin(t*1.94+x*.32+z*.55)+.031*Math.sin(3*t-z)
     dummy.updateMatrix();lamps.setMatrixAt(i,dummy.matrix)
   })
   lamps.instanceMatrix.needsUpdate=true
 }
 step(0);stage.add(lamps)
 lamps.name='Festival lanterns'
 return step
}
export function streetFloor(stage,walls){
 const map=paint(1152,36*fullLength,(c,w,h)=>{
   c.fillStyle='#171a2a';c.fillRect(0,0,w,h)
   for(let y=0;y<h;y+=16)for(let x=-(y%32?16:0);x<w;x+=32){
     const light=Math.random()*7+(Math.abs(x-576)>155?29:24)
     c.fillStyle='hsl(224,18%,'+light+'%)';c.fillRect(x,y,31,15)
     c.fillStyle='#c0caec26';c.fillRect(x,y,31,1)
   }
   c.translate(w/2,h/2);c.scale(36,36)
   for(const s of [-1,1]){
     for(let z=-halfLength;z<halfLength;z++){
       c.fillStyle='#777382';c.fillRect(s*4.23,z,.27,.978)
       c.fillStyle='#222539';c.fillRect(s*4.23,z,.045,.994)
     }
     for(let z=-52;z<=52;z+=8){
       c.fillStyle='#141729';c.fillRect(s*4.23,z,.275,.48)
       for(let n=0;n<9;n++){c.fillStyle='#66656f';c.fillRect(s*4.23,z+n*.054,.275,.021)}
     }
   }
   c.globalCompositeOperation='lighter'
   for(let z=-50;z<=54;z+=6.55)for(const x of [-13,-6,0,6,13]){
     const glow=c.createRadialGradient(x,z,0,x,z,5.5)
     glow.addColorStop(0,Math.abs(x)>10?'#264870b0':x===0?'#ef501541':Math.sin(z*x)>0?'#ff74286e':'#107fa576')
     glow.addColorStop(1,'#00000000')
     c.fillStyle=glow;c.fillRect(x-5.5,z-5.5,11,11)
   }
   c.globalCompositeOperation='source-over';c.shadowBlur=26;c.shadowColor='#04061afa'
   for(const b of walls){
     c.fillStyle='#110f23c9';c.fillRect(b.x-b.w*.5,b.z-b.d*.5,b.w,b.d)
   }
 })
 const mat=new T.MeshBasicMaterial({map,transparent:true,opacity:.84})
 mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 p=vMapUv*vec2(32.,112.);
     float grain=fract(8231.45*sin(dot(floor(p*57.),vec2(.34,5.12))));
     float puddle=sin(p.x*4.4+sin(p.y*5.))+sin(p.y*3.6+p.x)+.63*sin(p.x*7.85-p.y*6.6);
     diffuseColor.a=.96-(.18+.19*grain)*smoothstep(-1.1,.95,puddle+grain*.44);
     #include <opaque_fragment>`)
 }
 const floor=new T.Mesh(new T.PlaneGeometry(32,fullLength),mat)
 floor.name="wet paving";floor.rotation.x=-pi/2;floor.renderOrder=-3
 stage.add(floor)
}
export function nightLighting(root){
 for(const o of root.children){
   if(!o.isMesh||!o.material.vertexColors)continue
   const mat=o.material
   mat.side=T.DoubleSide
   mat.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 lanePos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lanePos=position;')
     shader.fragmentShader='varying vec3 lanePos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       float x=abs(lanePos.x),y=lanePos.y;
       float lamp=exp(-.38*abs(y-3.45)-.6*abs(x-6.3));
       float pool=exp(-.17*abs(y-2.7))*(.47+.42*cos(lanePos.z*1.08));
       vec3 glow=mix(vec3(.16,.58,.88),vec3(1.6,.53,.22),smoothstep(-.6,.49,sin(lanePos.z*.51+lanePos.x*.35)));
       outgoingLight*=vec3(.53,.64,1.)+lamp*glow+pool*vec3(.89,.35,.18);
       outgoingLight+=glow*.081*lamp;
       outgoingLight*=.5+.5*smoothstep(0.,.94,y);
       #include <opaque_fragment>`)
   }
 }
}
