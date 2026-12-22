// Crew outfits: three winter jackets shared by the Roadmen, Spice Boys, E Block
// and The Turks, and four Police uniforms. Each sits on the usual moving rig, so
// it changes only how a player looks. Sizes are in model metres.
import * as T from 'three'
import {box,round,cyl,sign,pi} from './world.js'

const tau=pi*2,ink=0x10141b,silver=0xc3cdd3,lime=0xc6ee33,navy=0x1b2a4a,white=0xeff1f0
export const REDLINE=1,NORTH=2,KINGSLAND=3,UNDERCOVER=4,ARMED=5,CONSTABLE=6,HIGHVIS=7,TRENCH=8
// Shell, upper sleeve, trousers, lower sleeve, contrast and cuff.
const cuts={
 [REDLINE]:{shell:0x1c2028,legs:0x1b1f28,trim:0x0f1217,volume:1.17,folds:.42,gloss:78,puff:[5,.018]},
 [NORTH]:{shell:0x171a21,legs:0x20242d,trim:0x0f1217,volume:1.19,folds:.34,gloss:96,puff:[11,.0085]},
 [KINGSLAND]:{shell:0x1d2430,legs:0x9db5cd,trim:0x12161e,volume:1.13,folds:.8,gloss:10},
 [UNDERCOVER]:{shell:0x94989d,legs:0x3f6997,trim:0x7e8287,volume:1,folds:.8,gloss:8},
 [ARMED]:{shell:0x18222f,legs:0x18212e,trim:0x0f151e,volume:1.04,folds:.8,gloss:10},
 [CONSTABLE]:{shell:white,legs:0x182136,trim:0xd3d8dc,volume:.98,folds:.9,gloss:12},
 [HIGHVIS]:{shell:lime,cuff:navy,legs:0x1a2438,trim:ink,volume:1.1,folds:.6,gloss:24,tape:true},
 // The Cleaner's leather coat. Never sold, and no player can wear it.
 [TRENCH]:{shell:0x263a6b,legs:0x11141b,trim:0x141d36,volume:1.1,folds:.75,gloss:66}
}
// The same shape as a tracksuit's colours, so the sleeves and legs can share it.
export function fitCut(fit){
 const cut=cuts[fit]
 return cut?{id:10+fit,fit,yoke:cut.shell,cuff:cut.shell,hem:cut.trim,...cut}:null
}

// Rows are height, half width, half depth and a forward offset.
function shell(rows,sides,power=.9){
 const pos=[],uv=[],ix=[]
 rows.forEach(([y,w,d,z=0],j)=>{
   for(let i=0;i<sides;i++){
     const a=tau*i/sides,s=Math.sin(a),c=Math.cos(a)
     pos.push(w*Math.sign(s)*Math.abs(s)**power,y,z+d*Math.sign(c)*Math.abs(c)**power)
     uv.push(i/sides*3,y*5)
     if(j){const k=j*sides+i,l=j*sides+(i+1)%sides;ix.push(k-sides,l-sides,l,l,k,k-sides)}
   }
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(ix);geo.computeVertexNormals()
 return geo
}
const solid=(p,rows,c,sides=28,power)=>box(p,0,0,0,1,1,1,c,shell(rows,sides,power))
function glossy(p,geo,colour,shininess){
 const mesh=new T.Mesh(geo,new T.MeshPhongMaterial({color:colour,shininess,specular:shininess>40?0x5b6472:0x20242c}))
 p.add(mesh);return mesh
}
const axis=new T.Vector3(0,1,0)
function line(p,a,b,w,c){
 const from=new T.Vector3(...a),to=new T.Vector3(...b),mid=from.clone().lerp(to,.5)
 const m=cyl(p,mid.x,mid.y,mid.z,w,to.distanceTo(from)+.002,w,c)
 m.quaternion.setFromUnitVectors(axis,to.sub(from).normalize());return m
}
const ball=new T.SphereGeometry(.5,12,9),orb=(p,x,y,z,w,h,d,c)=>box(p,x,y,z,w,h,d,c,ball)
// The body under a jacket, by height.
const body=[[.8,.206,.152],[.86,.207,.153],[.972,.211,.155],[1.111,.205,.151],[1.244,.226,.165],[1.33,.243,.167],[1.385,.222,.15],[1.425,.158,.124],[1.45,.13,.116]]
function at(y){
 let i=1
 while(i<body.length-1&&body[i][0]<y)i++
 const a=body[i-1],b=body[i],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])))
 return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
}
const front=(y,x=0,grow=1,power=.9)=>{const [w,d]=at(y),s=Math.min(.97,Math.abs(x)/(w*grow))**(1/power);return d*grow*Math.sqrt(1-s*s)**power}

// A soft hood lying on the shoulders, open at the throat.
function hood(p,colour,gloss,near,size=1){
 const pos=[],ix=[],loop=near?40:14,depth=near?12:7,rim=[]
 for(let i=0;i<loop;i++){
   const a=tau*i/loop,x=Math.sin(a),z=Math.cos(a),back=.5-.5*z
   for(let j=0;j<depth;j++){
     const b=tau*j/depth,r=(.028+.052*back)*size
     pos.push((.136+Math.cos(b)*r)*x,1.468-.05*back+Math.sin(b)*(.042+.052*back)*size,(.158+Math.cos(b)*r)*z-.034-.024*back)
     const k=i*depth+j,v=(i+1)%loop*depth+j,q=(i+1)%loop*depth+(j+1)%depth,n=i*depth+(j+1)%depth
     ix.push(k,v,q,q,n,k)
   }
   rim.push([(.142+.034*back)*x,1.502+.026*back,(.162+.03*back)*z-.034-.024*back,back])
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ix);geo.computeVertexNormals()
 glossy(p,geo,colour,gloss)
 return rim
}
function jacket(p,cut,near){
 const {fit,shell:colour,gloss,puff}=cut,parka=fit===KINGSLAND,bottom=parka?.79:.845,grow=parka?1.07:1.085
 const rows=[[bottom-.004,.17,.12]]
 if(puff){
   const [count,amount]=puff,top=1.405
   for(let n=0;n<count;n++)for(const t of near?[0,.12,.32,.55,.78,.92]:[0,.5]){
     const y=bottom+(top-bottom)*(n+t)/count,[w,d]=at(y),out=amount*Math.sin(pi*t)**.6
     rows.push([y,w*grow+out,d*grow+out])
   }
 }else for(let i=0;i<=(near?22:7);i++){
   const y=bottom+(1.405-bottom)*i/(near?22:7),[w,d]=at(y)
   rows.push([y,w*grow+.004*Math.sin(y*41)+(y<.9?.012:0),d*grow+.004*Math.cos(y*37)+(y<.9?.01:0)])
 }
 rows.push([1.43,.16,.13],[1.462,.142,.13],[1.5,.137,.127],[1.512,.124,.115],[1.5,.112,.104])
 glossy(p,shell(rows,near?52:14),colour,gloss)
 const rim=hood(p,colour,gloss,near,parka?1.12:1.18)
 if(parka){
   // Two layers of fur stand off the edge of the hood.
   rim.forEach(([x,y,z,back],i)=>{
     if(back<.1||!near&&i%2)return
     for(let k=0;k<(near?4:1);k++){
       const push=1+.07*(k-1),c=[0x1b1a1d,0x2d2928,0x3c3531][(i+k)%3]
       const tuft=box(p,x*push,y+.01*(k%2)-.004*(i%3),z*push-.006*k,near?.036:.08,near?.066:.09,near?.036:.08,c,ball)
       tuft.rotation.set(z*4,(i*2.3)%3,-x*(2+k))
     }
   })
 }
 if(!near)return
 const z=y=>front(y,0,grow)+(puff?puff[1]*.7:.004)
 const zip=puff?ink:silver
 for(let y=bottom+.03;y<1.4;y+=.045)line(p,[0,y,z(y)],[0,y+.047,z(y+.047)],.011,zip)
 line(p,[0,1.4,z(1.4)-.004],[0,1.49,.13],.011,zip)
 if(fit===REDLINE){
   const x=.1,y=1.262,d=front(y,x,grow)+.016
   const tab=round(p,x,y,d,.098,.02,.007,0xd62f28,.002);tab.rotation.y=.27
   for(let i=-2;i<=2;i++)box(p,x+i*.014,y,d+.005-i*.006,.007,.007,.002,white).rotation.y=.42
   round(p,x,y-.018,d-.004,.108,.007,.007,ink,.002).rotation.y=.42
 }else if(fit===NORTH){
   const crest=cyl(p,.098,1.25,front(1.25,.098,grow)+.013,.044,.008,.044,white);crest.rotation.set(pi/2,0,-.42)
   const mark=cyl(p,.0995,1.25,front(1.25,.098,grow)+.018,.024,.004,.024,0x26415f);mark.rotation.set(pi/2,0,-.42)
   orb(p,-.058,1.468,.128,.014,.034,.012,silver)
 }else{
   for(let i=0;i<5;i++){const y=.92+i*.105;cyl(p,-.038,y,front(y,.038,grow)+.008,.017,.007,.017,silver).rotation.x=pi/2}
   line(p,[.085,1.12,front(1.12,.085,grow)+.007],[.085,1.27,front(1.27,.085,grow)+.007],.009,silver)
   for(const s of [-1,1]){
     const pocket=round(p,s*.118,.945,front(.945,.118,grow)+.008,.105,.115,.022,0x18202b,.012);pocket.rotation.y=s*.5
     const flap=round(p,s*.118,.998,front(.998,.118,grow)+.018,.112,.034,.014,0x232c3a,.007);flap.rotation.y=s*.5
   }
 }
 for(const s of [-1,1])if(puff)line(p,[s*.112,.97,front(.97,.112,grow)+.014],[s*.17,1.075,front(1.075,.17,grow)+.012],.009,ink)
}

function belt(p){
 solid(p,[[.898,.2,.148],[.902,.214,.158],[.94,.214,.158],[.944,.2,.148]],ink)
 round(p,0,.921,.16,.05,.036,.014,0x59636d,.004);box(p,0,.921,.168,.03,.018,.003,ink)
 for(const s of [-1,1]){
   round(p,s*.178,.913,.075,.072,.098,.066,0x151a22,.014).rotation.y=s*.8
   round(p,s*.196,.905,-.055,.05,.12,.08,0x1a2029,.014)
 }
}
function radio(p,x,y,z){
 round(p,x,y,z,.034,.07,.03,ink,.006);cyl(p,x+.01,y+.055,z,.007,.05,.007,ink)
 for(let i=0;i<4;i++)box(p,x,y-.018+i*.009,z+.016,.022,.003,.002,0x4a5663)
}
function camera(p,x,y,z){round(p,x,y,z,.04,.056,.022,ink,.005);cyl(p,x,y+.008,z+.013,.019,.005,.019,0x55606c).rotation.x=pi/2;box(p,x+.01,y-.017,z+.012,.005,.005,.002,0xe0402c)}
function vest(p,near,colour,{low=.985,top=1.342,grow=1.075}={}){
 const rows=[]
 for(let i=0;i<=8;i++){const y=low+(top-low)*i/8,[w,d]=at(y);rows.push([y,w*grow*(i>6?.94:1)+(i&&i<8?.012:0),d*grow+(i&&i<8?.018:.004)])}
 solid(p,rows,colour,near?34:12,.8)
 for(const s of [-1,1]){
   const strap=round(p,s*.105,1.408,.012,.062,.034,.26,colour,.012);strap.rotation.z=-s*.4
   round(p,s*.1,1.355,.146,.058,.09,.03,colour,.01).rotation.x=-.42
   round(p,s*.1,1.355,-.132,.058,.09,.03,colour,.01).rotation.x=.42
 }
 return grow
}
function uniform(p,cut,near){
 const {fit,shell:colour}=cut,rows=[]
 for(let i=0;i<=(near?18:7);i++){const y=.89+.51*i/(near?18:7),[w,d]=at(y);rows.push([y,w*.985+.004*Math.sin(y*47),d*.985+.004*Math.sin(y*39)])}
 rows.push([1.43,.12,.113],[1.47,.097,.1],[1.49,.092,.095])
 solid(p,rows,colour,near?40:12)
 if(near)belt(p)
 else solid(p,[[.9,.214,.158],[.944,.214,.158]],ink,10)
 if(fit===HIGHVIS){
   const wrap=(y,h,c,out)=>{const r=[];for(const e of [-.5,.5]){const [w,d]=at(y+h*e);r.push([y+h*e,w*1.02+out,d*1.02+out])}solid(p,r,c,near?40:12)}
   // Navy below, a chequered band, then two bright tapes and braces.
   const lower=[];for(let i=0;i<=5;i++){const y=.862+.17*i/5,[w,d]=at(y);lower.push([y,w*1.06+.004,d*1.06+.004])}
   solid(p,lower,navy,near?40:12)
   wrap(1.045,.036,white,.016)
   if(near)for(let i=0;i<44;i++)for(let k=0;k<2;k++){
     if((i+k)%2)continue
     const a=tau*i/44,[w,d]=at(1.045);const m=box(p,(w*1.02+.0175)*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.9,1.0365+k*.017,(d*1.02+.0175)*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.9,.029,.017,.003,0x2a63b8);m.rotation.y=Math.atan2(Math.sin(a)/w,Math.cos(a)/d)
   }
   wrap(1.13,.046,silver,.013)
   for(const s of [-1,1])for(const z of [-1,1])line(p,[s*.118,1.15,z*(front(1.15,.118)+.012)],[s*.128,1.395,z*(front(1.36,.128)+.006)],.036,silver)
   if(!near){sign(p,0,1.255,-.186,.21,.07,'POLICE','#23468a','white',pi);return}
   // Dark vest in the open front, a stand collar and shoulder slides.
   solid(p,[[.88,.05,.02,.152],[1.1,.052,.022,.156],[1.3,.056,.022,.156],[1.39,.05,.022,.135]],ink,18,.7)
   solid(p,[[1.4,.142,.122,-.006],[1.45,.13,.116,-.006],[1.5,.128,.116,-.008],[1.505,.115,.104,-.008],[1.46,.108,.098,-.004]],navy,34)
   for(const s of [-1,1]){round(p,s*.17,1.413,0,.08,.016,.1,navy,.006).rotation.z=-s*.36;line(p,[s*.052,.9,.176],[s*.06,1.37,.176],.009,0xe5f59b)}
   sign(p,0,1.262,-(front(1.262)+.02),.23,.074,'POLICE','#23468a','white',pi)
   const badge=sign(p,.128,1.225,front(1.225,.128)+.02,.09,.032,'POLICE','#23468a');badge.rotation.y=.4
   const name=sign(p,.128,1.268,front(1.268,.128)+.019,.07,.022,'WEBB','#151b26');name.rotation.y=.4
   radio(p,.105,1.355,.166);camera(p,-.12,1.31,front(1.31,.12)+.016)
   return
 }
 if(fit===UNDERCOVER)hood(p,0x878b90,8,near,.92)
 if(fit===CONSTABLE&&near){
   for(const s of [-1,1]){const fold=round(p,s*.045,1.452,.103,.075,.034,.012,white,.004);fold.rotation.set(-.6,s*.35,-s*.5)}
   line(p,[0,1.45,.118],[0,1.37,.156],.03,0x141d2f)
   for(const s of [-1,1])round(p,s*.17,1.4,0,.082,.014,.09,0x17213a,.005).rotation.z=-s*.36
 }
 const dark=fit===ARMED?0x141d29:0x141b26,grow=vest(p,near,dark,fit===ARMED?{low:.96}:{})
 const face=(y,x=0)=>front(y,x,grow,.8)+.018
 sign(p,0,1.262,-(face(1.262)+.004),fit===UNDERCOVER?.17:.24,fit===UNDERCOVER?.055:.076,'POLICE',fit===CONSTABLE?'#23468a':'#141b26','white',pi)
 if(!near)return
 line(p,[0,.99,face(.99)],[0,1.33,face(1.33)],.008,0x05070b)
 if(fit===ARMED){
   for(let i=0;i<4;i++){const y=1.0+i*.05,[w,d]=at(y);solid(p,[[y-.008,w*grow+.014,d*grow+.021],[y+.008,w*grow+.014,d*grow+.021]],0x233042,34,.8)}
   for(let i=-1;i<=1;i++){round(p,i*.072,1.09,face(1.09,Math.abs(i)*.072)+.02,.062,.115,.042,0x1b2532,.01).rotation.y=i*.34;round(p,i*.072,1.142,face(1.142,Math.abs(i)*.072)+.026,.064,.03,.04,0x243143,.006).rotation.y=i*.34}
   sign(p,0,1.232,face(1.232)+.006,.17,.048,'POLICE','#141b26')
 }else{
   for(const s of [-1,1]){round(p,s*.092,1.1,face(1.1,.092)+.008,.09,.085,.026,0x1c2634,.01).rotation.y=s*.45;round(p,s*.092,1.137,face(1.137,.092)+.014,.094,.026,.024,0x263344,.006).rotation.y=s*.45}
   const sew=sign(p,.092,1.238,face(1.238,.092)+.009,.098,.034,'POLICE',fit===CONSTABLE?'#2b3fa8':'#141b26');sew.rotation.y=.2
   if(fit===CONSTABLE){const [w,d]=at(1.005);solid(p,[[.992,w*grow+.016,d*grow+.022],[1.022,w*grow+.016,d*grow+.022]],silver,34,.8)}
 }
 radio(p,.112,1.345,.166);camera(p,-.112,1.325,.172)
}
// Double-breasted leather with wide lapels, a storm flap and a buckled belt. The
// skirt below the belt moves on its own, so job-people.js adds it.
function trench(p,cut,near){
 const colour=cut.shell,dark=0x1a2850,grow=1.08,rows=[]
 for(let i=0;i<=(near?22:7);i++){const y=.9+.505*i/(near?22:7),[w,d]=at(y),pinch=.022*Math.exp(-(((y-.95)/.05)**2));rows.push([y,w*grow-pinch+.004*Math.sin(y*37),d*grow-pinch+.005*Math.cos(y*31)])}
 rows.push([1.432,.165,.135],[1.47,.14,.13],[1.5,.13,.12])
 glossy(p,shell(rows,near?52:14),colour,cut.gloss)
 // The flap lies loose over the shoulder blades.
 const cape=[];for(const [y,out] of [[1.17,.02],[1.18,.034],[1.27,.03],[1.36,.024],[1.42,.012],[1.45,.0]]){const [w,d]=at(Math.min(1.42,y));cape.push([y,w*grow+out*.55,d*grow+out,-.012])}
 glossy(p,shell(cape,near?44:14),0x2b4076,cut.gloss)
 if(!near)return
 const z=(y,x=0)=>front(y,x,grow)+.012
 solid(p,[[.925,.2,.15],[.93,.222,.17],[.972,.222,.17],[.978,.2,.15]],dark,40)
 round(p,.03,.951,.176,.066,.056,.016,0xaab2bd,.008);round(p,.03,.951,.183,.042,.034,.008,dark,.005);round(p,.1,.94,.166,.03,.09,.014,dark,.005).rotation.z=.5
 for(const s of [-1,1]){
   const lapel=round(p,s*.072,1.315,z(1.3,.07)+.014,.085,.2,.018,0x31487f,.008);lapel.rotation.set(-.1,s*.35,s*.32)
   const collar=round(p,s*.088,1.452,.098,.115,.07,.022,0x31487f,.01);collar.rotation.set(-.55,s*.6,-s*.35)
   round(p,s*.165,1.418,.0,.1,.018,.052,dark,.007).rotation.z=-s*.36;orb(p,s*.135,1.436,.0,.018,.014,.018,0xaab2bd)
   for(const y of [1.03,1.11,1.19])orb(p,s*.058,y,z(y,.058)+.018,.026,.026,.014,0x0c1020)
   line(p,[s*.13,1.04,z(1.04,.13)+.008],[s*.168,1.1,z(1.1,.168)+.004],.012,dark)
 }
 line(p,[.004,.985,z(.985)+.02],[.012,1.24,z(1.24)+.018],.008,dark)
 for(const y of [1.0,1.1])line(p,[0,y,-z(y)-.008],[0,y+.1,-z(y+.1)-.01],.007,dark)
}
export function fitBody(p,cut,near=true){if(cut.fit===TRENCH)return trench(p,cut,near);cut.fit<=KINGSLAND?jacket(p,cut,near):uniform(p,cut,near)}
// A round arm patch on the outside of the upper sleeve.
export function armPatch(part,s,cut){
 if(cut?.fit===KINGSLAND&&s>0){cyl(part,s*.103,.13,0,.05,.008,.05,silver).rotation.z=pi/2;cyl(part,s*.108,.13,0,.03,.006,.03,ink).rotation.z=pi/2}
 if(cut?.fit>KINGSLAND&&cut.fit<HIGHVIS){round(part,s*.094,.13,0,.008,.074,.056,0x131b29,.004);cyl(part,s*.1,.13,0,.034,.005,.034,silver).rotation.z=pi/2;cyl(part,s*.103,.13,0,.018,.005,.018,0x29457f).rotation.z=pi/2}
}

// Hats replace the peaked cap. High Vis Patrol keeps the chequered one.
export const ownHat=fit=>fit===UNDERCOVER||fit===ARMED||fit===CONSTABLE
export function fitHat(h,fit,near=true,shades=true){
 const n=near?36:12
 if(fit===UNDERCOVER){
   const knit=0x171c25
   solid(h,[[1.69,.124,.14,-.004],[1.7,.134,.15,-.004],[1.752,.137,.153,-.005],[1.758,.131,.147,-.006],[1.79,.123,.139,-.008],[1.822,.082,.094,-.009],[1.838,.03,.036,-.009],[1.841,0,0,-.009]],knit,n,.98)
   if(!near)return
   for(let i=0;i<44;i++){const a=tau*i/44;box(h,.136*Math.sin(a),1.726,.152*Math.cos(a)-.005,.005,.052,.005,0x222a36)}
   round(h,.045,1.727,.147,.034,.026,.005,0x0d1118,.002).rotation.y=.3
   if(shades)for(const s of [-1,1]){
     const lens=round(h,s*.036,1.652,.128,.058,.037,.012,0x07090e,.012);lens.rotation.y=s*.2
     line(h,[s*.064,1.66,.121],[s*.122,1.655,.01],.007,0x0b0e14)
   }
   if(shades)line(h,[-.012,1.66,.136],[.012,1.66,.136],.008,0x0b0e14)
 }else if(fit===ARMED){
   const armour=0x1d2632
   solid(h,[[1.692,.14,.158,-.006],[1.698,.15,.168,-.006],[1.75,.154,.172,-.007],[1.8,.142,.16,-.009],[1.838,.104,.12,-.01],[1.858,.05,.058,-.01],[1.863,0,0,-.01]],armour,n,.97)
   for(const s of [-1,1])round(h,s*.158,1.648,-.002,.046,.108,.088,0x131a24,.02)
   if(!near)return
   round(h,0,1.785,.156,.05,.066,.024,0x10161f,.006).rotation.x=-.2;round(h,0,1.787,.171,.026,.036,.012,0x2b3645,.004).rotation.x=-.2
   for(const s of [-1,1]){
     round(h,s*.154,1.722,.0,.014,.024,.17,0x10161f,.005)
     round(h,s*.184,1.648,-.002,.01,.07,.056,0x222d3b,.004)
     line(h,[s*.12,1.7,.06],[s*.088,1.56,.065],.009,ink);line(h,[s*.088,1.56,.065],[0,1.522,.1],.009,ink)
   }
   line(h,[-.16,1.612,.03],[-.112,1.572,.112],.008,ink);line(h,[-.112,1.572,.112],[-.05,1.572,.148],.008,ink)
   orb(h,-.043,1.573,.15,.034,.024,.022,ink)
   for(let i=-1;i<=1;i++)round(h,i*.07,1.835-.012*i*i,-.03,.03,.008,.09,0x27323f,.003).rotation.z=-i*.55
 }else if(fit===CONSTABLE){
   const felt=0x141d2f
   solid(h,[[1.688,.128,.148,-.002],[1.684,.152,.182,.004],[1.692,.156,.187,.004],[1.71,.141,.161],[1.735,.137,.154,-.002],[1.8,.13,.145,-.005],[1.86,.112,.124,-.008],[1.905,.077,.086,-.01],[1.93,.036,.041,-.011],[1.937,0,0,-.011]],felt,n,.98)
   solid(h,[[1.712,.1405,.1595],[1.729,.1405,.1575]],ink,n,.98)
   if(!near)return
   cyl(h,0,1.938,-.011,.05,.01,.05,silver);orb(h,0,1.95,-.011,.026,.026,.026,silver)
   // Star badge with a crown, a little proud of the felt.
   for(let i=0;i<8;i++){const a=i*pi/4,x=Math.sin(a),y=Math.cos(a);line(h,[x*.012,1.795+y*.014,.148],[x*.034,1.795+y*.04,.14],.009,silver)}
   orb(h,0,1.795,.147,.05,.056,.016,silver);orb(h,0,1.795,.154,.034,.038,.008,0x23408a);orb(h,0,1.795,.158,.014,.016,.006,white)
   round(h,0,1.846,.128,.03,.022,.012,silver,.004)
   for(const s of [-1,1])line(h,[s*.138,1.7,.03],[s*.1,1.6,.05],.006,ink)
 }
}
