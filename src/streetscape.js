import {glazing} from './breakables.js'
import * as T from 'three'
import {box,orb,group,cyl,paint,sign,pi} from './world.js'

const ivory=0xfff0d2,brass=0xb9894e,teal=0x163d3d,slate=0x253249,berry=0x962543,ink=0x17212c
const panes=new Map()
function pane(p,x,y,z,w,h,map){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 p.add(m);m.position.set(x,y,z);return m
}
// Layered interiors painted at window scale. Each trade has a different
// display and trim, including a reflected terrace across the road.
function frontage(kind,door){
 const key=kind+':'+door
 if(panes.has(key))return panes.get(key)
 const tx=paint(384,672,(c,W,H)=>{
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const disc=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,2*pi);c.fillStyle=color;c.fill()}
  const type=(str,y,size,color,font='D')=>{
    c.font=size+'px '+font;c.textAlign='center';c.fillStyle=color;c.fillText(str,192,y,355)
  }
  const shops=['FRESH DAILY','WALK INS','COLD DRINKS','LIVE MUSIC','NEWSAGENT','TAKE AWAY','HOME KIT','OPEN LATE','WOOD FIRED','PUBLIC HOUSE','SOURDOUGH','NEW IN']
  const blue='#152331',warm='#ffcb77',milk='#fff3ce'
  const light=c.createLinearGradient(0,0,0,H)
  light.addColorStop(0,'#17202b');light.addColorStop(.48,kind%3===0?'#79513a':'#505159');light.addColorStop(1,blue)
  rect(0,0,W,H,light)
  for(let i=0;i<3;i++){
    let x=60+i*132,y=i===1?109:76
    rect(x,0,4,y,blue)
    let g=c.createRadialGradient(x,y,0,x,y,74)
    g.addColorStop(0,'#fff3bf99');g.addColorStop(1,'#ffe3a600')
    rect(x-74,y-74,148,148,g)
    disc(x,y,16,milk);rect(x-27,y-11,54,10,'#ab7854')
  }
  if(door){
    rect(54,209,276,222,blue);rect(59,214,266,212,'#314355')
    type('O P E N',292,57,'#ffbf77');rect(106,314,172,3,warm)
    type('M O N    –    S A T',354,22,milk,'B')
    type('BRIXTON    /    SW9',390,20,milk,'B')
    for(let j=0;j<5;j++)rect(0,545+j*22,384,3,'#ead6b82e')
  }else if(kind===1||kind===3||kind===9){
    disc(192,318,129,'#d09b59');disc(192,318,122,blue)
    type(kind===1?'✂':kind===3?'♫':'♛',377,165,milk,'serif')
    type(shops[kind],529,44,milk)
    type('•   S O U T H    L O N D O N   •',584,18,warm,'B')
  }else{
    const colours=['#bd5148','#8b392f','#e7aa59','#b6b988','#658a72','#eee0b3']
    const bottles=[2,4,7].includes(kind)
    for(let row=0;row<3;row++){
      const y=350+row*124
      rect(0,y,384,14,'#241e24');rect(0,y,384,4,'#ddb27a')
      for(let i=0;i<(bottles?10:4);i++){
        const x=8+i*(bottles?37:94),col=colours[(i*7+row*2+kind)%6]
        if(bottles){
          const h=52+(i%3)*7
          rect(x,y-h,28,h,col);rect(x+8,y-h-21,12,28,col);rect(x+7,y-h-27,14,6,milk)
          rect(x,y-h*.73,28,24,'#ffefcbbe');rect(x+3,y-h,3,h,'#ffffff35')
        }else if(kind===11||kind===6){
          rect(x,y-16,75,14,col);rect(x+19,y-43,34,27,col);rect(x,y-6,78,5,milk)
        }else{
          disc(x+38,y-36,37,'#e9c189');disc(x+38,y-36,31,'#ba673d')
          for(let k=0;k<5;k++)disc(x+38+17*Math.cos(k*2.64),y-36+19*Math.sin(k*2.64),7,k%2?'#793522':warm)
        }
      }
    }
    type(shops[kind],211,46,milk)
  }
  c.save();c.globalAlpha=.2
  for(let i=0;i<4;i++){
    const y=130+(i%2)*52
    rect(100*i,y,99,260,'#162339')
    for(let k=0;k<2;k++)for(let j=0;j<3;j++)rect(100*i+13+j*29,y+22+k*63,16,39,'#a6c4cf')
  }
  c.restore();c.transform(1,0,-.44,1,0,0)
  rect(190,0,79,H,'#e1f4fa16');rect(284,0,16,H,'#e1f4fa1a');rect(463,0,149,H,'#e1f4fa0f')
 })
 panes.set(key,tx);return tx
}
export function localShop(p,i){
 const kind=i%12
 for(let k=-2;k<=2;k++){
   glazing(p,k*1.45,k===0?1.61:1.581,.275,1.245,k===0?2.84:2.154)
   pane(p,k*1.45,k===0?1.61:1.581,.24,1.245,k===0?2.84:2.154,frontage(kind,k===0))
   for(let j of [-1,1])box(p,k*1.45+j*.634,1.57,.246,.038,k===0?2.86:2.24,.049,brass)
   if(k){
     box(p,k*1.45,.475,.281,1.34,.096,.197,ivory)
     box(p,k*1.45,2.691,.274,1.34,.086,.149,ivory)
   }else{
     cyl(p,.475,1.24,.327,.042,.539,.042,brass)
     for(const y of [.992,1.478])box(p,.475,y,.281,.036,.036,.091,brass)
     box(p,0,.254,.274,1.213,.132,.033,brass)
   }
 }
 for(let s of [-1,1]){
   box(p,s*3.82,.457,.417,.324,.86,.091,slate)
   box(p,s*3.82,2.883,.417,.314,.241,.117,brass)
   box(p,s*2.6,4.28,.378,.05,.049,.521,slate)
   cyl(p,s*2.6,4.17,.639,.317,.147,.317,slate)
   cyl(p,s*2.6,4.09,.639,.27,.027,.27,ivory)
 }
 if(kind===1){
   for(let j=0;j<14;j++)cyl(p,-.776,1.684+j*.073,.51,.199,.073,.199,[berry,ivory,slate,ivory][j%4])
   for(const y of [1.592,2.727])orb(p,-.776,y,.51,.266,.266,.266,ivory)
 }
 if(i%2){
   const plate=group();p.add(plate);plate.position.set(0,4.51,.121)
   pane(plate,0,0,0,2.42,.49,roadPlate(i%3))
 }
}
const road=[]
function roadPlate(i){
 return road[i]??=paint(600,120,c=>{
   c.fillStyle='#fffae9';c.fillRect(0,0,600,120)
   c.strokeStyle='#252637';c.lineWidth=4;c.strokeRect(4,4,592,112)
   c.fillStyle='#23222c';c.font='72px D';c.fillText(['BRIXTON RD','MARKET ROW','ELECTRIC AVE'][i],20,80,432)
   c.fillStyle='#bd2334';c.fillText('SW9',469,80,110)
   c.font='bold 21px B';c.fillText('L O N D O N    B O R O U G H    O F    L A M B E T H',20,105)
 })
}
let leaves
function greenery(p,x,y,z,w,h,angle){
 if(!leaves)leaves=paint(512,320,c=>{
   for(let i=0;i<43;i++){
     const u=36+Math.random()*440,len=62+Math.random()*207
     c.beginPath();c.moveTo(u,8);c.quadraticCurveTo(u+24,len/2,u,len)
     c.strokeStyle='#4c652c';c.lineWidth=3;c.stroke()
     for(let j=0;j<12;j++){
       c.save();c.translate(u+11*Math.sin(j*.31),j*len/12+16);c.rotate((j%2?1:-1)*(.9+Math.random()))
       c.fillStyle=['#85ad49','#4c812d','#295631','#33704b','#749738','#3d672d'][Math.floor(Math.random()*6)]
       c.beginPath();c.ellipse(0,10,8,22,0,0,pi*2);c.fill()
       c.fillStyle='#dbed9f57';c.fillRect(-1,0,2,29)
       if(j<5&&Math.random()<.19){
         c.fillStyle=Math.random()<.43?'#ffe2ac':'#d74e5b'
         for(let k=0;k<6;k++){c.rotate(pi/3);c.beginPath();c.ellipse(0,6,4,7,0,0,pi*2);c.fill()}
       }
       c.restore()
     }
   }
 })
 const mat=new T.MeshLambertMaterial({map:leaves})
 const o=new T.Mesh(new T.PlaneGeometry(w,h),mat);p.add(o);o.position.set(x,y,z);o.rotation.y=angle;return o
}
// The static batcher collects all of the transparent-cut foliage together.
export function leafCutouts(root){
 for(const m of root.children)if(m.material?.map===leaves&&leaves){
   m.material.alphaTest=.48;m.material.side=T.DoubleSide
 }
}
export function flowerBox(p,x,y,z,w,angle=0){
 const q=group();p.add(q);q.position.set(x,y,z);q.rotation.y=angle
 box(q,0,0,0,w,.236,.347,teal)
 box(q,0,.119,0,w+.051,.041,.376,brass)
 for(let j=0;j<3;j++)greenery(q,w*.29*(j-1),.046,.178,w*.605,.672+.36*(j%2),0)
 for(let j=0;j<5;j++){
   let o=box(q,(j-2)*w*.183,.227,0,.251,.276,.308,[0x6e953f,0x446128,0x709548][j%3],new T.IcosahedronGeometry(.5,0))
   o.rotation.z=j*.72
 }
}
export function urbanGarden(p,x,z){
 for(let j=0;j<4;j++){
   const q=group();p.add(q);q.position.set(x,1.12,z);q.rotation.y=j*pi/2
   for(let k=-1;k<=1;k++){
     greenery(q,k*.801,.027,1.31,1.079,.805,0)
     greenery(q,k*.8,.31,1,1.182,.815,.28).rotation.x=-.87
   }
   for(let k=0;k<8;k++){
     const a=k*2.4
     orb(q,Math.cos(a)*1.006,.16+.12*Math.sin(a*5),.75+.25*Math.sin(a),.523,.524,.528,[0x617e36,0x447031,0x316536][k%3])
   }
 }
}
function curve(p,pts,r,col){
 const spine=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)))
 box(p,0,0,0,1,1,1,col,new T.TubeGeometry(spine,18,r,6,false))
}
export function vaultedGallery(p){
 const lit=new T.MeshBasicMaterial({color:0xffedb0})
 for(const s of [-1,1]){
   for(let i=-4;i<=4;i++){
     const z=i*8
     flowerBox(p,s*7.31,5.046,z,2.69,-s*pi/2)
     const q=group();p.add(q);q.position.set(7.32*s,0,z);q.rotation.y=-s*pi/2
     for(const d of [-1,1]){
       curve(q,[[0,6.1,0],[.08*d,6.93,0],[.59*d,7.67,0],[1.57*d,8.105,0],[3.95*d,8.333,0]],.081,brass)
       curve(q,[[0,6.21,0],[.13*d,6.88,0],[.64*d,7.475,0],[1.75*d,7.972,0],[3.96*d,8.217,0]],.031,ivory)
     }
     cyl(q,0,7.19,0,.205,2.35,.205,ivory)
     for(const y of [6.11,7.257,8.209])cyl(q,0,y,0,.298,.103,.298,brass)
     if(Math.abs(i)<=2){
       box(q,0,2.419,.474,.144,1.61,.186,brass)
       cyl(q,0,2.388,.617,.146,1.36,.146,lit)
       for(let y of [1.69,3.086])cyl(q,0,y,.617,.226,.116,.226,brass)
     }
   }
 }
 for(let z of [-31,-17,17,31]){
   for(let s of [-1,1]){
     curve(p,[[s*7.29,6.203,z],[s*6.89,7.573,z],[s*5.045,8.661,z],[s*2.64,9.48,z],[0,9.812,z]],.089,brass)
     curve(p,[[s*7.29,6.43,z],[s*6.829,7.83,z],[s*5.045,8.92,z],[s*2.64,9.76,z],[0,10.056,z]],.048,ivory)
     for(let i=1;i<=6;i++){
       const x=i*.963,y=9.77-.042*x*x-.002*x*x*x
       box(p,s*x,y+.101,z,.052,.279,.06,brass)
     }
   }
   cyl(p,0,8.82,z,.041,2.12,.041,brass)
   for(let i=0;i<12;i++){
     const a=i*pi/6
     const x=.786*Math.cos(a),v=.786*Math.sin(a)
     if(i%3===0)curve(p,[[0,8.25,z],[x*.42,7.859,z+v*.42],[x,7.638,z+v]],.02,brass)
     orb(p,x,7.613,z+v,.232,.232,.232,lit)
   }
   box(p,0,7.618,z,1,1,1,brass,new T.TorusGeometry(.785,.038,6,42)).rotation.x=pi/2
 }
}

export function boutique(q,x,i,colour){
 const p=group();q.add(p);p.position.set(x,1.073,-.777);p.rotation.y=x>0?-.23:.23
 cyl(p,0,.029,0,.575,.047,.575,brass)
 cyl(p,0,.351,0,.046,.65,.046,brass)
 // Fitted display form with lapels and a wooden finial.
 const line=[[.253,.356],[.259,.394],[.174,.593],[.186,.716],[.235,.816],[.239,.921],[.19,.99],[.089,1.051],[.073,1.094]]
 const suit=new T.LatheGeometry(line.map(([x,y])=>new T.Vector2(x,y)),20)
 box(p,0,0,0,1,1,.704,colour,suit)
 cyl(p,0,1.107,0,.145,.133,.137,ivory)
 orb(p,0,1.191,0,.164,.092,.154,brass)
 for(let s of [-1,1]){
   box(p,s*.073,.928,.142,.066,.302,.041,ivory).rotation.z=-s*.395
   orb(p,s*.223,.784,.01,.143,.485,.177,colour).rotation.z=s*.149
 }
 for(let k=0;k<3;k++)orb(p,0,.747-.077*k,.137,.022,.022,.02,brass)
 const bx=x>0?-.532:.532
 for(let j=0;j<3;j++){
   const c=[berry,teal,brass,slate][(i+j)%4]
   box(p,bx,.083+j*.138,.122,.349,.133,.297,c)
   box(p,bx,.142+j*.138,.122,.352,.023,.306,ivory)
   box(p,bx,.083+j*.138,.272,.058,.129,.006,brass)
 }
}
export function paving(p){
 const mark=paint(384,512,(c,w,h)=>{
   c.textAlign='center';c.fillStyle='#f8d45a';c.font='214px D'
   c.fillText('BUS',192,220,360);c.fillText('STOP',192,449,356)
   for(let k=0;k<2600;k++)c.clearRect(Math.random()*w,Math.random()*h,1+Math.random()*4,Math.random()*6)
 })
 for(const s of [-1,1]){
   const street=group();p.add(street);street.rotation.y=s>0?0:pi
   const m=pane(street,3.53,.017,11.25,2.08,3.063,mark)
   m.material.alphaTest=.43;m.rotation.x=-pi/2
   for(let z of [-25.6,-1.307,18.855]){
     const x=1.6
     cyl(street,x,.014,z,.857,.022,.857,ink)
     cyl(street,x,.03,z,.785,.019,.785,0x555760)
     for(let j=-4;j<=4;j++)box(street,x,.042,z+j*.075,Math.sqrt(.378**2-(j*.075)**2)*1.85,.012,.029,ink)
   }
   for(let z of [-31.4,-22.2,-17,-8.1,5.4,11.7,21.8,31.3]){
     const b=group();street.add(b);b.position.set(6.484,.028,z)
     for(let k=-1;k<=1;k++)box(b,0,.005,k*.203,.59,.011,.011,0x898274)
   }
   for(let z of [-12,12]){
     for(let i=-3;i<=3;i++){
        const xx=6.6
        box(street,xx,.023,z+i*.375,1.02,.015,.369,0xbd7651)
        for(let j=0;j<7;j++)for(let a=0;a<2;a++)box(street,xx+(j-3)*.14,.038,z+i*.375+a*.146-.076,.058,.019,.058,0xda936e)
     }
   }
 }
}
