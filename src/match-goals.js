// Stash progress is independent of the final 1-0 round result. A round
// carries a single four-minute clock through its first two extractions.
export function matchWarnings(){
 let minute=false,late=false,level=4,timeUntil=0,sideUntil=0,word='',last=-10,near=false,carry=null
 return (time,clock,stash,scores,series,rush,signal)=>{
   let sound=0
   if(clock<=0||stash?.winner!=null)return ''
   if(!minute&&clock<=60){minute=true;timeUntil=time+2.5;sound=610}
   if(!late&&clock<=10){late=true;timeUntil=time+10;sound=860}
   let message=''
   if(stash){
     const a=stash.carrier
     const close=a&&!a.dead&&!a.upper&&Math.hypot(a.x-stash.base.x,a.z-stash.base.z)<=(near?15.5:13)
     if(close){
       message=stash.delivered===2?(stash.raid?'STOP THE FINAL RUN':'FINAL DELIVERY'):(stash.raid?'CARRIER NEAR EXIT':'ALMOST HOME')
       if(carry!==a){sound||=stash.raid?330:775;carry=a}
     }else if(!a)carry=null
     near=!!close
   }else{
     const remaining=scores.map(n=>series.target-n)
     if(!series.kills&&rush>0&&remaining[0]===2)remaining[0]=1
     const left=Math.min(...remaining)
     if(left>0&&left<=Math.min(3,Math.max(1,Math.floor(series.target/5)))){
       const who=remaining[0]===remaining[1]?'BOTH SIDES':remaining[0]<remaining[1]?'YOUR TEAM':'RIVALS'
       const next=who+'   ·   '+(left===1?(series.kills?'FINAL KILL':'MATCH POINT'):left+' TO WIN')
       if(next!==word){sideUntil=time+3.2;word=next}
       if(level===4||left===1&&level!==1)sound||=remaining[0]>remaining[1]?330:775
       level=left
       if(left===1||time<sideUntil)message=word
     }
   }
   if(sound&&time-last>.62){
     last=time
     signal(sound,sound*(sound===330?.77:1.32),.2,.105,'triangle')
   }
   const timed=time<timeUntil?(clock<=10?'LAST 10 SECONDS':'ONE MINUTE LEFT'):''
   return [timed,message].filter(Boolean).join('   /   ')
 }
}
