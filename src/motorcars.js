// West End garage. Axles straddle the origin and local -Z points forwards.
// Distances are metres. A single wheel mesh is shared across all four hubs.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

export const carSpecs=[
 {name:'Vesper GTR',description:'Twin turbo · rear drive',color:0xff810e,mph:192,accel:9.8,grip:1,electric:false},
 {name:'Sabre R',description:'V10 · rear drive',color:0xe72330,mph:206,accel:10.5,grip:.88,electric:false},
 {name:'Apex V12',description:'V12 · all-wheel drive',color:0x175bff,mph:221,accel:10.9,grip:.96,electric:false},
 {name:'Ion S',description:'Dual motor · electric',color:0xe6eff5,mph:162,accel:12,grip:1.15,electric:true}
]
const {sin,cos,PI,abs,sqrt}=Math
const {lerp,smoothstep}=T.MathUtils
const sides=[-1,1],vec=p=>new T.Vector3(...p)
const black=0x080b10,charcoal=0x161c26,steel=0x636d80,chrome=0xcbd6eb
const standard=(roughness,metalness,envMapIntensity=1)=>new T.MeshStandardMaterial({
 vertexColors:true,side:T.DoubleSide,metalness,roughness,envMapIntensity
})
const basic=()=>new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})

// Assemble small pieces in local space, then pack per finish before uploading.
function parts(){
 const batches=new Map()
 function add(m,c,g,at,angles){
   if(angles)g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...angles)))
   if(at)g.translate(...at)
   g.deleteAttribute('uv')
   if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
   const colour=new T.Color(c),rgb=new Float32Array(g.attributes.position.count*3)
   for(let i=0;i<rgb.length;i+=3)colour.toArray(rgb,i)
   g.setAttribute('color',new T.BufferAttribute(rgb,3))
   if(!batches.has(m))batches.set(m,[])
   batches.get(m).push(g)
 }
 function box(m,c,at,w,h,d,r=0,angles){
   add(m,c,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),at,angles)
 }
 function oval(m,c,at,w,h,d,angles){
   add(m,c,new T.SphereGeometry(1,20,10).scale(w/2,h/2,d/2),at,angles)
 }
 function line(m,c,r,points,steps=points.length*2,closed=false){
   const curve=new T.CatmullRomCurve3(points.map(vec),closed)
   add(m,c,new T.TubeGeometry(curve,steps,r,6,closed))
 }
 function grid(m,c,cols,rows,sample){
   const xyz=[],ix=[]
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
     const k=xyz.length/3
     xyz.push(...sample(i/cols,j/rows))
     if(i&&j)ix.push(k-cols-2,k-cols-1,k,k,k-1,k-cols-2)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setIndex(ix);g.computeVertexNormals()
   add(m,c,g)
 }
 function finish(){
   const root=new T.Group()
   batches.forEach((list,m)=>root.add(new T.Mesh(mergeGeometries(list),m)))
   batches.clear()
   return root
 }
 return {add,box,line,oval,grid,finish}
}

function wheel(radius,alloy,rim,design){
 const {add,box,finish}=parts()
 // Revolve the cross section about the axle. Shallow channels across the
 // tread and a bead around the rim keep the tyre legible when foreshortened.
 function lathe(c,profile,steps=56){
   const points=profile.map(([x,r])=>new T.Vector2(r,x))
   add(alloy,c,new T.LatheGeometry(points,steps),null,[0,0,-PI/2])
 }
 const r=radius
 lathe(0x12141b,[[.118,r-.076],[.142,r-.06],[.143,r-.032],[.134,r-.012],[.105,r],
   [.07,r],[.067,r-.007],[.06,r],[.004,r],[0,r-.009],[-.005,r],[-.066,r],[-.07,r-.009],[-.074,r],
   [-.105,r],[-.136,r-.015],[-.14,r-.051],[-.14,r-.075],[.118,r-.076]])
 lathe(0x252832,[[.136,r-.072],[.15,r-.065],[.151,r-.056],[.134,r-.06]])
 lathe(chrome,[[.15,r-.067],[.152,r-.069],[.151,r-.075]])
 lathe(black,[[.13,r-.072],[.12,r-.087],[-.105,r-.09],[-.105,0]])
 lathe(0x444c5c,[[.065,.03],[.065,r-.113],[.063,r-.105],[.058,r-.102]])
 const count=[5,7,10,6][design]
 for(let k=0;k<count;k++){
   const a=k*2*PI/count
   for(const s of sides){
     const t=a+s*(design===2?.063:.119)
     box(alloy,rim,[.115,.159*cos(t),.159*sin(t)],.046,.239,.036,.009,[a+s*.213,0,-.101])
     box(alloy,chrome,[.139,.16*cos(t),.16*sin(t)],.005,.227,.007,0,[a+s*.213,0,-.108])
   }
 }
 // Cross-drilled discs, centre lock and studs.
 for(let k=0;k<28;k++){
   const a=k*PI/14,off=r-(k%2?.131:.151)
   box(alloy,black,[.066,off*sin(a),off*cos(a)],.003,.009,.009)
 }
 lathe(charcoal,[[.077,0],[.077,.07],[.127,.067],[.141,.052],[.141,0]],28)
 lathe(0xe2a33c,[[.142,.023],[.146,.02],[.146,0]],20)
 for(let k=0;k<5;k++){
   const a=k*PI*.4
   add(alloy,chrome,new T.CylinderGeometry(.008,.008,.012,6),[.145,.04*cos(a),.04*sin(a)],[0,0,PI/2])
 }
 return finish()
}

function plates(root,i,length){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=192
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#ffffff';ctx.fillRect(0,0,768,192)
 ctx.fillStyle='#142238';ctx.fillRect(0,0,62,192)
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f7fbff'
 ctx.font='bold 32px sans-serif';ctx.fillText('UK',31,148)
 ctx.fillStyle='#0d131c';ctx.font='bold 143px sans-serif'
 ctx.fillText(['LD26 VSR','W1 SAB','VX12 APX','EV26 ION'][i],410,99,656)
 ctx.font='bold 13px sans-serif';ctx.fillText('W1   •   WEST END MOTORS',405,179)
 for(const x of [82,742]){
   ctx.beginPath();ctx.arc(x,94,7,0,2*PI);ctx.fillStyle='#475263';ctx.fill()
   ctx.fillStyle='#b2baca';ctx.fillRect(x-5,92,10,3)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const panel=new T.PlaneGeometry(.472,.111)
 for(const end of sides){
   const plate=new T.Mesh(panel,new T.MeshBasicMaterial({map,color:end<0?0xf1f5ff:0xffc01c}))
   plate.position.set(0,end<0?.421:.498,end*(length+.031))
   if(end<0)plate.rotation.y=PI
   root.add(plate)
 }
}

export function motorcar(i){
 const {color,electric}=carSpecs[i]
 const red=i===1,blue=i===2
 const root=new T.Group(),body=parts()
 const {box,grid,oval,add,line}=body
 const paint=standard(.157,.388,1.16),trim=standard(.36,.28,.75),metal=standard(.228,.77)
 const glass=standard(.167,.64,.98),light=basic(),tail=basic()
 glass.transparent=true;glass.opacity=.946;glass.forceSinglePass=true
 // Fine highlights from the shopfronts travel over the lacquer and glass
 // as the panels turn, over the broader environment reflections.
 paint.onBeforeCompile=glass.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 V=normalize(vViewPosition);
     vec3 R=inverseTransformDirection(reflect(-V,normal),viewMatrix);
     float glow=pow(1.-clamp(dot(normal,V),0.,1.),3.);
     float rim=exp(-abs(R.y-.41+.1*R.z)*49.)+.22*exp(-abs(R.y+.04)*24.);
     float shop=smoothstep(.52,1.,sin(19.*R.x-9.*R.z))*exp(-abs(R.y-.28)*3.8);
     float window=exp(-abs(sin(14.*R.z+5.*R.x))*8.)*smoothstep(-.13,.15,R.y);
     outgoingLight+=vec3(.17,.26,.38)*glow+vec3(.15,.24,.37)*rim;
     outgoingLight+=(.15+.48*glow)*(window*vec3(.56,.81,1.)+shop*vec3(.61,.32,.22));
     // Project the reflection onto the tunnel ceiling. The strips move
     // across the bonnet, roof and glass as the car passes each fitting.
     vec3 surface=cameraPosition-inverseTransformDirection(V,viewMatrix)*length(vViewPosition);
     if(abs(surface.x-400.)<14. && abs(surface.z-350.)<39. && R.y>.13){
       vec2 lamp=surface.xz+R.xz*(5.8-surface.y)/R.y-vec2(400.,350.);
       float z=abs(mod(lamp.y+3.,6.)-3.);
       float strip=(1.-smoothstep(1.4,2.55,z))*(1.-smoothstep(36.,39.,abs(lamp.y)));
       vec2 dx=abs(abs(lamp.x)-vec2(2.75,8.25));
       vec2 shine=exp(-dx*dx*6.)+.6*exp(-dx*dx*.5);
       outgoingLight+=strip*(shine.x*vec3(.29,.46,.62)+shine.y*vec3(.62,.33,.08));
     }
     #include <opaque_fragment>`)
 }
 paint.emissive.set(color).multiplyScalar(.085)
 const length=[2.29,2.27,2.36,2.39][i],track=[1.01,1.015,1.04,.963][i]
 const axle=[1.354,1.319,1.399,1.446][i],radius=electric?.352:.347
 const tint=0x0b1625,lip=0x2d3648
 const waist=electric?.937:red?.835:.873
 const rear=electric?.984:red?.908:blue?.918:.962
 const roof=electric?1.452:red?1.175:blue?1.215:1.269
 const wheels=[],rim=wheel(radius,trim,electric?0x878da1:blue?0x201e29:0x4d5360,i)
 for(const s of sides)for(const end of sides){
   const hub=new T.Group(),tyre=rim.clone()
   hub.position.set(s*(track-.147),radius,end*axle)
   tyre.scale.x=s
   hub.add(tyre);root.add(hub)
   // Calipers sit inside the barrel and remain stationary as the rotor turns.
   box(trim,red?0xffad18:0xe82529,[s*(track-.064),radius,end*axle-.171*end],.032,.192,.075,.015)
   wheels.push({hub,tyre,front:end<0})
 }
 const hump=(x,c,r)=>Math.exp(-(((x-c)/r)**2))
 const arch=z=>abs(abs(z)-axle)
 const width=z=>track-.024-(electric?.007:red?.045:.074)*hump(z,0,1.02)+.038*hump(arch(z),0,.53)
   -(electric?.097:red?.048:.073)*(abs(z)/length)**8
 const shoulder=z=>waist-(red?.231:electric?.225:.185)*smoothstep(-z,1.37,length)+(rear-waist)*smoothstep(z,.45,length)+.028*hump(arch(z),0,.45)
 const bottom=z=>{
   const d=arch(z)
   if(d<.39)return radius+sqrt(.39**2-d*d)
   return lerp(radius,.154,smoothstep(d,.39,.434))
 }
 const sideX=(z,y)=>{
   const v=(y-.15)/(shoulder(z)-.15)
   return width(z)-.032-.018*cos(PI*v*2)+.042*hump(v,.79,.18)
     +.018*hump(arch(z),0,.45)-.04*hump(z,.64,.33)*hump(v,.46,.28)
 }
 const top=(x,z)=>{
   const n=abs(x)/width(z),nose=smoothstep(-z,electric?.77:red?.49:.72,length)
   const front=electric?.63:blue?.48:red?.43:.503
   const hood=lerp(waist+.014,front,nose)
   const deck=lerp(hood,rear,smoothstep(z,.69,length))
   return lerp(deck,shoulder(z),n**2)+(red?.009:electric?.017:.036)*hump(n,.785,.147)
      -.022*hump(n,.5,.12)*nose-.013*n**6
 }
 const arcZ=(x,end)=>end*(length-(electric?.277:red?.106:.193)*(abs(x)/track)**(red?3:4))
 const bumper=(x,y,end)=>arcZ(x,end)-end*(.091*(1-smoothstep(y,.107,.421))
   +.032*smoothstep(y,.78,.982))
 // Horizontal slices use the same edge as the side skins and both bumpers.
 // Pull the shoulders back towards the wheel to round each corner.
 const long=(a,b,n)=>Array.from({length:n+1},(_,k)=>lerp(a,b,k/n))
 // The front door occupies a complete section of the body. Split the
 // horizontal decking too, leaving the footwell open down to the floor.
 const hinge=-.84,shelf=.56,latch=electric?.125:shelf,sill=.254
 const doorZ=u=>lerp(hinge,latch,u)
 const card=(s,u,v)=>[s*.77,lerp(sill+.02,waist-.017,v),lerp(hinge+.045,latch-.034,u)]
 const leaves=new Map(sides.map(s=>[s,parts()])),doors=[]
 const mix=(a,b,t)=>a.map((x,k)=>lerp(x,b[k],t))
 function hull(s,u,z){
   const x=s*u*sideX(z,shoulder(z))
   return [x,top(x,z),z+Math.sign(z)*(abs(bumper(x,top(x,z),1))-length)*(abs(z)/length)**9]
 }
 box(trim,black,[0,.179,0],track*1.35,.168,length*1.87,.056)
 for(const s of sides){
   const door=leaves.get(s)
   for(const [a,b] of [[-length,hinge],[shelf,length]])
     grid(paint,color,28,Math.ceil(20*(b-a)),(u,v)=>hull(s,u,lerp(a,b,v)))
   if(electric){
     // The saloon's fixed rear door continues alongside the front seat.
     grid(paint,color,6,12,(u,v)=>hull(s,lerp(.77,1,u),lerp(latch,shelf,v)))
     box(trim,charcoal,[s*.762,.57,(shelf+latch)/2],.1,.74,shelf-latch)
   }
   const zs=long(-length,length,98)
   for(const e of sides)for(let k=-24;k<=24;k++){
     const a=k*PI/48
     zs.push(e*axle+.39*sin(a))
   }
   zs.sort((a,b)=>a-b)
   const skin=(z,v)=>{
     const y=lerp(bottom(z),shoulder(z),v)
     const x=s*sideX(z,y)
     const high=top(s*sideX(z,shoulder(z)),z)
     const end=Math.sign(z),level=y+v**3*(high-shoulder(z))
     return [x,level,z+end*(abs(bumper(x,level,end))-length)*(abs(z)/length)**9]
   }
   for(const band of [zs.filter(z=>z<hinge).concat(hinge),[latch,...zs.filter(z=>z>latch)]])
     grid(paint,color,band.length-1,13,(u,v)=>skin(band[Math.round(u*(band.length-1))],v))
   // Match the outer shut lines on the movable skin and fixed door frame.
   const edge=(u,v)=>{
     const z=doorZ(u),low=(sill-bottom(z))/(shoulder(z)-bottom(z))
     return skin(z,lerp(low,1,v))
   }
   grid(paint,color,28,2,(u,v)=>skin(doorZ(u),v*(sill-.154)/(shoulder(doorZ(u))-.154)))
   door.grid(paint,color,28,12,edge)
   const inner=(u,v)=>card(s,u,v)
   door.grid(trim,charcoal,1,1,inner)
   for(const [side,steps] of [[0,12],[1,12],[2,28]]){
     const bound=(fn,t)=>side===2?fn(t,0):fn(side,t)
     const jamb=t=>{
       const [,y,z]=bound(edge,t)
       return [s*.71,y,z]
     }
     // A return on the door skin and a recessed, rubber-lined jamb.
     door.grid(paint,color,steps,1,(u,v)=>mix(bound(edge,u),bound(inner,u),v))
     grid(trim,black,steps,1,(u,v)=>mix(bound(edge,u),jamb(u),v))
     line(trim,black,.006,long(0,1,steps).map(t=>bound(edge,t)))
     line(trim,lip,.014,long(0,1,steps).map(jamb))
   }
   for(const z of [hinge,shelf]){
     grid(trim,black,12,1,(u,v)=>{
       const x=s*u*.73
       return [x,lerp(.205,top(x,z),v),z]
     })
   }
   box(trim,black,[s*.729,.212,doorZ(.5)],.206,.078,latch-hinge)
   box(metal,steel,[s*.78,.255,doorZ(.5)],.065,.006,.657)
   box(trim,lip,[s*.78,.259,doorZ(.5)],.023,.002,.41)
   box(metal,chrome,[s*.80,.573,latch],.044,.057,.012)
   for(const y of [.38,.709])box(metal,steel,[s*.88,y,hinge],.052,.093,.05)
   // Padded armrest, pull, bright latch, accent stitching and speaker.
   door.box(trim,lip,[s*.759,.539,-.24],.082,.071,.581,.026)
   door.line(trim,black,.026,[[s*.77,.535,-.024],[s*.718,.595,-.112],[s*.715,.63,-.19],[s*.77,.703,-.332]])
   door.line(metal,chrome,.012,[[s*.752,.68,-.385],[s*.738,.706,-.48],[s*.765,.706,-.524]])
   door.line(trim,color,.006,[[s*.764,waist-.074,hinge+.089],[s*.764,waist-.097,-.314],[s*.764,waist-.075,latch-.089]])
   door.add(trim,black,new T.CylinderGeometry(.083,.083,.023,20),[s*.766,.413,-.593],[0,0,PI/2])
   door.add(metal,steel,new T.TorusGeometry(.083,.004,4,24),[s*.754,.413,-.593],[0,PI/2,0])
   door.box(trim,black,[s*.827,.573,latch-.021],.052,.074,.041,.009)
   door.box(metal,steel,[s*.827,.573,latch],.032,.015,.005)
   door.box(trim,black,[s*.757,.393,-.183],.043,.092,.441,.02)
   door.box(trim,lip,[s*.738,.427,-.183],.023,.023,.427,.009)
   grid(trim,black,zs.length-1,1,(u,v)=>{
     const [x,y,z]=skin(zs[Math.round(u*(zs.length-1))],0)
     return [x-s*v*.38,y-v*.058,z]
   })
   for(const e of sides){
     line(paint,color,.012,long(-PI/2,PI/2,32).map(a=>skin(e*axle+.39*sin(a),0)),36)
     add(trim,black,new T.CylinderGeometry(.382,.382,.175,40),[s*(track-.365),radius,e*axle],[0,0,PI/2])
   }
   // Lower sill, sculpted door shut line, flush handles and recessed intakes.
   box(trim,black,[s*(track-.105),.155,0],.19,.095,2*axle-.805,.029)
   box(paint,color,[s*(track-.061),.198,0],.088,.041,2*axle-.91,.018)
   const flank=(z,y,off=.005)=>[s*(sideX(z,y)+off),y,z]
   if(electric){
     const seam=new T.CatmullRomCurve3([[latch,sill],[.77,.26],[.935,.533],[1.084,waist]].map(([z,y])=>new T.Vector3(0,y,z)))
     line(trim,charcoal,.005,seam.getPoints(32).map(({z,y})=>flank(z,y)))
   }
   for(const z of electric?[-.015,.853]:[.435]){
     const y=waist-.122,panel=z>latch?body:door
     panel.box(metal,steel,flank(z,y),.021,.032,.153,.011)
     panel.box(trim,black,flank(z,y,.017),.005,.015,.115,.002)
   }
   if(!electric){
     // The intake straddles the shut line. Split its lip and each
     // horizontal vane at the same plane as the door's trailing edge.
     const start=red?.361:blue?.167:.501,rise=red?.413:blue?.399:.128
     const lipZ=v=>start+rise*(blue?v*v:v)
     const split=v=>Math.max(0,(latch-lipZ(v))/(.917-lipZ(v)))
     const cut=((latch-start)/rise)**(blue?.5:1)
     const intake=(u,v)=>{
       const y=lerp(.285,.669+.069*u,v)
       return flank(lerp(lipZ(v),.917,u),y,.014)
     }
     grid(trim,black,6,12,(u,v)=>intake(lerp(split(v),1,u),v))
     door.grid(trim,black,6,10,(u,v)=>intake(u*split(v*cut),v*cut))
     for(const v of [.12,.3,.48,.66,.84]){
       const t=Math.max(.04,split(v))
       line(metal,lip,.006,long(t,.94,4).map(u=>intake(u,v)))
       if(t>.04)door.line(metal,lip,.006,long(.04,t,4).map(u=>intake(u,v)))
     }
     for(const [batch,a,b] of [[door,0,cut],[body,cut,1]])
       batch.line(red?trim:paint,red?black:color,.019,long(a,b,8).map(v=>intake(0,v)))
     if(blue)line(metal,chrome,.017,[intake(.01,.99),intake(.79,.99),flank(1.06,.874,.013),[s*.851,.945,1.128],[s*.735,1.089,.856],[s*.612,1.171,.529]])
     if(red)door.line(trim,black,.012,[intake(.01,.01),flank(-.285,.249,.012),flank(-.78,.261,.016)])

     line(trim,black,.004,long(-2.19,-1.132,14).map(z=>{
       const x=s*width(z)*(.489-.1*(z+1.8))
       return [x,top(x,z)+.003,z+abs(bumper(x,top(x,z),1)-length)*(abs(z)/length)**9]
     }))
     for(let k=0;k<4;k++){
       const z=-1.77+.079*k
       const x=s*(blue?.279:.698)
       line(trim,black,.013,long(-.108,.108,8).map(dx=>[x+dx,top(x+dx,z)+.016,z]))
     }
   }
 }
 // Continuous curved front and rear aprons, then inset lamp and grille bands.
 const W=end=>sideX(end*length,shoulder(end*length))
 for(const end of sides)grid(paint,color,48,12,(u,v)=>{
   const z=length*end
   const x=lerp(-1,1,u)*sideX(z,lerp(.154,shoulder(z),v))
   const y=lerp(.154,top(x,z),v)
   return [x,y,bumper(x,y,end)]
 })
 const face=(x,y,end=1,d=.014)=>[x,y,bumper(x,y,end)+d*end]
 function panel(m,c,end,x1,x2,bottom,top,depth){
   grid(m,c,32,2,(u,v)=>{
     const x=lerp(x1,x2,u)
     return face(x,lerp(bottom(x),top(x),v),end,depth)
   })
 }
 const head=W(-1),back=W(1)
 const deckLine=x=>rear-.118+(electric?.014:.021)*(x/back)**2
 // Full-width red light guide with a dark lens and a different signature
 // for each car. A separate red material brightens under braking.
 const lens=red?0x4c1219:electric?0x531225:0x701022
 panel(trim,black,1,-back*.993,back*.993,x=>deckLine(x)-.095,x=>deckLine(x)+.06,.014)
 panel(tail,lens,1,-back*.985,back*.985,x=>deckLine(x)-.082,x=>deckLine(x)+.045,.019)
 const tailLine=long(-back*.988,back*.988,28).map(x=>face(x,deckLine(x)+.021,1,.034))
 line(tail,0xff111d,electric?.009:.015,tailLine,34)
 line(metal,steel,.006,tailLine.map(([x,y,z])=>[x,y+.024,z]))
 if(!electric){
   panel(trim,black,1,-back*.94,back*.94,()=>.17,x=>.693-.121*smoothstep(abs(x),.044,.524)+.101*smoothstep(abs(x),.524,.845),.015)
   for(const s of sides){
     const start=face(s*.293,.448,1,.034)
     line(trim,charcoal,.016,[face(s*.201,.624,1,.034),face(s*.281,.549,1,.03),start,face(s*.396,.297,1,.028)])
     for(let k=0;k<4;k++){
       const x=s*(.125+k*.041)
       line(tail,0xea430b,.005,[face(x,rear-.144,1,.041),face(x+s*.021,rear-.144,1,.041)])
     }
   }
   for(let k=-4;k<=4;k++){
     const x=k*.097
     box(trim,lip,face(x,.207,1,-.059),.027,.15-.013*abs(k),.262,.008,[-.144,0,0])
   }
   line(tail,0xc90a14,.009,[-.206,.206].map(x=>face(x,.328,1,.057)))
   box(tail,0xfa1119,face(0,.286,1,.033),.135,.028,.012)
   for(let k=-3;k<=3;k++)box(trim,black,face(.02*k,.286,1,.042),.004,.033,.006)
 }else{
   panel(trim,black,1,-.782,.782,()=>.168,x=>.313+.08*x*x,.014)
   line(metal,steel,.008,long(-.779,.779,20).map(x=>face(x,.312+.08*x*x,1,.024)))
   line(trim,lip,.005,long(-.529,.529,16).map(x=>face(x,.415+.044*x*x,1,.012)))
   for(const s of sides){
     line(trim,lip,.005,[face(s*.529,.428,1,.012),face(s*.584,.481,1,.011),face(s*.62,.796,1,.008)])
     line(tail,0xb92c35,.013,long(.547,.738,6).map(x=>face(s*x,.282+.08*x*x,1,.031)))
   }
 }
 box(trim,charcoal,face(0,.498,1,.01),.512,.152,.027,.013)
 box(trim,charcoal,face(0,.421,-1,.01),.508,.14,.029,.011)
 for(const s of sides)box(light,0xe1f1ff,face(s*.149,.565,1,.029),.068,.008,.01)
 plates(root,i,length)
 for(const s of sides){
   // Upper LED chevrons.
   const ledPath=red?[[.34,-.003],[.66,-.033],[.95,.015]]:electric?
     [[.46,-.005],[.77,-.012],[.946,-.041]]:blue?
       [[.35,.016],[.4,-.051],[.94,-.037],[.98,.005]]:
       [[.34,-.001],[.424,-.044],[.521,-.024],[.62,-.045],[.7,-.014],[.805,-.035],[.958,-.014],[.981,.014]]
   line(tail,0xff1820,.016,ledPath.map(([u,y])=>face(s*u*back,deckLine(u*back)+y,1,.039)))
   line(metal,chrome,.009,[face(s*.062,rear-.111,1,.048),face(0,rear-.159,1,.048)])
   line(metal,chrome,.005,[face(s*.041,rear-.114,1,.048),face(0,rear-.14,1,.048)])
   if(!electric){
     for(let k=0;k<5;k++){
       const x=s*(.497+.073*k)
       line(metal,steel,.009,[face(x,.342,1,.026),face(x+s*.043,.542+k*.019,1,.024)])
     }
     // Rolled exhaust tips set into the diffuser.
     const tips=blue?[.676]:[.587,.755]
     for(const u of tips){
       const x=s*u,r=blue?.114:.073
       const exhaust=face(x,.25,1,.068)
       add(metal,steel,new T.CylinderGeometry(r,r,.18,32),face(x,.25,1,-.018),[PI/2,0,0])
       add(trim,black,new T.CircleGeometry(r*.975,32),face(x,.25,1,.075))
       add(metal,chrome,new T.TorusGeometry(r,.007,7,28),exhaust)
       add(light,0xb7441d,new T.TorusGeometry(r*.74,.004,6,26),face(x,.25,1,.079))
     }
   }
   // Sloping headlight units, DRLs and individual projector lenses.
   const lampX=(u,v)=>head*((electric?.28:.47)+(electric?.678:.489)*u+.042*v*(1-u))
   const lampY=(u,v)=>.381+.105*u+.104*v+(electric?.107:0)-(red?.047:0)
   const lamp=(u,v,d)=>face(s*lampX(u,v),lampY(u,v),-1,d)
   grid(trim,charcoal,16,4,(u,v)=>lamp(u,v,.012))
   for(let k=0;k<5;k++){
     const u=.205+.156*k
     oval(light,0xddf7ff,lamp(u,.596,.023),.039,.038,.026)
   }
   line(light,0xc5ebff,.011,long(.034,.97,10).map(u=>lamp(u,.19,.028)))
   line(light,0x85d8ff,.008,[lamp(.963,.19,.028),lamp(.963,.904,.029)])
   line(light,0xff8335,.008,[lamp(.965,.996,.03),lamp(.744,.996,.03)])
   grid(trim,black,8,4,(u,v)=>face(s*head*(.648+.275*u-.036*v),.187+v*(.178+.092*u),-1,.012))
   for(let k=1;k<=3;k++)line(metal,lip,.008,[face(s*head*.66,.174+k*.049,-1,.023),face(s*head*.908,.174+k*.067,-1,.023)])
 }
 const grille=blue?.46:.489
 panel(trim,black,-1,-grille,grille,()=>.164,x=>electric?.253:.395-.213*x*x,.014)
 for(let k=0;k<(electric?2:5);k++)line(trim,lip,.006,long(-.46,.46,8).map(x=>face(x,.184+.037*k-.063*x*x,-1,.023)))

 for(const end of sides){
   const extent=end===1?back:head
   grid(trim,black,30,6,(u,v)=>{
     const x=(2*u-1)*extent*1.041
     return face(x,.113+.025*v,end,.078-v*.496)
   })
   line(trim,lip,.023,long(-extent,extent,18).map(x=>face(x,.132,end,.084)))
   line(metal,steel,.006,long(-extent,extent,18).map(x=>face(x,.149,end,.091)))
 }
 // A separate glazed canopy joins a raked windscreen, a double-curved roof
 // panel and rear hatch. Outboard body colour rails follow the window seams.
 const baseF=electric?-1.215:red?-1.303:-1.166,baseR=electric?1.924:red?1.702:blue?1.349:1.492
 const railF=electric?-.472:red?-.233:-.319,railR=electric?.691:blue?.439:red?.55:.407
 const seam=(s,u,v)=>{ // width and height of both windscreens
   const end=s<0?baseF:baseR,rail=s<0?railF:railR
   const x=u*lerp(electric?.809:.794,electric?.618:.583,v)
   const z=lerp(end,rail,v)-s*u*u*lerp(.169,.061,v)
   const y=lerp(top(x,z)+.013,roof-.041*u*u,v)+(red?.017:electric?.083:.042)*sin(v*PI)
   return [x,y,z]
 }
 // Black cowl and parcel shelf terminate at the cabin bulkheads.
 for(const end of sides)grid(trim,black,28,14,(u,v)=>{
   const a=u*2-1
   const z=lerp(seam(end,a,0)[2],end<0?hinge:shelf,v)
   const x=a*((electric?.809:.794)+.052*sin(v*PI))
   return [x,top(x,z)+.012,z]
 })
 const roofline=(u,v)=>{
   const [x,y,z1]=seam(-1,u,1),z2=seam(1,u,1)[2]
   return [x,y+.035*sin(PI*v),lerp(z1,z2,v)]
 }
 for(const end of sides){
   grid(glass,tint,32,16,(u,v)=>seam(end,u*2-1,v))
   for(const v of [0,1])line(trim,black,.015,long(-1,1,18).map(u=>seam(end,u,v)))
   for(const s of sides)line(paint,color,electric?.033:.042,long(0,1,12).map(v=>seam(end,s,v)))
 }
 // Paired wipers parked against the curved windscreen and fine heating
 // elements following the rear glass. Batch them with the existing trim.
 for(const s of sides){
   const bladePoint=(u,v)=>{
     const [x,y,z]=seam(-1,s*.459+u,v)
     return [x,y+.009,z-.008]
   }
   line(trim,black,.009,long(-.405,.403,10).map(u=>bladePoint(u,.115+.064*u)))
   line(metal,steel,.006,[bladePoint(.32,.012),bladePoint(0,.115)])
   oval(trim,charcoal,bladePoint(.32,.015),.044,.029,.033)
 }
 for(let i=1;i<=8;i++){
   line(trim,0x382931,.0015,long(-.938,.938,18).map(u=>{
     const [x,y,z]=seam(1,u,i/9)
     return [x,y+.003,z+.003]
   }))
 }
 grid(electric||blue?glass:paint,electric||blue?tint:red?charcoal:color,24,18,(u,v)=>roofline(u*2-1,v))
 for(const s of sides){
   const sideWindow=(u,v)=>{
     const [x1,y1,z1]=seam(-1,s,v),[x2,y2,z2]=seam(1,s,v)
     const z=lerp(z1,z2,u),w=sin(u*PI)
     return [lerp(x1,x2,u)+s*.068*w*(1-v),
       lerp(lerp(y1,y2,u),(1-v)*(top(.803,z)+.013)+v*(roof-.041)+.035*sin(v*PI),w)+.032*w*v,z]
   }
   // A small fixed triangle ahead of the mirror and the rear quarter
   // stay on the car. The frameless centre glass swings with the door.
   const door=leaves.get(s)
   const split=(z,v)=>{
     const a=seam(-1,s,v)[2],b=seam(1,s,v)[2]
     return (lerp(z,z===hinge?railF+.087:Math.min(latch,railR-.086),v)-a)/(b-a)
   }
   const pane=(u,v)=>sideWindow(lerp(split(hinge,v),split(latch,v),u),v)
   for(const [batch,panel,n] of [
     [body,(u,v)=>sideWindow(u*split(hinge,v),v),4],
     [door,pane,16],
     [body,(u,v)=>sideWindow(lerp(split(latch,v),1,u),v),10]
   ]){
     batch.grid(glass,tint,n,12,panel)
     batch.line(metal,electric?chrome:charcoal,.014,long(0,1,n).map(u=>panel(u,0)))
   }
   line(paint,color,.039,long(0,1,16).map(v=>roofline(s,v)))
   for(const u of [0,1]){
     line(trim,black,u?.024:.013,long(0,1,14).map(v=>pane(u,v)))
     door.line(trim,lip,.007,long(0,1,12).map(v=>pane(u,v)))
     const outer=hull(s,1,doorZ(u))
     door.grid(paint,color,1,1,(t,v)=>mix(mix(outer,card(s,u,1),t),pane(u,0),v))
     line(trim,black,.005,[outer,pane(u,0)])
   }
   door.line(trim,charcoal,.009,long(0,1,16).map(u=>pane(u,1)))
   door.grid(paint,color,28,4,(u,v)=>mix(hull(s,1,doorZ(u)),pane(u,0),v))
   door.grid(trim,black,28,1,(u,v)=>mix(card(s,u,1),pane(u,0),v))
   // Mirror stalk, painted cowl, mirror glass and indicator.
   door.line(trim,black,.024,[[s*.824,waist+.038,-.706],[s*.963,waist+.115,-.692],[s*1.032,waist+.137,-.668]])
   door.oval(paint,color,[s*1.079,waist+.153,-.651],.259,.108,.157,[0,s*.28,0])
   door.oval(metal,steel,[s*1.086,waist+.152,-.609],.217,.088,.107,[0,s*.28,0])
   door.box(light,0xffb459,[s*1.147,waist+.136,-.708],.077,.009,.018,.004,[0,s*.24,0])
   const pivot=new T.Group(),leaf=door.finish()
   pivot.position.set(s*.88,0,hinge)
   leaf.position.copy(pivot.position).negate()
   pivot.add(leaf);root.add(pivot);doors.push({s,pivot})

   const x=s*.41,z=electric?-.08:0
   box(trim,charcoal,[x,.265,-.514],.468,.012,.449)
   box(trim,charcoal,[x,.327,z-.106],.493,.128,.52,.055)
   box(trim,charcoal,[x,.677,z+.239],.453,.603,.139,.068,[.2,0,0])
   box(trim,black,[x,roof-.17,z+.32],.265,.189,.135,.054,[.12,0,0])
   for(const k of sides){
     box(trim,lip,[x+k*.185,.378,z-.111],.106,.108,.463,.048)
     line(metal,steel,.014,[[x+k*.063,.922,z+.287],[x+k*.063,roof-.17,z+.319]])
     oval(trim,lip,[x+k*.192,.668,z+.175],.091,.526,.186,[.2,0,0])
     line(trim,color,.006,[[x+k*.165,.429,z+.064],[x+k*.156,.748,z+.11],[x+k*.117,.923,z+.217]])
   }
 }
 box(trim,black,[0,.419,-.052],.25,.328,.714,.052)
 box(trim,lip,[0,.576,-.133],.211,.033,.429,.015)
 box(trim,black,[0,.587,-.222],.134,.023,.195,.011)
 box(trim,black,[0,waist-.098,-.762],1.46,.269,.317,.045)
 box(trim,lip,[0,waist-.057,-.593],.308,.162,.035,.015)
 box(trim,tint,[0,waist-.057,-.573],.285,.139,.012)
 for(const s of sides)box(metal,steel,[s*.546,waist-.111,-.601],.312,.01,.011)
 add(trim,black,new T.TorusGeometry(.146,.018,8,24),[.41,waist-.036,-.477],[-.37,0,0])
 line(trim,lip,.046,[[.41,waist-.066,-.472],[.41,waist-.122,-.663]])
 for(const k of sides)line(metal,steel,.016,[[.41,waist-.066,-.472],[.41+k*.137,waist-.04,-.477]])
 // Vented deck and active-looking aero foil. The electric fastback has
 // a flush lip to keep the liftback's continuous profile.
 const spoiler=electric?rear+.013:red?rear+.109:blue?rear+.214:rear+.227
 if(!electric)for(const s of sides){
   for(let k=0;k<6;k++){
     const z=(red?1.72:1.563)+.076*k
     line(trim,charcoal,.022,long(.074,.618,8).map(u=>[s*u,top(u,z)+.011,z]))
     if(!red&&k<5)line(light,blue?0x87a5ff:0x30969e,.007,long(.109,.425,6).map(u=>[s*u,top(u,z)+.032,z+.011]))
   }
   line(metal,lip,.034,[[s*.474,rear-.016,1.765],[s*.529,spoiler-.079,1.944],[s*.525,spoiler,1.99]])
   line(metal,lip,.024,[[s*.524,rear-.025,2.105],[s*.529,spoiler-.079,1.944]])
   if(red){
     grid(paint,color,16,8,(u,v)=>{
       const z=1.358+u*.719,x=.771-.17*v
       return [s*x,top(x,z)+v*(.118+.046*u),z]
     })
   }
 }
 const span=electric?.717:red?.851:.953
 const blade=(u,v)=>{
   const a=abs(u),tip=a**5
   return [span*u,spoiler+(electric?.003:.054)*tip+.041*v-.014*sin(v*PI),(electric?2.295:2.035)+(electric?-.08:.136)*tip+(.5-v)*(electric?.091:.302)]
 }
 grid(electric||red?paint:trim,electric||red?color:charcoal,36,6,(u,v)=>blade(u*2-1,v))
 for(const v of electric?[0]:[0,1])line(metal,lip,electric?.007:.014,long(-1,1,24).map(u=>blade(u,v)),32)
 if(!electric){
   for(const s of sides){
     line(paint,color,.019,long(0,1,8).map(v=>blade(s,v)))
     if(blue)grid(trim,charcoal,3,3,(u,v)=>{
       const [x,y,z]=blade(s,u)
       return [x,y+(v-.35)*.139,z]
     })
   }
   line(tail,0xff1520,.009,long(-.255,.255,6).map(u=>blade(u,-.039)))
 }
 root.add(body.finish())
 return {root,bonnet:[0,waist+.238,baseF-.032],
 setDoor(side,open){
   for(const {s,pivot} of doors)pivot.rotation.y=side===s?s*1.2*T.MathUtils.clamp(open,0,1):0
 },
 update(speed,steer,brake,dt){
   for(const {hub,tyre,front} of wheels){
     if(front)hub.rotation.y=-steer*.477
     tyre.rotation.x-=speed*dt/radius
   }
   tail.color.setScalar(brake?5.4:1.72)
   light.color.setScalar(2.1)
 }}
}
