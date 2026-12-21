// Camera-space art for the two hands. Rings share normals so the wrist and
// gathered fabric stay rounded when the view sweeps past the side of the glove.
import * as T from 'three'
import {group,box,round,orb,pi} from './world.js'
import {lacquer} from './finish.js'

const leather=0x485565,welt=0x1c2531,patch=0x657281,lining=0x101620
function surface(p,colour,rings,wrinkle=0){
 const xyz=[],uv=[],indices=[],n=28
 for(let j=0;j<rings.length;j++){
   const [z,x,y,w,h]=rings[j]
   for(let i=0;i<n;i++){
     const a=i*2*pi/n
     uv.push(i/n,j/(rings.length-1))
     const r=1+wrinkle*(.058*Math.sin(6*a+z*11)+.042*Math.cos(3*a-z*22)+.074*Math.sin(4*a+z*33))
     xyz.push(x+w*r*Math.cos(a),y+h*r*Math.sin(a),z+wrinkle*.018*Math.sin(3*a+z*24))
     if(j){
       const b=(j-1)*n+i,c=(j-1)*n+(i+1)%n
       indices.push(b,c,b+n,c,c+n,b+n)
     }
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 box(p,0,0,0,1,1,1,colour,geo)
}
export function sleeve(parent,s,cloth,edge){
 const arm=group()
 parent.add(arm)
 arm.position.set(s*.116,-.365,.313)
 const ring=(z,r)=>[z,s*z*.345,-z*.336,r,r*.93]
 surface(arm,welt,[ring(-.115,.083),ring(.06,.099),ring(.105,.093)])
 surface(arm,cloth,[[.01,.079],[.021,.117],[.037,.126],[.054,.123],[.085,.12],
   [.09,.107],[.11,.113],[.132,.14],[.16,.144],[.197,.127],[.22,.132],
   [.25,.15],[.29,.157],[.338,.14],[.375,.161],[.43,.163],[.5,.159],
   [.59,.18],[.71,.185],[.87,.199],[1.1,.217],[1.42,.24],[1.7,.25]].map(([z,r])=>ring(z,r)),1)
 for(const z of [.034,.078])surface(arm,z<.05?edge:welt,[ring(z,.128),ring(z+.004,.128)],1)
 lacquer(arm,.09)
 arm.userData.wardrobe=new T.Color(cloth).toArray()
 return arm
}
export function glove(parent,s,cloth,edge){
 const palm=group()
 parent.add(palm)
 surface(palm,leather,[
   [-.074,.092,-.239,.001,.001],[-.055,.105,-.238,.042,.073],
   [-.009,.118,-.243,.063,.106],[.074,.118,-.256,.077,.122],
   [.137,.099,-.264,.091,.123],[.19,.079,-.278,.099,.122],
   [.232,.08,-.293,.099,.119],[.27,.089,-.311,.098,.117],[.313,.106,-.348,.096,.1],[.355,.127,-.373,.084,.086],[.376,.132,-.388,.046,.052],[.378,.132,-.388,.001,.001]
 ].map(([z,x,...rest])=>[z,s*x,...rest]))
 // Raised leather panels and seams over the back of each glove.
 for(const [width,height,colour] of [[.138,.11,welt],[.135,.116,patch]]){
   const pad=orb(palm,s*.109,-.211,.171,width,height,.218,colour)
   pad.rotation.set(.51,-s*.16,-s*.38)
 }
 for(let i=0;i<3;i++){
   const pad=orb(palm,s*.127,-.164+i*.009,.062+i*.03,.075,.046,.047,leather)
   pad.rotation.z=-s*.68
 }
 const thumb=group()
 palm.add(thumb);thumb.position.set(s*.065,-.215,.169)
 orb(thumb,0,0,0,.144,.142,.153,leather)
 round(thumb,-s*.034,.021,-.041,.092,.078,.175,patch,.037).rotation.set(.12,s*.44,-s*.36)
 round(thumb,-s*.061,.026,-.102,.074,.068,.089,leather,.032)
 if(s>0){
   round(thumb,-.13,.014,-.092,.078,.058,.137,patch,.028).rotation.set(.1,.03,.1)
   orb(thumb,-.141,.007,-.145,.065,.053,.067,leather)
 }
 lacquer(thumb,.16)
 const fingers=group()
 fingers.position.set(s*.132,-.205,s<0?-.066:-.015)
 palm.add(fingers)
 for(let i=0;i<4;i++){
   const y=-.052*i,z=i*.012,h=i===3?.049:.055
   round(fingers,-s*.044,y,z,.154,h,.081,leather,.024).rotation.y=-s*.22
   round(fingers,-s*.128,y,z+.013,.102,h,.07,patch,.024).rotation.y=s*.61
   round(fingers,-s*.161,y,z+.041,.052,h*.91,.058,welt,.023)
 }
 if(s>0){
   for(let i=0;i<3;i++){
     const y=-.234-i*.056,z=.002+i*.014
     round(fingers,-.186,y+.205,z,.072,.06,.109,leather,.028).rotation.x=-.21
     round(fingers,-.209,y+.205,z+.038,.055,.055,.085,patch,.026).rotation.x=-.22
     orb(fingers,-.21,y+.205,z+.069,.051,.05,.065,leather)
   }
   // Continue the back of the right glove across to the other palm.
   surface(palm,leather,[
     [.128,.001,-.234,.107,.077],[.194,-.012,-.25,.124,.09],
     [.232,-.014,-.27,.128,.102],[.27,.003,-.289,.117,.114],
     [.303,.033,-.32,.117,.116],[.334,.077,-.355,.098,.105],
     [.36,.112,-.382,.062,.082],[.38,.128,-.401,.042,.051]
   ])
   round(palm,-.002,-.188,.219,.177,.041,.135,patch,.02).rotation.x=.23
   for(let i=-5;i<=5;i++){
     const x=i*.014
     box(palm,x,-.183,.28-.95*x*x,.008,.003,.004,welt)
   }
   for(let j=0;j<2;j++)orb(palm,.061+j*.016,-.209,.277,.016,.022,.097,leather).rotation.x=.73
 }
 lacquer(fingers,.16)
 lacquer(palm,.14)
 return {arm:sleeve(parent,s,cloth,edge),fingers,thumb}
}

export function sidearm(weapon,hand,[c,bright,dark],edge,trim){
 const top=group()
 weapon.add(top)
 const graphite=0x303945
 round(top,0,-.095,-.118,.132,.121,.52,graphite,.014)
 round(top,0,-.079,-.118,.128,.081,.526,0x424957,.013)
 round(top,0,-.098,.15,.107,.089,.014,lining,.009)
 round(top,0,-.096,.157,.086,.067,.006,0x232935,.006)
 for(let j=0;j<5;j++)box(top,0,-.116+j*.01,.16,.077,.003,.003,lining)
 round(weapon,0,-.165,-.119,.125,.066,.498,welt,.016)
 round(weapon,0,-.244,-.108,.032,.113,.027,welt,.011).rotation.x=-.22
 round(weapon,0,-.29,-.063,.032,.026,.143,welt,.011).rotation.x=-.06
 round(weapon,0,-.225,-.043,.025,.07,.024,welt,.01).rotation.x=-.39
 round(weapon,0,-.274,.061,.122,.256,.148,dark,.024).rotation.x=-.22
 round(weapon,0,-.402,.094,.133,.035,.156,lining,.009).rotation.x=-.18
 for(const s of [-1,1]){
   box(top,s*.066,-.126,-.125,.004,.011,.467,bright)
   for(let j=0;j<13;j++){
     const z=.116-j*.017-(j>6?.245:0)
     box(top,s*.066,-.086,z,.005,.078,.009,lining).rotation.x=-.32
   }
   round(top,s*.042,-.027,.088,.038,.037,.062,lining,.006)
   orb(top,s*.04,-.024,.12,.012,.011,.005,0xcaffec)
   round(weapon,s*.061,-.294,.079,.011,.183,.112,graphite,.005).rotation.x=-.23
   for(let j=0;j<10;j++)box(weapon,s*.068,-.353+.012*j,.091-.003*j,.003,.004,.079,welt).rotation.x=-.18
   round(weapon,s*.065,-.163,.022,.01,.019,.092,c,.004)
 }
 round(top,0,-.037,-.127,.068,.011,.302,welt,.004)
 round(top,0,-.023,-.351,.017,.032,.028,lining,.004)
 box(top,0,-.02,-.336,.009,.014,.002,bright)
 lacquer(top,.44)
 const cloth=new T.Color(trim).lerp(new T.Color(0x859aba),.54)
 const left=glove(hand,-1,cloth,edge),right=glove(weapon,1,cloth,edge)
 return {left,right,top}
}
