import * as T from 'three'
import {box,round,orb,pi} from './world.js'

// One indexed surface from the shoulder to the wrist or the hip to the
// ankle. Cross sections stay perpendicular to the limb as it bends.
const arm=[
 [-.28,.004],[-.258,.035],[-.19,.068],[-.1,.087],[.04,.094],
 [.16,.091],[.23,.089],[.28,.088],[.3,.088],[.325,.088],[.34,.088],[.36,.088],[.405,.085],
 [.52,.081],[.63,.076],[.7,.073],[.77,.075],[.85,.071],[.93,.073],[1,.072],
 [1.08,.069],[1.17,.071],[1.25,.075],[1.36,.074],[1.48,.069],[1.6,.064],[1.7,.059],
 [1.75,.061],[1.8,.053],[1.815,.055],[1.83,.054],[1.855,.054],[1.883,.054],[1.93,.052],[1.96,.041],[1.97,0]]
const leg=[
 [-.18,.015],[-.125,.079],[-.04,.1],[.08,.106],[.17,.108],[.29,.104],[.44,.097],
 [.535,.091],[.63,.086],[.75,.08],[.81,.08],[.87,.076],[.918,.079],[.96,.078],[1,.078],
 [1.085,.074],[1.13,.072],[1.19,.075],[1.29,.077],[1.4,.074],[1.51,.068],[1.63,.059],
 [1.69,.057],[1.74,.061],[1.79,.056],[1.84,.059],[1.87,.056],[1.884,.053],[1.9,.055],[1.928,.054],[1.975,.053],[2,.049],[2.01,.006]]
const up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0)
const q=new T.Quaternion(),rotate=new T.Quaternion()
const start=new T.Vector3(),mid=new T.Vector3(),end=new T.Vector3()
const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),center=new T.Vector3()
const dirA=new T.Vector3(),dirB=new T.Vector3(),radial=new T.Vector3()
const clamp=T.MathUtils.clamp
export function tailored(parent,top,bottom,s,isLeg,colour,faction,detail){
 const profile=isLeg?leg:arm,steps=24
 const count=steps*profile.length
 const pos=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
 const rgb=new T.BufferAttribute(new Float32Array(count*3),3)
 const geo=new T.BufferGeometry(),ix=[],samples=[]
 const base=new T.Color(colour),trim=new T.Color(detail)
 const stripe=new T.Color([0xc3cdd2,0x505a67,0xf1e3cb,0xd0a868,0xefe3ce,0xe7b458][faction])
 for(let i=0;i<profile.length;i++){
   const [h,r]=profile[i]
   for(let j=0;j<steps;j++){
     const a=j*pi*2/steps,x=Math.cos(a),z=Math.sin(a)
     const k=i*steps+j,l=i*steps+(j+1)%steps
     if(i)ix.push(k-steps,l-steps,k,l-steps,l,k)
     const joint=Math.exp(-(((h-1)/.23)**2))
     const wave=Math.sin(26*h+2*x+1.8*z+s)*Math.sin(13*h+3*z)
     const pleat=(.52+joint*.5)*wave
     const fold=Math.exp(-(((h-1)/.34)**2))+.78*Math.exp(-(((h-1.72)/.21)**2))
     const seam=fold*Math.pow(Math.max(0,Math.cos(h*32+2*z+2*x*s)),3)
     const radius=r*(1+.053*pleat-.096*seam+.035*Math.cos(3*a+3*h)+.025*Math.cos(2*a+5*h))
     const shade=1+.12*pleat-.31*seam-.08*joint-.17*Math.pow((1-x*s)*.5,3)
     let col=base
     if(isLeg){
       if(h>1.88)col=trim
       if(faction===2&&x*s>.994&&h>.18&&h<1.85)col=new T.Color(0x405777)
       if((faction===1||faction===5)&&x*s>.994&&h>.13&&h<1.87)col=stripe
     }else{
       if(h>=1.81)col=h===1.855?stripe:trim
       if(faction===4&&h>=1.7)col=h===1.815||h===1.93?base:stripe
       if(faction===5&&(h===1.75||h===1.93||x*s>.994&&h<1.7))col=stripe
       if((faction===0||faction===2)&&(h===.28||h===.3||h===.34||h===.36))col=stripe
       if(faction===1&&x*s>.994&&h>.08&&h<1.81)col=stripe
     }
     rgb.setXYZ(k,col.r*shade,col.g*shade,col.b*shade)
     samples.push([x*radius,z*radius*(isLeg?1.116:1.035),r*.119*Math.sin(a*2+s+h*9)*Math.sin(h*6)])
   }
 }
 geo.setIndex(ix);geo.setAttribute('position',pos);geo.setAttribute('color',rgb)
 const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:13,specular:0x13171c})
 mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
    outgoingLight=outgoingLight*(.92+.08*normal.y)+vec3(.034,.04,.052)*rim;
    #include <opaque_fragment>`)
 }
 const mesh=new T.Mesh(geo,mat);parent.add(mesh)
 mesh.frustumCulled=false
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,isLeg?.55:1.24,0),1.6)
 function update(){
   if(!mesh.visible)return
   start.copy(top.position)
   if(isLeg){
     mid.copy(bottom.position).applyQuaternion(top.quaternion).add(start)
     end.set(0,-.401,0).applyQuaternion(bottom.quaternion).applyQuaternion(top.quaternion).add(mid)
   }else{
     mid.copy(bottom.position)
     end.copy(up).applyQuaternion(bottom.quaternion).multiplyScalar(.29*bottom.scale.y).add(mid)
   }
   dirA.subVectors(mid,start);dirB.subVectors(end,mid)
   const lengthA=dirA.length(),lengthB=dirB.length()
   dirA.normalize();dirB.normalize()
   rotate.setFromUnitVectors(dirA,dirB)
   const delta=.365
   for(let i=0;i<profile.length;i++){
     const h=profile[i][0],t=clamp((h-1+delta)/(2*delta),0,1)
     // A quadratic fillet at the bend shares tangents with both bones.
     center.copy(mid)
     if(h<1-delta)center.addScaledVector(dirA,(h-1)*lengthA)
     else if(h>1+delta)center.addScaledVector(dirB,(h-1)*lengthB)
     else center.addScaledVector(dirA,-delta*(1-t)**2*lengthA).addScaledVector(dirB,delta*t*t*lengthB)
     q.identity().slerp(rotate,t).multiply(top.quaternion)
     X.set(1,0,0).applyQuaternion(q)
     Y.copy(isLeg?down:up).applyQuaternion(q)
     Z.crossVectors(Y,X)
     for(let j=0;j<steps;j++){
       const k=i*steps+j,[u,v,w]=samples[k]
       radial.copy(X).multiplyScalar(u).addScaledVector(Z,v)
       // Compress the inside of a deep fold, retaining the outer contour.
       const inset=Math.max(0,radial.dot(dirB)-radial.dot(dirA))
       const pinch=1-.65*Math.min(1,inset*7)*Math.sin(t*pi)
       radial.multiplyScalar(pinch).addScaledVector(Y,w).add(center)
       pos.setXYZ(k,radial.x,radial.y,radial.z)
     }
   }
   pos.needsUpdate=true;geo.computeVertexNormals()
 }
 return {mesh,update}
}

// Rounded toe box with a shaped instep, a heel counter and a raised sole.
export function trainer(parent,s,t){
 const pale=t===1||t===2||t===5
 const upper=t===4?0x674329:pale?0xefece3:0x212230,sole=pale?0xe8e3d6:0x10131e
 const accent=[0x505769,0x8f99ac,0x8a2040,0x715123,0xb18153,0x802595][t]
 const rows=[[-.095,0,-.04],[-.09,.037,.038],[-.075,.057,.058],[-.046,.064,.062],[0,.064,.069],[.047,.061,.074],[.086,.065,.045],[.125,.07,.02],[.152,.069,.012],[.18,.053,.006],[.193,.031,-.001],[.198,0,-.036]]
 function panel(bottom,color){
   const arr=[],ix=[],N=24
   rows.forEach(([z,w,y],i)=>{
     for(let j=0;j<N;j++){
       const a=j*2*pi/N,cut=x=>Math.sign(x)*Math.pow(Math.abs(x),.52)
       const lift=.017*Math.max(0,(z-.119)/.08)**2
       const high=bottom?-.047:y,low=bottom?-.082:-.055
       arr.push(w*cut(Math.cos(a))*(bottom?1.044:1)-s*.009*Math.max(0,z/.2)**2,
         lift+(high+low)*.5+(high-low)*.5*cut(Math.sin(a)),z)
       const k=i*N+j,l=i*N+(j+1)%N
       if(i)ix.push(k-N,l-N,k,l-N,l,k)
     }
   })
   const g=new T.BufferGeometry()
   g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.computeVertexNormals()
   g.setAttribute('uv',new T.BufferAttribute(new Float32Array(rows.length*N*2),2))
   box(parent,0,0,0,1,1,1,color,g)
 }
 panel(false,upper);panel(true,sole)
 for(let k=0;k<5;k++){
   const z=.052+.017*k,y=.077-.012*k
   orb(parent,0,y,z,.082,.009,.011,pale?0xffffff:0x4f5262).rotation.y=k%2?.11:-.11
   for(let d of [-1,1])orb(parent,.036*d,y-.003,z,.012,.009,.012,accent)
 }
 for(let d of [-1,1]){
   orb(parent,d*.064,-.018,.043,.008,.021,.095,accent).rotation.x=.32
   orb(parent,d*.065,-.037,.03,.009,.008,.043,accent).rotation.x=.32
 }
 round(parent,0,.007,-.087,.049,.066,.009,accent,.004)
 for(let i=0;i<6;i++)box(parent,0,-.082+Math.max(0,i-4)*.006,i*.04-.045,.106,.006,.012,0x363439)
}
