// Where a knocked-out defender comes back in Stash Run. The marks are written
// for a raid by the first side, with its home end at -z, and are mirrored for
// the other. Each is checked against the level again before it is used.
export const defenderDelay=1.2
const marks={
 4:[[-18,-36],[18,-36],[-13,-31],[13,-31],[-16,-25],[16,-25],[-13,-39],[13,-39],[-18,-20],[18,-20],[-10,-43],[10,-43],[-20,-31],[20,-31],[-5,-44],[6,-44]],
 6:[[-19,-37],[17,-37],[-12,-35],[14,-33],[-13,-27],[13,-29],[-9,-40],[10,-41],[-16,-22],[17,-26],[-19,-32],[18,-30],[-10,-25],[8,-22],[-14,-43],[9,-45]],
 7:[[-9,-37],[-9,-29],[9,-27],[-6,-21],[5,-21],[-14,-16],[14,-16],[-9,-15],[9,-15],[-19,-14],[19,-14],[-2,-38],[2,-38],[-4,-18],[4,-18]],
 12:[[-18,-37],[14,-33],[-14,-35],[10,-38],[-18,-30],[12,-29],[-10,-39],[17,-29],[-13,-24],[9,-26],[-17,-21],[10,-21],[-12,-43],[8,-43],[-10,-27],[17,-39]],
 13:[[-17,-34],[17,-34],[-13,-35],[14,-36],[-13,-24],[15,-24],[-5,-39],[5,-39],[-16,-21],[18,-21],[-5,-21],[5,-20],[-17,-41],[15,-43],[-7,-27],[6,-18]]
}
const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
let recent=[]
export const forgetReturns=()=>{recent=[]}
// game supplies venue, side, upper, time, free, cells, attackers, defenders,
// stash (points to stay clear of), sees(from,to), blasts, fell and height(p).
export function chooseReturn({venue,side,upper,time,free,cells,attackers,defenders,stash,sees,blasts,fell,height}){
 recent=recent.filter(r=>time-r.at<7&&time>=r.at)
 const open=(marks[venue]||[]).map(([x,z])=>({x:x*side,z:z*side,upper})).filter(p=>free(p.x,p.z,upper))
 // Any open floor at the defending end backs the marks up.
 const spare=cells.filter(c=>c.open&&!!c.upper===upper&&c.z*side<-13)
 let best=null
 const weigh=(list,extra)=>{
   for(const c of list){
     const p={x:c.x,z:c.z,upper,y:height({x:c.x,z:c.z,upper})}
     if(defenders.some(a=>flat(a,p)<1.6)||recent.some(r=>flat(r,p)<1.6&&time-r.at<1.2))continue
     let score=extra+Math.random()*3
     let near=18
     for(const a of attackers){const d=flat(a,p);near=Math.min(near,d);if(d<34&&sees(a,p))score-=24}
     score+=near
     for(const q of stash)score-=Math.max(0,8.5-flat(q,p))*2.4
     for(const q of blasts)if(flat(q,p)<6.5)score-=30
     if(fell)score-=Math.max(0,9-flat(fell,p))*1.5
     for(const r of recent)score-=Math.max(0,6-flat(r,p))*1.7*(1-(time-r.at)/7)
     if(!best||score>best.score)best={...p,score}
   }
 }
 weigh(open,4)
 if(!best||best.score<0)weigh(spare.filter((_,i)=>i%3===0),0)
 if(!best)return null
 recent.push({x:best.x,z:best.z,at:time})
 return best
}
// Look down the longest way out, leaning towards the middle of the map.
export function openExit(p,wall){
 let best=null
 for(let i=0;i<16;i++){
   const h=i*Math.PI/8,reach=Math.min(22,wall(p,Math.sin(h),Math.cos(h)))
   const inward=-(Math.sin(h)*p.x+Math.cos(h)*p.z)/Math.max(1,Math.hypot(p.x,p.z)),score=reach+4*inward
   if(!best||score>best.score)best={h,score}
 }
 return best.h
}
