import {tailored,trainer} from './tailoring.js'
import {actorShadow} from './light.js'
import {accessory} from './wardrobe.js'
import * as T from 'three'
import {box,round,cyl,orb as primitive,sign,group,pi,batch,shadow} from './world.js'
import {factions} from './factions.js'
const ink=0x111721,black=0x060910,navy=0x212c3e,silver=0xb7c6ca,lemon=0xd9f228,gold=0xe5b459,cream=0xfff1d8
const sphere=new T.SphereGeometry(.5,24,16)
function orb(p,x,y,z,w,h,d,c){
 return Math.max(w,h,d)<.114?primitive(p,x,y,z,w,h,d,c):box(p,x,y,z,w,h,d,c,sphere)
}
const cut=(v,p)=>Math.sign(v)*Math.abs(v)**p
// Each horizontal section has an elevation, width and depth radii, and a forward offset.
function form(p,c,sections,sides=16,power=.81,detail=null){
 const vertices=[],faces=[],uv=[]
 for(let j=0;j<sections.length;j++){
   const [y,w,d,z=0]=sections[j]
   for(let k=0;k<sides;k++){
     const a=2*pi*k/sides,xx=cut(Math.sin(a),power),zz=cut(Math.cos(a),power)
     const v=[xx*w,y,z+zz*d, .5+.48*xx,j/(sections.length-1)]
     if(detail)detail(v,a,j,xx,zz)
     vertices.push(v[0],v[1],v[2]);uv.push(v[3],v[4])
     if(!j)continue
     const i=j*sides+k,l=j*sides+(k+1)%sides
     faces.push(i-sides,l-sides,l,l,i,i-sides)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(faces);geo.computeVertexNormals()
 return box(p,0,0,0,1,1,1,c,geo)
}
const axis=new T.Vector3(0,1,0)
function seam(p,a,b,w,c){
 const v=new T.Vector3(...a),u=new T.Vector3(...b),mid=v.clone().lerp(u,.5)
 const m=cyl(p,...mid.toArray(),w,u.distanceTo(v)+.002,w,c)
 m.quaternion.setFromUnitVectors(axis,u.sub(v).normalize());return m
}
function band(p,y,w,d,h,c,z=0){
 form(p,c,[[y-h/2,w,d,z],[y+h/2,w,d,z]],20)
}
// Cast vinyl heads. The eye assembly is separately hinged so it can blink
// without flattening the brow or the lower part of the mask.
// The two new casts share the flexible face rig and have individual hair,
// facial hair, eyewear and headwear silhouettes.
const looks=[
  [
    {skin:0xe6a076,shadow:0xab5640,hair:0x783315,glint:0xb3622f,jacket:0x155563},
    {skin:0xd98f62,shadow:0x9b4e33,hair:0x38231a,glint:0x67402a,jacket:0x194151},
    {skin:0xf2b891,shadow:0xb26d53,hair:0xc17b46,glint:0xe2a565,jacket:0x24646a},
    {skin:0xe9ab86,shadow:0xb26849,hair:0x412f23,glint:0x826a4c,jacket:0x133d47},
    {skin:0xde9474,shadow:0x96513b,hair:0x231d1a,glint:0x514135,jacket:0x1f697a}
  ],[
    {skin:0xb86a42,shadow:0x76351f,hair:0x17131a,glint:0x342325,jacket:0x762699},
    {skin:0x874328,shadow:0x552518,hair:0x131017,glint:0x2c2029,jacket:0x4a207c},
    {skin:0xd88d5a,shadow:0x844228,hair:0x291b1b,glint:0x513128,jacket:0x992c86},
    {skin:0xa15936,shadow:0x65321d,hair:0x24141a,glint:0x533a36,jacket:0x5b358c},
    {skin:0xc47b53,shadow:0x733825,hair:0x100f14,glint:0x403944,jacket:0x842356}
  ]
]
function crewHair(h,t,id,style){
 const {hair,glint}=style
 const luxe=t===5
 if(!luxe&&(id===1||id===4)){
   // Ribbed watch cap with a turned-up band.
   orb(h,0,1.778,-.01,.265,.192,.302,0x103545)
   band(h,1.746,.135,.151,.064,0x1b5360,-.005)
   for(let j=0;j<40;j++){
     const a=j*pi/20
     orb(h,.134*Math.sin(a),1.746,.15*Math.cos(a)-.005,.007,.054,.008,0x397681)
   }
   round(h,0,1.745,.147,.057,.038,.006,cream,.002)
   box(h,0,1.745,.151,.039,.016,.004,navy)
 }else if(luxe&&id===0){
   for(let j=0;j<4;j++)for(let i=-3;i<=3;i++){
     const r=.067+.018*Math.cos(i+j*2)
     orb(h,i*.03,1.792+.014*Math.sin(i*3-j)-i*i*.002,.116-j*.054,r,.084,r+.031,(j+i)%4?hair:glint).rotation.x=-.47
   }
   orb(h,.04,1.747,.108,.039,.081,.05,hair).rotation.z=.32
 }else{
   for(let j=-5;j<=5;j++){
     const height=(id===2?.045:.099)+.019*Math.cos(j*.54)
     orb(h,j*.017,1.772+.009*Math.sin(j),.03,.058,height,.234-.001*j*j,j%3?hair:glint).rotation.set(-.31,id===1?-.42:.27,-.24)
   }
   if(luxe&&id===1)for(const s of [-1,1])for(let j=0;j<2;j++)
     seam(h,[s*.114,1.715-j*.012,-.039],[s*.114,1.694-j*.012,.036],.004,style.skin)
 }
 if(id!==2){
   // Sculpted chin line and tapered sideburns.
   form(h,hair,[[1.479,.02,.025,.062],[1.49,.065,.064,.041],[1.519,.088,.095,.019],[1.552,.101,.112,.006],[1.59,.109,.106,.004]],26,.87,(v,a,k,x,z)=>{
     if(k>1)v[1]+=(.035*Math.abs(x)-.047*Math.max(z,0))*(k-1)/3
     if(k===4)v[2]-=.014
   })
   for(const s of [-1,1]){
     orb(h,s*.096,1.582,.049,.025,.105,.042,hair).rotation.x=-.28
     orb(h,s*.023,1.58,.12,.062,.017,.019,hair).rotation.z=-s*.249
     orb(h,s*.047,1.568,.112,.02,.033,.016,hair).rotation.z=s*.53
   }
 }
 if(luxe)for(const s of [-1,1]){
   orb(h,s*.123,1.594,.012,.02,.02,.02,gold)
   box(h,s*.127,1.594,.016,1,1,1,0xeeffff,new T.OctahedronGeometry(.01))
   if(id===1)continue
   const tint=id===2?0x432558:0x874415
   for(const layer of [0,1]){
     round(h,s*.05,1.649,.119+layer*.007,.088-layer*.009,.048-layer*.009,.013,layer?tint:gold,.006).rotation.z=s*.105
   }
   seam(h,[s*.093,1.66,.119],[s*.118,1.647,0],.006,gold)
   seam(h,[s*.065,1.665,.134],[s*.05,1.637,.134],.003,id===2?0xa481c2:0xe59e57)
   orb(h,s*.073,1.662,.133,.006,.006,.004,cream)
 }
 if(luxe&&id!==1)box(h,0,1.656,.124,.029,.006,.006,gold)
}
// A cheer follows the curve of the face. Only the podium cast needs it.
function cheer(p,y){
 let mouth
 return amount=>{
   if(!amount&&!mouth)return
   if(!mouth){
     mouth=group()
     for(const [width,h,top,bottom,z,colour] of [[.048,.011,.004,-.028,.124,0x4a1822],[.039,.006,0,-.011,.125,cream]]){
       const shape=new T.Shape()
       shape.moveTo(-width,h)
       shape.quadraticCurveTo(0,2*top-h,width,h)
       shape.quadraticCurveTo(0,2*bottom-h,-width,h)
       const g=new T.ShapeGeometry(shape),points=g.attributes.position
       for(let i=0;i<points.count;i++)points.setZ(i,z-4.7*points.getX(i)**2)
       g.computeVertexNormals()
       box(mouth,0,0,0,1,1,1,colour,g)
     }
     batch(mouth);mouth.position.y=y;p.add(mouth)
   }
   mouth.visible=amount>0
   mouth.scale.y=amount||1
 }
}
function portrait(p,index,t,id,hair){
 const style=looks[t-4]?.[id]
 const skin=style?.skin??[0xeaa176,0x995b3d,0xd59972,0xe5a174][index]
 const dark=style?.shadow??[0xad5543,0x69342b,0xa85e4b,0xad5d44][index]
 const brow=style?hair:t===2?0x583a2c:index===0?0x49271d:0x241824
 const mask=t===1,shades=t===0&&(id===0||id===3)||t===2&&id===1||t===3&&id===0||t===5&&id!==1
 const jaw=[1,.951,1.063,.933][index]
 form(p,skin,[
 [1.493,.003,.004,.044],[1.496,.037,.053,.029],[1.503,.058,.078,.022],
 [1.516,.08*jaw,.093,.014],[1.54,.094*jaw,.1,.011],[1.568,.104*jaw,.108,.009],
 [1.6,.11,.114,.005],[1.625,.111,.117,.001],[1.65,.108,.119,-.002],
 [1.688,.108,.12,-.003],[1.718,.108,.121,-.007],[1.753,.102,.119,-.012],
 [1.777,.082,.097,-.011],[1.794,.038,.052,-.01],[1.795,0,0,0]
 ],44,.905,(v,a,k,u,z)=>{
   const cheek=Math.exp(-(((Math.abs(v[0])-.055)/.036)**2))
   v[2]+=Math.max(0,z)*cheek*(.006*Math.exp(-(((v[1]-1.612)/.024)**2))-.008*Math.exp(-(((v[1]-1.653)/.018)**2)))
 })
 const eyes=group(),pupils=group()
 eyes.position.y=mask?1.661:1.647
 const browY=mask?1.681:1.679
 for(const s of [-1,1]){
   orb(p,s*.11,1.608,-.006,.046,.07,.044,skin)
   orb(p,s*.119,1.61,.003,.021,.041,.027,dark)
   orb(p,s*.117,1.597,.012,.015,.024,.019,skin)
   const x=s*.045
   if(!shades){
     const y=mask?.033:.044
     orb(eyes,x,0,.105,.063,y+.006,.023,brow).rotation.z=s*.14
     orb(eyes,x,-.002,.108,.059,y,.022,0xfff8df).rotation.z=s*.14
     orb(pupils,x*.958,-.001,.119,.03,y*.87,.011,[0x2d4347,0x5a3522,0x48513e,0x462528][index])
     orb(pupils,x*.958,0,.122,.022,y*.69,.011,0x130f1b)
     orb(pupils,x*.958-.005,.006,.128,.009,.009,.004,0xffffff)
     orb(pupils,x*.958+.005,-.007,.128,.004,.004,.003,cream)
     orb(p,x,browY+(s>0&&id===2?.005:0),.111,.073,.015,.015,brow).rotation.z=s*(id===2?.13:.264)
     orb(p,s*.076,browY+.005,.091,.027,.012,.016,brow).rotation.z=-s*.31
   }
   if(!mask){
     orb(p,s*.013,1.598,.127,.02,.012,.016,dark)
     if(t===2||id===2)for(let k=0;k<3;k++)orb(p,s*(.057+.008*k),1.609+.006*(k%2),.108-.005*k,.004,.004,.004,dark)
     if(t===2&&id===0||t===0&&(id===1||id===4)){
       orb(p,s*.024,1.579,.12,.06,.021,.019,brow).rotation.z=-s*.286
       orb(p,s*.043,1.567,.11,.022,.031,.017,brow).rotation.z=s*.51
     }
     if(t===3&&s===-1)box(p,-.122,1.58,.002,1,1,1,gold,new T.TorusGeometry(.011,.0023,5,16)).rotation.y=1.12
   }
 }
 if(!mask){
   orb(p,0,1.623,.115,.029,.065,.034,skin).rotation.x=-.22
   orb(p,0,1.607,.131,t===2?.049:.042,.034,.035,skin)
   const y=t===2?1.554:1.56
   p.userData.cheer=cheer(p,y)
   const smirk=id===2||t>=3
   const curved=new T.CatmullRomCurve3([[-.036,y-.003,.113],[-.016,y,.119],[.012,y,.119],[.037,y+(smirk?.009:-.004),.112]].map(v=>new T.Vector3(...v)))
   box(p,0,0,0,1,1,1,0x59282a,new T.TubeGeometry(curved,12,.0038,6))
   orb(p,0,y-.013,.115,.034,.005,.004,dark)
   if(id===2&&t===0||t===2&&id===1){
     for(let j=-6;j<=6;j++)orb(p,.009*j,1.519+.00048*j*j,.107-.00045*j*j,.004,.005,.005,brow)
   }
 }
 if(shades)return
 batch(eyes);batch(pupils)
 eyes.add(pupils);p.add(eyes)
 p.userData.expression=(time,turn,look,fall)=>{
   const blink=(time+id*1.147+t*.83)%(3.01+id*.271)
   eyes.scale.y=.067+.933*(1-fall)*T.MathUtils.smoothstep(Math.abs(blink-.107),.012,.095)
   pupils.position.x=.009*Math.sin(time*1.85+id)*.34+.013*turn
   pupils.position.y=T.MathUtils.clamp(look*.013,-.004,.004)
 }
}
function headgear(h,t,id,near){
 const style=looks[t-4]?.[id]
 const face=[[0,1,0,2,1],[1,0,1,2,0],[2,2,2,0,2],[3,3,3,3,3],[0,2,0,2,0],[1,1,3,1,3]][t][id]
 const hair=style?style.hair:t===3&&id===1?0x595854:t===3&&id===3?0x58372b:[0x403022,0x191716,0x796b59,0x14151a][face]
 if(near)portrait(h,face,t,id,hair)
 else orb(h,0,1.641,0,.21,.288,.232,[0xc2896a,0x835239,0xb67d5a,0xcd9062][face])
 if(t!==1){
 form(h,hair,[[1.553,.082,.044,-.057],[1.576,.101,.088,-.04],[1.646,.111,.117,-.016],[1.722,.113,.128,-.008],[1.773,.105,.117,-.008],[1.798,.079,.09,-.009],[1.808,0,0,0]],36,.94,
   (v,a,k,u,z)=>{
     if(k>3)return
     const front=T.MathUtils.smoothstep(z,-.5,.79)
     v[1]+=(1.719-v[1])*front+.003*Math.cos(17*a)+.003*Math.sin(12*a)
     if(z<.5)v[2]-=.004
   })
 orb(h,0,1.755,-.017,.226,.137,.241,hair)
 for(let s of [-1,1]){
   orb(h,s*.099,1.688,-.018,.031,.119,.137,hair)
   orb(h,s*.102,1.649,.037,.017,.091,.026,hair).rotation.x=-.105
   orb(h,s*.118,1.615,.002,.009,.046,.024,0xa96c50)
 }
 }
 if(style)return crewHair(h,t,id,style)
 if(t===0){
   band(h,1.736,.127,.139,.061,ink)
   const crown=orb(h,0,1.774,.007,.307,id===1||id===4?.179:.096,.326,navy)
   crown.rotation.x=-.074
   orb(h,0,1.705,.122,.247,.017,.186,black).rotation.x=.135
   orb(h,0,1.708,.126,.232,.016,.181,navy).rotation.x=.125
   for(let j=0;j<32;j++)for(let k=0;k<2;k++){
     let u=j*pi/16
     if((j+k)%2===0)box(h,.139*Math.sin(u),1.719+.015*k,.153*Math.cos(u),.026,.015,.005,cream).rotation.y=u}
   orb(h,0,1.764,.156,.051,.061,.009,silver)
   orb(h,0,1.764,.16,.03,.033,.009,navy)
   if(near){
     // Enamel centre, silver rays and a crown above the cap band.
     for(let j=0;j<8;j++){
       const a=j*pi/4,x=Math.sin(a),y=Math.cos(a)
       seam(h,[x*.012,1.764+y*.014,.165],[x*.022,1.764+y*.024,.164],.0027,cream)
     }
     orb(h,0,1.764,.165,.015,.018,.006,gold)
     for(let i=-2;i<=2;i++){
       const top=1.794+(i%2)*.004
       seam(h,[i*.005,1.782,.159],[i*.008,top,.163],.0038,gold)
       orb(h,i*.008,top,.164,.005,.005,.004,gold)
     }
     for(let s of [-1,1])orb(h,s*.109,1.702,.077,.017,.017,.015,gold)
   }
   if(near&&(id===0||id===3)){for(let s of [-1,1]){
     seam(h,[s*.079,1.663,.114],[s*.115,1.638,.003],.008,ink)
     round(h,s*.045,1.651,.112,.079,.046,.014,0x333746,.01)
     round(h,s*.045,1.651,.119,.072,.039,.01,0x131424,.009)
     seam(h,[s*.061,1.666,.126],[s*.04,1.642,.126],.004,0x757b91)
     orb(h,s*.072,1.664,.126,.008,.007,.004,cream)
   }
   box(h,0,1.669,.117,.163,.004,.004,ink)}
 }else if(t===1){
   // Open front to the double-layer hood, with a fitted face covering.
   const hood=form(h,ink,[[1.404,.168,.146,-.038],[1.495,.159,.156,-.035],[1.584,.156,.174,-.021],[1.668,.155,.182,-.016],[1.762,.14,.174,-.016],[1.806,.097,.113,-.019],[1.826,0,0]],24,.97)
   let indices=Array.from(hood.geometry.index.array)
   hood.geometry.setIndex(indices.filter((v,k)=>{let f=Math.floor(k/6),j=f%24;return !(Math.floor(f/24)<4&&(j<4||j>19))}))
   hood.material=new T.MeshPhongMaterial({color:[ink,0x474d55,0x181a20,0x303d56,0x515763][id],side:T.DoubleSide,shininess:16})
   for(let s of [-1,1]){
    seam(h,[s*.124,1.49,.058],[s*.125,1.757,.078],.026,navy)
    orb(h,s*.096,1.649,.056,.063,.21,.11,black)
   }
   orb(h,0,1.749,.048,.228,.114,.19,black)
   form(h,black,[[1.46,.086,.117,.006],[1.54,.111,.121,.018],[1.604,.116,.148,.013],[1.639,.114,.14,.004]],24,.91)
   if(near)for(let s of [-1,1]){
     if(id===2){
       orb(h,s*.182,1.645,0,.009,.068,.075,ink)
       orb(h,s*.187,1.645,0,.006,.037,.042,gold)
     }
     for(let j=0;j<12;j++)seam(h,[s*.128,1.505+j*.019,.091],[s*.128,1.513+j*.019,.091],.0023,0x9298a3)
     seam(h,[s*.071,1.636,.132],[s*.082,1.562,.113],.004,0x313645)
   }
   if(id===1||id===3){
     orb(h,0,1.742,.112,.261,.024,.233,0x141c29).rotation.x=.079
     orb(h,0,1.774,.022,.27,.114,.277,0x252d39)
   }
   if(id===2)for(const s of [-1,1]){
     orb(h,.153*s,1.645,0,.046,.123,.126,0x303946)
     orb(h,.169*s,1.645,0,.025,.085,.091,gold)
   }
   for(let i=0;i<3;i++)band(h,1.56+i*.018,.114,.137,.004,0x212331,.011)
 }else if(t===2){
   const tweed=[0x725744,0x292a2b,0x9e7451,0x495049,0x6e3c31][id]
   if(id===1){
     for(let s of [-1,1]){
       round(h,s*.046,1.659,.113,.083,.044,.015,0xbb8752,.007)
       round(h,s*.046,1.659,.119,.077,.038,.011,ink,.006)
       seam(h,[s*.067,1.674,.125],[s*.049,1.644,.125],.003,0x8991a1)
       seam(h,[s*.083,1.668,.115],[s*.113,1.635,-.001],.006,0xbb8752)
       orb(h,s*.076,1.671,.126,.007,.006,.004,cream)
     }
     box(h,0,1.668,.12,.026,.005,.006,gold)
   }
   if(id===2){
     orb(h,0,1.508,.056,.154,.084,.118,0x61554a)
     for(let s of [-1,1])orb(h,s*.064,1.542,.058,.057,.1,.076,0x695a51)
   }
   orb(h,0,1.717,.116,.235,.016,.185,0x382d25).rotation.x=.102
   const cap=orb(h,0,1.754,.014,.288,.136,.349,tweed);cap.rotation.x=.198
   if(near){
     cap.material=new T.MeshPhongMaterial({color:tweed,shininess:5,specular:0x17191b})
     cap.material.onBeforeCompile=shader=>{
       shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
         float stripe=step(.5,fract(vViewPosition.x*47.))*2.-1.;
         float weave=.83+.24*step(.49,fract(165.*(vViewPosition.x+stripe*vViewPosition.y)));
         outgoingLight*=weave;
         #include <opaque_fragment>`)
     }
   }
   band(h,1.717,.125,.142,.029,0x47392e)
   if(near){
     for(let j of [-1,0,1]){
       const s=new T.Mesh(new T.TorusGeometry(.133,.0021,4,22,pi),new T.MeshLambertMaterial({color:0x937d67}))
       s.scale.set(1.22,.62,1);s.rotation.set(0,pi/2+j*.78,.19);s.position.set(0,1.737,.01);h.add(s)
     }
     orb(h,0,1.82,-.018,.022,.011,.022,hair)
   }
 }else{
   orb(h,0,1.756,.006,.232,.137,.266,hair)
   if(id===2||id===4){
     orb(h,0,1.823,-.09,.126,.114,.107,ink)
     band(h,1.795,.054,.069,.016,gold,-.08)
   }else for(let i=-6;i<=6;i++){
     const tuft=orb(h,i*.015,1.77-.00091*i*i,.017,.054,(id===1?.081:.11)-.004*Math.abs(i),.277-.001*i*i,i%3?hair:id===1?0x61635e:0x24232a)
     tuft.rotation.set(-.245,.167,-.19)
   }
   for(let s of [-1,1]){
    if(id===0)round(h,s*.048,1.658,.111,.082,.047,.018,id?silver:gold,.008)
    if(id===0)round(h,s*.048,1.658,.119,.076,.04,.016,black,.007)
    if(id===0)box(h,s*.094,1.672,.052,.005,.005,.125,gold)
    orb(h,s*.117,1.598,.002,.012,.012,.012,gold)
   }
   if(id===0)box(h,0,1.667,.121,.027,.006,.006,gold)
   if(near&&id===0)for(let s of [-1,1]){
     seam(h,[s*.068,1.674,.128],[s*.048,1.641,.128],.002,0x667689)
     orb(h,s*.079,1.669,.131,.007,.007,.005,cream)
   }
 }
}
function crewCoat(p,t,id){
 const luxe=t===5,metal=luxe?gold:silver
 const shirt=luxe?(id===2?cream:ink):[0x868783,0xc0b79e,0x293a46,0x596065,0xdacfb7][id]
 form(p,shirt,[[.943,.028,.031,.113],[1.207,.066,.044,.114],[1.374,.091,.045,.109],[1.442,.072,.041,.095]])
 if(luxe){
   band(p,1.452,.102,.105,.081,shirt)
   for(const y of [.897,.937])band(p,y,.205,.148,.011,gold)
 }else{
   for(let j=-4;j<=4;j++)seam(p,[j*.007,1.094,.149],[j*.014,1.369,.155],.0026,0xd1cfc0)
   // Thick shearling yoke, rolled edges and a line of split curls.
   for(let i=-11;i<=11;i++){
     const a=i*.25
     orb(p,.141*Math.sin(a),1.435+.045*Math.cos(a),-.111*Math.cos(a),.093,.084,.085,i%3?cream:0xe8d3ac)
   }
 }
 for(const s of [-1,1]){
   const x=s*.134
   seam(p,[s*.025,.951,.147],[s*.087,1.364,.165],.014,ink)
   seam(p,[s*.02,.954,.155],[s*.084,1.367,.173],.005,metal)
   for(let j=0;j<16;j++)box(p,s*(.021+.004*j),.972+j*.025,.156+j*.001,.009,.006,.006,metal)
   if(luxe){
     for(let i=0;i<3;i++)seam(p,[s*(.081+i*.011),1.366,.154],[s*(.117+i*.011),1.452,.028],.014,i===1?cream:gold)
     seam(p,[s*.076,1.405,-.118],[s*.205,1.347,-.079],.009,gold)
     seam(p,[s*.073,1.029,.137],[s*.167,1.12,.093],.013,gold)
   }else{
     const c=looks[0][id].jacket
     round(p,x,1.232,.128,.091,.119,.035,c,.012)
     round(p,x,1.275,.145,.102,.041,.02,0x12323d,.006)
     orb(p,x,1.273,.161,.013,.013,.01,gold)
     for(let i=0;i<6;i++)orb(p,s*(.092+i*.012),1.355+i*.014,.142-i*.01,.065,.055,.062,i%2?cream:0xefd9b7)
     seam(p,[s*.088,1.03,.142],[s*.158,1.098,.103],.021,0x122d35)
   }
 }
}
function coat(p,t,id,near){
 const style=looks[t-4]?.[id]
 const jacket=style?.jacket??[lemon,0x202534,[maroon,0x552034,0x9c2945,0x682134,0x78293f][id],[0x06654c,0x004434,0x17705f,0x124039,0x167354][id]][t]
 const chest=t===1?.169:.145
 const rings=[[.897,.184,.115],[.916,.193,.124],[.96,.188,.131],[1.012,.18,.124],[1.044,.194,.137],[1.087,.187,.135],[1.15,.195,.14],[1.235,.214,chest],[1.326,.232,chest],[1.388,.229,.132],[1.422,.183,.116],[1.47,.084,.083]]
 form(p,jacket,rings,near?36:10,.93,(v,a,k)=>{v[1]+=.009*Math.sin(2*a+k*.76);v[2]+=.005*Math.cos(7*a+k)})
 form(p,[ink,ink,0x61182a,0x094633,0x122f3d,0x311641][t],[[.866,.193,.134],[.877,.202,.143],[.912,.203,.144],[.948,.201,.143],[.962,.194,.139]],28,.91,(v,a)=>{v[1]+=.009*Math.sin(2*a+.5)})
 const tan=style?.skin??[id===1?0x845740:0xb47e62,black,0xb17a5f,0xb87f5e][t]
 form(p,tan,[[1.394,.129,.095,-.001],[1.43,.102,.087,-.005],[1.481,.078,.075,-.007],[1.53,.076,.082,.003],[1.585,.089,.089,.007]],28,.95)
 if(style)return crewCoat(p,t,id)
 if(!t||t===3){
   form(p,t===3?cream:navy,[[1.409,.123,.122],[1.449,.11,.112],[1.476,.096,.1],[1.483,.092,.093],[1.474,.087,.088]],28,.91,(v,a)=>{v[1]-=.027*Math.cos(a)})
 }
 if(near){
   for(let s of [-1,1]){
     seam(p,[s*.19,1.367,-.111],[s*.114,1.312,-.149],.009,t===0?navy:t===1?ink:t===2?cream:0x154b3d)
     seam(p,[s*.161,1.096,-.089],[s*.096,.963,-.123],.011,t===0?silver:t===1?black:t===2?0x561527:0x05382a)
   }
   if(t===0){
     for(let j=-3;j<=3;j++)round(p,j*.036,1.139,-.143,.029,.068,.022,ink,.005)
     round(p,-.117,1.35,-.129,.084,.131,.051,navy,.01)
     seam(p,[-.138,1.398,-.14],[-.15,1.52,-.156],.009,black)
   }
   if(t===1)for(let j=-1;j<=1;j++)box(p,j*.024,1.26,-.18,.012,.06,.01,0x738297).rotation.z=.44

 }
 if(t===0){
  for(let s of [-1,1]){
    seam(p,[s*.085,1.471,.021],[s*.023,1.39,.145],.045,navy)
    seam(p,[s*.08,1.427,-.085],[s*.08,1.463,.062],.052,ink)
  }
  band(p,1.048,.202,.144,.063,silver)
  for(let s of [-1,1]){
   for(let z of [-1,1])seam(p,[s*.119,1.062,z*.122],[s*.146,1.391,z*.111],.044,silver)
   round(p,s*.192,1.365,0,.085,.059,.252,navy,.019)
   round(p,s*.154,.937,.1,.099,.114,.089,black,.017)
   round(p,s*.168,.948,-.103,.113,.121,.093,ink,.017)
   round(p,s*.123,1.299,.137,.084,.129,.054,ink,.014)
   if(near)for(let i=0;i<5;i++)box(p,s*.122,1.286+i*.011,.167,.067,.005,.007,0x3d4b5a)
  }
  round(p,0,1.213,.141,.294,.158,.051,ink,.018)
  round(p,0,1.25,-.141,.32,.137,.036,navy,.011)
  sign(p,0,1.248,-.162,.297,.087,'POLICE','#23468a','white',pi)
  sign(p,0,1.239,.169,.203,.058,'POLICE','#23468a')
  if(near){for(let i=-4;i<=4;i++)box(p,i*.027,1.173,.17,.016,.05,.009,navy)
  seam(p,[-.151,1.34,.131],[-.167,1.476,.106],.012,ink)}
 }else if(t===1){
   for(let i=0;i<5;i++){
     let w=.201+Math.min(i,3)*.012
     form(p,[0x191f2b,0x212837,0x141b29,0x243148,0x373b48][id],[[.934+i*.098,w-.017,.143],[.963+i*.098,w,.171],[1.01+i*.098,w,.172],[1.031+i*.098,w-.018,.14]],20,.78)
   }
   for(let z of [-1,1]){
    seam(p,[-.203,1.403,z*.101],[-.132,1.34,z*.168],.048,black)
    box(p,0,1.173,z*.175,.048,.437,.018,black).rotation.z=z*.69
    seam(p,[.137,1.005,z*.163],[.188,.966,z*.098],.044,black)
   }
   round(p,.08,1.107,.193,.249,.167,.087,0x0e1420,.028).rotation.z=.14
   box(p,.083,1.128,.24,.207,.008,.012,silver).rotation.z=.14
   box(p,.018,1.1,.247,.01,.04,.007,gold)
   if(near)for(let s of [-1,1])seam(p,[s*.084,1.473,.118],[s*.061,1.241,.181],.007,0x8897ab)
 }else if(t===2){
   band(p,.961,.195,.138,.059,0x641832)
   for(let side of [-1,1]){
     for(let k=0;k<(side<0?3:6);k++)box(p,side*.094,1.423-k*.074,side*.169,.104,.076,.03,k%2?cream:0x8d1731)
     if(near)for(let k=0;k<(side<0?3:6);k++)box(p,side*.094,1.423-k*.074,side*.186,.105,.003,.004,k%2?0x8b263a:cream)
     if(near&&side>0)for(let k=-3;k<=3;k++)box(p,side*.094+k*.014,.993,side*.17,.007,.055,.012,cream)
   }
   for(let i=0;i<3;i++){
     let y=1.418+i*.038
     form(p,i===1?cream:maroon,[[y-.022,.135,.127],[y-.017,.149,.141],[y,.151,.145],[y+.017,.147,.14],[y+.022,.132,.122]],38,.97,
       (v,a)=>{v[1]+=.018*Math.sin(a+.14)+.007*Math.sin(3*a)-.017*Math.cos(a);v[2]+=.008*Math.sin(5*a)})
   }
   box(p,0,1.186,.15,.008,.42,.012,silver)
   orb(p,-.131,1.263,.147,.055,.073,.021,gold)
 }else{
   form(p,cream,[[1.11,.012,.04,.116],[1.411,.1,.044,.119],[1.447,.083,.043,.113]])
   band(p,1.437,.108,.112,.071,cream)
   for(let s of [-1,1])seam(p,[s*.134,1.37,-.106],[s*.046,1.428,-.1],.018,0x0c412c)
   for(let s of [-1,1]){
     // Shaped lapels follow the slope of the shoulder and fold over the chest.
     const verts=[
       .014,1.103,.153, .039,1.156,.163, .052,1.12,.152,
       .061,1.28,.166, .089,1.298,.175, .128,1.331,.144,
       .093,1.393,.15, .12,1.384,.151, .156,1.38,.108,
       .085,1.454,.081, .105,1.437,.085, .131,1.416,.068
     ]
     for(let v=0;v<verts.length;v+=3)verts[v]*=s
     const ix=[]
     for(let i=0;i<9;i++)if(i%3!==2)ix.push(i,i+1,i+3,i+3,i+1,i+4)
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
     g.setAttribute('uv',new T.BufferAttribute(new Float32Array(24),2))
     g.setIndex(s===1?ix:ix.reverse());g.computeVertexNormals()
     box(p,0,0,0,1,1,1,0x094632,g)
     round(p,s*.062,1.382,.154,.037,.129,.019,cream,.009).rotation.z=-s*.47
     for(let j=0;j<3;j++)orb(p,s*.045,1.006+j*.067,.146,.017,.017,.014,gold)
     seam(p,[s*.059,1.392,.179],[0,1.262,.179],.006,gold)
   }
   box(p,.145,1.286,.162,.067,.02,.01,id===1?maroon:cream)
   if(id===1){
    box(p,0,1.311,.183,.04,.236,.01,maroon)
    round(p,0,1.426,.173,.066,.039,.038,maroon,.012)
   }
   if(id===2){
     orb(p,-.161,1.326,.157,.016,.041,.009,gold).rotation.z=-.71
     for(let j=0;j<6;j++){
       const a=j*pi/3
       orb(p,-.149+.014*Math.sin(a),1.339+.014*Math.cos(a),.162,.024,.028,.021,j%2?0xc21531:0xf52b48).rotation.z=-a
     }
     orb(p,-.149,1.339,.172,.024,.024,.014,maroon)
     orb(p,-.15,1.341,.179,.01,.01,.005,gold)
   }
   box(p,0,1.22,-.145,.004,.35,.004,0x113a30)
 }
}
const maroon=0x831e37
// Split at the elbows. Both wrists follow a shared animated grip, with a
// separate two-bone solve on each side of the jacket.
function upperRig(t,id,near,base){
 const rig=group(),grip=group(),chains=[]
 const [paint,edge,trim]=factions[t].paint
 const c=looks[t-4]?.[id].jacket??[navy,[0x222633,0x474d55,0x181a20,0x303d56,0x515763][id],[maroon,0x552034,0x9c2945,0x682134,0x78293f][id],[0x06654c,0x004434,0x17705f,0x124039,0x167354][id]][t]
 const accent=[lemon,silver,cream,gold,silver,gold][t]
 const skin=[]
 const A=new T.Vector3(),B=new T.Vector3(),E=new T.Vector3(),D=new T.Vector3(),pole=new T.Vector3()
 function segment(lower,s){
   let part=group(),r=lower?.078:.092
   if(!near){
     form(part,c,[[0,r*.93,r],[.16,r,r],[.29,r*.78,r*.78]],9,.93)
     orb(part,0,0,0,r*1.82,r*1.75,r*1.85,c)
   }else if(!lower&&(t===0||t===2)){
     orb(part,s*.084,.145,0,.014,.065,.063,ink)
     orb(part,s*.09,.145,0,.006,.052,.049,t?gold:navy)
     orb(part,s*.094,.145,0,.005,.028,.027,t?maroon:cream)
   }
   batch(part);if(near)clothLighting(part)
   rig.add(part);return part
 }
 for(const s of [-1,1]){
   const wrist=new T.Vector3(s>0?.073:-.04,-.046,s>0?-.058:.157)
   
   const palm=group()
   const upper=segment(false,s),lower=segment(true,s)
   rig.add(palm);chains.push({s,wrist,palm,upper,lower})
   if(near)skin.push(tailored(rig,upper,lower,s,false,c,t,t===3||t===4?cream:ink))
   orb(palm,0,-.002,-.008,.098,.112,.111,t===4?cream:ink)
   if(near&&t===4)for(let j=0;j<5;j++)cyl(palm,0,-.035+j*.017,-.006,.105,.016,.112,j%2?0xd9cdb7:cream).rotation.x=.15
   if(near&&t===5)for(let j=0;j<3;j++)orb(palm,s*.048,.02-j*.02,-.012,.01,.016,.017,gold)
   if(near){
     for(let i=0;i<4;i++){
       const y=i*.022-.034
       orb(palm,-s*.012,y,.036,.094-.005*Math.abs(i-2),.026,.041,0x242939).rotation.y=s*.19
       orb(palm,s*.03,y,.022,.043,.026,.072,0x1c2230).rotation.y=-s*.23
       orb(palm,-s*.043,y,.019,.029,.023,.058,ink).rotation.y=s*.23
     }
     orb(palm,s*.04,.019,.002,.035,.045,.103,navy).rotation.x=.37
     orb(palm,s*.031,.04,.041,.044,.028,.034,0x2e3749)
     orb(palm,s*.046,.003,-.018,.011,.069,.063,0x2b3143)
   }
   palm.scale.setScalar(1.07);batch(palm)
 }
 round(grip,.039,.026,0,.087,.103,.579,paint,.018)
 round(grip,.039,.097,-.057,.071,.053,.117,ink,.011)
 box(grip,.039,.024,.332,.046,.045,.118,black)
 if(near){
   round(grip,.039,.021,.221,.092,.087,.161,trim,.012)
   round(grip,.039,.021,.331,.063,.062,.113,ink,.012)
   box(grip,.039,.074,.104,.073,.018,.278,ink)
   for(let j=0;j<8;j++)box(grip,.039,.087,.017+j*.03,.063,.009,.018,edge)
   for(let s of [-1,1]){
     box(grip,.044*s+.039,.034,-.022,.009,.022,.287,trim)
     for(let j=0;j<4;j++)box(grip,.047*s+.039,.015,.173+j*.032,.007,.048,.016,black).rotation.x=.29
   }
   round(grip,.039,-.085,.015,.072,.164,.084,ink,.01).rotation.x=-.12
   orb(grip,.039,.019,.385,.051,.051,.015,black)
   orb(grip,.039,.019,.39,.035,.035,.014,silver)
 }
 batch(grip);if(near)clothLighting(grip)
 rig.add(grip);base.add(rig)
 function place(part,P,Q){
   part.position.copy(P);D.subVectors(Q,P)
   part.scale.y=D.length()/.29
   part.quaternion.setFromUnitVectors(axis,D.normalize())
 }
 function elbow(upper,lower){
   D.subVectors(B,A)
   const len=D.length()
   D.normalize()
   pole.addScaledVector(D,-pole.dot(D)).normalize()
   E.copy(A).lerp(B,.5).addScaledVector(pole,Math.sqrt(Math.max(.001,.295**2-len*len*.25)))
   place(upper,A,E);place(lower,E,B)
 }
 // Only the applauding player needs a pair of open gloves.
 function openGlove(s){
   const glove=group(),cloth=t===4?cream:ink
   orb(glove,0,.019,0,.069,.123,.119,cloth)
   for(let i=0;i<4;i++){
     const h=[.079,.094,.105,.097][i],z=(i-1.5)*.025
     orb(glove,0,.054+h*.42,z,.034,h,.03,cloth).rotation.x=z*1.8
     orb(glove,s*.026,.038,z,.023,.067,.024,navy)
   }
   orb(glove,-s*.015,.047,.054,.04,.095,.043,cloth).rotation.x=.65
   batch(glove);rig.add(glove)
   return glove
 }
 const loose=new T.Vector3()
 function animate(motion,phase,turn,attack,look,kick,fall,duck,run,time,pose){
   const pass=Math.sin(phase),sway=motion*(1-attack),breath=.009*Math.sin(phase*2+id)
   grip.position.set(.028+.068*pass*sway,1.317-.115*sway+.075*attack+breath+.018*kick-.19*fall,.357-.088*sway-.055*kick)
   grip.rotation.order='YXZ'
   grip.rotation.set(.16+.28*sway-attack*(.16+look)-base.parent.rotation.x*.64-kick*.12-.51*fall,
    -base.parent.rotation.y+turn*.32-.64*sway+.13*pass*sway,.06+.25*sway-.104*pass*motion+.54*fall)
   const idle=Math.sin(2.45*time+id)*.015*(1-motion)
   grip.position.y+=idle-.108*duck-.08*run+run*.08*Math.cos(phase)
   grip.position.z-=.043*duck
   grip.rotation.y+=-.9*duck-.37*run
   grip.rotation.z+=.48*duck+run*.29
   grip.rotation.x+=run*.27-.11*duck+idle
   grip.visible=!pose?.released&&!pose?.hands
   const release=Math.max(fall,run)
   for(const chain of chains){
     const {s,wrist,palm,upper,lower}=chain
     palm.visible=!pose?.clap
     if(chain.open)chain.open.visible=!palm.visible
     if(pose?.hands){
       const hand=pose.hands[s>0?1:0]
       const glove=palm.visible?palm:(chain.open??=openGlove(s))
       A.set(s*.192,1.327,.023)
       B.copy(hand.position);pole.copy(hand.pole)
       glove.position.copy(B);glove.rotation.copy(hand.rotation)
       elbow(upper,lower)
       continue
     }
     A.set(s*.192,1.327+.021*attack+.013*s*pass*motion,.023+.024*attack-.033*s*pass*run)
     B.copy(wrist).applyQuaternion(grip.quaternion).add(grip.position)
     // Release the free arm through a run, both arms through a fall.
     if(fall&&pose){
       const side=pose.x||0
       const lower=side===s
       loose.set(side?(lower?s*.157:s*.29):s*.47,
         (pose.z===1?1.586:lower?.98:1.18)+.085*Math.sin(fall*pi),
         side?(lower?.28:.446):pose.z===1?.062:-.091)
       B.lerp(loose,fall)
     }else if(s<0&&run){
       B.lerp(loose.set(-.267,1.12+.205*pass,.11+.337*pass),run)
     }
     palm.position.copy(B);palm.quaternion.copy(grip.quaternion)
     palm.rotation.x+=s*.44*release
     pole.set(s*(.53+.19*Math.cos(phase)*motion+.89*fall),-1+.53*fall,-.45-.48*run)
     if(pose?.x===s&&fall>.7)pole.x=-s*.24
     elbow(upper,lower)
   }
 }
 return {animate,grip,skin}
}
// Grazing highlights, cloth grain and occlusion around the collar and belt.
function clothLighting(group,satin=false){
 for(let o of group.children)if(o.material?.vertexColors&&!o.material.map){
  o.material=new T.MeshPhongMaterial({vertexColors:true,shininess:satin?48:18,specular:satin?0x674573:0x1b1920})
  o.material.customProgramCacheKey=()=>satin?'monogram':'weave'
  o.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 pattern;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npattern=position;')
    shader.fragmentShader='varying vec3 pattern;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     float angle=1.-abs(dot(normalize(vViewPosition),normal));
     float thread=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     float weave=sin(123.*(pattern.y+pattern.z))*sin(103.*(pattern.y-pattern.x));
     float crease=pow(abs(sin(pattern.y*34.+2.9*sin(pattern.z*14.)+1.85*sin(pattern.x*24.))),11.);

     ${satin?`
     // The embroidered diamonds only cover the purple satin panels.
     vec2 uvGold=vec2(pattern.x+pattern.z*.44,pattern.y)*11.;
     vec2 crossThread=abs(fract(vec2(uvGold.x+uvGold.y,uvGold.x-uvGold.y))-.5);
     float line=min(crossThread.x,crossThread.y);
     float goldMask=1.-smoothstep(.006,.031+fwidth(line),line);
     if(vColor.b>vColor.g*2.&&vColor.r>.04)outgoingLight=mix(outgoingLight,vec3(.81,.45,.134),.47*goldMask);
     `:''}
     float hem=.25*exp(-abs(pattern.y-.956)*22.)+.33*exp(-abs(pattern.y-1.459)*27.);
     outgoingLight=outgoingLight*(.92+.054*thread+.029*weave-hem-.082*crease)+vec3(.031,.041,.059)*pow(angle,3.2);
     #include <opaque_fragment>`)
  }
 }
}
function upper(t,id,near){
 const p=group(),head=group()
 if(!near){
   const style=looks[t-4]?.[id]
   const c=style?.jacket??[lemon,0x161d28,maroon,0x075740][t]
   form(p,c,[[.87,.176,.119],[1.12,.19,.133],[1.36,.236,.147],[1.47,.089,.09]],8)
   band(p,1.01,.195,.141,.058,t===0?silver:ink)
   if(!t)box(p,0,1.237,0,.292,.089,.303,navy)
   if(t===2)for(let j=0;j<3;j++)band(p,1.419+j*.044,.159,.139,.045,j===1?cream:maroon)
   if(t===3)box(p,0,1.336,.14,.105,.204,.013,cream)
   orb(head,0,1.626,0,.237,.323,.258,style?style.skin:t===1?black:0xbf875f)
   orb(head,0,1.753,0,.258,.143,.296,style?style.hair:t===2?0x604a37:ink)
   if(!t)band(head,1.739,.137,.145,.026,cream)
   if(!t||t===2)orb(head,0,1.713,.125,.241,.024,.189,ink)
   if(t===1){
     orb(head,0,1.629,-.039,.304,.389,.287,ink)
     box(head,0,1.66,.129,.123,.026,.016,0x865139)
   }
   if(t===4)band(p,1.429,.171,.142,.088,cream)
   if(t===5){
     band(p,.934,.202,.15,.026,gold)
     orb(p,0,1.24,-.138,.157,.181,.027,gold)
   }
   if(t===3||t===5&&id!==1)box(head,0,1.663,.11,.173,.044,.026,black)
   if(t===2)box(p,.054,1.308,-.15,.078,.296,.037,maroon)
   if(t===3)orb(p,0,1.298,-.145,.148,.152,.015,gold)
 }else coat(p,t,id,near)
 batch(p)
 if(near){headgear(head,t,id,near);clothLighting(p,t===5)}
 batch(head)
 if(near)for(const m of head.children)if(m.material?.vertexColors){
   m.material=new T.MeshPhongMaterial({vertexColors:true,shininess:27,specular:0x252020})
 }
 const neck=group();neck.position.y=1.493;head.position.y=-1.493;neck.add(head);p.add(neck);neck.scale.set(1.134,1.055,1.104);neck.position.y=1.49;neck.position.z=.025
 const {animate:pose,grip,skin}=upperRig(t,id,near,p)
 const fabric=near?accessory(p,t,id):null
 return {p,neck,pose,fabric,grip,skin,expression:head.userData.expression,cheer:head.userData.cheer}
}
export function character(t,n){
 const a=group(),p=group(),legs=[],knees=[],feet=[],fine=[],coarse=[]
 const shade=shadow(a,0,0,1.31,1.09)
 const contact=[shadow(a,0,0,.88,.74),shadow(a,0,0,.72,.61)]
 const id=n,hi=upper(t,id,true),lo=upper(t,id,false)
 const loose=hi.grip.clone(),smudge=shadow(a,0,0,.49,.88)
 a.add(loose)
 loose.visible=smudge.visible=false
 const trousers=[navy,0x151a25,0x293d55,0x0a362c,0x354254,0x211b33][t]
 for(let s of [-1,1]){
   const leg=group(),knee=group(),shoe=group()
   leg.position.set(s*.101,.909,0);knee.position.y=-.428;shoe.position.y=-.401
   const cloth=tailored(a,leg,knee,s,true,trousers,t,t===1?0x2c3345:trousers)
   hi.skin.push(cloth);fine.push(cloth.mesh)
   if(!t)round(leg,s*.091,-.22,0,.044,.137,.143,ink,.009)
   if(t===1&&s===-1){
     seam(leg,[s*.091,-.27,.044],[s*.103,-.052,.059],.009,0x495463)
     const logo=new T.Shape();logo.moveTo(-.05,.011);logo.quadraticCurveTo(-.062,-.068,.054,.026);logo.quadraticCurveTo(-.042,-.024,-.05,.011)
     let m=new T.Mesh(new T.ShapeGeometry(logo),new T.MeshBasicMaterial({color:cream}));m.position.set(0,-.177,.121);leg.add(m)
   }
   trainer(shoe,s,t);shoe.scale.set(1.071,1.03,1.061)
   batch(leg);batch(knee);batch(shoe);clothLighting(knee);clothLighting(leg);clothLighting(shoe)
   fine.push(...leg.children,...knee.children,...shoe.children)
   coarse.push(form(leg,trousers,[[-.456,.078,.081],[-.1,.105,.111],[.035,.096,.097]],7),
    form(knee,trousers,[[-.39,.059,.067],[-.11,.081,.09], [.04,.08,.08]],7),
    box(shoe,0,-.026,.054,.142,.11,.27,t===1||t===2||t===5?cream:black))
   a.add(leg);leg.add(knee);knee.add(shoe)
   legs.push(leg);knees.push(knee);feet.push(shoe)
 }
 for(const model of [hi,lo]){model.p.position.y=-.91;p.add(model.p)}
 p.position.y=.91;a.add(p)
 const belt=orb(a,0,.896,0,.382,.196,.257,trousers)
 a.scale.set([.97,1.022,.934,1.066,.948][id],[1,.977,1.026,1.015,.965][id],[.971,1,.97,1.038,.958][id])
 function lod(distance,turn=0,motion=0,phase=0,attack=0,look=0,kick=0,fall=0,duck=0,run=0,time=0,pose=null){
   const near=distance<22
   for(const part of fine)part.visible=distance<19
   for(const part of coarse)part.visible=distance>=19
   hi.p.visible=near;lo.p.visible=!near
   const active=near?hi:lo
   active.expression?.(time,turn,look,fall)
   active.cheer?.(pose?.smile||0)
   active.fabric?.(motion,phase,turn,duck,run,time,fall)
   active.pose(motion,phase,turn,attack,look,kick,fall,duck,run,time,pose)
   if(!pose||pose.hands)loose.visible=smudge.visible=false
   else if(!pose.released){
     // Store the hand transform in character space before letting go.
     const m=new T.Matrix4()
     for(let part=active.grip;part!==a;part=part.parent){
       part.updateMatrix()
       m.premultiply(part.matrix)
     }
     m.decompose(loose.position,loose.quaternion,loose.scale)
   }
   active.neck.rotation.set((-p.rotation.x*.76-attack*look*.64+.032*motion*Math.sin(phase*2))*(1-fall)+fall*(pose?.z===-1?-.275:.065)+.13*duck,
      -p.rotation.y+turn+.135*Math.sin(time*3+id)*(1-attack)*duck+.43*fall*(pose?.side||1),
      -p.rotation.z*.64*(1-fall)-.126*attack-.112*fall-.44*fall*(pose?.x||0))
   if(pose?.hands){
     active.neck.rotation.x+=pose.nod
     active.neck.rotation.z+=pose.tilt
   }
   belt.position.copy(p.position);belt.position.y-=.009;belt.rotation.copy(p.rotation);belt.rotation.y*=.55
 }
 lod(4)
 const shadowPose=actorShadow(a)
 function project(...args){
   if(hi.p.visible)for(const panel of hi.skin)panel.update()
   shadowPose(...args)
 }
 return {a,p,legs,knees,feet,lod,shade,contact,loose,smudge,project,height:(t===2?1.855:1.876)*a.scale.y}
}
