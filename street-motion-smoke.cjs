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
 export {stepSpan,walk as walkPlayer,nextToCar,shoulderView} from './src/on-foot.js'
 export {startBoarding,animateBoarding} from './src/boarding.js'
`},format:'esm',bundle:true,write:false})

;(async()=>{
 const {T,streetPlayer,pedestrians,stepSpan,walkPlayer,nextToCar,shoulderView,startBoarding,animateBoarding}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
 const {root,update}=streetPlayer(new T.Scene())
 const shoes=root.children.filter(o=>o.isGroup).slice(0,2)
 const hands=root.children.filter(o=>o.isGroup).slice(2,4)
 const pelvis=root.children.find(o=>o.isBone)
 for(const hz of [30,60,120]){
   const dt=1/hz,run={forward:1,run:true}
   for(const exit of ['run','stop','prone','blocked']){
     const s={p:{x:-3,z:60,yaw:0,speed:0},cars:[]}
     const f=s.foot=nextToCar(s,1)
     f.pitch=f.yaw=f.facing=0
     function advance(input,n){
       for(let i=0;i<n;i++){
         walkPlayer(s,input,dt)
         update(f,dt,i*dt)
       }
     }
     advance(run,hz/3)
     assert.ok(f.canSlide)
     const {steps,x,z}=f,high=shoulderView(s).y
     if(exit==='blocked')s.cars.push({x,z:z-4,yaw:0})
     f.crouchPress=true
     advance({...run,crouch:exit==='prone'},1)
     assert.ok(f.slide>0&&f.speed>8)
     const after=exit==='run'?run:exit==='prone'?{crouch:true}:{turn:2}
     advance(after,Math.floor(.26*hz))
     if(exit==='blocked'){
       assert.ok(!f.slide&&z-f.z<1.4,'Stopped at the vehicle')
       continue
     }
     assert.equal(f.steps,steps)
     assert.ok(shoulderView(s).y<high-.58&&pelvis.position.y<.28)
     assert.ok(shoes.some(o=>o.position.z<-.6)&&shoes.some(o=>o.position.z>.15))
     assert.ok(hands.every(o=>o.position.y>.15),'Clear the ground while sliding')
     assert.ok(f.speed<7&&f.speed>5)
     advance(after,Math.ceil(.52*hz))
     assert.equal(f.slide,0)
     assert.equal(f.stance,exit==='run'?0:exit==='prone'?2:1)
     if(exit==='stop'){
       assert.ok(Math.abs(x-f.x)<.001&&Math.abs(z-f.z-4.2864)<.01,'Momentum independent of view and frame rate')
       advance(run,2)
       assert.equal(f.stance,0)
     }
     assert.ok(!f.canSlide,'Cooldown')
   }
 }
 console.log('Slide momentum, pose, collisions, sprint recovery and prone cancel passed at 30, 60 and 120 Hz')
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
 const chest=root.children.filter(o=>o.isBone)[1]
 for(const hz of [30,60,120]){
   const dt=1/hz,s={p:{x:-3,z:60,yaw:0,speed:0},cars:[]}
   const f=s.foot=nextToCar(s,1)
   f.pitch=f.yaw=f.facing=0
   const standing=shoulderView(s).y
   f.crouchPress=true
   let previous=standing
   for(let i=0;i<hz;i++){
     walkPlayer(s,{crouch:true},dt)
     update(f,dt,i*dt)
     const y=shoulderView(s).y
     assert.ok(y<=previous+.001&&previous-y<dt*4,'camera jumps while lowering')
     if((i+1)*dt<.449)assert.equal(f.stance,1)
     previous=y
   }
   assert.ok(standing-previous>1&&f.prone===1,'camera did not follow the body')
   const start=f.z
   let left=Infinity,right=Infinity
   for(let i=0;i<hz;i++){
     walkPlayer(s,{forward:1,run:true},dt)
     update(f,dt,i*dt+1)
     assert.ok(pelvis.position.y<.18&&chest.rotation.x<-1.15,'not lying flat')
     assert.ok(shoes.every(o=>o.position.z>.65&&o.position.y>.1),'feet not extended')
     assert.ok(hands.every(o=>o.position.z<-.46&&o.position.y>.085),'hands not braced')
     const diff=hands[0].position.z-hands[1].position.z
     left=Math.min(left,diff);right=Math.min(right,-diff)
   }
   assert.ok(start-f.z>.85&&start-f.z<=1.001&&left<-.17&&right<-.17,'alternating crawl')
   assert.equal(startBoarding(s),'enter')
   animateBoarding(s,.19,()=>{})
   assert.ok(f.low>.99&&f.prone<.01,'kneels before standing')
   for(let k=0;k<hz*3;k++)if(s.transfer)animateBoarding(s,dt,()=>{})
   assert.equal(s.foot,null)
 }
 console.log('On-foot prone transitions, crawl, camera and car re-entry passed at 30, 60 and 120 Hz')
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
