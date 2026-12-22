const {lineup}=require('./match-fixture.cjs')
// Exercise the production menu, controls, replay renderer and live scoreboard.
// A deterministic simulation clock lets the test inspect individual frames.
const {chromium}=require('playwright'),fs=require('fs'),esbuild=require('esbuild'),assert=require('node:assert/strict')
const fixture=`
window.step=n=>{
 for(let i=0;i<n;i++)simulate(.01)
 tick(.01)
 return [player.dead,player.hp,player.char.a.visible,gun.root.visible,models[1].root.visible]
}
window.lineup=()=>{
 for(const a of actors)a.cd=99
 player.x=0;player.z=-10;yaw=Math.PI
 for(let i=0;i<405;i++){
   actors[9].x=0;actors[9].z=-i*.008
   simulate(.01)
 }
 damage(player,actors[7],100)
 damage(player,actors[8],100)
 step(0)
}
window.down=()=>{actors[9].pulse=1;damage(actors[9],player,100);return step(265)}
window.rematch=()=>{start([0,1],5,false,'TRAFALGAR SQUARE');step(0)}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'fixture',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+fixture}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace("if(state==='playing')tick(","if(state==='playing'&&!window.manual)tick(")}))
   }
 }]})).outputFiles[0].text
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const p=await browser.newPage({viewport:{width:1250,height:700},hasTouch:true})
   p.setDefaultTimeout(120000)
   const errors=[]
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
   await p.addInitScript(()=>{
     window.manual=true
     HTMLElement.prototype.requestPointerLock=()=>{}
     Object.defineProperty(navigator,'getGamepads',{value:()=>[null,{buttons:Array.from({length:9},(_,i)=>({pressed:i===8&&window.selectDown}))}]})
   })
   await p.route('**/index.html',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'}))
   await p.goto('http://localhost:3000/index.html')
   const shot=async name=>{if(process.env.SNAPSHOTS)await p.screenshot({path:process.env.SNAPSHOTS+'/'+name+'.jpg',quality:93})}
   await p.click('#play')
   assert.equal(await p.locator('.stop').count(),0)
   const teams=p.locator('.team')
   const crewNames=['POLICE','ROADMEN','OLD BOYS','TRIADS','TRAVELLERS','SPICE BOYS','E BLOCK','THE TURKS','TECH BROS','PUNKS']
   const names=['CROWN ARCADE','BRIXTON HIGH STREET','CAMDEN VALE TUBE','CHINATOWN','GRAHAME RISE','TRAFALGAR SQUARE','HYDE PARK','WESTFIELD CAR PARK','GRANARY SQUARE','PEMBURY ESTATE','REGENT QUARTER','SOHO ROOF GARDENS','ALDERWICK ESTATE','BRENT CROSS GALLERIA']
   assert.deepEqual(await teams.allTextContents(),crewNames)
   // The two leads share one poster. Their shoulders meet between 65.7%
   // and 67.5% of its width. Keep that whole strip outside both portraits.
   async function checkPortraits(){
     const [police,roadmen]=await p.locator('.team:nth-child(-n+2)').evaluateAll(async cards=>Promise.all(cards.map(async card=>{
       const img=card.querySelector('img')
       await img.decode()
       const box=card.getBoundingClientRect(),art=img.getBoundingClientRect()
       const left=(box.left+card.clientLeft-art.left)/art.width
       const label=document.createRange()
       label.selectNodeContents(card.querySelector('div'))
       return {left,right:left+card.clientWidth/art.width,top:(box.top+card.clientTop-art.top)/art.height,
         bottom:(label.getBoundingClientRect().top-art.top)/art.height}
     })))
     const size=JSON.stringify(p.viewportSize())
     assert.ok(police.left<.47&&police.right>.59&&police.right<.657,'Police crop '+size)
     assert.ok(roadmen.left>.675&&roadmen.left<.73&&roadmen.right>.88,'Roadmen crop '+size)
     for(const face of [police,roadmen])assert.ok(face.top<.073&&face.bottom>.28,'Face above label '+size)
   }
   for(const [width,height] of [[1366,561],[390,844],[844,390],[1250,700]]){
     await p.setViewportSize({width,height})
     await checkPortraits()
     const layout=await teams.evaluateAll(cards=>cards.map(card=>{
       const box=card.getBoundingClientRect()
       return {row:box.top,centre:card.contains(document.elementFromPoint(box.left+box.width/2,box.top+box.height/2))}
     }))
     assert.ok(layout.every(b=>b.centre),'All crew cards reachable at '+width+'×'+height)
     if(height>520)assert.equal(new Set(layout.map(b=>b.row)).size,width<height?5:2)
     await shot('crews-'+width)
     if(width===390)for(const [home,away] of [[7,6],[9,8],[8,9]]){
       await teams.nth(home).tap()
       assert.equal(await p.isVisible('#dialog.locker.fixed'),home>7);assert.ok(await p.isVisible('#dialog.locker'))
       await p.tap('#fcGo')
       const pair=await p.locator('.crewLine span').allTextContents()
       assert.equal(pair[0],crewNames[home])
       assert.ok(crewNames.includes(pair[1])&&pair[1]!==pair[0])
       await p.tap('#mapRules')
       assert.deepEqual(await p.locator('.pair strong').allTextContents(),pair)
       await p.keyboard.press('Escape')
       assert.deepEqual(await p.locator('.crewLine span').allTextContents(),pair)
       await p.tap('#rackBack')
       await checkPortraits()
     }
   }
   await lineup(p,0,1)
   assert.equal(await p.locator('.stop').count(),0)
   await p.click('#mapRules')
   assert.equal(await p.locator('.stop').count(),names.length)
   assert.equal(await p.textContent('#district'),'CHINATOWN')
   await p.keyboard.press('ArrowUp')
   assert.equal(await p.textContent('#district'),'CAMDEN VALE TUBE')
   for(const [key,id] of [['ArrowRight',8],['ArrowRight',9],['ArrowDown',0],['ArrowUp',9],['ArrowLeft',8],['ArrowLeft',2]]){
     await p.keyboard.press(key)
     assert.equal(await p.textContent('#district'),names[id])
   }
   await p.keyboard.press('Escape')
   assert.equal(await p.textContent('.crewLine span:first-child'),'POLICE')
   await p.click('#mapRules')
   await p.click('#moreRounds')
   await p.click('#timeOfDay [data-mode="day"]')
   await p.keyboard.press('Escape')
   await p.click('#mapRules')
   assert.equal(await p.textContent('#roundCount'),'1')
   assert.equal(await p.getAttribute('#timeOfDay [aria-pressed=true]','data-mode'),'night')
   // The keyboard and Xbox selector use the same diagram neighbours.
   for(const [key,id] of [['ArrowLeft',7],['ArrowRight',6],['ArrowRight',5],['ArrowLeft',6],['ArrowLeft',7],['ArrowUp',4],['ArrowDown',3]]){
     await p.keyboard.press(key)
     assert.equal(await p.textContent('#district'),names[id])
   }
   await p.evaluate(()=>document.fonts.ready)
   for(const [width,height] of [[320,568],[568,320],[390,844],[844,390],[1250,700]]){
     await p.setViewportSize({width,height})
     const blocked=await p.locator('.stop').evaluateAll(buttons=>{
       const map=document.querySelector('.venues').getBoundingClientRect()
       return buttons.filter(button=>[...button.children].some(el=>{
         const r=el.getBoundingClientRect()
         return r.left<map.left||r.right>map.right||r.top<map.top||r.bottom>map.bottom||
           !button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
       })).map(button=>button.textContent)
     })
     assert.deepEqual(blocked,[],'Clipped or obstructed stops at '+width+' × '+height)
     const usable=await p.locator('#depart').evaluateAll(buttons=>buttons.every(button=>{
       const {x,y,width,height}=button.getBoundingClientRect()
       return button.scrollWidth<=button.clientWidth+1&&button.contains(document.elementFromPoint(x+width/2,y+height/2))
     }))
     assert.ok(usable,'Apply must be reachable at '+width+' × '+height)
     await p.tap('#changeCrews')
     const tiles=await p.locator('[data-item],[data-secondary],#supplies,#deploy,#mapRules,#phase,#prevCall,#nextCall').evaluateAll(buttons=>buttons.filter(button=>{
       const {x,y,width,height}=button.getBoundingClientRect()
       return !button.contains(document.elementFromPoint(x+width/2,y+height/2))
     }).map(b=>b.id||b.dataset.item||'secondary '+b.dataset.secondary))
     assert.deepEqual(tiles,[],'Kit layout at '+width+' × '+height)
     for(const item of [7,5,6]){
       const selector='[data-item="'+item+'"]'
       await p.tap(selector)
       assert.equal(await p.getAttribute(selector,'aria-pressed'),'true')
     }
     await p.tap('#mapRules')
     if(width===320)for(const [i,name] of names.entries()){
       await p.locator('.stop').nth(i).tap()
       assert.equal(await p.textContent('#district'),name)
     }
   }
   const time=()=>p.getAttribute('#timeOfDay [aria-pressed=true]','data-mode')
   for(let i=0;i<names.length;i++){
     await p.getByRole('button',{name:names[i],exact:true}).tap()
     assert.equal(await p.textContent('#district'),names[i])
     assert.equal(await p.locator('.stop[aria-pressed=true]').count(),1)
     const stash=[4,6,7].includes(i),alone=i>11
     assert.equal(await p.isVisible('#roles'),stash)
     assert.equal(await p.innerText('#mode'),alone?'10 PLAYERS / DEATHMATCH':'5V5 / '+(stash?'STASH RUN':'TEAM DEATHMATCH'))
     for(const id of ['lowerTarget','higherTarget','scoring']){
       assert.equal(await p.isHidden('#'+id),stash||alone&&id==='scoring')
       assert.equal(await p.isDisabled('#'+id),stash||alone)
     }
     assert.equal(await time(),'night')
     if(alone)assert.deepEqual([await p.textContent('#pointCount'),await p.textContent('#roundCount'),await p.textContent('#length')],['30','1','NO CLOCK'])
       // Two places offer both team modes on one card.
     assert.equal(await p.isVisible('#modes'),!stash&&!alone)
     if(!stash&&!alone){
       await p.tap('#modes button:nth-child(3)')
       assert.equal(await p.innerText('#mode'),'5V5 / TURF WAR');assert.ok(await p.isHidden('#roles'))
       await p.tap('#modes button:first-child')
       assert.equal(await p.innerText('#mode'),'5V5 / TEAM DEATHMATCH')
     }
     if(i===10||i===11){
       const plain=await p.textContent('#detail')
       await p.tap('#modes button:nth-child(2)')
       assert.equal(await p.innerText('#mode'),'5V5 / STASH RUN');assert.ok(await p.isVisible('#roles'))
       assert.equal(await p.textContent('#district'),names[i]);assert.notEqual(await p.textContent('#detail'),plain)
       assert.equal(await p.getAttribute('.stop:nth-of-type('+(i+1)+')','aria-pressed'),'true')
       await p.tap('#roles button:nth-child(2)');assert.equal(await p.textContent('#target'),'STOP 3 RUNS')
       // The loadout names the mode and shares the place's picture and time of day.
       await p.tap('#depart')
       const rack=()=>p.evaluate(()=>[document.getElementById('rackVenue').textContent,document.getElementById('phase').dataset.phase,
         [...document.querySelectorAll('[id^=stop]')].find(img=>img.src===document.querySelector('.rackMap img').src)?.id])
       assert.deepEqual(await rack(),[names[i],'night','stop'+i+'-night'])
       assert.equal(await p.textContent('#rackMode'),'STASH RUN   /   DEFEND')
       await p.tap('#phase');assert.equal((await rack())[1],'random')
       await p.tap('#phase');assert.equal((await rack())[1],'night')
       for(let step=1;step<=16;step++){
         await p.tap('#nextMap')
         const map=(i+2+step)%16,place=map>11?map-2:map
         assert.deepEqual([(await rack())[0],(await rack())[2].split('-')[0]],[names[place],'stop'+place])
       }
       await p.tap('#mapRules')
       assert.equal(await p.innerText('#mode'),'5V5 / STASH RUN')
       await p.tap('#modes button:first-child')
       assert.equal(await p.innerText('#mode'),'5V5 / TEAM DEATHMATCH');assert.ok(await p.isHidden('#roles'))
     }
     assert.ok(await p.isHidden('#eveningPreview'))
     for(const mode of ['day','evening','night']){
       await p.tap('#timeOfDay [data-mode='+mode+']')
       const id='stop'+i+(mode==='day'?'':'-'+mode)
       assert.equal(await time(),mode)
       assert.ok(await p.evaluate(id=>document.querySelector('#view img').src===document.getElementById(id).src,id))
       const dimensions=await p.locator('#view img').evaluate(async img=>{
         await img.decode()
         return [img.naturalWidth,img.naturalHeight]
       })
       if(i>=8)assert.deepEqual(dimensions,[760,435],names[i]+' '+mode)
     }
     await p.focus('#timeOfDay [data-mode=night]')
     await p.keyboard.press('ArrowRight')
     assert.equal(await time(),'random')
     assert.ok(await p.isVisible('#eveningPreview'))
     assert.ok(await p.isVisible('#nightPreview'))
     if(stash){
       await p.tap('#roles button:first-child')
       assert.equal(await p.textContent('#target'),'DELIVER 3 BAGS')
       const raid=await p.textContent('#detail')
       await p.tap('#roles button:nth-child(2)')
       assert.equal(await p.textContent('#target'),'STOP 3 RUNS')
       assert.notEqual(await p.textContent('#detail'),raid)
     }
   }
   await p.locator('.stop').nth(9).tap()
   await p.tap('#timeOfDay [data-mode=evening]')
   await p.locator('.stop').nth(8).tap()
   assert.equal(await time(),'random')
   await p.locator('.stop').nth(9).tap()
   assert.equal(await time(),'evening')
   await p.locator('.stop').nth(7).tap()
   await p.tap('#timeOfDay [data-mode=evening]')
   await p.locator('.stop').nth(6).tap()
   assert.equal(await time(),'random')
   await p.locator('.stop').nth(7).tap()
   assert.equal(await time(),'evening')
   await p.locator('.stop').nth(5).tap()
   assert.equal(await time(),'random')
   await p.tap('#timeOfDay [data-mode=evening]')
   assert.match(await p.textContent('#mode'),/5V5.*TEAM DEATHMATCH/)
   console.log('Ten crews and twelve Tube stops, phone touch targets, time previews, both modes and the Stash Run roles passed')
   await p.tap('#depart');await p.tap('#deploy')
   await p.waitForSelector('#hud:not([hidden])')
   assert.equal(await p.getAttribute('#scene','data-time-of-day'),'evening')
   // Key repeat must not undo a tap. The touch button uses the same stance.
   await p.keyboard.down('c')
   await p.evaluate(()=>step(30))
   await p.keyboard.down('c')
   await p.keyboard.up('c')
   await p.evaluate(()=>step(35))
   assert.equal(await p.getAttribute('#slide','aria-pressed'),'true')
   assert.equal(await p.textContent('#slide'),'STAND')
   await p.tap('#slide')
   await p.evaluate(()=>step(35))
   assert.equal(await p.getAttribute('#slide','aria-pressed'),'false')
   assert.equal(await p.textContent('#slide'),'CROUCH')
   await p.tap('#slide')
   await p.evaluate(()=>step(35))
   assert.equal(await p.getAttribute('#slide','aria-pressed'),'true')
   await p.keyboard.press('c')
   await p.evaluate(()=>step(35))
   assert.equal(await p.getAttribute('#slide','aria-pressed'),'false')
   console.log('Crouch key repeat, touch toggle and stand passed')
   await p.evaluate(()=>lineup())
   const table=p.locator('#scoreTeams tbody tr')
   const row=i=>table.nth(i).locator('td').allTextContents()
   const board=p.locator('#scores')
   await p.keyboard.press('Tab')
   await p.evaluate(()=>step(1))
   assert.ok(await board.isVisible())
   assert.match(await p.textContent('#scoreVenue'),/TRAFALGAR SQUARE/)
   assert.equal(await table.count(),10)
   assert.equal(await table.nth(4).locator('th').textContent(),'PC Jones')
   assert.equal(await table.nth(9).locator('th').textContent(),'Marlo')
   assert.equal(await p.locator('#scoreTeams table').count(),2)
   assert.deepEqual(await row(0),['2','0','2','2'])
   const before=await p.textContent('#scoreClock')
   await p.evaluate(()=>step(104))
   assert.notEqual(await p.textContent('#scoreClock'),before)
   await shot('scores40')
   await p.keyboard.press('Tab')
   assert.ok(await board.isHidden())
   const press=on=>p.evaluate(async down=>{
     window.selectDown=down
     for(let n=0;n<4;n++)await new Promise(resolve=>requestAnimationFrame(resolve))
   },on)
   await press(true);assert.ok(await board.isVisible())
   await press(false);assert.ok(await board.isVisible())
   await press(true);assert.ok(await board.isHidden())
   await press(false)
   console.log('Trafalgar menu, live scores, Tab and held gamepad Select passed')
   const state=await p.evaluate(()=>down())
   assert.deepEqual(state.slice(1),[0,false,true,false])
   assert.ok(await p.isVisible('#killcam'))
   assert.equal(await p.textContent('#killerName'),'Marlo')
   assert.equal(await p.textContent('#killerCrew'),'ROADMEN')
   await shot('replay40')
   await p.evaluate(()=>step(158))
   await shot('midReplay')
   await p.keyboard.press('Space')
   await p.evaluate(()=>step(0))
   assert.ok(await p.isHidden('#killcam'))
   assert.deepEqual(await p.evaluate(()=>step(50)),[0,100,false,true,false])
   await p.tap('#board')
   await p.evaluate(()=>step(0))
   assert.deepEqual(await row(0),['2','1','0','2'])
   assert.deepEqual(await row(9),['1','0','1','1'])
   assert.deepEqual(await p.locator('#scoreTeams caption b').allTextContents(),['2','1'])
   for(const [width,height] of [[390,844],[844,390]]){
     await p.setViewportSize({width,height})
     assert.ok(await p.locator('#scores section').evaluate(el=>el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight))
     await shot('scores40-'+width)
   }
   await p.tap('#closeScores')
   assert.ok(await board.isHidden())
   await p.evaluate(()=>rematch())
   await p.tap('#board')
   await p.evaluate(()=>step(0))
   assert.deepEqual(await row(0),['0','0','0','0'])
   await p.tap('#closeScores')
   await p.evaluate(()=>{lineup();down();step(363)})
   assert.ok(await p.isVisible('#killcam'))
   assert.equal(await p.textContent('#killerName'),'Marlo')
   assert.equal(await p.textContent('#killerCrew'),'ROADMEN')
   assert.equal(await p.textContent('#respawnIn'),'0.3s')
   await shot('extendedReplay')
   await p.tap('#skipReplay')
   assert.deepEqual(await p.evaluate(()=>step(0)),[0,100,false,true,false])
   assert.ok(await p.isHidden('#killcam'))
   assert.deepEqual(errors,[])
   console.log('Replay render, skip, respawn, touch, phone layouts and rematch passed')
 }finally{await browser.close()}
})()
