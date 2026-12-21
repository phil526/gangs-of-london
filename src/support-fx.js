// The helicopter, its searchlight and the bulldogs. Built on first use and
// kept for later calls. Everything sits under one group, so replays hide it.
import * as T from 'three'
import {box,orb,cyl,group} from './world.js'
const {sin,cos,PI,max,min}=Math
const navy=0x27447d,panel=0xe9eef5,dark=0x0d131d,fawn=0xb98352,cream=0xe9d6bd,muzzle=0x2b2322
export function supportFX(scene){
 const root=group()
 root.name='Faction support';scene.add(root)
 const craft=[],pack=[],puffs=[]
 const plateA=new T.MeshBasicMaterial({color:0xe9c93c}),plateB=new T.MeshBasicMaterial({color:0x2b66dd})
 function helicopter(){
   const g=group(),body=group(),blades=group(),tail=group()
   g.add(body)
   orb(body,0,0,.1,1.5,1.45,2.7,navy);orb(body,0,.02,1.02,1.18,1.06,1.18,0x5c8fb7)
   box(body,0,.12,-2.3,.32,.36,3,navy);box(body,0,.62,-3.62,.09,1.05,.54,panel)
   box(body,0,.05,.05,1.54,.24,1.1,0xffd739);box(body,0,.86,0,.3,.3,.6,dark)
   for(const s of [-1,1]){
     box(body,s*.66,-1.02,.1,.08,.08,2.6,dark)
     for(const z of [-.55,.75])box(body,s*.56,-.78,z,.06,.5,.06,dark)
   }
   blades.position.y=1.08
   for(let i=0;i<4;i++){const b=box(blades,0,0,0,7.4,.025,.18,dark);b.rotation.y=i*PI/4}
   tail.position.set(.12,.62,-3.62)
   for(let i=0;i<2;i++)box(tail,0,0,0,.03,1.2,.09,dark).rotation.x=i*PI/2
   body.add(blades,tail)
   const lamp=new T.Mesh(new T.SphereGeometry(.2,10,8),new T.MeshBasicMaterial({color:0xfffbe6}))
   lamp.position.set(0,-.72,.95);body.add(lamp)
   const strobe=new T.Mesh(new T.SphereGeometry(.13,8,6),new T.MeshBasicMaterial({color:0x4aa4ff}))
   strobe.position.set(0,-.82,-.7);body.add(strobe)
   const ray=new T.MeshBasicMaterial({color:0xf3f7ff,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false})
   const cone=new T.Mesh(new T.CylinderGeometry(.06,1,1,28,1,true),ray)
   const pool=new T.Mesh(new T.CircleGeometry(1,40).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xf6f8ff,transparent:true,opacity:.34,depthWrite:false,blending:T.AdditiveBlending,fog:false}))
   const rim=new T.Mesh(new T.RingGeometry(.93,1,48).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending,fog:false}))
   // Navigation lights and a lit underside keep it readable against the sky.
   for(const [x,c] of [[-.78,0xff4038],[.78,0x46ff8e]])body.add(Object.assign(new T.Mesh(strobe.geometry,new T.MeshBasicMaterial({color:c}))).translateX(x))
   for(const s of [-1,1])for(let i=0;i<6;i++)box(body,s*.775,.05,-.42+i*.19,.02,.22,.19,i%2?0xffe04a:0x2f74ff).material=i%2?plateA:plateB
   g.scale.setScalar(1.3)
   root.add(g,cone,pool,rim)
   return {g,body,blades,tail,strobe,cone,pool,rim}
 }
 function bulldog(){
   const g=group(),body=group(),head=group(),legs=[]
   g.add(body)
   orb(body,0,.44,-.03,.42,.38,.78,fawn);orb(body,0,.47,.24,.47,.44,.42,fawn);orb(body,0,.36,.3,.32,.3,.24,cream)
   head.position.set(0,.6,.44);body.add(head)
   orb(head,0,0,.05,.36,.33,.33,fawn);orb(head,0,-.05,.2,.27,.2,.2,cream)
   for(const s of [-1,1]){
     orb(head,s*.095,-.09,.24,.14,.17,.13,muzzle);orb(head,s*.1,.06,.2,.05,.055,.03,0x120d0b)
     box(head,s*.14,.17,.0,.1,.1,.04,0x8b5c36).rotation.z=s*-.5
     box(head,s*.055,-.115,.31,.025,.05,.02,0xffffff)
   }
   orb(head,0,.0,.3,.08,.055,.05,0x120d0b)
   const collar=cyl(body,0,.55,.33,.4,.075,.4,0xffffff)
   collar.rotation.x=1.05;collar.material=new T.MeshBasicMaterial({color:0xffffff})
   for(const [x,z] of [[-.17,.27],[.17,.27],[-.16,-.27],[.16,-.27]]){
     const leg=group();leg.position.set(x,.34,z)
     box(leg,0,-.14,0,.12,.3,.13,fawn);box(leg,0,-.3,.03,.14,.08,.18,cream)
     body.add(leg);legs.push(leg)
   }
   box(body,0,.55,-.43,.06,.06,.14,fawn).rotation.x=.6
   const shade=new T.Mesh(new T.CircleGeometry(.46,20).rotateX(-PI/2),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.34,depthWrite:false}))
   shade.position.y=.02;g.add(shade)
   root.add(g)
   return {g,body,head,legs,collar,phase:0}
 }
 function hideCraft(c){for(const o of [c.g,c.cone,c.pool,c.rim])o.visible=false}
 // Added light vanishes on a bright street, so daytime uses a pale solid beam.
 function blend(c,day){
   const mode=day?T.NormalBlending:T.AdditiveBlending
   for(const o of [c.cone,c.pool,c.rim])if(o.material.blending!==mode){o.material.blending=mode;o.material.needsUpdate=true}
 }
 const down=new T.Vector3(0,-1,0),from=new T.Vector3(),to=new T.Vector3(),axis=new T.Vector3()
 function update(now,beams,dogs,team,reduced,day=false){
   while(craft.length<beams.length)craft.push(helicopter())
   craft.forEach((c,i)=>{
     const b=beams[i]
     if(!b){hideCraft(c);return}
     for(const o of [c.g,c.cone,c.pool,c.rim])o.visible=true
     c.g.position.set(b.from.x,b.from.y+.75+.12*sin(now*1.7),b.from.z)
     c.g.rotation.y=-b.angle
     c.body.rotation.z=.12;c.body.rotation.x=.05+.2*(b.late||0)
     c.blades.rotation.y=now*(reduced?6:31);c.tail.rotation.x=now*27
     c.strobe.visible=reduced||now%1<.12
     from.set(b.from.x,b.from.y,b.from.z);to.set(b.x,b.y,b.z)
     axis.subVectors(to,from)
     const length=max(.1,axis.length())
     c.cone.position.copy(from).lerp(to,.5)
     c.cone.quaternion.setFromUnitVectors(down,axis.multiplyScalar(1/length))
     c.cone.scale.set(b.radius,length,b.radius)
     blend(c,day)
     c.cone.material.opacity=(reduced?.6:1)*(day?.36:.17)
     c.pool.position.set(b.x,b.y+.045,b.z);c.pool.scale.setScalar(b.radius)
     c.pool.material.opacity=(reduced?.5:1)*(day?.62:.42)
     c.rim.position.copy(c.pool.position);c.rim.position.y+=.01;c.rim.scale.setScalar(b.radius)
     c.rim.material.color.setHex(b.ally?0xa5f5ff:0xffc2ad)
   })
   while(pack.length<dogs.length)pack.push(bulldog())
   pack.forEach((m,i)=>{
     const d=dogs[i]
     m.g.visible=!!d
     if(!d)return
     const moving=min(1,d.speed/5.5),clock=d.clock
     d.phase=(d.phase+(now-(d.seen??now))*(4+13*moving))%(2*PI);d.seen=now
     m.g.position.set(d.x,d.y,d.z);m.g.rotation.y=d.heading
     // The crouch is the warning. The jump then follows one fixed arc.
     const wind=d.mode==='wind'?min(1,clock/.16):0,leap=d.mode==='leap'?min(1,clock/.4):0
     const hop=leap?sin(PI*leap)*.62:0
     m.body.position.y=hop-.12*wind+.045*moving*Math.abs(sin(d.phase))
     m.body.position.z=-.09*wind+(wind&&!reduced?.012*sin(now*61):0)
     m.body.rotation.x=.2*wind-.42*sin(PI*leap)+.05*moving*sin(d.phase)
     m.head.rotation.x=-.24*wind+(d.mode==='rest'?.12*sin(now*9):0)
     m.legs.forEach((leg,n)=>{
       const front=n<2,swing=sin(d.phase+(n%2)*.55+(front?0:PI))*.85*moving
       leg.rotation.x=leap?(front?-1.05:1)*sin(PI*leap):swing+(front?-.35:.3)*wind
     })
     m.collar.material.color.setHex(d.team===team?0x3df0c4:0xff4433)
   })
   for(let i=puffs.length-1;i>=0;i--){
     const p=puffs[i],t=(now-p.born)/.6
     if(t>=1||t<0){p.mesh.visible=false;puffs.splice(i,1);spare.push(p.mesh);continue}
     p.mesh.scale.setScalar(.4+1.3*t);p.mesh.position.y=p.y+.4+.5*t
     p.mesh.material.opacity=.5*(1-t)
   }
 }
 const spare=[]
 function puff(d,now){
   const mesh=spare.pop()||new T.Mesh(new T.SphereGeometry(.6,12,8),new T.MeshBasicMaterial({color:0xd9cdbb,transparent:true,depthWrite:false}))
   root.add(mesh);mesh.visible=true
   mesh.position.set(d.x,d.y+.4,d.z)
   puffs.push({mesh,born:now,y:d.y||0})
 }
 function clear(){
   craft.forEach(hideCraft)
   for(const m of pack)m.g.visible=false
   for(const p of puffs){p.mesh.visible=false;spare.push(p.mesh)}
   puffs.length=0
 }
 return {update,puff,clear,root}
}
