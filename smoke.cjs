const {chromium}=require('playwright'),fs=require('fs'),esbuild=require('esbuild')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
const p=await browser.newPage({viewport:{width:1050,height:600}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text());else if(m.type()==='log')console.log(m.text())})
const src=fs.readFileSync('src/game.js','utf8')+`
window.sim=()=>{
 init(()=>{})
 for(let venue of [0,1]){
   start([1,2],venue)
   tick(.016)
   if(renderer.getContext().getError())throw Error('WebGL error')
 }
 for(let sx of [-1,1])for(let sz of [-1,1]){
   start([2,1],0)
   player.z=sz*15;player.x=stairX*sx
   yaw=sz>0?0:pi;keys.KeyW=true
   let maxY=0,botHeight=0
   for(let i=0;i<1200;i++){
     if(i>730)keys.KeyW=false
     if(i===26)keys.slide=true
     if(i===52&&low<.9)throw Error('Slide')
     if(i===210&&low>.03)throw Error('Slide recovery')
     for(let a of actors)a.guard=1
     simulate(.01)
     maxY=Math.max(maxY,player.y);botHeight=Math.max(botHeight,actors[1].y,actors[4].y)
   }
   console.log('Crossing '+sx+' '+sz+' peak '+maxY+' final '+player.y+' '+player.z+' bots '+botHeight)
   if(maxY<4.8||player.y>0||player.z*sz> -12||botHeight<4.8)throw Error('Crossing failed')
 }
 for(let venue of [0,1]){
  start([1,0],venue)
  keys.Space=true;keys.KeyW=true;keys.ShiftLeft=true
  for(let k=0;k<30;k++)simulate(.01)
  if(altitude<.6)throw Error('jump')
  for(let k=0;k<95;k++)simulate(.01)
  if(!grounded||Math.abs(player.z-34.8)<8)throw Error('land')
  for(let k=0;k<600;k++)simulate(.01)
  console.log('Traversal '+venue+' '+player.z.toFixed(1)+'m')
  const visited=new Set(),q=[grid.findIndex(n=>n.open)]
  for(let i=0;i<q.length;i++)for(const n of grid[q[i]].edges)if(!visited.has(n)){visited.add(n);q.push(n)}
  if(visited.size!==grid.filter(x=>x.open).length)throw Error('Isolated ground zone')
  console.log('Connected '+visited.size+' of '+grid.filter(x=>x.open).length)
 }
 // Exercise the same shot selection and timer path used by a live match.
 for(const venue of [0,1]){
   const setup=()=>{
     start([0,2],venue)
     for(const a of actors.slice(1)){a.dead=99;a.char.a.visible=false}
   }
   setup()
   const x=venue?8.55:9.133,z=venue?10:11
   const shot=(tx,ty,tz)=>{
     yaw=Math.atan2(player.x-tx,player.z-tz)
     pitch=Math.atan2(ty-eyeHeight(player),Math.hypot(player.x-tx,player.z-tz))
     shoot()
   }
   const wait=n=>{for(let k=0;k<n;k++)simulate(.05)}
   const table=props.pieces.find(p=>p.kind==='table'&&Math.abs(p.block.x-x)<.01&&p.block.z===z)
   const chairs=props.pieces.filter(p=>p.kind==='chair'&&Math.abs(p.block.x-x)<.01&&Math.abs(p.block.z-z)<1)
   if(!table||chairs.length!==2||free(x,z))throw Error('Missing café objects')
   player.x=x-2.89;player.z=z-.09
   shot(x-.3,.89,z+.146)
   if(table.cool||table.children.filter(p=>p.cool).length!==1)throw Error('Isolated tumbler')
   wait(202)
   if(table.children.some(p=>p.cool))throw Error('Tumbler reset')
   shot(x,.785,z)
   if(!table.cool||!table.block.gone||!free(x,z)||table.children.some(p=>!p.cool)||chairs.some(p=>p.cool))throw Error('Table and contents')
   shot(x,.859,z-1.01)
   if(chairs.filter(p=>p.cool).length!==1)throw Error('Independent chair')
   shot(x,.859,z+1.01)
   if(chairs.some(p=>!p.cool||!p.block.gone)||!props.fx.particles.length)throw Error('Second chair or debris')
   player.x=x;player.z=z
   wait(240)
   if(table.children.some(p=>!p.cool)||props.fx.particles.length)throw Error('Floating dishes or debris')
   wait(160)
   if(!table.cool||!free(x,z))throw Error('Respawn in occupied space')
   player.x=x-2.89;wait(2)
   if(table.cool||free(x,z)||table.children.some(p=>p.cool)||chairs.some(p=>p.cool))throw Error('Furniture reset')
   const px=venue?8.88:3.9,pz=venue?19.6:18.9
   player.x=px;player.z=pz+3
   const rival=actors[3]
   Object.assign(rival,{x:px,z:pz-2,dead:0,guard:0})
   shot(px,1.59,pz)
   const panes=props.pieces.filter(p=>p.cool)
   if(panes.length!==1||panes[0].kind!=='glass'||rival.hp!==100)throw Error('First shot should break only one pane')
   shot(px,1.59,pz)
   if(rival.hp!==64)throw Error('Broken pane still blocks shots')
   rival.dead=99
   wait(240)
   if(!panes[0].cool)throw Error('Early pane reset')
   wait(22)
   if(panes[0].cool)throw Error('Pane reset')
   shot(px,1.59,pz)
   if(!panes[0].cool)throw Error('Respawned pane')
   setup()
   if(props.pieces.some(p=>p.cool||p.block?.gone)||props.fx.particles.length)throw Error('Dirty rematch')
   // Put the bot close enough to the pane that even a miss crosses it.
   Object.assign(rival,{x:px,z:pz-.8,dead:0,cd:0,roaming:false})
   player.x=px;player.z=pz+7
   bot(rival,.01)
   if(!panes[0].cool||player.hp!==100)throw Error('Bot pane interaction on map '+venue)
   player.x=12;player.z=25.8
   shot(12,.48,28)
   if(!props.pieces.some(p=>p.kind==='bench'&&p.cool&&p.block.gone))throw Error('Bench')
   console.log('Glass, bot interaction, furniture, debris, occupancy and reset verified on map '+venue)
 }
 const actions=[new Set(),new Set()]
 let panels=0
 for(let venue of [0,1])for(let i=0;i<4;i++)for(let j=0;j<4;j++){
 if(i===j)continue
 start([i,j],venue)
 if(player.faction!==i||actors[3].faction!==j||actors.length!==6)throw Error('wrong side')
 if(actors.some(a=>!free(a.x,a.z)))throw Error("Spawn collision")
 keys.fire=true
 for(let k=0;k<4800&&Math.max(...scores)<20;k++){
   simulate(.05)
   for(const a of actors.slice(1)){
     const seen=actions[a.team],c=a.cover
     if(c)seen.add(c.phase)
     if(c?.phase==='hide'&&a.duck>.9)seen.add(c.spot.low?'low':'tall')
     if(a.dead&&a.lastFall)seen.add(a.lastFall)
     if(!a.dead&&a.char.loose.visible)throw Error('Dropped prop still visible after respawn')
     if(a.dead>0&&a.dead<1.15&&!a.char.loose.visible)throw Error('Fall missed its release')
     if(k%20)continue
     // Simulate the rendering pass for the continuously deformed clothing.
     if(k%60===0){
       a.char.project(a.char,venue,a.dead,a.upper)
       a.char.a.traverseVisible(o=>{
         const geo=o.geometry
         if(geo?.attributes.position.usage!==T.DynamicDrawUsage)return
         for(const stream of [geo.attributes.position,geo.attributes.normal]){
           if(!stream?.array.every(Number.isFinite))throw Error('Invalid clothing vertex')
         }
         panels++
       })
     }
     a.char.a.updateMatrixWorld(true)
     a.char.a.traverse(o=>{
       if(!o.matrixWorld.elements.every(Number.isFinite))throw Error('Invalid transform in faction '+a.faction+' on map '+venue+' at step '+k)
     })
   }
 }
 updateHud()
 if(Math.max(...scores)<20&&clock>0.1)throw Error("Score limit")
 console.log(venue+" "+i+" "+j+" "+scores.join(" - "))
 }
 if(!panels)throw Error('Clothing test did not run')
 console.log(panels+' clothing surfaces checked')
 actions.forEach((seen,i)=>console.log('Team '+i+' actions '+[...seen].join(' ')))
 start([0,3],0)
 tags=4;damage(player,actors[3],100)
 keys.answer=true;simulate(.02);damage(player,actors[4],100)
 if(scores[0]!==3||rush<11)throw Error("Rush score mismatch")
 for(let k=0;k<60;k++)simulate(.05)
 if(actors[3].dead>0)throw Error("respawn failed")
 console.log("Rush and respawn verified")
}`
let js=esbuild.buildSync({stdin:{contents:src,resolveDir:require('node:path').resolve('src')},bundle:true,write:false}).outputFiles[0].text
await p.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'}))
await p.goto('http://localhost:3000/index.html')
await p.evaluate(()=>sim())
if(errors.length)throw Error(errors.join("\n"))
}finally{await browser.close()}
})()
