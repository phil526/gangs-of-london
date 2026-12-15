// Exercise the shipped studio. SNAPSHOTS writes a square portrait of each character.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const esbuild=require('esbuild')
const {SNAPSHOTS,CHROMIUM_PATH}=process.env

// Check the moving meshes separately from the fixed studio pose.
async function checkExpressions(page){
 const js=esbuild.buildSync({stdin:{resolveDir:process.cwd(),contents:`
   import {character} from './src/cast.js'
   import {factions,teamSize} from './src/factions.js'
   import {DynamicDrawUsage} from 'three'
   window.checkExpressions=()=>{
     let eyes=0,smiles=0
     for(let t=0;t<factions.length;t++)for(let id=0;id<teamSize;id++){
       const m=character(t,id),name=factions[t].names[id]
       let head,rig
       m.a.traverse(o=>{if(o.userData.expression)head=o})
       head.traverse(o=>{
         const g=o.geometry?.attributes
         if(!g)return
         if(g.position.usage===DynamicDrawUsage)rig=g
         if(!g.position.array.every(Number.isFinite))throw Error('Non-finite vertex on '+name)
       })
       const pose=(fall=0,cheer=0,turn=0)=>{
         head.userData.expression(9.9,turn,0,fall,cheer)
         if(!rig.normal.array.every(Number.isFinite))throw Error('Invalid facial normals on '+name)
         return rig.position.array.slice()
       }
       const rest=pose(),gaze=rig.uv.array.slice()
       pose(0,0,.41)
       const looks=gaze.some((v,i)=>v!==rig.uv.array[i])
       const closed=pose(1),smile=pose(0,1)
       const blinks=rest.some((v,i)=>v!==closed[i])
       const grins=rest.some((v,i)=>i%3===1&&v < -55&&v!==smile[i])
       if(blinks!==looks||grins!==(t!==1))throw Error('Missing facial movement on '+name)
       if(!pose().every((v,i)=>v===rest[i]))throw Error('Face did not reset on '+name)
       const triangles=distance=>{
         m.lod(distance,.12,.9,1.43,0,0,0,0,0,.7,9.9)
         m.project(m,0,0,false)
         let count=0
         m.a.traverseVisible(({geometry:g})=>{
           if(!g)return
           count+=(g.index?.count??g.attributes.position.count)/3
           if(!g.attributes.position.array.every(Number.isFinite))throw Error('Broken costume on '+name)
         })
         return count
       }
       const close=triangles(3),mid=triangles(14),far=triangles(36)
       if(!far||far>=mid||mid>=close||triangles(3)!==close)throw Error('Detail levels on '+name)
       if(blinks)eyes++
       if(grins)smiles++
     }
     return {eyes,smiles}
   }
 `},bundle:true,write:false}).outputFiles[0].text
 await page.goto('about:blank')
 await page.addScriptTag({content:js})
 const counts=await page.evaluate(()=>window.checkExpressions())
 assert.deepEqual(counts,{eyes:40,smiles:45})
 console.log('Gaze, eyelids, smiles, return to neutral and costume detail levels passed')
}

;(async()=>{
 const {factions,teamSize}=await import('./src/factions.js')
 assert.equal(teamSize,5)
 assert.deepEqual(factions.slice(6,8).map(f=>[f.name,f.names[0]]),[['E BLOCK','Milan'],['THE TURKS','Emre']])
 assert.deepEqual(factions.slice(8).map(f=>[f.name,...f.names]),[
   ['TECH BROS','Hugo','Toby','Josh','Arun','Felix'],['PUNKS','Spike','Sid','Dex','Kit','Riff']
 ])
 if(SNAPSHOTS)fs.mkdirSync(SNAPSHOTS,{recursive:true})
 const browser=await chromium.launch({executablePath:CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const page=await browser.newPage({viewport:{width:1280,height:730}})
   const errors=[],names=new Set(),frames=new Set()
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   // Retain the most recent draw for inspection between user gestures.
   await page.addInitScript(()=>{
     const get=HTMLCanvasElement.prototype.getContext
     HTMLCanvasElement.prototype.getContext=function(type,options){
       return get.call(this,type,type==='webgl2'?{...options,preserveDrawingBuffer:true}:options)
     }
   })
   await page.route('**/Cast.html*',r=>r.fulfill({contentType:'text/html',path:'Cast.html'}))
   await page.goto('http://localhost:3000/Cast.html')
   const canvas=page.locator('canvas'),zoom=page.locator('input[type=range]'),portrait=page.locator('#portrait')
   async function frame(name){
     const {opaque,image,jpeg}=await canvas.evaluate((c,save)=>{
       const side=Math.min(c.width,c.height),out=document.createElement('canvas')
       // Desktop close-ups leave space for the name at the left.
       const shifted=c.width>c.height&&document.querySelector('#portrait').matches('[aria-pressed=true]')
       const left=c.width*(shifted?.6:.5)-side/2
       out.width=out.height=64
       const ctx=out.getContext('2d')
       const draw=()=>ctx.drawImage(c,left,0,side,side,0,0,out.width,out.height)
       draw()
       const pixels=ctx.getImageData(0,0,64,64).data
       const opaque=pixels.filter((v,i)=>i%4===3&&v>192).length,image=out.toDataURL()
       if(!save)return {opaque,image}
       out.width=out.height=side
       ctx.fillStyle='#283a4a';ctx.fillRect(0,0,side,side);draw()
       return {opaque,image,jpeg:out.toDataURL('image/jpeg',.95).split(',')[1]}
     },!!(name&&SNAPSHOTS))
     if(jpeg)fs.writeFileSync(path.join(SNAPSHOTS,name+'.jpg'),Buffer.from(jpeg,'base64'))
     assert.ok(opaque>120,'Blank or tiny model at '+(name||'current view'))
     return {opaque,image}
   }
   await page.locator('nav button').first().click()
   const full=await frame()
   await zoom.press('End')
   assert.equal(await portrait.getAttribute('aria-pressed'),'true')
   const close=await frame()
   assert.ok(close.opaque>full.opaque*1.5,'Zoom should enlarge the model')
   for(const [t,f] of factions.entries())for(const [id,name] of f.names.entries()){
     assert.equal(await page.textContent('h1'),name)
     assert.equal(await page.textContent('nav button[aria-pressed=true]'),f.name)
     assert.equal((await page.textContent('aside p')).replace(/\s+/g,' '),f.name+' / 0'+(id+1)+' OF 0'+teamSize)
     names.add(name)
     frames.add((await frame('face-'+t+'-'+id)).image)
     await page.click('#next')
   }
   assert.equal(names.size,factions.length*teamSize)
   assert.equal(frames.size,names.size,'Every cast member should render a distinct portrait')
   assert.equal(await page.textContent('h1'),factions[0].names[0])
   await canvas.hover()
   await page.mouse.down()
   await page.mouse.move(760,355)
   await page.mouse.up()
   assert.notEqual((await frame()).image,close.image,'Dragging should rotate the model')
   await page.setViewportSize({width:390,height:844})
   await page.waitForFunction(()=>{
     const c=document.querySelector('canvas')
     return c.width<c.height&&Math.abs(c.width/c.height-c.clientWidth/c.clientHeight)<.01
   })
   await page.click('#prev')
   assert.equal(await page.textContent('h1'),factions.at(-1).names.at(-1))
   await frame()
   const crews=page.locator('nav button')
   assert.deepEqual(await crews.allTextContents(),factions.map(f=>f.name))
   for(const i of [6,7,8,9]){
     await crews.nth(i).click()
     assert.equal(await page.textContent('h1'),factions[i].names[0])
     assert.equal(await crews.nth(i).getAttribute('aria-pressed'),'true')
   }
   await portrait.click()
   assert.equal(await portrait.getAttribute('aria-pressed'),'false')
   assert.equal(await zoom.inputValue(),await zoom.getAttribute('value'))
   await page.goto('http://localhost:3000/Cast.html?portrait=PC+Moore')
   await page.waitForSelector('nav button')
   assert.equal(await page.textContent('h1'),'PC Moore')
   assert.equal(await portrait.getAttribute('aria-pressed'),'true')
   await frame()
   await checkExpressions(page)
   assert.deepEqual(errors,[])
   console.log(names.size+' distinct portraits, zoom, rotation, cycling and mobile resize passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
