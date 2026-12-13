import {fragile} from './breakables.js'
import * as T from 'three'
import {batch,group,box,orb,cyl,round,pi,sign,paint,blockers,shadow} from './world.js'
const claret=0x7e2437,steel=0x1c3742,brass=0xb68a4a,linen=0xffefcd,wood=0x8f5530,teal=0x19403e
const solid=(x,z,w,d,h)=>blockers.push({x,z,w,d,h})
function animate(scene,f){
 const earlier=scene.userData.animate
 scene.userData.animate=t=>{earlier?.(t);f(t)}
}
function placard(p,x,y,z,w,h,angle,map){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 m.position.set(x,y,z);m.rotation.y=angle;p.add(m);return m
}
// Hand-lettered, two-colour local adverts.
const prints=[]
function poster(i){
 if(prints[i])return prints[i]
 return prints[i]=paint(420,660,(c,w,h)=>{
   const [base,accent,word,sub]=[
    ['#802537','#ffba42','Brixton','LIVE AT THE RITZ'],
    ['#104341','#e5b263','CROWN','AUTUMN COLLECTION'],
    ['#303053','#e35238','LONDON','SOUTH OF THE RIVER'],
    ['#b83f34','#ffcd67','BLOOM','FRESH IN SEASON']
   ][i]
   c.fillStyle=base;c.fillRect(0,0,w,h)
   c.strokeStyle=accent;c.lineWidth=3;c.strokeRect(15,15,w-30,h-30)
   c.fillStyle=accent;c.beginPath();c.arc(210,308,155,0,pi*2);c.fill()
   c.textAlign='center';c.font='bold 23px B';c.fillText('S   W   9     /     L O N D O N',210,59)
   c.fillStyle='#fff6da';c.font='96px D';c.fillText(word,210,149,350)
   c.save();c.translate(210,310)
   if(i===0){
     c.fillStyle='#171829';c.beginPath();c.arc(0,0,144,0,pi*2);c.fill()
     c.lineWidth=1;c.strokeStyle='#70657a'
     for(let r=50;r<140;r+=5){c.beginPath();c.arc(0,0,r,.25,5.8);c.stroke()}
     c.fillStyle=base;c.beginPath();c.arc(0,0,48,0,pi*2);c.fill()
     c.fillStyle='white';c.fillRect(-4,-4,8,8)
   }else if(i===1){
     c.fillStyle=base;c.font='250px serif';c.fillText('♛',0,70)
   }else if(i===2){
     for(let j=0;j<23;j++){
       const r=Math.sin(j*1.56)*41+54
       c.fillStyle=j%2?'#211d33':'#454263';c.fillRect(j*16-184,90-r,16,r+58)
       c.fillStyle='#ffa461';for(let k=0;k<r/7;k++)c.fillRect(j*16-178,100-r+k*8,5,3)
     }
     c.fillStyle=base;c.fillRect(-81,-84,54,227)
     c.beginPath();c.moveTo(-90,-81);c.lineTo(-54,-164);c.lineTo(-20,-81);c.fill()
     c.fillStyle='#fff1c6';c.beginPath();c.arc(-54,-52,18,0,pi*2);c.fill()
     c.fillRect(-185,161,370,5)
   }else{
     for(let j=0;j<12;j++){c.rotate(pi/6);c.fillStyle=j%2?'#fef2d6':'#c32c47';c.beginPath();c.ellipse(0,76,28,65,0,0,2*pi);c.fill()}
     c.fillStyle=base;c.beginPath();c.arc(0,0,32,0,pi*2);c.fill()
   }
   c.restore()
   c.fillStyle='#fff7d3';c.font='42px D';c.fillText(sub,210,539,358)
   c.fillStyle=accent;c.fillRect(57,561,306,3);c.font='21px B';c.fillText('B R I X T O N    •    2 0 2 6',210,608)
 })
}
export function windowDressing(p,i,w){
 const gold=0xdbb87c
 for(const s of [-1,1]){
   box(p,w*.152*s,1.552,.048,.084,3.1,.067,teal)
   box(p,.109*s,1.192,.124,.037,.584,.043,gold)
   box(p,w*.308*s,2.799,-.65,2.1,.049,.075,linen)
   for(let j=0;j<3;j++){
     const x=w*.307*s+(j-1)*.643
     cyl(p,x,2.732,-.61,.16,.195,.16,brass)
     cyl(p,x,2.639,-.61,.143,.012,.143,linen)
   }
   const x=s*(w*.5-.958)
   box(p,x,1.729,-.146,1.18,1.89,.066,brass)
   placard(p,x,1.73,-.104,1.119,1.78,0,poster((i+(s===1?1:0))%4))
   for(let j=0;j<3;j++)box(p,s*(w*.29+j*.38),.141,-.143,.361,.254,.148,[claret,teal,wood][j])
 }
}
// A working line above Brixton, with iron latticework and tiled abutments.
export function viaduct(scene,p){
 const z=-22.9
 box(p,0,6.03,z,38,.781,4.05,0x303943)
 for(let s of [-1,1]){
   const x=s*13.25
   box(p,x,2.98,z,1.19,5.96,3.72,0x8b503e)
   solid(x,z,1.28,3.82,6.36)
   for(let y of [.21,1.17,4.62,5.48])box(p,x,y,z,1.35,.152,3.88,0xb79872)
   box(p,0,6.22,z+s*2.04,35,1.38,.113,steel)
   for(const h of [5.56,6.86])box(p,0,h,z+s*2.12,35,.12,.14,0x49817b)
   for(let j=-10;j<=10;j++){
     const pos=j*1.56
     box(p,pos,6.19,z+s*2.133,.074,1.29,.091,0x609087)
     box(p,pos+.78,6.19,z+s*2.126,.079,1.95,.086,0x40746e).rotation.z=j%2?.91:-.91
     for(const h of [5.69,6.74])box(p,pos,h,z+s*2.19,.094,.088,.064,0xc79f67)
   }
   for(const d of [-1,1]){
     box(p,x,2.943,z+d*1.882,1.099,1.82,.067,steel)
     placard(p,x,2.943,z+d*1.927,1.011,1.61,d>0?0:pi,poster(d===s?0:2))
     box(p,s*11.198,4.71,z+d*1.68,.26,4.61,.262,steel).rotation.z=-s*1.12
   }
   box(p,0,6.23,z+s*2.22,10.57,1.14,.113,brass)
   sign(p,0,6.23,z+s*2.29,10.45,1.035,'B R I X T O N     •     S W 9','#183637','#ffe6aa',s===1?0:pi)
 }
 const train=group()
 train.position.set(0,6.81,z);scene.add(train)
 for(let n=-2;n<=2;n++){
   const x=n*13.46
   round(train,x,1.27,0,13.26,2.65,2.85,0xeae4dc,.23)
   round(train,x,2.526,0,13,.35,2.67,0x7c8991,.16)
   for(let s of [-1,1]){
     box(train,x,.33,s*1.432,13.03,.54,.02,0x173881)
     box(train,x,.644,s*1.436,13.03,.085,.03,0xd52a30)
     for(let j=-4;j<=4;j++){
       const door=Math.abs(j)===2
       const X=x+j*1.416
       if(door)box(train,X,1.187,s*1.442,1.46,2.38,.036,0xcb2431)
       box(train,X,1.606,s*1.477,1.24,.998,.068,0x1b2d40)
       box(train,X,1.61,s*1.52,1.127,.879,.035,(j+n)%3?0x667e90:0xe2bb81)
       box(train,X,1.61,s*1.545,.042,1,.022,steel)
       if(door)box(train,X,1.12,s*1.56,.033,2.24,.031,0x681727)
     }
   }
 }
 batch(train)
 animate(scene,t=>{train.position.x=(t*10.5+25)%132-66;train.updateMatrix()})
}
export function streetDetails(scene,p){
 viaduct(scene,p)
 for(const s of [-1,1])for(let z of [-26,-10,10,25])bistro(p,(Math.abs(z)>20?9.2:8.55)*s,z,s)
 for(const s of [-1,1]){
   for(const z of [-31,-17,-8,3,14,25,34]){
     const x=5.9*s
     box(p,x,.021,z,.44,.025,.726,0x20242f)
     for(let j=-3;j<=3;j++)box(p,x,.039,z+j*.087,.39,.015,.031,0x696666)
     box(p,s*6.05,.057,z,.132,.085,8.87,0xafa598)
   }
   for(let z of [-18,17]){
     const x=s*6.64
     cyl(p,x,1.91,z,.092,3.82,.092,steel)
     const ring=box(p,x,3.54,z,1,1,1,0xd5202e,new T.TorusGeometry(.364,.075,6,32))
     box(p,x,2.692,z,.915,.787,.114,0xf5ede2)
     for(let j of [-1,1]){
       sign(p,x,3.536,z+j*.08,1.028,.239,'BUS STOP','#a91521','#ffffff',j>0?0:pi)
       sign(p,x,2.874,z+j*.062,.872,.22,'High Street','#172d40','#fffffa',j>0?0:pi)
       sign(p,x,2.581,z+j*.062,.878,.273,'35   59   159','#f3ead8','#201e28',j>0?0:pi)
     }
     solid(x,z,.126,.126,3.84)
   }
   for(let i=-2;i<12;i++){
      const q=group();q.position.set(s*15.253,0,-36+i*8);q.rotation.y=-s*pi/2;p.add(q)
      cyl(q,-3.571,5.15,0,.117,10.3,.117,steel)
      for(let j=0;j<6;j++)cyl(q,-3.571,j*1.68+.48,0,.159,.094,.159,steel)
      box(q,-2.86,2.79,.5,.063,.047,1.21,steel)
      box(q,-2.86,2.344,.8,.096,.82,.84,brass)
      for(let j of [-1,1])placard(q,-2.86+j*.056,2.35,.8,.723,.741,j*pi/2,poster((i+4)%4))
      for(let j of [-1,1])placard(q,j*2.9,1.538,.014,.71,1.17,0,poster((i+4+(j>0?1:2))%4))
   }
 }
}
export function bistro(root,x,z,s){
 const p=group();root.add(p);p.position.set(x,0,z);p.rotation.y=s>0?-pi/2:pi/2
 fragile(p,'table',[1.18,1.18,.815])
 cyl(p,0,.774,0,1.189,.063,1.189,wood)
 cyl(p,0,.733,0,1.17,.034,1.17,brass)
 cyl(p,0,.366,0,.112,.721,.112,steel)
 cyl(p,0,.042,0,.582,.081,.582,steel)
 for(let j of [-1,1]){
   const seat=group();p.add(seat);seat.position.x=j*.825;seat.rotation.y=-j*1.475
   fragile(seat,'chair',[.528,.546,1.0])
   shadow(seat,0,0,.86,.76)
   cyl(seat,0,.48,0,.528,.086,.528,wood)
   for(const a of [-1,1]){
     for(const b of [-1,1])cyl(seat,a*.179,.247,b*.18,.038,.494,.038,brass).rotation.x=-b*.111
     cyl(seat,a*.209,.749,-.174,.038,.515,.038,brass)
   }
   for(let i=0;i<2;i++)round(seat,0,.859+i*.112,-.185,.527,.091,.053,wood,.012)
   const cup=group();p.add(cup);cup.position.set(j*.348,0,.052)
   fragile(cup,'cup',null,p)
   cyl(cup,0,.819,0,.237,.017,.237,linen)
   cyl(cup,0,.877,0,.138,.109,.138,linen)
   cyl(cup,0,.933,0,.116,.006,.116,0x683323)
   box(cup,j*.064,.885,0,1,1,1,linen,new T.TorusGeometry(.035,.009,5,10))
   const tumbler=group();p.add(tumbler);tumbler.position.set(.146*j,0,.3)
   fragile(tumbler,'cup',null,p)
   cyl(tumbler,0,.913,0,.103,.209,.103,0x9cd1d5)
   cyl(tumbler,0,.891,0,.109,.13,.109,j>0?0xeab037:0xcb5351)
   cyl(tumbler,0,1.014,0,.115,.014,.115,linen)
   cyl(tumbler,0,1.023,0,.097,.012,.097,0x466975)
   cyl(tumbler,.025,1.068,0,.013,.134,.013,linen).rotation.z=-.253
 }
 const vase=group();p.add(vase);fragile(vase,'cup',null,p)
 cyl(vase,.073,.937,-.169,.127,.267,.127,teal)
 for(let i=0;i<6;i++){
   let a=i*2.4
   cyl(vase,.073+.032*Math.cos(a),1.089,-.169+.03*Math.sin(a),.016,.24,.016,0x477335).rotation.z=.26*Math.cos(a)
   orb(vase,.073+.068*Math.cos(a),1.192+.023*Math.sin(i*1.94),-.169+.062*Math.sin(a),.086,.083,.083,i%2?claret:0xfabd7d)
 }
 shadow(p,0,0,1.49,1.48)

}
function leafyPot(p,x,z){
 const terracotta=0xb95231
 box(p,x,.424,z,1,1,1,terracotta,new T.CylinderGeometry(.495,.354,.787,24))
 cyl(p,x,.794,z,1.052,.131,1.052,0xc76843)
 cyl(p,x,.717,z,1.016,.021,1.016,brass)
 cyl(p,x,.866,z,.921,.039,.921,0x402c24)
 for(let i=0;i<28;i++){
   const a=i*2.4,l=i<18?.52+.24*Math.sin(i*13):.29
   const h=(i<18?.446:.66)+.165*Math.sin(i*1.592)
   const pos=[],tex=[],ix=[]
   for(let j=0;j<=8;j++){
     const t=j/8,v=.86+h*Math.sin(t*(i<18?2.65:1.45)),r=l*t
     for(let k=-1;k<=1;k++){
       let w=k*.123*Math.sin(t*pi)**.73
       pos.push(x+Math.sin(a)*r+Math.cos(a)*w,v-.45*Math.abs(w),z+Math.cos(a)*r-Math.sin(a)*w)
       tex.push(t,k*.5+.5)
       if(j&&k<1){
         let u=j*3+k+1
         ix.push(u-3,u,u+1,u-3,u+1,u-2,u+1,u,u-3,u-2,u+1,u-3)
       }
     }
   }
   let g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));g.setIndex(ix)
   g.computeVertexNormals()
   const normal=g.attributes.normal
   for(let k=0;k<normal.count;k++)normal.setXYZ(k,Math.sin(a)*.6,.8,Math.cos(a)*.6)
   box(p,0,0,0,1,1,1,[0x477c2d,0x175336,0x317235,0x729735][i%4],g)
 }
 solid(x,z,1.01,1.01,.895)
}
export function arcadeDetails(scene,root){
 const clockHands=[]
 const bulbs=new T.MeshBasicMaterial({color:0xffefc3})
 for(let s of [-1,1]){
   for(let z of [-24,24])bistro(root,12.366*s,z,s)
   for(let z of [-11,11])bistro(root,9.133*s,z,s)
   for(let z of [-19,19,-8,8])leafyPot(root,8.985*s,z)
   for(let z of [-29,-21,21,29]){
     for(let k=-1;k<=1;k++){
       const h=3.411+.35*Math.sin(k*2.4),x=9.629*s+k*.588
       cyl(root,x,(4.26+h)*.5,z,.024,4.26-h,.024,brass)
       cyl(root,x,h,z,.149,.176,.149,brass)
       orb(root,x,h-.211,z,.408,.408,.408,bulbs)
     }
   }
   for(let f of [-1,1]){
     const hand=group()
     hand.position.set(0,6.02,7*s+f*.196)
     box(hand,0,.449,0,.021,1.294,.017,0xad3231)
     cyl(hand,0,0,0,.154,.038,.154,brass).rotation.x=pi/2
     batch(hand);scene.add(hand);clockHands.push({hand,f})
   }
   for(let z of [-22.6,22.6]){
     box(root,s*7.346,4.517,z,.063,.29,4.17,teal)
     sign(root,s*7.307,4.521,z,3.961,.245,z>0?'THE TEA ROOM    •    LEVEL 1':'CROWN TERRACE    •    LEVEL 1','#19403e','#ffe8a5',-s*pi/2)
   }
 }
 animate(scene,t=>{for(let {hand,f} of clockHands){
   hand.rotation.z=-f*Math.floor(t+14)*pi/30;hand.updateMatrix()
 }})
}
let spray
export function tree(p,x,z,height=1){
 if(!spray)spray=paint(384,384,c=>{
   // Leaflets branch from a central vein, with daylight between the tips.
   for(let j=0;j<13;j++){
     const angle=2.4*j
     c.save();c.translate(192,192);c.rotate(angle)
     const reach=108+Math.random()*69
     c.strokeStyle='#534a36';c.lineWidth=2.4
     c.beginPath();c.moveTo(0,0);c.lineTo(0,reach);c.stroke()
     for(let i=0;i<42;i++){
       const h=Math.random()
       c.save();c.translate((Math.random()-.5)*(1-h*.72)*108,reach*h)
       c.rotate(Math.random()*2.9-1.45)
       const g=Math.floor(114+79*h+62*Math.random())
       c.fillStyle='rgb('+g+','+g+','+Math.round(g*.88)+')'
       c.beginPath();c.ellipse(0,6,5+Math.random()*4,9+Math.random()*9,.2,0,pi*2);c.fill()
       c.restore()
     }
     c.restore()
   }
 })
 const local=group();p.add(local);local.position.set(x,0,z)
 const scale=1.04+.19*Math.sin(x*2.34-z)
 local.scale.set(scale,height,scale)
 for(let i=0;i<11;i++){
   const b=group();b.rotation.y=i*2.4+x;local.add(b)
   const h=3.41+i%4*.304
   cyl(b,.659,h,0,.176,2.098,.16,0x564231).rotation.z=-.757
   cyl(b,1.53,h+1.13,0,.085,1.127,.085,0x4a3427).rotation.z=-.58
   const spread=1.12+1.19*Math.random()
   for(let j=0;j<7;j++){
     const a=j*2.4,t=Math.sin(j*.79),r=1.175*Math.sqrt(1-t*t)
     const mat=new T.MeshLambertMaterial({color:[0xaabb53,0x62793b,0x91b344,0x517633,0xabb557][(i+j)%5],map:spray})
     const q=new T.Mesh(new T.PlaneGeometry(2.17,2.04),mat)
     q.position.set(spread+r*Math.sin(a),h+1.647+t*1.32+.26*Math.sin(2.7*i),r*Math.cos(a))
     q.rotation.set(-.74*t,a,.74*i,'YXZ');b.add(q)
   }
 }
}
export function foliage(root){
 for(let o of root.children)if(o.material?.map===spray&&spray){
   o.material.side=T.DoubleSide;o.material.alphaTest=.46
   o.material.onBeforeCompile=shader=>{
     shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=.067*sin(wind*2.2+position.y+position.z*1.72);')
     shader.uniforms.wind=wind
   }
 }
}
export const wind={value:0}
