import * as T from 'three'
import {box,orb,round,paint} from './world.js'
import {weave} from './textiles.js'
import {tone} from './clothes.js'
import {scalp} from './portraits.js'
import {fitCut} from './outfits.js'

const tau=Math.PI*2,ink=0x14171d,white=0xf1efed
// Panel, shoulder, joggers, lower arm, contrast tape and hem.
const colours=[
 [0x152138,0x1b2534,0x171c27,0x1d283e,0xbfc6d2,0x17171d],
 [0xc6c9ca,0xc6c9ca,0xc9cccc,0xc6c9ca,0x25262b,0x15181d],
 [0x48464b,0x53799f,0x52769b,0x9ca1a7,0x131921,0x1e2026],
 [0x282b32,0x343742,0x20232a,0x282b32,0xf8f9f5,0x161719],
 [0x21242b,0x21242b,0x1d2027,0x21242b,0xe0ddd1,0x12161b],
 [0x191d21,0x14161a,0x1e2424,0x2c2e35,0xc5f750,0x121417],
 [0x68abcf,0x70b4d4,0x64a7d1,0x69acd6,0xe7f3fe,0x426e96]
]
export function cutFor(wear){
 if(wear?.[13])return fitCut(wear[13])
 if(!wear?.[0])return null
 const id=wear[0],[shell,yoke,legs,cuff,trim,hem]=colours[id]
 return {id,shell,yoke,legs,cuff,trim,hem,
    folds:[1,.14,.35,.56,.30,.46,.37][id],
    volume:[1,.96,.99,1.09,.97,1.03,.96][id]}
}
function geometry(pos,ix,uv){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setIndex(ix)
 if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.computeVertexNormals()
 return g
}
function piping(root,knots,r,c,sides=5){
 const path=new T.CatmullRomCurve3(knots.map(p=>new T.Vector3(...p)))
 return box(root,0,0,0,1,1,1,c,new T.TubeGeometry(path,Math.max(4,knots.length*2),r,sides))
}
const tex=new Map()
function fabric(cut){
 const {shell,yoke,trim,hem,id}=cut
 if(tex.has(id))return tex.get(id)
 const colour=n=>'#'+n.toString(16).padStart(6,'0')
 const map=paint(1024,512,ctx=>{
  const poly=(n,points,w=0)=>{
    ctx.beginPath()
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
    if(w){ctx.strokeStyle=colour(n);ctx.lineWidth=w;ctx.stroke()}
    else{ctx.fillStyle=colour(n);ctx.fill()}
  }
  const rect=(color,...args)=>{ctx.fillStyle=colour(color);ctx.fillRect(...args)}
  // The UV cut is at the back, under the spine seam.
  rect(shell,0,0,1024,512)
  const dip=id===2?233:id===4?188:205
  const top=[[0,145],[142,136],[293,138],[393,172],[512,dip],[631,172],[731,138],[882,136],[1024,145]]
  poly(yoke,[[0,0],...top,[1024,0]])
  if(id===5){
    rect(trim,0,148,1024,142)
    for(let row=0;row<6;++row)for(let k=-1;k<26;++k){
     const x=k*42+row%2*21,y=148+row*23
     poly(row%3?0x526c31:0x749431,[[x,y],[x+16,y],[x+47,y+23],[x+31,y+23]])
    }
    for(let y=154;y<290;y+=7)rect(0x94b73d,0,y,1024,1)
  }else if(id===6){
    for(let d of [-1,1])for(let j=0;j<2;j++)poly(j?trim:0x3d87af,[[512+d*(176+9*j),32],[512+d*(158+9*j),218],[512+d*(166+9*j),512]],3)
  }else if(id===3){
    ctx.font='76px Impact, sans-serif'
    ctx.fillStyle='#f7f1df'
    ctx.textAlign='center'
    for(let x of [0,1024]){
      ctx.fillText('AFTER',x,223);ctx.fillText('HOURS',x,288)
      ctx.font='23px Impact, sans-serif';ctx.fillText('S O U T H   •   S W 9',x,321)
      ctx.font='76px Impact, sans-serif'
    }
  }else{
    poly(trim,top,id===1?13:id===2?3.5:4.8)
  }
  for(let d of [-1,1]){
    const x=k=>512+d*k
    const curve=[[x(58),0],[x(68),50],[x(113),78],[x(175),156]]
    poly(id===4?trim:hem,curve,id===4?4:1)
    if(id===4)poly(trim,[[x(84),34],[x(116),250],[x(155),520]],3)
    const pocket=[[x(101),423],[x(126),376],[x(144),318]]
    poly(hem,pocket,4);poly(id===4?trim:ink,pocket,1.85)
    rect(ink,x(142)-2,313,4,19)
    ctx.setLineDash([1.5,2])
    poly(id===1?0x949899:0x727880,pocket.map(([a,b])=>[a+d*6,b]),1.15)
    ctx.setLineDash([])
  }
  if(id!==3){
    rect(ink,506,0,12,512)
    for(let j=0;j<512;j+=3.25)rect(0x6d6b68,510,j,4,1.45)
    for(let x of [500,522])rect(id===1?0xa3a4a5:hem,x,0,1.5,512)
  }
  rect(hem,0,496,1024,16)
  if(id===4)rect(trim,0,497,1024,2)
  // South London crown, printed on the left breast.
  const badge=id===1?ink:white
  poly(badge,[[578,120],[589,128],[598,117],[606,128],[617,120],[611,138],[584,138]])
  rect(badge,585,141,26,3)
  ctx.font='14px Impact, sans-serif';ctx.fillStyle=colour(badge);ctx.textAlign='center';ctx.fillText('SW9',598,159)
  // Repeatable heather fibres. Do not consume the simulation's random stream.
  let random=30494
  const next=()=>((random=(Math.imul(random,1664525)+1013904223)>>>0)/4294967296)
  for(let i=0;i<41000;i++){
    ctx.fillStyle=i%2?'#e2ebf2':'#10111b';ctx.globalAlpha=(id===1?.096:.061)*next()
    ctx.fillRect(next()*1024,next()*512,1+next()*6,.87)
  }
  ctx.globalAlpha=1
 })
 map.anisotropy=4
 tex.set(id,map)
 return map
}
export function outer(root,cut,near=true){
 const {yoke,trim,hem,id,volume,folds}=cut
 const n=near?64:16,pos=[],uv=[],ix=[]
 // A flare over the waistband, athletic side panels and a high neck.
 const rings=[
  [.848,.181,.122],[.854,.202,.145],[.869,.209,.148],[.893,.21,.147],
  [.923,.212,.15],[.972,.211,.153],[1.024,.2,.144],[1.111,.197,.145],
  [1.164,.209,.153],[1.244,.222,.162],[1.304,.231,.16],[1.34,.239,.161],
  [1.377,.221,.149],[1.407,.173,.119],[1.43,.131,.111],[1.444,.121,.115],[1.487,.116,.123],[1.498,.099,.113]
 ]
 for(const [j,[y,w,d]] of rings.entries()){
  for(let i=0;i<=n;i++){
    const a=(i/n-.5)*tau,x=Math.sin(a),z=Math.cos(a)
    const fold=folds*(.005*Math.sin(3*a+12*y)+.003*Math.cos(5*a-27*y))*(1-Math.pow(Math.max(0,z),6))
    const r=y>1.42?1:volume
    const front=Math.max(0,z)
    pos.push((r*w+fold)*Math.sign(x)*Math.abs(x)**.932,y+.006*folds*Math.sin(2*a+21*y),
      (r*d+fold)*Math.sign(z)*Math.abs(z)**.91+.007*front-.008*(1-front))
    uv.push(i/n,(y-.848)/.65)
    if(i&&j){
     const k=j*(n+1)+i
     ix.push(k-n-2,k-n-1,k,k,k-1,k-n-2)
    }
  }
 }
 const body=new T.Mesh(geometry(pos,ix,uv),new T.MeshPhongMaterial({map:fabric(cut),shininess:11,specular:0x1c1b20}))
 root.add(body)
 // A loop of material slopes back from the throat and falls into the hood.
 const hood=[],seam=[],indices=[],loop=near?42:14,depth=near?12:7
 const c=new T.Color(yoke)
 for(let i=0;i<loop;i++){
   const a=tau*i/loop,x=Math.sin(a),z=Math.cos(a),back=.5-.5*z
   for(let j=0;j<depth;j++){
     const b=tau*j/depth,r=.026+.042*back
     const xx=(.129+Math.cos(b)*r)*x,yy=1.462-.062*back+.028*x*x+Math.sin(b)*(.04+.052*back)
     const zz=(.158+Math.cos(b)*r)*z-.034-.018*back
     hood.push(xx,yy,zz)
     if(j===1)seam.push([xx,yy,zz])
     const k=i*depth+j,v=((i+1)%loop)*depth+j
     const p=i*depth+(j+1)%depth,q=((i+1)%loop)*depth+(j+1)%depth
     indices.push(k,v,q,q,p,k)
   }
 }
 const collar=box(root,0,0,0,1,1,1,c.clone().multiplyScalar(.9).getHex(),geometry(hood,indices))
 if(!near)return
 piping(root,[...seam,seam[0]],.0026,id===4?trim:c.clone().multiplyScalar(.62).getHex())
 if(id!==3){
   round(root,0,1.463,.147,.016,.032,.012,hem,.004)
   round(root,.005,1.443,.15,.009,.039,.006,0x7c8389,.002).rotation.z=.23
   piping(root,[[0,1.446,.145],[0,1.424,.128],[0,1.414,.123]],.0049,hem)
 }
 if(id===3){
   for(const s of [-1,1]){
     piping(root,[[s*.051,1.46,.12],[s*.06,1.38,.152],[s*.074,1.265,.169]],.004,hem)
     orb(root,s*.074,1.263,.169,.008,.037,.008,0xb1bac6)
   }
 }
 return collar
}
// A knitted shell with empty eye and mouth openings. It follows the same
// pivot as the expression rig. No second face is painted into the fabric.
// The ear line is higher than the back strap. Build the rim and the
// peak from one continuous curve so that moving the head cannot split them.
// The hood is open from the chin to the brow. Fit the binding to that opening,
// including the fabric that faces inward above the shoulders.
export function raisedHood(h,wear,near,base){
 const cut=cutFor(wear),cloth=cut?.yoke??base
 const tape=cut?.id===4?0xc9c5b4:new T.Color(cloth).multiplyScalar(.67).getHex()
 const rows=[
   // height, width, depth, centre, half angle of opening
   [1.421,.161,.151,-.017,.003],[1.45,.161,.164,-.011,.03],
   [1.478,.158,.173,-.013,.26],[1.507,.154,.177,-.017,.49],
   [1.563,.149,.18,-.014,.717],[1.628,.151,.179,-.012,.812],
   [1.692,.149,.177,-.012,.817],[1.729,.144,.173,-.014,.678],
   [1.749,.139,.165,-.018,.488],[1.763,.134,.157,-.016,.321],
   [1.772,.129,.154,-.015,.158],[1.775,.125,.153,-.015,0],
   [1.797,.105,.135,-.013,0],[1.816,.081,.104,-.013,0],
   [1.827,.04,.061,-.013,0],[1.831,.0003,.0003,-.013,0]]
 const n=near?52:20,verts=[],tri=[],uv=[],seam=[],left=[],right=[]
 for(const [j,[y,w,d,centre,open]] of rows.entries()){
   for(let i=0;i<=n;i++){
     const a=open+(tau-2*open)*i/n
     const fold=.0027*Math.cos(a*7+y*28)+.0024*Math.sin(a*6-y*16)
     const p=[(w+fold)*Math.sin(a),y+.002*Math.cos(a*4),centre+(d+fold)*Math.cos(a)]
     if(j<=11&&i===0)left.push(p)
     if(j<=11&&i===n)right.push(p)
     if(i===n/2)seam.push(p)
     verts.push(...p);uv.push(i/n*3,(y-1.421)*5)
     if(j&&i){const k=j*(n+1)+i;tri.push(k-n-2,k-n-1,k,k,k-1,k-n-2)}
   }
 }
 const mat=new T.MeshPhongMaterial({map:weave(),color:cloth,side:T.DoubleSide,shininess:14,specular:0x131217})
 mat.color.multiplyScalar(1.25)
 h.add(new T.Mesh(geometry(verts,tri,uv),mat))
 if(near){
   const binding=[...left,...right.reverse().slice(1)]
   piping(h,binding,.0075,cloth,8)
   piping(h,binding.map(([x,y,z])=>[x,y,z+.0067]),cut?.id===4?.0023:.0016,tape)
   piping(h,seam,.0028,tape)
 }
}

export function fittedCap(root,near,tint=0x70b4d4,underHood=false,skin=0xa76a4e,diamond=false,masked=false){
 const {sin,cos,abs,PI}=Math,arc=n=>Math.sign(n)*abs(n)**.915
 const dark=new T.Color(tint).multiplyScalar(.58).getHex()
 const thread=new T.Color(tint).multiplyScalar(.78).getHex()
 function patch(n,m,at,c,reverse=false){
   const pos=[],ix=[]
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
     pos.push(...at(i/n,j/m))
     if(!i||!j)continue
     const k=j*(n+1)+i
     if(reverse)ix.push(k,k-n-1,k-n-2,k-n-2,k-1,k)
     else ix.push(k-n-2,k-n-1,k,k,k-1,k-n-2)
   }
   return box(root,0,0,0,1,1,1,c,geometry(pos,ix))
 }
 const seq=(f,n=30)=>Array.from({length:n+1},(_,i)=>f(i/n))
 function crown(a,t,r=0){
   const x=sin(a),z=cos(a)
   const seat=1.656+.027*z+.004*x*x+.012*Math.max(z,0)**4
   const lip=seat+(underHood?.011:masked?.011:0)
   const extra=(diamond?.009:0)+(masked?.021:0)
   const y=lip+(1.819+extra-lip-(underHood?.008:0))*t
   const v=Math.max(0,(y-1.721-.4*extra)/(underHood?.09:.098+.6*extra))
   const curve=Math.max(.002,1-v**(diamond?3.35:2.72))**.472
   const front=.0025*z*Math.sin(PI*t)
   const fit=1-T.MathUtils.smoothstep(y,1.673,1.755)
   const [width,depth,centre]=scalp((y-1.647)*1000)
   const d=T.MathUtils.lerp((.132+front+.007*t)*curve,.001*depth+.0045,fit)+r
   const w=T.MathUtils.lerp((.114+.005*Math.sin(PI*t))*curve,.001*width+.004,fit)+r
   const axis=T.MathUtils.lerp(-.007-.006*t,centre*.001,fit)
   const dr=masked?(.014+.009*Math.sin(t*PI)):0
   return [arc(x)*(w+dr*curve),y,axis+arc(z)*(d+dr*curve)]
 }
 {
   // Fade into the skin behind the ears and under the rear strap.
   if(!underHood&&near&&!masked){
     const pos=[],col=[],ix=[]
     const hair=new T.Color(0x181716)
     for(let j=0;j<8;j++)for(let i=0;i<=70;i++){
       const u=i/70,a=1.21+(tau-2.42)*u,t=j/7
       const e=Math.min(a,tau-a)
       const bottom=1.651-.012*T.MathUtils.smoothstep(e,1.3,1.91)-.071*T.MathUtils.smoothstep(e,1.8,2.7)+.002*Math.sin(17*a)
       const y=bottom+(crown(a,0)[1]-bottom+.018)*t
       const [w,d,z]=scalp((y-1.647)*1000)
       const r=t<.143?-.0015:.0018+.0011*t
       const mix=(.98-.79*t)*T.MathUtils.smoothstep(u,-.035,.02)*T.MathUtils.smoothstep(1-u,-.035,.02)
       const colour=hair.clone().lerp(new T.Color(skin),mix)
       pos.push(arc(sin(a))*(w*.001+r),y,z*.001+arc(cos(a))*(d*.001+r))
       col.push(colour.r,colour.g,colour.b)
       const k=j*71+i
       if(i&&j)ix.push(k-72,k-71,k,k,k-1,k-72)
     }
     const fade=geometry(pos,ix)
     fade.setAttribute('color',new T.Float32BufferAttribute(col,3))
     root.add(new T.Mesh(fade,new T.MeshPhongMaterial({vertexColors:true,specular:0x141317,shininess:20})))
   }
   patch(near?72:24,near?18:8,(u,t)=>crown(tau*u,1-(1-t)**1.62),tint)
   patch(near?72:24,1,(u,t)=>crown(tau*u,0,-.012*t),dark,true)
   piping(root,seq(u=>crown(tau*u,.012),near?74:28),.0021,tint)
   orb(root,0,crown(0,1)[1],-.013,.021,.009,.021,thread)
   if(near&&!underHood){
     for(const t of [.032,.05])piping(root,seq(u=>crown(tau*u,t,.0004),70),.00049,thread,4)
     for(let i=0;i<6;++i){
       const a=tau*i/6
       piping(root,seq(t=>crown(a,.022+t*.971,.00045),20),.00096,thread)
       const dot=crown(a+PI/6,.56,.0001)
       orb(root,...dot,.007,.007,.007,dark)
       piping(root,seq(t=>crown(a+PI/6+.035*cos(t*tau),.56+.022*sin(t*tau),.0007),14),.00093,tint)
     }
     const band=(u,t,r=.002)=>crown((.352+.296*u)*tau,.026+.104*t,r)
     patch(40,3,band,thread)
     for(const t of [.07,.93])piping(root,seq(u=>band(u,t,.0024)),.00065,dark)
     for(const u of [.07,.11,.15])piping(root,seq(t=>band(u,t*1.1-.05,.0031),6),.0016,0x89949e)
     for(const t of [-.05,1.05])piping(root,seq(u=>band(.07+.08*u,t,.0031),6),.0016,0x89949e)
     if(!diamond){
       for(let i=-1;i<=1;i++)patch(4,5,(u,v)=>crown(i*.076+.046*(u-.5)+.046*(v-.5),.184+.151*v,.0018),white)
     }else{
       for(let j=0;j<2;j++){
         const span=j?.09:.19
         const loop=seq(u=>{const a=u*tau,b=Math.abs(cos(a))+Math.abs(sin(a))
           return crown(cos(a)*span/b,.318+sin(a)*span*.91/b,.0024)
         },56)
         piping(root,loop,j?.0015:.002,0xffdc7d,6)
       }
     }
   }
 }
 function brim(u,t,down=0){
   const x=2*u-1,a=1.015*x,blend=1-x**8
   const rear=crown(a,.015,-.0043)
   const tip=[(diamond?.127:.106)*sin(1.27*x),1.683-(diamond?.005:.024)*x*x+(underHood||masked?.011:0),(masked?.014:0)+(diamond?.225-.026*x*x-.068*x**8:.224-.068*x*x-.042*x**8)]
   const p=rear.map((v,k)=>v+(tip[k]-v)*blend*t)
   p[1]+=.003*sin(PI*t)*blend-down
   return p
 }
 const k=near?52:18
 patch(k,6,brim,tint,true)
 patch(k,5,(u,v)=>brim(u,v,.005),dark)
 patch(k,1,(u,v)=>brim(u,1,v*.005),thread,true)
 piping(root,seq(u=>brim(u,1,.0025),k),.00263,tint,6)
 if(near)for(const t of [.74,.81,.88,.95]){
   piping(root,seq(u=>brim(.015+u*.97,t,-.00044),40),.00051,thread,4)
 }
}

export function covering(h,wear,near,skinTone){
 const [look,,mask]=wear
 const cap=wear[6]??+(look===6&&mask<2)
 if(cap)fittedCap(h,near,wear.length>=13?tone(wear.slice(10,13)):0x70b4d4,false,skinTone,cap===2,mask>=2)
 const n=near?112:48,m=near?66:32,partial=mask===0
 if(mask<2){
   if(mask===1||look)return
 }
 const pos=[],uv=[],ix=[]
 const path=[[1.406,.092,.106,0],[1.445,.105,.117,.002],[1.492,.101,.122,.004],
  [1.54,.119,.127,.01],[1.571,.122,.13,.008],[1.612,.123,.137,.005],
  [1.635,.126,.137,.002],[1.661,.126,.134,0],[1.728,.121,.139,-.005],
  [1.774,.112,.131,-.01],[1.802,.082,.091,-.008],[1.814,.033,.042,0],[1.817,.001,.001,0]]
 function surface(a,y){
   let i=1
   while(i<path.length-1&&path[i][0]<y)i++
   const b=path[i],p=path[i-1]
   const at=k=>p[k]+(b[k]-p[k])*(y-p[0])/(b[0]-p[0])
   const c=Math.cos(a),nose=.027*Math.exp(-(((y-1.606)/.033)**2)-(a/.29)**2)
   return [at(1)*Math.sin(a),y,at(3)+at(2)*Math.sign(c)*Math.abs(c)**.944+nose]
 }
 const holes=mask===2?[[-.38,1.647,.294,.021],[.38,1.647,.294,.021],[0,1.562,.312,.018]]:[[0,1.659,.911,.035]]
 const yMax=partial?1.637:1.817
 for(let j=0;j<=m;j++){
   const y=1.406+(yMax-1.406)*j/m
   for(let i=0;i<=n;i++){
     const a=(i/n-.5)*tau
     pos.push(...surface(a,y));uv.push(i/n*3,j/m*2)
     if(!j||!i)continue
     const u=a-Math.PI/n,v=y-(yMax-1.406)*.5/m
     if(!partial&&holes.some(([b,h,w,r])=>Math.abs((u-b)/w)**3+Math.abs((v-h)/r)**2<1.03))continue
     const k=j*(n+1)+i
     ix.push(k-n-2,k-n-1,k,k,k-1,k-n-2)
   }
 }
 const cloth=mask>=2&&wear.length>=13?tone(wear.slice(7,10)):mask===3?0x262e37:0x222327
 const binding=new T.Color(cloth).multiplyScalar(.56).getHex()
 const skin=new T.MeshPhongMaterial({color:cloth,map:weave(),side:T.DoubleSide,specular:0x15171d,shininess:19})
 h.add(new T.Mesh(geometry(pos,ix,uv),skin))
 if(!near)return
 if(partial){
   piping(h,Array.from({length:41},(_,i)=>surface((i/40-.5)*tau,yMax)),.004,ink)
   return
 }
 for(const [a,y,w,r] of holes){
   const loop=[]
   for(let i=0;i<=28;i++){
     const b=tau*i/28,co=Math.cos(b)
     const p=surface(a+w*Math.sign(co)*Math.abs(co)**.67,y+r*Math.sin(b))
     p[2]+=.0015;loop.push(p)
   }
   const liner=[],order=[]
   for(const [j,[x0,y0,z0]] of loop.entries()){
     liner.push(x0,y0,z0,x0*.97,y0,z0-.039)
     const k=j*2
     if(j)order.push(k-2,k,k+1,k+1,k-1,k-2)
   }
   h.add(new T.Mesh(geometry(liner,order),new T.MeshPhongMaterial({color:0x1c1d21,side:T.DoubleSide})))
   piping(h,loop,.0047,binding,7)
 }
 for(const s of [-1,1]){
   piping(h,[1.432,1.51,1.552,1.6,1.64,1.712,1.766,1.799,1.814].map(y=>surface(s*(.77+Math.cos(23*y)*.33+(mask===3?.59:0)),y)),.00165,new T.Color(cloth).multiplyScalar(1.19).getHex())
   if(mask===3)for(let j=0;j<4;j++)for(let i=0;i<5;i++){
     const [x,y,z]=surface(s*(.041+i*.068),1.555+j*.009)
     orb(h,x,y,z+.001,.004,.004,.003,0x0c1015)
   }
 }
}
// Full-depth eye stays and laces sit above the toe. The two designs
// share an ankle pivot and contact plane with the ordinary street shoe.
export function lows(root,s,wear){
 const panda=wear[1]===2,accent=panda?tone(wear.slice(3)):0xefefea
 const edge=panda?0x272a30:0xc5c6c5,lining=panda?0x292c31:0xd0d4d6
 const lace=panda?accent:0xffffff
 const steps=[[-.102,.0001,-.009],[-.099,.016,.016],[-.095,.041,.048],[-.079,.059,.062],[-.045,.063,.062],
    [-.014,.064,.056],[.009,.064,.049],[.052,.061,.064],[.077,.063,.054],
    [.105,.069,.032],[.128,.071,.016],[.154,.069,.008],[.177,.062,.003],[.195,.044,-.002],[.202,.024,-.009],[.205,.004,-.017],[.205,.0001,-.018]]
 const off=z=>-s*.009*Math.max(0,z/.2)**2
 const lift=z=>.011*Math.max(0,(z-.136)/.07)**2
 const N=32,outline=(a,w)=>Math.sign(a)*Math.abs(a)**w
 function layer(style){
   const pos=[],ix=[]
   for(const [j,[z,w,top]] of steps.entries()){
     const high=(style===0?top:style===1?-.043:style===2?-.068:-.042)+lift(z)
     const low=(style===0?-.047:style===1?-.07:style===2?-.082:-.045)+lift(z)
     const rim=style===0?1:style===1?1.04:style===2?1.039:1.051
     for(let i=0;i<N;i++){
       const a=tau*i/N
       const y=(high+low)*.5+(high-low)*.5*outline(Math.sin(a),style===0?.68:.3)
       pos.push(off(z)+w*rim*outline(Math.cos(a),style===0?.663:.4),y,z)
       const k=j*N+i,q=j*N+(i+1)%N
       if(j)ix.push(k-N,q-N,k,q-N,q,k)
     }
   }
   box(root,0,0,0,1,1,1,[0xeeeef0,white,panda?accent:0xd7dcde,0xd8dadd][style],geometry(pos,ix))
 }
 for(let i=0;i<4;i++)layer(i)
 // Reinforcements curve over the heel and around the perimeter of the toe.
 for(const dir of [-1,1]){
   const pos=[],ix=[]
   for(const [j,[z,w,top]] of steps.entries()){
     const reach=z>.2?1.554:z<-.02?.61:z>.113?.84:.91
     for(let i=0;i<=9;i++){
       const a=-.87+i*(.91+reach)/9
       pos.push(off(z)+dir*(w+(z>.204?.00033:.0019))*outline(Math.cos(a),.663),lift(z)+(top-.047)*.5+(top+.047)*.51*outline(Math.sin(a),.68),z)
       const k=10*j+i
       if(j&&i&&(z<=.009||z>=.128)){
         if(dir>0)ix.push(k-11,k-10,k,k,k-1,k-11)
         else ix.push(k,k-10,k-11,k-11,k-1,k)
       }
     }
   }
   box(root,0,0,0,1,1,1,accent,geometry(pos,ix))
   const rim=steps.slice(2,-1).map(([z,w])=>[dir*w*1.044+off(z),-.053+lift(z),z])
   piping(root,rim,.001,0xb4b9bf)
   const flash=[[dir*.06,-.007,-.051],[dir*.065,-.011,-.01],[dir*.063,-.022,.042],[dir*.064,-.015,.08]]
   piping(root,flash,.0063,accent)
   piping(root,flash.map(([x,y,z])=>[x,y-.011,z]),.001,lining)
   piping(root,[[dir*.048,.053,-.067],[dir*.061,.042,-.02],[dir*.053,.067,.031],[dir*.038,.077,.046],
     [dir*.039,.051,.087],[dir*.047,.022,.122]],.008,accent)
   for(let j=0;j<6;++j){
     const x=dir*.035,z=.036+j*.0155,y=.085-.0097*j
     orb(root,x,y,z,.012,.008,.012,edge)
     if(j<5)piping(root,[[x,y,z],[0,y+.004-.003*j*0.37,z+.006],[-x,y-.0097,z+.0155]],.00385,lace,6)
   }
   for(let j=0;j<12;j++){
     const z=j*.022-.069
     box(root,dir*.031,-.082+lift(z),z,.053,.005,.012,panda?accent:0xdce0df).rotation.y=dir*.28
   }
 }
 round(root,off(.205),-.027,.205,.004,.038,.0017,accent,.0007)
 round(root,0,.052,.075,.066,.013,.107,lining,.005).rotation.x=.657
 round(root,0,.087,.042,.046,.008,.025,accent,.002).rotation.x=.57
 round(root,0,.041,.111,.033,.006,.009,0xafb4b7,.002).rotation.x=.57
 for(const i of [-1,0,1])box(root,.008*i,.09,.046,.004,.006,.012,panda?white:0xb1b6bc)
 for(let j=0;j<4;j++){
   const z=.131+j*.012
   for(let i=j===3?-3:-4;i<=(j===3?3:4);i++){
     const x=i*.0095
     const h=.018-j*.00394-.021*(x/.061)**4
     orb(root,x+off(z),h,z,.0038,.0019,.0038,0x777d84)
   }
 }
 const cuff=Array.from({length:32},(_,i)=>{
   const a=i*tau/31
   return [.047*Math.sin(a),.059+.007*Math.cos(a),.053*Math.cos(a)-.032]
 })
 piping(root,cuff,.009,lining,8)
 round(root,0,.024,-.096,.063,.031,.009,accent,.004)
 for(const x of [-.012,0,.012])round(root,x,.025,-.101,.005,.016,.003,panda?0xe8e6dd:0xadb3b5,.001)
}
