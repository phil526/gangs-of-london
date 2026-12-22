// Surfaces and printed things for the two Deathmatch stages. Repeating ones are
// laid out in metres by the shader. Everything printed once shares one sheet, so
// labels, posters, leaves and litter stay sharp and cost a single draw.
import * as T from 'three'
import {paint,pi} from './world.js'
import {maker} from './tower-kit.js'

export const metres={'glazed tile':.6,terrazzo_tiles:2.4}
const cache=new Map()
function tile(name,size,span,draw){
 if(!cache.has(name)){
   const t=paint(size,size,c=>{const rand=maker(name.length*7919+name.charCodeAt(name.length-1)*131+7);draw(c,size,rand)})
   t.wrapS=t.wrapT=T.RepeatWrapping;t.name=name;metres[name]=span;cache.set(name,t)
 }
 return cache.get(name)
}
const flecks=(c,S,rand,n,colours,r=1)=>{for(let i=0;i<n;i++){c.fillStyle=colours[Math.floor(rand()*colours.length)];const x=rand()*S,y=rand()*S,k=r*(.4+rand());for(const u of [0,-S])for(const v of [0,-S])c.fillRect(x+u,y+v,k,k)}}
const kinds={
 // Six wallpapers, from anaglypta to somebody's seventies.
 paper0:[512,1.04,(c,S,r)=>{c.fillStyle='#f0e8d6';c.fillRect(0,0,S,S);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const x=i*64+(j%2)*32,y=j*64;for(const u of [0,-S]){c.fillStyle='#c9ab8a55';c.save();c.translate(x+u+16,y+32);for(let k=0;k<6;k++){c.rotate(pi/3);c.beginPath();c.ellipse(0,-10,4,9,0,0,7);c.fill()}c.fillStyle='#9e6d5088';c.beginPath();c.arc(0,0,3.4,0,7);c.fill();c.restore()}}flecks(c,S,r,900,['#00000009','#ffffff14'],2)}],
 paper1:[512,1.1,(c,S,r)=>{c.fillStyle='#e6e9dc';c.fillRect(0,0,S,S);for(let i=0;i<16;i++){c.fillStyle=i%2?'#a9b89a55':'#ffffff33';c.fillRect(i*32,0,i%2?14:4,S)}flecks(c,S,r,900,['#00000009','#ffffff14'],2)}],
 paper2:[512,.92,(c,S,r)=>{c.fillStyle='#ecd3b4';c.fillRect(0,0,S,S);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*128+64,y=j*128+64;for(const [q,k] of [[56,'#c9763f88'],[42,'#efc27e'],[28,'#9a4f2e99'],[13,'#f4dcae']]){c.fillStyle=k;c.beginPath();c.roundRect(x-q,y-q,2*q,2*q,q*.72);c.fill()}}flecks(c,S,r,900,['#0000000b','#ffffff14'],2)}],
 paper3:[512,1.2,(c,S,r)=>{c.fillStyle='#dfe4e6';c.fillRect(0,0,S,S);flecks(c,S,r,9000,['#ffffff66','#a7b0b43a','#c6cccf55'],3.4)}],
 paper4:[512,1.3,(c,S,r)=>{c.fillStyle='#e9d9d6';c.fillRect(0,0,S,S);for(let n=0;n<26;n++){const x=r()*S,y=r()*S,a=r()*6.3;for(const u of [0,S,-S])for(const v of [0,S,-S]){c.save();c.translate(x+u,y+v);c.rotate(a);c.strokeStyle='#7d8b6a77';c.lineWidth=2.4;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(14,-26,4,-54);c.stroke();for(let k=0;k<5;k++){c.fillStyle='#8c9b7588';c.beginPath();c.ellipse((k%2?9:-5),-12-k*9,3.4,8,k%2?.9:-.9,0,7);c.fill()}c.fillStyle='#c4717a99';for(let k=0;k<5;k++){c.beginPath();c.arc(4+6*Math.cos(k*1.26),-58+6*Math.sin(k*1.26),4.6,0,7);c.fill()}c.restore()}}}],
 paper5:[256,.5,(c,S,r)=>{c.fillStyle='#ddd2bd';c.fillRect(0,0,S,S);c.strokeStyle='#ffffff55';c.lineWidth=3;for(let i=0;i<8;i++){c.beginPath();for(let x=0;x<=S;x+=8)c.lineTo(x,i*32+16+7*Math.sin(x/S*2*pi*4));c.stroke()}flecks(c,S,r,500,['#0000000c'],2)}],
 'worn boards':[1024,2.5,(c,S,r)=>{for(let i=0;i<20;i++){const w=S/20,cut=r()*S;for(const [y,l] of [[cut,S*.56],[cut+S*.56,S*.44]]){const v=150+r()*62,q=.6+r()*.14;for(const u of [0,-S]){c.fillStyle='rgb('+Math.round(v)+','+Math.round(v*q)+','+Math.round(v*q*.62)+')';c.fillRect(i*w,y+u,w-1.4,l-2)
   for(let k=0;k<9;k++){c.fillStyle=k%3?'#3b1d0a16':'#fff0c812';const s=maker(i*97+k*13+3)();c.fillRect(i*w+s*(w-3),y+u,.8+s*1.6,l-2)}}}}flecks(c,S,r,420,['#2a140826','#00000018'],3)}],
 lino:[512,1.2,(c,S,r)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){c.fillStyle=(i+j)%2?'#d9d2c0':'#8e9c96';c.fillRect(i*64,j*64,64,64)}flecks(c,S,r,5200,['#ffffff33','#3c464422','#00000012'],2.6);c.strokeStyle='#0000001c';c.lineWidth=1.4;for(let i=0;i<=8;i++){c.strokeRect(i*64,-2,64,S+4);c.strokeRect(-2,i*64,S+4,64)}}],
 carpet:[512,1.5,(c,S,r)=>{c.fillStyle='#b9b4ac';c.fillRect(0,0,S,S);flecks(c,S,r,26000,['#ffffff30','#2d2a2830','#6d665d3d','#e9e0d02c'],2.2)}],
 // Swirled ceiling plaster, red quarry tiles, painted or bare wood, and cloth.
 artex:[512,1.6,(c,S,r)=>{c.fillStyle='#ece7da';c.fillRect(0,0,S,S);for(let j=0;j<9;j++)for(let i=0;i<9;i++){const x=(i+(j%2)*.5)*S/8,y=j*S/8,a=r()*6.3;for(let k=0;k<9;k++){c.strokeStyle=k%2?'#ffffff70':'#b3ab9a4a';c.lineWidth=1.8;for(const u of [0,-S])for(const v of [0,-S]){c.beginPath();c.arc(x+u,y+v,5+k*4,a,a+3.7);c.stroke()}}}flecks(c,S,r,1800,['#ffffff3c','#9d95851f'],2.4)}],
 quarry:[1024,1.2,(c,S,r)=>{c.fillStyle='#6d655b';c.fillRect(0,0,S,S);const n=8,w=S/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=.82+r()*.3,dark=(i+j)%2;c.fillStyle='rgb('+[dark?70:168,dark?62:86,dark?60:62].map(q=>Math.round(q*v)).join(',')+')';c.beginPath();c.roundRect(i*w+4,j*w+4,w-8,w-8,6);c.fill();const g=c.createLinearGradient(i*w,j*w,i*w+w,j*w+w);g.addColorStop(0,'#ffffff24');g.addColorStop(1,'#00000024');c.fillStyle=g;c.fillRect(i*w+4,j*w+4,w-8,w-8);if(r()<.16){c.strokeStyle='#241c1888';c.lineWidth=2;c.beginPath();let x=i*w+10+r()*(w-20),y=j*w+4;c.moveTo(x,y);while(y<j*w+w-6){x+=r()*22-11;y+=12+r()*14;c.lineTo(Math.max(i*w+5,Math.min(i*w+w-5,x)),Math.min(y,j*w+w-5))}c.stroke()}}flecks(c,S,r,5200,['#ffffff1c','#00000026'],3)}],
 wood:[1024,1.5,(c,S,r)=>{c.fillStyle='#d9d3c8';c.fillRect(0,0,S,S);for(let i=0;i<460;i++){const x=r()*S,a=2+r()*9,f=2+Math.floor(r()*2);c.strokeStyle=['#6d5a4413','#fffaf01c','#3f2f2110'][i%3];c.lineWidth=.8+r()*3.4;for(const u of [0,-S,S]){c.beginPath();for(let y=0;y<=S;y+=32)c.lineTo(x+u+a*Math.sin(y/S*2*pi*f+i),y);c.stroke()}}for(let i=0;i<5;i++){const x=80+r()*(S-160),y=80+r()*(S-160);for(let k=6;k>0;k--){c.strokeStyle='#4a36242e';c.lineWidth=2.4;c.beginPath();c.ellipse(x,y,k*4,k*11,0,0,7);c.stroke()}}flecks(c,S,r,900,['#2a1a0e22','#ffffff20'],3)}],
 gloss:[512,1.1,(c,S,r)=>{c.fillStyle='#e9e6df';c.fillRect(0,0,S,S);for(let i=0;i<260;i++){c.fillStyle=i%2?'#ffffff16':'#5a50400a';c.fillRect(r()*S,0,1+r()*5,S)}flecks(c,S,r,260,['#6b5b4650','#8f836f3c'],4)}],
 weave:[256,.34,(c,S,r)=>{c.fillStyle='#dcd8d0';c.fillRect(0,0,S,S);for(let i=0;i<32;i++)for(let j=0;j<32;j++){const v=r()*.12;c.fillStyle=(i+j)%2?'rgba(255,255,255,'+(.2+v)+')':'rgba(60,52,44,'+(.14+v)+')';c.fillRect(i*8+.6,j*8+.6,6.8,6.8)}}],
 // Honed stone for the shopping centre, with fossils, pits and fine joints.
 travertine:[1024,2.4,(c,S,r)=>{for(let i=0;i<2;i++)for(let j=0;j<4;j++){const x=i*512+(j%2)*256,y=j*256,v=224+r()*20;for(const u of [0,-S]){c.fillStyle='rgb('+Math.round(v)+','+Math.round(v*.955)+','+Math.round(v*.88)+')';c.fillRect(x+u+1,y+1,510,254)}}
   for(let n=0;n<190;n++){const x=r()*S,y=r()*S,l=60+r()*260;c.strokeStyle=r()<.5?'#ab8f6a1f':'#fff8e82a';c.lineWidth=1+r()*7;for(const u of [0,-S]){c.beginPath();c.moveTo(x+u,y);c.bezierCurveTo(x+u+l*.3,y+r()*12-6,x+u+l*.7,y+r()*12-6,x+u+l,y+r()*8-4);c.stroke()}}
   for(let n=0;n<1500;n++){c.fillStyle=r()<.7?'#7c634540':'#fffaf055';const w=1.5+r()*9;c.beginPath();c.ellipse(r()*S,r()*S,w,.7+r()*2.1,0,0,7);c.fill()}
   c.strokeStyle='#8d775c70';c.lineWidth=2;for(let j=0;j<4;j++){c.beginPath();c.moveTo(0,j*256);c.lineTo(S,j*256);c.stroke();for(let i=0;i<3;i++){c.beginPath();c.moveTo(i*512+(j%2)*256,j*256);c.lineTo(i*512+(j%2)*256,j*256+256);c.stroke()}}}],
 'ceiling tiles':[512,1.2,(c,S,r)=>{c.fillStyle='#e9e6dd';c.fillRect(0,0,S,S);flecks(c,S,r,5000,['#8d897d40','#ffffff50'],2.6);for(let i=0;i<2;i++)for(let j=0;j<2;j++){c.strokeStyle='#b9b5a8';c.lineWidth=7;c.strokeRect(i*256,j*256,256,256);c.strokeStyle='#f8f6ef';c.lineWidth=2.4;c.strokeRect(i*256+5,j*256+5,246,246)}c.fillStyle='#b98d4a18';c.beginPath();c.ellipse(330,120,58,42,.4,0,7);c.fill();c.strokeStyle='#a87a3a26';c.lineWidth=4;c.stroke()}],
 // Terrazzo with chips big enough to see, ground flat and worn along the joints.
 chips:[1024,1.9,(c,S,r)=>{c.fillStyle='#ddd6c8';c.fillRect(0,0,S,S);flecks(c,S,r,9000,['#ffffff40','#b7ad9a40'],2.4);const k=['#a4805a','#7a6a58','#f4efe2','#c9b08a','#5d5a55','#b98f76','#8f9a8c'];for(let n=0;n<2300;n++){const x=r()*S,y=r()*S,q=2+15*r()**2.4,m=4+Math.floor(r()*4),a=r()*6;c.fillStyle=k[Math.floor(r()*7)];for(const u of [0,S,-S])for(const v of [0,S,-S]){if(x+u<-20||x+u>S+20||y+v<-20||y+v>S+20)continue;c.beginPath();for(let i=0;i<m;i++){const d=q*(.62+.5*((i*37+n*13)%10)/10);c.lineTo(x+u+d*Math.cos(a+i/m*6.283),y+v+d*Math.sin(a+i/m*6.283))}c.fill()}}
   c.strokeStyle='#8c7f6a';c.lineWidth=3;for(const v of [0,S/2]){c.beginPath();c.moveTo(0,v);c.lineTo(S,v);c.moveTo(v,0);c.lineTo(v,S);c.stroke()}}],
 concrete:[1024,3.1,(c,S,r)=>{c.fillStyle='#c4beb2';c.fillRect(0,0,S,S);for(let n=0;n<340;n++){const x=r()*S,y=r()*S,q=30+r()*120,g=[0,S,-S];for(const u of g)for(const v of g){if(x+u<-q||x+u>S+q||y+v<-q||y+v>S+q)continue;const h=c.createRadialGradient(x+u,y+v,0,x+u,y+v,q);h.addColorStop(0,n%2?'#8f887a1c':'#efe9dc1c');h.addColorStop(1,'#00000000');c.fillStyle=h;c.fillRect(x+u-q,y+v-q,2*q,2*q)}}flecks(c,S,r,15000,['#6f695d38','#ffffff30','#5a554b30'],2.4);for(let n=0;n<300;n++){c.fillStyle='#4e493f55';c.beginPath();c.arc(r()*S,r()*S,.8+r()*2.6,0,7);c.fill()}c.strokeStyle='#7c75683c';c.lineWidth=2.4;for(const y of [0,S/2]){c.beginPath();c.moveTo(0,y);c.lineTo(S,y);c.stroke()}}]
}
export const surface=(name,color=0xffffff)=>{const [size,span,draw]=kinds[name];return new T.MeshLambertMaterial({map:tile(name,size,span,draw),color})}

// ---- One sheet for everything printed ------------------------------------
export function sheet(size=4096){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size
 const c=canvas.getContext('2d'),map=new T.CanvasTexture(canvas),spots=new Map(),mats=new Map()
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.name='printed sheet'
 let x=6,y=6,row=0
 function art(key,w,h,draw){
   if(spots.has(key))return
   if(x+w>size-6){x=6;y+=row+10;row=0}
   if(y+h>size-6)throw Error('The sheet is full at '+key)
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);draw(c,w,h,maker(key.length*3571+key.charCodeAt(key.length-1)*97+11));c.restore()
   spots.set(key,[x/size,1-(y+h)/size,w/size,h/size]);row=Math.max(row,h);x+=w+10
 }
 const material=tint=>{if(!mats.has(tint))mats.set(tint,new T.MeshLambertMaterial({map,color:tint}));return mats.get(tint)}
 // A flat print. Local +z faces the viewer unless it lies on the floor.
 function put(p,key,px,py,pz,w,h,{yaw=0,flat=false,turn=0,tilt=0,tint=0xffffff,both=false}={}){
   const spot=spots.get(key);if(!spot)throw Error('Nothing printed for '+key)
   const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,spot[0]+uv.getX(i)*spot[2],spot[1]+uv.getY(i)*spot[3])
   const make=back=>{const o=new T.Mesh(g,material(tint));o.position.set(px,py,pz);if(flat)o.rotation.set(-pi/2+tilt,0,turn);else o.rotation.set(tilt,yaw+(back?pi:0),turn,'YXZ');p.add(o);return o}
   if(both)make(true)
   return make(false)
 }
 // Cut round leaves, tears and spray paint once the scenery has been joined.
 function cut(root){for(const o of root.children)if(o.material?.map===map){o.material.alphaTest=.42;o.material.side=T.DoubleSide}map.needsUpdate=true}
 return {art,put,cut,has:k=>spots.has(k),get used(){return (y+row)/size}}
}
