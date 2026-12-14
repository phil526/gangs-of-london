import * as T from 'three'
import {westEndAtlas,circusLights} from './westend-art.js'
import {halls} from './night-spots.js'

const {PI,sin,cos,abs}=Math,turn=PI/2
const cream=0x9895a1,dark=0x171c2d,slate=0x31374b,gold=0xffce84,blue=0x72eaff
const neon=[0x8ffaff,0xff5e8d,0xffcb78,0x9f98ff,0xff9973,0x5ed6ed]

// A single indexed mesh per city block. One UV atlas covers curved and
// straight frontages alike, so there is no draw call per shop or window.
function masonry(uv,material){
 const xyz=[],tint=[],tex=[],ix=[],palette=new Map()
 function quad(a,b,c,d,col=0xffffff,slot='plain',light=1){
   const k=xyz.length/3
   xyz.push(...a,...b,...c,...d)
   if(!palette.has(col))palette.set(col,new T.Color(col))
   const {r,g,b:bl}=palette.get(col)
   for(let n=0;n<4;n++)tint.push(r*light,g*light,bl*light)
   const [u,v,U,V]=Array.isArray(slot)?slot:uv[slot]
   tex.push(u,v,U,v,U,V,u,V)
   ix.push(k,k+1,k+2,k+2,k+3,k)
 }
 // Local coordinates follow the street, with positive depth towards the kerb.
 function front(X,Z,angle){
   const s=sin(angle),c=cos(angle)
   const pt=(x,y,z)=>[X+x*c+z*s,y,Z-x*s+z*c]
   function panel(x,y,d,w,h,col,slot,light){
     quad(pt(x-w/2,y,d),pt(x+w/2,y,d),pt(x+w/2,y+h,d),pt(x-w/2,y+h,d),col,slot,light)
   }
   function block(x,y,d,w,h,depth,col,all=false){
     const l=x-w/2,r=x+w/2,b=d-depth
     const A=pt(l,y,d),B=pt(r,y,d),C=pt(r,y+h,d),D=pt(l,y+h,d)
     const E=pt(l,y,b),F=pt(r,y,b),G=pt(r,y+h,b),H=pt(l,y+h,b)
     quad(A,B,C,D,col)
     quad(E,A,D,H,col,'plain',.56)
     quad(B,F,G,C,col,'plain',.8)
     quad(E,F,B,A,col,'plain',.42)
     quad(D,C,G,H,col,'plain',1.24)
     if(all)quad(F,E,H,G,col,'plain',.65)
   }
   return {pt,panel,block}
 }
 // A swept profile makes the gilded domes and stepped spires on the skyline.
 function spire(x,z,rings,n=16){
   for(let k=1;k<rings.length;k++){
     const [r,y]=rings[k-1],[R,Y,col]=rings[k]
     for(let j=0;j<n;j++){
       const a=j*PI*2/n,b=(j+1)*PI*2/n
       const pt=(a,r,y)=>[x+r*sin(a),y,z+r*cos(a)]
       quad(pt(a,r,y),pt(b,r,y),pt(b,R,Y),pt(a,R,Y),col,'plain',.65+.31*cos(a-.76))
     }
   }
 }
 function build(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
   g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
   g.setIndex(ix);g.computeBoundingSphere()
   return new T.Mesh(g,material)
 }
 return {quad,front,spire,build}
}

function architecture(X,Z,atlas,material,display,seed){
 const batch=masonry(atlas,material)
 const {quad,front,spire}=batch
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=n=>Math.floor(rand()*n)
 const piccadilly=X===-50&&Z===-50
 const theatre=X===50&&Z===-50
 const central=abs(X)<200&&abs(Z)<240
 const soho=Z<0&&Z>-300&&X<0&&X>-200
 const china=X>0&&X<200&&Z<0&&Z>-300
 const market=X>200
 const arts=X<0&&X>-200&&Z>0&&Z<200
 const district=china?12:soho?6:market?16:arts?20:0
 const stores=soho||district===0?6:4
 const side=35.5,r=piccadilly?13:theatre?9:4.5+pick(3),q=side-r
 const hall=halls.find(h=>h.x===X+side&&h.z===Z)
 const base=3+pick(3),lit=central?.78:.46
 const skins=[0x65718a,0x674d54,0x877a74,0x516581,0x414457,0x595366]
 const frontDoor=(j,offset)=>(district+(j+offset)%stores)
 const broadcast=piccadilly?masonry(atlas,display):null
 // Projecting signs are lit on both faces for traffic in either direction.
 function blade(f,x,y,id){
   const [X,,Z]=f.pt(x,0,1.0)
   f.block(x,y,1.93,.32,9.6,1.91,dark)
   for(const dir of [-1,1]){
     const normal=dir*turn+Math.atan2(f.pt(0,0,1)[0]-f.pt(0,0,0)[0],f.pt(0,0,1)[2]-f.pt(0,0,0)[2])
     front(X,Z,normal).panel(0,y+.08,.17,1.67,9.44,0xffffff,'blade'+id,1.36)
   }
   f.panel(x,y+.18,1.95,.074,9.24,neon[id%neon.length],'plain',1.46)
 }
 // A continuous cornice and sill line are modelled separately from the
 // masonry so the depth is visible as the chase camera passes a doorway.
 function terrace(a,j,n,style,floors,shop){
   const s=sin(a),c=cos(a),w=2*q/n,x=-q+(j+.5)*w
   const f=front(s*side+c*x,c*side-s*x,a)
   const {panel,block,pt}=f
   const h=5.4+floors*3.45,col=skins[style],bays=Math.round(w/3.65)
   const sign=neon[shop%neon.length]
   const facadeLight=(.72+rand()*.27)*(.9+.08*c)
   const b=9
   const opening=hall&&a===turn&&(j===1||j===2)
   for(let dir of [-1,1]){
     const e=w*.5*dir
     const sill=opening?5.2:0
     quad(pt(e,sill,0),pt(e,sill,-b),pt(e,h,-b),pt(e,h,0),col,'plain',dir>0?.46:.31)
   }
   if(!opening)panel(0,0,0,w,5.42,0xffffff,'store'+shop,central?1.25:.96)
   block(0,5.22,.53,w,.34,.55,slate)
   panel(0,5.39,.545,w,.058,sign,'plain',1.4)
   for(let k=0;k<floors;k++)for(let i=0;i<bays;i++){
     const key=pick(4)
     panel(-w*.5+w*(i+.5)/bays,5.4+k*3.45,0,w/bays+.002,3.455,0xffffff,'bay'+style+key,facadeLight)
   }
   block(-w/2+.15,5.49,.26,.36,h-5.4,.3,style===4?slate:col)
   if(floors>=4)block(0,12.17,.33,w,.22,.35,col)
   block(0,h-.25,.48,w+.03,.46,.57,slate)
   panel(0,h,.5,w,.105,cream)
   // Mansard roofs and copper dormers over the parapet.
   quad(pt(-w*.5,h,0),pt(w*.5,h,0),pt(w*.5,h+2.8,-1.6),pt(-w*.5,h+2.8,-1.6),slate)
   if(rand()<.63){
     for(let i=1;i<bays;i++){
       const offset=w*(i/bays-.5)
       block(offset,h+.41,-.17,1.68,1.73,1.6,dark)
       panel(offset,h+.53,-.15,1.24,1.43,rand()<.31?0xb69980:0x474a64)
       panel(offset,h+.53,-.135,.08,1.43,dark)
     }
   }
   if(rand()<.65){
     block(w*.31,h+.5,-1.8,1.35,4.4,1.26,0x43323b,true)
     block(w*.31,h+4.6,-1.72,1.54,.36,1.46,slate,true)
   }
   if(rand()<.63&&!opening){
     // A small glowing canopy with a dark underside and two edge tubes.
     const depth=.9+rand()*.89
     block(0,3.57,depth,w-.5,.33,depth,dark)
     panel(0,3.65,depth+.015,w-.58,.11,sign,'plain',1.85)
     for(const v of [-1,1]){
       const p=pt(v*(w-.51)*.5,3.62,depth*.53)
       front(p[0],p[2],a+v*turn).panel(0,3.62,.014,depth*.91,.14,sign,'plain',1.43)
     }
   }
   const behindScreen=piccadilly&&(a===0&&j===n-1||a===turn&&j===0)
   const special=central&&(j===0||j===n-1)&&rand()<.4
   if(special||rand()<lit*.31){
     const id=pick(4)
     block(0,5.82,.42,4.99,9.28,.46,dark)
     panel(0,6,.44,4.61,8.92,0xffffff,'poster'+id,1.23)
     for(const v of [-1,1])panel(v*2.42,5.92,.45,.064,9.07,neon[id])
   }
   if(rand()<lit*.66){
     const y=4.68+rand()*1.23,id=china?6+pick(2):soho?1+pick(5):arts?8+pick(4):pick(12)
     if(!behindScreen)blade(f,-w/2+.29,y,id)
   }
   if(rand()<.22){
     const x=w*.31
     panel(x,5.4,.28,.082,h-5.4,sign,'plain',1.7)
     panel(x+.16,5.4,.28,.027,h-5.4,sign)
   }
 }
 // Rounded street corners follow a true arc, including the LED fascia.
 function corner(a,j,style){
   const cx=q*(sin(a)+cos(a)),cz=q*(cos(a)-sin(a))
   const hero=piccadilly&&j===0,stage=theatre&&j===3
   const floors=hero?5:stage?6:base+pick(3)
   const h=5.4+floors*3.45
   const p=(t,y,z)=>[cx+sin(a+t*turn)*(r+z),y,cz+cos(a+t*turn)*(r+z)]
   const count=hero?12:stage?8:Math.round(r*.51)
   // Return the top storeys into the block. They are visible above shorter
   // adjoining roofs when the camera is level with a dome.
   const sections=Math.round(r/3.3)
   for(const edge of [0,1]){
     const normal=a+(edge?2:-1)*turn
     const [x,,z]=p(edge,0,-r*.5)
     const face=front(x,z,normal)
     for(let k=3;k<floors;k++)for(let i=0;i<sections;i++){
       face.panel((i+.5-sections*.5)*r/sections,5.4+k*3.45,-.012,r/sections+.006,3.46,0xffffff,'bay'+style+(k+i)%4,.47)
     }
   }
   function arc(y,H,z,col,slot,light=1,N=count){
     const cell=typeof slot==='string'?atlas[slot]:[0,0,1,1]
     const [u,v,U,V]=cell
     const target=slot?batch:broadcast
     for(let k=0;k<N;k++){
       const s=k/N,t=(k+1)/N
       target.quad(p(s,y,z),p(t,y,z),p(t,y+H,z),p(s,y+H,z),col,[u+s*(U-u),v,u+t*(U-u),V],light)
     }
   }
   let store=hero?2:stage?20:frontDoor(j,pick(stores))
   if(arts)store=16+j
   arc(0,5.42,0,0xffffff,'store'+store,1.18)
   arc(5.33,.32,.23,cream,'plain')
   if(hero){
     arc(5.58,15.7,0,dark,'plain')
     arc(5.72,15.4,.18,0xffffff,null)
     // Continue the LED panels along both straight sides of the building.
     for(const dir of [0,turn]){
       const f=front(dir?side:q-5.5,dir?q-5.5:side,dir)
       f.block(0,5.58,.63,11.02,15.68,.66,dark)
       f.panel(0,5.75,.66,10.74,15.3,0xffffff,dir?'poster1':'poster3',1.32)
     }
     arc(21.25,h-21.25,0,slate,'plain')
   }else{
     for(let k=0;k<floors;k++)for(let i=0;i<count;i++){
       const s=i/count,t=(i+1)/count,y=5.4+k*3.45
       quad(p(s,y,0),p(t,y,0),p(t,y+3.45,0),p(s,y+3.45,0),0xffffff,'bay'+style+pick(4),.92)
     }
     if(stage||central&&rand()<.31){
       const face=front(cx+sin(a+turn/2)*r,cz+cos(a+turn/2)*r,a+turn/2)
       face.block(0,6.28,.33,r*1.31,r*.61,2.44,dark)
       face.panel(0,6.41,.36,r*1.29,r*.58,0xffffff,'theatre'+(stage?0:1),1.4)
       arc(3.42,.56,1.51,0x64344c,'plain')
       for(let m=0;m<3;m++)arc(3.47+m*.19,.061,1.53,gold,'plain',1.6)
     }
   }
   arc(h-.3,.76,.31,slate,'plain')
   arc(h+.32,.16,.35,central?neon[j]:cream,'plain')
   if(stage||(!hero&&rand()<.25)){
     spire(cx,cz,[[r,h-.1],[r*.95,h+1.45,cream],[r*.97,h+1.72,slate],[r*.76,h+4.56,0x324552],
       [r*.37,h+6.48,0x445765],[r*.18,h+6.79,slate],[r*.18,h+7.44,cream],[.22,h+8.08,slate],
       [.11,h+10.91,0xce9654],[0,h+11.42,gold]])
   }
 }
 for(let j=0;j<4;j++){
   const a=j*turn
   const n=r>=9?3:4
   const st=pick(6),shop=pick(stores)
   // Set back the two façades behind the walls of Monument Underpass.
   if(Z===350&&(X===350&&j===1||X===450&&j===3)){
     front(sin(a)*(side-2),cos(a)*(side-2),a).block(0,0,0,2*q,19,3,slate)
   }else if(X===50&&Z===150&&j===3)gallery(batch,side,q)
   else for(let i=0;i<n;i++)terrace(a,i,n,(st+i)%6,base+pick(3),frontDoor(i,shop))
   corner(a,j,st)
 }
 // Street blocks contain a core behind the perimeter roofs. This hides
 // gaps over lower terraces without a second copy of the detailed facade.
 const baseY=hall?5.28:.12
 front(0,0,0).block(0,baseY,side-8.1,2*side-16.2,base*3.45+6.22-baseY,2*side-16.2,0x2a3043,true)
 if(X===-50&&Z===350)clockTower(batch)
 else if(X===-50&&Z===-150)telecom(batch)
 else if(!(X===450&&Z===550)&&rand()<(central?.55:.66))tower(batch,pick,base)
 const mesh=batch.build()
 mesh.position.set(X,0,Z)
 if(broadcast)mesh.add(broadcast.build())
 return mesh
}

// Compressed West End skyline. Only the silhouette, illuminated windows
// and tower crowns rise above the principal roofline.
function tower({front},pick,base){
 const x=pick(16)-8,z=pick(16)-8,t=pick(4),w=24+pick(13)
 const y=base*3.45+5,H=20+pick(22)+pick(27)
 const top=y+H
 for(let j=0;j<4;j++){
   const f=front(x,z,j*turn),n=Math.ceil(H/24)
   for(let k=0;k<n;k++)f.panel(0,y+k*H/n,w*.5,w,H/n+.006,0xffffff,'tower'+t,.68+.13*j)
   f.panel(0,top,w*.5,w,.98,slate)
   f.panel(0,top+.98,w*.5,w,.16,neon[t])
   if(t%2)for(let i=-1;i<=1;i++)f.panel(i*w*.43,y,w*.5+.07,.48,H,slate)
 }
 const f=front(x,z,0)
 f.block(0,top,w*.33,w*.66,5,w*.66,0x292f46,true)
 f.block(0,top+4,.22,.4,9,.4,dark,true)
 f.block(0,top+13,.24,.45,.47,.45,0xff3434,true)
}
function clockTower({front,spire}){
 for(let j=0;j<4;j++){
   const {panel,block}=front(16,-12,j*turn)
   panel(0,13,6,12,46,0x76645a)
   for(let k=-2;k<=2;k++){
     panel(k*1.85,15,6.04,1.22,38,0x473941)
     panel(k*1.85,47,6.07,.22,6,0xfdc076)
   }
   for(let k=0;k<6;k++)panel(0,18+k*7,6.1,12,.31,0xa18261)
   block(0,55,6.48,13,1,.74,0xa78254)
   panel(0,56,6.2,12.4,12.4,0xffffff,'clock',1.34)
   block(0,68.4,6.55,13.1,.72,.68,gold)
   for(let k=-1;k<=1;k+=2)block(k*5.9,17,6.29,.56,54,.41,0xb69770)
 }
 spire(16,-12,[[9,69],[6.1,77,0x30303b],[6.1,78,gold],[5.7,81,0x946530],[6.1,82,gold],
   [.91,92,slate],[.91,93,gold],[.35,93.5,slate],[.12,97,gold],[0,97.5,gold]],8)
}
function telecom({spire}){
 const rings=[[5,17],[4.5,46,slate],[4.9,47,cream],[4.9,69,slate]]
 for(let i=0;i<5;i++){
   const y=70+i*4
   rings.push([8.2,y,dark],[8.2,y+.46,i===3?0xff3366:blue],[7.81,y+1,slate],[7.8,y+2.68,0x474d68],[8.2,y+3,dark])
 }
 rings.push([5.6,90,slate],[5.6,91,cream],[4,91,dark],[3.3,95,slate],[2.9,95.5,0xff6789],[1,96,dark],[.48,105,slate],[.51,106,0xff534e],[0,107,gold])
 spire(20,16,rings)
}
function gallery({front,quad,spire},side,q){
 const {pt,panel,block}=front(-side,0,3*turn)
 block(0,.13,0,2*q,17,3,0x766f76)
 for(let i=-7;i<=7;i++)panel(i*3.65,2.8,.06,3.26,9.4,0xffffff,'bay21',.8)
 for(let i=0;i<6;i++)block(0,.15+i*.23,2.35-i*.27,31-i*.34,.25,3,0x73717a)
 for(let i=-4;i<=4;i++)if(i!==0){
   const [x,,z]=pt(i*3.43,0,1.22)
   spire(x,z,[[.93,1.51],[.93,1.99,cream],[.68,2.2,gold],[.55,11.69,0xdbbb9b],[.93,12.1,cream],[1,12.82,cream]],10)
 }
 block(0,12.79,2.61,32,1.96,3.55,cream)
 block(0,14.75,2.72,33,.28,3.68,gold)
 quad(pt(-16.3,15,2.68),pt(16.3,15,2.68),pt(0,20.7,2.68),pt(0,20.7,2.68),0xd8b991)
 quad(pt(-14.4,15.38,2.71),pt(14.4,15.38,2.71),pt(0,20.08,2.71),pt(0,20.08,2.71),0x645661)
 spire(-17,0,[[12,13],[12,25,0xada18e],[12.6,26,gold],[12.5,27,slate],[11,31,0x31455b],
   [8,35,0x44576c],[4,37.5,0x576a7b],[1.8,37.9,slate],[1.6,40,gold],[0,41,0x556573]],24)
}
// A second, much more distant ring of offices carries the skyline across
// each street's vanishing point. Fog blends into its base, the tops keep
// their silhouette and bright windows. All four directions share a mesh.
function horizon(map,uv){
 const material=new T.MeshBasicMaterial({vertexColors:true,map,side:T.DoubleSide,fog:false})
 material.onBeforeCompile=shader=>{
   shader.vertexShader='varying float altitude;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     altitude=position.y;
   `)
   shader.fragmentShader='varying float altitude;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 haze=vec3(.085,.125,.227);
     vec3 glass=vec3(.022,.033,.069)+diffuseColor.rgb*.55;
     diffuseColor.rgb=mix(haze,glass,smoothstep(3.,60.,altitude)*.85);
   `)
 }
 const batch=masonry(uv,material)
 for(let j=0;j<4;j++){
   const {panel,pt}=batch.front(0,0,j*turn)
   for(let i=-12;i<=12;i++){
     const k=i+12+j*25,x=i*25+(i%2?3:-6)
     const y=i===0?89+j*4:30+42*(.5+.5*sin(k*1.724))
     const w=18+8*(.5+.5*cos(k)),d=-(297+i%3*13)
     const glass='tower'+k%4
     if(i===0&&j===0){
       const h=114
       // Faceted taper, uneven crown and a lit edge on the glass spire.
       for(let tier=0;tier<4;tier++){
         const a=tier/4,b=a+.25
         const p=(s,t,z)=>pt(x+(s*(1-t)+t*.3)*19,t*h,d+z)
         for(let face=-1;face<=0;face++)
           batch.quad(p(face,a,0),p(face+1,a,0),p(face+1,b,0),p(face,b,0),face?0x818cc4:0xffffff,glass)
         batch.quad(p(0,a,.1),p(.046,a,.1),p(.046,b,.1),p(0,b,.1),blue)
       }
       panel(x+5.71,h-.5,d+.1,1.1,1.3,0xff2626,'plain',3)
     }else{
       const n=Math.ceil(y/25)
       for(let row=0;row<n;row++)panel(x,row*y/n,d,w,y/n+.04,0xffffff,glass)
       panel(x,y,d,w,1.3,dark)
       if(k%3)panel(x,y+.5,d+.05,w,.48,k%2?blue:gold)
       panel(x,y+1,d,w*.68,4,slate)
       panel(x,y+5,d,.6,7,dark)
       panel(x,y+12,d,1.3,1.2,0xff2626,'plain',3)
     }
   }
 }
 return batch.build()
}
export function westEnd(scene,roads){
 const {map,uv}=westEndAtlas(),display=circusLights()
 const material=new T.MeshBasicMaterial({vertexColors:true,map,side:T.DoubleSide})
 const skyline=horizon(map,uv)
 scene.add(skyline)
 const blocks=[]
 // An extra row beyond each boundary closes the view from the perimeter.
 const positions=[roads[0]-50,...roads.map(r=>r+50)]
 for(const x of positions)for(const z of positions){
   if(z===450&&x>200)continue
   const seed=(x+478)*91475+(z+521)*1313
   const mesh=architecture(x,z,uv,material,display.material,seed)
   blocks.push(mesh);scene.add(mesh)
 }
 return (time,camera)=>{
   display.timer.value=time
   if(!camera)return
   const {x,z}=camera.position
   skyline.position.set(x*.975,0,z*.975)
   const range=Math.min(240,scene.fog?.far||240)
   for(const m of blocks){
     const dx=Math.max(0,abs(m.position.x-x)-37),dz=Math.max(0,abs(m.position.z-z)-37)
     m.visible=dx*dx+dz*dz<range*range
   }
 }
}
