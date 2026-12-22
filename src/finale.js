import {factions} from './factions.js'
import {podium} from './podium.js'
import {decisiveMoment,highlightCamera,nameOf,replaySeconds} from './highlights.js'
import {stopAudio,finaleCue} from './audio.js'

const $=id=>document.getElementById(id)
const celebrationSeconds=5.8

export function finale(clip,{renderer,scene,actors,stage,venue,wall,stashView,settings,software,resolveScene,blood,fire,venueLabel,solo=false}){
 if(!clip)return null
 const root=$('finale')
 const {star,winner}=clip,crew=factions[star.faction]
 const name=nameOf(star)+(star===actors[0]?' · YOU':'')
 const stats=star.stats.kills+(star.stats.kills===1?' KILL':' KILLS')+'   /   '+star.stats.best+' BEST STREAK'
 let sequence,elapsed,showTeam,impact
 function begin(team){
   showTeam=team;elapsed=0;impact=false
   root.hidden=false
   root.className='full '+(team?'winners':'film')
   root.style.setProperty('--crew',crew.color)
   $('champions').hidden=!team
   $('slowMo').hidden=team
   $('advance').textContent=team?'MVP REPLAY':'RESULTS'
   $('winnerName').textContent=$('filmCrew').textContent=crew.name
   $('starName').textContent=$('filmName').textContent=name
   $('starStats').textContent=stats
   $('finalScore').firstElementChild.textContent=winner===0?'VICTORY':'DEFEAT'
   $('finalScore').lastElementChild.textContent=clip.scores.join(' – ')
   $('moment').textContent=clip.label
   $('filmVenue').textContent=venueLabel
   sequence=team?podium(clip,venue,scene):highlightCamera(clip,actors,stage,scene,wall,stashView,venue===1||venue>=4,settings.blood?blood:null,fire)
   draw(0)
   if(!team)finaleCue('replay')
 }
 function close(){
   sequence.close();stopAudio();root.hidden=true
 }
 function advance(skipAll=false){
   close()
   if(skipAll||!showTeam)return true
   begin(false)
   return false
 }
 function draw(dt){
   elapsed+=dt
   const duration=showTeam?celebrationSeconds:replaySeconds
   if(elapsed>=duration)return advance()
   const w=innerWidth,h=innerHeight
   const scale=settings.quality*.01*Math.min(devicePixelRatio,1.5,Math.sqrt((software?(showTeam?1150000:600000):2650000)/(w*h)))
   if(renderer.domElement.width!==Math.floor(w*scale)||renderer.domElement.height!==Math.floor(h*scale))renderer.setSize(w*scale,h*scale,false)
   if(showTeam)sequence.draw(renderer,elapsed,w/h)
   else{
     const camera=sequence.frame(elapsed,w/h)
     if(settings.cinema&&!software)resolveScene(scene,camera)
     else{renderer.clear();renderer.render(scene,camera)}
     if(!impact&&elapsed>=decisiveMoment){impact=true;finaleCue('impact')}
     $('moment').classList.toggle('show',impact)
   }
   $('filmBar').style.transform='scaleX('+elapsed/duration+')'
   return false
 }
 // A lone winner goes straight to their best moment. There is no team to line up.
 return {name,begin:()=>begin(winner!==null&&!solo),advance,draw}
}
