// Thames, a seven-shell lever shotgun. The lever swings on the shot clock and
// the shells go in on the reload clock, so a swap or a pause cannot split them.
import * as T from 'three'
import {group,box,round,cyl,orb,pi} from './world.js'
import {lacquer,flare} from './finish.js'
import {glove} from './sidearm.js'
import {sidePalm} from './poses.js'
import {factions} from './factions.js'
import {steel,loft,grain,pipe,screw,crown} from './steel.js'
import {leverCues} from './load-cues.js'

const sides=[-1,1],ease=T.MathUtils.smoothstep
const beat=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
export const leverSeconds=.634

function body(p){
 const wood=group();p.add(wood)
 loft(wood,[[-.6,-.128,.001,.001],[-.598,-.128,.05,.046],[-.57,-.128,.057,.054],[-.4,-.13,.06,.058],[-.22,-.13,.061,.06],[-.19,-.13,.054,.052],[-.188,-.13,.001,.001]],steel.wood,.8)
 loft(wood,[[.15,-.14,.044,.055],[.21,-.165,.04,.052],[.28,-.2,.04,.055],[.36,-.236,.046,.072],[.46,-.272,.051,.095],[.6,-.31,.053,.112],[.64,-.32,.05,.108]],steel.wood,.82)
 grain(wood,.42)
 loft(p,[[.636,-.319,.053,.112],[.668,-.327,.053,.112],[.676,-.329,.046,.104],[.677,-.329,.001,.001]],steel.ink,.82)
 // Barrel over the magazine tube, held by two bands.
 pipe(p,0,-.066,-.56,.063,.84,steel.blue)
 pipe(p,0,-.066,-.985,.071,.03,steel.lit)
 pipe(p,0,-.066,-1.001,.047,.004,steel.ink)
 pipe(p,0,-.137,-.72,.054,.46,steel.blue)
 pipe(p,0,-.137,-.955,.061,.034,steel.lit)
 for(const z of [-.9,-.612]){
   pipe(p,0,-.066,z,.078,.024,steel.lit);pipe(p,0,-.137,z,.069,.024,steel.lit)
   round(p,0,-.102,z,.034,.05,.024,steel.lit,.006)
 }
 round(p,0,-.027,-.962,.012,.022,.04,steel.ink,.004)
 orb(p,0,-.013,-.966,.017,.017,.02,0xe9b24c)
 // Receiver, with an inset plate each side and a sliding cover on top.
 round(p,0,-.13,-.02,.112,.176,.35,steel.blue,.024)
 round(p,0,-.054,-.02,.084,.046,.33,steel.lit,.014)
 round(p,0,-.03,-.02,.052,.018,.2,steel.blue,.006)
 round(p,0,-.036,-.17,.075,.026,.052,steel.lit,.008)
 round(p,0,-.125,-.19,.121,.135,.022,steel.lit,.018)
 round(p,0,-.021,.09,.044,.026,.022,steel.lit,.005)
 for(const s of sides){
   round(p,s*.016,-.004,.094,.011,.02,.016,steel.ink,.003)
   round(p,s*.056,-.133,-.015,.01,.112,.236,steel.lit,.018)
   round(p,s*.0595,-.133,-.015,.009,.098,.221,steel.blue,.015)
   crown(p,s*.066,-.133,-.012,.044)
   screw(p,s*.066,-.13,-.09,.025,.4);screw(p,s*.066,-.13,.062,.031,-.7)
   screw(p,s*.066,-.167,.028,.018,1.2);screw(p,s*.058,-.165,-.147,.017,.1)
   screw(p,s*.062,-.128,-.25,.017,.9);screw(p,s*.062,-.128,-.54,.017,.2)
   box(p,s*.04,-.047,-.02,.003,.006,.31,steel.worn)
 }
 // Loading gate on the right, and a red shell just showing.
 round(p,.066,-.172,-.085,.006,.03,.082,steel.worn,.003)
 lacquer(p,.5)
}
function hammer(p){
 const g=group();p.add(g);g.position.set(0,-.06,.135)
 round(g,0,.018,.008,.017,.058,.024,steel.lit,.005)
 round(g,0,.047,.024,.026,.014,.036,steel.worn,.004)
 lacquer(g,.5);return g
}
function loop(p){
 // The big ring lever hangs from the front of the grip and closes under it.
 const g=group();p.add(g);g.position.set(0,-.208,-.07)
 const points=[[.0,.0],[.03,-.012],[.075,-.02],[.105,-.034],[.125,-.075],[.175,-.108],[.25,-.125],[.315,-.112],[.335,-.07],[.31,-.028],[.255,-.004],[.19,.012],[.13,.006]]
 const curve=new T.CatmullRomCurve3(points.map(([z,y])=>new T.Vector3(0,y,z)))
 box(g,0,0,0,1,1,1,steel.blue,new T.TubeGeometry(curve,72,.0105,9))
 round(g,0,.004,.03,.03,.028,.11,steel.blue,.008)
 lacquer(g,.55)
 // The trigger stays put.
 const t=round(p,0,-.236,.006,.014,.05,.014,steel.worn,.005);t.rotation.x=.3
 return g
}
function shell(p){
 const g=group();p.add(g)
 cyl(g,0,0,0,.036,.072,.036,0xb3231c);cyl(g,0,-.04,0,.039,.02,.039,steel.brass)
 lacquer(g,.5);return g
}

export function thames(team){
 const [,edge,trim]=factions[team].paint
 const cloth=new T.Color(trim).lerp(new T.Color(0x859aba),.46)
 const root=group(),weapon=group(),hand=group(),charm=group(),grip=group()
 root.add(weapon)
 const lever=loop(weapon),cock=hammer(weapon);body(weapon)
 grip.position.set(-.012,.036,.13);grip.rotation.x=.12
 weapon.add(hand,grip)
 const left=glove(hand,-1,cloth,edge),right=glove(grip,1,cloth,edge)
 const round1=shell(hand),spent=shell(weapon)
 round1.position.set(-.02,-.2,-.03);round1.rotation.x=pi/2;round1.visible=spent.visible=false
 const flash=flare(weapon)
 flash.position.set(0,-.066,-1.05);flash.scale.setScalar(.72);flash.visible=false
 const offset=new T.Vector3()
 function pose({aim,cycle,entry,run,heel,pendulum,hipX,fit,kick,elapsed}){
   const hip=1-aim,draw=ease(entry,0,1),t=elapsed/leverSeconds
   const show=beat(cycle,.02,.17,.7,.93),stride=run*(1-show)
   // Down on the first half of the cycle, home again on the second.
   const swing=cycle<1?beat(cycle,.7,.755,.77,.83):beat(t,.2,.46,.52,.86)
   const recoil=beat(t,0,.05,.07,.3),settle=beat(t,.8,.92,.93,1)
   weapon.scale.setScalar(1)
   root.position.x+=(.255*fit-hipX)*hip+.06*draw-.05*stride-.085*show*fit-.02*swing*hip
   root.position.y+=.052*hip+.041*aim-.43*draw+.075*show+.026*heel*hip-.02*swing
   root.position.z-=.03*hip+.32*aim-.1*draw-.05*show-.05*stride-.05*recoil
   root.rotation.x+=.012*hip-.33*draw-.1*show+.05*swing-.02*settle
   root.rotation.y+=-.03*hip+.34*draw+.27*show-.18*stride+.05*pendulum
   root.rotation.z+=.05*hip-.5*draw+.42*show-.6*stride-.1*swing*(1-.6*aim)
   lever.rotation.x=.86*swing
   cock.rotation.x=.72*Math.max(ease(t,0,.03)*(1-ease(t,.24,.44)),0)
   right.fingers.position.set(.132,-.205-.05*swing,-.015-.055*swing)
   right.fingers.rotation.set(.5*swing,-.05*kick,0)
   right.thumb.position.set(.043,-.213,.186);right.thumb.rotation.x=.2*swing
   // The left glove feeds three handfuls through the gate, then returns.
   const feed=leverCues.slice(0,3).reduce((m,at)=>Math.max(m,beat(cycle,at-.085,at,at+.012,at+.08)),0)
   const away=beat(cycle,.05,.15,.6,.74)
   hand.rotation.set(1.23-1.02*away-.45*draw,-.24+.52*away,-.2+.34*away)
   hand.position.set(-.13+(.125+.055*feed)*away,-.21-(.2-.12*feed)*away-.2*draw,-.41+(.3+.02*feed)*away+.12*draw+.02*stride)
   hand.position.sub(offset.copy(sidePalm).applyQuaternion(hand.quaternion))
   const open=.45*away+draw
   left.fingers.rotation.set(-.3*open,.66*open,-.18*open)
   left.thumb.position.set(-.07,-.17-.03*away,.06+.07*away);left.thumb.rotation.set(-.2+.3*open,-.5*open,.15*open)
   round1.visible=away>.5&&feed<.94
   // One spent shell hops out as the lever opens.
   const hop=cycle<1?1:(t-.3)/.62
   spent.visible=hop>0&&hop<1&&elapsed<3
   if(spent.visible){
     spent.position.set(.02+.34*hop,.0+.42*hop-.62*hop*hop,.02+.16*hop)
     spent.rotation.set(7*hop,2,5*hop)
   }
 }
 return {root,weapon,hand,charm,flash,sleeves:{left:left.arm,right:right.arm},pose,display(){}}
}
