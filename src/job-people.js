// The people who turn up in a killstreak: real crew models, posed by hand. The
// Roadmen's riders, the Old Boys in the saloon and on the scooter, the Cleaner
// and the shield officers.
import * as T from 'three'
import {character} from './cast.js'
import {stage} from './clothes.js'
import {gait} from './motion.js'
import {raisedHood} from './fleece.js'
import {forge,finish,reflecting,backlit,card,print,words,blast,shade} from './job-kit.js'
import {ebike,scooter} from './job-cars.js'
const {sin,cos,PI,abs,max,min,sqrt,exp}=Math,lerp=T.MathUtils.lerp,clamp=T.MathUtils.clamp
const both=[-1,1],black=0x101216,ink=0x08090b
const v=new T.Vector3(),w=new T.Vector3(),n=new T.Vector3(),side=new T.Vector3(),fore=new T.Vector3(),q=new T.Quaternion(),back=new T.Quaternion(),turn=new T.Quaternion(),e=new T.Euler(),basis=new T.Matrix4()
const thigh=.428,shin=.401
// One posed crew member. Points are in the model's own space: feet at y 0, facing +z.
export function person(team,id,look=null){
 const c=character(team,id,look),hands=both.map(()=>({position:new T.Vector3(),pole:new T.Vector3(),rotation:new T.Euler()})),pose={hands,nod:0,tilt:0}
 c.a.rotation.order='YXZ';c.p.rotation.order='YXZ';c.a.scale.setScalar(1)
 for(const o of [c.shade,...c.contact,c.smudge,c.loose])o.visible=false
 const rig=new T.Group(),head=new T.Group();rig.position.y=-.91;c.p.add(rig);rig.add(head)
 const held=both.map(()=>{const g=new T.Group();rig.add(g);return g})
 // Where the hips are and which way the spine leans.
 function hips(x,y,z,lean=0,yaw=0,roll=0,order='YXZ'){
   c.p.position.set(x,y,z);c.p.quaternion.setFromEuler(e.set(lean,yaw,roll,order));back.copy(c.p.quaternion).invert()
 }
 // Send a hand to a point. The elbow bends towards the pole.
 function reach(k,x,y,z,[rx,ry,rz]=[0,0,0],[px,py,pz]=[both[k]*.6,-1,-.3]){
   const h=hands[k];v.set(x,y,z).sub(c.p.position).applyQuaternion(back);v.y+=.91
   w.set(both[k]*.192,1.327,.023);v.sub(w);if(v.length()>.575)v.setLength(.575);h.position.copy(v).add(w)
   h.pole.set(px,py,pz).applyQuaternion(back);h.rotation.setFromQuaternion(q.setFromEuler(e.set(rx,ry,rz,'YXZ')).premultiply(back))
   held[k].position.copy(h.position);held[k].rotation.copy(h.rotation)
 }
 // Put a foot on a peg or a floor, knee out in front.
 function step(k,x,y,z,pitch=0,[px,py,pz]=[both[k]*.25,.3,1]){
   const leg=c.legs[k],s=both[k];leg.position.set(s*.101,0,0).applyQuaternion(c.p.quaternion).add(c.p.position)
   v.set(x,y,z).sub(leg.position);const d=clamp(v.length(),.12,thigh+shin-.002);v.normalize()
   const along=(d*d+thigh*thigh-shin*shin)/(2*d),r=sqrt(max(0,thigh*thigh-along*along))
   w.set(px,py,pz);w.addScaledVector(v,-w.dot(v)).normalize()
   side.crossVectors(w,v);n.copy(v).multiplyScalar(-along/thigh).addScaledVector(w,-r/thigh);side.crossVectors(n,fore.copy(w).addScaledVector(n,-w.dot(n)).normalize());fore.crossVectors(side,n)
   leg.quaternion.setFromRotationMatrix(basis.makeBasis(side,n,fore))
   const knee=Math.acos(clamp((d*d-thigh*thigh-shin*shin)/(2*thigh*shin),-1,1));c.knees[k].rotation.set(knee,0,0)
   turn.multiplyQuaternions(leg.quaternion,c.knees[k].quaternion).invert();c.feet[k].quaternion.setFromEuler(e.set(pitch,s*.12,0,'YXZ')).premultiply(turn)
 }
 function done(distance,{turn=0,look=0,motion=0,phase=0,time=0,nod=0,tilt=0}={}){
   pose.nod=nod;pose.tilt=tilt
   c.lod(distance,turn,motion,phase,0,look,0,0,0,0,time,pose)
   if(distance<22)c.dress()
   head.position.copy(c.neck.position);head.quaternion.copy(c.neck.quaternion);head.scale.copy(c.neck.scale)
 }
 return {c,g:c.a,rig,head,held,hips,reach,step,done}
}
// A hood pulled up over whatever is on their head.
function hooded(who,colour){const h=new T.Group();h.position.y=-1.493;h.scale.set(1.05,1.02,1.07);who.head.add(h);raisedHood(h,null,true,colour);return h}
function dye(part,k){part.traverse(o=>{const c=o.geometry?.attributes.color;if(c){o.geometry=o.geometry.clone();const a=o.geometry.attributes.color;for(let i=0;i<a.array.length;i++)a.array[i]*=k}})}
// Firearms with the origin in the palm and the barrel along +z.
export function pistol(quiet=false){
 const g=new T.Group(),f=forge()
 f.box('metal',0x3a4048,0,.052,.055,.032,.038,.2,.006);f.box('satin',0x1b1e23,0,.024,.05,.03,.024,.17,.005);f.box('satin',0x16181c,0,-.03,-.012,.032,.12,.052,.01,-.2)
 for(let i=0;i<5;i++)f.box('matte',ink,0,.052,-.03+i*.011,.034,.026,.004);f.tube('satin',0x16181c,.005,[[0,.012,.02],[0,-.022,.034],[0,-.022,.07],[0,.012,.082]],false,16);f.box('metal',0x59606b,0,.075,.145,.005,.01,.008);f.box('metal',0x59606b,0,.075,-.035,.018,.01,.008)
 if(quiet){f.drum('satin',0x1d2026,0,.052,.255,.021,.2,'z');for(const z of [.17,.34])f.drum('metal',0x59606b,0,.052,z,.0225,.012,'z');f.drum('matte',ink,0,.052,.357,.009,.004,'z')}
 else f.drum('matte',ink,0,.052,.157,.009,.004,'z')
 f.done(g);const flash=blast(g,0,.052,quiet?.42:.26,quiet?.3:.6);return {g,flash}
}
export function smg(){
 const g=new T.Group(),f=forge()
 f.box('metal',0x343a42,0,.055,.07,.046,.07,.34,.012);f.box('satin',0x1b1e23,0,.02,.06,.04,.05,.26,.01);f.box('satin',0x16181c,0,-.045,-.012,.036,.13,.052,.012,-.2)
 f.drum('metal',0x3a4048,0,.055,.31,.017,.16,'z');f.drum('metal',0x59606b,0,.055,.385,.023,.05,'z');f.drum('matte',ink,0,.055,.412,.011,.004,'z');f.box('satin',0x22262c,0,.04,.235,.054,.056,.13,.016);for(let i=0;i<4;i++)f.box('matte',ink,0,.066,.19+i*.028,.056,.01,.01)
 f.tube('metal',0x23272d,.015,[[0,.0,.115],[0,-.09,.125],[0,-.17,.155]],false,14,8);f.box('metal',0x23272d,0,-.09,.127,.026,.17,.044,.008,-.12)
 f.box('satin',0x16181c,0,.045,-.17,.02,.024,.16,.006);f.box('matte',ink,0,.02,-.25,.034,.12,.022,.008);f.box('metal',0x59606b,0,.1,.0,.026,.03,.05,.006);f.box('metal',0x59606b,0,.1,.24,.008,.03,.012,.002);f.box('satin',0x1b1e23,0,.103,.1,.034,.036,.075,.01);f.box('glow',0xff3a2a,0,.106,.139,.006,.006,.002)
 f.done(g);return {g,flash:blast(g,0,.055,.5,.75)}
}
const bars=(s)=>[0,s*.12,PI/2-s*.18]

// Ride Out. Puffer, hood and ski mask, low over the bars with one arm out.
const rider=[[1,2,2,0,0,8,0,225,14,13,0,0,8,1],[0,0,3,0,0,8,0,18,60,30,0,0,8,2],[3,1,2,0,0,90,0,220,10,16,0,0,8,1]]
export function roadman(i=0){
 const bike=ebike([0xff7a1c,0xc9d2dc,0x3fae6a][i%3]),who=person(1,i%5,rider[i%3]);bike.lean.add(who.g);hooded(who,[0x272b34,0x1f232b,0x2f343e][i%3]);backlit(who.g,.62,.13)
 // What they came for: a black pouch on a strap, with a grenade peeking out.
 const f=forge(),bag=new T.Group();f.box('satin',0x23262d,0,-.3,0,.2,.17,.09,.035);f.box('satin',0x30343d,0,-.25,.045,.19,.085,.02,.012);f.box('metal',0xaab2bd,0,-.29,.06,.036,.022,.01,.004);for(let k=0;k<4;k++)f.box('matte',ink,-.045+k*.03,-.345,.047,.008,.045,.006)
 f.tube('cloth',0x3a3f49,.011,[[-.09,-.24,0],[-.05,-.06,0],[0,.02,0],[.05,-.06,0],[.09,-.24,0]],false,20);f.ball('satin',0x4c5a3a,.045,-.19,-.005,.06,.08,.06);f.drum('metal',0x8d95a1,.045,-.14,-.005,.013,.04);f.ring('chrome',0xd9dfe6,.072,-.14,-.005,.018,.003,'z',14);f.done(bag);who.held[1].add(bag)
 // Spray thrown up behind each wheel.
 const mist=print('mist',128,128,c=>{for(let k=0;k<70;k++){const a=abs(sin(k*12.9)*4e4)%1,b=abs(sin(k*78.2)*4e4)%1,r=2+9*(abs(sin(k*3.7)*4e4)%1);const x=8+a*112,y=128-b*b*118;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(235,240,250,'+.5*(1-b)+')');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,128,128)}})
 const spray=[-.92,.02].map((z,k)=>{const m=new T.Mesh(new T.PlaneGeometry(.55,.42),new T.MeshBasicMaterial({map:mist,color:0xffc890,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide}));m.position.set(0,.24,z);m.rotation.y=PI/2;bike.g.add(m);return m})
 function ride({distance=5,time=0,roll=0,speed=6,spin=0,grab=1,loot=true,steer=0}={}){
   const go=min(1,speed/6);bike.lean.rotation.z=roll;for(const t of bike.wheels)t.rotation.x=spin;bike.steer.rotation.y=steer
   who.hips(0,1.0+.012*sin(time*17)*go,-.32,.62+.1*go,-.12*grab,0)
   who.reach(0,-.29,1.05,.265,bars(-1),[-1,-.25,-.2])
   const hang=.07*sin(time*7+i)
   who.reach(1,lerp(.29,.66,grab),lerp(1.05,1.2+.05*sin(time*5+i),grab),lerp(.265,.22,grab),grab>.5?[.2,.5,-.3]:bars(1),[1,-.35,-.25])
   for(const k of [0,1])who.step(k,both[k]*.225,.475,-.13,.16,[both[k]*.42,.35,1])
   bag.visible=loot&&grab>.5;bag.quaternion.copy(who.held[1].quaternion).invert();bag.rotation.z+=.25+hang;bag.rotation.x-=.5*go
   who.done(distance,{turn:.12*grab,look:0,time,nod:-.18})
   for(const m of spray){m.visible=go>.3;m.material.opacity=.34*go;m.scale.set(1+.25*sin(time*31+m.position.z),.8+.3*abs(sin(time*23)),1)}
 }
 ride();return {...bike,who,ride}
}

// The Old Boys in the saloon: one at the wheel, one out of the rear window.
export function oldBoys(){
 const g=new T.Group(),driver=person(2,1),man=person(2,0),gun=smg();g.add(driver.g,man.g);man.held[0].add(gun.g)
 function pose({distance=5,time=0,aim=.5,raise=1,lift=0,kick=0,steer=0,flash=false,shots=0}={}){
   driver.hips(-.36,.58,.06,-.12,0,0)
   const a=steer*1.6;for(const k of [0,1]){const t=(k?-.35:PI+.35)+a;driver.reach(k,-.36-cos(t)*.155*-1,1.03+.155*sin(t)*.95+.06,.44,[-.3,0,both[k]*.35+PI/2*0],[both[k],-1,-.1])}
   for(const k of [0,1])driver.step(k,-.36+both[k]*.12,.36,.78,-.35,[both[k]*.3,1,.35])
   driver.done(distance,{turn:-.1+.1*sin(time*.7),time})
   // Seated on the sill, knees inside, twisted round towards whoever it is.
   const s=aim<0?-1:1,out=.25+.75*raise,yaw=clamp(aim*.8,-1.35,1.35)*raise
   man.hips(s*(.5+.13*out),.72+.12*out,-.42,.22*raise,yaw,-s*.62*out,'ZYX')
   for(const k of [0,1])man.step(k,s*.28+both[k]*.09,.4,-.12,-.2,[both[k]*.2,1,.4])
   const dx=sin(aim),dz=cos(aim),far=.56-.05*kick,x=s*lerp(.62,.98,raise),y=lerp(.92,1.24,raise)
   man.reach(0,x+dx*far*raise,y+lift*far*raise-.02,-.24+dz*far*raise,[-lift-.12*kick,aim,-.06],[-s*.2,-1,-.4]);
   man.reach(1,x+dx*(far+.2)*raise+cos(aim)*.02,y+lift*far*raise-.05,-.24+dz*(far+.2)*raise,[-lift,aim,.5],[.7,-1,-.2])
   gun.flash.visible=flash;gun.flash.material.rotation=shots*2.4;gun.flash.scale.setScalar(.6+.25*(shots%3))
   man.done(distance,{turn:clamp(aim-yaw,-.6,.6)*raise,look:lift,time,nod:.1})
 }
 for(const o of [driver,man])backlit(o.g,.4,.12)
 pose();return {g,driver,man,gun,pose}
}
export function scooterPair(){
 const m=scooter(),driver=person(2,2),man=person(2,0),gun=smg();m.lean.add(driver.g,man.g);man.held[0].add(gun.g)
 function pose({distance=5,time=0,aim=.4,raise=1,lift=0,kick=0,steer=0,flash=false,shots=0,brake=0}={}){
   m.steer.rotation.y=steer*.9
   driver.hips(0,.98,-.24,.18,0,0);for(const k of [0,1]){driver.reach(k,both[k]*.31,1.13,.37,bars(both[k]),[both[k],-.7,-.2]);driver.step(k,both[k]*(.13+(k?0:.16*brake)),.44-(k?0:.34*brake),.12,.05,[both[k]*.35,.6,1])}
   driver.done(distance,{turn:steer*.5,time})
   const yaw=clamp(aim*.75,-1.2,1.2)*raise;man.hips(0,1.02,-.62,.06,yaw,0);for(const k of [0,1])man.step(k,both[k]*.24,.42,-.3,.1,[both[k]*.7,.5,1])
   const dx=sin(aim),dz=cos(aim),x=clamp(aim*2,-1,1)*.24*raise,far=.5-.05*kick
   man.reach(0,x+dx*far*raise,lerp(1.15,1.4,raise)+lift*far*raise,-.42+dz*far*raise,[-lift-.12*kick,aim*raise,0],[-.6,-1,-.3])
   man.reach(1,x+dx*(far+.2)*raise+.1*(1-raise),lerp(1.15,1.37,raise)+lift*far*raise,-.42+dz*(far+.2)*raise+.2*(1-raise),[-lift,aim*raise,.5],[.7,-1,-.2])
   gun.flash.visible=flash;gun.flash.material.rotation=shots*2.4
   man.done(distance,{turn:clamp(aim-yaw,-.6,.6)*raise,look:lift,time})
 }
 for(const o of [driver,man])backlit(o.g,.4,.12)
 pose();return {...m,driver,man,gun,pose}
}

// The Cleaner. Hood up, masked, a long leather coat that swings as they walk.
export function cleaner(){
 const g=new T.Group(),who=person(1,1,stage([0,0,3,0,0,8,0,222,28,11,0,0,8,8])),gun=pistol(true);g.add(who.g);who.held[0].add(gun.g);hooded(who,0x20315c);for(const o of who.c.feet)dye(o,.03)
 const around=52,rows=12,pos=new Float32Array((around+1)*(rows+1)*3),ix=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=around;i++)if(i&&j){const k=j*(around+1)+i;ix.push(k-around-2,k,k-around-1,k,k-around-2,k-1)}
 const cloth=new T.BufferGeometry();cloth.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));cloth.setIndex(ix)
 const leather=reflecting(new T.MeshPhongMaterial({color:0x263a6b,shininess:66,specular:0x5b6472,side:T.DoubleSide}),.1,.55,.12,false,false,true),skirt=new T.Mesh(cloth,leather);skirt.frustumCulled=false;g.add(skirt)
 // The same wet leather from collar to hem.
 who.c.p.traverse(o=>{if(o.material?.shininess===66)o.material=leather})
 backlit(who.head,.4,.06)
 // Hem stitching and the belt's loose end ride on the same surface.
 function drape(phase,stride,time,yaw,wind){
   const swing=sin(phase)
   for(let j=0;j<=rows;j++){const d=j/rows,low=d*d
     for(let i=0;i<=around;i++){
       // Open down the front, more so near the hem and on a long step.
       const gap=.05+low*(.3+.35*stride),a=gap+(2*PI-2*gap)*i/around,x=sin(a),z=cos(a),rear=.5-.5*z
       const fold=sin(a*9+phase*.5)*.02*d+sin(a*17+1.7)*.009*d+sin(a*4-time*5)*.03*low*(.25+stride)
       const legs=.07*stride*low*(z>-.2?swing*sign(x)*max(0,z+.35):-.3*swing*x)
       const r=.225+.15*d+fold,q=.178+.2*d**.7+fold,k=(j*(around+1)+i)*3
       pos[k]=r*x+.035*sin(phase)*low*stride
       pos[k+1]=.965-.7*d+rear*low*stride*(.13+.035*sin(phase*2+a*2))+.012*sin(a*9)*low
       pos[k+2]=q*z+legs-rear*low*stride*(.3+.07*sin(phase*2+a*3+time*3))-.02*d
     }
   }
   cloth.attributes.position.needsUpdate=true;cloth.computeVertexNormals()
 }
 const sign=Math.sign
 function walk({distance=5,time=0,stride=0,speed=0,aim=0,kick=0,flash=false,lift=0}={}){
   const go=min(1,speed/2.2),phase=stride*2*PI/1.72,bob=sin(phase-.14)
   who.c.p.position.set(0,.875-.014*go,0);who.c.p.rotation.set(.05+.09*go*(1-aim),-.07*bob*go+.22*aim,0);gait(who.c,phase,go*.72,0,0,0,1,1.72)
   const p=who.c.p,lean=p.rotation.x,yaw=p.rotation.y,roll=p.rotation.z;who.hips(p.position.x,p.position.y,p.position.z,lean,yaw,roll)
   const s=bob*go
   // Pistol low by the thigh until there is a clear line, then one straight arm.
   who.reach(0,lerp(-.31,-.055,aim),lerp(.83+.02*abs(s),1.43+.5*lift-.02*kick,aim),lerp(.03+.2*s,.56-.05*kick,aim),[lerp(1.25,-lift-.16*kick,aim),0,lerp(-.1,0,aim)],[-.7,lerp(-.3,-1,aim),lerp(-1,-.2,aim)])
   who.reach(1,lerp(.31,.05,aim),lerp(.82,1.39+.5*lift,aim),lerp(.02-.24*s,.5-.05*kick,aim),[lerp(.35,-lift,aim),0,lerp(.1,.5,aim)],[.7,lerp(-.3,-1,aim),lerp(-1,-.2,aim)])
   drape(phase,go*(1-.3*aim),time,0,0);skirt.position.set(p.position.x,p.position.y-.875,p.position.z)
   gun.flash.visible=flash;who.done(distance,{turn:0,look:lift,motion:go*.7,phase,time,nod:.06})
 }
 shade(g,1.15,1.1);walk();return {g,who,gun,walk}
}

// Armed Response. Helmet, visor and a full-length ballistic shield.
export function officer(i=0){
 const g=new T.Group(),who=person(0,i?3:1,[0,0,0,0,0,8,0,0,0,8,0,0,8,5]),gun=smg();g.add(who.g);who.held[0].add(gun.g)
 const f=forge()
 // Visor, and pads on the knees and shins.
 f.grid('glass',0x9fb6cc,18,8,(u,t)=>{const a=(u-.5)*2.5;return [.152*sin(a),.09+.135*(1-t)+0*u,.172*cos(a)+.012+.02*t]},false);f.tube('satin',black,.007,Array.from({length:15},(_,k)=>{const a=(k/14-.5)*2.5;return [.156*sin(a),.225,.176*cos(a)+.012]}));f.done(who.head)
 for(const k of [0,1]){const p=forge();p.box('satin',0x141a24,0,-.02,.075,.125,.15,.05,.03);p.box('satin',0x222c3b,0,-.02,.104,.085,.09,.014,.01);p.box('satin',0x141a24,0,-.22,.07,.11,.2,.03,.02);p.done(who.c.knees[k])}
 const shield=new T.Group();g.add(shield);const s=forge(),W=.36,H=.74,bow=x=>.075-.075*(x/W)**2
 const edge=[];for(let k=0;k<48;k++){const a=k/48*2*PI,x=W*Math.sign(cos(a))*abs(cos(a))**.24,y=H*Math.sign(sin(a))*abs(sin(a))**.16;edge.push([x,y,bow(x)])}
 s.tube('satin',0x15181e,.017,edge,true,110,7);s.tube('metal',0x59616d,.006,edge.map(([x,y,z])=>[x*.955,y*.977,z+.006]),true,110,5)
 for(let k=0;k<edge.length;k+=4)s.ball('metal',0x9aa3ae,edge[k][0]*.955,edge[k][1]*.977,edge[k][2]+.012,.02,.02,.012,0,0,0,8)
 // Grips and padding on the inside.
 s.box('satin',0x15181e,-.02,.12,-.0,.09,.34,.05,.015);s.tube('satin',0x23272e,.016,[[-.02,.22,.0],[-.02,.2,-.075],[-.02,.04,-.075],[-.02,.02,.0]],false,24,8);s.box('satin',0x23272e,.13,.1,.02,.06,.2,.03,.01)
 s.box('metal',0x2a2f37,.2,.14,.075,.1,.05,.045,.012);for(const x of [-.025,.025])s.box('glow',0xeaf2ff,.2+x,.14,.099,.034,.026,.004,.004);s.done(shield)
 // The clear sheet: bowed, scuffed and starred by old rounds.
 const sheet=new T.PlaneGeometry(W*1.94,H*1.96,14,1),p=sheet.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,bow(p.getX(k)));sheet.computeVertexNormals()
 const scuffs=print('shield',512,1024,c=>{
   const q=c.createLinearGradient(0,0,512,1024);q.addColorStop(0,'rgba(200,222,242,.2)');q.addColorStop(.4,'rgba(130,156,182,.18)');q.addColorStop(.55,'rgba(214,230,246,.46)');q.addColorStop(1,'rgba(100,122,146,.36)');c.fillStyle=q;c.beginPath();c.roundRect(4,4,504,1016,46);c.fill()
   for(let k=0;k<150;k++){const r=t=>abs(sin(k*t)*4e4)%1;c.strokeStyle='rgba(255,255,255,'+(.08+.24*r(3.3))+')';c.lineWidth=.6+r(5.1)*1.6;const x=r(1.7)*512,y=r(2.9)*1024,a=r(4.3)*3-.6,l=20+r(6.1)*120;c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(a)*l,y+sin(a)*l);c.stroke()}
   for(const [x,y,r] of [[126,250,26],[372,366,34],[210,770,30],[404,842,22]]){c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.6;for(let k=0;k<13;k++){const a=k*.483+x,l=r*(.6+.8*(abs(sin(k*7.7+y))));c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(a)*l,y+sin(a)*l);c.stroke()}for(const m of [.3,.62]){c.beginPath();c.arc(x,y,r*m,0,7);c.stroke()}c.fillStyle='rgba(20,24,30,.8)';c.beginPath();c.arc(x,y,4.5,0,7);c.fill()}
   c.fillStyle='rgba(14,26,58,.94)';c.fillRect(26,500,460,122);c.fillStyle='#f2f5fa';c.fillRect(26,492,460,7);c.fillRect(26,623,460,7);words(c,'POLICE',256,564,104,'#f6f9ff',410)
   for(let k=0;k<23;k++)for(let j=0;j<2;j++){c.fillStyle=(k+j)%2?'#f2d21c':'#1c49b8';c.fillRect(26+k*20,640+j*18,20,18)}
 })
 const clear=new T.Mesh(sheet,reflecting(new T.MeshPhongMaterial({map:scuffs,transparent:true,side:T.DoubleSide,depthWrite:false,shininess:120,specular:0xc8d6e6}),.08,.75,.06));clear.renderOrder=3;shield.add(clear)
 const spark=blast(g,0,1,.5,.5,0xffd58a);spark.visible=false
 function march({distance=5,time=0,stride=0,speed=0,hit=9}={}){
   const go=min(1,speed/1.5),phase=stride*2*PI/1.25+i*2.2,jolt=max(0,1-hit*9)
   who.c.p.position.set(0,.8,-.04);who.c.p.rotation.set(.2,.14,0);gait(who.c,phase,go*.55,0,.34,0,1,1.25)
   const p=who.c.p;who.hips(p.position.x,p.position.y,p.position.z,p.rotation.x,p.rotation.y,p.rotation.z)
   shield.position.set(.03,.86+.012*sin(phase*2)*go,.34-.035*jolt);shield.rotation.set(-.05-.05*jolt,.02,.012*sin(phase)*go)
   who.reach(1,.02,.98+.012*sin(phase*2)*go,.265-.035*jolt,[0,0,0],[.9,-.8,-.2])
   who.reach(0,-.2,1.33,.27-.02*jolt,[-.02,.05,0],[-1,-.7,-.2])
   gun.flash.visible=false
   // A round that lands on the shield leaves a flash where it struck.
   spark.visible=hit<.09;if(spark.visible){const r=abs(sin(floor(time*9)*91.7))%1;spark.position.set((r-.5)*.5,.6+.8*(abs(sin(floor(time*9)*37.1))%1),.46);spark.material.rotation=r*6;spark.scale.setScalar(.35+.4*r)}
   who.done(distance,{turn:-.1,time,motion:go*.5,phase,nod:.05})
 }
 const floor=Math.floor
 backlit(who.g,.38,.1);shade(g,1.15,1.2);march();return {g,who,shield,march}
}
