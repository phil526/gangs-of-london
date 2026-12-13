import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI,abs}=Math
const sides=[-1,1],coal=0x111622,leather=0x191e2b,black=0x070a11,alloy=0x737f96,white=0xd4def1
const colours=[0xff8429,0xff3431,0x2ac4ff,0xc8f8ff]
const v=xyz=>new T.Vector3(...xyz)

// Opaque trim, instrument lighting and car paint each use a separate draw.
function pack(parent,metal,body,led){
 const batches=new Map()
 function add(geo,c,at,angle){
   if(angle)geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...angle)))
   if(at)geo.translate(...at)
   if(!geo.index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i))
   geo.deleteAttribute('uv')
   const m=c==='paint'?body:c==='lit'?led:metal
   const data=new Float32Array(geo.attributes.position.count*3)
   const color=new T.Color(typeof c==='string'?0xffffff:c)
   for(let i=0;i<data.length;i+=3)color.toArray(data,i)
   geo.setAttribute('color',new T.BufferAttribute(data,3))
   if(!batches.has(m))batches.set(m,[])
   batches.get(m).push(geo)
 }
 function box(c,at,w,h,d,r=.004,angle){
   add(new RoundedBoxGeometry(w,h,d,1,r),c,at,angle)
 }
 function oval(c,at,w,h,d,angle){
   add(new T.SphereGeometry(1,16,10).scale(w/2,h/2,d/2),c,at,angle)
 }
 function line(c,r,points){
   add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v)),Math.max(6,points.length*3),r,8),c)
 }
 function finish(){
   batches.forEach((pieces,material)=>parent.add(new T.Mesh(mergeGeometries(pieces),material)))
 }
 return {box,oval,line,add,finish}
}

// Generate the dial artwork once per selection. Needles are independent
// meshes so changing speed doesn't upload a fresh texture on every frame.
function dials(parent,index){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=384
 const ctx=canvas.getContext('2d')
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const mat=new T.MeshBasicMaterial({map:tex})
 const dash=new T.Mesh(new T.PlaneGeometry(.344,.129),mat)
 dash.position.set(0,-.353,-.854);parent.add(dash)
 const needles=[]
 function redraw(i){
   const accent='#'+colours[i].toString(16)
   ctx.fillStyle='#070b12';ctx.fillRect(0,0,1024,384)
   for(const [x,r,denom,label] of [[173,120,8,i===3?'POWER':'RPM'],[512,180,12,'MPH'],[851,120,8,'LOAD']]){
     ctx.save();ctx.translate(x,200)
     ctx.textAlign='center';ctx.textBaseline='middle'
     const g=ctx.createRadialGradient(0,0,0,0,0,r)
     g.addColorStop(0,'#132635');g.addColorStop(.78,'#081320');g.addColorStop(1,'#354962')
     ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,2*PI);ctx.fill()
     ctx.lineWidth=5;ctx.strokeStyle='#889aaf';ctx.stroke()
     ctx.beginPath();ctx.arc(0,0,r*.95,2.35,7.08);ctx.strokeStyle=accent;ctx.stroke()
     for(let k=0;k<=denom*4;k++){
       const a=2.35+4.73*k/(denom*4),major=k%4===0
       ctx.strokeStyle=k>denom*3.5?'#ff5233':'#cefcff'
       ctx.lineWidth=major?8:3;ctx.beginPath()
       ctx.moveTo(r*.91*cos(a),r*.91*sin(a));ctx.lineTo(r*(major?.77:.84)*cos(a),r*(major?.77:.84)*sin(a));ctx.stroke()
       if(major&&r===180){
         ctx.font='bold 29px sans-serif';ctx.fillStyle='#efffff'
         ctx.fillText(k*5,r*.628*cos(a),r*.628*sin(a))
       }
     }
     ctx.font='bold 26px sans-serif';ctx.fillStyle=accent;ctx.fillText(label,0,r*.56)
     ctx.restore()
   }
   tex.needsUpdate=true
 }
 redraw(index)
 for(const [x,r] of [[173,120],[512,180],[851,120]]){
   const pivot=new T.Group(),n=new T.Mesh(new T.PlaneGeometry(.0036,.000315*r),new T.MeshBasicMaterial({color:0xff4a22}))
   n.position.y=.000133*r;pivot.add(n)
   const hub=new T.Mesh(new T.CircleGeometry(.0056,12),new T.MeshBasicMaterial({color:0xd8edff}))
   hub.position.z=.001;pivot.add(hub)
   pivot.position.set((x-512)*.344/1024,-.3555,-.851)
   parent.add(pivot);needles.push(pivot)
 }
 return {redraw,needles}
}

export function cockpit(){
 const root=new T.Group(),wheel=new T.Group(),arms=[]
 const trim=new T.MeshPhongMaterial({vertexColors:true,specular:0x252940,shininess:29,side:T.DoubleSide})
 const body=new T.MeshStandardMaterial({vertexColors:true,metalness:.4,roughness:.178,side:T.DoubleSide})
 const led=new T.MeshBasicMaterial({vertexColors:true})
 const {box,oval,line,finish}=pack(root,trim,body,led)
 // Driver sits to the right of the centre console. The opposite A pillar
 // leaves the widest clear field of view over the passenger side.
 box(coal,[-.352,-.49,-.99],1.91,.469,.524,.069)
 box(black,[-.352,-.49,-.721],1.91,.381,.058,.026)
 box(leather,[-.383,-.294,-.987],1.82,.082,.46,.038)
 box('paint',[-.338,-.399,-1.742],1.912,.22,1.29,.089)
 for(const s of sides){
   const x=s*.77-.336
   oval('paint',[x,-.334,-1.788],.399,.198,1.297)
   line(black,.008,[[x-s*.124,-.266,-1.21],[x-s*.183,-.276,-1.93],[x-s*.214,-.327,-2.305]])
   const a=s<0?-1.178:.493
   line(coal,.058,[[a,-.349,-.999],[a,-.17,-.917],[a+.028*s,.127,-.649],[a+.075*s,.366,-.358]])
   line('paint',.011,[[a+s*.01,-.258,-.937],[a+s*.025,.127,-.571],[a+s*.075,.368,-.281]])
   const xx=s<0?-1.251:.565
   box(coal,[xx,-.431,-.528],.147,.422,.978,.055)
   box('paint',[xx,-.239,-.505],.137,.036,.935,.014)
   box('lit',[xx-s*.069,-.313,-.528],.006,.009,.839)
 }
 box(black,[-.425,.411,-.394],2.15,.139,.51,.053)
 line(leather,.029,[[-1.45,.35,-.597],[-.318,.359,-.668],[.464,.35,-.588],[.567,.291,-.445]])
 // Vents and brushed rails, profiled instrument binnacle, start switch.
 for(const x of [-.64,-.467,.348]){
   box(black,[x,-.37,-.687],.152,.113,.043,.017)
   for(let j=-2;j<=2;j++)box(0x353c4c,[x,-.37+j*.016,-.661],.125,.006,.028,.002)
   box(alloy,[x,-.372,-.64],.039,.012,.009)
 }
 line('lit',.003,[[-1.102,-.31,-.729],[-.49,-.305,-.697],[-.275,-.325,-.703]])
 line(alloy,.007,[[-1.102,-.434,-.691],[-.49,-.433,-.668],[-.28,-.422,-.675]])
 oval(black,[.253,-.428,-.678],.057,.057,.02)
 oval('lit',[.253,-.428,-.664],.044,.044,.013)
 // The instrument panel protrudes in front of the dash shell.
 box(black,[0,-.282,-.638],.325,.17,.075,.034)
 line(leather,.019,[[-.167,-.309,-.596],[-.14,-.217,-.609],[0,-.194,-.607],[.14,-.217,-.609],[.167,-.309,-.596]])
 finish()
 const cluster=new T.Group()
 cluster.position.set(0,.025,.115);cluster.scale.setScalar(.818)
 root.add(cluster)
 const {redraw,needles}=dials(cluster,0)
 const rim=pack(wheel,trim,body,led)
 rim.add(new T.TorusGeometry(.174,.018,12,72),leather)
 rim.add(new T.TorusGeometry(.16,.002,6,60),alloy)
 rim.add(new T.TorusGeometry(.174,.0195,10,5,.134),'lit',null,[0,0,PI/2-.067])
 rim.box(black,[0,-.008,0],.128,.101,.059,.025)
 rim.oval(leather,[0,0,.019],.111,.087,.042)
 for(const s of sides){
   rim.line(alloy,.005,[[s*.021,.014,.039],[0,-.006,.042]])
   rim.box(coal,[s*.105,-.006,0],.116,.048,.039,.012,[0,0,s*.072])
   rim.line(alloy,.004,[[s*.039,-.036,.019],[s*.095,-.028,.021],[s*.154,-.017,.016]])
   for(let k=0;k<3;k++)rim.box(k===1?'lit':alloy,[s*(.075+.014*k),.002,.022],.009,.006,.003)
   // Finger pads curl forwards over the rim, the thumb hooks inwards.
   rim.oval(leather,[s*.164,.037,.008],.077,.114,.071,[0,0,s*.35])
   for(let k=0;k<4;k++){
     const y=.019+k*.021,x=s*sqrtGrip(y)
     rim.oval(black,[x,y,-.01],.067,.026,.058,[0,0,s*.31])
     rim.oval(k===3?white:0x464f65,[x+s*.019,y,.014],.026,.018,.024)
   }
   rim.oval(white,[s*.143,.064,.024],.032,.062,.037,[0,0,s*.56])
   rim.oval(coal,[s*.16,.019,.034],.061,.076,.038,[0,0,s*.26])
   rim.line('lit',.0028,[[s*.136,.034,.046],[s*.156,.042,.051],[s*.18,.032,.043]])
   const arm=new T.Group(),cloth=pack(arm,trim,body,led)
   cloth.add(new T.CylinderGeometry(.045,.063,1,18),leather,[0,-.5,0])
   cloth.add(new T.CylinderGeometry(.046,.05,.135,20),black,[0,-.082,0])
   cloth.add(new T.CylinderGeometry(.05,.05,.019,20),'lit',[0,-.134,0])
   cloth.add(new T.CylinderGeometry(.049,.049,.02,20),white,[0,-.061,0])
   cloth.finish();root.add(arm)
   arms.push({arm,wrist:new T.Vector3(s*.165,.014,.04),elbow:new T.Vector3(s*.234,-.506,-.213)})
 }
 rim.finish();root.add(wheel)
 const up=new T.Vector3(0,1,0),delta=new T.Vector3()
 let selected=-1
 return {root,update(p,spec,index,aspect,time){
   if(selected!==index){
     selected=index;redraw(index)
     body.color.set(spec.color);led.color.set(colours[index]).multiplyScalar(1.25)
   }
   const mph=abs(p.speed)*2.237,scale=T.MathUtils.clamp(aspect*1.67,.78,1)
   needles[0].rotation.z=2.35-4.72*(spec.electric?mph/spec.mph:.16+.74*(mph/43%1))
   needles[1].rotation.z=2.35-4.72*mph/240
   needles[2].rotation.z=2.35-4.72*(.15+.68*mph/spec.mph+.08*abs(p.steer))
   wheel.position.set(0,-.319+.096*(1-scale)+.0015*sin(time*11)*Math.min(1,mph/60),-.478)
   wheel.scale.setScalar(scale);wheel.rotation.set(-.163,0,-p.steer*1.16)
   for(const {arm,wrist,elbow} of arms){
     arm.position.copy(wrist).multiplyScalar(scale).applyQuaternion(wheel.quaternion).add(wheel.position)
     delta.subVectors(arm.position,elbow)
     arm.scale.set(scale,delta.length(),scale)
     arm.quaternion.setFromUnitVectors(up,delta.normalize())
   }
 }}
}
function sqrtGrip(y){return Math.sqrt(.174*.174-y*y)}
