// Light, smoke and glitches for the killstreaks: drifting smoke and sparks, sound
// you can see, glowing outlines, hologram decoys, the bounty's halo and money,
// the safe zone and the blackout. Nothing joins the scene until it is needed.
import * as T from 'three'
import {character} from './cast.js'
import {gait} from './motion.js'
import {print,words,card,flare} from './job-kit.js'
const {sin,cos,PI,abs,max,min,floor,random}=Math
const add={transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending,side:T.DoubleSide}

// One draw for every wisp of smoke, one for every spark.
export function particles(root,most,sparks){
 const list=[],g=new T.BufferGeometry(),pos=new Float32Array(most*3),tint=new Float32Array(most*4),shape=new Float32Array(most*2)
 for(const [name,a,n] of [['position',pos,3],['tint',tint,4],['shape',shape,2]])g.setAttribute(name,new T.BufferAttribute(a,n).setUsage(T.DynamicDrawUsage))
 const map=print(sparks?'spark':'smoke',128,128,c=>{
   if(sparks){const q=c.createRadialGradient(64,64,0,64,64,60);q.addColorStop(0,'#fff');q.addColorStop(.18,'#fff');q.addColorStop(.35,'#ffffff60');q.addColorStop(1,'#fff0');c.fillStyle=q;c.fillRect(0,0,128,128);return}
   for(let i=0;i<34;i++){const a=i*2.4,r=34*Math.sqrt(i/34),x=64+r*cos(a),y=64+r*sin(a),s=14+15*abs(sin(i*7.3)),q=c.createRadialGradient(x,y,0,x,y,s);q.addColorStop(0,'rgba(255,255,255,.2)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(0,0,128,128)}
 })
 const m=new T.Points(g,new T.ShaderMaterial({uniforms:{map:{value:map},high:{value:600}},transparent:true,depthWrite:false,blending:sparks?T.AdditiveBlending:T.NormalBlending,
   vertexShader:'attribute vec4 tint;attribute vec2 shape;varying vec4 c;varying vec2 way;uniform float high;void main(){vec4 p=modelViewMatrix*vec4(position,1.);c=tint;c.a*=smoothstep(.25,1.2,-p.z);way=vec2(cos(shape.y),sin(shape.y));gl_Position=projectionMatrix*p;gl_PointSize=min(900.,shape.x*high*projectionMatrix[1][1]*.5/max(.1,-p.z));}',
   fragmentShader:'varying vec4 c;varying vec2 way;uniform sampler2D map;void main(){vec2 q=gl_PointCoord-.5;q=vec2(q.x*way.x-q.y*way.y,q.x*way.y+q.y*way.x)+.5;vec4 t=texture2D(map,q);gl_FragColor=vec4(c.rgb,c.a*t.a);if(gl_FragColor.a<.004)discard;}'}))
 const size=new T.Vector2();m.frustumCulled=false;m.renderOrder=sparks?6:5;m.visible=false
 m.onBeforeRender=r=>{m.material.uniforms.high.value=r.getRenderTarget()?.height||r.getDrawingBufferSize(size).y}
 const hue=new T.Color();let last=null
 function emit(p){if(list.length>=most)list.shift();list.push({x:p.x,y:p.y,z:p.z,vx:p.vx||0,vy:p.vy||0,vz:p.vz||0,size:p.size||.3,grow:p.grow||0,life:p.life||1,age:0,drop:p.drop||0,drag:p.drag||0,alpha:p.alpha??.5,colour:p.colour??0xffffff,turn:random()*6.3,spin:p.spin??(random()-.5),floor:p.floor??-99})}
 function update(now){
   const dt=last===null?0:max(0,min(.05,now-last));last=now
   for(let i=list.length-1;i>=0;i--){const p=list[i];p.age+=dt;if(p.age>=p.life){list.splice(i,1);continue}
     const slow=Math.exp(-p.drag*dt);p.vx*=slow;p.vz*=slow;p.vy=p.vy*slow-p.drop*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.turn+=p.spin*dt
     if(p.y<p.floor+.03&&p.vy<0){p.y=p.floor+.03;p.vy*=-.35;p.vx*=.6;p.vz*=.6}}
   m.visible=!!list.length;if(!list.length)return
   if(!m.parent)root.add(m)
   list.forEach((p,i)=>{const t=p.age/p.life;pos[i*3]=p.x;pos[i*3+1]=p.y;pos[i*3+2]=p.z;hue.setHex(p.colour);tint[i*4]=hue.r;tint[i*4+1]=hue.g;tint[i*4+2]=hue.b;tint[i*4+3]=p.alpha*(sparks?1-t*t:min(1,t*7)*(1-t)**1.2);shape[i*2]=p.size+p.grow*t;shape[i*2+1]=p.turn})
   for(const k of ['position','tint','shape'])g.attributes[k].needsUpdate=true
   g.setDrawRange(0,list.length)
 }
 return {emit,update,clear(){list.length=0;last=null;m.visible=false}}
}

// A bright leading edge, with echoes dying away behind it.
const ringMap=()=>print('shock',512,512,c=>{
 for(const [r,a,w] of [[.95,1,7],[.86,.5,5],[.76,.3,4],[.64,.17,4],[.5,.09,3]]){c.strokeStyle='rgba(255,255,255,'+a+')';c.lineWidth=w;c.shadowColor='#fff';c.shadowBlur=16;c.beginPath();c.arc(256,256,256*r-4,0,7);c.stroke()}
 c.shadowBlur=0;const q=c.createRadialGradient(256,256,110,256,256,244);q.addColorStop(0,'#fff0');q.addColorStop(.85,'#ffffff2c');q.addColorStop(1,'#ffffff00');c.fillStyle=q;c.fillRect(0,0,512,512)
})
export function shocks(root){
 const flat=[],upright=[];let f=0,u=0
 const get=(list,i,make)=>{while(list.length<=i){const m=make();root.add(m);list.push(m)}list[i].visible=true;return list[i]}
 const sheet=lay=>()=>{const g=new T.PlaneGeometry(2,2);if(lay)g.rotateX(-PI/2);const m=new T.Mesh(g,new T.MeshBasicMaterial({map:ringMap(),...add}));m.renderOrder=4;return m}
 // Along the ground.
 function ground(b,t,reach,colour,strength=1){
   if(t<0||t>=1)return
   const m=get(flat,f++,sheet(true)),k=1-(1-t)**1.6;m.position.set(b.x,(b.y||0)+.07,b.z);m.scale.setScalar(.8+(reach-.8)*k);m.material.color.setHex(colour);m.material.opacity=strength*(1-t)**1.2
 }
 // Out of the front of a speaker, standing up. way is 1 for the front, -1 for the back.
 function front(b,t,far,colour,high,off,way=1,wide=1){
   if(t<0||t>=1)return
   const m=get(upright,u++,sheet(false)),k=1-(1-t)**1.5,z=way*(off+far*k),s=sin(b.heading),c=cos(b.heading)
   m.position.set(b.x+s*z,(b.y||0)+high,b.z+c*z);m.rotation.y=b.heading;m.scale.setScalar(wide*(.42+far*.42*k));m.material.color.setHex(colour);m.material.opacity=.95*min(1,t*9)*(1-t)**1.1
 }
 return {begin(){f=u=0},ground,front,end(){for(let i=f;i<flat.length;i++)flat[i].visible=false;for(let i=u;i<upright.length;i++)upright[i].visible=false}}
}

// Light with no body: bright at the edges, with fine lines running through it. The
// brightest layer wins, so overlapping parts never burn out.
function ghostly(colour,through){
 return new T.ShaderMaterial({uniforms:{colour:{value:new T.Color(colour)},time:{value:0},power:{value:1},glitch:{value:0}},transparent:true,depthWrite:false,depthTest:!through,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,
   vertexShader:`varying vec3 n,e;varying float high,torn;uniform float time,glitch;float chance(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
   void main(){vec4 w=modelMatrix*vec4(position,1.);high=w.y;float beat=floor(time*9.),band=floor(w.y*13.);torn=glitch*step(.84,chance(vec2(band,beat)))*step(.45,chance(vec2(beat,4.)));w.x+=torn*(chance(vec2(beat,band+7.))-.5)*.62;vec4 v=viewMatrix*w;e=-v.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*v;}`,
   fragmentShader:`varying vec3 n,e;varying float high,torn;uniform vec3 colour;uniform float time,power,glitch;
   void main(){float rim=pow(1.-abs(dot(normalize(n),normalize(e))),1.5),line=.72+.28*sin(high*mix(170.,125.,glitch)-time*7.),roll=smoothstep(.93,1.,sin(high*2.3-time*2.6));
     vec3 c=colour*(.2+1.25*rim+roll*.35+torn*.5)*line;c+=vec3(.5)*pow(rim,4.)*line;gl_FragColor=vec4(c*power,1.);}`})
}
// The person's own shape, so a crouch looks like a crouch.
export function outlines(root){
 const pool=[],coats=new Map();let used=0
 const v=new T.Vector3()
 function show({a,colour},time){
   if(!coats.has(colour))coats.set(colour,ghostly(colour,true))
   const coat=coats.get(colour);coat.uniforms.time.value=time%100
   a.char.a.traverseVisible(o=>{
     if(!o.isMesh||o.material.transparent||o.isInstancedMesh)return
     o.geometry.boundingSphere||o.geometry.computeBoundingSphere()
     if(o.geometry.boundingSphere.radius*v.setFromMatrixScale(o.matrixWorld).x<.045)return
     while(pool.length<=used){const m=new T.Mesh(o.geometry,coat);m.matrixAutoUpdate=false;m.frustumCulled=false;m.renderOrder=60;root.add(m);pool.push(m)}
     const m=pool[used++];m.visible=true;m.geometry=o.geometry;m.material=coat;m.matrix.copy(o.matrixWorld);m.matrixWorldNeedsUpdate=true
   })
 }
 return {begin(){used=0},show,end(){for(let i=used;i<pool.length;i++)pool[i].visible=false}}
}
// Decoys that a hacked crew see in the street. Plainly made of light.
export function holograms(root,glint){
 const made=[],coat=ghostly(0x39ffa0,false),count=3,unseen=new T.MeshBasicMaterial({visible:false})
 coat.uniforms.glitch.value=1
 function build(i){
   const c=character([1,8,0][i],[2,1,0][i]),g=new T.Group();g.add(c.a);for(const o of [c.shade,...c.contact,c.smudge,c.loose])o.visible=false
   c.a.traverse(o=>{if(o.isMesh&&o.material.transparent)o.material=unseen;else if(o.isMesh){o.material=coat;o.renderOrder=7;o.castShadow=false}})
   const foot=card(g,print('scan',256,256,k=>{k.strokeStyle='#fff';for(const [r,w,a] of [[118,5,1],[96,2,.7],[60,2,.5]]){k.globalAlpha=a;k.lineWidth=w;k.setLineDash(r===96?[14,10]:[]);k.beginPath();k.arc(128,128,r,0,7);k.stroke()}k.globalAlpha=1;const q=k.createRadialGradient(128,128,0,128,128,118);q.addColorStop(0,'#ffffff70');q.addColorStop(1,'#ffffff08');k.fillStyle=q;k.beginPath();k.arc(128,128,118,0,7);k.fill()}),0,.04,0,1.5,1.5,{rx:-PI/2,finish:new T.MeshBasicMaterial({map:print('scan'),color:0x39ffa0,opacity:.75,...add})})
   // The projector's beam, rising out of the ring.
   const tall=2.15,beam=new T.Mesh(new T.CylinderGeometry(.62,.7,tall,40,1,true).translate(0,tall/2+.05,0),new T.MeshBasicMaterial({map:print('beam',8,256,k=>{for(let y=0;y<256;y++){const a=(y/255)**1.7*(y%8<3?.95:.5);k.fillStyle='rgba(255,255,255,'+a+')';k.fillRect(0,y,8,1)}}),color:0x39ffa0,opacity:.2,...add}));beam.renderOrder=6;g.add(beam)
   return {g,c,foot,beam,phase:i*2,x:null,z:null,h:0}
 }
 function prepare(){if(made.length<count)made.push(build(made.length));return made.length<count}
 function update(now,dt,fakes,me,age,length){
   const near=fakes.map((f,i)=>({f,i,d:Math.hypot(f.x-me.x,f.z-me.z)})).filter(o=>o.d>2.2&&o.d<26).sort((a,b)=>a.d-b.d).slice(0,count)
   coat.uniforms.time.value=now%100;coat.uniforms.power.value=.92*min(1,age/.5)*min(1,max(0,(length-age)/.5))*(sin(now*23)*sin(now*7.1)>.86?.35:1)
   // Each figure stays with its own dot for as long as that dot is close.
   const given=Array.from({length:count},(_,i)=>{const k=near.findIndex(o=>made[i]?.of===o.f);return k<0?null:near.splice(k,1)[0]})
   for(let i=0;i<count;i++)given[i]??=near.shift()||null
   for(let i=0;i<count;i++){
     const o=given[i];if(o&&!made[i])made[i]=build(i);const m=made[i];if(!m)continue
     m.g.visible=!!o;if(!o)continue
     if(!m.g.parent)root.add(m.g)
     const {f,d}=o,go=m.of===f&&m.x!==null?Math.hypot(f.x-m.x,f.z-m.z):0;if(go>.002)m.h=Math.atan2(f.x-m.x,f.z-m.z);m.of=f;m.x=f.x;m.z=f.z
     const pace=dt>0?min(1,go/dt/4):0;m.phase+=go*2*PI/1.8;m.motion=(m.motion||0)+(pace-(m.motion||0))*.15
     m.g.position.set(f.x,f.y??me.y??0,f.z);const turn=m.h-m.c.a.rotation.y;m.c.a.rotation.y+=Math.atan2(sin(turn),cos(turn))*.15
     const p=m.c.p;p.position.set(0,.866,0);p.rotation.set(.08+.12*m.motion,-.24-.17*sin(m.phase)*m.motion,0);gait(m.c,m.phase,m.motion,m.motion*.6,0,0,1,1.8)
     m.c.lod(max(3,d),0,m.motion,m.phase,.4*(1-m.motion),0,0,0,0,m.motion*.6,now);if(d<22)m.c.dress()
     m.foot.rotation.z=now*.8;m.beam.material.opacity=.2*coat.uniforms.power.value*(.85+.15*sin(now*31+i));if(glint&&random()<dt*16)glint({x:f.x+(random()-.5)*1.1,y:(f.y??me.y??0)+random()*1.4,z:f.z+(random()-.5)*1.1,vy:.5+random()*.6,size:.035,life:1,alpha:.8,colour:0x6bffb8});m.foot.material.opacity=.7*coat.uniforms.power.value
   }
 }
 return {prepare,update,show(at){for(const m of made){root.add(m.g);m.g.visible=true;m.g.position.copy(at)}},hide(){for(const m of made)if(m)m.g.visible=false}}
}

// A bright double halo, a shaft of light, a £ on the ground and money in the air.
const note=()=>print('note',256,128,c=>{
 const q=c.createLinearGradient(0,0,256,128);q.addColorStop(0,'#e9b7c4');q.addColorStop(.5,'#f4dccb');q.addColorStop(1,'#d98f9d');c.fillStyle=q;c.fillRect(0,0,256,128);c.strokeStyle='#8e2f45';c.lineWidth=5;c.strokeRect(6,6,244,116);c.lineWidth=1
 for(let i=0;i<16;i++){c.beginPath();c.ellipse(170,64,8+i*3.4,6+i*3,i*.2,0,7);c.stroke()}words(c,'£50',62,42,46,'#7a1f38',96);words(c,'GANGS OF LONDON',72,96,15,'#7a1f38',116);c.fillStyle='#7a1f38';c.beginPath();c.arc(170,54,16,0,7);c.fill();c.fillRect(148,70,44,30);c.fillStyle='#c9d2dc';c.fillRect(112,8,7,112)
})
export function money(root){
 const most=70,geo=new T.PlaneGeometry(.2,.1,4,1),p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.018*sin(p.getX(i)*26));geo.computeVertexNormals()
 let m=null,n=0;const o=new T.Object3D()
 return {begin(){n=0},
   put(x,y,z,a,b,c,s=1){if(n>=most)return;if(!m){m=new T.InstancedMesh(geo,new T.MeshBasicMaterial({map:note(),side:T.DoubleSide,color:0xd8d2cc}),most);m.frustumCulled=false;root.add(m)}o.position.set(x,y,z);o.rotation.set(a,b,c);o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(n++,o.matrix)},
   end(){if(m){m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true}}}
}
export function halo(){
 const g=new T.Group(),top=new T.Group(),gold=0xffc93a;g.add(top)
 const glow=(k=1)=>new T.MeshBasicMaterial({color:new T.Color(gold).multiplyScalar(k),toneMapped:false})
 const ring=new T.Mesh(new T.TorusGeometry(.31,.038,12,56).rotateX(PI/2),glow(1.7)),inner=new T.Mesh(new T.TorusGeometry(.235,.006,8,48).rotateX(PI/2),glow(1.2)),outer=new T.Mesh(new T.TorusGeometry(.41,.007,8,56).rotateX(PI/2),glow(1.1));top.add(ring,inner,outer)
 const ticks=new T.InstancedMesh(new T.BoxGeometry(.012,.012,.07),glow(1.4),16),o=new T.Object3D();for(let i=0;i<16;i++){const a=i*PI/8;o.position.set(.37*sin(a),0,.37*cos(a));o.rotation.y=a;o.updateMatrix();ticks.setMatrixAt(i,o.matrix)}ticks.frustumCulled=false;top.add(ticks)
 // A fat gold coin turning above it, readable from the far end of the street.
 const face=print('coin',256,256,c=>{const q=c.createRadialGradient(100,90,10,128,128,128);q.addColorStop(0,'#fff0b0');q.addColorStop(.55,'#f2b52c');q.addColorStop(1,'#a86a10');c.fillStyle=q;c.fillRect(0,0,256,256);c.strokeStyle='#8a5208';c.lineWidth=7;c.beginPath();c.arc(128,128,104,0,7);c.stroke();c.setLineDash([3,9]);c.lineWidth=10;c.beginPath();c.arc(128,128,117,0,7);c.stroke();c.setLineDash([]);c.font='900 170px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#8a5208';c.fillText('£',132,138);c.fillStyle='#fff3bd';c.fillText('£',128,133)})
 const coin=new T.Mesh(new T.CylinderGeometry(.17,.17,.035,40).rotateX(PI/2),new T.MeshBasicMaterial({color:0xc98a1c}));for(const s of [1,-1]){const m=new T.Mesh(new T.CircleGeometry(.165,40),new T.MeshBasicMaterial({map:face}));m.position.z=.0185*s;m.rotation.y=s>0?0:PI;coin.add(m)}coin.position.y=.34;g.add(coin)
 const bloom=flare(top,0xffb42e,1.7);bloom.material.opacity=.5
 const shaftMap=print('shaft',64,256,c=>{const q=c.createLinearGradient(0,0,0,256);q.addColorStop(0,'#fff0');q.addColorStop(.25,'#ffffff50');q.addColorStop(1,'#ffffffa0');c.fillStyle=q;c.fillRect(0,0,64,256);})
 // Only the far wall of the shaft is drawn, so it never washes over the person.
 const shafts=[.6,.42].map(r=>{const s=new T.Mesh(new T.CylinderGeometry(r*.8,r,3.4,36,1,true).translate(0,1.7,0),new T.MeshBasicMaterial({map:shaftMap,color:0xffb42e,opacity:.2,...add,side:T.BackSide}));g.add(s);return s})
 const mark=card(g,print('pound',512,512,c=>{c.translate(256,256);c.strokeStyle='#fff';c.fillStyle='#fff';c.shadowColor='#fff';c.shadowBlur=12;for(const [r,w] of [[240,9],[222,3],[150,3]]){c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,7);c.stroke()}for(let i=0;i<32;i++){c.rotate(PI/16);c.fillRect(-3,-214,6,i%2?22:44)}for(let i=0;i<4;i++){c.rotate(PI/2);c.beginPath();c.moveTo(-20,-250);c.lineTo(20,-250);c.lineTo(0,-206);c.fill()}c.font='900 210px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('£',0,12)}),0,.05,0,1.9,1.9,{rx:-PI/2,finish:new T.MeshBasicMaterial({map:print('pound'),color:0xffb42e,opacity:.85,...add})})
 return {g,top,inner,outer,ticks,bloom,shafts,mark,coin}
}
// Painted light on the ground where the crew can heal.
export function zone(reach){
 const map=print('zone',512,512,c=>{c.translate(256,256);const q=c.createRadialGradient(0,0,120,0,0,250);q.addColorStop(0,'#fff0');q.addColorStop(1,'#ffffff50');c.fillStyle=q;c.beginPath();c.arc(0,0,250,0,7);c.fill();c.strokeStyle='#fff';c.shadowColor='#fff';c.shadowBlur=10;c.lineWidth=7;c.beginPath();c.arc(0,0,244,0,7);c.stroke();c.lineWidth=3;c.setLineDash([26,16]);c.beginPath();c.arc(0,0,226,0,7);c.stroke();c.fillStyle='#fff';for(let i=0;i<8;i++){c.rotate(PI/4);c.fillRect(-4,-212,8,30);c.fillRect(-15,-201,30,8)}})
 const m=new T.Mesh(new T.PlaneGeometry(reach*2.04,reach*2.04).rotateX(-PI/2),new T.MeshBasicMaterial({map,color:0x3df0c4,opacity:.6,...add}));m.renderOrder=3;return m
}
// Lights Out. A sheet over the finished picture, so signs, lamps and sky all go
// down together. Whoever it was called on keeps a small pool of torchlight.
export function blackout(){
 const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,
   uniforms:{amount:{value:0},tint:{value:new T.Color()},torch:{value:0},aspect:{value:1.7}},
   vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:'varying vec2 p;uniform float amount,torch,aspect;uniform vec3 tint;void main(){vec2 q=p*vec2(aspect,1.);float r=length(q),edge=1.-.42*smoothstep(.75,1.9,r),hot=(1.-smoothstep(.1,.74,r))*(.9+.1*sin(r*34.));vec3 low=mix(tint*edge,vec3(1.,.97,.88),torch*hot);gl_FragColor=vec4(mix(vec3(1.),low,amount),1.);}'}))
 m.frustumCulled=false;m.renderOrder=50;m.visible=false;return m
}
