// Turf War. Two crews fight over one zone that moves every minute. The crew
// with more people in it scores a point a second; level numbers stop the count.
// KOs score nothing, except by thinning them out.
// The host owns the zone and the score. Guests are told where it is and who has it.
import * as T from 'three'
import {isStash,isSolo} from './venues.js'

export const turfGoal=100,zoneSeconds=60,zoneRadius=4.6
export const isTurf=(venue,rules)=>!!rules?.turf&&!isStash(venue)&&!isSolo(venue)
const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const neutral='#ffd15a',edge=Math.PI*2

// Where the zone goes: the middle first, then one place nearer each crew, then
// the middle lanes again. Ends are taken in turn so neither crew is favoured.
// open(x,z) says whether somebody can stand there and walk to it.
const wanted=[[0,0],[-5,15],[5,-15],[6,0],[4,20],[-4,-20]]
export function zoneSpots(cells){
 const near=(x,z)=>cells.filter(c=>flat(c,{x,z})<=zoneRadius-.6).length
 // Prefer a place with room to stand, close to the one that was wanted.
 return wanted.map(([x,z])=>{
   let best=null,top=-Infinity
   for(const c of cells){
     const d=flat(c,{x,z});if(d>9)continue
     const score=Math.min(38,near(c.x,c.z))-d*2.2
     if(score>top){top=score;best=c}
   }
   return best&&{x:best.x,z:best.z}
 }).filter(Boolean)
}

export function turfVisuals(scene){
 const root=new T.Group(),ring=new T.Mesh(new T.RingGeometry(zoneRadius-.16,zoneRadius,72),new T.MeshBasicMaterial({color:neutral,transparent:true,opacity:.95,side:T.DoubleSide,depthWrite:false}))
 const floor=new T.Mesh(new T.CircleGeometry(zoneRadius-.16,64),new T.MeshBasicMaterial({color:neutral,transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false}))
 // A low curtain of light, so the edge can be seen over a counter or a car.
 const wall=new T.Mesh(new T.CylinderGeometry(zoneRadius,zoneRadius,1.5,72,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{tint:{value:new T.Color(neutral)}},
   vertexShader:'varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying float h;uniform vec3 tint;void main(){gl_FragColor=vec4(tint,.3*pow(1.-h,2.));}'}))
 ring.rotation.x=floor.rotation.x=-Math.PI/2
 floor.position.y=.03;ring.position.y=.045;wall.position.y=.76
 root.add(floor,ring,wall);root.visible=false;scene.add(root)
 return {root,tint(colour){for(const m of [ring,floor])m.material.color.set(colour);wall.material.uniforms.tint.value.set(colour)}}
}

// flip: a guest in the host's rival crew sees the sides the other way round.
export function turfRound({actors,view,spots,height,colour,announce,flip=false}){
 const swap=side=>side<0?side:flip?1-side:side
 const state={turf:true,at:0,zone:{...spots[0]},owner:-1,contested:false,left:zoneSeconds,held:0,step,goal,display,radar,snapshot,restore,inside,hide}
 let shown=''
 const level=()=>{state.zone.y=height(state.zone.x,state.zone.z)}
 level()
 function inside(a){return !a.dead&&!a.gone&&flat(a,state.zone)<=zoneRadius&&Math.abs((a.y||0)-state.zone.y)<1.7}
 function place(n){
   state.at=n;state.zone={...spots[n%spots.length]};level()
   state.left=zoneSeconds;state.owner=-1;state.contested=false;state.held=0
   announce('move')
   for(const a of actors)a.route=null
 }
 // Returns the crew that has just earned a point, or -1.
 function step(dt){
   state.left-=dt
   if(state.left<=0){place(state.at+1);return -1}
   const here=[0,0]
   for(const a of actors)if(inside(a))here[a.team]++
   state.contested=here[0]>0&&here[0]===here[1]
   const alone=here[0]===here[1]?-1:here[0]>here[1]?0:1
   if(alone<0)return -1
   if(alone!==state.owner){state.owner=alone;state.held=0;announce('taken',alone)}
   state.held+=dt
   if(state.held<1)return -1
   state.held-=1
   return alone
 }
 function snapshot(){return [state.at,state.zone.x,state.zone.z,swap(state.owner),+state.contested,Math.round(state.left*100)/100]}
 function restore(p){
   if(!validTurf(p))return false
   const [at,x,z,owner,contested,left]=p,mine=swap(owner),moved=at!==state.at
   if(moved||state.zone.x!==x||state.zone.z!==z){state.zone={x,z};level()}
   const taken=mine!==state.owner&&mine>=0
   Object.assign(state,{at,owner:mine,contested:!!contested,left})
   if(moved)announce('move')
   else if(taken)announce('taken',mine)
   return true
 }
 // Four bots spread out inside it. The fifth waits on the edge, facing the rivals.
 function goal(a){
   const {x,z}=state.zone,turn=a.n*edge/5+(a.team?.6:0)+state.at,far=a.n===4?zoneRadius+2:zoneRadius*.5
   return {x:x+Math.sin(turn)*far,z:z+Math.cos(turn)*far}
 }
 function display(player,yaw,element){
   const here=inside(player),{owner,contested}=state,colourNow=contested||owner<0?neutral:colour(owner)
   const text=contested?'EVEN  ·  GET MORE IN':here&&owner===player.team?'HOLDING':here?'OUTNUMBERED':owner===player.team?'YOUR TURF':owner<0?'TAKE THE ZONE':'TAKE IT BACK'
   const label=text+'   ·   MOVES IN '+Math.ceil(state.left)+'s'+(here?'':'   /   '+Math.round(flat(player,state.zone))+' m')
   if(element.lastChild.textContent!==label)element.lastChild.textContent=label
   element.style.color=colourNow
   element.firstChild.style.transform='rotate('+(Math.atan2(state.zone.x-player.x,player.z-state.zone.z)+yaw)+'rad)'
   view.root.visible=true;view.root.position.set(state.zone.x,state.zone.y,state.zone.z)
   if(shown!==colourNow){shown=colourNow;view.tint(colourNow)}
 }
 function hide(){view.root.visible=false}
 function radar(ctx){
   const {owner,contested,zone}=state
   ctx.strokeStyle=contested||owner<0?neutral:colour(owner);ctx.lineWidth=.7
   ctx.beginPath();ctx.arc(zone.x,zone.z,zoneRadius,0,edge);ctx.stroke()
 }
 return state
}
const finite=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi
export function validTurf(p){
 return Array.isArray(p)&&p.length===6&&Number.isInteger(p[0])&&p[0]>=0&&p[0]<100&&finite(p[1],-40,40)&&finite(p[2],-56,56)&&
   [-1,0,1].includes(p[3])&&(p[4]===0||p[4]===1)&&finite(p[5],-1,zoneSeconds)
}
