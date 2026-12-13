import {Euler,Vector3,MathUtils} from 'three'

// Wrist targets and elbow directions in jacket space. The rig consumes these
// synchronously, so all five performers can share the same scratch pose.
const pose={hands:[0,1].map(()=>({position:new Vector3(),pole:new Vector3(),rotation:new Euler()}))}
const {sin,cos,PI}=Math
const ease=MathUtils.smoothstep
function fist(s,x,y,z,elbowX,elbowY,elbowZ,pitch,roll){
 const hand=pose.hands[s>0?1:0]
 hand.position.set(s*x,y,z)
 hand.pole.set(s*elbowX,elbowY,elbowZ)
 hand.rotation.set(pitch,-s*.16,s*roll)
}

// Keep each trainer on its own mark as the pelvis shifts. Only the
// dancing player lifts a foot, transferring weight to the other leg first.
function stance(char,width,stagger,step){
 const {p,legs,knees,feet}=char
 for(let i=0;i<2;i++){
   const s=i?1:-1,leg=legs[i],lift=Math.max(0,s*step)**2
   leg.position.set(p.position.x+s*.101,p.position.y,p.position.z)
   const dx=s*width-leg.position.x,dz=s*stagger+.085*lift-leg.position.z
   const dy=p.position.y-.087-.137*lift
   const bend=Math.acos(MathUtils.clamp((dx*dx+dy*dy+dz*dz-.428**2-.401**2)/(2*.428*.401),-1,1))
   const hip=Math.atan2(.401*sin(bend),.428+.401*cos(bend))
   leg.rotation.set(-Math.atan2(dz,Math.hypot(dx,dy))-hip,0,Math.atan2(dx,dy),'ZXY')
   knees[i].rotation.set(bend,0,0)
   feet[i].rotation.set(-bend-leg.rotation.x+.16*lift,0,-leg.rotation.z)
   const shadow=char.contact[i]
   shadow.visible=true
   shadow.position.set(s*width,.024,s*stagger+.045)
   shadow.scale.setScalar(.48-.19*lift)
 }
 char.shade.scale.setScalar(1)
 char.shade.position.set(0,.026,0)
}

export function celebrate(char,slot,t){
 const {p}=char
 const beat=t*PI*3.2+slot*.71,sway=sin(.5*beat),bounce=.5+.5*cos(beat)
 let width=.195,stagger=.054,step=0,turn=0
 pose.clap=false
 pose.tilt=.046*sway
 pose.nod=.052*sin(beat-.43)
 if(slot===2){
   // MVP raises both fists, draws them to the chest and drives up again.
   // The legs lead the hands and the chin follows the top of the arc.
   const lift=u=>ease(cos((t+u)*PI*1.23),-.87,.52)
   const rise=lift(.085),reach=lift(0)
   width=.239
   p.position.set(.024*sway,.78+.099*rise,-.047*(1-rise))
   p.rotation.set(.174-.29*rise,.129*sway,.047*cos(.5*beat),'YXZ')
   turn=.23*sin(2.18*t)
   pose.nod=.138-.27*lift(-.077)
   for(const s of [-1,1]){
     const up=lift(s*.038),arc=4*up*(1-up)
     fist(s,.124+.252*up+.057*arc,1.302+.547*up+.01*s*sway,
       .277-.153*up+.07*arc,.8,-.75+.48*reach,-.36,-.18-.29*up,-.25)
   }
 }else if(slot===0){
   // An outside fist pumping skyward with a counter-swing across the body.
   const up=ease(cos(beat*.78),-.92,.67)
   p.position.set(-.051*sway,.818+.056*up,-.02)
   p.rotation.set(.126-.184*up,.18-.31*up,.07+.087*up,'YXZ')
   turn=.15+.28*sway
   fist(-1,.263+.117*up,1.445+.398*up,.289-.171*up,.73,-.48,-.44,-.37,-.22)
   fist(1,.095+.121*up,1.289-.245*up,.274-.107*up,.81,-.73,-.35,.35,.24)
 }else if(slot===1){
   // Applaud towards the centre, with a short contact and slower release.
   const spread=ease(cos(t*PI*4.33),-.87,.87)
   p.position.set(.042*sway,.842+.028*bounce,0)
   p.rotation.set(.064+.032*spread,.29+.11*sway,-.05*sway,'YXZ')
   turn=.34+.21*sway
   pose.clap=true
   for(const s of [-1,1]){
     fist(s,.034+.224*spread,1.305+.078*sway+.028*spread,
       .438-.067*spread,.45,-1,-.3,.36,-.09*spread)
     pose.hands[s>0?1:0].rotation.y=0
   }
 }else if(slot===3){
   // Two-step with alternating shoulders, elbows and high knees.
   step=sin(.5*beat-.39)
   width=.159
   p.position.set(-.106*sway,.779+.061*(1-bounce),-.031)
   p.rotation.set(.13+.072*bounce,.39*sway,-.117*sway,'YXZ')
   turn=-.183-.246*sway
   pose.nod=.129*sin(beat-.54)
   for(const s of [-1,1]){
     const up=.5+.5*s*sin(.5*beat+.46)
     fist(s,.228-.116*up,1.018+.448*up,.147+.226*up,.86,-.75,-.52,.1-.52*up,.35)
   }
 }else{
   // Hold a double biceps pose, dipping to wind up before the next flex.
   const flex=ease(cos(2.81*t),-.97,.12)
   width=.226;stagger=-.06
   p.position.set(.046*sway,.821+.044*flex,-.014)
   p.rotation.set(.127-.191*flex,-.12+.267*sway,.062*sway,'YXZ')
   turn=-.159+.28*sway
   pose.nod-=.109*flex
   for(const s of [-1,1]){
     fist(s,.172+.081*flex,1.078+.541*flex+.038*s*sway,
       .227+.104*sin(PI*flex),1,-.49,-.56,-.61*flex,.42*flex)
   }
 }
 stance(char,width,stagger,step)
 pose.smile=.8+.17*bounce-.81*pose.nod
 char.lod(3,turn,.35,beat*.5,0,-pose.nod,0,0,0,0,t,pose)
}
