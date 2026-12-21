// The campaign wallet, faction selection and round roster must agree.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const esbuild=require('esbuild'),fs=require('node:fs')
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'dresser',setup(build){
    build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+`
window.castState=()=>({crew:player.faction,wear:player.wear,top:gun.clothing,side:actors.slice(1).map(a=>a.wear??null)})
`}))
   }
 }]})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1344,height:756}})
  p.setDefaultTimeout(65000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log('Error',e.message)})
  await p.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:html}))
  const key='gangs-of-london.armoury.v1'
  await p.addInitScript(key=>{
     HTMLElement.prototype.requestPointerLock=()=>{}
     if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({cash:4650}))
  },key)
  await p.goto('http://localhost:3000/index.html')
  const profile=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  const click=q=>p.click('#'+q)
  const shot=async name=>{
    if(!process.env.SNAPSHOTS)return
    await p.screenshot({path:process.env.SNAPSHOTS+'/store-'+name+'.jpg',quality:93})
  }
  const check=async(name)=>{
    await p.waitForSelector('#fcStage[data-outfit]')
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
    await shot(name)
    const data=await p.evaluate(()=>{
      const panel=document.getElementById('dialog')
      const stage=document.getElementById('fcStage')
      const rgba=stage.getContext('2d').getImageData(0,0,stage.width,stage.height).data
      let pixels=0
      for(let i=3;i<rgba.length;i+=48)if(rgba[i]>100)pixels++
      const clipped=Array.from(panel.querySelectorAll('#fcGo,#fcReturn,#fcBuy,#fcStage,#fcZoom,.fcTabs button,#fcDye,#fcAmount')).filter(el=>{
        if(!el.getClientRects().length)return false
        const rect=el.getBoundingClientRect()
        const center=document.elementFromPoint(rect.left+rect.width*.5,rect.top+rect.height*.5)
        return !el.contains(center)||rect.right>innerWidth+1||rect.bottom>innerHeight+1||rect.left<0||rect.top<0
      }).map(el=>el.id||el.textContent)
      return {clipped,pixels,w:panel.scrollWidth-panel.clientWidth,h:panel.scrollHeight-panel.clientHeight}
    })
    assert.ok(data.pixels>38,'empty mannequin '+name)
    assert.deepEqual(data.clipped,[],name+' '+JSON.stringify(data))
    assert.ok(data.w<3&&data.h<3,name+' '+JSON.stringify(data))
  }
  const choose=async i=>p.locator('.team').nth(i).click()
  await click('play')
  await choose(8)
  await check('tech')
  assert.ok(await p.isHidden('#fcBuy'))
  await p.keyboard.press('Enter')
  assert.equal(await p.textContent('.crewLine span:first-child'),'TECH BROS')
  await click('rackBack')
  await choose(1)
  const view=async(w,h)=>p.setViewportSize({width:w,height:h})
  for(const [w,h] of [[1344,756],[1024,576],[844,390],[390,844],[360,640],[812,375]]){
    await view(w,h);await check('road-'+w)
  }
  await view(1376,760)
  const section=i=>p.click('[data-rack="'+i+'"]')
  const pick=i=>p.click('[data-item="'+i+'"]')
  async function unlock(g,i,cost,colour){
    await section(g);await pick(i)
    const cash=(await profile()).cash
    await click('fcBuy')
    assert.equal((await profile()).cash,cash)
    assert.ok(await p.isDisabled('#fcGo'))
    await click('fcBuy')
    assert.equal((await profile()).cash,cash-cost)
    if(colour){
      await click('fcDye')
      await p.click('[aria-label="'+colour+'"]')
      await check(colour)
      if(g===2){
        await view(390,844);await check('paint-390')
        await view(844,390);await check('paint-844')
        await view(1376,760)
      }
      await click('fcBuy')
      assert.equal((await profile()).cash,cash-cost)
    }
  }
  await unlock(0,4,1150)
  await unlock(1,2,700,'Pine')
  await unlock(2,3,350,'Royal')
  await unlock(3,2,350,'Red')
  assert.equal((await profile()).cash,2100)
  const fitted=[4,2,3,154,73,41,2,208,82,76,356,91,82,0]
  await click('fcZoom')
  await check('complete')
  assert.deepEqual((await profile()).style.equipped,fitted)
  await p.keyboard.press('Escape')
  await choose(1)
  assert.equal(await p.locator('#fcStage').getAttribute('data-outfit',{timeout:12000})||await p.waitForFunction(()=>document.getElementById('fcStage').dataset.outfit).then(h=>h.jsonValue()),fitted.join('.'))
  await p.reload()
  await click('armoury');await click('openCloset')
  await check('saved')
  assert.match(await p.textContent('#fcAmount'),/2,100/)
  await click('fcReturn')
  assert.ok(await p.isVisible('#funds'))
  await click('close');await click('play')
  await choose(1);await click('fcGo')
  await click('deploy')
  await p.waitForSelector('#hud:not([hidden])',{timeout:120000})
  await p.keyboard.down('Tab')
  await p.waitForSelector('#scoreTeams .self .look')
  const state=await p.evaluate(()=>castState())
  assert.equal(state.crew,1)
  assert.equal(state.top,4)
  assert.deepEqual(state.wear,fitted)
  assert.ok(state.side.every(a=>!a))
  await shot('scores')
  await p.keyboard.up('Tab')
  assert.deepEqual(errors,[])
  console.log('All four clothing tabs, shop flow, saved colours, responsive previews, headshot and first-person sleeves passed')
 }finally{await browser.close()}
})()
