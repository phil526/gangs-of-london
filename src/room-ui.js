import {level,levels} from './difficulty.js'
import {factions,teamSize} from './factions.js'
import {isStash,isSolo,soloGoal,site} from './venues.js'
import {isTurf,turfGoal} from './turf.js'
import {lineUp,personOf} from './solo.js'
import {validCode,normalizeCode,alphabet} from './peers.js'

const $=id=>document.getElementById(id)
const status='<p id="roomNotice" role="status"></p>'
const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
const copy='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M15 6V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h1"/></svg>'
const link='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 7l3-3a4.25 4.25 0 0 1 6 6l-3 3M7 11l-3 3a4.25 4.25 0 0 0 6 6l3-3M8 16l8-8"/></svg>'

function invite(code){
 // Never share a local file path or unrelated query parameters.
 const url=new URL(/^https?:$/.test(location.protocol)?location.href:'https://phil526.github.io/gangs-of-london/')
 const version=url.searchParams.get('v')
 url.search=/^\d+(\.\d+)*$/.test(version)?'?v='+version:''
 url.hash='room='+code
 return url.href
}

export function roomUI({panel,host,join,leave,seat,start,beep}){
 let lastCode=''
 function show(title,body,action){
   panel('online',title,body+'<button class="back" id="leaveRoom"></button>',false)
   $('dialog').className='online'
   $('dialog').scrollTop=0
   $('leaveRoom').textContent=action
   $('leaveRoom').onclick=()=>leave()
 }
 function notice(message){
   if($('roomNotice'))$('roomNotice').textContent=message
 }
 function open(code=''){
   show('MULTIPLAYER <span>2–10 PLAYERS</span>',`
     <div class="roomModes">
       <div class="roomArt"><img id="deathmatchArt" alt="">TEAM DEATHMATCH</div>
       <div class="roomArt"><img id="stashArt" alt="">STASH RUN</div>
     </div>
     <p>Start a private 5v5 match. Play on the same crew or face off against friends. Bots fill the empty seats.</p>
     <button id="hostRoom" class="cta">HOST MATCH ${arrow}</button>
     <form id="roomForm">
       <label for="roomCode">OR JOIN WITH A CODE</label>
       <div class="roomJoin">
         <input id="roomCode" placeholder="Room code" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" maxlength="256">
         <div class="roomKeys">${[...alphabet].map(letter=>'<button data-letter type="button">'+letter+'</button>').join('')}</div>
         <button id="joinRoom" class="cta">JOIN</button>
         <button id="roomErase" type="button">ERASE</button>
       </div>
     </form>
     ${status}
     <p class="roomPrivacy">Keep the host’s game tab active. PeerJS Cloud helps players connect. A direct connection can reveal your IP address to other players. Play with people you trust.</p>`,'BACK')
   $('deathmatchArt').src=$('stop3-night').src
   $('stashArt').src=$('stop6').src
   $('hostRoom').onclick=()=>host()
   const input=$('roomCode')
   input.value=lastCode=code
   input.onkeydown=e=>{if(e.code!=='Escape')e.stopPropagation()}
   input.oninput=()=>{
     if(input.value.includes('#room='))input.value=input.value.split('#room=').pop()
     notice('')
   }
   $('roomForm').querySelectorAll('[data-letter]').forEach(key=>{
     key.onclick=()=>{
       input.value=(normalizeCode(input.value)+key.textContent).slice(0,8)
       notice('')
     }
   })
   $('roomErase').onclick=()=>{input.value=input.value.slice(0,-1);notice('')}
   $('roomForm').onsubmit=e=>{
     e.preventDefault()
     const code=normalizeCode(input.value)
     if(!validCode(code)){
       notice('Enter the 8 letters and numbers from the host’s room code.')
       if(!document.body.classList.contains('gamepad'))input.focus()
       return
     }
     join(code)
   }
   $(code?'joinRoom':'hostRoom').focus({preventScroll:true})
 }
 function connecting(code,hosting){
   lastCode=hosting?'':code
   show(hosting?'CREATING ROOM':'JOINING ROOM',status,'CANCEL')
   notice(hosting?'Opening a private room…':'Connecting to '+code+'…')
   $('leaveRoom').focus({preventScroll:true})
 }
 async function share(text,what){
   const input=$('roomManual'),hint=$('roomHint')
   input.hidden=true
   try{
     await navigator.clipboard.writeText(text)
     if(!input.isConnected)return
     hint.textContent=what+' copied'
     setTimeout(()=>{if(hint.textContent===what+' copied')hint.textContent=hint.dataset.tip},2000)
   }catch{
     // HTTP and some embedded browsers block clipboard access.
     if(!input.isConnected)return
     hint.textContent='Copy the selected '+what.toLowerCase()+' to share it.'
     input.value=text;input.hidden=false;input.select()
   }
 }
 function lobby(info){
   const {code,hosting,seats,match,venue,venueName,defend,rules,time}=info
   const stash=isStash(venue),alone=isSolo(venue),count=seats.length
   const focus=document.activeElement,scroll=$('dialog').scrollTop
   const update=$('dialog').classList.contains('lobby')
   show('MATCH ROOM <span id="roomCount"></span>',`
     <div class="roomArt">
       <img id="roomPhoto" alt="">
       <small>${alone?'DEATHMATCH   ·   EVERY PLAYER FOR THEMSELVES':stash?'STASH RUN':isTurf(venue,rules)?'TURF WAR':'TEAM DEATHMATCH'}</small>
       <div id="roomMap"></div><small id="roomRules"></small>
     </div>
     <div class="roomInvite">
       <div><small>ROOM CODE</small><strong id="inviteCode"></strong></div>
       <button id="copyCode">${copy} COPY CODE</button>
       <button id="copyInvite">${link} COPY LINK</button>
     </div>
     <input id="roomManual" aria-label="Copy invitation" hidden readonly>
     <div class="roomTeams"></div>
     <p>${hosting?'Loadout ready.':'Choose your loadout when the host starts.'}</p>
     ${status}
     <p id="roomHint" role="status"></p>
     ${hosting?'<button id="startRoom" class="cta">START MATCH '+arrow+'</button>':''}`,hosting?'CLOSE ROOM':'LEAVE ROOM')
   $('dialog').classList.add('lobby')

   $('roomCount').textContent=count+' / '+(2*teamSize)+' PLAYERS'
   $('roomPhoto').src=$('stop'+site(venue)+(['evening','night'].includes(time)?'-'+time:'')).src
   $('roomMap').textContent=venueName
   const rounds=alone||rules.rounds===1?'1 ROUND':'BEST OF '+rules.rounds
   $('roomRules').textContent=rounds+(alone?'  ·  NO CLOCK':'  ·  4 MIN')+(stash?'  ·  3 DELIVERIES':'  ·  FIRST TO '+(alone?soloGoal+' KOs':isTurf(venue,rules)?turfGoal+' POINTS':rules.target+(rules.kills?' KILLS':' POINTS')))+'  ·  '+levels[level(rules.bots)].toUpperCase()+' BOTS'
   $('inviteCode').textContent=code
   $('copyCode').onclick=()=>share(code,'Room code')
   $('copyInvite').onclick=()=>share(invite(code),'Invite link')
   const teams=$('dialog').querySelector('.roomTeams')
   // Two crews of five, or two columns of lone players from ten different crews.
   const order=alone&&lineUp(match)
   match.forEach((id,side)=>{
     const crew=factions[id],column=document.createElement('section')
     const role=stash?(side===Number(defend)?'RAID':'DEFEND'):''
     column.style.setProperty('--side',alone?'#ffb36b':crew.color)
     column.innerHTML='<header>'+(alone?side?'ANY SEAT':'EVERY PLAYER FOR THEMSELVES':crew.name)+'<small>'+role+'</small></header>'
     crew.names.forEach((_,n)=>{
       const i=side*teamSize+n,mine=i===info.seat,human=seats.includes(i),own=alone?factions[order[i]]:crew,name=alone?own.names[personOf(i)]:own.names[n]
       const button=document.createElement('button')
       button.id='roomSeat'+i
       button.dataset.seat=i
       button.classList.toggle('human',human)
       button.setAttribute('aria-pressed',mine)
       button.disabled=hosting||human
       const label=mine?'YOU':!i?'HOST':human?'PLAYER':'AI'
       button.innerHTML=name+(alone?' <em style="color:'+own.color+'">'+own.name+'</em>':'')+'<small>'+label+'</small>'
       if(!button.disabled){
         button.setAttribute('aria-label','Play as '+name+' · '+own.name)
         button.onclick=()=>seat(i)
       }
       column.appendChild(button)
     })
     teams.appendChild(column)
   })
   if(hosting){
     $('roomHint').textContent=count<2?'Share your code or link. You need one more player.':'Keep this tab active while hosting. Bots fill any empty seats.'
     $('startRoom').disabled=count<2
     $('startRoom').onclick=()=>start()
   }else{
     $('roomHint').textContent=(count<2*teamSize?'Pick any AI seat to switch characters or crews. ':'')+'Waiting for the host to start.'
   }
   $('roomHint').dataset.tip=$('roomHint').textContent
   notice(info.message||'')
   if(update)$('dialog').scrollTop=scroll
   const selected=update&&focus?.id&&$(focus.id)
   const target=selected&&!selected.disabled&&!selected.hidden&&$('dialog').contains(selected)?selected:$('copyCode')
   target.focus({preventScroll:true})
 }
 function error(message){open(lastCode);notice(message)}
 return {open,connecting,lobby,error,notice}
}
