import {rangeStock,rangeTake,rangeVenue} from './game.js'
import {challenges} from './challenges.js'
import {approach,objective,briefing} from './approach.js'
import {wardrobeRoom} from './closet.js'
import {readLevel,rememberLevel} from './difficulty.js'
import {touchSizes} from './touch-size.js'
import {matchXP,matchReward,clearAward} from './kill-award.js'
import {levelReport} from './level-report.js'
import {bindSight,sightRow} from './sight.js'
import {bindFeel,feelRows} from './pad-feel.js'
import {careerXP,progress,resetHold,showXP} from './ranks.js'
import {bindingPanel,controlGuide} from './bindings-ui.js'
import {resolve,hint,padGlyph} from './bindings.js'
import {roomUI} from './room-ui.js'
import {createRoom} from './rooms.js'
import {validCode,normalizeCode} from './peers.js'
import {finalTable,changeView,switchSide,thirdPerson,onlineInput,onlineFrame,onlineSeats,onlineLooks,endOnline} from './game.js'
import {openDrive} from './drive.js'
import {fitting} from './rack.js'
import {readGear,rememberGear,forgetGear,rival} from './loadout.js'
import {bindTimeOfDay,loadTimes,saveTimes} from './time-menu.js'
import {bloodLevels} from './blood.js'
import {defaults,roundSummary} from './series.js'
import {isStash,isSolo,site,siteCount,teamSites,bothModes,inMode,firstVenue,ALDERWICK,BRENT} from './venues.js'
import {lineUp,standingsTable} from './solo.js'
import {pollController,padActive} from './controller.js'
import {toggleScores,scoreboard,scoresOpen} from './scores.js'
import {currentLook,payMatch,cash,money,takeSupplies,resetProgress} from './progression.js'
import {supplyShop,suppliesButton} from './supplies.js'
import {shop,shopButton,receipt,saveNote} from './armoury.js'
import {playMusic,matchMusic,syncAudio,stopAudio,resumeAudio,levelIntro,stopIntro} from './audio.js'
import {network} from './network.js'
import {stationName} from './tube-art.js'
import {factions,teamSize} from './factions.js'
import {bringCall,skipFinish,applyTimeOfDay,currentMap,enableAudio,flyThrough,init,start,tick,skipReplay,look,press,nearCounter,useHall,pickup,cycleSlot,kitAction,beginThrow,releaseThrow,cancelThrow,cycleThrow,stockRound,showControlsOnKit,keys,settings,setBlood,beep,resetKeys} from './game.js'
const $=id=>document.getElementById(id)
loadTimes(settings.timeOfDay)
function chooseTime(map,mode){
 settings.timeOfDay[map]=mode
 saveTimes(settings.timeOfDay)
 if(!room&&state==='settings'&&previous==='paused'&&site(currentMap())===map)applyTimeOfDay()
}
const flickerKey='gangs-of-london.flicker'
settings.flicker=!matchMedia('(prefers-reduced-motion: reduce)').matches
try{
 const saved=localStorage.getItem(flickerKey)
 if(saved!==null)settings.flicker=saved==='on'
}catch{}
const bloodKey='gangs-of-london.blood'
try{setBlood(localStorage.getItem(bloodKey)!=='off')}catch{}
const bloodLevelKey='gangs-of-london.blood-level'
try{const level=localStorage.getItem(bloodLevelKey);if(bloodLevels.includes(level))settings.bloodLevel=level}catch{}
const tubeLabel=stationName.toUpperCase()+' TUBE'
let venue=3,defend=false
const matchOptions={...defaults,bots:readLevel()}
const venuesList=['CROWN ARCADE','BRIXTON HIGH STREET',tubeLabel,'CHINATOWN','GRAHAME RISE','TRAFALGAR SQUARE','HYDE PARK','WESTFIELD CAR PARK','GRANARY SQUARE','PEMBURY ESTATE','REGENT QUARTER','SOHO ROOF GARDENS']
// Stash Run at the last two places has its own ID and the same name.
venuesList.push(...venuesList.slice(-2),'ALDERWICK ESTATE','BRENT CROSS GALLERIA')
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
 for(const [s,y,color] of [['THE DONS OF',193,'#fffef6'],['LONDON',604,'#ffcf19']]){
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
let closet
function closeFitting(){closet?.dispose();closet=null}
function panel(name,title,body,close=true){
 closeFitting()
 // Ease the results in once, straight after the match.
 const reveal=['ending','finale','report'].includes(state)&&['over','round','report'].includes(name)
 home.inert=true;scoreboard(false);state=name;shade.hidden=false;dialog.className=name==='teams'?'wide':''
 dialog.classList.toggle('reveal',reveal)
 dialog.innerHTML=(close?'<button aria-label="Close" id="close">✕</button>':'')+'<h2>'+title+'</h2>'+body
 if(name==='paused'||name==='over')addArcadeLink(dialog)
 if(close)$('close').onclick=back
}
function dismiss(){closeFitting();home.inert=false;shade.hidden=true;dialog.innerHTML=''}
function back(){
 if(closet){closet.back();return}
 if(state==='bindings'){editor.cancel();return}
 if(state==='online'){menu();return}
 if(state==='teams'&&creating){creating=false;online.open();return}
 if(state==='network'){dress();return}
 if(state==='supplies'){leaveSupplies();return}
 if(state==='loadout'){
   const {guest,results:ending,pair}=draft
   clearDraft()
   if(guest)menu()
   else if(ending){
     const [us,them]=lastMatch.scores
     playMusic(us===them?null:us>them?'victory':'defeat')
     results()
   }
   else teams(pair[0])
   return
 }
 if(previous==='playing')resume()
 else if(previous==='paused')pause()
 else if(previous==='over')results()
 else if(previous==='round')roundResults()
 else menu()
}
function updateCash(){$('balance').textContent=money(cash())}
updateCash()
$('armoury').onclick=openShop
function openShop(){
 previous=state
 const counter=state==='playing'||(state==='paused'&&nearCounter())
 if(state==='playing'){
   stopAudio();playMusic(null);resetKeys();document.exitPointerLock?.()
 }
 showStock(counter)
}
function showStock(counter){
 panel('shop','BOSSMAN’S <span>OFF LICENCE</span>','')
 dialog.className='shop'
 shop(dialog,counter,i=>{
   updateCash()
   if(i!==null){
     pickup(i)
     back()
   }
 })
 $('openCloset').onclick=()=>openDressing(1,()=>showStock(counter))
}
function openDressing(crew,exit,next=null){
 panel('locker','','')
 closet=wardrobeRoom(dialog,exit,updateCash,padActive,crew,next,next?null:other=>openDressing(other,exit))
}
// Spend match cash on extra grenades before a round. Opens from Loadout and from
// the screen between rounds, and goes back to whichever one it came from.
let leaveSupplies
function openSupplies(){
 if(!['loadout','round','over'].includes(state))return
 beep()
 leaveSupplies=state==='loadout'?dress:state==='round'?roundResults:results
 panel('supplies','GRENADE <span>SHOP</span>','')
 dialog.className='shop supplies'
 supplyShop(dialog,{onPurchase:updateCash,done:back})
}
function menu(){
 practising=null
 intro?.close();intro=null
 clearDraft();clearAward()
 editor=null;closeRoom()
 lastRound=lastMatch=null;stopAudio();state=previous='home';home.hidden=false;playMusic('night-service');hud.hidden=true;dismiss();document.exitPointerLock?.()}
function showChallenges(){
 previous=state
 panel('challenges','TODAY’S <span>CHALLENGES</span>','<div class="challengeList">'+challenges().map(c=>'<div class="'+(c.done?'done':'')+'"><p><b>'+c.text+'</b><strong>'+(c.done?'DONE':'+'+c.xp+' XP')+'</strong></p>'+
   '<i role="progressbar" aria-valuemin="0" aria-valuemax="'+c.need+'" aria-valuenow="'+c.have+'"><span style="width:'+100*c.have/c.need+'%"></span></i><small>'+c.have+' / '+c.need+'</small></div>').join('')+
   '</div><p>Three new ones every day. They count in any match, with bots or friends.</p><button class="back" id="challengesBack">BACK</button>')
 $('challengesBack').onclick=back
}
function controls(){
 previous=state
 showControls(padActive)
}
function showControls(xbox){
 const touchscreen=[['Move','Left stick'],['Jump','JUMP'],['Crouch / hold prone','CROUCH'],['Look','Drag screen'],['Scoreboard','Tap the score'],['Equipment','Tap a kit icon'],['Throw further','Hold a grenade icon'],['Attack','FIRE'],['Zoom','AIM'],['Reload','LOAD'],['Pause','Ⅱ']]
 panel('controls','CONTROLS',
   '<div class="guideActions"><button id="editControls" class="cta">REMAP CONTROLS</button><button id="inputType"></button></div>'+
   '<div id="guideBody" tabindex="0" aria-label="Controls and gameplay tips"><div id="mappings"></div>'+
   '<p>MULTIPLAYER · Choose Host Match and your faction, check your loadout and share the room code. A different rival is picked automatically. Join a friend’s room to choose any free seat. The host controls the next round and rematch. Menus leave the match running. On Xbox use View on the title screen to open Multiplayer.</p>'+
   '<p>OPEN WORLD · Stop and use the vehicle button to get out. Approach a green e-bike or orange scooter and use the same button to ride. On foot or riding, use Snatch near a gold phone or a red rider carrying one. Keep the phone for 8 seconds to bank £75. Rival riders can take it back.</p>'+
   '<p>Tap crouch to duck. Hold for half a second to lie flat, then release and move to crawl. Tap once to come up to a crouch and again to stand. In matches, jump to get straight up. Tap crouch while sprinting to slide. Keep moving forward to sprint out of the slide, or let go of movement to stay low.</p>'+
   '<p>CLIMBING · In matches, run at anything up to waist height, such as a counter, a barrier or a car bonnet, and jump to go over it. You cannot shoot until you land.</p>'+
   '<p>GUN PARTS · KOs with a gun unlock its sight, grip, suppressor and bigger magazine. Fit two at a time in your loadout: R on the keyboard, RT on Xbox, or tap them.</p>'+
   '<p>CREW PERKS · Every crew has one small bonus. It is shown when you choose a crew and at the top of the loadout.</p>'+
   '<p>CHALLENGES · Three new ones a day for extra XP. See them from the title screen.</p>'+
   '<p>TURF WAR · Two crews fight over one zone that moves every minute. The crew with more people in it scores a point a second. First to 100 wins. Choose it under Map and rules.</p>'+
   '<p>PRACTICE RANGE · Try every gun, grenade and killstreak on moving targets. It is on the loadout screen. Pause to change what you are holding.</p>'+
   '<p>Choose a faction, check your outfit and continue to your loadout. Finish KOs to earn XP. Every 5,000 XP is a level, and every five levels unlock a gun, most with a grenade. A KO pays 50 XP. A headshot or an assist adds 12.5. Your level, unlocks and next target show after each match. Night is the default. Random picks one time for the entire match.</p><p>In your loadout, use ↑ ↓ for a category and ← → for equipment. Q / E or LB / RB change map. T or Y selects a random time. F or X opens map and rules. Use H or click the right stick to choose Easy, Normal, Hard or Very Hard bots. The host picks for the whole room. Go up from Primary, or down from Throwable, for your killstreak call. G or View opens the grenade shop. Enter or A starts the match.</p><p>Carry any two guns, one melee item and one grenade type. Tap the weapon switch button to swap guns. Hold it for your melee slot, which takes your faction’s melee weapon, the stun gun or the Taser. Tap throw for a short lob, or hold and release to throw further. The Thames shotgun holds seven shells and fades past nine metres. The Dual Uzi fires from each hand in turn. Each life gives you two frags or one of the chosen tactical grenades. Collected upgrades give three of the selected type. Electric items recharge automatically.</p><p>GRENADE SHOP · Before a round, buy up to three extra of each type with match cash. A frag is £100, a stun or flash £75, smoke £50 and tear gas £125. A flash grenade blinds and deafens rivals in sight for two seconds. A stun grenade slows them and scrambles their controls for two. The Taser is a one-hit KO that takes five seconds to recharge. Tear gas clouds the view and deals light damage while inside. Extras last for that round and do not come back when you respawn. Press 4 or hold D-pad right to change grenade type.</p><p>Ping with D-pad up, middle click or Z. A small orange triangle marks an exposed rival detected by radar, hit by your crew or pinged by you. Gunfire alone gives nothing away. Aim at the ground to mark a spot. In team modes the two nearest bots on your side go to whatever you ping.</p><p>KILLSTREAK CALLS · Five KOs in one life earn your crew’s call. Press E, LB / L1 or tap the panel under the map. Police, Old Boys and Spice Boys call a helicopter searchlight. Roadmen and Travellers send two bulldogs. E Block send two riders on a motorcycle. Triads, The Turks, Tech Bros and Punks jam the rival map. Choose None in the loadout to play without one. An unused call survives a KO. Only one runs per side.</p><p>A white skull marks where a teammate went down until they return.</p><p>Follow the mint arrows on the radar to enter a building, then use Interact at the gold diamond to open the shutter. Find Bossman’s behind your starting point.</p><p>Use Jump to skip Kill Cam. After a match, A, Space or the on-screen button advances the celebration and replay. B or Escape goes straight to results.</p><p>After a round use G or LB for the shop and J or View for extra grenades. Back returns to the results without advancing. Finish matches to earn cash. Order at Bossman’s Off Licence or visit the £ counter behind your starting point. Interact at the counter to buy or collect.</p><p>Your killstreak resets on death. Finish the match to earn a bonus for your best streak. Three kills earn £50, five earn £100 and ten earn £200. Only the highest bonus pays.</p><p>Team Deathmatch starts at first to 30 points. On the map screen, choose the number of rounds and team target. Xbox LB and RB change rounds, LT and RT change the target and Y switches scoring. Each elimination counts once in both Points and Kills.</p><p>STASH RUN · Grahame Rise, Hyde Park and Westfield Car Park. Touch the gold bag and reach the green ring three times within the same four minutes. Your whole crew shares the total. After the first two extractions, the next bag appears at the starting point. The carrier drops the bag on death. Raiders can recover it and defenders can return it. In Hyde Park, walk into either playground ladder to climb. Cross the bridge, walk back down a ladder or take the red slide. At Westfield the stash starts upstairs. Follow the ramp arrows to change floors. After 12 seconds a dropped bag resets. The defence wins if time runs out.</p><button class="back" id="controlsBack">BACK</button></div>')
 dialog.className='controls'
 const guide=$('guideBody')
 function edit(mode,action){
   const scroll=guide.scrollTop
   remap({padActive:xbox,initialMode:mode,initialAction:action},()=>{
     showControls(xbox)
     $('guideBody').scrollTop=scroll
     const row=mode&&$('mappings').querySelector(`[data-mode="${mode}"][data-action="${action}"]`)
     const target=row||$('editControls')
     target.focus({preventScroll:true})
   })
 }
 function show(){
   guide.scrollTop=0
   $('inputType').textContent=xbox?'SHOW '+(touch?'TOUCH':'KEYBOARD'):'SHOW XBOX'
   const mappings=$('mappings')
   if(xbox||!touch)controlGuide(mappings,xbox,edit)
   else mappings.innerHTML='<p class="gold">TOUCH · FIXED LAYOUT</p>'+
     touchscreen.map(([action,key])=>'<div class="row">'+action+'<kbd>'+key+'</kbd></div>').join('')+
     '<p class="gold">OPEN WORLD · WEST END</p><p>Tap a car and press Drive. Use the arrows to steer, accelerate or reverse. Tap Cam for a new view or the minimap for a new route. Use Get out or Get in beside your car.</p>'
   mappings.insertAdjacentHTML('beforeend','<p>Start with the Vesper GTR. Unlock cars in the garage with match cash. The garage and Bossman’s share one balance. Stop in a delivery ring to earn cash and lose any pursuit first.</p>')
 }
 show()
 $('editControls').onclick=()=>edit()
 $('inputType').onclick=()=>{xbox=!xbox;show()}
 $('controlsBack').onclick=back
}
let editor
function remap(config,returnTo){
 resetKeys()
 editor=bindingPanel({panel,padActive,...config,done:()=>{
   editor=null
   if(returnTo)return returnTo()
   options(true)
   $('remap').focus({preventScroll:true})
 }})
}
function options(returning){
 if(returning!==true)previous=state
 const sliders=['volume','effectsVolume','voices','music','sensitivity','quality'].map((k,i)=>
   '<label class="row">'+['Master volume','Effects','Team voices','Music','Look sensitivity','Render scale'][i]+'<input id="'+k+'" type="range" min="'+[0,0,0,0,10,50][i]+'" max="'+[100,100,100,100,150,100][i]+'" value="'+settings[k]+'"><output>'+settings[k]+'%</output></label>').join('')
 const sizing='<section id="touchSizes"></section>'
 panel('settings','SETTINGS',`
   ${touch?sizing:''}
   <div class="mixSliders">${sliders}</div>
   <div>
   ${sightRow}
   ${feelRows()}
   <label class="row">Dialogue captions<input type="checkbox" id="captions" ${settings.captions?'checked':''}></label>
   <label class="row">Blood effects<input type="checkbox" id="blood" ${settings.blood?'checked':''}></label>
   <label class="row">Blood on screen<select id="bloodLevel">${bloodLevels.map(v=>'<option value="'+v+'"'+(v===settings.bloodLevel?' selected':'')+'>'+v[0].toUpperCase()+v.slice(1)+'</option>').join('')}</select></label>
   <label class="row">Light flicker<input type="checkbox" id="flicker" ${settings.flicker?'checked':''}></label>
   <div class="timeSettings">
     <div>Time of day <select id="timeMap" aria-label="Map">${Array.from({length:siteCount},(_,i)=>`<option value="${i}">${venuesList[firstVenue(i)]}</option>`).join('')}</select></div>
     <div id="timeOfDay"></div>
     <small>${room?'Host sets the current lighting · Changes apply next match':'Saved per map · Random picks once per match'}</small>
   </div>
   </div>
   ${touch?'':sizing}
   ${previous==='home'?accountRow():''}
   <button id="remap" class="back">REMAP CONTROLS</button>
   <button id="effects" class="back"></button><button class="back">DONE</button>`)
 $('remap').onclick=()=>remap()
 bindSight($('sightPick'),beep)
 bindFeel($)
 if($('resetAccount'))$('resetAccount').onclick=askReset
 const map=$('timeMap')
 map.selectedIndex=site(previous==='paused'?currentMap():venue)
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
 $('bloodLevel').onchange=e=>{settings.bloodLevel=e.target.value;try{localStorage.setItem(bloodLevelKey,settings.bloodLevel)}catch{}}
 $('captions').onchange=e=>{settings.captions=e.target.checked;syncAudio()}
 touchSizes($('touchSizes'))
 dialog.scrollTop=0
 dialog.querySelectorAll('.mixSliders input').forEach(el=>el.oninput=()=>{settings[el.id]=+el.value;syncAudio();el.nextElementSibling.value=el.value+'%';soundIcon()})
 dialog.querySelector('.back:last-child').onclick=back
}
function accountRow(){
 const {level,xp}=progress(careerXP())
 return '<section id="account"><div><small>LEVEL</small><b>'+level+'</b></div><div><small>CAREER XP</small><b>'+showXP(xp)+'</b></div><div><small>CASH</small><b>'+money(cash())+'</b></div><button id="resetAccount">RESET PROGRESS</button></section>'
}
// Wiping the career takes a fresh two-second hold on this screen.
const wipe=resetHold()
let wipeKey=null,wipePad=false
function askReset(){
 wipeKey=null
 panel('reset','RESET PROGRESS?','<p>This clears your XP, levels, unlocked guns and grenades, cash, orders and extra grenades. It cannot be undone.</p><p>You start again with the SW9, pistol and frag. Your clothes, cars, controls and settings stay.</p><button class="cta" id="resetHold"><i></i><span></span></button><button class="back" id="resetCancel">CANCEL</button>',false)
 const hold=$('resetHold')
 hold.onpointerdown=e=>{if(!e.button){hold.setPointerCapture(e.pointerId);wipeKey='pointer'}}
 hold.onpointerup=hold.onpointercancel=hold.onlostpointercapture=()=>{if(wipeKey==='pointer')wipeKey=null}
 hold.onpointermove=e=>{
   const r=hold.getBoundingClientRect()
   if(wipeKey==='pointer'&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))wipeKey=null
 }
 hold.oncontextmenu=e=>e.preventDefault()
 $('resetCancel').onclick=()=>{wipe.cancel();options(true)}
 $('resetCancel').focus({preventScroll:true})
 wipe.open();wipeTick(performance.now())
}
function wipeTick(t){
 if(!$('resetHold'))return
 const {state:step,fill}=wipe.sample(t,wipePad?'pad':wipeKey,!document.hidden&&document.hasFocus())
 if(step==='closed'){options(true);return}
 $('resetHold').firstElementChild.style.width=100*fill+'%'
 const label=step==='release'?'LET GO FIRST':(padActive?'HOLD '+padGlyph('X'):touch?'HOLD':'HOLD R')+'   ·   2 SECONDS'
 if($('resetHold').lastElementChild.textContent!==label)$('resetHold').lastElementChild.textContent=label
 if(step!=='commit')return
 wipe.cancel();wipeKey=null
 const done=resetProgress()
 if(done)forgetGear()
 updateCash();beep()
 panel('resetDone',done?'PROGRESS RESET':'NOT RESET','<p>'+(done?'You are back at level 0 with the SW9, pistol and frag.':'This browser could not save the change, so nothing was cleared.')+'</p><button class="cta" id="resetDone">DONE</button>',false)
 $('resetDone').onclick=()=>options(true)
 $('resetDone').focus({preventScroll:true})
}
let draft=null,controlDraft=null,selectedGear,guestCountdown
function clearDraft(){
 clearInterval(guestCountdown)
 draft=controlDraft=null
}
function prepare(pair,map=venue,role=defend,results=false,guest=null){
 clearDraft()
 draft={pair,map,defend:role,row:0,results,guest,prefs:readGear(),rules:{...matchOptions},times:[...settings.timeOfDay]}
 playMusic('lobby')
 dress()
}
function draftTimes(times=draft.times){
 return {times,choose:(map,mode)=>{times[map]=mode}}
}
function dress(){
 panel('loadout','','',false)
 const label=draft.guest?'READY':creating?'CREATE ROOM':'START MATCH'
 controlDraft=fitting(dialog,draft,venuesList,draftTimes(),beep,back,chooseStop,deploy,label,openSupplies,draft.guest||creating||room?null:practise)
 if(draft.guest){
   // Pick locally while the room is loading. An idle guest can't delay the
   // host until the connection timeout. Later rounds retain this same kit.
   // The grenade shop doesn't stop the clock, or restart it.
   draft.deadline??=performance.now()+30000
   clearInterval(guestCountdown)
   guestCountdown=setInterval(()=>{
     const left=Math.ceil((draft.deadline-performance.now())/1000)
     if(left<=0)deploy()
     else if(state==='supplies')$('supplyDone').textContent='DONE  ·  '+left+' S'
     else $('deploy').querySelector(':scope > span').textContent='READY  ·  '+left+' S'
   },250)
 }
}
// The practice range: this loadout, any gun, no clock and nothing at stake.
let practising=null
function practise(){
 if(state!=='loadout'||!draft||room||creating)return
 const {pair,map,times,defend:role,rules,prefs}=draft
 selectedGear=rememberGear(prefs)
 bringCall(true,prefs.calls?.[pair[0]])
 Object.assign(matchOptions,rules);rememberLevel(rules.bots)
 if(times.some((mode,i)=>mode!==settings.timeOfDay[i])){settings.timeOfDay=times;saveTimes(times)}
 clearDraft()
 practising={pair,map,role}
 venue=rangeVenue
 begin(pair)
}
function leavePractice(){
 const {pair,map,role}=practising
 menu()
 venue=map;defend=role
 prepare(pair,map,role)
}
function rangeMenu(){
 const {guns,melee,throwables,streaks}=rangeStock()
 const row=(title,list,kind)=>'<div class="rangeRow"><h3>'+title+'</h3><div>'+list.map(([id,name,on])=>'<button data-kind="'+kind+'" data-id="'+id+'" aria-pressed="'+!!on+'">'+name+'</button>').join('')+'</div></div>'
 panel('paused','PRACTICE <span>RANGE</span>','<p>Pick anything to try it now. Nothing here counts towards XP, gun parts, challenges or cash.</p>'+
   row('GUNS',guns,'item')+row('MELEE',melee,'item')+row('GRENADES',throwables,'item')+row('KILLSTREAKS',streaks,'streak')+
   '<div class="rangeActions"><button class="cta" id="continue">RESUME</button><button class="back" id="opts">SETTINGS</button><button class="back" id="quit">BACK TO LOADOUT</button></div>',false)
 dialog.className='range'
 for(const b of dialog.querySelectorAll('[data-kind]'))b.onclick=()=>{rangeTake(b.dataset.kind,Number(b.dataset.id));resume()}
 $('continue').onclick=resume;$('opts').onclick=options;$('quit').onclick=leavePractice
 $('continue').focus({preventScroll:true})
}
function deploy(){
 if(state!=='loadout'&&state!=='supplies'||!draft)return
 const {pair,map,times,defend:role,rules,prefs,guest}=draft
 selectedGear=rememberGear(prefs)
 bringCall(!prefs.quiet.includes(pair[0]),prefs.calls?.[pair[0]])
 clearDraft()
 if(guest){begin(pair);return}
 venue=map;defend=role
 Object.assign(matchOptions,rules)
 rememberLevel(rules.bots)
 if(times.some((mode,i)=>mode!==settings.timeOfDay[i])){
   settings.timeOfDay=times
   saveTimes(times)
 }
 if(creating)connect(undefined,matchConfig(pair,map,role))
 else if(room)room.start(matchConfig(pair,map,role))
 else begin(pair,false,true)
}
function chooseStop(){
 beep();state='network'
 const times=[...draft.times],rules={...draft.rules}
 network(dialog,draft.pair,venuesList,draft.map,draft.defend,beep,back,(stop,role)=>{
   Object.assign(draft,{map:stop,defend:role,rules,times})
   dress()
 },rules,draftTimes(times))
 dialog.scrollTop=0
}
function teams(side=null){
 clearDraft()
 playMusic('lobby')
 previous='home'
 const cards=factions.map(f=>'<button class="team" style="--side:'+f.color+'"><img alt=""><div>'+f.name+'</div></button>').join('')
 panel('teams','CHOOSE YOUR FACTION','<div class="gold label">'+teamSize+'V'+teamSize+'    /    RANDOM RIVAL</div><div class="teams">'+cards+'</div>')
 const buttons=[...dialog.querySelectorAll('.team')]
 const poster=getComputedStyle(home).backgroundImage.split('url("')[1].split('")')[0]
 buttons.forEach((button,i)=>{
   if(i<2)button.querySelector('img').src=poster
   button.onclick=()=>{
      beep()
      const pair=[i,rival(i,factions.length)]
      openDressing(i,()=>teams(i),()=>prepare(pair))
   }
 })
 beep()
 if(side!==null)buttons[side].focus({preventScroll:true})
}
// A room is opt-in. Solo Play and the West End never open a connection.
let room,creating=false,onlineLive=false,roomInfo,warning=''
const online=roomUI({panel,beep,host:()=>{creating=true;teams()},join:code=>connect(code),
 leave:menu,seat:i=>room?.seat(i),start:()=>room?.start()})
$('multiplayer').onclick=()=>{if(state==='home'){beep();online.open()}}
const invite=location.hash.match(/^#room=([a-zA-Z0-9-]+)$/)?.[1]
if(invite&&validCode(invite))online.open(normalizeCode(invite))
function matchConfig(pair,stop,role){
 const lighting=settings.timeOfDay[site(stop)]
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
     roomTour=!continuing
     if(state==='finale')lastMatch.show.advance(true)
     roomInfo=info
     venue=info.venue
     const alone=isSolo(venue),flip=!alone&&info.seat>=teamSize
     defend=flip?!info.defend:info.defend
     // In Deathmatch every seat has a crew of its own.
     const order=alone&&lineUp(info.match),pair=alone?[order[info.seat],order[info.seat?0:1]]:flip?[...info.match].reverse():info.match
     if(!info.hosting&&!continuing)prepare(pair,venue,defend,false,info)
     else begin(pair,continuing)
   },
   onPlay(looks){
     if(room!==connection)return
     onlineLooks(looks)
     onlineLive=true
     stockRound(takeSupplies())
     arrive(roomTour)
   },
   onKickoff(){
     if(room===connection&&onlineLive&&!roomInfo.hosting)intro?.cut()
   },
   onInput(seat,packet){if(room===connection&&onlineLive)onlineInput(seat,packet)},
   onFrame(snapshot,ended){
     if(room!==connection||!onlineLive)return
     if(onlineFrame(snapshot,ended)){
       // Also accept a snapshot from an earlier host with no introduction event.
       if(!roomInfo.hosting)intro?.cut()
       if(ended)tick(0)
     }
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
$('controls').onclick=controls;$('challenges').onclick=showChallenges;$('settings').onclick=options;$('play').onclick=()=>teams()
shade.onclick=e=>{if(e.target===shade&&!['paused','over','round','loading'].includes(state))back()}
function lock(){
 if(!touch&&!padActive&&!document.pointerLockElement){
 try{scene.requestPointerLock?.()?.catch(()=>{})}catch{}
 }
}
function resume(){
 heldMouse.clear();resetKeys()
 showControlsOnKit(padActive)
 $('skipReplay').textContent=padActive?hint('match',0)+'   SKIP':'SKIP'
 $('scoreShortcut').textContent=(hint('match',8)+' · '+hint('match','Tab')).toUpperCase()
 dismiss();state='playing';lock();beep();resumeAudio();matchMusic(venue);last=performance.now()
}
let intro,roomTour=false
function arrive(showBrief){
 const guest=room&&!roomInfo.hosting
 const enter=()=>{
   intro=null
   home.hidden=true;hud.hidden=false;$('touch').hidden=!touch
   if(room&&showBrief&&!guest)room.kickoff()
   resume()
 }
 if(!showBrief){enter();return}
 heldMouse.clear();resetKeys()
 home.hidden=true;hud.hidden=true;$('touch').hidden=true
 dismiss();state='flyover'
 const rules=roomInfo?.rules||matchOptions
 intro=approach(venue,venuesList[venue],factions[match[0]],objective(isStash(venue),defend,rules,isSolo(venue)),
   guest,flyThrough,enter,()=>padActive?padGlyph('A'):touch?'TAP':'SPACE',
   {start:()=>levelIntro(briefing(isStash(venue),defend,rules,isSolo(venue))),stop:stopIntro})
}
function begin(i,continuing=false,showBrief=false){
 editor=null
 const connection=room
 onlineLive=false
 lastRound=lastMatch=null;match=i;beep();playMusic(null);lock();panel('loading',venuesList[venue],'<p class="gold">LOADING MATCH…</p>',false)
 setTimeout(async()=>{
 if(venue===3)await lettering
 if(connection!==room||state!=='loading')return
 if(!initialised){init(finish,settle);initialised=true}
 start(i,venue,defend,practising?'PRACTICE RANGE':venuesList[venue],practising?{...matchOptions,rounds:1,turf:false,range:true}:roomInfo?.rules||matchOptions,continuing,room?{...roomInfo,room}:null,selectedGear)
 if(room){
   dialog.querySelector('p').textContent='WAITING FOR PLAYERS…'
   room.ready(currentLook(i[0]))
   return
 }
 // Bought grenades are kept for a real match.
 stockRound(practising?[]:takeSupplies())
 arrive(showBrief)
 },60)
}
function pause(){
 stopAudio();playMusic(null);resetKeys();document.exitPointerLock?.()
 if(practising){rangeMenu();return}
 panel('paused',room?'MATCH LIVE':'PAUSED','<button class="cta" id="continue">RESUME</button>'+shopButton()+'<button class="back" id="keys">CONTROLS</button><button class="back" id="opts">SETTINGS</button><button class="back" id="cameraMode"></button>'+sightRow+'<button class="back" id="quit">LEAVE MATCH</button>',false)
 bindSight($('sightPick'),beep)
 if(room){
   $('continue').insertAdjacentHTML('beforebegin','<p class="gold">The match keeps running.'+(roomInfo.hosting?' Leaving closes the room for everyone.':'')+'</p>')
   if(roomInfo.hosting)$('quit').textContent='CLOSE ROOM'
 }
 $('openShop').onclick=openShop
 const camera=$('cameraMode')
 const label=()=>{camera.textContent=thirdPerson()?'CAMERA · THIRD PERSON':'CAMERA · FIRST PERSON'}
 camera.onclick=()=>{changeView();label()};label()
 $('continue').onclick=resume;$('quit').onclick=menu;$('keys').onclick=controls;$('opts').onclick=options
}
// Keep the payout separate from rendering. Returning from the shop can
// reopen the same results many times without crediting another match.
let lastMatch,lastRound
function roundResults(){
 if(!lastRound)return
 const {title,body}=roundSummary(lastRound,match)
 panel('round',title,body,false)
 $('nextRound').insertAdjacentHTML('afterend',shopButton(true))
 $('openShop').onclick=openShop
 $('openShop').insertAdjacentHTML('afterend',suppliesButton())
 $('supplies').onclick=openSupplies
 if(room&&!roomInfo.hosting){
   $('nextRound').disabled=true
   $('nextRound').textContent='WAITING FOR HOST…'
 }else $('nextRound').onclick=()=>room?room.start(undefined,true):begin(match,true)
 $('quit').onclick=menu
 const first=$('nextRound').disabled?$('openShop'):$('nextRound')
 first.focus({preventScroll:touch})
}
// The deciding event. Pay once here, let go of the pointer and every held
// input, and leave the closing shot running until it ends or is skipped.
let paid=null
function settle(scores,bestStreak,complete,bounty=0){
 if(state!=='playing'&&!onlineLive)return false
 editor=null
 onlineLive=false
 dismiss();scoreboard(false);resetKeys();drag=null
 hud.hidden=false
 state='ending';playMusic(null)
 paid=complete?payMatch(scores,bestStreak,bounty):null
 updateCash()
 document.exitPointerLock?.()
 return true
}
function finish(scores,tags,deaths,stash,bestStreak=0,show=null,series=null){
 if(state!=='ending'&&!settle(scores,bestStreak,!series||series.complete))return
 stopAudio(true);hud.hidden=true
 if(series&&!series.complete){
   playMusic(scores[1]>scores[0]?'defeat':'lobby')
   lastRound=series
   roundResults()
   return
 }
 lastMatch={show,scores,tags,deaths,stash,bestStreak,series,payout:paid,reward:matchReward()}
 if(show)watchFinale()
 else afterFinale()
 // A result belongs to the completed match, even if the film is skipped.
 playMusic(scores[0]===scores[1]?null:scores[0]>scores[1]?'victory':'defeat')
}
function afterFinale(){
 const {reward}=lastMatch
 if(!reward){results();return}
 lastMatch.reward=null
 clearAward()
 panel('report','','',false)
 levelReport(dialog,reward,{still:matchMedia('(prefers-reduced-motion: reduce)').matches,beep,done:results})
}
function watchFinale(){
 dismiss();state='finale'
 lastMatch.show.begin()
 last=performance.now()
}
function advance(skipAll=false){
 if(state==='finale'&&lastMatch.show.advance(skipAll))afterFinale()
}
$('advance').onclick=()=>advance()
$('closing').onclick=()=>{if(state==='ending')skipFinish()}
function randomMatch(previousMap,random=Math.random){
 // Starting one slot past skip gives every other option equal odds.
 const pick=count=>Math.floor(random()*count)
 const other=(count,skip)=>(skip+1+pick(count-1))%count
 // Always travel somewhere new, not to the other mode in the same place.
 const alone=isSolo(previousMap)
 const place=other(teamSites,alone?0:site(previousMap))
 const side=match[0]
 const crews=[side,rival(side,factions.length,random)]
 // Places with both modes draw one of three: Deathmatch, raid or defend.
 const both=bothModes(place),roll=both||isStash(place)?random():0
 // After a free-for-all, the other free-for-all is the natural next stop.
 const map=alone?previousMap===BRENT?ALDERWICK:BRENT:both?inMode(place,roll>=.5):firstVenue(place)
 return {map,crews,defend:isStash(map)&&(both?roll>=.75:roll<.5)}
}
const soloResult=()=>'<div class="soloResult">'+standingsTable(...finalTable())+'</div>'
function results(){
 clearAward()
 const {scores,tags,deaths,stash,bestStreak,payout,show,series}=lastMatch,alone=isSolo(venue)
 const watch=show?'<button class="back" id="watchAgain">▶ &nbsp; WATCH AGAIN &nbsp; / &nbsp; MVP '+show.name+'</button>':''
 const actions=`<div class="matchActions">
   <button class="cta" id="again" aria-label="Rematch" aria-describedby="sameTeams">
     <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/></svg>
     <span>REMATCH<small id="sameTeams">${alone?'Same stage':'Same map &amp; crews'}</small></span>
   </button>
   <button class="cta" id="nextMatch" aria-label="Next Match" aria-describedby="newTeams">
     <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c6 0 7-12 13-12h3m-3-3 3 3-3 3"/></svg>
     <span>NEXT MATCH<small id="newTeams">${alone?venuesList[venue===BRENT?ALDERWICK:BRENT]:'New map &amp; random rival'}</small></span>
   </button>
 </div>`
 const result=series?'<p class="gold">ROUND WINS   /   BEST OF '+series.rounds+'</p>':stash?'<p class="gold">'+(stash.winner===stash.raid?'STASH EXTRACTED':'TIME UP   /   STASH DEFENDED')+'   ·   '+stash.delivered+' / 3 DELIVERED</p>':''
 panel('over',scores[0]===scores[1]?'DRAW':scores[0]>scores[1]?'VICTORY':'DEFEAT',result+(alone?soloResult():'<h3><span style="color:'+factions[match[0]].color+'">'+factions[match[0]].name+' '+scores[0]+'</span> &nbsp; <span style="color:'+factions[match[1]].color+'">'+scores[1]+' '+factions[match[1]].name+' </span></h3>')+'<div class="matchStats"><span>KILLS<b>'+tags+'</b></span><span>DEATHS<b>'+deaths+'</b></span><span>BEST STREAK<b id="matchBest">'+bestStreak+'</b></span><span>EXPERIENCE<strong id="matchXP">'+matchXP(tags)+'</strong></span></div>'+receipt(payout)+shopButton(true)+suppliesButton()+'<p class="saveInfo">'+saveNote()+'</p>'+actions+watch+'<button class="back" id="quit">MAIN MENU</button>',false)
 $('openShop').onclick=openShop
 $('supplies').onclick=openSupplies
 if(show)$('watchAgain').onclick=watchFinale
 $('quit').onclick=menu
 if(room&&!roomInfo.hosting){
   dialog.querySelector('.matchActions').outerHTML='<p class="gold">Waiting for the host to start another match…</p>'
   $('quit').textContent='LEAVE ROOM'
   return
 }
 $('again').onclick=()=>prepare(match,venue,defend,true)
 $('nextMatch').onclick=()=>{
   const next=randomMatch(venue)
   prepare(next.crews,next.map,next.defend,true)
 }
 $('again').focus({preventScroll:touch})
}
$('shopPrompt').onclick=()=>{if(state==='playing'&&!useHall()&&nearCounter())openShop()}
// A second finger can suppress the synthetic click on touch screens,
 // especially after dragging the movement stick through a rotation.
const pauseMatch=()=>{if(state==='playing')pause()}
$('pause').onpointerup=e=>{
 if(e.pointerType==='mouse')return
 const rect=$('pause').getBoundingClientRect()
 if(e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom)pauseMatch()
}
$('pause').onclick=pauseMatch
// Touch acts on contact, since a thumb on the stick can swallow the click.
const callCrew=()=>{if(state==='playing')keys.answer=true}
$('support').onclick=callCrew
$('support').onpointerdown=e=>{if(e.pointerType!=='mouse')callCrew()}
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&state==='playing')pause()}
window.onblur=()=>{if(state==='playing')pause();drive?.pause()}
$('skipReplay').onclick=skipReplay
$('board').onclick=()=>{if(state==='playing')toggleScores()}
$('scores').onclick=()=>scoreboard(false)
// A click can start and end between two rendered frames. Keep that edge
// briefly, separately from the held state used by continuous fire.
function trigger(on){
 if(on&&!keys.fire)keys.fireTap=.13
 keys.fire=+on
}
function gameplay(code,on){
 if(!code)return
 if(code==='Mouse0'){trigger(on);return}
 if(code==='Mouse2'){keys.aim=+on;return}
 // Jump and answer are consumed once by the next simulation step.
 if(!on){
   if(code==='Digit3')releaseThrow()
   if(code!=='Space')keys[code]=0
   return
 }
 if(code==='Tab'||code==='Select'){cancelThrow();toggleScores();return}
 if(code==='Space'&&!$('killcam').hidden){skipReplay();return}
 if(code==='KeyZ'||code==='Mouse1'){if(!scoresOpen())keys.ping=true;return}
 if(code==='KeyQ'){changeView();return}
 if(code==='KeyH'){switchSide();return}
 if(code==='KeyE')keys.answer=true
 if(code==='WheelUp'||code==='WheelDown'){cycleSlot(code==='WheelUp'?-1:1);return}
 keys[code]=1
 if(code==='KeyF'&&!useHall()&&nearCounter())openShop()
 if(['Digit1','Digit2','Digit5'].includes(code))kitAction(Number(code.at(-1)))
 if(code==='Digit3')beginThrow()
 if(code==='Digit4')cycleThrow()
 if(code==='KeyV')kitAction(5)
 if(code==='KeyR')press()
 if(code==='KeyC')keys.slide=true
}
document.onkeydown=e=>{
 if(intro){
   if(!e.altKey&&!e.metaKey&&!e.ctrlKey){
     e.preventDefault()
     if(!e.repeat&&['Space','Enter','Escape','NumpadEnter'].includes(e.code))intro.advance()
   }
   return
 }
 if(closet?.key(e))return
 if(drive){drive.key(e,true);return}
 if(state==='ending'){
   e.preventDefault()
   if(!e.repeat&&['Space','Enter','NumpadEnter','Escape'].includes(e.code))skipFinish()
   return
 }
 // A key still held from the match must not press a results button.
 if(['over','round','report'].includes(state)&&e.repeat&&['Space','Enter','NumpadEnter'].includes(e.code)){e.preventDefault();return}
 if((state==='over'||state==='round')&&['KeyG','KeyJ'].includes(e.code)&&!e.metaKey&&!e.ctrlKey&&!e.altKey){
   e.preventDefault();if(!e.repeat)$(e.code==='KeyG'?'openShop':'supplies')?.click();return
 }
 if(state==='report'&&e.code==='Escape'){e.preventDefault();if(!e.repeat)$('reportDone')?.click();return}
 if(state==='reset'){
   if(e.code==='KeyR'){e.preventDefault();wipeKey='KeyR';return}
   if(e.code==='Escape'){e.preventDefault();$('resetCancel').click();return}
 }
 if(state==='resetDone'&&e.code==='Escape'){e.preventDefault();$('resetDone').click();return}
 if(state==='loadout'&&!e.metaKey&&!e.ctrlKey&&!e.altKey){
   const hot={Enter:0,NumpadEnter:0,Escape:1,KeyF:2,KeyT:3,KeyQ:4,KeyE:5,KeyG:8,KeyH:11,KeyR:7,KeyP:10}
   const direction=e.code.startsWith('Arrow')?e.code:''
   if(direction||Object.hasOwn(hot,e.code)){
     e.preventDefault()
     if(!e.repeat||direction)controlDraft(direction,i=>hot[e.code]===i)
     return
   }
 }
 if(state==='bindings'&&editor.waiting()){
   e.preventDefault()
   if(!e.repeat)editor.capture('key',e.code)
   return
 }
 if(state==='finale'){
   e.preventDefault()
   if(!e.repeat&&['Space','Enter','Escape'].includes(e.code))advance(e.code==='Escape')
   return
 }
 if(state==='playing'&&scoresOpen()&&e.code==='Escape'){scoreboard(false);return}
 if(e.code==='Escape'||e.code==='KeyP'){
   if(e.repeat)return
   if(state==='playing')pause()
   else if(state==='paused')resume()
   else if(!['over','round','loading','home'].includes(state))back()
 }else if(state==='playing'){
   const board=e.key==='Select'||(e.target===$('board')&&e.code==='Enter')
   const action=board?'Select':resolve('match',e.code)
   if(!e.metaKey&&!e.altKey)e.preventDefault()
   if(!e.repeat)gameplay(action,true)
 }
}
document.onkeyup=e=>{
 if(e.code==='KeyR'&&wipeKey==='KeyR')wipeKey=null
 if(drive)drive.key(e,false)
 else if(state==='playing')gameplay(resolve('match',e.code),false)
}
let lastScroll=-Infinity
const wheelCode=e=>e.deltaY<0?'WheelUp':'WheelDown'
scene.addEventListener('wheel',e=>{
 if(state!=='playing'||e.ctrlKey||!e.deltaY)return
 e.preventDefault()
 if(e.timeStamp-lastScroll<105)return
 lastScroll=e.timeStamp
 const input=resolve('match',wheelCode(e))
 gameplay(input,true)
 if(input==='Digit3')gameplay(input,false)
},{passive:false})
let capturedClick=false
window.addEventListener('mousedown',e=>{
 if(state!=='bindings'||!editor.waiting()||e.target.closest?.('#cancelBinding'))return
 if(e.sourceCapabilities?.firesTouchEvents)return
 e.preventDefault();e.stopPropagation()
 capturedClick=e.button===0
 editor.capture('key','Mouse'+e.button)
},true)
window.addEventListener('click',e=>{
 if(capturedClick){capturedClick=false;e.preventDefault();e.stopPropagation()}
},true)
window.addEventListener('contextmenu',e=>{
 if(state==='bindings'||state==='playing')e.preventDefault()
})
window.addEventListener('wheel',e=>{
 if(state==='bindings'&&editor.waiting()&&e.deltaY){
   e.preventDefault();editor.capture('key',wheelCode(e))
 }
},{passive:false})
// Pointer Events report a second mouse button as a move while the first
// is down. Handle those edges as well as normal mouse events, only once.
const heldMouse=new Set()
function mouseButton(button,on){
 if(state!=='playing'||button<0||button>4||heldMouse.has(button)===on)return
 if(on)heldMouse.add(button)
 else heldMouse.delete(button)
 gameplay(resolve('match','Mouse'+button),on)
}
scene.onauxclick=e=>{if(state==='playing'&&e.button===1)e.preventDefault()}
scene.onmousedown=e=>{
 if(intro&&e.button===0){intro.advance();e.preventDefault();return}
 if(state!=='playing'||e.sourceCapabilities?.firesTouchEvents)return
 if(!document.pointerLockElement)lock()
 e.preventDefault()
 mouseButton(e.button,true)
}
window.addEventListener('mouseup',e=>{
 if(capturedClick)setTimeout(()=>{capturedClick=false},0)
 if(!e.sourceCapabilities?.firesTouchEvents)mouseButton(e.button,false)
})
document.onmousemove=e=>{if(state==='playing'&&!touch&&(document.pointerLockElement||e.target===scene))look(e.movementX,e.movementY)}
let drag
scene.onpointerdown=e=>{if(touch&&e.pointerType!=='mouse')drag=e}
scene.onpointermove=e=>{
 if(e.pointerType==='mouse'&&e.button>=0&&heldMouse.size){
   mouseButton(e.button,!!(e.buttons&[1,4,2,8,16][e.button]))
 }
 if(drag?.pointerId===e.pointerId){look((e.clientX-drag.clientX)*2,(e.clientY-drag.clientY)*2);drag=e}}
scene.onpointerup=scene.onpointercancel=()=>drag=null
$('fire').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);trigger(true)}
$('fire').onlostpointercapture=()=>trigger(false)
$('aim').onclick=()=>keys.aim=!keys.aim
const crouchButton=$('slide')
crouchButton.onpointerdown=e=>{
 if(state!=='playing'||keys.touchCrouch!=null)return
 crouchButton.setPointerCapture(e.pointerId)
 keys.touchCrouch=e.pointerId
 keys.slide=true
}
crouchButton.onpointerup=crouchButton.onpointercancel=crouchButton.onlostpointercapture=e=>{
 if(keys.touchCrouch===e.pointerId)delete keys.touchCrouch
}
$('jump').onpointerdown=()=>keys.Space=true;$('reload').onclick=press
let stick=$('stick')
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId)){
 const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
 const travel=.35*b.width,r=Math.max(travel,Math.hypot(x,y))
 keys.x=x/r;keys.y=y/r;keys.stickSprint=r>.42*b.width
 stick.firstChild.style.transform='translate('+keys.x*travel+'px,'+keys.y*travel+'px)'}}
stick.onlostpointercapture=()=>{keys.x=keys.y=keys.stickSprint=0;stick.firstChild.style.transform=''}
const padActions={pause,resume,back,flyover:()=>intro?.advance(),locker:(...args)=>closet?.controller(...args),loadout:(dir,hit)=>controlDraft(dir,hit),capture:edges=>{
 if(!editor?.waiting())return false
 if(edges&(1<<9))editor.cancel()
 else if(edges)editor.capture('pad',31-Math.clz32(edges&-edges))
 return true
},shop:openShop,advance,finish:skipFinish,drive:(...a)=>drive?.controller(...a),disconnect:()=>drive?.disconnect(),wipe:held=>{wipePad=held},cancelWipe:()=>$('resetCancel')?.click()}
let last=0
function frame(t){
 requestAnimationFrame(frame);pollController(state,t,padActions)
 const dt=Math.max(0,Math.min(.25,(t-last)*.001))
 if(drive)drive.frame(dt)
 else if(state==='playing')tick(dt)
 else if(state==='ending')tick(dt)
 else if(onlineLive&&!intro){resetKeys();tick(dt)}
 else if(state==='finale'){if(lastMatch.show.draw(dt))afterFinale()}
 else if(state==='reset')wipeTick(t)
 else if(!home.hidden)animate(t)
 last=t
}
requestAnimationFrame(frame)
