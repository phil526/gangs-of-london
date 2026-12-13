import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {streetLayout,streetRandom,kerb,oppositeKerb} from './street-props.js'

const {sin,cos,PI,min,max}=Math
const {smoothstep}=T.MathUtils

// Follow the actual street layout, including the opposite pavement's
// half-turn. Keep the bridge decks and the underpass clear of these effects.
function locations(roads){
 const trees=[],drains=[],flocks=[]
 streetLayout(roads,(X,Z,axis,kind)=>{
   const opening=X===0&&Z===50
   if(X>214&&Z>=400&&Z<=500)return
   const rand=streetRandom((X+502)*751+(Z+477)*13)
   function point(x,z){
     return {x:X+(axis?z:x),z:Z+(axis?-x:z),axis,phase:rand()*2*PI}
   }
   for(const side of [-1,1]){
     kerb(side<0?kind:oppositeKerb(kind),(type,x,z,pink)=>{
       if(type==='tree')trees.push({...point(-side*x,-side*z),side,pink})
     })
     if(opening||rand()<.32){
       const end=opening?-side:rand()<.5?-1:1
       drains.push({...point(side*10.675,end*7.36),side})
     }
   }
   if(opening||rand()<.23){
     const side=opening||rand()<.5?-1:1
     flocks.push({...point(side*11.44,opening?3.75:rand()*4-2),side,opening,count:3+Math.floor(rand()*3)})
   }
 },()=>{})
 return {trees,drains,flocks}
}

function batch(scene,geometry,material,capacity){
 const mesh=new T.InstancedMesh(geometry,material,capacity)
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.frustumCulled=false
 mesh.count=0
 scene.add(mesh)
 return mesh
}
function flush(mesh,count){
 mesh.count=count
 mesh.visible=count>0
 if(count){
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
}
function distanceSq(cam,p){
 return (cam.position.x-p.x)**2+(cam.position.z-p.z)**2
}

// A small irregular puff texture, spun, stretched and layered at each
// drain. The kerb lamps catch the vapour as the breeze carries it away.
function steam(scene,drains){
 const rand=streetRandom(716)
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=128
 const c=canvas.getContext('2d')
 for(let i=0;i<90;i++){
   const a=rand()*PI*2,r=rand()**.65*44,x=64+cos(a)*r,y=64+sin(a)*r
   const w=8+rand()*(35-r*.62),g=c.createRadialGradient(x,y,0,x,y,w)
   g.addColorStop(0,'#ffffff4a');g.addColorStop(1,'#ffffff00')
   c.fillStyle=g;c.fillRect(x-w,y-w,2*w,2*w)
 }
 const map=new T.CanvasTexture(canvas)
 const material=new T.MeshBasicMaterial({map,depthWrite:false,transparent:true,fog:false,blending:T.AdditiveBlending})
 const mist=batch(scene,new T.PlaneGeometry(),material,144)
 const puff=new T.Object3D(),tint=new T.Color()
 return (time,cam,rain)=>{
   let n=0
   for(const drain of drains){
     const d=distanceSq(cam,drain)
     if(d>75**2)continue
     const {x,z,axis,side,phase}=drain
     const light=(rain?.176:.087)*smoothstep(d,1,10)*(1-smoothstep(d,44**2,75**2))
     for(let j=0;j<10;j++){
       const t=(time*.31+phase+j*.1)%1
       const a=phase+j*2.4
       const drift=-side*(t*t*1.63+sin(a+time)*(.16+.36*t))
       const along=t*.56+.29*sin(a+5*t)
       const size=.68+t*2.48
       puff.position.set(x+(axis?along:drift),.08+2.65*t,z+(axis?-drift:along))
       puff.quaternion.copy(cam.quaternion)
       puff.rotateZ(a+.58*time)
       puff.scale.set(size,size*.78,1)
       puff.updateMatrix()
       tint.setRGB(.78,.89,1).multiplyScalar(light*(1-t)*smoothstep(t,0,.13)*(.85+.32*sin(time*2+phase-4*t)))
       mist.setMatrixAt(n,puff.matrix)
       mist.setColorAt(n++,tint)
     }
   }
   flush(mist,n)
 }
}

// Slightly creased leaves with a ridge along the centre. The same gust
// pushes a group out from the canopy. Each leaf tumbles at its own speed.
function blossom(scene,trees){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([
   0,0,-.076, -.049,0,-.012, -.027,.006,.048, 0,0,.073,
   .029,0,.031, .045,.007,-.021, 0,.022,0
 ],3))
 g.setAttribute('color',new T.Float32BufferAttribute([1,1,1,.55,.52,.52,1,1,1,.62,.62,.67,.82,.85,.84,.85,.8,.8,1.3,1.3,1.3],3))
 g.setIndex([6,0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0])
 const material=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 const leaves=batch(scene,g,material,384)
 const autumn=[0xc38944,0xd8b159,0x8ba456,0xaabc61].map(col=>new T.Color(col))
 const pink=[0xff9cac,0xed5f8a,0xffccb8,0xff8cae].map(col=>new T.Color(col))
 const leaf=new T.Object3D()
 return (time,cam,rain)=>{
   let n=0
   for(const tree of trees){
     const d=distanceSq(cam,tree)
     if(d>58**2)continue
     const {x,z,axis,side,phase}=tree
     const gust=.5+.5*sin(time*.79+phase)
     const amount=tree.pink?21:13
     const colors=tree.pink?pink:autumn
     for(let j=0;j<amount;j++){
       const a=phase+j*2.4,t=(time*(.11+.02*sin(a))+a)%1
       const across=-side*(1.6+(rain?3.8:5.3)*t+sin(3*a+11*t)+gust*1.2*t)
       const along=2.7*sin(a)+1.22*cos(12*t+a)+5*t
       const wind=sin(22*t+a)
       const height=.04+max(0,4.25-5.73*t+.29*wind)+gust*t*(.72+.72*wind)
       const roll=min(1,height*2)
       const radius=(.95+.24*cos(a))*smoothstep(t,0,.09)*(1-smoothstep(t,.84,1))*(1-smoothstep(d,38**2,58**2))
       leaf.position.set(x+(axis?along:across),height,z+(axis?-across:along))
       leaf.rotation.set(roll*1.43*wind,a+17*t,roll*1.49*sin(a+27*t),'YXZ')
       leaf.scale.setScalar(radius)
       leaf.updateMatrix()
       leaves.setMatrixAt(n,leaf.matrix)
       leaves.setColorAt(n++,colors[j%4])
     }
   }
   flush(leaves,n)
 }
}

function pigeon(){
 const parts=[]
 function oval(x,y,z,w,h,d,color){
   const g=new T.SphereGeometry(1,w>.03?8:5,w>.03?5:3).scale(w,h,d).translate(x,y,z)
   const tint=new T.Color(color),colors=[]
   for(let i=0;i<g.attributes.position.count;i++)colors.push(tint.r,tint.g,tint.b)
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   parts.push(g)
 }
 oval(0,0,0,.076,.085,.132,0x959bad)
 oval(0,.053,.071,.061,.084,.067,0x41606a)
 oval(0,.113,.086,.049,.049,.055,0x556879)
 oval(0,.103,.143,.014,.012,.032,0xe8bc99)
 oval(0,-.009,-.145,.058,.016,.094,0x455065)
 for(const side of [-1,1]){
   oval(side*.044,.119,.103,.008,.009,.008,0xf9ad59)
   oval(side*.049,.12,.104,.005,.006,.005,0x141626)
   oval(side*.022,-.083,.014,.006,.043,.006,0xcc6252)
   oval(side*.022,-.122,.03,.012,.005,.024,0xd9795b)
 }
 return mergeGeometries(parts)
}

// Each wing narrows from the shoulder into long primary feathers.
function wing(){
 const vertices=[],colors=[],indices=[]
 const rows=[[0,.012,.055,-.088],[.103,.031,.061,-.12],[.146,.026,.052,-.125],
   [.164,.02,.047,-.124],[.198,.012,.032,-.123],[.217,.006,.024,-.119],[.325,-.048,-.072,-.106]]
 for(const [i,[x,y,front,back]] of rows.entries()){
   const col=new T.Color([0x8795ab,0xb6c5d8,0x434754,0xabb7c7,0x4b5061,0x919cae,0x343b4d][i])
   const k=vertices.length/3
   vertices.push(x,y,front,x,y,back)
   colors.push(col.r,col.g,col.b,col.r*.73,col.g*.73,col.b*.73)
   if(i)indices.push(k-2,k,k-1,k,k+1,k-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}

function contactShadows(scene){
 const g=new T.CircleGeometry(.23,12).rotateX(-PI/2)
 const colors=new Float32Array(g.attributes.position.count*4)
 colors[3]=.55
 g.setAttribute('color',new T.BufferAttribute(colors,4))
 const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
 return batch(scene,g,material,48)
}

function pigeons(scene,flocks){
 const bodies=batch(scene,pigeon(),new T.MeshLambertMaterial({vertexColors:true}),48)
 const wings=batch(scene,wing(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),96)
 const shadows=contactShadows(scene)
 const body=new T.Object3D(),feathers=new T.Object3D(),pose=new T.Matrix4()
 const previous=new T.Vector3()
 let last=0
 return (time,cam)=>{
   let n=0,ground=0
   const dt=time-last
   const speed=last&&dt>0&&dt<.25?cam.position.distanceTo(previous)/dt:0
   previous.copy(cam.position);last=cam.view?.enabled?0:time
   for(const flock of flocks){
     const d=distanceSq(cam,flock)
     if(d>100**2){
       flock.start=flock.arrived=flock.dir=undefined
       continue
     }
     if(cam.view?.enabled)continue
     const {x,z,axis,side,phase,opening}=flock
     const dir=flock.dir??((axis?cam.position.x-x:cam.position.z-z)>0?-1:1)
     if(d<29**2){
       flock.arrived??=time
       // A faster approach gives the birds more warning. The flight bends
       // away from the kerb and continues along the street above traffic.
       if(flock.start==null&&(d<(14+min(16,speed*.51))**2||time-flock.arrived>(opening?2.4:7+phase))){
         flock.start=time
         flock.dir=dir
       }
     }
     const fade=flock.start==null?1-smoothstep(d,40**2,52**2):1-smoothstep(d,76**2,100**2)
     if(!fade)continue
     for(let i=0;i<flock.count;i++){
       const a=phase+i*2.39,t=flock.start==null?0:max(0,time-flock.start-.079*i)
       if(t>10)continue
       const launch=smoothstep(t,0,.14),curve=Math.exp(-t*.55)
       const cross=side*(.31*sin(a)-(10+2*cos(a))*(1-curve))
       const along=(i-flock.count*.5)*.58+dir*((8.9+sin(a))*t-5*(1-Math.exp(-t)))
       const up=2.9*t+1.39*(1-Math.exp(-2*t))+.4*t*sin(a)
       const yaw=Math.atan2(axis?dir*(1.8-curve):-side*curve,axis?side*curve:dir*(1.8-curve))
       const beat=sin(t*(33+2*cos(a))+a)
       const glide=smoothstep(t,1.2,2.7)*smoothstep(sin(a+t*3),.1,.82)
       const peck=(1-launch)*max(0,sin(time*5.4+a))**5
       const tilt=-.32*launch+.78*peck+.07*beat*launch
       const scale=(1.11+.09*cos(a))*(1-smoothstep(t,8,10))*fade
       body.position.set(x+(axis?along:cross),.155+(.123-.016*peck)*scale+up-.04*beat*launch,z+(axis?-cross:along))
       body.rotation.set(tilt,yaw+(1-launch)*.52*sin(a+time*1.8),.13*sin(a+t)*launch,'YXZ')
       body.scale.setScalar(scale);body.updateMatrix()
       bodies.setMatrixAt(n,body.matrix)
       if(up<.28){
         const r=scale*(1-up/.28)
         pose.makeScale(r,1,r).setPosition(body.position.x,.16,body.position.z)
         shadows.setMatrixAt(ground++,pose)
       }
       for(const s of [-1,1]){
         const sweep=1.37-launch*1.25
         const flap=-.27+launch*(.41+beat*(1-glide)*1.07)
         feathers.position.set(s*.042,.035,.024)
         feathers.rotation.set(s===1?0:PI,s===1?sweep:PI-sweep,flap,'YZX')
         feathers.scale.set(.82+.18*launch,1,.61+.39*launch)
         feathers.updateMatrix()
         wings.setMatrixAt(n*2+(s+1)/2,pose.multiplyMatrices(body.matrix,feathers.matrix))
       }
       n++
     }
   }
   flush(bodies,n);flush(wings,n*2);flush(shadows,ground)
 }
}

export function cityLife(scene,roads){
 const {trees,drains,flocks}=locations(roads)
 const mist=steam(scene,drains),leaves=blossom(scene,trees),birds=pigeons(scene,flocks)
 return (time,cam,rain)=>{
   mist(time,cam,rain)
   leaves(time,cam,rain)
   birds(time,cam)
 }
}
