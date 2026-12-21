// Compressed, fictional street plans. Both east frontages open into a hall
// and both ends keep a clear forecourt for the shop and the team arrivals.
import * as T from 'three'
import {box,cyl,group,paint,batch,blockers,pi,sign} from './world.js'
import {masonry,slab,brick,flags,asphalt} from './materials.js'
import {daylight} from './sky.js'
import {fixture} from './streetlights.js'
import {collectProps,glazing} from './breakables.js'
import {tree,bistro,foliage} from './landmarks.js'
import {flowerBox,leafCutouts} from './streetscape.js'
import {cable,downpipe,condenser,scatter} from './dressing.js'
import {patrolCar} from './vehicles.js'

const signs=[-1,1],iron=0x253035,steel=0x66767d,green=0x155245,pale=0xfaf2dc,terra=0x994c34,wood=0xac663b,brass=0xc99a53
const lamp=new T.MeshBasicMaterial({color:0xffdb99}),cool=new T.MeshBasicMaterial({color:0xe8f9ff})
const dot=new T.IcosahedronGeometry(.5,0)
export function at(p,x,z,yaw=0,y=0){
 const g=group()
 g.position.set(x,y,z);g.rotation.y=yaw;p.add(g);return g
}
function block(x,z,w,d,h){blockers.push({x,z,w,d,h})}
export function rail(p,a,b,width,col){
 const v=new T.Vector3(...b).sub(new T.Vector3(...a))
 const bar=box(p,...a,width,v.length(),width,col)
 bar.position.addScaledVector(v,.5)
 bar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
 return bar
}
export function print(p,x,y,z,w,h,map,yaw=0){
 const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 o.position.set(x,y,z);o.rotation.y=yaw;p.add(o)
}
export function finish(stage,root,animate){
 collectProps(stage,root)
 batch(root,true)
 foliage(root);leafCutouts(root)
 stage.userData.animate=animate
 animate(0)
}
function light(stage,p,x,z,high=false){
 const h=high?6.7:4.75
 cyl(p,x,h/2,z,.111,h,.111,iron)
 cyl(p,x,.406,z,.22,.812,.22,steel)
 for(const y of [.81,h-.41])cyl(p,x,y,z,.166,.12,.166,brass)
 box(p,x,h,z,high?1.6:.94,.21,.45,iron)
 box(p,x,h-.14,z,high?1.49:.83,.096,.36,high?cool:lamp)
 fixture(stage,x,h-.2,z,high?9:7,high?'#afedff':'#ffb452',1.26)
 block(x,z,.17,.17,h)
}
function planting(p,x,z,w,d,h=1.42,planted=true){
 box(p,x,h*.49,z,w,h*.98,d,masonry(slab,0xdfd0b9))
 box(p,x,h-.05,z,w+.1,.115,d+.1,steel)
 box(p,x,h-.16,z,w+.05,.058,d+.05,iron)
 if(planted)for(const s of signs)flowerBox(p,x,h,z+s*(d*.5-.196),w-.095,s>0?0:pi)
 else for(let j=-2;j<=2;j++)box(p,x,h+.025,z+j*d*.197,w,.063,d*.179,wood)
 block(x,z,w+.06,d+.06,h)
}
function planeTree(p,x,z){
 tree(p,x,z,1.05)
 cyl(p,x,1.81,z,.42,3.62,.42,0x6d5541)
 cyl(p,x,.019,z,1.3,.046,1.3,iron)
 for(let j=0;j<3;j++)cyl(p,x,.046+j*.002,z,1.19-j*.18,.018,1.19-j*.18,j%2?iron:steel)
 block(x,z,.5,.5,3.65)
}
function bench(p,x,z,s){
 const q=at(p,x,z,s>0?0:pi)
 for(const a of signs){
   box(q,1.13*a,.24,0,.1,.48,.63,iron)
   box(q,1.13*a,.7,-.326,.082,.87,.08,iron).rotation.x=-.12
   box(q,1.13*a,.738,-.03,.071,.074,.61,iron)
 }
 for(let j=0;j<5;j++)box(q,0,.48,.252-j*.126,2.87,.062,.108,wood)
 for(let j=0;j<4;j++)box(q,0,.64+j*.136,-.31-j*.019,2.87,.118,.067,wood)
 block(x,z,2.88,.68,1.1)
}
function wayfinder(p,x,z,title,sub,tint){
 const board=at(p,x,z)
 box(board,0,1.23,0,1.23,2.46,.31,iron)
 box(board,0,2.512,0,1.25,.108,.32,brass)
 block(x,z,1.23,.31,2.56)
 const map=paint(384,700,(c,w,h)=>{
   c.fillStyle='#1f303d';c.fillRect(0,0,w,h)
   c.fillStyle=tint;c.fillRect(0,0,w,126)
   c.fillStyle='#111f2d';c.font='56px D';c.fillText(title,21,62,w-42)
   c.font='28px B';c.fillText(sub,21,103,w-42)
   c.save();c.beginPath();c.rect(12,144,w-24,412);c.clip()
   c.translate(w/2,345);c.rotate(-.37)
   c.fillStyle='#688390'
   for(let i=-5;i<=5;i++)for(let j=-3;j<=3;j++)c.fillRect(63*i,104*j,55,95)
   c.fillStyle='#496d55';c.fillRect(-122,-80,228,141)
   c.fillStyle='#3086ae';c.fillRect(-318,103,630,43)
   c.fillStyle='#fffadc';c.fillRect(-12,-326,18,661)
   c.fillStyle=tint;c.beginPath();c.arc(0,0,20,0,pi*2);c.fill();c.restore()
   c.fillStyle='#fff4cf';c.font='31px D';c.fillText('YOU ARE HERE',19,612);c.fillText('N',331,612)
   c.fillStyle=tint;c.fillRect(18,641,348,6)
 })
 for(const a of signs)print(board,0,1.29,.161*a,1.134,2.19,map,a>0?0:pi)
}
function windowBay(p,x,y,w,h,j){
 const lit=j%6===0
 box(p,x,y,.033,w+.18,h+.14,.12,0x463e38)
 box(p,x,y,.106,w,h,.058,lit?lamp:[0x475f6a,0x3a4b58,0x2a3541,0x5e6f71][j%4])
 box(p,x,y-h*.5-.08,.115,w+.36,.14,.367,0xb4a68c)
 box(p,x,y,.157,.059,h,.069,iron)
 box(p,x,y+h*.23,.156,w,.062,.064,iron)
 if(j%5===1)for(let k=0;k<4;k++)box(p,x,y+h*(.469-k*.063),.163,w,.061,.04,0xabaca0)
}
function runway(root,z,arr,tint){
 const w=29
 for(const s of signs)box(root,s*w*.5,3,z,.16,6,.16,iron)
 block(w*.5,z,.18,.18,6);block(-w*.5,z,.18,.18,6)
 const curve=x=>[x,4.6+1.3*(x/14.5)**2,z]
 cable(root,[-14.5,-8,0,8,14.5].map(curve),.025,iron)
 for(let j=-14;j<=14;j++){
   const [x,y]=curve(j)
   box(root,x,y-.11,z,.04,.24,.04,iron)
   box(root,x,y-.254,z,.14,.18,.14,j%3===0?cool:lamp,dot)
 }
 const q=at(root,0,z)
 box(q,0,3.86,0,8.1,.93,.11,tint)
 for(const s of signs){
   box(q,s*3.89,4.57,0,.052,.72,.05,iron)
   sign(q,0,3.86,.064*s,8,.84,arr,'#212f39','#ffdd98',s===1?0:pi)
 }
}

// Retained loading doors, iron ties and glass warehouse extensions.
function works(p,w,levels,title,seed){
 const h=levels*2.57+4.8
 box(p,0,h*.5,-3.334,w,h,6.66,masonry(brick,seed%2?0xf9c7a1:0xeab78d))
 const count=Math.round(w/2.84),span=w/count
 for(let i=0;i<count;i++){
   const x=(i-(count-1)*.5)*span
   for(let row=0;row<levels;row++){
     const y=5.56+2.57*row
     windowBay(p,x,y,1.4,1.72,i+row*3+seed)
     box(p,x,y+.977,.081,1.86,.154,.21,0xbb8859)
     if(row%2===0)box(p,x+1.22,y,.11,.18,.18,.09,iron).rotation.z=pi/4
   }
   box(p,x,1.71,.063,span-.44,3.42,.16,iron)
   box(p,x,1.78,.161,span-.68,2.97,.059,i%3?0x40505a:0x5d3f2d)
   if(i%3===0)for(const a of signs)box(p,x+a*.484,2.53,.203,.82,.91,.025,lamp)
   for(const y of [.4,2.94])box(p,x,y,.22,span-.54,.1,.082,iron)
   box(p,x,1.57,.221,.1,3.1,.076,iron)
   glazing(p,x,1.737,.284,span-.51,3.03)
   if(i%2===0)box(p,x-span*.5+.083,h*.51,.031,.274,h*.98,.325,terra)
 }
 for(const s of signs)downpipe(p,s*(w/2-.21),0,.21,h)
 for(const y of [3.48,h-.29,h])box(p,0,y,.081,w,.21,.575,0xb18661)
 box(p,0,h+.282,-3.07,w+.17,.54,7.13,iron)
 if(seed%2){
   box(p,0,h+1.47,-3.09,w-.39,2.11,4.01,0x47616e)
   for(let i=0;i<count*2;i++)box(p,(i-count+.5)*span*.5,h+1.5,-1.04,.087,2.18,.129,iron)
   box(p,0,h+2.58,-3.07,w,.18,4.18,iron)
 }
 sign(p,0,3.961,.234,Math.min(w-1,10.8),.86,title,'#22292a','#fff6e2')
 box(p,0,3.47,.422,w,.13,1.04,iron)
 for(let i=0;i<count;i++)box(p,(i-(count-1)*.5)*span,3.392,.59,1.254,.038,.181,lamp)
}
function warehouse(root){
 const p=at(root,0,-56.7)
 works(p,48,6,'G R A N A R Y    S Q U A R E',1)
 for(const s of signs){
   for(const x of [6.13,14.28,21.91]){
     box(p,s*x,11.26,.387,2.22,14.93,.894,0x61392a)
     for(let j=0;j<6;j++){
       const y=5.19+j*2.56
       box(p,s*x,y,.888,2.03,2.26,.18,iron)
       box(p,s*x,y,.99,1.82,2.09,.08,0x2c5158)
       box(p,s*x,y,1.06,.05,2.2,.1,iron)
       for(const dy of [-.82,.82])box(p,s*x,y+dy,1.07,1.94,.076,.12,brass)
     }
   }
   box(p,s*6,19.85,1.31,.21,.34,3.29,iron)
   rail(p,[s*6,18.16,.52],[s*6,19.84,2.7],.185,iron)
 }
 box(p,0,12.26,.93,9.38,16.59,1.43,masonry(brick))
 const clock=paint(384,384,(c,w,h)=>{
   c.fillStyle='#273b41';c.fillRect(0,0,w,h);c.translate(192,192)
   c.fillStyle='#ffedc9';c.beginPath();c.arc(0,0,173,0,pi*2);c.fill()
   c.strokeStyle='#25343b'
   for(let i=0;i<60;i++){
     c.rotate(pi/30);c.lineWidth=i%5?3:9;c.beginPath();c.moveTo(0,-165);c.lineTo(0,i%5?-153:-131);c.stroke()
   }
   c.beginPath();c.moveTo(-84,-63);c.lineTo(0,0);c.lineTo(116,-75);c.lineWidth=14;c.stroke()
 })
 print(p,0,16.53,1.657,4.04,4.04,clock)
 sign(p,0,12.47,1.66,8.89,1.71,'THE GRANARY','#343530','#fff4db')
 for(let i=-2;i<=2;i++)for(const y of [5.79,8.81])windowBay(at(p,i*1.68,1.66),0,y,1.226,1.99,i+2)
}
function gasFrame(p,x,z,r,h){
 const corner=(i,y)=>[x+r*Math.sin(i*pi/9),y,z+r*Math.cos(i*pi/9)]
 for(let i=0;i<18;i++){
   cyl(p,...corner(i,h*.5),.38,h,.38,iron)
   for(const y of [h*.33,h*.66,h]){
     cyl(p,...corner(i,y),.704,.632,.704,steel)
     rail(p,corner(i,y),corner(i+1,y),.236,iron)
     rail(p,corner(i,y-.81),corner(i+1,y-.81),.136,iron)
     rail(p,corner(i,y),corner(i+1,y-h*.33),.085,iron)
     rail(p,corner(i+1,y),corner(i,y-h*.33),.085,iron)
   }
 }
}
// A canal just beyond the playable quay. Two moored narrowboats bob on the
// same beat as the surface ripples. Reflected colours come from the quay.
function canal(stage,p,clock){
 const water=new T.Mesh(new T.PlaneGeometry(10,48),new T.ShaderMaterial({
   uniforms:{clock,hour:stage.userData.timeOfDay},
   vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform float clock,hour; varying vec2 st;
   void main(){
     vec2 q=vec2(st.x,st.y*4.8);
     float wave=sin(93.*q.x+clock*1.4+2.*sin(17.*q.y-clock))+sin(107.*q.x-1.7*clock+sin(26.*q.y+clock));
     float light=pow(max(0.,cos(38.*q.y+wave*.71)),8.);
     vec3 c=vec3(.053,.159,.184)*(.74+.12*wave)*(1.-.4*hour)+vec3(.35,.29,.168)*light*.62;
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
   }`
 }))
 water.rotation.x=-pi*.5;water.position.set(-29.61,-.364,0);stage.add(water)
 box(p,-36,-.012,0,4,.54,48,masonry(flags))
 box(p,-24.59,-.358,0,.47,1.13,48,masonry(brick))
 for(let j=-11;j<=11;j++)box(p,-24.092,.653,j*1.91,.11,1.37,.11,iron)
 for(let j=0;j<3;j++)box(p,-24.092,.412+j*.441,0,.08,.08,42.4,iron)
 const boats=signs.map(s=>{
   const q=at(stage,-29+s*1.46,s*9.38,s<0?pi:0)
   box(q,0,.067,0,2.47,.976,12.81,0x182634)
   box(q,0,.461,0,2.52,.128,12.93,terra)
   box(q,0,1.191,0,2.22,1.421,10.14,s>0?green:0x8b2432)
   box(q,0,1.91,0,2.38,.187,10.32,pale)
   cyl(q,0,2.308,2.84,.24,.778,.24,iron)
   for(const side of signs){
     for(const y of [.647,1.752])box(q,side*1.12,y,0,.041,.057,9.87,brass)
     for(let j=-2;j<=2;j++){
       box(q,side*1.124,1.276,j*1.922,.083,.82,1.401,brass)
       box(q,side*1.158,1.271,j*1.922,.068,.701,1.27,j%2?0x717974:0xffc17d)
     }
   }
   // These hulls bob in local space. Keep them out of the static shadow
   // pass, which expects positions already baked into world coordinates.
   batch(q)
   q.traverse(o=>{if(o.isMesh)o.material=new T.MeshPhongMaterial({vertexColors:true,shininess:12})})
   return q
 })
 for(let j=-1;j<=1;j++)works(at(p,-37,j*14,pi/2),14,2,['BASIN ROOMS','THE WHARF','COAL DEPOT'][j+1],j+4)
 gasFrame(p,-49,-4,10.22,23.52)
 return t=>boats.forEach((q,i)=>{
   q.position.y=.05*Math.sin(t*1.35+i);q.rotation.z=.015*Math.sin(t*1.63+3.14*i);q.updateMatrix()
 })
}

// Four walk-through fountain beds. Each nozzle and its droplets share a
// travelling pulse, so the water animation requires no per-frame uploads.
function fountains(stage,root,clock){
 const count=4*8*8
 const jets=new T.InstancedMesh(new T.CylinderGeometry(.019,.032,1,5,1,true),
   new T.MeshBasicMaterial({transparent:true,opacity:.75,depthWrite:false}),count)
 const spray=new T.InstancedMesh(dot,new T.MeshBasicMaterial({transparent:true,opacity:.85,depthWrite:false}),3*count)
 const m=new T.Matrix4(),colour=new T.Color()
 let index=0
 for(const a of signs)for(const b of signs){
   const x=a*5.24,z=b*5.31
   const q=at(root,x,z)
   box(q,0,.005,0,7.93,.043,7.93,masonry(slab,0x818f96))
   for(let i=-4;i<=4;i++){
     box(q,i*.97,.03,0,.038,.017,7.77,iron)
     box(q,0,.029,i*.97,7.76,.019,.038,iron)
   }
   fixture(stage,x,.12,z,6.6,a*b>0?'#42c9ff':'#ef51ca',0)
   for(let i=0;i<8;i++)for(let j=0;j<8;j++){
     const u=(i-3.5)*.97,v=(j-3.5)*.97
     box(q,u,.042,v,.142,.024,.142,brass)
     box(q,u,.056,v,.083,.012,.083,cool)
     m.makeTranslation(x+u,.06,z+v);jets.setMatrixAt(index,m)
     colour.set(a*b>0?0x78eaff:0xff93df)
     if((j+i)%3===0)colour.lerp(new T.Color(0xf9ffff),.52)
     jets.setColorAt(index,colour)
     for(let k=0;k<3;k++){
       spray.setMatrixAt(index*3+k,m)
       spray.setColorAt(index*3+k,colour)
     }
     index++
   }
 }
 for(const model of [jets,spray]){
   const drops=model===spray
   model.frustumCulled=false
   model.material.customProgramCacheKey=()=>drops?'water-drops':'water-jets'
   model.material.onBeforeCompile=shader=>{
     shader.uniforms.jetTime=clock
     shader.uniforms.jetPhase=stage.userData.timeOfDay
     shader.vertexShader='uniform float jetTime,jetPhase;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       vec2 pt=instanceMatrix[3].xz;
       float wave=.5+.5*sin(jetTime*2.25+length(pt)*.89+sin(pt.x*.5+jetTime));
       float rise=.17+wave*(.66+.73*pow(abs(sin(pt.y*4.+jetTime*.9)),2.));
       vec3 transformed=position;
       ${drops?`
       float n=float(gl_InstanceID);
       float age=fract(n*.352+jetTime*1.7);
       float angle=n*2.4+pt.x;
       transformed*=.041-.023*age;
       transformed.y+=rise*(.85+.88*age-1.73*age*age);
       transformed.xz+=vec2(cos(angle),sin(angle))*.29*age;
       `:`
       transformed.y=(position.y+.5)*rise;
       transformed.x+=sin(pt.y+jetTime*4.)*.045*pow(transformed.y,2.);
       `}
       vColor.rgb=mix(vColor.rgb,vec3(.84,.96,1.),jetPhase<.5?.64:.128);
     `)
   }
   stage.add(model)
 }
}
function stall(root,x,z,s,title,col){
 const p=at(root,x,z,s>0?0:pi)
 box(p,0,1.24,0,4.47,2.48,2.48,col)
 for(let j=-13;j<=13;j++)box(p,j*.156,1.21,-1.27,.056,2.39,.071,iron)
 for(let k=-2;k<=2;k++)box(p,k*.895,2.59,0,.89,.33,3.01,k%2?col:pale)
 box(p,0,1.627,1.251,3.99,1.274,.103,0x352c2a)
 box(p,0,.948,1.43,4.06,.114,.52,wood)
 for(const h of [1.31,1.7,2.09]){
   box(p,0,h,1.34,3.78,.06,.114,brass)
   for(let i=-9;i<=9;i++)box(p,i*.19,h+.156,1.336,.149,.24,.075,[0xea9623,green,terra,pale][(i+10)%4])
 }
 for(const k of signs){
   glazing(p,k*.981,1.62,1.47,1.91,1.19)
   sign(p,0,2.36,k*1.43,3.82,.478,title,'#1b2831','#ffce71',k>0?0:pi)
 }
 block(x,z,4.49,2.57,2.714)
}
export function granary(stage){
 daylight(stage)
 stage.fog=new T.FogExp2(0xa3b4c1,.009)
 const root=at(stage,0,0),clock={value:0}
 box(root,0,-.102,0,49,.216,113,masonry(flags,0xf8e9db))
 for(const s of signs){
   box(root,0,-.061,s*50.45,48,.141,11,masonry(asphalt,0xb6aea2))
   box(root,s*18.56,-.073,0,5.53,.167,90,masonry(slab))
   for(const x of [10.65,10.79,15.77,21.43])box(root,x*s,.014,0,.058,.017,89.7,brass)
   for(let j=-5;j<=5;j++)box(root,s*11.85,.014,j*8.2,23.68,.017,.058,0x695b4c)
   for(const k of signs){
     const end=s>0?14:21
     for(let i=0;i<3;i++){
       const w=(56-end)/3
       works(at(root,s*25,k*(end+w*(i+.5)),-s*pi*.5),w,3+(i+s+k+2)%3,
         ['YARD COFFEE','THE PRINT HOUSE','CANAL STORES','NORTH BAKERY','THE LOCK','STUDIO  03'][i+(s===k?0:3)],i+3+s)
     }
     const x=12.7*s,z=26*k
     stall(root,x,z,k,s>0?'KING’S   CROSS   •   MARKET':'COFFEE   &   PASTRIES',s===k?green:terra)
     bistro(root,s*19,k*20,s)
     bistro(root,s*18,k*34,s)
     for(const d of [12.3,31.3,43.2])planeTree(root,16.37*s,d*k)
     for(const d of [9.7,34.7,48.1])light(stage,root,s*13.18,d*k)
     planting(root,s*5.43,k*16.4,4.6,1.51)
     planting(root,s*9.01,k*36.3,4.01,1.43,1.35)
     planting(root,s*4.5,k*41.44,3.7,1.25,1.08,false)
     planting(root,s*18.9,k*7.65,4.01,1.43,1.38)
     planting(root,s*19.9,k*39.7,3.81,1.69,1.68)
     bench(root,s*10.78,k*12.87,k)
     wayfinder(root,s*6.39,k*23.62,'KING’S CROSS','GRANARY SQUARE  •  N1C','#ffbc41')
     const panel=at(root,s*4.22,k*29.51)
     box(panel,0,.554,0,3.94,1.11,.51,iron)
     for(const b of signs)box(panel,b*1.91,1.69,0,.119,1.274,.144,steel)
     glazing(panel,0,1.69,0,3.73,1.17)
     block(s*4.22,k*29.51,3.95,.51,1.11)
   }
   runway(root,s*30.57,'GRANARY  SQUARE    /    KING’S  CROSS',iron)
   planting(root,0,s*33.1,3.64,1.52,1.65)
   planting(root,s*13.46,0,1.71,4.26,1.74)
   // Keep the central shutter and its approach clear of the lamp post.
   light(stage,root,s*21.74,s>0?-4.65:0)
   for(const z of [-17.5,17.5])light(stage,root,s*21.74,z)
 }
 warehouse(root)
 for(let j=-1;j<=1;j++)works(at(root,j*16,57,pi),16,3,['KING’S  BOULEVARD','BATTLE  BRIDGE','CANAL  QUARTER'][j+1],j+3)
 const move=canal(stage,root,clock)
 fountains(stage,root,clock)
 // Low, red-steel public sculpture on a stone plinth between the beds.
 box(root,0,.68,0,2.38,1.36,2.39,masonry(slab))
 block(0,0,2.38,2.39,1.36)
 for(let j=0;j<3;j++){
   const arc=box(root,0,2.52,0,1,1,1,[0xd83421,0xfe6334,0xa4271d][j],new T.TorusGeometry(1.126,.111,6,36))
   arc.rotation.set(.76,j*pi/3,.29,'YXZ')
 }
 scatter(root)
 finish(stage,root,t=>{clock.value=t;move(t)})
}

// Pembury's walk-up blocks. The fronts sit outside the playable boundary so
// the perimeter stays traversable beneath all the projecting galleries.
function maisonettes(p,w,levels,seed){
 const h=levels*3.12
 const accent=[green,0x4b6967,0x91362e,0x29465c][seed%4]
 const cream=0xdbcdb3
 box(p,0,h/2,-3,w,h,6,masonry(brick,seed%3?0xf3b39d:0xf1cdab))
 box(p,0,.27,.019,w,.54,.131,0x514a44)
 box(p,0,h,-2.92,w+.06,.37,6.37,cream)
 box(p,0,h+.37,-2.92,w,.46,6.21,iron)
 const stair=seed%2?1:-1
 for(let j=0;j<levels;j++){
   const y=3.12*j
   for(let i=-2;i<=2;i++){
     const x=i*w/5
     if(i===stair){
       box(p,x,y+1.18,.071,1.4,2.36,.21,cream)
       box(p,x,y+1.11,.19,1.18,2.22,.114,accent)
       box(p,x,y+1.63,.256,.91,.749,.067,j%3?0x404949:lamp)
       box(p,x,y+.97,.27,.39,.091,.071,brass)
     }else windowBay(p,x,y+1.58,1.63,1.49,seed+j*5+i+2)
   }
   if(j===0){
     box(p,stair*w/5,2.68,.52,2.82,.176,1.27,cream)
     box(p,stair*w/5,2.541,.75,.92,.137,.164,lamp)
     const number=seed*8+1
     sign(p,stair*w/5,2.72,1.18,2.49,.32,'PEMBURY    /    '+number+' – '+(number+7),'#175044','#fffbe5')
     continue
   }
   box(p,0,y,.67,w,.24,1.52,cream)
   box(p,0,y+1.15,1.34,w,.074,.094,accent)
   box(p,0,y+.502,1.34,w,.68,.082,accent)
   for(let k=0;k<12;k++)box(p,w*(k/12-.5),y+.65,1.34,.074,1.01,.119,iron)
   if((j+seed)%3===0)flowerBox(p,-2.73*stair,y+.92,1.43,1.66)
   if(j===2){
     cyl(p,5*stair,y+1.28,1.15,.065,1.64,.065,iron)
     cyl(p,5*stair,y+1.78,1.34,.79,.163,.79,0x45403b).rotation.x=1.13
     rail(p,[5*stair,y+1.53,1.5],[5*stair,y+1.87,1.86],.061,iron)
   }
 }
 downpipe(p,-w*.5+.19,0,.15,h)
 box(p,stair*4,h+1,-2,1.42,1.87,1.19,masonry(brick))
 box(p,stair*4,h+1.94,-2,1.66,.15,1.44,cream)
 for(const k of signs)cyl(p,stair*4+k*.376,h+2.36,-2,.4,.88,.4,terra)
 if(seed%2){
   cyl(p,-1,h+1.92,-1,.055,3.7,.055,iron)
   box(p,-1,h+3.74,-1,1.93,.041,.049,iron)
   for(let k=-3;k<=3;k++)box(p,-1+k*.28,h+3.75,-1,.035,.035,.92,iron)
 }
}

// Screenprinted swifts and a sunset above the estate skyline.
function mural(p,x,z,title){
 const wall=at(p,x,z)
 box(wall,0,1.57,0,7.38,3.14,.517,masonry(brick))
 box(wall,0,3.17,0,7.54,.16,.65,0xbcb19b)
 block(x,z,7.38,.517,3.25)
 const poster=paint(1200,480,(c,w,h)=>{
   c.fillStyle='#146357';c.fillRect(0,0,w,h)
   c.fillStyle='#ffb649';c.beginPath();c.arc(692,300,285,0,2*pi);c.fill()
   for(let i=0;i<24;i++){
     const y=252+Math.sin(i*27)*86
     c.fillStyle='#251e38';c.fillRect(52*i,y,58,330)
     c.fillStyle='#f77952'
     for(let j=0;j<5;j++)c.fillRect(52*i+6,y+j*23+13,24,10)
   }
   for(let i=0;i<6;i++){
     c.save();c.translate(i*166+122,117+Math.sin(i*15)*68)
     c.rotate(Math.sin(i*5)*.42);c.fillStyle=i%2?'#f4ebcf':'#352341'
     c.beginPath();c.moveTo(-91,-31);c.quadraticCurveTo(-22,-21,0,2)
     c.quadraticCurveTo(39,-39,108,-18);c.quadraticCurveTo(31,-22,11,24)
     c.lineTo(0,49);c.lineTo(-12,21);c.closePath();c.fill();c.restore()
   }
   c.textAlign='center';c.font='188px D';c.fillStyle='#ec5b47'
   c.fillText(title,592,421,1088);c.fillStyle='#fff1ca';c.fillText(title,600,413,1088)
 })
 for(const s of signs)print(wall,0,1.61,.264*s,7.15,2.87,poster,s>0?0:pi)
}
function court(root){
 const teal=0x0d5049,white=0xf5e2bd
 box(root,0,0,0,14.72,.047,21.67,masonry(asphalt,0x65c6bc))
 const ring=(z,r,arc=2*pi)=>{
   const o=box(root,0,.049,z,1,1,1,white,new T.RingGeometry(r-.079,r,54,1,0,arc))
   o.rotation.x=-pi/2
   if(z<0)o.rotation.z=pi
 }
 ring(0,1.73)
 box(root,0,.041,0,13.73,.009,.074,white)
 for(const s of signs){
   box(root,0,.027,7.91*s,3.96,.016,4.19,masonry(asphalt,0xfe835e))
   box(root,s*6.83,.041,0,.076,.009,20,white)
   box(root,0,.041,s*9.99,13.73,.009,.075,white)
   box(root,0,.041,s*5.81,4,.009,.075,white)
   for(const k of signs)box(root,1.976*k,.041,7.91*s,.072,.009,4.19,white)
   ring(s*5.81,1.91,pi);ring(s*9.99,6.18,pi)
   const q=at(root,0,s*10.73,s>0?pi:0)
   box(q,0,1.94,0,.15,3.88,.15,iron)
   box(q,0,3.61,.31,.175,.19,.68,iron)
   box(q,0,3.51,.68,1.92,1.18,.096,white)
   for(const k of signs){
     box(q,k*.37,3.42,.733,.043,.53,.02,terra)
     box(q,0,3.42+k*.24,.733,.731,.049,.02,terra)
   }
   box(q,0,3.082,1.022,1,1,1,0xe4431c,new T.TorusGeometry(.29,.024,6,22)).rotation.x=pi/2
   for(let i=0;i<10;i++){
     const a=i*.2*pi
     for(const k of signs)rail(q,[.29*Math.sin(a),3.07,1.022+.29*Math.cos(a)],
       [.199*Math.sin(a+k*.81),2.65,1.022+.199*Math.cos(a+k*.81)],.014,pale)
   }
   box(q,0,.69,0,5.62,1.38,.31,teal)
   sign(q,0,.76,.159,4.57,.59,'PEMBURY    /    E8','#154e49','#ffefc6')
   block(0,s*10.73,5.62,.31,1.38)
   for(const k of [-1,0,1]){
     const fence=at(root,7.31*s,7.87*k,-s*pi/2)
     box(fence,0,.683,0,4.57,1.366,.36,teal)
     box(fence,0,1.385,0,4.6,.071,.394,white)
     box(fence,0,3.47,0,4.67,.062,.131,teal)
     for(let j=-9;j<=9;j++)box(fence,j*.25,2.45,0,.033,2.06,.03,iron)
     for(const a of signs)box(fence,a*2.28,1.816,0,.116,3.62,.154,teal)
     block(7.31*s,7.87*k,.36,4.57,1.4)
   }
 }
}

function garages(root,x,z,s){
 const q=at(root,x,z,s>0?pi:0)
 box(q,0,1.36,0,9.37,2.72,4.22,masonry(brick,0xe1c8a5))
 box(q,0,2.73,0,9.61,.249,4.49,masonry(slab))
 box(q,0,2.9,0,9.64,.133,4.54,iron)
 block(x,z,9.37,4.22,2.72)
 for(let j=-1;j<=1;j++){
   const u=j*3.05
   box(q,u,1.206,2.13,2.77,2.414,.099,iron)
   box(q,u,1.175,2.19,2.57,2.35,.045,[0x315969,0x8a392c,0x22614e][j+1])
   for(let i=1;i<14;i++)box(q,u,2.34*i/14,2.218,2.59,.041,.026,0x363d3e)
   sign(q,u,2.01,2.241,.39,.26,String((s>0?22:16)+j),'#e6dfc8','#283332')
   box(q,u,.818,2.26,.274,.049,.12,steel)
   box(q,u,2.542,2.216,.69,.08,.09,cool)
   box(q,u,.08,-2.139,.989,.13,.067,iron)
 }
 condenser(q,-3,3.36,-1.12)
 cable(q,[[-4*s,2.95,0],[-6*s,3.51,-1.7],[-7*s,4.87,-2.57],[-8.6*s,8,-4]])
}

function swings(stage,root,x,z){
 box(root,x,.003,z,6.68,.024,4.13,masonry(asphalt,0xb96348))
 const rails=new T.MeshPhongMaterial({color:iron}),seat=new T.MeshPhongMaterial({color:0x296b6a})
 box(root,x,2.72,z,4.7,.14,.14,0xe9aa2c)
 const moving=[]
 for(const s of signs){
   for(const a of signs)rail(root,[x+2.2*s,0,z+a*.97],[x+2.2*s,2.72,z],.129,terra)
   block(x+s*2.2,z,.152,1.98,2.72)
   const pivot=at(stage,x+s,z,0,2.66)
   for(const j of signs)box(pivot,.35*j,-1.04,0,.021,2.09,.021,rails)
   box(pivot,0,-2.07,0,.81,.085,.42,seat)
   moving.push(pivot)
 }
 return t=>moving.forEach((pivot,i)=>{
   pivot.rotation.x=(.11+.087*Math.sin(t*.35+i))*Math.sin(t*2.17+i*1.96)
   pivot.updateMatrix()
 })
}

export function pembury(stage){
 daylight(stage)
 stage.fog=new T.FogExp2(0xa8b4be,.009)
 const root=at(stage,0,0)
 box(root,0,-.111,0,52,.222,116,masonry(flags,0xddcfc1))
 box(root,-17.68,-.074,0,7.39,.167,112,masonry(asphalt))
 box(root,0,-.064,0,23.89,.14,88,masonry(slab,0xd2c3b6))
 for(const s of signs){
   for(const i of [3.22,3.47])box(root,-17.68+s*i,.017,0,.081,.009,112,0xe4af43)
   for(let i=0;i<8;i++){
     const z=14*i-49
     if(s>0&&Math.abs(z)<14)continue
     maisonettes(at(root,25.53*s,z,-s*pi/2),14,4+(i%3!==0?1:0),i+(s===1?8:0))
   }
   for(let j=-1;j<=1;j++)maisonettes(at(root,j*16,s*57.54,s===1?pi:0),16,5+j,18+j+2*s)
   for(const x of [-16,13])maisonettes(at(root,x,s*72,s===1?pi:0),18,8+(s===1?3:0),22+s)
   // Pembury Social occupies x=24..40. The balcony on the east tower
   // must clear the radio booth and the room's back wall.
   for(let j=-1;j<=1;j++)maisonettes(at(root,s>0&&j===0?45:39*s,j*39,-s*pi/2),15,9+j,26+s+j)
   for(let j=-5;j<6;j++)box(root,-17.68,.016,j*4.91+s*26,.093,.008,1.74,pale)
   for(let j=-4;j<=4;j++)box(root,-17.68+j*.61,.016,s*12.91,.341,.014,2.18,pale)
   for(const d of [10.38,30.13,47.51])light(stage,root,-21.84,d*s)
   for(const k of signs){
     for(const d of [12.37,25.43,42.3])planeTree(root,12.66*k,s*d)
     light(stage,root,9.71*k,s*10.2,true)
     light(stage,root,11.43*k,s*36.14)
     planting(root,9.83*k,s*18.7,1.58,4.47,1.49)
     planting(root,4.74*k,s*40.79,4.11,1.52,1.43)
     bench(root,9.73*k,s*23.58,-s)
     planting(root,11.83*k,s*50.59,3.86,1.33,1.12,false)
     const board=at(root,7.58*k,30.92*s)
     box(board,0,.535,0,2.91,1.07,.47,green)
     for(const a of signs)box(board,1.404*a,1.671,0,.101,1.21,.15,steel)
     glazing(board,0,1.676,0,2.69,1.18)
     block(7.58*k,30.92*s,2.91,.47,1.07)
   }
   const x=-17.68+s*1.5,z=19.24*s
   patrolCar(root,x,z)
   block(x,z,2,4.5,1.65);blockers.at(-1).car=true
   garages(root,16.97,29.56*s,s)
   fixture(stage,16.97,2.51,27.24*s,7,'#fcf1d9',.87)
   planting(root,-17.84,35.72*s,4.21,1.15,1.44,false)
   planting(root,17.61,43.35*s,4.61,1.4)
   planting(root,0,35.44*s,4.86,1.86,1.71)
   planting(root,-12.12,4.67*s,2.07,3.08)
   planting(root,18.28,6.14*s,4.77,1.23,1.39)
   bench(root,-4.26*s,16.93*s,-s)
   bistro(root,15.92,11.13*s,s)
   bistro(root,18.24,18.66*s,s)
   light(stage,root,20.93,14.26*s)
   mural(root,s*3.72,16.03*s,s>0?'HACKNEY':'PEMBURY')
   wayfinder(root,-8.07*s,27.54*s,'PEMBURY E8','RESIDENTS’ COURTYARD','#83c79a')
   planting(root,-2.06*s,23.87*s,4.19,1.77,1.37)
   planting(root,4.13*s,26.38*s,3.61,1.38,1.71)
 }
 court(root)
 const swing=swings(stage,root,15.61,0)
 scatter(root,true)
 finish(stage,root,swing)
}
