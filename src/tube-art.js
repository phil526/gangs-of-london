import {scan} from './materials.js'
import {contacts,contactUV,wearMap,finishGLSL} from './surfaces.js'
import * as T from 'three'
import {box,paint,pi} from './world.js'

export const stationName='Camden Vale'
const stationLabel=stationName.toUpperCase()
const navy='#081f58',ivory='#fff5df',steel=0x28333b
function text(c,label,size,x,y,width,color=ivory,font='bold Arial'){
 c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
 c.font=font.replace(' ', ' '+size+'px ')
 c.fillText(label,x,y,width)
}
function disc(c,x,y,r,color){
 c.beginPath();c.arc(x,y,r,0,pi*2);c.fillStyle=color;c.fill()
}
function plane(p,x,y,z,w,h,map,yaw=0,pitch=0){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 m.material.color.setScalar(.53)
 m.rotation.set(pitch,yaw,0,'YXZ');m.position.set(x,y,z);p.add(m);return m
}
function panel(p,x,y,z,w,h,label,bg,fg,yaw=0,pitch=0){
 const map=paint(1024,Math.round(1024*h/w),(c,W,H)=>{
   c.fillStyle=bg;c.fillRect(0,0,W,H)
   text(c,label,H*.72,W*.5,H*.53,W*.92,fg)
 })
 return plane(p,x,y,z,w,h,map,yaw,pitch)
}
function rally(c,x,y,r){
 disc(c,x,y,r,'#d80e18');disc(c,x,y,r*.68,'#fbf7ef')
 c.fillStyle=navy;c.fillRect(x-r*1.27,y-r*.264,r*2.54,r*.528)
 text(c,stationLabel,r*.357,x,y+r*.022,r*2.24,'white')
}
// Original screen-printed travel and music posters.
function print(n){
 return paint(768,1072,(c,w,h)=>{
   const [bg,accent,ink,title,sub]=[
     ['#ffcb72','#e63720','#142537','SOUTH BANK','CROSS THE RIVER  /  AFTER DARK'],
     ['#15122d','#fa2741','#f9db9e','NIGHT BUS',stationLabel+'    •    LIVE AT THE CROWN'],
     ['#eee4bf','#1da999','#023a45','KEW','GARDENS  •  RICHMOND  •  LONDON'],
     ['#047090','#fbb823','#061f45',stationLabel,'THE MARKET  /  OPEN EVERY DAY']
   ][n]
   c.fillStyle=bg;c.fillRect(0,0,w,h)
   disc(c,410,446,306,accent)
   c.fillStyle=ink
   if(n===1){
     for(let i=0;i<18;i++){
       c.save();c.translate(384,451);c.rotate(i*.349)
       c.fillRect(12,91,10,231+i%3*38);c.restore()
     }
     disc(c,384,451,205,bg);disc(c,384,451,62,ink);disc(c,384,451,20,bg)
   }else if(n===2){
     for(let i=0;i<5;i++){
       const x=98+i*143,y=624-Math.sin(i*.785)*165
       c.beginPath();c.arc(x,y,88,pi,2*pi);c.fill();c.fillRect(x-88,y,176,800-y)
       for(let j=-2;j<=2;j++)for(let k=0;k<4;k++){
         c.fillStyle=bg;c.fillRect(x+j*30-11,y+k*39,19,31);c.fillStyle=ink
       }
     }
   }else{
     for(let i=0;i<22;i++){
       const y=500+Math.sin(i*i)*98
       c.fillRect(i*38,y,40,821-y)
       c.fillStyle=bg
       for(let j=0;j<6;j++)if((j+i)%3)c.fillRect(i*38+6,y+20+j*27,9,14)
       c.fillStyle=ink
     }
     if(!n){
       c.strokeStyle=ink;c.lineWidth=12;c.beginPath();c.arc(260,491,209,0,pi*2);c.stroke()
       for(let i=0;i<20;i++){
         c.save();c.translate(260,491);c.rotate(pi*i/10);c.fillRect(-2,0,4,208);disc(c,0,211,16,ink);c.restore()
       }
     }else{
       c.fillStyle='#ee3b23';c.fillRect(99,424,546,312)
       for(let i=0;i<6;i++)for(let j=0;j<2;j++){
         c.fillStyle=ink;c.fillRect(114+i*87,449+j*142,74,86)
       }
       disc(c,198,730,53,ink);disc(c,548,730,53,ink)
     }
   }
   const fg=n===3?ivory:ink
   text(c,title,140,384,109,711,fg,'bold D')
   text(c,sub,43,384,873,703,fg,'bold B')
   c.fillStyle=fg;c.fillRect(37,919,694,5)
   text(c,'T R A V E L    B Y    T U B E',27,298,985,553,fg)
   rally(c,662,987,44)
   for(let i=0;i<22000;i++){
     c.fillStyle=i%2?'#fff4ce25':'#19132125'
     c.fillRect(Math.random()*w,Math.random()*h,2,3)
   }
 })
}
function surface(name){
 const map=paint(1024,1024,(c,w,h)=>{
   const wall=name==='tile',grid=wall?8:4
   const W=w/grid,H=wall?W/2:W
   c.fillStyle=wall?'#6a6a61':'#252b31';c.fillRect(0,0,w,h)
   for(let y=0;y<h;y+=H)for(let x=wall&&y/H%2?-W*.5:0;x<w;x+=W){
     const light=Math.random()*8
     c.fillStyle=wall?'hsl(40,20%,'+(78+light)+'%)':'hsl(207,9%,'+(29+light*.63)+'%)'
     c.fillRect(x+1,y+1,W-2,H-2)
     c.fillStyle=wall?'#fffff9c2':'#b5cad83a'
     c.fillRect(x+2,y+2,W-4,2);c.fillRect(x+2,y+2,1,H-5)
     c.fillStyle='#15121c45';c.fillRect(x+2,y+H-4,W-4,3);c.fillRect(x+W-4,y+2,2,H-5)
   }
   for(let i=0;i<45000;i++){
     c.fillStyle=i%2?(wall?'#9f896020':'#1a151a60'):(wall?'#ffffff22':'#e6edff25')
     c.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*2)
   }
 })
 map.name=name;map.wrapS=map.wrapT=T.RepeatWrapping
 return new T.MeshLambertMaterial({map})
}
export function stationArt(){
 const tile=surface('tile'),stone=surface('stone'),ceiling=0x63686d
 const wall=(p,x,y,z,w,h,angle)=>box(p,x,y,z,w,h,.05,tile).rotation.y=angle
 const floor=(p,x,y,z,w,d)=>box(p,x,y-.09,z,w,.18,d,stone)
 const posters=[0,1,2,3].map(print)
 const badge=paint(1024,768,(c,w,h)=>{
   c.fillStyle='#faf7ee';c.fillRect(0,0,w,h);rally(c,512,384,354)
 })
 function roundel(p,x,y,z,w){
   box(p,x,y,z,w+.043,w*.75+.042,.039,steel)
   plane(p,x,y,z+.024,w,w*.75,badge)
 }
 function poster(p,x,y,z,angle,id,w){
   const frame=box(p,x,y,z,w+.085,w*1.396+.09,.074,steel)
   frame.rotation.y=angle
   plane(p,x+.04*Math.sin(angle),y,z+.04*Math.cos(angle),w,w*1.396,posters[id],angle).material.color.setScalar(y===0 ? .215 : .49)
 }
 const face=paint(512,512,c=>{
   disc(c,256,256,256,'#10131a');disc(c,256,256,243,ivory)
   c.translate(256,256);c.fillStyle='#15151b'
   for(let n=0;n<60;n++){
     c.rotate(pi/30);c.fillRect(-4,204,8,n%5?13:32)
   }
   for(let n=1;n<=12;n++)text(c,String(n),49,171*Math.sin(n*pi/6),-171*Math.cos(n*pi/6),60,'#121832')
   c.rotate(.95);c.fillRect(-10,-172,20,192);c.rotate(-2.08);c.fillRect(-14,-125,28,145)
   disc(c,0,0,15,'#ee2616')
 })
 function clock(p,x,y,z){plane(p,x,y,z,1.08,1.08,face).material.alphaTest=.5}
 function board(p,x,y,z,title,w,exit=false,yaw=0){
   const back=box(p,x,y,z,w+.1,.763,.139,steel)
   back.rotation.y=yaw
   for(const s of [-1,1]){
     const X=x+s*w*.38*Math.cos(yaw),Z=z-s*w*.38*Math.sin(yaw)
     box(p,X,(y+5.14)*.5,Z,.045,5.14-y,.045,steel)
     const facing=yaw+(s>0?0:pi)
     const outward=s>0?exit:!exit
     const label=s>0||title.includes('Northbound')?title:exit?'↓   Platform 1':'↑   Way out'
     const yellow=outward&&!title.includes('Northbound')
     panel(p,x+.073*Math.sin(facing),y,z+.073*Math.cos(facing),w,.68,label,yellow?'#0b1016':navy,yellow?'#ffe532':'white',facing)
   }
 }
 const led=paint(1536,228,(c,w,h)=>{
   c.fillStyle='#100f0c';c.fillRect(0,0,w,h)
   text(c,'1   Walthamstow Central     1 min',89,768,65,1450,'#ffa219','bold monospace')
   text(c,'2   Seven Sisters           4 min',89,768,165,1450,'#ffb638','bold monospace')
   c.fillStyle='#120f0a8c'
   for(let i=0;i<w;i+=6)c.fillRect(i,0,2,h)
   for(let i=0;i<h;i+=6)c.fillRect(0,i,w,2)
 })
 function arrivals(p,x,y,z){plane(p,x,y,z,4.55,.673,led)}
 const map=paint(480,960,(c,w,h)=>{
   c.fillStyle='#f7f1e4';c.fillRect(0,0,w,h)
   text(c,'Victoria line',61,240,70,440,navy)
   c.fillStyle='#169be5';c.fillRect(64,150,18,728)
   const stations=['Seven Sisters','Finsbury Park','Highbury','King’s Cross','Euston','Warren Street','Oxford Circus','Green Park','Victoria','Pimlico','Vauxhall','Stockwell',stationName]
   stations.forEach((label,i)=>{
     const y=150+i*60
     disc(c,72,y,17,'#111');disc(c,72,y,12,'white')
     text(c,label,37,258,y,324,navy)
   })
 })
 function line(p){plane(p,0,1.88,0,1.08,2.16,map)}
 const white=new T.MeshBasicMaterial({color:0xf7fffe,fog:false})
 function light(p,x,y,z,d,yaw=0){
   box(p,x,y,z,.34,.15,d,steel).rotation.y=yaw
   for(const s of [-1,1])box(p,x+s*.085*Math.cos(yaw),y-.078,z-s*.085*Math.sin(yaw),.113,.074,d-.083,white).rotation.y=yaw
 }
 const tread=paint(128,128,c=>{
   c.fillStyle='#bba372';c.fillRect(0,0,128,128)
   for(let i=0;i<128;i+=32)for(let j=0;j<128;j+=32){
     disc(c,i+16,j+19,12,'#745535');disc(c,i+16,j+14,11,'#fbe6a8')
     disc(c,i+16,j+16,10,'#d4b877')
   }
 })
 function tactile(p,x,y,z,w,d,yaw=0){
   const map=tread.clone()
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(w*3,d*3)
   const mat=new T.MeshLambertMaterial({map})
   box(p,x,y+.004,z,w,.008,d,mat).rotation.y=yaw
 }
 return {clock,tile,stone,ceiling,wall,floor,panel,poster,roundel,board,light,tactile,arrivals,line}
}

// The ceiling strips are regularly spaced. Sample the closest fixture and
// its reflection in the floor instead of rendering dozens of dynamic lights.
export function stationLighting(root,walls,lights){
 const shade=contacts(walls)
 for(const o of root.children){
   if(!o.isMesh||!o.material.vertexColors)continue
   const m=o.material,type=m.map?.name
   m.side=T.DoubleSide
   m.onBeforeCompile=shader=>{
     if(type==='stone'){
       shader.uniforms.terrazzo={value:scan('terrazzo_tiles')}
       shader.uniforms.terrazzoN={value:scan('terrazzo_tiles',true)}
       shader.fragmentShader='uniform sampler2D terrazzo,terrazzoN;\n'+shader.fragmentShader
     }
     shader.uniforms.contact={value:shade}
     shader.uniforms.wear={value:wearMap()}
     shader.uniforms.burst={value:lights.burst}
     shader.uniforms.impactGlow={value:lights.impact}
     shader.vertexShader='varying vec3 room;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n room=position;')
     shader.fragmentShader=finishGLSL+'varying vec3 room; uniform vec4 burst,impactGlow;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
       float z=abs(room.z);
       float base=.375*(clamp(z-11.,0.,6.)+clamp(z-19.,0.,6.));
       float h=room.y-base;
       float lane=mod(room.x+5.,10.)-5.;
       bool stairs=z>11.001&&z<24.999;
       vec3 N=normalize(cross(dFdx(room),dFdy(room)));
       vec3 V=normalize(cameraPosition-room);
       vec2 uv=abs(N.z)>.7?room.xy:room.zy;
       if(stairs&&abs(lane)<3.13&&h>1.63&&abs(N.y)>.01)
         uv=vec2(room.z,3.1*atan(lane,h-1.64));
       ${type==='tile'?'diffuseColor*=texture2D(map,uv/2.7);':type==='stone'?'diffuseColor*=texture2D(map,room.xz/2.8);':'#include <map_fragment>'}
       // The stepped vault follows the local landing height. A shorter
       // spill on the stairs keeps the hall visible through the dark arches.
       float flight=z<18.?z-11.:z-19.;
       float centre=clamp(floor(flight/3.),0.,1.)*3.+1.5;
       float axial=(z>17.&&z<19.)?z-18.:flight-centre;
       vec2 cell=stairs?vec2(lane,sign(room.z)*axial):mod(room.xz+vec2(3.,0.),6.)-3.;
       vec2 litArea=stairs?cell:cell*vec2(.65,1.);
       float well=exp(-dot(litArea,litArea)*(stairs?.235:.262));
       float ao=texture2D(contact,vec2(.5)+room.xz/${contactUV}).r;
       float grime=texture2D(wear,room.xz*.27+vec2(.0,h*.18)).r;
       float entrance=exp(-.54*min(abs(z-11.),abs(z-25.)));
       float landing=exp(-1.35*abs(z-18.));
       float pool=stairs?.115+.235*well+.26*entrance+.094*landing:.124+1.17*well;
       float lampHeight=stairs?4.34:4.66;
       float gap=abs(h-lampHeight);
       float strip=stairs?abs(cell.x):abs(cell.y);
       float along=stairs?abs(cell.y):abs(cell.x);
       float edge=max(0.,along-(stairs?1.14:1.91));
       float halo=exp(-1.8*length(vec3(strip,edge,gap)));
       vec3 tint=mix(vec3(.61,.86,1.08),vec3(1.13,.97,.78),.5+.47*sin(room.z*.268+room.x*.44));
       vec3 ambient=tint*pool+vec3(.86,.96,1.)*(halo*2.26+.019);
       if(stairs){
         // Indirect light on the lower curved tiles, shadow at each arch.
         float rib=min(min(abs(z-17.),abs(z-19.)),min(abs(z-11.),abs(z-25.)));
         ambient*=.4+.6*smoothstep(0.,.66,rib);
         ambient*=.7+.3*smoothstep(.2,2.9,h);
       }
       float wallLamp=exp(-1.13*min(abs(z-25.),abs(z-11.))-.62*abs(h-3.14));
       float corridor=1.-smoothstep(1.2,2.2,abs(abs(lane)-5.));
       ambient+=vec3(1.,.91,.75)*wallLamp*corridor;
       float kiosk=exp(-.57*pow(abs(abs(room.x)-11.8),2.)-.9*abs(h-3.36));
       if(z>26.&&z<39.)ambient+=vec3(.02,1.07,1.)*kiosk;
       float counter=exp(-.55*abs(abs(room.x)-7.)-.75*abs(z-44.)-.48*abs(h-2.45));
       ambient+=vec3(.52,1.24,1.03)*counter;
       diffuseColor.rgb=finishMaterial(diffuseColor.rgb*ambient,room,N,V,h,ao);
       diffuseColor.rgb*=mix(.43+.57*ao,1.,smoothstep(.0,1.7,h));
       ${type==='tile'?`
         // A shallow bevel and streaks of worn glaze break up reflections.
         vec2 tiles=uv*vec2(8.,16.)/2.7;
         tiles.x+=mod(floor(tiles.y),2.)*.5;
         vec2 border=fract(tiles)-.5;
         vec2 bevel=sign(border)*smoothstep(vec2(.39),vec2(.49),abs(border));
         vec3 tangent=normalize(abs(N.z)>.7?vec3(1.,0.,0.):vec3(0.,0.,1.));
         vec3 enamel=normalize(N+.139*(tangent*bevel.x+cross(N,tangent)*bevel.y));
         vec3 reflected=reflect(-V,enamel);
         vec3 ray=vec3(-cell.x,lampHeight-h,-cell.y);
         vec3 lineAxis=stairs?vec3(0.,0.,1.):vec3(1.,0.,0.);
         ray+=lineAxis*clamp(dot(reflected*length(ray)-ray,lineAxis),-1.32,1.32);
         float glint=max(0.,dot(reflected,normalize(ray)));
         float polish=pow(glint,92.)*.69+pow(glint,13.)*.128;
         // Glazed edges and dirt held in the recessed grout.
         float streaks=texture2D(wear,uv*.394).b;
         diffuseColor.rgb*=1.-.51*pow(streaks,3.)*(1.-smoothstep(.1,2.1,h));
         float lip=dot(bevel,vec2(.065,.17));
         diffuseColor.rgb*=1.+lip-.176*max(abs(bevel.x),abs(bevel.y));
         // Pick up the light from the landing on the lips of the tiles.
         if(stairs){
           vec3 end=normalize(vec3(-lane,3.2-h,sign(room.z)*((z<18.?11.:25.)-z)));
           polish+=pow(max(dot(reflected,end),0.),26.)*.34;
         }
         diffuseColor.rgb+=vec3(.89,.99,1.)*polish*(.41+grime*1.1);
         diffuseColor.rgb*=.38+.62*smoothstep(.08,.86+grime*.37,h);
       `:''}
       ${type==='stone'?`
         vec2 floorUV=room.xz/2.8;
         float speckle=texture2D(terrazzo,floorUV).g;
         vec2 pitting=texture2D(terrazzoN,floorUV).rg*2.-1.;
         diffuseColor.rgb*=clamp(.22+speckle*4.6,.28,2.6);
         float joint=min(abs(fract(floorUV.x*4.)-.5),abs(fract(floorUV.y*4.)-.5));
         float scuff=smoothstep(.17,.7,grime+.12*pitting.y);
         diffuseColor.rgb*=.83+.17*smoothstep(.0,.013,joint);
         vec2 refl=room.xz-4.6*V.xz/max(.12,V.y)+vec2(.11,.32)*(grime+speckle*2.)+pitting*.49;
         diffuseColor.rgb*=.96;
         vec2 off=abs(mod(refl+vec2(3.,0.),6.)-3.);
         float streak=exp(-max(0.,off.x-1.56)*2.24-off.y*off.y*2.1);
         streak*=1.-smoothstep(6.,24.,length(refl-room.xz));
         diffuseColor.rgb+=vec3(.52,.64,.7)*streak*(.42-V.y*.31)*ao*(scuff+.12)*(stairs?.04:1.);
         if(z>26.)diffuseColor.rgb+=vec3(.003,.069,.059)*exp(-.52*abs(abs(refl.x)-11.))*ao;
       `:''}
       // Inlaid diamond band on the sloping walls.
       if(stairs&&abs(abs(lane)-3.06)<.012&&abs(h-1.22)<.064){
         float diamond=abs(fract(room.z*6.)-.5)+abs(h-1.22)*6.8;
         float gilding=1.-smoothstep(.026,.075,abs(diamond-.314));
         diffuseColor.rgb=mix(vec3(.032,.122,.15),vec3(.95,.75,.46),gilding)*ambient;
       }
       vec3 df=burst.xyz-room;
       vec3 di=impactGlow.xyz-room;
       float fire=burst.w*max(0.,dot(N,normalize(df))+.24)/(1.+dot(df,df));
       float sparks=impactGlow.w/(1.+6.*dot(di,di));
       diffuseColor.rgb+=(vec3(1.,.42,.085)*fire+vec3(1.,.64,.29)*sparks)*(.29+diffuseColor.rgb);
     `)
   }
 }
}

// Project chips onto the actual tiled surface (including the curved vault).
// A small ring of marks is reused over a whole match.
export function tileDamage(stage){
 const tiles=[],ray=new T.Raycaster(),hits=[],normal=new T.Vector3()
 stage.traverse(m=>{if(m.material?.map?.name==='tile')tiles.push(m)})
 const chip=paint(128,128,c=>{
   for(let i=0;i<16;i++){
     const t=Math.random()*pi*2,d=18+Math.random()*38
     disc(c,64+d*Math.cos(t),64+d*Math.sin(t),Math.random()*4,'#393737bf')
   }
   for(let j=0;j<3;j++){
     c.beginPath()
     for(let i=0;i<22;i++){
       const t=pi*i/11,r=(29+Math.random()*12)*(1-j*.28)
       c.lineTo(64+Math.cos(t)*r,64+Math.sin(t)*r)
     }
     c.fillStyle=['#f9efcf','#6d594a','#272424'][j];c.fill()
   }
 })
 const haze=paint(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'#eee5d6e0');g.addColorStop(1,'#c6c2ba00')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const mat=new T.MeshBasicMaterial({map:chip,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 const shape=new T.PlaneGeometry(.226,.226)
 const marks=Array.from({length:48},()=>new T.Mesh(shape,mat))
 const clouds=Array.from({length:6},()=>new T.Sprite(new T.SpriteMaterial({map:haze,transparent:true,depthWrite:false})))
 for(const m of [...marks,...clouds]){m.visible=false;stage.add(m)}
 let next=0
 return {
   hit(from,to,now){
     ray.ray.origin.copy(from)
     ray.ray.direction.subVectors(to,from).normalize()
     ray.far=to.distanceTo(from)+.17;hits.length=0
     ray.intersectObjects(tiles,false,hits)
     if(!hits.length)return
     const {point,face}=hits[0]
     normal.copy(face.normal)
     if(normal.dot(ray.ray.direction)>0)normal.negate()
     const m=marks[next%marks.length],dust=clouds[next++%clouds.length]
     m.position.copy(point).addScaledVector(normal,.007)
     m.lookAt(normal.add(m.position));m.rotateZ(Math.random()*pi)
     m.visible=dust.visible=true
     dust.position.copy(m.position).addScaledVector(ray.ray.direction,-.115)
     dust.userData.start=now
   },
   update(now){
     for(const puff of clouds)if(puff.visible){
       const t=(now-puff.userData.start)*2.3
       // A replay can jump back before this puff was created. Negative
       // ages would otherwise scale it up across the whole camera.
       if(t<0||t>=1){puff.visible=false;continue}
       puff.material.opacity=.72*Math.max(0,1-t)
       puff.scale.setScalar(.24+t*.94)
     }
   },
   reset(){for(const obj of [...marks,...clouds])obj.visible=false}
 }
}
