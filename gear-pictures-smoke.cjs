// Grenade, electric and crew melee pictures in the loadout, Bossman's and the
// grenade shop. An empty wallet once shrank them to nothing with the cash bar.
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright')
const {lineup}=require('./match-fixture.cjs')
;(async()=>{
 const html=fs.readFileSync('index.html','utf8')
 assert.ok(!html.includes('--utility:')&&!html.includes('--sheet:'),'old sheets are still in the page')
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
  for(const [width,height] of [[1250,700],[390,844],[568,320]]){
   const page=await browser.newPage({viewport:{width,height}}),errors=[]
   page.setDefaultTimeout(60000)
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>{
     HTMLElement.prototype.requestPointerLock=()=>{}
     localStorage.setItem('gangs-of-london.xp.v1','210000')
     localStorage.setItem('gangs-of-london.armoury.v1',JSON.stringify({cash:0,owned:[]}))
   })
   await page.route('**/*',r=>r.request().url().includes('index.html')?r.fulfill({contentType:'text/html',body:html}):r.abort())
   const open=()=>page.goto('http://localhost:3000/index.html')
   const pictures=root=>page.locator(root+' .kitPhoto').evaluateAll(all=>all.map(el=>{
     const r=el.getBoundingClientRect(),s=getComputedStyle(el)
     return {gear:el.classList.contains('gear'),at:s.backgroundPosition,seen:r.width>20&&r.height>10&&s.backgroundImage.startsWith('url('),shape:r.width/r.height}
   }))
   const good=(list,count,where)=>{
     assert.equal(list.length,count,where)
     for(const p of list)assert.ok(p.seen&&Math.abs(p.shape-2.125)<.06,where+' '+JSON.stringify(p))
   }
   const melee=new Set()
   for(let crew=0;crew<(width===1250?10:1);crew++){
     await open();await page.click('#play');await lineup(page,crew,crew?0:1)
     const gear=(await pictures('.rackChoices')).filter(p=>p.gear)
     good(gear,8,'loadout '+width)
     assert.equal(new Set(gear.map(p=>p.at)).size,8,'two items share a picture')
     melee.add(gear[0].at)
   }
   if(width===1250)assert.equal(melee.size,10,'each crew has its own melee picture')
   await page.locator('#supplies').dispatchEvent('click');await page.waitForSelector('[data-supply]')
   const extras=await pictures('.stock');good(extras,5,'grenade shop '+width)
   await open();await page.click('#armoury');await page.waitForSelector('[data-buy]')
   const shelf=await pictures('.stock');good(shelf,7,'Bossman’s '+width)
   assert.equal(new Set(shelf.map(p=>p.at)).size,7)
   assert.ok(extras.every(p=>shelf.some(q=>q.at===p.at)),'both shops show the same grenades')
   assert.deepEqual(errors,[])
   await page.close()
  }
  console.log('Gear pictures for ten crews, both shops, an empty wallet and three screen sizes passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
