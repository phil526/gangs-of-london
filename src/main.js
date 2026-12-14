import {roomUI} from './room-ui.js'
import {createRoom} from './rooms.js'
import {validCode,normalizeCode} from './peers.js'
import {onlineInput,onlineFrame,onlineSeats,endOnline} from './game.js'
import {openDrive} from './drive.js'
import {slotKeys} from './kit.js'
import {bindTimeOfDay,loadTimes,saveTimes} from './time-menu.js'
import {defaults,roundSummary} from './series.js'
import {isStash} from './venues.js'
import {pollController,padActive,bindings} from './controller.js'
import {toggleScores,scoreboard,scoresOpen} from './scores.js'
import {payMatch,cash,money} from './progression.js'
import {shop,shopButton,receipt,saveNote} from './armoury.js'
import {playMusic,syncAudio,stopAudio,resumeAudio} from './audio.js'
import {network} from './network.js'
import {stationName} from './tube-art.js'
import {factions,teamSize} from './factions.js'
import {applyTimeOfDay,currentMap,enableAudio,init,start,tick,skipReplay,look,press,nearCounter,useHall,pickup,equip,cycleSlot,keys,settings,setBlood,beep,resetKeys} from './game.js'
const $=id=>document.getElementById(id)
loadTimes(settings.timeOfDay)
function chooseTime(map,mode){
 settings.timeOfDay[map]=mode
 saveTimes(settings.timeOfDay)
 if(!room&&state==='settings'&&previous==='paused'&&currentMap()===map)applyTimeOfDay()
}
const flickerKey='gangs-of-london.flicker'
settings.flicker=!matchMedia('(prefers-reduced-motion: reduce)').matches
try{
 const saved=localStorage.getItem(flickerKey)
 if(saved!==null)settings.flicker=saved==='on'
}catch{}
const bloodKey='gangs-of-london.blood'
try{setBlood(localStorage.getItem(bloodKey)!=='off')}catch{}
const tubeLabel=stationName.toUpperCase()+' TUBE'
let venue=3,defend=false
const matchOptions={...defaults}
const venuesList=['CROWN ARCADE','BRIXTON HIGH STREET',tubeLabel,'CHINATOWN','GRAHAME RISE','TRAFALGAR SQUARE','HYDE PARK','WESTFIELD CAR PARK']
const lettering=document.fonts.load("48px Han").catch(()=>[])
let state='home',previous='home',match=[0,1],initialised=false,touch=matchMedia('(pointer:coarse)').matches
const home=$('home'),hud=$('hud'),scene=$('scene'),shade=$('shade'),dialog=$('dialog')
// Let players return to the same arcade host they launched from.
const arcadeHosts=['phil526.github.io','trocaderoarcade.com','www.trocaderoarcade.com']
function addArcadeLink(container){
 if(!arcadeHosts.includes(location.hostname))return
 const link=document.createElement('a')
 link.className='arcade-link'
 link.href='/'
 link.textContent='Back to arcade'
 container.appendChild(link)
}
addArcadeLink(home)
// Browsers require a gesture before the menu can play its first sound.
for(const event of ['pointerdown','keydown','pointerup'])window.addEventListener(event,()=>{
 if(!home.hidden&&state!=='loading')enableAudio()
},{once:true,capture:true})
document.addEventListener('visibilitychange',syncAudio)
function logo(){
 const c=$('logo').getContext('2d')
 c.save();c.translate(108,80);c.transform(1,-.04,-.095,1,0,0)
 c.save();c.translate(18,0);c.beginPath();c.rect(0,0,290,150);c.clip()
 c.fillStyle='#143779';c.fillRect(0,0,290,150)
 function cross(color,w,diag){
 c.strokeStyle=color;c.lineWidth=w;c.beginPath()
 if(diag){c.moveTo(0,0);c.lineTo(290,150);c.moveTo(0,150);c.lineTo(290,0)}
 else{c.moveTo(145,0);c.lineTo(145,150);c.moveTo(0,75);c.lineTo(290,75)}c.stroke()}
 cross('#fff',30,true);cross('#e62c37',13,true);cross('#fff',50);cross('#e62c37',30);c.restore()
 c.font='500px D'
 for(const [s,y,color] of [['GANGS OF',193,'#fffef6'],['LONDON',604,'#ffcf19']]){
 c.save();const m=c.measureText(s);c.translate(0,y);c.scale(1400/(m.actualBoundingBoxRight+m.actualBoundingBoxLeft),380/m.actualBoundingBoxAscent)
 c.fillStyle=color;c.fillText(s,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);c.restore()}
 c.restore();c.globalCompositeOperation='destination-out'
 for(let n=0;n<28000;n++){let x=Math.random()*1500,y=Math.random()*1060,r=Math.random()**6*4+.25
 c.globalAlpha=Math.random()*.9;c.fillRect(x,y,r*1.3,r)
 if(n%67===0){c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.random()*50,y-7);c.lineTo(x+5,y+1);c.fill()}}
}
document.fonts.load('500px D').then(logo)
const sparks=$('sparks'),ctx=sparks.getContext('2d')
sparks.width=1600;sparks.height=900
const embers=Array.from({length:74},()=>[Math.random()*1600,Math.random()*900,Math.random()*2+.4])
function animate(t){
 ctx.clearRect(0,0,1600,900);ctx.fillStyle='#ffad4c';ctx.shadowColor='#ff5a00';ctx.shadowBlur=9
 for(let [x,y,s] of embers){ctx.globalAlpha=.35+.35*Math.sin(x+t*.002);ctx.fillRect((x+t*.009*s)%1600,900-(y+t*.025*s)%900,s*1.45,s)}
}
function soundIcon(){
 $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3Z"/><path d="'+(settings.volume?'M16 8Q20 12 16 16M19 5Q26 12 19 19':'M16 9L22 15M16 15L22 9')+'"/></svg>'
 $('sound').ariaLabel=settings.volume?'Mute':'Unmute'
}
soundIcon()
let saved=60
$('sound').onclick=()=>{if(settings.volume){saved=settings.volume;settings.volume=0}else settings.volume=saved;soundIcon();beep()}
$('screen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{panel('display','FULLSCREEN','<p>Fullscreen is unavailable in this view. Open the downloaded game in a browser window for fullscreen play.</p>')}}
function panel(name,title,body,close=true){
 home.inert=true;scoreboard(false);state=name;shade.hidden=false;dialog.className=name==='teams'?'wide':''
 dialog.innerHTML=(close?'<button aria-label="Close" id="close">✕</button>':'')+'<h2>'+title+'</h2>'+body
 if(name==='paused'||name==='over')addArcadeLink(dialog)
 if(close)$('close').onclick=back
}
function dismiss(){home.inert=false;shade.hidden=true;dialog.innerHTML=''}
function back(){
 if(state==='online'){menu();return}
 if(state==='teams'&&creating){creating=false;online.open();return}
 if(state==='network'){teams(match[0]);return}
 if(previous==='playing')resume()
 else if(previous==='paused')pause()
 else if(previous==='over')results()
 else menu()
}
function updateCash(){$('balance').textContent=money(cash())}
updateCash()
$('armoury').onclick=openShop
function openShop(){
 previous=state
 const counter=state==='playing'||(state==='paused'&&nearCounter())
 if(state==='playing'){
   stopAudio();resetKeys();document.exitPointerLock?.()
 }
 panel('shop','BOSSMAN’S <span>OFF LICENCE</span>','')
 dialog.className='shop'
 shop(dialog,counter,i=>{
   updateCash()
   if(i!==null){
     pickup(i)
     back()
   }
 })
}
function menu(){
 closeRoom()
 lastMatch=null;stopAudio();state=previous='home';home.hidden=false;playMusic('night-service');hud.hidden=true;dismiss();document.exitPointerLock?.()}
function controls(){
 previous=state
 const standard=touch?[['Move','Left stick'],['Jump','JUMP'],['Crouch / stand','CROUCH'],['Look','Drag screen'],['Scoreboard','Tap the score'],['Equipment','Tap a kit icon'],['Attack','Fire, strike, throw or zap'],['Zoom','AIM'],['Reload','LOAD'],['Pause','Ⅱ']]:[['Move','W A S D'],['Sprint','Shift'],['Jump','Space'],['Crouch / stand','C'],['Look','Mouse'],['Scoreboard','Tab / Select'],['Equipment','1–0, Z, X, B / Wheel'],['Melee slot','V or 5'],['Attack','Left click'],['Aim','Right click'],['Reload','R'],['Pause','Esc / P']]
 let xbox=padActive
 panel('controls','CONTROLS','<button id="inputType" class="back"></button><div id="mappings"></div>'+
   '<p>MULTIPLAYER · Choose Host Match, two crews and a Tube stop, then share the room code. Join a friend’s room to choose any free seat. The host controls the next round and rematch. Menus leave the match running. On Xbox use View on the title screen to open Multiplayer.</p>'+
   '<p>Tap crouch once to stay low. Tap again or jump to stand. Crouching at a sprint starts a slide and keeps you low when it ends.</p>'+
   '<p>1 SW9 · 2 Pistol · 3 Shotgun · 4 Sniper · 5 Crew melee<br>6 Stun grenade · 7 Grenade · 8 Smoke grenade<br>9 Stun gun · 0 Taser<br>Z Skorpion · X Sawn-off · B Crossbow</p><p>Each grenade purchase equips three of that type when collected. They refill on respawn. The two electric items recharge automatically.</p><p>Look for the mint arrows on the radar near the centre of each map. Enter a building and follow the gold diamond to its power switch. Press F, Xbox X or tap the prompt to start the display and raise the centre shutter.</p><p>Open the live scoreboard with Tab, controller View or a tap on the score. Kill Cam replays the last moments before you went down. Press A, Space or tap Skip to dismiss it. After a match, A, Space or the on-screen button advances the celebration and replay. B or Escape goes straight to results.</p><p>Finish matches to earn cash. Order at Bossman’s Off Licence or visit the £ counter behind your starting point. Press X, F or tap at the counter to buy or collect.</p><p>Your killstreak resets on death. Finish the match to earn a bonus for your best streak. Three kills earn £50, five earn £100 and ten earn £200. Only the highest bonus pays.</p><p>On the map screen, choose the number of rounds and team target. Xbox LB and RB change rounds, LT and RT change the target and Y switches scoring. Kills mode counts one per elimination. In Points mode, on your fifth kill, answer the Rush Hour call with D-pad up, E or tap the phone for 12 seconds of double points.</p><p>STASH RUN · Grahame Rise, Hyde Park and Westfield Car Park. Touch the gold bag and reach the green ring. The carrier drops the bag on death. Raiders can recover it and defenders can return it. In Hyde Park, walk into either playground ladder to climb. Cross the bridge, walk back down a ladder or take the red slide. At Westfield the stash starts upstairs. Follow the ramp arrows to change floors. After 12 seconds a dropped bag resets. The defence wins if time runs out.</p><button class="back" id="controlsBack">BACK</button>')
 function show(){
   $('inputType').textContent=xbox?'SHOW '+(touch?'TOUCH':'KEYBOARD')+' CONTROLS':'SHOW XBOX CONTROLS'
   $('mappings').innerHTML=(xbox?'<p class="gold">XBOX CONTROLLER · D-pad or left stick to move through menus. A selects, B goes back. On the map, X changes the time of day. In Stash Run, use X to change roles and Y to change the time.</p>':'')+
     (xbox?bindings:standard).map(([a,b])=>'<div class="row">'+a+'<kbd>'+b+'</kbd></div>').join('')+
     '<p class="gold">OPEN WORLD · WEST END</p><p>Start with the Vesper GTR. Use match cash to unlock cars in the garage. Preview a car and confirm its price to keep it. The garage and Bossman’s share one balance.</p><p>'+(xbox?'X on the title opens the garage. Choose a car with LB or RB and press A. Steer with the left stick. RT accelerates and LT brakes or reverses. A slides, X looks back, Y switches camera and View opens the route map. Press LB to get out or back in. On foot use the sticks to move and look, A to sprint, LT to aim, RT to fire and X to reload.':touch?'Tap a car and press Drive. Hold the arrows to steer, accelerate or reverse. Tap Cam for a new view or the minimap for a new route. Tap Get out or Get in beside your car. On foot, drag to look, move with the stick and use Aim, Fire and Load.':'Steer with A and D. W accelerates and S brakes or reverses. Use Space to slide, C to look back, V for cameras, H for the horn, M for the map and G for the garage. Press F to get out or back in. On foot use WASD, Shift to sprint, mouse to look, right click to aim, left click to fire and R to reload.')+' Stop in a delivery ring to earn cash for Bossman’s. Lose any pursuit first.</p>'
 }
 show()
 $('inputType').onclick=()=>{xbox=!xbox;show()}
 $('controlsBack').onclick=back
}
function options(){
 previous=state
 const sliders=['volume','effectsVolume','voices','music','sensitivity','quality'].map((k,i)=>
   '<label class="row">'+['Master volume','Effects','Team voices','Music','Look sensitivity','Render scale'][i]+'<input id="'+k+'" type="range" min="'+[0,0,0,0,10,50][i]+'" max="'+[100,100,100,100,150,100][i]+'" value="'+settings[k]+'"><output>'+settings[k]+'%</output></label>').join('')
 panel('settings','SETTINGS',`
   <div>${sliders}</div>
   <div>
   <label class="row">Dialogue captions<input type="checkbox" id="captions" ${settings.captions?'checked':''}></label>
   <label class="row">Blood effects<input type="checkbox" id="blood" ${settings.blood?'checked':''}></label>
   <label class="row">Light flicker<input type="checkbox" id="flicker" ${settings.flicker?'checked':''}></label>
   <div class="timeSettings">
     <div>Time of day <select id="timeMap" aria-label="Map">${venuesList.map((name,i)=>`<option value="${i}">${name}</option>`).join('')}</select></div>
     <div id="timeOfDay"></div>
     <small>${room?'Host sets the current lighting · Changes apply next match':'Saved per map · Random picks once per match'}</small>
   </div>
   </div>
   <button id="effects" class="back"></button><button class="back">DONE</button>`)
 const map=$('timeMap')
 map.selectedIndex=previous==='paused'?currentMap():venue
 const selectTime=bindTimeOfDay($('timeOfDay'),mode=>chooseTime(map.selectedIndex,mode))
 map.onchange=()=>selectTime(settings.timeOfDay[map.selectedIndex])
 map.onchange()
 const effects=$('effects')
 function mode(){effects.textContent='GRAPHICS   /   '+(settings.cinema?'ADAPTIVE':'PERFORMANCE')}
 mode();effects.onclick=()=>{settings.cinema=!settings.cinema;mode()}
 $('flicker').onchange=e=>{
   settings.flicker=e.target.checked
   try{localStorage.setItem(flickerKey,settings.flicker?'on':'off')}catch{}
 }
 $('blood').onchange=e=>{
   setBlood(e.target.checked)
   try{localStorage.setItem(bloodKey,settings.blood?'on':'off')}catch{}
 }
 $('captions').onchange=e=>{settings.captions=e.target.checked;syncAudio()}
 dialog.querySelectorAll('input[type=range]').forEach(el=>el.oninput=()=>{settings[el.id]=+el.value;syncAudio();el.nextElementSibling.value=el.value+'%';soundIcon()});dialog.querySelector('.back:last-child').onclick=back}
function chooseStop(pair){
 playMusic('lobby')
 match=pair
 beep();scoreboard(false);state='network'
 network(dialog,pair,venuesList,venue,defend,beep,back,(stop,role)=>{
   venue=stop;defend=role
   if(creating)connect(undefined,matchConfig(pair,stop,role))
   else begin(pair)
 },matchOptions,{times:settings.timeOfDay,choose:chooseTime})
 if(creating){
   $('depart').firstChild.textContent='CREATE ROOM '
   $('depart').setAttribute('aria-label','Create room')
 }
 dialog.scrollTop=0
}
function teams(side=null){
 playMusic('night-service')
 previous='home'
 const cards=factions.map(f=>'<button class="team" style="--side:'+f.color+'"><img alt=""><div>'+f.name+'</div></button>').join('')
 panel('teams','CHOOSE YOUR SIDE','<div class="gold label"></div><div class="teams">'+cards+'</div><button hidden class="back">CHANGE YOUR SIDE</button>')
 const buttons=[...dialog.querySelectorAll('.team')],change=dialog.querySelector('.back')
 const poster=getComputedStyle(home).backgroundImage.split('url("')[1].split('")')[0]
 let picked=null
 function select(i){
   picked=i
   dialog.querySelector('h2').textContent=i===null?'CHOOSE YOUR SIDE':'CHOOSE YOUR RIVALS'
   dialog.querySelector('.label').textContent=teamSize+'V'+teamSize+'    /    '+(i===null?'01   SIDE     ·     02   RIVALS     ·     03   MAP':'02   RIVALS     ·     03   MAP')
   change.hidden=i===null
   buttons.forEach((button,k)=>{
     button.classList.toggle('chosen',i===k)
     button.setAttribute('aria-pressed',String(i===k))
   })
   beep()
 }
 buttons.forEach((button,i)=>{
   if(i<2)button.querySelector('img').src=poster
   button.onclick=()=>{if(picked===null)select(i);else if(picked===i)select(null);else chooseStop([picked,i])}
 })
 change.onclick=()=>select(null)
 select(side)
 if(side!==null)buttons[match[1]].focus({preventScroll:true})
}
// A room is opt-in. Solo Play and the West End never open a connection.
let room,creating=false,onlineLive=false,roomInfo,warning=''
const online=roomUI({panel,host:()=>{creating=true;teams()},join:code=>connect(code),
 leave:menu,seat:i=>room?.seat(i),start:()=>room?.start()})
$('multiplayer').onclick=()=>{if(state==='home'){beep();online.open()}}
const invite=location.hash.match(/^#room=([a-zA-Z0-9-]+)$/)?.[1]
if(invite&&validCode(invite))online.open(normalizeCode(invite))
function matchConfig(pair,stop,role){
 const lighting=settings.timeOfDay[stop]
 const time=lighting==='random'?['day','evening','night'][Math.floor(Math.random()*3)]:lighting
 return {match:pair,venue:stop,defend:role,rules:{...matchOptions},time}
}
function closeRoom(){
 creating=onlineLive=false;warning=''
 const connection=room
 room=roomInfo=null
 connection?.close()
 endOnline()
}
function connect(code,config){
 creating=false
 beep();playMusic('lobby');previous='home'
 const connection=createRoom({code,config,
   onLobby(info){
     if(room!==connection)return
     roomInfo=info
     online.lobby({...info,venueName:venuesList[info.venue],message:warning})
   },
   onError(message,fatal){
     if(room!==connection)return
     if(!fatal){
       warning=message
       if(state==='online')online.notice(message)
       return
     }
     if(state==='finale')lastMatch.show.advance(true)
     resetKeys()
     menu()
     online.error(message)
   },
   onLoad(info,continuing){
     if(room!==connection)return
     if(state==='finale')lastMatch.show.advance(true)
     roomInfo=info
     venue=info.venue
     const flip=info.seat>=teamSize
     defend=flip?!info.defend:info.defend
     begin(flip?[...info.match].reverse():info.match,continuing)
   },
   onPlay(){
     if(room!==connection)return
     onlineLive=true
     home.hidden=true;hud.hidden=false;$('touch').hidden=!touch;resume()
   },
   onInput(seat,packet){if(room===connection&&onlineLive)onlineInput(seat,packet)},
   onFrame(snapshot,ended){
     if(room!==connection||!onlineLive)return
     if(onlineFrame(snapshot,ended)&&ended)tick(0)
   },
   onSeats(seats){
     if(room!==connection)return
     roomInfo.seats=seats
     onlineSeats(seats)
   }
 })
 room=connection
 online.connecting(room.code,!code)
}
let drive
$('openWorld').onclick=()=>{
 if(state!=='home')return
 beep();resetKeys();playMusic(null);home.hidden=true;state='drive'
 drive=openDrive(settings,touch,padActive,()=>{
   drive=null;updateCash();menu();$('openWorld').focus({preventScroll:true})
 })
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)drive?.pause()})
$('controls').onclick=controls;$('settings').onclick=options;$('play').onclick=()=>teams()
shade.onclick=e=>{if(e.target===shade&&!['paused','over','round','loading'].includes(state))back()}
function lock(){
 if(!touch&&!padActive&&!document.pointerLockElement){
 try{scene.requestPointerLock?.()?.catch(()=>{})}catch{}
 }
}
function resume(){
 dismiss();state='playing';lock();beep();resumeAudio();last=performance.now()
}
function begin(i,continuing=false){
 const connection=room
 onlineLive=false
 lastMatch=null;match=i;beep();playMusic(null);lock();panel('loading',venuesList[venue],'<p class="gold">LOADING MATCH…</p>',false)
 setTimeout(async()=>{
 if(venue===3)await lettering
 if(connection!==room||state!=='loading')return
 if(!initialised){init(finish);initialised=true}
 start(i,venue,defend,venuesList[venue],roomInfo?.rules||matchOptions,continuing,room?{...roomInfo,room}:null)
 if(room){
   dialog.querySelector('p').textContent='WAITING FOR PLAYERS…'
   room.ready()
   return
 }
 home.hidden=true;hud.hidden=false;$('touch').hidden=!touch;resume()
 },60)
}
function pause(){
 stopAudio();resetKeys();document.exitPointerLock?.()
 panel('paused',room?'MATCH LIVE':'PAUSED','<button class="cta" id="continue">RESUME</button>'+shopButton()+'<button class="back" id="keys">CONTROLS</button><button class="back" id="opts">SETTINGS</button><button class="back" id="quit">LEAVE MATCH</button>',false)
 if(room){
   $('continue').insertAdjacentHTML('beforebegin','<p class="gold">The match keeps running.'+(roomInfo.hosting?' Leaving closes the room for everyone.':'')+'</p>')
   if(roomInfo.hosting)$('quit').textContent='CLOSE ROOM'
 }
 $('openShop').onclick=openShop
 $('continue').onclick=resume;$('quit').onclick=menu;$('keys').onclick=controls;$('opts').onclick=options
}
// Keep the payout separate from rendering. Returning from the shop can
// reopen the same results many times without crediting another match.
let lastMatch
function finish(scores,tags,deaths,stash,bestStreak=0,show=null,series=null){
 if(state!=='playing'&&!onlineLive)return
 onlineLive=false
 scoreboard(false);stopAudio(true);resetKeys();hud.hidden=true;drag=null
 if(series&&!series.complete){
   playMusic('lobby')
   const {title,body}=roundSummary(series,match)
   panel('round',title,body,false)
   if(room&&!roomInfo.hosting){
     $('nextRound').disabled=true
     $('nextRound').textContent='WAITING FOR HOST…'
   }else $('nextRound').onclick=()=>room?room.start(undefined,true):begin(match,true)
   $('quit').onclick=menu
   document.exitPointerLock?.()
   return
 }
 lastMatch={show,scores,tags,deaths,stash,bestStreak,series,payout:payMatch(scores,bestStreak)}
 updateCash()
 if(show)watchFinale()
 else results()
 // A result belongs to the completed match, even if the film is skipped.
 playMusic(scores[0]===scores[1]?null:scores[0]>scores[1]?'victory':'defeat')
 document.exitPointerLock?.()
}
function watchFinale(){
 dismiss();state='finale'
 lastMatch.show.begin()
 last=performance.now()
}
function advance(skipAll=false){
 if(state==='finale'&&lastMatch.show.advance(skipAll))results()
}
$('advance').onclick=()=>advance()
function randomMatch(previousMap,random=Math.random){
 // Starting one slot past skip gives every other option equal odds.
 const pick=count=>Math.floor(random()*count)
 const other=(count,skip)=>(skip+1+pick(count-1))%count
 const map=other(venuesList.length,previousMap)
 const side=pick(factions.length)
 return {map,crews:[side,other(factions.length,side)],defend:isStash(map)&&random()<.5}
}
function results(){
 const {scores,tags,deaths,stash,bestStreak,payout,show,series}=lastMatch
 const watch=show?'<button class="back" id="watchAgain">▶ &nbsp; WATCH AGAIN &nbsp; / &nbsp; MVP '+show.name+'</button>':''
 const actions=`<div class="matchActions">
   <button class="cta" id="again" aria-label="Rematch" aria-describedby="sameTeams">
     <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/></svg>
     <span>REMATCH<small id="sameTeams">Same map &amp; crews</small></span>
   </button>
   <button class="cta" id="nextMatch" aria-label="Next Match" aria-describedby="newTeams">
     <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c6 0 7-12 13-12h3m-3-3 3 3-3 3"/></svg>
     <span>NEXT MATCH<small id="newTeams">Random map &amp; crews</small></span>
   </button>
 </div>`
 const result=series?'<p class="gold">ROUND WINS   /   BEST OF '+series.rounds+'</p>':stash?'<p class="gold">'+(stash.winner===stash.raid?'STASH EXTRACTED':'TIME UP   /   STASH DEFENDED')+'</p>':''
 panel('over',scores[0]===scores[1]?'DRAW':scores[0]>scores[1]?'VICTORY':'DEFEAT',result+'<h3><span style="color:'+factions[match[0]].color+'">'+factions[match[0]].name+' '+scores[0]+'</span> &nbsp; <span style="color:'+factions[match[1]].color+'">'+scores[1]+' '+factions[match[1]].name+' </span></h3><div class="matchStats"><span>KILLS<b>'+tags+'</b></span><span>DEATHS<b>'+deaths+'</b></span><span>BEST STREAK<b id="matchBest">'+bestStreak+'</b></span></div>'+receipt(payout)+shopButton()+'<p class="saveInfo">'+saveNote()+'</p>'+actions+watch+'<button class="back" id="quit">MAIN MENU</button>',false)
 $('openShop').onclick=openShop
 if(show)$('watchAgain').onclick=watchFinale
 $('quit').onclick=menu
 if(room&&!roomInfo.hosting){
   dialog.querySelector('.matchActions').outerHTML='<p class="gold">Waiting for the host to start another match…</p>'
   $('quit').textContent='LEAVE ROOM'
   return
 }
 $('again').onclick=()=>room?room.start(matchConfig(match,venue,defend)):begin(match)
 $('nextMatch').onclick=()=>{
   const next=randomMatch(venue)
   venue=next.map;defend=next.defend
   if(room)room.start(matchConfig(next.crews,venue,defend))
   else begin(next.crews)
 }
 $('again').focus({preventScroll:touch})
}
$('shopPrompt').onclick=()=>{if(state==='playing'&&!useHall()&&nearCounter())openShop()}
$('pause').onclick=pause;$('phone').onclick=()=>keys.answer=true
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&state==='playing')pause()}
window.onblur=()=>{if(state==='playing')pause();drive?.pause()}
$('skipReplay').onclick=skipReplay
$('board').onclick=()=>{if(state==='playing')toggleScores()}
$('scores').onclick=()=>scoreboard(false)
document.onkeydown=e=>{
 if(drive){drive.key(e,true);return}
 if(state==='finale'){
   e.preventDefault()
   if(!e.repeat&&['Space','Enter','Escape'].includes(e.code))advance(e.code==='Escape')
   return
 }
 if(state==='playing'&&(e.code==='Tab'||e.key==='Select'||e.code==='Select'||(e.target===$('board')&&e.code==='Enter'))){
   e.preventDefault()
   if(!e.repeat)toggleScores()
   return
 }
 if(state==='playing'&&scoresOpen()&&e.code==='Escape'){scoreboard(false);return}
 if(e.repeat)return
 if(e.code==='Escape'||e.code==='KeyP'){
 if(state==='playing')pause();else if(state==='paused')resume();else if(!['over','round','loading','home'].includes(state))back()
 }else if(state==='playing'){
 if(e.code==='Space'&&!$('killcam').hidden){skipReplay();e.preventDefault();return}
 keys[e.code]=1
 if(e.code==='KeyF'&&!useHall()&&nearCounter())openShop()
 const shortcut=/^(Digit[0-9]|Key[A-Z])$/.test(e.code)?slotKeys.indexOf(e.code.at(-1)):-1
 if(shortcut>=0)equip(shortcut)
 if(e.code==='KeyV')equip(4)
 if(e.code==='KeyR')press();if(e.code==='KeyC')keys.slide=true}
}
document.onkeyup=e=>{if(drive)drive.key(e,false);else keys[e.code]=0}
let lastScroll=-Infinity
scene.addEventListener('wheel',e=>{
 if(state!=='playing'||e.ctrlKey||!e.deltaY)return
 e.preventDefault()
 if(e.timeStamp-lastScroll<105)return
 lastScroll=e.timeStamp;cycleSlot(Math.sign(e.deltaY))
},{passive:false})
scene.oncontextmenu=e=>e.preventDefault()
scene.onmousedown=e=>{if(state==='playing'&&!touch){if(!document.pointerLockElement)lock();keys[e.button===0?'fire':'aim']=1}}
window.addEventListener('mouseup',e=>keys[e.button===0?'fire':'aim']=0)
document.onmousemove=e=>{if(state==='playing'&&!touch&&(document.pointerLockElement||e.target===scene))look(e.movementX,e.movementY)}
let drag
scene.onpointerdown=e=>{if(touch)drag=e}
scene.onpointermove=e=>{if(drag?.pointerId===e.pointerId){look((e.clientX-drag.clientX)*2,(e.clientY-drag.clientY)*2);drag=e}}
scene.onpointerup=scene.onpointercancel=()=>drag=null
$('fire').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);keys.fire=1}
$('fire').onlostpointercapture=()=>keys.fire=0
$('aim').onclick=()=>keys.aim=!keys.aim
$('slide').onpointerdown=()=>{if(state==='playing')keys.slide=true}
$('jump').onpointerdown=()=>keys.Space=true;$('reload').onclick=press
let stick=$('stick')
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId)){
 let b=stick.getBoundingClientRect(),x=e.clientX-b.left-50,y=e.clientY-b.top-50,r=Math.max(35,Math.hypot(x,y))
 keys.x=x/r;keys.y=y/r;keys.stickSprint=r>42;stick.firstChild.style.transform='translate('+keys.x*35+'px,'+keys.y*35+'px)'}}
stick.onlostpointercapture=()=>{keys.x=keys.y=keys.stickSprint=0;stick.firstChild.style.transform=''}
const padActions={pause,resume,back,shop:openShop,advance,drive:(...a)=>drive?.controller(...a),disconnect:()=>drive?.disconnect()}
let last=0
function frame(t){
 requestAnimationFrame(frame);pollController(state,t,padActions)
 const dt=Math.max(0,Math.min(.25,(t-last)*.001))
 if(drive)drive.frame(dt)
 else if(state==='playing')tick(dt)
 else if(onlineLive){resetKeys();tick(dt)}
 else if(state==='finale'){if(lastMatch.show.draw(dt))results()}
 else if(!home.hidden)animate(t)
 last=t
}
requestAnimationFrame(frame)
