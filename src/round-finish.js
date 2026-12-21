// The short hold between the deciding event and the results. The score is
// already final. Only the last fall, its effects and the camera keep moving.
export const holdSeconds=1.57,reducedHold=1.12,stingAt=.31
const ease=(x,a,b)=>{
 const t=Math.min(1,Math.max(0,(x-a)/(b-a)))
 return t*t*(3-2*t)
}
export function closingShot(reduced,sting){
 const length=reduced?reducedHold:holdSeconds
 let age=0,played=false,skipped=false
 return {
   // Returns how much match time passes. It eases down to half speed.
   step(dt){
     const before=age
     age=Math.min(length,age+dt)
     if(!played&&age>=stingAt){played=true;sting()}
     return (age-before)*(reduced?1:1-.5*ease(age,0,.7))
   },
   // A press made in the same instant as the last shot is not a skip.
   skip(){
     if(age<stingAt)return false
     skipped=true
     return true
   },
   get push(){return reduced?0:ease(age,0,length)},
   get age(){return age},
   get length(){return length},
   get done(){return skipped||age>=length-1e-6}
 }
}
// Words for the banner, using the actual score rather than the kill feed.
export function outcome(scores,series,stash,complete){
 const multi=series.rounds>1,final=multi&&complete
 const [us,them]=final?series.wins:scores
 const state=us===them?'draw':us>them?'win':'lose'
 const title=(multi?complete?['SERIES DRAWN','SERIES WON','SERIES LOST']:['ROUND DRAWN','ROUND WON','ROUND LOST']:
   ['DRAW','VICTORY','DEFEAT'])[['draw','win','lose'].indexOf(state)]
 const detail=final?'ROUND WINS   ·   '+us+' – '+them:
   stash?(stash.winner===stash.raid?'STASH EXTRACTED':'STASH DEFENDED')+'   ·   '+stash.delivered+' / 3':us+' – '+them
 return {state,title,detail}
}
