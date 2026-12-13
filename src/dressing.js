// Small, non-colliding details attached to the existing architecture.
// Everything joins the district's static batches, including the thin cables.
import * as T from 'three'
import {box,cyl,group,pi,sign,paint} from './world.js'
const iron=0x30393d,steel=0x83857f,lead=0x596063
export function cable(p,points,r=.014,colour=iron){
 const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
 box(p,0,0,0,1,1,1,colour,new T.TubeGeometry(path,points.length*3,r,5,false))
}

export function downpipe(p,x,y,z,h){
 cyl(p,x,y+h/2,z,.117,h,.117,lead)
 for(let n=.22;n<h;n+=2.17){
   cyl(p,x,y+n,z,.15,.137,.15,iron)
   cyl(p,x,y+n+.048,z,.161,.018,.161,steel)
   box(p,x,y+n,z-.074,.201,.066,.083,iron)
 }
}

// Louvered condenser and a curved run back to the wall.
export function condenser(p,x,y,z){
 const unit=group()
 unit.position.set(x,y,z);p.add(unit)
 box(unit,0,0,.243,1.16,.72,.44,0xbaafa0)
 box(unit,.26,0,.47,.512,.658,.02,0x98988c)
 cyl(unit,-.21,0,.482,.57,.043,.57,iron).rotation.x=pi/2
 for(let j=-4;j<=4;j++){
   box(unit,-.21,j*.059,.512,Math.sqrt(.084-(j*.059)**2)*2,.015,.023,steel)
   box(unit,.275,j*.062,.495,.374,.031,.042,lead)
 }
 for(const k of [-1,1])box(unit,k*.418,-.386,.266,.067,.07,.567,iron)
 cable(unit,[[.57,-.18,.17],[.763,-.24,.154],[.803,-.68,.078],[.798,-1.2,.005]],.028,0xc1baaa)
}

// Build broken patches of fallen plane-tree leaves, receipts and newsprint.
// The printed scraps have a different scale and density in each street.
export function scatter(p,estate=false,night=false){
 let seed=estate?975:night?371:145
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const scrap=paint(128,128,c=>{
   c.fillStyle='#c5bdb1';c.fillRect(0,0,128,128)
   c.fillStyle='#473933';c.fillRect(6,6,116,17)
   for(let i=0;i<15;i++)for(let j=0;j<2;j++)c.fillRect(8+57*j,30+i*6,22+rand()*29,2)
   c.fillStyle='#85492f';c.fillRect(8,30,51,44)
 })
 const print=new T.MeshLambertMaterial({map:scrap})
 for(let i=0;i<84;i++){
   const side=i%2?1:-1
   const a=estate?(i%3?8.3:18.1):night?4.24:5.68
   const at=estate?(i%4<2?1:-1)*(24+30*rand()):rand()*106-53
   const count=night?3:6
   for(let j=0;j<count;j++){
     const d=(rand()-.5)*(j?1.6:4.8),x=side*(a+d),z=at+(rand()-.5)*3.1
     const y=.005+((estate&&Math.abs(x)>6.5)||(!estate&&!night&&Math.abs(x)>6)?.016:0)
     const size=.057+rand()*.073
     const paper=j===0&&i%3===0
     const item=box(p,x,y+rand()*.003,z,paper?.17:size,.003,paper?.23:size*.46,
       paper?print:[0x92612a,0x754426,0x513828,0x8b813c,0x554e42][j%5])
     item.rotation.set(.043*rand(),rand()*pi,.054*rand())
   }
 }
}
export function courtWindows(p,x,width){
 for(let row=0;row<3;row++){
   const y=2.38+row*2.74
   box(p,x,y,22.04,width*.87,1.42,.09,iron)
   box(p,x,y-.736,22.128,width*.898,.092,.326,0x9c948a)
   box(p,x,y+.774,22.14,width*.89,.106,.345,lead)
   for(let j=-2;j<=2;j++){
     const u=x+j*width*.16
     box(p,u,y,22.113,width*.148,1.32,.057,(j+row)%3?0x536373:0x303e4d)
     box(p,u,y+.367,22.155,width*.151,.065,.06,steel)
     if((j+row)%4===0)for(let k=0;k<9;k++)box(p,u,y+.27-k*.091,22.153,width*.133,.069,.031,0xa69e8d)
   }
 }
 for(let j=-2;j<=2;j++)box(p,x+j*width*.16,4.9,22.19,.12,7.94,.14,0xbeb39e)
 downpipe(p,x-width*.465,.06,22.143,8.25)
 if(width>5){
   condenser(p,x+2.84,4.03,22.09)
   box(p,x-2.58,1.32,22.18,1.41,1.62,.163,iron)
   sign(p,x-2.58,1.918,22.268,1.312,.261,'ESTATE  NOTICES','#1d454c')
   for(let j=0;j<6;j++)box(p,x-2.98+j%3*.394,1.486-Math.floor(j/3)*.538,22.275,.334,.445,.02,
      [0xefdaa6,0xbbcecd,0xe7e0d9][(j*2)%3]).rotation.z=.09*Math.sin(j*4)
 }
}
