// Deathmatch: ten contenders, ten crews, every player for themselves. The local
// player is always team 0, so the rest of the game keeps asking the same
// question it always has: is this person on my team? Here the answer is no.
import {factions} from './factions.js'
export const seats=10
// The host's two crews take the first seats. The others follow in order, so a
// guest can work out the same line-up from the same settings.
export const lineUp=match=>[...match,...factions.map((_,i)=>i).filter(i=>!match.includes(i))]
export const personOf=seat=>[0,1,2,3,4,0,1,2,3,4][seat]
// Seat to local team and back again. It is its own inverse.
export const soloTeam=(seat,own)=>seat===own?0:seat===0?own:seat
// Your score beside the best of the rest. A tie at the top is a draw.
export function standing(scores){
 const best=Math.max(...scores.slice(1))
 return [scores[0],best]
}
export const leader=scores=>{
 const top=Math.max(...scores),first=scores.indexOf(top)
 return scores.indexOf(top,first+1)<0?first:null
}
// Rank order for the table: KOs, then fewer outs, then the best streak.
export const ranked=actors=>[...actors].sort((a,b)=>b.stats.kills-a.stats.kills||a.stats.deaths-b.stats.deaths||b.stats.best-a.stats.best||(a.netId??0)-(b.netId??0))
export function standingsTable(actors,you){
 const list=ranked(actors);let rank=0
 return '<table class="soloTable"><thead><tr><th></th><th>PLAYER</th><th>KOs</th><th>OUTS</th><th>BEST</th></tr></thead><tbody>'+list.map((a,i)=>{
   if(!i||list[i-1].stats.kills!==a.stats.kills)rank=i+1
   const crew=factions[a.faction]
   return '<tr'+(a===you?' class="self"':'')+' style="--crew:'+crew.color+'"><td>'+rank+'</td><th scope="row">'+(a===you?'YOU':crew.names[a.n].toUpperCase())+' <small>'+crew.name+'</small></th><td>'+a.stats.kills+'</td><td>'+a.stats.deaths+'</td><td>'+a.stats.best+'</td></tr>'
 }).join('')+'</tbody></table>'
}

const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const apart=(a,b)=>flat(a,b)+2.4*Math.abs(a.y-b.y)
let recent=[]
export const forgetPlaces=()=>{recent=[]}
// The opening places are as far from one another as the stage allows.
export function openingPlaces(pads,random=Math.random){
 const list=pads.map(([x,z,y])=>({x,z,y})),picked=[list[Math.floor(random()*list.length)]]
 while(picked.length<seats){
   let best=null
   for(const p of list)if(!picked.includes(p)){
     const gap=Math.min(...picked.map(q=>apart(p,q)))+random()*2
     if(!best||gap>best.gap)best={p,gap}
   }
   picked.push(best.p)
 }
 return picked
}
// Come back away from opponents, out of their sight, and not where anyone has
// just come back or where this player fell. sees(actor, place) is the real test.
export function nextPlace({pads,others,sees,time,fell,killer,blasts=[],random=Math.random}){
 recent=recent.filter(r=>time-r.at<8&&time>=r.at)
 let best=null
 for(const [x,z,y] of pads){
   const p={x,z,y}
   if(others.some(a=>flat(a,p)<1.7&&Math.abs(a.y-y)<1.6)||recent.some(r=>apart(r,p)<1.5&&time-r.at<1.5))continue
   let score=random()*4,near=26
   for(const a of others){
     const d=apart(a,p);near=Math.min(near,d)
     if(d<42&&sees(a,p))score-=a===killer?34:22
   }
   score+=near
   if(fell)score-=Math.max(0,11-apart(fell,p))*1.4
   for(const b of blasts)if(apart({y,...b},p)<7)score-=30
   for(const r of recent)score-=Math.max(0,8-apart(r,p))*1.5*(1-(time-r.at)/8)
   if(!best||score>best.score)best={...p,score}
 }
 best??={x:pads[0][0],z:pads[0][1],y:pads[0][2]}
 recent.push({x:best.x,z:best.z,y:best.y,at:time})
 return best
}
