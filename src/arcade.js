import {wearMap} from './surfaces.js'
import {fixture} from './streetlights.js'
import {arcadeBays} from './quarters.js'
import {fullLength,halfLength} from './bounds.js'
import {collectProps,fragile,glazing} from './breakables.js'
import {vaultedGallery,boutique,leafCutouts} from './streetscape.js'
import {arcadeDetails,windowDressing} from './landmarks.js'
import {gallery} from './gallery.js'
import {extensions} from './districts.js'
import * as T from 'three'
import {box,orb,round,cyl,pi,group,batch,blockers,paint} from './world.js'

const ivory=0xfff4de,stone=0xe0ceaf,moulding=0xb29a79,gold=0xcf994a,bronze=0x796044,ink=0x193337,glass=0x688689
const stores=['HART & HILL','BLOOM','WATERLOO','LARK','COLE & CO.','KINGSLEY','PEARL','CHANCERY','SAVILE','POLLY’S','THE STRAND','BRIXTON']
const paints=['#1c3936','#a86c61','#2d394a','#694339','#4f5a41','#694253']
function seal(p,x,y,z,w,h,draw,angle=0){
 const W=768,H=Math.ceil(768*h/w)
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:paint(W,H,draw),side:T.DoubleSide}))
 m.position.set(x,y,z);m.rotation.y=angle;p.add(m);return m
}
function label(p,x,y,z,w,h,word,bg,fg='#fff7dd',angle=0){
 return seal(p,x,y,z,w,h,(c,W,H)=>{
 c.fillStyle=bg;c.fillRect(0,0,W,H);c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg
 c.font='bold '+Math.round(.53*H)+'px Georgia,serif';c.letterSpacing='6px';c.fillText(word,W/2,H*.56,W*.94)
 c.strokeStyle='#f7dab090';c.lineWidth=2;c.strokeRect(5,5,W-10,H-10)
 },angle)
}
function floorMap(){
 return paint(1152,36*fullLength,(c,w,h)=>{
 c.translate(w/2,h/2);c.scale(36,36)
 c.fillStyle='#777081';c.fillRect(-16,-halfLength,32,fullLength)
 for(let x=-16;x<16;x++)for(let z=-halfLength;z<halfLength;z++){
 c.fillStyle='rgba(216,222,233,'+(.135+Math.random()*.12)+')';c.fillRect(x,z,.993,.993)}
 for(let i of [-8.2,-8,-3.9,3.9,8,8.2]){
 c.fillStyle='#b59455';c.fillRect(i,-halfLength,.045,fullLength)}
 for(let z of [-46,-14,0,14,46])for(let r of [3.4,3.52,3.8]){
 c.beginPath();c.arc(0,z,r,0,2*pi);c.strokeStyle='#b09566';c.lineWidth=r===3.52?.08:.025;c.stroke()}
 for(const z of [-46,-14,0,14,46]){
   c.save();c.translate(0,z)
   for(let i=0;i<96;i++){
     c.rotate(pi/48);c.fillStyle=i%4?'#b4976d70':'#795f38ad'
     c.fillRect(-.042,3.563,.084,i%4?.123:.18)
   }
   c.strokeStyle='#ac854d70';c.lineWidth=.026
   for(let i=0;i<16;i++){
     c.rotate(pi/8);c.beginPath();c.ellipse(0,1.803,.341,1.61,0,0,pi*2);c.stroke()
   }
   c.restore()
 }
 c.fillStyle='#30273d1c' 
 c.shadowColor='#241d3c4a';c.shadowBlur=42
 c.fillRect(-7.6,-2.8,15.2,4.34)
 for(let b of blockers){
 c.fillStyle='#4f413835';c.shadowBlur=25;c.shadowColor='#261a1666'
 c.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)
 }
 for(let side of [-1,1]){
 let grad=c.createLinearGradient(side*6.95,0,side*15.3,0)
 grad.addColorStop(0,'#29213600');grad.addColorStop(.08,'#44354516');grad.addColorStop(.9,'#29284028');grad.addColorStop(1,'#3b243566')
 c.fillStyle=grad;c.fillRect(side>0?6.95:-15.3,-halfLength,8.35,fullLength)}
 c.lineWidth=.016
 for(let k=0;k<500;k++){
   let u=Math.random()*32-16,v=Math.random()*fullLength-halfLength
   c.beginPath();c.moveTo(u,v)
   for(let j=0;j<23;j++){
     u+=.066+Math.random()*.082;v+=.057+.22*(Math.random()-.5)
     c.lineTo(u,v)
   }
   c.strokeStyle=k%2?'#906a4615':'#ffffff4d';c.stroke()
 }
 const img=c.getImageData(0,0,w,h)
 for(let i=0;i<img.data.length;i+=4){let delta=Math.random()*6-3;for(let j=0;j<3;j++)img.data[i+j]+=delta}
 c.putImageData(img,0,0)
 })
}
// The vaulted roof transmits the last warm light in the west. After
// closing, the glass reflects the sconces beneath its iron ribs.
function roofGlass(phase){
 return new T.ShaderMaterial({
   uniforms:{phase,clouds:{value:wearMap()}},
   vertexShader:`varying vec3 pos;
     void main(){
       pos=(modelMatrix*vec4(position,1.)).xyz;
       gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
     }`,
   fragmentShader:`uniform sampler2D clouds; uniform float phase;
     varying vec3 pos;
     void main(){
       vec3 view=normalize(pos-cameraPosition);
       vec3 air=vec3(.88,.93,1.);
       if(phase>.5){
         float mist=texture2D(clouds,view.xz*.44).r;
         float lamp=length(vec2(abs(pos.x)-5.27,mod(pos.z+4.,8.)-4.));
         if(phase<1.5){
           float sun=max(0.,dot(view,normalize(vec3(.57,1.,-.87))));
           air=mix(vec3(.46,.18,.278),vec3(1.,.518,.245),.55+.42*view.x);
           air+=vec3(1.,.58,.29)*pow(sun,12.);
           air*=.65+mist*.55;
         }else{
           air=vec3(.013,.043,.115)*(.82+.66*mist);
           air+=vec3(.096,.143,.203)*pow(1.-view.y,3.);
         }
         air+=vec3(.49,.22,.058)*exp(-.93*lamp);
       }
       gl_FragColor=vec4(air,1.);
       #include <colorspace_fragment>
     }`
 })
}
export function arcade(scene){
 const roof=roofGlass(scene.userData.timeOfDay)
 const root=group(),mirror=group(),bud=new T.IcosahedronGeometry(.5,0)
 scene.add(root,mirror)
 scene.background=new T.Color(0xcfcde0)
 scene.fog=new T.FogExp2(0x98989c,.012)
 const sun=new T.DirectionalLight(0xffe3b3,2.05);sun.position.set(-7,11,4)
 scene.add(new T.HemisphereLight(0xd9e8ff,0xdbbf9c,1.57),sun)
 const fern=paint(512,128,(c,w,h)=>{
 c.fillStyle='white'
 c.fillRect(0,61,w,6)
 for(let i=0;i<37;i++){
   const x=i*13
   for(let s of [-1,1]){
     c.beginPath();c.moveTo(x,64);c.lineTo(x+15,64)
     c.quadraticCurveTo(x+24,64+s*42,x+52,64+s*65)
     c.quadraticCurveTo(x+17,64+s*53,x,64);c.fill()
   }
 }})
 const ceiling=new T.MeshBasicMaterial({color:0xfffbea})
 function solid(x,z,w,d,h){blockers.push({x,z,w,d,h})}
 function shop(x,z,yaw,n,width=8){
 const p=group();root.add(p);p.position.set(x,0,z);p.rotation.y=yaw
 windowDressing(p,n,width)
 for(let k=-2;k<=2;k++)glazing(p,k*width/6,1.52,.075,width/6-.066,2.814)
 const w=width,ac=parseInt(paints[n%6].slice(1),16)
 box(p,0,4.9,-2.5,w,9.8,.32,stone)
 box(p,0,.015,-1.15,w,.03,2.32,moulding)
 box(p,0,2.17,-2.27,w-.45,3.9,.13,ac)
 box(p,0,3.68,-1,w,.21,2.2,stone)
 for(let k=0;k<6;k++){
 const u=(k-2.5)*w/6
 box(p,u,1.64,.025,.058,3.29,.105,bronze)
 box(p,u,2,-2.16,.05,3.15,.04,gold)
 box(p,u,2.59,-2.14,w/6-.16,.68,.09,k%2?moulding:stone)
 for(let j=0;j<2;j++){
 box(p,u,1.15+j*.79,-1.96,1.09,.048,.36,gold)
 box(p,u,1.39+j*.79,-1.93,.54,.4,.26,[0xa46445,0xeadbc1,0x162535,0x384232][(k+j+n)%4])}
 }
 for(let s of [-1,1]){
 box(p,s*(w/2-.2),2.2,0,.36,4.4,.48,ivory)
 box(p,s*w*.292,.51,-.8,w*.313,1,1,ivory)
 box(p,s*w*.292,1.03,-.8,w*.33,.08,1.09,gold)
 boutique(p,s*w*.232,n,ac)
 box(p,s*w*.292,2.92,.104,w*.365,.055,.061,gold)
 }
 // Fascia mouldings and a warm row of lights behind the shop glass.
 for(const k of [-1,1]){
   box(p,0,3.77+k*.441,.219,w-.47,.038,.072,gold)
   box(p,k*(w/2-.38),2.12,.195,.082,4.09,.085,bronze)
 }
 for(let i=-2;i<=2;i++){
   cyl(p,i*w/6,3.24,-.683,.426,.16,.426,bronze)
   cyl(p,i*w/6,3.139,-.683,.342,.048,.342,ceiling)
 }
 box(p,0,3.77,.07,w-.45,.94,.25,ac)
 label(p,0,3.76,.21,w-.62,.81,stores[n%stores.length],paints[n%6])
 if(n%3===1)for(let k=0;k<16;k++){
 let u=(k-7.5)*(w-.58)/16
 box(p,u,3.12,.54,(w-.58)/16,.075,1.08,k%2?ac:ivory).rotation.x=.26
 box(p,u,2.893,1.045,(w-.58)/16,.234,.06,k%2?ac:ivory)}
 box(p,0,4.27,.22,w,.14,.86,gold)
 box(p,0,6.8,0,w,4.9,.22,stone)
 for(let k=-2;k<=2;k++){
 let xx=k*w/5
 box(p,xx,6.57,.18,w/5-.18,2.7,.11,ink)
 fragile(box(p,xx,6.58,.26,w/5-.27,2.58,.11,(k+n)%3?glass:0xc3ae8a))
 box(p,xx,6.57,.33,.042,2.58,.06,bronze)
 box(p,xx,7.23,.33,w/5-.23,.045,.06,bronze)}
 box(p,0,8.43,.25,w,.32,.78,ivory)
 }
 function palm(x,z,h){
 const p=group();root.add(p);p.position.set(x,0,z)
 cyl(p,0,.57,0,1.88,1.02,1.88,ivory)
 cyl(p,0,.14,0,1.86,.18,1.86,bronze)
 cyl(p,0,1.03,0,1.95,.084,1.95,gold)
 cyl(p,0,1.08,0,1.76,.05,1.76,0x483926)
 cyl(p,0,h*.5+.48,0,.21,h-1,.21,0x8f6543)
 for(let i=0;i<15;i++)cyl(p,0,1.14+i*(h-1.24)/15,0,.236,.032,.236,0x704827)
 for(let i=0;i<38;i++){
 let a=i*2.4,high=i<21,l=high?1.9+.58*Math.sin(i*19):.66
 let base=high?h:1.03,verts=[],idx=[],uv=[]
 for(let j=0;j<=10;j++){
 let t=j*.1,y=base+Math.sin(t*2.85)*(.62+i%3*.22)*(high?1:.68)-t*t*(high?1.03:.17)
 for(let s=-1;s<=1;s++){
 let off=s*(high?.39:.118)*Math.sin(pi*t)**.58*(j%2?.83:1)
 verts.push(Math.sin(a)*l*t+Math.cos(a)*off,y-Math.abs(off)*.43,Math.cos(a)*l*t-Math.sin(a)*off)
 uv.push(t,(s+1)/2)
 if(j&&s<1){let n=j*3+s+1;idx.push(n-3,n,n+1,n-3,n+1,n-2)} }}
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 const leaf=new T.Mesh(geo,new T.MeshLambertMaterial({map:high?fern:null,color:[0x236240,0x356d31,0x627d32,0x173c27][i%4]}))
 p.add(leaf)}
 solid(x,z,1.9,1.9,1.17)
 }
 function pillar(x,z){
 box(root,x,4.2,z,1.23,8.4,1.23,ivory)
 for(let [y,w,h,col] of [[.14,1.52,.28,bronze],[.51,1.39,.49,stone],[.82,1.43,.08,gold],[3.98,1.39,.1,gold],[4.12,1.61,.21,stone],[4.31,1.84,.17,ivory],[8.13,1.48,.19,gold],[8.34,1.76,.27,ivory]])box(root,x,y,z,w,h,w,col)
 for(let s of [-1,1])for(let k of [-1,1])box(root,x+s*.602,2.38,z+k*.602,.065,3.13,.065,gold)
 // Fluted pilasters and stepped bronze collars on the central gallery.
 for(const k of [-1,1]){
   for(let i=-3;i<=3;i++){
     cyl(root,x+i*.151,2.376,z+k*.618,.064,2.738,.064,stone)
     cyl(root,x+k*.618,2.376,z+i*.151,.064,2.738,.064,stone)
   }
 }
 for(const y of [.915,3.829]){
   box(root,x,y,z,1.31,.08,1.31,bronze)
   box(root,x,y+.065,z,1.34,.048,1.34,gold)
 }
 solid(x,z,1.44,1.44,8.4)
 }
 function banner(x,z,n){
 box(root,x,6.89,z,1.88,.063,.085,gold)
 for(let side of [-1,1])seal(root,x,5.18,z+side*.015,1.68,3.35,(c,w,h)=>{
 c.fillStyle=n?'#143b36':'#70243a';c.fillRect(0,0,w,h);c.strokeStyle='#d9b66f';c.lineWidth=7;c.strokeRect(22,22,w-44,h-44)
 c.translate(w/2,h*.43);c.textAlign='center';c.fillStyle='#ffd996'
 c.font='320px serif';c.fillText('♛',0,0)
 c.font='bold 123px Georgia';c.fillText('CROWN',0,183);c.font='65px Georgia';c.fillText('A R C A D E',0,280)
 c.fillRect(-140,388,280,4);c.font='47px Georgia';c.fillText('LONDON    •    SW9',0,533)
 },side<0?pi:0)
 }
 for(let s of [-1,1]){
 for(let i=-2;i<12;i++)if(s<0||i!==4&&i!==5)shop(15.32*s,-36+i*8,-s*pi/2,(i+12)%12+(s>0?6:0))
 for(let i=0;i<4;i++)shop(-11.49+i*7.66,s*(halfLength+.32),s>0?pi:0,i+4,7.66)
 for(let z of [-16,-8,0,8,16])pillar(s*7.5,z)
 for(let z of [-12,0,12])palm(11.15*s,z,3.25)
 for(let z of [-15,15])palm(s*6.05,z,4.45)
 for(let z of [-10,10])banner(s*6.05,z,s*z>0)
 // Upper rail and gallery lighting
 box(root,s*11.47,4.56,0,8.17,.57,fullLength+.6,ivory)
 box(root,s*7.39,4.76,0,.12,.078,fullLength+.6,gold)
 box(root,s*7.43,5.95,0,.102,.092,fullLength+.6,bronze)
 box(root,s*7.44,5.39,0,.08,.06,fullLength+.6,gold)
 for(let i=-74;i<=74;i++)box(root,s*7.43,5.37,i*.75,.05,1.1,.049,gold)
 for(let z=-54;z<=54;z+=4){
 box(root,s*11,4.254,z,.16,.042,2.46,ceiling)
 box(root,s*14.34,4.255,z,.14,.04,2.43,ceiling)}
 box(root,s*7.55,8.57,0,.56,.34,fullLength+1,stone)
 box(root,s*11.49,8.79,0,8.37,.21,fullLength+1,ivory)
 box(root,s*3.84,10.42,0,8.43,.05,fullLength+1,roof).rotation.z=-s*.427
 for(let z=-54;z<=54;z+=3)box(root,s*3.8,10.31,z,8.45,.16,.102,ivory).rotation.z=-s*.427
 for(let k=1;k<=4;k++)box(root,s*k*1.83,12.01-k*.83,0,.081,.11,fullLength+1,bronze)
 for(let z of [-20,-4,4,20]){
 const x=s*10
 const bench=group();root.add(bench);bench.position.set(x,0,z)
 fragile(bench,'bench',[1.26,3.48,.62])
 round(bench,0,.48,0,1.222,.123,3.449,0x835034)
 for(let j=-3;j<=3;j++){
   let u=j*.18
   box(bench,u,.57,0,.166,.077,3.466,j%2?0xb16c3c:0xc07c47)
   for(let k of [-1,1])cyl(bench,u,.61,k*1.25,.032,.007,.032,bronze)
 }
 for(let k of [-1,1])box(bench,0,.249,k*1.24,1.16,.48,.13,bronze)

 }
 }
 // Ribbed glass pendants, ceiling rosettes and suspension rods.
 const opal=new T.MeshBasicMaterial({color:0xffe5af})
 for(const s of [-1,1])for(let z=-48;z<=48;z+=8){
   const x=s*5.27
   fixture(scene,x,6.69,z,6.8,'#ffc168',1.26)
   cyl(root,x,8.312,z,.043,2.44,.043,bronze)
   cyl(root,x,9.379,z,.37,.09,.37,gold)
   cyl(root,x,7.095,z,.394,.164,.394,bronze)
   cyl(root,x,6.694,z,.532,.661,.532,opal)
   for(const y of [6.353,6.456,6.996])cyl(root,x,y,z,.599,.058,.599,gold)
   for(let k=0;k<8;k++){
     const a=k*pi/4
     box(root,x+.269*Math.sin(a),6.713,z+.269*Math.cos(a),.034,.637,.034,bronze)
   }
   orb(root,x,6.29,z,.35,.184,.35,gold)
 }
 vaultedGallery(root)
 gallery(scene,root)
 // Station-style clock hung above the junction
 for(let s of [-1,1]){
 box(root,0,8.38,7*s,15,.155,.15,gold)
 cyl(root,0,7.26,7*s,.086,2.29,.086,bronze)
 cyl(root,0,6.02,7*s,2.65,.29,2.65,bronze).rotation.x=pi/2
 cyl(root,0,6.02,7*s,2.54,.31,2.54,gold).rotation.x=pi/2
 for(let k of [-1,1]){
 const face=seal(root,0,6.02,7*s+k*.17,2.4,2.4,(c,w,h)=>{
 c.fillStyle='#fff8d9';c.beginPath();c.arc(384,384,384,0,pi*2);c.fill()
 c.translate(384,384);c.fillStyle='#173134';c.textAlign='center';c.font='bold 68px Georgia'
 for(let j=0;j<60;j++){
 c.fillRect(-3,-363,6,j%5?19:38)
 if(j%5===0)c.fillText(j?j/5:12,0,-257)
 c.rotate(pi/30)}
 c.font='23px Georgia';c.fillText('CROWN',0,135)
 c.rotate(-1);c.fillRect(-12,-213,24,240);c.rotate(2.06);c.fillRect(-8,-311,16,341)
 },k>0?0:pi);face.material.alphaTest=.5
 }}
 // Central directory and flanking palms
 for(let s of [-1,1]){
 const x=s*4.1,z=0
 box(root,x,1.39,z,1.98,2.78,.48,bronze)
 box(root,x,1.37,z,1.89,2.64,.5,gold)
 for(let side of [-1,1])seal(root,x,1.38,z+.26*side,1.79,2.54,(c,w,h)=>{
 c.fillStyle='#153936';c.fillRect(0,0,w,h);c.fillStyle='#f8db9a';c.textAlign='center';c.font='76px Georgia';c.fillText('CROWN',w*.5,132);c.font='36px Georgia';c.fillText('A R C A D E',w*.5,198)
 c.fillRect(48,255,672,3);c.textAlign='left';c.font='39px B'
 ;['←   High Street','↑    South Gallery','→   The Terrace','↑    Underground','→   Cash machines'].forEach((a,i)=>c.fillText(a,76,390+i*130))
 },side>0?0:pi)
 solid(x,z,2,.58,2.78)
 }
 extensions(root,true)
 arcadeDetails(scene,root)
 arcadeBays(root)
 collectProps(scene,root)
 // Keep the main silhouettes in the reflection and skip shelf details.
 const proxy=group()
 root.updateMatrixWorld(true)
 root.traverse(o=>{
   if(!o.isMesh||!o.material.isMeshLambertMaterial||o.material.map)return
   const dim=o.scale.toArray().sort((a,b)=>b-a)
   if(dim[0]<1.2||dim[1]<.12)return
   const q=o.clone()
   o.matrixWorld.decompose(q.position,q.quaternion,q.scale)
   proxy.add(q)
 })
 batch(proxy)
 batch(root,true)
 // Clear glass while a helicopter is up: draw the roof first and let anything
 // above it show through. The ribs and shops still cover it.
 const panes=[]
 root.traverse(o=>{if(o.material===roof)panes.push(o)})
 scene.userData.openRoof=open=>{
   roof.depthWrite=!open
   for(const o of panes)o.renderOrder=open?-10:0
 }
 leafCutouts(root)
 // Soft occlusion at the base of displays and along the gallery edges.
 for(const mesh of root.children){
   if(!mesh.isMesh||!mesh.material.vertexColors)continue
   const m=mesh.material
   if(m.map===fern){m.alphaTest=.5;m.side=T.DoubleSide}
   m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 showroom;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nshowroom=position;')
    shader.fragmentShader='varying vec3 showroom;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float lobby=smoothstep(6.9,11.,abs(showroom.x));
    float occlusion=1.-.46*exp(-max(0.,showroom.y)*2.1);
    float wallshade=smoothstep(13.75,17.8,abs(showroom.x)) + smoothstep(54.9,58.3,abs(showroom.z));
    float under=exp(-abs(4.18-showroom.y)*2.5)*lobby;


    vec3 tint=mix(vec3(1.02,1.,.98),vec3(.68,.73,.84),min(1.,lobby*.53+wallshade*.4));
    outgoingLight*=tint*occlusion*(1.-under*.45);
    vec3 point=vec3(abs(showroom.x)-5.27,showroom.y-6.72,mod(showroom.z+4.,8.)-4.);
    outgoingLight+=vec3(.8,.43,.135)*exp(-length(point)*1.53);
    outgoingLight+=vec3(.014,.01,.005)*sin(showroom.y*2.);
    #include <opaque_fragment>`)
   }
 }
 // Render the inverted architecture through a translucent polished tile layer.
 for(const o of proxy.children)if(o.isMesh&&o.material.vertexColors&&!o.material.map){
 const copy=new T.Mesh(o.geometry,new T.MeshBasicMaterial({vertexColors:true,fog:true}))
 mirror.add(copy)}
 mirror.scale.y=-1
 const floor=new T.Mesh(new T.PlaneGeometry(32,fullLength),new T.MeshBasicMaterial({map:floorMap(),transparent:true,opacity:.77}))
 floor.name='marble';floor.rotation.x=-pi/2;floor.renderOrder=-2;scene.add(floor)
}
