// Each edge gets a sheltered position and one or two places to reappear.
// Destinations use the same collision radius as walking.
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function shelterPoints(blockers,free,ground=()=>0,{upper=false,minHeight=1.34}={}){
 const points=[]
 for(const b of blockers){
   const height=b.h-(upper?ground(b.z):0)
   if(b.stair||height<minHeight||Math.min(b.w,b.d)<.36||b.w>12)continue
   for(const [nx,nz] of [[0,1],[0,-1],[1,0],[-1,0]]){
     const span=(nx?b.d:b.w)*.5
     if(span<.48)continue
     const pad=(nx?b.w:b.d)*.5+.79
     function point(t){return {x:b.x+nx*pad+nz*t,z:b.z+nz*pad-nx*t,y:ground(b.z+nz*pad-nx*t),upper}}
     const low=b.h-ground(b.z)<1.57
     for(const side of [-1,1]){
       const hide=point(side*Math.max(0,span-.62))
       const edge=point(side*(span+.67))
       if(!free(hide.x,hide.z))continue
       const open=free(edge.x,edge.z)
       if(!low&&!open)continue
       points.push({b,nx,nz,hide,edge:open?edge:null,low,side,head:height<1.34?1.03:1.27})
     }
   }
 }
 return points
}
export function resetCover(a){
 Object.assign(a,{cover:null,waitCover:.65+.41*a.n,duck:0,running:0,bank:0,startle:0,pressure:null,fallPose:null})
}
// Verify the actual prop obscures the lowered pose. No invulnerability is
// granted by the animation or by the bot state.
function screened(slot,other,eye){
 const {hide,b,nx,nz,head}=slot
 const facing=(hide.x-other.x)*nx+(hide.z-other.z)*nz
 if(facing<=1.05)return false
 const t=.8/facing
 const x=hide.x+(other.x-hide.x)*t,z=hide.z+(other.z-hide.z)*t
 return Math.abs((x-b.x)*nz+(z-b.z)*nx)<(nx?b.d:b.w)*.5-.16&&hide.y+head+(eye(other)-hide.y-head)*t<b.h
}
function choose(a,enemy,world){
 const {actors,eye,clearWalk,sight}=world
 const spots=a.upper?world.roof:world.spots
 let best=null,score=12
 for(const spot of spots){
   const {hide,edge,side,low}=spot
   const d=gap(a,hide)
   if(d>10.5||d>score+1||!screened(spot,enemy,eye))continue
   if(actors.some(o=>o!==a&&!o.dead&&o.upper===a.upper&&((o.cover&&gap(o.cover.hide,hide)<1.3)||gap(o,hide)<.84)))continue
   if(!clearWalk(a,hide))continue
   const rise=low&&sight(hide,enemy,hide.y+1.62)
   if(!rise&&(!edge||!clearWalk(hide,edge)||!sight(edge,enemy,edge.y+1.62)))continue
   const weight=d+(rise?-.65:0)+Math.random()*.76
   if(weight>=score)continue
   score=weight
   best={hide,show:rise?hide:edge,side,rise,spot,phase:'dash',age:0,enemy}
 }
 return best
}
function release(a){
 a.cover=null;a.route=null;a.repath=0;a.waitCover=1.5+Math.random()*1.7
}
export function moveForCover(a,enemy,visible,d,dt,world){
 a.waitCover-=dt
 a.startle=Math.max(0,a.startle-dt)
 const pushed=a.pressure
 a.pressure=null
 if(a.riding||a.roaming||(a.upper&&!world.roof))return null
 if(!a.cover&&a.waitCover<=0&&((visible&&d<30&&d>3)||pushed)){
   a.cover=choose(a,pushed||enemy,world)
   a.waitCover=.38+Math.random()*.25
   if(!a.cover&&pushed)a.startle=.46
 }
 const c=a.cover
 if(!c)return null
 c.age+=dt
 if(c.enemy.dead||gap(a,c.enemy)<2||c.age>2.8){release(a);return null}
 function change(phase){c.phase=phase;c.age=0}
 if(c.phase==='dash'&&gap(a,c.hide)<.23)change('hide')
 if((c.phase==='hide'||c.phase==='tuck')&&c.age>.31&&world.sight(c.enemy,a)){
   release(a);a.waitCover=.32;return null
 }
 if(c.phase==='hide'&&c.age>.91+a.n*.12)change('peek')
 if(c.phase==='peek'&&(c.age>1.08||pushed&&c.age>.44))change('return')
 if(c.phase==='return'&&gap(a,c.hide)<.2)change('tuck')
 if(c.phase==='tuck'&&c.age>.65){release(a);return null}
 const peek=c.phase==='peek',dash=c.phase==='dash'
 const pos=peek?c.show:c.hide
 const r=gap(a,pos),speed=dash?5.92:3.48
 const f=Math.min(speed,10*r)/Math.max(.001,r)
 const crouch=peek?0:dash?Math.max(0,1-r*.7):1
 return {vx:(pos.x-a.x)*f,vz:(pos.z-a.z)*f,crouch,run:dash&&r>1,bank:peek&&!c.rise?c.side:0,
   engage:peek&&r<.45&&a.duck<.33,enemy:c.enemy}
}
