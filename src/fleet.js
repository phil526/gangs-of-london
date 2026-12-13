// Traffic and foot traffic for the driving map. Vehicle axes are in metres,
// forward is -Z. All vehicles of a given type share their geometry and atlas.
import * as T from 'three'
const pi=Math.PI,sides=[-1,1],ink=0x101625,trim=0x263242,silver=0xb5c1ca,black=0x090d16
const body=1,headlamp=2,stoplamp=3,flashL=4,flashR=5,lit=6
const tyre=new T.CylinderGeometry(.5,.5,1,20).rotateZ(pi/2)
const cube=new T.BoxGeometry(),panel=new T.PlaneGeometry()
const white=0xffffff,glass=0x15263b,red=0xff0710,blue=0x126bff,ice=0xc8eeff
const templates=new Map()
let artwork,halo

function graphics(){
 const canvas=document.createElement('canvas'),size=1024
 canvas.width=canvas.height=size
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
 for(const [i,registration] of ['LL25 TXB','LV74 WCD','YX25 MPV','LK72 KDX','LN24 LXR'].entries()){
   words(0,i*52,244,48,registration,'#fffdf5','#11141b')
   words(248,i*52,244,48,registration,'#ffc52f','#11141b')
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
     c.fillStyle=i===2?'#172336':'#243344'
     c.beginPath();c.arc(cx,cy,25,0,2*pi);c.fill()
     c.beginPath();c.ellipse(cx+6,cy+69,39,45,0,0,2*pi);c.fill()
     rect(cx+28,741,16,77,'#29323c')
   }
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
function builder(){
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
       uv.push((a+1+(c-2)*tex.getX(i))/1024,1-(b+1+(d-2)*(1-tex.getY(i)))/1024)
     }else uv.push(.5,.045)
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
 function shell(rings,col,kind=0){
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
   const end=(rings.length-1)*steps
   for(let i=2;i<steps;i++)idx.push(0,i-1,i,end,end+i,end+i-1)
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

function model(type){
 const {part,box,sticker,strut,shell,finish}=builder()
 const bus=type==='bus',van=type==='van',police=type==='police',cab=type==='cab'
 const w=bus?1.25:van?1.03:cab?.97:.96,L=bus?5:van?2.63:cab?2.25:2.3
 const r=bus?.493:van?.382:.337,axles=bus?[-2.91,2.95]:[.78-L,L-.72]
 const plate=(bus?0:van?1:police?2:cab?3:4)*52
 const lampY=bus?.79:van?.86:.69
 const roof=bus?4.37:van?2.39:cab?1.89:police?1.65:1.49
 // Axles are slightly inset. The painted shoulder sits just inside the
 // dark wheel well, with a second inset disc behind the alloy spokes.
 function wheels(){
   for(const s of sides)for(const z of axles){
     for(const [x,diameter,depth,col] of [[-.105,2.17,.24,black],[-.059,2,.18,0x1a1a21],[.034,1.38,.015,silver],[.043,1.2,.012,trim],[.051,.47,.025,0x919ca4]]){
       part(tyre,s*(w+x),r,z,depth,r*diameter,r*diameter,col)
     }
     for(let j=0;j<7;j++){
       const a=j*2*pi/7
       box(s*(w+.055),r+.393*r*Math.cos(a),z+.393*r*Math.sin(a),.021,.52*r,r*(bus?.29:.148),silver,0,0,a,undefined,[r,z])
     }
   }
 }
 function mirror(s,y,z){
   strut([s*(w-.08),y-.065,z],[s*(w+.148),y,z-.043],.043,trim)
   box(s*(w+.151),y,z-.038,.175,bus?.34:.112,.117,ink)
   box(s*(w+.151),y,z+.024,.151,bus?.31:.091,.012,silver)
   if(!bus)box(s*(w+.151),y,z-.099,.121,.015,.007,0xffaf48,lit)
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
     if(tall)box(x+s*.054,lampY+.122,L+.041,.254,.038,.01,0xff8500,lit)
     box(x,.421,-L-.013,.152,.028,.032,ice,lit)
     box(s*(w-.129),.448,L+.011,.129,.043,.017,red,lit)
     mirror(s,bus?2.15:van?1.47:cab?1.24:1.046,bus?-4.95:van?-1.97:-1.104)
   }
   for(const s of sides)sticker(0,bus?.658:.501,s*(L+.052),.51,.109,s<0?pi:0,[s>0?248:0,plate,244,48],lit)
 }
 if(bus){
   shell([[.225,1.12,-4.91,4.91,.21],[.36,w,-5,5,.28],[4.168,w,-5,5,.28],[4.32,1.192,-4.93,4.93,.27],[roof,.98,-4.83,4.83,.24]],white,body)
   for(const s of sides){
     for(const y of [1.52,3.414]){
       box(0,y,s*4.968,2.196,1.17,.086,glass)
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
     for(const j of sides){
       box(s*1.071,4.125,j*4.98,.118,.047,.048,j<0?ice:red,lit)
       box(s*1.254,.648,j*4.55,.028,.062,.146,0xff9700,lit)
     }
   }
   for(const z of [-4.119,0]){
     box(-1.261,1.315,z,.038,1.89,1.139,ink)
     for(const j of sides)box(-1.286,1.315,z+j*.268,.027,1.771,.48,glass)
   }
   for(let i=0;i<6;i++)box(0,1.19+i*.111,5.023,1.86,.045,.025,black)
   box(0,4.366,1.05,1.65,.145,5.6,0x9d1721)
   for(const s of sides){
     strut([.18*s,1.014,-5.026],[.86*s,1.164,-5.036],.021,black)
     box(s*1.28,2.028,0,.028,.06,9.136,ink)
     box(s*1.26,2.838,0,.03,.028,9.332,silver)
   }
 }else{
   const belt=van?1.196:cab?1.047:.956
   const front=van?-2.12:cab?-1.283:-1.429,back=van?2.58:cab?2.12:police?2.19:1.866
   const topFront=van?-1.53:cab?-.927:-.624,topBack=van?2.42:cab?1.865:police?1.71:1.024
   const topW=w-(van?.072:cab?.102:.176)
   shell([[.18,w-.15,-L+.113,L-.12,.235],[.253,w-.046,-L+.018,L-.015,.213],
     [.437,w,-L,L,.152],[.776,w,-L,L,.165],[belt-.035,w-.039,-L+.114,L-.041,.214],
     [belt,w-.101,front-.056,back+.026,.247]],white,body)
   shell([[belt-.049,w-.067,front,back,.152],[roof-.14,topW,topFront,topBack,.15]],glass)
   shell([[roof-.153,topW+.022,topFront-.008,topBack+.015,.164],
     [roof-.077,topW-.014,topFront+.091,topBack-.073,.182],
     [roof,topW-.167,topFront+.317,topBack-.323,.212]],white,body)
   if(van){
     // Leave side windows for the driver, with enclosed cargo doors behind.
     shell([[belt-.068,w-.027,-.761,back+.028,.132],[roof-.11,topW+.022,-.761,topBack+.018,.132]],white,body)
     for(const s of sides){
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
     if(!van){
       strut([x,belt-.03,1.15],[tx,roof-.135,police||cab?1.083:.802],.045,ink)
       strut([x,belt-.006,front+.084],[x,belt-.006,back-.134],.026,trim)
       strut([tx,roof-.159,topFront+.085],[tx,roof-.159,topBack-.074],.026,trim)
       box(s*w,.59,-1.092,.015,.416,.011,trim)
       box(s*w,.59,1.081,.015,.416,.011,trim)
     }
     strut([s*.072,belt+.023,front-.026],[s*.614,belt+.056,front-.012],.018,ink)
     box(s*(w-.042),belt-.041,.062,.047,.029,2.997,silver)
     box(s*w,.293,0,.024,.059,2.437,trim)
     box(s*w,.676,.051,.022,.493,.016,trim)
     for(const z of [-.164,.872])box(s*(w-(van?.004:.01)),belt-.132,z,.049,.033,.181,silver)
     if(van){
       box(s*(w-.027),belt+.052,.961,.024,.034,2.748,trim)
       strut([s*(w-.028),belt,-.746],[s*(topW+.016),roof-.168,-.746],.026,trim)
       sticker(s*(w+.026),.764,.893,1.815,.337,s*pi/2,[0,842,440,84],lit)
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
     box(s*(w-.19),.365,-L+.018,.232,.115,.067,ink)
     box(s*(w-.302),.312,L+.028,.164,.067,.064,black)
   }
   box(0,.365,-L+.01,1.37,.119,.1,trim)
   box(0,.348,L-.01,1.64,.131,.102,trim)
   box(0,cab?.684:.677,-L-.012,cab?.85:.819,cab?.487:.199,.046,ink)
   if(cab){
     for(let k=-6;k<=6;k++)box(k*.063,.677,-L-.045,.014,.45,.021,silver)
     box(0,roof+.011,-.697,.517,.193,.174,ink)
     sticker(0,roof+.014,-.786,.473,.153,pi,[500,0,220,80],lit)
   }else for(const y of [.624,.674,.724])box(0,y,-L-.038,.76,.014,.012,silver)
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
 return {mesh:finish(),L,w,lampY,roof}
}

function bloomMap(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96
 const c=canvas.getContext('2d'),grad=c.createRadialGradient(48,48,0,48,48,48)
 for(const [u,a] of [[0,.98],[.18,.61],[.43,.24],[.7,.078],[1,0]])grad.addColorStop(u,'rgba(255,255,255,'+a+')')
 c.fillStyle=grad;c.fillRect(0,0,96,96)
 return new T.CanvasTexture(canvas)
}
function glows({w,L,lampY,roof},police){
 const {part,finish}=builder()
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

function material(paint,state){
 const mat=new T.MeshStandardMaterial({
   map:artwork,vertexColors:true,roughness:.275,metalness:.36,envMapIntensity:.85
 })
 mat.onBeforeCompile=shader=>{
   shader.uniforms.fleetPaint={value:paint}
   shader.uniforms.fleetState=state
   shader.vertexShader='attribute vec3 detail; uniform vec3 fleetPaint; uniform vec4 fleetState; varying float radiance;\n'+shader.vertexShader
     .replace('#include <color_vertex>',`#include <color_vertex>
       if(detail.x==1.)vColor.rgb*=fleetPaint;
       radiance=detail.x==2.?3.5:detail.x==3.?fleetState.y:detail.x==4.?fleetState.z:detail.x==5.?fleetState.w:detail.x==6.?.69:0.;`)
     .replace('#include <begin_vertex>',`#include <begin_vertex>
       if(detail.y>0.){
         float s=sin(fleetState.x),c=cos(fleetState.x);
         transformed.yz=detail.yz+mat2(c,s,-s,c)*(position.yz-detail.yz);
       }`)
   shader.fragmentShader='varying float radiance;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',
     '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*radiance;')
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

export function fleetVehicle(type,color){
 if(!templates.has(type)){
   const data=model(type)
   data.glows=glows(data,type==='police')
   templates.set(type,data)
 }
 artwork??=graphics();halo??=bloomMap()
 const {mesh,glows:spill}=templates.get(type)
 const tint=new T.Color(({cab:0x151925,police:0xe8eff8,bus:0xd61022})[type]??color??0x546370)
 const state={value:new T.Vector4(0,1.17,0,0)}
 const root=new T.Group()
 root.add(new T.Mesh(mesh,material(tint,state)),new T.Mesh(spill,flareMaterial(state)))
 let last
 function update(time,speed,brake,pursuing){
   const dt=last==null?0:Math.max(0,Math.min(.2,time-last))
   last=time
   const v=state.value
   v.x=(v.x-speed*dt/(type==='bus'?.493:type==='van'?.382:.337))%(pi*2)
   v.y=brake?4.3:1.17
   const p=time%1
   v.z=pursuing&&p<.38?4.8:0
   v.w=pursuing&&p>.5&&p<.88?4.8:0
 }
 return {root,update}
}

// A single instanced mesh covers walkers in the nearby blocks. The knees,
// ankles and shoulders swing in local space before the instance transform.
function walkers(limit){
 const {part,shell,box,finish}=builder()
 const ball=new T.SphereGeometry(.5,8,5),small=new T.SphereGeometry(.5,6,3)
 const segment=new T.CylinderGeometry(.45,.5,1,6)
 const skin=0xdba885
 shell([[.74,.168,-.112,.135,.071],[.935,.146,-.109,.119,.066],[1.322,.181,-.118,.119,.069],[1.417,.123,-.088,.095,.038]],white,1)
 part(ball,0,1.519,-.019,.205,.287,.219,skin,2)
 part(ball,0,1.607,.007,.227,.182,.234,0x362723)
 box(0,1.521,-.123,.045,.044,.039,skin,2)
 part(small,0,1.393,.041,.332,.182,.263,0x353a46)
 box(0,1.35,-.099,.013,.116,.026,silver)
 for(const s of sides){
   const leg=s<0?3:4,arm=s<0?5:6
   box(.041*s,1.551,-.109,.021,.013,.021,trim)
   part(segment,.083*s,.649,0,.147,.46,.145,0x263146,leg)
   part(segment,.083*s,.263,0,.114,.439,.129,0x1b2536,leg)
   part(small,.083*s,.084,-.042,.141,.15,.25,trim,leg)
   box(.083*s,.036,-.045,.117,.039,.213,0xbbb6b0,leg)
   part(segment,.204*s,1.237,.014,.116,.336,.147,white,arm)
   part(segment,.204*s,.953,-.025,.101,.274,.115,white,arm,0,.31)
   part(small,.204*s,.808,-.069,.089,.134,.09,skin,arm+2)
 }
 const geo=finish(),mat=new T.MeshLambertMaterial({vertexColors:true})
 const gait=new T.InstancedBufferAttribute(new Float32Array(limit*3),3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('gait',gait)
 mat.onBeforeCompile=shader=>{
   shader.vertexShader=`
     attribute vec3 detail;
     attribute vec3 gait;
     mat2 swing(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
   `+shader.vertexShader.replace('#include <color_vertex>',`
      float joint=detail.x;
      vColor=color;
      if(joint==1.||joint==5.||joint==6.)vColor*=instanceColor;
      if(joint==2.||joint>=7.)vColor*=gait.y;
   `).replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float side=mod(joint,2.)>.5?1.:-1.;
      float stride=sin(gait.x)*side;
      float lift=.024*abs(sin(gait.x));
      if(joint==3.||joint==4.){
        float knee=max(0.,side*cos(gait.x))*.72;
        if(position.y<.38)transformed.yz=vec2(.464,0.)+swing(-knee)*(position.yz-vec2(.464,0.));
        transformed.yz=vec2(.833,0.)+swing(.32*stride)*(transformed.yz-vec2(.833,0.));
      }
      if(joint>=5.){
        float wave=gait.z>.5&&side<0.?0.68:-.36*stride;
        transformed.yz=vec2(1.37,0.)+swing(wave)*(position.yz-vec2(1.37,0.));
      }
      transformed.y-=lift;
    `)
 }
 return new T.InstancedMesh(geo,mat,limit)
}
function umbrellas(limit){
 const {part,finish}=builder()
 const panelCount=12
 for(let i=0;i<panelCount;i++){
   const wedge=new T.SphereGeometry(1,1,3,i*2*pi/panelCount,2*pi/panelCount,0,pi/2)
   part(wedge,0,1.83,-.103,.562,.231,.562,i%2?0xcacfdb:white)
 }
 part(new T.CylinderGeometry(.008,.01,1.171,6),.204,1.513,-.271,1,1,1,silver,0,0,.28)
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 return new T.InstancedMesh(finish(),mat,limit)
}
export function pedestrians(scene,roads){
 const limit=148,people=walkers(limit),umbrellasOn=umbrellas(limit)
 // Allocate these before the first render, including empty-street frames.
 for(const mesh of [people,umbrellasOn]){
   mesh.setColorAt(0,new T.Color(white))
   mesh.instanceColor.setUsage(T.DynamicDrawUsage)
 }
 halo??=bloomMap()
 const shade=new T.InstancedMesh(new T.PlaneGeometry(1.04,1.3).rotateX(-pi/2),new T.MeshBasicMaterial({map:halo,color:0x050816,transparent:true,depthWrite:false,opacity:.88}),limit)
 for(const mesh of [people,umbrellasOn,shade]){
   mesh.frustumCulled=false;mesh.count=0
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   scene.add(mesh)
 }
 const coats=[0x655b52,0x122137,0xe08b38,0xab2c48,0x196b71,0x969a9c,0x5b375d,0x242439,0x173f57,0x816950,0x9caba1].map(v=>new T.Color(v))
 const lanes=[],gait=people.geometry.attributes.gait
 let seed=814
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 for(const cross of [false,true])for(const road of roads)for(let i=1;i<roads.length;i++)for(const side of sides){
   const fixed=road+side*13.38,mid=(roads[i]+roads[i-1])/2
   const visitors=[]
   const count=Math.abs(mid)<160&&Math.abs(road)<170?6:3
   for(let k=0;k<count;k++){
     const pace=1.04+.66*rand(),height=.92+rand()*.174
     visitors.push({start:rand()*138,pace,height,offset:(k%2?1:-1)*.32,
       skin:.194+rand()*.897,coat:coats[Math.floor(rand()*coats.length)],umbrella:rand()<.22?coats[Math.floor(rand()*coats.length)]:null})
   }
   lanes.push({fixed,mid,cross,visitors})
 }
 const pose=new T.Object3D(),shadow=new T.Matrix4(),direction=new T.Vector3()
 return (time,playerX,playerZ,camera)=>{
   // The wet pavement shares the camera's horizontal field of view.
   // Leave a margin for umbrellas and the offset garage camera.
   let threshold=0
   if(camera){
     camera.getWorldDirection(direction)
     direction.y=0;direction.normalize()
     threshold=Math.max(0,Math.cos(Math.atan(Math.tan(camera.fov*pi/360)*camera.aspect)+.24))
   }
   let count=0,dry=0
   for(const {fixed,mid,cross,visitors} of lanes){
     const dx=(cross?playerX:playerZ)-mid,dz=(cross?playerZ:playerX)-fixed
     if(Math.abs(dx)>145||Math.abs(dz)>107)continue
     for(const person of visitors){
       const phase=(person.start+person.pace*time)%138
       const u=69-Math.abs(phase-69)-34.5
       if((dx-u)**2+dz**2>105**2)continue
       const lane=fixed+person.offset
       const x=cross?mid+u:lane,z=cross?lane:mid+u
       if(camera){
         const rx=x-camera.position.x,rz=z-camera.position.z
         if(rx*direction.x+rz*direction.z+2<threshold*Math.hypot(rx,rz))continue
       }
       const turn=T.MathUtils.smoothstep(phase,68.4,69.6)-T.MathUtils.smoothstep(phase,137.3,138)
       pose.position.set(x,.15,z)
       pose.rotation.y=(cross?-.5:1)*pi+turn*pi
       pose.scale.setScalar(person.height);pose.updateMatrix()
       people.setMatrixAt(count,pose.matrix);people.setColorAt(count,person.coat)
       shadow.makeTranslation(x,.163,z);shade.setMatrixAt(count,shadow)
       gait.setXYZ(count,phase*4.25,person.skin,+!!person.umbrella)
       if(person.umbrella){
         umbrellasOn.setMatrixAt(dry,pose.matrix);umbrellasOn.setColorAt(dry++,person.umbrella)
       }
       if(++count===limit)break
     }
     if(count===limit)break
   }
   people.count=shade.count=count;umbrellasOn.count=dry
   gait.needsUpdate=true
   for(const mesh of [people,umbrellasOn,shade]){
     mesh.instanceMatrix.needsUpdate=true
     if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
   }
 }
}
