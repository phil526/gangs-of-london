// How bots on one side work together. They answer markers from people on their
// side, go for the rival a teammate is already fighting, wait for each other
// instead of arriving one at a time, and look after whoever has the bag.
// None of this changes what a bot can see or how well it shoots.
export const orderSeconds=8,helpers=2,orderReach=48
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// Who will answer: the nearest free bots on that side.
export function respond(by,mark,actors,carrier){
 return actors.filter(a=>a!==by&&a.team===by.team&&!a.human&&!a.dead&&a!==carrier&&gap(a,mark)<orderReach)
   .sort((a,b)=>gap(a,mark)-gap(b,mark)).slice(0,helpers)
}
export function command(by,mark,actors,carrier,time,self){
 const team=respond(by,mark,actors.filter(a=>a!==self),carrier)
 team.forEach((a,i)=>{
   a.order={x:mark.x,z:mark.z,y:mark.y,upper:mark.upper,actor:mark.actor||null,until:time+orderSeconds,side:i?1:-1}
   a.route=null
 })
 return team
}
// Still worth doing? A knocked-out rival or a new life ends it.
export function order(a,time){
 const o=a.order
 if(o&&(time>=o.until||o.actor?.dead))a.order=null
 return a.order||null
}
// Metres off the distance to a rival when choosing between them.
export function interest(a,b,line,actors,carrier){
 let near=0
 if(a.order?.actor===b)near+=line?14:6
 if(line&&actors.some(m=>m!==a&&m.team===a.team&&!m.dead&&m.spotted===b))near+=4
 if(line&&carrier?.team===a.team&&carrier!==a&&gap(b,carrier)<14)near+=7
 return near
}
// The leader eases off while a teammate is catching up, for up to four seconds
// at a time, so that a side reaches a fight together.
export function pacing(a,target,actors,time,dt){
 const mine=gap(a,target)
 let nearest=Infinity,behind=false
 for(const m of actors)if(m!==a&&m.team===a.team&&!m.dead){
   const d=gap(a,m)
   if(d<nearest)nearest=d
   if(d>8&&d<24&&gap(m,target)>mine+4)behind=true
 }
 a.waited=Math.max(0,(a.waited||0)+(behind&&nearest>8?dt:-dt*.5))
 if(!behind||nearest<=8||mine<9||a.rested>time)return 1
 if(a.waited>4){a.waited=0;a.rested=time+6;return 1}
 return .5
}
// Two of the four go with the runner whatever else is happening.
export const escorts=(a,carrier)=>!!carrier&&carrier!==a&&carrier.team===a.team&&!a.order&&(a.n%5===1||a.n%5===2)&&gap(a,carrier)>5
export function validMark(m){
 return Array.isArray(m)&&m.length===4&&m.every(Number.isFinite)&&Math.abs(m[0])<=60&&Math.abs(m[1])<=60&&m[2]>=-10&&m[2]<=20&&Number.isInteger(m[3])&&m[3]>=-1&&m[3]<10
}
