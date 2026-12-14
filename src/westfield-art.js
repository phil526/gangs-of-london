// Printed wayfinding, shopping-centre frontage and the parked fleet at W12.
import * as T from 'three'
import {group,box,cyl,pi,paint,sign} from './world.js'
import {glazing} from './breakables.js'

const sides=[-1,1],ink=0x192436,steel=0x577085,silver=0xbccad1,white=0xe7ede8,glass=0x325875
export const strip=new T.MeshBasicMaterial({color:0xe1f6ff})
export const warm=new T.MeshBasicMaterial({color:0xffdf9e})
export {parked} from './westfield-cars.js'
export function at(root,x,y,z,yaw=0){
 const p=group()
 root.add(p);p.position.set(x,y,z);p.rotation.y=yaw
 return p
}
function print(p,x,y,z,w,h,map,yaw=0){
 const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 face.position.set(x,y,z);face.rotation.y=yaw;p.add(face)
}
export function wordmark(p,x,y,z,w,h){
 print(p,x,y,z,w,h,paint(1024,196,(c,W,H)=>{
   c.fillStyle='#f8f7f1';c.fillRect(0,0,W,H)
   c.textAlign='center';c.textBaseline='middle'
   c.fillStyle='#dc1235';c.font='italic bold 157px Georgia,serif';c.fillText('Westfield',331,97,596)
   c.fillRect(658,37,4,124)
   c.fillStyle='#1c2b3c';c.font='54px D';c.fillText('L O N D O N',846,77,298)
   c.font='33px B';c.fillText('SHEPHERD’S BUSH',846,134,309)
 }))
}
export function board(p,x,y,z,w,h,label,key,colour,yaw=0){
 print(p,x,y,z,w,h,paint(640,132,(c,W,H)=>{
   const block=key?135:0
   c.fillStyle='#101e2d';c.fillRect(0,0,W,H)
   c.fillStyle=colour;c.fillRect(0,0,block,H)
   c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff'
   c.font='92px D';c.fillText(key,block/2,66,119)
   // Draw the arrows explicitly so they stay bold at a distance, even if
   // the player's fallback font uses a hairline for direction glyphs.
   const tokens=label.split(/([→↓←↑])/).map(s=>s.trim()).filter(Boolean)
   const span=Math.min(83,(W-block)/6),words=tokens.filter(t=>t.length>1)
   const width=(W-block-32-(tokens.length-words.length)*span)/words.length
   let left=block+16
   c.font='77px D'
   for(const token of tokens){
     const direction='→↓←↑'.indexOf(token)
     if(direction<0){
       c.fillText(token,left+width/2,68,width-8)
       left+=width
     }else{
       c.save();c.translate(left+span/2,63);c.rotate(direction*pi/2)
       c.beginPath();c.moveTo(-32,-7);c.lineTo(9,-7);c.lineTo(-6,-23);c.lineTo(4,-32)
       c.lineTo(35,0);c.lineTo(4,32);c.lineTo(-6,23);c.lineTo(9,7);c.lineTo(-32,7)
       c.fill();c.restore();left+=span
     }
   }
   c.fillStyle=colour;c.fillRect(block,125,W,7)
 }),yaw)
}

function advert(p,x,y,z,index){
 const colours=['#e33139','#ef8955','#193e6c','#058481']
 print(p,x,y,z,3.6,5.7,paint(384,608,(c,w,h)=>{
   c.fillStyle=colours[index];c.fillRect(0,0,w,h)
   c.save();c.translate(180,230);c.rotate(-.53)
   for(let j=0;j<12;j++){
     c.strokeStyle=['#ffd59b','#ffe6bd','#ffb890','#ff91a4'][index]
     c.lineWidth=7;c.beginPath();c.ellipse(j*8,0,38+j*15,164,0,0,2*pi);c.stroke()
   }
   c.restore()
   c.textAlign='center';c.fillStyle='#fff';c.font='75px D'
   c.fillText(['NEW SEASON','THE TERRACE','PICTURES','THE VILLAGE'][index],192,502,w-36)
   c.font='26px B';c.fillText(['FASHION  /  LONDON','DINING  /  LEVEL 2','FILMS  /  LEVEL 3','DESIGN  /  LEVEL 1'][index],192,553,w-46)
 }))
}

// A glazed mall wall with split roof planes, white diagrid and lit galleries.
// The whole frontage sits behind the playable edge of the parking decks.
function centre(root){
 const p=at(root,25.6,0,0,-pi/2)
 // The lower centre bays connect to the walk-in leisure hall on P1.
 box(p,0,7.83,-3.2,108,7.46,5,ink)
 for(const side of [-1,1])box(p,31*side,2.05,-3.2,46,4.1,5,ink)
 for(let j=-13;j<=13;j++){
   const x=4*j,h=12.9+1.22*Math.cos(j*1.13)
   const floor=Math.abs(x)<10?4.1:0
   box(p,x,6+floor/2,-.37,3.95,12-floor,.22,j%3?glass:0x507487)
   for(let k=floor?1:0;k<3;k++){
     box(p,x,1.81+4*k,-.202,3.76,2.8,.103,(j+2*k)%4?0x314e5e:warm)
     box(p,x+.56,1.81+4*k,-.123,.052,2.79,.066,silver)
     box(p,x,3.63+4*k,-.048,4,.36,.363,steel)
     box(p,x,3.44+4*k,.121,3.32,.059,.072,k===2?warm:strip)
   }
   box(p,x-2,6+floor/2,.04,.107,12-floor,.268,silver)
   if(j%2===0)box(p,x,7.98,.224,.28,7.8,.289,white).rotation.z=j%4?.521:-.521
   box(p,x,(h+11.62)/2,-.252,4,h-11.62,.36,steel)
   const b=12.9+1.22*Math.cos((j+1)*1.13)
   box(p,x+2,(h+b)/2,-.53,Math.hypot(4,b-h)+.08,.32,4.81,white).rotation.z=Math.atan2(b-h,4)
 }
 for(let j=0;j<4;j++)advert(p,[-37,-19,19,37][j],7.65,.47,j)
 box(p,0,10.17,.433,17.75,3.55,.46,white)
 wordmark(p,0,10.17,.67,17.6,3.39)
}

export function skyline(root){
 centre(root)
 // Mixed-height White City apartment blocks beyond the open west parapet.
 for(let j=-4;j<=4;j++){
   const h=[29,21,15,36,22,31,18,25,17][j+4],z=j*15,x=-36-5*Math.cos(j*7)
   const p=at(root,x,0,z,pi/2)
   box(p,0,h/2,-5,13,h,10,j%3?0xada497:0x9e6c54)
   for(let y=3;y<h-1;y+=3.04){
     for(let k=-2;k<=2;k++){
       box(p,k*2.45,y,.046,1.88,2.15,.104,(k+y*3+j*2)%9>7?warm:0x3e5265)
       box(p,k*2.45+.32,y,.123,.066,2.2,.059,silver)
     }
     if(j%2)box(p,0,y-1.19,.312,13.2,.325,1.58,white)
   }
   box(p,0,h+.62,-3,6.71,1.24,4.86,steel)
   cyl(p,1,h+2.5,-3,.115,3.58,.115,ink)
 }
 for(const s of sides){
   const p=at(root,0,0,s*58,s>0?pi:0)
   box(p,0,5.6,-3,66,11.2,6,0x344856)
   for(let j=-8;j<=8;j++){
     const x=j*3.8
     box(p,x,5.43,.073,3.68,10.87,.18,0x95a7aa)
     for(let k=0;k<3;k++){
       box(p,x,2.02+3.25*k,.219,3.61,2.34,.134,ink)
       for(let i=0;i<7;i++)box(p,x,1.14+3.25*k+.31*i,.334,3.69,.109,.127,steel).rotation.x=-.37
     }
   }
   box(p,0,9.37,.54,18.66,3.78,.54,white)
   wordmark(p,0,9.37,.82,18.4,3.57)
   box(p,0,11.48,.61,64,.38,1.71,white)
   for(let j=-2;j<=2;j++){
     const h=18+8*Math.sin(j*2.7+s)
     box(p,j*16,h/2,-10,14,h,8,0x506171)
     for(let y=12;y<h;y+=2.8){
       box(p,j*16,y,-5.92,13.6,1.68,.2,0x20334b)
       for(let k=-2;k<=2;k++){
         const light=Math.floor(y*3+7*k+j*11)%5===0
         box(p,j*16+k*2.65,y,-5.8,2.31,1.38,.112,light?warm:0x718da3)
       }
     }
     box(p,j*16,h+.59,-9.5,7.85,1.18,3.59,steel)
   }
 }
}

// Entry doors sit behind a row of shatterable glass panels. Their backing
// wall, chrome posts and pay machines are permanent parts of the scenery.
export function lobby(p,deck,east){
 const accent=east?0xff8035:0x039f98,css=east?'#de571b':'#018b85'
 box(p,0,1.91,-.4,12.87,3.82,3.2,steel)
 box(p,0,1.45,1.214,12.81,2.9,.12,ink)
 for(let j=-2;j<=2;j++){
   const x=j*2.41
   const lift=Math.abs(j)===2
   box(p,x,1.36,1.33,2.39,2.72,.14,lift?silver:0x264359)
   for(const s of sides){
     const u=x+s*.546
     box(p,u,1.31,1.43,1.065,2.54,.09,lift?0x80919e:glass)
     if(!lift){
       box(p,u,.185,1.53,1.07,.368,.12,steel)
       box(p,u,1.21,1.54,1.034,.064,.092,white)
       box(p,x+s*.1,1.17,1.57,.042,.665,.096,silver)
       glazing(p,u,1.476,1.64,1.031,2.12)
     }
   }
   if(lift){
     box(p,x,2.43,1.512,.49,.21,.055,ink)
     sign(p,x,2.428,1.543,.38,.163,deck?'↑  2':'↑  1','#12222e','#8af6d7')
     box(p,x+1.139,1.36,1.546,.135,.483,.097,ink)
     for(const y of [1.24,1.425])box(p,x+1.14,y,1.602,.068,.068,.03,warm)
   }
   box(p,x-1.19,1.35,1.515,.069,2.71,.256,white)
 }
 box(p,0,3.08,1.48,12.86,.902,.39,ink)
 board(p,0,3.09,1.683,5.31,.796,east?'CENTRE ENTRANCE':'SHEPHERD’S BUSH',deck?'P2':'P1',css)
 for(const s of sides){
   sign(p,s*4.56,3.09,1.683,2.55,.615,'↑   LIFTS','#111e2e')
   box(p,s*6.243,1.452,1.478,.367,2.91,.467,accent)
 }
 box(p,0,3.583,1.863,13.175,.154,1.32,white)
 box(p,0,3.49,2.42,12.58,.042,.14,strip)
}
