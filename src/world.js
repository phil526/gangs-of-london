import {streetBays} from './quarters.js'
import {fullLength,halfLength} from './bounds.js'
import {collectProps,fragile} from './breakables.js'
import {paving as streetMarkings,localShop,flowerBox,urbanGarden,leafCutouts} from './streetscape.js'
import {tree,foliage,streetDetails,wind} from './landmarks.js'
import {extensions} from './districts.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export const blockers=[],group=()=>new T.Group(),pi=Math.PI
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,12,9),tube=new T.CylinderGeometry(.5,.5,1,12),materials=new Map()
function mat(c){
 if(c.isMaterial)return c
 if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}))
 return materials.get(c)
}
export function box(parent,x,y,z,w,h,d,c,geo=cube){
 let a=new T.Mesh(geo,mat(c));a.scale.set(w,h,d);a.position.set(x,y,z);parent.add(a);return a
}
export function round(p,x,y,z,w,h,d,c,r=.05){
 return box(p,x,y,z,1,1,1,c,new RoundedBoxGeometry(w,h,d,1,r))
}
export const orb=(...a)=>box(...a,ball),cyl=(...a)=>box(...a,tube)
export function paint(w,h,draw){
 let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;return tx
}
export function sign(p,x,y,z,w,h,label,bg,fg='white',angle=0){
 let tx=paint(768,Math.max(48,Math.round(768*h/w)),(c,W,H)=>{
 c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.textAlign='center';c.font=H*.85+'px D';c.fillText(label,W/2,H*.8,W*.92)})
 let s=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx}));s.position.set(x,y,z);s.rotation.y=angle;p.add(s);return s
}
export function batch(parent,level=false){
 const bundles=new Map()
 parent.updateWorldMatrix(true,true)
 const inverse=parent.matrixWorld.clone().invert(),old=[]
 parent.traverse(o=>{
 if(!o.isMesh||!o.material.isMeshLambertMaterial||o.material.vertexColors)return
 let m=o.material.map||null
 if(!bundles.has(m))bundles.set(m,[])
 let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
 g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld))
 if(level){
   g.computeBoundingBox()
   const size=g.boundingBox.getSize(new T.Vector3())
   const small=Math.max(size.x,size.y,size.z)<.44
   g.setAttribute('small',new T.Uint8BufferAttribute(new Uint8Array(g.attributes.position.count).fill(+small),1))
 }
 const col=new Float32Array(g.attributes.position.count*3)
 for(let i=0;i<col.length;i+=3)o.material.color.toArray(col,i)
 g.setAttribute('color',new T.BufferAttribute(col,3));bundles.get(m).push(g);old.push(o)
 })
 old.forEach(o=>o.removeFromParent())
 bundles.forEach((gs,map)=>{parent.add(new T.Mesh(mergeGeometries(gs),new T.MeshLambertMaterial({map,vertexColors:true})))})
}
let shade
export function shadow(p,x,z,w,d){
 if(!shade)shade=new T.MeshBasicMaterial({map:paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#071128dc');g.addColorStop(.58,'#09133188');g.addColorStop(1,'#06153100');c.fillStyle=g;c.fillRect(0,0,128,128)}),transparent:true,depthWrite:false})
 let a=new T.Mesh(new T.PlaneGeometry(w,d),shade);a.position.set(x,.026,z);a.rotation.x=-pi/2;p.add(a);return a
}
const black=0x182337,metal=0x384256,cream=0xffebc7,red=0xd92826,white=0xf9f7ed
const rand=Math.random
export function buildWorld(scene){
 const root=group();scene.add(root)
 let sky=new T.Mesh(new T.SphereGeometry(125,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 dir;void main(){vec3 n=normalize(dir);float s=max(dot(n,normalize(vec3(-.47,.55,-.9))),0.);vec3 c=mix(vec3(.96,.49,.29),vec3(.06,.115,.31),smoothstep(.0,.52,n.y));gl_FragColor=vec4(c+vec3(1.,.68,.4)*(pow(s,18.)*.7+pow(s,500.)*1.3),1.);
 #include <colorspace_fragment>
 }`}))
 sky.renderOrder=4;scene.add(sky);scene.fog=new T.FogExp2(0xb9857e,.021)
 scene.add(new T.HemisphereLight(0xbdd6ff,0xe3a1a1,1.46))
 const sun=new T.DirectionalLight(0xffca90,1.91);sun.position.set(-15,22,-13);scene.add(sun)
 function surface(color,brick=false){
 let map=paint(512,512,(c,w,h)=>{
 c.fillStyle=color;c.fillRect(0,0,w,h)
 if(brick)for(let y=0;y<32;y++)for(let x=-1;x<15;x++){
 const u=x*36+y%2*18,v=y*16
 c.fillStyle=rand()<.5?'rgba(55,27,26,'+rand()*.43+')':'rgba(255,214,155,'+rand()*.22+')'
 c.fillRect(u,v,35,15)
 c.fillStyle='#f5d0a43a';c.fillRect(u,v,35,1.35)
 c.fillStyle='#2411146b';c.fillRect(u,v+14,35,1.25);c.fillRect(u,v,1,15)
 for(let k=0;k<6;k++)c.fillRect(u+rand()*32,v+rand()*12,.5+rand()*2,rand()*2)
 }
 else if(color==='#b1a698'){c.strokeStyle='#776d65';for(let i=0;i<8;i++)for(let j=0;j<8;j++)c.strokeRect(i*64,j*64,64,64)}
 else{
   for(let i=0;i<8;i++){
     let x=rand()*w,y=rand()*h
     c.beginPath();c.moveTo(x,y)
     for(let j=0;j<27;j++){x+=rand()*8-2;y+=rand()*8-1;c.lineTo(x,y)}
     c.lineWidth=rand()*1.7+.36;c.strokeStyle='#181c2b39';c.stroke()
   }
   for(let i=0;i<620;i++){c.fillStyle=rand()>.5?'#cccac620':'#0f102439';c.fillRect(rand()*w,rand()*h,rand()*2,rand()*2)}
 }
 let im=c.getImageData(0,0,w,h);for(let i=0;i<im.data.length;i+=4){let n=rand()*24-12;for(let j=0;j<3;j++)im.data[i+j]+=n}c.putImageData(im,0,0)})
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(brick?3:6,brick?4:14)
 return new T.MeshLambertMaterial({map})
 }
 const glass=new T.MeshLambertMaterial({map:paint(512,256,(c,w,h)=>{
 const grad=c.createLinearGradient(0,0,36,h)
 grad.addColorStop(0,'#688197');grad.addColorStop(.55,'#3c5267');grad.addColorStop(1,'#162239')
 c.fillStyle=grad;c.fillRect(0,0,w,h)
 for(let i=0;i<10;i++){let x=i*54,y=60+rand()*120;c.fillStyle='#111a2e66';c.fillRect(x,y,54,h);for(let j=0;j<3;j++){c.fillStyle='#f2e6d222';c.fillRect(x+10+j*14,y+8,7,12)}}
 c.transform(1,0,-.52,1,0,0);c.fillStyle='#fff9df20';c.fillRect(135,0,69,h);c.fillRect(218,0,16,h);c.fillRect(484,0,28,h)
 })})
 const bricks=['#aa5840','#ad7358','#965345','#c58960','#945343'].map(c=>surface(c,true))
 box(root,0,-.09,0,32,.18,fullLength+2,surface('#545867'))
 const paving=surface('#b1a698')
 function solid(x,z,w,d,h){blockers.push({x,z,w,d,h});shadow(root,x,z,w*1.75+1,d*1.5+1)}
 const shops=['CHICKEN PALACE','BOSS BARBERS','OFF LICENCE','BRIXTON SOCIAL','NEWS & FOOD','FISH & CHIPS','SOUTH LONDON FC','24/7 LOCAL','HIGH ST PIZZA','THE CROWN','BRIXTON BAKES','KICKS']
 const colours=[0xb51e25,0x20344b,0x13836e,0x742237,0x26529c,0xa43222]
 const html=n=>'#'+n.toString(16).padStart(6,'0')
 function building(x,z,angle,i){
 let p=group();root.add(p);p.position.set(x,0,z);p.rotation.y=angle
 let h=10+Math.floor(rand()*3)*3,colour=colours[i%6]
 box(p,0,h/2,-3.1,8,h,6,bricks[i%5])
 box(p,0,h,-3.1,8.1,.35,6.4,cream)
 // Layered coping, gutter, brick chimney caps and rooftop aerials.
 box(p,0,h-.31,.057,8,.112,.293,0x705a4d)
 box(p,0,h-.171,.142,8,.126,.294,metal)
 box(p,-2,h+.5,-2,1.2,1.4,.9,bricks[0])
 box(p,-2,h+1.214,-2,1.356,.134,1.076,0x776a5b)
 if(i%3){
   cyl(p,1.5,h+.92,-1,.051,2.42,.051,metal)
   box(p,1.5,h+2.06,-1,1.68,.046,.044,metal)
   for(let j=-3;j<=3;j++)box(p,1.5+j*.249,h+2.06,-1,.034,.034,.716+.055*j,metal)
 }
 for(let k=-1;k<=1;k++)cyl(p,-2+k*.35,h+1.4,-2,.22,.5,.22,0x97533a)
 for(let y=5.6;y<h-1;y+=3){
 for(let k=-1;k<=1;k++){
 let u=k*2.48
 box(p,u,y,-.05,1.54,2,.18,cream)
 box(p,u,y,.05,1.34,1.8,.05,rand()<.13?0xf6bc79:0x344157)
 fragile(box(p,u,y+.46,.085,1.32,.85,.02,glass))
 box(p,u,y,.11,.065,1.82,.05,white)
 box(p,u,y,.11,1.4,.08,.05,white)
 box(p,u,y-1,.08,1.8,.14,.35,cream)
 box(p,u,y+1,.03,1.7,.16,.25,cream)
 box(p,u,y+1.124,.059,1.804,.058,.317,0xb09880)
 box(p,u,y-.912,.127,1.41,.046,.133,0x413438)
 if((i+k+Math.floor(y))%3===0){
   for(let j=0;j<4;j++)box(p,u,y+.837-j*.118,.107,1.278,.092,.026,0x9b826b)
 }
 }}
 if(i%2===0){
   const x=-1.24
   box(p,x,7.064,.252,1.016,.753,.634,0xb1a18f)
   cyl(p,x-.131,7.064,.581,.586,.052,.586,metal).rotation.x=pi/2
   for(let j=-4;j<=4;j++)box(p,x-.131,7.064+j*.061,.621,.576,.021,.027,0x9e9d96)
   for(let j=0;j<2;j++)box(p,x+.29+j*.062,7.064,.579,.024,.47,.027,metal)
   for(const k of [-1,1])box(p,x+k*.398,6.645,.245,.073,.082,.732,metal)
 }
 localShop(p,i)
 for(let k of [-1,1])if(i%3!==1)flowerBox(p,k*2.48,4.712,.31,1.611)
 box(p,0,1.72,0,7.9,3.45,.26,colour)
 for(let k=-2;k<=2;k++){
 box(p,k*1.45,1.6,.15,1.34,k===0?2.98:2.34,.09,black)
 }
 for(const s of [-1,1])box(p,3.81*s,1.9,.12,.32,3.8,.57,cream)
 box(p,0,3.57,.2,7.8,.98,.46,colour)
 sign(p,0,3.57,.44,7.34,.92,shops[i%shops.length],html(colour),i%3?'#fffbe9':'#ffda58')
 box(p,0,4.14,.18,8,.16,.65,cream)
 if(i%3===0)for(let k=0;k<16;k++)box(p,(k-7.5)*.46,2.88,.61,.46,.1,1.1,k%2?colour:white).rotation.x=.29
 }
 for(let s of [-1,1]){
 box(root,s*11,-.039,0,10,.11,fullLength+2,paving)
 for(let x of [5.42,5.65])box(root,s*x,.009,0,.105,.01,fullLength+1,0xf7c338)
 for(let i=-2;i<12;i++)building(s*15.7,i*8-36,-s*pi/2,(i+12)%12+(s===1?6:0))
 for(let i=0;i<4;i++)building(i*8-12,s*(halfLength+.7),s>0?pi:0,i+3)
 for(let i=0;i<10;i++){
 let x=s*(22+rand()*17),z=rand()*104-52,h=15+rand()*17
 if(i<3){x=i*14-12;z=s*66}
 box(root,x,h/2,z,8,h,8,0x948577)
 for(let y=2;y<h;y+=2.6){box(root,x,y,z,8.04,1.3,8.04,0x596070);box(root,x,y-.8,z,8.4,.24,8.4,cream)}
 for(let j=-3;j<=3;j+=2)box(root,x+j,h/2,z,1,h,8.14,0x847363)
 }
 for(let z of [-51,-35,-19,-5,9,20,35,51]){
 const x=s*6.6; cyl(root,x,2.9,z,.14,5.8,.14,metal);cyl(root,x,.55,z,.26,1.1,.26,black)
 box(root,x-s*.68,5.84,z,1.48,.1,.14,metal);box(root,x-s*1.48,5.76,z,.86,.16,.36,black)
 box(root,x-s*1.48,5.66,z,.78,.08,.32,white)
 }
 for(let z of [-15,0,15]){
 let x=s*10.1;solid(x,z,2.6,2.6,1.12)
 box(root,x,.56,z,2.6,1.12,2.6,bricks[1]);box(root,x,1.07,z,2.73,.14,2.73,cream)
 cyl(root,x,2.4,z,.47,3.1,.47,0x553d33)
 tree(root,x,z)
 urbanGarden(root,x,z)
 shadow(root,x+1,z+1,8,7)
 }
 }
 for(let z=-54;z<55;z+=4)box(root,0,.008,z,.14,.01,2.24,cream)
 for(let z of [-41,-12,12,41])for(let k=-5;k<=5;k++)box(root,k,.011,z,.52,.014,2.65,white)
 function wheels(p,w,z,y,r){
 for(let s of [-1,1]){
 cyl(p,s*w,y,z,r,.28,r,0x151721).rotation.z=pi/2
 cyl(p,s*(w+.06),y,z,r*.6,.23,r*.6,0x88909a).rotation.z=pi/2
 cyl(p,s*(w+.08),y,z,r*.47,.23,r*.47,metal).rotation.z=pi/2
 cyl(p,s*(w+.139),y,z,r*.23,.135,r*.23,0x4b535e).rotation.z=pi/2
 for(let i=0;i<8;i++){
   const angle=i*pi/4,h=Math.cos(angle)*r,v=Math.sin(angle)*r
   cyl(p,s*(w+.19),y+v*.173,z+h*.173,.067*r,.02,.067*r,black).rotation.z=pi/2
   cyl(p,s*(w+.204),y+v*.079,z+h*.079,.031*r,.027,.031*r,cream).rotation.z=pi/2
 }
 }}
 function bus(s){
 const p=group();root.add(p);p.position.set(s*3.45,0,-s*5.7);p.rotation.y=s>0?0:pi;solid(p.position.x,p.position.z,2.68,8.2,4.4)
 round(p,0,2.39,0,2.59,4,8.1,red,.3)
 round(p,0,3.42,0,2.64,1.28,8.15,black,.18)
 round(p,0,1.66,0,2.64,1.29,8.15,black,.18)
 for(let j of [-1,1]){
 for(let i=-3;i<=3;i++)for(let y of [1.68,3.42])fragile(box(p,j*1.338,y,i*1.1,.028,1.08,1,glass))
 sign(p,j*1.34,2.54,0,6.1,.43,'MIND THE GAP     •     BRIXTON     •     SW9','#f7cf38','#151c2f',j*pi/2)
 for(let k of [-1,1]){
 fragile(box(p,k*.61,3.41,j*4.101,1.14,1.02,.04,glass))
 fragile(box(p,k*.61,1.62,j*4.101,1.14,1.04,.04,glass))
 round(p,k*.943,.76,j*4.047,.46,.205,.088,black,.041)
 for(let n=0;n<3;n++){
   const x=k*(.81+n*.129)
   cyl(p,x,.76,j*4.091,.112,.035,.112,metal).rotation.x=pi/2
   cyl(p,x,.76,j*4.112,.084,.011,.084,n===2?0xff8c21:j===1?cream:0xff2d28).rotation.x=pi/2
 }
 if(j===1){
   box(p,k*.605,1.205,4.131,.79,.029,.024,black).rotation.z=-.198
   box(p,k*.605+.161,1.112,4.129,.021,.315,.021,black).rotation.z=-.83
   box(p,k*1.32,2.19,3.988,.378,.054,.054,black)
   round(p,k*1.488,2.004,3.985,.147,.348,.115,black,.045)
   box(p,k*1.488,2.004,3.922,.111,.281,.017,metal)
 }}
 box(p,0,.57,j*4.07,.63,.15,.05,black)
 sign(p,0,.57,j*4.099,.578,.119,s===1?'LC25 SW9':'LC25 BYS',j>0?'#fff9e8':'#ffbf29','#14212c',j>0?0:pi)
 box(p,0,.416,j*3.971,2.23,.133,.181,black)
 if(j>0)for(let i=0;i<3;i++)box(p,0,.753+i*.046,4.066,1.22,.023,.046,i===1?metal:0x460d1d)
 for(let i=-3;i<=3;i++)box(p,j*1.348,3.649,i*1.1,.021,.026,1.009,black)
 for(let i=-3;i<=1;i++)box(p,j*1.343,.73,i*1.1,.02,.425,.008,0x780f17)
 for(let i of [-3.52,-1,1.41])box(p,j*1.356,.501,i,.017,.048,.153,0xffae27)
 cyl(p,j*1.349,.736,.154,.392,.017,.392,cream).rotation.z=pi/2
 cyl(p,j*1.361,.736,.154,.26,.018,.26,red).rotation.z=pi/2
 sign(p,j*1.372,.736,.154,.469,.103,'LONDON','#12243e','#fffce5',j*pi/2)
 }
 sign(p,0,2.43,-4.09,2.39,.48,'159    BRIXTON','#141a24','#ffdb6b',pi)
 sign(p,0,1.72,-4.12,1.86,.8,'GET CHIPPY!','#f8c433','#b81d17',pi)
 for(let i=0;i<4;i++)box(p,0,.78+i*.052,-4.063,1.2,.021,.043,0x601225)
 for(let j of [-1,1]){
 box(p,j*1.038,.51,-4.026,.193,.078,.057,cream)
 box(p,j*1.32,2.28,-.54,.08,.036,6.76,cream)
 box(p,j*1.28,1.09,3.31,.16,1.56,1.13,black)
 fragile(box(p,j*1.37,1.1,3.31,.04,1.44,.91,glass))
 box(p,j*1.399,1.1,3.31,.02,1.44,.055,black)}
 sign(p,0,2.43,4.09,2.45,.51,'Brixton    159','#141a24','#ffdf72')
 wheels(p,1.22,2.53,.53,1.05);wheels(p,1.22,-2.56,.53,1.05)
 }
 function car(x,z){
 const p=group();root.add(p);p.position.set(x,0,z);solid(x,z,2,4.5,1.65);blockers.at(-1).car=true
 round(p,0,.68,0,1.95,.82,4.4,white,.22)
 round(p,0,1.21,-.13,1.77,.91,2.76,black,.32)
 round(p,0,1.61,-.15,1.65,.14,2.28,white)
 for(let j of [-1,1]){
 for(let i=-3;i<=3;i++)for(let k=0;k<2;k++)box(p,j*.98,.61+k*.29,i*.55,.025,.29,.55,(i+k)%2?0xcaff28:0x005acc)
 for(let k of [-1,1])box(p,k*.67,.82,j*2.19,.45,.18,.04,j===1?white:red)
 sign(p,0,.67,j*2.22,1.04,.26,'POLICE','#184bb2','white',j===1?0:pi)
 box(p,j*.45,1.78,0,.69,.19,.33,new T.MeshBasicMaterial({color:0x1261ed}))
 box(p,0,1.73,0,1.68,.075,.38,black)
 for(let k=0;k<5;k++)box(p,j*(.23+k*.11),1.795,0,.075,.075,.336,new T.MeshBasicMaterial({color:0x91e7ff}))
 fragile(box(p,0,1.285,j*1.392-.13,1.51,.336,.031,glass))
 fragile(box(p,j*.88,1.30,-.12,.032,.376,2.14,glass))
 box(p,j*.859,1.276,1.024,.082,.47,.115,white).rotation.x=-.23
 box(p,j*.904,.79,-.34,.042,.041,.248,black)
 box(p,0,.427,j*2.18,1.76,.116,.084,black)
 box(p,0,.411,j*2.24,.63,.138,.034,j>0?white:0xfcbf19)
 box(p,j*.721,.851,j*2.221,.278,.094,.035,cream)
 for(let k of [-1,1]){box(p,k*.661,.75,j*2.197,.5,.025,.034,black);box(p,k*.65,.56,j*2.198,.41,.12,.025,0x0d6ada)}
 box(p,j*.89,1.28,-.3,.034,.53,.13,white)}
 wheels(p,.89,1.36,.39,.77);wheels(p,.89,-1.36,.39,.77)
 }
 for(let s of [-1,1]){
 bus(s);car(s*3.4,s*15.7)
 let x=s*7.63,z=s*7;solid(x,z,1.36,1.36,2.8)
 round(root,x,1.45,z,1.36,2.9,1.36,red,.09);orb(root,x,2.87,z,1.33,.35,1.33,red)
 for(let j=0;j<4;j++){let p=group();root.add(p);p.position.set(x,0,z);p.rotation.y=j*pi/2
 sign(p,0,2.63,.69,1.16,.29,'TELEPHONE','#fff5cd','#14141b')
 for(let i=-1;i<=1;i++)for(let k=0;k<7;k++)fragile(box(p,i*.36,.46+k*.29,.689,.32,.24,.025,glass))}
 for(let x of [-13.6,13.6])for(let z of [-9,7]){
 let zz=z+s*.58;solid(x,zz,1,1,1.4)
 round(root,x,.736,zz,.945,1.198,.981,0x1e5649);round(root,x,1.33,zz,1.032,.107,1.047,0x132938)
 for(let face of [-1,1]){
   const side=x+face*.479
   for(let k=-2;k<=2;k++)box(root,side,.584,zz+k*.158,.021,.688,.042,0x164337)
   box(root,side,1.141,zz,.036,.112,.768,0xb99641)
   sign(root,side+face*.027,.861,zz,.561,.158,'♻   RECYCLE','#eff0d3','#134734',face*pi/2)
   for(let d of [-1,1])cyl(root,x+.397*face,.122,zz+d*.36,.241,.111,.241,black).rotation.z=pi/2
 }}
 }
 extensions(root,false)
 streetMarkings(root)
 streetDetails(scene,root)
 streetBays(root)
 collectProps(scene,root)
 batch(root,true)
 leafCutouts(root)
 foliage(root)
 const step=scene.userData.animate
 scene.userData.animate=t=>{wind.value=t;step(t)}
}
