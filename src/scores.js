import {badgeFor,finishFit} from './fitting-room.js'
import {factions,teamSize} from './factions.js'
import {ranked} from './solo.js'
const $=id=>document.getElementById(id)
const sheet=$('scores'),button=$('board')
let rows=[],totals=[]
export function scoreboard(open){
 sheet.hidden=!open
 button.setAttribute('aria-expanded',String(open))
}
export function toggleScores(){scoreboard(sheet.hidden)}
export function scoresOpen(){return !sheet.hidden}
let alone=null
// One ranked table for Deathmatch. It re-sorts as the scores change.
function setupAlone(actors,venue,mode,continuing){
 const online=actors.some((a,i)=>i&&a.human)||actors[0].human,teams=$('scoreTeams')
 $('scoreVenue').textContent=(online?'MULTIPLAYER   /   ':'')+venue+'   /   '+mode
 teams.replaceChildren()
 const table=document.createElement('table');table.className='soloScores'
 table.innerHTML='<thead><tr><th>PLAYER</th><th>KOs</th><th>OUTS</th><th>STREAK</th><th>BEST</th></tr></thead>'
 const body=table.createTBody()
 for(const a of actors){
   if(continuing)a.stats.streak=0
   else a.stats={kills:0,deaths:0,streak:0,best:0}
   const crew=factions[a.faction],row=body.insertRow();row.style.setProperty('--crew',crew.color)
   row.innerHTML='<th scope="row">'+crew.names[a.n]+(a===actors[0]?' <small>YOU</small>':'')+' <em>'+crew.name+'</em></th><td></td><td></td><td></td><td></td>'
   if(a===actors[0])row.className='self'
   else if(online){row.badge=document.createElement('small');row.cells[0].append(' ',row.badge)}
   rows.push(row)
 }
 teams.append(table);alone=body
}
export function setupScores(actors,venue,mode,continuing=false,solo=false){
 scoreboard(false)
 const online=actors[0].human
 $('scoreVenue').textContent=(online?'MULTIPLAYER   /   ':'')+venue+'   /   '+teamSize+'V'+teamSize+' '+mode
 rows=[];totals=[];alone=null
 if(solo){setupAlone(actors,venue,mode,continuing);return}
 const teams=$('scoreTeams')
 teams.replaceChildren()
 for(const side of [0,1]){
   const crew=factions[actors[side*teamSize].faction]
   const table=document.createElement('table')
   table.style.setProperty('--crew',crew.color)
   table.innerHTML='<caption><span>'+crew.name+'</span><b></b></caption><thead><tr><th>PLAYER</th><th>KILLS</th><th>DEATHS</th><th>STREAK</th><th>BEST</th></tr></thead>'
   totals.push(table.querySelector('caption b'))
   const body=table.createTBody()
   for(const a of actors.filter(actor=>actor.team===side)){
     if(continuing)a.stats.streak=0
     else a.stats={kills:0,deaths:0,streak:0,best:0}
     const row=body.insertRow()
     row.innerHTML='<th scope="row">'+crew.names[a.n]+(a===actors[0]?' <small>YOU</small>':'')+'</th><td></td><td></td><td></td><td></td>'
     if(a===actors[0])row.className='self'
     else if(online){
       row.badge=document.createElement('small')
       row.cells[0].append(' ',row.badge)
     }
     rows.push(row)
   }
   teams.append(table)
 }
}
// A row's image belongs to the round that produced it, even if the owner
// visits the shop while reviewing the scores.
export function roundPortraits(actors){
 let opened=false
 actors.forEach((a,i)=>{
   const cell=rows[i].cells[0]
   cell.querySelector('img')?.remove()
   if(!a.wear)return
   const face=document.createElement('img')
   face.className='look'
   face.alt=''
   face.src=badgeFor(a.n,a.wear,a.faction)
   cell.prepend(face)
   opened=true
 })
 if(opened)finishFit()
}
export function recordKill(killer,victim,assisted=false){
 const k=killer.stats,d=victim.stats
 k.kills++
 // A KO by called support counts, but never builds the caller's streak.
 if(!assisted)k.streak++
 k.best=Math.max(k.best,k.streak)
 d.deaths++;d.streak=0
}
function set(el,value){
 if(el.textContent!==String(value))el.textContent=value
}
export function refreshScores(actors,scores,clock){
 if(sheet.hidden)return
 set($('scoreClock'),clock)
 totals.forEach((el,i)=>set(el,scores[i]))
 for(const [i,a] of actors.entries()){
   const row=rows[i],{kills,deaths,streak,best}=a.stats
   if(row.badge){
     set(row.badge,a.human?(a.netId?'LIVE':'HOST'):'AI')
     row.badge.className=a.human?'onlinePlayer':'bot'
   }
   row.classList.toggle('down',a.dead>0)
   set(row.cells[1],kills);set(row.cells[2],deaths)
   set(row.cells[3],streak);set(row.cells[4],best)
 }
 if(alone){
   const order=ranked(actors).map(a=>rows[actors.indexOf(a)])
   if(order.some((row,i)=>alone.rows[i]!==row))alone.append(...order)
 }
}
