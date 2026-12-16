import {touchSizes} from './touch-size.js'
import {footInput} from './foot-input.js'
import {resolve,physical} from './bindings.js'
import {cityRun,clamp,newDriver,starts} from './drive-sim.js'
import {driveMarkup,drivingHUD} from './drive-hud.js'
import {drivingScene} from './drive-scene.js'
import {explore,inside,countVisits} from './night-spots.js'
import {motorSound} from './motorsound.js'
import {carSpecs} from './car-specs.js'
import {money,payDelivery,buyCar,ownsCar,cash,refreshWallet} from './progression.js'

const step=1/120
let preferred=0,wet=true
export function openDrive(settings,touch,usingPad,leave){
 const root=document.createElement('section')
 root.id='drive';root.className='full';root.innerHTML=driveMarkup
 document.body.appendChild(root)
 const $=id=>root.querySelector('#'+id),keys=new Set(),audio=motorSound(settings)
 if(touch){
   const panel=document.createElement('section')
   $('routes').after(panel)
   touchSizes(panel)
 }
 const purchase=$('garage-purchase')
 let mode='loading',view,started=false,camera=0,orbit=0,clock=0,elapsed=0,dirty=true,lastSize=''
 let model=preferred,pad={},padMode=usingPad,focus=0,held=0,blocked=0,origin=0
 const {s,tick,select,reset,vehicle,reload,fire,snatch}=cityRun((type,data)=>{
   audio.event(type)
   if(type==='chase')hud.notice('Patrol alerted',s.foot?(s.selected<0?'':'Lose the pursuit before handing over'):'Break contact for 2 seconds',1.65)
   if(type==='escape')hud.notice('All clear','Back on route')
   if(type==='lostPhone')hud.notice('Phone taken', 'Catch the red rider to snatch it back',1.8)
   if(type==='bankPhone'){
     payDelivery(data.amount)
     hud.notice('Phone banked  +'+money(data.amount),'',1.8)
   }
   if(type==='bust'){
     clear()
     hud.notice(data.onFoot?'Busted':'Pulled over','Streak lost   ·   Cash kept')
   }
   if(type==='drop'){
     payDelivery(data.amount)
     hud.notice((data.complete?'Circuit complete':'Delivered')+'  +'+money(data.amount),data.job.contact+'   /   '+data.job.crew+(data.complete?'   ·   New routes':''))
   }
 })
 const hud=drivingHUD(root,s,touch)
 const foot=footInput(root,s,settings,touch,fire,reload,pause,key)
 const screens={loading:'drive-load',garage:'garage',drive:'drive-hud',map:'roadbook'}
 function clear(){
   keys.clear();pad={};blocked=held;foot.clear()
   root.querySelectorAll('.pushed').forEach(b=>b.classList.remove('pushed'))
 }
 function change(next){
   if(mode==='closed'||purchase.open)return
   // Only Drive commits a preview. Back restores the car already on the road.
   if(mode==='garage'&&next==='map')model=preferred
   if(next==='garage'||next==='drive')refreshWallet()
   if(next==='garage')model=ownsCar(preferred)?preferred:0
   if(next==='drive'){
     if(!ownsCar(model)){
       if(mode==='garage'){hud.showCar(model,wet);return}
       model=0
     }
     if(model!==preferred)Object.assign(s.p,{speed:0,steer:0,slip:0,brake:false,roll:0,pitch:0,slide:0})
     preferred=model
   }
   clear();mode=next;root.dataset.mode=mode;dirty=true
   for(const key in screens)$(screens[key]).hidden=mode!==key
   audio.pause(mode==='map'||mode==='garage'&&started)
   focus=0
   if(mode==='map')hud.plan(padMode)
   if(mode==='garage'){
     $('drive-start').hidden=started
     hud.showCar(model,wet)
   }
   if(mode==='drive'){
     if(s.foot&&!s.transfer?.enter&&!padMode)foot.capture()
     document.activeElement?.blur()
     if(!started){
       audio.event('start');started=true
     }
     hud.draw(model,padMode)
   }
   if(padMode)focusButton()
 }
 function close(){
   if(mode==='closed')return
   mode='closed';foot.dispose();audio.dispose();view?.dispose();root.remove();leave()
 }
 function toggle(){
   if(purchase.open)finishPurchase(false)
   else if(mode==='map')change('drive')
   else if(mode==='drive')change('map')
   else if(mode==='garage'&&started)change('map')
   else close()
 }
 function rotate(){orbit+=Math.PI*.55;dirty=true}
 function nextStart(){
   if(started)return
   origin=(origin+1)%starts.length
   $('drive-origin').textContent=starts[origin].name
   Object.assign(s.p,newDriver(origin))
   select(origin?-1:0)
   orbit=0;dirty=true;audio.event('select')
   $('depart-drive').focus();focus=0
 }
 function weather(){wet=!wet;dirty=true;hud.showCar(model,wet)}
 function car(i){
   model=(i+carSpecs.length)%carSpecs.length
   hud.showCar(model,wet);dirty=true;audio.event('select')
 }
 function depart(){
   if(mode!=='garage'||purchase.open)return
   if(ownsCar(model))return change('drive')
   refreshWallet()
   hud.showCar(model,wet)
   if(!ownsCar(model)&&cash()>=carSpecs[model].price){
     hud.confirmCar(model)
     focus=0
   }
 }
 function finishPurchase(confirm){
   if(!purchase.open)return
   purchase.close()
   const bought=confirm&&buyCar(model)
   if(bought)audio.event('unlock')
   hud.showCar(model,wet,bought?carSpecs[model].name+' unlocked':confirm?'Wallet updated':'')
   focus=0
   focusButton()
 }
 function getInOrOut(){
   if(mode!=='drive'||s.transfer)return
   const action=vehicle()
   if(action==='moving')return hud.notice('Slow down',s.ride?'Stop to get off':'Stop the car to get out',1.5)
   if(action==='blocked')return hud.notice('No room',s.ride?'Move your ride and try again':s.foot?'Try the other door':'Move the car and try again',1.5)
   if(action==='far')return hud.notice('Move closer','Blue car   ·   Green bike   ·   Orange scooter',1.5)
   if(action==='mount')audio.event('mount')
   clear()
   if(s.foot&&!s.transfer?.enter&&!padMode)foot.capture()
   hud.draw(model,padMode)
 }
 function switchView(){
   camera=(camera+1)%4
   hud.notice(['Chase','Wide','Bonnet','Cockpit'][camera],'',1.2)
 }
 function interact(){
   if(mode!=='drive')return
   if(snatch()||s.ride)return
   const q=explore(s)
   if(!q)return
   const hall=inside(s.foot),n=s.visits[q.index],done=countVisits(s,hall)
   const result=[s.run?.result,'Wheel  ·  '+(1+n*5%12)*10+' points',n%2?'Lights on':'Lights off',
     'Print '+(1+n%6)+' / 6',n%2?'In motion':'Still life','Collection '+(1+n%3),
     n%2?'Lanterns lit':'Lanterns dimmed','Tea is ready','Gong struck'][q.index]
   hud.notice(result,hall.name+'   /   '+done+' of 3 discovered',1.85)
   audio.event(q.index===8?'gong':done===3&&n===1?'unlock':'select')
 }
 function pause(){if(mode==='drive')change('map')}
 function restore(){
   const surrender=s.alert
   reset()
   if(!surrender)hud.notice('Back at Piccadilly')
   change('drive')
 }
 function buttons(){
   if(purchase.open)return [$('garage-confirm'),$('garage-cancel')]
   if(mode==='garage')return [$('depart-drive'),$('drive-start'),$('weather'),$('spin'),$('drive-back')].filter(b=>!b.hidden)
   if(mode==='map')return [$('resume-drive'),...$('routes').querySelectorAll('button:enabled'),$('garage-link'),$('drive-reset'),$('drive-quit')].filter(b=>!b.disabled)
   return []
 }
 function focusButton(){
   let b=buttons()[focus]
   if(b?.disabled&&mode==='garage')b=root.querySelector('[data-car][aria-pressed=true]')
   if(!b||b===document.activeElement)return
   b.focus({preventScroll:true});b.scrollIntoView({block:'nearest'})
 }
 function controller(dir,hit,down,stick,gas,brake,y,rx,ry,pressure){
   padMode=true
   // Holding a pedal while getting out must not fire the sidearm. Block
   // only the buttons crossing modes, until each is released separately.
   held=0
   for(let i=0;i<16;i++)if(down(i))held|=1<<i
   blocked&=held
   if(mode==='drive'){
     const context=s.foot?'foot':'drive'
     const active=(id,read)=>{
       const button=physical(context,id)
       return Number.isInteger(button)&&button>=0&&!(blocked&(1<<button))?read(button):0
     }
     if(active(8,hit)||hit(9)||hit(1)){pause();return}
     if(s.transfer)return
     if(active(4,hit)){getInOrOut();return}
     if(s.foot){
       if(active(2,hit))reload()
       if(active(3,hit))interact()
       if(!s.ride&&active(11,hit))s.foot.crouchPress=true
     }else{
       if(active(3,hit))switchView()
       if(active(10,hit))audio.event('horn')
     }
     const value=pressure||(i=>i===7?gas:i===6?brake:+down(i))
     pad={steer:stick,gas:active(7,value),brake:active(6,value),y,rx,ry,slide:active(0,down),
       rear:!s.foot&&active(2,down),crouch:s.foot&&!s.ride&&active(11,down)}
     return
   }
   if(hit(1)){toggle();return}
   if(purchase.open){
     if(dir){focus=1-focus;focusButton()}
     else if(hit(0))buttons()[focus].click()
     return
   }
   if(mode==='garage'&&hit(2)){nextStart();return}
   const list=buttons()
   if(!list.length)return
   if(mode==='garage'&&(dir==='ArrowLeft'||dir==='ArrowRight'||hit(4)||hit(5))){
     car(model+((dir==='ArrowLeft'||hit(4))?-1:1));focus=0
   }else if(dir)focus=(focus+(dir==='ArrowUp'||dir==='ArrowLeft'?-1:1)+list.length)%list.length
   if(dir||hit(4)||hit(5)||!list.includes(document.activeElement))focusButton()
   if(hit(0))list[focus]?.click()
   else if(hit(9))change('drive')
 }
 function key(e,on,code=e.code){
   const k=mode==='drive'?resolve(s.foot?'foot':'drive',code):code
   if(!on){keys.delete(k);return}
   if(e.repeat){if(mode==='garage')e.preventDefault();return}
   if(k==='Escape'||k==='KeyP'){e.preventDefault();toggle();return}
   padMode=false;pad={}
   if(purchase.open){
     if(k.startsWith('Arrow')){e.preventDefault();focus=1-focus;focusButton()}
     return
   }
   if(mode==='garage'){
     if(k==='KeyL')nextStart()
     else if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();car(model+(k==='ArrowLeft'?-1:1));focus=0;focusButton()}
     else if(k==='Enter'&&!root.contains(document.activeElement)){e.preventDefault();depart()}
     return
   }
   if(k==='KeyM'||k==='Tab'&&mode==='drive'){e.preventDefault();toggle();return}
   if(mode!=='drive')return
   e.preventDefault()
   if(!k||s.transfer)return
   if(k==='KeyF'){getInOrOut();return}
   if(s.foot){
     if(k==='KeyR')reload()
     if(k==='KeyE')interact()
     if(k==='KeyC'&&!s.ride)s.foot.crouchPress=true
     if(k==='Space'||k==='Mouse0')fire()
     keys.add(k);return
   }
   if(k==='KeyR'){restore();return}
   if(k==='KeyV')switchView()
   if(k==='KeyH')audio.event('horn')
   if(k==='KeyG'&&!s.alert){change('garage');return}
   keys.add(k)
 }
 $('drive-back').onclick=toggle
 $('drive-start').onclick=nextStart
 $('depart-drive').onclick=depart
 $('garage-confirm').onclick=()=>finishPurchase(true)
 $('garage-cancel').onclick=()=>finishPurchase(false)
 purchase.addEventListener('focusin',e=>{focus=e.target===$('garage-cancel')?1:0})
 purchase.oncancel=e=>{e.preventDefault();finishPurchase(false)}
 $('garage-link').onclick=()=>change('garage')
 $('resume-drive').onclick=()=>change('drive')
 $('drive-quit').onclick=close
 $('drive-reset').onclick=restore
 $('weather').onclick=weather;$('spin').onclick=rotate
 $('drive-pause').onclick=$('mini').onclick=$('job').onclick=pause
 $('vehicle-toggle').onclick=getInOrOut
 $('spot-use').onclick=interact
 $('view-car').onclick=switchView
 $('drive-cars').onclick=e=>{
   const b=e.target.closest('[data-car]')
   if(b)car(+b.dataset.car)
 }
 $('routes').onclick=e=>{
   const b=e.target.closest('[data-route]')
   if(!b)return
   select(+b.dataset.route);change('drive')
 }
 for(const b of root.querySelectorAll('[data-drive]')){
   const k=b.dataset.drive
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(k);b.classList.add('pushed')}
   b.onlostpointercapture=()=>{keys.delete(k);b.classList.remove('pushed')}
 }
 let dragging=null
 $('garage').onpointerdown=e=>{
   if(e.target.closest('button'))return
   $('garage').setPointerCapture(e.pointerId);dragging=e.clientX
 }
 $('garage').onpointermove=e=>{
   if(dragging===null)return
   orbit+=(e.clientX-dragging)*.012;dragging=e.clientX;dirty=true
 }
 $('garage').onlostpointercapture=()=>dragging=null
 const has=(a,b)=>keys.has(a)||keys.has(b)
 function frame(dt){
   if(!view||mode==='closed'||document.hidden)return
   const size=innerWidth+'x'+innerHeight
   if(size!==lastSize){dirty=true;lastSize=size;s.portrait=innerWidth/innerHeight<.86}
   if(mode==='map'||mode==='garage'&&(view.software||!settings.flicker)&&!dirty)return
   clock+=dt;dirty=false
   if(mode==='drive'){
     const y=s.ride&&pad.y||0
     const input=s.transfer?{}:s.foot&&!s.ride?foot.controls(has,pad):{
       throttle:has('KeyW','ArrowUp')?1:Math.max(pad.gas||0,-y),reverse:has('KeyS','ArrowDown')?1:Math.max(pad.brake||0,y),
       steer:clamp(+has('KeyD','ArrowRight')-has('KeyA','ArrowLeft')+(pad.steer||0),-1,1),handbrake:keys.has('Space')||pad.slide}
     elapsed+=dt
     while(elapsed>=step){
       const walking=!!s.foot,boarding=!!s.transfer
       tick(step,input,carSpecs[model]);elapsed-=step
       if((walking&&!s.foot)||(boarding&&!s.transfer)){elapsed=0;break}
     }
     audio.update(dt,{time:s.time,x:s.focus.x,z:s.focus.z,speed:s.p.speed,slip:s.p.slip,throttle:input.throttle||0,
       foot:s.transfer?.phase<.5?null:s.foot,ride:s.ride,siren:s.siren,model,rain:wet&&!inside(s.foot)})
     hud.draw(model,padMode)
   }
   view.draw(dt,mode,model,!s.foot&&(keys.has('KeyC')||pad.rear)?4:camera,wet,clock,orbit,origin)
 }
 root.dataset.mode=mode
 setTimeout(async()=>{
   try{
     await Promise.all(['48px D','48px B','48px Han'].map(font=>document.fonts.load(font)))
     if(mode==='closed')return
     view=drivingScene($('driveScene'),s,settings)
     change('garage')
   }catch(error){
     console.error(error)
     $('drive-load').innerHTML='<p>The West End needs WebGL 2. Check hardware acceleration in your browser.</p><button>Back</button>'
     $('drive-load').querySelector('button').onclick=close
   }
 },40)
 return {frame,key,controller,pause,disconnect(){held=blocked=0;pad={};if(padMode)pause()}}
}
