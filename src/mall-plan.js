// Openings, window floors and gates in the shops at Brent Cross. Walls, routes,
// lamp light and decoration all come from here.
const signs=[-1,1]
// Both openings in the wall behind a shop: middle, width, and the side the
// wall carries on. Distances run from the middle of the mall.
export const ways=[[1.56,2.68,1],[17.65,2.5,-1]]
export const head=2.55
// Solids that go with the scenery: a lintel over each opening, the raised floor
// the mannequins stand on, the security gates and two directory boards.
export function fitOut(solids){
 const out=solids.map(o=>o[8]==='display'?[Math.sign(o[0])*15.13,o[1],o[2],.67,...o.slice(4)]:o)
 for(const s of signs)for(const y of [0,4.8]){
   for(const k of signs){
     for(const [z,w] of ways)out.push([s*21.06,k*z,y+head,.18,w,4.62-head,'Stock',11250337,'lintel'])
     for(const z of [2.78,5.62,13.38,16.22])out.push([s*15.12,k*z,y,.42,.06,1.42,'Paint',13884123,'gate'])
   }
   if(y)out.push([s*13,-23.9,y,1.06,.14,2.6,'Paint',11768664,'board'])
 }
 return out
}
