// Load the real Settings screen and repeatedly enter the same cached stage.
// Only this test bundle controls the draw and the match clock.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
window.damageStation=()=>{
 clock-=15
 return props.strike({x:8.086,z:3.2},1.59,0,0,-1,6)?.kind
}
window.stationState=()=>({id:maps[active].stage.uuid,clock,broken:props.pieces.filter(p=>p.cool).length})
window.visitStation=({map=2,roll,continuing=false})=>{
 if(!renderer)init(()=>{})
 $('home').hidden=true
 if(continuing)series.record([5,2])
 window.stationRoll=roll
 try{start([0,1],map,false,'',{rounds:3,target:5,kills:true},continuing)}
 finally{delete window.stationRoll}
 const stages=scene.children.filter(node=>node.isScene)
 if(stages.length!==1||stages[0]!==maps[map].stage)throw Error('Unexpected district in scene')
 return {actual:$('scene').dataset.stationLighting,preference:settings.stationLighting,id:maps[map].stage.uuid}
}
window.stationFrame=()=>{
 for(const a of actors)a.char.a.visible=false
 renderer.setSize(innerWidth,innerHeight)
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
 cam.position.set(2,1.7,9);cam.lookAt(-3,1.8,-5)
 const env=maps[2].stage.userData
 env.flicker=false;env.animate(6)
 resolveScene(scene,cam)
 // Read the frame before the browser applies CSS filters. This catches a
 // change to the CSS or label that leaves the in-game shader unchanged.
 const gl=renderer.getContext(),pixels=new Uint8Array(innerWidth*innerHeight*4)
 gl.readPixels(0,0,innerWidth,innerHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
 if(gl.getError())throw Error('Station rendering failed')
 let total=0
 for(let i=0;i<pixels.length;i+=4)total+=.213*pixels[i]+.715*pixels[i+1]+.072*pixels[i+2]
 return total/(pixels.length/4)
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'station-lighting-test',setup(build){
     build.onLoad({filter:/[/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace(/^requestAnimationFrame\(frame\)$/m,'')}))
   }
 }]})).outputFiles[0].text
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const p=await browser.newPage({viewport:{width:960,height:540}})
   p.setDefaultTimeout(120000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
   await p.addInitScript(()=>{
     HTMLElement.prototype.requestPointerLock=()=>{}
     const draw=Math.random
     Math.random=()=>window.stationRoll??draw()
   })
   await p.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'}))
   await p.goto('http://localhost:3000/index.html')
   const selected=()=>p.locator('#stationLighting [aria-pressed=true]').getAttribute('data-mode')
   const choose=async mode=>{
     await p.click('#stationLighting [data-mode="'+mode+'"]')
     assert.equal(await selected(),mode)
     await p.click('#close')
   }
   const frame=async name=>{
     const value=await p.evaluate(()=>stationFrame())
     if(process.env.SNAPSHOTS)await p.screenshot({path:process.env.SNAPSHOTS+'/station-'+name+'.jpg',quality:94})
     return value
   }
   let station
   const visit=async(actual,preference,options={})=>{
     const result=await p.evaluate(o=>visitStation(o),options)
     assert.equal(result.actual,actual)
     assert.equal(result.preference,preference)
     if(actual){station??=result.id;assert.equal(result.id,station,'Changed the cached station')}
   }
   await p.click('#settings')
   assert.equal(await selected(),'bright')
   await p.click('#close')
   await visit('bright','bright')
   const bright=await frame('bright')
   await p.evaluate(()=>document.getElementById('home').hidden=false)
   await p.click('#settings');await choose('evening')
   await visit('evening','evening')
   const evening=await frame('evening')
   assert.ok(evening>5&&bright>evening+8,'Expected distinct WebGL lighting, got '+bright+' and '+evening)
   console.log('Camden Vale rendered luminance, bright and evening',bright.toFixed(1),evening.toFixed(1))
   await p.evaluate(()=>document.getElementById('home').hidden=false)
   await p.click('#settings');await choose('bright')
   await visit('bright','bright')
   assert.ok(Math.abs((await frame('restored'))-bright)<1,'Bright lighting failed to return')
   await p.evaluate(()=>document.getElementById('home').hidden=false)
   await p.click('#settings');await choose('random')
   await p.reload();station=undefined
   await p.click('#settings');assert.equal(await selected(),'random')
   await p.click('#close')
   // Warm up the cache before controlling random draws, so map generation
   // keeps its normal variation.
   await p.evaluate(()=>visitStation({}))
   await visit('evening','random',{roll:.25})
   await visit('evening','random',{roll:.75,continuing:true})
   await visit('bright','random',{roll:.75})
   await visit('bright','random',{roll:.25,continuing:true})
   await visit(undefined,'random',{map:1})
   await visit('evening','random',{roll:.25})
   console.log('Saved preference, both random outcomes, round continuity and district isolation passed')
   // Follow the normal menus in a fresh game and change the look from pause.
   await p.reload()
   await p.click('#play')
   await p.locator('.team').nth(0).click();await p.locator('.team').nth(1).click()
   await p.locator('.stop').nth(2).click()
   assert.equal(await selected(),'random')
   await p.click('#stationLighting [data-mode=bright]')
   await p.click('#depart')
   await p.waitForSelector('#hud:not([hidden])')
   assert.equal(await p.evaluate(()=>damageStation()),'glass')
   const state=await p.evaluate(()=>stationState())
   assert.equal(state.broken,1)
   for(const mode of ['evening','bright']){
     await p.keyboard.press('p');await p.click('#opts')
     await choose(mode);await p.click('#continue')
     assert.equal(await p.getAttribute('#scene','data-station-lighting'),mode)
     assert.deepEqual(await p.evaluate(()=>stationState()),state)
   }
   assert.deepEqual(errors,[])
   console.log('Pause switching preserved the active station, broken glass and match clock')
 }finally{await browser.close()}
})()
