import * as T from 'three'
import {cyl,box,round,group,pi,batch} from './world.js'
import {estateHeight} from './estate.js'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const gold='#ffd15a',mint='#5affcf'
export function stashVisuals(scene){
 const root=group(),bag=group(),pad=group(),marker=group()
 scene.add(root);root.add(bag,pad,marker)
 const lit=color=>new T.MeshBasicMaterial({color})
 const tape=lit(0xffc131),glow=lit(0x38fbc0),dark=0x192332
 round(bag,0,.32,0,1.05,.57,.59,0xe99a1e,.14)
 round(bag,0,.09,0,1.07,.14,.6,dark,.05)
 for(const s of [-1,1]){
   round(bag,.295*s,.32,0,.083,.585,.606,dark,.03)
   round(bag,.52*s,.29,0,.16,.34,.42,0xbd5521,.055)
   box(bag,0,.33,.302*s,.37,.18,.028,dark)
   for(let j=-1;j<=1;j++)box(bag,j*.085,.33,.32*s,.045,.11,.018,tape).rotation.z=-.31
 }
 box(bag,0,.61,0,.82,.03,.04,dark)
 box(bag,0,.59,0,1,1,1,dark,new T.TorusGeometry(.145,.035,7,16,pi))
 batch(bag)
 for(let i=0;i<32;i++){
   const a=i*pi/16
   box(pad,2.45*Math.sin(a),.028,2.45*Math.cos(a),.39,.036,.15,glow).rotation.y=a
 }
 cyl(pad,0,.016,0,4.9,.02,4.9,new T.MeshBasicMaterial({color:0x36fdbf,transparent:true,opacity:.18,depthWrite:false}))
 box(marker,0,0,0,1,1,1,tape,new T.OctahedronGeometry(.29))
 box(marker,0,-.42,0,1,1,1,tape,new T.ConeGeometry(.18,.27,4)).rotation.x=pi
 return {root,bag,pad,marker}
}
export function stashRound(raid,actors,view,announce){
 const side=raid?-1:1,base={x:0,z:43*side},home={x:0,z:-34*side}
 const raiders=actors.filter(a=>a.team===raid)
 const {bag,pad,marker}=view
 pad.position.set(base.x,0,base.z)
 const state={raid,base,home,carrier:null,drop:null,remaining:0,winner:null,step,goal,display,radar}
 const point=()=>state.carrier||state.drop||home
 function step(dt,clock){
   if(state.winner!==null)return
   if(clock<=0){state.winner=1-raid;return}
   if(state.carrier?.dead){
     const {x,z}=state.carrier
     state.carrier=null;state.drop={x,z};state.remaining=12
     announce('STASH DROPPED')
   }
   if(state.drop){
     state.remaining-=dt
     if(state.remaining<=0||actors.some(a=>a.team!==raid&&!a.dead&&distance(a,state.drop)<1.48)){
       state.drop=null;state.remaining=0;announce('STASH RETURNED')
     }
   }
   if(!state.carrier){
     const pickup=point()
     const next=raiders.find(a=>!a.dead&&distance(a,pickup)<1.48)
     if(next){
       state.carrier=next;state.drop=null;state.remaining=0
       announce(next===actors[0]?'YOU HAVE THE STASH':raid?'STASH TAKEN':'YOUR CREW HAS THE STASH')
     }
   }
   if(state.carrier&&distance(state.carrier,base)<=2.45)state.winner=raid
 }
 // Split the five runners across all three stairs and fan out around the carrier.
 function goal(a){
   const p=point(),offset=[0,-1,1,-2,2][a.n]*(a.team?-1:1)
   if(a.team===raid){
     if(a===state.carrier)return base
     if(state.carrier)return {x:p.x*.78+offset*2.4,z:p.z+side*3}
     if(!state.drop&&a.z*side>10.5){
       const stair=Math.abs(offset)===2?Math.sign(offset)*16.4:offset*1.2
       return {x:stair,z:side*8.5}
     }
     return p
   }
   if(state.carrier||state.drop)return p
   const nearest=raiders.filter(r=>!r.dead).sort((a,b)=>distance(a,home)-distance(b,home))[0]
   if(nearest&&distance(nearest,home)<18)return nearest
   if(Math.abs(offset)===2)return {x:Math.sign(offset)*16.3,z:-12*side}
   return {x:offset*4,z:side*(offset?-22:-29)}
 }
 function display(player,yaw,time,element){
   const p=point(),holding=player===state.carrier,goal=holding?base:p
   const text=holding?'GET TO EXTRACTION':state.carrier?(raid?'STOP THE CARRIER':'ESCORT THE CARRIER'):
     state.drop?(raid?'RETURN':'RECOVER')+'  ·  '+Math.ceil(state.remaining)+'s':raid?'DEFEND THE STASH':'TAKE THE STASH'
   element.style.color=holding?mint:gold
   const label=text+'   /   '+Math.round(distance(player,goal))+' m'
   if(element.lastChild.textContent!==label)element.lastChild.textContent=label
   const bearing=Math.atan2(goal.x-player.x,player.z-goal.z)+yaw
   element.firstChild.style.transform='rotate('+bearing+'rad)'
   const ground=estateHeight(p.z)
   marker.visible=bag.visible=!holding
   marker.position.set(p.x,ground+(state.carrier?2.94:1.64)+.105*Math.sin(time*4),p.z)
   marker.rotation.y=time*2
   bag.position.set(p.x,ground+.09,p.z);bag.rotation.y=.35*time
   if(state.carrier&&!holding){
     const a=state.carrier,angle=a.char.a.rotation.y
     bag.rotation.y=angle;bag.position.y+=.72-a.duck*.38
     bag.position.x-=.39*Math.sin(angle);bag.position.z-=.39*Math.cos(angle)
   }
 }
 function radar(ctx){
   const p=point()
   ctx.strokeStyle=mint;ctx.lineWidth=.55;ctx.beginPath();ctx.arc(base.x,base.z,2.45,0,2*pi);ctx.stroke()
   ctx.fillStyle=gold;ctx.save();ctx.translate(p.x,p.z);ctx.rotate(pi/4);ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 return state
}
