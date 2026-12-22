// Stash progress is independent of the final 1-0 round result. A round
// carries a single four-minute clock through its first two extractions.
export const minuteNotice=3.1,lastSeconds=10
const spacing=.72
// The final stretch starts at 3 to go, or sooner in a short custom match.
export const closeTo=target=>Math.min(3,Math.max(1,Math.floor(target/5)))
// signal(name) plays one cue. A time warning takes priority. The score cue
// it would have covered waits its turn, so no two are ever heard together.
export function matchWarnings(){
 let minute=false,late=false,timeUntil=0,sideUntil=0,word='',near=false,carry=null
 let approached=false,decided=false,last=-10,queued=''
 return (time,clock,stash,scores,series,signal)=>{
   if(clock<=0||stash?.winner!=null)return ''
   let timed=''
   if(!minute&&clock<=60){minute=true;timeUntil=time+minuteNotice;if(clock>lastSeconds)timed='minute'}
   if(!late&&clock<=lastSeconds){late=true;timed='final'}
   let message=''
   if(stash){
     const a=stash.carrier,limit=near?15.5:13
     const close=!!a&&!a.dead&&!!a.upper===!!stash.base.upper&&Math.hypot(a.x-stash.base.x,a.z-stash.base.z)<=limit
     if(close){
       const deciding=stash.delivered===2
       message=stash.raid?(deciding?'FINAL RUN':'CARRIER NEAR EXIT')+'   ·   INTERCEPT':
         (deciding?'FINAL DELIVERY':'ALMOST THERE')+'   ·   BRING IT HOME'
       if(carry!==a){carry=a;queued=(deciding?'point':'approach')+(stash.raid?'Rival':'')}
     }else if(!a)carry=null
     near=close
   }else{
     const remaining=scores.map(n=>series.target-n)
     const left=Math.min(...remaining)
     if(left>0&&left<=closeTo(series.target)){
       const tied=remaining[0]===remaining[1],behind=remaining[0]>remaining[1]
       const who=series.solo?tied?'LEVEL AT THE TOP':behind?'A RIVAL':'YOU':tied?'BOTH SIDES':behind?'RIVALS':'YOUR TEAM'
       const next=who+'   ·   '+(left===1?(series.kills?'FINAL KILL':'MATCH POINT'):left+' TO WIN')
       if(next!==word){sideUntil=time+3.2;word=next}
       if(left===1&&!decided){
         decided=approached=true
         queued='point'+(behind?'Rival':'')
       }else if(!approached){
         approached=true
         queued='approach'+(behind?'Rival':'')
       }
       if(left===1||time<sideUntil)message=word
     }
   }
   if(timed){last=time;signal(timed)}
   else if(queued&&time-last>=spacing){last=time;signal(queued);queued=''}
   const seconds=Math.ceil(clock)
   const notice=clock<=lastSeconds?seconds+(seconds===1?' SECOND LEFT':' SECONDS LEFT'):time<timeUntil?'ONE MINUTE LEFT':''
   return [notice,message].filter(Boolean).join('   /   ')
 }
}
