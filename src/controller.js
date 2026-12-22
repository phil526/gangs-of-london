import {physical,hint,identifyPad,padName,padGlyph} from './bindings.js'
// Standard Gamepad API layout (Xbox One / Series over USB or Bluetooth).
import {changeView,switchSide,thirdPerson,keys,supportReady,nearCounter,useHall,cycleSlot,press,skipReplay,kitAction,showControlsOnKit,beginThrow,releaseThrow,cancelThrow,cycleThrow} from './game.js'
import {toggleScores,scoresOpen,scoreboard} from './scores.js'
import {neighbour} from './network.js'
import {swapGesture,throwGesture} from './loadout.js'
import {padMotor,stopShake} from './pad-feel.js'
const swap=swapGesture(),side=throwGesture()
// A throw charged on the pad is released by the pad.
let winding=false
function cancelHolds(){
 swap.cancel();side.cancel()
 if(winding)cancelThrow()
 winding=false
}

const $=id=>document.getElementById(id)
let current=-1,held=0,direction='',repeatAt=0,focused=null,lastScreen='',sprinting=false,centreMenu=false
export let padActive=false
const analog={x:0,y:0,rx:0,ry:0,sprint:false,fire:false,aim:false}

function revealOffer(button){
 const card=button.closest('article')
 if(card.offsetHeight<=card.parentElement.clientHeight)card.scrollIntoView({block:'nearest'})
 else button.scrollIntoView({block:'end'})
}
function focus(el){
 if(focused===el)return
 focused?.classList.remove('padFocus')
 focused=el
 if(!el)return
 el.classList.add('padFocus')
 el.focus({preventScroll:true})
 if(el.dataset.buy)revealOffer(el)
 else if($('dialog').contains(el)&&!el.classList.contains('stop'))el.scrollIntoView({block:'nearest'})
}
function mode(active){
 if(active===padActive)return
 padActive=active
 showControlsOnKit(active)
 cancelHolds()
 document.body.classList.toggle('gamepad',active)
 $('skipReplay').textContent=active?hint('match',0)+'   SKIP':'SKIP'
 $('padHelp').hidden=true
 if(!active){
   stopShake();padMotor(null)
   focus(null);lastScreen='';sprinting=centreMenu=false
   delete keys.pad
 }
}
for(const event of ['pointerdown','keydown'])window.addEventListener(event,e=>{
 if(e.isTrusted)mode(false)
},true)

function items(state){
 if(state==='home')return ['play','controls','settings','armoury','sound','screen','openWorld','multiplayer'].map($)
 if(state==='network')return [document.querySelector('.stop[aria-pressed=true]')]
 if(state==='teams')return [...document.querySelectorAll('.team')]
 const list=[...$('dialog').querySelectorAll('input:not(#roomCode,[readonly]),select,button:not(:disabled):not(#close)')].filter(el=>el.getClientRects().length)
 if(!list.length&&$('close'))list.push($('close'))
 if(state==='shop')list.sort((a,b)=>Number(a.id==='openCloset')-Number(b.id==='openCloset'))
 if(state==='over'){
   const actions=[$('again'),$('nextMatch')].filter(Boolean)
   return [...actions,...list.filter(b=>!actions.includes(b))]
 }
 return list
}
function guide(state){
 const help=$('padHelp')
 help.hidden=['playing','ending','loading','finale','drive','loadout','locker','flyover'].includes(state)
 if(help.hidden)return
 const hints=state==='network'?[['A','Apply'],['B','Loadout']]:state==='home'?[['A','Select'],['X','Open world'],['Y','Shop']]:[['A','Select'],['B','Back']]
 if(state==='round'||state==='resetDone')hints.length=1
 if(state==='report')hints.splice(0,2,['A','Continue'])
 if(state==='reset')hints.splice(0,2,['X','Hold to reset'],['B','Cancel'])
 if(state==='settings'&&$('resetAccount'))hints.push(['X','Reset progress'])
 if(state==='supplies')hints[0][1]='Buy'
 if(state==='round'||state==='over')hints.push(['LB','Shop'],['View','Grenades'])
 if(state==='home')hints.push(['View','Multiplayer'])
 if(state==='controls')hints.push(['RS','Scroll'])
 if(state==='shop'){
   hints.push(['X','Outfits'])
   const stock=$('dialog').querySelector('.stock')
   if(stock.scrollHeight>stock.clientHeight)hints.push(['RS','Scroll'])
 }
 if(state==='network'){
   if(!$('roles').hidden)hints.push(['X','Role'])
   hints.push([$('roles').hidden?'X':'Y','Time of day'])
   if(!$('modes').hidden)hints.push(['View','Mode'])
 }
 help.innerHTML='<span>'+padName+'</span>'+hints.map(([key,label])=>'<b class="pad'+key+'">'+padGlyph(key)+'</b>'+label).join('')
}
function menu(state,dir,hit,actions){
 const root=$('dialog')
 if(state==='loading')return
 if(state==='shop'&&hit(2)){$('openCloset')?.click();return}
 const list=items(state)
 if(!list.includes(focused))focus(list[0])
 if(hit(1)){
   if(state==='paused')actions.resume()
   else if(state==='over')$('quit').click()
   else if(state==='round')return
   else if(state==='report')$('reportDone').click()
   else if(state==='resetDone')$('resetDone').click()
   else if(state!=='home')actions.back()
   return
 }
 if((state==='round'||state==='over')&&hit(8)){$('supplies')?.click();return}
 if((state==='round'||state==='over')&&hit(4)){$('openShop')?.click();return}
 if(state==='paused'&&hit(9)){actions.resume();return}
 if(state==='settings'&&hit(2)&&$('resetAccount')){$('resetAccount').click();return}
 if(state==='home'&&hit(2)){$('openWorld').click();return}
 if(state==='home'&&hit(3)){$('armoury').click();return}
 if(state==='home'&&hit(8)){$('multiplayer').click();return}
 if(state==='online'&&$('roomCode')){
   if(hit(2)){$('roomErase').click();return}
   if(hit(3)){$('joinRoom').click();return}
   // Cross the four rows of the room keypad with one D-pad press per row.
   if(focused?.hasAttribute('data-letter')){
     if(dir==='ArrowUp'||dir==='ArrowDown'){
       const next=list.indexOf(focused)+(dir==='ArrowUp'?-8:8)
       focus(list[Math.max(0,Math.min(list.indexOf($('joinRoom')),next))])
       return
     }
     if(hit(0)){
       focused.click()
       if($('roomCode').value.length===8)focus($('joinRoom'))
       return
     }
   }
 }
 if(state==='network'){
   if(dir){
     const next=neighbour[dir][Number(focused.dataset.stop)]
     focus(listing(next));focused.click();guide(state)
   }
   for(const [i,id] of [[4,'fewerRounds'],[5,'moreRounds'],[6,'lowerTarget'],[7,'higherTarget'],[3,'scoring']]){
     if(hit(i))$(id).click()
   }
   if(hit(8)&&!$('modes').hidden){$('modes').querySelector('[aria-pressed=false]').click();guide(state)}
   const stash=!$('roles').hidden
   if(hit(2)&&stash)$('roles').querySelector('[aria-pressed=false]').click()
   if(hit(stash?3:2)&&!$('timeOfDay').hidden){
     const modes=[...$('timeOfDay').querySelectorAll('[data-mode]')]
     const active=modes.findIndex(el=>el.getAttribute('aria-pressed')==='true')
     modes[(active+1)%modes.length].click()
   }
   if(hit(0)||hit(9))$('depart').click()
   return
 }
 // Right stick browses all cards, including locked stock skipped by the D-pad.
 if(state==='shop'&&dir&&(focused===$('close')||dir.startsWith('Scroll'))){
   root.querySelector('.stock').scrollBy(0,dir.endsWith('Down')||dir==='ArrowRight'?115:-115)
   return
 }
 if(state==='controls'&&dir.startsWith('Scroll')){
   $('guideBody').scrollBy(0,dir==='ScrollDown'?105:-105)
   return
 }
 if(!focused)return
 const n=list.indexOf(focused)
 if(focused.tagName==='SELECT'&&(hit(0)||dir==='ArrowLeft'||dir==='ArrowRight')){
   const count=focused.options.length
   focused.selectedIndex=(focused.selectedIndex+count+(dir==='ArrowLeft'?-1:1))%count
   focused.dispatchEvent(new Event('change'))
   return
 }
 if(dir){
   const step=dir==='ArrowUp'||dir==='ArrowLeft'?-1:1
   const horizontal=dir==='ArrowLeft'||dir==='ArrowRight'
   if(horizontal&&focused.type==='range'){
     focused.value=Number(focused.value)+step*5
     focused.dispatchEvent(new Event('input'))
   }else{
     let offset=step
     if(!horizontal&&focused.parentElement.classList.contains('bindList')){
       const group=focused.parentElement
       const columns=getComputedStyle(group).gridTemplateColumns.split(' ').length
       if(list[n+step*columns]?.parentElement===group)offset*=columns
     }
     if(state==='teams'&&!horizontal){
       const columns=getComputedStyle(root.querySelector('.teams')).gridTemplateColumns.split(' ').length
       if(columns<list.length)offset*=columns
     }
     focus(list[(n+offset+list.length)%list.length])
   }
 }
 if(hit(0)){
   // Right-stick browsing can leave selection off screen. Reveal it before accepting A.
   const scroller=focused.closest('.stock,#guideBody')
   if(scroller){
     const view=scroller.getBoundingClientRect(),button=focused.getBoundingClientRect()
     if(button.top<view.top-1||button.bottom>view.bottom+1){
       if(focused.dataset.buy)revealOffer(focused)
       else focused.scrollIntoView({block:'nearest'})
       return
     }
   }
   focused.click()
   if((state==='shop'||state==='supplies')&&focused?.disabled)focus(items(state)[0])
 }
}
function listing(n){return document.querySelector('.stop[data-stop="'+n+'"]')}

// Radial dead zones preserve diagonals and allow a slow walk. A curved right
// stick response gives small adjustments near centre without slowing full turns.
function stick(axes,i,dead,curve=false){
 const x=axes?.[i]||0,y=axes?.[i+1]||0,r=Math.hypot(x,y)
 if(r<=dead)return [0,0]
 const v=(Math.min(1,r)-dead)/(1-dead),scale=v*(curve ? .32+.68*v : 1)/r
 return [x*scale,y*scale]
}
function buttonMask(pad){
 let result=0
 for(let i=0;i<16;i++){
   const b=pad.buttons?.[i]
   if(b?.pressed||b?.value>((i===6||i===7) ? .15 : .5))result|=1<<i
 }
 return result
}
function play(hit,down,actions,t){
 delete keys.pad
 if(hit(9)||hit(8)||scoresOpen()||$('hud').classList.contains('out')||hit(2)&&nearCounter())cancelHolds()
 if(hit(9)){stopShake();actions.pause();return}
 if(hit(8)){cancelThrow();toggleScores();return}
 if(scoresOpen()){
   if(hit(1))scoreboard(false)
   return
 }
 if($('hud').classList.contains('out')){
   sprinting=false
   if(hit(0))skipReplay()
   return
 }
 if(hit(2)&&useHall())return
 if(hit(2)&&nearCounter()){actions.shop();return}
 if(hit(10))sprinting=!sprinting
 if(Math.hypot(analog.x,analog.y)<.12)sprinting=false
 analog.sprint=sprinting
 analog.crouch=down(1)
 analog.aim=down(6);analog.fire=down(7)
 if(hit(7))keys.fireTap=.13
 keys.pad=analog
 if(hit(0))keys.Space=true
 if(hit(1))keys.slide=true
 if(hit(2))press()
 const tap=swap.step(t,hit(3),down(3)),dpad=side.step(t,hit(15),down(15))
 if(hit(12))keys.ping=true
 if(hit(13))changeView()
 if(hit(4)&&supportReady()){swap.cancel();keys.answer=true}
 else if(hit(5)){swap.cancel();winding=true;beginThrow()}
 else if(tap==='melee'||hit(11)){swap.cancel();kitAction(5)}
 else if(dpad==='next')cycleThrow()
 else if(dpad==='swap'&&thirdPerson()){swap.cancel();switchSide()}
 else if(tap==='swap'||dpad==='swap'||hit(4)||hit(14)){swap.cancel();cycleSlot()}
 if(winding&&!down(5)){winding=false;releaseThrow()}
}
function lost(state,actions){
 const paused=padActive&&state==='playing'
 current=-1;held=0;direction='';mode(false)
 actions.wipe?.(false)
 if(state==='drive')actions.disconnect()
 if(paused)actions.pause()
}
let prevPad=0
export function pollController(state,t,actions){
 const elapsed=Math.min(52,Math.max(0,t-prevPad));prevPad=t
 let pads
 try{pads=globalThis.TrocaderoPad?.read()??navigator.getGamepads?.()}catch{} // Embeds can block gamepad access.
 if(current>=0&&(!pads?.[current]||pads[current].connected===false)){
   lost(state,actions);return
 }
 if(!pads?.length)return
 if(current<0){
   for(let i=0;i<pads.length;i++){
     const p=pads[i]
     if(p&&p.connected!==false&&(buttonMask(p)||p.axes?.some(v=>Math.abs(v)>.35))){current=i;break}
   }
   if(current<0)return
 }
 const pad=pads[current],mask=buttonMask(pad),edges=mask&~held
 const oldName=padName
 identifyPad(pad.id)
 if(oldName!==padName){
   for(const el of document.querySelectorAll('.loadout [data-glyph]'))el.textContent=padGlyph(el.dataset.glyph)
 }
 held=mask
 const hit=i=>!!(edges&(1<<i)),down=i=>!!(mask&(1<<i))
 const [x,y]=stick(pad.axes,0,.18),[rx,ry]=stick(pad.axes,2,.15,true)
 if(document.hidden||!document.hasFocus()){cancelHolds();return}
 if(edges||x||y||rx||ry)mode(true)
 if(!padActive)return
 padMotor(pad)
 if(state==='bindings'&&actions.capture?.(edges))return
 // A room can change from code entry to the lobby, or receive a new
 // roster, without changing the menu state.
 if(lastScreen!==state||state==='online'&&!focused?.isConnected){
   // Moving while pressing Menu must not move the pause selection.
   centreMenu=lastScreen==='playing'&&Math.max(Math.abs(x),Math.abs(y))>.4
   lastScreen=state;sprinting=false;direction='';cancelHolds()
   focus(null);guide(state)
   if(!['loading','playing','ending','finale','drive','loadout','locker','flyover'].includes(state)){
     const list=items(state)
     focus(list.includes(document.activeElement)?document.activeElement:list[0])
   }
 }
 if(state==='reset'){
   actions.wipe(down(2))
   if(hit(1)){actions.wipe(false);actions.cancelWipe()}
   return
 }
 actions.wipe?.(false)
 if(state==='flyover'){
   if(hit(0)||hit(9))actions.flyover()
   return
 }
 if(state==='ending'){
   if(hit(0)||hit(1))actions.finish()
   return
 }
 if(state==='finale'){
   if(hit(0)||hit(1))actions.advance(hit(1))
   return
 }
 if(state==='playing'){
   Object.assign(analog,{x,y,rx,ry})
   const mapped=i=>physical('match',i)
   play(i=>hit(mapped(i)),i=>down(mapped(i)),actions,t)
   return
 }
 if(Math.max(Math.abs(x),Math.abs(y))<.4)centreMenu=false
 const dir=(state==='shop'||state==='controls')&&Math.abs(ry)>.35?(ry<0?'ScrollUp':'ScrollDown'):
   down(12)?'ArrowUp':down(13)?'ArrowDown':down(14)?'ArrowLeft':down(15)?'ArrowRight':
   centreMenu||Math.max(Math.abs(x),Math.abs(y))<.48?'':Math.abs(x)>Math.abs(y)?(x<0?'ArrowLeft':'ArrowRight'):(y<0?'ArrowUp':'ArrowDown')
 const move=dir&&(dir!==direction||t>=repeatAt)
 if(move)repeatAt=t+(dir===direction?150:370)
 direction=dir
 if(state==='drive'){
   const pressure=i=>Math.max(pad.buttons?.[i]?.value||0,down(i)&&!pad.buttons?.[i]?.value?1:0)
   actions.drive(move?dir:'',hit,down,x,pressure(7),pressure(6),y,rx,ry,pressure)
   return
 }
 if(state==='locker'){
   if(edges||move||Math.abs(rx)>.12)actions.locker(move?dir:'',hit,rx,elapsed)
   return
 }
 if(state==='loadout'){
   if(edges||move)actions.loadout(move?dir:'',hit)
   return
 }
 if(edges||move)menu(state,move?dir:'',hit,actions)
}
