import * as T from 'three'
import {cyl,box,group,pi,shadow} from './world.js'
import {fortDrop} from './park-fort.js'
import {stashBag} from './stash-bag.js'
import {estateHeight} from './estate.js'
import {HYDE_PARK,WESTFIELD} from './venues.js'
import {isRoof,westEnd,roofHeight} from './west-end-ground.js'
import {DECK,isRamp,rampGuide,markRamps,deckHeight} from './decks.js'

export const extractionTarget=3
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const gold='#ffd15a',mint='#5affcf'
export function stashVisuals(scene){
 const root=group(),{bag,pose}=stashBag(),pad=group(),marker=group()
 const shade=shadow(root,0,0,1.65,.88)
 scene.add(root);root.add(bag,pad,marker)
 const lit=color=>new T.MeshBasicMaterial({color})
 const tape=lit(0xffc131),glow=lit(0x38fbc0)
 for(let i=0;i<32;i++){
   const a=i*pi/16
   box(pad,2.45*Math.sin(a),.028,2.45*Math.cos(a),.39,.036,.15,glow).rotation.y=a
 }
 cyl(pad,0,.016,0,4.9,.02,4.9,new T.MeshBasicMaterial({color:0x36fdbf,transparent:true,opacity:.18,depthWrite:false}))
 box(marker,0,0,0,1,1,1,tape,new T.OctahedronGeometry(.29))
 box(marker,0,-.42,0,1,1,1,tape,new T.ConeGeometry(.18,.27,4)).rotation.x=pi
 // Follow the solved spine (including crouches, turns and ramps). The soft
 // load lags each step while the shoulder webbing stays on the coat.
 const local=new T.Object3D(),from=new T.Vector3(),spin=new T.Quaternion()
 const matrix=new T.Matrix4(),turn=new T.Euler()
 function carry(char,body,t,age=1,origin=null){
   const spine=char.p,stride=body.phase,power=body.motion
   const swing=Math.sin(stride-.61)*power,thump=Math.cos(stride*2-.83)*power
   const lift=T.MathUtils.smoothstep(age,0,.48)
   const tug=Math.sin(lift*pi)
   local.position.set(.025-.046*swing,.067+.034*thump+.006*Math.sin(t*3),
     -.334-.025*power-.009*thump)
   local.rotation.set(-.08-.083*thump,.066*swing,-.19+.097*swing)
   spine.updateWorldMatrix(true,false)
   local.updateMatrix()
   matrix.multiplyMatrices(spine.matrixWorld,local.matrix)
   matrix.decompose(bag.position,bag.quaternion,bag.scale)
   if(origin&&lift<1){
     from.set(origin.x,origin.y+.022,origin.z)
     bag.position.lerp(from,1-lift)
     bag.position.y+=.39*tug
     bag.position.x-=.39*tug*Math.cos(char.a.rotation.y)
     bag.position.z+=.39*tug*Math.sin(char.a.rotation.y)
     bag.quaternion.slerp(spin.setFromEuler(turn.set(origin.slope,origin.angle,0)),1-lift)
     bag.scale.multiplyScalar(1+.21*(1-lift))
   }
   pose(spine,T.MathUtils.smoothstep(lift,.45,1),swing+.16*tug)
 }
 function rest(p,age){
   const bounce=Math.max(0,1-age/.36)
   const fall=Math.max(0,1-age/.73)
   const height=.022+.84*(1-T.MathUtils.smoothstep(age,0,.36))+
     (age>.36?.145*fall*Math.abs(Math.sin((age-.36)*17)):0)
   bag.position.set(p.x,p.y+height,p.z)
   bag.rotation.set(p.slope+.26*bounce,p.angle+fall*.62,fall*-.38)
   bag.scale.setScalar(1.21)
   bag.scale.y*=1-.12*Math.exp(-((age-.36)**2)/.001)
   if(fall||!shade.visible)pose(null,0,fall*Math.sin(age*14))
   shade.position.set(p.x,p.y+.016,p.z)
   shade.rotation.set(p.slope-pi/2,0,p.angle)
   shade.visible=true
 }
 return {root,bag,pad,marker,shade,carry,rest}
}
export function stashRound(raid,actors,view,announce,venue=4,flip=false){
 const parking=venue===WESTFIELD,park=venue===HYDE_PARK,west=westEnd(venue),roof=isRoof(venue)
 // The HUD numbers the local crew first. Keep the bag and exit in world
 // space even when a guest is playing for the host's rival crew.
 const swap=team=>flip&&team!==null?1-team:team
 const side=swap(raid)?-1:1,base={x:0,z:43*side}
 const home=parking?{x:0,z:-29*side,y:DECK,upper:true}:{x:0,z:-34*side}
 const inReach=(a,p)=>distance(a,p)<1.48&&(!parking&&!park||Math.abs((a.y??0)-(p.y??0))<1.3)
 const raiders=actors.filter(a=>a.team===raid)
 const {bag,pad,marker,shade}=view
 shade.visible=false
 function dropped(p){
   const height=z=>parking?(p.upper?deckHeight(p.x,z):0):park||west&&!roof?0:roof?roofHeight(z):estateHeight(z)
   return {x:p.x,z:p.z,y:height(p.z),angle:p.angle??.32,
     slope:Math.atan((height(p.z-.05)-height(p.z+.05))/.1)}
 }
 const resting=dropped(home)
 pad.position.set(base.x,0,base.z)
 const state={raid,base,home,carrier:null,age:0,origin:null,drop:null,remaining:0,delivered:0,winner:null,step,goal,display,radar,snapshot,restore}
 const point=()=>state.carrier||state.drop||home
 const pickupMessage=a=>announce(a===actors[0]?'YOU HAVE THE STASH':raid?'STASH TAKEN':'YOUR CREW HAS THE STASH','pickup',a)
 // A pickup is animated from home or from the last drop. Recompute the
 // ground and slope here so the bag follows the correct deck and ramp.
 const location=p=>p&&[p.x,p.z,+!!p.upper,p.angle]
 function snapshot(){
   const {carrier,age,remaining,drop,origin,winner}=state
   return [carrier?.netId??null,age,remaining,location(drop),origin===resting?null:location(origin),swap(winner),state.delivered]
 }
 function valid(p){
   return p===null||Array.isArray(p)&&p.length===4&&p.every(Number.isFinite)&&
     Math.abs(p[0])<=40&&Math.abs(p[1])<=56&&(p[2]===0||p[2]===1)&&Math.abs(p[3])<1e6
 }
 function unpack([x,z,level,angle]){
   const upper=!!level
   return {...dropped({x,z,upper,angle}),upper}
 }
 function restore(data){
   if(!Array.isArray(data)||data.length!==7)return false
   const [id,age,remaining,drop,origin,winner,delivered]=data
   // Progress belongs to the host and can only increase until a new round starts.
   if(!Number.isInteger(delivered)||delivered<state.delivered||delivered>extractionTarget||
      (delivered===extractionTarget)!==(swap(winner)===raid)||
      (delivered===extractionTarget&&id===null))return false
   const carrier=id===null?null:raiders.find(a=>a.netId===id)
   if(id!==null&&(!Number.isInteger(id)||!carrier||drop!==null)||
      !Number.isFinite(age)||age<0||age>241||!Number.isFinite(remaining)||remaining<0||remaining>12||
      !valid(drop)||!valid(origin)||!!drop!==(remaining>0)||![null,0,1].includes(winner))return false
   const previous=state.carrier,wasDropped=!!state.drop,banked=delivered>state.delivered
   Object.assign(state,{carrier,age,remaining,delivered,drop:drop&&unpack(drop),winner:swap(winner),
     origin:origin?unpack(origin):resting})
   if(banked){state.banker=previous||carrier;credit()}
   else if(carrier&&carrier!==previous)pickupMessage(carrier)
   else if(drop&&!wasDropped)announce('STASH DROPPED','drop',state.drop)
   else if(!drop&&!carrier&&(wasDropped||previous))announce('STASH RETURNED','return',home)
   return true
 }
 function credit(){
   const progress=state.delivered+' / '+extractionTarget
   announce((raid?'RIVALS BANKED IT':'STASH BANKED')+'   ·   '+progress,'bank',base)
 }
 function step(dt,clock){
   if(state.winner!==null)return
   if(clock<=0){state.winner=1-raid;return}
   if(state.carrier)state.age+=dt
   if(state.carrier?.dead){
     const a=state.carrier
     state.drop={...dropped(park&&a.fort?fortDrop(a):a),upper:a.upper,angle:a.char.a.rotation.y}
     state.carrier=null;state.remaining=12
     announce('STASH DROPPED','drop',state.drop)
   }
   if(state.drop){
     state.remaining-=dt
     if(state.remaining<=0||actors.some(a=>a.team!==raid&&!a.dead&&inReach(a,state.drop))){
       state.drop=null;state.remaining=0;announce('STASH RETURNED','return',home)
     }
   }
   if(!state.carrier){
     const pickup=point()
     const next=raiders.find(a=>!a.dead&&inReach(a,pickup))
     if(next){
       state.origin=state.drop||resting;state.age=0
       state.carrier=next;state.drop=null;state.remaining=0
       pickupMessage(next)
     }
   }
   if(state.carrier&&(!parking||!state.carrier.upper)&&distance(state.carrier,base)<=2.45){
     state.delivered++;state.banker=state.carrier
     if(state.delivered===extractionTarget){
       // Preserve the deciding delivery for the highlight and the result.
       state.winner=raid
     }else{
       // Leave every runner and timer untouched. A fresh bag starts at home.
       state.carrier=state.drop=state.origin=null
       state.age=state.remaining=0
       for(const a of actors)a.route=null
     }
     credit()
   }
 }
 // Split runners between approaches, then fan out around the carrier.
 function goal(a){
   const p=point(),offset=[0,-1,1,-2,2][a.n]*(a.team?-1:1)
   if(a.team===raid){
     if(a===state.carrier)return base
     if(state.carrier){
       if(parking&&isRamp(p.x,p.z))return p
       return {x:p.x*.78+offset*2.4,z:p.z+side*3,upper:p.upper}
     }
     if(parking){
       // Two take the near ramps. The other pair crosses beneath the deck.
       if(!a.upper&&!state.drop&&Math.abs(offset)!==2)return {x:offset<0?-14:14,z:side*16,upper:true}
       return p
     }
     // Spread across the lanes on the way up, then close in on the bag.
     if(west&&!state.drop&&a.z*side>4)return {x:offset*(roof?5.6:5)+1,z:side*(a.z*side>27?24:0)}
     if(park&&!state.drop&&a.z*side>10.5)return {x:offset*6.6+2,z:side*7}
     if(!state.drop&&a.z*side>10.5){
       const stair=Math.abs(offset)===2?Math.sign(offset)*16.4:offset*1.2
       return {x:stair,z:side*8.5}
     }
     return p
   }
   if(state.carrier||state.drop)return p
   const nearest=raiders.filter(r=>!r.dead&&(!parking||r.upper)).sort((a,b)=>distance(a,home)-distance(b,home))[0]
   if(nearest&&distance(nearest,home)<18)return nearest
   if(parking)return {x:offset*4,z:-side*(offset?23:30),upper:true}
   if(park)return {x:offset*7,z:-side*(offset?21:28)}
   if(west)return {x:offset*6,z:-side*(offset?22:29)}
   if(Math.abs(offset)===2)return {x:Math.sign(offset)*16.3,z:-12*side}
   return {x:offset*4,z:side*(offset?-22:-29)}
 }
 let ramp
 function display(player,yaw,time,element){
   const p=point(),holding=player===state.carrier,goal=holding?base:p
   const text=holding?'GET TO EXTRACTION':state.carrier?(raid?'STOP THE CARRIER':'ESCORT THE CARRIER'):
     state.drop?(raid?'RETURN':'RECOVER')+'  ·  '+Math.ceil(state.remaining)+'s':raid?'DEFEND THE STASH':'TAKE THE STASH'
   element.style.color=holding?mint:gold
   ramp=parking&&rampGuide(player,goal)
   const next=ramp||goal
   const label=text+(ramp?(ramp.up?'   ·   RAMP ↑':'   ·   RAMP ↓'):'')+'   /   '+Math.round(distance(player,next))+' m'
   if(element.lastChild.textContent!==label)element.lastChild.textContent=label
   const bearing=Math.atan2(next.x-player.x,player.z-next.z)+yaw
   element.firstChild.style.transform='rotate('+bearing+'rad)'
   const ground=state.carrier?p.y:(state.drop||resting).y
   marker.visible=bag.visible=!holding
   marker.position.set(p.x,ground+(state.carrier?2.94:1.64)+.105*Math.sin(time*4),p.z)
   marker.rotation.y=time*2
   if(state.carrier){
     shade.visible=false
     if(!holding)view.carry(p.char,p,time,state.age,state.origin)
   }else view.rest(state.drop||resting,state.drop?12-state.remaining:1)
 }
 function radar(ctx){
   if(parking)markRamps(ctx,actors[0],ramp)
   const p=point()
   ctx.strokeStyle=mint;ctx.lineWidth=.55;ctx.beginPath();ctx.arc(base.x,base.z,2.45,0,2*pi);ctx.stroke()
   ctx.fillStyle=gold;ctx.save();ctx.translate(p.x,p.z);ctx.rotate(pi/4);ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 return state
}
