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

export function bloodEffects(scene){
 const rim=document.getElementById('bloodRim'),ctx=rim.getContext('2d')
 let start=-Infinity,next=0
 const map=paint(256,256,c=>{
   for(let i=0;i<86;i++){
     const a=Math.random()*Math.PI*2,d=8+Math.random()**1.7*102
     drop(c,128+d*Math.cos(a),128+d*Math.sin(a),1.5+Math.random()*8*(1-d/130),a,1.7)
   }
 })
 // Reuse the same small pool for player, teammate and rival hits.
 const sprays=Array.from({length:16},()=>{
   const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}))
   sprite.visible=false;scene.add(sprite)
   return {sprite,origin:new T.Vector3(),velocity:new T.Vector3()}
 })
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
 function splash(angle,now){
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
   if(!rim.hidden){
     const age=now-start
     rim.style.opacity=1-T.MathUtils.smoothstep(age,.18,1.48)
     rim.hidden=age>=1.48
   }
   for(const s of sprays)if(s.sprite.visible){
     const age=now-s.start
     if(age>=.48){s.sprite.visible=false;continue}
     s.sprite.position.copy(s.origin).addScaledVector(s.velocity,age)
     s.sprite.position.y-=4.9*age*age
     const size=.34+Math.sqrt(age)*1.56
     s.sprite.scale.set(size,size*.86,1)
     s.sprite.material.opacity=1-T.MathUtils.smoothstep(age,.065,.48)
   }
 }
 function clear(){
   rim.hidden=true
   for(const s of sprays)s.sprite.visible=false
 }
 return {burst,splash,update,clear,get visible(){return sprays.some(s=>s.sprite.visible)}}
}
