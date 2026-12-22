// How the controller feels: aim help and rumble. Both are this player's own
// choices. Aim help only slows the stick over a rival in plain view. It never
// moves the aim, never fires and never reaches the room or another player.
const key='gangs-of-london.pad.v1'
export const aimHelps=[['off','Off'],['light','Light'],['normal','Normal'],['strong','Strong']]
export const rumbles=[['off','Off'],['light','Light'],['full','Full']]
const slowest={off:0,light:.26,normal:.44,strong:.6},force={off:0,light:.5,full:1}
export const feel={aimHelp:'normal',rumble:'full'}
const known=(list,id)=>list.some(([name])=>name===id)
try{
 const saved=JSON.parse(localStorage.getItem(key))
 if(known(aimHelps,saved?.aimHelp))feel.aimHelp=saved.aimHelp
 if(known(rumbles,saved?.rumble))feel.rumble=saved.rumble
}catch{}
function keep(){try{localStorage.setItem(key,JSON.stringify(feel))}catch{}}

// Reach of the help, and how far outside the body it starts, in radians.
export const helpReach=45,edge=.045
// 1 on the body, falling to 0 at the edge of the zone around it.
export function closeness(from,target,yaw,pitch){
 const dx=target.x-from.x,dz=target.z-from.z,d=Math.hypot(dx,dz)
 if(d<.5||d>helpReach)return 0
 const turn=Math.atan2(-dx,-dz)-yaw,side=Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn)))
 const up=Math.atan2(target.top-from.eye,d),low=Math.atan2(target.bottom-from.eye,d)
 const out=Math.max(0,side-Math.atan2(target.half??.36,d)),over=Math.max(0,pitch-up,low-pitch)
 return Math.max(0,1-Math.hypot(out,over)/edge)
}
// What to multiply the stick by. 1 leaves it alone.
export const slowdown=near=>1-slowest[feel.aimHelp]*near

let motor=null,until=0,strength=0
export function padMotor(pad){motor=pad?.vibrationActuator||pad?.hapticActuators?.[0]||null}
const now=()=>performance.now()
// Low is the heavy left motor, high the light right one. A weak shake never
// cuts a stronger one short.
export function shake(low,high,duration){
 const scale=force[feel.rumble]
 if(!motor||!scale)return false
 const size=Math.max(low,high)*scale,t=now()
 if(t<until&&size<strength)return false
 strength=size;until=t+duration
 const weak=Math.min(1,high*scale),strong=Math.min(1,low*scale)
 try{
   const done=motor.playEffect?motor.playEffect('dual-rumble',{startDelay:0,duration,weakMagnitude:weak,strongMagnitude:strong}):motor.pulse?.(Math.max(weak,strong),duration)
   done?.catch?.(()=>{})
 }catch{return false}
 return true
}
export function stopShake(){
 if(!until)return
 until=strength=0
 try{motor?.reset?.()?.catch?.(()=>{})}catch{}
}
// Gun slots, as in kit.js. Automatic guns buzz, heavy ones thump.
const guns={0:[.16,.34,60],1:[.3,.42,80],2:[.85,.6,170],3:[.8,.5,190],4:[.35,.5,90],10:[.12,.36,50],11:[1,.7,200],12:[.25,.45,90],15:[.14,.38,50],16:[.18,.42,50]}
export const shotShake=slot=>guns[slot]&&shake(...guns[slot])
export const hitShake=(damage,down)=>down?shake(1,1,420):shake(Math.min(.9,.35+damage*.008),.5,150)
// Felt through the floor out to 16 metres.
export const blastShake=distance=>distance<16&&shake(1-distance/18,.75*(1-distance/18),340)

const pick=(id,label,list,value)=>'<label class="row">'+label+'<select id="'+id+'">'+list.map(([v,name])=>'<option value="'+v+'"'+(v===value?' selected':'')+'>'+name+'</option>').join('')+'</select></label>'
export const feelRows=()=>pick('aimHelp','Controller aim help',aimHelps,feel.aimHelp)+pick('rumble','Controller rumble',rumbles,feel.rumble)
export function bindFeel(find){
 find('aimHelp').onchange=e=>{feel.aimHelp=e.target.value;keep()}
 find('rumble').onchange=e=>{feel.rumble=e.target.value;keep();shake(.7,.6,220)}
}
