// Run the character meshes and replay joints without a GPU. Textures are
// irrelevant to contact, so the canvas only needs to accept drawing calls.
const assert=require('node:assert/strict'),esbuild=require('esbuild')
const gradient={addColorStop(){}}
const context=new Proxy({
 createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
 measureText:()=>({width:210}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})
},{get:(o,k)=>o[k]??(()=>{})})
global.document={createElement:()=>({getContext:()=>context}),getElementById:()=>({complete:true})}
global.Path2D=class{}
const bundle=esbuild.buildSync({stdin:{resolveDir:__dirname,contents:`
 export * from './src/motion.js'
 export {posePlayer} from './src/replay.js'
 export {character} from './src/cast.js'
`},format:'esm',bundle:true,write:false})

;(async()=>{
 const {character,gait,animateFall,fallStart,playerFall,resetPose,posePlayer,sampleJoints,poseJoints}=
   await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
 const tau=Math.PI*2
 const a={team:0,faction:0,n:0,focus:0,motion:1,phase:0,running:1,duck:0,char:character(0,0)}
 const {char}=a
 function bottom(root){
   let low=Infinity
   root.traverseVisible(o=>{
     if(!o.isMesh||o.material.transparent)return
     const arr=o.geometry.attributes.position.array,m=o.matrixWorld.elements
     for(let i=0;i<arr.length;i+=3)low=Math.min(low,m[1]*arr[i]+m[5]*arr[i+1]+m[9]*arr[i+2]+m[13])
   })
   return low
 }
 function step(cycle,right=0,forward=1,duck=0,run=1){
   resetPose(a)
   const stride=2.7
   Object.assign(a,{phase:cycle*tau,strideX:right,strideZ:forward,duck,running:run})
   char.a.position.set(right*stride*cycle,0,forward*stride*cycle)
   char.p.position.y=.856-.423*duck
   char.p.rotation.set(.42,-.25-.2*Math.sin(a.phase),0)
   gait(char,a.phase,1,run,duck,right,forward,stride)
   char.lod(4,0,1,a.phase,0,0,0,0,duck,run,1)
   char.a.updateMatrixWorld(true)
 }
 const ankle=k=>char.feet[k].matrixWorld.elements.slice(12,15)
 // During stance, advancing the root by a given distance should leave
 // the planted ankle still in world space, in either travel direction.
 for(const [x,z] of [[0,1],[0,-1],[1,0],[.6,.8]]){
   step(.27,x,z)
   const start=ankle(0)
   step(.344,x,z)
   const end=ankle(0)
   assert.ok(Math.hypot(end[0]-start[0],end[2]-start[2])<.001,'stance drift')
 }
 let flight=0,left=0,right=0
 for(let i=0;i<120;i++){
   step(i/120)
   const [l,r]=char.feet.map(bottom)
   assert.ok(Math.min(l,r)>-.012,'trainer under floor')
   if(l>.035&&r>.035)flight++
   if(l<.01&&r>.13)left++
   if(r<.01&&l>.13)right++
   const joints=sampleJoints(char)
   resetPose(a);poseJoints(char,joints)
   assert.deepEqual(sampleJoints(char),joints,'replay joint drift')
   step(i/120,0,1,1,0)
   assert.ok(Math.abs(Math.min(...char.feet.map(bottom)))<.012,'crouch lost ground')
 }
 assert.ok(flight>0&&left>8&&right>8,'missing running contacts')
 const signatures=new Set()
 for(const [name,x,z] of [['trip',0,1],['back',0,-1],['left',-1,0],['right',1,0],['fold',-1,0]]){
   for(const fps of [20,60]){
     step(.25,0,1,name==='fold'?1:0)
     a.fallPose=fallStart(a,{name,x,z})
     const initial=sampleJoints(char)
     let last=char.p.position.y
     for(let i=0;i<=fps*1.4;i++){
       a.dead=2.6-i/fps
       animateFall(a,4,i/fps)
       assert.ok(sampleJoints(char).every(Number.isFinite),'invalid '+name)
       if(!i)assert.deepEqual(sampleJoints(char),initial,'discontinuous '+name)
       assert.ok(Math.abs(last-char.p.position.y)<.16,'jump in '+name)
       last=char.p.position.y
     }
     char.project(char,false,true,false,0)
     char.a.updateMatrixWorld(true)
     assert.ok(char.loose.visible&&char.contact.every(o=>o.visible),'release or shadow missing')
     assert.ok(Math.abs(bottom(char.a))<.025&&last<.34,'resting contact '+name)
     signatures.add(Array.from(sampleJoints(char)).join())
     resetPose(a)
     assert.ok(!char.loose.visible&&!char.contact.some(o=>o.visible),'respawn cleanup')
   }
 }
 assert.equal(signatures.size,5,'frame rate dependent or identical endings')
 const body={x:0,y:0,z:0,heading:0,kick:0,strideX:0,strideZ:0,duck:1,run:0}
 const frame={pace:1,walk:0,run:0,low:1,pitch:0}
 posePlayer(a,body,frame,frame,0,0,0,false,0)
 char.a.updateMatrixWorld(true)
 assert.ok(char.feet.every(o=>Math.abs(bottom(o))<.003)&&char.p.position.y<.37,'deep crouch')
 assert.equal(playerFall(a,body,{x:0,z:1}).name,'fold')

 // Check the full descent and both halves of a crawl in the replay rig.
 // A low camera alone would leave the knees, heels or shoulders upright.
 const spread=[]
 body.strideZ=1
 frame.walk=.237
 for(let i=0;i<=60;i++){
   body.prone=Math.min(1,i/20)
   frame.pace=i*tau/40
   posePlayer(a,body,frame,frame,0,0,i/60,false,0)
   char.a.updateMatrixWorld(true)
   const joints=sampleJoints(char)
   assert.ok(joints.every(Number.isFinite))
   assert.ok(Math.min(...char.feet.map(bottom))>-.017,'trainer under floor in transition')
   if(i<20)continue
   const knee=char.knees.map(o=>o.matrixWorld.elements)
   assert.ok(char.p.position.y<.23&&char.p.rotation.x>1.34,'body did not lie flat')
   assert.ok(knee.every(m=>m[13]<.16&&m[13]>.077),'raised knee while prone')
   assert.ok(ankle(0)[2]<-.64&&ankle(1)[2]<-.64,'feet beneath hips')
   spread.push(knee[0][12]+knee[1][12])
   resetPose(a);poseJoints(char,joints)
   assert.deepEqual(sampleJoints(char),joints,'prone replay drift')
 }
 assert.ok(Math.min(...spread)<-.08&&Math.max(...spread)>.08,'missing alternate crawl strokes')
 a.fallPose=playerFall(a,{...body,motion:frame.walk,phase:frame.pace,focus:1},{x:0,z:1})
 for(let i=0;i<50;i++){
   a.dead=2.6-i/60
   animateFall(a,4,i/60)
   assert.ok(char.p.position.y<.24&&char.p.rotation.x>1.2,'rose during a prone fall')
 }
 assert.ok(char.loose.visible&&char.contact.every(o=>o.visible),'prone fall did not settle')
 resetPose(a)
 assert.ok(char.p.position.y>.86&&!char.loose.visible&&!char.contact.some(o=>o.visible),'prone reset')
 console.log('Foot planting, running, crouch, prone crawl, replay, six falls and respawn passed')
})().catch(e=>{console.error(e.message,e.actual,e.expected);process.exitCode=1})
