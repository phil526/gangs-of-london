import * as T from 'three'
const {sin,cos,abs,PI}=Math,{smoothstep,lerp}=T.MathUtils
const arc=x=>Math.sign(x)*abs(x)**.905
// One repeating strand map shared by the entire cast. Mipmaps soften the fine
// lines at a distance, leaving the larger ridges and temple fades visible.
function fibres(){
 const w=512,h=64,bytes=new Uint8Array(4*w*h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=2*PI*x/w,v=2*PI*y/h
   const f=u+.009*sin(5*u+v)+.004*cos(14*u-v)
   const level=195+23*cos(44*f)+21*sin(159*f+sin(11*u+v))+16*sin(203*f-v)
   bytes.set([level,level,level,255],4*(y*w+x))
 }
 const map=new T.DataTexture(bytes,w,h)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.needsUpdate=true
 return map
}
const material=new T.MeshPhongMaterial({vertexColors:true,map:fibres(),shininess:32,specular:0x302d2c})

// Lift is measured from the crown. Parting angles follow the combed strands
// over the head so the line remains visible from both sides in the studio.
const cuts={
 6:[
   {lift:0,buzz:true,fade:.55},
   {lift:.027,part:-.55,fade:.41},
   {lift:.009,wave:.027,fade:.19},
   {lift:.017,fade:.58,part:.47},
   {lift:.021,part:-.53,grey:.6}
 ],
 7:[
   {lift:.034,wave:.032,brushed:true},
   {lift:.016,part:.59,fade:.32},
   {lift:.021,curls:true,fade:.17},
   {lift:.018,brushed:true,fade:.13},
   {lift:.028,wave:.021,grey:.74,part:-.63}
 ],
 8:[
   {lift:.023,part:-.58,fade:.21,wave:.017},
   {lift:.015,curls:true,fade:.38},
   {lift:.033,brushed:true,wave:.019},
   {lift:.009,part:.41,fade:.14},
   {lift:.024,grey:.38,part:-.67}
 ]
}
// Spikes grow outwards along an arc from forehead to nape. Group the locks
// into one mesh. At distance keep the main fan and drop the finer side rows.
const dyes=[
 [0xd81868,0xff87bc],[0x0c739a,0x6deafc],[0xe53320,0xffe396],
 [0x5c9a11,0xeef959],[0x6f2ec6,0xea90ff]
]
export function spikes(head,id,coarse=false){
 const [base,tip]=dyes[id].map(c=>new T.Color(c))
 const pos=[],rgb=[],uv=[],ix=[]
 const rows=id===4?[-.34,.34]:coarse?[0]:[-.3,0,.3]
 const sides=coarse?5:10,levels=coarse?2:5
 for(const offset of rows){
   const flank=offset!==0&&id!==4
   const count=[8,6,10,7,8][id]-(flank?1:0)
   for(let j=0;j<count;j++){
     const along=j/(count-1),phase=j*3.6+offset*2+id
     const angle=1.08-along*2.96+(flank?-.12:0)
     const tilt=offset*(id===1||id===3?1.68:1)+.08*sin(phase)
     const side=new T.Vector3(cos(tilt),-sin(tilt)*cos(angle),-sin(tilt)*sin(angle))
     const front=new T.Vector3(0,-sin(angle),cos(angle))
     const normal=new T.Vector3(sin(tilt),cos(tilt)*cos(angle),cos(tilt)*sin(angle))
     const root=new T.Vector3(.092*normal.x,1.711+.079*normal.y,-.01+.112*normal.z)
     const length=[.101,.1,.085,.093,.099][id]*(flank?.62:1)*(.94+.055*cos(phase))
     const rake=[-.024,-.005,.03,-.018,-.035][id]+.013*sin(phase)
     for(let k=0;k<=levels;k++){
       const t=k/levels,spread=(1-t**1.26)**1.3
       const axis=root.clone().addScaledVector(normal,length*t).addScaledVector(front,rake*t*t)
       for(let i=0;i<sides;i++){
         const a=i*2*PI/sides,n=pos.length/3,l=i+1<sides?n+1:n+1-sides
         const width=.032*(flank?.7:1)*(1+.1*sin(a*3))
         const p=axis.clone().addScaledVector(side,width*spread*cos(a)).addScaledVector(front,.047*spread*sin(a))
         const shade=base.clone().lerp(tip,t*t).multiplyScalar((.55+.45*sin(PI*t)+.35*t)*(.88+.18*cos(a*3)))
         p.toArray(pos,pos.length);shade.toArray(rgb,rgb.length);uv.push(i/sides*.095,t*.2)
         if(k)ix.push(n-sides,n,l,l,l-sides,n-sides)
       }
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ix);g.computeVertexNormals()
 head.add(new T.Mesh(g,material))
}
export function hairstyle(head,t,id,hair,glint,skin){
 const cut=t===1?{buzz:true,lift:0,fade:.62}:t===9?{buzz:true,lift:0,fade:.75}:cuts[t]?.[id],buzz=cut?.buzz
 const moore=t===0&&id===2,webb=t===0&&id===0
 const tied=moore||t===3&&(id===2||id===4)
 const capped=t===0&&!moore||t===2||t===4&&(id===1||id===4)
 const curls=t===5&&id===0||cut?.curls,sweep=id===1||id===3?-1:1
 const lift=cut?.lift??(capped||tied?0:id===2?.011:curls?.036:.032)
 const bend=tied?.1:cut?.brushed?.23:.57
 const texture=cut?.wave??(buzz?0:curls?.029:tied?.003:.012)
 const silver=cut?.grey??(webb?.82:tied?0:t===2?.29:.066)
 const base=new T.Color(hair),shine=glint?new T.Color(glint):base.clone().lerp(new T.Color(0xb2a199),.075)
 const scalp=cut?.fade?new T.Color(skin??([0xa76a4e,0xeeb293,0xa76a4e,0xdda782,0xeeb293][id])):null
 const salt=new T.Color(webb?0xa5a09d:0x70635b)
 const pos=[],col=[],uv=[],indices=[],seams=[]
 function vertex(x,y,z,c,u,v){
   pos.push(x,y,z);col.push(c.r,c.g,c.b);uv.push(u,v)
 }
 function patch(cols,rows,point,closed=true){
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
     const k=pos.length/3
     if(i===0&&closed)seams.push([k,k+cols])
     point(i/cols,j/rows,j)
     if(j&&i)indices.push(k-cols-2,k-cols-1,k,k,k-1,k-cols-2)
   }
 }
 // Hairline follows the brow, drops to a sideburn in front of the ear,
 // arches back over the ear and then runs down the nape.
 function line(a){
   const b=abs(a)
   const brow=buzz?1.721-.007*b*b:tied?1.736-.04*b*b+.003*sin(a*4):1.722+.006*sin(4*b)**2+.002*cos(8*a+id)
   let y=lerp(brow,tied?1.63:t>=4?1.587:1.619,smoothstep(b,tied?.74:.88,1.23))
   y=lerp(y,1.648,smoothstep(b,1.22,1.48))
   y=lerp(y,1.58,smoothstep(b,1.65,2.17))
   y-=.019*smoothstep(b,2,PI)
   return y+.0008*sin(17*a+id)+.0005*cos(27*a-id)
 }
 // Continue the side profile onto an elliptical crown. The slope is
 // continuous where the sides curve over, even under a narrow rim light.
 const steps=capped?6:10,rings=capped?6:11
 const halfHeight=buzz?.089:capped?.086:.098
 const startAngle=Math.asin(.036/halfHeight)
 patch(capped?56:80,steps+rings+1,(u,v,j)=>{
   const a=(u-.5)*2*PI,b=abs(a),start=line(a)
   const angle=lerp(startAngle,PI/2,(j-steps-1)/rings)
   const y=j<=steps?lerp(start,1.755,Math.max(0,j-1)/steps):1.719+halfHeight*sin(angle)
   const edge=j===0?-.014:j===1?-.0015:0
   const curve=Math.sqrt(Math.max(0,1-(Math.max(0,y-1.719)/halfHeight)**2))
   const r=curve*(.114+.003*smoothstep(y,1.675,1.719)-.004*(1-smoothstep(y,1.56,1.608)))+edge
   const d=curve*(.128+.008*smoothstep(y,1.624,1.719)-.021*(1-smoothstep(y,1.55,1.676)))+edge
   const front=arc(cos(a)),side=arc(sin(a)),up=smoothstep(y,1.721,1.796)
   // Give the longer cuts a swept quiff, flowing from the hairline over
   // the crown. Tighter curls have a deeper, shorter wave at the front.
   const flow=buzz?a:a+sweep*bend*up+.085*sin(y*61+id)*up
   const wave=sin(flow*11+id)+.58*cos(flow*18+sin(y*63))
   const ripple=wave*up*r*texture
   const volume=lift*up*(1+front*6*r)
   const temple=1-smoothstep(b,.3,1.32)
   const part=cut?.part?(1-smoothstep(abs(flow-cut.part),0,.098))*smoothstep(y,1.724,1.753):0
   const taper=tied?temple*r*.048:r*(part*.035+(buzz?.02:0))
   const x=(r+ripple-taper)*side+sweep*lift*.26*up
   const hat=capped?.011*curve*smoothstep(b,1.8,2.6)*smoothstep(y,1.66,1.706):0
   const z=(d+ripple-taper-hat)*front-.011*smoothstep(y,1.595,1.726)+volume*(cut?.brushed?-.36:.44)
   const grey=silver*smoothstep(b,.8,1.36)*(1-smoothstep(y,1.625,1.705))*(1-.72*smoothstep(b,1.7,2.68))
   const shade=base.clone().lerp(shine,buzz?.08:.09+.14*(wave+1.6)*up).lerp(salt,grey)
   shade.multiplyScalar((j===0?.42:j===1?.71:1.02+.13*cos(13*flow))*(1-.78*part))
   if(scalp){
     const fade=t===9?smoothstep(abs(side),.21,.77):smoothstep(b,.77,1.35)*(1-smoothstep(y,1.619,1.731))
     shade.lerp(scalp,cut.fade*fade)
   }
   if(tied){
     // The brushed-back cut follows the temples towards the tie.
     const comb=1-smoothstep(b,1.9,PI)
     const band=lerp(flow/PI,side*(.3+.75*(y-1.627)),comb*.76)
     if(abs(a+.236)<.03)shade.multiplyScalar(.54)
     vertex(x,y+volume+ripple,z,shade,band,(y-1.55)*3)
   }else vertex(x,y+volume+ripple,z,shade,(buzz?3:1)*flow/PI,(y-1.55)*3)
 })
 // Shorten the hanging tips on Cem's curls.
 if(curls)for(let j=-2;j<=2;j++){
   const x=.032*j,z=.121-.0058*j*j,y=1.77+.008*cos(1.7*j+id)
   const lock=new T.CatmullRomCurve3([
     new T.Vector3(x*.68,y+.011,z-.06),new T.Vector3(x+.011,y+.017,z-.015),
     new T.Vector3(x+.014,y-.005,z),new T.Vector3(x+.008,y-.029,z+.003),
     new T.Vector3(x-.014,y-(cut?.038:j===1?.067:.045),z-.006)
   ])
   const frames=lock.computeFrenetFrames(12,false)
   const points=Array.from({length:13},(_,k)=>lock.getPointAt(k/12))
   patch(8,12,(u,v,k)=>{
     const a=2*PI*u,r=.017*(1-v**1.8)
     const p=points[k].clone().addScaledVector(frames.normals[k],r*cos(a)).addScaledVector(frames.binormals[k],r*sin(a))
     vertex(p.x,p.y,p.z,base.clone().lerp(shine,.4+.27*sin(3*a)),u+.05*v,v)
   })
 }
 // Two tapered lines shaved into Ravi's fade.
 if(t===5&&id===1)for(const side of [-1,1])for(const dy of [0,.012]){
   patch(12,1,(u,v)=>{
     const k=side>0?u:1-u,a=side*(1.27+.68*k)
     const y=1.685+dy+.021*k+.0035*v*(1-k**3)
     vertex(arc(sin(a))*.118,y,arc(cos(a))*.133-.01,new T.Color(0x975b3d),0,0)
   },false)
 }
 if(tied){
   const cy=moore?1.673:1.817,cz=moore?-.154:-.094,size=moore?.047:.056
   const tilt=moore?-1.44:-.54
   const knot=(a,r,height,shade,v)=>{
     const z=r*cos(a)
     vertex(r*sin(a),cy+height*cos(tilt)-z*sin(tilt),cz+height*sin(tilt)+z*cos(tilt),shade,v,a/(2*PI))
   }
   patch(36,12,(u,v)=>{
     const a=2*PI*u,turn=a+1.31*v
     const wave=cos(7*turn)
     knot(a,size*sin(PI*v)*(1+.077*wave),-size*(.91*cos(PI*v)+.42*v**10),base.clone().lerp(shine,.15*(1+wave)),turn/(2*PI))
   })
   patch(28,1,(u,v)=>knot(2*PI*u,size*.79,size*(-.72+.14*v),new T.Color(moore?0x242c39:0xe5b459),v))
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setIndex(indices);geometry.computeVertexNormals()
 // UVs wrap at the nape and the back of each knot. Average the two
 // normals at each join to keep the moving specular highlight continuous.
 const normal=geometry.attributes.normal,a=new T.Vector3(),b=new T.Vector3()
 for(const [i,j] of seams){
   a.fromBufferAttribute(normal,i).add(b.fromBufferAttribute(normal,j)).normalize()
   normal.setXYZ(i,a.x,a.y,a.z)
   normal.setXYZ(j,a.x,a.y,a.z)
 }
 const root=new T.Group()
 root.add(new T.Mesh(geometry,material));head.add(root)
 if(t===9)spikes(root,id)
}
