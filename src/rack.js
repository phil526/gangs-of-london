import {levels,level} from './difficulty.js'
import {kit,signatures,MELEE,GRENADE} from './kit.js'
import {image} from './kit-photo.js'
import {careerXP,progress,required,showXP} from './ranks.js'
import {crewCall,crewOptions,calls} from './support.js'
import {factions} from './factions.js'
import {isStash,isSolo,site} from './venues.js'
import {isTurf} from './turf.js'
import {count,family,groups,eligible,options,GUN_ROWS,THROW_ROW,STREAK_ROW} from './loadout.js'
import {money,cash,supplied} from './progression.js'
import {parts,partsOf,partOpen,needed,knockouts,fittedBits,togglePart,cycleParts} from './attachments.js'
import {perks,handling} from './perks.js'
import {hint,physical,padGlyph,buttonNames} from './bindings.js'

const labels=['PRIMARY','SECONDARY','MELEE','THROWABLE']
const type=['Assault rifle','Sidearm','Lever action','Long range','Signature melee','Disorient','Explosive','Concealment','Contact stun','Ranged stun','Compact automatic','Double barrel','Single bolt','Lingering gas','Dazzle','Compact automatic','One in each hand']
const padKey=id=>buttonNames[physical('match',id)]
const glyph=(key,pad)=>'<kbd><span>'+key+'</span><span data-glyph="'+pad+'">'+padGlyph(pad)+'</span></kbd>'
const $=id=>document.getElementById(id)
const mod=(n,m)=>(n%m+m)%m
const callText={0:'A police helicopter tracks and dazzles rivals for 15 s.',1:'Two bulldogs hunt rivals for 15 s.',6:'Two riders hunt rivals for 10 s. The bike has 450 HP.',8:'Jams the rival map for 6 s and rings their phones for 10.',
 10:'Copies a rival’s look for 20 s. Fight, carry or recover the stash.',11:'Four officers hold a shield line ahead of you for 10 s.',
 12:'Flies to a rival and drops one frag from your bag.',13:'Flies to a rival and drops one flash from your bag.',14:'Flies to a rival and drops one smoke from your bag.',
 15:'A car drives through and shoots at rivals for 9 s. It has 600 HP.',16:'Amps that spoil the aim of rivals within 9 m, for 14 s.',17:'Three riders each rob rivals of a grenade for 10 s.',
 18:'The lights go out for 10 s. Your side sees rivals outlined.',19:'A caravan blocks the way ahead for 20 s. It stops bullets.',20:'Each bass drop shows rivals within 16 m through walls, for 14 s.',
 21:'A hitman hunts the rival with the most kills for 20 s.',22:'Your side heals and restocks at a hatch nearby for 15 s.',23:'Rival maps show fake dots and their calls take 3 s longer, for 12 s.',
 24:'Two shield officers walk forward for 14 s. Move up behind them.',25:'Marks the top rival for 20 s. Taking them down pays £150. So does surviving.'}
const callIcon={0:'M4 8h30M19 8v5M8 14h17q9 0 11 8-4 5-14 5H13Q7 27 7 20H0M26 14v7h9M12 32h18',1:'M4 12l6-5 4 5h13l7 6-3 5h-5v7M12 21v9M22 22v8M14 12l-1 9 9 2',6:'M8 30a6 6 0 1 0 .1 0M32 30a6 6 0 1 0 .1 0M8 24l7-10h9l8 10M15 14l6 10h-9M24 14l3-5h5',8:'M12 3h16v32H12ZM18 31h4M5 12q-3 7 0 14M35 12q3 7 0 14',
 10:'M10 16q0-12 10-12t10 12v3q0 9-10 11-10-2-10-11ZM9 15h22v6H9ZM14 18h4M22 18h4M5 35q3-6 10-7M35 35q-3-6-10-7',11:'M9 5h22v20q-3 7-11 9-8-2-11-9ZM9 14h22M9 20h22M14 17h12'}
Object.assign(callIcon,{15:'M3 25v-7l8-2 6-7h12l5 7 4 2v7ZM11 16h23M22 9v7M8 25a4 4 0 1 0 .1 0M30 25a4 4 0 1 0 .1 0',16:'M6 4h28v32H6ZM20 7a4 4 0 1 0 .1 0M20 18a7 7 0 1 0 .1 0M20 23a2 2 0 1 0 .1 0',
 17:'M8 27a5 5 0 1 0 .1 0M32 27a5 5 0 1 0 .1 0M8 32l8-13h9l7 13M16 19l5 13M25 19l3-6h5M2 12h9M4 17h6',18:'M14 27q-6-5-6-12a12 12 0 0 1 24 0q0 7-6 12v4H14ZM15 35h10M5 5 35 35',
 19:'M4 10q0-3 3-3h22q7 0 7 9v11H4ZM9 12h9v7H9ZM23 12h8v7h-8ZM13 27a3 3 0 1 0 .1 0M20 27a3 3 0 1 0 .1 0M36 27h4',20:'M2 26v-7l7-2 5-6h10l5 6 5 2v7ZM9 26a4 4 0 1 0 .1 0M27 26a4 4 0 1 0 .1 0M33 6q4 4 0 9M37 3q6 7 0 15',
 21:'M12 13q0-9 8-9t8 9l-2 6H14ZM10 13h20M14 19l-8 5v13h28V24l-8-5M20 19v18M16 14h3M21 14h3',22:'M5 36V8h30v28M5 14h30M5 11h30M20 19v12M14 25h12',
 23:'M5 7h30v20H5ZM2 32h36M12 13l5 4-5 4M20 21h8',24:'M4 7h13v20q-2 5-6.5 7Q6 32 4 27ZM23 7h13v20q-2 5-6.5 7-4.500-2-6.500-7ZM7 15h7M26 15h7',25:'M20 3a17 17 0 1 0 .1 0M26 12q-9-5-9 3v13M13 21h9M13 28h13'})
const droneIcon='M14 14h12v8H14ZM14 14 7 9M26 14l7-5M14 22l-7 5M26 22l7 5M2 9h10M28 9h10M2 27h10M28 27h10'
for(const k of [12,13,14])callIcon[k]=droneIcon+(k===12?'M20 25v8M17 30h6':k===13?'M20 25l-3 5h6l-3 5':'M15 30q5-5 10 0M15 35q5-5 10 0')
export function fitting(dialog,draft,names,time,beep,back,advance,depart,label,supplies,practice=null){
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
    <p id="crewPerk"><b>${perks[pair[0]].name}</b><span>${perks[pair[0]].text}</span></p>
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
      <div id="gunParts" role="group" aria-label="Gun parts"></div>
    </div>
    <div id="streakRow" role="group" aria-label="Killstreak"><button id="prevCall" aria-label="Previous killstreak">‹</button>
     <svg viewBox="0 0 40 38" aria-hidden="true"><path/></svg><div><small><b>05</b> KILLSTREAK<span>5 KOs IN ONE LIFE</span></small><strong></strong><p></p></div>
     <button id="nextCall" aria-label="Next killstreak">›</button></div>
   <div class="rackExtras"><button id="supplies">${glyph('G','View')} <span>Grenade shop</span><strong>${money(cash())}</strong></button>
   <button id="practice" ${practice?'':'hidden'}>${glyph('P','LS')} <span>Practice range</span></button></div>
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
 let shownGun=null
 // The parts of whichever gun is on show, with how far off each one is.
 function showParts(id){
   const box=$('gunParts'),list=partsOf(id),bits=fittedBits(id),kos=knockouts(id)
   box.hidden=!list.length;shownGun=id
   box.innerHTML='<p><span>KOs UNLOCK PARTS  /  PICK 2</span>'+glyph('R','RT')+'</p>'+list.map(p=>{
     const open=partOpen(id,p)
     return '<button data-part="'+p+'" aria-pressed="'+!!(bits&p)+'" aria-disabled="'+!open+'" title="'+parts[p].text+(open?'':' Unlocks after '+needed(id,p)+' KOs with this gun.')+'">'+parts[p].name+'<small>'+(open?bits&p?'ON':'OFF':kos+' / '+needed(id,p))+'</small></button>'
   }).join('')
   for(const b of box.querySelectorAll('button'))b.onclick=()=>{
     if(togglePart(id,Number(b.dataset.part))){beep();inspect(id,shownRow)}
     else describe(Number(b.dataset.part))
   }
 }
 const describe=p=>{$('itemInfo').querySelector('span').textContent=parts[p].text}
 let shownRow=0
 function changeParts(){
   if(shownGun===null||!partsOf(shownGun).length)return
   if(cycleParts(shownGun)){beep();inspect(shownGun,shownRow)}
 }
 function inspect(id,row){
   shownRow=row
   const weapon=handling(id,pair[0],partsOf(id).length?fittedBits(id):0),extra=supplied(id)
   const isLocked=!eligible(id)
   const status=isLocked?lockText(id):patch()[row]===id?'EQUIPPED':'PREVIEW'
   dialog.querySelector('.rackLegend').innerHTML='<span>'+labels[row]+'</span><b>'+status+'</b>'
   if($('kitHero').dataset.slot!==String(id)){
     $('kitHero').dataset.slot=id
     $('kitHero').innerHTML=image(id,pair[0])
   }
   const info=weapon.throwable?count(id)+' PER LIFE'+(extra?'   ·   +'+extra+' NEXT ROUND':''):weapon.gadget?weapon.delay+' S RECHARGE':id===MELEE?'CLOSE RANGE':weapon.capacity+' MAG   ·   '+weapon.load.toFixed(2)+' S RELOAD'
   $('itemInfo').innerHTML='<small>'+type[id]+'</small><strong>'+itemName(id)+'</strong><span>'+info+'</span>'
   showParts(id)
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
   $('rackMode').textContent=alone?'DEATHMATCH   /   10 PLAYERS':isStash(map)?'STASH RUN   /   '+(defend?'DEFEND':'RAID'):isTurf(map,guest?guest.rules:draft.rules)?'TURF WAR':'TEAM DEATHMATCH'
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
 $('practice').onclick=()=>practice?.()
 refresh();location()
 dialog.scrollTop=0
 return (dir,hit)=>{
   if(hit(1))return back()
   if(hit(0)||hit(9))return depart()
   if(hit(8))return supplies()
   if(hit(7))return changeParts()
   if(hit(10))return practice?.()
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
