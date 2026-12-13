import {sidePalm} from './poses.js'
import * as T from 'three'
import {paint} from './world.js'
import {heartbeat} from './audio.js'

const rand=Math.random,clamp=T.MathUtils.clamp
const up=new T.Vector3(0,1,0)
// Use the same short-lived lights on the architecture and foreground.
// Mist stays in world space so walking through it clears the player's view.
export function matchEffects(scene){
 const lights={burst:new T.Vector4(0,0,0,0),impact:new T.Vector4(0,0,0,0)}
 const root=new T.Group()
 scene.add(root)
 const vapour=paint(128,128,c=>{
   for(let i=0;i<65;i++){
     const a=rand()*6.28,r=rand()*46,x=64+r*Math.cos(a),y=64+r*Math.sin(a)
     const g=c.createRadialGradient(x,y,1,x,y,13+rand()*13)
     g.addColorStop(0,'#ffffff38');g.addColorStop(1,'#ffffff00')
     c.fillStyle=g;c.fillRect(0,0,128,128)
   }
 })
 const bloom=paint(128,128,c=>{
   const g=c.createRadialGradient(64,64,1,64,64,64)
   g.addColorStop(0,'#fffce4');g.addColorStop(.16,'#ffcd65df')
   g.addColorStop(.39,'#ff9c385a');g.addColorStop(1,'#ff641000')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const wisps=Array.from({length:32},(_,i)=>{
   const hot=i<6
   const m=new T.Sprite(new T.SpriteMaterial({map:hot?bloom:vapour,transparent:true,
     depthWrite:false,blending:hot?T.AdditiveBlending:T.NormalBlending}))
   root.add(m);m.visible=false
   return {m,hot,v:new T.Vector3()}
 })
 let next=0,flare=0,cursor=0
 function emit(pos,dir,time,size,hot=false){
   const w=wisps[hot?flare++%6:6+next++%26]
   w.m.visible=true;w.m.position.copy(pos)
   w.start=time;w.size=size;w.life=hot?.092:.74+rand()*.37
   w.v.copy(dir).multiplyScalar(hot?.04:.26+rand()*.37)
   w.v.y+=hot?0:.28+rand()*.38
   w.v.x+=rand()*.34-.17;w.v.z+=rand()*.34-.17
   w.m.material.rotation=rand()*6.28
   w.m.scale.setScalar(size*(hot?1:.39))
   w.m.material.opacity=hot?1:.52
 }
 const trail=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending}),96)
 trail.frustumCulled=false;trail.count=0;root.add(trail)
 const dummy=new T.Object3D(),tint=new T.Color(),direction=new T.Vector3()
 const flecks=Array.from({length:96},()=>({p:new T.Vector3(),v:new T.Vector3(),end:-1}))
 const delta=new T.Vector3()
 function flash(from,to,t,local){
   delta.subVectors(to,from).normalize()
   const power=local?4.9:3.65
   if(local||lights.burst.w<power)lights.burst.set(from.x,from.y,from.z,power)
   if(!local)emit(from,delta,t,.72,true)
   emit(from,delta,t,local?.66:.74)
 }
 function strike(from,to,t){
   delta.subVectors(from,to).normalize()
   const pos=to.clone().addScaledVector(delta,.09)
   lights.impact.set(pos.x,pos.y,pos.z,1.86)
   emit(pos,delta,t,.84,true)
   emit(pos,delta,t,1.05)
   for(let j=0;j<21;j++){
     const q=flecks[cursor++%flecks.length]
     q.p.copy(pos)
     q.v.copy(delta).multiplyScalar(.35+rand()*3.7)
     q.v.x+=(rand()-.5)*8.2;q.v.y+=rand()*6.8-1.6;q.v.z+=(rand()-.5)*8.2
     q.end=t+.108+rand()*.29
   }
 }
 function advance(now,dt){
   lights.burst.w*=Math.exp(-dt*26);lights.impact.w*=Math.exp(-dt*18)
   for(const w of wisps)if(w.m.visible){
     const a=(now-w.start)/w.life
     if(a>=1){w.m.visible=false;continue}
     w.m.position.addScaledVector(w.v,dt)
     w.m.scale.setScalar(w.size*(w.hot?1+a*.62:.39+1.59*a))
     w.m.material.opacity=(w.hot?1:.52)*(1-a)
     if(!w.hot){
       w.m.material.color.setRGB(.62+lights.burst.w*.14,.6,.55)
       w.m.material.rotation+=dt*.49
     }
   }
   for(const q of flecks)if(q.end>now){
     q.v.y-=dt*12;q.p.addScaledVector(q.v,dt)
   }
 }
 function update(now){
   trail.count=0
   for(const q of flecks)if(q.end>now){
     const f=Math.min(1,(q.end-now)*5)
     dummy.position.copy(q.p)
     dummy.scale.set(.024*f,Math.max(.042,q.v.length()*.048)*f,.024*f)
     dummy.quaternion.setFromUnitVectors(up,direction.copy(q.v).normalize())
     dummy.updateMatrix()
     trail.setColorAt(trail.count,tint.setRGB(1,.24+.57*f,.045+.31*f*f))
     trail.setMatrixAt(trail.count++,dummy.matrix)
   }
   trail.instanceMatrix.needsUpdate=true
   if(trail.instanceColor)trail.instanceColor.needsUpdate=true
 }
 function clear(){
   for(const w of wisps)w.m.visible=false
   for(const q of flecks)q.end=-1
   trail.count=0;lights.burst.w=lights.impact.w=0
 }
 return {flash,strike,advance,update,clear,lights}
}

// The time series is sampled at a fixed rate, independent of frame rate.
// Each beat drives both the line on the display and the effects mixer.
export function monitor(){
 const el=document.getElementById('pulse'),c=el.getContext('2d')
 const shade=document.getElementById('injury'),g=shade.getContext('2d')
 const history=new Float32Array(180)
 let phase=0,elapsed=0,head=0,bpm=72,alarm=0,roll=0,side=1,breath=0,injury=0
 function sample(t){
   const peak=(x,w)=>Math.exp(-(((t-x)/w)**2))
   return .14*peak(.8,.05)-.22*peak(.93,.02)+peak(.977,.021)-.44*peak(.022,.022)+.24*peak(.26,.067)
 }
 function reset(){
   phase=elapsed=head=alarm=roll=breath=injury=0;bpm=72
   for(let i=0;i<history.length;i++)history[i]=sample((4+(i+1-history.length)*bpm/3600)%1)
   g.clearRect(0,0,800,450);shade.style.opacity=0
 }
 function hit(angle){
   alarm=1;roll=1;injury=1
   side=Math.sin(angle)>=0?1:-1
   // Directional tint around the screen. Leave the centre clear.
   g.clearRect(0,0,800,450)
   g.save();g.translate(400,225);g.scale(400,225);g.rotate(angle)
   const wash=g.createRadialGradient(0,-1,.13,0,-1,1)
   wash.addColorStop(0,'#c51318a6');wash.addColorStop(.52,'#8b000345');wash.addColorStop(1,'#61071500')
   g.fillStyle=wash;g.fillRect(-1.5,-1.5,3,3)
   g.restore()
 }
 function tick(dt,hp,motion,sprint,dead){
   const loss=1-hp*.01
   alarm*=Math.exp(-dt*1.18);roll*=Math.exp(-dt*8);injury*=Math.exp(-dt*1.6)
   const goal=Math.min(168,72+22*motion+43*sprint+52*loss+29*alarm)
   bpm=dead?0:bpm+(goal-bpm)*(1-Math.exp(-dt*(goal>bpm?2.62:.42)))
   breath+=dt*(1.85+.027*(bpm-72))
   phase+=dt*bpm/60
   if(phase>=1){
     phase-=1
     const strength=clamp((bpm-93)/80+loss*.43,0,1)
     if(strength>.04)heartbeat(strength)
   }
   elapsed+=dt
   while(elapsed>=1/60){
     elapsed-=1/60
     const t=(phase+1-elapsed*bpm/60)%1
     history[head]=dead?0:sample(t)
     head=(head+1)%history.length
   }
 }
 function display(hp,dead){
   const label=Math.ceil(hp)+'% health, '+Math.round(bpm)+' beats per minute'
   if(el.ariaLabel!==label)el.ariaLabel=label
   const col=dead||hp<=30?'#ff625d':hp<60?'#ffc270':'#9af6d9'
   const beat=Math.exp(-phase*10)
   shade.style.opacity=dead?.67:Math.min(1,injury+Math.max(0,55-hp)*(.004+.005*beat))
   c.clearRect(0,0,540,136)
   c.fillStyle=dead?'#390e15ee':'#041315dc';c.fillRect(0,0,540,136)
   c.strokeStyle=col+'83';c.lineWidth=2;c.strokeRect(1,1,538,134)
   c.fillStyle=col+'15'
   for(let j=18;j<530;j+=18)c.fillRect(j,49,1,74)
   for(let j=50;j<130;j+=18)c.fillRect(14,j,512,1)
   c.fillStyle=col;c.font='24px B';c.textAlign='left'
   c.fillText('HEALTH',17,32);c.fillText('PULSE',326,32);c.fillText('BPM',474,32)
   c.font='bold 32px monospace';c.fillText(Math.ceil(hp)+'%',119,34)
   c.textAlign='right';c.fillText(Math.round(bpm),463,34)
   c.lineWidth=3;c.strokeStyle=col;c.beginPath()
   for(let j=0;j<history.length;j++)c.lineTo(18+2.8*j,94-39*history[(head+j)%history.length])
   c.stroke()
   c.fillStyle=col;c.beginPath();c.arc(520,94-39*history[(head+179)%180],4+beat*2,0,Math.PI*2);c.fill()
 }
 return {reset,hit,tick,display,get rate(){return bpm},get tilt(){return side*roll},get sway(){return Math.sin(breath)*(.002+.000078*(bpm-72))},get side(){return side}}
}

// The camera follows a small part of the movement. The hands take the
// sharper impulse and the wrist trails it. All offsets are presentation only.
export function handMotion(){
 const grip=new T.Vector3(-.09,-.16,-.39),offset=new T.Vector3()
 let strength=1,last=-Infinity,twist=0,stress=0,index=0
 function reset(){
   last=-Infinity
   twist=stress=index=0
 }
 function kick(now,power=1){
   strength=power
   // Preserve the tail of the previous movement across closely spaced beats.
   twist*=Math.exp(-14*(now-last))
   twist+=Math.sin(++index*2.4)*.83+.17
   stress=Math.min(1,stress+.36)
   last=now
 }
 function pose(dt,now,gun,cam,aim,load,vitals,handActivity){
   const t=now-last
   stress*=Math.exp(-dt*3.9)
   const strain=clamp((vitals.rate-80)/68,0,1)+Math.abs(vitals.tilt)*.6
   // A fast lift, a softer return past neutral and a delayed wrist follow-through.
   const snap=t<.5?Math.exp(-t*22)*(.45*Math.cos(33*t)+1.68*Math.sin(33*t)):0
   const follow=t<.5?Math.exp(-t*15)*Math.sin(26*t):0
   const roll=twist*follow
   const steady=1-.63*aim
   const pulse=stress*.85+strain
   // A shot or hit briefly overrides a steady pose. Elevated pulse alone
   // shouldn't keep the wrist shaking after the player stops moving.
   const activity=Math.max(handActivity,1-T.MathUtils.smoothstep(t,.25,.6),Math.abs(vitals.tilt))
   const tremor=(.0015+.008*pulse)*steady*(1-.75*load)*activity
   const x=tremor*(Math.sin(now*41)+.55*Math.sin(now*57.3))
   const y=tremor*(Math.cos(now*47.3)+.48*Math.sin(now*32))
   const lift=strength*steady*(snap+.25*follow)
   const rock=steady*roll
   if(gun.gloves){
     const flick=t<.32?Math.exp(-t*17)*Math.sin(32*t):0
     gun.root.rotation.x+=.33*flick
     gun.root.rotation.z-=.077*flick
     gun.root.position.y+=.081*flick
   }
   gun.root.position.z+=.089*lift
   gun.root.position.y+=.021*lift+.48*y
   gun.root.position.x+=.025*rock+.65*x
   gun.root.rotation.x+=.103*lift+y
   gun.root.rotation.y+=.034*rock+x
   gun.root.rotation.z+=.081*rock+.027*lift+1.4*x-.61*y
   cam.rotation.x+=.015*lift
   cam.rotation.z+=.012*rock

   // Rotate around the gloved palm so the watch and sleeve can move
   // independently without pulling the fingertips away during the animation.
   const wrist=(1-load)*steady
   const pivot=gun.gloves?sidePalm:grip
   offset.copy(pivot).applyQuaternion(gun.hand.quaternion)
   gun.hand.rotation.x+=wrist*(.097*follow-.056*snap)+y
   gun.hand.rotation.z+=wrist*(.086*roll-.04*snap)+1.8*x
   gun.hand.position.add(offset)
   gun.hand.position.sub(offset.copy(pivot).applyQuaternion(gun.hand.quaternion))
 }
 return {reset,kick,pose}
}
