// Use the real menu, match and shaders. Freeze the clock and camera in this
// test bundle so each district can be compared under identical conditions.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const modes=['day','evening','night']
const views=[
 [0,2,24,1,4,0],[-3,2,22,1,4,0],[2,1.7,9,-3,1.8,-5],
 [-1,2,36,1,5,18],[2,2.1,41,0,6,21],[-5,2,38,0,8,8],
 [.6,1.64,15.8,-.62,3.1,0],[-9,6.11,15,18,7.3,-1],
 [-2,2,14,0,4,-18],[-4,1.9,9,2.5,3.8,-11],
 [5.6,2.9,40,-3,4.4,0],[-1.6,6.9,23.5,-3.6,3.9,-8],
 [-8.9,5.6,10.4,4.2,3.7,-9.5],[-9.4,7.3,18.2,2.6,4.1,-2.5]
]
const lowerDeck=[2,1.6,-24,-3,1.7,-8]
const fixture=`
window.preferences=()=>settings.timeOfDay
window.advanceClock=()=>{
 clock-=15
 scores[0]=2
 if(active===2&&props.strike({x:8.086,z:3.2},1.59,0,0,-1,6)?.kind!=='glass')throw Error('Missing glass')
}
window.worldState=()=>({
 id:maps[active].stage.uuid,clock,scores,broken:props.pieces.filter(p=>p.cool).length
})
window.lightingState=()=>{
 const stages=scene.children.filter(node=>node.isScene)
 if(stages.length!==1||stages[0]!==maps[active].stage)throw Error('Unexpected district in scene')
 return {map:active,mode:$('scene').dataset.timeOfDay,value:stages[0].userData.timeOfDay.value}
}
// Force only the draws on an already cached map. Changing the draw between
// rounds catches accidental rerolls when the next round starts.
window.randomRound=(roll,continuing)=>{
 if(continuing)series.record([5,2])
 window.timeRoll=roll
 try{start([0,1],active,false,'',{rounds:3,target:5,kills:true},continuing)}
 finally{delete window.timeRoll}
 return window.lightingState()
}
const framesByView=[[],[]]
window.districtFrame=([x,y,z,tx,ty,tz],reset,index=0)=>{
 const referenceFrames=framesByView[index]
 if(reset)referenceFrames.length=0
 $('hud').hidden=true
 for(const a of actors)a.char.a.visible=false
 if(stashView)stashView.root.visible=false
 renderer.setSize(innerWidth,innerHeight,false)
 cam.aspect=innerWidth/innerHeight;cam.fov=60;cam.updateProjectionMatrix()
 cam.position.set(x,y,z);cam.lookAt(tx,ty,tz)
 const env=maps[active].stage.userData
 env.flicker=false;env.animate?.(6)
 resolveScene(scene,cam)
 // Compare RGB before browser colour grading. A CSS-only change or a
 // switched label with an unchanged WebGL scene cannot pass this check.
 const gl=renderer.getContext(),pixels=new Uint8Array(innerWidth*innerHeight*4)
 gl.readPixels(0,0,innerWidth,innerHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
 if(gl.getError()||gl.isContextLost())throw Error('Rendering failed on district '+active)
 let total=0
 for(let i=0;i<pixels.length;i+=4)total+=.213*pixels[i]+.715*pixels[i+1]+.072*pixels[i+2]
 const differences=referenceFrames.map(prior=>{
   let delta=0
   for(let i=0;i<pixels.length;i++)delta+=Math.abs(pixels[i]-prior[i])
   return delta/(pixels.length*.75)
 })
 referenceFrames.push(pixels)
 return {luminance:total/(pixels.length/4),differences}
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'daylight-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace(/^requestAnimationFrame\(frame\)$/m,'')}))
   }
 }]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const p=await browser.newPage({viewport:{width:760,height:435}})
   p.setDefaultTimeout(120000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
   await p.addInitScript(()=>{
     HTMLElement.prototype.requestPointerLock=()=>{}
     const draw=Math.random
     Math.random=()=>window.timeRoll??draw()
   })
   await p.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}))
   await p.goto('http://localhost:3000/index.html')
   const selected=()=>p.locator('#timeOfDay [aria-pressed=true]').getAttribute('data-mode')
   const choose=async mode=>{
     await p.click('#timeOfDay [data-mode="'+mode+'"]')
     assert.equal(await selected(),mode)
   }
   assert.deepEqual(await p.evaluate(()=>preferences()),Array(14).fill('night'))
   await p.evaluate(()=>localStorage.setItem('gangs-of-london.station-lighting','evening'))
   await p.reload()
   assert.deepEqual(await p.evaluate(()=>preferences()),Array.from({length:14},(_,i)=>i===2?'evening':'night'))
   const saved=['night','evening','random','day','evening','night','night','evening','random','night','evening','day','random','evening']
   for(const count of [6,8,10,12]){
     const previous=saved.slice(0,count)
     await p.evaluate(times=>localStorage.setItem('gangs-of-london.time-of-day'+(times.length>10?'.v2':''),JSON.stringify(times)),previous)
     await p.reload()
     assert.deepEqual(await p.evaluate(()=>preferences()),previous.concat(Array(saved.length-count).fill('night')))
   }
   await p.click('#settings')
   assert.equal(await p.inputValue('#timeMap'),'3')
   for(const [map,mode] of saved.entries()){
     await p.selectOption('#timeMap',String(map))
     await choose(mode)
   }
   await p.click('#close')
   await p.reload()
   assert.deepEqual(await p.evaluate(()=>preferences()),saved)
   console.log('Default times, Camden Vale, six- to twelve-stop save upgrades, and fourteen independent choices passed')
   await p.evaluate(()=>Promise.all([document.fonts.load('48px Han'),document.fonts.load('40px D')]))
   for(const [map,view] of views.entries()){
     await p.click('#play')
     await p.locator('.team').nth(0).click();await p.click('#fcGo');await p.click('#mapRules')
     await p.locator('.stop').nth(map).click()
     assert.equal(await selected(),saved[map])
     await choose('day')
     await p.click('#depart');await p.click('#deploy')
     await p.waitForSelector('#hud:not([hidden])')
     const expect=mode=>({map:map>11?map+2:map,mode,value:modes.indexOf(mode)})
     await p.evaluate(()=>advanceClock())
     const state=await p.evaluate(()=>worldState())
     if(map===2)assert.equal(state.broken,1)
     const change=async mode=>{
       await p.keyboard.press('p');await p.click('#opts')
       assert.equal(await p.inputValue('#timeMap'),String(map))
       await choose(mode)
       await p.click('#close');await p.click('#continue')
       assert.deepEqual(await p.evaluate(()=>worldState()),state)
     }
     const light=[],underground=[]
     for(const mode of modes){
       if(mode!=='day')await change(mode)
       assert.deepEqual(await p.evaluate(()=>lightingState()),expect(mode))
       const {luminance,differences}=await p.evaluate(args=>districtFrame(...args),[view,mode==='day'])
       if(process.env.SNAPSHOTS)await p.screenshot({path:process.env.SNAPSHOTS+'/'+map+'-'+mode+'.jpg',quality:92})
       light.push(luminance)
       assert.ok(luminance>12&&luminance<245,'Unusable exposure on map '+map+' at '+mode+' ('+luminance+')')
       assert.ok(differences.every(n=>n>3),'Indistinct WebGL lighting on map '+map+' at '+mode+' ('+differences+')')
       if(map===7){
         const lower=await p.evaluate(args=>districtFrame(...args),[lowerDeck,mode==='day',1])
         if(process.env.SNAPSHOTS)await p.screenshot({path:process.env.SNAPSHOTS+'/7-lower-'+mode+'.jpg',quality:92})
         assert.ok(lower.luminance>25&&lower.luminance<220,'Unusable lower deck at '+mode+' ('+lower.luminance+')')
         assert.ok(lower.differences.every(n=>n>3),'Indistinct lower deck lighting at '+mode+' ('+lower.differences+')')
         underground.push(lower.luminance)
       }
     }
     console.log('Map',map,'day / evening / night luminance',light.map(n=>n.toFixed(1)).join(' / '))
     assert.ok(light[0]>light[2]+5,'Expected night to be dimmer than day on map '+map)
     if(underground.length)console.log('Lower deck day / evening / night luminance',underground.map(n=>n.toFixed(1)).join(' / '))
     if(map===2||map>=6){
       await change('day')
       const restored=await p.evaluate(v=>districtFrame(v,false),view)
       assert.ok(restored.differences[0]<1,'Daytime failed to return on map '+map)
     }
     await change('random')
     for(const [index,mode] of modes.entries()){
       const next=async (roll,continuing)=>p.evaluate(args=>randomRound(...args),[roll,continuing])
       assert.deepEqual(await next((index+.5)/3,false),expect(mode))
       assert.deepEqual(await next(((index+1)%3+.5)/3,true),expect(mode))
     }
     assert.equal((await p.evaluate(()=>worldState())).id,state.id)
     await p.keyboard.press('p');await p.click('#quit')
   }
   assert.deepEqual(await p.evaluate(()=>preferences()),Array(views.length).fill('random'))
   assert.deepEqual(errors,[])
   console.log('All 42 looks, both decks, live pause changes, cached stages, clock, scores, broken glass and Random round continuity passed')
 }finally{await browser.close()}
})()
