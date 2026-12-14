import {hint as controlHint} from './bindings.js'
// Both ends use the same red and green shopfront and a till facing the court.
import * as T from 'three'
import {group,box,paint,blockers,batch,sign,pi,shadow} from './world.js'
import {orderCount} from './progression.js'
const front=53,width=5.24
const distance=p=>Math.hypot(p.x,front-Math.abs(p.z))
export function atShop(p){
 return Math.abs(p.z)<front&&distance(p)<2.85
}
export function shopHint(p,button,usingPad){
 const d=distance(p),near=atShop(p)
 button.hidden=!!p.dead||d>8.7
 if(button.hidden)return
 button.disabled=!near
 const count=orderCount()
 const label=(near?('[ '+controlHint('match',usingPad?2:'KeyF')+' ]  '):'£  ')+(count?'COLLECT ORDER':'BOSSMAN’S')+(near?'':'  ·  '+Math.ceil(d)+' m')
 if(button.textContent!==label)button.textContent=label
}
export function markShops(c){
 c.save()
 c.textAlign='center';c.textBaseline='middle'
 for(const s of [-1,1]){
   c.save();c.translate(0,s*front)
   // Keep the pound sign upright as the radar rotates.
   const m=c.getTransform()
   c.rotate(-Math.atan2(m.b,m.a))
   c.fillStyle='#09291e';c.strokeStyle='#ffdc58';c.lineWidth=.19
   c.beginPath();c.arc(0,0,1.67,0,pi*2);c.fill();c.stroke()
   c.font='2.6px B';c.fillStyle='#ffdc58';c.fillText('£',0,0)
   c.restore()
 }
 c.restore()
}

let shelves
function stock(){
 return shelves??=new T.MeshBasicMaterial({map:paint(1536,576,(c,w,h)=>{
   const rect=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x,y,a,b)}
   const labels=['#e8a129','#d75739','#314d92','#178161','#d9e9dc','#862738','#efc327']
   const glass=['#2f643c','#663717','#b16730','#617f77','#394355']
   rect(0,0,w,h,'#171b1b')
   for(let row=0;row<4;row++){
     const y=row*144
     const halo=c.createLinearGradient(0,y,0,y+141)
     halo.addColorStop(0,'#fff4bc');halo.addColorStop(.1,'#cf9856');halo.addColorStop(1,'#302018')
     rect(0,y,w,142,halo)
     for(let i=0;i<48;i++){
       const x=i*32+2,t=Math.floor(i/3)+row*7
       const bottle=row<2||t%3===1
       const a=y+130-(bottle?71+t%3*7:87)
       const shade=bottle?glass[t%5]:labels[t%7]
       if(bottle){
         rect(x+8,a-25,12,30,shade);rect(x+7,a-28,14,10,labels[(t+1)%7])
         rect(x+4,a-6,20,8,shade)
       }
       rect(x,a,28,y+130-a,shade)
       rect(x+1,a+11,26,41,labels[(t*5+2)%7])
       rect(x+4,a+17,20,3,'#fff1c7')
       rect(x+7,a+23,14,2,'#fff1c7')
       rect(x+5,a+34,18,10,'#22100f77')
       rect(x+3,a-1,3,y+125-a,'#ffffe247')
       rect(x+22,a,6,y+130-a,'#1e11134a')
       if(bottle)rect(x+10,a-22,2,23,'#fff7dc57')
     }
     rect(0,y+130,w,14,'#25251f')
     for(let i=0;i<16;i++){
       rect(i*96+29,y+131,42,12,'#fff0bd')
       c.fillStyle='#1f1613';c.font='11px B';c.fillText('£'+(row+i%4+1)+'.99',i*96+35,y+141)
     }
   }
   for(let i=0;i<5;i++)rect(i*w/4-6,0,12,h,'#152123')
   c.transform(1,0,-.34,1,0,0)
   for(let x=90;x<1800;x+=386){rect(x,0,57,h,'#deffff16');rect(x+68,0,14,h,'#ffffff12')}
 })})
}
export function counters(stage,height){
 const green=0x104838,cream=0xffedc3,red=0xb42029,ink=0x172123
 const lit=new T.MeshBasicMaterial({color:0xffeab7})
 const body=group()
 const display=(x,y,z,w,h,str,bg='#094738',fg='#fff2c9')=>sign(body,x,y,z,w,h,str,bg,fg)
 box(body,0,1.79,-1.2,width,3.58,1.35,green)
 box(body,0,2.03,-.51,4.96,1.99,.06,stock())
 box(body,0,.53,-.22,width,1.06,.54,green)
 box(body,0,1.07,-.18,width+.1,.085,.75,cream)
 box(body,0,1.015,-.03,width,.053,.38,red)
 for(let i=-16;i<=16;i++)box(body,i*.156,.51,.053,.018,.96,.024,0x17332b)
 for(const k of [-1,1]){
   box(body,k*2.54,1.75,-.35,.18,3.5,.93,green)
   box(body,k*2.44,2,.061,.025,1.89,.035,lit)
   box(body,k*1.31,1.96,-.2,.047,1.84,.59,ink)
   display(k*1.86,.54,.083,1.17,.74,k<0?'COLD DRINKS':'NEWSPAPERS','#f5cc46','#12201e')
   const a=k*1.82
   for(let j=0;j<6;j++){
     const x=a+(j-2.5)*.15
     box(body,x,1.24,-.045,.134,.255,.17,[red,0xcb8c24,0x297299][j%3])
     box(body,x,1.276,.047,.102,.057,.014,cream)
   }
 }
 display(0,.58,.092,2.2,.56,'CLICK & COLLECT','#a41521')
 display(0,.2,.082,2,.184,'OPEN  24  HOURS   •   7  DAYS')
 // Till, receipt printer, taped parcels and a small illuminated window sign.
 box(body,-.78,1.18,-.17,.62,.14,.42,ink)
 box(body,-.78,1.33,-.1,.12,.34,.09,ink)
 box(body,-.78,1.49,-.09,.56,.32,.09,ink)
 display(-.78,1.49,-.038,.49,.24,'£  0.00','#122126','#9fffbb')
 box(body,-.39,1.18,-.1,.16,.15,.22,cream)
 for(let n=0;n<3;n++){
   const x=.34+n*.19,y=1.25+n*.28
   box(body,x,y,-.11,.71,.27,.44,0xc99054)
   box(body,x,y,-.11,.075,.28,.45,0x966632)
   box(body,x+.17,y,.117,.18,.105,.01,cream)
 }
 display(.83,2.39,-.18,.7,.34,'OPEN','#821428','#fffadb')
 box(body,0,3.36,-.04,width+.15,.74,.45,cream)
 display(-.88,3.37,.202,3.45,.62,'BOSSMAN’S','#0b503a')
 display(1.71,3.37,.202,1.66,.62,'OFF LICENCE','#ab1b25')
 box(body,0,3.764,-.57,5.52,.095,1.84,ink)
 for(let i=-10;i<=10;i++){
   const color=i%2?cream:red
   box(body,i*.26,2.947,-.02,.26,.062,1.05,color).rotation.x=.19
   box(body,i*.26,2.77,.494,.26,.17,.054,color)
 }
 box(body,0,2.802,.18,4.94,.032,.038,lit)
 batch(body)
 for(const s of [-1,1]){
   const kiosk=body.clone()
   stage.add(kiosk)
   kiosk.rotation.y=s===1?pi:0
   kiosk.position.set(0,height,s*front)
   shadow(kiosk,0,0,7,2.3)
   blockers.push({x:0,z:(front+1.5)*s,w:width,d:3,h:height+3.8})
 }
}
