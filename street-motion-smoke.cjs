// Exercise the actual skinned player and the crowd's GPU transform table.
// Canvas paints need no pixels for the motion tests.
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
 export {stepSpan} from './src/on-foot.js'
`},format:'esm',bundle:true,write:false})

;(async()=>{
 const {T,streetPlayer,pedestrians,stepSpan}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
 const {root,update}=streetPlayer(new T.Scene())
 const shoes=root.children.filter(o=>o.isGroup).slice(0,2)
 const pelvis=root.children.find(o=>o.isBone)
 for(const rate of [30,60,120])for(const [speed,strafe,forward,aim] of [[3.3,0,1,0],[6.4,0,1,0],[2.16,1,0,1],[2.16,0,-1,1]]){
   const f={speed,strafe,forward,aim,steps:0,x:0,y:.018,z:0,yaw:0,facing:0,pitch:0,kick:0,reload:0}
   const span=stepSpan(speed,aim,strafe),prev=[],checks=[0,0]
   let y
   for(let k=0;k<rate*2;k++){
     f.steps=k*speed/rate/span
     f.x=strafe*k*speed/rate;f.z=-forward*k*speed/rate
     update(f,1/rate,k/rate)
     root.updateMatrixWorld(true)
     if(k)assert.ok(Math.abs(pelvis.position.y-y)<2.4/rate,'pelvis jolted')
     y=pelvis.position.y
     shoes.forEach((shoe,i)=>{
       const pos=shoe.getWorldPosition(new T.Vector3()),phase=(f.steps+i)%2
       assert.ok(pos.y>f.y+.08,'sank into pavement')
       if(phase>.045&&phase<.35){
         if(prev[i]){
           assert.ok(Math.hypot(pos.x-prev[i].x,pos.z-prev[i].z)<.001,'foot slipped')
           checks[i]++
         }
         prev[i]=pos
       }else prev[i]=null
     })
   }
   assert.ok(checks.every(n=>n>2))
 }
 const street=new T.Scene(),walk=pedestrians(street)
 const shader={vertexShader:'',fragmentShader:'',uniforms:{}}
 street.children[0].material.onBeforeCompile(shader)
 const rows=shader.uniforms.crowd.value.image.data
 const mat=new T.Matrix4()
 const sample=(bone,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(mat.fromArray(rows,bone*16))
 for(const speed of [1.4,4.7]){
   const p={id:5,x:0,y:.15,z:0,yaw:0,height:1.68,speed}
   let prev,contacts=0,slip=0,peak=0
   for(let k=0;k<240;k++){
     p.stride=k*speed/120;p.z=-p.stride
     walk(k/120,0,0,null,[p])
     const foot=sample(7,-.087,.086,0).multiplyScalar(p.height/1.79)
     foot.z+=p.z
     if(foot.y<.082){
       if(prev!=null){slip=Math.max(slip,Math.abs(foot.z-prev));contacts++}
       prev=foot.z
     }else prev=null
     peak=Math.max(peak,foot.y)
   }
   assert.ok(contacts>=20&&slip<.001,'crowd skating')
   assert.ok(speed<2?peak<.23:peak>.36,'running heel recovery')
 }
 for(const dir of [1,-1])for(const id of [1,2,19,41]){
   const p={id,x:0,y:.15,z:0,yaw:0,fallSpeed:3,fallDirection:dir}
   let last
   for(let k=0;k<=90;k++){
     p.down=k/60
     walk(p.down,0,0,null,[p])
     const head=sample(2,0,1.65,0),hip=sample(1,0,.95,0)
     if(last)assert.ok(head.distanceTo(last)<.13,'head jolted')
     assert.ok(head.y>.08&&hip.y>.1,'below pavement')
     if(k>72){
       assert.ok(head.distanceTo(last)<.001,'still moving after settling')
       assert.ok(head.y<.175&&hip.y<.17&&head.z*dir>.84,'resting pose')
     }
     last=head
   }
 }
 const staff=[{id:10000,x:0,y:.156,z:0,yaw:0,staff:true}]
 walk(2,-2,-1,null,[],true,staff)
 const left=sample(2,0,1.65,-.13)
 walk(2,2,-1,null,[],true,staff)
 assert.ok(sample(2,0,1.65,-.13).x-left.x>.08,'shopkeeper attention')
 console.log('Street foot contact at 30, 60 and 120 Hz, crowd gait, eight falls and staff gestures passed')
})().catch(e=>{console.error(e.message);process.exitCode=1})
