// Keep the browser's pointer capture scoped to this West End session. Touch
// players can drag the view from the scene or from the fire button itself.
export function footInput(root,s,settings,touch,fire,reload,pause,key){
 const $=id=>root.querySelector('#'+id),canvas=$('driveScene'),stick=$('walk-stick')
 const canCapture=()=>s.foot&&!s.ride&&!s.transfer?.enter&&root.dataset.mode==='drive'
 const enabled=()=>canCapture()&&!s.transfer
 let lookId=null,crouchId=null,lastX,lastY,x=0,y=0,held=false,aim=false,locked=false
 const release=()=>{
   locked=false
   if(document.pointerLockElement===canvas)document.exitPointerLock()
 }
 function clear(){
   release()
   lookId=crouchId=null;x=y=0;held=aim=false
   if(s.foot){s.foot.stanceHold.clear();s.foot.crouchPress=false}
   stick.firstElementChild.style.transform=''
   $('walk-aim').setAttribute('aria-pressed','false')
 }
 function change(){
   if(document.pointerLockElement===canvas){
     if(canCapture())locked=true
     else release()
   }else if(locked){locked=false;pause()}
 }
 document.addEventListener('pointerlockchange',change)
 function capture(){
   if(!touch&&canCapture()&&!document.pointerLockElement){
     try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
   }
 }
 function look(dx,dy){
   if(!enabled())return
   const f=s.foot,gain=settings.sensitivity*.000037*(1-f.zoom*.46)
   f.yaw+=dx*gain;f.pitch=Math.max(-1.03,Math.min(.71,f.pitch-dy*gain))
 }
 canvas.oncontextmenu=e=>e.preventDefault()
 // Mouse events fire for each button in a chord. A pointerdown alone only
 // reports the first pressed button, which would miss firing while aiming.
 canvas.onmousedown=e=>{
   if(touch||root.dataset.mode!=='drive')return
   if(enabled())capture()
   key(e,true,'Mouse'+e.button)
 }
 function releaseButton(e){
   if(!touch)key(e,false,'Mouse'+e.button)
 }
 window.addEventListener('mouseup',releaseButton)
 canvas.onmousemove=e=>{
   if(!touch&&(locked||e.buttons))look(e.movementX,e.movementY)
 }
 function swipe(el,shoot){
   el.onpointerdown=e=>{
     if(!enabled()||!touch)return
     el.setPointerCapture(e.pointerId)
     if(shoot){held=true;fire()}
     if(lookId===null){lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY}
   }
   el.onpointermove=e=>{
     if(e.pointerId!==lookId)return
     look((e.clientX-lastX)*2.45,(e.clientY-lastY)*2.45)
     lastX=e.clientX;lastY=e.clientY
   }
   el.onlostpointercapture=e=>{
     if(e.pointerId===lookId)lookId=null
     if(shoot)held=false
   }
 }
 swipe(canvas,false);swipe($('walk-fire'),true)
 $('walk-load').onclick=reload
 $('walk-aim').onclick=()=>{
   aim=!aim;$('walk-aim').setAttribute('aria-pressed',aim)
 }
 const crouch=$('walk-crouch')
 crouch.onpointerdown=e=>{
   if(!enabled()||crouchId!==null)return
   crouch.setPointerCapture(e.pointerId)
   crouchId=e.pointerId
   s.foot.crouchPress=true
 }
 crouch.onlostpointercapture=e=>{if(e.pointerId===crouchId)crouchId=null}
 const move=e=>{
   if(!stick.hasPointerCapture(e.pointerId))return
   const box=stick.getBoundingClientRect(),r=box.width/2
   const dx=e.clientX-box.left-r,dy=e.clientY-box.top-r
   const mag=Math.max(r,Math.hypot(dx,dy))
   x=dx/mag;y=dy/mag
   stick.firstElementChild.style.transform='translate('+x*r*.64+'px,'+y*r*.64+'px)'
 }
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);move(e)}
 stick.onpointermove=move
 stick.onlostpointercapture=()=>{x=y=0;stick.firstElementChild.style.transform=''}
 function controls(has,pad){
   const rate=1-.52*s.foot.zoom
   return {strafe:+has('KeyD')-has('KeyA')+x+(pad.steer||0),
     forward:+has('KeyW','ArrowUp')-has('KeyS','ArrowDown')-y-(pad.y||0),
     run:has('ShiftLeft','ShiftRight')||pad.slide||Math.hypot(x,y)>.86,
     crouch:crouchId!==null||has('KeyC')||pad.crouch,
     turn:(+has('ArrowRight')-has('ArrowLeft')+(pad.rx||0))*3.16*rate,
     tilt:-(pad.ry||0)*2.14*rate,
     fire:held||has('Space','Mouse0')||pad.gas>.16,aim:aim||has('KeyQ','Mouse2')||pad.brake>.16}
 }
 function dispose(){
   clear()
   document.removeEventListener('pointerlockchange',change)
   window.removeEventListener('mouseup',releaseButton)
 }
 return {clear,capture,controls,dispose}
}
