import {site,isSolo,soloGoal} from './venues.js'
import {turfGoal} from './turf.js'
// Camera routes are in match coordinates [east, south, height]. Indoor
// paths pass through the open gallery and between the platform obstructions.
export const takes=[
[[[-7,32,5.98],[-3.62,24,5.21],[0.19,13,3.45]],[[1,10,2.52],[2,2,1.89],[0,-1,3.04]],[77,67],-1.11],
[[[8,27,10.5],[0.2,15,5.45],[-2,1,3.94]],[[-2,1,3.3],[-2,-14,2.25],[3,-31,3.69]],[67,58],1.9],
[[[-1.13,16.5,2.96],[2.27,10.85,2.4],[4.64,3.62,2.96]],[[0,3,2.14],[5.31,-2,1.8],[5.23,-7.4,1.77]],[78,67],1.26],
[[[-6,34,3.81],[1,20,3.08],[0.57,11.52,3.76]],[[2,10,2.16],[-2,1,1.71],[0,-3,2.02]],[74,64],-1.77],
[[[-2.89,-15.66,17.04],[1.78,-23.37,12.18],[-0.7,-26.61,3.56]],[[4,-29,2.06],[1,-37,1.31],[0,-34,1]],[70,61],-1.52],
[[[-17.33,19,15.8],[-8,11.1,9.12],[-1.81,6.48,5.58]],[[1.16,-1,4.83],[-6.61,-9.7,4.47],[-10,-17,2.8]],[73,65],-1.82],
[[[4.23,-6.96,13.15],[3.68,-13.86,8.42],[-3.65,-22,4.22]],[[-1,-26,2.36],[3,-28,1.86],[0,-34,0.94]],[72,60],1.85],
[[[-9.6,4,7.6],[-2,-7,7.9],[3.3,-17,7.33]],[[3,-13,4.3],[4,-23,5.1],[0,-29,5.35]],[72,62],-1.21],
[[[-13,13,11.5],[-5,7,8.1],[6,-2,4.9]],[[4,1,2.71],[6,-8,2.8],[2,-23,3.2]],[69,59],-1.4],
[[[13,21,13.86],[3,13,8.83],[-3,4,4.42]],[[-2,3,2.86],[-3,-10,1.9],[2,-18,2.5]],[68,63],1.68],
[[[-6,34,9.4],[3.4,23,6.2],[-1.2,13.5,3.5]],[[2,10,3.1],[-1,-2,2.4],[0,-18,3.2]],[74,63],1.72],
[[[9,37,13.2],[-3,27,9.3],[1.6,17.4,6.6]],[[0,12,4.6],[-6,-2,4.7],[-3,-17,5.4]],[73,62],-1.6],
[[[-13.5,16.5,8.9],[1,7,7.6],[9.4,-9,5.4]],[[-4,-2,3.6],[8,-10,3.4],[17,-16.5,4.4]],[75,64],1.45],
[[[-13,22,8.6],[-6,10,9.4],[3.5,1,8.3]],[[2,0,5.4],[3,-11,3.6],[0,-25,3.1]],[74,62],-1.35]
]
const centre=[0,0,0]
const curve=(q,t)=>centre.map((_,j)=>(1-t)**2*q[0][j]+2*t*(1-t)*q[1][j]+t*t*q[2][j])
export function route(stage,v,reduce){
 const [eyes,aims,zoom,bank]=takes[site(stage)]
 const t=reduce?.673+.046*v:v+.085*Math.sin(Math.PI*v)
 return {eye:curve(eyes,t),target:curve(aims,t),wide:zoom[0]+t*(zoom[1]-zoom[0]),
   roll:reduce?0:bank*Math.PI/180*Math.sin(Math.PI*v)*(.83+.17*Math.sin(Math.PI*v*2))}
}
export const objective=(stash,defend,rules,solo=false)=>solo?
 ['Deathmatch   /   Every player for themselves','The first player to '+soloGoal+' KOs wins. There is no clock.']:stash?
 [defend?'Stash Run   /   Defend':'Stash Run   /   Attack',defend?
 'Stop 3 deliveries. Protect the stash until time runs out.':'Steal the stash and bring it home 3 times.']:
 rules.turf?['Turf War','Get more people in the zone than they have. It moves every minute. First to '+turfGoal+' points wins.']:
 ['Team Deathmatch'+(rules.kills?'   /   Kills only':''),'First team to '+rules.target+(rules.kills?' kills':' points')+' wins.']
// Which recording introduces this match. The lines speak to a team, so a
// Deathmatch has the flight sound alone.
const goals=[5,10,15,20,25,30,40,50,75,100]
export const briefing=(stash,defend,rules,solo=false)=>solo||rules.turf&&!stash?-1:stash?defend?21:20:goals.includes(rules.target)?goals.indexOf(rules.target)+(rules.kills?10:0):-1
const $=id=>document.getElementById(id)
const duration=4650
export function approach(stage,area,crew,brief,guest,show,next,prompt,sound=null){
 const el=$('approach'),skip=$('flySkip')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const [call,task]=brief
 let start,frame,closed=false,cue=!!sound?.start()
 function close(){
   if(closed)return
   closed=true
   sound?.stop()
   cancelAnimationFrame(frame)
   el.hidden=true
   el.onclick=null
 }
 function cut(){
   if(!closed){close();next()}
 }
 function advance(){
   if(guest)return
   cut()
 }
 function present(v){
   el.style.setProperty('--sweep',String(v))
   el.style.setProperty('--rise',String(reduced?1:Math.min(1,v*6)))
   skip.textContent=guest?'HOST BRIEFING':prompt()+'   SKIP'
   const chime=!cue&&v>.045
   if(chime)cue=true
   show(route(stage,v,reduced),v,chime)
 }
 function travel(t){
   if(closed)return
   if(start==null)start=t
   const v=Math.min(1,(t-start)/duration)
   if(v>=1&&!guest){cut();return}
   present(v)
   if(v<1)frame=requestAnimationFrame(travel)
 }
 $('flyArea').textContent=area
 $('flyClock').firstChild.data=isSolo(stage)?String(soloGoal):'04:00'
 $('flyClock').lastChild.textContent=isSolo(stage)?'KOs TO WIN':'MATCH TIME'
 $('flyCrew').textContent=crew.name
 $('flyTask').textContent=task
 $('flyMode').textContent=call
 el.style.setProperty('--crew',crew.color)
 el.hidden=false
 el.onclick=advance
 skip.disabled=guest
 present(0)
 frame=requestAnimationFrame(travel)
 return {advance,cut,close}
}
