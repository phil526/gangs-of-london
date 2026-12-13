// Exercise the live Hyde Park geometry, collision queries and match reset.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
window.hedgeSmoke=async()=>{
 init(()=>{})
 const begin=()=>start([0,1],HYDE_PARK)
 begin()
 const check=(ok,msg)=>{if(!ok)throw Error('Rose Garden '+msg)}
 const hedges=props.pieces.filter(p=>p.kind==='hedge')
 const bed=hedges.filter(p=>p.block.z===23).sort((a,b)=>a.block.x-b.block.x)
 const [left,middle,right]=bed
 const {x,z}=middle.block
 const near={x,y:0,z:z+2},far={x,y:0,z:z-2}
 const matrix=new T.Matrix4()
 function shown(p,on){
   return p.layers.every(({model,slot})=>{
     model.getMatrixAt(slot,matrix)
     return on?matrix.determinant()>0:matrix.getMaxScaleOnAxis()===0
   })
 }
 const lane=()=>grid.find(o=>o.x===Math.round(x)&&o.z===z).open
 const particles=props.fx.particles
 const restored=()=>check(hedges.every(p=>!p.cool&&!p.block.gone&&shown(p,true)&&!free(p.block.x,p.block.z))&&!particles.length&&!lane(),'dirty rematch')
 async function photo(name){
   if(!window.snapshot)return
   $('home').hidden=$('hud').hidden=true
   renderer.setSize(innerWidth,innerHeight)
   cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
   cam.position.set(x+.72,1.79,z+4.81);cam.lookAt(x,1.01,z)
   maps[active].stage.userData.animate(3);resolveScene(scene,cam)
   check(!renderer.getContext().getError(),'WebGL error')
   await window.snapshot(name)
 }
 check(hedges.length>=40&&bed.length===3,'missing bed sections')
 check(!sight(near,far)&&!clearWalk(near,far)&&!lane(),'initial cover')
 check(!propHit(near,2.4,0,0,-1,4),'overhead miss')
 await photo('rose-bed')
 actors[1].route=near
 const hit=propHit(near,1.59,0,0,-1,4)
 check(hit?.kind==='hedge'&&middle.cool&&middle.block.gone&&shown(middle,false),'centre still present')
 check(hedges.filter(p=>p.cool).length===1&&[left,right].every(p=>!p.block.gone&&shown(p,true)&&!free(p.block.x,z)),'neighbour lost')
 check(sight(near,far)&&clearWalk(near,far)&&lane()&&!actors[1].route&&path(near,far)===far,'open bot route')
 check(!propHit(near,.22,0,0,-1,4)&&!propHit(near,1.59,0,0,-1,4),'invisible obstruction')
 check(particles.some(q=>q.leaf)&&particles.some(q=>!q.leaf),'leaf or twig debris missing')
 const leaf=particles.find(q=>q.leaf),startPos=leaf.pos.clone()
 for(let i=0;i<17;i++)props.tick(.01,actors)
 check(leaf.pos.distanceTo(startPos)>.05&&leaf.mesh.count>0,'debris motion')
 await photo('rose-burst')
 Object.assign(player,near)
 for(let i=0;i<20;i++)shift(player,0,-.1)
 check(Math.abs(player.z-z)<.001,'walk into opening')
 check(!props.tick(19,actors)&&middle.cool&&!particles.length&&shown(middle,false),'restored under player')
 for(let i=0;i<20;i++)shift(player,0,-.1)
 check(Math.abs(player.z-far.z)<.001,'walk through opening')
 check(!props.tick(1,actors,{x,z,y:0})&&middle.cool,'restored on stash')
 await photo('rose-gap')
 check(!props.tick(.16,actors)&&middle.cool&&shown(middle,true),'regrowth animation')
 check(!props.tick(.01,[{x,z,y:0,dead:0}])&&shown(middle,false),'regrew through returning actor')
 check(props.tick(.4,actors)&&!middle.cool&&shown(middle,true)&&!clearWalk(near,far)&&!sight(near,far),'restored collision')
 navigation()
 restored()
 // Strike each planter and its foliage separately. A static wall left
 // behind by either would block the centre of the section.
 for(const height of [.27,1.03]){
   for(const p of hedges){
     const {x,z}=p.block
     const hit=props.strike({x,z:z+1.37},height,0,0,-1,1.4)
     check(hit?.kind==='hedge'&&p.cool&&shown(p,false)&&free(x,z),'blocked section '+[x,z,height])
   }
   check(particles.length<=320&&props.pieces.every(p=>p.kind==='hedge'||!p.cool),'pool or unrelated props')
   begin()
   restored()
 }
 return hedges.length
}
`
;(async()=>{
 const js=esbuild.buildSync({stdin:{contents:fs.readFileSync('src/game.js','utf8')+fixture,
   resolveDir:path.resolve('src')},bundle:true,write:false}).outputFiles[0].text
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const page=await browser.newPage({viewport:{width:1080,height:608}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   const body=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
   await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body}))
   if(process.env.SNAPSHOTS)await page.exposeFunction('snapshot',async name=>{
     await page.screenshot({path:path.join(process.env.SNAPSHOTS,name+'.png')})
   })
   await page.goto('http://localhost:3000/index.html',{timeout:120000})
   await page.evaluate(()=>document.fonts.ready)
   const count=await page.evaluate(()=>hedgeSmoke())
   assert.deepEqual(errors,[])
   console.log(count+' hedge sections, collision, navigation, debris, regrowth and rematch passed')
 }finally{await browser.close()}
})()
