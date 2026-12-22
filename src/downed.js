// Where each teammate went down. A mark is fixed at the moment of the
// elimination and stays until that same teammate is back in the match.
import * as T from 'three'
import {radarPoint} from './detection.js'
import {playerRespawn} from './replay.js'
const skull='M16 1C6 1 1 7 1 15l1.6 6.2L2 25l5.8 2.2L9 32l3 1v-4h1.6l.2 5H16v-5h1.6v5l2.4-.5V29h1.5v3.8l2.1-.9 1-5 5.5-2-.7-4L31 15C31 7 26 1 16 1ZM5 14l8.8 3.6c.4 4.7-2.5 6.5-6.2 5C4.4 21.4 4 17 5 14Zm22 0-8.8 3.6c-.4 4.7 2.5 6.5 6.2 5C27.6 21.4 28 17 27 14ZM16 21l-2.7 5.4 2.7-1 2.7 1Z'
const gapX=46,gapY=50
export function fallenCrew(layer){
 const marks=new Map(),point=new T.Vector3()
 let shape
 function tag(){
   const el=document.createElement('i')
   el.innerHTML='<u></u><svg viewBox="-2 -2 36 40" aria-hidden="true"><path fill-rule="evenodd" d="'+skull+'"/></svg><b></b>'
   layer.append(el)
   return el
 }
 function add(a){
   if(marks.has(a))return
   marks.set(a,{x:a.x,y:a.y||0,z:a.z,upper:a.upper,el:tag()})
 }
 function remove(a){
   marks.get(a)?.el.remove()
   marks.delete(a)
 }
 function clear(){for(const a of [...marks.keys()])remove(a)}
 function update(cam,player,show){
   layer.hidden=!show||!marks.size
   if(layer.hidden)return
   cam.updateMatrixWorld()
   const w=innerWidth/2,h=innerHeight/2,edgeX=w-34,edgeY=h-46,placed=[]
   for(const m of marks.values()){
     point.set(m.x,m.y+.95,m.z).applyMatrix4(cam.matrixWorldInverse)
     const behind=point.z>-.05
     point.applyMatrix4(cam.projectionMatrix)
     let x=point.x*w,y=-point.y*h
     // Behind the camera the projection is mirrored. Push it to the edge.
     if(behind){x=-x;y=Math.abs(y)+h}
     const out=behind||Math.abs(x)>edgeX||Math.abs(y)>edgeY
     if(out){
       const k=Math.min(edgeX/Math.max(.001,Math.abs(x)),edgeY/Math.max(.001,Math.abs(y)))
       x*=k;y*=k
     }
     placed.push({m,x,y,out,angle:Math.atan2(x,-y)})
   }
   // Two people down in one spot still get two readable marks.
   placed.sort((a,b)=>b.y-a.y)
   for(let i=1;i<placed.length;i++)for(let pass=0;pass<placed.length;pass++){
     const p=placed[i],hit=placed.slice(0,i).find(o=>Math.abs(o.x-p.x)<gapX&&Math.abs(o.y-p.y)<gapY-.5)
     if(!hit)break
     if(hit.y-gapY>-edgeY)p.y=hit.y-gapY
     else p.x=hit.x+(hit.x>0?-gapX:gapX)
   }
   for(const {m,x,y,out,angle} of placed){
     const text=Math.round(Math.hypot(m.x-player.x,m.z-player.z))+' m',label=m.el.lastChild
     if(label.textContent!==text)label.textContent=text
     m.el.classList.toggle('edge',out)
     m.el.style.transform='translate(-50%,-50%) translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)'
     if(out)m.el.firstChild.style.transform='rotate('+angle.toFixed(3)+'rad)'
   }
 }
 // Drawn in map metres, upright, and kept inside the round frame.
 function radar(map,player,yaw,limit){
   if(!marks.size)return
   shape??=new Path2D(skull)
   for(const m of marks.values()){
     const p=radarPoint(player,m,limit)
     map.save()
     map.translate(p.x,p.z);map.rotate(-yaw);map.scale(.098,.098);map.translate(-16,-17)
     map.shadowBlur=0;map.lineJoin='round';map.lineWidth=5;map.strokeStyle='#22dcff';map.stroke(shape)
     map.fillStyle='#fff';map.fill(shape,'evenodd')
     map.restore()
   }
 }
 return {add,remove,clear,update,radar,has:a=>marks.has(a),at:a=>marks.get(a),get size(){return marks.size}}
}
// A quick red hit that drains to grey. The colour comes back at the cut to
// the replay and stays, even if the replay is skipped before the respawn.
export function deathGrade(scene,flash){
 let cut=false,last='',base=''
 function set(grey,red){
   // Keep the venue's own colour curve underneath.
   if(grey>0&&!last)base=getComputedStyle(scene).filter.replace('none','')
   const next=grey<=0?'':base+' saturate('+(1-grey).toFixed(2)+') brightness('+(1-.2*grey).toFixed(2)+') contrast('+(1+.06*grey).toFixed(2)+')'
   if(next!==last){last=next;scene.style.filter=next}
   flash.hidden=red<=.005
   if(red>.005)flash.style.opacity=red.toFixed(2)
 }
 function reset(){cut=false;set(0,0)}
 function update(dead,replaying,reduced){
   if(!dead)return reset()
   if(replaying)cut=true
   if(cut)return set(0,0)
   const age=playerRespawn-dead,t=Math.min(1,Math.max(0,age/.142))
   // More than half the colour goes at once, and the rest in a blink.
   set(.56+.44*t,(1-t)*(reduced?.12:.34))
 }
 return {update,reset}
}
