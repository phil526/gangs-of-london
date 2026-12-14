import {fixture} from './streetlights.js'
import {doubleDecker,patrolCar} from './vehicles.js'
import {cable,downpipe,scatter} from './dressing.js'
import {daylight} from './sky.js'
import {masonry,asphalt,flags,brick} from './materials.js'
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
 daylight(scene)
 scene.fog=new T.FogExp2(0xa7b6c3,.012)
 const glass=new T.MeshLambertMaterial({map:paint(512,256,(c,w,h)=>{
 const grad=c.createLinearGradient(0,0,36,h)
 grad.addColorStop(0,'#688197');grad.addColorStop(.55,'#3c5267');grad.addColorStop(1,'#162239')
 c.fillStyle=grad;c.fillRect(0,0,w,h)
 for(let i=0;i<10;i++){let x=i*54,y=60+rand()*120;c.fillStyle='#111a2e66';c.fillRect(x,y,54,h);for(let j=0;j<3;j++){c.fillStyle='#f2e6d222';c.fillRect(x+10+j*14,y+8,7,12)}}
 c.transform(1,0,-.52,1,0,0);c.fillStyle='#fff9df20';c.fillRect(135,0,69,h);c.fillRect(218,0,16,h);c.fillRect(484,0,28,h)
 })})
 const bricks=[0xe4d1cb,0xf6f3dd,0xc8c6c5,0xfff6e6,0xd4c4c3].map(c=>masonry(brick,c))
 box(root,0,-.09,0,32,.18,fullLength+2,masonry(asphalt))
 const paving=masonry(flags)
 function solid(x,z,w,d,h){blockers.push({x,z,w,d,h});shadow(root,x,z,w*1.75+1,d*1.5+1)}
 const litFlat=new T.MeshBasicMaterial({color:0xf6bc79})
 const shops=['CHICKEN PALACE','BOSS BARBERS','OFF LICENCE','BRIXTON SOCIAL','NEWS & FOOD','FISH & CHIPS','SOUTH LONDON FC','24/7 LOCAL','HIGH ST PIZZA','THE CROWN','BRIXTON BAKES','KICKS']
 const colours=[0xb51e25,0x20344b,0x13836e,0x742237,0x26529c,0xa43222]
 const html=n=>'#'+n.toString(16).padStart(6,'0')
 function building(x,z,angle,i){
 let p=group();root.add(p);p.position.set(x,0,z);p.rotation.y=angle
 // Floor counts fix the number and order of breakable panes for every peer.
 const h=[13,10,16,16,13,10,10,16,13,10,13,16][i%12],colour=colours[i%6]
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
 box(p,u,y,.05,1.34,1.8,.05,rand()<.13?litFlat:0x344157)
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
 downpipe(p,3.798,3.93,.168,h-4.17)
 cable(p,[[-4,4.55,.2],[-2.2,4.44,.31],[.7,4.475,.255],[3.37,4.59,.23],[4,4.55,.2]])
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
 for(let i=-2;i<12;i++)if(s<0||i!==4&&i!==5)building(s*15.7,i*8-36,-s*pi/2,(i+12)%12+(s===1?6:0))
 for(let i=0;i<4;i++)building(i*8-12,s*(halfLength+.7),s>0?pi:0,i+3)
 for(let i=0;i<10;i++){
 let x=s*(22+rand()*17),z=rand()*104-52,h=15+rand()*17
 if(i<3){x=i*14-12;z=s*66}
 if(x>0&&Math.abs(z)<13)x=Math.max(36,x)
 box(root,x,h/2,z,8,h,8,0x948577)
 for(let y=2;y<h;y+=2.6){box(root,x,y,z,8.04,1.3,8.04,0x596070);box(root,x,y-.8,z,8.4,.24,8.4,cream)}
 for(let j=-3;j<=3;j+=2)box(root,x+j,h/2,z,1,h,8.14,0x847363)
 }
 for(let z of [-51,-35,-19,-5,9,20,35,51]){
 const x=s*6.6; cyl(root,x,2.9,z,.14,5.8,.14,metal);cyl(root,x,.55,z,.26,1.1,.26,black)
 box(root,x-s*.68,5.84,z,1.48,.1,.14,metal);box(root,x-s*1.48,5.76,z,.86,.16,.36,black)
 box(root,x-s*1.48,5.66,z,.78,.08,.32,new T.MeshBasicMaterial({color:0xfff5ce}))
 fixture(scene,x-s*1.48,5.58,z,7.7)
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
 for(let s of [-1,1]){
 doubleDecker(root,s*3.45,-s*5.7,s)
 solid(s*3.45,-s*5.7,2.68,8.2,4.4)
 patrolCar(root,s*3.4,s*15.7)
 solid(s*3.4,s*15.7,2,4.5,1.65);blockers.at(-1).car=true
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
 for(const z of [-44,-31,3,25,44]){
   // Spans between opposing terraces and a drop to the corner junction.
   cable(root,[[-15.5,9.31,z],[-8,7.88,z+.43],[0,7.46,z+.83],[9,7.94,z+1.74],[15.5,9.23,z+2.04]],.028)
   cable(root,[[-15.5,9.49,z],[-8,8.36,z-.67],[0,8.05,z-1.47],[9,8.43,z-2.42],[15.5,9.48,z-3.21]],.022)
 }
 for(const side of [-1,1])for(const z of [-47,-30,31,48]){
   const x=side*13.11
   solid(x,z,.29,.29,3.45)
   cyl(root,x,1.71,z,.235,3.45,.235,0x504538)
   tree(root,x,z)
   for(let j=-3;j<=3;j++)box(root,x+j*.123,.025,z,.087,.019,.965,metal)
 }
 scatter(root)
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
