import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {asphalt,scan} from './materials.js'

// The car paint and glass sample a panoramic strip of lit architectural detail.
// Flat reflections on the carriageway use a second, mirrored view of the city.
function panorama(){
 const c=document.createElement('canvas')
 c.width=1024;c.height=512
 const g=c.getContext('2d'),sky=g.createLinearGradient(0,0,0,512)
 for(const [v,col] of [[0,'#6289cc'],[.38,'#c9d8ed'],[.55,'#384458'],[1,'#101323']])sky.addColorStop(v,col)
 g.fillStyle=sky;g.fillRect(0,0,1024,512)
 for(let i=0;i<32;i++){
   const x=i*32,y=120+Math.cos(32*i)*41
   g.fillStyle=i%2?'#233147':'#101629'
   g.fillRect(x,y,32,270-y)
   for(let j=0;j<5;j++)for(let k=0;y+k*9<240;k++){
     if((k*7+j+i)%5>2)continue
     g.fillStyle=(i+j+k)%4?'#c2d9fb':'#ffe1a3'
     g.fillRect(x+j*6,y+5+k*9,4,6)
   }
   g.fillStyle=['#ffca7b','#fa4c64','#86faff','#fffdf0'][i%4]
   g.fillRect(x+2,220+i%3*6,27,13);g.fillRect(x+20,y,3,108)
 }
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.mapping=T.EquirectangularReflectionMapping
 return map
}

const tarmac={
 uniforms:{...Reflector.ReflectorShader.uniforms,road:{value:null},relief:{value:null},rain:{value:1},clock:{value:0},
   car:{value:new T.Vector4()},braking:{value:0},fog:{value:new T.Color()}},
 vertexShader:`
 uniform mat4 textureMatrix;
 varying vec4 reflected;
 varying vec3 world;
 void main(){
   reflected=textureMatrix*vec4(position,1.);
   world=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 uniform sampler2D tDiffuse,road,relief;
 uniform vec3 fog;
 uniform float rain,clock,braking;
 uniform vec4 car;
 varying vec4 reflected;
 varying vec3 world;
 void main(){
   vec2 p=world.xz;
   // Leave the river open below street level except for its two decks.
   if(p.x>214.5 && abs(p.y-450.)<35.5 && abs(p.x-400.)>14.5 && abs(p.x-600.)>14.5)discard;
   vec3 view=cameraPosition-world;
   float dist=length(view);
   vec2 uv=p*.185;
   vec3 grit=texture2D(road,uv).rgb;
   vec2 n=texture2D(relief,uv).rg-.5;
   float pool=smoothstep(.18,.55,texture2D(road,uv*.16).g*1.7+grit.r*.15);
   float wet=mix(.15,.62,rain)+pool*.26;
   float fres=pow(1.-max(view.y/dist,0.),2.);
   vec2 ray=reflected.xy/reflected.w;
   vec2 offset=n*vec2(.071,.16)*mix(1.2,.34,pool)*min(1.,10./dist);
   offset.y+=.0007*sin(p.x*16.+p.y*28.+clock*4.)*rain;
   ray+=offset;
   float dy=.007*(1.-pool*.68);
   vec3 image=texture2D(tDiffuse,ray).rgb*.42;
   image+=(texture2D(tDiffuse,ray+vec2(.0008,dy)).rgb+texture2D(tDiffuse,ray-vec2(.0008,dy)).rgb)*.29;
   vec3 col=grit*vec3(.105,.137,.202)+vec3(.005,.008,.015);
   col+=min(image,vec3(2.8))*(.10+.65*fres)*wet;
   // Pools of light at the spacing and colour of the underpass luminaires.
   vec2 arch=abs(p-vec2(400.,350.));
   if(arch.x<14.5 && arch.y<42.){
     float fade=1.-smoothstep(37.,42.,arch.y);
     float falloff=mod(arch.y+3.,6.)-3.;
     vec2 lamps=arch.x-vec2(8.25,2.75);
     vec2 light=exp(-.13*lamps*lamps-.23*falloff*falloff);
     col+=fade*(grit.r+.14)*(vec3(.43,.19,.036)*light.x+vec3(.12,.22,.31)*light.y);
   }
   // Twin headlight beams and brake spill move with the chassis.
   vec2 rel=p-car.xy;
   vec2 local=vec2(dot(rel,vec2(-car.w,car.z)),dot(rel,car.zw));
   float longBeam=local.y;
   float spread=.82+max(0.,longBeam)*.16;
   float beam=exp(-pow(abs(abs(local.x)-.74)/spread,2.))*smoothstep(.8,2.8,longBeam)*(1.-smoothstep(4.,22.,longBeam));
   col+=vec3(.39,.56,.79)*beam*(grit.r+.08);
   col+=vec3(.74,.009,.012)*exp(-dot(vec2(local.x*.75,(longBeam+2.55)*.61),vec2(local.x*.75,(longBeam+2.55)*.61)))*(.21+braking*.54);
   gl_FragColor=vec4(mix(col,fog,smoothstep(48.,226.,dist)),1.);
   #include <colorspace_fragment>
 }`
}
function skyDome(scene){
 const sky=new T.Mesh(new T.SphereGeometry(385,30,18),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms:{clock:{value:0}},
   vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`
    varying vec3 dir;
    uniform float clock;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 p){
      vec2 q=floor(p),h=fract(p);h=h*h*(3.-2.*h);
      return mix(mix(hash(q),hash(q+vec2(1.,0.)),h.x),mix(hash(q+vec2(0.,1.)),hash(q+1.),h.x),h.y);
    }
    void main(){
      vec3 d=normalize(dir);
      vec2 u=d.xz/(max(.01,d.y)+.12)*1.8+clock*.01;
      float b=noise(u)*.48+noise(u*2.)*.28+noise(u*4.)*.15+noise(u*9.)*.09;
      vec3 c=mix(vec3(.17,.20,.31),vec3(.012,.023,.065),smoothstep(.0,.68,d.y));
      // Moonlight dims behind the same cloud layer that drifts over the river.
      float r=length(d-normalize(vec3(.24,.31,-1.)));
      float halo=.22*exp(-r*11.)+.46*exp(-r*51.);
      float disc=1.-smoothstep(.022,.025,r);
      c+=vec3(.67,.83,1.)*(halo+disc*1.64)*(1.-smoothstep(.44,.81,b));
      c=mix(c,vec3(.015,.026,.067),smoothstep(.29,.7,b));
      c+=vec3(.22,.118,.106)*pow(max(0.,dot(normalize(vec3(-.34,.21,-1.)),d)),4.)*(1.-b);
      gl_FragColor=vec4(mix(vec3(.092,.115,.19),c,smoothstep(.012,.16,d.y)),1.);
      #include <colorspace_fragment>
    }`
 }))
 sky.renderOrder=-100;scene.add(sky);return sky
}

const screenVarying='varying vec2 vUv;'
const screenVertex=screenVarying+'void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}'
function grade(renderer,hdr){
 const target=new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType})
 const glow=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const camera=new T.OrthographicCamera(),post=new T.Scene(),geometry=new T.PlaneGeometry(2,2)
 const blur=new T.ShaderMaterial({
   vertexShader:screenVertex,uniforms:{map:{value:target.texture},texel:{value:new T.Vector2()}},
   fragmentShader:screenVarying+`
    uniform sampler2D map;uniform vec2 texel;
    void main(){
      vec3 c=vec3(0.);
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec3 s=texture2D(map,vUv+vec2(float(i),float(j))*texel*1.6).rgb;
        c+=min(vec3(3.),s)*smoothstep(.28,1.2,max(max(s.r,s.g),s.b));
      }
      gl_FragColor=vec4(c/9.,1.);
    }`
 })
 const finish=new T.ShaderMaterial({
   vertexShader:screenVertex,
   uniforms:{map:{value:target.texture},blur:{value:glow.texture},texel:blur.uniforms.texel,rain:{value:1},clock:{value:0},velocity:{value:0}},
   fragmentShader:screenVarying+`
    uniform sampler2D map,blur;
    uniform vec2 texel;
    uniform float rain,clock,velocity;
    float hash(vec2 p){return fract(sin(dot(p,vec2(17.1,101.7)))*43758.545);}
    void main(){
      vec2 uv=vUv,delta=uv-.5;
      float r2=dot(delta,delta);
      vec2 smear=delta*r2*velocity*.049;
      vec3 scene=texture2D(map,uv).rgb;
      scene=mix(scene,(texture2D(map,uv-smear).rgb+texture2D(map,uv-smear*.5).rgb)*.5,min(1.,r2*1.8)*velocity);
      vec3 soft=texture2D(blur,uv).rgb*.4;
      for(int i=0;i<8;i++){
        float a=float(i)*.785398;
        vec2 stepv=vec2(cos(a),sin(a))*texel;
        soft+=texture2D(blur,uv+stepv*4.).rgb*.082+texture2D(blur,uv+stepv*12.).rgb*.043;
      }
      vec3 col=scene+soft*.33;
      // Gentle highlight roll-off keeps the colour in the neon.
      col=col*(1.+col*.19)/(1.+col*.66);
      col*=1.045-.84*r2;
      col+=vec3(.002,.004,.01);
      vec2 streak=vec2(uv.x*280.+uv.y*9.,uv.y*5.);
      float seed=hash(vec2(floor(streak.x),8.));
      float line=smoothstep(.96,1.,fract(streak.y+seed*7.+clock*(1.5+seed)));
      col+=vec3(.065,.08,.10)*rain*line*step(.71,seed)*(1.-smoothstep(.04,.27,abs(fract(streak.x)-.5)));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
 })
 const plane=new T.Mesh(geometry,blur);plane.frustumCulled=false;post.add(plane)
 return {
   render(scene,cam,rain,time,speed){
     const {width:w,height:h}=renderer.domElement
     target.setSize(w,h);glow.setSize(Math.ceil(w/4),Math.ceil(h/4))
     blur.uniforms.texel.value.set(1/w,1/h)
     finish.uniforms.rain.value=rain;finish.uniforms.clock.value=time
     finish.uniforms.velocity.value=Math.min(1,Math.abs(speed)/54)
     renderer.setRenderTarget(target);renderer.render(scene,cam)
     plane.material=blur;renderer.setRenderTarget(glow);renderer.render(post,camera)
     plane.material=finish;renderer.setRenderTarget(null);renderer.render(post,camera)
   },
   dispose(){target.dispose();glow.dispose();blur.dispose();finish.dispose();geometry.dispose()}
 }
}

export function cityLight(scene,renderer,lamps,software){
 const hdr=renderer.extensions.has('EXT_color_buffer_float'),post=grade(renderer,hdr)
 const sky=skyDome(scene)
 scene.environment=panorama();scene.environmentIntensity=1.05
 const fog=new T.Color(0x526383)
 scene.fog=new T.Fog(fog,software?26:45,software?170:243)
 scene.background=fog
 const fill=new T.HemisphereLight(0xdce6ff,0xb3899f,1.19)
 const moon=new T.DirectionalLight(0xc9dbff,1.68)
 moon.position.set(5,10,-5)
 const bounce=new T.DirectionalLight(0xffd8b8,1.03)
 bounce.position.set(-4,4,5)
 scene.add(fill,moon,bounce)
 const road=new Reflector(new T.PlaneGeometry(1800,1800,36,36),{shader:tarmac,multisample:0,textureWidth:512,textureHeight:288})
 if(!hdr)road.getRenderTarget().texture.type=T.UnsignedByteType
 road.rotation.x=-Math.PI/2
 const u=road.material.uniforms
 u.road.value=scan(asphalt);u.relief.value=scan(asphalt,true);u.fog.value=fog
 scene.add(road)
 // Bake the overlapping pools under the lamp columns into instanced quads.
 const glow=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 vUv;void main(){vec2 d=vUv-.5;gl_FragColor=vec4(.85,.66,.44,exp(-21.*dot(d,d))*.105);}`})
 const pools=new T.InstancedMesh(new T.PlaneGeometry(17,17).rotateX(-Math.PI/2),glow,lamps.length)
 lamps.forEach(({x,z},i)=>pools.setMatrixAt(i,new T.Matrix4().makeTranslation(x,.012,z)))
 scene.add(pools)
 return {
   render(cam,p,time,rain){
     sky.position.copy(cam.position);sky.material.uniforms.clock.value=time
     u.clock.value=time;u.car.value.set(p.x,p.z,Math.sin(p.yaw),-Math.cos(p.yaw))
     u.braking.value=+p.brake;u.rain.value=+rain
     const mirror=road.getRenderTarget(),scale=software?.38:.57
     const {width,height}=renderer.domElement
     mirror.setSize(Math.ceil(width*scale),Math.ceil(height*scale))
     const {x,z}=cam.position
     const outside=Math.abs(x-400)>14.5?1:T.MathUtils.smoothstep(Math.abs(z-350),35,40)
     post.render(scene,cam,+rain*outside,time,p.speed)
   },
   dispose(){post.dispose();road.dispose();scene.environment.dispose()}
 }
}
