import {levels,level} from './difficulty.js'
import {kit,signatures,MELEE,GRENADE} from './kit.js'
import {factions} from './factions.js'
import {isStash,site} from './venues.js'
import {count,groups,eligible,options,GUN_ROWS,THROW_ROW} from './loadout.js'
import {money,cash,supplied} from './progression.js'
import {hint,physical,padGlyph,buttonNames} from './bindings.js'

const labels=['PRIMARY','SECONDARY','MELEE','THROWABLE']
const type=['Assault rifle','Sidearm','Pump action','Long range','Signature melee','Disorient','Explosive','Concealment','Contact stun','Ranged stun','Compact automatic','Double barrel','Single bolt','Lingering gas','Dazzle']
const padKey=id=>buttonNames[physical('match',id)]
const glyph=(key,pad)=>'<kbd><span>'+key+'</span><span data-glyph="'+pad+'">'+padGlyph(pad)+'</span></kbd>'
const $=id=>document.getElementById(id)
const mod=(n,m)=>(n%m+m)%m
function image(id){
 if(id===13||id===14){
   const mark=id===13?'gas':'flash'
   return '<i aria-hidden="true" class="kitPhoto utility '+mark+'" style="background-position:'+(id===13?'66.667%':'0%')+' 0%"></i>'
 }
 const common=id>=5&&id<=9
 const i=common?id-5:id>9?id-5:id
 return '<i aria-hidden="true" class="kitPhoto'+(common?' utility':'')+'" style="background-position:'+((i%4)*100/3)+'% '+(i>3?100:0)+'%"></i>'
}
export function fitting(dialog,draft,names,time,beep,back,advance,depart,label,supplies){
 const {pair,prefs,guest}=draft
 const [own,rival]=pair.map(i=>factions[i])
 const itemName=id=>id===null?'EMPTY':id===MELEE?signatures[pair[0]].name:id===GRENADE?'FRAG':kit[id].name.replace(' GRENADE','')
 const patch=()=>prefs.career?prefs.owned:prefs.play
 // Both gun rows list the same guns, so the second row has its own attribute.
 const tiles=groups.map((ids,row)=>'<section class="rackRow" aria-label="'+labels[row]+'">'+
   '<div class="rackTitle"><b>0'+(row+1)+'</b>'+labels[row]+'<span></span></div>'+
   '<div class="rackCards">'+ids.map(id=>'<button data-row="'+row+'" data-'+(row===1?'secondary':'item')+'="'+id+'">'+image(id)+'<span>'+itemName(id)+'</span><small></small></button>').join('')+'</div></section>').join('')
 dialog.className='loadout'
 dialog.innerHTML=`<div class="fitting" data-crew="${pair[0]}">
  <header class="rackHead"><h2>LOADOUT</h2>
    <div class="crewLine"><span style="--team:${own.color}">${own.name}</span><b>VS</b><span style="--team:${rival.color}">${rival.name}</span></div>
    <button id="botLevel" ${guest?'disabled':''}>
     ${guest?'':glyph('H','RS')}<span><small>BOTS</small><strong></strong></span><i aria-hidden="true"></i></button>
    <button id="rackBack">${glyph('ESC','B')} ${guest?'LEAVE':draft.results?'RESULTS':'FACTION'}</button>
  </header>
  <div class="rackNav">
    <div class="rackMap"><img alt="">
     <button id="prevMap" aria-label="Previous map" ${guest?'hidden':''}>${glyph('Q','LB')}‹</button>
     <div><small id="rackMode"></small><strong id="rackVenue"></strong></div>
     <button id="nextMap" aria-label="Next map" ${guest?'hidden':''}>›${glyph('E','RB')}</button>
    </div>
    <button id="phase" ${guest?'disabled':''}>${guest?'':glyph('T','Y')}<span>Night</span></button>
    <button id="mapRules" ${guest?'hidden':''}>${glyph('F','X')} Map &amp; rules</button>
    <button id="gearMode">${glyph('C','LS')} <span></span></button>
  </div>
  <div class="rackBody">
   <div class="rackChoices">${tiles}</div>
   <aside class="kitInspect">
    <div class="rackPoster">
      <div class="rackLegend"></div>
      <div id="kitHero"></div>
      <div id="itemInfo" aria-live="polite" aria-atomic="true"></div>
    </div>
    <button id="supplies">${glyph('G','View')} <span>Grenade shop</span><strong>${money(cash())}</strong></button>
    <button id="deploy">${glyph('ENTER','A')} <span>${label}</span><b>›</b></button>
   </aside>
  </div>
  <div class="rackFoot"><span>↑ ↓ Category</span><span>← → Change gear</span>
    <span>${glyph(hint('match','Digit1')+' / '+hint('match','Digit2'),padKey(3))} Swap guns</span>
    <span>${glyph(hint('match','KeyV'),'Hold '+padKey(3))} Melee</span>
    <span>${glyph(hint('match','Digit3'),padKey(5))} Hold to throw further</span>
    <span>${glyph(hint('match','Digit4'),'Hold '+padKey(15))} Next grenade</span></div>
 </div>`
 const rows=[...dialog.querySelectorAll('.rackRow')],cards=[...dialog.querySelectorAll('.rackCards button')]
 const idOf=card=>Number(card.dataset.item??card.dataset.secondary)
 function inspect(id,row){
   if(id===null){
     dialog.querySelector('.rackLegend').innerHTML='<span>'+labels[row]+'</span><b>EMPTY</b>'
     delete $('kitHero').dataset.slot
     $('kitHero').innerHTML=''
     $('itemInfo').innerHTML='<small>Career</small><strong>NO SECOND GUN</strong><span>COLLECT ONE AT BOSSMAN’S</span>'
     return
   }
   const weapon=kit[id],extra=supplied(id)
   const isLocked=!eligible(id,prefs.career)
   const status=isLocked?'BOSSMAN’S  /  '+money(weapon.price):patch()[row]===id?'EQUIPPED':'PREVIEW'
   dialog.querySelector('.rackLegend').innerHTML='<span>'+labels[row]+'</span><b>'+status+'</b>'
   if($('kitHero').dataset.slot!==String(id)){
     $('kitHero').dataset.slot=id
     $('kitHero').innerHTML=image(id)
   }
   const info=weapon.throwable?count(id)+' PER LIFE'+(extra?'   ·   +'+extra+' NEXT ROUND':''):weapon.gadget?weapon.delay+' S RECHARGE':id===MELEE?'CLOSE RANGE':weapon.capacity+' MAG   ·   '+weapon.load.toFixed(2)+' S RELOAD'
   $('itemInfo').innerHTML='<small>'+type[id]+'</small><strong>'+itemName(id)+'</strong><span>'+info+'</span>'
 }
 function refresh(){
   $('gearMode').querySelector(':scope > span').textContent=prefs.career?'Career':'Free play'
   $('gearMode').title=prefs.career?'Use only gear collected at Bossman’s':'Use any weapon for this match'
   $('gearMode').setAttribute('aria-label','Equipment access · '+$('gearMode').title)
   rows.forEach((section,n)=>{
     section.classList.toggle('emphasis',n===draft.row)
     section.querySelector('.rackTitle span').textContent=itemName(patch()[n])
   })
   for(const card of cards){
     const id=idOf(card),row=Number(card.dataset.row),locked=!eligible(id,prefs.career)
     card.setAttribute('aria-disabled',locked)
     card.setAttribute('aria-pressed',patch()[row]===id)
     card.querySelector('small').textContent=locked?money(kit[id].price):row===THROW_ROW?'×'+count(id)+(supplied(id)?' +'+supplied(id):''):''
     card.title=locked?'Collect at Bossman’s':type[id]
   }
   inspect(patch()[draft.row],draft.row)
 }
 function location(){
   const {map,defend}=draft
   const lighting=guest?guest.time:time.times[site(map)]
   $('rackVenue').textContent=names[map]
   $('rackMode').textContent=isStash(map)?'STASH RUN   /   '+(defend?'DEFEND':'RAID'):'TEAM DEATHMATCH'
   $('phase').querySelector(':scope > span').textContent=lighting
   $('phase').dataset.phase=lighting
   $('phase').title=lighting==='random'?'Roll daylight, evening or night once at the start':'Switch to a random time of day'
   const source=lighting==='day'?'':'-'+(lighting==='random'?'night':lighting)
   dialog.querySelector('.rackMap img').src=$('stop'+site(map)+source).src
 }
 function pick(id,row){
   if(!eligible(id,prefs.career)){inspect(id,row);return}
   const gear=patch()
   draft.row=row
   // One of each gun. Choosing the other slot's gun trades the pair.
   if(row<GUN_ROWS&&gear[1-row]===id){
     if(gear[row]===null){refresh();return}
     gear[1-row]=gear[row]
   }
   gear[row]=id
   beep();refresh()
 }
 function shift(delta){
   draft.map=mod(draft.map+delta,names.length)
   beep();location()
 }
 for(const card of cards){
   const id=idOf(card),row=Number(card.dataset.row)
   card.onclick=()=>pick(id,row)
   card.onpointerenter=e=>{if(e.pointerType==='mouse')inspect(id,row)}
   card.onpointerleave=()=>inspect(patch()[draft.row],draft.row)
   card.onfocus=()=>inspect(id,row)
 }
 function difficulty(){
   const n=level(guest?guest.rules.bots:draft.rules.bots),btn=$('botLevel')
   btn.setAttribute('aria-label','Bot difficulty · '+levels[n]+(guest?' · Set by host':' · Change'))
   btn.title=guest?'Set by the host':'Change bot difficulty'
   btn.querySelector('strong').textContent=levels[n]
   btn.style.setProperty('--rank',(n+1)*25+'%')
 }
 difficulty()
 $('botLevel').onclick=()=>{
   if(guest)return
   draft.rules.bots=(level(draft.rules.bots)+1)%levels.length
   difficulty();beep()
 }
 $('prevMap').onclick=()=>shift(-1)
 $('nextMap').onclick=()=>shift(1)
 $('phase').onclick=()=>{
   const place=site(draft.map),mode=time.times[place]
   time.choose(place,mode==='random'?'night':'random')
   location();beep()
 }
 $('gearMode').onclick=()=>{prefs.career=!prefs.career;refresh();beep()}
 $('rackBack').onclick=back
 $('mapRules').onclick=advance
 $('deploy').onclick=depart
 $('supplies').onclick=supplies
 refresh();location()
 dialog.scrollTop=0
 return (dir,hit)=>{
   if(hit(1))return back()
   if(hit(0)||hit(9))return depart()
   if(hit(10))return $('gearMode').click()
   if(hit(8))return supplies()
   if(!guest){
     if(hit(11))return $('botLevel').click()
     if(hit(2))return advance()
     if(hit(3))return $('phase').click()
     if(hit(4)||hit(5))return shift(hit(4)?-1:1)
   }
   if(dir==='ArrowUp'||dir==='ArrowDown'){
     draft.row=mod(draft.row+(dir==='ArrowUp'?-1:1),groups.length)
     refresh();beep()
   }
   if(dir==='ArrowLeft'||dir==='ArrowRight'){
     const {row}=draft,gear=patch()
     const ids=options(row,prefs.career).filter(id=>row>=GUN_ROWS||id!==gear[1-row])
     const index=ids.indexOf(gear[row])
     if(ids.length)pick(ids[mod(index+(dir==='ArrowLeft'?-1:1),ids.length)],row)
   }
 }
}
