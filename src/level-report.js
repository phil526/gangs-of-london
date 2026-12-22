// The XP report after a match: what it earned, the level bar and new unlocks.
import {report,showXP,levelXP} from './ranks.js'
import {kit,GRENADE} from './kit.js'
import {image} from './kit-photo.js'
import {challenges} from './challenges.js'

const title=id=>id===GRENADE?'FRAG':kit[id].name
const names=ids=>ids.map(title).join('  +  ')
export function levelReport(dialog,earned,{still,beep,done}){
 const data=report(earned.before,earned.after,earned.head,earned.assist,earned.bonus)
 const {next,unlocked}=data
 dialog.className='levelReport'
 dialog.innerHTML=`<header><svg viewBox="0 0 48 56" aria-hidden="true"><path d="M24 2 45 9V30Q45 45 24 54 3 45 3 30V9Z"/><path d="M13 18 24 25 35 18M13 26 24 33 35 26M13 34 24 41 35 34"/></svg>
   <h2>MATCH XP</h2><p><strong>${data.gain?'+'+showXP(data.gain):'0'}</strong> ${data.gain?'XP EARNED':'NO XP EARNED'}</p></header>
  <section class="levelTrack"><div><span>LEVEL <b id="reportLevel"></b></span><span><b id="reportLeft"></b> XP TO NEXT LEVEL</span></div>
   <div class="levelBar" role="progressbar" aria-label="Level progress" aria-valuemin="0" aria-valuemax="${levelXP}"><i></i></div>
   <div><span>CAREER XP <b id="reportTotal"></b></span><span id="reportGain">${data.levels?'+'+data.levels+(data.levels>1?' LEVELS GAINED':' LEVEL GAINED'):''}</span><span><b id="reportInto"></b> / ${showXP(levelXP)}</span></div></section>
  <section class="levelSplit"><h3>XP BREAKDOWN</h3><dl><dt>KO rewards</dt><dd>${showXP(data.kos)} XP</dd><dt>Headshot bonus</dt><dd>${showXP(data.head)} XP</dd><dt>Assists</dt><dd>${showXP(data.assist)} XP</dd><dt>Challenges (${challenges().filter(c=>c.done).length} of 3 done today)</dt><dd>${showXP(data.bonus)} XP</dd><dt>Match total</dt><dd id="reportXP">+${showXP(data.gain)} XP</dd></dl></section>
  <section class="levelNext"><h3>ARMOURY ${next?'<span>LEVEL '+next.level+'</span>':''}</h3>${next?
    '<div>'+image(next.items[0])+'<p><small>NEXT UNLOCK</small><strong>'+title(next.items[0])+'</strong>'+(next.items[1]===undefined?'':'<span>+ '+title(next.items[1])+'</span>')+'</p></div><p><b>'+showXP(next.remaining)+'</b> XP TO UNLOCK</p>':
    '<div>'+image(16)+'<p><small>ARMOURY</small><strong>COMPLETE</strong><span>EVERY GUN UNLOCKED</span></p></div>'}</section>
  <footer><div id="reportNew" role="status"></div><button class="cta" id="reportDone">CONTINUE</button></footer>`
 const $=id=>dialog.querySelector('#'+id),bar=dialog.querySelector('.levelBar'),heading=dialog.querySelector('h2')
 let began=null,filled=false,shown=-1
 function draw(seconds){
   const s=data.sample(seconds)
   $('reportLevel').textContent=s.level;$('reportLeft').textContent=showXP(s.toLevel)
   $('reportTotal').textContent=showXP(s.xp);$('reportInto').textContent=showXP(s.into)
   bar.firstElementChild.style.width=100*s.fraction+'%'
   bar.setAttribute('aria-valuenow',Math.floor(s.into))
   if(shown>=0&&s.level>shown){heading.textContent='LEVEL UP';dialog.classList.add('levelled');beep()}
   shown=s.level
   const fresh=unlocked.filter(d=>d.level<=s.level)
   const text=fresh.map(d=>'UNLOCKED  /  LEVEL '+d.level+'\n'+names(d.items)).join('\n')
   if($('reportNew').textContent!==text)$('reportNew').textContent=text
 }
 function finish(){filled=true;draw(data.duration)}
 function frame(t){
   if(filled||!dialog.contains(bar))return
   began??=t
   const seconds=(t-began)/1000
   if(seconds>=data.duration)finish()
   else{draw(seconds);requestAnimationFrame(frame)}
 }
 draw(0)
 if(still)finish()
 else requestAnimationFrame(frame)
 // The first press during the fill completes it. A fresh one leaves.
 const button=$('reportDone')
 button.onclick=()=>{
   if(!filled){finish();return}
   button.onclick=null;done()
 }
 button.focus({preventScroll:true})
}
