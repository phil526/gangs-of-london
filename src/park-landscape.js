// The paths, planting and lake are a single landscape around a flat play surface.
import * as T from 'three'
import {group,box,cyl,orb,batch,pi,paint,blockers} from './world.js'
import {tree,foliage,wind} from './landmarks.js'
import {wearMap} from './surfaces.js'

const tau=2*pi
const noise=i=>T.MathUtils.euclideanModulo(Math.sin(i*12.9898+78.233)*43758.5453,1)
const walk=[[0,-59],[0,-42],[0,-34],[-3.4,-25],[-1,-17],[3.5,-9],[3.8,0],[2,11],[-3,20],[0,34],[0,42],[0,59]]
const loop=[[0,-39],[-8,-32],[-16,-23],[-17.5,-10],[-16,0],[-17.7,12],[-15,25],[-7,34],[0,39]]
const east=[[0,-40],[10,-35],[16,-26],[15,-18],[9,-15],[3,-10]]
const west=[[2,10],[10,12],[16,18],[17,27],[10,35],[0,39]]
function spline(points){
 return new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
}

// Paint the wheels and frame in the tangent frame of each travel lane.
// Elongate the symbol so it is legible at a shallow viewing angle.
function cycleMark(c){
 c.save();c.translate(0,1.38);c.scale(.968,1.59)
 c.strokeStyle='#ffedcb';c.lineWidth=.062;c.beginPath()
 for(const x of [-.293,.293]){
   c.moveTo(x+.171,.087);c.arc(x,.087,.171,0,tau)
 }
 c.stroke()
 c.stroke(new Path2D('M-.293 .087 L-.108 -.14 .174 -.14 -.044 .087 Z M-.044 .087 L-.135 -.23 M-.224 -.23 L-.072 -.23 M.293 .087 L.147 -.257 .259 -.257'))
 c.restore()
}

// Concentric stone courses and an eight-point mosaic echo the octagonal
// bandstand. The outer ring is flush with the connecting gravel paths.
function apron(c){
 c.save();c.translate(-2.5,0)
 c.fillStyle='#bf9f78';c.beginPath();c.arc(0,0,4.933,0,tau);c.fill()
 c.lineCap='butt'
 const ring=(r,w,col)=>{
   c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
 }
 ring(4.168,1.317,'#977658')
 for(let i=0;i<48;i++){
   c.rotate(pi/24)
   for(const r of [3.76,4.17,4.58]){
     c.lineWidth=.38
     c.strokeStyle=['#d3b892','#e7c99f','#d7b488','#edd3ad'][Math.floor(noise(i+r)*4)]
     c.beginPath();c.arc(0,0,r,.006,pi/24-.006);c.stroke()
   }
   if(i%6)continue
   c.fillStyle='#8a573c';c.fill(new Path2D('M-.54 4.13 L0 3.67 .54 4.13 0 4.63Z'))
   c.fillStyle='#31574b';c.fill(new Path2D('M-.38 4.13 L0 3.81 .38 4.13 0 4.47Z'))
   c.fillStyle='#f9cd72';c.fill(new Path2D('M-.16 4.13 L0 3.99 .16 4.13 0 4.28Z'))
 }
 ring(4.827,.096,'#765541');ring(4.928,.099,'#f5dfb6')
 c.restore()
}
function lawn(root){
 const map=paint(1024,2048,(c,w,h)=>{
   // One canvas keeps all the path joints flush, even at a grazing angle.
   c.scale(h/112,h/112);c.translate(24.5,56)
   c.fillStyle='#83ac54';c.fillRect(-25,-56,57,112)
   for(let i=0;i<340;i++){
     const x=noise(i)*56-24,z=noise(5*i+7)*112-56,r=1.4+noise(3*i)*5
     const g=c.createRadialGradient(x,z,0,x,z,r)
     g.addColorStop(0,['#dbd9745a','#2b724a82','#68974987'][i%3]);g.addColorStop(1,'#75984b00')
     c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r)
   }
   c.fillStyle='#e7eb9620'
   for(let j=-10;j<10;j++)c.fillRect(j*3,-56,1.5,112)
   c.lineCap=c.lineJoin='round'
   const tracks=[[loop,2.4],[east,2.7],[west,2.7],[[[-18,0],[-8,0],[0,0],[7,0]],3], [walk,5.1]]
   for(const [points,width] of tracks){
     const curve=spline(points)
     const samples=Array.from({length:201},(_,i)=>[curve.getPoint(i/200),curve.getTangent(i/200)])
     function line(off,thick,colour){
       c.lineWidth=thick;c.strokeStyle=colour;c.beginPath()
       for(const [p,t] of samples)c.lineTo(p.x+off*t.z,p.z-off*t.x)
       c.stroke()
     }
     line(0,width+.72,'#44562766');line(0,width+.54,'#847055')
     line(0,width,'#b99b72');line(0,width-.21,'#ddc196')
     line(-.09,width-.72,'#e5cba3')
     // A narrow run of individually jointed setts follows either curve.
     c.save();c.lineCap='butt'
     for(const s of [-1,1]){
       const edge=s*(width/2+.127)
       c.setLineDash([.556,.061]);line(edge,.211,'#d9ba91')
       c.setLineDash([.556,1.295]);line(edge,.211,'#bda079')
       c.setLineDash([.556,.061]);line(edge-.069*s,.061,'#f1dcaf')
     }
     c.restore()
     // Small clusters of fallen leaves collect on the gravel margins.
     for(let k=0;k<32;k++){
       const t=noise(k+57),a=curve.getPoint(t),b=curve.getTangent(t)
       const offset=(k%2?1:-1)*(width*.5-.19)
       c.save();c.translate(a.x+offset*b.z,a.z-offset*b.x)
       for(let j=0;j<6;j++){
         const q=6*k+j,r=noise(7*q)
         c.fillStyle=['#846234b9','#bf7432b5','#e9a635c5','#846d33cb'][j%4]
         c.beginPath();c.ellipse(.93*noise(q)-.47,.82*noise(q+3)-.41,.052,.063+.092*r,3.6*r,0,tau);c.fill()
       }
       c.restore()
     }
     if(points!==walk)continue
     line(.99,2.72,'#b4654d')
     for(const x of [.37,1.61]){
       line(x,.45,'#863e3125')
       line(x-.04,.134,'#71322223')
     }
     for(const x of [-.24,2.23])line(x,.078,'#f7dfa9')
     c.setLineDash([.71,1.09]);line(1,.072,'#f7dfa9');c.setLineDash([])
     for(const t of [.117,.244,.38,.61,.755,.883]){
       const p=curve.getPoint(t),dir=curve.getTangent(t)
       c.save();c.translate(p.x,p.z);c.rotate(-Math.atan2(dir.x,dir.z))
       for(const s of [-1,1]){
         c.save();c.translate(1+s*.61,0);c.scale(-s,-s)
         c.fillStyle='#ffefd0';c.fill(new Path2D('M-.33 0L0 -.5 .33 0 .1 -.12 .1 .51 -.1 .51 -.1 -.12Z'))
         cycleMark(c)
         c.restore()
       }
       c.restore()
     }
     // Chips in the painted markings and grit gathered near the shoulders.
     for(let i=0;i<3400;i++){
       const [p,t]=samples[i%201],d=.99+(noise(4*i)-.5)*2.68
       const along=noise(i+6)-.5
       c.fillStyle=i%4?'#843b2444':'#fff5c544'
       c.fillRect(p.x+t.z*d+t.x*along,p.z-t.x*d+t.z*along,.059,.048+noise(i)*.073)
     }
   }
   apron(c)
 })
 map.name='park grass'
 const ground=new T.Mesh(new T.PlaneGeometry(56,112),new T.MeshLambertMaterial({map}))
 ground.rotation.x=-pi/2;ground.position.x=3.5;root.add(ground)
 box(root,0,-.28,0,124,.42,168,0x648848)
 return map
}
function blades(){
 const map=paint(384,384,(c,w,h)=>{
   c.fillStyle='#969696';c.fillRect(0,0,384,384)
   for(let j=0;j<11500;j++){
     const x=Math.random()*384,y=Math.random()*384,d=1+Math.random()*8
     c.fillStyle=['#40404088','#e3e3e3ac','#96969688','#27272770'][j%4]
     c.beginPath();c.moveTo(x,y);c.lineTo(x+2,y);c.lineTo(x-4+Math.random()*8,y-d);c.fill()
   }
   // Pack the path aggregate into the unused green channel. Its individual
   // stones are smaller than the grass blades at the same world scale.
   const gravel=c.getImageData(0,0,w,h),pixels=gravel.data
   let seed=179
   const random=()=>((seed=seed*16807%2147483647)/2147483647)
   for(let i=1;i<pixels.length;i+=4){
     const edge=i>=4*w?pixels[i-4*w]:154
     const grain=154+91*(random()-.5)
     pixels[i]=.24*edge+.76*grain
     if(random()<.023)pixels[i]=random()<.5?68:222
   }
   c.putImageData(gravel,0,0)
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 return map
}
// Split warm and cool roses into sunlit petals, a broad leaf and its vein.
// The same texture wraps the clipped sides and crown of each raised bed.
function roseHedge(){
 const map=paint(512,192,c=>{
   c.fillStyle='#214627';c.fillRect(0,0,512,192)
   for(let j=0;j<2100;j++){
     const v=noise(11*j)
     c.save();c.translate(noise(7*j)*512,v*192);c.rotate(j*2.4)
     c.fillStyle=['#284b30','#457235','#69963a','#83a454','#487d3d','#b3c854'][Math.floor(noise(j+4)*(6-v*2))]
     c.beginPath();c.ellipse(0,0,4,10,0,0,tau);c.fill()
     c.fillStyle='#b6e76877';c.fillRect(0,-9,.92,17)
     c.restore()
   }
   for(let j=0;j<43;j++){
     c.save();c.translate(11+noise(j)*490,9+noise(j+114)**2*157)
     c.fillStyle=['#fa4763','#e61f39','#ff9a51','#ffecd5'][j%4]
     for(let k=0;k<7;k++){
       c.rotate(tau/7)
       c.beginPath();c.ellipse(0,5,4.2,6.18,0,0,tau);c.fill()
     }
     c.fillStyle='#ffbc4a';c.beginPath();c.arc(0,0,3.34,0,tau);c.fill();c.restore()
   }
 })
 return new T.MeshLambertMaterial({map})
}
function wildflowers(bloom){
 const map=paint(384,256,c=>{
   for(let i=0;i<193;i++){
     const x=19+noise(i)*346,h=(35+noise(i+77)*157)*(bloom?.77:1),d=(noise(i+30)-.5)*83
     c.fillStyle=['#567837','#437440','#a6b83c','#78863f','#afbf57'][i%5]
     c.beginPath();c.moveTo(x,256);c.quadraticCurveTo(x+d*.3,256-h*.8,x+d,256-h);c.lineTo(x+9,256);c.fill()
   }
   // Buttercups and daisies, with taller spikes of purple salvia.
   if(!bloom)return
   for(let i=0;i<25;i++){
     const x=29+noise(i+155)*322,h=80+noise(i+67)*123,d=(noise(i+28)-.5)*45
     c.strokeStyle='#648634';c.lineWidth=4
     c.beginPath();c.moveTo(x,256);c.quadraticCurveTo(x,256-h*.7,x+d,256-h);c.stroke()
     c.save();c.translate(x+d,256-h);c.rotate(-d*.012)
     if(i%3){
       c.fillStyle=i%2?'#ffbf21':'#fffbe3'
       for(let j=0;j<8;j++){
         c.rotate(pi/4);c.beginPath();c.ellipse(0,9,4.7,9,0,0,tau);c.fill()
       }
       c.fillStyle='#e58b19';c.beginPath();c.arc(0,0,6.8,0,tau);c.fill()
     }else{
       for(let j=0;j<11;j++){
         c.fillStyle=['#7543b1','#b58aff','#8b53d0','#efcbff'][j%4]
         c.beginPath();c.ellipse((j%2?1:-1)*(8-j*.69),17-5.9*j,9-j*.45,9.2,j%2?.55:-.55,0,tau);c.fill()
       }
     }
     c.restore()
   }
 })
 return new T.MeshLambertMaterial({map})
}
// A low-cost second row of tree crowns gives the park a deeper horizon.
function woodland(){
 const map=paint(512,512,c=>{
   c.strokeStyle='#533f30';c.lineCap='round'
   const branch=(x,y,angle,length,width,n)=>{
     const X=x+Math.sin(angle)*length,Y=y-Math.cos(angle)*length
     c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=width;c.stroke()
     if(n){
       for(let j=-1;j<=1;j++)branch(X,Y,angle*.69+j*(.43+.63*Math.random()),length*.78,width*.53,n-1)
     }else for(let i=0;i<180;i++){
       const u=tau*Math.random(),r=67*Math.random()**.64
       c.fillStyle=['#647f3b','#62934f','#39693c','#a1b94c','#528143'][i%5]
       c.beginPath();c.arc(X+r*Math.cos(u),Y+r*Math.sin(u),1+Math.random()*7,0,tau);c.fill()
     }
   }
   branch(256,512,0,105,27,4)
 })
 return new T.MeshLambertMaterial({map})
}

function serpentine(stage,root){
 const clock={value:0},water=new T.Mesh(new T.PlaneGeometry(33,126),new T.ShaderMaterial({
   uniforms:{clock,hour:stage.userData.timeOfDay,grain:{value:wearMap()}},
   vertexShader:`varying vec2 p;
     void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 p;uniform float clock,hour;uniform sampler2D grain;
   void main(){
     vec2 v=p*vec2(.16,.038);
     float a=texture2D(grain,v+vec2(clock*.023,0)).r;
     float b=texture2D(grain,v*2.6-vec2(clock*.052,0)).r;
     float wave=a*.68+b*.32;
     vec3 deep=vec3(.025,.165,.159),sky=vec3(.35,.68,.83);
     if(hour>1.5){deep=vec3(.01,.032,.063);sky=vec3(.038,.13,.22);}
     else if(hour>.5){deep=vec3(.071,.109,.149);sky=vec3(.8,.44,.24);}
     float bank=smoothstep(7.,17.,abs(p.x)+b*2.);
     vec3 water=mix(deep,sky,smoothstep(.21,.9,wave)*(.91-.68*bank));
     water+=sky*1.15*smoothstep(.69,.84,b);
     gl_FragColor=vec4(water,1.);
     #include <colorspace_fragment>
   }`
 }))
 water.rotation.x=-pi/2;water.position.set(-41,-.046,0);stage.add(water)
 box(root,-24.69,.049,0,.56,.22,112,0xd7cbb1)
 // The far bank undulates behind the swans. A bridge forms the horizon.
 const hill=new T.IcosahedronGeometry(.5,1)
 for(let j=-10;j<=10;j++){
   const h=6+5*noise(j)
   box(root,-63,-.11,6*j,14,h,18,0x47783b,hill)
   box(root,-59,.38,j*6,7,1.52,9,0xb8a685,hill)
 }
 const bridge=group();bridge.position.set(-42,0,43);root.add(bridge)
 for(let j=-2;j<=2;j++){
   box(bridge,8*j,1,0,.93,2,3.2,0xb5a58d)
   if(j===2)continue
   for(let k=0;k<12;k++){
     const a=(k+.5)*pi/12
     box(bridge,8*j+4.06+3.77*Math.cos(a),1.67+1.33*Math.sin(a),0,.86,.54,3.1,0xe0d8bc).rotation.z=-.34*Math.cos(a)
   }
 }
 box(bridge,0,3.47,0,35,.68,3.35,0xb4aa93)
 for(let j=-34;j<=34;j++)box(bridge,j*.5,4,-1.61,.07,1.11,.09,0x283e38)
 box(bridge,0,4.54,-1.61,35,.1,.12,0x254735)
 const flock=[]
 for(let i=0;i<4;i++){
   const p=group()
   orb(p,0,.155,0,.52,.389,.88,0xfaf4df)
   for(const s of [-1,1])orb(p,s*.19,.24,.07,.208,.251,.63,0xfff9ed).rotation.x=-.23
   const neck=new T.CatmullRomCurve3([[0,.18,-.24],[0,.42,-.406],[0,.66,-.33],[0,.818,-.408]].map(v=>new T.Vector3(...v)))
   box(p,0,0,0,1,1,1,0xfffdea,new T.TubeGeometry(neck,11,.052,6))
   orb(p,0,.823,-.467,.148,.159,.215,0xf7f5e2)
   orb(p,0,.807,-.578,.139,.096,.175,0x302221)
   orb(p,0,.79,-.63,.118,.067,.212,0xe98d26)
   for(let j=0;j<3;j++)box(p,0,.021,.18*j,1,1.6,1,0x97d5dc,new T.RingGeometry(.46+j*.19,.47+j*.19,26)).rotation.x=-pi/2
   batch(p);flock.push(p)
 }
 return {mount(){stage.add(...flock)},move(t){
   clock.value=t
   flock.forEach((p,i)=>{
     const a=t*.064+.55*(i%2)+pi*Math.floor(i/2)
     p.position.set(-31+3.8*Math.cos(a),-.048+.009*Math.sin(t*2+i),24*Math.sin(a))
     p.rotation.y=Math.atan2(3.8*Math.sin(a),-24*Math.cos(a));p.updateMatrix()
   })
 }}
}

export function landscape(stage,root){
 const turf=lawn(root),bank=serpentine(stage,root)
 const grass=wildflowers(0),flowers=wildflowers(1),distant=woodland()
 const rootBark=new T.IcosahedronGeometry(.5,0)
 const quad=new T.PlaneGeometry(),tuft=quad.clone()
 // Small blades catch skylight from both faces. Let the upper leaves
 // fan out and vary the height so the stems do not meet on one axis.
 for(let i=0;i<4;i++)tuft.attributes.normal.setXYZ(i,0,.67,.742)
 function bunch(x,z,w,h,mat,y=0){
   for(let i=0;i<3;i++){
     const a=i*tau/3+x*7,d=w*.106,v=h*(.77+.238*noise(x+z+4*i))
     box(root,x+d*Math.sin(a),y+v*.455,z+d*Math.cos(a),w,v,1,mat,tuft).rotation.set(.21+.08*i,a,0,'YXZ')
   }
 }
 function plane(x,z,s){
   tree(root,x,z,s)
   const bark=0x6a573a
   box(root,x,1.7*s,z,1,1,1,bark,new T.CylinderGeometry(.21,.431,3.4*s,10))
   for(let j=0;j<7;j++){
     const a=j*tau/7
     const b=group();b.position.set(x,0,z);b.rotation.y=a;root.add(b)
     cyl(b,.27,.39,0,.175,.992,.19,j%2?0x74613f:0x574939).rotation.z=.46
     box(b,.16,1.15+.22*j,0,.305,.92,.299,j%2?0x877556:0x705e44,rootBark)
     bunch(x+.69*Math.sin(a),z+.69*Math.cos(a),.76,.29+.13*noise(j),j%4?grass:flowers)
   }
   blockers.push({x,z,w:.73,d:.73,h:4.7*s})
 }
 for(const s of [-1,1]){
   for(const [x,z] of [[-19.5,48],[-12.6,43],[-19,34],[-9.8,26],[-20,16],[-9.8,8],[13.6,46],[20.1,37],[20.9,25],[6.6,18]]){
     plane(x,z*s+(s>0?.6:-1),1.09+noise(x+s)*.58)
   }
   for(let j=-4;j<=4;j++){
     const x=j*7+1.8*s
     if(Math.abs(x)>5&&(s>0||x<-6||x>19))box(root,x,5.94,s*(59+noise(j)*3),12+noise(j+s)*6,12.5,1,distant,quad).rotation.y=s*.18
   }
   for(let j=-10;j<=10;j++){
     const h=9+8*noise(j+s)
     box(root,s===1?(Math.abs(j)<4?39:28)+noise(j)*4:-58-noise(j)*2,h*.49,j*6.1,h*1.24,h,1,distant,quad).rotation.y=pi/2+.31*Math.cos(j)
     if(s===-1)box(root,-64,h*.77,j*6.5+2,h*1.76,h*1.74,1,distant,quad).rotation.y=pi/2+.52*Math.cos(3*j)
   }
   for(let j=0;j<60;j++)if(s<0||Math.abs(1.86*j-55.1)>10)bunch(s*23.72,1.86*j-55.1,1.33,.4+noise(j)*.46,j%4?grass:flowers)
 }
 const {width,height}=turf.image
 const pixels=turf.image.getContext('2d').getImageData(0,0,width,height).data
 function onGrass(x,z){
   if(x>7&&Math.abs(z+2)<13)return false
   const k=4*(Math.floor((x+24.5)*width/56)+width*Math.floor((z+56)*height/112))
   return pixels[k]<pixels[k+1]
 }
 for(let i=0;i<320;i++){
   const x=47*noise(i+4)-23.5,z=111*noise(6*i+6)-55.5
   if(!onGrass(x,z))continue
   bunch(x,z,.33+.37*noise(i),.089+.11*noise(i+5),i%8?grass:flowers)
 }
 // Drifts on the verges grow parallel to the path, separated by stretches
 // of mown grass. Test against the painted footprint at junctions.
 for(const [track,edge] of [[walk,3.45],[loop,2.19],[east,2.31],[west,2.31]]){
   const curve=spline(track),count=track===walk?18:track===loop?11:6
   for(let j=0;j<count;j++){
     const t=(j+.57)/count,p=curve.getPoint(t),d=curve.getTangent(t)
     for(let i=-2;i<=2;i++){
       const k=5*j+i,r=(j%2?1:-1)*(edge+.42*noise(k))
       const x=p.x+d.z*r+.486*i*d.x,z=p.z-d.x*r+.486*i*d.z
       if(!onGrass(x,z)||Math.hypot(x+2.5,z)<5.24)continue
       bunch(x,z,.81+.279*noise(k),.48+.139*noise(k+44)-.065*Math.abs(i),i===-2||i===2?grass:flowers)
     }
   }
 }
 function prepare(){
   for(const mesh of root.children){
     const mat=mesh.material,tx=mat?.map
     if(tx===turf){
       const detail=blades()
       mat.onBeforeCompile=shader=>{
         shader.uniforms.blades={value:detail}
         shader.fragmentShader='uniform sampler2D blades;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
           #include <map_fragment>
           float lawn=smoothstep(.015,.087,diffuseColor.g-diffuseColor.r);
           vec2 detail=texture2D(blades,vMapUv*vec2(16.,32.)).rg;
           float gravel=.57+1.29*detail.g;
           diffuseColor.rgb*=mix(gravel,.66+detail.r*1.07,lawn);
         `)
       }
     }
     if(tx===grass.map||tx===flowers.map||tx===distant.map){
       mat.side=T.DoubleSide;mat.alphaTest=.44
       mat.onBeforeCompile=shader=>{
         shader.uniforms.wind=wind
         shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
           #include <begin_vertex>
           transformed.x+=.048*uv.y*sin(wind*1.85+position.z*2.52+position.x);
         `)
       }
     }
   }
   foliage(root)
 }
 return {prepare,hedge:roseHedge(),bank}
}
