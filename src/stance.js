// One crouch gesture across all input devices. Get behind cover on the
// first frame. When already low, defer standing until release so holding
// from a crouch never lifts the player's head above cover.
export const proneDelay=.45
export class StanceHold {
 constructor(){this.clear()}
 clear(){this.active=false;this.elapsed=0;this.startedLow=false}
 update(dt,pressed,held,low){
   if(pressed){
     this.active=true
     this.startedLow=low
     this.elapsed=0
   }
   if(!this.active)return ''
   const action=pressed&&!this.startedLow?'crouch':''
   if(!held){
     const tap=this.startedLow
     this.clear()
     return tap?'tap':action
   }
   this.elapsed+=dt
   if(this.elapsed+1e-9<proneDelay)return action
   this.clear()
   return 'prone'
 }
}
