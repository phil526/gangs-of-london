// The two decks share a footpath above the existing ground route. Keep the
// timber, rope sag, slide and foot positions in one coordinate system.
import {CatmullRomCurve3,Vector3} from 'three'

export const towerX=16.8,towers=[-4.4,3.2],centreZ=-.6,deckY=2.505
export const bridgeHeight=t=>2.46-.204*Math.sin(Math.PI*t)
export const chute=new CatmullRomCurve3([
 [15.52,deckY,-4.4],[14.86,2.455,-4.4],[14.16,2.16,-4.51],
 [13.13,1.36,-4.95],[11.86,.599,-5.42],[10.77,.348,-5.54],[9.72,.282,-5.5]
].map(v=>new Vector3(...v)))

const foot=19.49,lip=18.22,exit=15.52,span=2.41
const nearest=z=>towers[+(z>centreZ)]
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
const point=new Vector3()

export function fortHint(a){
 if(a.dead||a.fort)return ''
 return a.x>=foot&&a.x<22.55&&Math.abs(a.z-nearest(a.z))<.63?'WALK INTO LADDER TO CLIMB':''
}

// Ease the hands down between the first and last rungs. Use position,
// not elapsed time, so a player pausing on the ladder stays steady.
export function ladderPose(a){
 if(!a.fort||a.x<=lip)return 0
 return Math.sin(Math.PI*clamp((foot-a.x)/(foot-lip),0,1))
}

function ride(a,dt){
 // Accelerate into the bend, then coast past the end of the slide onto
 // the mat, clear of its ground collision box.
 a.chute+=dt/1.37
 const t=Math.min(a.chute,1),u=t*t*(2-t)
 chute.getPointAt(u,point)
 const land=clamp((a.chute-1)*8,0,1)
 a.x=point.x-.66*land;a.y=point.y*(1-land*land);a.z=point.z
 if(land===1){a.chute=0;a.fort=false}
}

export function fortMove(a,dx,dz,dt){
 const z=nearest(a.z)
 if(!a.fort){
   // Approach from the painted rungs, not through the side or on a
   // sideways brush past a tower.
   if(a.x<foot||a.x+dx>foot||dx>=0||Math.abs(a.z-z)>.62||Math.abs(dz)>-dx*1.7)return false
   a.fort=true
   dx+=a.x-foot;a.x=foot
 }
 if(a.chute){ride(a,dt);return true}
 if(a.x>=lip||a.x+dx>=lip&&Math.abs(a.z-z)<.55){
   // Slow horizontal motion on the incline and smoothly align to the
   // opening. Reversing the same input descends, even midway up.
   a.x+=clamp(dx*.25,-1.36*dt,1.36*dt)
   a.z+=(z-a.z)*(1-Math.exp(-dt*9))
   if(a.x>=foot&&dx>0){a.fort=false;a.y=0;return true}
   const t=clamp((foot-a.x)/(foot-lip),0,1)
   a.y=deckY*t-.021*Math.sin(14*Math.PI*t)
   return true
 }
 const gate=Math.abs(a.z-z)<.55
 const intoSlide=z===towers[0]&&gate
 const x=clamp(a.x+dx,intoSlide?exit:towerX-.94,gate?lip:towerX+.94)
 if(x===exit){a.chute=0;ride(a,dt);return true}
 // Guard rails leave an opening for each ladder and the bridge. Taper the
 // usable width near the posts so diagonal movement feeds onto the planks.
 const reach=x<towerX-.95?(x-exit)*1.45:x>towerX+.95?.5:4.74
 a.z=clamp(a.z+dz,Math.max(towers[0]-.94,z-reach),Math.min(towers[1]+.94,z+reach))
 const d=Math.abs(a.z-centreZ)
 const width=.515+clamp((d-2.6)*1.55,0,.9)
 a.x=clamp(x,towerX-width,towerX+width)
 a.y=d<span?Math.min(deckY,bridgeHeight((a.z-centreZ+span)/(2*span))+.075):deckY
 return true
}

// Keep a dropped stash reachable by ground-based teammates on either side.
export function fortDrop(a){
 if(a.chute)return {x:9.08,z:-5.5}
 if(Math.abs(a.z-centreZ)<2.06)return {x:towerX,z:a.z}
 return {x:foot+.47,z:nearest(a.z)}
}

// A jump underneath the bridge or a tower roof needs head clearance.
export function fortClearance(a){
 if(a.fort){
   if(a.chute||a.x>=lip)return 0
   if(Math.abs(a.z-nearest(a.z))<1.82)return .1
 }else if(Math.abs(a.x-towerX)<1.19&&Math.abs(a.z-centreZ)<2.63)return .38
 return Infinity
}

// Keep the roof, guard panels and deck out of ground navigation. Test the
// curved deck in short sections so the lane underneath stays open.
const slabs=[]
for(const z of towers){
 slabs.push([towerX,z,1.72,1.72,4.375,4.63])
 const side=z<centreZ?-1:1
 slabs.push([towerX,z+side*1.21,1.21,.1,deckY,3.44])
 if(side>0)slabs.push([towerX-1.21,z,.1,1.21,deckY,3.44])
 for(const k of [-1,1]){
   slabs.push([towerX+k*.96,z-side*1.21,.35,.1,deckY,3.36])
   slabs.push([towerX+1.21,z+k*.96,.1,.35,deckY,3.36])
   if(side<0)slabs.push([towerX-1.21,z+k*.96,.1,.35,deckY,3.36])
 }
}
for(let j=0;j<8;j++){
 const z=centreZ-span+(j+.5)*span/4
 const y=bridgeHeight((j+.5)/8)
 slabs.push([towerX,z,.93,span/8,y-.09,y+.09])
}
export function fortLimit(a,dx,dz,dy,eye,limit){
 const ix=1/(dx||1e-8),iz=1/(dz||1e-8),iy=1/(dy||1e-8)
 const x0=(towerX-a.x)*ix,z0=(centreZ-a.z)*iz
 if(Math.max(0,x0-1.72*Math.abs(ix),z0-5.52*Math.abs(iz))>
   Math.min(limit,x0+1.72*Math.abs(ix),z0+5.52*Math.abs(iz)))return limit
 for(const [x,z,w,d,lo,hi] of slabs){
   const X=(x-a.x)*ix,Z=(z-a.z)*iz,W=Math.abs(w*ix),D=Math.abs(d*iz)
   const y1=(lo-eye)*iy,y2=(hi-eye)*iy
   const enter=Math.max(0,X-W,Z-D,Math.min(y1,y2))
   if(enter<limit&&enter<=Math.min(X+W,Z+D,Math.max(y1,y2)))limit=enter
 }
 return limit
}
