// Rotation is an offset from live input. Never add it to the saved look
// angles, or a player turning during recovery would fight the return motion.
// Per item: speed, climb on repeat, climb cap (degrees), side bias.
// Match the game camera and grip together, without changing spread or recovery.
const riseGain=1.12
const response={
 0:[1,.220,.69,1],1:[.96,.127,.29,-.72],2:[.92,.078,.22,.62],
 3:[.94,.064,.19,-.56],10:[1.12,.147,.53,-.89],11:[.89,.112,.31,.73],
 12:[1.06,.039,.12,-.44],15:[1.1,.142,.52,.84],16:[1.16,.131,.6,.12]
}
function ease(t){
 t=Math.max(0,Math.min(1,t))
 return t*t*(3-2*t)
}
const fade=t=>1-ease((t-.056)/.42),rad=Math.PI/180
export function impulse(){
 let last=-Infinity,twist=0,index=0,floor=0,rise=0,id=-1,strength=0
 function reset(){
   last=-Infinity;twist=index=floor=rise=strength=0;id=-1
 }
 function drift(age){return (floor+(rise-floor)*ease(age/.052))*fade(age)}
 function kick(t,slot,power){
   if(slot!==id||t<last)reset()
   if(!response[slot])return
   id=slot
   strength=power
   const gap=t-last,[,step,cap,side]=response[id]
   floor=drift(gap)
   rise=Math.min(cap,floor+step*fade(gap)*(1-ease((gap-.25)/.19)))
   twist=twist*Math.exp(-16*gap)+side*.28+Math.sin(++index*2.4)*.49
   last=t
 }
 function sample(now,aim=0,brace=false,soft=false){
   const age=now-last
   if(!(age>=0&&age<.5))return {pitch:0,yaw:0,bank:0,lift:0,rock:0,snap:0,follow:0}
   const [speed,,,side]=response[id],t=age*speed,control=brace?.76:1
   const snap=Math.exp(-t*22)*(.34*Math.cos(33*t)+1.44*Math.sin(33*t))
   const follow=Math.exp(-t*15)*Math.sin(26*t)
   const steady=1-.63*aim,lens=steady*(1-(id===3?.55:.22)*aim)
   const climb=drift(age)
   const lift=riseGain*control*(strength*(snap+.22*follow)+climb),rock=control*twist*follow
   const gain=soft?0:rad
   return {pitch:.77*gain*lens*lift,yaw:-gain*lens*(.095*rock+control*side*climb*.138),
     bank:.43*gain*steady*rock,lift:steady*lift,rock:steady*rock,snap,follow}
 }
 return {reset,kick,sample}
}
