// A pair of articulated, enamelled wings. All positions are in the
// foreground camera's local space, including the returning light streak.
import * as T from 'three'
import {group,box,round,cyl,pi} from './world.js'
import {lacquer,souvenir} from './finish.js'
import {glove} from './sidearm.js'
import {factions} from './factions.js'
import {gunPaint} from './steel.js'
import {sidePalm} from './poses.js'

const ink=0x0e1422,slate=0x283145,steel=0x788ca1,gold=0xe4a53c,pearl=0xffebb2
const mint=new T.MeshBasicMaterial({color:0x8affdb})
const up=new T.Vector3(0,1,0)
const ease=T.MathUtils.smoothstep
const arc=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))

// Trace the bevels in plan view. Reflect the outline before tessellating
// so both wings retain their winding when batched into the enamel pass.
function plate(p,s,y,h,colour,path,r=.003){
 const shape=new T.Shape(path.map(([x,z])=>new T.Vector2(s*x,-z)))
 const geo=new T.ExtrudeGeometry(shape,{depth:h,bevelThickness:r,bevelSize:r,bevelSegments:2})
 geo.rotateX(-pi/2)
 return box(p,0,y,0,1,1,1,colour,geo)
}

function wing(weapon,s,colour,edge,trim){
 const fan=group()
 fan.position.set(s*.065,-.059,-.803)
 weapon.add(fan)
 const outline=[[0,-.076],[.192,-.075],[.358,-.026],[.512,.078],[.613,.205],
   [.683,.379],[.598,.332],[.492,.18],[.346,.094],[.185,.101],[.098,.168],[0,.139]]
 plate(fan,s,-.042,.065,ink,outline,.009)
 plate(fan,s,.019,.009,colour,outline,.005)
 plate(fan,s,.03,.009,trim,[[.052,-.047],[.187,-.046],[.35,.003],[.49,.099],
   [.558,.193],[.34,.047],[.17,.044],[.058,.101]])
 plate(fan,s,.038,.006,edge,[[.032,-.014],[.167,-.018],[.327,.021],[.428,.081],
   [.328,.045],[.163,.024],[.032,.051]])
 // The split lower sweep leaves the street visible through each wing.
 plate(fan,s,-.054,.061,slate,[[.127,.062],[.265,.166],[.426,.21],[.602,.292],
   [.65,.363],[.425,.26],[.245,.216],[.063,.132]],.006)
 const band=[[.063,.132],[.245,.216],[.425,.26],[.65,.363],[.628,.318],[.426,.23],[.26,.187],[.1,.11]]
 plate(fan,s,-.038,.026,colour,band,.008)
 plate(fan,s,-.02,.002,gold,band,.009)
 plate(fan,s,.007,.006,edge,[[.194,.139],[.269,.182],[.416,.222],[.51,.263],
   [.408,.235],[.261,.198]])
 for(let i=0;i<3;i++){
   const x=s*(.37+i*.053),z=.121+i*.035
   box(fan,x,-.003,z,.022,.058,.111,trim).rotation.y=s*.56
   box(fan,x,-.001,z,.007,.061,.111,edge).rotation.y=s*.56
 }
 for(const [x,z,k] of [[.09,.029,1],[.631,.341,.81]]){
   for(const [y,w,c] of [[.036,.153,ink],[.046,.131,gold],[.055,.108,trim],[.064,.082,slate]]){
     cyl(fan,s*x,y,z,w*k,.017,w*k,c)
   }
   box(fan,s*x,.076,z,.043*k,.011,.043*k,pearl).rotation.y=pi/4
   box(fan,s*x,.082,z,.025*k,.004,.025*k,trim).rotation.y=pi/4
 }
 for(let i=0;i<4;i++){
   const x=s*(.18+.041*i)
   box(fan,x,.036,-.056+.013*i,.011,.012,.031,pearl).rotation.y=-s*.68
   box(fan,x,-.006,.092-.002*i,.017,.035,.012,edge).rotation.z=s*.37
 }
 lacquer(fan,.82)
 const ribbon=group()
 cyl(ribbon,0,0,0,.016,1,.016,ink)
 cyl(ribbon,0,0,.006,.008,1,.008,mint)
 lacquer(ribbon,.12)
 weapon.add(ribbon)
 const end=new T.Vector3(),start=new T.Vector3()
 return (charge,beat,fold,span)=>{
   fan.scale.x=span
   fan.rotation.set(.34-.08*beat,s*(.22*(1-charge)+.06*beat-.35*fold),s*(.155*charge-.14*beat))
   end.set(s*.631*fan.scale.x,.084,.341).applyQuaternion(fan.quaternion).add(fan.position)
   start.set(0,.013,-.633+.754*charge)
   ribbon.position.lerpVectors(start,end,.5)
   ribbon.scale.y=end.sub(start).length()
   ribbon.quaternion.setFromUnitVectors(up,end.normalize())
 }
}

// The centre jewel brightens with the return animation. Enamelled wings
// along the back keep that motif readable when the model fills the view.
function crest(p,colour,edge,trim){
 const badge=group()
 badge.rotation.x=pi/2
 badge.position.set(0,-.023,.409)
 p.add(badge)
 const shape=[[.066,-.047],[.089,-.024],[.089,.021],[.064,.044],
   [-.064,.044],[-.089,.021],[-.089,-.024],[-.066,-.047]]
 plate(badge,1,-.012,.035,ink,shape,.005)
 plate(badge,1,.023,.003,colour,shape,.002)
 for(const s of [-1,1]){
   plate(badge,s,.028,.002,trim,[[.001,-.038],[.053,-.038],[.078,-.02],[.078,.017],[.055,.036],[.001,.036]])
   for(let i=0;i<3;i++){
     const x=.078-.011*i,z=-.027+.015*i
     plate(badge,s,.033,.002,i?gold:pearl,[[.029,z+.009],[x,z],[x-.011,z+.012],[.029,z+.017]],.001)
   }
 }
 cyl(badge,0,.036,0,.066,.011,.066,edge)
 cyl(badge,0,.042,0,.057,.009,.057,ink)
 const gem=new T.MeshBasicMaterial()
 plate(badge,1,.048,.004,gem,[[0,-.023],[.014,.003],[0,.021],[-.014,.003]],.001)
 return gem
}

function body(p,colour,edge,trim){
 round(p,0,-.151,-.233,.179,.14,1.16,ink,.026)
 round(p,0,-.09,-.205,.184,.101,1.126,colour,.024)
 round(p,0,-.055,-.273,.156,.079,.998,trim,.017)
 round(p,0,-.041,-.313,.077,.066,1.04,ink,.011)
 round(p,0,-.215,-.508,.124,.21,.176,slate,.029)
 round(p,0,-.239,.084,.121,.231,.128,slate,.029)
 for(const s of [-1,1]){
   const panel=[[.04,-.792],[.092,-.759],[.128,-.623],[.098,-.548],
     [.074,-.467],[.064,-.149],[.086,.072],[.119,.157],[.109,.29],[.051,.336],[.037,.184]]
   plate(p,s,-.107,.076,trim,panel,.009)
   plate(p,s,-.033,.018,colour,panel,.006)
   plate(p,s,-.013,.004,edge,[[.044,-.776],[.062,-.757],[.054,-.457],[.049,.04],[.055,.117],[.04,.135]])
   for(let j=0;j<8;j++){
     const z=-.48+.059*j
     box(p,s*.061,-.011,z,.022,.011,.015,j%4?slate:gold).rotation.y=s*.32
   }
   for(let j=0;j<5;j++){
     const z=-.575-.031*j
     box(p,s*(.084-.002*j),-.012,z,.052,.012,.014,ink).rotation.y=s*.55
   }
   for(let j=0;j<8;j++){
     const z=.256-.021*j
     box(p,s*.118,-.075,z,.017,.065,.011,j===3?edge:slate).rotation.x=-.36
   }
   round(p,s*.089,-.125,-.222,.009,.012,.706,gold,.003)
   for(const z of [-.72,-.316,-.075,.245]){
     cyl(p,s*.097,-.152,z,.037,.016,.037,steel).rotation.z=pi/2
     cyl(p,s*.106,-.152,z,.019,.005,.019,ink).rotation.z=pi/2
   }
   round(p,s*.083,-.016,.233,.063,.092,.227,colour,.019)
   round(p,s*.082,.017,.208,.047,.04,.139,trim,.011)
   round(p,s*.082,.023,.257,.049,.036,.046,edge,.008)
   round(p,s*.083,.024,.28,.027,.018,.009,mint,.004)
 }
 round(p,0,-.049,.284,.204,.112,.228,ink,.022)
 round(p,0,-.013,.292,.183,.073,.212,colour,.021)
 round(p,0,-.001,.315,.15,.061,.137,trim,.014)
 round(p,0,-.012,.39,.191,.093,.027,gold,.009)
 round(p,0,-.151,.349,.139,.114,.026,slate,.01)
 for(let j=0;j<4;j++)round(p,0,-.116-j*.021,.365,.101,.008,.012,j===0?edge:ink,.003)
 const jewel=crest(p,colour,edge,trim)
 // A stepped gold star and serrated border, like an old enamel pin.
 for(const [y,w,c] of [[.03,.118,ink],[.039,.11,edge],[.047,.094,trim]]){
   cyl(p,0,y,.315,w,.012,w,c)
 }
 plate(p,1,.052,.004,pearl,Array.from({length:16},(_,i)=>{
   const t=pi*i/8,r=i%2?.013:i%4?.022:.036
   return [Math.cos(t)*r,.315+Math.sin(t)*r]
 }),.001)
 for(const s of [-1,1]){
   for(let j=0;j<4;j++)box(p,s*.066,.031,.278+.023*j,.018,.005,.008,gold).rotation.y=s*.42
 }
 lacquer(p,.76)
 return jewel
}

function streak(weapon,colour){
 const bolt=group()
 weapon.add(bolt)
 cyl(bolt,0,0,-.376,.028,1.022,.028,pearl).rotation.x=pi/2
 for(const z of [-.859,-.818,-.175,.098,.127]){
   cyl(bolt,0,0,z,.036,.024,.036,gold).rotation.x=pi/2
 }
 for(const s of [-1,1]){
   plate(bolt,s,-.004,.008,gold,[[.004,-.991],[.056,-.833],[.016,-.874],[.004,-.848]])
   const plume=plate(bolt,s,0,.01,colour,[[.008,-.16],[.063,-.039],[.086,.102],[.014,.057]])
   plume.rotation.z=s*.66
   const stripe=plate(bolt,s,.011,.002,pearl,[[.013,-.133],[.059,-.035],[.073,.06],[.054,-.003]])
   stripe.rotation.z=s*.66
 }
 round(bolt,0,.014,-.406,.011,.007,.789,mint,.003)
 box(bolt,0,0,-.905,.022,.022,.068,mint,new T.OctahedronGeometry())
 cyl(bolt,0,0,.141,.027,.01,.027,mint).rotation.x=pi/2
 lacquer(bolt,.9)
 return bolt
}

export function crossbow(team){
 const [colour,edge,trim]=gunPaint,[,crewEdge,crewTrim]=factions[team].paint
 const root=group(),weapon=group(),hand=group()
 root.add(weapon,hand)
 const gem=body(weapon,colour,edge,trim)
 const wings=[-1,1].map(s=>wing(weapon,s,colour,edge,trim))
 const bolt=streak(weapon,colour)
 const cloth=new T.Color(crewTrim).lerp(new T.Color(0x758ba3),.36)
 const left=glove(hand,-1,cloth,crewEdge),right=glove(weapon,1,cloth,crewEdge)
 const charm=souvenir()
 charm.position.set(-.117,-.114,-.057)
 weapon.add(charm)
 const flash=new T.Sprite()
 flash.visible=false
 const pivot=new T.Vector3()
 function pose({aim,cycle,entry,run,heel,pendulum,hipX,fit,kick,rounds,elapsed}){
   const hip=1-aim,phone=1-fit
   const unveil=ease(entry,0,1),catchUp=arc(1-entry,.41,.68,.72,1)
   const tilt=arc(cycle,.045,.27,.62,.98)
   const arcUp=arc(cycle,.26,.47,.56,.78)
   const reach=arc(cycle,.11,.35,.61,.87)
   const open=arc(cycle,.09,.28,.62,.88)
   const dip=arc(cycle,.61,.76,.79,.98)
   const stride=run*(1-tilt)
   const narrow=Math.max(0,.254*fit-hipX)
   root.position.x+=(.218*fit-.046*phone-hipX-narrow)*hip+.104*tilt*fit-.084*stride+.041*pendulum+.054*unveil
   root.position.y+=-.077*aim-.044*hip+.029*phone+.019*tilt+.012*arcUp-.043*dip+.023*heel-.37*unveil+.026*catchUp
   root.position.z-=.233*aim+.061*hip+.12*phone+.102*tilt-.049*stride
   root.rotation.x+=-.033*hip+.126*stride+.05*tilt+.07*arcUp-.22*unveil+.038*catchUp-.06*kick
   root.rotation.y-=(.066+narrow)*hip+.44*stride-.25*tilt-.14*unveil
   root.rotation.z+=-.085*hip-.31*tilt+.084*arcUp+.17*stride-.56*unveil-.06*catchUp-.124*aim*hip
   weapon.scale.setScalar(1)
   // The free hand traces the return arc and closes after the light reforms.
   hand.rotation.set(.17+.39*arcUp,-.24-.29*reach,-.19+.94*arcUp-.33*unveil)
   hand.position.set(-.023-.127*reach,.016+.168*arcUp-.075*reach-.136*unveil,-.547+.348*reach+.061*dip)
   hand.position.add(sidePalm).sub(pivot.copy(sidePalm).applyQuaternion(hand.quaternion))
   left.fingers.rotation.set(-.41*open,.89*open,.14*open)
   left.thumb.rotation.y=-.72*open
   right.thumb.rotation.x=.23*tilt+.15*kick
   const launch=1-ease(elapsed,0,.064)
   const beat=elapsed<.36?Math.sin(51*elapsed)*Math.exp(-10*elapsed):0
   const charge=rounds?1:Math.max(launch,ease(cycle,.27,.68))
   gem.color.setHex(0xf86028).lerp(mint.color,rounds?1:ease(cycle,.75,1))
   // hipX tracks the horizontal field of view, including on portrait tablets
   // where the full-size hand rig still fits but the wingtips would clip.
   const span=Math.min(1.06,.423+1.98*hipX)
   for(const flap of wings)flap(charge,beat,unveil+.38*stride,span)
   const returnLight=rounds?1:ease(cycle,.39,.66)
   bolt.visible=launch>0||returnLight>0
   const glow=launch?1:returnLight
   bolt.scale.set(glow,glow,.16+.84*glow)
   bolt.position.set(-.11*(1-glow),.019+.025*(1-glow),launch?-.94*(1-launch):-.118*(1-glow))
   bolt.rotation.z=1.7*(1-glow)
 }
 return {root,weapon,hand,charm,flash,sleeves:{left:left.arm,right:right.arm},pose}
}
