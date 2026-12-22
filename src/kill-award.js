// XP is personal. The points beside each skull are the team's actual score gain.
import {careerXP,earnXP,level,reward,showXP,xpSessionOnly} from './ranks.js'
const $=id=>document.getElementById(id)
const award=$('killAward'),log=$('killLog'),amount=$('killXP')
const help=$('assistAward')
let bonus=0,shared=0,stack=0,lastHelp=-Infinity
const {ko:perKill,head:perHead,assist:perAssist}=reward,windowSeconds=2.2
let last=-Infinity,chain=0,chainXP=0,precision=0,knockouts=0
const earned=()=>knockouts*perKill+precision+shared+bonus
export const matchXP=()=>showXP(earned())+' XP'
// For the report after the match. It was paid as it was earned.
export function matchReward(){
 const after=careerXP()
 return {before:Math.max(0,after-earned()),after,head:precision,assist:shared,bonus}
}

function career(add){
 const total=earnXP(add)
 $('careerXP').textContent='LEVEL '+level(total)+'   ·   '+(xpSessionOnly?'SESSION':'CAREER')+'  '+showXP(total)+' XP'
}

export function clearAward(){
 last=-Infinity
 chain=chainXP=0
 award.hidden=true
 award.classList.remove('ending')
 log.replaceChildren()
}
export function startAwards(kills,continuing=false){
 if(!continuing)precision=shared=knockouts=bonus=0
 lastHelp=-Infinity;stack=0
 help.hidden=true;help.classList.remove('ending')
 clearAward();notes.length=0;noteUntil=0;$('awardNote').hidden=true
 $('scoreXP').textContent=matchXP()
 career(0)
}

// One line under the score for a finished challenge or a new gun part. They
// queue, so two at once are both read.
const notes=[]
let noteUntil=0
export function awardNote(small,big){notes.push([small,big])}
function showNotes(time){
 const box=$('awardNote')
 if(time<noteUntil&&noteUntil-time<4)return
 const next=notes.shift()
 box.hidden=!next
 if(!next)return
 box.querySelector('small').textContent=next[0];box.querySelector('b').textContent=next[1]
 noteUntil=time+3
}
export function awardChallenge({text,xp}){
 bonus+=xp;career(xp)
 $('scoreXP').textContent=matchXP()
 awardNote('CHALLENGE DONE  +'+showXP(xp)+' XP',text)
}

export function awardAssist(time,kills){
 stack=time-lastHelp<1.2?stack+1:1
 lastHelp=time
 shared+=perAssist
 career(perAssist)
 $('scoreXP').textContent=matchXP()
 help.textContent=(stack>1?stack+' ASSISTS':'ASSIST')+'  +'+showXP(stack*perAssist)+' XP'
 help.style.opacity=1
 help.hidden=false
}
export function awardKill(time,kills,points,killsMode,carrier,revenge,headshot=false){
 if(time-last>=windowSeconds)clearAward()
 last=time
 chain++;knockouts++
 const bonus=headshot?perHead:0
 precision+=bonus
 chainXP+=perKill+bonus
 career(perKill+bonus)
 $('scoreXP').textContent=matchXP()
 // Replace just the digits to restart the pop, even for several kills in one frame.
 const digits=document.createElement('span')
 digits.textContent=showXP(chainXP)
 amount.replaceChildren(digits)
 const row=$('killLine').content.firstElementChild.cloneNode(true)
 const title=['','KILL','DOUBLE KILL','TRIPLE KILL','QUAD KILL'][chain]||chain+'× KILL'
 row.querySelector('b').textContent=title
 const score=row.querySelector('strong')
 if(points)score.textContent='+'+points+(killsMode?'':points===1?' PT':' PTS')
 else score.remove()
 if(headshot){
   const tag=document.createElement('span')
   tag.className='precision'
   tag.textContent='HEADSHOT  +'+showXP(perHead)+' XP'
   row.append(tag)
 }
 const detail=[carrier?'CARRIER DOWN':'',revenge?'REVENGE':''].filter(Boolean)
 if(detail.length)row.querySelector('small').textContent=detail.join('  /  ')
 else row.querySelector('small').remove()
 log.append(row)
 if(log.childElementCount>3)log.firstElementChild.remove()
 award.hidden=false
 award.style.opacity=1
}

export function updateAward(time){
 showNotes(time)
 if(!help.hidden&&!help.classList.contains('ending')){
   const left=1.9-(time-lastHelp)
   if(left<=0)help.hidden=true
   else if(left<.32)help.style.opacity=left/.32
 }
 if(award.hidden)return
 const remaining=windowSeconds-(time-last)
 if(remaining<=0)clearAward()
 else if(remaining<.32)award.style.opacity=remaining/.32
}

// The last hit and match transition may share a frame, including on a guest.
export function finishAward(time){
 if(!help.hidden){
   if(time-lastHelp>.7)help.hidden=true
   else help.classList.add('ending')
 }
 if(award.hidden)return
 if(time-last>.7){clearAward();return}
 award.classList.add('ending')
}
