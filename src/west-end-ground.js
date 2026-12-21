// Walking heights and ceilings for Regent Quarter and Soho Roof Gardens.
// Soho climbs from each end in two ramps, with a landing between them.
import {REGENT,SOHO,site} from './venues.js'
import {places} from './west-end-data.js'
export const terrace=3.4,landing=1.6
export function roofHeight(z){
 const d=Math.abs(z)
 if(d>=40)return 0
 if(d>32)return (40-d)*.2
 if(d>=26)return landing
 if(d>18)return landing+(26-d)*.225
 return terrace
}
const edges=[-56,-40,-32,-26,-18,18,26,32,40,56]
const slopes=edges.slice(1).map((end,i)=>{
 const start=edges[i],height=roofHeight(start)
 return {start,end,height,slope:(roofHeight(end)-height)/(end-start)}
})
// Where a line of sight or a shot first meets the roof underfoot.
export function roofLimit(z,y,dz,dy){
 let closest=95
 for(const {start,end,height,slope} of slopes){
   const rate=dz*slope-dy
   if(rate<=0)continue
   const t=(y-height-(z-start)*slope)/rate,at=z+t*dz
   if(t>0&&t<closest&&at>=start-.001&&at<=end+.001)closest=t
 }
 return closest
}
// The arcade ceilings, shelters and pergola. Each is a solid slab.
export function canopyLimit(venue,p,dx,dz,dy,y,max){
 for(const [x1,x2,z1,z2,low,high] of places[site(venue)-REGENT].canopy){
   let from=0,to=max
   for(const [o,d,a,b] of [[p.x,dx,x1,x2],[p.z,dz,z1,z2],[y,dy,low,high]]){
     if(Math.abs(d)<1e-7){if(o<a||o>b)to=-1;continue}
     const s=(a-o)/d,e=(b-o)/d
     from=Math.max(from,Math.min(s,e));to=Math.min(to,Math.max(s,e))
   }
   if(to>=from&&from>0&&from<max)max=from
 }
 return max
}
export function underCanopy(venue,a){
 return places[site(venue)-REGENT].canopy.some(([x1,x2,z1,z2])=>x2-x1>3&&a.x>x1&&a.x<x2&&a.z>z1&&a.z<z2)
}
export const isRoof=venue=>site(venue)===SOHO
export const westEnd=venue=>venue>=REGENT
