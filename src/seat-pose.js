// The same motion plays backwards on entry. All targets are in metres in the
// car frame with +X towards the open door, mirrored for the passenger side.
import {MathUtils,Vector3,Euler,Quaternion} from 'three'

const {sin,cos,PI}=Math
const {lerp,smoothstep}=MathUtils
const target=new Vector3(),pole=new Vector3(),grip=new Quaternion(),angles=new Euler()

// Shape-preserving cubic interpolation. A repeated coordinate holds a foot
// planted, while the other channels continue smoothly through that key.
function track(...frames){
 const values=frames[0].slice(1)
 function slope(i,j){
   const a=frames[i],b=frames[i+1]
   return (b[j]-a[j])/(b[0]-a[0])
 }
 const tangent=frames.map((row,i)=>row.map((_,j)=>{
   if(!i||i===frames.length-1)return 0
   const a=slope(i-1,j),b=slope(i,j)
   return a*b>0?2*a*b/(a+b):0
 }))
 return t=>{
   let i=0
   while(i<frames.length-2&&frames[i+1][0]<t)i++
   const a=frames[i],b=frames[i+1],dt=b[0]-a[0],u=(t-a[0])/dt
   for(let j=1;j<a.length;j++){
     values[j-1]=lerp(a[j],b[j],u*u*(3-2*u))
       +dt*u*(1-u)*((1-u)*tangent[i][j]-u*tangent[i+1][j])
   }
   return values
 }
}

// Phase, hips XYZ, pelvis yaw, chest yaw, forward bend and glance.
// Lead with the eyes, fold under the rail, then transfer weight to the
// planted foot. Step aft of the door swing before pulling it shut.
const body=track(
 [0,  .41,.38, 0,   0,   .12,.57,.17],
 [.13,.43,.38,-.02, .16, .61,.74,.44],
 [.26,.54,.395,-.05,.72,1.17,.87,.27],
 [.39,.78,.45,-.04,1.19,1.34,.86,.12],
 [.51,1.03,.56,.01,1.42,1.58,.79,-.14],
 [.61,1.29,.733,.11,1.54,1.47,.57,-.44],
 [.71,1.45,.874,.225,1.29,1.04,.36,-.61],
 [.79,1.61,.905,.398,.61,.556,.447,-.46],
 [.87,1.72,.948,.721,.17,-.54,.38,-.39],
 [.92,1.74,.94,.697,.08,-.71,.31,-.41],
 [1, 1.76,.978,.55,.48,.48,.044,0]
)
// Phase, ankle XYZ, foot yaw, toe pitch. Clear the sill on each pass.
const lead=track(
 [0,.535,.329,-.654,.1,-.24],
 [.14,.65,.366,-.523,.41,-.11],
 [.24,.878,.423,-.31,.84,.09],
 [.33,1.194,.341,-.093,1.11,.26],
 [.436,1.356,.102,.134,1.29,0],
 [.636,1.356,.102,.134,1.29,0],
 [.714,1.437,.201,.31,.93,.39],
 [.82,1.845,.102,.809,.035,0],
 [.936,1.845,.102,.809,.035,0],
 [1,1.835,.102,.676,.588,0]
)
const trail=track(
 [0,.293,.329,-.643,.01,-.22],
 [.25,.347,.329,-.636,.1,-.17],
 [.4,.581,.389,-.405,.44,.08],
 [.52,.958,.434,-.243,.94,.27],
 [.63,1.248,.23,-.033,1.21,.36],
 [.709,1.476,.102,.371,.78,0],
 [.771,1.476,.102,.371,.43,0],
 [.835,1.526,.172,.646,-.04,.27],
 [.892,1.604,.102,.691,-.15,0],
 [1,1.687,.102,.42,.372,0]
)

export function seatPose({root,rig,shade,neck,head,reach,poseArms},car,side,t,model,time,open){
 const {pelvis,chest,legs,arms}=rig
 const [x,y,z,yaw,twist,bend,glance]=body(t)
 const electric=model===3,low=model===1
 const tucked=1-smoothstep(t,.29,.54)
 const back=z-(electric?.094:0)*(1-smoothstep(t,.52,.69))
 const height=y+tucked*(electric?.05:low?-.013:.012)
 const facing=side*yaw,c=cos(facing),s=sin(facing)
 const idle=smoothstep(t,.91,1),breath=sin(time*2.8)
 root.rotation.y=-car.yaw-facing
 root.position.set(car.x+side*x*cos(car.yaw)-back*sin(car.yaw),.018,
    car.z+side*x*sin(car.yaw)+back*cos(car.yaw))
 shade.scale.setScalar(smoothstep(t,.31,.67))
 pelvis.position.set((.006*breath+.018)*idle,height-.018,0)
 pelvis.rotation.set(0,-.116*idle,.025*idle,'YXZ')
 chest.position.copy(pelvis.position).add(target.set(0,.07,.002).applyQuaternion(pelvis.quaternion))
 const lean=-bend+tucked*(electric?.29:low?-.091:0)+.008*breath
 chest.rotation.set(lean,side*(yaw-twist)-.09*idle,-.034*idle-.12*side*sin(t*PI*2),'YXZ')
 neck.rotation.set(-lean*(.45+.28*idle)+.016*breath-.19*sin(t*PI),
    -side*glance+(.09*.88+.075*sin(time*1.16))*idle,.034*idle,'YXZ')
 head.userData.expression(time,side*glance,0,0,0)

 function local(px,py,pz){
   const dx=side*(px-x),dz=pz-back
   return target.set(c*dx+s*dz,py-.018,c*dz-s*dx)
 }
 for(const leg of legs){
   const {shoe,shade,side:k}=leg
   const [px,py,pz,turn,toe]=(k===side?lead:trail)(t)
   shoe.position.copy(local(px,py,pz)).lerp(target.set(k*.126,.084,k*.081),idle)
   const angle=side*(yaw-turn)
   // Keep the knee above a level thigh until the shoe clears the sill.
   const lift=1-smoothstep(t,k===side?.27:.45,k===side?.46:.65)
   const spread=k===side?.69*smoothstep(t,.08,.23)*(1-smoothstep(t,.28,.43)):0
   reach(leg,shoe.position,pole.set(k*(.19+spread)-.36*sin(angle)*(1-idle),lift,-1))
   shoe.rotation.set(toe,PI+lerp(angle,-k*.108,idle),0,'YXZ')
   shade.position.x=shoe.position.x
   shade.position.z=shoe.position.z-.051
   shade.scale.setScalar(1-smoothstep(shoe.position.y,.089,.359))
 }

 // Start from relaxed arms. Each hand can release its contact separately
 // without disturbing the walk pose or the shoulder of the opposite arm.
 poseArms(rig,0,0,0,breath,0,0,0,0)
 const angle=1.2*open,dx=cos(angle),dz=sin(angle)
 for(const arm of arms){
   const {hand,side:k}=arm
   let weight,pitch,turn
   if(k===side){
     // Push the inner pull away, releasing as the door swings wide.
     weight=1-smoothstep(t,.17,.49)
     pitch=-.37;turn=side*(yaw-1.32+angle*.46)
     local(.88-.203*dx+.65*dz,.659,-.84+.203*dz+.65*dx)
   }else{
     const catchDoor=smoothstep(t,.54,.705)
     weight=1-(electric?smoothstep(t,.81,.964):smoothstep(t,.897,.993))
     // Brace on the seat, then take the trailing edge just below the glass.
     const slide=smoothstep(t,.715,.86)
     const span=electric?.976:lerp(.986,1.414,slide)
     const across=lerp(-.143,.048,smoothstep(t,.779,.908))
     const rim=.88+across*dx+span*dz
     const edge=-.84-across*dz+span*dx
     const waist=[.873,.835,.873,.937][model]
     const brace=smoothstep(t,.13,.48)
     local(lerp(.263+.55*brace,rim,catchDoor),
       lerp(.785-.361*brace,waist+.181-.123*slide,catchDoor),
       lerp(-.419+.604*brace+back*(1-brace),edge+.055,catchDoor))
     turn=side*catchDoor*(yaw+angle-1.57*(1-slide))
     pitch=lerp(-1.21,-.27-.47*slide,catchDoor)
   }
   if(weight<=0)continue
   hand.position.lerp(target,weight)
   reach(arm,hand.position,pole.set(k*.19,-weight*.68,1-weight*.47))
   grip.setFromEuler(angles.set(pitch,turn,k*.29,'YXZ'))
   hand.quaternion.slerp(grip,weight)
 }
}
