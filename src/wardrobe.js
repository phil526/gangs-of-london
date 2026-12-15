import * as T from 'three'
import {group,box,round,orb,cyl,paint,pi} from './world.js'
import {stitchMeshes as batch} from './textiles.js'

const brass=0xe3b75b,night=0x111928,pearl=0xffe8bb,chrome=0xc5d3dd
const patches=new Map()
function stitch(p,x,y,z,w,h,key,draw,angle=0){
 if(!patches.has(key)){
   const tx=paint(384,Math.max(64,Math.round(384*h/w)),(ctx,W,H)=>{
     ctx.scale(W/384,H/384);ctx.lineJoin=ctx.lineCap='round'
     draw(ctx)
     // Stitch into the artwork only, leaving the die-cut edge transparent.
     ctx.globalCompositeOperation='source-atop'
     ctx.setLineDash([]);ctx.lineWidth=1.7
     for(let v=-384;v<768;v+=2){
       ctx.strokeStyle=v%4?'#251a2f37':'#ffdfae28'
       ctx.beginPath();ctx.moveTo(v,0);ctx.lineTo(v-234,384);ctx.stroke()
     }
   })
   patches.set(key,new T.MeshPhongMaterial({map:tx,alphaTest:.43,side:T.DoubleSide,shininess:21,specular:0x362d21}))
 }
 const o=new T.Mesh(new T.PlaneGeometry(w,h),patches.get(key))
 o.position.set(x,y,z);o.rotation.y=angle;p.add(o)
 return o
}
function badge(c){
 c.fillStyle='#301027';c.strokeStyle='#f2cd78';c.lineWidth=11
 const shield=new Path2D('M36 52 Q192 -1 348 52 L339 204 Q320 306 192 368 Q63 307 45 204 Z')
 c.fill(shield);c.stroke(shield)
 c.fillStyle='#fff0be';c.textAlign='center';c.font='bold 66px D';c.fillText('OLD BOYS',192,112)
 c.font='bold 35px B';c.fillText('SW9',192,317)
 c.beginPath();c.arc(192,201,67,0,2*pi);c.fill()
 c.fillStyle='#55233a'
 for(let i=0;i<6;i++){
    c.save();c.translate(192,201);c.rotate(2*pi*i/5)
    if(i<5)c.translate(0,-52)
    c.beginPath()
    for(let j=0;j<5;j++)c.lineTo(19*Math.sin(j*pi*.4),19*Math.cos(j*pi*.4))
    c.fill();c.restore()
 }
}
function dragon(c){
 c.fillStyle='#b93728';c.beginPath();c.arc(204,178,109,0,2*pi);c.fill()
 for(let width of [56,43,28]){
   c.strokeStyle=width===56?'#09291f':width===43?'#ffcf69':'#893b20'
   c.lineWidth=width;c.stroke(new Path2D('M84 89 C341 -52 409 194 237 197 C6 197 35 341 243 303'))
 }
 c.strokeStyle='#ffe292';c.lineWidth=4
 for(let i=0;i<19;i++){
   const x=76+13*i,y=199+106*Math.sin((i+1)*.31)
   c.beginPath();c.moveTo(x,y);c.lineTo(x-11,y-17);c.lineTo(x+18,y-19);c.stroke()
 }
 c.fillStyle='#f2bd56'
 c.fill(new Path2D('M18 132 L76 70 L74 12 L111 53 L170 23 L139 66 L183 88 L118 102 L140 137 L84 110 L48 151 Z'))
 c.fillStyle='#121616';c.beginPath();c.arc(81,92,9,0,2*pi);c.fill()
 c.stroke(new Path2D('M45 134 Q105 193 143 131 M50 129 Q7 180 62 192 M245 303 Q356 345 354 225 M250 305 Q343 370 377 300'))
 c.fillStyle='#ffe292';c.font='bold 33px B';c.textAlign='center';c.fillText('T R I A D S',192,377)
}
function checker(c){
 c.fillStyle='#172a48';c.fillRect(0,0,384,384)
 c.fillStyle='#e8eeff'
 for(let i=0;i<24;i++)c.fillRect(16*i,i%2*192,16,192)
}
function mark(c){
 c.fillStyle='#101922';c.fillRect(0,0,384,384)
 c.strokeStyle='#c0c4cd';c.lineWidth=6;c.setLineDash([16,12]);c.strokeRect(12,25,360,334)
 c.fillStyle='#eeeadd';c.font='italic 242px D';c.textAlign='center';c.fillText('SW9',192,286)
}
function rope(p,points,r,c){
 const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
 box(p,0,0,0,1,1,1,c,new T.TubeGeometry(curve,16,r,5,false))
}
function boxingClub(c){
 c.fillStyle='#102c39';c.strokeStyle='#ebddbc';c.lineWidth=9
 c.beginPath();c.arc(192,192,181,0,2*pi);c.fill();c.stroke()
 c.strokeStyle='#5fa8ae';c.lineWidth=4
 c.beginPath();c.arc(192,192,166,0,2*pi);c.stroke()
 c.textAlign='center';c.fillStyle='#fff3db';c.font='bold 46px D'
 c.fillText('TRAVELLERS',192,111)
 c.font='bold 28px B';c.fillText('BOXING CLUB',192,303)
 for(const s of [-1,1]){
   c.save();c.translate(192+s*56,190);c.rotate(s*.28)
   c.fillStyle='#9bd5d9';c.beginPath();c.roundRect(-39,-56,78,95,26);c.fill()
   c.beginPath();c.ellipse(-s*33,7,19,31,-s*.32,0,2*pi);c.fill()
   c.fillStyle='#eaddba';c.fillRect(-32,41,64,27);c.restore()
 }
}
function monogram(c){
 const foil=c.createLinearGradient(0,0,277,345)
 ;['#a86e28','#ffefab','#bc7f31','#fffac9','#dc9748'].forEach((v,i)=>foil.addColorStop(i/4,v))
 c.fillStyle=foil;c.strokeStyle=foil;c.lineWidth=8
 c.beginPath();c.moveTo(192,15);c.lineTo(363,187);c.lineTo(192,359);c.lineTo(21,187);c.closePath();c.stroke()
 c.lineWidth=3;c.strokeRect(73,69,238,237)
 c.textAlign='center';c.font='italic bold 185px Georgia,serif'
 c.fillText('S',146,235);c.fillText('B',226,254)
 c.font='bold 27px B';c.fillText('S P I C E   B O Y S',192,382)
}
function blockCrest(c){
 const shield=new Path2D('M192 13 L356 84 V260 L192 370 L28 260 V84 Z')
 c.fillStyle='#0a1936';c.fill(shield)
 c.strokeStyle='#b7d5ff';c.lineWidth=10;c.stroke(shield)
 c.strokeStyle='#315fad';c.lineWidth=6
 c.stroke(new Path2D('M192 35 L335 98 V248 L192 343 L49 248 V98 Z'))
 c.fillStyle='#eff8ff'
 c.fill(new Path2D('M72 114 H186 L170 145 H107 V173 H164 V204 H107 V232 H178 V263 H72 Z'))
 c.fill(new Path2D('M196 114 H283 L312 143 V174 L295 190 L312 205 V235 L283 263 H196 Z M230 145 V174 H267 L278 163 V145 Z M230 205 V232 H278 V215 L267 205 Z'),'evenodd')
 c.fillStyle='#6d9af4'
 c.fill(new Path2D('M148 88 L192 66 L236 88 Z M148 282 H236 L192 311 Z'))
}
function sunburst(c){
 c.save();c.translate(192,192)
 for(let j=0;j<20;j++){
   c.rotate(pi/10)
   c.fillStyle=j%2?'#d49850':'#ffdb7a'
   c.beginPath();c.moveTo(-12,62);c.lineTo(0,j%2?141:183);c.lineTo(12,62);c.fill()
 }
 for(const [radius,colour] of [[84,'#95511e'],[70,'#ffda74'],[58,'#bf7421'],[49,'#ffaf44']]){
   c.fillStyle=colour;c.beginPath();c.arc(0,0,radius,0,2*pi);c.fill()
 }
 c.fillStyle='#fff1ba';c.beginPath();c.arc(-17,-19,15,0,2*pi);c.fill()
 c.restore()
}
// Wrap the hardware to the jacket hem. The belt follows the upper body;
// the side pockets and turned cuffs belong to their respective legs.
export function waist(p,t,id){
 const metal=t>=3&&t!==6&&t<8?brass:chrome
 const under=[night,0x222a3a,0x44202d,0x082e27,0x593c30,0x321333,0x0d1d3a,0x241418,0x4c3028,0x120f15][t]
 const edge=[0x4a5c73,0x526073,0xb47570,0x256255,0xb98152,0x623166,0x416baa,0x732b25,0x946d53,0xdd1663][t]
 function arc(y,w,c){
   for(const s of [-1,1]){
     const points=[]
     for(let i=0;i<9;i++){
       const angle=i*pi/8
       points.push([s*.205*Math.sin(angle),y+.006*Math.sin(angle*2),.147*Math.cos(angle)])
     }
     rope(p,points,w,c)
   }
 }
 arc(.881,.005,edge)
 arc(.943,t===1?.006:.008,under)
 if(t===9)for(let i=0;i<34;i++){
   const a=2*pi*i/34
   box(p,.207*Math.sin(a),.913,.15*Math.cos(a),.017,.017,.013,chrome).rotation.y=a
 }
 if(t===1||t===2||t===6){
   for(const s of [-1,1]){
     rope(p,[[s*.011,.928,.146],[s*.025,.889,.161],[s*.027,.861,.163],[s*.038,.813+.016*s,.145]],.0037,t===2?pearl:chrome)
     cyl(p,s*.038,.812+.016*s,.146,.009,.024,.009,metal)
   }
   return
 }
 for(const s of [-1,1])for(const a of [.49,1.26,2.56]){
   const x=.204*Math.sin(a)*s,z=.146*Math.cos(a)
   round(p,x,.912,z,.033,.081,.025,under,.005).rotation.y=s*a
   box(p,x*1.068,.931,z*1.087,.009,.009,.006,metal).rotation.y=s*a
 }
 round(p,0,.915,.148,.097,.055,.017,metal,.007)
 round(p,0,.915,.158,.077,.037,.01,under,.005)
 if(t===5){
   box(p,0,.915,.164,.025,.025,.007,metal).rotation.z=.785
   box(p,0,.915,.168,.012,.012,.006,id%2?0xdd4621:0x6ac6da).rotation.z=.785
 }else box(p,-.012,.915,.166,.054,.007,.006,metal)
}

export function trouserTrim(leg,knee,s,t,id){
 const denim=t===2||t===4||t===8
 const accent=[0xb9c7d1,0x7e8799,0xd49e65,0xcb9552,0xdbac67,brass,chrome,brass,0xe0a65b,chrome][t]
 const trim=[0x33455b,0x222937,0x334861,0x113d34,0x405065,0x34203c,0x1f4073,0x393338,0x466a86,0x65223c][t]
 if(t===0||t===4){
   const bag=group()
   leg.add(bag);bag.position.set(.098*s,-.199,.003);bag.rotation.z=-.11*s
   round(bag,0,0,0,.05,.145,.136,trim,.013)
   round(bag,s*.022,.046,0,.021,.055,.145,t?0x2d3846:night,.008)
   for(const d of [-1,1]){
     box(bag,s*.026,-.026,d*.047,.004,.081,.003,accent)
     box(bag,s*.034,.041,d*.043,.005,.012,.012,accent)
   }
   box(bag,s*.026,-.024,0,.009,.075,.027,t?0x536176:0x1d2841)
   if(!t)box(bag,s*.033,-.037,0,.004,.012,.082,0x889ba7)
 }else if(t===1||t===5||t===6){
   const x=s*.107
   box(leg,x,-.141,.016,.011,.143,.034,trim).rotation.x=.33
   box(leg,x*1.063,-.142,.016,.004,.135,.005,accent).rotation.x=.33
   box(leg,x*1.081,-.098,.032,.005,.037,.012,accent)
 }else{
   rope(leg,[[.03*s,-.089,.115],[.072*s,-.125,.089],[.098*s,-.149,.041]],.004,trim)
 }
 if(denim){
   round(leg,0,-.129,-.103,.127,.112,.024,trim,.009).rotation.x=-.045
   rope(leg,[[-.057,-.129,-.117],[0,-.157,-.118],[.057,-.129,-.117]],.0023,accent)
   box(leg,s*.032,-.094,-.117,.031,.014,.005,id%2?0x912e31:0xb87840)
 }
 if(t===7){
   round(leg,0,-.13,-.112,.119,.014,.012,trim,.004)
   orb(leg,0,-.147,-.117,.011,.011,.006,accent)
 }
 if(t===9){
   for(const h of [-.129,-.17]){
     rope(leg,[[s*.079,-.05,.088],[s*.11,h,.012],[s*.091,-.063,-.062]],.0045,chrome)
   }
   if(s===-1)stitch(leg,0,-.278,.1,.094,.115,'plaid',plaid).rotation.z=-.2
 }
 if(t===0||denim){
   cyl(knee,0,-.373,0,.119,.034,.13,trim)
   cyl(knee,0,-.383,0,.121,.004,.132,denim?0x707988:0x53657d)
 }
}
function codeMark(c){
 c.lineWidth=39;c.strokeStyle='#edfffa'
 c.stroke(new Path2D('M115 101 L31 192 115 283 M269 101 L353 192 269 283'))
 c.strokeStyle='#79f4b5'
 c.stroke(new Path2D('M230 54 L154 330'))
}
function punkBolt(c){
 c.strokeStyle='#ff1579';c.lineWidth=25
 c.beginPath();c.arc(192,192,133,-.72,5.29);c.stroke()
 c.fillStyle='#ee176b'
 c.fill(new Path2D('M180 49 L314 14 202 164 298 136 68 374 151 214 67 246Z'))
 c.fillStyle='#fff2eb'
 c.fill(new Path2D('M173 34 L292 5 184 151 280 123 55 365 161 190 67 214Z'))
 for(let j=0;j<46;j++){
   c.fillStyle=j%2?'#28202c':'#ee176b'
   c.fillRect((j*29)%384,(j*47)%372,23-j%9,1+j%4)
 }
}
function plaid(c){
 c.fillStyle='#b4113e';c.fillRect(0,0,384,384)
 c.fillStyle='#111329aa'
 for(let k=0;k<4;k++)c.fillRect(96*k+19,0,44,384)
 for(let k=0;k<12;k++)c.fillRect(0,32*k+4,384,13)
 c.fillStyle='#ffdc98a0'
 for(let k=0;k<4;k++)c.fillRect(96*k+41,0,4,384)
 for(let k=0;k<12;k++)c.fillRect(0,32*k+10,384,1.4)
}
// Carry the jacket embroidery over to each crew's signature accessory.
export function crest(p,team,x,y,z,size,angle=0){
 if(team===8)return stitch(p,x,y,z,size,size,'brackets',codeMark,angle)
 if(team===9)return stitch(p,x,y,z,size,size,'bolt',punkBolt,angle)
 return team===6?stitch(p,x,y,z,size,size,'block',blockCrest,angle)
                :stitch(p,x,y,z,size,size,'sun',sunburst,angle)
}
function techTrim(trim,swing){
 crest(trim,8,-.131,1.303,.148,.064,-.39)
 crest(trim,8,0,1.347,-.163,.06,pi)
 swing.position.set(0,1.248,.18)
 round(swing,0,-.016,0,.014,.039,.008,chrome,.003)
 box(swing,0,-.02,.005,.007,.019,.003,night)
}
function punkTrim(trim,swing){
 crest(trim,9,0,1.211,-.157,.245,pi)
 crest(trim,9,-.166,1.223,.115,.057,-.62)
 stitch(trim,0,1.185,.16,.097,.346,'plaid',plaid)
 rope(trim,[[-.098,1.433,.095],[-.062,1.392,.155],[0,1.372,.17],[.062,1.392,.155],[.098,1.433,.095]],.006,chrome)
 swing.position.set(0,1.372,.17)
 box(swing,0,-.011,0,1,1,1,chrome,new T.TorusGeometry(.011,.003,5,12))
 round(swing,0,-.035,0,.032,.032,.014,chrome,.004)
 orb(swing,0,-.034,.008,.008,.012,.004,night)
}
function chainTrim(trim,swing,t,id){
 const silver=t===6,metal=silver?chrome:brass
 if(silver){
   crest(trim,t,0,1.21,-.153,.235,pi)
   crest(trim,t,-.129,1.287,.133,.081,-.38)
 }else{
   crest(trim,t,0,1.219,-.154,.172,pi)
   crest(trim,t,.115,1.318,.163,.052,.27)
 }
 // Alternate the angle of neighbouring links as the curb chain curves
 // round the neck. Only the pendant swings free of the jacket.
 const height=(silver?1.321:1.306)-.012*(id%3)
 const link=new T.TorusGeometry(silver?.0075:.0055,silver?.0025:.002,5,10)
 for(const s of [-1,1]){
   const path=new T.CatmullRomCurve3([
     new T.Vector3(0,height,.172),
     new T.Vector3(s*.047,height+.021,.171),
     new T.Vector3(s*(silver?.094:.07),1.411,.143),
     new T.Vector3(s*(silver?.121:.084),1.469,.053)
   ])
   const count=silver?21:24
   for(let j=0;j<count;j++){
     const a=(j+.5)/count,point=path.getPointAt(a),tangent=path.getTangentAt(a)
     const part=box(trim,point.x,point.y,point.z,1.22,1,1,metal,link)
     part.quaternion.setFromUnitVectors(new T.Vector3(s,0,0),tangent)
     part.rotateX(j%2?.85:-.47)
   }
 }
 swing.position.set(0,height,.172)
 box(swing,0,-.006,0,1,1,1,metal,new T.TorusGeometry(.006,.0024,5,10))
 if(silver){
   round(swing,0,-.029,0,.031,.041,.007,metal,.003)
   for(let j=-1;j<=1;j++)box(swing,0,-.029+.008*j,.004,.018,.003,.003,night)
 }else{
   cyl(swing,0,-.029,0,.042,.008,.042,metal).rotation.x=pi/2
   cyl(swing,0,-.029,.005,.033,.005,.033,0x8c4519).rotation.x=pi/2
   box(swing,0,-.029,.01,1,1,.55,id%2?0xbd3d18:0xffab37,new T.OctahedronGeometry(.014))
 }
}

function crewTrim(trim,swing,t){
 const luxe=t===5,metal=luxe?brass:chrome
 stitch(trim,0,1.202,-.16,.266,.266,luxe?'spice':'club',luxe?monogram:boxingClub,pi)
 if(luxe)stitch(trim,-.135,1.282,.14,.075,.075,'spice',monogram,-.4)
 for(const s of [-1,1]){
   rope(trim,[[s*.083,1.449,.054],[s*.076,1.389,.153],[s*.035,1.319,.18],[0,1.301,.18]],.004,metal)
   if(luxe)for(let j=0;j<11;j++){
     const f=j/10
     const link=box(trim,s*(.005+.087*f),1.35+.071*f*f,.174-.067*f*f,1,1,1,metal,new T.TorusGeometry(.008,.0028,4,10))
     link.rotation.set(-.47,j%2?.82:0,s*f)
   }
 }
 swing.position.set(0,1.301,.18)
 if(luxe){
   round(swing,0,-.021,.002,.039,.046,.012,metal,.005)
   box(swing,0,-.021,.009,1,1,1,0xe3fbff,new T.OctahedronGeometry(.017))
 }else{
   rope(swing,[[-.02,-.006,0],[-.021,-.035,0],[0,-.046,0],[.021,-.035,0],[.02,-.006,0]],.005,metal)
   for(const s of [-1,1])box(swing,s*.02,-.006,0,.014,.009,.009,metal)
 }
}
export function accessory(p,t,id){
 const trim=group()
 p.add(trim)
 const swing=group();p.add(swing)
 if(t===8)techTrim(trim,swing)
 else if(t===9)punkTrim(trim,swing)
 else if(t===6||t===7)chainTrim(trim,swing,t,id)
 else if(t>=4)crewTrim(trim,swing,t)
 else if(!t){
   stitch(trim,0,1.095,-.152,.302,.028,'checker',checker,pi)
   stitch(trim,0,1.093,.151,.31,.026,'checker',checker)
   for(let s of [-1,1]){
     round(trim,s*.174,1.409,0,.072,.022,.173,night,.009)
     for(let j=0;j<=id;j++)box(trim,s*.175,1.422,-.045+.034*j,.052,.004,.013,chrome)
     round(trim,s*.164,.988,-.139,.088,.043,.035,0x192638,.008)
     orb(trim,s*.164,.979,-.16,.016,.016,.006,chrome)
   }
   rope(trim,[[-.098,1.35,-.163],[-.164,1.42,-.083],[-.203,1.417,.06],[-.173,1.292,.158],[-.115,1.301,.17]],.009,night)
   box(trim,.118,1.349,.17,.046,.009,.008,0x61e9c7)
   swing.position.set(.161,.947,-.129)
   for(let i=0;i<3;i++)box(swing,0,-.058-i*.016,-.01,1,1,1,chrome,new T.TorusGeometry(.014,.003,4,10)).rotation.y=.45+i
 }else if(t===1){
   for(let j=0;j<5;j++){
     const y=.961+j*.098
     rope(trim,[[-.175,y,-.119],[-.096,y-.013,-.17],[0,y-.017,-.177],[.1,y-.012,-.169],[.176,y,-.12]],.005,0x080f19)
   }
   for(let s of [-1,1]){
     round(trim,s*.011,1.284,.174,.007,.218,.007,0x707987,.002)
     cyl(trim,s*.062,1.248,.186,.012,.037,.012,chrome)
   }
   round(trim,-.127,1.329,-.167,.073,.08,.037,night,.008).rotation.z=.63
   round(trim,-.127,1.329,-.188,.045,.058,.012,0x728094,.006).rotation.z=.63
   stitch(trim,.094,1.071,.243,.091,.033,'sw9',mark).rotation.z=.14
   stitch(trim,.093,1.213,-.185,.095,.031,'sw9',mark,pi)
   swing.position.set(.019,1.113,.249)
   round(swing,0,-.043,.002,.017,.086,.009,0x272f44,.004)
   box(swing,0,-.065,.009,.011,.023,.003,0xeda144)
 }else if(t===2){
   stitch(trim,-.122,1.302,.155,.102,.111,'boys',badge)
   stitch(trim,.056,1.24,-.163,.179,.19,'boys',badge,pi)
   for(let s of [-1,1]){
     rope(trim,[[s*.12,1.428,-.054],[s*.179,1.401,-.04],[s*.196,1.394,.054],[s*.117,1.371,.128]],.006,pearl)
     rope(trim,[[s*.088,1.014,.129],[s*.134,1.048,.111],[s*.161,1.093,.085]],.012,0x39182a)
   }
   for(let j=0;j<19;j++)box(trim,0,1.02+j*.018,.158,.012,.005,.004,pearl)
   swing.position.set(-.094,1.237,-.182)
   for(let k=0;k<4;k++)box(swing,0,-.035-k*.069,0,.112,.071,.019,k%2?pearl:0x932244)
   for(let k=-4;k<=4;k++)box(swing,.012*k,-.294,.005,.006,.049,.009,pearl)
 }else{
   stitch(trim,0,1.224,-.163,.252,.277,'dragon',dragon,pi)
   for(const s of [-1,1]){
     rope(trim,[[s*.139,1.387,.116],[s*.129,1.329,.148],[s*.076,1.235,.158],[s*.037,1.143,.149]],.004,brass)
     rope(trim,[[s*.081,1.05,.132],[s*.119,1.056,.127],[s*.165,1.074,.086]],.008,0x152f29)
   }
   swing.position.set(0,1.269,.187)
   cyl(swing,0,-.023,0,.039,.008,.039,brass).rotation.x=pi/2
   cyl(swing,0,-.023,.005,.026,.009,.026,0x21ab76).rotation.x=pi/2
 }
 batch(trim);batch(swing)
 return (motion,phase,turn,duck,run,time,fall)=>{
   const waving=Math.sin(phase+.37)*motion
   const hang=1-T.MathUtils.smoothstep(fall,.28,.91)
   swing.rotation.z=hang*(.07*Math.cos(time*2+id)+waving*(.34+.29*run)+turn*.59)
   swing.rotation.x=hang*(t===2||!t?1:-1)*(.19+.18*motion+.29*run+.24*duck+.12*waving+.29*fall)
 }
}
