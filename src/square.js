// A compressed SW1 plaza. The south approach looks past the column to the gallery.
import * as T from 'three'
import {group,box,orb,cyl,round,sign,batch,blockers,pi,shadow} from './world.js'
import {daylight} from './sky.js'
import {masonry,flags,slab,brick,asphalt} from './materials.js'
import {glazing,collectProps} from './breakables.js'
import {tree,foliage,wind,bistro} from './landmarks.js'
import {flowerBox,leafCutouts} from './streetscape.js'

export const SQUARE=5
const both=[-1,1],cream=0xe2d7bc,stone=0xb4ada0,pale=0xf8edd2,iron=0x202e34,bronze=0x3f4941,gold=0xe3b450,glass=0x455766,red=0xc12525
function at(parent,x,z,yaw=0){
 const p=group();parent.add(p);p.position.set(x,0,z);p.rotation.y=yaw;return p
}
function wall(x,z,w,d,h){blockers.push({x,z,w,d,h})}

function lion(parent,x,z,angle){
 const p=at(parent,x,z,angle)
 box(p,0,.52,0,1.47,1.04,2.52,stone)
 box(p,0,1.055,0,1.6,.14,2.65,cream)
 orb(p,0,1.58,-.21,.99,.91,2.02,bronze)
 orb(p,0,1.99,.48,1.04,1.3,1.02,bronze)
 for(let j=0;j<14;j++){
   const a=j*pi/7
   orb(p,.45*Math.cos(a),2.12+.51*Math.sin(a),.55,.27,.47,.44,bronze).rotation.z=a-pi/2
 }
 orb(p,0,2.29,.83,.76,.82,.71,0x51584a)
 for(const s of both){
   orb(p,s*.36,1.34,.63,.31,.34,1.53,bronze)
   orb(p,s*.36,1.29,1.26,.38,.31,.52,bronze)
   orb(p,s*.38,1.49,-.74,.49,.68,.98,bronze)
   orb(p,s*.328,2.56,.83,.202,.221,.125,bronze)
   orb(p,s*.143,2.15,1.107,.316,.285,.271,0x626457)
   orb(p,s*.177,2.37,1.134,.106,.067,.055,iron)
 }
 orb(p,0,2.236,1.235,.191,.125,.077,iron)
}
function monument(root){
 const z=8,p=at(root,0,z)
 for(let i=0;i<4;i++)box(p,0,.123+.244*i,0,7.8-i*.67,.25,7.8-i*.67,stone)
 box(p,0,2.7,0,4.4,3.6,4.4,masonry(slab,0xe2dfd6))
 wall(0,z,7.65,7.65,1.03);wall(0,z,4.55,4.55,4.85)
 for(const s of both)for(const k of both){
   lion(p,3.18*k,3.06*s,s===1?pi*.25*k:pi-pi*.25*k)
   wall(k*3.18,z+s*3.06,2.25,2.25,1.98)
 }
 for(let i=0;i<4;i++){
   const face=at(p,0,0,i*pi/2)
   box(face,0,2.64,2.226,3.67,2.35,.09,bronze)
   for(let j=-7;j<=7;j++){
     const h=1.03+.28*Math.sin(j*2.35)
     box(face,j*.217,2.24+h*.21,2.285,.14,h,.06,0x56635b).rotation.z=j*.06
     orb(face,j*.217,2.4+h*.55,2.29,.203,.213,.145,0x56635b)
   }
   sign(face,0,4.07,2.221,2.16,.28,'T R A F A L G A R   •   1 8 0 5','#454b43','#e8d098')
 }
 for(const [y,w,h,c] of [[1.13,5.12,.33,cream],[4.51,4.86,.31,cream],[4.81,5.25,.29,stone],[5.06,4.74,.22,cream],[23.02,3.45,.27,bronze],[23.29,3.88,.27,stone],[23.64,3.23,.46,cream]])box(p,0,y,0,w,h,w,c)
 for(const [y,d,h,c] of [[5.3,4.07,.26,stone],[5.59,3.64,.32,cream],[5.84,3.23,.16,stone],[6,3.18,.18,pale],[21.78,2.78,.22,stone],[22.12,3.04,.47,bronze],[22.57,3.46,.35,bronze]])cyl(p,0,y,0,d,h,d,c)
 box(p,0,13.88,0,1,1,1,cream,new T.CylinderGeometry(1.19,1.42,15.8,32))
 wall(0,z,2.58,2.58,26)
 for(let i=0;i<24;i++){
   const q=at(p,0,0,i*pi/12)
   cyl(q,0,13.89,1.307,.129,15.7,.129,0xcabfa9).rotation.x=-.014
   orb(q,0,22.32,1.48,.36,1.34,.39,bronze).rotation.x=.48
 }
 // Carved figure and folded cloak.
 const figure=0x868b80
 for(const s of both)cyl(p,s*.22,24.55,0,.345,1.42,.42,figure).rotation.z=s*.087
 box(p,0,25.59,0,1,1,1,figure,new T.CylinderGeometry(.44,.7,1.64,9))
 orb(p,0,26.67,0,.57,.73,.56,figure)
 orb(p,0,26.99,0,1.02,.27,.55,figure)
 orb(p,-.47,25.6,0,.43,1.56,.48,figure).rotation.z=-.2
 orb(p,.46,25.48,-.31,.53,2.02,.6,figure).rotation.z=.2
}

function gallery(root){
 const p=at(root,0,-58)
 box(p,0,6,-2,54,14,5,cream)
 for(let i=-6;i<=6;i++){
   box(p,i*4,8,.66,2.45,5,.21,glass)
   box(p,i*4,8,.79,.09,5,.14,cream)
   box(p,i*4,8,.79,2.47,.1,.11,cream)
   box(p,i*4,11,.8,3,.29,.63,pale)
 }
 for(let i=-7;i<=7;i+=2){
   const x=i*1.48
   cyl(p,x,7.87,1.16,1.08,8.1,1.08,pale)
   for(const y of [4.18,11.53,11.81])cyl(p,x,y,1.16,1.5,.26,1.5,stone)
   for(let j=-2;j<=2;j++)cyl(p,x+j*.188,7.92,1.68-j*j*.035,.093,7.2,.093,cream)
 }
 for(const [y,w,h] of [[3.94,26,.44],[12.22,26,.62],[13.35,56,.51],[13.84,26,.41]])box(p,0,y,.76,w,h,2.41,pale)
 sign(p,0,12.8,1.981,21,.72,'T H E   N A T I O N A L   G A L L E R Y','#c7b797','#302e2c')
 const shape=new T.Shape()
 shape.moveTo(-13,14);shape.lineTo(0,17.57);shape.lineTo(13,14);shape.closePath()
 box(p,0,0,1.24,1,1,1,cream,new T.ExtrudeGeometry(shape,{depth:.57,bevelEnabled:false}))
 for(const s of both){
   box(p,s*6.6,15.9,1.55,13.92,.36,1.23,pale).rotation.z=-s*.265
   sign(p,s*16,7.7,1.1,2.84,7.98,'ART',s===1?'#98312b':'#284767','#fff6db')
 }
 cyl(p,0,15,-5,12,5,12,stone)
 for(let i=0;i<18;i++){
   const q=at(p,0,-5,i*pi/9)
   box(q,0,16,6,1.12,2.54,.13,iron)
   cyl(q,.92,16,5.99,.47,3.38,.47,pale)
 }
 for(let i=0;i<3;i++)cyl(p,0,17.42+i*.25,-5,12.86-i*.36,.24,12.86-i*.36,cream)
 orb(p,0,17.8,-5,11.94,11,11.94,0x567468)
 cyl(p,0,23.77,-5,1.94,2.35,1.94,cream)
 orb(p,0,24.98,-5,2.21,2.01,2.21,0x415c55)
 cyl(p,0,26,-5,.128,2.56,.128,gold)
}
function fountain(root,x,z,mist){
 const p=at(root,x,z)
 for(const [y,w,h,c] of [[.28,8.58,.55,stone],[.58,8.95,.15,pale],[.669,8.46,.038,0x438384],[.9,2.72,.45,bronze],[1.48,1.18,1.18,bronze],[2.02,3.61,.19,bronze],[2.16,3.92,.14,0x576e60],[2.7,.52,1.13,bronze],[3.29,1.9,.17,bronze]])cyl(p,0,y,0,w,h,w,c)
 // Overlapping strips keep collision close to the round lip.
 for(const [w,d] of [[8.8,3.6],[7.3,6.6],[4.8,8.4]])wall(x,z,w,d,.68)
 wall(x,z,1.6,1.6,3.4)
 for(let i=0;i<12;i++){
   const q=at(p,0,0,pi*i/6)
   const curve=new T.QuadraticBezierCurve3(new T.Vector3(0,2.21,1.84),new T.Vector3(0,2.68,2.81),new T.Vector3(0,.7,3.51))
   box(q,0,0,0,1,1,1,0xbce5dd,new T.TubeGeometry(curve,12,.027,4))
   orb(q,0,.699,3.51,.64,.068,.66,0xbce6db)
 }
 const water=new T.Mesh(new T.CircleGeometry(4.17,48),mist.water)
 water.position.y=.705;water.rotation.x=-pi/2;p.add(water)
 const spray=new T.Points(mist.geo,mist.mat)
 spray.frustumCulled=false;mist.stage.add(spray);spray.position.set(x,0,z)
}
function waterworks(stage){
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(960*3),3)
 geo.setAttribute('position',pos)
 const mat=new T.PointsMaterial({color:0xf0ffff,size:.085,opacity:.74,transparent:true,depthWrite:false})
 const clock={value:0}
 const water=new T.ShaderMaterial({uniforms:{clock},vertexShader:'varying vec2 p; void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 p;uniform float clock;
 void main(){
   float r=length(p);
   float v=sin(22.*r-4.*clock+sin(p.x*13.+clock)*1.6+cos(p.y*8.))*.5+.5;
   vec3 sea=mix(vec3(.028,.23,.234),vec3(.16,.46,.45),v*.53+.4*sin(p.x+p.y+clock*.6));
   gl_FragColor=vec4(sea+vec3(.66,.81,.84)*pow(v,18.)*.52,1.);
   #include <colorspace_fragment>
 }`})
 function update(t){
   clock.value=wind.value=t
   for(let i=0;i<960;i++){
     const u=(i*.618+t*(.67+.21*Math.sin(i)))%1,a=i*2.4,inner=i<460
     const r=inner?u*(.8+.4*Math.sin(i*6.2)):.9+u*(.92+.17*Math.sin(i))
     const y=inner?3.34+u*(6.93+1.6*Math.sin(i)-8.06*u):3.36+u*(.85-2.1*u)
     pos.setXYZ(i,r*Math.sin(a),y,r*Math.cos(a))
   }
   pos.needsUpdate=true
 }
 update(0);stage.userData.animate=update
 return {geo,mat,stage,water}
}

function frontage(root,x,z,angle,i){
 const p=at(root,x,z,angle),h=13+3*(i%3)
 const names=['WHITEHALL','CHARING CROSS','THE NELSON','WEST STRAND','NORTHUMBERLAND','SW1 BOOKS','ST MARTIN’S']
 box(p,0,h/2,-3,13.99,h,6,i%3===1?masonry(brick):[cream,stone,0xcbb99b][i%3])
 for(let j=-2;j<=2;j++){
   const u=j*2.63
   box(p,u,1.87,.06,2.16,3.68,.2,iron)
   box(p,u,2,.187,1.88,2.96,.088,glass)
   box(p,u,2,.235,.05,3,.065,gold)
   for(let y=6;y<h-1;y+=3.15){
     box(p,u,y,.064,1.79,2.38,.18,pale)
     box(p,u,y,.17,1.44,2.11,.09,(i+j+Math.floor(y))%8?glass:0xffc782)
     box(p,u,y,.23,.066,2.13,.042,cream)
     box(p,u,y+.21,.23,1.5,.085,.046,cream)
     box(p,u,y-1.22,.19,2.01,.19,.44,stone)
   }
 }
 for(let j=-3;j<3;j++)box(p,j*2.63+1.315,2.21,.218,.35,4.42,.42,cream)
 for(const y of [4.46,h-.58,h])box(p,0,y,.123,14,.3,.82,pale)
 box(p,0,3.84,.29,13.98,.84,.36,i%2?0x1a3f3c:0x4c2b28)
 sign(p,0,3.84,.49,8.6,.66,names[i%7],i%2?'#1a3f3c':'#4c2b28','#ffde92')
 for(const k of both){
   box(p,k*4.48,h+.55,-1.07,.94,1.2,.97,stone)
   for(let j=-1;j<=1;j++)cyl(p,k*4.48+j*.27,h+1.43,-1,.21,.64,.21,0xa36748)
 }
}
function bus(root,x,z,s){
 const p=at(root,x,z,s===1?0:pi)
 wall(x,z,2.74,9.36,4.39)
 shadow(root,x,z,4.4,11)
 round(p,0,2.38,0,2.71,4.02,9.28,red,.23)
 for(const k of both){
   for(const y of [1.63,3.46]){
     box(p,k*1.36,y,0,.044,1.22,9.06,iron)
     for(let i=-3;i<=3;i++)glazing(p,k*1.392,y,i*1.272,1.18,1.07,k*pi/2)
     box(p,0,y,k*4.643,2.57,1.16,.065,iron)
     for(const j of both)glazing(p,j*.612,y,4.69*k,1.16,1,k===1?0:pi)
   }
   sign(p,k*1.373,2.56,0,7.23,.47,'THE WEST END     /     WC2','#1d3341','#ffedba',k*pi/2)
   sign(p,0,2.51,k*4.68,2.5,.51,'Trafalgar Sq    24','#142029','#ffca71',k===1?0:pi)
   for(const j of both){
     cyl(p,k*1.24,.54,j*3,.98,.4,.98,iron).rotation.z=pi/2
     cyl(p,k*1.458,.54,j*3,.54,.045,.54,stone).rotation.z=pi/2
     round(p,j*1.034,.73,k*4.65,.36,.19,.056,k>0?0xfdf3cd:0xbe180e,.02)
   }
 }
}
function lamp(root,x,z){
 const p=at(root,x,z)
 wall(x,z,.39,.39,4.55)
 for(const [y,d,h] of [[.53,.36,1.06],[1.09,.45,.14],[2.35,.14,2.8],[3.66,.24,.26],[3.91,.6,.12],[4.65,.73,.14],[4.86,.17,.37]])cyl(p,0,y,0,d,h,d,iron)
 cyl(p,0,1.16,0,.36,.063,.36,gold)
 box(p,0,4.28,0,1,1,1,new T.MeshBasicMaterial({color:0xffdf9a}),new T.CylinderGeometry(.32,.22,.68,6))
 for(let j=0;j<6;j++)cyl(p,.26*Math.sin(j*pi/3),4.28,.26*Math.cos(j*pi/3),.045,.71,.045,iron)
}
export function square(stage){
 daylight(stage);stage.fog=new T.FogExp2(0xc1c8cb,.009)
 const root=at(stage,0,0),mist=waterworks(stage)
 box(root,0,-.11,0,50,.2,114,masonry(asphalt))
 box(root,0,-.064,0,33,.13,112,masonry(flags,0xf3e9d8))
 for(let i=-2;i<=2;i++)frontage(root,i*14,57,pi,3+i)
 gallery(root);monument(root)
 for(const s of both){
   fountain(root,s*9,-6,mist)
   for(let i=0;i<8;i++)frontage(root,s*24.7,i*14-49,-s*pi/2,i+(s>0?1:3))
   box(root,s*16.5,.013,0,.27,.042,112,cream)
   for(const w of [16.88,17.08,23.66])box(root,s*w,.001,0,.085,.018,111,0xebb63e)
   for(let i=-12;i<=12;i++)box(root,s*20,.004,i*4.46,.11,.021,1.66,pale)
   for(const k of both){
     bus(root,s*18.64,k*26+s*3,k)
     for(let j=0;j<7;j++)box(root,s*(17.2+j*1.04),.007,k*39,.48,.032,3.9,cream)
     for(const d of [15,41]){
       const x=s*14.63,z=k*d
       tree(root,x,z,1.12);cyl(root,x,1.81,z,.41,3.66,.41,0x594131)
       wall(x,z,.51,.51,3.67)
     }
     const x=7*s,z=33*k
     box(root,x,.63,z,4.13,1.26,1.49,stone)
     box(root,x,1.23,z,4.32,.15,1.61,cream)
     wall(x,z,4.18,1.5,1.31)
     for(let j=-1;j<=1;j++)flowerBox(root,x+j*1.23,1.41,z,1.23)
     lamp(root,11.65*s,29*k)
     lamp(root,5.57*s,18*k)
     for(let j of both)bistro(root,12.45*s,(44+j*2.4)*k,s)
     const q=at(root,s*5.1,k*43,k===1?0:pi)
     for(const j of both)box(q,j*1.69,1.33,0,.117,2.66,.126,iron)
     wall(s*5.1,k*43,3.49,.137,1.09)
     box(q,0,.53,0,3.43,1.06,.18,stone)
     glazing(q,0,1.735,0,3.27,1.24)
     for(const j of both)sign(q,0,2.56,j*.05,3.73,.42,'TRAFALGAR SQUARE   •   WC2','#113844','#fff6d9',j===1?0:pi)
   }
   for(const z of [-31,-20,1,22]){
     const x=s*(z===1?12.9:4.03)
     box(root,x,.78,z,2.65,1.56,1.82,masonry(slab))
     box(root,x,1.6,z,2.82,.17,1.99,cream)
     wall(x,z,2.75,1.91,1.68)
     if(z===1){
       cyl(root,x,2,z,.57,.8,.57,bronze)
       orb(root,x,2.5,z,1.21,.63,.62,bronze)
       orb(root,x,2.99,z,.57,.79,.6,bronze)
     }
   }
   for(const z of [-36,-22,-1,15,32])lamp(root,15.94*s,z)
   for(let j=-2;j<=2;j++){
     const z=-26+j*2.26
     box(root,s*11,.31,z,1.41,.62,1.89,stone)
     box(root,s*11,.62,z,1.58,.114,1.98,pale)
     wall(s*11,z,1.5,1.94,.69)
   }
 }
 collectProps(stage,root);batch(root,true);foliage(root);leafCutouts(root)
}
