import {followView} from './shoulder.js'
import {shake,closeness,slowdown,shotShake,hitShake,blastShake,stopShake} from './pad-feel.js'
import {hitArcs} from './hit-arcs.js'
import {plan as vaultPlan,lift,climbable,topOf,highest,pace as vaultPace} from './vault.js'
import {SUPPRESSOR,parts as gunParts,fittedBits,fittedRows,recordGun} from './attachments.js'
import {handling,sprintPace,healWait,markTime,radarShare,noticeDelay} from './perks.js'
import {track} from './challenges.js'
import {isTurf,turfGoal,turfRound,turfVisuals,zoneRadius,zoneSpots} from './turf.js'
import {command,respond,order as standingOrder,interest,pacing,escorts} from './squad.js'
import {closingShot,outcome} from './round-finish.js'
import {fallenCrew,deathGrade} from './downed.js'
import {createSupport,calls,callOf,wiseSeconds} from './support.js'
import {bikeHit} from './two-up.js'
import {boxHit,shielded,dimReach,bountyPay} from './crew-jobs.js'
import {callPhone} from './call-phone.js'
import {botWeapon,botThrow,rearm} from './bot-kit.js'
import {rushes,dealGuns,rushWeapon,runIn,appeal} from './rush.js'
import {profile,accuracy} from './difficulty.js'
import {hint as controlHint} from './bindings.js'
import {StanceHold} from './stance.js'
import {matchSync,validSnapshot,locate} from './match-sync.js'
import {interior,maxHallCells} from './indoor.js'
import {districtLife} from './district-life.js'
import {boroughLife} from './borough-life.js'
import {surfaceDamage} from './impacts.js'
import {newSeries} from './series.js'
import {highlights} from './highlights.js'
import {finale} from './finale.js'
import {recordReplayHit,capture,drawReplay,resetReplay,replayHUD,hasReplay,replayCues,killSeconds,replayDelay,baseRespawn,playerRespawn,extraReplay} from './replay.js'
import {Detection,target,radarPoint} from './detection.js'
import {costume,jacket,disguise} from './match-dress.js'
import {setupScores,roundPortraits,recordKill,refreshScores,scoresOpen} from './scores.js'
import {startAwards,awardAssist,awardKill,awardNote,awardChallenge,clearAward,updateAward,finishAward} from './kill-award.js'
import {granary,pembury} from './new-districts.js'
import {square,SQUARE} from './square.js'
import {counters,atShop,shopHint,markShops} from './counter.js'
import {currentLook,owns,unlocked,matchCapacity,money,streakBonus,supplyTypes} from './progression.js'
import {required} from './ranks.js'
import {validKit,cycle,category,rack,throwPower,MELEE_ROW,THROW_ROW} from './loadout.js'
import {hint} from './bindings.js'
import {pistolPose,riflePose,followWrists} from './poses.js'
import {thames} from './thames.js'
import {uzi as singleUzi,dualUzi} from './uzi.js'
import {kit,kitBar,signatures,SW9,PISTOL,SHOTGUN,SNIPER,MELEE,STUN_GRENADE,GRENADE,STUN_GUN,TASER,SKORPION,SAWN_OFF,CROSSBOW,UZI,DUAL_UZI} from './kit.js'
import {skorpion} from './skorpion.js'
import {sawnOff} from './sawn-off.js'
import {crossbow} from './crossbow.js'
import {boltFlight} from './bolt-flight.js'
import {clearEffects,disorient,overlay as tacticalOverlay} from './tactical.js'
import {createGadgets} from './gadgets.js'
import {gadgetModel,gadgetPose} from './gadget-models.js'
import {gadgetSound} from './gadget-audio.js'
import {extraModel} from './props.js'
import {ESTATE,estate,estateHeight,estateLimit,estateWidth} from './estate.js'
import {isStash,isSolo,soloGoal,site,HYDE_PARK,WESTFIELD,GRANARY,PEMBURY,REGENT,SOHO,BRENT,venueKeys} from './venues.js'
import {regent,soho} from './west-end.js'
import {isRoof,westEnd,roofHeight,roofLimit,canopyLimit,underCanopy} from './west-end-ground.js'
import {fortMove,fortDrop,fortHint,fortClearance,fortLimit,ladderPose,deckY as fortHeight} from './park-fort.js'
import {hydePark} from './hyde-park.js'
import {westfield} from './westfield.js'
import {parkingEffects,carSurface} from './parking.js'
import {DECK,isRamp,deckHeight,deckBarriers,deckStep,deckLimit,linkRamps,debrisHeight} from './decks.js'
import {matchWarnings} from './match-goals.js'
import {extractionTarget,stashRound,stashVisuals} from './stash.js'
import {defenderDelay,chooseReturn,openExit,forgetReturns} from './stash-returns.js'
import {halfLength,fullLength,gridZ,openingZ} from './bounds.js'
import {lineUp,personOf,soloTeam,standing,leader,openingPlaces,nextPlace,forgetPlaces} from './solo.js'
import {tower,noHall} from './towers.js'
import {matchCue,gangLine,dogLine,cueLoop,flashRinging,signalPing,contactSound,breathing,playerHurt,resetPlayerAudio,loadAudio,syncAudio,beginAudio,fireSound,swish,breakSound,footsteps,reloadSound,cancelReload,mixMatch,tagged} from './audio.js'
import {bloodEffects,bloodLevels} from './blood.js'
import {shotReplay,recordShot,resetShots} from './shot-replay.js'
import {breakables} from './breakables.js'
import {shelterPoints,resetCover,moveForCover} from './cover.js'
import {startFall,animateFall,resetPose,gait} from './motion.js'
let coverWorld,film,venueName,series,skill=profile(1)
import {atmosphere} from './ambience.js'
import {deckMove,stairX,elevation} from './gallery.js'
import {optics,sunlight,districtLighting} from './light.js'
let resolveScene,edges=true
// Smooth edges for the Deathmatch stages, until a computer shows it cannot keep up.
const smoothEdges=()=>{if(autoScale<.86)edges=false;return edges&&settings.quality>=70&&isSolo(active)}
import {prepareLight,defaults,times} from './daylight.js'
import {bakeStage} from './static.js'
import {chinatown} from './chinatown.js'
import {foregroundTint} from './finish.js'
import {matchEffects,monitor,handMotion} from './feedback.js'
import {tube,tubeHeight,tubeLimit} from './tube.js'
import {arcade} from './arcade.js'
import {factions,teamSize} from './factions.js'
import * as T from 'three'
import {buildWorld,blockers,pi} from './world.js'
import {character,viewModel} from './models.js'
export const settings={volume:60,music:48,voices:100,effectsVolume:85,captions:true,blood:true,bloodLevel:'light',sensitivity:60,quality:100,cinema:true,flicker:true,timeOfDay:[...defaults]},keys={}
const $=s=>document.getElementById(s),rand=Math.random,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
let steps=0,arc=0,ribbonTime=0,drift=0,nod=0,run=0,walk=0,swing=0,velocitySwing=0,tilt=0
let lastKiller=null
const stanceHold=new StanceHold()
const slideTime=.85,pushTime=.095
let followSprint=false,sprintMemory=0
let crouched=false,prone=false,slideCrouch=false,low=0,slide=0,slideLock=0,slidePose=0,sx=0,sz=0,drop=0,damp=0
let vault=null,vaultWish=0
let vx=0,vz=0,pace=0,landing=0,grounded=true,rise=0,altitude=0
let slow=0,frameCost=0,frameCount=0,autoScale=1,software=false,renderer,scene,cam,hands,eye,models=[],actors=[],player,gun,finish,clock,time,scores,streak,bestStreak,tags,deaths,feed=[],bursts=[],yaw,pitch,aim,bob,kick,hurt,hit,reload,rounds,notice,ac,noise,grid=[]
const rosters=[],teamColor=[],names=[]
export function resetKeys(){
 cancelThrow()
 stanceHold.clear()
 Object.keys(keys).forEach(k=>delete keys[k])
}
function tone(hz,end,dur,vol,type='sine'){
 if(!ac||!settings.volume||!settings.effectsVolume)return
 let t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain()
 o.type=type;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,t+dur)
 g.gain.value=vol*settings.volume*settings.effectsVolume/10000;g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 o.connect(g).connect(ac.destination);o.start();o.stop(t+dur)
}
export function enableAudio(){
 if(!window.AudioContext)return
 if(!ac){
 ac=new AudioContext()
 // Some browsers require a page gesture before allowing audio from a gamepad.
 if(ac.state==='suspended'&&document.body.classList.contains('gamepad')){
   const hint=$('audioUnlock')
   const unlock=()=>{if(ac.state==='suspended')ac.resume()}
   const ready=()=>{
     if(ac.state!=='running')return
     hint.hidden=true
     window.removeEventListener('pointerdown',unlock)
     window.removeEventListener('keydown',unlock)
     ac.removeEventListener('statechange',ready)
   }
   hint.hidden=false
   window.addEventListener('pointerdown',unlock)
   window.addEventListener('keydown',unlock)
   ac.addEventListener('statechange',ready)
 }
 noise=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate)
 let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=rand()*2-1}
 loadAudio(ac,settings);syncAudio()
 if(ac.state==='suspended')ac.resume()
}
export function beep(){
 enableAudio();tone(420,850,.11,.14)
}
function pop(vol){
 if(!ac||!settings.volume||!settings.effectsVolume)return
 let t=ac.currentTime,s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter()
 s.buffer=noise;f.frequency.value=2200;f.frequency.exponentialRampToValueAtTime(150,t+.16)
 g.gain.value=vol*settings.volume*settings.effectsVolume/10000;g.gain.exponentialRampToValueAtTime(.0001,t+.18)
 s.connect(f).connect(g).connect(ac.destination);s.start();tone(165,39,.17,vol*.67)
}
let sync,ended=false,shot=-1,shotPower=0
// closing runs the hold after the deciding event. settled stays set until the
// next round starts, so one result can never be recorded or paid twice.
let mobile,closing=null,settled=false,settle,support,fallen,grade,flashSeen=0,stunSeen=0
const follow=followView()
const flights=new Map()
export function endOnline(){
 sync=null
 for(const flight of flights.values())flight.clear()
}
export function onlineInput(seat,packet){sync?.receive(seat,packet)}
export function onlineSeats(seats){
 if(!sync)return
 if(settled){sync.seats(seats);return}
 const departed=actors.filter(a=>a.human&&!seats.includes(a.netId))
 sync.seats(seats)
 for(const a of departed){
   for(const t of actors)t.contributors?.delete(a)
   actorBadge(a)
   message(names[a.team][a.n].toUpperCase()+' LEFT   /   AI TAKES OVER',2)
   if(!sync.guest&&!a.dead&&(a.fort||a.upper&&!active)){
     // Return a vacated ladder or gallery seat to the bot navigation grid.
     if(stash?.carrier===a)Object.assign(a,fortDrop(a),{y:0,fort:false,chute:0})
     else spawn(a)
   }
 }
}
let warnings
let hall,radius=15,gridWidth=29,stash=null,stashView,parking,turf=null,turfView,range=false
// place answers for stages with floors above floors. Elsewhere it is null, and
// a.upper is only true or false. Here a.upper is the height being stood on.
let place=null,solo=false,openers=[]
const heightOf=p=>p.y??(typeof p.upper==='number'?p.upper:0)
// feet is given only while somebody is climbing. Low things then let them by.
function free(x,z,upper=false,feet=null){
 if(place)return place.free(x,z,+upper||0,blockers,feet===null?0:highest)
 if(active===WESTFIELD&&(upper?Math.abs(z)>=40:isRamp(x,z)))return false
 const inBounds=Math.abs(x)<radius-.25||!upper&&x>=radius-.25&&x<hall.x+hall.depth-.36&&Math.abs(z)<hall.half-.36
 return inBounds&&Math.abs(z)<halfLength-.65&&!blockers.some(b=>!b.gone&&(b.deck==null||b.deck===+upper)&&Math.abs(x-b.x)<b.w*.5+.36&&Math.abs(z-b.z)<b.d*.5+.36&&!(feet!==null&&climbable(b,x,z,feet)))
}
// Open ground that somebody could have walked to, so a climb never leads into
// a closed-off corner. Worked out again whenever the walls change.
let walked=null
function onFoot(p){
 if(place){
   const {tower}=maps[active],[x,z,y]=tower.pads[0]
   tower.walked??=place.reach({x,z,y})
   for(const i of tower.walked){const n=grid[i];if(Math.abs(n.y-p.y)<.6&&Math.abs(n.x-p.x)<1.2&&Math.abs(n.z-p.z)<1.2&&place.step(p,n,blockers))return true}
   return false
 }
 if(!walked){
   walked=new Set()
   for(const s of [1,-1]){
     let from=null,near=Infinity
     for(const c of grid)if(c.open&&!c.upper){const d=Math.hypot(c.x,c.z-s*openingZ);if(d<near){near=d;from=c}}
     if(!from||walked.has(from))continue
     walked.add(from)
     const list=[from]
     while(list.length)for(const j of list.pop().edges)if(!walked.has(grid[j])){walked.add(grid[j]);list.push(grid[j])}
   }
 }
 for(const c of walked)if(Math.abs(c.x-p.x)<1.2&&Math.abs(c.z-p.z)<1.2&&!!c.upper===!!p.upper&&clearWalk(p,c))return true
 return false
}
// What the player would go over by jumping this way, if anything.
function climbAhead(a,dx,dz){
 if(a.fort||a.chute||a.upper&&!place&&active!==WESTFIELD)return null
 const y=a.y??0,upper=place?y:active===WESTFIELD&&!!a.upper
 const floor=(x,z)=>place?place.under(x,z,y):active===WESTFIELD?upper?deckHeight(x,z):0:ground(z)
 const level=(x,z)=>{const h=floor(x,z);return h!==null&&Math.abs(h-y)<.6}
 return vaultPlan(a,dx,dz,{
   at:(x,z,climb)=>level(x,z)&&free(x,z,place?floor(x,z):upper,climb?y:null),
   top(x,z){
     if(place)return place.crest(x,z,y,blockers,highest)-y
     let top=0
     for(const b of blockers)if(!b.gone&&(b.deck==null||b.deck===+upper)&&Math.abs(x-b.x)<b.w*.5+.36&&Math.abs(z-b.z)<b.d*.5+.36&&climbable(b,x,z,y))top=Math.max(top,topOf(b,x,z)-y)
     return top
   },
   land:(x,z)=>onFoot({x,z,y:floor(x,z),upper})
 })
}
function ground(z){return active===2?tubeHeight(z):active===ESTATE?estateHeight(z):isRoof(active)?roofHeight(z):0}
function shift(a,dx,dz,dt=0,climb=false){
 // Once over something low, keep going until clear of it. Nobody gets stuck.
 if(climb)a.over=true
 // A guest put back part of the way over by the host gets out the same way.
 else if(a.over||a.human||a===player){
   if(free(a.x,a.z,place?a.y:a.upper))a.over=false
   else climb=a.over||free(a.x,a.z,place?a.y:a.upper,a.y??0)
 }
 if(climb&&(a.fort||a.upper===true&&!active))climb=false
 const feet=climb?a.y??0:null
 if(place){place.move(a,dx,dz,blockers,climb?highest:0);a.ride=dt&&!(a===player?altitude:a.air)?place.ride(a,dt,blockers):0;a.upper=a.y;return}
 if(!climb&&active===HYDE_PARK&&(a===player||a.human)&&fortMove(a,dx,dz,dt))return
 if(!climb&&!active&&(a===player||a.human||a.riding)&&deckMove(a,dx,dz,dt))return
 if(active===WESTFIELD){
   const open=climb?(x,z,upper)=>free(x,z,upper,feet):free
   if(dx)deckStep(a,a.x+dx,a.z,open)
   if(dz)deckStep(a,a.x,a.z+dz,open)
   return
 }
 if(free(a.x+dx,a.z,false,feet))a.x+=dx
 if(free(a.x,a.z+dz,false,feet))a.z+=dz
 if(active===2||active===ESTATE||isRoof(active))a.y=ground(a.z)
}
function eyeHeight(a){
 if(a.dog)return (a.y??0)+(a.bike?1.15:a.tough?a.mid:.62)
 // Bot visibility, impact checks and the player's view share this height.
 return 1.59+(a.y??0)+(a===player?altitude-low*.77:a.human?a.air-.77*a.duck:-.565*(a.duck||0))-.46*(a.prone||0)
}
function blockedReport(a){
 const r=Math.max(.01,dist(a,player)),ear=eyeHeight(player),height=eyeHeight(a)
 return wall(player,(a.x-player.x)/r,(a.z-player.z)/r,(height-ear)/r,ear)<r-.08
}
function sight(a,b,eye=eyeHeight(a)){
 const r=Math.max(.01,dist(a,b))
 const other=eyeHeight(b)
 return !gadgets.blocks(a,b,eye,other)&&wall(a,(b.x-a.x)/r,(b.z-a.z)/r,(other-eye)/r,eye)>r
}
function wall(a,dx,dz,dy=0,eyeY=eyeHeight(a),shot=false,contact=null){
 if(place)return place.ray(a,dx,dz,dy,eyeY,95,blockers)
 let max=active===WESTFIELD?deckLimit(a,dx,dz,dy,eyeY):active===ESTATE?estateLimit(a.z,eyeY,dz,dy):isRoof(active)?roofLimit(a.z,eyeY,dz,dy):active===2?tubeLimit(a.x,a.z,eyeY,dx,dz,dy):95
 if(active===HYDE_PARK)max=fortLimit(a,dx,dz,dy,eyeY,max)
 if(westEnd(active))max=canopyLimit(active,a,dx,dz,dy,eyeY,max)
 let parked,vehicleAt
 if(!active&&dy){
   const t=((dy>0?4.2:4.84)-eyeY)/dy
   if(t>0&&Math.abs(a.z+dz*t)<1.95&&Math.abs(a.x+dx*t)<7.5)max=t
 }
 for(let b of blockers){
 if(b.gone||shot&&b.prop)continue
 let x=(b.x-a.x)/(dx||.00001),z=(b.z-a.z)/(dz||.00001),w=b.w*.5/Math.abs(dx||.00001),d=b.d*.5/Math.abs(dz||.00001)
 let enter=Math.max(0,x-w,z-d),exit=Math.min(x+w,z+d)
 if(enter>exit||enter>=max)continue
 const base=b.deck===1?DECK:0
 if(base&&eyeY+dy*enter<base)continue
 if(b.vehicle){
   const at=carSurface(b.vehicle,a,dx,dz,dy,eyeY,enter,exit)
   if(at<max){max=vehicleAt=at;parked=b.vehicle}
   continue
 }
 if(shot&&b.car&&eyeY+dy*enter>base+1.04){
   // The narrower upper body is recessed from the bumper.
   const u=(b.z-.13-a.z)/(dz||.00001)
   const side=.874/Math.abs(dx||.00001),end=1.376/Math.abs(dz||.00001)
   const at=Math.max(0,x-side,u-end)
   if(at<=Math.min(x+side,u+end)&&eyeY+dy*at<=b.h)max=Math.min(max,at)
   if(dy<0&&eyeY+dy*exit<=base+1.04)max=Math.min(max,(base+1.04-eyeY)/dy)
   continue
 }
 if(eyeY+dy*enter<=b.h)max=enter
 else if(dy<0&&eyeY+dy*exit<=b.h)max=Math.min(max,(b.h-eyeY)/dy)
 }
 if(contact)contact.vehicle=vehicleAt===max?parked:null
 return max
}
// Reuse the queue for all agents. Choose the furthest clear point on the
// short route so diagonal movement does not alternate between grid axes.
const gridCells=(2*estateWidth-1)*(2*gridZ+1)
const previous=new Int16Array(gridCells*2+maxHallCells),queue=new Int16Array(previous.length)
function clearWalk(a,b){
 if(place)return Math.abs(heightOf(a)-heightOf(b))<.6&&place.step({x:a.x,z:a.z,y:heightOf(a)},{x:b.x,z:b.z,y:heightOf(b)},blockers)
 if(active===WESTFIELD&&!!a.upper!==!!b.upper)return false
 const dx=b.x-a.x,dz=b.z-a.z
 for(const o of blockers){
   if(o.gone||o.deck!=null&&o.deck!==Number(!!a.upper))continue
   const tx=(o.x-a.x)/(dx||1e-7),tz=(o.z-a.z)/(dz||1e-7)
   const hx=(o.w*.5+.36)/Math.abs(dx||1e-7),hz=(o.d*.5+.36)/Math.abs(dz||1e-7)
   if(Math.max(0,tx-hx,tz-hz)<=Math.min(1,tx+hx,tz+hz))return false
 }
 return true
}
function path(a,target){
 if(place)return place.path({x:a.x,z:a.z,y:heightOf(a)},{x:target.x,z:target.z,y:heightOf(target),upper:heightOf(target)},blockers)
 if(clearWalk(a,target))return target
 const index=p=>{
   const upper=active===WESTFIELD&&p.upper,edge=upper?39:gridZ
   if(!upper&&Math.round(p.x)>=radius&&Math.abs(p.z)<hall.half){
     return hall.cell(Math.min(Math.round(p.x),hall.x+hall.depth-1),clamp(Math.round(p.z),1-hall.half,hall.half-1))
   }
   return (upper?gridCells:0)+(Math.round(clamp(p.z,-edge,edge))+gridZ)*gridWidth+Math.round(clamp(p.x,1-radius,radius-1))+radius-1
 }
 const from=index(a)
 let to=index(target)
 if(!grid[to].open&&grid[to].edges.length)to=grid[to].edges[0]
 previous.fill(-1);previous[from]=from;queue[0]=from
 for(let n=0,last=1;n<last;n++){
  let i=queue[n]
  if(i===to){
   while(i!==from){
    const point=grid[i]
    if(previous[i]===from&&active===WESTFIELD&&a.upper&&!point.upper){
      // Cross the seam before stopping to repath at the bottom of a ramp.
      return {x:point.x,z:point.z+Math.sign(point.z)*.65}
    }
    if(previous[i]===from||dist(a,point)<7&&clearWalk(a,point))return point
    i=previous[i]
   }
   return target
  }
  for(const j of grid[i].edges)if(previous[j]===-1){queue[last++]=j;previous[j]=i}
 }
 return target
}
export function init(end,decided){
 finish=end;settle=decided
 fallen=fallenCrew($('fallen'));grade=deathGrade($('scene'),$('deathFlash'))
 const probe=document.createElement('canvas').getContext('webgl2')
 const info=probe?.getExtension('WEBGL_debug_renderer_info')
 const fallback=info&&/swiftshader|llvmpipe/i.test(probe.getParameter(info.UNMASKED_RENDERER_WEBGL))
 probe?.getExtension('WEBGL_lose_context')?.loseContext()
 renderer=new T.WebGLRenderer({canvas:$('scene'),antialias:!fallback,alpha:false,powerPreference:'high-performance'});renderer.autoClear=false
 const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
 software=debug&&/swiftshader|llvmpipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
 resolveScene=optics(renderer,software)
 scene=new T.Scene();cam=new T.PerspectiveCamera(68,1,.045,180);cam.rotation.order='YXZ'
 effects=matchEffects(scene)
 gunfire=shotReplay(scene,effects.textures,effects.lights,settings)
 bolt=boltFlight(scene,sampleHit,(target,head)=>{boltShot(player,target);damage(player,target,kit[CROSSBOW].points,undefined,undefined,head)})
 gadgets=createGadgets(scene,settings,{wall,eyeHeight,tone,damage,message,ended:matchOver,crowd,
   // On the stages with several floors a grenade goes through a window, not past it.
   through:(p,dx,dy,dz,reach)=>{if(place)propHit(p,p.y,dx,dy,dz,reach)},
   felt:(slot,at)=>{if(slot===GRENADE&&player&&!player.dead)blastShake(Math.hypot(at.x-player.x,at.z-player.z,at.y-(player.y||0)))},
   shatter:at=>{if(place&&!sync?.guest)props.blast(at,3.6,(a,b)=>{const r=Math.max(.01,Math.hypot(b.x-a.x,b.z-a.z));return wall(a,(b.x-a.x)/r,(b.z-a.z)/r,(b.y-a.y)/r,a.y)>r-.35}).slice(0,3).forEach(breakSound)},
   heading:a=>a===player?yaw+pi:a.remote?.heading??a.char.a.rotation.y,
   floor:p=>maps[active].stage.userData.debrisHeight?.(p,p.y)??ground(p.z)})
 support=createSupport(scene,{actors:()=>actors,player:()=>player,time:()=>time,
   indoors:()=>active===2,glazed:()=>active===0||active===BRENT,storeys:()=>!!place,sheltered,sky:skyWall,daylight:()=>$('scene').dataset.timeOfDay!=='night',decks:()=>active===WESTFIELD,tactics:()=>!!skill.tactics,
   reduced:()=>!!reducedMotion?.matches||!settings.flicker,wall,sight,smoke:(...a)=>gadgets.blocks(...a),eyeHeight,shift,path,
   ground:p=>maps[active].stage.userData.debrisHeight?.(p,99)??ground(p.z),heading:a=>a===player?yaw+pi:a.remote?.heading??a.char.a.rotation.y,
   place:dogStart,carrier:()=>stash?.carrier,message,cue:matchCue,loop:cueLoop,shout:gangLine,dogShout:dogLine,free,clear:clearWalk,shot:bikeShot,
   floor:p=>place?place.under(p.x,p.z,heightOf(p))??heightOf(p):active===WESTFIELD?p.upper?deckHeight(p.x,p.z):0:ground(p.z),
   damage:(a,b,value)=>damage(a,b,value,undefined,undefined,false,0,true),
   guise,block:raiseWall,unblock:dropWall,nameOf:a=>names[a.team][a.n].toUpperCase(),payload:{problem:payloadProblem,spend:spendPayload,drop:(slot,at,owner)=>gadgets.release(slot,at,owner,!!sync?.guest),rob:robBag,give:addToBag,restock:refillBag},
   itemName:i=>i===GRENADE?'FRAG':kit[i].name,reward:claimBounty})
 blood=bloodEffects(scene)
 hands=new T.Scene();mobile=callPhone(hands);eye=new T.PerspectiveCamera(62,1,.02,4)
 let light=new T.DirectionalLight(0xffedd5,2.24);light.position.set(-2,3,1)
 hands.add(new T.HemisphereLight(0xf5faff,0xafbad6,1.55),light)

}
// Build only the two selected casts on a cold start. Cache them for rematches.
export function onlineLooks(looks){
 if(!sync||!Array.isArray(looks))return
 for(const a of actors)if(a!==player)costume(a,a.human?looks[a.netId]:null,scene)
 roundPortraits(actors)
}
// Only the hands of crews someone actually plays, or copies, are ever built.
function ensureHands(team){
 if(models[team])return
 const m=viewModel(team);models[team]=m;m.root.visible=false;hands.add(m.root)
}
const lone=new Map()
function loadOne(faction,n){
 const key=faction*teamSize+n
 if(rosters[faction])return rosters[faction][n]
 if(!lone.has(key)){
   const char=character(faction,n),actor={faction,n,char},marker=new T.Sprite(new T.SpriteMaterial({map:markerTexture(faction,n),transparent:true,depthWrite:false}))
   scene.add(char.a);char.a.visible=false
   marker.scale.set(1.15,.29,1);marker.position.y=2.104;char.a.add(marker);actor.marker=marker
   lone.set(key,actor)
 }
 return lone.get(key)
}
function loadRoster(team){
 if(rosters[team])return
 rosters[team]=[]
 ensureHands(team)
 for(let n=0;n<teamSize;n++){
 let char=character(team,n),actor={faction:team,n,char}
 scene.add(char.a);char.a.visible=false;rosters[team].push(actor)
 let marker=new T.Sprite(new T.SpriteMaterial({map:markerTexture(team,n),transparent:true,depthWrite:false}))
 marker.scale.set(1.15,.29,1);marker.position.y=2.104;char.a.add(marker);actor.marker=marker
 }
}
function markerTexture(team,n){
 return new T.CanvasTexture(Object.assign(document.createElement('canvas'),{width:384,height:96}))
}
function actorBadge(a){
 const c=a.marker.material.map.image,g=c.getContext('2d')
 g.clearRect(0,0,384,96)
 // A rival sees the person being copied, name and all.
 const shown=a.alias&&player&&a.team!==player.team?a.alias:a
 g.fillStyle=teamColor[shown.team];g.textAlign='center';g.font='bold 48px B'
 g.lineWidth=9;g.strokeStyle='#11172bd9';g.lineJoin='round'
 let name=(shown.human?'● ':'')+names[shown.team][shown.n].toUpperCase()
 g.strokeText(name,192,48);g.fillText(name,192,48)
 g.beginPath();g.moveTo(173,64);g.lineTo(192,80);g.lineTo(211,64);g.lineTo(211,75);g.lineTo(192,92);g.lineTo(173,75);g.closePath()
 g.stroke();g.fill()
 a.marker.material.map.colorSpace=T.SRGBColorSpace;a.marker.material.map.needsUpdate=true
}
// The outer pair starts in clear lanes on both ends of each street or hall.
const wingStart=[9.5,11.25,11.75,12.5,9,9.5,9,9,9.5,9.5,11.6,11.5,11.6,11.5]
const wingRoute=[11,9,9,12.5,16.5,14,16,14,14,16,13,17,13,17]
// Lone players start far apart, then come back out of everyone's sight.
function soloSpawn(a){
 const {pads}=maps[active].tower
 let p=time>0?null:openers[a.netId]
 if(!p)p=nextPlace({pads,time,fell:a.fellAt,killer:a.fellTo,others:actors.filter(b=>b!==a&&!b.dead),blasts:gadgets.live(),
   sees:(b,q)=>Math.hypot(b.x-q.x,b.z-q.z)<40&&sight(b,{...q,upper:q.y,duck:0,prone:0,air:0,human:true})})
 Object.assign(a,{x:p.x,z:p.z,y:p.y,upper:p.y,flank:false,riding:false})
 faceOut(a);wander(a)
}
// Somewhere to head for when nobody is in view.
function wander(a){
 const {pads}=maps[active].tower,[x,z,y]=pads[Math.floor(rand()*pads.length)]
 a.waypoint={x,z,y,upper:y};a.route=null
}
// Defenders in Stash Run wait a little longer. Nobody else does.
function returnDelay(a){return stash&&a.team!==stash.raid?defenderDelay:0}
function defenderReturn(a,sign){
 const upper=active===WESTFIELD,floor=p=>upper?deckHeight(p.x,p.z):ground(p.z)
 const point={x:stash.home.x,z:stash.home.z},body=p=>({x:p.x,z:p.z,y:p.y,upper:p.upper,duck:0,prone:0,air:0,human:true,team:a.team})
 const spot=chooseReturn({venue:active,side:-sign,upper,time,free,cells:grid,
   attackers:actors.filter(b=>b.team!==a.team&&!b.dead),defenders:actors.filter(b=>b!==a&&!b.dead),
   stash:[point,...[stash.carrier,stash.drop].filter(Boolean)],sees:(b,p)=>(!upper||Math.abs((b.y||0)-p.y)<3.4)&&sight(b,body(p)),
   blasts:gadgets.live(),fell:a.fellAt,height:floor})
 if(!spot)return
 Object.assign(a,{x:spot.x,z:spot.z,y:spot.y,upper})
 faceOut(a)
}
function faceOut(a){
 const h=openExit({x:a.x,z:a.z,y:a.y,upper:a.upper},(p,dx,dz)=>wall(p,dx,dz,0,p.y+1.3))
 a.char.a.rotation.y=h
 if(a===player)yaw=h-pi
}
function spawn(a){
 fallen?.remove(a)
 if(a===player){keys.Space=false;flashSeen=stunSeen=0;grade?.reset()}
 if(skill.tactics&&!a.human&&a!==player)rearm(a,time)
 if(rushes(active)){a.arm=a.gun;a.prey=null;a.rushing=false}
 a.contributors=new Map()
 if(a===player){arcs.clear();stopShake();follow.reset();contacts.reset();hideContacts();keys.ping=false}
 else contacts.forget(a)
 sync?.life(a)
 a.lastAck=0
 resetCover(a);resetPose(a);a.spotted=null;a.readyAim=0
 a.over=false;a.order=null;a.waited=a.rested=a.markAt=0
 if(a===player){vault=null;vaultWish=0}
 clearEffects(a)
 a.stunUntil=a.shakeUntil=0;a.fort=false;a.chute=0;a.carry=a.slope=a.prone=a.targetProne=0
 const sign=(a.team?-1:1)*(sync?.flip?-1:1)
 const lateral=a.n%2?-1:1,wing=a.n>=3
 const startX=!a.n?0:lateral*(wing?wingStart[active]:isStash(active)?4.5:2.55)
 Object.assign(a,{y:0,upper:false,riding:false,flank:false,pulse:0,focus:0,look:0,x:startX*sign,z:(wing?45.5:a.n?44.3:openingZ)*sign,avx:0,avz:0,flinch:0,reactionX:0,reactionZ:0,strideX:0,strideZ:0,motion:0,hp:100,dead:0,cd:a===player?0:1+rand(),recover:4,phase:rand()*6,guard:time>0?1.4:0,route:null,repath:0})
 if(time>0&&!isStash(active)&&!place){
 const places=[]
 for(const z of [18.9,26.9,34.7,42.5,openingZ])for(const x of [-12,-8.7,-3.2,0,3.2,8.7,12]){
   if(!free(x,z*sign))continue
   const p={x,z:z*sign}
   let safe=16,space=4
   for(let b of actors)if(b!==a&&!b.dead){
     const d=dist(p,b)
     if(b.team!==a.team)safe=Math.min(safe,d)
     space=Math.min(space,d)
   }
   places.push({...p,weight:safe+space*2+rand()*7-z*.19})
 }
 const best=places.sort((a,b)=>b.weight-a.weight)[0]
 a.x=best.x;a.z=best.z
 }
 // Vary the lanes between lives so the two teams do not file down the centre.
 const lane=a.n===0?(rand()<.5?-1:1)*1.91:lateral*(wing?wingRoute[active]:active===SQUARE?3:6)
 a.waypoint={x:lane*sign,z:sign*(5+rand()*4)}
 if(!free(a.waypoint.x,a.waypoint.z)){
   let nearest=Infinity
   const desiredZ=a.waypoint.z
   for(const cell of grid)if(cell.open){
     const d=Math.abs(cell.x-lane*sign)+Math.abs(cell.z-desiredZ)
     if(d<nearest){nearest=d;a.waypoint={x:cell.x,z:cell.z}}
   }
 }
 if(!active&&!turf&&a!==player&&!a.human&&a.n===1){
   a.flank=true
   a.waypoint={x:sign*stairX,z:sign*12.8}
 }
 a.roaming=a!==player&&!a.human;a.limit=time+(rushes(active)?time===0?4:1.5:time===0?9:6.5)
 if(isStash(active)){
   a.roaming=false
   a.z=sign*(time>0?46:wing?45:47)
 }
 if(westEnd(active)&&!free(a.x,a.z)){
   // Parked cars and planters take up part of each forecourt. Use the
   // nearest clear space that nobody else is standing in.
   let near=Infinity,spot=null
   for(const c of grid)if(c.open&&c.z*sign>42.5){
     const d=Math.hypot(c.x-a.x,c.z-a.z)
     if(d<near&&actors.every(b=>b===a||b.dead||dist(b,c)>2.05)){near=d;spot=c}
   }
   if(spot){a.x=spot.x;a.z=spot.z}
 }
 if(turf)a.roaming=false
 if(range)rangeSpot(a)
 a.y=ground(a.z)
 a.char.a.rotation.set(0,sign<0?0:pi,0)
 const returning=time>0&&returnDelay(a)>0
 if(place)soloSpawn(a)
 gait(a.char,a.phase,0,0,0,0,0,1.66)
 a.char.lod(4)
 actorBadge(a)
 a.marker.visible=friendly(a)
 if(returning&&!sync?.guest)defenderReturn(a,sign)
 a.char.a.visible=a!==player&&!a.benched;a.char.a.position.set(a.x,a.y,a.z)
 if(a.benched){a.dead=Infinity;a.marker.visible=false}
 if(a===player){
 resetPlayerAudio();resetReplay();vitals.reset();viewMotion.reset()
 stanceHold.clear()
 prone=crouched=slideCrouch=keys.slide=false
 followSprint=false;sprintMemory=0
 slide=slideLock=slidePose=low=drop=damp=0;yaw=range?rangeLine.yaw:place||returning&&!sync?.guest?yaw:sign<0?pi:0;pitch=0;vx=vz=pace=landing=rise=altitude=0;grounded=true;resetKit();drift=nod=run=walk=tilt=swing=velocitySwing=aim=bob=kick=hit=hurt=reload=streak=0
 }
}
const maps=[]
let active=-1,props,effects,blood,gadgets,bolt
export function setBlood(enabled){
 settings.blood=enabled
 if(!enabled)blood?.clear()
}
const vitals=monitor(),viewMotion=handMotion()
export function currentMap(){return active}
// Keep a random draw through pauses, respawns and subsequent rounds. A
// rematch starts a new series even when the district scene stays cached.
export function applyTimeOfDay(){
 if(active<0)return
 const mode=series.lighting??settings.timeOfDay[site(active)]
 const actual=mode==='random'?(series.timeRoll??=times[Math.floor(Math.random()*times.length)]):mode
 const phase=times.indexOf(actual)
 const data=maps[active].stage.userData
 hands.children[0].intensity=data.relight(phase)
 data.shadowTime=data.sunMap?phase:0
 $('scene').dataset.timeOfDay=actual
}
function setMap(index){
 if(active===index)return applyTimeOfDay()
 if(active>=0)scene.remove(maps[active].stage)
 blockers.length=0
 radius=index>=ESTATE?estateWidth:15;gridWidth=radius*2-1
 solo=isSolo(index)
 if(!maps[index]){
   const stage=new T.Scene()
   stage.userData.timeOfDay={value:0}
   ;[arcade,buildWorld,tube,chinatown,estate,square,hydePark,westfield,granary,pembury,regent,soho,regent,soho,tower,tower][index](stage,effects.lights,index)
   if(index===WESTFIELD){
     deckBarriers(blockers)
     stage.userData.debrisHeight=debrisHeight
   }
   if(index<2)atmosphere(stage,index)
   if(!solo)counters(stage,index===2?tubeHeight(54):0)
   const life=solo?null:(index<ESTATE?districtLife:boroughLife)(stage,index)
   const building=solo?noHall():interior(stage,index)
   prepareLight(stage,site(index))
   bakeStage(stage)
   if(!solo&&(index<2||index>=ESTATE))sunlight(renderer,stage,!index,index>=ESTATE)
   stage.userData.afterBake?.()
   if(solo)stage.userData.lightTower?.()
    else if(index!==2)districtLighting(stage,effects.lights,site(index),blockers)
   const data=stage.userData,animate=data.animate
   if(index===WESTFIELD)data.parking=parkingEffects(stage)
   data.damage=surfaceDamage(stage)
   data.hall=building
   data.animate=(t,powerAt)=>{animate?.(t);life?.(t);building.animate(t,powerAt);data.damage.update(t)}
   const destructibles=breakables(stage)
   maps[index]={stage,destructibles,building,walls:[...blockers],tower:stage.userData.tower}
 }else blockers.push(...maps[index].walls)
 const stage=maps[index].stage
 scene.add(stage);scene.background=stage.background;scene.fog=stage.fog
 active=index;place=maps[index].tower?.place||null
 $('scene').dataset.venue=venueKeys[index]
 applyTimeOfDay()
 props=maps[index].destructibles;hall=maps[index].building
}
function navigation(){
 walked=null
 if(place){
   // The floors never change, so the routes are worked out once.
   const {tower}=maps[active]
   if(!tower.nodes){tower.nodes=place.build();for(const n of tower.nodes)n.upper=n.y}
   grid=tower.nodes
   coverWorld={spots:[],roof:null,actors,clearWalk,sight,eye:eyeHeight}
   return
 }
 grid=[]
 const layers=active===WESTFIELD?[false,true]:[false]
 for(const upper of layers)for(let z=-gridZ;z<=gridZ;z++)for(let x=1-radius;x<radius;x++){
   grid.push({x,z,upper,edges:[],open:free(x,z,upper)})
 }
 grid.forEach((p,i)=>{
   for(const j of [i-1,i+1,i-gridWidth,i+gridWidth]){
     const q=grid[j]
     if(q?.open&&p.upper===q.upper&&Math.abs(q.x-p.x)<2)p.edges.push(j)
   }
 })
 if(active===WESTFIELD)linkRamps(grid,gridCells,gridWidth,gridZ)
 hall.connect(grid,gridWidth,radius,free)

 // In the park a fully crouched character can also use a bench back.
 const spots=shelterPoints(blockers.filter(b=>!b.gone&&b.deck!==1),free,ground,
   active===HYDE_PARK?{minHeight:1.1}:undefined)
 // Parked cars on the roof must never be selected as shelter from below.
 const roof=active===WESTFIELD?shelterPoints(blockers.filter(b=>!b.gone&&b.deck===1),
   (x,z)=>!isRamp(x,z)&&free(x,z,true),()=>DECK,{upper:true}):null
 coverWorld={spots,roof,actors,clearWalk,sight,eye:eyeHeight}
}
// Whether the player's crew brings its killstreak call, chosen in the loadout.
let useCall=true,pickedCall
export function bringCall(on,kind){useCall=on;pickedCall=kind}
// Someone the local player takes for one of their own, disguise included.
function friendly(a){return a.team===player.team||!!support?.masked(a)}
function guise(a,as){
 disguise(a,as,scene)
 actorBadge(a);a.marker.visible=friendly(a)
 if(a.team!==player.team)contacts.forget(a)
 for(const b of actors){b.wise=null;if(as&&b.team!==a.team){if(b.pressure===a)b.pressure=null;if(b.cover?.enemy===a)b.cover=null;if(b.spotted===a)b.spotted=null}}
 if(a===player&&!a.dead)selectModel()
}
// Bots leave a disguised officer alone, unless that officer has just hit them.
const fooled=(a,b)=>support.masked(b)&&!(a.wise?.by===b&&a.wise.until>time)
// Walls that come and go with a call. Anyone in the way is moved off first.
function raiseWall(boxes){
 blockers.push(...boxes)
 for(const a of actors)if(!a.dead&&boxes.some(b=>Math.abs(a.x-b.x)<b.w*.5+.37&&Math.abs(a.z-b.z)<b.d*.5+.37&&(place?a.y<b.h&&a.y+1.7>b.y:b.deck==null||b.deck===+!!a.upper)))moveClear(a)
 navigation();for(const a of actors)a.route=null
 return boxes
}
function dropWall(boxes){
 const had=blockers.length
 for(const b of boxes){b.gone=true;const i=blockers.indexOf(b);if(i>=0)blockers.splice(i,1)}
 if(blockers.length===had)return
 navigation();for(const a of actors){a.route=null;if(a.cover?.spot.b.gone)a.cover=null}
}
function moveClear(a){
 for(let r=.12;r<3;r+=.12)for(let k=0;k<16;k++){
   const x=a.x+r*Math.sin(k*pi/8),z=a.z+r*Math.cos(k*pi/8)
   if(place){const y=place.under(x,z,a.y);if(y!==null&&Math.abs(y-a.y)<.5&&free(x,z,y)){Object.assign(a,{x,z,y,upper:y});return}continue}
   if(free(x,z,active===WESTFIELD&&!!a.upper)){a.x=x;a.z=z;return}
 }
}
// The drone's grenade comes out of the caller's own bag.
function payloadProblem(a,i){
 if(a===player){
   if(!range&&!unlocked(i))return kit[i].name+' UNLOCKS AT LEVEL '+required(i)
   if(!stockOf(i))return 'NO '+(i===GRENADE?'FRAG':kit[i].name.replace(' GRENADE',''))+' IN YOUR BAG'
   return keys.charge||keys.toss||returnSlot>=0?'FINISH YOUR THROW FIRST':null
 }
 return a.remote&&!sync.stockLeft(a,i)?'NOTHING TO LOAD':null
}
function spendPayload(a,i){
 if(a!==player)return a.remote?sync.takeStock(a,i):true
 if(!stockOf(i))return false
 if(i===loadout[THROW_ROW]&&ammo[i])ammo[i]--
 else extra[i]--
 if(slot===i)rounds=stockOf(i)
 refreshKit()
 return true
}
// A rider takes one grenade, bought or free. -1 means there was nothing to take.
function robBag(a,known){
 if(a===player){
   const i=known??[throwType,...supplyTypes].find(i=>kit[i].throwable&&stockOf(i)>0)
   if(i===undefined||!stockOf(i))return -1
   if(keys.charge?.id===i)cancelThrow()
   return spendPayload(a,i)?i:-1
 }
 if(a.remote){const i=supplyTypes.find(i=>sync.stockLeft(a,i)>0);return i!==undefined&&sync.takeStock(a,i)?i:-1}
 if(!a.frags)return -1
 a.frags--;return GRENADE
}
// Never above what one life normally starts with.
function addToBag(a,i){
 if(a===player){
   if(!unlocked(i)||stockOf(i)>=fullOf(i))return
   if(i===loadout[THROW_ROW])ammo[i]++
   else{extra[i]++;issued[i]=Math.max(1,issued[i])}
   lifeStock[i]=Math.max(lifeStock[i]||0,stockOf(i))
   if(slot===i)rounds=stockOf(i)
   refreshKit()
 }else if(a.remote)sync.giveStock(a,i)
 else a.frags=Math.max(a.frags||0,1)
}
// Loaded guns and the free grenades of this life. Bought ones stay spent.
function refillBag(a){
 if(a===player){
   for(const i of loadout.slice(0,MELEE_ROW))ammo[i]=fullOf(i)
   const thrown=loadout[THROW_ROW]
   if(kit[thrown]?.throwable)ammo[thrown]=matchCapacity(thrown)
   if(!reload&&(loadout.indexOf(slot)>=0&&slot!==MELEE&&!item.gadget||item.throwable))rounds=stockOf(slot)
   refreshKit()
 }else if(a.remote)a.remote.spent.fill(0)
 else a.frags=1
}
// In-game match cash, paid with the rest of the match. Two a match at most.
let bounties=0
export const bountyLimit=2
function claimBounty(a,survived){
 if(a!==player)return
 if(range||bounties>=bountyLimit){message(survived?'BOUNTY SURVIVED':'BOUNTY TAKEN',1.6);return}
 bounties++
 matchCue('cash',null,{level:.5})
 message((survived?'BOUNTY SURVIVED':'BOUNTY TAKEN')+'\n+'+money(bountyPay)+' AT THE END',2)
}
export function start(match,map=0,defend=false,venueLabel='',rules,continuing=false,online=null,gear){
 endOnline()
 ended=settled=false;closing=null
 $('hud').classList.remove('closing');$('closing').hidden=true
 fallen.clear();grade.reset()
 const alone=isSolo(map),own=online?.seat??0,zoned=isTurf(map,rules)
 range=!!rules?.range&&!online
 const flip=!alone&&online?.seat>=teamSize
 // Turns a shared side into a local one, and back.
 const wire=alone?team=>soloTeam(team,own):team=>flip?1-team:team
 if(!continuing){
   series=newSeries(alone?{...rules,rounds:1,target:soloGoal,kills:false,solo:true}:zoned?{...rules,target:turfGoal,kills:false}:rules);skill=profile(series.bots);loadout=validKit(gear)
   fittedParts=Object.fromEntries(fittedRows())
 }
 // Bought grenades last one round. stockRound() adds the next round's.
 extra.fill(0);issued.fill(0)
 $('hud').dataset.bots=series.bots
 series.lighting=range?'day':online?.time
 setMap(map);forgetReturns();forgetPlaces()
 parking=maps[active].stage.userData.parking
 parking?.reset()
 props.reset();hall.reset();navigation()
 effects.clear();blood.clear();gadgets.clear();bolt.clear();resetShots();support.reset(online&&!online.hosting,wire,alone?teamSize*2:2)
 maps[active].stage.userData.damage?.reset()
 resetKeys()
 actors.forEach(a=>a.char.a.visible=false)
 actors=[]
 if(alone)lineUp(online?.match||match).forEach((faction,seat)=>{
   const a=loadOne(faction,personOf(seat)),f=factions[faction],team=wire(seat)
   teamColor[team]=f.color;names[team]=f.names
   Object.assign(a,{team,glare:false,shotSlot:-1,netId:seat,human:false,remote:null,life:0,air:0});actors.push(a)
 })
 else match.forEach((faction,side)=>{
   loadRoster(faction)
   const f=factions[faction]
   teamColor[side]=f.color
   names[side]=f.names
   const board=$('board').children[side*2]
   board.style.color=f.color
   board.querySelector('small').textContent=f.name
   for(let a of rosters[faction]){
     a.team=side;a.glare=false;a.shotSlot=-1
     a.netId=(flip?1-side:side)*teamSize+a.n
     a.human=false;a.remote=null;a.life=0;a.air=0
     actors.push(a)
   }
 })
 if(online){
   const local=alone?online.seat:online.seat%teamSize
   ;[actors[0],actors[local]]=[actors[local],actors[0]]
   sync=matchSync(online,actors,()=>loadout[THROW_ROW])
   sync.fitParts(Object.entries(fittedParts).map(([i,bits])=>[+i,bits]))
 }
 coverWorld.actors=actors
 calling=false;quietGuns=0
 player=actors[0];slot=loadout[0];ensureHands(player.faction)
 if(alone){
   for(const side of [0,1]){const b=$('board').children[side*2];b.style.color=side?'#ffb36b':teamColor[0];b.querySelector('small').textContent=side?'BEST RIVAL':'YOU'}
   openers=openingPlaces(maps[active].tower.pads)
 }
 if(rushes(active))dealGuns(actors.filter(a=>a!==player))
 for(const a of actors){a.noCall=a===player&&!useCall;a.streakCall=a===player?pickedCall:undefined;a.wise=null}
 for(const a of actors)if(!online||a===player||!a.human)costume(a,a===player?currentLook(a.faction):null,scene)
 venueName=venueLabel
 const multi=series.rounds>1
 const status='ROUND '+(series.history.length+1)+' / '+series.rounds+'   ·   WINS '+series.wins.join(' – ')
 $('roundStatus').hidden=!multi
 $('roundStatus').textContent=multi?status:''
 warnings=matchWarnings()
 const mode=alone?'DEATHMATCH   ·   FIRST TO '+series.target:isStash(active)?'STASH RUN   ·   3 DELIVERIES':range?'PRACTICE RANGE':zoned?'TURF WAR   ·   FIRST TO '+turfGoal:'TEAM DEATHMATCH   ·   '+series.target+(series.kills?' KILLS':' POINTS')
 setupScores(actors,venueLabel,mode+(multi?'   ·   '+status+'   ·   MATCH TOTALS':''),continuing,alone)
 if(!online)roundPortraits(actors)
 for(const a of actors)a.priorKills=a.stats.kills
 lastKiller=null
 startAwards(player.stats.kills,continuing)
 $('hud').style.setProperty('--accent',teamColor[0]);$('ribbon').textContent=''
 turfView?.root&&(turfView.root.visible=false)
 turf=null
 if(zoned){
   turfView??=turfVisuals(scene)
   turf=turfRound({actors,view:turfView,spots:zoneSpots(groundCells()),height:(x,z)=>ground(z),colour:side=>teamColor[side],announce:turfNews,flip})
 }
 for(const a of actors){a.benched=range&&a!==player&&a.team===player.team;a.freeCall=undefined}
 refillAt=0
 steps=time=tags=bestStreak=deaths=notice=ribbonTime=0;if(!continuing)bounties=0;clock=240;scores=alone?Array(teamSize*2).fill(0):[0,0];feed=[];$('feed').dataset.state='';$('feed').innerHTML='';$('msg').innerText=''
 for(let b of bursts)scene.remove(b.m);bursts=[];actors.forEach(spawn)
 if(isStash(active)){
   stashView??=stashVisuals(scene)
   stash=stashRound(defend?1:0,actors,stashView,(t,kind,at)=>{
     bagEvent(t,kind,at)
     for(const a of actors)a.route=null
   },active,flip)
 }else stash=null
 if(stashView)stashView.root.visible=!!stash
 $('objective').hidden=!stash&&!turf
 if(range)support.charge(player)
 $('board').classList.toggle('raiding',!!stash)
 $('board').classList.toggle('seriesPlay',multi)
 $('matchWarning').hidden=true
 $('matchWarning').textContent=''
 $('rule').textContent=stash?'STASH 0/3':range?'PRACTICE':turf?'TURF · '+turfGoal:alone?'GOAL':series.kills?series.target+' KILLS':'FIRST TO '+series.target
 if(continuing)film.nextRound()
 else film=highlights(actors,hall)
 recordFrame()
 beginAudio(actors,active,continuing)
 if(!software){cam.updateMatrixWorld();support.warm(active,cam,()=>settings.cinema?resolveScene(scene,cam,smoothEdges()?4:0):renderer.render(scene,cam))}
 updateHud()
}
// Aim help for the right stick. It slows over a rival in plain view and does
// nothing else. Someone in disguise gets no slowdown, which would give them away.
function aimHelp(){
 if(item.gadget||slot===MELEE||player.stunUntil>time||player.flashUntil>time)return 1
 const eyeY=eyeHeight(player),from={x:player.x,z:player.z,eye:eyeY}
 let best=0
 for(const a of crowd()){
   if(a.dead||a.team===player.team||support.masked(a))continue
   const top=eyeHeight(a)+.16,near=closeness(from,{x:a.x,z:a.z,top,bottom:(a.y??0)+(a.air||0),half:a.bike||a.tough?.8:.36},yaw,pitch)
   if(near>best&&sight(player,a,eyeY))best=near
 }
 return slowdown(best)
}
const arcs=hitArcs($('direction'))
export function look(dx,dy){
 if(!player||player.dead)return
 if(player.stunUntil>time){
   // Dazed hands. The error follows the movement, so a still stick stays still.
   const skew=.42*Math.sin(time*6.3)
   ;[dx,dy]=[dx*.5+dy*skew,dy*.5-dx*skew]
 }
 let sens=settings.sensitivity*.000037*(1-aim*.48)
 drift=clamp(drift+dx*sens*.24,-.064,.064);nod=clamp(nod+dy*sens*.17,-.05,.05);yaw-=dx*sens;pitch=clamp(pitch-dy*sens,-1.27,1.27)
}
function message(t,d=1){$('msg').innerText=t;notice=d}
// Every real change to the bag gets one cue. A guest hears it when the host's
// state changes, so a repeated packet stays silent.
function bagEvent(text,kind,at){
 if(kind==='bank'&&stash.banker===player)progressed({kind:'delivery'})
 const mine=!stash?.raid,tally=stash?stash.delivered+' / '+extractionTarget+' BANKED':''
 const carrying=kind==='pickup'&&at===player
 message(kind==='pickup'?text+'\n'+tally+(carrying?'   ·   RUN FOR THE GREEN RING':''):text,carrying?2.1:1.45)
 if(kind==='pickup')matchCue(mine?'pickup':'pickupRival',carrying?null:at,{level:carrying?.5:.55,radius:13})
 else if(kind==='bank')matchCue(mine?'bank':'bankRival',null,{level:.5})
 else if(kind==='drop')matchCue('drop',at,{level:.85,radius:15})
 else if(kind==='return')matchCue('returned',null,{level:.3})
}
// The zone in Turf War has moved, or a crew has it to itself.
function turfNews(kind,side){
 if(kind==='move'){message('THE ZONE HAS MOVED',1.6);matchCue('returned',null,{level:.3});return}
 const ours=side===player.team
 message(ours?'YOUR CREW HAS THE ZONE':'RIVALS HAVE THE ZONE',1.3)
 matchCue(ours?'bank':'bankRival',null,{level:.4})
}
// Every ground square that can be walked to from the start.
function groundCells(){
 const open=grid.map((c,i)=>i).filter(i=>grid[i].open&&!grid[i].upper&&Math.abs(grid[i].x)<radius)
 const from=open.reduce((best,i)=>best<0||dist(grid[i],{x:0,z:openingZ})<dist(grid[best],{x:0,z:openingZ})?i:best,-1)
 const seen=new Set([from]),queue=[from]
 for(const i of queue)for(const j of grid[i].edges)if(!seen.has(j)){seen.add(j);queue.push(j)}
 return open.filter(i=>seen.has(i)).map(i=>grid[i])
}
// ---- Practice range. Five rivals walk to and fro at set distances and never shoot.
export const rangeVenue=SQUARE
// The start line sees every lane from end to end. turf-smoke.cjs checks it.
const rangeLine={x:-16,z:30,yaw:-.27},rangePosts=[[-13,22],[-14,16],[-10,9],[-8,0],[-3,-10]]
let refillAt=0
function rangeSpot(a){
 if(a===player){a.x=rangeLine.x;a.z=rangeLine.z}
 else if(!a.benched){const [x,z]=rangePosts[a.n];a.post={x,z};a.x=x;a.z=a.post.z;a.way=a.n%2?1:-1;a.roaming=a.flank=false}
 if(!free(a.x,a.z)){const c=walkable(a.x,a.z,ground(a.z));if(c){a.x=c.x;a.z=c.z;if(a.post)Object.assign(a.post,{x:c.x,z:c.z})}}
}
function pacer(a,dt){
 const pace=a.stunUntil>time?.4:1.7+a.n*.35,from=a.x
 shift(a,a.way*pace*dt,(a.post.z-a.z)*Math.min(1,dt*2),dt)
 if(Math.abs(a.x-a.post.x)>2.8&&Math.sign(a.x-a.post.x)===a.way||Math.abs(a.x-from)<pace*dt*.3)a.way*=-1
 animateActor(a,dt,Math.atan2(player.x-a.x,player.z-a.z),false,0)
}
// Grenades come back a moment after one goes, and so do killstreaks.
function restock(){
 if(!support.ready(player)&&!support.sides[player.team])support.charge(player)
 const empty=supplyTypes.filter(i=>carried().includes(i)&&stockOf(i)<Math.max(2,matchCapacity(i)))
 if(!empty.length){refillAt=0;return}
 refillAt||=time+1.2
 if(time<refillAt)return
 for(const i of empty)ammo[i]=Math.max(2,matchCapacity(i))
 refillAt=0;refreshKit()
}
export function rangeStock(){
 const list=ids=>ids.map(i=>[i,i===MELEE?signatures[player.faction].name:i===GRENADE?'FRAG':kit[i].name,loadout.includes(i)]),all=kit.map((_,i)=>i)
 return {guns:list(all.filter(i=>!kit[i].gadget&&i!==MELEE)),melee:list([MELEE,STUN_GUN,TASER]),throwables:list(supplyTypes),
   streaks:Object.keys(calls).map(Number).map(k=>[k,calls[k].name,callOf(player)===k])}
}
export function rangeTake(kind,id){
 if(!range||!player)return
 if(kind==='streak'){if(Object.hasOwn(calls,id)){player.freeCall=id;support.charge(player);if(calls[id].item!==undefined)rangeTake('item',calls[id].item)}return}
 const row=category(id);if(row<0)return
 cancelThrow();if(reload)cancelReload()
 if(row<MELEE_ROW){
   if(loadout[1]===id)loadout[1]=loadout[0]
   loadout[0]=id;lastArm=id
 }else loadout[row]=id
 returnSlot=-1
 ammo[id]=kit[id].throwable?Math.max(2,matchCapacity(id)):fullOf(id);readyAt[id]=0
 if(kit[id].throwable){throwType=id;countStock()}
 else{if(id===slot)rounds=ammo[id];drawItem(id)}
 refreshKit()
}
const cached=new Map(),ammo=[],readyAt=[]
// ammo[] holds the free grenades, which refill every life. Bought grenades sit
// in extra[] until the round ends. issued[] keeps a spent type in the kit bar.
const extra=kit.map(()=>0),issued=kit.map(()=>0),lifeStock=[]
const featured={[SHOTGUN]:thames,[SKORPION]:skorpion,[SAWN_OFF]:sawnOff,[CROSSBOW]:crossbow,[UZI]:singleUzi,[DUAL_UZI]:dualUzi}
let loadout=validKit(),lastArm=SW9,throwType=loadout[THROW_ROW],actionStart=-Infinity,releaseRequired=false
let returnSlot=-1,returnAt=0,tossAfter=0
// The parts on each gun stay as they were when the match began.
let fittedParts={},quietGuns=0,calling=false
const tunedGun=(i,crew=player?.faction)=>handling(i,crew,fittedParts[i]||0)
const fullOf=i=>kit[i].throwable?matchCapacity(i):tunedGun(i).capacity
function silenced(a){
 if(a===player)return !!((fittedParts[a.shotSlot]||0)&SUPPRESSOR)
 if(sync?.guest)return !!(quietGuns>>a.netId&1)
 return !!((a.remote?.parts?.find(row=>row[0]===a.shotSlot)?.[1]||0)&SUPPRESSOR)
}
const progressed=event=>{for(const done of track(event)){awardChallenge(done);tone(659,1318,.3,.16,'triangle')}}
let padHints=false
const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
let slot=SW9,item=kit[SW9],draw=0,contactAt=0,swingStart=-Infinity,handSide=1
const carried=()=>rack(loadout,supplyTypes.filter(i=>issued[i]))
const stockOf=i=>kit[i].throwable?(i===loadout[THROW_ROW]?ammo[i]:0)+extra[i]:ammo[i]
const capacityOf=i=>kit[i].throwable?lifeStock[i]:fullOf(i)
function countStock(){for(const i of supplyTypes)lifeStock[i]=stockOf(i)}
const showSlot=kitBar($('kit'),equip,capacityOf,rack(loadout),(i,phase)=>{
 if(phase==='start')beginThrow(i)
 else if(phase==='release')releaseThrow()
 else cancelThrow()
})
// Called once as a round begins, with extras in supplyTypes order already paid for.
export function stockRound(counts){
 supplyTypes.forEach((i,n)=>{extra[i]=issued[i]=counts[n]||0})
 countStock()
 sync?.supply(counts)
 refreshKit()
}
export function useHall(){
 if(sync?.guest){
   if(!hall?.near(player)||hall.powerAt!==null)return false
   sync.button(2)
 }else if(!hall?.use(player,time))return false
 tone(412,720,.17,.12,'triangle')
 tone(95,184,.85,.057,'triangle')
 message(hall.name+'   /   SHUTTER OPENING',1.35)
 return true
}
export function nearCounter(){return player&&!place&&!player.dead&&atShop(player)}
export function pickup(i){
 if(!nearCounter()||!owns(i))return
 // New purchases replace only their own category in the current match.
 // A pistol, or a first second gun, goes in the secondary slot.
 let row=category(i)
 if(row<0)return
 if(row<MELEE_ROW)row=loadout.includes(i)?loadout.indexOf(i):i===PISTOL?1:0
 loadout[row]=i
 if(!loadout.slice(0,MELEE_ROW).includes(lastArm))lastArm=loadout[0]
 if(returnSlot>=0&&!loadout.includes(returnSlot))returnSlot=loadout[0]
 if(kit[i].throwable){
   ammo[i]=matchCapacity(i)
   throwType=i
   countStock()
   if(slot===i)rounds=stockOf(i)
 }else if(returnSlot>=0)returnSlot=i
 else equip(i)
 refreshKit()
 message(kit[i].name+(kit[i].throwable?' ×'+kit[i].capacity:'')+' COLLECTED',1.3)
}
export function refreshKit(){
 showSlot(slot,player.faction,stockOf,carried())
 showControlsOnKit(padHints)
}
export function showControlsOnKit(gamepad){
 padHints=gamepad
 for(const i of carried()){
   const button=$('kit').children[i]
   const other=i!==throwType,melee=i===loadout[MELEE_ROW]
   const label=kit[i].throwable?gamepad?other?'Hold '+hint('match',15):hint('match',5):hint('match',other?'Digit4':'Digit3'):
     gamepad?(melee?'Hold ':'')+hint('match',3):hint('match',melee?'KeyV':i===loadout[0]?'Digit1':'Digit2')
   const key=button.querySelector('b')
   key.textContent=key.title=label
   key.classList.toggle('longKey',label.length>4)
   if(!gamepad&&label.length===1)button.setAttribute('aria-keyshortcuts',label)
   else button.removeAttribute('aria-keyshortcuts')
 }
}
function selectModel(){
 const look=slot!==MELEE&&player.alias||player,team=look.faction
 ensureHands(team)
 if(gun)gun.root.visible=false
 if(slot===SW9)gun=models[team]
 else{
   const key=team*kit.length+slot
   if(!cached.has(key)){
     let support
     if(slot===SNIPER){
       const {hand,sleeves}=models[team]
       support=new T.Group()
       for(const part of hand.children)if(part!==sleeves.left)support.add(part.clone())
     }
     const m=featured[slot]?.(team)??(item.gadget?gadgetModel(team,slot):extraModel(team,slot,support))
     m.display=models[team].display
     hands.add(m.root);cached.set(key,m)
   }
   gun=cached.get(key)
 }
 jacket(gun,look.wear)
 gun.root.visible=true;gun.flash.visible=false
 refreshKit()
}
function resetKit(){
 cancelThrow()
 lastArm=slot=loadout[0];actionStart=-Infinity;releaseRequired=false
 returnSlot=-1;returnAt=tossAfter=0
 for(let i=0;i<kit.length;i++){ammo[i]=fullOf(i);readyAt[i]=0}
 throwType=loadout[THROW_ROW]
 countStock()
 item=tunedGun(slot);rounds=ammo[slot]
 draw=contactAt=0;swingStart=-Infinity;handSide=1
 selectModel()
}
function rangeIndicator(){
 const v=keys.charge&&player&&!player.dead?throwPower(keys.charge.held):0
 const bar=$('throwRange')
 bar.hidden=!keys.charge||!!player?.dead
 if(bar.hidden)return
 const value=Math.round(v*100)
 bar.style.setProperty('--cast',value+'%')
 bar.setAttribute('aria-valuenow',value)
 bar.classList.toggle('max',value===100)
}
export function kitAction(n){
 if(n===5)equip(loadout[MELEE_ROW])
 else if(n===3)equip(throwType)
 else if(n===1||n===2)equip(loadout[n-1])
}
export function equip(i){
 if(!player||player.dead||returnSlot>=0||!Number.isInteger(i)||i===slot)return
 if(kit[i]?.throwable){
   beginThrow(i);releaseThrow()
   return
 }
 if(keys.charge||keys.toss)cancelThrow()
 if(!loadout.includes(i))return
 if(i!==loadout[MELEE_ROW])lastArm=i
 drawItem(i)
}
function drawItem(i,duration=tunedGun(i).draw??.235){
 if(reload)cancelReload()
 if(!item.throwable)ammo[slot]=rounds
 slot=i;item=tunedGun(i);rounds=stockOf(i)
 draw=duration;player.cd=Math.max(draw,readyAt[i]-time)
 contactAt=reload=aim=kick=0;swingStart=-Infinity
 if(slot===MELEE||item.gadget)keys.aim=0
 actionStart=-Infinity
 viewMotion.reset()
 selectModel()
 tone(170+slot*36,376,.086,.045,'triangle')
 if(!rounds)press()
}
export function cycleSlot(){
 equip(cycle(loadout,slot,lastArm))
}
// Press to wind up, release to throw. The hold runs on the match clock, so a
// pause cannot build distance. resetKeys() drops it with every other input.
export function beginThrow(i=throwType){
 if(!player||player.dead||returnSlot>=0||player.stunUntil>time||scoresOpen()||keys.charge||keys.toss||!kit[i]?.throwable||!carried().includes(i))return
 if(i!==throwType){throwType=i;refreshKit()}
 if(stockOf(i)){
   releaseRequired=true;keys.fireTap=0
   keys.charge={id:i,held:0}
 }
 else outOf(i)
}
export function releaseThrow(){
 const charge=keys.charge
 if(!charge)return
 delete keys.charge
 keys.toss={id:charge.id,power:throwPower(charge.held),until:time+.27}
}
export function cancelThrow(){
 delete keys.charge
 keys.toss=0
}
function outOf(i){
 const other=supplyTypes.some(j=>j!==i&&stockOf(j))
 message(kit[i].name+(other?'  ·  EMPTY, SWITCH TYPE':i===loadout[THROW_ROW]?'  ·  REFILLS ON RESPAWN':'  ·  EMPTY'),1.15)
}
export function cycleThrow(){
 if(!player||player.dead)return
 const types=supplyTypes.filter(i=>i===throwType||stockOf(i))
 if(types.length<2){message('NO OTHER GRENADES',1);return}
 throwType=types[(types.indexOf(throwType)+1)%types.length]
 if(keys.charge)keys.charge.id=throwType
 refreshKit()
 message(kit[throwType].name+'  ×'+stockOf(throwType),1)
 tone(380,620,.07,.05,'triangle')
}
function throwOnce(dt,stunned){
 if(stunned||scoresOpen())cancelThrow()
 else if(keys.charge)keys.charge.held+=dt
 if(returnSlot>=0){
   keys.toss=0
   if(time>=returnAt){
     const held=returnSlot
     returnSlot=-1
     drawItem(held,.105)
   }
   return
 }
 if(!keys.toss)return
 const {id,power,until}=keys.toss
 if(stunned||time>until){keys.toss=0;return}
 if(time<tossAfter)return
 keys.toss=keys.fireTap=0
 if(!stockOf(id)){outOf(id);return}
 if(time<readyAt[id])return
 shotPower=power
 returnSlot=slot;returnAt=time+.39
 drawItem(id,0)
 shoot(yaw,pitch)
}
export function press(){
 if(!item.gadget&&!reload&&rounds<item.capacity&&!player.dead){
   reload=item.load
   if(!reloadSound(1.36/item.load,slot))tone(260,70,.14,.18,'triangle')
 }
}
export function skipReplay(){
 if($('killcam').hidden)return
 resetReplay()
 // Keep the original respawn delay if the player skips early. A late skip
 // returns control on the next simulation step through the usual spawn path.
 if(sync?.guest)sync.button(1)
 player.dead=Math.max(Number.EPSILON,player.dead-extraReplay)
}
function recordFrame(killer,victim){
 film.record(time,stash,yaw,pitch,walk,run,pace,low,altitude,kick,killer,victim)
}
// Only the authority decides a shared elimination. Send eligible seats with
// that lethal event so a delayed guest never infers credit from local prediction.
// What did it: the grenade that went off, the crew's killstreak or the gun that
// fired. Taken from the hit itself, never from whoever happened to shoot last.
let lastKill=null
function causeOf(a,assisted,slot){
 if(slot===undefined&&assisted){
   const side=support.sides[a.team]
   return {name:side?.live&&calls[side.kind]?.name||kit[a.thrown??GRENADE].name,slot:-1}
 }
 slot??=a.shotSlot
 return {name:slot===MELEE?signatures[a.faction].name:kit[slot]?.name||kit[SW9].name,slot:slot>=0?slot:SW9}
}
function damage(a,b,value,confirmed,confirmedPoints,headshot=false,helpers=0,assisted=false,slot=undefined){
 if(b.dog){
   if(support.hurt(b,value,a)&&a===player){hit=.15;tone(550,320,.16,.16)}
   return
 }
 // The winning KO is the last one, even inside the same blast.
 if(solo&&!sync?.guest&&Math.max(...scores)>=series.target)return
 // Nothing on the range can hurt you, your own grenades included.
 if(range&&b===player)return
 const before=b.hp
 if(sync?.guest){
   if(confirmed===undefined||b.dead)return
   b.hp=confirmed
 }else{
   if(b.guard>0||b.hp<=0)return
   const old=b.hp
   b.hp=Math.max(0,b.hp-value)
   if(old>=100)b.contributors.clear()
   if(!b.hp){
     for(const [helper,stamp] of b.contributors)
       if(helper!==a&&helper.team===a.team&&a.team!==b.team&&time-stamp<=8&&time>=stamp)
         helpers|=1<<helper.netId
     b.contributors.clear()
   }else if(!assisted&&b.hp<old&&a.team!==b.team&&(a===player||a.human))b.contributors.set(a,time)
 }
 if(!b.hp||support.masked(b)&&b.team!==player.team)contacts.forget(b)
 else if(confirmed!==undefined||value>0)contacts.hit(player,a,b,time)
 if(support.masked(a)&&b.hp)b.wise={by:a,until:time+wiseSeconds}
 const points=stash||turf||range||b.hp?0:confirmedPoints??Math.min(series.target-scores[a.team],1)
 if(sync&&!sync.guest)sync.hit(a.netId,b.netId,b.hp,points,headshot,helpers,assisted)
 if(!b.hp&&a!==player&&a.team===player.team&&b.team!==player.team&&(helpers&(1<<player.netId))){
   awardAssist(time,player.stats.kills)
   progressed({kind:'assist'})
   tone(523,882,.105,.09,'triangle')
 }
 b.recover=healWait(b.faction);b.flinch=.19
 const lost=Math.max(0,before-b.hp)
 const impactY=eyeHeight(b)-.29+.2*b.prone
 if(b===player){recordReplayHit(a,b,impactY,time);playerHurt(!b.hp,time);arc=Math.atan2(a.x-b.x,b.z-a.z)+yaw;vitals.hit(arc);hurt=.38;if(a!==b&&(assisted||!silenced(a)))arcs.add(a,a.x,a.z,lost,time);hitShake(lost,!b.hp);tone(119,40,.23,.17,'triangle')}
 if(settings.blood){
   if(b!==player)blood.burst(a,b,impactY,time)
   else if(b.hp)blood.splash(arc,time)
   else if(!reducedMotion?.matches)blood.onLens(arc,time,replayDelay+returnDelay(b),bloodLevels.indexOf(settings.bloodLevel))
 }
 if(a===player){hit=.15;tone(b.hp?550:880,b.hp?320:1490,.16,.16)}
 if(b!==player){
   b.pressure=a
   const angle=Math.atan2(b.x-a.x,b.z-a.z)-b.char.a.rotation.y
   b.reactionX=Math.sin(angle);b.reactionZ=Math.cos(angle)
   b.avx+=(b.x-a.x)*1.18/Math.max(.1,dist(a,b))
   b.avz+=(b.z-a.z)*1.18/Math.max(.1,dist(a,b))
   if(!b.cover&&!b.riding&&!b.flank)b.startle=.42
 }
 if(b.hp)return
 if(b===player){
   // Kill Cam looks through this person's eyes, so their hands must exist. In
   // Deathmatch that can be any of ten crews. The grey hold hides the work.
   ensureHands(a.faction)
   capture(actors,time,eyeHeight,yaw,pitch,walk,run,pace,low,altitude,kick,a,stash,causeOf(a,assisted,slot))
 }
 lastKill={a,b,at:time}
 recordKill(a,b,assisted)
 support.kill(a,b,assisted)
 if(a.shotSlot===TASER&&!assisted&&time-a.shotAt<.8)shock(b)
 tagged(a)
 if(b!==player){
   const clear=place||active===WESTFIELD?(x,z)=>free(x,z,b.upper):b.upper?null:free
   startFall(b,a,clear)
 }
 recordFrame(a,b)
 if(b!==player)flights.get(b.netId)?.clear()
 b.dead=(b===player||b.human?playerRespawn:baseRespawn)+returnDelay(b);b.fellAt={x:b.x,z:b.z,y:b.y};b.fellTo=a;b.fellBy=causeOf(a,assisted,slot);b.marker.visible=false
 if(b!==player&&b.team===player.team)fallen.add(b)
 scores[a.team]+=points
 const label=p=>'<span style="color:'+teamColor[p.team]+'">'+(p===player?'YOU':names[p.team][p.n])+'</span>'
 feed.unshift({html:'<div>'+label(a)+' &nbsp;›&nbsp; '+label(b)+'</div>',t:time+4})
 feed.length=Math.min(3,feed.length)
 if(b===player){
   deaths++;streak=0;ribbonTime=0
   lastKiller=a
   clearAward()
   bolt.clear();cancelReload()
   reload=contactAt=0;keys.fireTap=keys.fire=keys.aim=0;delete keys.pad;cancelThrow()
 }
 if(a===player){
 if(!assisted)streak++
 tags++
 if(b.team!==player.team&&!range){
   awardKill(time,player.stats.kills,points,series.kills,stash?.carrier===b,lastKiller===b,headshot)
   if(lastKiller===b)lastKiller=null
   const used=slot??(assisted?support.sides[a.team]?.live?-1:a.thrown??GRENADE:a.shotSlot)
   progressed({kind:'ko',slot:used,headshot,assisted,streak,carrier:stash?.carrier===b})
   const part=assisted?null:recordGun(used)
   if(part)awardNote(kit[used].name+'  /  '+gunParts[part].name+' UNLOCKED','Fit it in your loadout')
 }
 const previous=streakBonus(bestStreak)
 bestStreak=Math.max(bestStreak,streak)
 const reward=streakBonus(bestStreak)
 const milestone=reward>previous
 const ribbon=$('ribbon')
 ribbon.classList.toggle('milestone',milestone)
 ribbon.textContent=milestone?streak+' KILLSTREAK   /   '+money(reward)+' MATCH BONUS':
   names[b.team][b.n].toUpperCase()+'   /   '+(streak>1?streak+' KILLSTREAK':'KILL')
 ribbonTime=milestone?2.3:1.45
 if(milestone)tone(330,660,.21,.18,'triangle')
 }
}
// The first press spends the charge on the host. A guest only asks.
function callSupport(){
 if(!support.ready(player)||player.dead)return
 if(!sync?.guest){support.call(player);return}
 // Ask the same questions here first, so a guest hears why at once.
 const why=!support.sides[player.team]&&support.refusal(player)
 if(why)support.deny(player,why)
 else sync.button(4,callOf(player))
}
export const supportReady=()=>!!player&&!player.dead&&support.ready(player)
function crowd(){return support?.hounds.length?[...actors,...support.hounds]:actors}
// The passenger's Uzi. A guest draws the same shot, and only the host's counts.
function bikeShot(b,victim,from,to,hit){
 const start=new T.Vector3(from.x,from.y,from.z),end=new T.Vector3(to.x,to.y,to.z)
 let struck=false
 if(!hit){
   // A miss carries on past the target to the first wall.
   const r=Math.max(.01,dist(from,to)),dx=(to.x-from.x)/r,dz=(to.z-from.z)/r,dy=(to.y-from.y)/r
   const solid=wall(from,dx,dz,dy,from.y,true),reach=Math.min(solid,r+9)
   end.set(from.x+dx*reach,from.y+dy*reach,from.z+dz*reach);struck=solid<=r+9
 }
 effects.flash(start,end,time,false)
 if(struck){effects.strike(start,end,time);maps[active].stage.userData.damage.hit(start,end,time)}
 recordShot(b,start,end,time,{strike:struck})
 trail(start,end)
 const gun={x:b.x,y:b.y,z:b.z,faction:b.crew??6}
 if(b.quiet)matchCue('silenced',b,{level:.7,radius:13})
 else fireSound(gun,UZI,blockedReport(gun))
 if(hit&&!sync?.guest)damage(b.owner,victim,b.power,undefined,undefined,false,0,true)
}
// Beside the caller, on the same floor and never inside a wall.
function dogStart(a,side){
 const angle=a===player?yaw+pi:a.char.a.rotation.y,upper=place?a.y:active===WESTFIELD&&!!a.upper
 for(const [out,back] of [[side,.4],[side*.6,-.5],[side*.5,.9],[0,.7],[0,0]]){
   const x=a.x+Math.cos(angle)*out-Math.sin(angle)*back,z=a.z-Math.sin(angle)*out-Math.cos(angle)*back
   if(free(x,z,upper)&&clearWalk({x:a.x,z:a.z,upper},{x,z,upper}))return {x,z,upper,y:place?place.under(x,z,a.y)??a.y:active===WESTFIELD?(upper?deckHeight(x,z):0):ground(z)}
 }
 return {x:a.x,z:a.z,upper,y:place||active===WESTFIELD?a.y:ground(a.z)}
}
// The arcs run on into the fall. The knock-out itself is an ordinary one.
function shock(a){
 a.shockUntil=time+.46
 gadgets.shock(a,a.shockUntil)
 matchCue('shock',a===player?null:a,{level:.75,radius:9})
}
// Roofs that only matter from above: the covered sides of Crown Arcade and
// everyone on the lower level at Westfield.
function sheltered(a){
 if(place)return place.surfaces(a.x,a.z).some(h=>h>a.y+1.9)
 return active===2||westEnd(active)&&underCanopy(active,a)||active===0&&Math.abs(a.x)>7.3||active===WESTFIELD&&!a.upper
}
function skyWall(from,dx,dz,dy,y,shot){
 const reach=wall(from,dx,dz,dy,y,shot)
 if(active||dy>=0)return reach
 const t=(4.85-y)/dy
 return t>0&&Math.abs(from.x+dx*t)>7.3?Math.min(reach,t):reach
}
// Everyone else sees the caller put a phone to their ear.
function phonePose(a){
 const amount=a.prone>.3?0:support?.phone(a)?.amount||0
 return amount?{phone:amount}:null
}
function answer(){
 if(keys.answer)callSupport()
 keys.answer=false
}
const tracer=new T.BoxGeometry(.013,.013,1),glow=new T.MeshBasicMaterial({color:0xffec82})
let gunfire
function trail(from,to){
 let m=new T.Mesh(tracer,glow);m.position.copy(from).lerp(to,.5);m.scale.z=from.distanceTo(to);m.lookAt(to)
 scene.add(m);bursts.push({m,t:time+.065})
}
// Replays draw a crossbow bolt from the hit back to the hand that sent it.
function boltShot(a,b){
 const from=new T.Vector3(a.x,eyeHeight(a)-.14,a.z),to=new T.Vector3(b.x,eyeHeight(b)-.3,b.z),travel=from.distanceTo(to)/110
 recordShot(a,from,to,time-travel,{flash:false,travel})
}
function propHit(source,eye,dx,dy,dz,limit,look=false){
 if(look)return props.strike(source,eye,dx,dy,dz,limit,true)
 if(sync?.guest)return null
 const hit=props.strike(source,eye,dx,dy,dz,limit)
 if(!hit)return null
 parking?.trigger(hit.vehicle,time)
 const volume=.36/(1+dist(player,hit.hit)*.115)
 const recorded=breakSound(hit)
 if(hit.kind==='glass'||hit.kind==='cup'){
   if(recorded)return hit
   tone(1730,956,.106,volume*.51,'triangle')
   for(let i=0;i<4;i++)tone(1800+i*615,870+i*390,.176+i*.062,volume*.128,'sine')
 }else{
   if(!recorded){tone(207,39,.226,volume,'triangle');tone(540,105,.081,volume*.34,'sawtooth')}
   navigation()
   for(const a of actors){
     a.route=null
     if(a.cover?.spot.b.gone)a.cover=null
   }
 }
 return hit
}
// The prone model extends along its heading. Sample overlapping sections
// from trainers to head, following the ground under a sloping walkway.
// Each row is the forward offset, half-width, bottom and top in metres.
const crawlShape=[[-.71,.29,0,.26],[-.31,.29,0,.34],[.14,.31,0,.43],[.55,.19,.2,.59]]
// Resolve one sample of an arcade attack. The first obstacle wins, including
// destructible panels. A single swing can tag just one opponent.
function sampleHit(source,height,dx,dy,dz,limit,melee,accuracy,travel=0,owner=player,preview=false){
 const surface=parking?{}:null
 const obstruction=wall(source,dx,dz,dy,height,true,surface)
 let closest=Math.min(limit,obstruction,dy<0?-height/dy:95),victim,headshot=false
 for(const a of crowd()){
   if(a.team===owner.team||a.dead)continue
   if(a.bike){
     const d=(a.form.car?boxHit:bikeHit)(a,source,height,dx,dy,dz,melee?Math.min(closest,limit):closest,accuracy)
     if(d!==null){closest=d;victim=a;headshot=false}
     continue
   }
   if(a.tough){
     // Its own walls sit just inside its sides, so allow for the difference.
     const d=boxHit(a,source,height,dx,dy,dz,(melee?Math.min(closest,limit):closest)+(a.solid&&!victim?.35:0),accuracy)
     if(d===null)continue
     closest=Math.min(closest,d);headshot=false
     victim=shielded(a,dx,dz)?undefined:a
     continue
   }
   const x=a.x-source.x,z=a.z-source.z,d=dx*x+dz*z
   const base=height-a.y-(a===player?altitude:a.air)
   if(a.prone){
     if(d< -1||d>closest+1||melee&&(dist(a,owner)>limit||!sight(owner,a)))continue
     const t=a.prone,heading=a===player?yaw+pi:a.remote?.heading??a.char.a.rotation.y
     const sin=Math.sin(heading),cos=Math.cos(heading)
     for(const [offset,radius,bottom,top] of crawlShape){
       const head=offset>.4
       const along=offset*t,rx=x+sin*along,rz=z+cos*along
       const depth=dx*rx+dz*rz
       if(depth<=0||depth>=closest)continue
       const h=base+dy*depth-a.slope*cos*along
       const shoulder=1.52-.535*a.duck
       if(h<T.MathUtils.lerp(head?shoulder:-.06,bottom,t)||
          h>T.MathUtils.lerp(head?a.char.height-.535*a.duck:shoulder,top,t))continue
       const width=melee?.63:T.MathUtils.lerp(head?.25:.414,radius,t)+(travel+depth)*accuracy
       if(Math.abs(rx*dz-rz*dx)>=width)continue
       closest=depth;victim=a;headshot=head
     }
     continue
   }
   const y=base+dy*d
   const crouch=.535*a.duck,head=y>1.52-crouch
   const width=melee?.63:(head?.25:.414)+(travel+d)*accuracy
   if(d<=0||d>=closest||y<-.06||y>=a.char.height-crouch||Math.abs(x*dz-z*dx)>=width)continue
   if(melee&&(dist(a,owner)>limit||!sight(owner,a)))continue
   closest=d;victim=a;headshot=head
 }
 const prop=propHit(source,height,dx,dy,dz,closest,preview)
 if(prop){closest=prop.distance;victim=null}
 else if(!preview&&!victim&&closest===obstruction)parking?.trigger(surface.vehicle,time)
 return {victim,prop,closest,contact:closest<limit,headshot:!!victim&&headshot}
}
function trace(angle,elevation,primary,melee=false,owner=player,aiming=keys.aim||keys.pad?.aim){
 const dx=-Math.sin(angle),dz=-Math.cos(angle),dy=Math.tan(elevation)
 const height=eyeHeight(owner)
 const limit=melee?2.15/Math.hypot(1,dy):95
 const result=sampleHit(owner,height,dx,dy,dz,limit,melee,aiming?.004:.008,0,owner)
 const {closest,victim,prop}=result
 const offset=melee?0:1.3,hand=owner.shotSlot===DUAL_UZI&&owner.hand||1
 const side=melee?0:.17*hand*(1-(owner===player?aim:aiming))
 const from=new T.Vector3(owner.x+dx*offset-dz*side,height+(melee?0:-.16)+dy*offset,owner.z+dz*offset+dx*side)
 const to=new T.Vector3(owner.x+dx*closest,height+dy*closest,owner.z+dz*closest)
 if(!melee&&primary){
   effects.flash(from,to,time,owner===player,silenced(owner))
   sync?.event(2,owner.netId,from.x,from.y,from.z,to.x,to.y,to.z,+(!victim&&closest<42))
 }
 if(!victim&&primary&&closest<Math.min(limit,42))effects.strike(from,to,time)
 if(!melee&&!prop&&!victim){
   maps[active].stage.userData.damage.hit(new T.Vector3(owner.x,height,owner.z),to,time,primary)
 }
 if(!melee&&closest>.4)recordShot(owner,from,to,time,{flash:primary,strike:!victim&&primary&&closest<42,lead:.5})
 if(!melee&&closest>1.3)trail(from.lerp(to,.38),to)
 return result
}
function strike(){
 contactAt=0
 shot=MELEE
 sync?.event(1,player.netId,slot,yaw,pitch,0)
 const {victim,contact}=trace(yaw,pitch,true,true)
 if(contact)shotShake(MELEE)
 if(victim)damage(player,victim,item.points)
 if(contact&&!contactSound(victim||player)){tone(159,41,.13,.24,'triangle');tone(73,26,.1,.23)}
}
function shoot(facing=yaw,elevation=pitch){
 if(item.gadget&&!rounds)return
 player.shotSlot=slot;player.shotAt=time
 if(item.throwable)player.thrown=slot
 if(slot!==MELEE){
   shot=slot
   sync?.event(1,player.netId,slot,facing,elevation,item.throwable?shotPower:+!!(keys.aim||keys.pad?.aim))
 }
 player.cd=item.delay;player.guard=0
 readyAt[slot]=time+player.cd
 tossAfter=time+Math.min(.235,item.delay)
 if(item.gadget){
   actionStart=time
   if(item.throwable){
     // Spend the free ones first, since those come back.
     if(slot===loadout[THROW_ROW]&&ammo[slot])ammo[slot]--
     else extra[slot]--
     rounds=stockOf(slot)
     refreshKit()
   }else ammo[slot]=--rounds
   releaseRequired=true
   gadgets.activate(slot,actors,yaw,pitch,time,player,sync?.guest,item.throwable?shotPower:0)
   return
 }
 if(slot===MELEE){
   swingStart=time;handSide*=-1
   contactAt=time+.137
   swish(player.faction)
   return
 }
 // The right Uzi has the first round of a full pair. Then they take turns.
 if(slot===DUAL_UZI)player.hand=rounds%2?-1:1
 rounds--;kick=1;actionStart=time;shotShake(slot)
 viewMotion.kick(time,slot,item.lift)
 if(!fireSound(player,slot,false,item.quiet)&&slot!==CROSSBOW)pop(.53)
 if(slot===CROSSBOW){
   bolt.launch(player,eyeHeight(player),facing,elevation,keys.aim||keys.pad?.aim)
   press()
   return
 }
 resolveAttack(player,slot,facing,elevation,keys.aim||keys.pad?.aim)
 if(!rounds)press()
}
function resolveAttack(owner,slot,yaw,pitch,aiming){
 const centre=trace(yaw,pitch,true,false,owner,aiming)
 if((slot===SHOTGUN||slot===SAWN_OFF)&&!centre.prop){
   // Combine the fan of game hits before scoring or triggering a fall.
   const wide=slot===SAWN_OFF,count=wide?8:6
   const hits=new Map(),spread=(aiming ? .044 : .069)*(wide?1.46:1)
   const pellet=({victim,headshot})=>{
     if(!victim)return
     const group=hits.get(victim)||{total:0,heads:0}
     group.total++
     if(headshot)group.heads++
     hits.set(victim,group)
   }
   pellet(centre)
   for(let j=0;j<count;j++){
     const a=j*2*pi/count
     pellet(trace(yaw+spread*Math.cos(a),pitch+spread*Math.sin(a),false,false,owner,aiming))
   }
   // Only award a headshot when most pellets that hit that player struck the head.
   const {points,falloff}=kit[slot]
   for(const [a,{total,heads}] of hits)damage(owner,a,total*Math.round(points*pelletShare(falloff,dist(owner,a))),undefined,undefined,heads*2>total)
 }else if(centre.victim){
   const {points,headPoints=points}=kit[slot]
   damage(owner,centre.victim,centre.headshot?headPoints:points,undefined,undefined,centre.headshot)
 }
}
// The share of a pellet's damage left at this range.
function pelletShare(falloff,d){
 if(!falloff)return 1
 const [near,far,least]=falloff
 return 1-(1-least)*T.MathUtils.smoothstep(d,near,far)
}
// A guest sends a timed action, never a victim ID or a score. Resolve
// the same arcade collision and effect logic used for the local player.
// The last field of an event is the aim, or the power for a throw.
function remoteAction(a,i,angle,elevation,aiming,power=aiming){
 const {throwable}=kit[i]
 if(throwable)a.thrown=i
 a.shotSlot=i;a.shotAt=time
 sync?.event(1,a.netId,i,angle,elevation,throwable?power:+aiming)
 a.pulse=1
 if(kit[i].gadget){
   gadgets.activate(i,actors,angle,elevation,time,a,sync?.guest,throwable?power:0)
 }else if(i===MELEE){
   swish(a.faction,a)
   if(!sync.guest){
     const {victim}=trace(angle,elevation,true,true,a,aiming)
     if(victim)damage(a,victim,kit[i].points)
   }
 }else{
   if(i===DUAL_UZI)a.hand=-(a.hand||-1)
   fireSound(a,i,blockedReport(a),silenced(a))
   if(i===CROSSBOW){
     if(!flights.has(a.netId)){
       const seat=a.netId
       const owner=()=>sync.world[seat]
       flights.set(seat,boltFlight(scene,(...args)=>sampleHit(...args,owner()),(b,head)=>{boltShot(owner(),b);damage(owner(),b,kit[i].points,undefined,undefined,head)}))
     }
     flights.get(a.netId).launch(a,eyeHeight(a),angle,elevation,aiming)
   }else if(!sync.guest)resolveAttack(a,i,angle,elevation,aiming)
 }
}
function bot(a,dt){
 const stunned=a.stunUntil>time
 const rush=rushes(active),dimmed=support.dimmed(a.team),task=standingOrder(a,time)
 let target=null,d=100,visible=false,reachable=100
 for(let b of actors){
 if(b.dead||a.team===b.team||fooled(a,b))continue
 let r=Math.max(.01,dist(a,b)),line=!(a.flashUntil>time+.14)&&!(dimmed&&r>dimReach)&&sight(a,b)
 // A rival two floors up is further away than the map makes it look.
 const far=r+(place?3.2*Math.max(0,Math.abs(a.y-b.y)-1):0)-(solo?0:interest(a,b,line,actors,stash?.carrier))
 if(rush){
   const score=appeal(a,b,far,line,b===player||b.human)
   if(score<reachable){target=b;d=r;reachable=score;visible=line}
 }else if((line&&!visible)||(line===visible&&far<reachable)){target=b;d=r;reachable=far;visible=line}}
 if(rush)a.prey=target
 if(!target){
   a.cover=null;target=a.waypoint;d=Math.max(.01,dist(a,target))
 }
 if(target!==a.waypoint&&((place?visible:Math.abs(a.z)<10)||d<(place?7:12)||a.flinch>0||dist(a,a.waypoint)<1.2))a.roaming=false
 // A hacked map sends them after people who are not there.
 const mission=stash||turf
 const lead=!visible&&!mission&&support.decoy(a)
 if(lead){
   if(!a.roaming)a.route=null
   a.waypoint={x:lead.x,z:lead.z,y:lead.y,upper:lead.upper};a.roaming=true;a.limit=time+.6
   target=a.waypoint;d=Math.max(.01,dist(a,target))
 }
 // Somebody on this side has marked a place or a rival. Go and look.
 if(task&&dist(a,task)<1.7)a.order=null
 else if(task&&!visible&&!mission&&!a.flank&&!a.riding){
   if(a.sent!==task){a.sent=task;a.route=null}
   a.waypoint=task;a.roaming=true;a.limit=time+.6
   target=task;d=Math.max(.01,dist(a,target))
 }
 const sign=a.team?-1:1
 if(a.flank&&dist(a,a.waypoint)<.44){a.riding=true;a.flank=false;a.roaming=false}
 if(a.riding&&sign*a.z< -12.18){a.riding=false;a.route=null}
 if(a.flank&&a.flinch<=0&&time<a.limit+2)a.roaming=true
 const committed=stash&&(active===ESTATE||westEnd(active)||a===stash.carrier||stash.drop||escorts(a,stash.carrier)||active===WESTFIELD&&isRamp(a.x,a.z))||turf&&a.n!==4
 if(committed){a.cover=null;a.pressure=null;a.startle=0}
 // Only the sniper hangs back behind cover here. The rest keep coming.
 const bold=rush&&a.gun!==SNIPER
 if(bold)a.cover=a.pressure=null
 const cover=committed||stunned||bold?null:moveForCover(a,target,visible,d,dt,coverWorld)
 if(cover){
   target=cover.enemy;d=Math.max(.01,dist(a,target))
   visible=cover.engage&&sight(a,target)
 }
 // A dog at the ankles comes first.
 const hound=stunned?null:support.threat(a)
 if(hound&&(hound.solid?wall(a,(hound.x-a.x)/dist(a,hound),(hound.z-a.z)/dist(a,hound),(eyeHeight(hound)-eyeHeight(a))/dist(a,hound))>dist(a,hound)-hound.solid-.15:sight(a,hound))){target=hound;d=Math.max(.01,dist(a,hound));visible=true;a.roaming=false}
 if(stunned)visible=false
 if(a.roaming){
   target=a.waypoint
   d=Math.max(.01,dist(a,target));visible=false
 }
 if(!visible)a.spotted=null
 else if(a.spotted!==target){
   a.spotted=target
   a.readyAim=time+skill.delay+noticeDelay(target.faction)
 }
 const gun=rush&&visible?rushWeapon(a,d,time):null,chasing=!!gun&&!cover&&runIn(a,gun,d,target)
 let x=(target.x-a.x)/d,z=(target.z-a.z)/d,dx=x,dz=z
 if(!mission&&!cover&&!visible&&!a.riding){
 if(!a.route||time>a.repath||dist(a,a.route)<.26){if(place&&a.roaming&&dist(a,a.waypoint)<1.4)wander(a);a.route=path(a,target);a.repath=time+.47*skill.repath}
 let r=Math.max(.1,dist(a,a.route));dx=(a.route.x-a.x)/r;dz=(a.route.z-a.z)/r
 if(a.roaming&&time>a.limit){a.roaming=false;a.route=null}
 }else{
 let side=.74*Math.sin(time*1.41+a.n*3+a.team),fwd=d>10?1:d<4?-.49:.03
 dx=x*fwd+z*side;dz=z*fwd-x*side
 if(chasing){
   // Take the stairs and doorways to them, and fire on the way in.
   if(!a.route||time>a.repath||dist(a,a.route)<.26){a.route=path(a,target);a.repath=time+.47*skill.repath}
   const r=Math.max(.1,dist(a,a.route));dx=(a.route.x-a.x)/r+z*side*.3;dz=(a.route.z-a.z)/r-x*side*.3
 }
 const arm=gun??(skill.tactics&&visible?botWeapon(a,d,time):null)
 if(arm&&skill.tactics){
   const lob=botThrow(a,target,visible,d,time,actors)
   if(lob){remoteAction(a,GRENADE,lob.yaw,lob.pitch,false,lob.power);a.cd=Math.max(a.cd,.6)}
 }
 if(visible&&a.cd<=0&&d<(arm?.reach??32)&&time>=a.readyAim){
 a.pulse=1
 a.cd=(.47+rand()*.46)*skill.pace*(arm?.pace??1)
 let good=rand()<accuracy(skill,arm?arm.base(d):clamp(.89-d*.025,.18,.78))*(a.gasUntil>time||a.shakeUntil>time?.57:1)*(chasing?.86:1)
 let to=new T.Vector3(target.x,eyeHeight(target)-.075,target.z)
 if(!good){to.x+=rand()*2-1;to.y+=rand()*2-1;to.z+=rand()*2-1}
 const range=Math.max(.01,dist(a,to)),ax=(to.x-a.x)/range,az=(to.z-a.z)/range
 const ay=(to.y-eyeHeight(a))/range
 const surface=parking?{}:null
 const limit=wall(a,ax,az,ay,eyeHeight(a),true,surface)
 let reach=Math.min(limit,good?range:range+6)
 const screen=target.solid?null:support.screen(a,eyeHeight(a),ax,ay,az,reach)
 if(screen){
   good=false;reach=Math.max(.05,screen.d-.02)
   if(!shielded(screen.b,ax,az))damage(a,screen.b,arm?.bot??21)
 }
 const prop=propHit(a,eyeHeight(a),ax,ay,az,reach)
 if(!prop&&limit===reach)parking?.trigger(surface.vehicle,time)
 if(prop){to=prop.hit;good=false}
 else if(!good||limit<range-(target.solid||0)){good=false;to.set(a.x+ax*reach,eyeHeight(a)+ay*reach,a.z+az*reach)}
 const origin=new T.Vector3(a.x+x*.73,eyeHeight(a)-.16,a.z+z*.73)
 effects.flash(origin,to,time,false)
 sync?.event(2,a.netId,origin.x,origin.y,origin.z,to.x,to.y,to.z,+!good+2*(arm?.slot??0))
 if(!good&&(prop||screen||limit<=range+6)){
   effects.strike(origin,to,time)
   if(!prop&&!screen)maps[active].stage.userData.damage.hit(new T.Vector3(a.x,eyeHeight(a),a.z),to,time)
 }
 recordShot(a,origin,to,time,{strike:!good&&(!!prop||!!screen||limit<=range+6)})
 trail(origin,to)
 if(!fireSound(a,arm?.slot??0,blockedReport(a)))pop(.115/(1+dist(a,player)*.11))
 a.shotSlot=arm?.slot??0
 if(good)damage(a,target,target===player||target.human?arm?.human??13:arm?.bot??21)
 }}
 // Once in the zone, a bot with somebody to shoot at moves about in it.
 if(mission&&!cover&&!(turf&&visible&&turf.inside(a)&&dist(a,turf.zone)<zoneRadius*.66)){
   const goal=a.order&&!visible&&a!==stash?.carrier?a.order:mission.goal(a)
   if(!a.route||a.repath<=time||dist(a,a.route)<.31&&dist(a,goal)>.5){
     a.route=path(a,goal);a.repath=time+.36*skill.repath
   }
   const len=dist(a,a.route)
   dx=len<.19?0:(a.route.x-a.x)/len;dz=len<.19?0:(a.route.z-a.z)/len
 }
 if(a.riding){
   dx=clamp((sign*stairX-a.x)*3,-1,1);dz=-sign
 }
 const easing=mission||solo||visible||cover||a.roaming||a.riding||a.order?1:pacing(a,target,actors,time,dt)
 const speed=easing*(stash?stash.carrier===a?4.35:4.05:turf?4.3:chasing?4.55:visible?2.85:rush?4.55:4.1)*(1+.0265*(a.n-2))*sprintPace(a.faction)
 const steering=1-Math.exp(-(cover?21:15)*dt)
 const duck=stunned?.67:cover?cover.crouch:a.startle>0?.74:0
 a.duck+=(duck-a.duck)*(1-Math.exp(-dt*(duck>a.duck?12:9)))
 a.bank+=((cover?.bank||0)-a.bank)*steering
 a.avx+=((cover?cover.vx:dx*speed)-a.avx)*steering
 a.avz+=((cover?cover.vz:dz*speed)-a.avz)*steering
 {
   // A stunned bot staggers on at a third of its pace, off its line.
   const sway=stunned?.8*Math.sin(time*4.7+a.n*2):0,drag=stunned?.34*dt:dt
   shift(a,(a.avx*Math.cos(sway)-a.avz*Math.sin(sway))*drag,(a.avz*Math.cos(sway)+a.avx*Math.sin(sway))*drag,dt)
   for(let other of actors)if(a!==other&&!other.dead&&Math.abs(a.y-other.y)<1&&dist(a,other)<.84)shift(a,(a.x-other.x)*dt*4,(a.z-other.z)*dt*4)
 }
 const watching=visible&&(!stash||d<32)||cover&&!cover.run
 const heading=Math.atan2(watching?x:a.avx,watching?z:a.avz)
 animateActor(a,dt,heading,visible&&d<30,Math.atan2(eyeHeight(target)-eyeHeight(a)-.11,d))
}
function animateActor(a,dt,heading,watching,vertical){
 // A guest learns a bot's gun from its first shot.
 a.char.hold(rushes(active)&&!a.human&&a!==player?sync?.guest?a.shotSlot:a.arm:null)
 const stunned=a.stunUntil>time
 const {a:obj,p}=a.char
 let stepX=a.x-obj.position.x,stepZ=a.z-obj.position.z
 // Smooth packet-sized steps for the host's remote character models.
 // Collision and scoring continue to use the current simulation position.
 if(a.remote&&Math.hypot(stepX,stepZ)<2){
   const follow=1-Math.exp(-dt*43)
   stepX*=follow;stepZ*=follow
   obj.position.x+=stepX;obj.position.z+=stepZ
   obj.position.y+=(a.y+a.air-obj.position.y)*follow
 }else obj.position.set(a.x,a.y+a.air,a.z)
 const turn=heading-obj.rotation.y
 const delta=Math.atan2(Math.sin(turn),Math.cos(turn))
 if(!stunned)obj.rotation.y+=delta*(1-Math.exp(-10*dt))
 const range=dist(a,player)
 a.marker.scale.setScalar(clamp(range*.12,.86,3.25));a.marker.scale.y*=.245
 a.marker.position.y=2.104-.558*a.duck-.78*a.prone
 a.marker.visible=friendly(a)
 const distance=Math.hypot(stepX,stepZ)
 const ease=1-Math.exp(-15*dt)
 const travelling=distance/Math.max(.0001,dt)
 a.motion+=(Math.min(1,travelling/3.4)-a.motion)*ease
 // A blocked runner should settle even if the requested speed is high.
 const driving=T.MathUtils.smoothstep(travelling,2.4,4.1)*(1-.75*a.duck)
 a.running+=(driving-a.running)*(1-Math.exp(-12*dt))
 const sin=Math.sin(obj.rotation.y),cos=Math.cos(obj.rotation.y)
 const right=(stepX*cos-stepZ*sin)/Math.max(.001,distance)
 const forward=(stepX*sin+stepZ*cos)/Math.max(.001,distance)
 a.strideX+=(right-a.strideX)*ease
 a.strideZ+=(forward-a.strideZ)*ease
 const carrying=stash?.carrier===a
 const weight=carrying?T.MathUtils.smoothstep(stash.age,0,.42):0
 a.carry=weight
 const hoist=carrying?Math.sin(pi*clamp(stash.age/.5,0,1)):0
 const stride=T.MathUtils.lerp((1.66+.58*a.motion+.46*a.running-.22*weight)*(1-.23*a.duck-.18*Math.abs(a.strideX)),1.65,a.prone)
 a.phase+=distance*2*pi/stride
 a.pulse*=Math.exp(-dt*14)
 a.focus+=((watching?1:0)-a.focus)*(1-Math.exp(-dt*10))
 a.look+=(clamp(vertical,-.78,.78)-a.look)*ease
 const power=a.motion,step=Math.sin(a.phase-.14)
 const crouch=a.duck,sprint=a.running
 p.position.y=.866-.018*power+.008*sprint+Math.sin(time*2.8+a.n)*.006-.423*crouch
 // Sink into the pickup, then shorten the stride under the load.
 p.position.y-=.147*hoist+weight*power*(.035+.018*Math.cos(2*a.phase-.45))
 p.position.z=-.114*crouch-.048*hoist
 a.flinch=Math.max(0,a.flinch-dt)
 p.rotation.x=.075+.145*power+.198*sprint+.47*crouch
 p.rotation.y=-.246-step*(.176+.102*sprint)*power*(1-.59*a.focus)+a.pulse*.05
 p.rotation.z=clamp(-a.strideX*power*.13-delta*.065-.21*a.bank,-.31,.31)
 p.position.x=.016*weight*power*step
 p.rotation.x+=.33*hoist+weight*(.063+.067*power+.034*Math.sin(a.phase*2-.35))
 p.rotation.y+=.14*hoist+weight*(.087+.134*step*power)
 p.rotation.z+=weight*(.073+.062*Math.sin(a.phase-.7)*power)-.17*hoist
 if(stunned){p.rotation.z=.15*Math.sin(8*time+a.n);p.rotation.x+=.25}
 if(a.flinch>0){
   // Recoil precedes the weight settling into the supporting knee.
   const age=1-a.flinch/.19
   const jolt=T.MathUtils.smoothstep(age,0,.24)-T.MathUtils.smoothstep(age,.24,.89)
   const dip=Math.sin(pi*T.MathUtils.smoothstep(age,.17,1))
   p.rotation.z-=a.reactionX*.32*jolt
   p.rotation.y+=a.reactionX*.21*jolt
   p.rotation.x+=(a.reactionZ*.225-.25)*jolt+.077*dip
   p.position.x+=a.reactionX*.089*jolt
   p.position.y-=.048*dip
   p.position.z+=a.reactionZ*(.092*jolt-.033*dip)
 }
 a.slope=footSlope(a)
 gait(a.char,a.phase,power,sprint,crouch,a.strideX,a.strideZ,stride,a.slope,a.prone)
 a.char.lod(range,clamp(delta*.4,-.48,.48),power,a.phase,a.focus,a.look,a.pulse,0,crouch,sprint,time,phonePose(a),weight,a.prone)
}
// Gradient at the actor, including the parking ramps and raised walkway.
function footSlope(a){
 const z=a.z
 if(place)return ((place.under(a.x,z+.25,a.y)??a.y)-(place.under(a.x,z-.25,a.y)??a.y))*2
 if(!a.upper)return (ground(z+.25)-ground(z-.25))*2
 if(active===WESTFIELD)return (deckHeight(a.x,z+.25)-deckHeight(a.x,z-.25))*2
 return (elevation(z+.25)-elevation(z-.25))*2
}
function fall(a){
 const remaining=a.dead
 a.dead=Math.max(.001,a.dead-returnDelay(a)-(a.human?extraReplay:0))
 animateFall(a,dist(a,player),time)
 a.dead=remaining
 if(a.dead<.06)a.char.a.visible=false
 const jolt=(a.shockUntil||0)-time
 if(jolt>0&&!reducedMotion?.matches){
   const {p}=a.char,power=Math.min(1,jolt/.2)
   p.rotation.x+=.13*power*Math.sin(time*73);p.rotation.z+=.17*power*Math.sin(time*91+a.n);p.position.x+=.018*power*Math.sin(time*113)
 }
}
// The local camera follows the same fall.
function fallView(){
 const t=T.MathUtils.smoothstep(playerRespawn+returnDelay(player)-player.dead,0,.76)
 cam.position.y=player.y+.245+(1-t)*(eyeHeight(player)-player.y-.245)
 const settle=Math.sin(pi*t)*Math.sin(6*t)
 cam.rotation.set(pitch*(1-t)+.135*t-.13*settle,yaw+vitals.side*.13*t,vitals.side*(.87*t+.176*settle))
 const jolt=(player.shockUntil||0)-time
 if(jolt>0&&!reducedMotion?.matches)cam.rotation.z+=.03*Math.sin(time*83)*Math.min(1,jolt/.2)
}
function human(dt){
 shot=-1;shotPower=0
 let refill=-1
 const stunned=player.stunUntil>time
 const pad=keys.pad
 if(pad&&(pad.rx||pad.ry)){const help=aimHelp();look(pad.rx*1580*dt*help,pad.ry*1130*dt*help)}
 if(player.shakeUntil>time){
   // Bass in the hands. The aim swims for as long as it lasts, less so with
   // Reduced Motion, and comes to rest where it was pointing.
   const force=Math.min(1,(player.shakeUntil-time)/.3)*(reducedMotion?.matches?.4:1)
   yaw+=force*.62*Math.cos(time*9.4)*dt;pitch=clamp(pitch+force*.44*Math.cos(time*12.7+1)*dt,-1.27,1.27)
 }
 if(!keys.fire&&!pad?.fire)releaseRequired=false
 throwOnce(dt,stunned)
 for(let i=STUN_GUN;i<=TASER;i++){
   if(!ammo[i]&&time>=readyAt[i]){
     ammo[i]=1
     if(i===slot){rounds=1;gadgetSound(i,'ready',tone)}
   }
 }
 const firing=!vault&&!keys.charge&&!keys.toss&&!item.throwable&&!stunned&&!releaseRequired&&(keys.fire||pad?.fire||keys.fireTap>0)
 if(keys.fireTap)keys.fireTap=Math.max(0,keys.fireTap-dt)
 const aiming=!vault&&!stunned&&!item.gadget&&slot!==MELEE&&(keys.aim||pad?.aim)
 draw=Math.max(0,draw-dt)
 if(contactAt&&time>=contactAt)strike()
 if(reload>0){
   if(slot!==CROSSBOW&&reload>.62&&reload-dt<=.62)tone(590,170,.1,.13,'triangle')
   reload=Math.max(0,reload-dt)
   if(!reload){
     refill=slot
     rounds=ammo[slot]=item.capacity
     if(slot!==CROSSBOW)tone(135,360,.13,.21,'triangle')
   }
 }
 const heldSprint=(keys.ShiftLeft||keys.ShiftRight||keys.stickSprint||pad?.sprint)&&!firing&&!aiming
 aim+=((aiming&&!reload&&slot!==MELEE&&!draw?1:0)-aim)*(1-Math.exp(-18*(item.aimPace||1)*dt))
 let x=(keys.KeyD||0)-(keys.KeyA||0)+(keys.x||0)+(pad?.x||0),z=(keys.KeyS||0)-(keys.KeyW||0)+(keys.y||0)+(pad?.y||0)
 const r=Math.hypot(x,z)
 if(stunned&&r){
   // Legs that will not go straight. No input still means no movement.
   const turn=.62*Math.sin(time*4.9)+.25*Math.sin(time*11.3)
   ;[x,z]=[x*Math.cos(turn)-z*Math.sin(turn),z*Math.cos(turn)+x*Math.sin(turn)]
 }
 slideLock=Math.max(0,slideLock-dt)
 const canDuck=grounded&&!vault&&!keys.Space&&!player.chute&&!ladderPose(player)
 const chain=canDuck&&z<-.22&&!firing&&!aiming&&aim<.06&&!stunned
 followSprint=followSprint&&chain&&!crouched
 let wantsSprint=heldSprint||followSprint
 if(!canDuck||slide||crouched||Math.hypot(vx,vz)<4.4)sprintMemory=0
 else if(wantsSprint)sprintMemory=.108
 else sprintMemory=Math.max(0,sprintMemory-dt)
 if(!canDuck){
   stanceHold.clear()
   prone=crouched=slideCrouch=false
 }
 const gesture=canDuck?stanceHold.update(dt,keys.slide,keys.KeyC||keys.touchCrouch!=null||pad?.crouch,crouched):''
 if(gesture==='crouch'){
   crouched=true
   const momentum=Math.hypot(vx,vz)
   slideCrouch=!!((wantsSprint||sprintMemory>0)&&r>.1&&!slideLock&&momentum>4.4&&!firing&&!aiming)
   followSprint=false;sprintMemory=0
   if(slideCrouch){
     slide=slideTime;slideLock=1.35
     sx=vx/momentum;sz=vz/momentum
     tone(105,32,.28,.09,'triangle')
   }
 }else if(gesture==='prone'){
   crouched=prone=true
   slideCrouch=false
   slide=0
 }else if(gesture==='tap'){
   crouched=prone
   prone=slideCrouch=false
 }
 keys.slide=false
 slide=crouched?Math.max(0,slide-dt):0
 // Holding forward carries a slide straight into a sprint, even when
 // the stick button has been released. A deliberate long hold goes prone.
 if(slideCrouch&&!slide&&!stanceHold.active&&(chain||heldSprint&&r>.1)){
   crouched=slideCrouch=false
   followSprint=chain;wantsSprint=heldSprint||chain
 }
 low+=(Math.max(+crouched,vault?.62:0)-low)*(1-Math.exp(-dt*(crouched?21:wantsSprint?23:15)))
 player.duck=low
 player.prone+=(+prone-player.prone)*(1-Math.exp(-dt*13))
 if(player.prone<.001)player.prone=0
 slidePose+=((slide>0?1:0)-slidePose)*(1-Math.exp(-dt*(slide?21:11)))
 const sprint=wantsSprint&&!crouched
 const speed=(prone?1.02:crouched?2.18:sprint?7.85*sprintPace(player.faction):5.02)*(1-aim*.45)*(stunned?.46:1)
 const accel=1-Math.exp(-dt*(grounded?(r>0?19:26):7))
 const dx=(x*Math.cos(yaw)+z*Math.sin(yaw))*speed/Math.max(1,r)
 const dz=(z*Math.cos(yaw)-x*Math.sin(yaw))*speed/Math.max(1,r)
 if(slide>0){
   const drift=8.55*(1-.813*(1-slide/slideTime)**.85)
   const tap=chain?clamp(1-slide/pushTime,0,1):0
   const blend=tap*tap*(3-2*tap),gain=accel+(1-accel)*blend
   vx+=((sx*drift+.12*dx)*(1-blend)+7.85*sprintPace(player.faction)*sx*blend-vx)*gain
   vz+=((sz*drift+.12*dz)*(1-blend)+7.85*sprintPace(player.faction)*sz*blend-vz)*gain
 }else{vx+=(dx-vx)*accel;vz+=(dz-vz)*accel}
 const ox=player.x,oz=player.z,oy=player.y,sliding=player.chute
 let moveX=vx*dt,moveZ=vz*dt
 // Jumping at something waist high goes over it. A little early is fine too.
 if(keys.Space)vaultWish=time+.36
 if(!vault&&vaultWish>time&&r>.2&&!stunned&&!prone&&!player.chute){
   vault=climbAhead(player,dx,dz)
   if(vault){
     vaultWish=0;keys.Space=false;vault.from=altitude;slide=0;crouched=slideCrouch=false
     tone(128,58,.17,.11,'triangle');shake(.3,.25,110)
   }
 }
 const over=!!vault
 if(vault){
   const step=Math.min(vaultPace*dt,vault.left)
   vx=vault.dx*vaultPace;vz=vault.dz*vaultPace;moveX=vault.dx*step;moveZ=vault.dz*step
 }
 shift(player,moveX,moveZ,dt,over)
 if(ox===player.x)vx=0
 if(oz===player.z)vz=0
 const travel=Math.hypot(player.x-ox,player.z-oz-(player.ride||0),player.fort?player.y-oy:0)
 if(player.chute||sliding){
   vx=vz=0
   if(!sliding)tone(360,102,.68,.044,'triangle')
   if(!player.chute){damp+=14;landing=.73;tone(91,33,.13,.11,'triangle')}
 }
 const headroom=active===HYDE_PARK?fortClearance(player):Infinity
 if(vault){
   vault.left-=vaultPace*dt
   vault.stuck=travel<vaultPace*dt*.2?(vault.stuck||0)+dt:0
   altitude=Math.max(lift(vault),vault.from*(vault.left/vault.length));rise=0
   // A wall that came up on the way over ends it. shift() still lets them out.
   if(vault.left<=1e-4||vault.stuck>.12){vault=null;altitude=0;grounded=true;damp+=13;landing=.7;tone(94,32,.12,.13,'triangle')}
 }else if(keys.Space&&grounded&&headroom>.15&&!stunned){rise=4.8;grounded=false}
 keys.Space=false
 if(!grounded&&!vault){
   rise-=dt*15.8;altitude+=dt*rise
   if(altitude>headroom){altitude=headroom;rise=0}
   if(altitude<=0){altitude=rise=0;grounded=true;damp+=24;landing=1;tone(90,28,.14,.16,'triangle')}
 }
 landing*=Math.exp(-dt*13)
 damp+=(-drop*235-damp*19)*dt
 drop+=damp*dt
 // Resolve the current round before adding its own impulse. Replicate
 // these very same angles so a guest's shot stays on the visible sight.
 const brace=low>.55||crouched||prone
 const before=viewMotion.sight(time,aim,brace,reducedMotion?.matches)
 const facingShot=yaw+before.yaw,pitchShot=clamp(pitch+before.pitch,-1.27,1.27)
 if(firing&&player.cd<=0&&!reload){
   keys.fireTap=0
   shoot(facingShot,pitchShot)
 }
 if(sync?.guest)sync.move(dt,moveX,moveZ,low,altitude,facingShot,pitchShot,aiming,shot,refill,player.prone,shotPower,over)
 const ease=1-Math.exp(-12*dt)
 // Record local direction for the third-person camera, including strafes.
 const facing=yaw+pi,sin=Math.sin(facing),cos=Math.cos(facing)
 const right=((player.x-ox)*cos-(player.z-oz)*sin)/Math.max(.001,travel)
 const forward=((player.x-ox)*sin+(player.z-oz)*cos)/Math.max(.001,travel)
 player.strideX+=(right-player.strideX)*ease
 player.strideZ+=(forward-player.strideZ)*ease
 player.slope=footSlope(player)
 const motion=player.chute?0:Math.min(1,travel/Math.max(dt*4.3,.0001))
 walk+=((grounded&&!slide?motion:0)-walk)*ease
 run+=((sprint&&!slide?motion:0)-run)*ease
 breathing(run,dt,time)
 tilt+=((vx*Math.cos(yaw)-vz*Math.sin(yaw))*.18-tilt)*ease
 drift*=1-ease;nod*=1-ease
 if(grounded&&!slide&&!player.chute&&!sliding){
   const climbing=player.fort&&Math.abs(player.y-oy)>Math.abs(player.x-ox)
   const stride=travel/(climbing?.8:prone?.825:1.42+.4*run-.48*low)
   pace+=stride*pi;steps-=stride
   if(steps<0&&travel>.001){
     steps+=1
     if(!footsteps(run,prone)&&!prone)tone(87+run*21,36,.104,.08+run*.037,'triangle')
   }
 }
 bob=pace*2
 const bobY=Math.sin(bob)*walk*(.012+.008*run),side=Math.cos(pace)*walk*.014
 const idleY=Math.sin(time*2.6)*.002
 cam.position.set(player.x,eyeHeight(player)+bobY+idleY-.091*drop,player.z)
 const sight=viewMotion.sight(time,aim,brace,reducedMotion?.matches)
 cam.rotation.set(clamp(pitch+sight.pitch,-1.27,1.27)-drop*.024,yaw+sight.yaw,-tilt*.019+side*.29+slidePose*.052)
 if(stash?.carrier===player){
   const lift=Math.sin(pi*clamp(stash.age/.5,0,1))
   cam.position.y-=.084*lift+.012*run*Math.cos(bob-.55)
   cam.rotation.z+=.017*lift+.006*run*Math.sin(pace-.5)
 }
 if(player.chute){
   const lean=Math.sin(Math.PI*Math.min(1,player.chute))
   cam.position.y-=.43*lean*(1-low)
   cam.rotation.z+=.072*lean
 }
 disorient(cam,player,time,reducedMotion?.matches||!settings.flicker)
 cam.rotation.z+=vitals.tilt*.058
 cam.rotation.x+=Math.abs(vitals.tilt)*.029+.37*vitals.sway
 cam.position.y+=vitals.sway*.61
 cam.fov=68-aim*item.zoom+run*6+slidePose*8;cam.updateProjectionMatrix()
 const hip=1-aim,cycle=1-reload/item.load
 const custom=slot===PISTOL||slot===SW9||!!gun.pose
 const hipX=Math.min(.327,.224*cam.aspect)
 const fit=Math.min(1,cam.aspect*1.17)
 const entry=draw/(item.draw??.235)
 const loading=Math.pow(Math.sin(pi*cycle),1.32),sway=hip*(1-.7*loading)
 const load=custom?0:loading
 const handOut=Math.sin(pi*clamp((cycle-.06)/.81,0,1))**2
 const dip=Math.sin(pi*cycle*2)*load
 // Fade breathing out of the rifle rig as the stride settles. The world
 // camera and pulse monitor keep their own breathing cycle.
 const handActivity=slot===SW9||slot===SNIPER||gun.pose?T.MathUtils.smoothstep(walk,.01,.55):1
 const breath=vitals.sway*handActivity,wave=bobY+idleY*handActivity
 const pendulum=Math.cos(pace+.42)*run
 const heel=Math.sin(bob-.75)*run
 gun.hand.position.set(.067*handOut+.084*dip,-.309*handOut,.35*handOut-.098*dip)
 gun.hand.rotation.set(handOut*.39,-dip*.45,-handOut*.59)
 gun.weapon.scale.set(1,1,1-.285*aim)
 gun.root.position.set((hipX+side+drift*.62+breath+.029*pendulum)*hip-.024*load-.082*run-.081*slidePose*hip,
 -.047-.137*hip-hip*(.009*rise+.082*drop)+(wave+nod*.62+.013*heel)*sway-.069*load-.068*run-.041*dip-.023*slidePose*hip,
 -.579-.332*hip-.04*load+.037*pendulum)
 gun.root.rotation.set(.079*hip+load*.173-run*.198+.061*heel+.19*dip+nod*hip,
 .285*hip+load*.36+run*.684+drift*hip+.087*pendulum+.14*slidePose*hip,
 (-.045+.38*run+side*1.52-tilt*.07+.099*pendulum-.42*slidePose)*hip+load*.86)
 if(slot===PISTOL)pistolPose(gun,aim,cycle,entry,run,pendulum,hipX,fit,kick)
 if(slot===SW9)riflePose(gun,aim,cycle,entry,run,heel,pendulum)
 gun.pose?.({aim,cycle,entry,run,heel,pendulum,hipX,fit,kick,rounds,elapsed:time-actionStart})
 // Alternate the supporting elbow on a crawl. Settle completely at rest
 // and leave the alignment of the sights unchanged.
 if(player.prone){
   const reach=player.prone*hip*(1-loading)
   const crawl=reach*T.MathUtils.smoothstep(walk,0,.24)
   gun.root.position.x-=.028*reach+.023*crawl*Math.sin(pace)
   gun.root.position.y-=.014*reach+.015*crawl*Math.cos(bob-.5)
   gun.root.position.z+=.021*crawl*Math.sin(bob)
   gun.root.rotation.z+=.072*crawl*Math.sin(pace-.48)
 }
 velocitySwing+=(-swing*82-velocitySwing*7+drift*170+side*420+kick*20+loading*48)*dt
 swing+=velocitySwing*dt
 gun.charm.rotation.set(.11*Math.sin(bob*.85)+kick*.23,.33*Math.cos(time*2.3)+swing,-.22+Math.min(.11,swing)-loading*.76)
 const lamps=hands.children[1]
 // Match the foreground to each location and share the warm transient light.
 const depth=Math.abs(player.z)
 const spill=effects.lights.burst
 const warmth=spill.w/(1+.29*((spill.x-player.x)**2+(spill.z-player.z)**2))
 let bounce,key,amber=0
 if(active===2){
   const well=T.MathUtils.smoothstep(depth,10.5,13)*(1-T.MathUtils.smoothstep(depth,23,25.5))
   bounce=.59-.385*well+.049*Math.cos(depth*2.09)
   key=.71-.47*well
 }else if(active===3){
   amber=.5+.5*Math.sin(player.z*.51+player.x*.35)
   bounce=.42+.12*amber+.07*Math.cos(player.z*1.08)
   key=.55+.32*amber
 }else{
   const shade=active===0?T.MathUtils.smoothstep(5,10,Math.abs(player.x)):1-T.MathUtils.smoothstep(-7,-3,player.x)
   bounce=.78-.36*shade
   key=1.32-.71*shade
   amber=.32+.26*Math.sin(player.z*.76)
 }
 const phase=maps[active].stage.userData.timeOfDay.value
 // Let the new light reach the foreground while preserving each legacy look.
 if(active===3&&phase===0){bounce+=.28;key+=.54;amber*=.3}
 if(phase===1&&active!==2){bounce*=.86;key*=.83;amber+=.48}
 const blue=phase===2&&active!==3
 if(blue){bounce*=.76;key*=.69;amber*=.32}
 foregroundTint.setRGB(bounce+.22*amber+warmth*.59,bounce+warmth*.27,bounce-.09*amber+warmth*.075)
 if(blue){foregroundTint.r*=.76;foregroundTint.b*=1.23}
 lamps.intensity=key+warmth
 lamps.color.setRGB(blue?.7:1,.93-.47*Math.min(1,warmth),(blue?1.12:.82)-.67*Math.min(1,warmth))
 viewMotion.pose(dt,time,gun,cam,aim,loading,vitals,handActivity,sight)
 gun.root.rotation.z+=vitals.tilt*.124
 gun.root.position.y-=.049*Math.abs(vitals.tilt)
 lamps.position.set(-2*Math.cos(yaw)+Math.sin(yaw),3,Math.cos(yaw)+2*Math.sin(yaw))
 // Separate presentation curves for changing slots and for the crew poses.
 if(!custom){
   gun.root.position.y-=.52*entry**2
   gun.root.rotation.z+=.68*entry**2
 }
 // On a phone in portrait the horizontal field of view shrinks. Keep the
 // foreground clear of the centre marker without changing the world camera.
 gun.root.scale.setScalar(fit)
 gun.root.position.y-=.19*(1-fit)*hip
 if(item.gadget){
   const charge=rounds?1:item.throwable?0:clamp(1-(readyAt[slot]-time)/item.delay,0,1)
   gadgetPose(gun,slot,clamp((time-actionStart)/.48,0,1),charge)
 }else if(slot===MELEE){
   const gloves=signatures[player.faction].gloves
   const phase=clamp((time-swingStart)/item.delay,0,1)
   const arc=Math.sin(pi*clamp(phase/.52,0,1))
   const peak=arc**2
   const sweep=Math.sin(pi*clamp((phase-.07)/.62,0,1))**2
   gun.root.position.y+=.028+.045*peak
   gun.root.position.z+=.068
   gun.root.rotation.y*=.38
   gun.hand.position.set(0,0,0)
   if(gloves){
     const gap=Math.min(.324,cam.aspect*.215+.08*(1-fit))
     gun.root.position.x=gap+side
     gun.hand.position.set(-2*gap/fit,0,0)
     gun.weapon.rotation.set(-.34,.17,.11)
     gun.hand.rotation.set(0,-.46,-.29)
     // Both gloves have independent transforms within the same view rig.
     if(handSide<0)gun.hand.position.add(new T.Vector3(.19,.207,-.37).multiplyScalar(peak))
     else{
       gun.root.position.add(new T.Vector3(-.19,.16,-.39).multiplyScalar(peak))
       gun.hand.position.add(new T.Vector3(.19,-.24,.31).multiplyScalar(peak))
     }
   }else{
     gun.weapon.rotation.set(-.49-.93*peak,.37+handSide*.68*sweep,.27+handSide*(1.3*sweep-.27*arc))
     gun.root.position.x+=.069*(1-fit)-.32*sweep*fit
     gun.root.position.z-=.17*peak
     if(player.faction===3)gun.weapon.scale.setScalar(.79)
   }
 }else if(custom){
   followWrists(gun)
 }else if(slot===SNIPER){
   gun.root.position.y-=.062*hip
   gun.root.position.z-=.08
 }
 if(player.fort){
   const reach=ladderPose(player)*hip
   gun.root.position.y-=.17*reach
   gun.root.rotation.x-=.31*reach
   gun.root.rotation.z+=.084*reach*Math.cos(7*pi*player.y/fortHeight)
 }
 // One hand goes down for a climb, so the gun swings aside until landing.
 if(vault){
   const t=Math.sin(pi*clamp(1-vault.left/vault.length,0,1))
   gun.root.position.y-=.15*t;gun.root.position.x+=.05*t
   gun.root.rotation.z-=.62*t;gun.root.rotation.x+=.2*t
   if(!reducedMotion?.matches)cam.rotation.z+=.045*t
 }
 // The weapon drops aside for the phone. Aiming or firing brings it back.
 const dialling=mobile.update(support.phone(player),player.faction,cam.aspect,reducedMotion?.matches)*(1-aim)*(1-Math.min(1,kick*2))
 if(dialling){
   gun.root.position.y-=.2*dialling;gun.root.position.x+=.1*dialling
   gun.root.rotation.x-=.34*dialling;gun.root.rotation.z-=.3*dialling
 }
 if(!item.gadget)gun.flash.visible=slot!==CROSSBOW&&kick>(item.quiet?.93:.61)
 gun.flash.material.rotation=time*53

}
function localView(dt){
 const p=player
 if(!p||p.dead||!$('killcam').hidden){
   if(p)p.char.a.visible=false
   follow.reset()
   return
 }
 const height=eyeHeight(p)
 const floor=maps[active].stage.userData.debrisHeight
 p.marker.visible=false
 p.char.a.visible=follow.frame(cam,p,dt,aim,run,wall,(x,y,z)=>
   sampleHit(p,height,x,y,z,95,false,.008,0,p,true).closest,
   height,eye=>floor?.(eye,eye.y)??ground(eye.z))
 if(p.char.a.visible)poseSelf()
}
function poseSelf(){
 const p=player,rig=p.char,root=rig.a,body=rig.p
 root.position.set(p.x,p.y+altitude,p.z)
 root.rotation.set(0,yaw+pi,0)
 const motion=Math.max(walk,.2*slidePose)
 const carry=stash?.carrier===p?T.MathUtils.smoothstep(stash.age,0,.42):0
 const wave=Math.sin(pace)*walk
 body.position.set(.017*wave,.88-.41*low-.017*walk-.061*carry+.007*Math.sin(time*2.5),-.1*low)
 body.rotation.set(.071+.156*walk+.185*run+.418*low+.094*carry,
   -.225-.12*wave+.055*kick,clamp(-.147*p.strideX*walk-.067*tilt,-.28,.28))
 const stride=(1.66+.58*walk+.46*run-.22*carry)*(1-.23*low-.16*Math.abs(p.strideX))
 gait(rig,pace,motion,run,low,p.strideX,p.strideZ,stride,p.slope,p.prone)
 rig.lod(2,0,motion,pace,clamp((.86-.51*run)*(1-.85*aim)+kick*.15,0,1),
   pitch,kick,0,low,run,time,phonePose(p),carry,p.prone)
}
export const thirdPerson=()=>follow.active
export function changeView(){
 const value=follow.toggle()
 if(player&&!player.dead)message(value?'THIRD PERSON':'FIRST PERSON',.95)
 return value
}
export function switchSide(){
 follow.swap()
 if(follow.active&&player&&!player.dead)message(follow.side>0?'RIGHT SHOULDER':'LEFT SHOULDER',.72)
}

const goalCue=name=>matchCue(name,null,{level:name.startsWith('point')?.5:.34})
let panelState=''
// The call this player can earn, five steps at a time, then what is running.
function supportPanel(usingPad){
 const box=$('support'),s=support.status(player)
 box.hidden=!s
 if(!s)return
 const live=s.active,left=live?live.left===null?null:Math.ceil(live.left):0
 const touch=!usingPad&&matchMedia('(pointer:coarse)').matches
 const prompt=s.calling?'CALLING…':s.ready?(live?'READY WHEN THIS ENDS':touch?'TAP TO CALL':'CALL   ['+controlHint('match',usingPad?4:'KeyE')+']'):live&&s.own&&live.name!==s.name?live.name:live?.note||''
 const health=live?.health??null
 const next=[s.name,s.progress,s.ready,s.own,left,prompt,health].join('|')
 if(next===panelState)return
 panelState=next
 box.classList.toggle('ready',s.ready&&!s.calling);box.classList.toggle('live',!!live);box.classList.toggle('crew',!s.own)
 number('supportName',s.name)
 number('supportCount',live&&!s.ready?left===null?'':left+'s':s.progress+' / 5')
 number('supportPrompt',prompt)
 $('supportBike').hidden=health===null
 if(health!==null)$('supportBike').firstElementChild.style.width=health*100+'%'
 ;[...$('supportSteps').children].forEach((el,i)=>el.classList.toggle('on',i<s.progress))
 box.setAttribute('aria-label',s.name+', '+(s.ready?'ready to call':s.progress+' of 5')+(live&&left!==null?', '+left+' seconds left':''))
}
// Shown for as long as the other side's bike is out.
let rivalState=''
function rivalPanel(){
 const ride=support.rivalBike(player),next=ride?Math.ceil(ride.left)+'|'+ride.health+'|'+ride.car:''
 if(next===rivalState)return
 rivalState=next;$('rivalBike').hidden=!ride
 if(!ride)return
 $('rivalBike').querySelector('b').textContent=ride.car?'ENEMY CAR':'ENEMY BIKE'
 number('rivalTime',Math.ceil(ride.left)+'s')
 $('rivalHealth').hidden=ride.health===null
 if(ride.health!==null)$('rivalHealth').firstElementChild.style.width=ride.health*100+'%'
}
function bikeMark(b,colour){
 map.save();map.translate(b.x,b.z);map.rotate(-b.heading)
 map.fillStyle=map.shadowColor=colour;map.shadowBlur=8
 map.beginPath();map.moveTo(0,1.7);map.lineTo(.95,-1.2);map.lineTo(0,-.6);map.lineTo(-.95,-1.2);map.fill();map.restore()
}
const map=$('map').getContext('2d')
function number(id,text){
 const el=$(id)
 if(el.textContent!==String(text))el.textContent=text
}
function updateHud(){
 updateContacts()
 const usingPad=document.body.classList.contains('gamepad')
 const down=crouched&&!player.dead
 $('stance').hidden=!down||(!prone&&!usingPad&&!$('touch').hidden)
 number('stance',prone?'PRONE':'CROUCHED')
 const toggle=$('slide')
 if(toggle.ariaPressed!==String(down))toggle.ariaPressed=String(down)
 const action=down&&!prone?'STAND':'CROUCH'
 if(toggle.textContent!==action){
   toggle.textContent=action
   toggle.setAttribute('aria-label',action==='STAND'?'Stand or hold to go prone':'Crouch or hold to go prone')
 }
 arcs.draw(player,yaw,time,player.dead>0||!!closing)
 let display=scores
 if(stash){
   // The small top counters show this round's KOs. The bag has its own tally.
   display=[0,0]
   for(const a of actors)display[a.team]+=a.stats.kills-(a.priorKills||0)
   number('rule','STASH '+stash.delivered+'/'+extractionTarget)
 }
 if(solo)display=standing(scores)
 number('pScore',display[0]);number('rScore',display[1])
 const alert=warnings(time,clock,stash,solo?standing(scores):scores,series,goalCue)
 number('matchWarning',alert)
 $('matchWarning').hidden=!alert
 $('time').classList.toggle('closing',clock<=10)
 const t=solo?Math.floor(time):Math.ceil(clock);gun.display(t,Math.ceil(player.hp));number('time',range?'∞':solo?series.target:Math.floor(t/60)+':'+String(t%60).padStart(2,'0'))
 const melee=slot===MELEE
 const scoped=slot===SNIPER&&aim>.73&&!player.dead
 $('scope').hidden=!scoped
 $('hud').classList.toggle('scoped',scoped)
 const charging=item.gadget&&!item.throwable&&!rounds
 const left=Math.max(0,readyAt[slot]-time)
 number('rounds',melee?'∞':charging?left.toFixed(1)+'s':rounds)
 number('model',item.gadget?item.name:reload?'RELOADING…':melee?signatures[player.faction].name:item.name+'  /  '+(item.finish||'BLACK STEEL'))
 if(ribbonTime<=0)$('ribbon').textContent=''
 if(!closing)updateAward(time)
 supportPanel(usingPad);rivalPanel()
 const capacity=capacityOf(slot)
 const fill=charging?1-left/item.delay:melee?clamp(1-player.cd/item.delay,0,1):reload&&gun.pose?1-reload/item.load:rounds/capacity
 $('ticks').firstElementChild.style.width=100*fill+'%'
 $('ticks').firstElementChild.style.background=item.colour||(melee?'var(--accent)':rounds<=capacity*.2?'#ff715b':'white')
 for(const i of [...supplyTypes,STUN_GUN,TASER]){
   const button=$('kit').children[i]
   button.classList.toggle('spent',!button.hidden&&stockOf(i)===0)
 }
 rangeIndicator()
 const shaken=player.dead||closing?0:clamp((player.shakeUntil-time)/.35,0,1),steady=reducedMotion?.matches||!settings.flicker||software
 $('shaken').hidden=!shaken
 if(shaken){$('shaken').style.opacity=shaken;$('shaken').classList.toggle('steady',!!steady)}
 tacticalOverlay($('tacticalHaze'),player,time,reducedMotion?.matches||!settings.flicker)
 number('streak',streak);number('bestStreak',bestStreak)
 $('reticle').classList.toggle('zoom',aim>.5);$('hit').hidden=hit<=0
 const close=aim.toFixed(2)
 if($('reticle').dataset.aim!==close){$('reticle').dataset.aim=close;$('reticle').style.setProperty('--aim',close)}
 vitals.display(player.hp,player.dead)
 $('hud').classList.toggle('out',player.dead>0)
 const replaying=replayHUD(player.dead,!!closing?.cut)
 grade.update(player.dead&&Math.max(.001,player.dead-returnDelay(player)),replaying,reducedMotion?.matches)
 const daze=player.dead||closing?0:clamp((player.stunUntil-time)/.3,0,1)
 $('stunNoise').hidden=!daze
 if(daze)$('stunNoise').style.opacity=daze*(reducedMotion?.matches||!settings.flicker?.16:.42)
 fallen.update(cam,player,!replaying&&!closing&&!scoresOpen())
 if(!player.dead){
   if(player.stunUntil>time)message('STUNNED',.12)
   else if(player.flashUntil>time)message('FLASHED',.12)
   else if(player.gasUntil>time)message('TEAR GAS',.12)
 }
 if(player.dead&&!closing)message('DOWN\nBACK IN '+Math.ceil(player.dead),.15)
 else if(notice<=0&&$('msg').textContent)$('msg').textContent=''
 if(feed.length){feed=feed.filter(f=>f.t>time);let html=feed.map(f=>f.html).join('');if($('feed').dataset.state!==html){$('feed').dataset.state=html;$('feed').innerHTML=html}}
 if(stash)stash.display(player,yaw,time,$('objective'))
 if(turf)turf.display(player,yaw,$('objective'))
 refreshScores(actors,stash?[0,1].map(side=>side===stash.raid?stash.delivered+' / '+extractionTarget:'DEF'):scores,solo?Math.max(0,series.target-Math.max(...scores))+' TO WIN':$('time').textContent)
 if(place)$('shopPrompt').hidden=true
 else shopHint(player,$('shopPrompt'),usingPad)
 hall.hint(player,$('shopPrompt'),usingPad)
 const hint=active===HYDE_PARK&&fortHint(player)
 $('fortHint').hidden=!hint
 if(hint)number('fortHint',hint)
 drawRadar()
}
const contacts=new Detection()
const projected=new T.Vector3(),headingRay=new T.Vector3(),badges=[]
const radarScale=()=>radius>15?4.7:7
function badge(i,point,place=false){
 projected.copy(point).project(cam)
 const x=projected.x*innerWidth/2,y=-projected.y*innerHeight/2
 if(!(Math.abs(projected.z)<1&&Math.abs(x)<innerWidth/2-8&&y>16-innerHeight/2&&y<innerHeight/2))return i
 if(!$('scope').hidden&&Math.hypot(x,y)>.409*Math.min(innerWidth,innerHeight)-12)return i
 if(!badges[i]){
   const tag=document.createElement('i')
   $('contacts').append(tag)
   badges.push(tag)
 }
 const tag=badges[i]
 tag.className=place?'waymark':'detected'
 tag.hidden=false
 const lift=!place&&Math.abs(x)<12&&y<9?Math.max(0,Math.min(12,18+y)):0
 tag.style.transform='translate(-50%,-100%) translate('+x+'px,'+(y-4-lift)+'px)'
 return i+1
}
function hideContacts(i=0){
 for(;i<badges.length;i++)badges[i].hidden=true
}
function placePing(){
 const d=follow.visible?follow.forward:cam.getWorldDirection(headingRay),p=follow.visible?follow.eye:cam.position
 const a=target(player,actors.filter(b=>!friendly(b)),p,d,eyeHeight,sight)
 let point
 if(!a){
   const width=Math.max(.0001,Math.hypot(d.x,d.z)),dx=d.x/width,dz=d.z/width,dy=d.y/width
   let t=Math.min(width*64,wall(player,dx,dz,dy,p.y))
   // Stop at the first level surface, including tilted paths and Westfield.
   const floor=maps[active].stage.userData.debrisHeight
   for(let j=.16;j<t+.16;j+=.16){
     const step=Math.min(t,j),z=p.z+dz*step,at={x:p.x+dx*step,y:p.y+dy*step,z}
     if(at.y<=(floor?.(at,at.y)??ground(z))+.04){t=step;break}
   }
   t=Math.max(.02,t-.08)
   point={x:p.x+dx*t,y:p.y+dy*t,z:p.z+dz*t}
 }
 if(!contacts.ping(time,a,point,markTime(player.faction)))return
 if(!signalPing(!!a))tone(a?840:648,a?1220:966,.157,.124)
 tellCrew(a,point)
}
// Snap a marked spot to ground that can be walked on, or give up on it.
function walkable(x,z,y){
 let best=null,near=4
 for(const c of grid)if(c.open&&Math.abs(c.x-x)<4&&Math.abs(c.z-z)<4){
   const h=heightOf(c)
   if(place?Math.abs(h-y)>2:active===WESTFIELD&&!!c.upper!==y>2.3)continue
   const d=Math.hypot(c.x-x,c.z-z);if(d<near){near=d;best=c}
 }
 return best&&{x:best.x,z:best.z,y:heightOf(best),upper:best.upper}
}
function markFor(by,b,x,z,y){return b?{x:b.x,z:b.z,y:b.y,upper:b.upper,actor:b}:walkable(x,z,y)}
// The two nearest bots on this side answer. A guest asks the host to send them.
function tellCrew(a,point){
 if(solo||support.jammed?.(player.team)&&!a)return
 const mark=markFor(player,a,point?.x,point?.z,point?.y)
 if(!mark)return
 const team=sync?.guest?respond(player,mark,actors,stash?.carrier):command(player,mark,actors,stash?.carrier,time,player)
 if(sync?.guest)sync.mark([mark.x,mark.z,mark.y||0,a?a.netId:-1])
 if(team.length)message(team.map(m=>names[m.team][m.n].toUpperCase()).join(' & ')+(team.length>1?' ARE ON IT':' IS ON IT'),1.2)
}
// From a guest. The host checks the rival is one they could really have seen.
function crewMark(by,[x,z,y,id]){
 if(solo||by.dead||time<(by.markAt||0))return
 by.markAt=time+.3
 const b=id<0?null:sync.world[id]
 if(b&&(b.dead||b.team===by.team||support.masked(b)||!sight(by,b)))return
 const mark=markFor(by,b,x,z,y)
 if(mark)command(by,mark,actors,stash?.carrier,time,player)
}
function updateContacts(){
 const side=support.sides[player.team],mineNow=!!side?.live&&side.caller===player
 if(mineNow&&!calling)progressed({kind:'call'})
 calling=mineNow
 const requested=keys.ping
 keys.ping=false
 if(player.dead||matchOver()||!$('killcam').hidden){
   contacts.reset();hideContacts();return
 }
 cam.updateMatrixWorld()
 if(requested&&!scoresOpen()&&player.stunUntil<=time)placePing()
 contacts.scan(player,actors.filter(b=>b===player||!friendly(b)),time,Math.min(27.3,139/radarScale()),!!place||active===WESTFIELD,sight,a=>radarShare(a.faction))
 let i=0
 if(!scoresOpen()){
   for(const a of contacts.exposed){
     const pos=a.char.a.position
     i=badge(i,{x:pos.x,y:pos.y+a.char.height-.55*a.duck-.79*a.prone+.068,z:pos.z})
   }
   const pin=contacts.pin
   if(pin&&!pin.actor){
     const r=Math.max(.01,dist(player,pin)),p=follow.visible?follow.eye:cam.position
     if(wall(player,(pin.x-player.x)/r,(pin.z-player.z)/r,(pin.y-p.y)/r,p.y)>r-.025&&
        !gadgets.blocks(player,pin,p.y,pin.y))i=badge(i,pin,true)
   }
 }
 hideContacts(i)
}

function drawRadar(){
 if(support.jammed(player.team)){drawJam();return}
 map.clearRect(0,0,300,300);map.save();map.translate(150,150);map.scale(radarScale(),radarScale());map.rotate(yaw);map.translate(-player.x,-player.z)
 map.lineWidth=.16;map.strokeStyle='#f2e3cc';map.fillStyle='#ffffff0c'
 if(place)maps[active].tower.radar(map,player.y)
 else map.fillRect(-radius,-halfLength,2*radius,fullLength)
 if(place);else if(player.upper)map.strokeRect(-radius,-halfLength,2*radius,fullLength)
 else{
   map.beginPath();map.moveTo(radius,-hall.half);map.lineTo(radius,-halfLength)
   map.lineTo(-radius,-halfLength);map.lineTo(-radius,halfLength)
   map.lineTo(radius,halfLength);map.lineTo(radius,hall.half);map.stroke()
 }
 map.strokeStyle='#dbd7eb72'
 if(active<2)for(let i=0;i<fullLength/8;i++)for(let s of [-1,1]){
   if(s>0&&Math.abs(-halfLength+i*8+4)<hall.half)continue
   map.strokeRect(s*15,-halfLength+i*8,s*(i%2?5:7),8)
   if(i<4)map.strokeRect(-15+i*7.5,s*halfLength,7.5,s*(i%2?5:6))
 }
 map.strokeStyle='#fff6edc4';map.fillStyle='#f6f0ff26'
 for(let b of blockers){
 if(b.gone||(place?Math.abs(b.y-player.y)>1.6:b.deck!=null&&b.deck!==+player.upper))continue
 map.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d);map.strokeRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)}
 map.setLineDash([.4,.86]);map.strokeStyle='#fef4d54d'
 if(active===2){map.strokeStyle='#ffcd32';map.strokeRect(-14.3,-11,.1,22)}
 else if(active<2)for(let s of [-1,1])map.strokeRect(s*6,-halfLength,s*.2,fullLength)
 map.setLineDash([])
 // A hacked map shows people who are not there and hides the ones who are.
 const fakes=support.hacked(player.team)?support.fakes(player.team)||[]:null
 if(fakes)for(const f of fakes){
   if(place&&Math.abs((f.y||0)-player.y)>5)continue
   const pos=radarPoint(player,f,137/radarScale())
   map.fillStyle=map.shadowColor='#ff8918';map.shadowBlur=8;map.beginPath();map.arc(pos.x,pos.z,.83,0,pi*2);map.fill()
 }
 for(let a of actors)if(!a.dead&&a!==player){
   const ally=friendly(a)
   if(fakes&&!ally)continue
   if(ally&&active===WESTFIELD&&Math.abs(player.y-a.y)>2.4)continue
   const spot=ally?a:contacts.radar.get(a)||support.spot(a)
   if(!spot)continue
   const pos=ally?spot:radarPoint(player,spot,137/radarScale())
   map.fillStyle=map.shadowColor=ally?teamColor[player.team]:'#ff8918'
   map.shadowBlur=8;map.beginPath();map.arc(pos.x,pos.z,.83,0,pi*2);map.fill()
 }
 for(const b of support.hounds)if(b.bike&&b.team===player.team&&(place?Math.abs(b.y-player.y)<2:active!==WESTFIELD||b.upper===!!player.upper))bikeMark(b,teamColor[b.team])
 const seen=support.rivalBike(player)?.bike
 if(seen)bikeMark(seen,'#ff8918')
 if(contacts.pin){
   const mark=radarPoint(player,contacts.pin,137/radarScale())
   map.strokeStyle=map.shadowColor=contacts.pin.actor?'#ff8d26':'#ffe064'
   map.lineWidth=.36;map.beginPath();map.arc(mark.x,mark.z,1.62,0,pi*2);map.stroke()
 }
 if(!place&&(active!==WESTFIELD||!player.upper))markShops(map)
 hall.radar(map,player)
 stash?.radar(map);turf?.radar(map)
 fallen.radar(map,player,yaw,132/radarScale())
 map.restore();map.fillStyle='#ffdb28';map.beginPath();map.moveTo(150,134);map.lineTo(161,161);map.lineTo(150,156);map.lineTo(139,161);map.fill()
 const westEnd=Math.abs(player.x)>11.6?'BACK LANE':Math.abs(player.x)>7&&Math.abs(player.z)<6?'TEA HOUSE':player.z>16?'WARDOUR ST':Math.abs(player.z)<4?'NIGHT MARKET':'GERRARD ST'
 const endLabel=player.z>0?['WINTER GARDEN','ELECTRIC ROW','BOOKING HALL','LANTERN COURT']:['BOOK MARKET','STATION YARD','NORTH EXIT','MOON COURT']
 const park=player.x>8&&player.z>=-14&&player.z<=10?'PLAYGROUND':player.x<-12?'SERPENTINE':Math.abs(player.z)<12?'BANDSTAND':player.z>0?'SOUTH GATE':'NORTH GATE'
 const floorLabel=isRamp(player.x,player.z)?'RAMP':player.upper?'P2   /   ROOF':'P1   /   LOWER'
 const localArea=active===GRANARY?(Math.abs(player.z)>30?'KING’S CROSS':player.x<-12?'CANAL SIDE':'FOUNTAIN SQUARE'):
   active===PEMBURY?(Math.abs(player.z)>30?'HACKNEY':Math.abs(player.x)<10?'BALL COURT':'ESTATE WALK'):
   site(active)===REGENT?(player.x<-15.3?'ROYAL ARCADE':Math.abs(player.z)>30?'MAYFAIR':player.x>14?'FINCH YARD':'REGENT ROW'):
   site(active)===SOHO?(Math.abs(player.z)>40?'CAR DECK':Math.abs(player.z)>18?'THE RAMPS':player.x<-14?'PERGOLA':'ROOF GARDENS'):null
 map.font='bold 17px B';map.fillText(place?maps[active].tower.area(player):hall.inside(player)?hall.name:localArea?localArea:active===HYDE_PARK?park:active===WESTFIELD?floorLabel:active===SQUARE?(player.z>28?'WHITEHALL':player.z<-26?'NATIONAL GALLERY':Math.abs(player.x)>16?'THE STRAND':player.z<0?'FOUNTAINS':'NELSON’S COLUMN'):stash?(Math.abs(player.z)<10?'THE CONCOURSE':Math.abs(player.z)<22?'STAIRS':player.z>0?'SOUTH COURT':'NORTH COURT'):Math.abs(player.z)>39?endLabel[active]:active===3?westEnd:active===2?(Math.abs(player.z)>25?'TICKET HALL':Math.abs(player.z)>11?'STAIRS':'PLATFORM 1'):player.upper?'GALLERY':player.z>21?(active?'MARKET':'FOOD HALL'):player.z< -21?(active?'STATION':'TERMINUS'):active?'HIGH STREET':'CROWN ARCADE',16,281)
}
// Dead Signal takes the whole map away. World markers are not affected.
function drawJam(){
 map.clearRect(0,0,300,300)
 map.fillStyle='#0a1420d9';map.fillRect(0,0,300,300)
 const calm=reducedMotion?.matches||!settings.flicker,beat=calm?1:Math.floor(time*14)
 for(let i=0;i<46;i++){
   const n=Math.sin((i+1)*127.1+beat*311.7)*43758.5453,u=n-Math.floor(n)
   map.fillStyle='rgba(150,225,255,'+(calm?.09:.06+.2*u)+')'
   map.fillRect(u*260,i*6.5,40+u*150,1+3*(1-u))
 }
 map.fillStyle='#ff6d5c';map.font='bold 27px B';map.textAlign='center'
 map.fillText('NO SIGNAL',150,158);map.textAlign='start'
}
let tourCamera
export function flyThrough({eye:[x,z,h],target:[a,b,c],wide,roll},k,chime){
 // A separate lens leaves the local view and network aiming rays untouched.
 const lens=tourCamera??=new T.PerspectiveCamera(41,1,.06,212)
 const w=innerWidth,hp=innerHeight
 const scale=settings.quality*.01*Math.min(1.5,devicePixelRatio,Math.sqrt((software?367000:2650000)/(w*hp)))
 if(renderer.domElement.width!==Math.floor(w*scale)||renderer.domElement.height!==Math.floor(hp*scale))renderer.setSize(w*scale,hp*scale,false)
 lens.aspect=w/hp
 lens.fov=360/Math.PI*Math.atan(Math.tan(wide*Math.PI/360)/Math.max(.99,Math.min(lens.aspect,1.78)))
 lens.updateProjectionMatrix()
 lens.position.set(x,h,z)
 lens.lookAt(a,c,b)
 lens.rotateZ(roll)
 const air=maps[active].stage.userData
 air.animate?.(k*4.65)
 for(const o of air.fine){
   const sphere=o.geometry.boundingSphere
   o.visible=sphere.center.distanceTo(lens.position)<sphere.radius+24
 }
 // The ten roster rigs are still at their spawn markers. Keep scout shots
 // neutral and hide LOD changes (shoes / kit) while their poses initialise.
 const show=actors.map(p=>p.char.a.visible)
 for(const p of actors)p.char.a.visible=false
 try{
   renderer.clear()
   renderer.render(scene,lens)
 }finally{
   actors.forEach((p,i)=>p.char.a.visible=show[i])
 }
 if(chime){
   tone(88,66,.91,.22)
   tone(587,587,.49,.088)
   tone(880,878,.91,.039)
 }
}
export function tick(dt){
 // Only reduce resolution after sustained slow frames. Keep the HUD at native size.
 if(dt>0){
 frameCost+=dt;frameCount++
 if(frameCount>=(software?6:16)){
   const mean=frameCost/frameCount
   if(mean>.035)slow=Math.min(4,slow+1)
   else if(mean<.018)slow=Math.max(0,slow-.2)
   if(mean>.025)autoScale=Math.max(software?.68:.72,autoScale-.10)
   else if(mean<.019)autoScale=Math.min(1,autoScale+.05)
   frameCount=frameCost=0
 }}
 let w=innerWidth,h=innerHeight,scale=autoScale*settings.quality*.01*Math.min(1.5,devicePixelRatio,Math.sqrt((software?525000:2600000)/(w*h)))
 if(cam.aspect!==w/h||renderer.domElement.width!==Math.floor(w*scale)||renderer.domElement.height!==Math.floor(h*scale)){
 renderer.setSize(w*scale,h*scale,false);cam.aspect=eye.aspect=w/h;cam.updateProjectionMatrix();eye.updateProjectionMatrix()}
 if(closing)holdFinish(dt)
 else if(!settled){
   const count=Math.max(1,Math.ceil(dt*100))
   for(let i=0;i<count;i++){
     simulate(dt/count)
     if(matchOver())break
   }
   if(sync)sync.send(dt,{time,clock,scores,yaw,pitch,altitude,stash,turf,hall,props,support:sync.guest?null:support.snapshot(),quiet:sync.guest?0:actors.reduce((bits,a)=>bits|(silenced(a)?1<<a.netId:0),0)},matchOver())
   localView(dt)
   if(matchOver())decide()
 }
 parking?.update(time,settings.flicker)
 if(!matchOver())mixMatch(yaw,time,parking?.alarms,sight,$('scene').dataset.timeOfDay==='night',hall.inside(player)||active===WESTFIELD&&!player.upper)
 const environment=maps[active].stage.userData
 environment.flicker=settings.flicker
 environment.animate?.(time)
 hearStage(environment.hum)
 effects.update(time)
 gadgets.update(time)
 support.update(time)
 environment.openRoof?.(support.sides.some(s=>s?.kind===0&&s.live))
 if(!$('killcam').hidden)blood.wipe()
 if(settings.blood)blood.update(time)
 for(const a of actors)if(a.char.a.visible)a.char.project(a.char,active===1||active>=ESTATE,a.dead,a.upper,environment.shadowTime)
 for(const o of environment.fine){
   const b=o.geometry.boundingSphere
   o.visible=b.center.distanceTo(cam.position)<b.radius+(software&&slow>=1?12:26)
 }
 updateHud()
 if(closing?.shot===player){
   // The local carrier is seen from outside for once, bag and all.
   stashView.bag.visible=true
   stashView.carry(player.char,{phase:pace,motion:walk},time,stash.age,stash.origin)
 }
 if(!$('killcam').hidden){
   drawReplay(renderer,scene,maps[active].stage,hands,eye,actors,models,cam.aspect,active===1||active>=ESTATE,settings.blood?blood:null,stash?stashView:null,gunfire,(p,dx,dz,dy,eye)=>wall(p,dx,dz,dy,eye,true))
   killSounds()
 }else if(settings.cinema&&slow<(software?1:3))resolveScene(scene,cam,smoothEdges()?4:0)
 else{renderer.clear();renderer.render(scene,cam)}
 if(!player.dead&&$('scope').hidden&&!follow.visible&&!closing?.shot){renderer.clearDepth();renderer.render(hands,eye)}
 if(closing?.done&&closing.finalKill&&!closing.cut){
   closing.cut=true;player.dead=killSeconds;heardAt=0
   $('closing').hidden=true;$('hud').classList.remove('closing')
 }else if(closing?.done&&(!closing.cut||player.dead<=.03)){
   if(closing.cut)resetReplay()
   const {at,complete}=closing
   closing=null
   finishAward(at)
   effects.clear();blood.clear();gadgets.clear();props.fx.reset()
   parking?.reset();grade.reset();fallen.clear()
   $('hud').classList.remove('closing');$('closing').hidden=true
   if(!complete){
     finish(solo?standing(scores):scores,tags,deaths,stash,bestStreak,null,series)
     return
   }
   const multi=series.rounds>1
   const result=multi?series.wins:solo?standing(scores):scores
   const show=finale(film.select(result,stash,solo?leader(scores):undefined),{solo,renderer,scene,actors,stage:maps[active].stage,
     venue:active,wall,stashView:stash?stashView:null,settings,software,resolveScene,blood,fire:gunfire,venueLabel:venueName})
   const totals=player.stats
   finish(result,totals.kills,totals.deaths,stash,totals.best,show,multi?series:null)
 }
}
// The replay is heard as well as seen: each recorded shot once, then the hit.
let heardAt=0
function killSounds(){
 const from=Math.max(player.dead,heardAt>player.dead?heardAt:killSeconds),source=player.fellTo
 heardAt=player.dead
 if(!source||from<=player.dead)return
 const {shot,impact}=replayCues(from,player.dead,source),{slot}=player.fellBy||{}
 if(shot&&kit[slot]&&!kit[slot].gadget&&slot!==MELEE)fireSound(source,slot,false)
 if(impact)tone(119,40,.23,.12,'triangle')
}
function matchOver(){return range?false:sync?.guest?ended:stash?stash.winner!==null:clock<=0||Math.max(...scores)>=series.target}
// One moment decides the round. The score, the series and the payout are all
// settled here, before the closing shot, so skipping it changes nothing.
function decide(){
 settled=true
 scores=[...scores]
 film.objective(stash)
 const final=solo?standing(scores):scores
 const complete=series.record(final),reduced=!!reducedMotion?.matches
 const words=outcome(final,series,stash,complete)
 if(complete&&words.state==='win')progressed({kind:'win'})
 // Knocked out by the deciding hit: that replay still plays, before the MVP.
 const finalKill=!!player.dead&&lastKill?.b===player&&time-lastKill.at<.12&&hasReplay()
 if(!finalKill)resetReplay()
 contacts.reset();hideContacts();cancelReload()
 bolt.clear();for(const flight of flights.values())flight.clear()
 gadgets.halt();support.clear();fallen.clear()
 notice=0;$('msg').textContent=''
 closing=closingShot(reduced,()=>matchCue(words.state,null,{level:.56}))
 Object.assign(closing,{at:time,complete,fov:cam.fov,shot:null,finalKill,cut:false})
 if(stash&&stash.winner===stash.raid&&stash.carrier)carrierShot(stash.carrier)
 $('closing').dataset.state=words.state
 $('closingTitle').textContent=words.title;$('closingScore').textContent=words.detail
 $('closing').hidden=false
 $('hud').classList.add('closing')
 const multi=series.rounds>1
 settle?.(multi&&complete?series.wins:final,player.stats.best,complete,bounties*bountyPay)
}
// The ten contenders, for the results table.
export const finalTable=()=>[actors,player]
export function skipFinish(){
 if(closing?.cut){player.dead=Number.EPSILON;return true}
 return !!closing?.skip()
}
// Frame the third delivery from the clearest side of the runner.
function carrierShot(a){
 const heading=a===player?yaw+pi:a.char.a.rotation.y,height=(a.y||0)+1.3
 let best=null
 for(const turn of [.5,-.5,1.15,-1.15,2.1,-2.1,pi]){
   const dx=Math.sin(heading+turn),dz=Math.cos(heading+turn)
   const clear=Math.min(4.3,wall(a,dx,dz,.1,height,true)-.35)
   if(!best||clear>best.clear+.5)best={dx,dz,clear}
 }
 if(best.clear<1.3)return
 Object.assign(closing,{shot:a,from:best,height,fov:58})
 if(a===player){player.marker.visible=false;player.char.a.visible=true}
}
// Only the last fall, its effects and the camera move during the hold.
function holdFinish(dt){
 // The final kill runs on its own clock. The match and its score are over.
 if(closing.cut){player.dead=Math.max(Number.EPSILON,player.dead-dt);return}
 const step=closing.step(dt)
 time+=step
 effects.advance(time,step)
 vitals.tick(step,player.hp,0,0,player.dead)
 kick=Math.max(0,kick-step*9)
 walk*=Math.exp(-step*7);run*=Math.exp(-step*7)
 for(const a of actors){
   if(a.dead){
     a.dead=Math.max(.07,a.dead-step)
     if(a===player)fallView()
     else fall(a)
   }else if(a!==player)animateActor(a,step,a.char.a.rotation.y,false,0)
 }
 if(stash)stash.age+=step
 const {shot,from,height,push}=closing
 if(shot){
   const reach=from.clear*(1-.17*push)
   cam.position.set(shot.x+from.dx*reach,height+.1*reach,shot.z+from.dz*reach)
   cam.lookAt(shot.x,(shot.y||0)+1.08,shot.z)
   if(shot===player)poseSelf()
 }
 cam.fov=closing.fov*(1-.075*push);cam.updateProjectionMatrix()
}
// Something on the stage that can be heard from nearby, such as machines running.
let humming
function hearStage(hum){
 if(!hum||matchOver()){humming?.stop();humming=null;return}
 const near=dist(player,hum.at)<hum.radius*5&&(player.y||0)<hum.top
 if(near&&!humming?.active)humming=cueLoop(hum.name)
 humming?.move(hum.at,near?hum.level:0,hum.radius)
}
function simulate(dt){
 effects.advance(time+dt,dt)
 vitals.tick(dt,player.hp,walk,run,player.dead)
 time+=dt
 if(range)restock()
 if(!sync?.guest&&!solo&&!range)clock=Math.max(0,clock-dt)
 gadgets.advance(time,dt,actors)
 support.step(dt)
 if(player.flashUntil>flashSeen+.05){flashSeen=player.flashUntil;if(!player.glare)flashRinging()}
 if(player.stunUntil>stunSeen+.05){stunSeen=player.stunUntil;if(!player.dead)matchCue('static',null,{level:.34})}
 bolt.advance(dt)
 if(sync)for(const flight of flights.values())flight.advance(dt)
 if(sync?.guest)props.fx.tick(dt)
 else{
   const gateOpened=hall.step(time)
   if(props.tick(dt,actors,stash?.drop)||gateOpened){navigation();for(const a of actors)a.route=null}
 }
 ribbonTime-=dt;hurt-=dt;hit-=dt;notice-=dt;kick=Math.max(0,kick-dt*9)
 answer()
 bursts=bursts.filter(b=>{if(time<b.t)return true;scene.remove(b.m);return false})
 for(let a of actors){
 if(a.remote){
   a.stunned=a.stunUntil>time
   sync.advance(a,dt,shift,remoteAction,who=>hall.use(who,time),support.call,crewMark)
 }
 if(a.benched)continue
 if(a.dead){
   a.dead-=dt
   if(a!==player)fall(a)
   else{
     keys.Space=false
     fallView()
   }
   if(a.dead<=0){
     if(sync?.guest)a.dead=.001
     else spawn(a)
   }
   continue
 }
 a.guard-=dt;a.cd-=dt;a.recover-=dt
 if(!sync?.guest&&a.recover<=0)a.hp=Math.min(100,a.hp+dt*10)
 if(a===player)human(dt)
 else if(sync?.guest){
   const p=a.targetPose
   if(p){
     const blend=1-Math.exp(-dt*28)
     a.x+=(p[0]-a.x)*blend;a.y+=(p[1]-a.y)*blend;a.z+=(p[2]-a.z)*blend
     a.duck+=(p[4]-a.duck)*blend;a.air=p[5];a.upper=place?p[6]:!!p[6]
     a.prone+=(a.targetProne-a.prone)*blend
     if(a.prone<.001)a.prone=0
     animateActor(a,dt,p[3],true,p[7])
   }
 }else if(a.remote){
   const r=a.remote
   animateActor(a,dt,r.heading??a.char.a.rotation.y,r.aim,r.pitch??0)
 }else if(range)pacer(a,dt)
 else bot(a,dt)
 // Escalators carry bots too. Players ride in shift(), with their own steps.
 if(place&&!sync?.guest&&a!==player&&!a.human){place.ride(a,dt,blockers);a.upper=a.y}
 if(Math.max(...scores)>=series.target)break
 }
 capture(actors,time,eyeHeight,yaw,pitch,walk,run,pace,low,altitude,kick,null,stash)
 if(stash&&!sync?.guest){
   stash.step(dt,clock)
   if(stash.winner!==null)scores[stash.winner]=1
 }
 if(turf&&!sync?.guest&&clock>0&&!matchOver()){const side=turf.step(dt);if(side>=0)scores[side]++}
 if(film.due(time)||matchOver())recordFrame()
}

// Reliable ordered snapshots carry both continuous state and the events
// between samples. Reuse local hit reactions, audio, replay and scoreboard.
export function onlineFrame(packet,final){
 if(!sync?.guest||ended||!validSnapshot(packet))return false
 const {people,events,bag}=packet
 quietGuns=packet.quiet||0
 clock=packet.clock
 if(Math.abs(time-packet.time)>.15)time=packet.time
 else time+=.15*(packet.time-time)
 hall.restore(packet.hall)
 props.restore(packet.props,hit=>{breakSound(hit);parking?.trigger(hit.vehicle,time)})
 let killIndex=0
 // A bot's tracer carries its gun. Read those first, so a hit in the same
 // packet knows what fired it.
 for(const [kind,id,...data] of events)if(kind===2&&!sync.world[id].human)sync.world[id].shotSlot=Math.floor(data[6]/2)
 for(const [kind,id,...data] of events){
   const a=sync.world[id]
   if(kind===0){
     const [victim,hp]=data
     const points=hp===0?packet.killPoints?.[killIndex]:undefined
     const headshot=hp===0&&packet.killHeads?.[killIndex]===true
     const helpers=hp===0?packet.killHelpers?.[killIndex]||0:0
     const assisted=hp===0&&packet.killSupport?.[killIndex]===true
     if(hp===0)killIndex++
     damage(a,sync.world[victim],0,hp,points,headshot,helpers,assisted)
   }else if(a!==player){
     if(kind===1)remoteAction(a,...data)
     else{
       const from=new T.Vector3(...data.slice(0,3)),to=new T.Vector3(...data.slice(3,6))
       if(!a.human)fireSound(a,Math.floor(data[6]/2),blockedReport(a))
       a.pulse=1
       effects.flash(from,to,time,false,silenced(a))
       if(data[6]%2){
         effects.strike(from,to,time)
         maps[active].stage.userData.damage.hit(from,to,time)
       }
       recordShot(a,from,to,time,{strike:data[6]%2===1,lead:a.human?.5:0})
       trail(from,to)
     }
   }
 }
 for(const a of actors){
   const p=people[a.netId]
   const fresh=a.life!==p[12]
   if(fresh){
     spawn(a);a.life=p[12]
     locate(a,p)
     if(a===player&&time>1&&returnDelay(a))faceOut(a)
     a.char.a.position.set(a.x,a.y,a.z)
   }
   if(a===player){
     if(!p[9]&&!fresh)sync.correct(p,shift)
   }else{
     if(p[9]||Math.hypot(p[0]-a.x,p[2]-a.z)>3)locate(a,p)
     a.targetPose=p
     a.targetProne=packet.prone?.[a.netId]??0
   }
   a.hp=p[8];a.dead=p[9];a.guard=p[10];a.stunUntil=p[11]
   a.flashUntil=packet.flash?.[a.netId]||0
   a.gasUntil=packet.gas?.[a.netId]||0
   a.stats.kills=p[16];a.stats.deaths=p[17];a.stats.streak=p[18];a.stats.best=p[19]
 }
 support.restore(packet.support,time)
 if(stash&&!stash.restore(bag))return false
 if(turf&&(!packet.turf||!turf.restore(packet.turf)))return false
 if(packet.scores.length!==scores.length)return false
 scores=solo?scores.map((_,team)=>packet.scores[soloTeam(team,player.netId)]):sync.flip?[...packet.scores].reverse():[...packet.scores]
 ended=final
 return true
}
