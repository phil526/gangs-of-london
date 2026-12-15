// Paint in the sculpt's coordinate system. Generate once per cast member,
// keeping pores, hair strokes and freckles fixed during replays and rematches.
export function complexion(c,f){
 const {t,id,soft,mask,eye,span,wide,low,lip,beard,moustache,stubble,mouth=37}=f
 let seed=471+t*17+id*131
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const hex=n=>'#'+n.toString(16).padStart(6,'0')
 const hair=hex(f.hair),shade=hex(f.shadow)
 c.setTransform(2,0,0,-1.6,256,256)
 c.lineCap='round'
 c.fillStyle=hex(f.skin);c.fillRect(-128,-160,256,320)
 function wash(x,y,w,h,color,strength,angle=0){
   c.save()
   c.translate(x,y);c.rotate(angle);c.scale(w,h)
   const grad=c.createRadialGradient(0,0,0,0,0,1)
   grad.addColorStop(0,color);grad.addColorStop(1,color+'00')
   c.globalAlpha=strength;c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore()
 }
 function line(color,opacity,width,x,y,cx,cy,ex,ey){
   c.globalAlpha=opacity;c.strokeStyle=color;c.lineWidth=width
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(cx,cy,ex,ey);c.stroke()
   c.globalAlpha=1
 }
 const cap=t===0&&!soft||t===2||t===4&&(id===1||id===4)
 wash(0,89,210,cap?97:59,'#402339',cap?.36:.19)
 if(cap)wash(0,47,158,44,'#30192c',.21,-.021)
 wash(0,-156,174,36,shade,.6)
 wash(0,-119,42,20,'#ffdeba',.15)
 wash(0,38,61,46,'#ffdeba',.13)
 for(const s of [-1,1]){
   c.save();c.scale(s,1)
   wash(101,3,22,133,'#5a2130',.27)
   wash(78,-66,39,40,shade,.18)
   wash(92,-59,18,83,'#531f24',.18,-.21)
   wash(67,-48,43,7,'#ffbc89',.112,.27)
   wash(74,-49,27,9,shade,.163,.28)
   wash(76,-99,26,12,'#ffdeb2',.109,.71)
   wash(65,-35,44,23,'#c84641',soft?.25:.19,.3)
   wash(62,-25,32,10,'#ffddba',.18,.27)
   wash(span,eye+6,44,28,'#53162a',.30)
   if(f.shades)wash(span,eye-9,49,31,'#302035',.42)
   wash(span,eye-6,34,13,shade,.36)
   wash(span,eye+12,32,8,'#381827',.40,.09)
   wash(span,eye+16,24,5,'#ffbe99',.26,.09)
   wash(span,eye-13,23,5,'#ffceac',.21)
   line(shade,.26,1.4,span-22,eye-5,span-14,eye-24,span+18,eye-12)
   line('#59251e',.43,1.45,span-22,eye+3,span-3,eye+23,span+26,eye+6)
   if(!soft&&(id===1||t===2||moustache)){
     for(let k=0;k<3;k++)line(shade,.32-k*.06,1.5,span+24,eye-k*3,span+32,eye-k*5,span+40,eye+2-k*7)
     line(shade,.34,1.5,7,eye+21,10,eye+31,7,eye+39)
     line(shade,.26,1.6,wide+6,-52,39,-65,41,-82)
     wash(33,-70,21,7,shade,.17,-.96)
   }
   // Individual arches, with short hairs growing outwards from the bridge.
   const raise=id===2&&s>0?1.8:0,arch=f.arch??(soft?14:9+id),base=eye+(soft?12:9)+raise
   wash(44,base+5,37,9,'#361621',.44,.15)
   const thickness=soft?6.2:id===1?11.6:9.7
   const brow=soft?'#492d29':t===2?'#53342a':hair
   c.fillStyle=brow;c.globalAlpha=.85;c.beginPath()
   c.moveTo(14,base)
   c.quadraticCurveTo(48,base+arch*1.52,84,base-2)
   c.bezierCurveTo(67,base+arch*1.52,56,base+arch*1.93,16,base+thickness*.75)
   c.closePath();c.fill();c.globalAlpha=1
   for(let i=0;i<248;i++){
     const u=rand(),x=12+u*65
     const y=base+arch*Math.sin(u*2.74)-u*u*3+rand()*thickness*(1-.82*u)
     const dx=3+u*4,dy=3-8*u
     line(i%8?brow:'#bd8769',i%8?.83:.29,.6+rand()*1.45,x,y,x+dx*.46,y+dy*.75+1,x+dx,y+dy)
   }
   if(!mask){
     wash(15,-28,11,32,shade,.28,.14)
     wash(wide,-46-low,12,7,shade,.52)
     wash(11,-50-low,7.6,4.1,'#531c21',.82,.25)
     line('#39131a',.8,2.7,6,-51-low,12,-46-low,16,-49-low)
     wash(7,-62,4,10,'#ffcfaa',.27)
     wash(18,-61,12,7,'#ef8d7a',.14)
     wash(31,-66,4.1,19,'#ffcca9',.21,.44)
     if(!soft)line(shade,.29,1.1,wide+8,-49,37,-57,43,-81)
     wash(mouth-1,lip+1,7,6,shade,.62)
     if(soft||id===2||t===2)for(let k=0;k<18;k++){
       const x=rand()*54+22,y=-26-rand()*17+Math.cos(k)*3
       wash(x,y,1.2+rand()*1.2,1.85,'#85341e',.1+rand()*.34)
     }
   }
   c.restore()
 }
 if(mask)return
 wash(0,-51-low,23,7,'#7a241e',.45)
 wash(0,-41-low,23,13,'#e05444',.17)
 wash(-2,-35-low,10,6,'#ffe8ce',.37)
 wash(0,-17,6,22,'#ffeacb',.21)
 wash(0,-63,4,10,shade,.32)
 wash(0,lip,mouth+9,15,'#bd3e4a',.24)
 wash(0,lip-15,29,6,'#6d2925',.39)
 for(let j=0;j<2600;j++){
   const x=rand()*208-104,y=rand()*198-139
   c.fillStyle=j%2?'#ffdfbd16':'#61263313'
   c.fillRect(x,y,rand()*.85+.2,rand()*.94+.23)
 }
 if(t===9){
   for(const s of [-1,1]){
     wash(span*s,eye-1,29,11,'#321729',.38,s*.09)
     line('#211622',.79,2.7,s*(span-17),eye-2,s*(span+4),eye-16,s*(span+27),eye+5)
   }
   c.save();c.translate((id%2?1:-1)*72,-29);c.rotate(.15-.22*(id%3))
   c.fillStyle='#112136';c.globalAlpha=.83
   c.fill(new Path2D(id%2?'M0 9 L2 2 9 2 3 -2 5 -9 0 -4 -5 -9 -3 -2 -9 2 -2 2Z':
     'M-2 8 L6 8 0 1 5 1 -6 -12 -2 -1 -7 -1Z'))
   c.restore()
 }
 if(beard||stubble){
   const trim=beard==='trim',full=beard==='full',shadow=t===6&&id===0
   // A narrow line under the cheeks separates the trimmed beard from a
   // fuller cut. Soften both edges into the sideburn above the jaw.
   function edge(x){
     const a=Math.abs(x)
     const jaw=trim?-108+.46*a:full?-98+.63*a:lip-27+a*.36
     return Math.max(jaw,-102+(a/96)**3*64)-245*Math.max(0,(a-109)/16)
   }
   c.save()
   c.beginPath();c.moveTo(-128,-160)
   for(let x=-128;x<=128;x+=2)c.lineTo(x,edge(x))
   c.lineTo(128,-160);c.closePath()
   c.fillStyle=hair;c.globalAlpha=trim?.73:full?.9:beard?.81:shadow?.26:.105;c.fill();c.globalAlpha=1
   c.restore()
   wash(0,lip-22,13,9,hair,beard?.9:.22)
   for(let k=0;k<(beard?3500:2600);k++){
     const x=rand()*218-109,top=edge(x),y=top+3-rand()*(163+top)
     const w=-x*(trim?.023:beard?.039:.008),len=trim?rand()*4+2:beard?rand()*9+3:rand()*1.6+.5
     line(k%8?hair:'#d3ab88',rand()*(beard?.4:shadow?.46:.22),rand()*.72+.44,x,y,x+w*.2,y-len*.51,x+w,y-len)
   }
   if(shadow)for(const s of [-1,1])wash(s*20,lip+15,25,11,hair,.22,-s*.19)
 }
 if(moustache){
   const color=t===0&&id===0?'#362322':hair
   const size=beard==='trim'?.9:t===7&&id===4?1.15:id===1?1.09:id===4?.8:t===0?1.12:1.03
   for(const s of [-1,1]){
     c.save();c.scale(s*size,1);c.translate(0,lip)
     wash(20,14,28,12,color,.96,-.21)
     c.beginPath();c.moveTo(-.5,23)
     c.quadraticCurveTo(31,24,46,-4)
     c.quadraticCurveTo(27,7,-.5,8)
     c.fillStyle=color;c.fill()
     for(let k=0;k<460;k++){
       const u=rand(),x=u*37-1.5,y=22-u*u*15+rand()*2.2
       const dx=1+u*9,dy=(11+rand()*5)*(1-u*.18)
       line(k%17?color:'#e6c1a4',k%17?.85:.25,rand()*1.3+.6,x,y,x+dx*.85,y-dy*.34,x+dx,y-dy)
     }
     c.restore()
   }
 }
}
