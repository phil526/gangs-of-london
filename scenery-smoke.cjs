// Exercise the same local geometry and stage animation hooks as a live match.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const marks=()=>maps[active].stage.children.filter(o=>o.name.startsWith('Impact ')).reduce((n,o)=>n+o.count,0)
window.visit=id=>{
 if(!renderer)init(()=>{})
 $('home').hidden=true
 start([0,1],id)
 for(const a of actors){a.char.a.visible=false;if(a!==player)a.dead=99}
 const stage=maps[id].stage,env=stage.userData
 check(!marks(),'Stale impact marks on map '+id)
 const y=ground(36),x=id===PEMBURY?3.5:.3
 const from=new T.Vector3(x,y+1.6,36),to=new T.Vector3(x,y,36)
 check(env.damage.hit(from,to,0)&&marks()===1,'Ground strike on map '+id)
 env.damage.reset()
 check(!marks(),'Map reset '+id)
 if(id>=HYDE_PARK){
   check(env.sunMap&&env.lampHalos,'Missing outdoor lighting on map '+id)
   check(env.lampHalos.visible,'Default night lights missing on map '+id)
   env.relight(0)
   check(!env.lampHalos.visible,'Outdoor lights active by day on map '+id)
   env.relight(2)
   check(env.lampHalos.visible,'Missing night lights on map '+id)
   env.relight(0)
   if(id===7){
     const at=(x,y,z)=>env.damage.hit(new T.Vector3(x,y+1.4,z),new T.Vector3(x,y,z),0)
     check(at(.3,4.5,36)&&at(14,2.25,29)&&marks()===2,'Missing roof or ramp surface')
     env.damage.reset()
   }
 }
 if(id===GRANARY||id===PEMBURY){
   const [x,z]=id===GRANARY?[4.22,29.51]:[7.58,30.92]
   check(props.strike({x,z:z+2},1.68,0,0,-1,3)?.kind==='glass','Noticeboard glazing on map '+id)
   check(props.pieces.filter(p=>p.cool).length===1,'Adjacent panes on map '+id)
   props.tick(14,[])
   check(!props.pieces.some(p=>p.cool),'Noticeboard reset on map '+id)
 }
 if(id===2){
   let shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_fragment>'}
   stage.getObjectsByProperty('isMesh',true).find(m=>m.material.map?.name==='tile').material.onBeforeCompile(shader)
   const bulbs=shader.uniforms.tubes.value
   for(const [t,i] of [[6.95,0],[7.1,1],[5.45,2]]){
     env.flicker=true;env.animate(t)
     check(bulbs.getComponent(i)<.2,'No local flicker '+i)
     env.flicker=false;env.animate(t)
     check(bulbs.toArray().every(n=>n===1),'Disable flicker '+i)
   }
   player.x=12;player.z=8.9;player.y=0
   for(let i=0;i<90;i++)trace(-pi/2,.03,true)
   check(marks()===56,'Impact pool should recycle')
   env.damage.reset()
   for(const [x,y] of [[-.18,.04],[.02,.115],[.08,-.025],[-.06,.02],[-.16,-.09],[.13,.06]]){
     trace(-pi/2+x,y,true)
   }
   check(marks()===6,'Tile strikes')
   check(env.damage.hit(new T.Vector3(.5,3,15),new T.Vector3(.5,6.4,15),0),'Vault strike')
   for(let n=0;n<50;n++)simulate(.01)
   effects.update(time)
   env.animate(time)
   check(marks()===7,'Persistent marks')
 }
 if(id===1||id===5){
   for(const [x,z,y] of id===1?[[4,-.8,1.76],[3.45,18.7,1.26]]:[[19,35,1.73]]){
     const origin={x,z},range=wall(origin,0,-1,0,y,true)
     check(props.strike(origin,y,0,0,-1,range)?.kind==='glass','Vehicle glazing '+x)
     check(props.pieces.filter(p=>p.cool).length===1,'Only one pane should break')
     props.tick(14,[])
     check(!props.pieces.some(p=>p.cool),'Glass restoration')
   }
 }
 if(id===3){
   const pots=props.pieces.filter(p=>p.kind==='pot')
   check(pots.length===36,'Missing porcelain')
   check(!props.strike({x:4,z:1.371},1.25,1,0,0,2.71),'Near miss beside neck')
   check(props.strike({x:4,z:1.04},1.25,1,0,0,2.71)?.kind==='pot','Tall vase')
   const vase=pots.find(p=>p.cool)
   check(vase.block.gone&&props.fx.particles.length,'Missing fragments or blocked path')
   props.tick(19,[{x:6.24,y:0,z:1.04,dead:0}])
   check(vase.cool,'Restored under player')
   props.tick(.02,[])
   check(!vase.cool&&!vase.block.gone,'Pot did not return')
 }
 return id
}
window.view=(from,to,damage=false)=>{
 const {stage}=maps[active]
 if(damage){
   check(props.strike({x:0,z:2.7},1.59,0,0,-1,3)?.kind==='pot','Stall pot')
   for(let i=0;i<14;i++)props.tick(.01,[])
 }
 renderer.setSize(innerWidth,innerHeight)
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
 cam.position.set(...from);cam.lookAt(...to)
 stage.userData.flicker=true;stage.userData.animate(1)
 resolveScene(scene,cam)
 check(!renderer.getContext().getError(),'WebGL error')
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'district-tests',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace(/^requestAnimationFrame\(frame\)$/m,'')}))
   }
 }]})).outputFiles[0].text
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const p=await browser.newPage({viewport:{width:1136,height:640},reducedMotion:'reduce'})
   p.setDefaultTimeout(120000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
   await p.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'}))
   await p.goto('http://localhost:3000/index.html')
   await p.click('#settings');assert.equal(await p.isChecked('#flicker'),false)
   await p.check('#flicker');await p.reload();await p.click('#settings')
   assert.equal(await p.isChecked('#flicker'),true)
   await p.click('#close')
   await p.evaluate(()=>Promise.all([document.fonts.load('48px Han'),document.fonts.load('40px D')]))
   const shot=async (name,...args)=>{
     await p.evaluate(args=>view(...args),args)
     if(process.env.SNAPSHOTS)await p.screenshot({path:process.env.SNAPSHOTS+'/'+name+'.jpg',quality:94})
   }
   for(const id of [2,1,3,5,0,4,6,7,8,9,2]){
     assert.equal(await p.evaluate(id=>visit(id),id),id)
     console.log('District checks passed on map '+id)
     if(id===2){
       await shot('tiles',[13.67,1.61,8.46],[15,1.57,8.85])
       await shot('hall',[0,6.22,35],[0,6.15,25])
       await shot('platform',[-3.9,1.66,9],[-9,1.9,0])
     }
     if(id===1){
       await shot('bus',[0,1.65,2.5],[3.45,2.1,-5.7])
       await shot('police',[0,1.5,20.5],[3.4,1,15.7])
       await shot('rear',[0,1.6,10.6],[3.4,1,15.7])
     }
     if(id===3){
       await shot('ceramics',[0,1.5,3.25],[0,1.63,0])
       await shot('shards',[0,1.5,3.25],[0,1.63,0],true)
     }
     if(id===5)await shot('route24',[13,1.6,38],[18.64,2,29])
     if(id===6){
       await shot('bandstand',[0,1.6,16],[-2.5,3,0])
       await shot('playground',[1,1.6,-1],[15,2.3,-2])
     }
     if(id===7){
       await shot('westfield-entrance',[-1,1.6,-49],[12,1.6,-41])
       await shot('westfield-roof',[-9,6.1,15],[18,6,-1])
       await shot('westfield-lower',[2,1.6,-24],[-3,1.7,-8])
     }
     if(id===8){
       await shot('granary-fountains',[-2,2,14],[0,4,-18])
       await shot('granary-canal',[-22,1.68,10],[-30,3,-3])
     }
     if(id===9){
       await shot('pembury-court',[-4,1.9,9],[2.5,3.8,-11])
       await shot('pembury-garages',[10,1.63,24],[16.5,3.2,29])
     }
   }
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
