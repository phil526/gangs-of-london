// XP is personal. The points beside each skull are the team's actual score gain.
const $=id=>document.getElementById(id)
const award=$('killAward'),log=$('killLog'),amount=$('killXP')
const perKill=100,windowSeconds=2.2
const storage='gangs-of-london.xp.v1'
let total=0,sessionOnly=false,last=-Infinity,chain=0
export const matchXP=kills=>kills*perKill+' XP'

function career(add){
 if(!sessionOnly){
   try{
     const saved=Number(localStorage.getItem(storage))
     if(Number.isSafeInteger(saved)&&saved>=0)total=saved
   }catch{sessionOnly=true}
 }
 total+=add
 if(add&&!sessionOnly){
   try{localStorage.setItem(storage,String(total))}catch{sessionOnly=true}
 }
 $('careerXP').textContent=(sessionOnly?'SESSION':'CAREER')+'  '+total.toLocaleString('en-GB')+' XP'
}

export function clearAward(){
 last=-Infinity
 chain=0
 award.hidden=true
 award.classList.remove('ending')
 log.replaceChildren()
}
export function startAwards(kills){
 clearAward()
 $('scoreXP').textContent=matchXP(kills)
 career(0)
}

export function awardKill(time,kills,points,killsMode,carrier,revenge){
 if(time-last>=windowSeconds)clearAward()
 last=time
 chain++
 career(perKill)
 $('scoreXP').textContent=matchXP(kills)
 // Replace just the digits to restart the pop, even for several kills in one frame.
 const digits=document.createElement('span')
 digits.textContent=chain*perKill
 amount.replaceChildren(digits)
 const row=$('killLine').content.firstElementChild.cloneNode(true)
 const title=['','KILL','DOUBLE KILL','TRIPLE KILL','QUAD KILL'][chain]||chain+'× KILL'
 row.querySelector('b').textContent=title
 const score=row.querySelector('strong')
 if(points)score.textContent='+'+points+(killsMode?'':points===1?' PT':' PTS')
 else score.remove()
 const detail=[carrier?'CARRIER DOWN':'',revenge?'REVENGE':'',points===2?'RUSH HOUR':''].filter(Boolean)
 if(detail.length)row.querySelector('small').textContent=detail.join('  /  ')
 else row.querySelector('small').remove()
 log.append(row)
 if(log.childElementCount>3)log.firstElementChild.remove()
 award.hidden=false
 award.style.opacity=1
}

export function updateAward(time){
 if(award.hidden)return
 const remaining=windowSeconds-(time-last)
 if(remaining<=0)clearAward()
 else if(remaining<.32)award.style.opacity=remaining/.32
}

// The last hit and match transition may share a frame, including on a guest.
export function finishAward(time){
 if(award.hidden)return
 if(time-last>.7){clearAward();return}
 award.classList.add('ending')
}
