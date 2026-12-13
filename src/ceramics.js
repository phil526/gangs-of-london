import * as T from 'three'
import {paint} from './world.js'
import {fragile} from './breakables.js'

// The last few points turn back inside the vase to give its rim thickness.
// The ginger jar has a separate profile with a domed lid and finial.
const vase=[[0,0],[.177,0],[.181,.035],[.161,.054],[.19,.142],[.246,.32],[.27,.442],
 [.266,.529],[.239,.608],[.174,.671],[.106,.723],[.088,.786],[.089,.874],
 [.118,.944],[.143,.973],[.145,.989],[.139,1],[.12,1],[.109,.974],[.078,.902],[.066,.81],[0,.774]]
const jar=[[0,0],[.284,0],[.291,.044],[.268,.064],[.326,.133],[.389,.32],[.419,.488],
 [.409,.588],[.369,.673],[.279,.75],[.21,.781],[.21,.823],[.238,.831],
 [.228,.862],[.168,.889],[.05,.919],[.067,.955],[.048,.986],[0,1]]
function porcelain(profile){
 const geo=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),24)
 const {uv,position}=geo.attributes
 for(let i=0;i<uv.count;i++){
   // Paint in vertical bands, reserving the top of the map for the dark well.
   uv.setY(i,profile===vase&&i%profile.length>=18?.998:position.getY(i)*.965)
 }
 return geo
}
const shapes=[porcelain(vase),porcelain(jar)],glazes=[]
function glaze(red){
 const base=red?'#a7171d':'#fff6de',ink=red?'#ffe8b0':'#113780',gold='#f7b845'
 const map=paint(768,512,(c,w,h)=>{
   c.fillStyle=base;c.fillRect(0,0,w,h)
   c.fillStyle='#24132c';c.fillRect(0,0,w,14)
   for(const [y,t] of [[18,17],[51,5],[100,13],[121,4],[144,3],[414,3],[424,20],[478,5],[494,18]]){
     c.fillStyle=ink;c.fillRect(0,y,w,t)
     c.fillStyle=gold;c.fillRect(0,y+1,w,3)
   }
   for(let x=0;x<w;x+=24){
     c.strokeStyle=ink;c.lineWidth=4;c.beginPath()
     c.moveTo(x,99);c.lineTo(x+12,67);c.lineTo(x+24,99);c.stroke()
     c.fillStyle=ink;c.beginPath();c.arc(x+12,461,8,0,Math.PI*2);c.fill()
   }
   // Four repeating panels of plum blossom and leaves in brushed underglaze.
   for(let i=0;i<4;i++){
     c.save();c.translate(96+i*192,0);if(i%2)c.scale(-1,1)
     c.lineCap='round';c.strokeStyle=ink;c.lineWidth=9
     c.beginPath();c.moveTo(-77,407);c.bezierCurveTo(-63,272,48,310,58,177)
     c.moveTo(-18,308);c.quadraticCurveTo(-30,234,-75,199)
     c.moveTo(-57,345);c.lineTo(42,353);c.stroke()
     for(const [x,y,r] of [[-59,225,-.6],[19,267,.8],[8,354,.4],[-33,321,1.6],[43,239,-.4],[-61,380,1]]){
       c.beginPath();c.ellipse(x,y,10,28,r,0,Math.PI*2);c.fill()
     }
     for(const [x,y,size] of [[-60,202,23],[44,196,27],[-13,263,36],[54,347,29]]){
       c.save();c.translate(x,y)
       for(let n=0;n<5;n++){
         c.rotate(Math.PI*.4);c.beginPath();c.ellipse(0,-size*.57,size*.34,size*.51,0,0,Math.PI*2);c.fill()
       }
       c.fillStyle=gold;c.beginPath();c.arc(0,0,size*.26,0,Math.PI*2);c.fill();c.restore()
     }
     c.restore()
   }
 })
 const material=new T.MeshPhongMaterial({map,shininess:68,specular:0xffdfb7})
 material.userData.chips=red?[0xb92122,0xef5352,0xffce68,0xffead3]:[0xfff6de,0x2853ae,0xfff5ee,0xb7d1ec]
 return material
}

export function pot(parent,x,y,z,height,lidded=false,red=false){
 const material=glazes[+red]??=glaze(red)
 const mesh=new T.Mesh(shapes[+lidded],material)
 mesh.position.set(x,y,z);mesh.rotation.y=x+z;mesh.scale.setScalar(height)
 parent.add(mesh)
 const d=height*(lidded?.82:.53)
 return fragile(mesh,'pot',y===0?[d,d,height]:null)
}
