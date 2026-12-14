import * as T from 'three'
import {box,cyl,orb,paint,batch,group} from './world.js'
import {halls,door,depth,halfWidth} from './night-spots.js'

const {PI,cos,sin,abs}=Math,turn=PI/2
const gold=0xc59251,ivory=0xffdfa6,ink=0x121426,timber=0x64332f,red=0xaa2329
function at(root,x,y,z,a=0){
 const p=group()
 p.position.set(x,y,z);p.rotation.y=a;root.add(p)
 return p
}
function light(color,power=3){
 const m=new T.MeshLambertMaterial({color})
 m.color.multiplyScalar(power)
 return m
}
function canvas(w,h,draw){
 return new T.MeshBasicMaterial({map:paint(w,h,draw)})
}
function image(p,x,y,z,w,h,material,a=0){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),material)
 m.position.set(x,y,z);m.rotation.y=a;p.add(m)
 return m
}
function text(c,str,x,y,size,w,col,font='D'){
 c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
 c.font=size+'px '+font;c.fillText(str,x,y,w)
}
function label(p,x,y,z,w,h,str,color,bg='#091526',a=0){
 const map=canvas(512,Math.max(36,Math.round(h/w*512)),(c,W,H)=>{
   c.fillStyle=bg;c.fillRect(0,0,W,H)
   text(c,str,W*.5,H*.535,H*.81,W*.93,color)
 })
 return image(p,x,y,z,w,h,map,a)
}
function circle(c,x,y,r,col){
 c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=col;c.fill()
}
function ring(p,x,y,z,r,t,color){
 return box(p,x,y,z,1,1,1,color,new T.TorusGeometry(r,t,6,48))
}
// Baked contact shadows, coloured pools and a different floor finish in each
// building. Details stay put when the street reflection passes the doorway.
function floorMap(h){
 const tiles=[['#211b48','#191735'],['#bdac94','#d1bca4'],['#60332c','#6d4033']][h.id]
 return canvas(1024,1024,(c,w)=>{
   c.scale(w/28,w/28)
   const n=h.id===2?112:28
   for(let i=0;i<n;i++)for(let j=0;j<28;j++){
     c.fillStyle=tiles[+(sin(i*24+j*47)>.23)]
     c.fillRect(i*28/n,j,28/n,1)
     c.strokeStyle='#0a112246';c.lineWidth=.016;c.strokeRect(i*28/n,j,28/n,1)
   }
   if(!h.id){
     for(let x=0;x<28;x++)for(let y=0;y<28;y++){
       c.save();c.translate(x+.5,y+.5);c.rotate(x*y+3*y)
       c.strokeStyle=(x+2*y)%3?'#e75ddf55':'#35e6ff66';c.lineWidth=.027
       c.strokeRect(-.08,-.08,.16,.16);c.restore()
     }
   }
   for(const x of [11,17]){
     c.fillStyle=h.id===1?'#38413c':h.accent
     c.fillRect(x,1,.053,27);c.fillRect(x+.13,1,.024,27)
   }
   for(let i=0;i<7;i++)for(const x of [6,22]){
     const g=c.createRadialGradient(x,i*4,0,x,i*4,4.2)
     g.addColorStop(0,(i%2?h.color:h.accent)+'47');g.addColorStop(1,'#ffffff00')
     c.fillStyle=g;c.fillRect(x-4.2,i*4-4.2,8.4,8.4)
   }
   for(const a of h.fixtures){
     c.save();c.translate(14+a.u,28-a.d);c.scale(.85*a.w,.86*a.l)
     const g=c.createRadialGradient(0,0,.31,0,0,1)
     g.addColorStop(0,'#060718b0');g.addColorStop(1,'#090b1900')
     c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
   }
 })
}
// A pair of scenic panels frames each stage. Screen-printed pixel sprites,
// brass sunbursts and an overlapping wave stencil identify the three halls.
function backdrop(h){
 return canvas(640,320,(c,W,H)=>{
   const base=['#201946','#174141','#7b201e'][h.id]
   c.fillStyle=base;c.fillRect(0,0,W,H)
   c.strokeStyle=h.accent;c.lineWidth=3
   if(!h.id){
     for(let j=0;j<28;j++){
       c.strokeStyle=j%2?'#832371':'#204b77'
       c.beginPath();c.moveTo(j*26,320);c.lineTo((j-6)*26,0);c.stroke()
     }
     for(let i=0;i<3;i++){
       const rows=['00100100','00011000','01111110','11011011','11111111','01000010','00100100']
       c.fillStyle=i===1?h.color:h.accent
       for(const [y,row] of rows.entries())for(let x=0;x<8;x++)
         if(row[x]==='1')c.fillRect(61+i*192+x*17,103+y*17,15,15)
     }
   }else if(h.id===1){
     c.lineWidth=2
     for(let i=0;i<75;i++){
       const a=PI*i/74
       c.beginPath();c.moveTo(320,320);c.lineTo(320+480*cos(a),320-480*sin(a));c.stroke()
     }
     for(const r of [260,217,178,161,123]){
       circle(c,320,320,r,h.color);circle(c,320,320,r-5,base)
     }
     for(let j=0;j<7;j++){
       const w=103-13*j
       c.fillStyle=j%2?base:h.color;c.fillRect(320-w,173+j*13,2*w,160)
     }
   }else{
     c.strokeStyle='#d2763c'
     for(let j=0;j<9;j++)for(let i=0;i<7;i++){
       const x=116*i-58*(j%2),y=49+40*j
       circle(c,x,y,58,base)
       for(let k=14;k<58;k+=10){c.beginPath();c.arc(x,y,k,PI,2*PI);c.stroke()}
     }
     circle(c,320,157,120,h.accent);circle(c,320,157,113,'#922221')
     for(let j=0;j<8;j++){
       const a=j*PI/4
       circle(c,320+62*cos(a),157+62*sin(a),24,h.accent)
     }
     circle(c,320,157,28,h.accent)
   }
   c.strokeStyle=h.accent;c.lineWidth=4;c.strokeRect(6,6,W-12,H-12)
 })
}
function architecture(p,h,bright,trim){
 const {id,color,accent,name}=h
 const dark=[0x241946,0x154544,0x49222a][id],wall=[0x291e51,0xcfbfae,0x8e3430][id]
 image(p,0,.001,-14,28,28,floorMap(h)).rotation.x=-turn
 box(p,0,5.02,-14,28,.21,28,id===1?0xc7b797:dark)
 box(p,0,2.5,-depth,28,5,.27,wall)
 const mural=backdrop(h)
 for(const s of [-1,1]){
   const m=image(p,9.62*s,2.56,-27.705,7.19,3.59,mural)
   m.scale.x=s
   box(p,14*s,2.5,-14,.26,5,28,wall)
   for(const y of [.16,1.05,4.44,4.77]){
     box(p,13.84*s,y,-14,.16,y===1.05?.077:.16,28,y===4.44?trim:dark)
     box(p,0,y,-27.83,27.83,.13,.16,dark)
   }
   for(const d of [1,6,10,14,18,22,26]){
     box(p,13.75*s,2.45,-d,.24,4.8,.12,dark)
     box(p,13.61*s,2.72,-d,.046,2.72,.06,bright)
   }
   // Open central portal flanked by recessed windows with brass mullions.
   const w=halfWidth-door
   box(p,s*(door+w/2),.4,0,w,.8,.25,dark)
   box(p,s*(door+w/2),2.15,0,w,2.68,.044,new T.MeshBasicMaterial({
     color:0x70c0eb,transparent:true,opacity:.105,depthWrite:false}))
   for(let i=0;i<5;i++){
     const x=s*(door+i*w/4)
     box(p,x,2.13,0,.17,4.26,.29,dark)
     box(p,x,2.15,.15,.052,3.2,.03,gold)
   }
   for(const y of [.27,.76,3.21]){
     box(p,s*(door+w/2),y,.16,w,.085,.09,y===.76?trim:gold)
   }
   for(const x of [door+.17,14.47]){
     box(p,s*x,2.46,0,x>10?2.2:.44,5,.52,dark)
     box(p,s*x,1.86,.3,.104,3.71,.076,bright)
   }
   box(p,s*door,1.69,0,.09,3.4,.46,trim)
   box(p,s*door,1.68,.24,.06,3.35,.03,bright)
   label(p,s*8.03,3.91,.69,7.52,.75,['PLAY    ◆    WIN    ◆    REPEAT','SCULPTURE     /     PRINT     /     LIGHT','TEA     ◆     DIM SUM     ◆     NOODLES'][id],accent)
   // Blade signs stay readable on approach along the pavement.
   const blade=at(p,s*5.1,3.3,1.38)
   box(blade,0,0,0,.18,1.17,2.31,dark)
   for(const a of [-1,1])label(blade,.099*a,0,0,2.21,.95,'OPEN',color,'#11162b',a*turn)
 }
 box(p,0,4.38,.02,30.9,1.73,.88,dark)
 box(p,0,4.84,.02,31,.11,1.27,trim)
 box(p,0,3.54,.01,30.5,.11,1.34,bright)
 box(p,0,4.19,.53,11,1.61,.31,ink)
 label(p,0,4.19,.699,10.85,1.52,name.toUpperCase(),color)
 label(p,0,3.8,-.46,4.6,.67,'‹   EXIT    /    STREET   ›','#c5fff4','#08564b',PI)
 for(let i=-17;i<=17;i++)orb(p,i*.31,3.49,.68,.094,.09,.092,trim)
 for(let i=0;i<7;i++){
   const z=-2-4*i
   box(p,0,4.81,z,27.8,.15,.23,dark)
   for(const x of [-8,0,8]){
     box(p,x,4.71,z,5.4,.047,.092,i%2?bright:trim)
     box(p,x,4.68,z-.16,4.75,.035,.041,trim)
   }
 }
 for(const x of [-10,-4.6,4.6,10]){
   box(p,x,4.69,-14,.28,.33,28,dark)
   box(p,x,4.5,-14,.072,.028,28,bright)
 }
 // A welcome desk with till, brass ribs and a clear view of the attendant.
 box(p,9,.55,-4.1,4.92,1.1,1.06,dark)
 for(let i=-18;i<=18;i++)box(p,9+i*.13,.58,-3.56,.046,.95,.07,i%3?wall:gold)
 box(p,9,1.12,-4.1,5.05,.11,1.16,id===1?ivory:gold)
 box(p,9,1.056,-3.56,5,.038,.05,trim)
 box(p,8,1.28,-4.16,.2,.41,.15,ink)
 box(p,8,1.51,-4.18,.79,.47,.11,ink).rotation.x=-.19
 label(p,9.94,1.41,-4.02,1.59,.47,['TOKENS','GUIDES','WELCOME'][id],color)
 for(const a of h.fixtures){
   if(a.type!=='column')continue
   const x=a.u,z=-a.d
   cyl(p,x,2.42,z,.63,4.84,.63,dark)
   for(const y of [.2,.61,3.92,4.34,4.53])cyl(p,x,y,z,.81,y===.2?.4:.096,.81,y===.2?dark:trim)
   for(const dir of [-1,1])box(p,x+.306*dir,2.21,z,.086,3.16,.075,bright)
 }
}
// Original screen prints for the gallery, also used as cabinet artwork.
function print(n){
 return canvas(384,512,(c,w,h)=>{
   const [paper,a,b,circleColor]=[
     ['#ffe8bc','#f24639','#113342','#ffb024'],['#94d7cd','#197783','#152d55','#f3dfc5'],
     ['#f8aa56','#bd3757','#2d1648','#fff9b5'],['#22314e','#426ebf','#f76348','#70ffe0'],
     ['#d5c0f1','#5767bc','#f44977','#ffe186'],['#f5d9b7','#abe0ba','#23593e','#ff873b']
   ][n%6]
   c.fillStyle=paper;c.fillRect(0,0,w,h)
   c.save();c.beginPath();c.rect(20,20,w-40,h-84);c.clip()
   circle(c,136+n%2*101,151,109,circleColor)
   for(let i=0;i<4;i++){
     c.fillStyle=[a,b,circleColor,b][i]
     c.beginPath();c.moveTo(0,h)
     for(let x=0;x<=w+8;x+=8)c.lineTo(x,205+i*75+sin(x*.017+n+i)*55)
     c.lineTo(w,h);c.fill()
   }
   for(let j=0;j<9;j++){
     const x=11+j*45,t=204+73*cos(3*j+n)
     c.fillStyle=b;c.fillRect(x,t,41,200)
     c.fillStyle=a
     for(let i=0;i<6;i++)c.fillRect(x+5,t+i*12+7,19,4)
   }
   c.restore()
   text(c,['BLUE HOUR','TIDELINE','SOLSTICE','MIDNIGHT','SOUTHBANK','GARDENS'][n%6],192,474,27,300,b)
 })
}
function gallery(p,dynamic,art,lightbox){
 // Recessed glass ceiling with brass glazing bars.
 for(let j=0;j<4;j++){
   const z=-5-6*j
   box(p,0,4.54,z,7.51,.11,5.52,0x193731)
   for(let i=-2;i<=2;i++){
     box(p,i*1.44,4.47,z,1.34,.084,5.21,lightbox)
     box(p,i*1.44,4.416,z,.043,.045,5.21,gold)
   }
   for(const d of [-2.51,-1.7,1.7,2.51])box(p,0,4.4,z+d,7.31,.055,.068,gold)
 }
 const frame=(x,y,z,w,h,a,n)=>{
   const g=at(p,x,y,z,a)
   box(g,0,0,0,w+.18,h+.18,.11,gold)
   box(g,0,0,.055,w+.092,h+.092,.048,ink)
   return image(g,0,0,.086,w,h,art[n])
 }
 for(const s of [-1,1]){
   for(let j=0;j<6;j++)frame(13.76*s,2.67,-4-4*j,1.91,2.56,-turn*s,(j+(s>0?2:0))%6)
   for(const d of [12,20]){
     const x=(d===12?11.7:7.5)*s
     if(d===20){
       box(p,x,.54,-d,4,.21,1.15,timber)
       for(const u of [-1.4,1.4])box(p,x+u,.22,-d,.21,.41,1.12,gold)
     }else{
       cyl(p,x,.32,-d,1.26,.64,1.26,ink)
       orb(p,x,1.17,-d,1.03,1.27,.91,s>0?gold:0x1b8676)
       cyl(p,x,1.72,-d,.54,.22,.54,gold)
     }
   }
 }
 box(p,-6,.44,-8,3.76,.88,1.56,ink)
 const printPanel=frame(-6,1.99,-8,1.74,2.33,0,0)
 for(const u of [-1.41,1.41])box(p,-6+u,1.53,-8,.064,3.06,.064,gold)
 cyl(p,6,.48,-14,2.1,.96,2.1,ink)
 cyl(p,6,.99,-14,2.21,.09,2.21,lightbox)
 const mobile=at(dynamic,6,2.21,-14)
 for(let i=0;i<4;i++){
   const loop=ring(mobile,0,0,0,1.11-i*.19,.076,i%2?gold:0x209592)
   loop.rotation.set(i*.61,i*.76,0)
 }
 const gem=box(mobile,0,0,0,1,1,1,lightbox,new T.IcosahedronGeometry(.37))
 box(p,0,.28,-25.8,11,.56,4,0x2d453f)
 box(p,0,2.47,-25.9,10.6,3.94,.35,0x163f43)
 const triptych=[-1,0,1].map((i,n)=>frame(3*i,2.46,-25.61,2.34,3.11,0,n+1))
 label(p,0,4.42,-25.59,5,.45,'P R I S M     /     L O N D O N','#ffda90')
 return (v,t)=>{
   printPanel.material=art[v[0]%6]
   mobile.rotation.y=v[1]%2?t*.96:.45
   gem.rotation.x=t*.47
   triptych.forEach((m,i)=>m.material=art[(i+1+v[2]*2)%6])
 }
}

function arcade(p,dynamic,bright,trim){
 const colors=['#59ffff','#ff67cc','#ffcc50','#8e8aff']
 const panels=colors.map((col,n)=>canvas(192,160,(c,w,h)=>{
   c.fillStyle='#161139';c.fillRect(0,0,w,h)
   for(let i=0;i<64;i++){c.fillStyle=colors[i%4];c.fillRect(i*97%w,i*67%h,2,2)}
   for(let j=0;j<3;j++)for(let i=0;i<6;i++){
     const x=12+i*30,y=16+j*23
     c.fillStyle=colors[(j+n)%4];c.fillRect(x+4,y,11,14);c.fillRect(x,y+4,19,7)
     c.fillStyle='#151238';c.fillRect(x+5,y+5,3,3);c.fillRect(x+11,y+5,3,3)
   }
   text(c,['STAR RUN','ORBIT','PIXEL 88','MIDNIGHT'][n],w/2,111,34,175,col)
   text(c,'PRESS START',w/2,144,13,130,'#ffffff','B')
 }))
 function cabinet(root,x,i){
   box(root,x,1.06,0,1.11,2.12,.91,ink)
   box(root,x,1.82,.44,1.11,.36,.32,0x783584)
   box(root,x,.82,.48,1.1,.14,.44,0x332d64)
   box(root,x,1.94,.615,.99,.135,.035,i%2?trim:bright)
   for(const a of [-1,1]){
     box(root,x+a*.537,1.04,.477,.044,2.04,.091,i%2?trim:bright)
     box(root,x+a*.17,.54,.469,.21,.18,.055,0x454071)
     box(root,x+a*.17,.54,.501,.035,.118,.016,trim)
   }
   cyl(root,x-.24,.975,.567,.047,.24,.047,0xb6c8f1)
   orb(root,x-.24,1.07,.567,.132,.132,.132,red)
   for(let j=0;j<3;j++)cyl(root,x+j*.125,.92,.572,.09,.067,.09,j===1?bright:trim)
   return image(root,x,1.31,.466,.94,.715,panels[i])
 }
 for(const s of [-1,1]){
   for(const d of [4,11.8,20]){
     const row=at(p,s*12.81,0,-d,-s*turn)
     for(let j=-1;j<=1;j++)cabinet(row,1.45*j,(j+Math.floor(d)+s)%4)
   }
   const x=s*6.8
   box(p,x,.38,-20,3.6,.54,1.53,0x5b2062)
   box(p,x,.924,-20.7,3.6,.77,.24,0x9f2b81)
   box(p,x,.23,-19.2,3.53,.048,.07,trim)
 }
 const monitor=cabinet(at(p,-6,0,-8),0,0)
 for(const s of [-1,1])cabinet(at(p,-6,0,-8),1.31*s,2+s)
 const wheel=at(dynamic,6,1.84,-13.69)
 box(p,6,.86,-14,.51,1.7,.51,ink)
 cyl(p,6,.29,-14,2.3,.58,2.3,0x61175d)
 ring(p,6,1.84,-13.69,1.24,.075,bright)
 const disc=new T.Mesh(new T.CircleGeometry(1.195,48),canvas(512,512,(c,w)=>{
   c.translate(w/2,w/2)
   for(let i=0;i<12;i++){
     c.beginPath();c.moveTo(0,0);c.arc(0,0,256,-PI/12,PI/12)
     c.fillStyle=colors[i%4];c.fill()
     c.save();c.translate(182,0);c.rotate(turn)
     text(c,String((i+1)*10),0,0,52,96,'#1a0d31');c.restore()
     c.rotate(PI/6)
   }
 }))
 wheel.add(disc)
 cyl(p,6,1.84,-13.61,.44,.12,.44,trim).rotation.x=turn
 box(p,6,3.08,-13.54,.25,.25,.12,ivory).rotation.z=PI/4
 // Synthwave stage, equalizer and illuminated dance floor.
 box(p,0,.2,-25.8,11,.4,4,ink)
 for(let i=0;i<3;i++)box(p,0,.08+.13*i,-23.78,10.89,.047,.095,i===1?trim:bright)
 const sunset=canvas(1024,384,(c,w,h)=>{
   const bg=c.createLinearGradient(0,0,0,h)
   bg.addColorStop(0,'#231052');bg.addColorStop(.8,'#cc3698');bg.addColorStop(1,'#31124c')
   c.fillStyle=bg;c.fillRect(0,0,w,h);circle(c,w/2,234,176,'#ffcd77')
   c.fillStyle='#a92890'
   for(let i=0;i<9;i++)c.fillRect(0,190+22*i,w,3+i*.82)
   text(c,'O R B I T',512,163,137,768,'#240c49')
   text(c,'P I C C A D I L L Y',512,245,31,500,'#ffffff','B')
 })
 image(p,0,2.67,-27.51,10.76,4.04,sunset)
 const bars=[]
 for(let i=-12;i<=12;i++){
   const b=box(dynamic,i*.41,.59,-25.14,.3,.38,.32,i%2?bright:trim)
   bars.push(b)
 }
 return (v,t,ago)=>{
   monitor.material=panels[v[0]&&ago[0]<.38?Math.floor(t*9)%4:0]
   // The pointer rests at the sector corresponding to the number on the HUD.
   wheel.rotation.z=turn+v[1]*5*PI/6-Math.max(0,1-ago[1]/2)**3*PI*(4+5/6)
   bars.forEach((b,i)=>{
     b.scale.y=v[2]%2?.49+1.37*(.5+.5*sin(i*.79+4*t)):.27+.16*cos(i*.58)
     b.position.y=.41+b.scale.y/2
   })
 }
}
function market(p,dynamic,bright,trim){
 const amber=light(0xff771a,2.7),leaf=0x077766
 const silk=new T.MeshBasicMaterial({color:0xff5529})
 const canopy=at(dynamic,0,0,0)
 // Stepped brackets over a pair of lacquered doors, with silk lanterns.
 for(const s of [-1,1]){
   for(let j=0;j<4;j++)box(p,s*3.4,2.91+j*.14,.47,1.12+j*.24,.114,.78,j%2?gold:red)
   orb(p,s*3.46,2.35,.79,.75,.96,.75,amber)
   for(const y of [1.91,2.78])cyl(p,s*3.46,y,.79,.37,.112,.37,gold)
   cyl(p,s*3.46,1.66,.79,.11,.46,.11,red)
 }
 // Hand-ribbed lanterns, with lacquered collars and gold tassels.
 for(let i=0;i<5;i++){
   const d=4.2+i*4.8
   box(p,0,4.48,-d,24,.069,.068,0x442120)
   for(let j=-3;j<=3;j++){
     const x=j*3.21,y=3.77+.041*j*j
     cyl(p,x,4.27,-d,.035,.63,.035,gold)
     orb(canopy,x,y,-d,.85,.9,.85,silk)
     for(const k of [-1,1])cyl(p,x,y+k*.42,-d,.32,.121,.32,gold)
     for(let k=-2;k<=2;k++)
       ring(p,x,y+k*.15,-d,.423*Math.sqrt(1-(k/3)**2),.014,0xc7361b).rotation.x=turn
     cyl(p,x,y-.61,-d,.067,.312,.067,red)
   }
 }
 const lacquer=0x822c27
 for(const s of [-1,1]){
   for(const d of [11.9,20]){
     const stall=at(p,s*12,0,-d,-s*turn),plank=(s>0)===(d===20)?red:leaf
     box(stall,0,.53,0,5.6,1.06,2.84,plank)
     box(stall,0,1.09,0,5.79,.16,3.21,timber)
     box(stall,0,1.04,1.476,5.61,.07,.06,amber)
     for(const k of [-1,1]){
       box(stall,k*2.67,1.5,1.36,.13,3,.13,gold)
       for(let j=0;j<3;j++){
         const u=k*(.64+j*.75)
         cyl(stall,u,1.25,.95,.65,.16,.65,ivory)
         for(let n=0;n<6;n++)orb(stall,u+.16*sin(n*1.1),1.36,.95+.16*cos(n*1.1),.17,.162,.17,j===0?0xffdd95:j===1?0xe46228:leaf)
       }
     }
     box(stall,0,3.09,.12,5.93,.16,3.3,plank)
     for(let i=-13;i<=13;i++)cyl(stall,i*.214,3.19,.12,.148,3.33,.148,timber).rotation.x=turn
     label(stall,0,2.7,1.807,5.77,.69,d===20?(s>0?'LOTUS TEA':'SEVEN SPICES'):(s>0?'LANTERN NOODLES':'MOON DUMPLINGS'),'#ffe8b6',s>0?'#135655':'#8f251f')
   }
   const u=s*6.8
   cyl(p,u,.46,-20,.31,.92,.31,gold)
   cyl(p,u,.87,-20,2.24,.14,2.24,timber)
   for(let i=0;i<6;i++){
     const x=1.49*sin(i*PI/3),z=1.35*cos(i*PI/3)
     cyl(p,u+x,.24,-20+z,.39,.48,.39,timber)
     cyl(p,u+x,.52,-20+z,.58,.13,.58,red)
     cyl(p,u+.42*x,.97,-20+.42*z,.365,.082,.365,ivory)
   }
 }
 box(p,-6,.58,-8,3.63,1.16,1.65,lacquer)
 box(p,-6,1.22,-8,3.73,.1,1.74,gold)
 for(let i=-2;i<=2;i++){
   const x=-6+.65*i
   cyl(p,x,1.49,-8,.36,.47,.36,amber)
   for(const y of [1.24,1.72])cyl(p,x,y,-8,.43,.073,.43,timber)
 }
 box(p,6,.57,-14,3.64,1.14,2,leaf)
 box(p,6,1.16,-14,3.8,.09,2.16,ivory)
 for(const j of [-1,1]){
   orb(p,6+j,1.53,-14,.82,.67,.82,0x7ad3ac)
   ring(p,6+j*1.39,1.63,-14,.24,.044,gold)
   cyl(p,6+j,1.87,-14,.39,.068,.39,gold)
   cyl(p,6+j*.59,1.66,-14,.138,.62,.138,0x7ad3ac).rotation.z=j*.72
 }
 cyl(p,6,1.41,-13.61,.49,.385,.49,ivory)
 const tea=cyl(dynamic,6,1.66,-13.61,.425,.065,.425,0x873c16)
 const steam=Array.from({length:7},()=>orb(dynamic,6,2,-13.61,.066,.077,.076,0xffedcf))
 box(p,0,.24,-25.8,10.92,.46,3.96,timber)
 for(const x of [-4,-2.4,2.4,4]){
   cyl(p,x,2.33,-25.5,.35,4.31,.35,lacquer)
   for(const y of [.67,3.67,4.16])cyl(p,x,y,-25.5,.42,.13,.42,gold)
 }
 for(const y of [4.06,4.39])box(p,0,y,-25.5,10.73,.21,.44,gold)
 const gong=at(dynamic,0,2.49,-25.38)
 cyl(gong,0,0,0,3.48,.32,3.48,gold).rotation.x=turn
 for(const r of [1.71,1.57,1.06,.55])ring(gong,0,0,.17,r,.049,r>1.6?ink:0xfacd5f)
 orb(gong,0,0,.19,.99,.99,.32,0x96552d)
 return (v,t,ago)=>{
   silk.color.setHex(v[0]%2?0xff931b:0xff4c21).multiplyScalar(v[0]%2?3.3:1)
   gong.rotation.x=ago[2]<5?sin(10*ago[2])*Math.exp(-1.3*ago[2])*.46:0
   tea.visible=v[1]>0
   steam.forEach((m,i)=>{
     m.visible=ago[1]<9
     if(m.visible){
       const y=(ago[1]*.75+i*.15)%1
       m.position.set(6+sin(t*3+i)*.1,1.72+y,-13.61)
       m.scale.setScalar(.09*(1-y*y))
     }
   })
 }
}

// A repeated span across the street also picks out the venues from a car.
// Keep all the cables and pendants above the double-deckers. The three
// spans share one batch of vertex-coloured geometry, including the bulbs.
function streetLights(scene,h){
 const p=group(),root=at(scene,h.x+14.5,0,h.z)
 const bulb=light(h.color,4),rim=light(h.accent,3.6)
 const fire=light('#ff4321',4),edge=light('#ffbc46',2.6)
 const height=x=>7.74+.012*x*x
 for(let i=-15;i<15;i++){
   const x=i+.5,y=height(x)
   box(p,x,y,0,1.09,.045,.045,ink).rotation.z=Math.atan(x*.024)
   for(const u of [x-.23,x+.23]){
     box(p,u,height(u)-.127,0,.034,.24,.034,ink)
     box(p,u,height(u)-.24,0,.087,.144,.087,h.id===2?edge:i%2?bulb:rim)
   }
 }
 const jewel=new T.OctahedronGeometry(.5),circle=new T.TorusGeometry(.6,.033,4,24)
 for(let i=-4;i<=4;i++){
   const x=i*3,y=height(x),k=1.12-.14*abs(i%3)
   const q=at(p,x,y-1.29,0)
   box(q,0,.88,0,.039,.88,.039,ink)
   if(h.id===2){
     orb(q,0,0,0,1.04*k,1.37*k,1.04*k,fire)
     for(let j=-3;j<=3;j++){
       const d=(1.061-.045*j*j)*k
       cyl(q,0,.18*j*k,0,d,.031,d,j%3?red:edge)
     }
     for(const s of [-1,1])cyl(q,0,s*.61*k,0,.54*k,.12,.54*k,gold)
     cyl(q,0,-.84*k,0,.088,.46,.088,edge)
   }else if(h.id===1){
     box(q,0,0,0,k,k,k,bulb,circle)
     box(q,0,0,0,k,k,k,rim,circle).rotation.y=PI*.32
     box(q,0,0,0,.54*k,.92*k,.54*k,bulb,jewel)
   }else{
     const c=i%2?bulb:rim
     for(let j=0;j<8;j++){
       const a=j*PI*.25
       box(q,.36*k*sin(a),.36*k*cos(a),0,.092,k*(j%2?.36:.82),.094,c).rotation.z=-a
     }
     box(q,0,0,0,.53,.73,.53,i%2?rim:bulb,jewel)
   }
 }
 batch(p)
 root.add(p)
 for(const s of [-1,1]){
   const span=p.clone()
   span.position.z=19*s
   root.add(span)
 }
 return (cam,t)=>{
   root.visible=Math.hypot(cam.position.x-root.position.x,cam.position.z-h.z)<scene.fog.far+24
   if(root.visible)for(const span of root.children){
     span.rotation.y=.007*sin(t*1.24+span.position.z*.15)
   }
 }
}

// Nearby, each building has a single static shell plus independently animated
// exhibits. Only the markers and active exhibits need a per-frame update.
function makeHall(scene,h,s){
 const root=at(scene,h.x,.156,h.z,turn),p=at(root,0,0,0),dynamic=at(root,0,0,0)
 root.name=h.name
 const main=light(h.color),accent=light(h.accent)
 const street=streetLights(scene,h)
 architecture(p,h,main,accent)
 const show=h.id===0?arcade(p,dynamic,main,accent):
   h.id===1?gallery(p,dynamic,Array.from({length:6},(_,i)=>print(i)),accent):market(p,dynamic,main,accent)
 for(const [i,station] of h.stations.entries()){
   if(i===2)continue
   const u=station.u,d=station.d+1.59
   label(p,u,.63,-d,3.11,.4,station.label.toUpperCase(),h.color)
 }
 batch(p)
 const markers=h.stations.map(q=>{
   const g=at(root,q.u,0,-q.d)
   const material=new T.MeshBasicMaterial({color:h.color})
   const target=ring(g,0,.031,0,.98,.03,material)
   target.rotation.x=turn
   const gem=box(g,0,.84,0,.177,.285,.177,material,new T.OctahedronGeometry())
   return {q,material,gem}
 })
 return (cam,visible)=>{
   street(cam,s.time)
   root.visible=visible
   if(!visible)return
   const t=s.time,v=h.stations.map(q=>s.visits[q.index]),ago=h.stations.map(q=>t-s.changed[q.index])
   show(v,t,ago)
   for(const {q,material,gem} of markers){
     material.color.set(s.visits[q.index]?'#88ff88':h.color).multiplyScalar(2.4)
     gem.rotation.y=t*1.57
     gem.position.y=.9+.12*sin(t*3+q.index)
     gem.visible=!s.visits[q.index]&&Math.hypot(q.x-s.focus.x,q.z-s.focus.z)>1.7
   }
 }
}
export function nightArt(scene,s){
 const render=[]
 return cam=>{
   for(const h of halls){
     const visible=Math.hypot(cam.position.x-h.x+14,cam.position.z-h.z)<scene.fog.far+24
     if(visible)render[h.id]??=makeHall(scene,h,s)
     render[h.id]?.(cam,visible)
   }
 }
}
