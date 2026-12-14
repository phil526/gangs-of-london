import * as T from 'three'
import {paint} from './world.js'

const eyes=new Map()
function eyeMaterial(iris){
 if(!eyes.has(iris)){
   const map=paint(256,256,c=>{
     c.fillStyle='#ffffff';c.fillRect(0,0,256,256)
     c.translate(128,128)
     const circle=(x,y,r,color)=>{
       c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill()
     }
     circle(0,0,43,'#241e21')
     circle(0,0,38,'#'+iris.toString(16).padStart(6,'0'))
     for(let j=0;j<97;j++){
       const a=j*2.4
       c.rotate(a)
       c.fillStyle=j%2?'#160f1040':'#ffd1825b'
       c.fillRect(19,-1,11+6*Math.sin(j*4),1.7)
       c.rotate(-a)
     }
     const grad=c.createLinearGradient(0,-42,0,38)
     grad.addColorStop(0,'#100e22da');grad.addColorStop(1,'#100e2200')
     circle(0,0,41,grad)
     circle(0,0,22,'#100f18')
     circle(-10,-12,10,'#c5e3f833')
     circle(-12,-15,6,'#fffefa')
     circle(-3,-18,2.3,'#fffefa')
     circle(16,12,3,'#fff2d5')
   })
   eyes.set(iris,new T.MeshPhongMaterial({map,vertexColors:true,side:T.DoubleSide,shininess:42,specular:0x151214}))
 }
 return eyes.get(iris)
}

// Precompute matching surface strips for open/closed lids and neutral/smiling
// lips. Each face animates in one draw call with no per-frame mesh creation.
export function expression(parent,f){
 const {surface,mask,shades,soft,eye,span,width,height,lip,smirk,id,t,tilt=3.3,mouth}=f
 const pos=[],target=[],uv=[],color=[],indices=[],pupils=[]
 const skin=new T.Color(f.skin),shade=new T.Color(f.shadow)
 function strip(n,rows,point){
   const base=pos.length/3
   for(let i=0;i<=n;i++)for(let j=0;j<rows;j++){
     const [x,y,z,x2,y2,z2,c,iris]=point(2*i/n-1,j)
     const a=pos.length/3
     pos.push(x,y,surface(x,y)+z)
     target.push(x2,y2,surface(x2,y2)+z2)
     if(iris)pupils.push({a,u:iris[0],v:iris[1]})
     uv.push(.01,.01)
     c.toArray(color,color.length)
     if(i&&j)indices.push(a-rows-1,a-1,a,a,a-rows,a-rows-1)
   }
 }
 if(!shades)for(const s of [-1,1]){
   const colors=[skin,shade,shade,skin.clone().lerp(new T.Color(0xf9d4bc),.77),new T.Color(0xfff4e7),new T.Color(0xf6efe8),
     new T.Color(0xab8d81),new T.Color(0x2c171c),new T.Color(0x231621),shade,skin]
   strip(28,colors.length,(u,j)=>{
     const x=s*span+u*width,r=s*u,curve=Math.pow(Math.max(0,1-u*u),.76)
     const line=eye+tilt*r,open=height*curve
     const lower=line-open*.7,upper=line+open*(.94-r*.19),closed=line-4.1*curve
     const rim=curve*(soft?1.2:1)
     const y=[lower-5*rim,lower-2*rim,lower-rim,lower,lower+.24*open,line+open*.1,upper,upper,upper+2.3*rim,upper+3*rim,upper+7*rim][j]
     const offset=[.1,1.9,2.6,1.9,2.75,3.25,1.9,2.5,2.8,2.7,.1][j]*curve
     const fold=closed+[-4,-1,-.6,0,0,0,0,0,1.7,2,5][j]*rim
     const iris=j>=3&&j<=6?[u*width+s*1.4,y-eye]:null
     const color=j>=4&&j<=6?colors[j].clone().lerp(shade,.5*Math.abs(u)**3):colors[j]
     return [x,y,offset+.4,x,fold,1+rim*(j===0||j===10?-.8:1),color,iris]
   })
 }
 const mouthAt=pos.length
 if(!mask){
   const upper=shade.clone().lerp(skin,soft?.5:.38)
   const lower=shade.clone().lerp(skin,.63)
   const crease=new T.Color(0x612b2d),white=new T.Color(0xfff4dc)
   const shine=lower.clone().lerp(new T.Color(0xffc0ac),.19)
   const colors=[skin,lower,shine,upper,crease,crease,white,white,crease,crease,upper,upper,skin]
   strip(32,colors.length,(u,j)=>{
     const a=Math.abs(u),curve=1-u*u
     const cupid=1.65*Math.exp(-(((a-.24)/.18)**2))
     const rest=lip+(smirk&&!soft?3*u+1:-2)*u*u-.83*Math.cos(u*Math.PI*2)*curve
     const lift=lip+1+5*u*u
     const bottom=soft?9:7.8,top=(soft?6.7:5.2)+cupid
     const restY=[-bottom-1,-bottom,-4,-1.4,-1.4,-.4,-.4,-.4,-.4,.9,.9,top,top+.7][j]
     const grinY=[-22,-21,-18,-14,-14,-6,-6,-.4,-.4,.8,.8,top,top+.7][j]
     const depth=[0,1.1,2.8,2,2,2,2.1,2.2,2.2,2.3,3.2,1.7,0][j]*curve
     return [u*mouth,rest+curve*restY,depth+.8,u*(mouth+3),lift+curve*grinY,depth+1.4,colors[j]]
   })
 }
 const g=new T.BufferGeometry()
 const xyz=new T.Float32BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage)
 const tex=new T.Float32BufferAttribute(uv,2).setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',xyz);g.setAttribute('uv',tex)
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(indices);g.computeVertexNormals()
 parent.add(new T.Mesh(g,eyeMaterial(f.iris)))
 let lastBlink=0,lastSmile=0
 return (time,turn,look,fall,cheer)=>{
   const phase=(time+id*1.147+t*.83)%(3.01+id*.271)
   const smile=T.MathUtils.clamp(cheer,0,1)
   const blink=shades?0:1-(1-fall)*(1-.19*smile)*T.MathUtils.smoothstep(Math.abs(phase-.107),.012,.095)
   if(lastBlink!==blink||lastSmile!==smile){
     for(let i=0;i<pos.length;i++)xyz.array[i]=T.MathUtils.lerp(pos[i],target[i],i<mouthAt?blink:smile)
     xyz.needsUpdate=true
     g.computeVertexNormals()
     lastSmile=smile;lastBlink=blink
   }
   if(shades)return
   const dx=1.5*Math.sin(time*1.65+id)+T.MathUtils.clamp(turn*13,-6,6)
   const dy=T.MathUtils.clamp(look*11,-3,3)+1.7
   for(const {a,u,v} of pupils)tex.setXY(a,.5+(u-dx)/69,.5+(v-dy)/69)
   tex.needsUpdate=true
 }
}
