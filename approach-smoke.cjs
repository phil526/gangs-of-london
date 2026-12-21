// Exercise the real loaded-stage view. Only this bundle owns the presentation clock.
const assert=require('node:assert/strict'),fs=require('node:fs'),esbuild=require('esbuild'),{chromium}=require('playwright')
const picture=process.env.SNAPSHOTS
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'preview',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},p=>({contents:fs.readFileSync(p.path,'utf8')+`
window.unchanged=()=>[time,clock,scores.join(),actors.map(a=>a.hp).join(),active,actors.map(a=>a.char.a.visible).join()]
`}))
     build.onLoad({filter:/[\\/]approach\.js$/},p=>({contents:fs.readFileSync(p.path,'utf8').replaceAll('frame=requestAnimationFrame(travel)','window.flyFrame=travel')}))
     build.onLoad({filter:/[\\/]main\.js$/},p=>({contents:fs.readFileSync(p.path,'utf8')
       .replace(/^requestAnimationFrame\(frame\)$/m,'')+`
window.startFlight=(stop,role)=>{
  venue=stop;defend=role;matchOptions.target=stop===5?50:30;matchOptions.kills=stop===5
  begin([0,1],false,true)
}
window.which=()=>state
`}))
   }
 }]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1056,height:594}})
  page.setDefaultTimeout(62000)
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.log('FAILED',e.message)})
  await page.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{}})
  await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}))
  await page.goto('http://localhost:3000/index.html')
  for(const i of (picture?[1,0,2,3,4,5,6,7,8,9]:[1,4,5,7])){
    const role=i===7
    await page.evaluate(([i,d])=>startFlight(i,d),[i,role])
    await page.waitForSelector('#approach')
    assert.ok(await page.isHidden('#hud'))
    const intro=await page.evaluate(()=>unchanged())
    assert.equal(intro[4],i);assert.equal(intro[1],240);assert.equal(intro[0],0)
    const task=await page.textContent('#flyTask')
    if([4,6,7].includes(i))assert.match(task,role?/Stop 3/:/home 3/)
    else assert.match(task,i===5?/50 kills/:/30 points/)
    for(const t of (picture?[0,940,2350,4040]:[0,2510])){
      await page.evaluate(t=>flyFrame(t),t)
      assert.deepEqual(await page.evaluate(()=>unchanged()),intro)
      if(picture&&t)await page.screenshot({path:picture+'/air'+i+'-'+t+'.jpg',quality:92})
    }
    if(i===4){
      await page.setViewportSize({width:390,height:844})
      await page.evaluate(()=>flyFrame(4110))
      if(picture)await page.screenshot({path:picture+'/air-phone.jpg',quality:92})
      await page.setViewportSize({width:1056,height:594})
    }
    if(i===1)await page.keyboard.press('Space')
    else if(i===4)await page.click('#flySkip')
    else await page.evaluate(()=>flyFrame(4650))
    assert.equal(await page.evaluate(()=>which()),'playing')
    assert.ok(await page.isHidden('#approach'))
    assert.ok(await page.isVisible('#hud'))
    assert.deepEqual(await page.evaluate(()=>unchanged()),intro)
    console.log('Camera',i,task)
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
