// Getting over things that are waist high. Jump while moving at a counter, a
// car bonnet or a barrier and you go over it and land on the far side. Nobody
// can stand on top, and nothing opens a place that cannot be walked to.
export const highest=1.32,lowest=.3,reachAhead=.8,longest=3.5,pace=5.7
// Top of a solid at this spot, in metres. Cars are low at the bonnet and boot
// and keep their full height across the cabin.
export function topOf(b,x,z){
 if(b.stair)return Infinity
 if(b.vehicle){
   const v=b.vehicle,cabin=Math.abs(x-v.canopy.x)<v.canopy.half+.2
   return cabin?v.y+v.height:v.y+v.waist
 }
 if(b.car)return Math.abs(z-b.z+.13)<1.376+.2?b.h:1.04+(b.deck===1?b.h-1.65:0)
 return b.h
}
export function climbable(b,x,z,feet){
 const rise=topOf(b,x,z)-feet
 return rise<=highest&&rise>=lowest
}
// Look along the way for one obstacle: its near side within reach, passable all
// the way over, and open ground behind it. at(x,z,climb) says whether a body
// fits, top(x,z) is the highest thing there and land(x,z) approves the far side.
export function plan(from,dx,dz,{at,top,land}){
 const size=Math.hypot(dx,dz)
 if(!size)return null
 dx/=size;dz/=size
 // Straight at it as steered, or else square on to it. Everything solid is square.
 const square=Math.abs(dx)>Math.abs(dz)?[Math.sign(dx),0]:[0,Math.sign(dz)]
 for(const [ux,uz] of [[dx,dz],square]){
   let start=-1,peak=0
   for(let s=.06;s<=reachAhead+longest;s+=.06){
     const x=from.x+ux*s,z=from.z+uz*s
     if(at(x,z,false)){
       if(start<0){if(s>reachAhead)break;continue}
       const end=s+.05
       if(!at(from.x+ux*end,from.z+uz*end,false))continue
       if(land(from.x+ux*end,from.z+uz*end))return {dx:ux,dz:uz,length:end,left:end,start,peak}
       break
     }
     if(start<0)start=s
     if(s>reachAhead&&start===s||s-start>longest||!at(x,z,true))break
     peak=Math.max(peak,top(x,z))
   }
 }
 return null
}
// Height of the feet part of the way through. Up quickly, across, and down.
export function lift(v){
 const u=1-v.left/v.length
 return Math.min(1.12,Math.max(.35,v.peak-.12))*Math.sin(Math.PI*Math.min(1,Math.max(0,u)))**.55
}
