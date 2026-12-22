import * as T from 'three'
import {paint} from './world.js'

// Paint the same stylised, irregular drops on the screen and in the scene.
function drop(c,x,y,r,angle,stretch){
 c.save()
 c.translate(x,y);c.rotate(angle);c.scale(stretch,1)
 c.fillStyle=Math.random()<.48?'#8a0012':'#c41223'
 c.beginPath()
 for(let i=0;i<14;i++){
   const a=i*Math.PI/7,d=r*(.76+.38*Math.random())
   c.lineTo(d*Math.cos(a),d*Math.sin(a))
 }
 c.closePath();c.fill();c.restore()
}

// Drops on the lens for the grey moment after a knockout. The same hit always
// leaves the same pattern, round the edges and heaviest on the side it came from.
export const bloodLevels=['light','moderate','gore']
const lensFade=.284,coverage=[1,1.75,2.9]
function lensPattern(angle,seed,level){
 const rand=()=>(seed=seed*16807%2147483647)/2147483647,drops=[]
 const add=(x,y,r,turn,run)=>{
   const p=new Path2D();for(let i=0;i<16;i++){const a=i*Math.PI/8,d=r*(.78+.34*rand());p.lineTo(d*Math.cos(a)*run,d*Math.sin(a))}
   p.closePath();drops.push({x,y,r,turn,p,tone:Math.floor(rand()*4),slide:0})
 }
 for(let i=0;i<30*coverage[level];i++){
   const a=rand()<.62?angle+(rand()-.5)*2.3:rand()*Math.PI*2,far=.74+.36*rand(),x=480+500*far*Math.sin(a),y=270-292*far*Math.cos(a)
   const r=2.2+13*rand()**2.6;add(x,y,r,a-1.57,1+rand()*.7)
   for(let j=0;j<4;j++)add(x+(rand()-.5)*70,y+(rand()-.5)*62,.7+rand()*2.4,a-1.57,1+rand())
 }
 // A few of the heavier drops run down the glass.
 drops.filter(d=>d.r>6&&d.y<430).slice(0,4+3*level).forEach(d=>{d.slide=26+rand()*52})
 return drops
}
const lensTones=['#4d050c','#650812','#7c0d19','#921422']
export function bloodEffects(scene){
 const rim=document.getElementById('bloodRim'),ctx=rim.getContext('2d')
 let start=-Infinity,next=0
 const map=paint(256,256,c=>{
   for(let i=0;i<86;i++){
     const a=Math.random()*Math.PI*2,d=8+Math.random()**1.7*102
     drop(c,128+d*Math.cos(a),128+d*Math.sin(a),1.5+Math.random()*8*(1-d/130),a,1.7)
   }
 })
 function makeSpray(){
   const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}))
   sprite.visible=false;scene.add(sprite)
   return {sprite,origin:new T.Vector3(),velocity:new T.Vector3()}
 }
 const sprays=Array.from({length:16},makeSpray)
 // Keep the live simulation's pool and clock untouched while the Kill Cam runs.
 const replaySprays=Array.from({length:4},makeSpray)
 for(const s of replaySprays)s.sprite.name='Kill Cam impact'
 function position(s,age,scale=1){
   s.sprite.position.copy(s.origin).addScaledVector(s.velocity,age)
   s.sprite.position.y-=4.9*age*age
   const size=(.34+Math.sqrt(age)*1.56)*scale
   s.sprite.scale.set(size,size*.86,1)
   s.sprite.material.opacity=1-T.MathUtils.smoothstep(age,.065,.48)
 }
 function replay(hits,elapsed){
   let index=0
   for(let i=hits.length-1;i>=0&&index<replaySprays.length;i--){
     const hit=hits[i],age=elapsed-hit.at
     if(age<0)continue
     if(age>=.48)break
     const d=Math.max(.01,Math.hypot(hit.dx,hit.dz))
     const dx=hit.dx/d,dz=hit.dz/d
     for(const side of [-1,1]){
       const s=replaySprays[index++]
       s.origin.set(hit.x+dx*.35,hit.y,hit.z+dz*.35)
       s.velocity.set(.46*dx+side*dz*1.38,1.08+side*.54,.46*dz-side*dx*1.38)
       s.sprite.material.rotation=hit.t*13+side*1.9
       s.sprite.visible=true
       position(s,age,1.15+Math.min(.65,d*.025))
     }
   }
 }
 function clearReplay(){
   for(const s of replaySprays)s.sprite.visible=false
 }
 function burst(a,b,height,now){
   const d=Math.max(.01,Math.hypot(a.x-b.x,a.z-b.z))
   const dx=(a.x-b.x)/d,dz=(a.z-b.z)/d
   for(const side of [-1,1]){
     const s=sprays[next++%sprays.length]
     s.start=now
     s.origin.set(b.x+dx*.28,height,b.z+dz*.28)
     s.velocity.set(.46*dx+side*dz*1.38,.42+Math.random()*1.45,.46*dz-side*dx*1.38)
     s.sprite.material.rotation=Math.random()*Math.PI*2
     s.sprite.visible=true
   }
 }
 let lens=null
 function onLens(angle,now,hold,level=0){
   lens={at:now,hold,drops:lensPattern(angle,Math.floor(now*997)%99991+17,level)}
   rim.style.opacity=1;rim.hidden=false;drawLens(now)
 }
 function drawLens(now){
   const age=now-lens.at
   if(age<0||age>=lens.hold)return wipe()
   ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,rim.width,rim.height)
   ctx.globalAlpha=.9*Math.min(1,(lens.hold-age)/lensFade)
   for(const d of lens.drops){
     const run=d.slide*Math.max(0,age-.16)**1.35
     ctx.fillStyle=lensTones[d.tone]
     if(run>1){ctx.beginPath();ctx.moveTo(d.x-d.r*.12,d.y);ctx.lineTo(d.x+d.r*.12,d.y);ctx.lineTo(d.x+d.r*.3,d.y+run);ctx.lineTo(d.x-d.r*.3,d.y+run);ctx.fill()
     // Most of the drop stays where it landed.
     ctx.setTransform(1,0,0,1,d.x,d.y);ctx.rotate(d.turn);ctx.scale(.8,.8);ctx.fill(d.p);ctx.setTransform(1,0,0,1,0,0)}
     ctx.setTransform(1,0,0,1,d.x,d.y+run);if(run>1)ctx.scale(.46,.62);else ctx.rotate(d.turn);ctx.fill(d.p)
     if(d.r>5){ctx.fillStyle='#ff8d8a';ctx.globalAlpha*=.22;ctx.beginPath();ctx.ellipse(-d.r*.3,-d.r*.34,d.r*.3,d.r*.13,-.5,0,7);ctx.fill();ctx.globalAlpha/=.22}
     ctx.setTransform(1,0,0,1,0,0)
   }
   ctx.globalAlpha=1
 }
 // Leaves the glass clean at the cut to the replay, a skip or a respawn.
 function wipe(){if(lens){lens=null;rim.hidden=true;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,rim.width,rim.height)}}
 function splash(angle,now){
   wipe()
   start=now
   ctx.clearRect(0,0,rim.width,rim.height)
   ctx.save();ctx.translate(480,270);ctx.scale(1,.5625);ctx.rotate(angle)
   // Keep the centre and the HUD legible, even on repeated hits.
   for(let i=0;i<12;i++){
     const a=(Math.random()-.5)*2.85,r=340+Math.random()*166
     const x=r*Math.sin(a),y=-r*Math.cos(a)
     ctx.globalAlpha=.52+Math.random()*.36
     drop(ctx,x,y,6+Math.random()*14,a-1.57,1.45)
     for(let j=0;j<10;j++)drop(ctx,x+Math.random()*94-47,y+Math.random()*96-48,1+Math.random()*5,a-1.57,1.5)
   }
   ctx.restore()
   rim.hidden=false;rim.style.opacity=1
 }
 function update(now){
   if(lens)drawLens(now)
   else if(!rim.hidden){
     const age=now-start
     rim.style.opacity=1-T.MathUtils.smoothstep(age,.18,1.48)
     rim.hidden=age>=1.48
   }
   for(const s of sprays)if(s.sprite.visible){
     const age=now-s.start
     if(age>=.48){s.sprite.visible=false;continue}
     position(s,age)
   }
 }
 function clear(){
   clearReplay();wipe()
   rim.hidden=true
   for(const s of sprays)s.sprite.visible=false
 }
 return {burst,splash,onLens,wipe,update,clear,replay,clearReplay,get visible(){return sprays.some(s=>s.sprite.visible)}}
}
