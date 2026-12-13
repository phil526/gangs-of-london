// Exercise the real street renderer at specific points in the fixed-step car
// animation. A single canvas is reused for all four cars and all driving cameras.
const {chromium}=require('playwright')
const esbuild=require('esbuild'),assert=require('node:assert/strict'),fs=require('node:fs')
const script=esbuild.buildSync({stdin:{resolveDir:__dirname,contents:`
 import {cityRun} from './src/drive-sim.js'
 import {drivingScene} from './src/drive-scene.js'
 import {carSpecs} from './src/motorcars.js'
 const canvas=document.createElement('canvas')
 document.body.append(canvas)
 const cues=[]
 const {s,tick,vehicle,reset}=cityRun(name=>cues.push([s.time,name]))
 window.cues=cues
 const scene=drivingScene(canvas,s,{flicker:true,quality:100,blood:true})
 const neutral={throttle:0,reverse:0,steer:0}
 let index=0,camera=0,previousTime=0
 window.begin=(model,view)=>{
   reset();index=model;camera=view
   s.portrait=innerWidth/innerHeight<.86
 }
 window.exchange=vehicle
 window.renderFrame=(ticks,snapshot)=>{
   for(let i=0;i<ticks;i++)tick(1/120,neutral,carSpecs[index])
   scene.draw(s.time-previousTime,'drive',index,camera,true,s.time,0)
   previousTime=s.time
   const {cam}=scene
   const {open,phase,side}=s.transfer||{}
   return {foot:!!s.foot,open,phase,side,position:cam.position.toArray(),fov:cam.fov,
     jpg:snapshot?canvas.toDataURL('image/jpeg',.96).split(',')[1]:null}
 }
 window.release=()=>scene.dispose()
`},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const page=await browser.newPage({viewport:{width:1152,height:648}})
   const errors=[]
   page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
   page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,520))}})
   const textures=fs.readdirSync('materials').filter(n=>n.endsWith('.webp')).map(n=>'<img hidden id="tex-'+n.slice(0,-5)+'" src="data:image/webp;base64,'+fs.readFileSync('materials/'+n).toString('base64')+'">').join('')
   await page.setContent('<body>'+textures+'</body>')
   await page.addScriptTag({content:script})
   const folder=process.env.SNAPSHOTS
   async function frame(ticks,name){
     const r=await page.evaluate(([ticks,save])=>renderFrame(ticks,save),[ticks,!!folder])
     assert.ok(r.position.every(Number.isFinite)&&Number.isFinite(r.fov))
     if(folder)fs.writeFileSync(folder+'/'+name+'.jpg',Buffer.from(r.jpg,'base64'))
     return r
   }
   const exchange=()=>page.evaluate(()=>exchange())
   if(process.env.MOTION){
     let frameIndex=0
     async function capture(n){
       for(let i=0;i<n;i++)await frame(5,'motion-'+String(frameIndex++).padStart(3,'0'))
     }
     await page.evaluate(()=>begin(0,0))
     await capture(8)
     assert.equal(await exchange(),'exit');await capture(58)
     assert.equal(await exchange(),'enter');await capture(52)
     fs.writeFileSync(folder+'/cues.json',JSON.stringify(await page.evaluate(()=>cues)))
   }else{
     for(let model=0;model<4;model++){
       await page.evaluate(i=>begin(i,i),model)
       assert.equal(await exchange(),'exit')
       const start=await frame(20,'exit-'+model+'-a')
       assert.ok(start.open>0&&start.open<1)
       const mid=await frame(80,'exit-'+model+'-b')
       assert.equal(mid.open,1)
       const stand=await frame(54,'exit-'+model+'-c')
       assert.ok(stand.phase>mid.phase&&stand.open===1)
       const end=await frame(62,'exit-'+model+'-d')
       assert.ok(end.foot&&end.phase===undefined)
       assert.equal(await exchange(),'enter')
       const back=await frame(114,'enter-'+model+'-a')
       assert.ok(back.open===1&&Math.abs(mid.phase-back.phase)<.005)
       const seated=await frame(102,'enter-'+model+'-b')
       assert.ok(!seated.foot&&seated.phase===undefined)
       console.log('Animated exit and return to camera',model,'passed')
     }
   }
   await page.evaluate(()=>release())
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
