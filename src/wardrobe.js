import * as T from 'three'
import {group,box,round,orb,cyl,paint,pi,batch} from './world.js'

const brass=0xe3b75b,night=0x111928,pearl=0xffe8bb,chrome=0xc5d3dd
const patches=new Map()
function stitch(p,x,y,z,w,h,key,draw,angle=0){
 if(!patches.has(key)){
   const tx=paint(384,Math.max(64,Math.round(384*h/w)),(ctx,W,H)=>{
     ctx.scale(W/384,H/384);ctx.lineJoin=ctx.lineCap='round'
     draw(ctx)
   })
   patches.set(key,new T.MeshBasicMaterial({map:tx,alphaTest:.43,side:T.DoubleSide}))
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
 if(t>=4)crewTrim(trim,swing,t)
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
   swing.rotation.z=.07*Math.cos(time*2+id)+waving*(.34+.29*run)+turn*.59
   swing.rotation.x=(t===2||!t?1:-1)*(.19+.18*motion+.29*run+.24*duck+.12*waving+.29*fall)
 }
}
