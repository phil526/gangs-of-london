// The Uzi, on its own or one in each hand.
import * as T from 'three'
import {group,box,round,cyl,pi} from './world.js'
import {lacquer,flare} from './finish.js'
import {glove} from './sidearm.js'
import {factions} from './factions.js'
import {steel,loft,grain,pipe,screw,ring} from './steel.js'

const sides=[-1,1],ease=T.MathUtils.smoothstep
const beat=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
const clothFor=team=>{
 const [,edge,trim]=factions[team].paint
 return [new T.Color(trim).lerp(new T.Color(0x859aba),.48),edge]
}

function body(p){
 const wood=group();p.add(wood)
 // Ribbed walnut on the fore-end and both sides of the grip.
 loft(wood,[[-.452,-.146,.001,.001],[-.45,-.146,.05,.045],[-.43,-.146,.058,.053],[-.27,-.146,.06,.055],[-.25,-.146,.055,.05],[-.248,-.146,.001,.001]],0x7a3519,.6)
 for(let i=0;i<9;i++)round(wood,0,-.146,-.424+i*.018,.124,.084,.007,0x5f2712,.003)
 for(const s of sides){
   round(wood,s*.041,-.272,.052,.02,.156,.088,0x7a3519,.012).rotation.x=-.12
   for(let i=0;i<8;i++)round(wood,s*.051,-.217-i*.016,.047+i*.002,.006,.006,.07,0x5a2411,.002).rotation.x=-.12
 }
 grain(wood,.36)
 round(p,0,-.095,-.07,.102,.108,.54,steel.blue,.012)
 round(p,0,-.047,-.07,.086,.02,.53,steel.lit,.008)
 round(p,0,-.155,.005,.084,.034,.34,steel.lit,.008)
 for(const s of sides){
   for(let i=0;i<3;i++)round(p,s*.0525,-.083-i*.02,.05,.006,.009,.19,steel.lit,.003)
   for(let i=0;i<2;i++)round(p,s*.0525,-.088-i*.022,-.2,.006,.01,.13,steel.lit,.003)
   round(p,s*.0515,-.126,-.105,.007,.02,.09,steel.ink,.003)
   screw(p,s*.0525,-.132,.17,.021,.3);screw(p,s*.045,-.156,-.13,.018,1);screw(p,s*.045,-.156,.128,.022,-.5)
 }
 round(p,.053,-.087,-.075,.008,.038,.096,steel.ink,.004)
 // Barrel nut and barrel.
 pipe(p,0,-.106,-.36,.094,.05,steel.blue)
 for(let i=0;i<10;i++){const a=i*pi/5;box(p,.046*Math.sin(a),-.106+.046*Math.cos(a),-.47,.009,.009,.05,steel.lit).rotation.z=-a}
 pipe(p,0,-.106,-.47,.09,.052,steel.blue)
 pipe(p,0,-.106,-.535,.05,.09,steel.lit);pipe(p,0,-.106,-.582,.033,.005,steel.ink)
 // Hooded sights and the cocking knob on top.
 for(const [z,s] of [[-.31,.92],[.145,1.1]]){
   for(const x of sides)round(p,x*.03*s,-.012,z,.008,.066*s,.052*s,steel.blue,.004)
   round(p,0,-.034,z,.07*s,.014,.056*s,steel.lit,.004)
   box(p,0,-.012,z,z<0?.006:.024,.042,.006,steel.worn)
 }
 round(p,0,-.023,-.12,.018,.03,.03,steel.lit,.004)
 cyl(p,0,-.004,-.12,.046,.018,.046,steel.lit)
 // Grip, guard and the folded wire stock.
 round(p,0,-.268,.05,.066,.186,.082,steel.blue,.012).rotation.x=-.12
 const guard=box(p,0,-.193,-.052,1,1,1,steel.blue,new T.TorusGeometry(.043,.0065,7,22,pi));guard.rotation.set(0,pi/2,pi)
 round(p,0,-.196,-.045,.01,.036,.012,steel.worn,.004).rotation.x=.25
 round(p,0,-.105,.215,.098,.102,.026,steel.lit,.012)
 for(const s of sides)round(p,s*.03,-.175,.09,.012,.012,.25,steel.blue,.005)
 round(p,0,-.182,-.034,.066,.015,.016,steel.lit,.005)
 lacquer(p,.46)
}
function magazine(p){
 const g=group();p.add(g)
 round(g,0,-.1,0,.046,.27,.062,steel.blue,.007)
 for(const s of sides)round(g,s*.0225,-.12,0,.004,.2,.02,steel.lit,.002)
 round(g,0,-.24,0,.056,.014,.074,steel.worn,.004)
 lacquer(g,.42);return g
}
// Seat of the magazine in the grip, which leans back a little.
const seat=[0,-.29,.055]

export function uzi(team){
 const [cloth,edge]=clothFor(team)
 const root=group(),weapon=group(),hand=group(),charm=group()
 root.add(weapon,hand);body(weapon)
 const mag=magazine(weapon)
 const left=glove(hand,-1,cloth,edge),right=glove(weapon,1,cloth,edge)
 const flash=flare(weapon)
 flash.position.set(0,-.106,-.65);flash.scale.set(.36,.36,1);flash.visible=false
 function pose({aim,cycle,entry,run,heel,pendulum,hipX,fit,kick,elapsed}){
   const hip=1-aim,turn=beat(cycle,0,.27,.66,.97),pull=beat(cycle,.12,.36,.5,.74),slap=beat(cycle,.7,.78,.79,.93)
   const draw=ease(entry,0,1),stride=run*(1-turn),snap=beat(elapsed,0,.012,.016,.074)
   root.position.x+=(.226*fit-hipX)*hip+(.05*turn+.09*draw)*fit-.08*(1-fit)*turn
   root.position.y+=.004*hip-.02*aim+.135*turn-.03*slap-.42*draw+.03*heel
   root.position.z-=.1*hip+.25*aim-.1*turn-.04*stride-.07*draw-.012*snap
   root.rotation.x+=.2*turn-.08*slap+.1*stride-.25*draw
   root.rotation.y+=.03*hip+.42*turn-.34*stride+.35*draw
   root.rotation.z+=-.03*hip-.62*turn+.11*slap+.4*draw+.07*pendulum
   weapon.scale.setScalar(1)
   mag.position.set(seat[0]-.05*pull,seat[1]-.5*pull+.02*slap,seat[2]+.12*pull);mag.rotation.set(-.12-.25*pull,0,.16*pull)
   // The free hand supports the fore-end, and leaves it to change the magazine.
   const go=beat(cycle,.05,.2,.78,.95)
   hand.position.set(-.012+.01*go-.03*draw,.05-.16*go-.42*pull*go+.03*slap-.2*draw,-.38+.36*go+.1*pull)
   hand.rotation.set(.08*go-.2*draw,-.12+.2*go,.12*go-.08*stride)
   const open=beat(cycle,.05,.13,.2,.3)+draw
   left.fingers.rotation.set(-.24*open,.6*open,.18*open);left.thumb.rotation.y=-.5*open
   right.thumb.rotation.x=.2*turn+.08*snap;right.fingers.rotation.x=-.043*snap
   flash.material.opacity=.3+.7*kick
 }
 return {root,weapon,hand,charm,flash,sleeves:{left:left.arm,right:right.arm},pose,display(){}}
}

export function dualUzi(team){
 const [cloth,edge]=clothFor(team)
 const root=group(),weapon=group(),hand=group(),charm=group(),mirror=group()
 root.add(weapon,hand);hand.add(mirror);mirror.scale.x=-1
 // The left gun is the right one in a mirror, glove and all.
 const arms=[weapon,mirror].map(p=>{body(p);return {mag:magazine(p),...glove(p,1,cloth,edge)}})
 const flash=flare(root);flash.scale.set(.42,.42,1);flash.visible=false
 // A mirrored arm needs the mirrored turn to stay level with the other sleeve.
 const level=new T.Quaternion(),arm=arms[1].arm
 level._onChange(()=>arm.quaternion.set(level.x,-level.y,-level.z,level.w))
 function pose({aim,cycle,entry,run,heel,pendulum,hipX,fit,kick,rounds,elapsed}){
   const q=Math.max(0,Math.min(1,aim))**1.55,near=q*q*(3-2*q),hip=1-aim
   const draw=ease(entry,0,1)
   root.position.x-=hipX*hip;root.position.y+=.137*hip;root.position.z+=.2*hip
   root.rotation.x-=.079*hip;root.rotation.y-=.285*hip;root.rotation.z+=.045*hip
   // The right gun fires on the first round of a full pair, then they alternate.
   const last=rounds%2?0:1,gap=.37*fit+.02*(1-fit)
   ;[weapon,hand].forEach((g,i)=>{
     const s=i?-1:1,late=i?.04:0
     const away=beat(cycle,.02+late,.17+late,.8+late,.94+late),drop=beat(cycle,.1+late,.2+late,.62+late,.71+late)
     const snap=i===last?beat(elapsed,0,.012,.018,.09):beat(elapsed+.064,0,.012,.018,.09)*(rounds<31?1:0)
     const stride=run*(1-away)
     const x=gap*(1-near)+.093*near
     g.position.set(s*(x-.1*away*(1-near)),
       -.215+.1*near-.5*draw-.16*away-.12*stride+.018*heel*(1-near)+.012*snap+.01*s*pendulum*(1-near),
       -.36-.06*near+.12*away+.055*snap+.1*draw)
     // Level at the hip with the toes in, upright and parallel on the sight.
     g.rotation.set(.05*(1-near)+.5*away+.05*snap+.25*draw+.2*stride,
       s*(.2*(1-near)-.35*away*(1-near)+.3*draw+.35*stride),
       s*(-.16*(1-near)+.3*away+.04*snap+.3*stride))
     const {mag,thumb,fingers}=arms[i]
     mag.position.set(0,seat[1]-.75*drop,seat[2]+.1*drop);mag.rotation.x=-.12
     mag.visible=drop<.9
     thumb.rotation.x=.2*away+.08*snap;fingers.rotation.x=-.043*snap
   })
   weapon.scale.setScalar(1)
   const lit=last?hand:weapon
   flash.position.set(0,-.106,-.65).applyQuaternion(lit.quaternion).add(lit.position)
   flash.material.opacity=.3+.7*kick
 }
 return {root,weapon,hand,charm,flash,twin:true,sleeves:{left:{quaternion:level},right:arms[0].arm},pose,display(){}}
}
