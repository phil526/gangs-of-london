// Shop mannequins with real figures: posed limbs, tailored clothes and shoes.
// Each is one mesh, shaded once into its colours, and breaks when it is shot.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {fragile} from './breakables.js'
import {signs,steel,at,box,cyl} from './tower-kit.js'

const shell=0xeee4d6,V=(x,y,z)=>new T.Vector3(x,y,z)
const skin=new T.MeshBasicMaterial({vertexColors:true});skin.userData.chips=[0xeee4d6,0xfaf4ea,0xcdbfae,0x2f3d52,0x8b4a3c]
let parts=[]
function part(g,color){
 g.deleteAttribute('uv');g.computeVertexNormals()
 const n=g.attributes.normal,c=new Float32Array(n.count*3),k=new T.Color(color)
 // Shop lamps overhead and in front, and a little from one side.
 for(let i=0;i<n.count;i++){const l=.56+.25*n.getY(i)+.2*Math.max(0,n.getZ(i))+.09*n.getX(i);c[i*3]=k.r*l;c[i*3+1]=k.g*l;c[i*3+2]=k.b*l}
 g.setAttribute('color',new T.BufferAttribute(c,3));parts.push(g);return g
}
// A limb or body: rings of [x, y, z, half width, half depth] joined by a skin.
function tube(points,color,seg=12){
 const v=[],id=[],n=points.length,ref=V(0,0,1)
 points.forEach((p,i)=>{
   const a=points[Math.max(0,i-1)],b=points[Math.min(n-1,i+1)],t=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
   const side=V(0,0,0).crossVectors(t,Math.abs(t.z)>.94?V(0,1,0):ref).normalize(),front=V(0,0,0).crossVectors(side,t),w=p[3],d=p[4]??w
   for(let j=0;j<seg;j++){const q=j/seg*2*Math.PI,c=Math.cos(q)*w,s=Math.sin(q)*d;v.push(p[0]+side.x*c+front.x*s,p[1]+side.y*c+front.y*s,p[2]+side.z*c+front.z*s)}
 })
 for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){const k=(j+1)%seg,a=i*seg+j,b=i*seg+k;id.push(a,a+seg,b,b,a+seg,b+seg)}
 for(const [ring,flip] of [[0,0],[n-1,1]]){const m=v.length/3;v.push(points[ring][0],points[ring][1],points[ring][2]);for(let j=0;j<seg;j++){const a=ring*seg+j,b=ring*seg+(j+1)%seg;flip?id.push(m,b,a):id.push(m,a,b)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(id)
 return part(g,color)
}
function ball(x,y,z,w,h,d,color,tilt=0){const g=new T.SphereGeometry(.5,14,10);g.scale(w,h,d);if(tilt)g.rotateX(tilt);g.translate(x,y,z);return part(g,color)}
function block(x,y,z,w,h,d,color,rx=0,rz=0){const g=new T.BoxGeometry(w,h,d);if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);g.translate(x,y,z);return part(g,color)}
const between=(a,b,u)=>a.map((q,i)=>q+(b[i]-q)*u)
// Joints: hips and shoulders are fixed, the rest is the pose.
const poses={
 stand:{arms:[[[.33,1.2,-.05],[.17,1.0,.09]],[[-.26,1.16,-.02],[-.25,.92,.06]]],legs:[[[.1,.5,.03],[.12,.08,-.01]],[[-.12,.5,.06],[-.17,.08,.08]]]},
 walk:{arms:[[[.27,1.17,.1],[.24,1.0,.27]],[[-.27,1.18,-.12],[-.26,.95,-.13]]],legs:[[[.09,.5,-.02],[.09,.1,-.17]],[[-.09,.51,.13],[-.09,.08,.18]]]},
 cross:{arms:[[[.29,1.2,.08],[-.02,1.22,.19]],[[-.29,1.2,.08],[.03,1.17,.21]]],legs:[[[.1,.5,.03],[.13,.08,0]],[[-.09,.5,.04],[-.05,.08,.07]]]},
 run:{arms:[[[.28,1.2,-.17],[.23,1.05,.03]],[[-.26,1.2,.13],[-.14,1.33,.3]]],legs:[[[.1,.78,.33],[.1,.4,.27]],[[-.09,.5,.02],[-.09,.08,-.1]]]},
 stretch:{arms:[[[.32,1.62,.0],[.08,1.86,-.02]],[[-.33,1.2,-.04],[-.17,1.0,.09]]],legs:[[[.13,.5,.03],[.2,.08,0]],[[-.13,.5,.03],[-.2,.08,.02]]]},
 phone:{arms:[[[.27,1.17,.05],[.13,1.33,.25]],[[-.26,1.16,-.02],[-.22,.93,.1]]],legs:[[[.1,.5,.03],[.12,.08,0]],[[-.1,.5,.07],[-.11,.08,.05]]]},
 dj:{arms:[[[.36,1.42,.08],[.14,1.61,.05]],[[-.29,1.18,.06],[-.13,1.12,.27]]],legs:[[[.11,.5,.04],[.15,.08,0]],[[-.11,.5,.04],[-.14,.08,.06]]]}
}
// top, legs, shoes: colours. long: how far the coat falls. bare: arms or legs.
const looks=[
 {pose:'stand',top:0x26344a,legs:0x26344a,shoes:0x3b2418,long:.84,suit:0x8c2f35},
 {pose:'walk',top:0xb08850,legs:0x2a2d33,shoes:0x201b18,long:.81,suit:0x2f4a3f,scarf:0x7d2a30},
 {pose:'cross',top:0x3f5e4c,legs:0x6e6250,shoes:0x6b452a,long:.92,scarf:0xd9b066,cap:0x5b5346},
 {pose:'run',top:0xe0503a,legs:0x1e2630,shoes:0xe9ff5a,long:.94,bareArms:1,shorts:1,stripe:0xfff2df,band:0xf4f0e6},
 {pose:'stretch',top:0x2a7fa8,legs:0x20303c,shoes:0xf4f4ee,long:.93,stripe:0xffffff},
 {pose:'phone',top:0xd8a637,legs:0x34485f,shoes:0xf1eee6,long:.9,hood:1,phone:1},
 {pose:'dj',top:0x2b2a35,legs:0x3d3f45,shoes:0xc4392f,long:.9,hood:1,cans:0xd8432f,stripe:0xd8432f},
 {pose:'walk',top:0x7a3f63,legs:0xeee4d6,shoes:0x2a1c24,dress:.52,long:.9,bag:0xc79a4c}
]
export const figures=looks.length
const made=[]
function build(o){
 parts=[]
 const {arms,legs}=poses[o.pose],hips=[[.085,.9,0],[-.085,.9,0]],shoulders=[[.185,1.42,0],[-.185,1.42,0]],bulk=.016
 // Body, neck and a smooth, featureless head with only a hint of a face.
 tube([[0,.86,0,.12,.085],[0,.9,0,.165,.108],[0,.98,0,.166,.112],[0,1.1,0,.134,.092],[0,1.2,.004,.148,.102],[0,1.31,.012,.17,.118],[0,1.4,.004,.182,.1],[0,1.46,-.004,.145,.076],[0,1.49,-.006,.07,.06]],shell,18)
 tube([[0,1.47,-.012,.056,.056],[0,1.53,-.004,.05,.05],[0,1.59,.004,.05,.052]],shell)
 tube([[0,1.555,.03,.03,.035],[0,1.585,.018,.055,.066],[0,1.63,.008,.07,.088],[0,1.69,.002,.078,.1],[0,1.74,-.004,.077,.099],[0,1.78,-.008,.06,.08],[0,1.805,-.01,.03,.042]],shell,18)
 ball(0,1.655,.098,.024,.05,.026,shell,-.2);for(const s of signs)ball(s*.077,1.665,-.002,.014,.045,.03,shell)
 arms.forEach(([e,w],i)=>{
   const a=shoulders[i],cover=o.bareArms?0:1,c=cover?o.top:shell
   if(cover||1){const g=cover?bulk:0;tube([[...a,.05+g],[...between(a,e,.45),.05+g],[...e,.042+g],[...between(e,w,.5),.039+g],[...between(e,w,.93),.032+g]],c)}
   if(o.bareArms)tube([[...a,.068],[...between(a,e,.45),.066]],o.top);ball(a[0]*.96,a[1]+.005,a[2],.13+bulk,.12,.13,o.top)
   const d=V(w[0]-e[0],w[1]-e[1],w[2]-e[2]).normalize(),h=[w[0]+d.x*.05,w[1]+d.y*.05,w[2]+d.z*.05]
   // A hand with its fingers together and a thumb.
   tube([[...w,.024,.028],[...h,.022,.042],[h[0]+d.x*.06,h[1]+d.y*.06,h[2]+d.z*.06,.017,.036],[h[0]+d.x*.1,h[1]+d.y*.1,h[2]+d.z*.1,.009,.018]],shell,8);ball(h[0],h[1]+.01,h[2]+.034,.02,.055,.022,shell,.5)
   if(o.stripe&&cover){const m=between(a,e,.5),q=Math.sign(a[0]);tube([[m[0]+q*.05,m[1]+.12,m[2],.018],[m[0]+q*.052,m[1]-.02,m[2],.018]],o.stripe,6)}
 })
 legs.forEach(([k,f],i)=>{
   const a=hips[i],bare=o.shorts||o.dress,g=bare?0:.018,c=bare?shell:o.legs
   tube([[...a,.088+g*.4],[...between(a,k,.5),.074+g],[...k,.054+g],[...between(k,f,.4),.054+g],[...between(k,f,.94),.036+g*1.3]],c)
   if(o.shorts)tube([[...a,.098],[...between(a,k,.3),.1],[...between(a,k,.68),.098]],o.legs)
   const s=o.dress?.02:0;tube([[f[0],f[1]+.03,f[2]-.02,.036],[f[0],f[1]-.02,f[2]-.03,.04,.045]],o.shoes)
   ball(f[0],f[1]-.035+s,f[2]+.04,.088,.085,.25,o.shoes,o.pose==='run'&&!i?.4:0);block(f[0],f[1]-.07,f[2]+.04,.08,.022,.235,o.dress?o.shoes:0xf0ece2)
   if(o.stripe&&!bare){const m=between(a,k,.6);tube([[m[0]+Math.sign(a[0])*.075,m[1]+.2,m[2],.016],[m[0]+Math.sign(a[0])*.075,m[1]-.2,m[2]+.01,.016]],o.stripe,6)}
 })
 if(!o.shorts&&!o.dress)tube([[0,.86,0,.14,.1],[0,.92,0,.18,.122],[0,1.02,0,.17,.115]],o.legs,16)
 // Jacket, shirt or jersey over the body, down to where it ends.
 const b=o.long,low=b<.8?.215:.19;tube([[0,b,0,low,b<.8?.16:.13],[0,(b+1.08)/2,0,.184,.126],[0,1.1,0,.156,.11],[0,1.2,.004,.166,.118],[0,1.31,.012,.187,.133],[0,1.4,.004,.196,.114],[0,1.47,-.006,.14,.088],[0,1.5,-.01,.075,.07]],o.top,20)
 if(o.dress)tube([[0,o.dress,0,.26,.23],[0,.72,0,.215,.175],[0,.95,0,.175,.122],[0,1.08,0,.15,.105]],o.top,20)
 if(o.suit){
   // Shirt front, tie, lapels, buttons and a folded handkerchief.
   block(0,1.33,.126,.1,.25,.022,0xf2efe6,-.05);block(0,1.31,.142,.034,.25,.012,o.suit,-.05);block(0,1.435,.122,.042,.036,.03,o.suit)
   for(const s of signs){block(s*.062,1.32,.14,.046,.3,.018,new T.Color(o.top).multiplyScalar(1.7).getHex(),-.05,s*.2);ball(s*.035,1.462,.06,.07,.035,.05,0xf2efe6)}
   for(let i=0;i<2;i++)ball(.012,1.12-i*.09,.122,.02,.02,.012,0x17191c);block(-.105,1.34,.131,.05,.022,.012,0xf2efe6)
 }else if(o.stripe)block(0,1.3,.143,.2,.05,.012,o.stripe,-.04)
 else block(0,1.2,.122,.008,.42,.01,new T.Color(o.top).multiplyScalar(.55).getHex(),-.03)
 if(o.scarf){tube([[-.075,1.47,.03,.035],[-.05,1.485,.075,.036],[0,1.475,.095,.038],[.05,1.485,.075,.036],[.075,1.47,.03,.035]],o.scarf);tube([[-.045,1.46,.11,.035,.016],[-.055,1.3,.15,.04,.014],[-.05,1.1,.14,.042,.012]],o.scarf,8)}
 if(o.hood){tube([[-.09,1.47,.02,.034],[-.075,1.5,-.06,.05],[0,1.49,-.105,.06],[.075,1.5,-.06,.05],[.09,1.47,.02,.034]],o.top);for(const s of signs)tube([[s*.03,1.44,.115,.006],[s*.034,1.3,.146,.006]],0xf2efe6,5);block(0,1.02,.135,.2,.11,.02,new T.Color(o.top).multiplyScalar(.8).getHex())}
 if(o.cap){ball(0,1.765,-.008,.19,.1,.235,o.cap,.14);ball(0,1.748,.092,.15,.022,.11,o.cap,.2)}
 if(o.band)tube([[0,1.72,-.004,.081,.103],[0,1.75,-.006,.079,.101]],o.band,18)
 if(o.cans){for(const s of signs)ball(s*.09,1.665,0,.045,.09,.085,o.cans);tube([[-.09,1.69,0,.012],[-.083,1.78,0,.012],[-.04,1.825,0,.013],[.04,1.825,0,.013],[.083,1.78,0,.012],[.09,1.69,0,.012]],0x1d1e24,8)}
 if(o.phone){const [,w]=arms[0];block(w[0]-.02,w[1]+.1,w[2]+.04,.075,.15,.012,0x14181c,-.5);block(w[0]-.02,w[1]+.1,w[2]+.034,.066,.135,.006,0x9fd8ff,-.5)}
 if(o.bag){const [,w]=arms[1];block(w[0]-.01,w[1]-.24,w[2],.09,.2,.25,o.bag);tube([[w[0],w[1]-.14,w[2]-.08,.008],[w[0],w[1]-.03,w[2]-.02,.008],[w[0],w[1]-.03,w[2]+.03,.008],[w[0],w[1]-.14,w[2]+.08,.008]],0x5a3f1e,6)}
 return mergeGeometries(parts)
}
function bust(c,tie){
 parts=[];tube([[0,.04,0,.13,.1],[0,.1,0,.172,.118],[0,.22,0,.15,.108],[0,.34,.004,.164,.118],[0,.45,.012,.186,.132],[0,.54,.004,.194,.112],[0,.6,-.004,.13,.08],[0,.63,-.006,.062,.058]],c,18);tube([[0,.62,-.006,.054],[0,.7,-.002,.05]],shell);ball(0,.705,-.002,.1,.03,.1,0x8a5a34)
 for(const s of signs){ball(s*.17,.55,0,.11,.13,.13,c);ball(s*.036,.612,.055,.075,.035,.05,0xf7f3ea)}block(0,.44,.132,.036,.28,.012,tie,-.04);block(0,.58,.118,.044,.036,.03,tie)
 return mergeGeometries(parts)
}
const stand=(p,h)=>{cyl(p,0,.012,0,.42,.024,.42,steel);cyl(p,0,h/2,-.1,.022,h,.022,steel)}
// Local +z is the way it faces. The glass-topped foot and rod outlast it.
export function mannequin(p,x,y,z,yaw,n,size=1){
 const g=made[n]??=build(looks[n]),q=at(p,x,z,yaw,y);stand(q,.86*size)
 return fragile(box(q,0,.024,0,size,size,size,skin,g),'pot',null,null,{hold:60})
}
export function tailorBust(p,x,y,z,yaw,n){
 const key='bust'+n%3,g=made[key]??=bust([0x31507a,0xe9e2d2,0x7a3a45][n%3],[0xd9a441,0x2b3b4d,0xe9dcc6][n%3]),q=at(p,x,z,yaw,y);cyl(q,0,.012,0,.26,.024,.26,steel);cyl(q,0,.12,0,.03,.24,.03,steel)
 return fragile(box(q,0,.2,0,1,1,1,skin,g),'pot',null,null,{hold:60})
}
