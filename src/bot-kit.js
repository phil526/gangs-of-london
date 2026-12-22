// Extra tactics for Very Hard bots only. The other levels never come here, so
// their single weapon, pace, range and accuracy stay exactly as they were.
import {SW9,SHOTGUN,SNIPER} from './kit.js'
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
// Damage per hit against a person and against another bot.
const arms={
 [SW9]:{slot:SW9,human:13,bot:21,pace:1,reach:32,base:d=>clamp(.89-d*.025,.18,.78)},
 [SHOTGUN]:{slot:SHOTGUN,human:27,bot:44,pace:1.55,reach:9,base:d=>clamp(1-d*.07,.2,.8)},
 [SNIPER]:{slot:SNIPER,human:34,bot:58,pace:3,reach:48,base:d=>clamp(.58-d*.005,.28,.48)}
}
export const switchSeconds=.45
// Close in with the shotgun, hold the middle with the SW9 and pick up the
// rifle at long range. A margin stops them swapping back and forth on a line.
export function botWeapon(a,d,time){
 const held=a.arm??SW9
 const near=held===SHOTGUN?8:6.5,far=held===SNIPER?19.5:22
 const next=d<near?SHOTGUN:d>far?SNIPER:SW9
 if(next!==held){
   a.arm=next
   a.cd=Math.max(a.cd,switchSeconds)
   a.armedAt=time+switchSeconds
 }
 return arms[a.arm??SW9]
}
export function rearm(a,time){
 a.arm=SW9;a.armedAt=0
 // One frag a life. Coming back never shortens the wait after someone else's.
 a.frags=1;a.tossAt=Math.max(time?a.tossAt||0:0,time+6+Math.random()*6)
}
// A frag is thrown only at a visible rival, with a clear gap to both the
// thrower and every teammate around the landing point.
export const safeGap=7.2,throwGap=14
export function botThrow(a,target,visible,d,time,actors){
 if(!visible||!a.frags||time<a.tossAt||target.dog||target.dead||target.guard>0||d<9||d>19.5)return null
 if(actors.some(b=>b.team===a.team&&!b.dead&&Math.hypot(b.x-target.x,b.z-target.z)<safeGap))return null
 a.frags--
 // Then every bot on the level holds off, so there is never a shower of them.
 const quiet=time+throwGap+Math.random()*6
 for(const b of [a,...actors])b.tossAt=Math.max(b.tossAt||0,quiet)
 return {yaw:Math.atan2(a.x-target.x,a.z-target.z),pitch:0,power:clamp((d-8)/12,0,1)}
}
