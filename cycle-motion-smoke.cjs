// Ride the real scene models without WebGL, validating IK, camera and marker pooling.
const assert=require('node:assert/strict')
const gradient={addColorStop(){}}
const context=new Proxy({
 createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
 measureText:()=>({width:210}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})
},{get:(o,k)=>o[k]??(()=>{})})
global.document={createElement:()=>({getContext:()=>context})}
global.Path2D=class{}
const bundle=require('esbuild').buildSync({stdin:{resolveDir:__dirname,contents:`
 export * as T from 'three'
 export {streetPlayer} from './src/street-player.js'
 export {pedestrians} from './src/street-crowd.js'
 export {gripPoint,pedalPoint,cycleModels} from './src/cycle-kit.js'
 export {cycleTraffic} from './src/drive-cycles.js'
 export {cityRun} from './src/drive-sim.js'
`},format:'esm',bundle:true,write:false})
;(async()=>{
 const {T,streetPlayer,pedestrians,gripPoint,pedalPoint,cycleModels,cycleTraffic,cityRun}=
   await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
 const scene=new T.Scene(),player=streetPlayer(scene)
 const [left,right,lHand,rHand]=player.root.children.filter(o=>o.isGroup)
 const contact=new T.Vector3()
 const {s,vehicle}=cityRun(),make=cycleModels()
 for(const v of s.cycles.slice(0,2)){
   const bike=v.kind==='bike',model=make(bike,false,false)
   const trial={...v}
   let slip=0,miss=0
   for(let i=0;i<96;i++){
     trial.phase=trial.spin=Math.PI*i/12
     trial.steer=Math.sin(i*.298)
     trial.lean=.21*trial.steer
     trial.speed=i%4===0?0:7
     trial.brake=i%6===0
     player.ride(trial,i/60)
     model.update(trial,true)
     assert.ok(model.root.getObjectByName('stand').rotation.x<-1,'stand retracts')
     assert.equal(model.root.getObjectByName('front').rotation.x,-trial.spin)
     for(const side of [-1,1]){
       const shoe=side<0?left:right,hand=side<0?lHand:rHand
       if(bike){
         pedalPoint(contact,side,trial.phase)
         assert.ok(contact.distanceTo(model.root.getObjectByName('pedal'+side).position)<1e-5)
         contact.y+=.096;contact.z+=.071
       }else contact.set(.036*side,.248,.03+.149*side)
       if(side<0&&!trial.speed)contact.set(bike?-.304:-.234,.084,.134)
       slip=Math.max(slip,contact.distanceTo(shoe.position))
       gripPoint(contact,side,bike,trial.steer)
       contact.z+=.048
       miss=Math.max(miss,contact.distanceTo(hand.position))
     }
   }
   assert.ok(slip<.002,v.kind+' foot slip '+slip)
   assert.ok(miss<.005,v.kind+' grip slip '+miss)
 }
 const draw=cycleTraffic(scene),walk=pedestrians(scene),cam=new T.PerspectiveCamera(),look=new T.Vector3()
 const f=s.foot={x:-9.22,y:.15,z:56,yaw:0,facing:0,zoom:0,kick:0,pitch:0,speed:0,steps:0,
   aim:0,reload:0,strafe:0,forward:0}
 const p={x:f.x,y:f.y,z:f.z-1.5,height:1.76,id:321,phone:true,down:-1,yaw:0}
 s.phones.push(p)
 cam.position.set(f.x,f.y+1.6,f.z+3.45)
 player.update(f,1/60,0)
 function frame(){
   s.time+=1/60
   const mounted=draw(s,false,player,cam,look,false,1/60)
   walk(s.time,f.x,f.z,null,[p],true)
   assert.ok([...cam.position.toArray(),...look.toArray(),cam.fov].every(Number.isFinite))
   return mounted
 }
 s.riders.forEach((r,i)=>{if(i<=1)Object.assign(r,{x:f.x+2,z:f.z-i*2,carry:true})})
 assert.equal(frame(),false)
 const visible=name=>scene.children.some(o=>o.name===name&&o.visible)
 for(const name of ['rider-8','rider-9','phone-marker','street-phone','bike-marker','scooter-marker','rival-marker']){
   assert.ok(visible(name),name)
 }
 assert.equal(vehicle(),'mount')
 for(let i=0;i<35;i++)assert.equal(frame(),true)
 assert.ok(player.root.visible)
 assert.ok(!visible('bike-marker'))
 s.ride.grab=.28;p.phone=false
 frame()
 assert.ok(player.root.getObjectByName('grabbed-phone').visible)
 assert.ok(!visible('street-phone')&&!visible('phone-marker'))
 s.ride.grab=0
 frame()
 assert.ok(!player.root.getObjectByName('grabbed-phone').visible)
 const original={...s.ride}
 Object.assign(s.ride,{x:13.58,z:52,yaw:-Math.PI/2})
 for(let i=0;i<50;i++){
   s.time+=1/60
   draw(s,false,player,cam,look,true,1/60)
 }
 assert.ok(!player.root.visible&&cam.position.x<14&&cam.position.y-s.ride.y>1.65,'wall pushed portrait camera into the handlebars')
 Object.assign(s.ride,original)
 for(let i=0;i<50;i++)frame()
 assert.equal(vehicle(),'dismount')
 for(let i=0;i<35;i++)frame()
 assert.equal(frame(),false)
 assert.ok(visible('bike-marker'))
 const count=scene.children.length
 for(let i=0;i<60;i++)frame()
 assert.equal(scene.children.length,count,'scene object pools must stabilise')
 scene.updateMatrixWorld(true)
 scene.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name+' transform'))
 console.log('Bike and scooter contact, mounting, camera, rival riders, handsets and icon pooling passed')
})().catch(error=>{console.error(error.message,error.stack?.slice(0,200));process.exitCode=1})
