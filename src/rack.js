import {levels,level} from './difficulty.js'
import {kit,signatures,MELEE,GRENADE} from './kit.js'
import {image} from './kit-photo.js'
import {careerXP,progress,required,showXP} from './ranks.js'
import {crewCall,crewOptions,calls} from './support.js'
import {factions} from './factions.js'
import {isStash,isSolo,site} from './venues.js'
import {count,family,groups,eligible,options,GUN_ROWS,THROW_ROW,STREAK_ROW} from './loadout.js'
import {money,cash,supplied} from './progression.js'
import {hint,physical,padGlyph,buttonNames} from './bindings.js'

const labels=['PRIMARY','SECONDARY','MELEE','THROWABLE']
const type=['Assault rifle','Sidearm','Lever action','Long range','Signature melee','Disorient','Explosive','Concealment','Contact stun','Ranged stun','Compact automatic','Double barrel','Single bolt','Lingering gas','Dazzle','Compact automatic','One in each hand']
const padKey=id=>buttonNames[physical('match',id)]
const glyph=(key,pad)=>'<kbd><span>'+key+'</span><span data-glyph="'+pad+'">'+padGlyph(pad)+'</span></kbd>'
const $=id=>document.getElementById(id)
const mod=(n,m)=>(n%m+m)%m
const callText={0:'A police helicopter tracks and dazzles rivals for 15 s.',1:'Two bulldogs hunt rivals for 15 s.',6:'Two riders hunt rivals for 10 s. The bike has 450 HP.',8:'Jams the rival map for 6 s and rings their phones for 10.',
 10:'Copies a rival’s look for 20 s. Fight, carry or recover the stash.',11:'Four officers hold a shield line ahead of you for 10 s.',
 12:'Flies to a rival and drops one frag from your bag.',13:'Flies to a rival and drops one flash from your bag.',14:'Flies to a rival and drops one smoke from your bag.'}
const callIcon={0:'M4 8h30M19 8v5M8 14h17q9 0 11 8-4 5-14 5H13Q7 27 7 20H0M26 14v7h9M12 32h18',1:'M4 12l6-5 4 5h13l7 6-3 5h-5v7M12 21v9M22 22v8M14 12l-1 9 9 2',6:'M8 30a6 6 0 1 0 .1 0M32 30a6 6 0 1 0 .1 0M8 24l7-10h9l8 10M15 14l6 10h-9M24 14l3-5h5',8:'M12 3h16v32H12ZM18 31h4M5 12q-3 7 0 14M35 12q3 7 0 14',
 10:'M10 16q0-12 10-12t10 12v3q0 9-10 11-10-2-10-11ZM9 15h22v6H9ZM14 18h4M22 18h4M5 35q3-6 10-7M35 35q-3-6-10-7',11:'M9 5h22v20q-3 7-11 9-8-2-11-9ZM9 14h22M9 20h22M14 17h12'}
const droneIcon='M14 14h12v8H14ZM14 14 7 9M26 14l7-5M14 22l-7 5M26 22l7 5M2 9h10M28 9h10M2 27h10M28 27h10'
for(const k of [12,13,14])callIcon[k]=droneIcon+(k===12?'M20 25v8M17 30h6':k===13?'M20 25l-3 5h6l-3 5':'M15 30q5-5 10 0M15 35q5-5 10 0')
export function fitting(dialog,draft,names,time,beep,back,advance,depart,label,supplies){
 const {pair,prefs,guest}=draft
 const [own,rival]=pair.map(i=>factions[i])
 const itemName=id=>id===MELEE?signatures[pair[0]].name:id===GRENADE?'FRAG':kit[id].name.replace(' GRENADE','')
 const patch=()=>prefs.kit
 const xp=careerXP(),rank=progress(xp)
 // Both gun rows list the same guns, so the second row has its own attribute.
 const tiles=groups.map((ids,row)=>'<section class="rackRow" aria-label="'+labels[row]+'">'+
   '<div class="rackTitle"><b>0'+(row+1)+'</b>'+labels[row]+'<span></span></div>'+
   '<div class="rackCards">'+ids.map(id=>'<button data-row="'+row+'" data-'+(row===1?'secondary':'item')+'="'+id+'">'+image(id,pair[0])+'<span>'+itemName(id)+'</span><small></small></button>').join('')+'</div></section>').join('')
 dialog.className='loadout'
 dialog.innerHTML=`<div class="fitting" data-crew="${pair[0]}">
  <header class="rackHead"><h2>LOADOUT</h2>
    <div class="crewLine"><span style="--team:${own.color}">${own.name}</span><b>VS</b><span id="rackRival" style="--team:${rival.color}">${rival.name}</span></div>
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
    <div id="rankChip"><small>LEVEL</small><strong>${rank.level}</strong><span><i style="width:${100*rank.fraction}%"></i></span><b>${showXP(xp)} XP</b></div>
  </div>
  <div class="rackBody">
   <div class="rackChoices">${tiles}</div>
   <aside class="kitInspect">
    <div class="rackPoster">
      <div class="rackLegend"></div>
      <div id="kitHero"></div>
      <div id="itemInfo" aria-live="polite" aria-atomic="true"></div>
    </div>
    <div id="streakRow" role="group" aria-label="Killstreak"><button id="prevCall" aria-label="Previous killstreak">‹</button>
     <svg viewBox="0 0 40 38" aria-hidden="true"><path/></svg><div><small><b>05</b> KILLSTREAK<span>5 KOs IN ONE LIFE</span></small><strong></strong><p></p></div>
     <button id="nextCall" aria-label="Next killstreak">›</button></div>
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
 const lockText=id=>required(id)===null?'BOSSMAN’S  /  '+money(kit[id].price):'UNLOCKS AT LEVEL '+required(id)
 function streak(){
   const off=prefs.quiet.includes(pair[0]),box=$('streakRow'),call=crewCall(pair[0],prefs.calls?.[pair[0]]),{item}=calls[call.kind]
   box.classList.toggle('emphasis',draft.row===STREAK_ROW)
   box.querySelector('strong').textContent=off?'NONE':call.name
   box.querySelector('p').textContent=off?'Play without a killstreak call.':item!==undefined&&!eligible(item)?'Needs the '+itemName(item).toLowerCase()+' grenade, unlocked at level '+required(item)+'.':callText[call.kind]
   box.querySelector('path').setAttribute('d',off?'M8 8 32 32M32 8 8 32':callIcon[call.kind])
 }
 // Round the crew's own calls, then None.
 function changeCall(delta=1){
   const crew=pair[0],ids=crewOptions(crew),at=prefs.quiet.indexOf(crew)
   const next=mod((at>=0?ids.length:ids.indexOf(crewCall(crew,prefs.calls?.[crew]).kind))+delta,ids.length+1)
   if(at>=0)prefs.quiet.splice(at,1)
   if(next===ids.length)prefs.quiet.push(crew)
   else prefs.calls={...prefs.calls,[crew]:ids[next]}
   draft.row=STREAK_ROW;beep();refresh()
 }
 function inspect(id,row){
   const weapon=kit[id],extra=supplied(id)
   const isLocked=!eligible(id)
   const status=isLocked?lockText(id):patch()[row]===id?'EQUIPPED':'PREVIEW'
   dialog.querySelector('.rackLegend').innerHTML='<span>'+labels[row]+'</span><b>'+status+'</b>'
   if($('kitHero').dataset.slot!==String(id)){
     $('kitHero').dataset.slot=id
     $('kitHero').innerHTML=image(id,pair[0])
   }
   const info=weapon.throwable?count(id)+' PER LIFE'+(extra?'   ·   +'+extra+' NEXT ROUND':''):weapon.gadget?weapon.delay+' S RECHARGE':id===MELEE?'CLOSE RANGE':weapon.capacity+' MAG   ·   '+weapon.load.toFixed(2)+' S RELOAD'
   $('itemInfo').innerHTML='<small>'+type[id]+'</small><strong>'+itemName(id)+'</strong><span>'+info+'</span>'
 }
 function refresh(){
   streak()
   rows.forEach((section,n)=>{
     section.classList.toggle('emphasis',n===draft.row)
     section.querySelector('.rackTitle span').textContent=itemName(patch()[n])
   })
   for(const card of cards){
     const id=idOf(card),row=Number(card.dataset.row),locked=!eligible(id)
     card.setAttribute('aria-disabled',locked)
     card.setAttribute('aria-pressed',patch()[row]===id)
     card.querySelector('small').textContent=locked?required(id)===null?money(kit[id].price):'LV '+required(id):row===THROW_ROW?'×'+count(id)+(supplied(id)?' +'+supplied(id):''):''
     card.title=locked?required(id)===null?'Collect at Bossman’s':'Unlocks at level '+required(id):type[id]
   }
   const row=Math.min(draft.row,THROW_ROW)
   inspect(patch()[row],row)
 }
 function location(){
   const {map,defend}=draft
   const lighting=guest?guest.time:time.times[site(map)]
   $('rackVenue').textContent=names[map]
   const alone=isSolo(map)
   $('rackRival').textContent=alone?'EVERYONE':rival.name;$('rackRival').style.setProperty('--team',alone?'#ffb36b':rival.color)
   $('rackMode').textContent=alone?'DEATHMATCH   /   10 PLAYERS':isStash(map)?'STASH RUN   /   '+(defend?'DEFEND':'RAID'):'TEAM DEATHMATCH'
   $('phase').querySelector(':scope > span').textContent=lighting
   $('phase').dataset.phase=lighting
   $('phase').title=lighting==='random'?'Roll daylight, evening or night once at the start':'Switch to a random time of day'
   const source=lighting==='day'?'':'-'+(lighting==='random'?'night':lighting)
   dialog.querySelector('.rackMap img').src=$('stop'+site(map)+source).src
 }
 function pick(id,row){
   if(!eligible(id)){inspect(id,row);return}
   const gear=patch()
   draft.row=row
   // One of each gun. Choosing the other slot's gun trades the pair.
   if(row<GUN_ROWS&&family(gear[1-row])===family(id))gear[1-row]=gear[row]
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
   card.onpointerleave=()=>{const row=Math.min(draft.row,THROW_ROW);inspect(patch()[row],row)}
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
 $('prevCall').onclick=()=>changeCall(-1);$('nextCall').onclick=()=>changeCall(1)
 $('rackBack').onclick=back
 $('mapRules').onclick=advance
 $('deploy').onclick=depart
 $('supplies').onclick=supplies
 refresh();location()
 dialog.scrollTop=0
 return (dir,hit)=>{
   if(hit(1))return back()
   if(hit(0)||hit(9))return depart()
   if(hit(8))return supplies()
   if(!guest){
     if(hit(11))return $('botLevel').click()
     if(hit(2))return advance()
     if(hit(3))return $('phase').click()
     if(hit(4)||hit(5))return shift(hit(4)?-1:1)
   }
   if(dir==='ArrowUp'||dir==='ArrowDown'){
     draft.row=mod(draft.row+(dir==='ArrowUp'?-1:1),STREAK_ROW+1)
     refresh();beep()
   }
   if(dir==='ArrowLeft'||dir==='ArrowRight'){
     if(draft.row===STREAK_ROW)return changeCall(dir==='ArrowLeft'?-1:1)
     const {row}=draft,gear=patch()
     const ids=options(row).filter(id=>row>=GUN_ROWS||family(id)!==family(gear[1-row]))
     const index=ids.indexOf(gear[row])
     if(ids.length)pick(ids[mod(index+(dir==='ArrowLeft'?-1:1),ids.length)],row)
   }
 }
}
