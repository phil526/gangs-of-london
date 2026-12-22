import {factions,teamSize} from './factions.js'
import {defaults} from './series.js'
import {isStash,isSolo,soloGoal,site,bothModes,inMode,firstVenue} from './venues.js'
import {isTurf,turfGoal} from './turf.js'
import {bindTimeOfDay} from './time-menu.js'

// The diagram and the real buttons share an 800 × 520 coordinate system.
// Venue IDs stay in game order, independent of their location on the map.
const stops=[
 [666,225,'Crown Arcade','Take the escalators or wind up the clock inside Crown Clocks.'],
 [568,435,'Brixton High Street','Past the market stalls, step into Brixton Sound and start the turntable.'],
 [450,95,'Camden Vale Tube','Visit the vintage carriage at Lost London on the east side of the platform.'],
 [310,225,'Chinatown','Follow the dragon to the market. Find Lotus House in the east lane.'],
 [144,85,'Grahame Rise','Take the stash south past Rise Boxing Club on the concourse.','Guard South Court. Watch the doors of Rise Boxing Club.'],
 [415,312,'Trafalgar Square','Cross between the fountains to reach the sculpture at Strand Gallery.'],
 [216,312,'Hyde Park','Take the stash past the Palm House to your park gate.','Guard the gate. Watch the Palm House and the jogging path.'],
 [90,274,'Westfield Car Park','Bring the stash down from P2. Lane Eight is on P1.','Guard the P2 stash. Watch the ramps up from Lane Eight.'],
 [504,163,'Granary Square','King’s Cross · Cross the fountains and visit the loom inside Granary Works.'],
 [666,95,'Pembury Estate','Hackney · Cut across the ball court or open the shutter at Pembury Social.'],
 [299,155,'Regent Quarter','Mayfair · Work between the traffic and the arcade, or cut through the Crown & Finch.','Hold the avenue. Watch the arcade and the doors of the Crown & Finch.',
   'Take the stash down the avenue. The Crown & Finch hides a short cut.'],
 [415,225,'Soho Gardens','Climb two ramps to the roof gardens. Nightjar opens onto the terrace.','Hold the high terrace. Watch both ramps and the door of Nightjar.',
   'Bring the stash down both ramps from the terrace. Nightjar is the side way out.'],
 [700,435,'Alderwick Estate','Lambeth · Three floors of flats and balconies round one courtyard. Cut through the flats, the launderette or the north bridge.'],
 [250,28,'Brent Cross','A shopping centre after closing. Escalators climb from the clock to the gallery and the food terrace.']
]
const lines=[
 // Each path is followed by the short platform marks on the same line.
 ['#9360ae','M-10 85H217Q229 85 237 93L299 155Q307 163 319 163H541Q553 163 561 155L609 107Q621 95 635 95H815',
 'M49 85v-11m39 11v-11m106 11v-11M264 120l-8 8M364 163v-11m138 11v-11M581 135l8 8M661 95v-11m62 11v-11'],
 ['#173e9f','M-12 322H146Q158 322 166 314L247 233Q255 225 267 225H326L406 145Q414 137 426 137H557Q569 137 577 145L635 203Q645 213 657 213H703Q715 213 723 205L814 114',
 'M60 322v11m48-11v11M197 283l-8-8M366 185l-8-8M498 137v-11M597 165l8-8M752 176l8 8'],
 ['#ffcb13','M245 120H530Q552 120 552 142V290Q552 312 530 312H245Q223 312 223 290V142Q223 120 245 120Z',
 'M271 120v-10m66 10v-10M223 187h-10m10 89h-10M267 312v10m50-10v10M552 182h10m-10 89h10'],
 ['#008955','M-10 391H110Q122 391 130 383L193 320Q201 312 213 312H652Q664 312 672 304L799 177M613 312L694 393Q702 401 714 401H814',
 'M48 391v-11M156 357l8 8M281 312v-11m65 11v-11m142 11v-11M580 312v-11M701 275l8 8M657 356l8-8M758 401v-11'],
 ['#152331','M450 -10V96Q450 108 442 116L381 177Q373 185 373 197V210Q373 225 358 225H310V362Q310 374 318 382L363 427Q371 435 383 435H815M310 225H249Q237 225 229 217L152 140Q144 132 144 120V85',
 'M182 170l8-8M450 28h11M390 168l8 8M310 268h11m-11 81h-11M339 403l8-8M433 435v-11m53 11v-11M701 435v11m52-11v11'],
 ['#029dda','M355 -12L450 83V95L421 124Q415 130 415 142V279Q415 291 427 303L437 313Q448 324 462 324H516Q528 324 536 332L560 356Q568 364 568 376V435',
 'M390 23l-8 8M415 195h11m-11 70h11M568 399h11'],
 ['#e8332b','M-15 152H64Q76 152 84 160L141 217Q149 225 161 225H813M144 220L83 281Q75 289 63 289H-10',
 'M37 152v-11M110 186l8-8M179 225v11M267 225v11M366 225v11m107-11v11m43-11v11m90-11v11M752 225v11M51 289v-11']
]
const diagram=`<svg class="network" viewBox="0 0 800 520" preserveAspectRatio="none" aria-hidden="true">
 <rect width="800" height="520" fill="#f7f7f3"/>
 <path fill="#e7eaed" d="M0 0H286L62 224H0ZM800 314L594 520H800Z"/>
 <path fill="#d7eddc" d="M123 319L176 266H263L282 285V365L234 413H172L123 364Z"/>
 <path d="M-15 349H50Q65 349 76 360L143 427Q154 438 170 438H207Q222 438 233 427L260 400Q271 389 286 389H522Q537 389 548 378L577 349Q588 338 603 338H653Q668 338 679 327L709 297Q720 286 735 286H815" stroke="#94d5ed" stroke-width="17"/>
 <text class="river" x="432" y="394" fill="#24567c" font-size="14" letter-spacing="1">River Thames</text>
 ${lines.map(([color,line,ticks])=>`<path stroke="${color}" stroke-width="9" d="${line}"/><path stroke="${color}" stroke-width="5" d="${ticks}"/>`).join('')}
 <path stroke="#152331" stroke-width="9" d="M450 28H250"/>
 <g fill="#fff" stroke="#132338" stroke-width="3">
 ${[[223,225],[310,312],[415,225],[552,225],[552,312],[415,163],[223,120],[613,312],[223,257],[144,220],[391,435],[627,95],[450,137]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6"/>`).join('')}
 </g>
 <g fill="#263d64" transform="translate(749 42)"><text y="-7" font-size="16" text-anchor="middle">N</text><path d="M0 0L-9 25L0 20L9 25Z"/></g>
</svg>`
// Adjacent destinations in the diagram, ordered by venue ID.
export const neighbour={
 ArrowUp:   [9,5,13,2,13,11,3,4,2,9,13,8,0,13],
 ArrowDown: [12,1,10,5,3,1,1,6,5,0,3,5,12,10],
 ArrowLeft: [11,5,4,7,7,6,7,7,2,8,4,3,1,4],
 ArrowRight:[0,12,8,11,10,1,5,6,9,9,2,0,12,2]
}
const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'

const rounds=[1,3,5,7,9],targets=[5,10,15,20,25,30,40,50,75,100]
function stepper(less,more,count,label){
 return `<div class="stepper" role="group" aria-label="${label}"><button id="${less}" aria-label="Decrease ${label}"></button><output id="${count}"></output><button id="${more}" aria-label="Increase ${label}"></button></div>`
}
export function network(dialog,match,names,venue,defend,beep,goBack,launch,options={...defaults},lighting){
 const $=id=>dialog.querySelector('#'+id)
 const teams=match.map(i=>`<strong style="color:${factions[i].color}">${factions[i].name}</strong>`).join('<span>VS</span>')
 dialog.className='transit'
 dialog.innerHTML=`<header><div class="roundel" aria-hidden="true"><b>LONDON</b></div>
   <h2>CHOOSE YOUR STOP</h2><div class="pair">${teams}</div>
   <button id="changeCrews" aria-label="Back to loadout">${arrow} LOADOUT</button></header>
   <div class="journey"><section class="venues" aria-label="London map">
   ${diagram}
   ${stops.map(([x,y,title],i)=>`<button data-stop="${i}" class="stop${[1,3,5,6].includes(i)?' below':''}${isSolo(firstVenue(i))?' solo':isStash(i)?' stash':bothModes(i)?' both':''}" aria-label="${names[firstVenue(i)]}" style="left:${x/8}%;top:${y/5.2}%"><i></i><span>${title}</span></button>`).join('')}
   <div class="mapKey"><span>Team Deathmatch</span><span>Stash Run</span><span>Both</span><span>Free for all</span></div>
   </section>
   <section class="destination">
     <div id="view"><img alt=""><div id="eveningPreview" hidden></div><div id="nightPreview" hidden></div><h3 id="district" aria-live="polite"></h3></div>
     <div class="ticket">
       <div class="modeLine"><div id="mode" class="gold label"></div><span id="length"></span></div>
       <div id="modes"><button>DEATHMATCH</button><button>STASH RUN</button><button>TURF WAR</button></div>
      <div id="roles"><button>RAID</button><button>DEFEND</button></div>
       <p id="detail"></p>
       <div id="timeOfDay"></div>
       <div class="matchRules">
         <div><span id="roundLabel"></span>${stepper('fewerRounds','moreRounds','roundCount','rounds')}</div>
         <div id="target"><span id="goalLabel"></span>${stepper('lowerTarget','higherTarget','pointCount','score target')}</div>
       </div>
       <div id="scoreType"><span id="scoreNote"></span><button id="scoring" aria-describedby="scoreNote"></button></div>
       <button class="cta" id="depart">APPLY ${arrow}</button>
     </div>
   </section></div>`
 const buttons=[...dialog.querySelectorAll('.stop')]
 const roles=[...$('roles').children],kinds=[...$('modes').children]
 const photo=$('view').querySelector('img')
 const time=$('timeOfDay'),evening=$('eveningPreview'),night=$('nightPreview')
 const selectTime=bindTimeOfDay(time,mode=>{
   lighting.choose(site(venue),mode)
   preview()
   beep()
 })
 time.hidden=!lighting
 function preview(){
   const mode=lighting?.times[site(venue)]||'night'
   const source=suffix=>document.getElementById('stop'+site(venue)+suffix).src
   selectTime(mode)
   photo.src=source(mode==='day'||mode==='random'?'':'-'+mode)
   evening.hidden=night.hidden=mode!=='random'
   if(mode==='random'){
     evening.style.backgroundImage=`url("${source('-evening')}")`
     night.style.backgroundImage=`url("${source('-night')}")`
   }
 }
 const roundButtons=[$('fewerRounds'),$('moreRounds')],targetButtons=[$('lowerTarget'),$('higherTarget')]
 function rules(){
   const turf=isTurf(venue,options),stash=isStash(venue)||turf,alone=isSolo(venue)
   $('roundLabel').textContent=alone||options.rounds===1?'ROUNDS':'BEST OF'
   $('roundCount').textContent=alone?1:options.rounds
   $('goalLabel').textContent=turf?'HOLD THE ZONE TO '+turfGoal:stash?(defend?'STOP 3 RUNS':'DELIVER 3 BAGS'):'FIRST TO '
   $('length').textContent=alone?'NO CLOCK':'4 MIN'
   $('pointCount').textContent=stash?'':alone?soloGoal:options.target
   $('pointCount').parentElement.hidden=stash
   $('target').classList.toggle('objective',stash)
   $('scoreType').hidden=$('scoring').disabled=stash||alone
   $('scoring').textContent=options.kills?'KILLS':'POINTS'
   $('scoring').title='Switch to '+(options.kills?'points':'kills')
   $('scoreNote').textContent='One for each KO'
   for(const i of [0,1]){
     const end=i?-1:0
     roundButtons[i].disabled=alone||options.rounds===rounds.at(end)
     targetButtons[i].disabled=stash||alone||options.target===targets.at(end)
   }
   const goal=alone?'First to '+soloGoal+' KOs':stash?$('goalLabel').textContent:'First to '+options.target+' '+$('scoring').textContent.toLowerCase()
   $('depart').setAttribute('aria-description',names[venue]+' · '+$('mode').textContent+' · Best of '+(alone?1:options.rounds)+' · '+goal+(alone?' · No time limit':' · 4 minutes per round'))
 }
 function bind(buttons,values,key){
   buttons.forEach((button,i)=>{
     button.onclick=()=>{
       const focused=document.activeElement===button
       options[key]=values[values.indexOf(options[key])+(i?1:-1)]
       rules();beep()
       if(focused&&button.disabled)buttons[1-i].focus({preventScroll:true})
     }
     button.onkeydown=e=>{
       if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
       e.preventDefault()
       buttons[Number(e.key==='ArrowRight')].click()
     }
   })
 }
 bind(roundButtons,rounds,'rounds')
 bind(targetButtons,targets,'target')
 $('scoring').onclick=()=>{options.kills=!options.kills;rules();beep()}
 function select(i){
   venue=i
   const stash=isStash(i),alone=isSolo(i),turf=isTurf(i,options)
   buttons.forEach((b,k)=>b.setAttribute('aria-pressed',site(i)===k))
   $('modes').hidden=alone||stash&&!bothModes(i)
   kinds[1].hidden=!bothModes(i)
   kinds.forEach((b,k)=>b.setAttribute('aria-pressed',k===(stash?1:turf?2:0)))
   roles.forEach((b,k)=>b.setAttribute('aria-pressed',!!k===defend))
   $('roles').hidden=!stash
   preview()
   $('district').textContent=names[i]
   $('mode').textContent=alone?'10 PLAYERS   /   DEATHMATCH':teamSize+'V'+teamSize+'   /   '+(stash?'STASH RUN':turf?'TURF WAR':'TEAM DEATHMATCH')
   // Ten crews take part, so the header stops naming one rival.
   dialog.querySelector('.pair').innerHTML=alone?teams.split('<span>VS</span>')[0]+'<span>VS</span><strong>EVERYONE</strong>':teams
   const [,,,description,defence,raid=description]=stops[site(i)]
   $('detail').textContent=stash?defend?defence:raid:turf?'Two crews fight over one zone that moves every minute. The crew with more people in it scores a point a second. KOs score nothing.':description
   rules()
 }
 buttons.forEach((button,i)=>{
   button.onclick=()=>{if(site(venue)!==i)select(firstVenue(i));beep()}
   button.onkeydown=e=>{
     const next=neighbour[e.key]?.[i]
     if(next===undefined)return
     e.preventDefault()
     buttons[next].focus();buttons[next].click()
   }
 })
 kinds.forEach((b,i)=>b.onclick=()=>{options.turf=i===2;select(inMode(venue,i===1));beep()})
 roles.forEach((b,i)=>b.onclick=()=>{defend=!!i;select(venue);beep()})
 $('changeCrews').onclick=goBack
 $('depart').onclick=()=>launch(venue,defend)
 select(venue)
 buttons[site(venue)].focus({preventScroll:true})
}
