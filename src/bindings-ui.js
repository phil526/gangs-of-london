import {entries,label,assign,reset} from './bindings.js'

const $=id=>document.getElementById(id)
const modes={match:'Match',drive:'Driving',foot:'On foot'}
const devices={key:'Keyboard & mouse',pad:'Xbox'}
const keyboard='<svg viewBox="0 0 28 24" aria-hidden="true"><rect x="1" y="4" width="26" height="16" rx="2"/><path d="M6 9h.2m5 0h.2m5 0h.2m5 0h.2M6 12h.2m5 0h.2m5 0h.2m5 0h.2M9 16h10"/></svg>'
const xbox='<svg viewBox="0 0 28 24" aria-hidden="true"><path d="M6 5Q14 4 22 5Q25 5 27 17C27 21 24 21 22 19L19 16H9L6 19C4 21 1 21 1 17Q3 5 6 5ZM6 10h5M8.5 7.5v5M18 11h.1M21 9h.1"/></svg>'

export function bindingPanel({panel,done,padActive}){
 panel('bindings','REMAP <span>CONTROLS</span>',`
   <div class="bindDevices" role="group" aria-label="Input device">
     <button id="bindDeviceKey">${keyboard}Keyboard &amp; mouse</button>
     <button id="bindDevicePad">${xbox}Xbox</button>
   </div>
   <div class="bindModes" role="group" aria-label="Game mode">
     <button id="bindMatch">Match</button>
     <button id="bindDrive">Driving</button>
     <button id="bindFoot">On foot</button>
   </div>
   <div class="bindPrompt">
     <div id="bindingStatus" role="status"></div>
     <button id="cancelBinding" hidden>CANCEL</button>
   </div>
   <div id="bindingRows"></div>
   <div class="bindFooter">
     <button id="resetBindings"></button>
     <button id="bindingsDone" class="cta">DONE</button>
   </div>`,false)
 const dialog=$('dialog'),rows=$('bindingRows'),status=$('bindingStatus')
 const tabs={match:$('bindMatch'),drive:$('bindDrive'),foot:$('bindFoot')}
 const inputs={key:$('bindDeviceKey'),pad:$('bindDevicePad')}
 let mode='match',device=padActive?'pad':'key',pending=null
 dialog.className='bindings'
 function message(text,state=''){
   status.textContent=text
   status.dataset.state=state
 }
 function report(text,saved){
   message(text+(saved?' · Saved':' · This session only. Browser storage unavailable.'),saved?'saved':'error')
 }
 // Keep each row in place when rebinding so that scroll position and controller
 // focus survive a swap. Rebuild the list only on a device or mode change.
 function refresh(){
   dialog.classList.toggle('listening',!!pending)
   $('cancelBinding').hidden=!pending
   entries(mode,device).forEach((entry,i)=>{
     let row=rows.children[i]
     if(!row){
       row=document.createElement('button')
       row.dataset.bind=entry.id
       row.innerHTML='<span></span><kbd></kbd>'
       row.firstChild.textContent=entry.label
       rows.appendChild(row)
     }
     const selected=entry.id===pending?.id
     row.classList.toggle('custom',entry.id!==entry.value)
     row.setAttribute('aria-pressed',selected)
     row.lastChild.textContent=selected?'…':label(entry.value)
     row.title='Default · '+label(entry.id)
     row.onclick=()=>{
       if(pending)return
       pending=entry
       refresh()
       const prompt=device==='pad'?'Press an Xbox button. Menu cancels.':
         entry.id.startsWith('Wheel')?'Scroll or press a key or mouse button. Esc cancels.':'Press a key or mouse button. Esc cancels.'
       message(entry.label+' · '+prompt,'waiting')
     }
   })
 }
 function select(nextMode,nextDevice){
   if(pending)return
   mode=nextMode;device=nextDevice
   for(const key in tabs)tabs[key].setAttribute('aria-pressed',key===mode)
   for(const key in inputs)inputs[key].setAttribute('aria-pressed',key===device)
   $('resetBindings').textContent='RESET '+modes[mode].toUpperCase()+(device==='pad'?' BUTTONS':' KEYS')
   $('resetBindings').title='Restore '+devices[device]+' defaults for '+modes[mode]
   rows.replaceChildren()
   refresh()
   rows.scrollTop=0
   message('Choose an action to change its control. Controls already in use swap automatically.')
 }
 function cancel(){
   if(!pending){done();return}
   pending=null
   refresh()
   message('Change cancelled. Choose an action to try again.')
 }
 function capture(source,value){
   if(!pending)return false
   if(source==='key'&&value==='Escape'){cancel();return true}
   if(source!==device)return true
   const {id,label:action,value:before}=pending
   const result=assign(mode,device,id,value)
   if(result.error){
     message(result.error,'error')
     return true
   }
   pending=null
   refresh()
   const change=result.swapped?' · Swapped with '+result.swapped+' → '+label(before):''
   report(action+' → '+label(value)+change,result.saved)
   return true
 }
 for(const key in tabs)tabs[key].onclick=()=>select(key,device)
 for(const key in inputs)inputs[key].onclick=()=>select(mode,key)
 $('cancelBinding').onclick=cancel
 $('bindingsDone').onclick=()=>{if(!pending)done()}
 $('resetBindings').onclick=()=>{
   if(pending)return
   const saved=reset(mode,device)
   refresh()
   report(modes[mode]+' · '+devices[device]+' defaults restored',saved)
 }
 select(mode,device)
 inputs[device].focus({preventScroll:true})
 return {capture,cancel,waiting:()=>!!pending}
}
