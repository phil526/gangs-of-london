// Exercise real browser events, including a complete click between simulation
// ticks. Keep a manual clock and standard-layout gamepad in the test bundle.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')

const game=`
window.showCall=()=>{for(let i=0;i<5;i++)support.kill(player,actors[5],false);updateHud()}
window.stepInput=(n=0)=>{
 for(const bot of actors.slice(1))bot.cd=99
 for(let i=0;i<n;i++)simulate(.01)
 updateHud()
 return {x:player.x,z:player.z,aim,slot,rounds,altitude,low,prone:player.prone,slide,run,scoped:!$('scope').hidden}
}
`
const main=`
window.stickInput=()=>[keys.x,keys.y,keys.stickSprint]
window.screenName=()=>state
window.readPad=t=>pollController(state,t,padActions)
`
async function bundle(){
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'bindings-test',setup(build){
     build.onLoad({filter:/[\\/]game\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')+game}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
       .replace(/^requestAnimationFrame\(frame\)$/m,main)}))
   }
 }]})).outputFiles[0].text
 return fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
}

async function setup(browser,html,mobile=false){
 const p=await browser.newPage({viewport:mobile?{width:914,height:430}:{width:1152,height:692},
   isMobile:mobile,hasTouch:mobile})
 p.setDefaultTimeout(90000)
 p.on('pageerror',error=>{throw error})
 await p.addInitScript(()=>{
   HTMLElement.prototype.requestPointerLock=()=>{}
   localStorage.setItem('gangs-of-london.armoury.v1',JSON.stringify({owned:['SNIPER']}))
   const pad={id:'Xbox Wireless Controller',mapping:'standard',index:0,connected:true,axes:[0,0,0,0],buttons:[]}
   Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
   let t=0
   window.buttons=(held,n)=>{
     pad.buttons=Array.from({length:17},(_,i)=>({pressed:held.includes(i),value:+held.includes(i)}))
     readPad(t+=17)
     if(screenName()==='playing')return stepInput(n)
   }
 })
 await p.route('**/index.html',route=>route.fulfill({contentType:'text/html',body:html}))
 await p.goto('http://localhost:3000/index.html')
 return p
}
async function match(p,touch=false,primary=0){
 const click=selector=>touch?p.tap(selector):p.click(selector)
 await click('#play')
 await click('.team:nth-child(1)')
   await click('#fcGo')
 await click('#mapRules')
 await click('[data-stop="5"]')
 await click('#depart')
 await click('[data-item="'+primary+'"]')
 await click('#deploy')
 await p.waitForFunction(()=>screenName()==='playing')
}
const step=(page,n=0)=>page.evaluate(n=>stepInput(n),n)
const send=(page,held=[],n=0)=>page.evaluate(args=>buttons(...args),[held,n])
const bind=id=>'[data-bind="'+id+'"]'
const label=(p,id)=>p.textContent(bind(id)+' kbd')
const shot=async(p,name)=>{
 if(process.env.SNAPSHOTS)await p.screenshot({path:process.env.SNAPSHOTS+'/bindings-'+name+'.jpg',quality:93})
}
const screen=p=>p.evaluate(()=>screenName())

async function controls(p){
 await p.click('#controls')
 await shot(p,'controls')
 await p.click('#editControls')
 assert.equal(await screen(p),'bindings')
 assert.equal(await p.getAttribute('#bindDeviceKey','aria-pressed'),'true')
 await p.click('#bindingsDone')
 assert.equal(await screen(p),'controls')

 // Pick one action directly from the guide. It should be ready to change
 // without having to find the corresponding device, tab or row again.
 const horn='#mappings button[data-mode="drive"][data-action="KeyH"]'
 await p.click(horn)
 assert.equal(await p.getAttribute('#bindDrive','aria-pressed'),'true')
 assert.equal(await p.getAttribute(bind('KeyH'),'aria-pressed'),'true')
 assert.equal(await p.getAttribute('#bindingStatus','data-state'),'waiting')
 await p.keyboard.press('k')
 assert.equal(await label(p,'KeyH'),'K')
 await p.click('#bindingsDone')
 assert.equal(await screen(p),'controls')
 assert.equal(await p.textContent(horn+' kbd'),'K')

 await p.click('#inputType')
 await p.click('#editControls')
 assert.equal(await p.getAttribute('#bindDevicePad','aria-pressed'),'true')
 await p.click('#bindingsDone')
 assert.equal(await screen(p),'controls')
 await p.click('#close')
 assert.equal(await screen(p),'home')
 console.log('Title Controls, direct action rebinding, updated guide and Xbox editor selection passed')
}

async function defaults(p){
 await p.keyboard.down('c')
 assert.ok((await step(p,28)).low>.99)
 await p.keyboard.down('c') // auto-repeat must not restart the hold
 assert.equal((await step(p,16)).prone,0)
 assert.ok((await step(p,1)).prone>0,'Crouch hold should trigger at 450 ms')
 await step(p,50)
 await p.keyboard.up('c')
 const flat=await step(p,40)
 assert.ok(flat.prone>.99&&flat.low>.99)
 assert.equal(await p.innerText('#stance'),'PRONE')
 await p.keyboard.press('c')
 const kneel=await step(p,50)
 assert.ok(kneel.prone<.01&&kneel.low>.99)
 assert.equal(await p.innerText('#stance'),'CROUCHED')
 await p.keyboard.press('c')
 assert.ok((await step(p,50)).low<.01)
 assert.ok(await p.isHidden('#stance'))
 console.log('Keyboard hold, repeated keydown, release and taps through crouch to standing passed')

 const down=button=>p.mouse.down({button}),up=button=>p.mouse.up({button})
 await p.mouse.move(576,346)
 await down('right')
 const start=await step(p,30)
 assert.ok(start.aim>.98&&start.rounds===30)
 // A fast click must fire once, even if no rendered frame sees it held.
 await down('left');await up('left')
 const tap=await step(p,25)
 assert.equal(tap.rounds,start.rounds-1)
 assert.ok(tap.aim>.98)
 await down('left')
 const burst=await step(p,25)
 assert.ok(burst.rounds<tap.rounds-1&&burst.aim>.98)
 await up('left')
 const stillAiming=await step(p,26)
 assert.equal(stillAiming.rounds,burst.rounds)
 assert.ok(stillAiming.aim>.98)
 await down('left');await step(p,3);await up('right')
 const hip=await step(p,28)
 assert.ok(hip.rounds<burst.rounds-1&&hip.aim<.02)
 await up('left')
 assert.equal((await step(p,30)).rounds,hip.rounds)

 // Verify the sniper scope does not intercept the second mouse button.
 await p.keyboard.press('p');await p.click('#quit')
 await match(p,false,3)
 await down('right')
 const scoped=await step(p,60)
 assert.ok(scoped.scoped&&scoped.aim>.98)
 await down('left');await up('left')
 const shot=await step(p,8)
 assert.equal(shot.rounds,scoped.rounds-1)
 assert.ok(shot.scoped)
 await up('right')
 await p.keyboard.press('p');await p.click('#quit')
 await match(p)
 const rifle=await step(p,50)
 assert.equal(rifle.slot,0)
 const padAim=await send(p,[6],25)
 assert.ok(padAim.aim>.98&&padAim.rounds===rifle.rounds)
 const triggers=await send(p,[6,7],25)
 assert.ok(triggers.aim>.98&&triggers.rounds<padAim.rounds-1)
 const released=await send(p,[6],25)
 assert.equal(released.rounds,triggers.rounds)
 assert.ok(released.aim>.98)
 assert.ok((await send(p,[],25)).aim<.02)
 console.log('Mouse ADS, clicks between frames, independent mouse releases, sniper scope and Xbox LT + RT passed')
}

async function rebind(p){
 await p.keyboard.press('Escape')
 await p.click('#keys')
 await p.click('#editControls')
 assert.equal(await screen(p),'bindings')
 await p.click('#bindingsDone')
 assert.equal(await screen(p),'controls')
 await p.keyboard.press('Escape')
 assert.equal(await screen(p),'paused')
 await p.click('#opts')
 await p.click('#remap')
 await p.click('#bindDeviceKey')
 await p.click('#bindMatch')
 const original={}
 for(const id of ['KeyW','KeyC','Space','ShiftLeft','Mouse0','Mouse2'])original[id]=await label(p,id)
 await p.click(bind('KeyW'))
 await p.click('#cancelBinding')
 assert.equal(await label(p,'KeyW'),original.KeyW)
 // Capturing the click must not activate the row under the pointer again.
 await p.click(bind('Mouse0'))
 await p.mouse.click(500,280,{button:'right'})
 assert.equal(await label(p,'Mouse0'),original.Mouse2)
 assert.equal(await label(p,'Mouse2'),original.Mouse0)
 await p.click(bind('Mouse0'))
 await p.mouse.click(500,280)
 assert.equal(await label(p,'Mouse0'),original.Mouse0)
 assert.equal(await label(p,'Mouse2'),original.Mouse2)
 assert.ok(await p.isHidden('#cancelBinding'))
 await p.click(bind('KeyW'))
 await p.keyboard.press('p')
 assert.equal(await p.getAttribute('#bindingStatus','data-state'),'error')
 await p.keyboard.press('Escape')
 assert.equal(await label(p,'KeyW'),original.KeyW)
 for(const [action,key] of [['KeyW','i'],['KeyC','Space'],['ShiftLeft','k'],['Mouse0','j'],['KeyE','u']]){
   await p.click(bind(action))
   await p.keyboard.press(key)
 }
 assert.equal(await label(p,'KeyC'),original.Space)
 assert.equal(await label(p,'Space'),original.KeyC)
 assert.equal(await label(p,'Mouse2'),original.Mouse2)
 const forward=await label(p,'KeyW'),fire=await label(p,'Mouse0')
 assert.notEqual(forward,original.KeyW)
 assert.notEqual(fire,original.Mouse0)
 await shot(p,'keys')
 await p.click('#bindDevicePad')
 for(const id of [0,1,5,7])original[id]=await label(p,id)
 for(const [from,to] of [[0,1],[7,5]]){
   await p.click(bind(from))
   await send(p,[to]);await send(p)
   assert.equal(await label(p,from),original[to])
   assert.equal(await label(p,to),original[from])
 }
 await shot(p,'xbox')
 await p.click('#bindingsDone')
 await p.waitForSelector('#remap')
 await p.reload()
 await p.click('#settings')
 await p.click('#remap')
 await p.click('#bindDeviceKey')
 await p.click('#bindMatch')
 assert.equal(await label(p,'KeyW'),forward)
 assert.equal(await label(p,'Mouse0'),fire)
 assert.equal(await label(p,'Space'),original.KeyC)
 await p.click('#bindDevicePad')
 assert.equal(await label(p,7),original[5])
 assert.equal(await label(p,0),original[1])
 await p.click('#bindingsDone')
 await p.click('#close')
 await match(p)
 const fresh=await step(p)
 await p.keyboard.down('w')
 assert.equal((await step(p,20)).z,fresh.z)
 await p.keyboard.up('w');await p.keyboard.down('i')
 assert.ok((await step(p,20)).z<fresh.z-.4)
 await p.keyboard.up('i')
 await p.keyboard.press('Space')
 const low=await step(p,25)
 assert.ok(low.low>.98&&low.altitude===0)
 await p.keyboard.down('Space')
 const prone=await step(p,110)
 await p.keyboard.up('Space')
 assert.ok(prone.prone>.99&&prone.altitude===0)
 await p.keyboard.down('c')
 assert.ok((await step(p,15)).altitude>.2)
 await p.keyboard.up('c')
 assert.ok((await step(p,70)).prone<.01)
 await p.mouse.move(576,346)
 await p.mouse.down({button:'right'})
 await p.mouse.down({button:'left'})
 const silent=await step(p,25)
 assert.ok(silent.rounds===30&&silent.aim>.98)
 await p.mouse.up({button:'left'})
 await p.keyboard.down('j')
 const armed=await step(p,25)
 assert.ok(armed.rounds<29&&armed.aim>.98)
 await p.keyboard.up('j')
 assert.equal((await step(p,25)).rounds,armed.rounds)
 await p.mouse.up({button:'right'})
 await step(p,25)
 const crouch=await send(p,[0],25)
 assert.ok(crouch.low>.98&&crouch.altitude===0)
 assert.ok((await send(p,[0],80)).prone>.99)
 assert.ok((await send(p,[],35)).prone>.99)
 assert.ok((await send(p,[1],12)).altitude>.2)
 assert.ok((await send(p,[],75)).prone<.01)
 const remapped=await send(p,[6,5],25)
 assert.ok(remapped.rounds<armed.rounds-1&&remapped.aim>.98)
 await send(p,[],20)
 assert.equal((await send(p,[7],20)).slot,0,'The remapped throw waits for release')
 assert.equal((await send(p,[],12)).slot,6,'Releasing the previous trigger throws a grenade')
 assert.equal((await send(p,[],50)).slot,0,'Return to the primary after the throw')
 await send(p)
 console.log('Keyboard movement, crouch/prone and jump swaps, keyboard fire with mouse aim, Xbox action swaps and persistence passed')

 // K is the horn while driving. In a match the same key is now sprint.
 await p.keyboard.down('i')
 await p.keyboard.down('k')
 await step(p,30)
 await p.keyboard.press('Space')
 const sliding=await step(p,20)
 assert.ok(sliding.slide>0&&sliding.low>.95)
 const running=await step(p,90)
 assert.ok(!running.slide&&running.low<.01&&running.run>.85)
 await p.keyboard.up('k')
 await p.keyboard.up('i')
 console.log('Remapped movement, sprint and slide returned directly to running')

 await p.evaluate(()=>showCall())
 assert.match(await p.textContent('#supportPrompt'),/\[U\]/)
 await p.keyboard.press('u')
 await step(p,1)
 assert.match(await p.textContent('#supportPrompt'),/CALLING/)
 console.log('Killstreak call prompt displayed and accepted the remapped key')

 await p.keyboard.press('Escape')
 await p.click('#opts')
 await p.click('#remap')
 await p.click('#bindDeviceKey')
 await p.click('#bindMatch')
 await p.click('#resetBindings')
 for(const id of ['KeyW','KeyC','Space','ShiftLeft','Mouse0','Mouse2'])assert.equal(await label(p,id),original[id])
 await p.click('#bindDevicePad')
 assert.equal(await label(p,7),original[5])
 await p.click('#resetBindings')
 for(const id of [0,1,5,7])assert.equal(await label(p,id),original[id])
 await p.reload()
 await p.click('#settings')
 await p.click('#remap')
 await p.click('#bindDeviceKey')
 await p.click('#bindMatch')
 assert.equal(await label(p,'Mouse0'),original.Mouse0)
 await p.click('#bindDevicePad')
 assert.equal(await label(p,7),original[7])
 console.log('Per-device resets and defaults after reload passed')
}

async function sizes(p){
 const joystick=p.getByRole('slider',{name:'Joystick size'})
 const buttons=p.getByRole('slider',{name:'Action buttons size'})
 const values=()=>p.locator('.touchSizes output').allTextContents()
 const tablet={width:1194,height:834}
 await p.setViewportSize(tablet)
 await p.tap('#settings')
 assert.deepEqual(await values(),['100%','100%'])
 await joystick.fill('160')
 await buttons.fill('150')
 await shot(p,'tablet-sizes')
 await p.reload()
 await p.tap('#settings')
 assert.deepEqual(await values(),['160%','150%'])
 await p.tap('#close')
 await match(p,true)
 const session=await p.context().newCDPSession(p)
 const input=()=>p.evaluate(()=>stickInput())
 for(const [scale,button] of [[160,150],[80,80],[100,100]]){
   if(scale!==160){
     // Wait for the mobile layout to settle after the preceding orientation sweep.
     await p.waitForFunction(()=>innerWidth===1194&&innerHeight===834)
     await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
     await p.tap('#pause')
     assert.equal(await p.evaluate(()=>screenName()),'paused')
     await p.tap('#opts')
     if(scale===80){
       await joystick.fill('80')
       assert.equal(await buttons.inputValue(),'150')
       await buttons.fill('80')
     }else{
       await p.locator('#volume').fill('25')
       await p.tap('.touchSizes button')
       assert.equal(await p.inputValue('#volume'),'25')
     }
     assert.deepEqual(await values(),[scale+'%',button+'%'])
     await p.tap('#dialog .back:last-child')
     await p.tap('#continue')
   }
   const b=await p.locator('#stick').boundingBox()
   assert.equal(b.width,scale)
   assert.ok(Math.abs((await p.locator('#fire').boundingBox()).width-76*button/100)<.1)
   const finger=(type,dy)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:dy==null?[]:[
     {id:1,x:b.x+b.width/2,y:b.y+b.height*(.5-dy)}]})
   await finger('touchStart',0)
   assert.ok((await input()).every(v=>!v))
   await finger('touchMove',.3)
   await p.waitForFunction(()=>stickInput()[1]<-.8)
   assert.ok((await input())[1]<-.8&&!(await input())[2])
   await finger('touchMove',.47)
   await p.waitForFunction(()=>stickInput()[2])
   assert.deepEqual(await input(),[0,-1,true])
   await finger('touchEnd')
   assert.ok((await input()).every(v=>!v))
   const errors=[]
   for(const [width,height] of [[1194,834],[1024,768],[768,1024],[844,390],[667,375],[568,320],[390,844],[320,568]]){
     await p.setViewportSize({width,height})
     const issues=await p.evaluate(()=>{
       const controls=[...document.querySelectorAll('#touch>*')]
       const other=[...document.querySelectorAll('#pause,#kit,#health,#ammo,#map,#board,#shopPrompt')]
       const issues=[]
       for(const a of controls){
         const r=a.getBoundingClientRect()
         if(r.x<0||r.y<0||r.right>innerWidth||r.bottom>innerHeight)issues.push(a.id+' clipped')
         for(const b of [...controls,...other]){
           if(a===b)continue
           const s=b.getBoundingClientRect()
           if(r.left<s.right&&r.right>s.left&&r.top<s.bottom&&r.bottom>s.top)issues.push(a.id+' overlaps '+b.id)
         }
       }
       return issues
     })
     if(issues.length)errors.push({width,height,issues})
     if(scale===160)await shot(p,'max-'+width)
   }
   assert.deepEqual(errors,[])
   await p.setViewportSize(tablet)
 }
 await session.detach()
 await p.close()
 console.log('Touch sizes, storage, reset, in-match changes, layouts and scaled sprint passed')
}

async function phone(p){
 await p.tap('#controls')
 await shot(p,'touch-controls')
 await p.tap('#editControls')
 assert.equal(await screen(p),'bindings')
 await p.tap('#bindingsDone')
 assert.equal(await screen(p),'controls')
 await p.tap('#close')
 assert.equal(await screen(p),'home')
 await match(p,true)
 await p.tap('#aim')
 const aimed=await step(p,30)
 assert.ok(aimed.aim>.98&&aimed.rounds===30)
 await p.tap('#fire')
 const quick=await step(p,25)
 assert.ok(quick.aim>.98&&quick.rounds===29)
 // Playwright tap sends one finger at a time. Use Chromium's touch input
 // API to hold the left stick and the fire button concurrently.
 const session=await p.context().newCDPSession(p)
 const point=async(selector,id,dy=0)=>{
   const b=await p.locator(selector).boundingBox()
   return {id,x:b.x+b.width/2,y:b.y+b.height/2+dy}
 }
 const stick=await point('#stick',1,-30),fire=await point('#fire',2)
 const touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
 await touch('touchStart',[stick])
 await touch('touchStart',[stick,fire])
 const both=await step(p,32)
 assert.ok(both.aim>.98&&both.rounds<quick.rounds-1&&both.z<quick.z-.25)
 await touch('touchEnd',[])
 const idle=await step(p,30)
 assert.ok(idle.aim>.98&&idle.rounds===both.rounds)
 await p.tap('#aim')
 assert.ok((await step(p,30)).aim<.02)
 const crouch=await point('#slide',3)
 await touch('touchStart',[crouch])
 assert.ok((await step(p,30)).low>.99)
 await step(p,70)
 await touch('touchEnd',[])
 assert.ok((await step(p,35)).prone>.99)
 assert.equal(await p.textContent('#slide'),'CROUCH')
 await p.tap('#slide')
 const kneel=await step(p,60)
 assert.ok(kneel.low>.99&&kneel.prone<.01)
 assert.equal(await p.textContent('#slide'),'STAND')
 await p.tap('#slide')
 assert.ok((await step(p,60)).low<.01)
 assert.equal(await p.getAttribute('#slide','aria-pressed'),'false')
 await touch('touchStart',[crouch])
 await step(p,20)
 await touch('touchCancel',[])
 assert.ok((await step(p,75)).prone<.01,'Cancelled touch must not keep counting as a hold')
 await session.detach()
 console.log('Touch aim toggle, simultaneous movement with fire, prone hold, taps and cancellation passed')
}

;(async()=>{
 const html=await bundle()
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   await sizes(await setup(browser,html,true))
   const desktop=await setup(browser,html)
   await controls(desktop)
   await match(desktop)
   await defaults(desktop)
   await rebind(desktop)
   await desktop.close()
   await phone(await setup(browser,html,true))
 }finally{await browser.close()}
})()
