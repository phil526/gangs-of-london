// Cast fingerposts on the existing park lamps and gulls above the Serpentine.
import * as T from 'three'
import {box,group,paint,pi} from './world.js'

const iron=0x163c35,gilt=0xf2bd56,green=0x0a5644
const collar=new T.CylinderGeometry(.5,.5,1,10)
const scroll=new T.TorusGeometry(.141,.018,4,12,pi*1.78)
const blade=new T.ExtrudeGeometry(new T.Shape([
 [0,-.19],[1.817,-.19],[2.022,0],[1.817,.19],[0,.19]
].map(a=>new T.Vector2(...a))),{depth:.067,bevelEnabled:false})

// Two readable faces per blade. The painted arrow follows the cast point
// when the lettering is viewed from the opposite side of the post.
function pointer(post,label,y,yaw){
 const p=group()
 p.position.y=y;p.rotation.y=yaw;post.add(p)
 box(p,.043,0,-.0335,1,1,1,green,blade)
 for(const s of [-1,1]){
   box(p,.976,s*.175,0,1.774,.018,.078,gilt)
   box(p,1.957,s*.087,0,.269,.018,.079,gilt).rotation.z=-s*.736
   const map=paint(640,116,(c,w,h)=>{
     c.fillStyle='#0a493c';c.fillRect(0,0,w,h)
     c.fillStyle='#fff0c9';c.textAlign='center';c.font='bold 79px D'
     c.fillText(label,w/2-37*s,85,500)
     c.translate(w/2+263*s,h/2);c.scale(s,1)
     c.fillStyle='#ffc85c'
     c.beginPath()
     for(const [x,y] of [[-40,-8],[9,-8],[-11,-31],[14,-31],[42,0],[14,31],[-11,31],[9,8],[-40,8]])c.lineTo(x,y)
     c.fill()
   })
   const lettering=new T.Mesh(new T.PlaneGeometry(1.697,.302),new T.MeshBasicMaterial({map}))
   lettering.position.set(.98,0,s*.035);lettering.rotation.y=s>0?0:pi;p.add(lettering)
 }
 box(p,.34,-.333,0,1,1,1,iron,scroll).rotation.z=pi*.67
 box(p,.34,-.333,0,.075,.075,.059,gilt).rotation.z=pi/4
 box(p,.261,-.372,0,.047,.543,.048,iron).rotation.z=-.876
 box(p,0,0,0,.19,.416,.19,iron,collar)
 for(const s of [-1,1])box(p,0,s*.207,0,.217,.051,.217,gilt,collar)
}
function wayfinding(root){
 for(const side of [-1,1]){
   // Use the standards already standing at path forks. Even the scrolls
   // clear the walking surface by more than two metres.
   for(const [x,z,yaw,destination] of [
     [3.74,29,side*.48,side>0?'GARDEN CAFÉ':'SERPENTINE ICES'],
     [-12.89,11,side*.71,'THE BANDSTAND']
   ]){
     const post=group()
     post.position.set(x,0,z*side);root.add(post)
     pointer(post,'THE SERPENTINE',3.201,pi-side*.081)
     pointer(post,destination,2.711,yaw)
   }
   const lakeside=group()
   lakeside.position.set(-20.74,0,4*side);root.add(lakeside)
   pointer(lakeside,side>0?'ALBERT HALL':'MARBLE ARCH',3.205,side>0?-1.48:1.096)
   pointer(lakeside,'ROSE GARDEN',2.711,-side*.46)
 }
}

// All eight birds use one instanced mesh. Wings taper into black primary
// feathers. Bend each wing about its shoulder, then fold the outer section
// separately at the wrist, so a glide keeps the full span.
function gulls(stage){
 const pos=[],rgb=[]
 function triangle(a,b,c,col){
   const shade=new T.Color(col)
   pos.push(...a,...b,...c)
   for(let j=0;j<3;j++)rgb.push(...shade.toArray())
 }
 const white=0xfefaf0,mantle=0xc5d2dc,tip=0x2b3643
 for(const s of [-1,1]){
   const rows=[[.014,-.13,.112,.047],[.369,-.177,.061,.119],
     [.596,-.114,.069,.084],[.748,-.003,.101,.03]]
   for(let j=1;j<rows.length;j++){
     const [x,a,b,y]=rows[j-1],[X,A,B,Y]=rows[j]
     const colour=j===3?tip:mantle
     triangle([s*x,y,a],[s*x,y,b],[s*X,Y,A],colour)
     triangle([s*x,y,b],[s*X,Y,B],[s*X,Y,A],j===3?tip:white)
   }
   triangle([s*.748,.03,-.003],[s*.748,.03,.101],[s*.858,-.013,.087],tip)
   triangle([0,.014,.081],[0,.047,.363],[s*.143,.035,.328],white)
 }
 const sections=[[-.368,.022,.003],[-.269,.042,.034],[-.21,.048,.071],[-.108,.008,.081],[.051,0,.096],[.24,.029,.026]]
 function point([z,y,r],i){
   return [r*Math.cos(i*pi/3),y+r*Math.sin(i*pi/3),z]
 }
 for(let j=1;j<sections.length;j++)for(let i=0;i<6;i++){
   const a=sections[j-1],b=sections[j],col=j===1?0xffa434:white
   triangle(point(a,i),point(a,i+1),point(b,i),col)
   triangle(point(a,i+1),point(b,i+1),point(b,i),col)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.computeVertexNormals()
 const clock={value:0}
 const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:5})
 mat.onBeforeCompile=shader=>{
   shader.uniforms.gullTime=clock
   shader.vertexShader='uniform float gullTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float bird=float(gl_InstanceID);
     float flight=smoothstep(-.23,.52,sin(gullTime*1.55+bird*1.86));
     float beat=gullTime*(14.+.22*bird)+bird*1.78;
     float elbow=.52*flight*sin(beat),wrist=.74*flight*sin(beat-.68);
     float inner=clamp(abs(position.x)-.145,0.,.224);
     float outer=max(0.,abs(position.x)-.369);
     transformed.y+=inner*sin(elbow)+outer*sin(wrist);
     transformed.x+=sign(position.x)*(inner*(cos(elbow)-1.)+outer*(cos(wrist)-1.));
   `)
 }
 const flock=new T.InstancedMesh(geo,mat,8),bird=new T.Object3D()
 flock.frustumCulled=false;flock.instanceMatrix.setUsage(T.DynamicDrawUsage)
 stage.add(flock)
 function altitude(x,a,i){
   const lift=T.MathUtils.smoothstep(x,-37,-23)
   return 2.93+lift*10.05+.5*Math.sin(i*4.96+a*4)-2.49*T.MathUtils.smoothstep(x,-6,7)
 }
 return time=>{
   clock.value=time
   for(let i=0;i<8;i++){
     const j=i%4,r=23+2.22*Math.sin(4.76*i),d=33+2.09*Math.cos(1.62*i)
     const a=time*.226+.76-.106*j+(i<4?0:pi)
     const x=-14+r*Math.cos(a),z=d*Math.sin(a)
     const y=altitude(x,a,i)
     const dx=-r*Math.sin(a),dz=d*Math.cos(a)
     const dy=100*(altitude(x+dx*.01,a+.01,i)-y)
     bird.position.set(x,y,z)
     bird.rotation.set(Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(-dx,-dz),-.303+.114*Math.sin(a*3+i),'YXZ')
     bird.updateMatrix()
     flock.setMatrixAt(i,bird.matrix)
   }
   flock.instanceMatrix.needsUpdate=true
 }
}

export function parkDetails(stage,root){
 wayfinding(root)
 return gulls(stage)
}
