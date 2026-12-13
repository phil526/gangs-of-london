import * as T from 'three'
import {riverBoat} from './river-traffic.js'
import {block,halfStreet,halos} from './boulevard.js'
import {streetRandom} from './street-props.js'

const {PI,cos,sin,abs}=Math
const navy=0x142338,steel=0x536580,brass=0xdca96a,stone=0x96919d,ivory=0xffedba
const pink=0xff4567,ice=0x73dafa
const SIGN=1,FLAG=2,WALL=3,RAILS=4,GRANITE=5,SALOON=6,OFFICE=7,THAMES=8,RING=9

// A second atlas uses the same UV layout as the street furniture. Each bank,
// including its railings, masonry joints and lights, batches into a single mesh.
function riversideArt(){
 const canvas=document.createElement('canvas'),size=256,rand=streetRandom(1973)
 canvas.width=canvas.height=4*size
 const c=canvas.getContext('2d')
 function paint(i,fn){
   c.save()
   c.translate(i%4*size,Math.floor(i/4)*size)
   c.scale(.5,.5)
   c.beginPath();c.rect(0,0,512,512);c.clip()
   fn();c.restore()
 }
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
 const label=(str,x,y,px,w,col,font='B,sans-serif')=>{
   c.fillStyle=col;c.font='bold '+px+'px '+font;c.textAlign='center';c.fillText(str,x,y,w)
 }
 function gradient(...colours){
   const g=c.createLinearGradient(0,0,0,512)
   colours.forEach((s,i)=>g.addColorStop(i/(colours.length-1),s))
   rect(0,0,512,512,g)
 }
 paint(0,()=>rect(0,0,512,512,'white'))
 paint(SIGN,()=>{
   c.scale(.25,1)
   rect(0,0,2048,512,'#111e33')
   for(const inset of [16,35]){
     c.lineWidth=inset===16?12:4;c.strokeStyle='#f3cf8c'
     c.strokeRect(inset,inset,2048-2*inset,512-2*inset)
   }
   label('LONDON BRIDGE',1024,316,247,1856,'#fff4d9','serif')
   label('C I T Y   O F   L O N D O N     •     R I V E R   T H A M E S     •     1 9 7 3',1024,436,68,1688,'#ffce85')
 })
 paint(THAMES,()=>{
   c.scale(.25,1)
   rect(0,0,2048,512,'#122c49')
   c.lineWidth=15;c.strokeStyle='#a2d8e6';c.strokeRect(19,19,2010,474)
   label('RIVER THAMES',1188,347,252,1487,'#fff6de')
   c.lineWidth=28
   for(const y of [153,242,331]){
     c.beginPath();c.moveTo(89,y)
     for(let i=0;i<2;i++)c.bezierCurveTo(145+i*144,y-65,166+i*144,y+65,233+i*144,y)
     c.stroke()
   }
 })
 paint(FLAG,()=>{
   gradient('#9b1339','#ed2846','#8d142d')
   for(const x of [16,489])rect(x,0,7,512,'#ffaa68')
   c.save();c.translate(0,59);c.scale(1,.46)
   c.beginPath();c.moveTo(70,38);c.lineTo(442,38);c.lineTo(442,218)
   c.quadraticCurveTo(440,399,256,465);c.quadraticCurveTo(72,399,70,218)
   c.closePath();c.fillStyle='#fff9dc';c.fill();c.clip()
   rect(222,22,68,450,'#ce2037');rect(50,198,412,68,'#ce2037')
   rect(134,67,18,115,'#ce2037');rect(114,143,58,13,'#ce2037')
   c.restore()
   c.scale(1,.46)
   label('L O N D O N',256,806,102,416,'#fff8da')
   rect(100,880,312,8,'#ffd297')
 })
 function grit(){
   for(let i=0;i<14500;i++)rect(rand()*512,rand()*512,rand()*3,rand()*4,i%2?'#050d262f':'#f7decb33')
 }
 paint(WALL,()=>{
   gradient('#1d2738','#495875','#334a5d','#142236')
   for(let j=0;j<9;j++)for(let i=-1;i<7;i++){
     const x=(i+.5*(j%2))*74,y=57*j
     rect(x,y,72,54,rand()<.5?'#ccd0e125':'#15243728')
     rect(x,y,73,3,'#dceefa48');rect(x,y+54,74,3,'#060e23aa')
   }
   for(let i=0;i<80;i++)rect(rand()*512,0,rand()*7,rand()*327,'#1009271f')
   grit()
 })
 paint(RAILS,()=>{
   for(let i=0;i<15;i++){
     const x=(i+.5)*512/15
     rect(x-5,0,10,512,'#142033');rect(x-5,0,3,512,'#adc1cb')
   }
   for(const y of [0,60,482]){
     rect(0,y,512,28,'#243751');rect(0,y,512,5,'#708c9f')
   }
 })
 paint(GRANITE,()=>{
   gradient('#858592','#beb8bd','#918da1','#66687b')
   for(let i=0;i<4;i++)rect(128*i,0,4,512,'#26334580')
   grit()
 })
 paint(SALOON,()=>{
   gradient('#fbeab0','#ffc571','#623545','#422e39')
   for(let i=0;i<6;i++){
     const x=i*86
     rect(x,0,9,512,'#152d44');rect(x,0,3,512,'#456785')
     rect(x+12,0,24,460,'#fff8de33')
     rect(x+12,312+rand()*46,63,167,'#603e4c99')
     rect(x+18,55,54,27,'#fffae4')
   }
   rect(0,107,512,16,'#26334a');rect(0,474,512,38,'#192638')
 })
 paint(OFFICE,()=>{
   gradient('#213a54','#28678e','#2e4161')
   for(let j=0;j<15;j++)for(let i=0;i<13;i++){
     const x=i*40,y=j*34
     rect(x,y,38,31,'#0f2340ae')
     if(rand()<.62){
       rect(x,y+1,37,22,['#a5d3e6','#f9c784','#4979a9','#638aa4'][Math.floor(rand()*4)])
       rect(x,y+1,37,3,'#fffbef9a')
     }
     rect(x+18,y,2,28,'#0f203690')
   }
 })
 paint(RING,()=>{
   for(let j=0;j<8;j++){
     c.lineWidth=113;c.strokeStyle=j%2?'#ff542e':'#fff3d5'
     c.beginPath();c.arc(256,256,181,j*PI/4,(j+1)*PI/4+.01);c.stroke()
   }
 })
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true,alphaTest:.32})
}

// Reproject the city's existing road reflection from the lower river plane.
// Rolling layers of wave slopes shear the reflected view and break the light
// from the lamps and the illuminated concrete spans into moving streaks.
function thames(){
 const random=streetRandom(1824),noise=new Uint8Array(128*128*4)
 for(let i=0;i<noise.length;i++)noise[i]=random()*256
 const map=new T.DataTexture(noise,128,128)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipMapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true
 const boats=Array.from({length:4},()=>new T.Vector4())
 const uniforms={clock:{value:0},chop:{value:map},city:{value:null},mirror:{value:new T.Matrix4()},
   boats:{value:boats},range:{value:243},fog:{value:new T.Color(0x526383)}}
 const material=new T.ShaderMaterial({uniforms,
   vertexShader:`
     varying vec3 world;
     void main(){
       world=(modelMatrix*vec4(position,1.)).xyz;
       gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
     }`,
   fragmentShader:`
     varying vec3 world;
     uniform float clock,range;
     uniform vec3 fog;
     uniform vec4 boats[4];
     uniform sampler2D chop,city;
     uniform mat4 mirror;
     float bell(float x){return exp(-x*x);}
     void main(){
       vec2 p=world.xz;
       vec3 view=world-cameraPosition;
       float dist=length(view);
       vec2 ray=view.xz/max(.01,length(view.xz));
       vec2 a=texture2D(chop,p*vec2(.014,.032)+clock*vec2(.007,.011)).rg-.5;
       vec2 b=texture2D(chop,p.yx*vec2(.054,.019)+clock*vec2(.005,-.014)).ba-.5;
       vec2 r=texture2D(chop,p*vec2(.047,.09)+a*.009+clock*vec2(.017,.013)).rg-.5;
       vec2 wave=a*.61+b*.46+r*.54;
       float shine=smoothstep(-.31,.29,wave.y+.21*r.x);
       // Follow a flat-water ray into the glass beyond the embankment.
       vec3 sampleAt=world+vec3(view.x,-view.y,view.z)*1.7;
       vec4 q=mirror*vec4(sampleAt.x,-sampleAt.z,sampleAt.y,1.);
       vec2 uv=q.xy/max(.1,q.w)+wave*vec2(.037,.26);
       vec3 image=texture2D(city,clamp(uv,.005,.995)).rgb;
       float fresnel=pow(max(0.,1.+view.y/dist),2.);
       vec3 col=vec3(.002,.014,.032)+vec3(.012,.036,.061)*shine;
       col+=min(image,vec3(2.))*vec3(.42,.65,.78)*(.18+.54*fresnel);
       float wall=35.5-abs(p.y-450.);
       float bx=400.+200.*step(500.,p.x);
       float span=abs(p.x-bx)-14.5;
       float scatter=abs(wave.x)*.28+shine*.65;
       // Bright, narrow lamp reflections sit above the broad wash of light.
       float edge=ray.y>0.?485.5:414.5;
       float toWall=abs(edge-p.y)/max(.01,abs(ray.y));
       float dotX=p.x+(ray.x+wave.x*.11)*toWall;
       float stripe=abs(mod(dotX+5.,10.)-5.);
       float lamp=bell(stripe/(.28+.021*toWall))*bell(toWall/42.);
       col+=vec3(1.,.52,.19)*lamp*scatter;
       col+=vec3(.037,.145,.18)*exp(-.19*wall)*scatter;
       float beyond=step(0.,(bx-p.x)*ray.x);
       float toSpan=max(0.,span)/max(.01,abs(ray.x));
       float dotZ=p.y+(ray.y+wave.x*.095)*toSpan;
       float lane=bell((mod(dotZ+7.5,15.)-7.5)/(.5+toSpan*.018));
       float huePosition=(dotZ-450.)*sign(p.x-bx);
       vec3 hue=mix(vec3(.98,.041,.117),vec3(.18,.32,1.),smoothstep(-15.,15.,huePosition));
       if(bx>500.)hue=vec3(.017,.45,.59);
       col+=hue*(.84*exp(-.14*max(span,0.))+.56*beyond*bell(toSpan/23.))*scatter*
         (1.-smoothstep(33.,39.,abs(dotZ-450.)));
       col+=vec3(1.,.7,.25)*1.36*beyond*lane*bell(toSpan/36.)*shine*(1.-smoothstep(33.,39.,abs(dotZ-450.)));
       col*=.18+.82*smoothstep(-3.,2.,span);
       // The catamarans' two propeller trails spread out into a Kelvin wake.
       for(int i=0;i<4;i++){
         vec2 rel=p-boats[i].xy;
         vec2 dir=boats[i].zw;
         float aft=-dot(rel,dir);
         float across=abs(dot(rel,vec2(-dir.y,dir.x)));
         float wind=wave.x+.34*a.y;
         float stern=max(0.,aft-6.);
         float foam=bell((across-1.24-wind*.76)/(.48+.061*stern))*smoothstep(5.,7.,aft)*exp(-.118*stern);
         float curl=across-1.68-.29*(aft+5.)+wind*.83;
         foam+=bell(curl/(.24+.023*max(0.,aft)))*bell((aft+4.)/18.)*smoothstep(-8.,-4.,aft);
         col+=vec3(.54,.87,1.)*foam*(.15+shine);
         col+=vec3(.067,.13,.19)*bell(aft/6.)*bell((across-2.2)/2.5)*shine;
         float ahead=dot(-rel,ray);
         float beam=dot(rel,vec2(ray.y,-ray.x))+wave.x*.67;
         col+=vec3(.74,.36,.11)*bell(beam/3.)*bell((ahead-3.)/2.3)*shine;
       }
       // Reflect the warm saloon windows below the two floating jetties.
       vec2 jetty=p-(p.x<400.?vec2(314.,423.):vec2(514.,477.));
       col+=vec3(.72,.31,.053)*bell(jetty.x/9.)*bell(jetty.y/7.)*shine;
       gl_FragColor=vec4(mix(col,fog,smoothstep(range*.24,range,dist)),1.);
       #include <colorspace_fragment>
     }`
 })
 // Keep the small wave texture in the scene's normal disposal path.
 material.map=map
 const water=new T.Mesh(new T.PlaneGeometry(636,71).rotateX(-PI/2),material)
 water.position.set(532.5,-4,450)
 water.renderOrder=2
 let road
 water.onBeforeRender=(renderer,scene,camera)=>{
   road??=scene.children.find(m=>m.isReflector)
   if(road){
     uniforms.mirror.value=road.material.uniforms.textureMatrix.value
     uniforms.city.value=camera===road.camera?null:road.getRenderTarget().texture
   }
 }
 return {water,boats,uniforms}
}

// The face of the embankment runs along local X, with water at positive Z.
function embankment(length){
 const b=block(),{box,panel}=b
 const sections=Math.round(length/10),w=length/sections
 for(let i=0;i<sections;i++){
   const x=(i+.5)*w-length*.5
   panel(x,-2.08,.38,w+.005,4.26,0,0xffffff,WALL)
   panel(x,-.15,.397,w-.04,.54,0,0xaaaaaf,GRANITE)
   panel(x,-.47,.46,w,.084,0,0x52b9cd,0,1.82)
   box(x,-2.07,.58,.43,3.46,.49,navy)
   for(const y of [-3.21,-1.57,-.81])box(x,y,.59,.56,.096,.55,steel)
   box(x,-.77,.86,.34,.47,.13,brass)
   panel(x,-.75,.94,.26,.33,0,ivory,0,2.73)
   if(i%4===1){
     for(const s of [-1,1])box(x+2.54+s*.35,-1.88,.56,.075,4.03,.073,steel)
     for(let k=0;k<12;k++)box(x+2.54,-.16-k*.32,.56,.72,.056,.072,brass)
   }
   if(i%5===2)panel(x+2,.85,-.112,.67,.67,PI,0xffffff,RING,1.3)
   for(let j=-1;j<=1;j++){
     const px=x+w*j/3
     panel(px,.72,0,w/3,.996,0,0xffffff,RAILS)
     box(px-w/6,.74,0,.12,1.13,.14,navy)
     box(px-w/6,1.291,0,.155,.057,.172,brass)
   }
 }
 box(0,1.241,0,length,.078,.116,steel)
 box(0,1.267,0,length,.036,.119,brass)
 box(0,.13,.22,length,.18,.68,stone)
 box(0,.21,.22,length,.036,.71,steel)
 if(length>100){
   box(0,.75,0,3.36,.833,.166,navy)
   for(const s of [-1,1])panel(0,.75,s*.09,3.31,.797,s>0?0:PI,0xffffff,THAMES,1.33)
 }
 return b.finish().geometry
}

function column(b,z,main){
 const {post,rod,box,flat,panel}=b,x=11.47
 post(x,z,.15,.14,.235,navy)
 post(x,z,.29,.98,.169,steel,.124)
 post(x,z,1.27,.13,.157,brass)
 post(x,z,1.4,5.12,.115,navy,.067)
 for(const y of [1.52,5.31,6.36])post(x,z,y,.067,.121,brass)
 // Two swept arms support a long, shallow lantern facing the carriageway.
 rod([x,5.45,z],[x-.83,6.43,z],.093,steel,.065)
 rod([x-.83,6.43,z],[x-1.83,6.75,z],.076,steel,.058)
 rod([x,6.45,z],[x-1.48,6.65,z],.036,brass)
 box(x-2,6.76,z,1.33,.18,.51,navy)
 box(x-2,6.84,z,1.03,.094,.43,steel)
 flat(x-2,6.666,z,1.26,.46,ivory,0,4.32)
 for(const s of [-1,1]){
   panel(x-2,6.704,z+s*.26,1.23,.09,0,ivory,0,3.43)
   panel(x,3.5,z+s*.095,.049,3.41,0,main?ivory:ice,0,1.9)
 }
 if(!main)return
 for(const y of [6.17,3.78])rod([x,y,z],[x+1.36,y,z],.037,brass)
 for(const s of [-1,1])panel(x+.72,4.97,z+s*.004,1.13,2.37,s<0?PI:0,0xffffff,FLAG,1.3)
 if(abs(z)===30){
   // A black enamel nameplate at each landing, legible from both directions.
   box(x+1.24,3.09,z,4.04,1.06,.264,navy)
   rod([x+2.66,.15,z],[x+2.66,2.64,z],.077,navy)
   for(const s of [-1,1])panel(x+1.24,3.09,z+s*.138,3.96,.995,s<0?PI:0,0xffffff,SIGN,1.52)
 }
}

// A pair of splayed cutwaters and haunched concrete girders divide the
// crossing into three unequal spans. The centre channel takes both ferries.
function bridgeSide(main){
 const b=block(),{box,panel,quad}=b
 const paint=main?0x5e748a:0x263955
 // The wet road shader supplies the upper face of the deck.
 b.flat(7.25,-.53,0,14.5,71,0x171d2c)
 panel(14.49,-.27,0,71,.526,PI/2,0x383750)
 for(const s of [-1,1]){
   box(7.25,-2.13,s*35.08,14.5,4.04,1.04,0x33384a)
   box(14.06,.755,s*35.66,.24,1.254,.71,paint)
   box(14.06,1.393,s*35.66,.27,.076,.74,brass)
 }
 box(14.14,.116,0,.63,.26,71,stone)
 box(14.06,1.264,0,.129,.073,71,paint)
 box(14.06,1.306,0,.134,.023,71,main?brass:steel)
 for(let j=-10;j<=10;j++){
   const z=j*71/21
   panel(14.06,.732,z,71/21,1.003,PI/2,0xffffff,RAILS)
   box(14.06,.752,z-35.5/21,.14,1.121,.137,paint)
   box(14.06,1.293,z-35.5/21,.17,.074,.161,main?brass:steel)
   panel(13.982,.53,z-35.5/21,.069,.348,PI/2,main?ivory:ice,0,1.56)
 }
 panel(13.988,1.199,0,71,.042,PI/2,main?0xffc178:ice,0,1.66)
 const coral=new T.Color(0xff4377),blue=new T.Color(0x6685ff)
 const dye=z=>main?coral.clone().lerp(blue,T.MathUtils.smoothstep(z,-22,22)):0x26c5cd
 const bottom=z=>-.72-.98*Math.max(0,1-abs(abs(z)-14.5)/11)**2
 for(let j=0;j<36;j++){
   const a=(j/36-.5)*71,d=a+71/36
   quad([14.37,bottom(a),a],[14.37,bottom(d),d],[14.37,-.24,d],[14.37,-.24,a],dye(a),GRANITE,1.3,.23)
   panel(14.51,-.127,a+71/72,71/36-.012,.49,PI/2,0xdcd2c8,GRANITE)
   panel(14.52,-.366,a+71/72,71/36,.103,PI/2,dye(a),0,3.5)
 }
 for(const z of [-14.5,14.5]){
   const hue=dye(z)
   box(6.97,-2.53,z,13.94,3.78,2.42,steel)
   box(7.25,-1.64,z,14.5,.36,3.88,stone)
   for(const s of [-1,1]){
     quad([13.92,-4.3,z+1.22*s],[15.71,-4.3,z],[15.12,-1.27,z],[13.92,-1.27,z+1.22*s],hue,GRANITE,1.76,.27)
     box(14.43,-2.84,z+s,.14,2.47,.13,hue)
     panel(14.52,-2.82,z+s,.092,2.29,PI/2,hue,0,2.84)
   }
   box(15.13,-1.251,z,.57,.16,.63,navy)
   box(15.13,-1.092,z,.21,.176,.21,ivory)
 }
 if(main){
   box(14.57,-.016,0,.16,1.01,4.01,navy)
   panel(14.67,-.016,0,3.96,.96,PI/2,0xffffff,SIGN,1.76)
   for(const z of [-8,8])panel(13.964,.754,z,.67,.67,-PI/2,0xffffff,RING,1.23)
 }
 for(let z=-30;z<=30;z+=15)column(b,z,main)
 return b.finish().geometry
}

// The pointed glass blades of the Shard rise from the block at the south end.
function shard(){
 const b=block(),{quad,box,rod}=b
 for(let i=0;i<8;i++){
   const a=PI*i/4+.17,h=[112,116,105,113,119,107,114,111][i]
   const p=(u,y,r=15)=>{
     const d=1-y/122
     return [d*(u*cos(a)+r*sin(a))+5*y/120,y,d*(r*cos(a)-u*sin(a))-3*y/120]
   }
   for(let j=0;j<6;j++){
     const y=16+j*14
     quad(p(-6.44,y),p(6.4,y),p(6.4,y+14),p(-6.44,y+14),i%2?0x7b99dd:0xafebff,OFFICE,.85+.38*cos(a))
   }
   quad(p(-6.44,100),p(6.4,100),p(6.4,h-2),p(-6.44,h),i%2?0x354e6b:0x729bb6,0,.71,.34)
   for(const k of [-6.41,0,6.29])rod(p(k,16,15.14),p(k,h,15.14),k?.13:.086,k?0x75c6ee:0x5893be,.06,4)
   for(const y of [43,64,84,88,99]){
     quad(p(-6.45,y,15.1),p(6.4,y,15.1),p(6.4,y+.42,15.1),p(-6.45,y+.42,15.1),y===88?ivory:ice,0,1.94)
   }
   if(h>114)box(...p(0,h),.56,.56,.56,pink)
 }
 return b.finish().geometry
}

// Low twin hulls, raked windscreens, a sunken saloon and running lights.
// The cabin roof and radar fairing clear the underside of both bridges.
function catamaran(trim){
 const b=block(),{box,quad,panel,flat}=b
 for(const side of [-1,1]){
   const z=side*1.28
   box(-.83,.09,z,10.36,1.02,.83,navy)
   for(const edge of [-1,1]){
     const p=z+edge*.413
     quad([4.27,-.29,p],[6.48,.46,z],[6.55,.881,z],[4.27,.76,p],0xcbd6de,0,1,.3)
   }
   quad([4.27,.76,z-.413],[6.55,.881,z],[6.55,.881,z],[4.27,.76,z+.413],0x97a9bc)
   panel(-.83,.21,z+side*.423,10.3,.26,0,trim,0,1.4)
   box(-.52,.59,side*1.72,10.87,.41,.211,0xc2d8df)
   panel(-.52,.612,side*1.834,10.73,.125,0,trim)
   panel(-.52,.743,side*1.835,10.73,.035,0,ice,0,2.83)
   for(let j=0;j<2;j++)panel(-2.3+j*3.76,1.285,side*1.498,3.67,.865,0,0xffffff,SALOON,1.7)
   const e=side*1.49
   quad([1.41,.85,e],[4.32,.85,e],[3.21,1.77,e],[1.41,1.77,e],0x32526b)
   quad([1.74,.95,e*1.01],[4.07,.95,e*1.01],[3.16,1.71,e*1.01],[1.74,1.71,e*1.01],0x80d4dd)
   box(2.67,1.991,side*1.549,.37,.099,.127,side>0?0x47f39f:pink)
   panel(-4.47,1.16,side*1.53,.51,.51,0,0xffffff,RING,1.2)
   box(-5.41,1.12,side*1.54,1.18,.06,.052,steel)
   for(const x of [-5.98,-5.45])box(x,.95,side*1.54,.044,.354,.046,steel)
   box(-5.97,.789,z,.096,.128,.38,pink)
   panel(-6.03,.79,z,.31,.088,-PI/2,pink,0,2.9)
   box(5.15,.841,z,.15,.147,.31,ivory)
   panel(5.23,.84,z,.26,.118,PI/2,ivory,0,3.5)
 }
 box(-.56,.62,0,10.89,.343,3.53,0x96a9bc)
 box(-1.57,1.25,0,6.49,1.075,2.964,navy)
 panel(-4.83,1.266,0,2.67,.72,-PI/2,0xffffff,SALOON,1.54)
 box(-5.993,1.12,0,.046,.058,3.12,steel)
 box(-5.993,.963,0,.046,.38,.043,steel)
 box(-6.03,.57,0,.056,.176,2.92,trim)
 box(-.77,1.826,0,8.44,.193,3.16,0xd3e0e8)
 flat(-.98,1.926,0,7.26,2.84,trim)
 for(let j=0;j<3;j++)box(-3.27+1.7*j,2.018,0,1.09,.2,1.55,steel)
 box(2.61,2.072,0,1.3,.29,1.87,0xa3afbf)
 box(2.55,2.26,0,.73,.18,1.31,navy)
 box(2.58,2.408,0,.17,.122,.17,ivory)
 quad([4.34,.78,-1.49],[4.34,.78,1.49],[3.22,1.8,1.49],[3.22,1.8,-1.49],0x447695)
 for(const v of [-1.44,0,1.44])b.rod([4.35,.78,v],[3.22,1.8,v],.06,navy)
 return b.finish().geometry
}

// Two permanently moored launches make the quays visible from either deck.
function landing(){
 const b=block(),{box,panel,rod,post}=b
 box(0,.064,2,25,.86,3.9,steel)
 for(const s of [-1,1]){
   post(11.91*s,3.67,-.4,6.3,.3,navy)
   for(const y of [2.51,4.81,5.19])post(11.91*s,3.67,y,.17,.32,brass)
   post(11.91*s,3.67,5.51,.43,.336,ivory)
   for(let i=0;i<6;i++){
     const x=2+1.32*i
     for(let j=0;j<3;j++)box(s*(x+.44*j),.55+(3*i+j)*.19,1.76,.45,.31,2.57,stone)
     for(const z of [.62,2.88])post(s*x,z,.67+i*.57,1.25,.048,navy)
   }
   for(const z of [.62,2.88])rod([s*1.4,1.81,z],[s*9.21,5.05,z],.055,brass)
 }
 box(0,.2,8.5,21.95,1.45,6.14,navy)
 box(0,.61,8.5,22.09,.244,6.19,0x9b364d)
 box(0,.94,8.5,22.17,.191,6.24,0xc7b493)
 box(.4,2.01,8.5,17.47,2.21,5.36,0x132c41)
 box(.4,3.21,8.5,18.4,.197,5.79,0x335477)
 for(const s of [-1,1]){
   const z=8.5+s*2.697
   const end=.4+s*8.76
   panel(end,2.11,8.5,5.19,1.81,s*PI/2,0xffdfb4,SALOON,1.9)
   panel(end+s*.49,3.817,8.5,5.39,1.12,s*PI/2,0xffffff,RAILS)
   panel(end+s*.49,3.204,8.5,5.73,.067,s*PI/2,ivory,0,1.9)
   for(let j=-1;j<=1;j++)panel(.4+j*5.73,2.11,z,5.6,1.81,0,0xffdfb4,SALOON,2.18)
   panel(.4,3.204,z+.21*s,18.31,.067,0,ivory,0,1.9)
   panel(.4,3.817,z,18,1.12,0,0xffffff,RAILS)
   for(let j=-2;j<=2;j++)post(.4+j*4.5,z,3.24,2.56,.065,navy)
   for(let j=0;j<24;j++){
     const x=.4-9+j*.75,y=k=>5.75-.48*abs(sin(k*PI/6))
     rod([x,y(j),z],[x+.75,y(j+1),z],.025,navy,.025,4)
     box(x,y(j)-.092,z,.135,.181,.134,ivory)
     panel(x,y(j)-.092,z+.072*s,.137,.181,0,ivory,0,3.61)
   }
   for(const x of [-6,-2,2,6])box(x,3.54,8.5+s*1.46,2.2,.44,.81,0x785347)
   for(const x of [-8,8])panel(x,1.16,8.5+s*3.16,.91,.91,0,0xffffff,RING)
 }
 return b.finish().geometry
}

export function londonBridge(scene,lamps){
 const material=riversideArt(),{water,boats,uniforms}=thames()
 const root=new T.Group(),points=[],sections=[]
 root.name='London Bridge and the Thames'
 root.add(water);scene.add(root)
 function add(geometry,x,z,turn=0,y=0,skin=material){
   const mesh=new T.Mesh(geometry,skin)
   mesh.position.set(x,y,z);mesh.rotation.y=turn*PI/2
   root.add(mesh)
   if(!geometry.boundingSphere)geometry.computeBoundingSphere()
   sections.push(mesh)
   return mesh
 }
 const lane=block()
 halfStreet(lane,false,false)
 const asphalt=lane.finish().geometry
 const apron=block()
 apron.box(0,.06,0,29,.16,3.5,0x495464)
 for(let i=-3;i<=3;i++)apron.flat(i*29/7,.15,0,29/7,3.5,0xffffff,1)
 const paving=apron.finish().geometry
 for(const x of [300,500]){
   for(const z of [412.75,487.25])add(paving,x,z,0,0,lamps.streetMaterial)
 }
 for(const x of [400,600]){
   const edge=bridgeSide(x===400)
   for(const turn of [0,2]){
     add(asphalt,x,450,turn,0,lamps.streetMaterial)
     add(edge,x,450,turn)
     for(let z=420;z<=480;z+=15){
       const px=x+(turn?-9.47:9.47)
       lamps.push({x:px,z});points.push(px,6.6,z)
     }
   }
 }
 halos(root,points)
 const wall=embankment(171),pier=landing()
 for(const turn of [0,2]){
   for(const x of [300,500,700])add(wall,x,turn?485.88:414.12,turn)
   add(pier,turn?514:314,turn?485.5:414.5,turn,-4)
 }
 add(embankment(71.5),214.12,450,1)
 add(shard(),450,550)
 const path={},ferries=[0x17508b,0xa63656].map(catamaran)
 const boatsAt=boats.map((_,i)=>add(ferries[i%2],0,0))
 return (time,cam)=>{
   const range=scene.fog?.far||243,{x,z}=cam.position
   root.visible=x>214-range&&z>414-range&&z<550+range
   if(!root.visible)return
   uniforms.range.value=range;uniforms.clock.value=time
   for(let i=0;i<boats.length;i++){
     riverBoat(time,i,path)
     boats[i].set(path.x,path.z,path.dx,path.dz)
     const mesh=boatsAt[i]
     mesh.position.set(path.x,-4+.055*sin(time*1.7+i),path.z)
     mesh.rotation.set(.019*sin(time*1.23+i),-Math.atan2(path.dz,path.dx),.008*cos(time*1.7+i),'YXZ')
   }
   for(const mesh of sections){
     const limit=range+mesh.geometry.boundingSphere.radius+18
     mesh.visible=(mesh.position.x-x)**2+(mesh.position.z-z)**2<limit*limit
   }
 }
}
