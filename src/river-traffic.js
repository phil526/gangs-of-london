// Four evenly spaced commuter boats share a clockwise loop. The ferries and
// their motor sounds use the same simulation clock, including after a pause.
const west=246,east=724,straight=east-west,bend=7*Math.PI,lap=2*(straight+bend)
export function riverBoat(time,index,target){
 let d=(448-west+6*time+index*lap/4)%lap
 const back=d>=straight+bend
 if(back)d-=straight+bend
 const turn=Math.max(0,d-straight)/7
 const dx=Math.cos(turn),dz=Math.sin(turn)
 const along=Math.min(d,straight)+7*dz
 target.x=back?east-along:west+along
 target.z=450+(back?7:-7)*dx
 target.dx=back?-dx:dx
 target.dz=back?-dz:dz
 return target
}
