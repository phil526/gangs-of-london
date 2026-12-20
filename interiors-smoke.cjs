// Use production movement, routing, collision and UI with a deterministic
// clock. Only the starting point is teleported, outside the two entrances.
const fs=require('node:fs'),assert=require('node:assert/strict'),esbuild=require('esbuild')
const {chromium}=require('playwright')
const fixture=`
const insist=(ok,label)=>{if(!ok)throw Error(active+' '+label)}
function connected(){
 const open=grid.filter(p=>p.open),seen=new Set([open[0]])
 for(const p of seen)for(const i of p.edges)seen.add(grid[i])
 insist(seen.size===open.length,'disconnected '+seen.size+'/'+open.length+' '+JSON.stringify(open.find(p=>!seen.has(p))))
 return open.filter(p=>hall.inside(p)).length
}
function walkTo(x,z){
 for(let i=0;i<500&&Math.hypot(player.x-x,player.z-z)>.03;i++)
   shift(player,clamp(x-player.x,-.083,.083),clamp(z-player.z,-.083,.083),.016)
 insist(Math.hypot(player.x-x,player.z-z)<.04,'blocked at '+[player.x,player.z]+' approaching '+[x,z])
}
window.visit=id=>{
 if(!renderer)init(()=>{})
 $('home').hidden=true;$('hud').hidden=false
 start([0,1],id)
 for(const a of actors){a.char.a.visible=false;if(a!==player)a.dead=99}
 const {door,x,depth,consoleX,y}=hall
 const cells=connected()
 insist(cells>145,'insufficient walkable floor '+cells)
 insist(!free(x,0)&&free(x,-door)&&free(x,door),'doorways')
 insist(!free(x+depth+.4,door)&&!free(x+depth-1,18),'exterior boundary')
 if(id===7)insist(!free(26,door,true),'walked off P2')
 const outside={x:x-1,z:0,y},inside={x:x+2,z:0,y}
 insist(!sight(inside,outside)&&!clearWalk(outside,inside)&&!useHall(),'closed gate')
 Object.assign(player,{x:x-1.31,z:-door,y})
 walkTo(x+1.29,-door);walkTo(x+1.29,door);walkTo(x-1.31,door)
 walkTo(x+1.29,door);walkTo(x+1.29,0)
 walkTo(consoleX-1.66,0)
 insist(hall.inside(player)&&player.y===y&&hall.near(player),'console')
 updateHud()
 insist(!$('shopPrompt').hidden&&!$('shopPrompt').disabled&&$('shopPrompt').textContent.includes('POWER'),'missing prompt')
 return [hall.name,cells]
}
window.finishHall=()=>{
 const {x,y,depth}=hall
 insist(!useHall(),'input did not engage')
 const powerAt=hall.powerAt
 insist(powerAt===time&&!hall.open(time+.35)&&hall.open(time+1),'shutter timing')
 for(let i=0;i<33;i++)simulate(.01)
 insist(!free(x,0),'shutter released early')
 for(let i=0;i<89;i++)simulate(.01)
 insist(free(x,0)&&grid.find(p=>p.x===x&&p.z===0&&!p.upper).open,'stale blocker')
 const outside={x:x-1,z:0,y}
 insist(sight(player,outside)&&clearWalk(player,outside)&&path(player,outside)===outside,'open passage')
 connected()
 walkTo(x-1.31,0);updateHud()
 insist($('shopPrompt').hidden&&!hall.inside(player),'exit')
}
window.resetHall=()=>{
 const played=hall.powerAt
 start([0,1],active)
 insist(!hall.open(played+1)&&hall.open(played+1,played)&&!hall.open(played+1,null),'prior round playback')
 insist(!hall.gate.gone&&!free(hall.x,0),'rematch')
}
window.photo=angle=>{
 const {x,y,depth,door}=hall
 const at=angle===0?[active===0||active===3?-2.72:-4.05,1.7,active<4?-2.08:0,.82,1.87,0]:angle===1?[.71,1.66,-door,depth*.81,1.62,1.63]:[depth-7,1.7,active===6?-1.26:active===2||active===3||active===1?-.93:2.12,depth-1,1.73,0]
 const [u,h,v,X,Y,Z]=at
 const env=maps[active].stage.userData
 $('hud').hidden=true;renderer.setSize(innerWidth,innerHeight)
 cam.aspect=innerWidth/innerHeight;cam.fov=72;cam.updateProjectionMatrix()
 cam.position.set(x+u,y+h,v);cam.lookAt(x+X,y+Y,Z)
 env.animate(time);resolveScene(scene,cam)
 insist(!renderer.getContext().getError(),'WebGL')
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'indoor-tests',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace(/^requestAnimationFrame\(frame\)$/m,'state="playing";window.padFrame=t=>pollController(state,t,padActions)')}))
   }
 }]})).outputFiles[0].text
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const p=await browser.newPage({viewport:{width:1080,height:608},hasTouch:true})
   p.setDefaultTimeout(120000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
   await p.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'}))
   await p.goto('http://localhost:3000/index.html')
   await p.evaluate(async()=>{
     await Promise.all([document.fonts.load('48px Han'),document.fonts.load('40px D')])
     const pad={buttons:[],axes:[],connected:true}
     Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
     let t=0
     window.useX=()=>{pad.buttons[2]={pressed:true};padFrame(t+=17);pad.buttons=[];padFrame(t+=17)}
   })
   for(const id of [0,1,2,3,4,5,6,7,8,9]){
     const [label,cells]=await p.evaluate(i=>visit(i),id)
     if(id>=8)assert.equal(label,id===8?'GRANARY WORKS':'PEMBURY SOCIAL')
     if(id%3===0)await p.keyboard.press('f')
     if(id%3===1)await p.tap('#shopPrompt')
     if(id%3===2)await p.evaluate(()=>useX())
     await p.evaluate(()=>finishHall())
     if(process.env.SNAPSHOTS)for(const a of [0,1,2]){
       await p.evaluate(a=>photo(a),a)
       await p.screenshot({path:process.env.SNAPSHOTS+'/hall-'+id+'-'+a+'.jpg',quality:92})
     }
     await p.evaluate(()=>resetHall())
     console.log(label,cells,'connected floor cells, both doors, switch, shutter and reset passed')
   }
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
