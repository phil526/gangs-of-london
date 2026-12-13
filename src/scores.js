import {factions,teamSize} from './factions.js'
const $=id=>document.getElementById(id)
const sheet=$('scores'),button=$('board')
let rows=[],totals=[],lastPress=false
export function scoreboard(open){
 sheet.hidden=!open
 button.setAttribute('aria-expanded',String(open))
}
export function toggleScores(){scoreboard(sheet.hidden)}
export function scoresOpen(){return !sheet.hidden}
export function pollSelect(playing){
 let pressed=false
 try{
   for(const pad of navigator.getGamepads?.()||[]){
     if(pad?.buttons[8]?.pressed){pressed=true;break}
   }
 }catch{} // Some embeds disallow access to controllers.
 if(playing&&pressed&&!lastPress)toggleScores()
 lastPress=pressed
}
export function setupScores(actors,venue,mode){
 scoreboard(false)
 $('scoreVenue').textContent=venue+'   /   '+teamSize+'V'+teamSize+' '+mode
 rows=[];totals=[]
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
     a.stats={kills:0,deaths:0,streak:0,best:0}
     const row=body.insertRow()
     row.innerHTML='<th scope="row">'+crew.names[a.n]+(a===actors[0]?' <small>YOU</small>':'')+'</th><td></td><td></td><td></td><td></td>'
     if(a===actors[0])row.className='self'
     rows.push(row)
   }
   teams.append(table)
 }
}
export function recordKill(killer,victim){
 const k=killer.stats,d=victim.stats
 k.kills++;k.streak++;k.best=Math.max(k.best,k.streak)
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
   row.classList.toggle('down',a.dead>0)
   set(row.cells[1],kills);set(row.cells[2],deaths)
   set(row.cells[3],streak);set(row.cells[4],best)
 }
}
