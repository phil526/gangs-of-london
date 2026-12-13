// Westfield is two overlapping walkable surfaces. The ramps belong to the
// upper surface, with a crossover at each of the four lower entrances.
export const DECK=4.5
const lip=18,foot=40,grade=DECK/(foot-lip)
const lane=x=>Math.abs(Math.abs(x)-14)<3
export const isRamp=(x,z)=>lane(x)&&Math.abs(z)>=lip&&Math.abs(z)<foot
export const deckHeight=(x,z)=>lane(x)&&Math.abs(z)>=lip?Math.max(0,foot-Math.abs(z))*grade:DECK
export function debrisHeight(p,y){
 if(Math.abs(p.z)>foot)return 0
 const h=deckHeight(p.x,p.z)
 return y>=h-.08?h:0
}

export function deckBarriers(walls){
 for(const sign of [-1,1]){
   // Edge of the top deck, with gaps for the ramps.
   for(const [x,w] of [[-20.5,7],[0,22],[20.5,7]]){
     walls.push({x,z:sign*foot,w,d:.22,h:DECK+1.05,deck:1})
   }
   for(const side of [-1,1]){
     for(const x of [11,17])walls.push({x:x*side,z:sign*29,w:.22,d:22,h:DECK+1.05})
     walls.push({x:side*14,z:sign*lip,w:6,d:.22,h:DECK,deck:0})
   }
 }
}
export function deckStep(a,x,z,free){
 let upper=a.upper
 if(!upper&&Math.abs(a.z)>=foot&&isRamp(x,z))upper=true
 else if(upper&&lane(x)&&Math.abs(z)>=foot)upper=false
 if(!free(x,z,upper))return
 a.upper=upper;a.x=x;a.z=z
 a.y=upper?deckHeight(x,z):0
}
// Intersect the solid slab from above and below and the sloping ramp faces.
// A clear line on the ground floor must not run through the ceiling.
export function deckLimit(p,dx,dz,dy,eye){
 let limit=95
 if(dy){
   const t=((dy>0?DECK-.34:DECK)-eye)/dy
   if(t>0&&t<limit){
     const x=p.x+dx*t,z=p.z+dz*t
     if(Math.abs(z)<=foot&&!isRamp(x,z))limit=t
   }
 }
 for(const sign of [-1,1]){
   const rate=dy+grade*sign*dz
   if(rate>=0)continue
   const t=((foot-sign*p.z)*grade-eye)/rate
   if(t<=0||t>=limit)continue
   const z=sign*(p.z+dz*t)
   if(z>=lip&&z<=foot&&lane(p.x+dx*t))limit=t
 }
 return limit
}

export function linkRamps(grid,perFloor,width,gridZ){
 for(const sign of [-1,1])for(const side of [-1,1])for(let k=-2;k<=2;k++){
   const bottom=(gridZ+sign*foot)*width+(width-1)/2+14*side+k
   const slope=bottom-sign*width+perFloor
   if(grid[bottom].open&&grid[slope].open){
     grid[bottom].edges.push(slope)
     grid[slope].edges.push(bottom)
   }
 }
}

// Route the objective arrow to the appropriate mouth of a ramp when its
// destination is on the other floor. Stay on the same ramp once on it.
export function rampGuide(player,goal){
 const here=isRamp(player.x,player.z),there=isRamp(goal.x,goal.z)
 const sameLane=player.x*goal.x>0&&player.z*goal.z>0
 if(here&&there&&sameLane)return
 const low=foot+1.5,high=lip-1.5
 if(here){
   const up=!!goal.upper
   return {x:Math.sign(player.x)*14,z:Math.sign(player.z)*(up?high:low),up}
 }
 if(!there&&!!player.upper===!!goal.upper)return
 const up=!player.upper
 let best=Infinity,next
 for(const sign of [-1,1])for(const side of [-1,1]){
   if(there&&(side*goal.x<0||sign*goal.z<0))continue
   const x=14*side,near=sign*(up?low:high),far=sign*(up?high:low)
   const distance=Math.hypot(x-player.x,near-player.z)
   const score=distance+Math.hypot(x-goal.x,far-goal.z)
   if(score<best){
     best=score
     next={x,z:distance<2.3?(there?goal.z:far):near,up}
   }
 }
 return next
}
export function markRamps(map,player,via){
 map.save()
 for(const s of [-1,1])for(const side of [-1,1]){
   const x=14*side
   const selected=via&&via.x===x&&via.z*s>0
   map.fillStyle=selected?'#ffd15a66':'#56e6f840'
   map.fillRect(x-3,s*lip,6,s*(foot-lip))
   map.strokeStyle=selected?'#ffd15a':'#85efff'
   map.lineWidth=.44
   const dir=(via?.up??!player.upper)?s:-s
   for(const z of [21,29,37]){
     map.beginPath()
     map.moveTo(x-1.35,s*z+dir);map.lineTo(x,s*z-dir);map.lineTo(x+1.35,s*z+dir)
     map.stroke()
   }
 }
 map.restore()
}
