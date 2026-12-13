// Traffic and foot traffic for the driving map. Vehicle axes are in metres,
// forward is -Z. All vehicles of a given type share their geometry and atlas.
import * as T from 'three'
const pi=Math.PI,sides=[-1,1],ink=0x101625,trim=0x263242,silver=0xb5c1ca,black=0x090d16
const body=1,headlamp=2,stoplamp=3,flashL=4,flashR=5,lit=6
const registration=7,left=8,right=9,alloy=10,rubber=11
const signal=s=>s>0?right:left
const tyre=new T.CylinderGeometry(.5,.5,1,20).rotateZ(pi/2)
const hub=new T.CylinderGeometry(.5,.5,1,12).rotateZ(pi/2)
const round=new T.SphereGeometry(.5,9,6),small=new T.SphereGeometry(.5,6,4)
const steeringWheel=new T.TorusGeometry(.155,.017,5,16)
const cube=new T.BoxGeometry(),panel=new T.PlaneGeometry()
const white=0xffffff,glass=0x15263b,red=0xff0710,blue=0x126bff,ice=0xc8eeff
const templates=new Map()
let artwork,halo
const atlasHeight=2048,plateWidth=244,plateHeight=42
const windscreen=new T.MeshStandardMaterial({
 color:0x10233b,transparent:true,depthWrite:false,opacity:.72,roughness:.13,metalness:.34,envMapIntensity:1.3
})

function graphics(){
 const canvas=document.createElement('canvas'),size=1024
 canvas.width=size;canvas.height=atlasHeight
 const c=canvas.getContext('2d')
 c.fillStyle='white';c.fillRect(0,0,size,size)
 function rect(x,y,w,h,col){
   c.fillStyle=col;c.fillRect(x,y,w,h)
 }
 function words(x,y,w,h,label,bg,fg,scale=.88){
   rect(x,y,w,h,bg)
   c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
   c.font='bold '+Math.round(h*scale)+'px sans-serif'
   c.fillText(label,x+w/2,y+h*.535,w*.94)
 }
 // London registrations. The front and rear sample one tile, with the
 // reflective yellow backing added by the rear panel's vertex colour.
 const alphabet='ABCDEFGHJKLMNOPRSTUVWXYZ'
 for(let i=0;i<96;i++){
   const mark='L'+alphabet[(i*7+3)%22]+[25,72,73,24,74,23][i%6]+' '+
     alphabet[(5*i+4)%24]+alphabet[(i*13+12)%24]+alphabet[(i+Math.floor(i/24)+5)%24]
   const x=i%4*256,y=1024+Math.floor(i/4)*plateHeight
   rect(x,y,plateWidth,38,'#f9fcff')
   rect(x+2,y+1,15,36,'#07307e')
   words(x+1,y+20,17,13,'UK','#07307e','#fff')
   words(x+20,y+1,plateWidth-22,36,mark,'#f9fcff','#090c11',1)
   for(const u of [24,237])rect(x+u,y+17,3,3,'#747477')
 }
 words(500,0,220,80,'TAXI','#ffba1f','#331620')
 words(500,84,516,105,'POLICE','#113387','white')
 words(500,194,516,66,'METROPOLITAN POLICE','#f2f7fb','#132b59')
 for(let i=0;i<2;i++){
   const y=266+i*106
   words(0,y,658,100,i?'24   Hampstead Heath':'24   Trafalgar Square','#121820','#ffb44e')
   for(let k=0;k<100;k+=4)rect(0,y+k,658,1,'#100d1855')
 }
 for(let i=-3;i<4;i++){
   c.save();c.beginPath();c.rect(666,266,354,206);c.clip()
   for(const s of sides){
     c.beginPath();c.moveTo(843,266+75*i)
     c.lineTo(843+s*188,379+75*i);c.lineTo(843+s*188,454+75*i);c.lineTo(843,341+75*i)
     c.closePath();c.fillStyle=i%2?'#ff382b':'#ffed31';c.fill()
   }
   c.restore()
 }
 words(0,484,1016,104,'★  LONDON   /   AFTER DARK   •   SOHO  W1','#073451','#fff9bd')
 rect(0,484,1016,5,'#38f1ee');rect(0,582,1016,5,'#38f1ee')
 // Backlit passengers, yellow stanchions and reflected strips of sky.
 function passenger(x,y,id){
   const hair=['#1c263a','#2d2129','#634238','#161922'][id%4]
   const coat=['#37415a','#573344','#1e3047','#534739','#223747'][id%5]
   const face=['#a67464','#d59f85','#c58a63','#825144'][id%4]
   const oval=(x,y,w,h,color)=>{
     c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,2*pi);c.fill()
   }
   c.save();c.translate(x,y)
   if(id%2)c.scale(-1,1)
   oval(0,85,45,62,coat)
   rect(-9,10,21,25,face)
   oval(0,0,22,28,face)
   oval(1,-14,24,18,hair);oval(-11,-4,14,22,hair)
   if(id%3===0)oval(-20,-17,12,13,hair)
   oval(21,3,4,4,face);oval(15,-3,2,2,'#211e2d');oval(-1,4,5,7,face)
   oval(-4,32,26,6,hair)
   rect(-47,55,19,71,'#17273a')
   c.restore()
 }
 rect(0,0,486,250,'#30475d')
 rect(8,12,470,8,'#fff3cc');rect(286,16,6,224,'#edb65b')
 passenger(119,112,1)
 c.strokeStyle='#1e2334';c.lineWidth=11
 c.beginPath();c.ellipse(119,192,64,34,0,0,2*pi);c.stroke()
 rect(0,202,486,48,'#19263a')
 rect(0,0,486,250,'#1a2f4a77')
 for(let i=0;i<4;i++){
   const x=252*i
   const g=c.createLinearGradient(0,600,0,829)
   g.addColorStop(0,'#7993a9');g.addColorStop(.3,'#4c617a');g.addColorStop(1,'#172336')
   rect(x,600,246,229,g)
   rect(x+9,605,224,9,'#fff0c8');rect(x+9,620,224,4,'#e2b682')
   rect(x+28,612,5,210,'#ebb966');rect(x+5,670,234,3,'#ac8e68')
   for(let j=0;j<2;j++){
     if(i===1&&j===0||i===3&&j===1)continue
     const cx=x+71+j*109,cy=716+12*Math.sin(i+j)
     c.save();c.beginPath();c.rect(x,600,246,229);c.clip()
     passenger(cx,cy-6,2*i+j);c.restore()
   }
   rect(x,600,246,229,'#13273856')
   c.beginPath();c.moveTo(x+113,600);c.lineTo(x+229,600);c.lineTo(x+114,829);c.lineTo(x+36,829)
   c.fillStyle='#acd9ff17';c.fill()
 }
 words(0,842,440,84,'WEST END  •  EXPRESS','#193e58','#ffdf68')
 words(460,842,420,84,'ELECTRIC  /  TAXI','#102232','#6ddedc')
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}

// Pack the chrome, tyres, livery, lamps and printed panels into the body draw.
// Each vertex stores its finish and (on the wheel spokes) its axle position.
function builder(height=atlasHeight){
 const position=[],normal=[],uv=[],color=[],detail=[],indices=[]
 const m=new T.Matrix4(),n=new T.Matrix3(),v=new T.Vector3(),q=new T.Quaternion(),tint=new T.Color()
 const origin=new T.Vector3(),scale=new T.Vector3(),rotation=new T.Euler()
 function part(shape,x,y,z,w,h,d,col,kind=0,angle=0,spin=0,region,axle){
   const {position:p,normal:norm,uv:tex}=shape.attributes,start=position.length/3
   if(angle?.isQuaternion)q.copy(angle)
   else q.setFromEuler(rotation.set(spin,angle,0))
   m.compose(origin.set(x,y,z),q,scale.set(w,h,d));n.getNormalMatrix(m)
   tint.set(col)
   for(let i=0;i<p.count;i++){
     v.fromBufferAttribute(p,i).applyMatrix4(m);position.push(v.x,v.y,v.z)
     v.fromBufferAttribute(norm,i).applyMatrix3(n).normalize();normal.push(v.x,v.y,v.z)
     color.push(tint.r,tint.g,tint.b)
     detail.push(kind,axle?.[0]||0,axle?.[1]||0)
     if(region){
       const [a,b,c,d]=region
       uv.push((a+1+(c-2)*tex.getX(i))/1024,1-(b+1+(d-2)*(1-tex.getY(i)))/height)
     }else uv.push(.5,1-978/height)
   }
   for(let i=0;i<shape.index.count;i++)indices.push(start+shape.index.getX(i))
 }
 function box(...args){part(cube,...args)}
 function sticker(x,y,z,w,h,yaw,region,kind=0){
   part(panel,x,y,z,w,h,1,white,kind,yaw,0,region)
 }
 const up=new T.Vector3(0,1,0)
 function strut(a,b,width,col,kind=0){
   const delta=new T.Vector3(...b).sub(new T.Vector3(...a)),len=delta.length()
   box((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,width,len,width,col,kind,new T.Quaternion().setFromUnitVectors(up,delta.normalize()))
 }
 // Horizontal rounded rectangles follow the silhouette from sill to roof.
 function shell(rings,col,kind=0,caps=true){
   const xyz=[],idx=[],steps=16
   for(let j=0;j<rings.length;j++){
     const [y,w,f,b,r]=rings[j]
     for(let k=0;k<steps;k++){
       const corner=k>>2,a=(corner+(k%4)/3)*pi/2
       xyz.push((corner===0||corner===3?w-r:r-w)+Math.cos(a)*r,y,(corner<2?b-r:f+r)+Math.sin(a)*r)
       if(!j)continue
       const a0=j*steps+k,a1=j*steps+(k+1)%steps
       idx.push(a0-steps,a0,a1,a1,a1-steps,a0-steps)
     }
   }
   if(caps){
     // Separate the caps from the side normals. A long triangle across
     // the roof should never bend the reflections on a flank or window.
     const start=xyz.length/3,end=start+steps
     xyz.push(...xyz.slice(0,steps*3),...xyz.slice(-steps*3))
     for(let i=2;i<steps;i++)idx.push(start,start+i-1,start+i,end,end+i,end+i-1)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(idx);g.computeVertexNormals()
   part(g,0,0,0,1,1,1,col,kind)
 }
 function finish(){
   const g=new T.BufferGeometry()
   for(const [key,data,num] of [['position',position,3],['normal',normal,3],['uv',uv,2],['color',color,3],['detail',detail,3]])
     g.setAttribute(key,new T.Float32BufferAttribute(data,num))
   g.setIndex(indices);g.computeBoundingSphere()
   return g
 }
 return {part,box,sticker,strut,shell,finish}
}

// A rounded tyre wall, a twin-lipped rim and a recessed brake disc. Spin
// only the spokes and studs, using the same shader on all four wheels.
const revolution=points=>new T.LatheGeometry(points.map(([r,x])=>new T.Vector2(r,x)),24).rotateZ(-pi/2)
const sidewall=revolution([[.9,-.55],[.99,-.49],[1,-.41],[1,-.038],[.978,.031],[.92,.077],[.74,.092],[.67,.067]])
const rim=revolution([[.663,.053],[.696,.08],[.694,.106],[.63,.106],[.609,.089],[.609,.023]])
const bead=revolution([[.885,.081],[.87,.092],[.855,.082]])

function model(type,variant,near){
 const {part,box,sticker,strut,shell,finish}=builder()
 const bus=type==='bus',van=type==='van',police=type==='police',cab=type==='cab'
 const hatch=type==='saloon'&&variant===1,estate=type==='saloon'&&variant===2
 const w=bus?1.25:van?1.03:cab?.97:hatch?.902:.96,L=bus?5:van?2.63:cab?2.25:hatch?2.057:estate?2.42:2.3
 const r=bus?.493:van?.382:.337,axles=bus?[-2.91,2.95]:[.78-L,L-.72]
 const lampY=bus?.79:van?.86:.69
 const roof=bus?4.37:van?2.39:cab?1.89:police?1.65:hatch?1.544:estate?1.624:1.49
 const windows=near&&!bus?builder():null
 // Axles are slightly inset. The painted shoulder sits just inside the
 // dark wheel well, with a second inset disc behind the alloy spokes.
 function wheels(){
   for(const s of sides)for(const z of axles){
     if(!near){
       part(hub,s*(w-.079),r,z,.213,r*2,r*2,black,rubber)
       part(hub,s*(w+.037),r,z,.023,r*1.32,r*1.32,0x8a939d,alloy)
       continue
     }
     const x=s*w,count=bus?8:van?6:cab?9:estate?10:5
     part(tyre,x-s*.105,r,z,.228,r*2.15,r*2.15,black,rubber)
     for(const [shape,col,kind] of [[sidewall,0x191924,rubber],[bead,trim,rubber],[rim,silver,alloy]])
       part(shape,x,r,z,r,r,r,col,kind,s<0?pi:0)
     part(tyre,x+s*.015,r,z,.012,r*1.22,r*1.22,ink)
     part(tyre,x+s*.023,r,z,.008,r*1.026,r*1.026,0x626575,alloy)
     part(hub,x+s*.041,r,z,.039,r*.493,r*.493,silver,alloy)
     part(hub,x+s*.065,r,z,.012,r*.297,r*.297,ink)
     for(let j=0;j<count;j++){
       const a=j*2*pi/count,dy=r*Math.cos(a),dz=r*Math.sin(a)
       box(x+s*.042,r+.429*dy,z+.429*dz,.026,.453*r,r*(bus||van?.192:estate?.08:.134),silver,alloy,0,a,undefined,[r,z])
       if((!estate&&j%2===0)||count===5)
         box(x+s*.061,r+.19*dy,z+.19*dz,.012,.058*r,.058*r,black,0,0,a,undefined,[r,z])
     }
   }
 }
 function mirror(s,y,z){
   strut([s*(w-.08),y-.065,z],[s*(w+.148),y,z-.043],.043,trim)
   box(s*(w+.151),y,z-.038,.175,bus?.34:.112,.117,ink)
   box(s*(w+.151),y,z+.024,.151,bus?.31:.091,.012,silver,alloy)
   if(!bus)box(s*(w+.151),y,z-.099,.121,.018,.007,0xff920d,signal(s))
 }
 function lamps(){
   for(const s of sides){
     const x=s*(w-.301)
     if(cab){
       for(const [radius,z,col,kind] of [[.294,-L,trim,0],[.243,-L-.023,silver,0],[.21,-L-.041,ice,headlamp]]){
         part(tyre,x,lampY,z,.026,radius,radius,col,kind,pi/2)
       }
     }else{
       box(x,lampY,-L+.018,.465,.163,.068,trim)
       box(x,lampY+.035,-L-.019,.409,.028,.011,ice,headlamp)
       box(x+s*.175,lampY-.004,-L-.019,.029,.099,.012,white,headlamp)
       for(const j of [0,1])box(x-s*(.113-j*.138),lampY-.023,-L-.019,.091,.045,.01,ice,headlamp)
     }
     const tall=bus||van||cab
     box(x+s*.054,lampY,L-.011,.359,tall?.342:.176,.094,0x721223)
     for(const k of [-1,1])box(x+s*.054,lampY+k*.045,L+.041,.308,.033,.01,red,stoplamp)
     box(x+s*.054,lampY+(tall?.122:0),L+.043,.258,.035,.01,0xff8500,signal(s))
     box(x+s*.102,lampY-(cab?.17:.12),-L-.013,.157,.037,.026,0xff8500,signal(s))
     if(near){
       box(x,.421,-L-.013,.152,.028,.032,ice,lit)
       box(s*(w-.129),.448,L+.011,.129,.043,.017,red,lit)
       mirror(s,bus?2.15:van?1.47:cab?1.24:1.046,bus?-4.95:van?-1.97:hatch?-.937:-1.104)
     }
   }
   for(const s of sides){
     const y=bus?.658:.501,z=s*(L+(cab&&s<0?.075:.055))
     if(near)box(0,y,z-s*.021,.554,.13,.037,black)
     part(panel,0,y,z,.52,.111,1,s<0?white:0xffbf1a,registration,s<0?pi:0,0,[0,1024,plateWidth,38])
   }
 }
 if(bus){
   shell([[.225,1.12,-4.91,4.91,.21],[.36,w,-5,5,.28],[4.168,w,-5,5,.28],[4.32,1.192,-4.93,4.93,.27],[roof,.98,-4.83,4.83,.24]],white,body)
   for(const s of sides){
     for(const y of [1.52,3.414]){
       box(0,y,s*4.968,2.196,1.17,.086,glass)
       if(s<0&&y<2)sticker(0,y,-5.014,2.17,1.14,pi,[0,0,486,250])
       if(y>2)for(const j of sides)sticker(j*.548,y,s*5.014,1.053,1.138,s>0?0:pi,[j<0?252:0,600,246,229])
       box(0,y,s*5.023,.045,1.164,.03,ink)
       box(s*1.22,y,0,.079,1.236,9.63,ink)
       for(let j=0;j<8;j++){
         const z=(j-3.5)*1.181
         sticker(s*1.262,y,z,1.123,1.152,s*pi/2,[252*((j+(y>2?0:1))%4),600,246,229])
       }
     }
     sticker(0,2.244,s*5.023,2.104,.322,s>0?0:pi,[0,s>0?372:266,658,100],lit)
     sticker(s*1.264,2.511,0,6.8,.622,s*pi/2,[0,484,1016,104],lit)
     box(s*1.257,.41,0,.025,.055,9.41,trim)
     if(near)for(const j of sides){
       box(s*1.071,4.125,j*4.98,.118,.047,.048,j<0?ice:red,lit)
       box(s*1.254,.648,j*4.55,.028,.062,.146,0xff9700,lit)
     }
   }
   for(const z of [-4.119,0]){
     box(-1.261,1.315,z,.038,1.89,1.139,ink)
     for(const j of sides){
       box(-1.286,1.315,z+j*.268,.027,1.771,.48,glass)
       if(near){
         box(-1.302,1.268,z+j*.079,.016,1.542,.021,0xf8c145,lit)
         box(-1.302,1.164,z+j*.263,.016,.062,.415,0xe2372a)
         box(-1.302,.576,z+j*.263,.016,.057,.415,0xebe3c1)
       }
     }
   }
   for(let i=0;i<6;i++)box(0,1.19+i*.111,5.023,1.86,.045,.025,black)
   box(0,4.366,1.05,1.65,.145,5.6,0x9d1721)
   if(near)for(const z of [.022,2.495]){
     box(0,4.461,z,1.168,.065,1.357,ink)
     for(let k=-5;k<=5;k++)box(0,4.497,z+k*.11,1.126,.021,.048,trim)
   }
   for(const s of sides){
     strut([.18*s,1.014,-5.026],[.86*s,1.164,-5.036],.021,black)
     box(s*1.28,2.028,0,.028,.06,9.136,ink)
     box(s*1.26,2.838,0,.03,.028,9.332,silver)
   }
 }else{
   const belt=van?1.196:cab?1.047:hatch?.93:.956
   const front=van?-2.12:cab?-1.283:hatch?-1.307:-1.429
   const back=van?2.58:cab?2.12:police?2.19:hatch||estate?L-.093:1.866
   const topFront=van?-1.53:cab?-.927:-.624
   const topBack=van?2.42:cab?1.865:police?1.71:hatch?1.397:estate?1.915:1.024
   const topW=w-(van?.072:cab?.102:.176)
   shell([[.18,w-.15,-L+.113,L-.12,.235],[.253,w-.046,-L+.018,L-.015,.213],
     [.437,w,-L,L,.152],[.776,w,-L,L,.165],[belt-.035,w-.039,-L+.114,L-.041,.214],
     [belt,w-.101,front-.056,back+.026,.247]],white,body)
   const panes=[[belt-.049,w-.067,front,back,.152],[roof-.14,topW,topFront,topBack,.15]]
   if(windows){
     windows.shell(panes,glass,0,false)
     // The opaque dashboard and headliner hide the paint inside the windows.
     shell([[belt-.021,w-.089,front+.034,back-.03,.172],[belt+.012,w-.094,front+.067,back-.074,.163]],ink)
     box(0,roof-.16,(topFront+topBack)*.5,topW*1.92,.038,topBack-topFront-.167,ink)
     box(0,belt+.024,front+.318,1.375,.047,.379,ink)
     box(0,roof-.24,topFront+.05,.233,.072,.055,ink)
     box(0,roof-.193,topFront+.05,.028,.073,.028,ink)
     // Right-hand drive. Only the portions visible over the belt are built.
     function seat(s,z,person){
       const x=s*.416,y=van?1.765:cab?1.506:roof-.303
       part(round,x,(belt+y)/2-.04,z+.177,.463,y-belt+.066,.207,ink,0,0,.14)
       part(round,x,y-.021,z+.181,.263,.211,.174,trim)
       if(person<0)return
       const skin=[0xb17053,0xd9946a,0x895136,0xe4b88d][person]
       const hair=[0x221a1f,0x51332b,0x221722,0x764831][person]
       const coat=police?0xacc947:[0x244066,0x814055,0x334451,0x14615b][person]
       const chest=y-.239
       const top=chest+.107
       part(round,x,(belt+top)*.5-.085,z,.42,top-belt+.17,.273,coat,0,0,.12)
       part(round,x,chest,z,.446,.205,.262,coat)
       part(small,x,y-.138,z,.119,.177,.107,skin)
       part(round,x,y,z,.177,.23,.197,skin)
       part(round,x,y+.051,z+.017,.189,.162,.199,hair)
       part(small,x,y-.018,z-.092,.043,.048,.027,skin)
       for(const k of sides){
         part(small,x+k*.039,y+.008,z-.088,.028,.016,.012,ink)
         part(small,x+k*.085,y-.016,z+.009,.028,.06,.041,skin)
       }
       strut([x+s*.152,y-.182,z-.08],[x-s*.164,y-.478,z-.146],.027,black)
       if(police)box(x,chest,z-.131,.321,.044,.017,silver)
       if(s<0||z>0)for(const k of sides)
         part(small,x+k*.181,chest-.11,z-.039,.128,.313,.14,coat,0,0,.314)
       if(s<0||z>0)return
       const wheelY=Math.max(belt+.054,chest-.02),wheelZ=z-.406
       part(steeringWheel,x,wheelY,wheelZ,1,1,1,black,0,0,-.42)
       strut([x,belt,wheelZ-.111],[x,wheelY,wheelZ],.058,ink)
       for(const k of sides){
         const hand=[x+k*.147,wheelY+.026,wheelZ+.022]
         const elbow=[x+k*.202,chest-.153,z-.147]
         strut([x+k*.163,chest,z],elbow,.098,coat)
         strut(elbow,hand,.087,coat)
         part(small,...hand,.083,.092,.081,skin)
       }
     }
     const driver=van?-1.175:cab?-.493:hatch?-.246:-.304
     seat(1,driver,police||cab?2:variant)
     seat(-1,driver,police?0:estate||van?1:-1)
     if(!van){
       seat(-1,.662,cab?3:hatch?2:-1)
       seat(1,.662,cab?1:-1)
     }
   }else shell(panes,glass,0,false)
   shell([[roof-.153,topW+.022,topFront-.008,topBack+.015,.164],
     [roof-.077,topW-.014,topFront+.091,topBack-.073,.182],
     [roof,topW-.167,topFront+.317,topBack-.323,.212]],white,body)
   if(van){
     // Leave side windows for the driver, with enclosed cargo doors behind.
     shell([[belt-.068,w-.027,-.761,back+.028,.132],[roof-.11,topW+.022,-.761,topBack+.018,.132]],white,body)
     if(near)for(const s of sides){
       box(.09*s,1.137,L+.011,.056,.15,.024,trim)
       for(const y of [1.396,1.932]){
         const rear=back+.028-(y-belt+.068)*(back-topBack+.01)/(roof-belt-.042)
         box(.844*s,y,rear,.094,.052,.055,trim)
       }
     }
     strut([0,belt-.044,back+.031],[0,roof-.12,topBack+.025],.018,trim)
   }
   for(const s of sides){
     const x=s*(w-.065),tx=s*topW
     for(const [a,b,thickness] of [[front+.065,topFront+.092,.064],[back-.092,topBack-.084,.102],[.02,-.046,.076]]){
       strut([x,belt-.054,a],[tx,roof-.155,b],thickness,white,body)
     }
     if(!van&&near){
       strut([x,belt-.03,1.15],[tx,roof-.135,police||cab?1.083:.802],.045,ink)
       strut([x,belt-.006,front+.084],[x,belt-.006,back-.134],.026,trim)
       strut([tx,roof-.159,topFront+.085],[tx,roof-.159,topBack-.074],.026,trim)
       box(s*w,.59,-1.092,.015,.416,.011,trim)
       box(s*w,.59,1.081,.015,.416,.011,trim)
     }
     if(near){
       const low=belt-.049,run=(topFront-front)/(roof-.14-low)
       strut([s*.072,belt+.026,front+.075*run-.014],[s*.614,belt+.061,front+.11*run-.014],.016,ink)
       box(s*(w-.042),belt-.041,.062,.047,.029,hatch?2.626:2.997,silver,alloy)
       box(s*w,.293,0,.024,.059,hatch?1.994:2.437,trim)
       box(s*w,.676,.051,.022,.493,.016,trim)
       for(const z of van?[-.876,.872]:[-.164,.872]){
         box(s*(w-.011),belt-.132,z,.049,.046,.208,ink)
         box(s*(w+.014),belt-.13,z,.023,.027,.175,silver,alloy)
       }
     }
     if(estate){
       box(s*.581,roof+.019,.618,.041,.045,1.941,trim)
       box(s*.581,roof+.044,.618,.041,.016,1.939,silver,alloy)
     }
     if(van){
       box(s*(w-.027),belt+.052,.961,.024,.034,2.748,trim)
       strut([s*(w-.028),belt,-.746],[s*(topW+.016),roof-.168,-.746],.026,trim)
       sticker(s*(w+.026),.764,.427,1.815,.337,s*pi/2,[0,842,440,84],lit)
     }
     if(police){
       for(let i=0;i<6;i++)for(let j=0;j<2;j++){
         const z=(i-2.5)*.601
         if(Math.abs(z)>1.28&&!j)continue
         box(s*(w+.009),.513+j*.204,z,.021,.2,.599,(i+j)%2?0xd4ff11:0x1948ac,lit)
       }
       sticker(s*(w+.025),.844,-.553,.991,.174,s*pi/2,[500,84,516,105],lit)
       box(s*.618,roof+.021,.335,.033,.059,1.836,trim)
     }
     if(cab)sticker(s*(w+.014),.618,-.55,.918,.184,s*pi/2,[460,842,420,84])
     if(near){
       box(s*(w-.19),.365,-L+.018,.232,.115,.067,ink)
       box(s*(w-.302),.312,L+.028,.164,.067,.064,black)
       if(!van&&!cab){
         part(hub,s*(w-.297),.31,L+.051,.063,.079,.103,silver,alloy,pi/2)
         part(hub,s*(w-.297),.31,L+.062,.048,.061,.082,black,0,pi/2)
       }
     }
   }
   if(hatch||estate)box(0,roof-.079,topBack+.025,topW*1.9,.048,.261,white,body)
   box(0,.365,-L+.01,1.37,.119,.1,trim)
   box(0,.348,L-.01,1.64,.131,.102,trim)
   box(0,cab?.684:.677,-L-.012,cab?.85:.819,cab?.487:.199,.046,ink)
   if(cab){
     if(near)for(let k=-6;k<=6;k++)box(k*.063,.677,-L-.045,.014,.45,.021,silver,alloy)
     box(0,roof+.011,-.697,.517,.193,.174,ink)
     sticker(0,roof+.014,-.786,.473,.153,pi,[500,0,220,80],lit)
   }else if(near)for(const y of [.624,.674,.724])box(0,y,-L-.038,.76,.014,.012,silver,alloy)
   if(police){
     box(0,roof+.034,.047,1.481,.056,.253,trim)
     for(const s of sides){
       box(s*.423,roof+.112,.047,.643,.109,.226,blue,s<0?flashL:flashR)
       box(s*.28,.679,-L-.062,.115,.064,.024,blue,s<0?flashL:flashR)
     }
     sticker(0,.734,L+.025,1.044,.341,0,[666,266,354,206],lit)
     sticker(0,.759,L+.03,.741,.157,0,[500,84,516,105],lit)
     // Bonnet lettering follows the rising edge of the hood.
     part(panel,0,belt-.016,-L+.353,.928,.204,1,white,lit,pi,pi/2-.05,[500,84,516,105])
   }else{
     box(0,.655,L+.008,1.044,.028,.026,silver)
     box(0,.73,L+.011,.118,.079,.028,trim)
     box(0,.73,L+.033,.083,.048,.018,silver)
   }
   box(0,roof-.163,topBack+.034,.375,.033,.021,red,stoplamp)
 }
 wheels();lamps()
 return {mesh:finish(),windows:windows?.finish(),L,w,lampY,roof,r}
}

function bloomMap(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96
 const c=canvas.getContext('2d'),grad=c.createRadialGradient(48,48,0,48,48,48)
 for(const [u,a] of [[0,.98],[.18,.61],[.43,.24],[.7,.078],[1,0]])grad.addColorStop(u,'rgba(255,255,255,'+a+')')
 c.fillStyle=grad;c.fillRect(0,0,96,96)
 return new T.CanvasTexture(canvas)
}
function glows({w,L,lampY,roof},police){
 const {part,finish}=builder(1024)
 function glow(x,y,z,width,height,col,kind,ground=false){
   part(panel,x,y,z,width,height,1,col,kind,!ground&&z<0?pi:0,ground?-pi/2:0,[0,0,1024,1024])
 }
 for(const s of sides){
   glow(0,.029,s*L*.46,4.1*w,L*2.05,0x040612,0,true)
   glow(s*(w-.301),lampY,-L-.081,1.12,.68,ice,headlamp)
   glow(s*(w-.246),lampY,L+.078,.75,.53,red,stoplamp)
   glow(s*(w-.32),.031,-L-.531,2.07,4.23,0xbcefff,headlamp,true)
   glow(s*(w-.255),.031,L+.245,1.35,2.329,0xf5131d,stoplamp,true)
   if(police){
     for(const j of sides)glow(s*.419,roof+.11,j*.204,1.916,1.63,0x168bff,s<0?flashL:flashR)
     glow(s*1.015,.034,.433,6.49,6.84,0x1176ff,s<0?flashL:flashR,true)
   }
 }
 return finish()
}

function material(paint,state,mark){
 const mat=new T.MeshStandardMaterial({
   map:artwork,vertexColors:true,roughness:.275,metalness:.36,envMapIntensity:.85
 })
 mat.onBeforeCompile=shader=>{
   shader.uniforms.fleetPaint={value:paint}
   shader.uniforms.fleetState=state
   shader.uniforms.fleetMark={value:mark}
   const varyings='varying float radiance; varying vec2 finish;\n'
   shader.vertexShader='attribute vec3 detail; uniform vec3 fleetPaint, fleetMark; uniform vec4 fleetState;\n'+varyings+shader.vertexShader
     .replace('#include <color_vertex>',`#include <color_vertex>
       if(detail.x==1.)vColor.rgb*=fleetPaint;
       if(detail.x==7.)vMapUv+=fleetMark.xy;
       radiance=detail.x==2.?3.5:detail.x==3.?fleetState.y:detail.x==4.?fleetState.z:detail.x==5.?fleetState.w:detail.x==6.?.69:detail.x==7.?.35:0.;
       if(detail.x==8.||detail.x==9.){
         float flash=step(.5,detail.x==9.?fleetMark.z:-fleetMark.z);
         vColor.rgb*=mix(.29,1.,flash);
         radiance=flash*4.7;
       }
       finish=detail.x==1.?vec2(.19,.43):detail.x==10.?vec2(.21,.75):detail.x==11.?vec2(.74,0.):vec2(.41,.14);`)
     .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
       mat2 spin;
       if(detail.y>0.){
         float s=sin(fleetState.x),c=cos(fleetState.x);
         spin=mat2(c,s,-s,c);
         objectNormal.yz=spin*objectNormal.yz;
       }`)
     .replace('#include <begin_vertex>',`#include <begin_vertex>
       if(detail.y>0.)transformed.yz=detail.yz+spin*(position.yz-detail.yz);`)
   shader.fragmentShader=varyings+shader.fragmentShader
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=finish.x;')
     .replace('#include <metalnessmap_fragment>','float metalnessFactor=finish.y;')
     .replace('#include <emissivemap_fragment>',
       '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*radiance;')
     .replace('#include <opaque_fragment>',`
       // Thin streaks of the skyline over the wider environment reflection.
       if(finish.y>.4){
         vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
         float rim=exp(-abs(r.y-.34+.05*r.z)*58.);
         float windows=exp(-abs(sin(13.*r.x+6.*r.z))*7.)*smoothstep(.09,.37,r.y);
         outgoingLight+=vec3(.153,.21,.34)*rim+vec3(.12,.081,.042)*windows;
       }
       #include <opaque_fragment>`)
 }
 return mat
}
function flareMaterial(state){
 const mat=new T.MeshBasicMaterial({map:halo,transparent:true,vertexColors:true,depthWrite:false})
 mat.onBeforeCompile=shader=>{
   shader.uniforms.fleetState=state
   shader.vertexShader='attribute vec3 detail; uniform vec4 fleetState; varying float glow;\n'+shader.vertexShader
     .replace('#include <begin_vertex>',`#include <begin_vertex>
      glow=detail.x==0.?1.:detail.x==2.?.76:detail.x==3.?.21+fleetState.y*.16:detail.x==4.?fleetState.z*.19:fleetState.w*.19;
      if(position.y<.04&&detail.x>0.)glow*=.47;`)
   shader.fragmentShader='varying float glow;\n'+shader.fragmentShader.replace('#include <map_fragment>',
     '#include <map_fragment>\ndiffuseColor.a*=glow;')
 }
 return mat
}

// Follow the next bend in the same path the driver is using. End the
// signal when the outgoing heading agrees with the current heading.
function turn(car){
 if(!car?.path?.length||car.pursuing||car.returning)return 0
 const {index,path,x,z,yaw}=car
 const next=path[(index+1)%path.length]
 if((next.x-x)**2+(next.z-z)**2>17**2)return 0
 const after=path[(index+2)%path.length]
 const across=(after.x-next.x)*Math.cos(yaw)+(after.z-next.z)*Math.sin(yaw)
 return Math.abs(across)>.22?Math.sign(across):0
}

export function fleetVehicle(type,color,index=0){
 const variant=type==='saloon'?index%3:0,key=type+variant
 if(!templates.has(key)){
   const data=model(type,variant,true)
   data.far=model(type,variant,false).mesh
   data.glows=glows(data,type==='police')
   templates.set(key,data)
 }
 artwork??=graphics();halo??=bloomMap()
 const {mesh,windows,far,glows:spill,r}=templates.get(key)
 const tint=new T.Color(({cab:0x151925,police:0xe8eff8,bus:0xd61022})[type]??color??0x546370)
 if(type==='saloon'&&index%4===1)tint.set([0xad652c,0x458779,0x873454,0x355ba1][Math.floor(index/4)%4])
 const state={value:new T.Vector4(0,1.17,0,0)}
 const mark=new T.Vector3(index%4*.25,-Math.floor(index%96/4)*plateHeight/atlasHeight,0)
 const root=new T.Group(),mat=material(tint,state,mark),near=new T.Group()
 const distant=new T.Mesh(far,mat)
 distant.visible=false
 near.add(new T.Mesh(mesh,mat))
 if(windows)near.add(new T.Mesh(windows,windscreen))
 root.add(near,distant,new T.Mesh(spill,flareMaterial(state)))
 let last
 function update(time,speed,brake,pursuing,distance=0,car,flicker=true){
   const dt=last==null?0:Math.max(0,Math.min(.2,time-last))
   last=time
   near.visible=distance<(near.visible?43:37)
   distant.visible=!near.visible
   mark.z=flicker&&(time+index*.127)%.72<.36?turn(car):0
   const v=state.value
   v.x=(v.x-speed*dt/r)%(pi*2)
   v.y=brake?4.3:1.17
   const p=time%1
   v.z=pursuing&&p<.38?4.8:0
   v.w=pursuing&&p>.5&&p<.88?4.8:0
 }
 return {root,update}
}

export {pedestrians} from './street-crowd.js'
