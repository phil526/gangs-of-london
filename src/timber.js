// Five cuts of timber share one image, even across venues. Selecting the
// strip in the box UVs keeps the planks in the existing scenery batches.
import * as T from 'three'
import {box,paint} from './world.js'

const cuts=[]
let timber
function makeBoards(){
 const colours=['#b66d38','#cb894a','#ba7137','#cd894e','#be7740']
 const map=paint(960,240,(c,width)=>{
   let seed=433
   const random=()=>((seed=seed*16807%2147483647)/2147483647)
   for(let i=0;i<5;i++){
     c.save();c.translate(0,i*48)
     c.fillStyle=colours[i];c.fillRect(0,0,width,48)
     c.beginPath();c.rect(0,0,width,48);c.clip()
     const knot=158+random()*650,y=10+random()*28
     // Fibres diverge around the knot and taper away at either end.
     for(let j=0;j<112;j++){
       const v=random()*52-2,x=random()*width
       c.beginPath()
       for(let u=x-264;u<x+264;u+=6){
         const r=(u-knot)/63,d=v-y
         const swell=8*Math.sign(d)*Math.exp(-r*r-.056*Math.abs(d))
         c.lineTo(u,v+swell+1.2*Math.sin(i+.026*u+.08*v)+.3*random())
       }
       c.strokeStyle=j%2?'#61250850':'#ffe2a847'
       c.lineWidth=.24+1.38*random();c.stroke()
     }
     for(let k=4;k>=1;k--){
       c.fillStyle=['','#592609b0','#eead688c','#62280073','#ffd09954'][k]
       c.beginPath();c.ellipse(knot,y,5.9*k,1.83*k,.035,0,2*Math.PI);c.fill()
     }
     for(let j=0;j<710;j++){
       c.fillStyle=j%3?'#50250b43':'#ffeab475'
       c.fillRect(random()*width,random()*48,random()**3*18+1,.52+random())
     }
     const edge=c.createLinearGradient(0,0,0,48)
     for(const [t,colour] of [[0,'#3c1b0699'],[.06,'#ffecbb9f'],[.18,'#ffe8be16'],[.81,'#ffe8be07'],[1,'#461b05da']])edge.addColorStop(t,colour)
     c.fillStyle=edge;c.fillRect(0,0,width,48)
     c.restore()
   }
 })
 map.name='outdoor timber'
 timber=new T.MeshLambertMaterial({map})
 for(let i=0;i<5;i++){
   const g=new T.BoxGeometry(),{uv,normal}=g.attributes
   for(let k=0;k<uv.count;k++){
     const u=normal.getX(k)?uv.getX(k)*.04:uv.getX(k)
     uv.setXY(k,u,(i+.023+.954*uv.getY(k))/5)
   }
   cuts.push(g)
 }
}
export function plank(p,x,y,z,w,h,d,i){
 if(!timber)makeBoards()
 return box(p,x,y,z,w,h,d,timber,cuts[i%5])
}
