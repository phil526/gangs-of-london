import * as T from 'three'
import {gadgetFX} from './gadget-fx.js'

// Every shot and gadget from the last few seconds. Kill Cam and the match
// highlights draw them again from here. The live effects and their clocks are
// never touched, and nothing in this file can hit or score.
const shots=[],bursts=[]
const shotMemory=6,cloudLife=7,smokeLife=1.12
let serial=0
export function resetShots(){shots.length=bursts.length=0}
export function recordShot(a,from,to,t,{flash=true,strike=false,travel=0,lead=0}={}){
 while(shots.length&&(shots[0].t<t-shotMemory||shots.length>=600))shots.shift()
 const dir=to.clone().sub(from),length=dir.length()
 if(length<.01)return
 dir.multiplyScalar(1/length)
 // A player's own flash is drawn further out, to clear the camera.
 shots.push({a,t,dir,from:from.clone().addScaledVector(dir,-lead),to:to.clone(),flash,strike,travel,seed:++serial%997})
}
export function recordBurst(slot,from,at,t){
 while(bursts.length&&(bursts[0].t<t-cloudLife-shotMemory||bursts.length>=60))bursts.shift()
 bursts.push({slot,from:from?.clone(),at:at.clone(),t})
}
// Include the smoke that was already hanging in the air at the first frame.
export function shotsSince(t){
 return {shots:shots.filter(s=>s.t>=t-smokeLife),bursts:bursts.filter(b=>b.t>=t-cloudLife)}
}
export const retime=(clip,at)=>({shots:clip.shots.map(s=>({...s,t:at(s.t)})),bursts:clip.bursts.map(b=>({...b,t:at(b.t)}))})

const flashLife=.092,streakLife=.12,sparkLife=.4
const up=new T.Vector3(0,1,0),{clamp}=T.MathUtils
export function shotReplay(scene,{vapour,bloom},lights,settings){
 const root=new T.Group();root.name='Replay shots';root.visible=false
 const gadgets=gadgetFX(root,settings)
 scene.add(root)
 const pool=(n,hot)=>Array.from({length:n},()=>{
   const m=new T.Sprite(new T.SpriteMaterial({map:hot?bloom:vapour,transparent:true,depthWrite:false,
     blending:hot?T.AdditiveBlending:T.NormalBlending}))
   m.name=hot?'Replay flash':'Replay smoke';m.visible=false;root.add(m)
   return m
 })
 const flashes=pool(14,true),wisps=pool(56,false)
 function bars(material,limit,name){
   const m=new T.InstancedMesh(new T.BoxGeometry(),material,limit)
   m.frustumCulled=false;m.count=0;m.name=name;root.add(m)
   return m
 }
 const streaks=bars(new T.MeshBasicMaterial(),64,'Replay bullets')
 const sparks=bars(new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending}),180,'Replay sparks')
 const dummy=new T.Object3D(),tint=new T.Color(),a=new T.Vector3(),b=a.clone(),v=a.clone(),muzzle=a.clone(),side=a.clone()
 const eye=a.clone(),near=a.clone(),line=new T.Line3()
 const saved=[new T.Vector4(),new T.Vector4()]
 let flash=0,wisp=0
 // The same shot always draws the same way, whichever frame is asked for.
 const rand=(seed,n)=>{const x=Math.sin(seed*12.9898+n*78.233)*43758.5453;return x-Math.floor(x)}
 // Thin anything that passes close to the lens, so it never fills the picture.
 function bar(mesh,from,to,width,r,g,b2){
   if(mesh.count===mesh.instanceMatrix.count)return
   v.subVectors(to,from)
   const length=v.length()
   if(length<.001)return
   line.start.copy(from);line.end.copy(to);line.closestPointToPoint(eye,true,near)
   const gap=near.distanceTo(eye)
   if(mesh===sparks&&gap<1.2)return
   width*=clamp(gap/5,.12,1)
   dummy.position.copy(from).lerp(to,.5)
   dummy.scale.set(width,length,width)
   dummy.quaternion.setFromUnitVectors(up,v.multiplyScalar(1/length))
   dummy.updateMatrix()
   mesh.setColorAt(mesh.count,tint.setRGB(r,g,b2))
   mesh.setMatrixAt(mesh.count++,dummy.matrix)
 }
 function glow(at,size,age,seed){
   if(age>=flashLife||flash===flashes.length)return
   const m=flashes[flash++],f=age/flashLife
   m.visible=true;m.position.copy(at)
   m.scale.setScalar(size*(1+f*.62));m.material.opacity=1-f
   m.material.rotation=rand(seed,1)*6.28
 }
 function smoke(at,dir,sign,size,age,seed){
   const life=.74+rand(seed,2)*.37
   if(age>=life||wisp===wisps.length)return
   const m=wisps[wisp++],f=age/life
   v.copy(dir).multiplyScalar(sign*(.26+rand(seed,3)*.37))
   v.x+=rand(seed,4)*.34-.17;v.y+=.28+rand(seed,5)*.38;v.z+=rand(seed,6)*.34-.17
   m.visible=true;m.position.copy(at).addScaledVector(v,age)
   m.scale.setScalar(size*(.39+1.59*f));m.material.opacity=.85*(1-f)
   m.material.color.setRGB(.62+lights.burst.w*.14,.6,.55)
   m.material.rotation=rand(seed,7)*6.28+age*.49
 }
 function light(target,at,power){
   if(power>target.w)target.set(at.x,at.y,at.z,power)
 }
 // The shooter whose eyes we look through has a gun in the foreground, with
 // its own flash. Bring the bullet and the smoke round to that muzzle.
 function draw(clip,now,camera,viewer=null){
   eye.copy(camera.position)
   if(!root.visible){saved[0].copy(lights.burst);saved[1].copy(lights.impact)}
   clear(true);root.visible=true
   lights.burst.w=lights.impact.w=0
   for(let i=clip.shots.length-1;i>=0;i--){
     const s=clip.shots[i],age=now-s.t
     if(age<0||age>=smokeLife+s.travel)continue
     const first=s.a===viewer
     muzzle.copy(s.from)
     if(first){
       side.crossVectors(s.dir,up).normalize()
       muzzle.addScaledVector(side,-.03).addScaledVector(s.dir,.42);muzzle.y+=.07
     }
     const run=s.travel||streakLife,u=age/run
     if(u<1){
       // The head reaches the target first and the tail closes up behind it.
       a.copy(muzzle).lerp(s.to,s.travel?Math.max(0,u-.12):clamp((u-.3)/.7,0,1)**2)
       b.copy(muzzle).lerp(s.to,s.travel?u:Math.min(1,.35+u*2))
       if(s.travel)bar(streaks,a,b,.034,.3,1,.72)
       else bar(streaks,a,b,first?.055:.026,1,.84,.24)
     }
     if(s.flash){
       if(!first)glow(muzzle,.72,age,s.seed)
       smoke(muzzle,s.dir,1,first?.66:.74,age,s.seed)
       light(lights.burst,muzzle,3.65*Math.exp(-26*age))
     }
     if(!s.strike)continue
     a.copy(s.to).addScaledVector(s.dir,-.09)
     glow(a,.84,age,s.seed+.5)
     smoke(a,s.dir,-1,1.05,age,s.seed+.5)
     light(lights.impact,a,1.86*Math.exp(-18*age))
     if(age<sparkLife)for(let j=0;j<21;j++){
       const r=n=>rand(s.seed+j*.137,n),left=.108+r(1)*.29-age
       if(left<=0)continue
       const push=-(.35+r(2)*3.7),f=Math.min(1,left*5)
       side.copy(s.dir).multiplyScalar(push)
       side.x+=(r(3)-.5)*8.2;side.y+=r(4)*6.8-1.6;side.z+=(r(5)-.5)*8.2
       b.copy(s.to).addScaledVector(s.dir,-.09).addScaledVector(side,age);b.y-=6*age*age
       side.y-=12*age
       const length=Math.max(.042,side.length()*.048)*f
       a.copy(b).addScaledVector(side.normalize(),length)
       bar(sparks,b,a,.017*f,1,.24+.57*f,.045+.31*f*f)
     }
   }
   for(const mesh of [streaks,sparks]){
     mesh.instanceMatrix.needsUpdate=true
     if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
   }
   for(const c of clip.bursts){
     if(c.t>now)continue
     if(c.from)gadgets.bolt(c.slot,c.from,c.at,c.t)
     else gadgets.burst(c.slot,c.at,c.t)
   }
   gadgets.update(now)
 }
 function clear(keep=false){
   if(root.visible&&!keep){lights.burst.copy(saved[0]);lights.impact.copy(saved[1])}
   for(let i=0;i<flash;i++)flashes[i].visible=false
   for(let i=0;i<wisp;i++)wisps[i].visible=false
   flash=wisp=streaks.count=sparks.count=0
   gadgets.clear();root.visible=false
 }
 // How long ago this shooter last fired, for the kick of the gun in view.
 function since(clip,shooter,now){
   let age=Infinity
   for(const s of clip.shots)if(s.a===shooter&&s.flash&&s.t<=now)age=now-s.t
   return age
 }
 return {draw,clear:()=>clear(),since}
}
