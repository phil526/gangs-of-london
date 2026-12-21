import {gadgetLayer} from './audio.js'

// Each colour keeps its pitch across cues. The simulation calls these
// directly so pausing never leaves a delayed burst or recharge queued.
const pitches=[659,220,440,740,554]
export function gadgetSound(slot,event,tone,at){
 // Use the recorded smoke hiss or stun transient under the new cues.
 if(slot===13||slot===14){
   if(event==='burst'){
     if(slot===13)tone(165,82,.53,.064,'triangle')
     else tone(1490,956,.35,.034,'sine')
   }
   slot=slot===13?7:5
 }
 const note=pitches[slot-5]
 if(!note)return
 if(event!=='ready'&&gadgetLayer(slot,at,event))return
 if(event==='ready'){
   tone(note,note*1.5,.16,.075,'triangle')
   tone(note*2,note*3,.11,.035)
 }else if(event==='launch'&&slot<=7){
   tone(note*.45,note*1.3,.22,.105,'triangle')
   tone(200,96,.09,.073)
 }else if(event==='burst'&&slot<=7){
   if(slot===5){
     for(const harmonic of [1,1.5,2])tone(note*harmonic,1320*harmonic,.32,.069)
   }else if(slot===6){
     tone(note,42,.31,.26,'triangle')
     tone(105,38,.39,.19)
     tone(465,92,.085,.075,'sawtooth')
   }else if(slot===7){
     tone(note,155,.38,.13,'triangle')
     tone(note*.5,760,.34,.086)
   }
 }else if(event==='pulse'&&slot===8){
   tone(note,123,.097,.083,'square')
   tone(138,660,.13,.13,'triangle')
 }else if(event==='pulse'&&slot===9){
   tone(note*3,note*.45,.24,.112,'sawtooth')
   tone(note*1.5,110,.19,.134)
 }
}
