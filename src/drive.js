import {footInput} from './foot-input.js'
import {cityRun,clamp,newDriver,starts} from './drive-sim.js'
import {driveMarkup,drivingHUD} from './drive-hud.js'
import {drivingScene} from './drive-scene.js'
import {motorSound} from './motorsound.js'
import {carSpecs} from './motorcars.js'
import {money,payDelivery} from './progression.js'

const step=1/120
let preferred=0,wet=true
export function openDrive(settings,touch,usingPad,leave){
 const root=document.createElement('section')
 root.id='drive';root.className='full';root.innerHTML=driveMarkup
 document.body.appendChild(root)
 const $=id=>root.querySelector('#'+id),keys=new Set(),audio=motorSound(settings)
 let mode='loading',view,started=false,camera=0,orbit=0,clock=0,elapsed=0,dirty=true,lastSize=''
 let model=preferred,pad={},padMode=usingPad,focus=0,waitTrigger=false,origin=0
 const {s,tick,select,reset,vehicle,reload,fire}=cityRun((type,data)=>{
   audio.event(type)
   if(type==='chase')hud.notice('Patrol alerted',s.selected<0?'':'Lose the pursuit before handing over',s.foot?1.65:2.5)
   if(type==='escape')hud.notice('All clear','Back on route')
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
 const foot=footInput(root,s,settings,touch,fire,reload,pause)
 const screens={loading:'drive-load',garage:'garage',drive:'drive-hud',map:'roadbook'}
 function clear(){
   keys.clear();pad={};foot.clear()
   root.querySelectorAll('.pushed').forEach(b=>b.classList.remove('pushed'))
 }
 function change(next){
   if(mode==='closed')return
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
   if(mode==='map')change('drive')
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
   const next=(i+carSpecs.length)%carSpecs.length
   if(model!==next)Object.assign(s.p,{speed:0,steer:0,slip:0,brake:false,roll:0,pitch:0,slide:0})
   preferred=model=next
   hud.showCar(model,wet);dirty=true;audio.event('select')
 }
 function getInOrOut(){
   if(mode!=='drive'||s.transfer)return
   const action=vehicle()
   if(action==='moving')return hud.notice('Slow down','Stop the car to get out',1.5)
   if(action==='blocked')return hud.notice('No room',s.foot?'Try the other door':'Move the car and try again',1.5)
   if(action==='far')return hud.notice('Car out of reach','Follow the blue marker',1.5)
   clear();waitTrigger=true
   if(s.foot&&!s.transfer?.enter&&!padMode)foot.capture()
   hud.draw(model,padMode)
 }
 function switchView(){
   camera=(camera+1)%4
   hud.notice(['Chase','Wide','Bonnet','Cockpit'][camera],'',1.2)
 }
 function pause(){if(mode==='drive')change('map')}
 function restore(){
   const surrender=s.alert
   reset()
   if(!surrender)hud.notice('Back at Piccadilly')
   change('drive')
 }
 function buttons(){
   if(mode==='garage')return [$('depart-drive'),$('drive-start'),$('weather'),$('spin'),$('drive-back')].filter(b=>!b.hidden)
   if(mode==='map')return [$('resume-drive'),...$('routes').querySelectorAll('button:enabled'),$('garage-link'),$('drive-reset'),$('drive-quit')].filter(b=>!b.disabled)
   return []
 }
 function focusButton(){
   const b=buttons()[focus]
   if(!b)return
   b.focus({preventScroll:true});b.scrollIntoView({block:'nearest'})
 }
 function controller(dir,hit,down,stick,gas,brake,y,rx,ry){
   padMode=true
   if(mode==='drive'){
     if(hit(8)||hit(9)||hit(1)){pause();return}
     if(s.transfer)return
     if(hit(4)){getInOrOut();return}
     if(gas<.15&&brake<.15)waitTrigger=false
     if(s.foot){
       if(hit(2))reload()
     }else{
       if(hit(3))switchView()
       if(hit(10))audio.event('horn')
     }
     pad={steer:stick,gas:waitTrigger?0:gas,brake:waitTrigger?0:brake,y,rx,ry,slide:down(0),rear:!s.foot&&down(2)}
     return
   }
   if(hit(1)){toggle();return}
   if(mode==='garage'&&hit(2)){nextStart();return}
   const list=buttons()
   if(!list.length)return
   if(mode==='garage'&&(dir==='ArrowLeft'||dir==='ArrowRight'||hit(4)||hit(5))){
     car(model+((dir==='ArrowLeft'||hit(4))?-1:1));focus=0
   }else if(dir)focus=(focus+(dir==='ArrowUp'||dir==='ArrowLeft'?-1:1)+list.length)%list.length
   if(dir||!list.includes(document.activeElement))focusButton()
   if(hit(0))list[focus]?.click()
   else if(hit(9))change('drive')
 }
 function key(e,on){
   const k=e.code
   if(!on){keys.delete(k);return}
   if(e.repeat)return
   if(k==='Escape'||k==='KeyP'){e.preventDefault();toggle();return}
   padMode=false;pad={}
   if(mode==='garage'){
     if(k==='KeyL')nextStart()
     else if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();car(model+(k==='ArrowLeft'?-1:1));$('depart-drive').focus()}
     else if(k==='Enter'&&!root.contains(document.activeElement)){e.preventDefault();change('drive')}
     return
   }
   if(k==='KeyM'||k==='Tab'&&mode==='drive'){e.preventDefault();toggle();return}
   if(mode!=='drive')return
   e.preventDefault()
   if(s.transfer)return
   if(k==='KeyF'){getInOrOut();return}
   if(s.foot){
     if(k==='KeyR')reload()
     if(k==='Space')fire()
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
 $('depart-drive').onclick=()=>change('drive')
 $('garage-link').onclick=()=>change('garage')
 $('resume-drive').onclick=()=>change('drive')
 $('drive-quit').onclick=close
 $('drive-reset').onclick=restore
 $('weather').onclick=weather;$('spin').onclick=rotate
 $('drive-pause').onclick=$('mini').onclick=$('job').onclick=pause
 $('vehicle-toggle').onclick=getInOrOut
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
     const input=s.transfer?{}:s.foot?foot.controls(has,pad):{throttle:has('KeyW','ArrowUp')?1:pad.gas||0,reverse:has('KeyS','ArrowDown')?1:pad.brake||0,
       steer:clamp(+has('KeyD','ArrowRight')-has('KeyA','ArrowLeft')+(pad.steer||0),-1,1),handbrake:keys.has('Space')||pad.slide}
     elapsed+=dt
     while(elapsed>=step){
       const walking=!!s.foot,boarding=!!s.transfer
       tick(step,input,carSpecs[model]);elapsed-=step
       if((walking&&!s.foot)||(boarding&&!s.transfer)){elapsed=0;break}
     }
     audio.update(dt,{time:s.time,x:s.focus.x,z:s.focus.z,speed:s.p.speed,slip:s.p.slip,throttle:input.throttle||0,foot:s.transfer?.phase<.5?null:s.foot,siren:s.siren,model,rain:wet})
     hud.draw(model,padMode)
   }
   view.draw(dt,mode,model,keys.has('KeyC')||pad.rear?4:camera,wet,clock,orbit,origin)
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
 return {frame,key,controller,pause,disconnect(){pad={};if(padMode)pause()}}
}
