import {level} from './difficulty.js'
import {factions} from './factions.js'

export const defaults={rounds:1,target:30,kills:false}

// One series owns the rules and the round tally. A draw uses one of the
// selected rounds. Clinch as soon as the other team can no longer catch up.
export function newSeries(rules=defaults){
 const {rounds,target,kills,solo=false}=rules
 const wins=[0,0],history=[]
 const series={rounds,target,kills,solo,bots:level(rules.bots),wins,history,record,complete:false}
 function record(scores){
   history.push([...scores])
   if(scores[0]!==scores[1])wins[Number(scores[1]>scores[0])]++
   const remaining=rounds-history.length
   series.complete=!remaining||Math.abs(wins[0]-wins[1])>remaining
   return series.complete
 }
 return series
}

export function roundSummary(series,match){
 const {rounds,wins,history}=series
 const n=history.length,score=history[n-1]
 const title=score[0]===score[1]?'ROUND DRAW':score[0]>score[1]?'ROUND WON':'ROUND LOST'
 const crews=match.map(i=>factions[i])
 const rows=crews.map((f,i)=>`<div style="--team:${f.color}"><strong>${f.name}</strong><span>${score[i]}</span><b>${wins[i]}</b></div>`).join('')
 const timeline=history.map(([a,b])=>`<i style="background:${a===b?'#a5adbf':crews[Number(b>a)].color}"></i>`).join('')+
   '<i></i>'.repeat(rounds-n)
 return {title,body:`<div class="label gold">ROUND ${n} OF ${rounds}</div><div class="roundTrack">${timeline}</div>
 <div class="roundTable"><div><span>CREW</span><span>ROUND SCORE</span><span>WINS</span></div>${rows}</div>
 <button class="cta" id="nextRound">NEXT ROUND</button>
 <button class="back" id="quit">LEAVE MATCH</button>`}
}
