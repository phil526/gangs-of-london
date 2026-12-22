// Set pieces for the killstreaks: the punks' amp stack, the speaker trolley, the
// Turks' serving hatch and tea cart, and the Travellers' steel sheets. Each faces
// +z and stands on the ground at y 0.
import * as T from 'three'
import {forge,finish,reflecting,card,print,words,flare,pool,shade,speaker} from './job-kit.js'
const {sin,cos,PI,abs,max,min,floor}=Math
const both=[-1,1],ink=0x08090b,black=0x15161b,steel=0x8b939e,chrome=0xdfe5ec
const rand=(i,k=12.9898)=>abs(sin(i*k+3.17)*43758.5)%1
const dust=(c,wide,high,n,ink='255,255,255',most=.1)=>{for(let i=0;i<n;i++){c.fillStyle='rgba('+ink+','+rand(i,3.3)*most+')';c.fillRect(rand(i)*wide,rand(i,78.2)*high,1+rand(i,5.1)*3,1+rand(i,9.7)*3)}}

// Black vinyl covering: a fine pebble, scuffs and worn corners.
const vinyl=()=>print('vinyl',256,256,c=>{c.fillStyle='#24252c';c.fillRect(0,0,256,256);for(let i=0;i<5200;i++){c.fillStyle=rand(i,7.7)>.5?'#ffffff0c':'#00000026';c.fillRect(rand(i)*256,rand(i,78.2)*256,2,2)}for(let i=0;i<26;i++){c.strokeStyle='rgba(190,186,196,'+.22*rand(i,5.5)+')';c.lineWidth=.8+rand(i,2.2);c.beginPath();const x=rand(i,4.1)*256,y=rand(i,6.3)*256;c.moveTo(x,y);c.lineTo(x+30*rand(i,8.8)-15,y+26*rand(i,1.9)-13);c.stroke()}})
const weave=()=>print('grille',256,256,c=>{c.fillStyle='#17161c';c.fillRect(0,0,256,256);for(let y=0;y<256;y+=4)for(let x=0;x<256;x+=4){c.fillStyle=(x+y)/4%2?'#35333d':'#0b0a0e';c.fillRect(x,y,3,3)}})
const stickers=[
 c=>{c.fillStyle='#f3ead2';c.fillRect(0,0,128,128);words(c,'NO',64,38,52,'#c1301f',110);words(c,'FUTURE',64,90,34,'#16171b',116)},
 c=>{c.fillStyle='#ff3f98';c.fillRect(0,0,128,128);c.strokeStyle='#101014';c.lineWidth=9;c.beginPath();c.arc(64,64,42,0,7);c.moveTo(30,102);c.lineTo(64,16);c.lineTo(98,102);c.moveTo(18,74);c.lineTo(110,74);c.stroke()},
 c=>{c.fillStyle='#f2d21c';c.fillRect(0,0,128,128);c.fillStyle='#101014';c.beginPath();c.arc(64,54,36,0,7);c.fill();c.fillRect(44,80,40,24);c.fillStyle='#f2d21c';for(const s of [-1,1]){c.beginPath();c.arc(64+s*15,54,10,0,7);c.fill()}for(let i=0;i<3;i++)c.fillRect(52+i*10,88,4,16)},
 c=>{c.fillStyle='#1c49b8';c.fillRect(0,0,128,128);c.strokeStyle='#f6f6f2';c.lineWidth=22;c.beginPath();c.moveTo(0,0);c.lineTo(128,128);c.moveTo(128,0);c.lineTo(0,128);c.moveTo(64,0);c.lineTo(64,128);c.moveTo(0,64);c.lineTo(128,64);c.stroke();c.strokeStyle='#c1301f';c.lineWidth=11;c.beginPath();c.moveTo(64,0);c.lineTo(64,128);c.moveTo(0,64);c.lineTo(128,64);c.stroke()},
 c=>{c.fillStyle='#16171b';c.fillRect(0,0,128,128);words(c,'OI!',64,70,66,'#7dff5a',110)}
]
export function amps(){
 const g=new T.Group(),body=new T.Group(),f=forge(),cones=[],pink=0xff4fa6;g.add(body)
 const skin=reflecting(new T.MeshPhongMaterial({map:vinyl(),shininess:30,specular:0x3a3a44}),.03,.22,.1),cloth=new T.MeshPhongMaterial({map:weave(),shininess:14,specular:0x2a2230})
 function cab(x,y,w,h,d,list,turn=0){
   const m=new T.Matrix4().makeRotationY(turn).setPosition(x,y,0),p=new T.Group();p.applyMatrix4(m);body.add(p)
   const shell=new T.Mesh(new T.BoxGeometry(w,h,d),skin);p.add(shell);const net=new T.Mesh(new T.PlaneGeometry(w-.1,h-.1),cloth);net.position.z=d/2+.004;p.add(net)
   f.move(m)
   for(const s of both){f.box('satin',0x0d0e12,0,s*(h/2-.025),d/2+.012,w,.05,.04,.012);f.box('satin',0x0d0e12,s*(w/2-.025),0,d/2+.012,.05,h,.04,.012);f.box('chrome',0xc2a45c,0,s*(h/2-.056),d/2+.024,w-.11,.008,.008);f.box('chrome',0xc2a45c,s*(w/2-.056),0,d/2+.024,.008,h-.11,.008)
     for(const t of both)for(const e of both)f.ball('metal',0xaab2bd,s*(w/2-.02),t*(h/2-.02),e*(d/2-.02),.085,.085,.085,0,0,0,10)
     f.box('metal',0x2c3038,s*(w/2+.004),.03,0,.014,.15,.24,.006);f.tube('satin',ink,.012,[[s*(w/2+.008),.07,-.08],[s*(w/2+.036),.06,-.05],[s*(w/2+.036),.06,.05],[s*(w/2+.008),.07,.08]])}
   f.move();const at=new T.Group();body.add(at)
   for(const [sx,sy,r] of list){const q=new T.Vector3(sx,sy,d/2+.045).applyMatrix4(m);cones.push(speaker(body,q.x,q.y,q.z,r,pink,{ry:turn,into:f}).cone)}
 }
 // Flight cases at the foot, two big cabinets, two small, then the heads.
 cab(-.6,.62,1.14,.84,.78,[[-.27,-.0,.25],[.27,.0,.25]]);cab(.6,.62,1.14,.84,.78,[[-.27,0,.25],[.27,0,.25]])
 cab(-.52,1.33,.98,.56,.66,[[-.235,0,.195],[.235,0,.195]],.05);cab(.55,1.33,.98,.56,.66,[[-.235,0,.195],[.235,0,.195]],-.07)
 for(const x of [-.6,.6]){f.box('satin',0x1b1c22,x,.1,0,1.12,.18,.8,.02);for(const y of [.02,.185])f.box('metal',steel,x,y,.4,1.14,.022,.024,.004);for(const s of both){f.box('metal',steel,x+s*.56,.1,.4,.024,.19,.024,.004);f.box('metal',0x59606b,x+s*.3,.1,.405,.09,.08,.02,.008);f.drum('metal',steel,x+s*.3,.1,.42,.022,.012,'z')}}
 function headUnit(x,turn,name){
   const m=new T.Matrix4().makeRotationY(turn).setPosition(x,1.735,.02);f.move(m)
   f.box('satin',0x131419,0,0,0,.82,.24,.36,.02);f.box('chrome',0xc2a45c,0,-.045,.184,.76,.085,.01,.004);f.box('matte',0x1d1a1f,0,.055,.183,.76,.085,.008,.004)
   for(let i=0;i<9;i++){f.drum('satin',ink,-.3+i*.066,-.045,.2,.016,.024,'z',.013,12);f.box('glow',0xffffff,-.3+i*.066,-.036,.213,.003,.01,.002)}f.ball('glow',0xff2e3e,.33,-.045,.196,.026,.026,.016);for(const s of both)f.box('metal',0x59606b,.33,-.045+s*.026,.192,.02,.01,.01)
   f.tube('satin',ink,.012,[[-.1,.125,0],[-.08,.16,0],[.08,.16,0],[.1,.125,0]]);f.move()
   const c=card(body,print('amp'+name,384,64,c=>{c.font='italic 900 50px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff4e0';c.shadowColor='#ff4fa6';c.shadowBlur=12;c.fillText(name,192,34,370)}),0,0,0,.4,.066,{clear:true,glow:true});c.applyMatrix4(new T.Matrix4().makeTranslation(0,.055,.19).premultiply(m))
 }
 headUnit(-.46,.05,'Bedlam');headUnit(.5,-.09,'Racket 200')
 // Cables, gaffer tape and a pair of old boots nobody has claimed.
 f.tube('paint',0xff3f98,.018,[[-.12,1.7,.16],[-.02,1.55,.5],[.06,1.1,.56],[.0,.5,.62],[-.2,.03,.72],[-.75,.025,.92],[-1.12,.025,.66],[-1.02,.03,.5]],false,70,7);f.tube('satin',ink,.014,[[.3,1.7,-.1],[.62,1.5,.4],[1.16,1.1,.42],[1.2,.4,.44],[1.05,.03,.62],[.6,.025,.8],[.3,.025,.62]],false,60,7)
 for(let i=0;i<5;i++)f.ring('satin',ink,1.02,.02+i*.016,.66,.12-.006*(i%2),.013,'y',26)
 for(const [x,y,z,w,h,r,t] of [[-.98,1.08,.415,.34,.055,.5,0],[.88,.98,.415,.4,.055,-.32,0],[.05,1.6,.36,.32,.05,.2,0],[1.12,.32,.415,.26,.05,1.1,0]]){f.box('paint',pink,x,y,z,w,h,.006,0,0,0,r)}
 f.done(body)
 const at=[[-.98,.34,.418,.17,0,.2],[.14,.95,.418,.13,3,-.15],[.98,.86,.418,.15,2,.12],[-.12,.32,.418,.13,4,-.1],[-.9,1.5,.36,.11,1,.25],[.95,1.16,.36,.12,0,-.2]]
 for(const [x,y,z,s,k,r] of at){const c=card(body,print('stick'+k,128,128,stickers[k]),x,y,z+.012,s,s);c.rotation.z=r}
 for(const s of both){const c=card(body,print('stick'+(s>0?2:1),128,128,stickers[s>0?2:1]),s*1.178,.7,.08,.26,.26,{ry:s*PI/2});c.rotation.z=.12*s}
 card(body,print('spray',512,256,c=>{c.strokeStyle='#ff4fa6';c.lineCap='round';c.lineWidth=20;c.shadowColor='#ff4fa6';c.shadowBlur=14;c.beginPath();c.arc(256,128,92,0,7);c.moveTo(180,214);c.lineTo(256,22);c.lineTo(332,214);c.moveTo(140,150);c.lineTo(372,150);c.stroke();for(let i=0;i<16;i++){c.fillStyle='#ff4fa6';c.fillRect(170+rand(i)*180,150+rand(i,3)*20,3,20+rand(i,5)*70)}}),0,.75,-.4,1.5,.75,{ry:PI,clear:true})
 shade(g,3.3,1.9);const glow=pool(g,pink,5,4.4,0,1.2),halo=flare(body,pink,2.6,0,.95,.95)
 return {g,body,cones,glow,halo}
}

export function trolley(){
 const g=new T.Group(),body=new T.Group(),f=forge(),cones=[],neon=0xc86bff;g.add(body)
 const skin=reflecting(new T.MeshPhongMaterial({map:vinyl(),color:0xc9a8ff,shininess:34,specular:0x4a3a5c}),.04,.26,.12)
 const box=new T.Mesh(new T.BoxGeometry(.8,1.3,.58),skin);box.position.y=.88;body.add(box)
 for(const x of both)for(const z of both)f.box('metal',0xaab2bd,x*.39,.88,z*.28,.05,1.32,.05,.012);for(const y of [.24,.9,1.52])for(const z of both)f.box('metal',0xaab2bd,0,y,z*.285,.8,.04,.035,.01);for(const x of both)for(const y of [.24,.9,1.52])f.box('metal',0xaab2bd,x*.392,y,0,.035,.04,.56,.01)
 // Tubular trolley: back rail, toe plate, tyres and a ratchet strap.
 for(const s of both){f.tube('metal',0xd0352b,.02,[[s*.33,.14,-.36],[s*.33,1.0,-.36],[s*.3,1.66,-.4],[s*.12,1.72,-.44]],false,30);f.lathe('matte',0x111215,[[-.05,.09],[-.05,.14],[0,.155],[.05,.14],[.05,.09]],s*.42,.155,-.32,'x',26);f.lathe('chrome',0xd0352b,[[.04,.092],[.052,.05],[.056,0]],s*(.42),.155,-.32,'x',20);f.ball('matte',ink,s*.35,.07,.24,.1,.13,.13)}
 f.tube('metal',0xd0352b,.02,[[-.12,1.72,-.44],[0,1.725,-.445],[.12,1.72,-.44]]);f.box('metal',0x4b525d,0,.13,0,.84,.03,.66,.01);for(const y of [.5,1.1])f.rod('metal',0xd0352b,[-.33,y,-.36],[.33,y,-.36],.016);for(const y of [.72])f.box('cloth',0xff8a22,0,1.42,.3,.8,.05,.012)
 f.box('metal',0xaab2bd,.2,1.42,.315,.1,.07,.03,.01)
 for(const [x,y,r] of [[0,.56,.245],[-.18,1.12,.135],[.18,1.12,.135]])cones.push(speaker(body,x,y,.325,r,neon,{into:f}).cone)
 // A mixer on top, an LED strip round the front and a lead trailing off.
 f.box('satin',0x1b1c22,0,1.58,0,.62,.08,.4,.015);for(let i=0;i<6;i++){f.box('metal',0xc8ced6,-.22+i*.088,1.626,.05,.02,.014,.04,.004);f.drum('chrome',i%2?neon:0xffb03a,-.22+i*.088,1.63,-.08,.014,.02)}
 for(const s of both)f.box('glow',neon,s*.352,.88,.3,.012,1.2,.01,.003);f.box('glow',neon,0,1.485,.302,.7,.01,.008,.002);f.box('glow',neon,0,.275,.302,.7,.01,.008,.002);f.tube('satin',ink,.012,[[.2,1.58,-.2],[.4,1.2,-.44],[.42,.4,-.46],[.55,.02,-.5],[.95,.015,-.2],[1.1,.015,.2]],false,40)
 f.done(body);const bars=[];for(let i=0;i<8;i++){const m=new T.Mesh(new T.BoxGeometry(.04,.12,.012).translate(0,.06,0),new T.MeshBasicMaterial({color:[0x4dffb0,0x4dffb0,0x4dffb0,0x9cff5a,0xffe14d,0xffe14d,0xff9a3d,0xff4a66][i],toneMapped:false}));m.position.set(-.21+i*.06,.845,.318);body.add(m);bars.push(m)}
 card(body,print('stick1',128,128,stickers[1]),-.402,1.2,.05,.24,.24,{ry:-PI/2});card(body,print('bassline',256,96,c=>{c.font='italic 900 60px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f6cf6b';c.fillText('BASS',128,50,240)}),.402,1.1,0,.46,.17,{ry:PI/2,clear:true})
 shade(g,1.7,1.5);const under=pool(g,neon,3,2.8),halo=flare(body,neon,1.7,0,.9,.7);return {g,body,cones,bars,under,halo}
}

// Everyday stock, drawn once in a box of its own so it can be merged.
function kit(f,x,y,z,s=1){f.box('satin',0xc4262b,x,y+.09*s,z,.27*s,.18*s,.13*s,.02);f.box('satin',0xf4f1ea,x,y+.09*s,z+.067*s,.1*s,.03*s,.006);f.box('satin',0xf4f1ea,x,y+.09*s,z+.067*s,.03*s,.1*s,.006);f.tube('satin',0x2a1014,.009,[[x-.05*s,y+.18*s,z],[x-.04*s,y+.215*s,z],[x+.04*s,y+.215*s,z],[x+.05*s,y+.18*s,z]])}
function ammo(f,x,y,z,s=1){f.box('satin',0x4d5b3b,x,y+.08*s,z,.26*s,.16*s,.14*s,.01);f.box('satin',0x3c4830,x,y+.165*s,z,.275*s,.022*s,.155*s,.006);f.box('metal',0x8d95a1,x+.12*s,y+.13*s,z+.074*s,.03*s,.05*s,.01);f.box('matte',0xd9c25a,x-.03*s,y+.08*s,z+.071*s,.13*s,.035*s,.004);for(let i=0;i<5;i++)f.drum('chrome',0xc79a45,x-.09*s+i*.045*s,y+.205*s,z+.02,.011*s,.065*s,'y',.006*s,8)}
function glassOfTea(f,x,y,z){f.lathe('satin',0xa8381c,[[0,.024],[.03,.019],[.05,.024],[.066,.027],[.066,0]],x,y+.008,z,'y',14);f.lathe('glass',0xeaf2f6,[[0,.027],[.03,.021],[.055,.028],[.09,.031]],x,y+.006,z,'y',14);f.drum('chrome',0xdfe5ec,x,y+.004,z,.045,.006);f.box('chrome',0xdfe5ec,x+.03,y+.012,z+.03,.05,.004,.01,0,0,.6)}
function teapot(f,x,y,z,s=1){for(const [o,r] of [[0,.085],[.13,.06]]){f.lathe('chrome',0xe0b45a,[[o*s,.05*s],[(o+.02)*s,r*s],[(o+.07)*s,(r+.012)*s],[(o+.115)*s,r*.7*s],[(o+.128)*s,r*.55*s]],x,y,z,'y',22);f.tube('chrome',0xe0b45a,.012*s,[[x+r*.9*s,y+(o+.04)*s,z],[x+(r+.06)*s,y+(o+.07)*s,z],[x+(r+.09)*s,y+(o+.12)*s,z]],false,12);f.tube('satin',0x2a1a10,.009*s,[[x-r*.8*s,y+(o+.1)*s,z],[x-(r+.055)*s,y+(o+.09)*s,z],[x-r*.9*s,y+(o+.03)*s,z]],false,12)}f.ball('chrome',0xe0b45a,x,y+.27*s,z,.03*s)}
// Mosaic lamps: coloured pieces with the light on inside.
function lantern(f,p,x,y,z,r,colours){
 const g=new T.SphereGeometry(r,16,12).toNonIndexed(),c=new Float32Array(g.attributes.position.count*3),q=new T.Color()
 for(let i=0;i<g.attributes.position.count;i+=3){const cell=floor(i/6);q.set(colours[floor(rand(cell,9.1)*colours.length)]).multiplyScalar(.75+.5*rand(cell,4.7));for(let k=0;k<3;k++)q.toArray(c,(i+k)*3)}
 g.setAttribute('color',new T.BufferAttribute(c,3));f.add('glow',0,g,x,y,z);for(const h of [-.55,0,.55])f.ring('chrome',0xc79a45,x,y+h*r,z,r*Math.sqrt(1-h*h)*1.01,.0035,'y',22);f.lathe('chrome',0xe0b45a,[[r*.86,r*.5],[r*1.1,r*.34],[r*1.3,.008]],x,y,z,'y',16);f.lathe('chrome',0xe0b45a,[[-r*1.25,.004],[-r*1.08,r*.16],[-r*.9,r*.4]],x,y,z,'y',16);f.rod('metal',0x59606b,[x,y+r*1.3,z],[x,y+r*1.3+.3,z],.004)
 const l=flare(p,colours[0],r*6.4,x,y,z+.02);l.material.opacity=.55
}
const awning=(f,y0,y1,z0,z1,w,n,a,b)=>{const dy=y1-y0,dz=z1-z0,len=Math.hypot(dy,dz),tilt=-Math.atan2(dy,dz);for(let i=0;i<n;i++){const x=(-.5+(i+.5)/n)*w,c=i%2?a:b;f.box('cloth',c,x,(y0+y1)/2,(z0+z1)/2,w/n,.016,len,0,tilt);f.box('cloth',c,x,y1-.055,z1,w/n,.11,.012,0);f.drum('cloth',c,x,y1-.11,z1,w/n/2,.012,'z',w/n/2,14)}}
const sign=(text)=>print('sign'+text,768,144,c=>{const q=c.createLinearGradient(0,0,0,144);q.addColorStop(0,'#8a2218');q.addColorStop(1,'#5a120d');c.fillStyle=q;c.fillRect(0,0,768,144);c.strokeStyle='#e7b55a';c.lineWidth=6;c.strokeRect(10,10,748,124);c.lineWidth=2;c.strokeRect(20,20,728,104);c.shadowColor='#ffb347';c.shadowBlur=18;words(c,text,384,76,78,'#ffe2a3',620,'900','Georgia,serif');c.shadowBlur=0;for(const x of [58,710]){c.fillStyle='#e7b55a';for(let i=0;i<8;i++){c.save();c.translate(x,72);c.rotate(i*PI/4);c.beginPath();c.ellipse(0,-20,6,15,0,0,7);c.fill();c.restore()}c.fillStyle='#8a2218';c.beginPath();c.arc(x,72,8,0,7);c.fill()}})

// A lit stockroom seen through the wall. The room is a picture of a box, worked
// out from where you stand, so the shelves and floor recede as you walk past.
function room(p,wide,high,deep,x,y,z){
 const map=print('stockroom',1024,1024,c=>{
   // Left half: the back wall. Right half: a side wall, floor and ceiling.
   const q=c.createLinearGradient(0,0,0,640);q.addColorStop(0,'#c98a45');q.addColorStop(1,'#6b3517');c.fillStyle=q;c.fillRect(0,0,1024,640)
   for(let r=0;r<10;r++)for(let i=0;i<17;i++){c.strokeStyle='#3a1a0a55';c.lineWidth=2;c.strokeRect(i*64+(r%2)*32-32,r*64,64,64)}
   c.fillStyle='#7a1f16';c.fillRect(380,30,264,330);c.strokeStyle='#e7b55a';c.lineWidth=5;c.strokeRect(392,42,240,306);for(let i=0;i<7;i++)for(let j=0;j<5;j++){c.fillStyle=(i+j)%2?'#e7b55a':'#1c5a66';c.beginPath();c.moveTo(410+j*50,66+i*42);c.lineTo(428+j*50,84+i*42);c.lineTo(410+j*50,102+i*42);c.lineTo(392+j*50,84+i*42);c.fill()}
   for(const X of [20,664])for(let s=0;s<4;s++){const y=150+s*150;c.fillStyle='#2f1608';c.fillRect(X,y,340,16);c.fillStyle='#8a5a2c';c.fillRect(X,y,340,4)
     for(let i=0;i<7;i++){const k=floor(rand(i+s*9+X,7.3)*4),bx=X+12+i*47,h=[70,54,86,62][k],col=['#a8352c','#4d5b3b','#d9a63c','#2f5f73'][k];c.fillStyle=col;c.beginPath();c.roundRect(bx,y-h,[40,42,22,38][k],h,k===2?9:3);c.fill();c.fillStyle='#ffffff40';c.fillRect(bx+4,y-h+6,4,h-14);if(k===0){c.fillStyle='#f4f1ea';c.fillRect(bx+15,y-h+20,10,28);c.fillRect(bx+6,y-h+29,28,10)}if(k===1){c.fillStyle='#e3c95a';c.fillRect(bx+8,y-h+20,26,8)}if(k===2){c.fillStyle='#fff3d6';c.fillRect(bx+3,y-h+30,16,26)}}}
   // Shuttered crates at the foot, then the rug and the ceiling boards.
   for(let i=0;i<5;i++){c.fillStyle=i%2?'#5d4326':'#4b5a35';c.fillRect(384+i*52,520,48,112);c.strokeStyle='#00000060';c.strokeRect(388+i*52,526,40,100)}
   c.fillStyle='#5a1a14';c.fillRect(0,640,1024,192);for(let i=0;i<34;i++){c.fillStyle=['#e7b55a','#1c5a66','#c1301f'][i%3];c.fillRect(i*31,656,18,12);c.fillRect(i*31,804,18,12);c.beginPath();c.moveTo(i*62,736);c.lineTo(i*62+22,700);c.lineTo(i*62+44,736);c.lineTo(i*62+22,772);c.fill()}
   c.fillStyle='#3a2212';c.fillRect(0,832,1024,192);for(let i=0;i<9;i++){c.fillStyle='#22130a';c.fillRect(i*120,832,16,192)}
 })
 map.generateMipmaps=true
 const m=new T.Mesh(new T.PlaneGeometry(wide,high),new T.ShaderMaterial({uniforms:{map:{value:map},size:{value:new T.Vector3(wide,high,deep)},lift:{value:1}},
   vertexShader:'varying vec3 at,eye;void main(){at=position;eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 at,eye;uniform sampler2D map;uniform vec3 size;uniform float lift;
   void main(){vec3 d=normalize(at-eye),h=vec3(size.xy*.5,size.z);if(d.z>-.02)d.z=-.02;
     float tx=(sign(d.x)*h.x-at.x)/d.x,ty=(sign(d.y)*h.y-at.y)/d.y,tz=-h.z/d.z,t=min(tz,min(abs(tx),abs(ty)));vec3 p=at+d*t;vec2 q=p.xy/size.xy+.5;float deep=-p.z/h.z;vec2 uv;float dim=1.;
     if(t==tz){uv=vec2(q.x,1.-(1.-q.y)*.625);dim=.86;}
     else if(t==abs(tx)){uv=vec2(.02+deep*.32+(d.x>0.?.63:0.),1.-(1.-q.y)*.625);dim=.62+.2*deep;}
     else if(d.y<0.){uv=vec2(q.x,.375-.1875*(1.-deep));dim=.7;}
     else{uv=vec2(q.x,.1875*deep);dim=.6;}
     vec3 c=texture2D(map,uv).rgb;float lamp=0.;for(int i=0;i<3;i++){vec3 l=vec3((float(i)-1.)*h.x*.6,h.y*.62,-h.z*.45);lamp+=.09/(.05+dot(p-l,p-l));}
     gl_FragColor=vec4(c*c*(dim*.85+lamp*vec3(1.,.72,.4))*lift*1.35,1.);
     #include <colorspace_fragment>
   }`}))
 m.position.set(x,y,z);p.add(m);return m
}
export function hatch(){
 const g=new T.Group(),body=new T.Group(),f=forge();g.add(body)
 const inside=room(body,1.98,1.24,1.5,0,1.63,.012),wood=0x5a3220
 // Carved frame, counter with a brass edge, and tiled boards underneath.
 for(const s of both){f.box('satin',wood,s*1.06,1.6,.05,.13,1.56,.14,.02);f.box('satin',0x7a4a2a,s*1.06,1.6,.125,.06,1.4,.02,.008);for(const y of [1.0,2.24])f.box('chrome',0xc79a45,s*1.06,y,.13,.1,.05,.03,.01);f.box('satin',wood,s*.98,.74,.2,.06,.4,.3,.02)}
 f.box('satin',wood,0,2.33,.06,2.26,.14,.16,.02);f.box('satin',0x7a4a2a,0,.985,.17,2.3,.06,.46,.02);f.box('chrome',0xc79a45,0,.985,.402,2.3,.03,.012,.004);f.box('satin',0x4a2417,0,.5,.04,2.12,.94,.07,.01)
 for(let i=0;i<14;i++)for(let j=0;j<5;j++){const k=(i+j)%2;f.box('satin',k?0x1c6a78:0xe8dcc0,-.945+i*.1455,.16+j*.165,.08,.138,.157,.012,.004);f.box('satin',k?0xe7b55a:0x9a3324,-.945+i*.1455,.16+j*.165,.088,.05,.05,.006,0,0,0,PI/4)}
 // On the counter: tea, first aid, ammunition and a vest on a stand.
 kit(f,-.86,1.015,.2,.95);kit(f,-.84,1.19,.19,.8);ammo(f,.86,1.015,.2,1);ammo(f,.6,1.015,.16,.9);teapot(f,-.3,1.015,.2,1);for(const [x,z] of [[-.05,.26],[.07,.22],[.17,.29]])glassOfTea(f,x,1.015,z);f.drum('chrome',0xdfe5ec,.07,1.018,.25,.19,.008)
 for(let i=0;i<4;i++)f.drum('satin',0xe9e2d2,-.58+i*.06,1.055,.3-.03*(i%2),.022,.08);f.box('satin',0x20262e,.4,1.2,.05,.34,.4,.09,.05);for(let i=-1;i<2;i++)f.box('satin',0x303845,.4+i*.09,1.13,.105,.08,.12,.04,.012);f.box('satin',0x303845,.4,1.3,.102,.24,.05,.014,.005);for(const s of both)f.box('satin',0x20262e,.4+s*.11,1.43,.05,.07,.12,.08,.02)
 for(let i=0;i<3;i++){f.ball('satin',0x4c5a3a,.99-i*.075,1.06,.33,.058,.08,.058);f.drum('metal',0x8d95a1,.99-i*.075,1.105,.33,.012,.03)}
 awning(f,2.72,2.5,.08,.78,2.4,12,0xf0e2c4,0x8e2f2a);for(const s of both)f.rod('metal',steel,[s*1.14,2.36,.12],[s*1.14,2.46,.74],.012)
 for(const [x,y,r,c] of [[-.66,2.06,.1,['#ff7a3a','#ffd257','#e0402c']],[0,2.08,.12,['#37b6e0','#ffd98a','#2a63d8','#eaf7ff']],[.66,2.05,.1,['#ffb03a','#4fd08a','#e0402c']]])lantern(f,body,x,y,.26,r,c)
 f.done(body);card(body,sign('GÜVENLİ EV  ·  AÇIK'),0,2.86,.075,2.1,.36,{glow:true})
 const slats=print('slats',64,512,c=>{for(let i=0;i<22;i++){const y=i*512/22,q=c.createLinearGradient(0,y,0,y+23);q.addColorStop(0,'#5c656f');q.addColorStop(.35,'#b7c0ca');q.addColorStop(.8,'#79828d');q.addColorStop(1,'#2a2f36');c.fillStyle=q;c.fillRect(0,y,64,24)}dust(c,64,512,300,'90,50,20',.3)})
 const shutter=card(body,slats,0,1.63,.03,1.98,1.24,{finish:reflecting(new T.MeshPhongMaterial({map:slats,shininess:50,specular:0x59606b}),.05,.4,.1)})
 const lip=forge(),edge=new T.Group();lip.box('metal',0x767d88,0,0,.035,1.98,.05,.05,.01);lip.box('metal',0x3a4048,0,.0,.065,.3,.03,.02,.008);lip.done(edge);body.add(edge)
 const spill=pool(g,0xffa94d,4.4,3.6,0,1.6),halo=flare(body,0xffb45a,3.4,0,1.65,.5);halo.material.opacity=.3
 const open=k=>{shutter.scale.y=max(.03,1-k);shutter.position.y=2.25-.62*shutter.scale.y;edge.position.y=2.25-1.24*shutter.scale.y;spill.material.opacity=.55*k;halo.material.opacity=.28*k}
 open(1);return {g,open,inside,spill}
}
export function cart(){
 const g=new T.Group(),body=new T.Group(),f=forge();g.add(body)
 f.box('satin',0x8e2f2a,0,.66,0,1.76,.72,.8,.03);f.box('satin',0x7a4a2a,0,1.05,0,1.9,.05,.95,.015);f.box('chrome',0xc79a45,0,1.05,0,1.91,.02,.96,.008);f.box('satin',0x4a2417,0,.31,0,1.7,.06,.76,.01)
 for(const e of both){for(let i=0;i<3;i++){f.box('chrome',0xc79a45,-.57+i*.57,.66,e*.405,.5,.58,.008,.004);f.box('satin',0x741f1b,-.57+i*.57,.66,e*.409,.46,.54,.01,.004);for(let k=0;k<8;k++){const a=k*PI/4;f.ball('chrome',0xe0b45a,-.57+i*.57+.13*cos(a),.5+.09*sin(a)-.05,e*.415,.09,.035,.008,0,0,a,8)}f.ball('satin',0x1c6a78,-.57+i*.57,.45,e*.416,.07,.07,.02)}
   for(const x of both){f.rod('satin',0x5a3220,[x*.88,1.06,e*.4],[x*.88,1.98,e*.42],.022);f.drum('chrome',0xc79a45,x*.88,1.1,e*.4,.034,.05);for(let i=0;i<14;i++)f.rod('satin',0xe0ad3c,[x*.56,.29,e*.45],[x*.56+.26*cos(i*PI/7),.29+.26*sin(i*PI/7),e*.45],.01,.007,5);f.ring('satin',0x8e2f2a,x*.56,.29,e*.45,.262,.022,'z',34);f.ring('metal',0x3a4048,x*.56,.29,e*.45,.284,.009,'z',34);f.drum('chrome',0xc79a45,x*.56,.29,e*.46,.045,.06,'z')}
   for(let i=0;i<10;i++){const c=i%2?0xf0e2c4:0x8e2f2a;f.box('cloth',c,-.9+i*.2,2.05,e*.28,.2,.016,.62,0,e*.3);f.box('cloth',c,-.9+i*.2,1.91,e*.575,.2,.09,.012);f.drum('cloth',c,-.9+i*.2,1.865,e*.575,.1,.012,'z',.1,14)}
   f.box('satin',0x7a4a2a,0,1.42,e*.0+.0,1.7,.03,.34,.008)}
 f.rod('satin',0x5a3220,[-.96,.92,-.3],[-1.2,.98,-.3],.018);f.rod('satin',0x5a3220,[-.96,.92,.3],[-1.2,.98,.3],.018);f.rod('satin',0x3b2417,[-1.2,.98,-.36],[-1.2,.98,.36],.022);for(const x of both)f.box('satin',0x3b2417,x*.8,1.24,0,.03,.36,.3,.006)
 // Stock on the counter and on the shelf, the same from either side.
 for(const e of both){kit(f,-.62,1.075,e*.28,.95);ammo(f,.62,1.075,e*.28,.95);for(let i=0;i<3;i++)glassOfTea(f,.12+i*.1,1.075,e*(.3+.04*(i%2)))}teapot(f,-.24,1.075,0,1.15);ammo(f,.3,1.435,0,.85);kit(f,-.08,1.435,0,.85);f.box('satin',0x20262e,-.52,1.6,0,.34,.32,.12,.05);for(let i=-1;i<2;i++)f.box('satin',0x303845,-.52+i*.09,1.54,.07,.08,.11,.04,.012);for(let i=0;i<4;i++){f.ball('satin',0x4c5a3a,.55+i*.08,1.475,0,.06,.08,.06);f.drum('metal',0x8d95a1,.55+i*.08,1.52,0,.012,.03)}
 for(const [x,r,c] of [[-.62,.085,['#ff7a3a','#ffd257','#e0402c']],[0,.1,['#37b6e0','#ffd98a','#2a63d8','#eaf7ff']],[.62,.085,['#ffb03a','#4fd08a','#e0402c']]])lantern(f,body,x,1.8,0,r,c)
 f.done(body);for(const e of both)card(body,sign('ÇAY  ·  AÇIK'),0,.86,e*.425,1.0,.19,{ry:e>0?0:PI,glow:true})
 shade(g,2.9,2);const spill=pool(g,0xffa94d,4.2,3.6);spill.material.opacity=.4
 return {g,body,spill}
}

// Corrugated steel dragged across the way in, propped up from behind.
export function sheets(){
 const g=new T.Group(),body=new T.Group(),f=forge();g.add(body)
 const rust=k=>print('rust'+k,512,1024,c=>{
   const base=['#7c8894','#6f7f78','#8b8f93'][k];c.fillStyle=base;c.fillRect(0,0,512,1024)
   for(let i=0;i<260;i++){const x=rand(i+k*50)*512,y=rand(i+k*50,78.2)*1024;c.fillStyle='rgba(255,255,255,'+.07*rand(i,3)+')';c.fillRect(x,y,2+rand(i,5)*5,30+rand(i,7)*200)}
   for(let i=0;i<64;i++){const x=rand(i+k*31,4.7)*512,low=rand(i+k,9.1)>.45,y=low?1024-rand(i,6.1)**2*330:rand(i,6.1)*180*(i%3?1:4),r=6+rand(i,8.3)**2*54,q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(134,62,22,.75)');q.addColorStop(.6,'rgba(104,44,18,.4)');q.addColorStop(1,'rgba(104,44,18,0)');c.fillStyle=q;c.fillRect(x-r,y-r,r*2,r*2+rand(i,2.2)*160)}
   if(k===0){c.save();c.translate(256,430);c.rotate(-.1);c.font='900 150px Impact,Arial,sans-serif';c.textAlign='center';c.lineJoin='round';c.strokeStyle='#15171b';c.lineWidth=26;c.strokeText('KEEP',0,0,470);c.fillStyle='#f2d21c';c.fillText('KEEP',0,0,470);c.strokeText('OUT',0,150,420);c.fillStyle='#ff5a3a';c.fillText('OUT',0,150,420);c.restore()}
   if(k===1){c.strokeStyle='#f1ede2d8';c.lineWidth=17;c.lineCap='round';c.beginPath();c.moveTo(70,640);c.bezierCurveTo(120,400,190,430,170,620);c.bezierCurveTo(240,380,330,420,270,640);c.moveTo(330,480);c.lineTo(440,640);c.moveTo(440,480);c.lineTo(330,640);c.stroke();for(let i=0;i<9;i++){c.fillStyle='#f1ede2b0';c.fillRect(90+rand(i)*330,640,3,20+rand(i,3)*90)}}
   if(k===2){for(let i=0;i<9;i++){c.fillStyle=i%2?'#f2d21cd0':'#15171bd0';c.save();c.beginPath();c.rect(0,190,512,84);c.clip();c.translate(i*82-60,190);c.transform(1,0,-.7,1,0,0);c.fillRect(0,0,82,84);c.restore()}}
 })
 const tops=[]
 for(let i=0;i<5;i++){
   const w=1.08,tall=1.9+.08*rand(i,5.7),nx=60,ny=6,geo=new T.PlaneGeometry(w,tall,nx,ny),p=geo.attributes.position
   for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),dent=.05*Math.exp(-(((x-.2*sin(i*3))/.2)**2+((y+.3*cos(i*5))/.3)**2));p.setZ(k,.02*sin(x*2*PI/.072)-dent);if(y>tall/2-.01)p.setY(k,y+.018*sin(x*9+i))}
   geo.computeVertexNormals();const m=new T.Mesh(geo,reflecting(new T.MeshPhongMaterial({map:rust(i%3),shininess:40,specular:0x59606b,side:T.DoubleSide}),.06,.4,.1));m.position.set(-2+i,tall/2+.01,i%2?.06:-.02);m.rotation.z=.016*sin(i*7);body.add(m)
   for(const x of [-.42,.42])for(const y of [.42,1.46]){f.drum('metal',0xaab2bd,-2+i+x,y,(i%2?.06:-.02)+.026,.02,.02,'z',.02,6);f.drum('metal',0x59606b,-2+i+x,y,(i%2?.06:-.02)+.022,.034,.006,'z')}
 }
 for(const y of [.42,1.46]){f.box('satin',0x6b4a2c,0,y,-.1,4.95,.1,.055,.006);f.box('satin',0x7d5835,.2,y+.004,-.13,1.9,.09,.03,.005)}
 for(let i=0;i<4;i++){const x=-1.8+i*1.2;f.rod('satin',0x6b4a2c,[x,1.46,-.12],[x+.03,.03,-.17],.034,.034,4);f.box('satin',0x4a3520,x,.1,-.15,.2,.17,.05,.006)}
 // Sandbags, a scaffold pole and a strip of tape.
 for(const s of both)for(const [i,x,y] of [[0,2.2,.09],[1,1.72,.09],[2,1.96,.25],[3,1.26,.09],[4,1.49,.25],[5,1.72,.41]]){const X=s*x,z=.2-.02*(i%2),r=(rand(i+s)-.5)*.16;f.box('matte',[0x6f6247,0x7b6d50,0x665a41][i%3],X,y,z,.47,.17,.27,.075,0,r,0);f.box('matte',0x4c4330,X+s*.225,y,z,.03,.11,.17,.012,0,r,0);f.box('matte',0x574d38,X,y+.004,z+.135,.4,.012,.006,.002,0,r,0)}f.rod('metal',0xaab2bd,[-2.46,.98,.115],[2.46,1.05,.115],.026,.026,12);for(const x of [-1.6,0,1.6])f.box('metal',0xd0a13a,x,1.01,.12,.07,.08,.07,.012)
 const tape=print('tape',512,48,c=>{for(let i=0;i<14;i++){c.fillStyle=i%2?'#e23b2c':'#f4f1ea';c.save();c.transform(1,0,-.6,1,0,0);c.fillRect(i*46-10,0,46,48);c.restore()}});tape.wrapS=T.RepeatWrapping
 for(const s of both){const t=card(body,tape,s*.02,1.68-.02*s,s*.1+.02,4.7,.07,{ry:s>0?0:PI});t.rotation.z=.02}
 f.done(body);shade(g,5.6,1.2);return {g,body}
}
