import {visibleLook,isStaged,tone} from './clothes.js'
import {fitBody,fitHat,ownHat,armPatch,HIGHVIS} from './outfits.js'
import {cutFor,outer,lows,covering,fittedCap,raisedHood} from './fleece.js'
import {portrait,wearsShades} from './portraits.js'
import {hairstyle,spikes} from './hair.js'
import {eyewear} from './eyewear.js'
import {tailored,trainer,tattooedNeck} from './tailoring.js'
import {actorShadow} from './light.js'
import {accessory,waist,trouserTrim} from './wardrobe.js'
import * as T from 'three'
import {box,round,cyl,sign,group,pi,shadow} from './world.js'
import {stitchMeshes as batch,weave} from './textiles.js'
import {factions} from './factions.js'
import {gunPaint} from './steel.js'
import {carrier} from './carried-guns.js'
import {handset} from './cycle-kit.js'
const ink=0x111721,black=0x060910,navy=0x212c3e,silver=0xb7c6ca,lemon=0xd9f228,gold=0xe5b459,cream=0xfff1d8
const detailSphere=new T.SphereGeometry(.5,9,6)
const sphere=new T.SphereGeometry(.5,18,12)
const distantSphere=new T.SphereGeometry(.5,8,6)
function orb(p,x,y,z,w,h,d,c){
 return box(p,x,y,z,w,h,d,c,Math.max(w,h,d)<.114?detailSphere:sphere)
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
// Clothing and complexion palettes indexed by crew, then member.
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
  ],[ // E Block
    {skin:0xe3a681,shadow:0x99543d,hair:0x231d1a,glint:0x50423e,jacket:0x1d52a9},
    {skin:0xd69372,shadow:0x894731,hair:0x493831,glint:0x806d5f,jacket:0x193e75},
    {skin:0xf0bc96,shadow:0xb0664b,hair:0x956438,glint:0xd6a767,jacket:0x285eb6},
    {skin:0xcd8967,shadow:0x85402d,hair:0x161719,glint:0x36383d,jacket:0x203968},
    {skin:0xe7ac8a,shadow:0x9f5d48,hair:0x514f51,glint:0xb2b0aa,jacket:0x244e87}
  ],[ // The Turks
    {skin:0xca8556,shadow:0x813e23,hair:0x181110,glint:0x493024,jacket:0x79222a},
    {skin:0xad633d,shadow:0x672d1a,hair:0x2a1a13,glint:0x5a3828,jacket:0x54141d},
    {skin:0xdea070,shadow:0x995135,hair:0x160f11,glint:0x39292a,jacket:0x8b3431},
    {skin:0xd48e65,shadow:0x883f27,hair:0x241715,glint:0x533026,jacket:0x691729},
    {skin:0xb9754c,shadow:0x723a23,hair:0x342c2a,glint:0x9b9187,jacket:0x662126}
  ],[ // Tech Bros
    {skin:0xe5af8e,shadow:0xa15940,hair:0x593223,glint:0x955838,jacket:0x184f43,shirt:0xc9e4f7},
    {skin:0x884b31,shadow:0x512717,hair:0x15131a,glint:0x44322e,jacket:0x1b6653,shirt:0xf6f5ed},
    {skin:0xefbc91,shadow:0xab6145,hair:0xb66c30,glint:0xffca75,jacket:0x173e3a,shirt:0xb1d7fa},
    {skin:0xc78455,shadow:0x894232,hair:0x211c1b,glint:0x5e3831,jacket:0x2c6b54,shirt:0xe3fcfc},
    {skin:0xb67756,shadow:0x763627,hair:0x402a28,glint:0x987665,jacket:0x19534f,shirt:0xc4cde4}
  ],[ // Punks
    {skin:0xefb193,shadow:0x994734,hair:0x241921,glint:0x513643,jacket:0x171622},
    {skin:0xa25b43,shadow:0x65291d,hair:0x16141d,glint:0x334559,jacket:0x1f2331},
    {skin:0xefad75,shadow:0xb95c37,hair:0x4a2e21,glint:0x9a4a34,jacket:0x301f2a},
    {skin:0x844227,shadow:0x4c241c,hair:0x191617,glint:0x514029,jacket:0x1c1a1e},
    {skin:0xcc7c58,shadow:0x843828,hair:0x281931,glint:0x4e385d,jacket:0x241d29}
  ]
]
const complexions=[[0,1,0,2,1],[1,0,1,2,0],[2,2,2,0,2],[3,3,3,3,3],[0,2,0,2,0],[1,1,3,1,3],[0,2,0,2,0],[3,1,2,3,1],[0,1,0,3,1],[0,1,0,1,3]]
function crewAccessories(h,t,id){
 if(t===4&&(id===1||id===4)){
   // Ribbed watch cap with a turned-up band.
   orb(h,0,1.778,-.01,.265,.192,.302,0x103545)
   band(h,1.746,.135,.151,.064,0x1b5360,-.005)
   for(let j=0;j<40;j++){
     const a=j*pi/20
     orb(h,.134*Math.sin(a),1.746,.15*Math.cos(a)-.005,.007,.054,.008,0x397681)
   }
   round(h,0,1.745,.147,.057,.038,.006,cream,.002)
   box(h,0,1.745,.151,.039,.016,.004,navy)
 }
 if(t===5)for(const s of [-1,1]){
   orb(h,s*.123,1.594,.012,.02,.02,.02,gold)
   box(h,s*.127,1.594,.016,1,1,1,0xeeffff,new T.OctahedronGeometry(.01))
 }
 if(t===6&&id===2)orb(h,-.122,1.595,.014,.014,.014,.014,silver)
 if(t===7&&id===2)box(h,.124,1.587,.01,1,1,1,gold,new T.TorusGeometry(.011,.0026,5,12)).rotation.y=.88
 if(t===9){
   for(const s of [-1,1]){
     for(let j=0;j<(id===0?3:1+id%3);j++){
       box(h,s*(.115+j*.006),1.581+.013*j,.003-j*.003,1,1,1,silver,new T.TorusGeometry(.012-.002*j,.0025,6,16)).rotation.y=.72*s
     }
     if(id%2===0)orb(h,.062+.002*s,1.676+.008*s,.1035-.001*s,.007,.007,.007,0xe9f5ff)
   }
   if(id%2===0)seam(h,[.06,1.668,.1045],[.064,1.684,.1025],.003,silver)
   else box(h,0,1.592,.137,1,1,1,silver,new T.TorusGeometry(.009,.0022,6,16))
 }
}
export function headgear(h,t,id,near=true,wear=null){
 const fit=wear?.[13]||0
 const style=looks[t-4]?.[id]
 const face=complexions[t][id]
 const hair=style?style.hair:t===3&&id===1?0x595854:t===3&&id===3?0x58372b:[0x403022,0x191716,0x796b59,0x14151a][face]
 const custom=t===1&&wear&&(wear[0]||wear[2]||wear[6]||fit)
 const hooded=custom&&!fit&&!wear[6]&&[0,3,4].includes(wear[0])
 const open=custom&&wear[2]!==3
 if(portrait(h,t,id,face,hair,style,!!open,!wear||wear[2]<2))eyewear(h,t,id)
 if(custom){
   if(!hooded&&!wear[6]&&wear[2]<2)hairstyle(h,t,id,hair)
   covering(h,wear,near,[0xeeb293,0xa76a4e,0xdda782,0xe6ac86][face])
   if(!hooded)return
 }
 if(t!==1)hairstyle(h,t,id,hair,style?.glint,style?.skin)
 if(style)return crewAccessories(h,t,id)
 if(t===0){
   if(ownHat(fit)){fitHat(h,fit,near,!wearsShades(t,id));return}
   if(id===2&&fit!==HIGHVIS)return
   const tall=id===1||id===4
   // The chequered band follows the crown all the way around the temples.
   form(h,navy,[[1.714,.122,.138],[1.742,.129,.145],[1.754,.143,.157,.004],
     [1.781,.151,.165,.004],[1.79,.148,.162,.004],[tall?1.833:1.804,.122,.137],
     [tall?1.86:1.812,.064,.07],[tall?1.865:1.815,0,0]],40,.99)
   form(h,ink,[[1.701,.119,.135],[1.707,.127,.144],[1.742,.13,.146],[1.746,.132,.149]],48,1)
   form(h,0x394158,[[1.779,.152,.166,.004],[1.782,.152,.166,.004]],48,1)
   for(let j=0;j<32;j++)for(let k=0;k<2;k++){
     if((j+k)%2)continue
     const u=j*pi/16
     box(h,.13*Math.sin(u),1.718+.014*k,.146*Math.cos(u),.026,.014,.003,cream).rotation.y=u
   }
   orb(h,0,1.705,.122,.247,.017,.186,black).rotation.x=.135
   orb(h,0,1.708,.126,.232,.016,.181,navy).rotation.x=.125
   // The badge sits proud of both crown shapes.
   orb(h,0,1.765,.166,.052,.057,.016,silver)
   orb(h,0,1.765,.173,.035,.037,.006,navy)
   for(let j=0;j<8;j++){
     const a=j*pi/4,x=Math.sin(a),y=Math.cos(a)
     seam(h,[x*.011,1.765+y*.013,.176],[x*.021,1.765+y*.024,.174],.0029,cream)
   }
   orb(h,0,1.765,.177,.014,.017,.006,gold)
   for(let i=-2;i<=2;i++){
     const top=1.797+(i%2)*.003
     seam(h,[i*.005,1.784,.172],[i*.008,top,.172],.0038,gold)
     orb(h,i*.008,top,.172,.005,.005,.004,gold)
   }
   for(let s of [-1,1])orb(h,s*.109,1.702,.077,.017,.017,.015,gold)
 }else if(t===1){
   raisedHood(h,wear,near,[ink,0x474d55,0x181a20,0x303d56,0x515763][id])
   if(!custom){
     covering(h,[0,0,0],near)
     if(id===1||id===3)fittedCap(h,near,0x252d39,true)
     if(id===2)for(const s of [-1,1]){
       orb(h,.153*s,1.645,0,.046,.123,.126,0x303946)
       orb(h,.169*s,1.645,0,.025,.085,.091,gold)
     }
   }
 }else if(t===2){
   const tweed=[0x725744,0x292a2b,0x9e7451,0x495049,0x6e3c31][id]
   orb(h,0,1.717,.116,.235,.016,.185,0x382d25).rotation.x=.102
   const cap=orb(h,0,1.754,.014,.288,.136,.349,tweed);cap.rotation.x=.198
   if(near){
     cap.material=new T.MeshPhongMaterial({map:weave(),color:tweed,shininess:5,specular:0x17191b})
     cap.material.color.multiplyScalar(1.23)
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
   for(let s of [-1,1])orb(h,s*.117,1.598,.002,.012,.012,.012,gold)
 }
}
function trackTop(p,id){
 const facing=[0x102b55,0x0d2242,0x173977,0x0f1c34,0x112a53][id],ice=0xeff7ff
 // Ribbed stand collar and the folded shoulder yoke.
 form(p,facing,[[1.357,.243,.146],[1.392,.234,.139],[1.424,.193,.123],[1.462,.125,.106],
   [1.489,.117,.106],[1.504,.12,.11],[1.508,.107,.1],[1.502,.084,.08]],32,.89,
   (v,a,k)=>{if(!k)v[1]+=.036*Math.abs(Math.sin(a))-.012})
 for(const y of [1.474,1.49])band(p,y,.121,.11,.007,ice)
 const zip=[[.953,.148],[1.09,.148],[1.27,.153],[1.36,.151],[1.417,.132],[1.466,.111],[1.505,.11]]
 for(let j=1;j<zip.length;j++){
   const [y,z]=zip[j-1],[u,v]=zip[j]
   seam(p,[0,y,z],[0,u,v],.019,facing)
   seam(p,[0,y,z+.009],[0,u,v+.009],.005,silver)
 }
 const slider=id%2?1.397:1.455,depth=id%2?.154:.13
 round(p,0,slider,depth,.017,.024,.012,silver,.004)
 box(p,0,slider-.019,depth+.01,.014,.034,.005,ice).rotation.x=-.38
 for(const s of [-1,1]){
   for(const z of [-.021,.021])seam(p,[s*.105,1.458,z],[s*.225,1.404,z],.016,ice)
   seam(p,[0,1.344,-.146],[s*.11,1.352,-.139],.009,ice)
   seam(p,[s*.11,1.352,-.139],[s*.207,1.374,-.093],.009,ice)
   seam(p,[s*.084,.982,.132],[s*.165,1.108,.093],.022,facing)
   seam(p,[s*.084,.982,.144],[s*.165,1.108,.104],.005,silver)
   box(p,s*.166,1.087,.112,.01,.039,.007,silver).rotation.x=-.32
 }
}
// Fold lapels out over the chest. Reverse the winding on the left.
function panel(p,s,c,points){
 const geo=new T.BufferGeometry(),ix=[]
 geo.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([x,y,z])=>[x*s,y,z]),3))
 for(let j=2;j<points.length;j++)ix.push(0,s>0?j-1:j,s>0?j:j-1)
 geo.setIndex(ix);geo.computeVertexNormals()
 box(p,0,0,0,1,1,1,c,geo)
}
function gilet(p,{jacket,shirt}){
 const binding=0x0d302c
 // The stitched channels pinch between the padded sections around the back too.
 const rings=[]
 const edges=[[.953,.198,.145],[1.024,.197,.143],[1.102,.196,.144],[1.181,.207,.147],
              [1.26,.225,.149],[1.339,.241,.149],[1.403,.21,.13]]
 for(let j=1;j<edges.length;j++){
   const [y,w,d]=edges[j-1],[v,r,f]=edges[j]
   for(const k of [0,.16,.5,.84]){
     const puff=.012*Math.sin(pi*k)**.59
     rings.push([y+(v-y)*k,w+(r-w)*k+puff,d+(f-d)*k+puff])
   }
 }
 rings.push(edges.at(-1),[1.44,.16,.119],[1.469,.103,.1])
 form(p,jacket,rings,34,.865,(v,a)=>{v[1]+=.006*Math.sin(a*2+1.4*v[1])})
 form(p,shirt,[[1.245,.003,.01,.152],[1.371,.057,.028,.143],[1.428,.08,.033,.12],[1.483,.091,.092]],22,.72)
 band(p,1.473,.093,.094,.033,shirt)
 seam(p,[0,.956,.157],[0,1.255,.166],.023,binding)
 seam(p,[0,.956,.168],[0,1.25,.177],.006,silver)
 seam(p,[0,1.261,.165],[0,1.392,.171],.009,0xa6bfd2)
 for(const y of [1.289,1.353])orb(p,0,y,.176,.011,.011,.006,0xffffff)
 for(const s of [-1,1]){
   panel(p,s,shirt,[[.086,1.342,.17],[.104,1.443,.122],[.077,1.49,.072],[.016,1.399,.165]])
   orb(p,.081*s,1.358,.172,.009,.009,.005,cream)
   seam(p,[0,1.247,.166],[s*.066,1.38,.159],.014,binding)
   seam(p,[s*.066,1.38,.159],[s*.111,1.461,.082],.014,binding)
   seam(p,[s*.085,1.022,.149],[s*.159,1.131,.114],.016,binding)
   seam(p,[s*.085,1.022,.156],[s*.159,1.131,.121],.004,silver)
 }
}
function punkJacket(p){
 const pink=0xe61b70,leather=0x322e3e
 form(p,black,[[.953,.065,.016,.143],[1.266,.099,.022,.136],[1.39,.107,.023,.129],[1.431,.109,.081,.036]],22,.73)
 const spike=new T.ConeGeometry(.01,.027,6)
 for(const s of [-1,1]){
   panel(p,s,leather,[[.041,1.032,.163],[.152,1.306,.145],[.085,1.413,.145],[.052,1.259,.164]])
   panel(p,s,leather,[[.151,1.336,.138],[.128,1.444,.102],[.074,1.473,.074],[.073,1.376,.156]])
   seam(p,[s*.041,1.032,.166],[s*.152,1.306,.148],.007,pink)
   seam(p,[s*.073,1.376,.16],[s*.151,1.336,.142],.009,pink)
   orb(p,s*.128,1.295,.154,.019,.019,.009,silver)
   orb(p,s*.134,1.364,.14,.015,.015,.009,silver)
   seam(p,[s*.086,1.013,.142],[s*.153,1.07,.114],.009,silver)
   const strap=round(p,s*.171,1.419,0,.115,.024,.126,leather,.011)
   strap.rotation.z=-s*.41
   for(let k=-1;k<=1;k++)for(const z of [-.034,.008,.05]){
     const x=s*(.17+k*.036),y=1.445-k*.016
     box(p,x,y,z,1,1,1,silver,spike).rotation.z=-s*.41
   }
   seam(p,[0,1.353,-.148],[s*.184,1.386,-.1],.009,pink)
 }
}
function leatherJacket(p,id,skin){
 const lining=[0x45131b,0x301017,0x56211c,0x360f1a,0x421617][id]
 const shirt=[cream,0xf4e1bd,0xfff6e9,0xffecd3,0xe7d8c5][id]
 form(p,shirt,[[.951,.029,.019,.128],[1.096,.046,.025,.127],[1.283,.072,.034,.12],
    [1.368,.083,.039,.113],[1.424,.083,.034,.099],[1.482,.087,.087]],24,.62)
 form(p,skin,[[1.283,.001,.009,.15],[1.38,.044,.017,.139],[1.422,.059,.021,.119],
    [1.471,.069,.035,.063],[1.501,.071,.072,.005]],22,.75)
 seam(p,[0,.961,.149],[0,1.278,.155],.009,0xdcc3a6)
 for(const y of [1.012,1.087,1.162,1.237])orb(p,0,y,.159,.012,.012,.007,cream)
 for(const s of [-1,1]){
   panel(p,s,lining,[[.029,.956,.147],[.126,1.216,.146],[.163,1.347,.122],[.073,1.42,.14],[.048,1.16,.153]])
   panel(p,s,lining,[[.099,1.31,.163],[.155,1.414,.103],[.102,1.47,.064],[.063,1.423,.144]])
   panel(p,s,shirt,[[.094,1.314,.17],[.084,1.449,.116],[.073,1.48,.076],[.037,1.369,.16]])
   seam(p,[s*.029,.956,.149],[s*.124,1.217,.15],.004,0xba7156)
   seam(p,[s*.124,1.217,.15],[s*.161,1.346,.127],.004,0xba7156)
   orb(p,s*.123,1.378,.139,.017,.017,.012,gold)
   seam(p,[s*.079,1.025,.134],[s*.169,1.076,.085],.021,lining)
   seam(p,[s*.08,1.026,.144],[s*.169,1.077,.095],.005,gold)
   seam(p,[0,1.331,-.148],[s*.118,1.346,-.137],.007,lining)
   seam(p,[s*.118,1.346,-.137],[s*.201,1.387,-.097],.007,lining)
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
 const rings=[[.897,.184,.115],[.916,.193,.124],[.96,.188,.131],[.973,.194,.135],[.99,.194,.134],
  [1.012,.19,.132],[1.027,.184,.129],[1.044,.194,.137],[1.064,.194,.138],[1.087,.187,.135],
  [1.12,.192,.138],[1.15,.195,.14],[1.182,.205,.143],[1.235,.214,chest],[1.28,.229,chest],
  [1.326,.237,chest],[1.36,.239,chest-.005],[1.388,.229,.132],[1.422,.183,.116],[1.47,.084,.083]]
 // Fuller over the shoulder blades, with varying gathers at the waist.
 // Keep the jacket fronts under their lapels, straps and insignia.
 form(p,jacket,rings,44,.886,(v,a,k,x,z)=>{
   const y=v[1],gather=1-T.MathUtils.smoothstep(y,1.04,1.28)
   const tension=.37+.63*x*x
   const pleat=Math.sin(11*a+3*y+.6*Math.sin(19*y+id))+.58*Math.sin(15*a+8*y+id)
   const roll=Math.sin(83*y+2.2*Math.sin(4*a+11*y)+id)*Math.cos(3*a-4*y)
   const crease=tension*((.016+.019*gather)*pleat+.054*gather*roll)
   v[0]*=1+crease;v[2]*=1+crease
   v[1]+=.009*Math.sin(2*a+7*y)+.009*gather*roll-.008*z*z
 })
 form(p,[ink,ink,0x61182a,0x094633,0x122f3d,0x311641,0x112448,0x2d1318,0x264663,0x241828][t],[[.866,.193,.134],[.877,.202,.143],[.912,.203,.144],[.948,.201,.143],[.962,.194,.139]],28,.91,(v,a)=>{v[1]+=.009*Math.sin(2*a+.5)})
 const tan=neckTone(t,id)
 form(p,t===9?tattooedNeck(tan):tan,[[1.394,.129,.095,-.001],[1.43,.102,.087,-.005],[1.481,.078,.075,-.007],[1.53,.076,.082,.003],[1.585,.089,.089,.007]],28,.95)
 if(t===6)return trackTop(p,id)
 if(t===7)return leatherJacket(p,id,tan)
 if(t===8)return gilet(p,style)
 if(t===9)return punkJacket(p)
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
function upperRig(t,id,near,base,cut){
 const rig=group(),grip=group(),chains=[]
 const [paint,edge,trim]=gunPaint
 const style=looks[t-4]?.[id]
 const c=cut?cut.yoke:t===9?style.skin:style?.shirt??style?.jacket??[navy,[0x222633,0x474d55,0x181a20,0x303d56,0x515763][id],[maroon,0x552034,0x9c2945,0x682134,0x78293f][id],[0x06654c,0x004434,0x17705f,0x124039,0x167354][id]][t]
 const accent=[lemon,silver,cream,gold,silver,gold,0xeff7ff,0xb3764a,0xf1f6ff,ink][t]
 const skin=[]
 const A=new T.Vector3(),B=new T.Vector3(),E=new T.Vector3(),D=new T.Vector3(),pole=new T.Vector3()
 function segment(lower,s){
   let part=group(),r=(lower?.078:.092)*(cut?.volume??(t===9?.91:1))
   const sleeve=lower&&cut?cut.cuff:c
   if(!near){
     form(part,sleeve,[[0,r*.93,r],[.16,r,r],[.29,r*.78,r*.78]],9,.93)
     box(part,0,0,0,r*1.82,r*1.75,r*1.85,sleeve,distantSphere)
     if(lower||t===0||t===2)band(part,lower?.264:.127,lower?.066:r,lower?.066:r,lower?.023:.026,cut?.hem??accent)
     if(t===6)for(const z of [-.019,.019])box(part,s*r*.91,.137,z,.016,.272,.018,accent).rotation.z=s*.045
     if(t===9)band(part,.159,r*1.015,r*1.015,lower?.022:.052,0x3c2c39)
   }else if(lower&&t===8&&s<0){
     band(part,.22,.065,.065,.043,ink)
     round(part,-.064,.22,0,.014,.059,.054,silver,.006)
     round(part,-.071,.22,0,.005,.052,.047,black,.002)
     for(const [r,c] of [[.017,0x67f7aa],[.011,0x46b3ef]]){
       box(part,-.074,.22,0,1,1,1,c,new T.TorusGeometry(r,.002,5,16,pi*1.62)).rotation.y=-pi/2
     }
   }else if(lower&&t===9){
     band(part,.217,.062,.063,.058,ink)
     for(let i=0;i<12;i++){
       const a=pi*i/6
       box(part,Math.sin(a)*.062,.217,Math.cos(a)*.064,.013,.014,.01,silver).rotation.y=a
     }
   }else if(!lower&&(t===0||t===2)){
     orb(part,s*.084,.145,0,.014,.065,.063,ink)
     orb(part,s*.09,.145,0,.006,.052,.049,t?gold:navy)
     orb(part,s*.094,.145,0,.005,.028,.027,t?maroon:cream)
   }
   if(near&&!lower)armPatch(part,s,cut)
   batch(part);if(near)clothLighting(part)
   rig.add(part);return part
 }
 for(const s of [-1,1]){
   const wrist=new T.Vector3(s>0?.073:-.04,-.046,s>0?-.058:.157)
   
   const palm=group()
   const upper=segment(false,s),lower=segment(true,s)
   rig.add(palm);chains.push({s,wrist,palm,upper,lower})
   if(near)skin.push(tailored(rig,upper,lower,s,false,c,t,cut?cut.hem:t===3||t===4?cream:t===7?0x36141c:t===8?0xf5f9ff:ink,cut))
   box(palm,0,-.002,-.008,.098,.112,.111,t===4?cream:ink,near?sphere:distantSphere)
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
   if(near){
     const patch=[0x2b3c53,0x333e52,0x582337,0x114639,0xd6ac76,0x59245e,0x1b407a,0x501525,0x21443c,0x741a3d][t]
     round(palm,s*.047,0,-.012,.013,.07,.066,patch,.006)
     for(let j=0;j<4;j++){
       const y=.022*j-.033
       orb(palm,s*.047,y,.026,.021,.019,.037,t===4?cream:0x303844).rotation.y=-s*.33
       box(palm,s*.054,y,-.02,.002,.003,.028,t===4?ink:0x788292)
     }
     box(palm,s*.055,.001,-.035,.003,.044,.009,t===5||t===3||t===7?gold:silver)
     if(s<0&&t<8){
       orb(palm,s*.048,-.004,-.019,.021,.048,.048,t===5||t===7?gold:t===6?silver:0x5e7184)
       orb(palm,s*.058,-.004,-.019,.009,.038,.038,black)
       for(let j=0;j<2;j++)box(palm,s*.063,.001,-.019,.003,.018,.003,cream).rotation.x=.55-j*1.76
     }
   }
   palm.scale.setScalar(1.035);batch(palm);if(near)clothLighting(palm)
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
 const loose=new T.Vector3(),braceTurn=new T.Euler(),braceGrip=new T.Quaternion()
 function animate(motion,phase,turn,attack,look,kick,fall,duck,run,time,pose,carry,prone){
   const pass=-Math.sin(phase-.18),sway=motion*(1-attack),breath=.009*Math.sin(phase*2+id)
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
   // A carrier uses the free hand to pin the sling at the chest.
   // The second hand stays on the prop as the loaded shoulder rolls.
   const brace=carry*(1-attack*.87)*(1-fall)*(1-prone)
   grip.position.x+=brace*(.092-.029*pass*motion)
   grip.position.y-=brace*(.052+.038*pass*motion)
   grip.rotation.z+=brace*(.16+.085*pass*motion)
   // Extend along the spine, bringing the grip around the right cheek.
   // The elbows take turns carrying the weight as the opposite knee draws up.
   const pull=pass*T.MathUtils.smoothstep(motion,0,.23)
   if(prone){
     const reach=T.MathUtils.smoothstep(prone,0,.84)
     grip.position.lerp(loose.set(.124+.021*pull,1.615-.042*kick+.032*pull,.065-.014*kick+idle*.22),reach)
     braceTurn.set(-1.375-.31*attack*look-.116*kick,-.034+.03*pull,.071+.085*pull,'YXZ')
     grip.quaternion.slerp(braceGrip.setFromEuler(braceTurn),reach)
   }
   grip.visible=!pose?.released&&!pose?.hands
   const release=Math.max(fall,run)
   for(const chain of chains){
     const {s,wrist,palm,upper,lower}=chain
     palm.visible=!pose?.clap
     if(chain.open)chain.open.visible=!palm.visible
     if(chain.mobile)chain.mobile.visible=false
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
       const braceOut=pose.catch||0,tuck=pose.curl||0,rest=pose.settle||0
       loose.x+=s*(braceOut*(lower?.025:.104)-tuck*.094+rest*.028)
       loose.y+=tuck*.126+braceOut*(s>0?.107:.04)-rest*(s<0?.089:.057)
       loose.z+=braceOut*(pose.z===1?-.11:.127)+tuck*.077-rest*.026
       B.lerp(loose,fall)
     }else if(s<0&&run){
       B.lerp(loose.set(-.254+.054*pass,1.107+.196*pass+.061*pass*pass,.119+.348*pass),run)
     }
     if(brace&&s<0)B.lerp(loose.set(-.033,1.296,.221+.009*pass*motion),brace)
     palm.position.copy(B);palm.quaternion.copy(grip.quaternion)
     palm.rotation.x+=s*.44*release
     if(fall&&pose)palm.rotation.z+=s*fall*(.57*(pose.catch||0)-.41*(pose.settle||0))
     if(brace&&s<0){
       palm.rotation.x+=(.66-palm.rotation.x)*brace
       palm.rotation.y+=(-.14-palm.rotation.y)*brace
       palm.rotation.z+=(.82-palm.rotation.z)*brace
     }
     pole.set(s*(.53+.19*Math.cos(phase)*motion+.89*fall),-1+.53*fall,-.45-.48*run)
     // The free hand lifts a mobile to the ear. The other keeps the weapon.
     if(s<0){
       const talk=pose?.phone||0
       if(chain.mobile)chain.mobile.visible=talk>.05
       if(talk){
         if(!chain.mobile){chain.mobile=handset();chain.mobile.scale.setScalar(1.15);rig.add(chain.mobile)}
         B.lerp(loose.set(-.15,1.56,.075),talk)
         palm.position.copy(B)
         palm.rotation.x+=(-.5-palm.rotation.x)*talk;palm.rotation.y+=(.5-palm.rotation.y)*talk;palm.rotation.z+=(.2-palm.rotation.z)*talk
         pole.lerp(loose.set(-1.1,-.75,.15),talk)
         chain.mobile.position.copy(B).add(loose.set(.022,.052,-.004))
         chain.mobile.rotation.set(-.32,1.42,.1)
       }
     }
     if(prone)pole.lerp(loose.set(s*(1.07+s*.25*pull),-.38,.48-s*.15*pull),prone*(1-fall))
     if(pose?.x===s&&fall>.7)pole.x=-s*.24
     elbow(upper,lower)
   }
 }
 return {animate,grip,skin}
}
// Grazing highlights, cloth grain and occlusion around the collar and belt.
function clothLighting(group,t,id){
 const satin=t===5,leather=t===7||t===9
 for(let o of group.children)if(o.material?.vertexColors&&!o.material.map){
  o.material=new T.MeshPhongMaterial({vertexColors:true,shininess:satin?48:leather?34:18,specular:satin?0x674573:leather?0x674139:0x1b1920})
  o.material.customProgramCacheKey=()=>satin?'monogram':leather?'open-collar':'weave'
  o.material.onBeforeCompile=shader=>{
    shader.uniforms.woven={value:weave(leather)}
    // The exposed throat and jacket share a draw call. Exclude the entire
    // skin panel from the material grain and folds, down to the open collar.
    if(leather){
      shader.uniforms.skinTone={value:new T.Color(neckTone(t,id))}
      shader.fragmentShader='uniform vec3 skinTone;\n'+shader.fragmentShader
    }
    shader.vertexShader='varying vec3 pattern;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npattern=position;')
    shader.fragmentShader='uniform sampler2D woven; varying vec3 pattern;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     float angle=max(0.,1.-abs(dot(normalize(vViewPosition),normal)));
     vec2 warp=vec2(pattern.x+.63*pattern.z,pattern.y-.48*pattern.z);
     float thread=texture2D(woven,warp*9.45).r;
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
     float neck=${leather?'1.-step(.001,distance(vColor.rgb,skinTone))':'step(1.446,pattern.y)*(1.-smoothstep(.088,.096,length(pattern.xz)))'};
     float cloth=.355+.788*thread-hem-.094*crease;
     outgoingLight=outgoingLight*mix(cloth,.81-.14*smoothstep(1.472,1.532,pattern.y),neck)+vec3(.041,.047,.059)*pow(angle,3.2);
     #include <opaque_fragment>`)
  }
 }
}
function neckTone(t,id){
 if(t===1)return black
 return looks[t-4]?.[id].skin??[0xeeb293,0xa76a4e,0xdda782,0xe6ac86][complexions[t][id]]
}
function upper(t,id,near,profile,wear){
 const cut=cutFor(wear),fit=cut?.fit,custom=t===1&&wear&&(wear[0]||wear[2]||wear[6]||fit)
 const throat=t===1&&custom&&wear[2]<2?[0xeeb293,0xa76a4e,0xdda782,0xe6ac86][complexions[t][id]]:neckTone(t,id)
 const p=group(),head=group()
 if(!near){
   const style=looks[t-4]?.[id]
   const orb=(p,x,y,z,w,h,d,c)=>box(p,x,y,z,w,h,d,c,distantSphere)
   const c=style?.jacket??[lemon,0x161d28,maroon,0x075740][t]
   if(fit)fitBody(p,cut,false)
   else if(cut)outer(p,cut,false)
   else form(p,c,[[.879,.208,.151],[1.12,.19,.133],[1.36,.236,.147],[1.47,.089,.09]],10)
   form(p,throat,[[1.42,.094,.092],[1.553,.082,.09]],10)
   if(fit){
     profile(head)
     if(ownHat(fit))fitHat(head,fit,false)
   }
   if(!cut)band(p,1.01,.212,.155,.058,t===0?silver:ink)
   if(!t&&!fit)box(p,0,1.237,0,.292,.089,.303,navy)
   if(t===2)for(let j=0;j<3;j++)band(p,1.419+j*.044,.159,.139,.045,j===1?cream:maroon)
   if(t===3)box(p,0,1.336,.14,.105,.204,.013,cream)
   if(t===6&&!fit){
     band(p,1.454,.123,.113,.097,0x102b55)
     band(p,1.486,.125,.115,.011,0xeff7ff)
     box(p,0,1.211,.147,.012,.378,.013,silver)
     for(const s of [-1,1])box(p,s*.115,1.34,-.127,.22,.017,.025,0xeff7ff).rotation.y=-s*.2
   }
   if(t===7&&!fit){
     form(p,cream,[[.977,.027,.012,.143],[1.353,.077,.019,.138],[1.442,.083,.045,.073]],8)
     for(const s of [-1,1])box(p,s*.064,1.39,.145,.033,.128,.018,cream).rotation.z=s*.32
     orb(p,0,1.278,.162,.048,.048,.016,gold)
   }
   if(t===8){
     form(p,style.shirt,[[1.235,.006,.008,.147],[1.393,.083,.019,.127],[1.474,.091,.095]],10)
     box(p,0,1.116,.147,.009,.272,.013,silver)
     for(const y of [1.113,1.215,1.318])band(p,y,.196+(y-1.11)*.198,.147,.01,0x103933)
   }
   if(t===9){
     box(p,0,1.176,.147,.11,.402,.012,0xa11d3a)
     for(const s of [-1,1])box(p,s*.096,1.21,.146,.017,.319,.015,0xe61b70).rotation.z=-s*.32
     orb(p,0,1.246,-.146,.14,.184,.025,0xe61b70)
     spikes(head,id,true)
   }
   const shades=wearsShades(t,id)
   const hair=style?.hair??(t===2?0x604a37:!t&&id===2?0x403022:ink)
   if((t!==1||custom)&&!fit)profile(head)
   if(custom)covering(head,wear,false)
   if(!custom||wear[2]<2&&!wear[6])form(head,t===9?new T.Color(hair).lerp(new T.Color(style.skin),.52).getHex():hair,[[1.651,.112,.127,-.006],[1.744,.126,.135,-.004],[1.808,.083,.1],[1.83,0,0]],12,.92,
     (v,a,k)=>{if(!k)v[1]+=.074*Math.cos(a)})
   if(!t&&!ownHat(fit)&&(id!==2||fit))band(head,1.739,.137,.145,.026,cream)
   if(!t&&!ownHat(fit)&&(id!==2||fit)||t===2)orb(head,0,1.713,.125,.241,.024,.189,ink)
   if(custom&&!fit&&!wear[6]&&[0,3,4].includes(wear[0])){
     raisedHood(head,wear,false,ink)
   }else if(t===1&&!custom){
     form(head,ink,[[1.427,.153,.149,-.028],[1.685,.157,.177,-.011],[1.802,.112,.139],[1.829,0,0]],12)
     box(head,0,1.66,.158,.128,.026,.012,0x865139)
   }
   if(t===4)band(p,1.429,.171,.142,.088,cream)
   if(t===5&&!fit){
     band(p,.934,.214,.157,.026,gold)
     orb(p,0,1.24,-.138,.157,.181,.027,gold)
   }
   if(shades)for(const s of [-1,1])box(head,s*.047,1.65,.122,.081,.043,.017,black).rotation.y=s*.21
   if(t===8&&(id===0||id===3))for(const s of [-1,1]){
     box(head,s*.047,1.669,.128,.093,.009,.013,0x35241f).rotation.y=s*.21
   }
   if(t===2)box(p,.054,1.308,-.15,.078,.296,.037,maroon)
   if(t===3)orb(p,0,1.298,-.145,.148,.152,.015,gold)
 }else if(cut){
   if(fit)fitBody(p,cut)
   else outer(p,cut)
   form(p,throat,[[1.412,.093,.085],[1.536,.08,.082],[1.58,.086,.087]],28,.957)
 }else{
   coat(p,t,id,near)
   waist(p,t,id)
 }
 batch(p)
 if(near){headgear(head,t,id,near,wear);clothLighting(p,fit?0:t,id)}
 batch(head)
 if(near)for(const m of head.children)if(m.material?.vertexColors){
   m.material=new T.MeshPhongMaterial({vertexColors:true,shininess:27,specular:0x252020})
 }
 const neck=group();head.position.y=-1.493;neck.add(head);p.add(neck)
 neck.scale.set(1.047,1,1.046);neck.position.set(0,1.502,.023)
 const {animate:pose,grip,skin}=upperRig(t,id,near,p,cut)
 const fabric=near&&!cut?accessory(p,t,id):null
 return {p,neck,pose,fabric,grip,skin,expression:head.userData.expression,profile:head.userData.profile}
}
export function character(t,n,appearance=null){
 const wear=isStaged(appearance)?appearance:visibleLook(t,appearance)
 const cut=cutFor(wear)
 const a=group(),p=group(),legs=[],knees=[],feet=[],fine=[],coarse=[],details=[],soles=[]
 const shade=shadow(a,0,0,1.31,1.09)
 const contact=[shadow(a,0,0,.88,.74),shadow(a,0,0,.72,.61)]
 const id=n,hi=upper(t,id,true,null,wear),lo=upper(t,id,false,hi.profile,wear)
 // Reuse the distant head mesh at medium range. The jacket silhouette
 // and continuous elbows remain sharp after individual eyelashes disappear.
 const profile=lo.neck.clone()
 hi.p.add(profile)
 const loose=hi.grip.clone(),smudge=shadow(a,0,0,.49,.88)
 a.add(loose)
 const hold=carrier([hi.grip,lo.grip,loose])
 loose.visible=smudge.visible=false
 const trousers=cut?.legs??[navy,0x151a25,0x293d55,0x0a362c,0x354254,0x211b33,0x101c32,0x242326,0x315576,0x211e26][t]
 for(let s of [-1,1]){
   const leg=group(),knee=group(),shoe=group()
   leg.position.set(s*.101,.909,0);knee.position.y=-.428;shoe.position.y=-.401
   const cloth=tailored(a,leg,knee,s,true,trousers,t,cut?cut.legs:t===1?0x2c3345:trousers,cut)
   hi.skin.push(cloth);fine.push(cloth.mesh)
   if(!cut)trouserTrim(leg,knee,s,t,id)
   if(t===1&&!cut&&s===-1){
     seam(leg,[s*.091,-.27,.044],[s*.103,-.052,.059],.009,0x495463)
     const logo=new T.Shape();logo.moveTo(-.05,.011);logo.quadraticCurveTo(-.062,-.068,.054,.026);logo.quadraticCurveTo(-.042,-.024,-.05,.011)
     let m=new T.Mesh(new T.ShapeGeometry(logo),new T.MeshBasicMaterial({color:cream}));m.position.set(0,-.177,.121);leg.add(m)
   }
   if(wear?.[1])lows(shoe,s,wear)
   else trainer(shoe,s,t)
   shoe.scale.set(1.071,1.03,1.061)
   batch(leg);batch(knee);batch(shoe);clothLighting(knee);clothLighting(leg);if(!wear?.[1])clothLighting(shoe)
   details.push(...leg.children,...knee.children,...shoe.children)
   coarse.push(form(leg,trousers,[[-.456,.082,.089],[-.1,.112,.119],[.035,.096,.097]],8),
    form(knee,trousers,[[-.39,.061,.071],[-.11,.081,.09], [.04,.08,.08]],8))
   soles.push(form(shoe,wear?.[1]===2?tone(wear.slice(3)):t===1||t===2||t===5||t===6||t===8?cream:t===4?0x674329:ink,
     [[-.083,0,0],[-.081,.067,.137,.05],[-.018,.069,.147,.05],[.026,.064,.102,.025],[.06,.043,.066],[.06,0,0]],8,.67))
   a.add(leg);leg.add(knee);knee.add(shoe)
   legs.push(leg);knees.push(knee);feet.push(shoe)
 }
 for(const model of [hi,lo]){model.p.position.y=-.91;p.add(model.p)}
 p.position.y=.91;a.add(p)
 const belt=box(a,0,.896,0,.382,.196,.257,trousers,distantSphere)
 a.scale.set([.97,1.022,.934,1.066,.948][id],[1,.977,1.026,1.015,.965][id],[.971,1,.97,1.038,.958][id])
 function lod(distance,turn=0,motion=0,phase=0,attack=0,look=0,kick=0,fall=0,duck=0,run=0,time=0,pose=null,carry=0,prone=0){
   const near=distance<22,portrait=distance<11
   for(const part of fine)part.visible=distance<16
   for(const part of coarse)part.visible=distance>=16
   for(const part of details)part.visible=distance<12
   for(const part of soles)part.visible=distance>=12
   hi.neck.visible=portrait;profile.visible=!portrait
   hi.p.visible=near;lo.p.visible=!near
   const active=near?hi:lo
   if(portrait)active.expression(time,turn,look,fall,pose?.smile||0)
   active.fabric?.(motion,phase,turn,duck,run,time,fall)
   active.pose(motion,phase,turn,attack,look,kick,fall,duck,run,time,pose,carry,prone)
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
   if(carry){
     active.neck.rotation.x-=.046*carry
     active.neck.rotation.z+=.055*carry
   }
   if(prone){
     const neck=active.neck.rotation
     neck.x=T.MathUtils.lerp(neck.x,-1.226-.47*look*attack+.94*fall,prone)
     neck.y=T.MathUtils.lerp(neck.y,-p.rotation.y+turn+.87*fall*(pose?.side||1),prone)
     neck.z=T.MathUtils.lerp(neck.z,-p.rotation.z-.115,prone)
   }
   if(pose?.hands){
     active.neck.rotation.x+=pose.nod
     active.neck.rotation.z+=pose.tilt
   }
   if(pose?.phone)active.neck.rotation.z+=.13*pose.phone
   if(near&&!portrait)profile.quaternion.copy(hi.neck.quaternion)
   belt.position.copy(p.position);belt.position.y-=.009;belt.rotation.copy(p.rotation);belt.rotation.y*=.55
 }
 lod(4)
 const shadowPose=actorShadow(a)
 function dress(){
   if(hi.p.visible)for(const panel of hi.skin)panel.update()
 }
 function project(...args){
   dress()
   shadowPose(...args)
 }
 // The Roadmen's cross-body pouch props the torso slightly higher.
 const belly=t===1?.253:.196
 return {a,p,legs,knees,feet,neck:hi.neck,lod,hold,dress,shade,contact,loose,smudge,project,belly,height:(t===2?1.855:1.876)*a.scale.y}
}
