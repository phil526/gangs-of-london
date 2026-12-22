// Contact lifetime uses match time. Fire, noise and tracer effects don't call this module.
const range=(me,a)=>Math.hypot(me.x-a.x,me.z-a.z)
const rival=(me,a)=>a.team!==me.team&&!a.dead&&a.hp>0
export const markSeconds=4,hitSeconds=2
export function target(me,actors,origin,look,height,clear){
 let best=Infinity,pick=null
 for(const a of actors){
   if(!rival(me,a))continue
   const x=a.x-origin.x,z=a.z-origin.z,y=height(a)-origin.y
   for(const h of [y,y-(a.prone>.5?.11:.39)]){
     const t=x*look.x+h*look.y+z*look.z
     if(t<=.01||t>115)continue
     const miss=Math.hypot(x-t*look.x,h-t*look.y,z-t*look.z)
     if(miss>Math.min(2.75,.31+.045*t))continue
     const score=miss/Math.max(2,t)+.00013*t
     if(score<best&&clear(me,a)){pick=a;best=score}
   }
 }
 return pick
}
export function radarPoint(me,point,limit){
 const factor=Math.min(1,limit/Math.max(.01,range(me,point)))
 return {x:me.x+(point.x-me.x)*factor,z:me.z+(point.z-me.z)*factor}
}
function fix(a,until){return {x:a.x,y:a.y,z:a.z,until}}
export class Detection{
 constructor(){
   this.radar=new Map()
   this.exposed=new Set()
   this.hits=new Map()
   this.reset()
 }
 reset(){
   this.hits.clear()
   this.radar.clear()
   this.exposed.clear()
   this.pin=null
   this.ready=0
 }
 forget(a){
   this.hits.delete(a)
   this.radar.delete(a)
   this.exposed.delete(a)
   if(this.pin?.actor===a)this.pin=null
 }
 hit(me,source,a,now){
   if(!rival(me,a)){this.forget(a);return}
   if(source.team!==me.team||me.dead)return
   this.hits.set(a,fix(a,now+hitSeconds))
   if(this.pin?.actor===a)Object.assign(this.pin,fix(a,this.pin.until))
 }
 ping(now,actor,point,seconds=markSeconds){
   if(now<this.ready||!(point||actor))return false
   this.ready=now+.33
   this.pin={actor,...fix(actor||point,now+seconds)}
   return true
 }
 scan(me,actors,now,reach,decks,clear,share=()=>1){
   this.exposed.clear()
   this.radar.clear()
   if(me.dead||me.hp<=0){this.reset();return}
   if(this.pin&&this.pin.until<=now)this.pin=null
   for(const a of actors){
     if(a.team===me.team)continue
     if(!rival(me,a)){this.forget(a);continue}
     if(this.hits.get(a)?.until<=now)this.hits.delete(a)
     const hit=this.hits.get(a),pin=this.pin?.actor===a?this.pin:null
     const near=range(me,a)<=reach*share(a)&&(!decks||Math.abs(me.y-a.y)<2.4)
     if(!near&&!pin&&!hit)continue
     if(!clear(me,a)){
       // Hold the last known location on radar only. Never follow a hidden actor.
       if(hit||pin)this.radar.set(a,hit||pin)
       continue
     }
     if(hit)Object.assign(hit,fix(a,hit.until))
     if(pin)Object.assign(pin,fix(a,pin.until))
     this.radar.set(a,a)
     this.exposed.add(a)
   }
 }
}
