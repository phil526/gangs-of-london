import * as T from 'three'
import {box,round,paint,pi} from './world.js'
import {weave} from './textiles.js'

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
// Traditional rose, leaves and a coiled thorn stem. Reuse the same drawing on
// the throat and shoulder, at the resolution of each skin texture.
function rose(c){
 c.save()
 c.lineCap=c.lineJoin='round';c.lineWidth=7
 c.strokeStyle='#172332';c.fillStyle='#385b53'
 for(const side of [-1,1]){
   c.save();c.scale(side,1)
   const leaf=new Path2D('M0 25 Q42 0 91 21 L73 31 88 33 Q58 68 12 45 L28 58 17 60 Q58 68 57 101 Q7 85 0 25Z')
   c.fill(leaf);c.stroke(leaf);c.lineWidth=4
   c.stroke(new Path2D('M25 39 L68 29 M17 45 L42 81'));c.restore()
 }
 c.fillStyle='#ac2440'
 for(const petal of [
   'M-52 33 Q-84 -2 -56 -37 Q-61 -71 -20 -67 Q16 -91 44 -53 Q92 -45 62 -2 Q63 37 30 40 Q-15 78 -52 33Z',
   'M-31 6 Q-55 -26 -25 -45 Q24 -66 35 -22 Q48 21 11 33 Q-30 35 -59 -27 Q-12 -2 31 -22',
   'M-8 -20 Q-28 -35 -7 -40 Q23 -44 27 -22 Q4 -6 -8 -20Z']){
   const p=new Path2D(petal);c.fill(p);c.stroke(p)
 }
 c.strokeStyle='#f77579';c.lineWidth=4
 c.stroke(new Path2D('M-30 9 Q-16 24 0 22 M-44 -50 Q-40 -58 -23 -57 M24 -55 L37 -46'))
 c.restore()
}
const inkMaps=new Map()
export function tattooedNeck(skin){
 if(!inkMaps.has('neck'))inkMaps.set('neck',paint(256,256,c=>{
   c.fillStyle='white';c.fillRect(0,0,256,256)
   c.translate(114,140);c.rotate(-.3);c.scale(.78,.7)
   c.globalAlpha=.9;rose(c)
 }))
 return new T.MeshPhongMaterial({map:inkMaps.get('neck'),color:skin})
}
function inkMap(s){
 if(!inkMaps.has(s))inkMaps.set(s,paint(256,768,c=>{
   c.fillStyle='white';c.fillRect(0,0,256,768)
   c.fillStyle=c.strokeStyle='#202335';c.globalAlpha=.88
   c.lineJoin=c.lineCap='round';c.lineWidth=7
   c.save();c.translate(128,198)
   if(s<0){
     c.stroke(new Path2D('M-17 35 C-95 96 92 105 6 179 M-6 103 L-29 112 M25 134 L45 132'))
     rose(c)
   }else{
     c.beginPath();c.arc(0,0,82,0,2*pi);c.stroke()
     const bolt=new Path2D('M1 -92 L63 -92 -2 -12 53 -12 -57 109 -22 15 -71 15Z')
     c.fillStyle='#c03240';c.fill(bolt);c.stroke(bolt)
     c.stroke(new Path2D('M-68 92 L0 153 68 92 M-28 141 L0 166 28 141'))
   }
   c.restore()
   c.fillRect(0,381,256,8);c.fillRect(0,396,256,15)
   c.save();c.translate(128,531);c.rotate(.26*s)
   if(s>0)rose(c)
   else for(let i=0;i<8;i++){
     c.fill(new Path2D('M0 -96 L13 -32 0 -12 -13 -32Z'))
     c.rotate(pi/4)
   }
   c.restore()
   c.fillRect(0,637,256,14);c.fillRect(0,658,256,6)
 }))
 return inkMaps.get(s)
}
export function tailored(parent,top,bottom,s,isLeg,colour,faction,detail,suit=null){
 const profile=isLeg?leg:arm,steps=24
 const count=steps*profile.length
 const pos=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
 const rgb=new T.BufferAttribute(new Float32Array(count*3),3)
 const uv=new T.BufferAttribute(new Float32Array(count*2),2)
 const cut=new T.BufferAttribute(new Float32Array(count*2),2)
 const geo=new T.BufferGeometry(),ix=[],samples=[]
 const base=new T.Color(colour),trim=new T.Color(detail)
 const tattoo=faction===9&&!isLeg&&!suit
 const stripe=new T.Color(suit?suit.trim:[0xc3cdd2,0x505a67,0xf1e3cb,0xd0a868,0xefe3ce,0xe7b458,0xe9f3ff,0xb3764a,0xa5bfd3,0x441c32][faction])
 const folds=suit?.folds??1,reflective=new T.Color(0xd2dade)
 const cuff=suit?new T.Color(suit.cuff):null
 const volume=suit?suit.volume*(isLeg?1.01:1.035):isLeg?[1.035,1.066,1.025,.97,1.06,1.028,1.044,.981,.996,.961][faction]:[1,1.14,1.015,.964,1.066,1.01,1.054,.996,1,.918][faction]
 for(let i=0;i<profile.length;i++){
   const [h,r]=profile[i]
   for(let j=0;j<steps;j++){
     const a=j*pi*2/steps,x=Math.cos(a),z=Math.sin(a)
     const k=i*steps+j,l=i*steps+(j+1)%steps
     if(i)ix.push(k-steps,l-steps,k,l-steps,l,k)
     const joint=Math.exp(-(((h-1)/.23)**2))
     const wave=Math.sin(26*h+2*x+1.8*z+s)*Math.sin(13*h+3*z)
     const pleat=tattoo?0:(.52+joint*.5)*wave*folds
     const fold=Math.exp(-(((h-1)/.34)**2))+.78*Math.exp(-(((h-1.72)/.21)**2))
     const seam=tattoo?0:fold*folds*Math.pow(Math.max(0,Math.cos(h*32+2*z+2*x*s)),3)
     const tape=x*s>.994?1:0
     const pressed=isLeg&&(faction===3||faction===7)&&Math.abs(z)>.99
     const padding=suit?.puff&&!isLeg&&h<1.78?(suit.puff[0]>6?.05:.085)*Math.sin(h*(suit.puff[0]>6?31:14.5)+.3*z):!suit&&!isLeg&&faction===1&&h<1.75?.045*Math.sin(21.5*h+.56*z):0
     const welt=tattoo?0:(pressed?.048:.022*tape)+padding
     const taper=isLeg?.81+.19*T.MathUtils.smoothstep(h,-.04,.21):1
     const radius=r*volume*taper*(1+.071*pleat-.114*seam+(.037*Math.cos(3*a+3*h)+.03*Math.cos(2*a+5*h))*(.23+.77*folds)+welt)
     const shade=1+.18*pleat-.42*seam-.13*joint-.27*Math.pow((1-x*s)*.5,3)+welt*2
       -.34*Math.max(0,1-h*3)-.17*Math.max(0,(h-1.75)*4)
     let col=base
     if(suit){
       if(!isLeg&&h>=.93)col=cuff
       if(h>(isLeg?1.87:1.81))col=trim
       if(suit.tape&&!isLeg&&(h>.24&&h<.35||h>.76&&h<.9))col=reflective
       if(suit.id===4&&x*s>.994&&h>.08&&h<1.81)col=stripe
     }else if(isLeg){
       if(h>1.88)col=trim
       if(faction===2&&x*s>.994&&h>.18&&h<1.85)col=new T.Color(0x405777)
       if((faction===1||faction===5)&&x*s>.994&&h>.13&&h<1.87)col=stripe
       if(faction===6&&x*s>.994&&h>.19&&h<1.87)col=stripe
     }else{
       if(h>=1.81)col=h===1.855?stripe:trim
       if(faction===4&&h>=1.7)col=h===1.815||h===1.93?base:stripe
       if(faction===5&&(h===1.75||h===1.93||x*s>.994&&h<1.7))col=stripe
       if((faction===0||faction===2)&&(h===.28||h===.3||h===.34||h===.36))col=stripe
       if(faction===1&&x*s>.994&&h>.08&&h<1.81)col=stripe
     }
     rgb.setXYZ(k,col.r*shade,col.g*shade,col.b*shade)
     // Rest-space yarns and a signed measure along the outseam. Both stay
     // attached to the bend instead of crawling as a joint rotates.
     if(tattoo)uv.setXY(k,.5+.48*z,1-(h+.28)*.43)
     else uv.setXY(k,(z+.44*x)*(suit?.94:.36),h*(isLeg?1.49:1.06)*(suit?2.67:1))
     cut.setXY(k,x*s>0?z:Math.sign(z||1)*(2-Math.abs(z)),h)
     samples.push([x*radius,z*radius*(isLeg?1.116:1.035),r*.119*Math.sin(a*2+s+h*9)*Math.sin(h*6)*folds])
   }
 }
 geo.setIndex(ix);geo.setAttribute('position',pos);geo.setAttribute('color',rgb)
 geo.setAttribute('uv',uv);geo.setAttribute('cut',cut)
 const leather=faction===7&&!isLeg&&!suit,track=faction===6&&!isLeg&&!suit
 const mat=new T.MeshPhongMaterial({map:tattoo?inkMap(s):weave(leather),vertexColors:true,shininess:suit?.fit?isLeg?14:suit.gloss:faction===5?36:leather?34:14,specular:suit?.fit?!isLeg&&suit.gloss>40?0x4f5763:0x191c21:faction===5?0x51364e:leather?0x674139:0x191c21})
 mat.color.setScalar(tattoo?1:1.23)
 const sleeve=suit&&!suit.fit&&!isLeg&&s>0&&suit.id!==3
 mat.customProgramCacheKey=()=>tattoo?'ink':track?'double-stripe':sleeve?'zip':'tailored'
 mat.onBeforeCompile=shader=>{
   if(tattoo)return
   shader.vertexShader='attribute vec2 cut; varying vec2 tailoring;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntailoring=cut;')
   // Keep both sleeve stripes crisp through the elbow bend and light them
   // with the same fabric grain, folds and shadows as the jacket.
   if(track){
     shader.uniforms.jacketBlue={value:base.b}
     shader.fragmentShader='uniform float jacketBlue;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      vec3 whiteTape=diffuseColor.rgb*vec3(.82,.9,1.)*vColor.b/jacketBlue;
      #include <color_fragment>
      float aa=clamp(.5*fwidth(tailoring.x),.005,.22);
      float tape=1.-smoothstep(.105-aa,.105+aa,abs(abs(tailoring.x)-.215));
      diffuseColor.rgb=mix(diffuseColor.rgb,whiteTape,tape*(1.-smoothstep(1.78,1.81,tailoring.y)));`)
   }
   if(sleeve){
     // Bonded sleeve pocket with a stitched edge, dark zip and metal pull.
     shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 uvTape=vec2(tailoring.x,tailoring.y-.445);
      float pocket=length(vec2(uvTape.x*.34,max(0.,abs(uvTape.y)-.205)))-.077;
      float aaZip=clamp(.5*fwidth(pocket),.002,.045);
      float zip=1.-smoothstep(-aaZip,aaZip,pocket);
      vec3 tape=vec3(.018,.022,.029)+.027*(1.-smoothstep(.001,.009,abs(pocket+.016)))*vec3(1.);
      tape*=.41+.59*smoothstep(.017,.06,abs(uvTape.x));
      if(abs(uvTape.y+.168)<.036&&abs(uvTape.x)<.046)tape=vec3(.17,.19,.21);
      diffuseColor.rgb=mix(diffuseColor.rgb,tape,zip);`)
   }
   shader.fragmentShader='varying vec2 tailoring;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float rim=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
    float along=tailoring.y;
    float edge=abs(tailoring.x);
    float fade=1.-smoothstep(.06,.32,fwidth(tailoring.x));
    float piping=1.-smoothstep(.012,.052,abs(edge-.12));
    float thread=1.-smoothstep(.006,.031,abs(edge-.175));
    float stitch=smoothstep(.21,.45,fract(38.*along));
    float knit=sin(106.*tailoring.x)*smoothstep(1.82,1.88,along)*(1.-smoothstep(.016,.05,fwidth(tailoring.x)));
    float trim=fade*(.23*knit-.38*piping+.54*thread*stitch);
    outgoingLight=outgoingLight*(.98+.12*normal.y+trim)+vec3(.047,.057,.071)*rim;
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
 const pale=t===1||t===2||t===5||t===6||t===8
 const upper=t===4?0x674329:t===7?0x291a1c:pale?0xefece3:0x212230,sole=pale?0xe8e3d6:0x10131e
 const accent=[0x505769,0x8f99ac,0x8a2040,0x715123,0xb18153,0x802595,0x214b86,0x73332e,0x1f5e4a,0xe61b70][t]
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
 // Narrow stitched strips, the heel cage and the laces are batched
 // with the sole. Keep the contact plane at -85 mm for both rigs.
 const line=(coords,r,color)=>{
   const knots=coords.map(v=>new T.Vector3(...v))
   const path=new T.CatmullRomCurve3(knots)
   box(parent,0,0,0,1,1,1,color,new T.TubeGeometry(path,(coords.length-1)*2,r,5))
 }
 const trim=pale?0xffffff:t===4?0xc89556:t===7?0x8f6342:0x495263
 const outsole=t===4?0x372312:pale?0xb1b4bb:0x0b101d
 const grommet=new T.SphereGeometry(.5,7,5)
 // Quarter panels and a shaped tongue under a double row of crossed laces.
 round(parent,0,.049,.083,.071,.013,.103,t===4?0x493121:pale?0xc7ced1:0x111725,.005).rotation.x=.6
 for(let d of [-1,1]){
   const x=d*.037
   for(let j=0;j<=4;j++){
     const y=.085-.012*j,z=.05+.017*j
     box(parent,x,y,z,.013,.008,.014,accent,grommet)
     if(j<4)line([[x,y,z],[0,y-.003,z+.009],[-x,y-.012,z+.017]],.0039,trim)
   }
   line([[x,.075,.05],[d*.046,.052,.082],[d*.051,.019,.122]],.004,accent)
   line([[d*.059,.026,-.066],[d*.066,.003,-.031],[d*.065,-.019,.025],[d*.063,-.006,.073],[d*.069,.001,.1]],.006,accent)
   line([[d*.059,.014,-.064],[d*.066,-.008,-.031],[d*.065,-.031,.025],[d*.063,-.018,.073]],.002,trim)
   line(rows.slice(1,-1).map(([z,w])=>[d*w*1.029-s*.009*Math.max(0,z/.2)**2,-.047+.017*Math.max(0,(z-.119)/.08)**2,z]),.0028,trim)
   for(let i=0;i<6;i++)box(parent,d*.028,-.082+Math.max(0,i-4)*.006,i*.04-.045,.056,.006,.015,outsole).rotation.y=d*.39
 }
 for(let i=-2;i<=2;i++)for(let j=0;j<2;j++)
   box(parent,i*.011-s*.004,.019-.002*j,.133+.012*j,.004,.003,.005,outsole,grommet)
 round(parent,0,.012,-.087,.049,.074,.011,accent,.004)
 round(parent,0,.003,-.093,.034,.009,.004,trim,.001)
 line([[0,.035,-.088],[0,.073,-.09],[0,.089,-.059],[0,.047,-.052]],.006,accent)
}
