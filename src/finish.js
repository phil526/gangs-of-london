import * as T from 'three'
import {batch,group,box,round,cyl,orb,paint,pi} from './world.js'

// Shared between the first-person materials, neutral outside Camden Vale.
export const foregroundTint=new T.Color(1,1,1)

// Studio strip lights and a brushed enamel finish, all in the first-person pass.
export function lacquer(parent,coat=1){
 batch(parent)
 for(const mesh of parent.children)if(mesh.isMesh&&mesh.material.vertexColors){
 const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:54,specular:0x474441})
 mat.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 enamel;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nenamel=position;')
 shader.uniforms.coat={value:coat}
 shader.uniforms.foregroundTint={value:foregroundTint}
 shader.fragmentShader='varying vec3 enamel; uniform float coat; uniform vec3 foregroundTint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 V=normalize(vViewPosition);
 vec3 R=reflect(-V,normal);
 float edge=pow(1.-max(0.,dot(V,normal)),2.8);
 float sky=smoothstep(-.45,.63,R.y);
 float bar=exp(-abs(R.y-.61+.2*R.x)*16.)+.48*exp(-abs(R.y+.16+.24*R.x)*40.);
 float pane=pow(max(0.,dot(R,normalize(vec3(-.86,.23,.29)))),18.);
 float scratch=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float bands=sin(81.*enamel.z+sin(enamel.x*58.)+sin(52.*enamel.y));
 float whorl=sin(49.*(enamel.y+enamel.z)+1.35*bands)+sin(41.*enamel.x-22.*enamel.z);
 float fleck=smoothstep(.91,.998,sin(7.*whorl));
 float contact=.44*exp(-abs(enamel.y+.093)*77.)+.32*exp(-abs(enamel.y+.03)*81.);
 float window=pow(max(dot(R,normalize(vec3(-.64,.77,-.38))),0.),8.);
 float etch=smoothstep(.032,.074,abs(enamel.x))*coat*fleck;
 float stitching=sin(enamel.y*1210.)*cos(enamel.z*1140.);
 vec3 base=diffuseColor.rgb;
 vec3 glint=vec3(1.,.9,.72)*(.25*bar+pane*.68)+vec3(.63,.82,1.)*(.26*edge+.035*sky);
 outgoingLight=outgoingLight*(.67+.48*sky+.123*scratch+.19*etch+.094*(1.-coat)*stitching-contact)+coat*glint*(.38+sqrt(base))+.085*base;
 outgoingLight+=vec3(.8,.91,1.)*coat*(window*.22+.09*edge)+base*.15*coat*bands;
 outgoingLight*=1.-.26*exp(-abs(enamel.z-.076)*15.)*(1.-smoothstep(.01,.076,abs(enamel.y+.025)));
 outgoingLight*=foregroundTint;
 #include <opaque_fragment>`)
 }
 mesh.material=mat
 }
}
function frame(p,w,h,r,thick,depth,z,c){
 function loop(shape,w,h,r){
 let x=-w/2,y=-h/2
 shape.moveTo(x+r,y);shape.lineTo(-x-r,y);shape.quadraticCurveTo(-x,y,-x,y+r)
 shape.lineTo(-x,-y-r);shape.quadraticCurveTo(-x,-y,-x-r,-y)
 shape.lineTo(x+r,-y);shape.quadraticCurveTo(x,-y,x,-y-r);shape.lineTo(x,y+r);shape.quadraticCurveTo(x,y,x+r,y)
 return shape
 }
 const shape=loop(new T.Shape(),w,h,r)
 shape.holes.push(loop(new T.Path(),w-2*thick,h-2*thick,r*.72))
 let g=new T.ExtrudeGeometry(shape,{depth,bevelThickness:.0027,bevelSize:.0024,bevelSegments:3,curveSegments:6})
 return box(p,0,.047,z,1,1,1,c,g)
}
function decal(p,x,y,z,w,h,draw,angle=0){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:paint(512,256,draw),transparent:true,depthWrite:false}))
 m.position.set(x,y,z);m.rotation.y=angle;p.add(m)
 return m
}
export function detail(weapon,color,edge,trim,team){
 const black=0x111623,brass=0xc39345
 frame(weapon,.173,.15,.027,.025,.121,-.054,color)
 frame(weapon,.172,.15,.027,.02,.004,.068,edge)
 frame(weapon,.145,.124,.017,.008,.006,.069,trim)
 frame(weapon,.161,.138,.023,.006,.004,-.06,black)
 for(let i of [-1,1]){
 for(let j=0;j<6;j++){
 box(weapon,i*.087,.069,.04-j*.014,.003,.036,.004,trim).rotation.x=-.28}
 round(weapon,i*.082,-.028,.002,.018,.059,.105,trim,.004)
 for(let j of [-1,1]){
 cyl(weapon,i*.092,-.026,.003+j*.032,.021,.012,.021,black).rotation.z=pi/2
 cyl(weapon,i*.097,-.026,.003+j*.032,.012,.005,.012,brass).rotation.z=pi/2}
 for(let y of [-.011,.105]){cyl(weapon,i*.069,y,.075,.009,.009,.004,brass).rotation.x=pi/2}
 }
 round(weapon,0,-.053,.087,.143,.048,.059,color,.009)
 round(weapon,0,-.046,.119,.128,.036,.008,trim,.006)
 for(let i=-1;i<=1;i++){
 round(weapon,i*.037,-.045,.126,.026,.023,.012,black,.005)
 box(weapon,i*.037,-.044,.133,.011,.002,.001,i?0xe7dcb4:0x61ffd2)
 if(i===1)box(weapon,.037,-.044,.133,.002,.011,.001,0xf7e197)
 }
 round(weapon,0,-.134,.293,.17,.156,.086,color,.025)
 for(let i=0;i<3;i++)round(weapon,0,-.129,.326+.017*i,.167,.145,.013,i===1?edge:trim,.006)
 for(let i=0;i<4;i++)box(weapon,-.079,-.14,-.23-i*.048,.008,.034,.024,brass).rotation.x=-.29
 round(weapon,-.079,-.16,-.034,.013,.07,.202,color,.006)
 round(weapon,-.085,-.163,-.058,.01,.049,.116,black,.003)
 round(weapon,-.079,-.188,-.302,.011,.014,.316,edge,.004)
 for(let i=0;i<9;i++){
 round(weapon,-.071,-.093,-.323-i*.033,.009,.029,.016,edge,.004).rotation.x=-.36
 }
 // Inlaid enamel, a scalloped top edge and a brass maker's seal.
 for(let s of [-1,1]){
   round(weapon,s*.084,-.115,.205,.014,.038,.182,trim,.004)
   for(let j=0;j<7;j++){
     round(weapon,s*.092,-.114,.147+j*.019,.006,.022,.007,black,.002).rotation.x=-.5
   }
   for(let j=0;j<16;j++){
     const z=-.197+j*.03
     box(weapon,s*.081,-.081,z,.007,.004,.028,j%4?edge:brass)
   }
   for(let j=0;j<4;j++)round(weapon,s*.084,-.2,.16+.036*j,.009,.033,.02,trim,.004).rotation.x=-.18
   round(weapon,s*.074,-.069,-.356,.013,.017,.337,brass,.004)
   for(let z of [-.298,.113,.27]){
     cyl(weapon,s*.09,-.156,z,.026,.01,.026,black).rotation.z=pi/2
     cyl(weapon,s*.096,-.156,z,.018,.005,.018,brass).rotation.z=pi/2
     box(weapon,s*.1,-.156,z,.002,.004,.012,trim).rotation.x=-.42
   }
 }
 for(let k=0;k<20;k++){
   box(weapon,0,-.033,.207-k*.043,.034,.002,.022,trim)
   box(weapon,-.048,-.032,.207-k*.043,.008,.002,.021,k%5?edge:brass)
 }
 for(let i of [-1,1]){
   for(let j of [0,1,2])box(weapon,i*.048,.122,-.037+.037*j,.022,.004,.013,trim)
   box(weapon,.086*i,.107,.006,.005,.005,.12,brass)
 }
 for(let j=0;j<4;j++){
   round(weapon,-.077,-.14,-.527+.042*j,.009,.066,.018,trim,.004).rotation.x=-.31
 }
 cyl(weapon,-.091,-.067,.012,.074,.012,.074,black).rotation.z=pi/2
 cyl(weapon,-.099,-.067,.012,.065,.01,.065,brass).rotation.z=pi/2
 cyl(weapon,-.106,-.067,.012,.052,.008,.052,trim).rotation.z=pi/2
 decal(weapon,-.111,-.067,.012,.052,.047,(c,w,h)=>{
   c.fillStyle='#fff0ad';c.font='234px serif';c.textAlign='center';c.fillText('♛',w/2,213)
 },-pi/2)
 lacquer(weapon)
 const lens=decal(weapon,0,.047,.021,.137,.116,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,w,h)
 g.addColorStop(0,'#86f2fcad');g.addColorStop(.32,'#72dfff12');g.addColorStop(.68,'#cdfaff08');g.addColorStop(1,'#4286ac60')
 c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#ffffff22'
 c.beginPath();c.moveTo(110,0);c.lineTo(168,0);c.lineTo(0,192);c.lineTo(0,135);c.fill()
 })
 decal(weapon,-.091,-.163,-.058,.102,.042,(c,w,h)=>{
 c.fillStyle='#f6eaca';c.font='177px D';c.textAlign='center';c.fillText('SW9',w/2,194)
 },-pi/2)
 decal(weapon,0,-.096,.375,.092,.034,(c,w,h)=>{
 c.fillStyle='#e4c989';c.font='136px D';c.textAlign='center';c.fillText('L D N',w/2,169)
 })
 return lens
}
export function souvenir(){
 const chain=group()
 for(let i=0;i<6;i++){
 let g=new T.TorusGeometry(.011,.0032,5,14)
 let link=box(chain,0,-.017*i,0,1,1.27,1,0xe6ad4b,g)
 link.rotation.y=i%2?.3:1.33
 }
 const bus=group();bus.position.y=-.127;chain.add(bus)
 round(bus,0,0,0,.047,.073,.101,0xc70d24,.006)
 for(let s of [-1,1]){
 for(let i of [0,.021]){
 for(let j=-2;j<3;j++)box(bus,s*.024,i,.018*j,.001,.014,.015,0x142235)
 box(bus,0,i,s*.051,.038,.015,.001,0x1d2d48)}
 box(bus,0,-.02,s*.051,.022,.007,.002,0xffd56a)
 box(bus,s*.024,-.016,0,.001,.006,.089,0xffdd83)
 for(let j of [-1,1])cyl(bus,s*.021,-.031,j*.029,.021,.009,.021,0x0d1628).rotation.z=pi/2
 }
 bus.rotation.y=.74
 lacquer(chain)
 return chain
}
export function flare(p){
 const map=paint(256,256,c=>{
 const g=c.createRadialGradient(128,128,1,128,128,128)
 g.addColorStop(0,'#ffffff');g.addColorStop(.12,'#ffffdf');g.addColorStop(.3,'#ffe274d0');g.addColorStop(.6,'#ff9c3666');g.addColorStop(1,'#cb550000')
 c.fillStyle=g;c.fillRect(0,0,256,256)})
 const flare=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 flare.position.set(0,-.135,-.89);flare.scale.set(.53,.53,1);p.add(flare)
 return flare
}
