import {streetLights} from './streetlights.js'
import {addRelief,reflectiveFloor} from './materials.js'
import {shadowDrift} from './sky.js'
import {contacts,contactUV,wearMap,finishGLSL} from './surfaces.js'
import {HYDE_PARK,WESTFIELD,GRANARY,PEMBURY,REGENT,SOHO} from './venues.js'
import {DECK,isRamp} from './decks.js'
import {bindTraffic,deckWear,westfieldRelief} from './westfield-surfaces.js'
import * as T from 'three'

// Keep depth for the architecture and actors. The foreground has its own
// projection, so it is drawn only after the scene has been resolved.
export function optics(renderer,low){
 const buffer=new T.WebGLRenderTarget(1,1,{colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(1,1)})
 const dims=new T.Vector2(),span=new T.Vector2()
 const scene=new T.Scene(),eye=new T.Camera()
 const pass=new T.ShaderMaterial({
  uniforms:{lit:{value:buffer.texture},depthMap:{value:buffer.depthTexture},span:{value:span},px:{value:dims}},
  depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 u;
   void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 u;
   uniform sampler2D lit,depthMap;
   uniform vec2 span,px;
   float depth(vec2 p){
     float z=texture2D(depthMap,p).x;
     return .045/(1.-z*.99975);
   }
   vec3 pos(vec2 p){return vec3((2.*p-1.)*span,-1.)*depth(p);}
   float lumScene(vec3 x){return dot(x,vec3(.26,.63,.11));}
   void main(){
     vec3 P=pos(u);
     // Take the slope from whichever neighbour lies on the same surface. The block
     // of four pixels that dFdx uses left dashes along every edge, and they crawled.
     vec3 r=pos(u+vec2(px.x,0.))-P,l=P-pos(u-vec2(px.x,0.)),t=pos(u+vec2(0.,px.y))-P,b=P-pos(u-vec2(0.,px.y));
     vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
     float shade=0.;
     float radius=min(.088,.39/(-P.z*span.y));
     vec2 a=vec2(.832,.555);
     const mat2 rot=mat2(-.737,.676,-.676,-.737);
     for(int i=0;i<${low?8:16};i++){
       float f=(float(i)+1.)/${low?'8.':'16.'};
       vec2 off=a*vec2(px.x/px.y,1.)*(px.y+radius*f*f);
       vec3 D=pos(u+off)-P;
       float d=length(D);
       shade+=max(0.,dot(N,D)/(d+.003)-.113)*(1.-smoothstep(.06,1.08,d));
       a=rot*a;
     }
     shade=min(.64,shade*${low?'.34':'.17'})*(1.-smoothstep(19.,48.,-P.z));
     vec3 c=texture2D(lit,u).rgb;
     vec3 n=texture2D(lit,u+vec2(0,px.y)).rgb;
     vec3 s=texture2D(lit,u-vec2(0,px.y)).rgb;
     vec3 e=texture2D(lit,u+vec2(px.x,0)).rgb;
     vec3 w=texture2D(lit,u-vec2(px.x,0)).rgb;
     vec3 avg=(n+s+e+w)*.25;
     vec2 grad=vec2(lumScene(n-s),lumScene(w-e));
     vec2 stepUV=px*grad/(length(grad)+.02)*.58;
     vec3 edge=(texture2D(lit,u+stepUV).rgb+texture2D(lit,u-stepUV).rgb)*.5;
     c=mix(c,edge,smoothstep(.058,.38,length(grad))*.81);
     c=mix(c,avg,.21*smoothstep(.12,.48,abs(lumScene(c-avg))));
     vec3 glow=vec3(0.);
     for(int i=0;i<8;i++){
       a=rot*a;
       vec3 sampleLight=texture2D(lit,u+a*(.003+float(i)*.0027)*vec2(px.x/px.y,1.)).rgb;
       glow+=max(sampleLight-vec3(.61),vec3(0.));
     }
     c*=1.-shade*vec3(.97,.91,.85);
     // Cool the shadows and compress bright shop lights gradually.
     c=mix(vec3(lumScene(c)),c,.81);
     c=max(c-vec3(.009,.007,.004),vec3(0.));
     c=pow(c,vec3(1.09,1.065,1.05));
     c=max(c,vec3(.0))*vec3(1.28,1.26,1.24)+glow*.067;
     c=c/(.88+c*.39)+vec3(.004,.007,.011);
     c*=1.055-.52*dot(u-.5,u-.5);
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
   }`
 })
 scene.add(new T.Mesh(new T.PlaneGeometry(2,2),pass))
 // Smooth edges cost four samples a pixel, so a stage with a lot of fine railings
 // and trim asks for them. Changing the number makes the buffer afresh.
 return (world,cam,samples=buffer.samples)=>{
   const {width,height}=renderer.domElement
   if(!low&&samples!==buffer.samples){buffer.dispose();buffer.samples=samples}
   buffer.setSize(width,height)
   dims.set(1/width,1/height)
   const tan=Math.tan(cam.fov*Math.PI/360)
   span.set(tan*cam.aspect,tan)
   renderer.setRenderTarget(buffer);renderer.clear();renderer.render(world,cam)
   renderer.setRenderTarget(null);renderer.clear();renderer.render(scene,eye)
 }
}

// Cache one sun projection per district. A sheared top view keeps a constant
// number of texels per metre across the long, narrow play area.
export function sunlight(renderer,stage,indoors,estate=false){
 const map=new T.WebGLRenderTarget(1024,2048,{depthTexture:new T.DepthTexture(1024,2048)})
 const ray=new T.Vector2()
 const occluders=new T.Scene(),camera=new T.Camera()
 const depth=new T.ShaderMaterial({
   side:T.DoubleSide,colorWrite:false,uniforms:{ray:{value:ray}},
   vertexShader:`uniform vec2 ray;
   void main(){gl_Position=vec4((position.xz+ray*position.y)/vec2(${estate?"31.":"21."},60.),.94-position.y*.055,1.);}`,
   fragmentShader:'void main(){gl_FragColor=vec4(1.);}'
 })
 // Cut-out leaves and fronds must not cast the rectangle of their card.
 const cutouts=new Map()
 function caster(m){
   if(!m.alphaTest||!m.map)return depth
   if(!cutouts.has(m)){
     const leaves=depth.clone()
     leaves.uniforms.ray=depth.uniforms.ray
     leaves.uniforms.leaves={value:m.map}
     leaves.vertexShader='varying vec2 leafUV;\n'+depth.vertexShader.replace('main(){','main(){leafUV=uv;')
     leaves.fragmentShader='varying vec2 leafUV;uniform sampler2D leaves;void main(){if(texture2D(leaves,leafUV).a<.51)discard;gl_FragColor=vec4(1.);}'
     cutouts.set(m,leaves)
   }
   return cutouts.get(m)
 }
 const materials=new Set()
 stage.traverse(o=>{
   if(o.name!=='unlit'&&o.isMesh&&o.material.vertexColors&&o.material.isMeshBasicMaterial&&o.parent.scale.y>0){
     const copy=new T.Mesh(o.geometry,caster(o.material))
     copy.frustumCulled=false;occluders.add(copy);materials.add(o.material)
   }
   if(o.name==='marble')materials.add(o.material)
 })
 // Keep one texture per map. Reproject the same caster meshes only when
 // the lighting direction changes, including their alpha-tested foliage.
 let last
 stage.userData.updateShadows=phase=>{
   if(phase===last)return
   ray.fromArray(shadowDrift(indoors,phase))
   const target=renderer.getRenderTarget()
   renderer.setRenderTarget(map);renderer.clear();renderer.render(occluders,camera)
   renderer.setRenderTarget(target)
   last=phase
 }
 stage.userData.updateShadows(stage.userData.timeOfDay.value)
 for(let mat of materials){
   const original=mat.onBeforeCompile
   const key='sun'+mat.customProgramCacheKey()
   mat.customProgramCacheKey=()=>key
   mat.onBeforeCompile=shader=>{
     original(shader)
     shader.uniforms.sunMap={value:map.depthTexture}
     shader.uniforms.driftSun={value:ray}
     shader.uniforms.shadowPhase=stage.userData.timeOfDay
     shader.vertexShader='varying vec3 worldP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nworldP=(modelMatrix*vec4(position,1.)).xyz;')
     shader.fragmentShader=`uniform sampler2D sunMap;
      uniform vec2 driftSun;
      uniform float shadowPhase;
      varying vec3 worldP;
      float sampleLight(vec2 uv,float d){
        return smoothstep(-.0021,-.0005,texture2D(sunMap,uv).x-d);
      }
      `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 proj=(worldP.xz+driftSun*worldP.y)/vec2(${estate?"62.":"42."},120.)+.5;
      vec3 normalP=normalize(cross(dFdx(worldP),dFdy(worldP)));
      float distSun=.97-worldP.y*.0275-.0026*(1.-abs(normalP.y));
      // Widen the filter away from contact. Close shadows under trims stay
      // crisp, while the shadows of high branches spread across the road.
      float blocker=max(0.,distSun-texture2D(sunMap,proj).x);
      vec2 offset=vec2(.00054,.00028)*(1.+smoothstep(.002,.2,blocker)*1.33);
      float light=(sampleLight(proj-offset,distSun)+sampleLight(proj+offset,distSun)+sampleLight(proj+vec2(-offset.x,offset.y),distSun)+sampleLight(proj+vec2(offset.x,-offset.y),distSun))*.25;
      light=.8*light+.2*sampleLight(proj,distSun);
      ${indoors?`
        // The clerestory transmits sun between the iron glazing bars.
        vec2 roof=worldP.xz+driftSun*(worldP.y-10.4);
        vec2 grid=abs(fract(roof/vec2(1.83,3.)+.5)-.5)*vec2(1.83,3.);
        float pane=smoothstep(.017,.136,min(grid.x,grid.y));
        light*=.34+.66*pane;
      `:''}
      vec3 viewRay=normalize(worldP-cameraPosition);
      vec3 env=reflect(viewRay,normalP);
      vec3 shadowColor=vec3(.335,.438,.58);
      vec3 daylight=vec3(1.44,1.38,1.27);
      vec3 specularTint=vec3(.19,.149,.112);
      vec3 edgeTint=vec3(.036,.044,.051);
      if(shadowPhase>1.5){
        // Diffuse moonlight has softer contrast than a direct sunbeam.
        shadowColor=vec3(.58,.68,.82);
        daylight=vec3(.882,.981,1.12);
        specularTint=vec3(.036,.054,.096);
        edgeTint=vec3(.014,.022,.041);
      }else if(shadowPhase>.5){
        shadowColor=vec3(.369,.42,.616);
        daylight=vec3(1.62,1.235,.946);
        specularTint=vec3(.319,.138,.055);
        edgeTint=vec3(.068,.039,.038);
      }
      float fleck=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      float banding=sin(worldP.y*4.+sin(worldP.x*.8)+worldP.z*1.5);
      float rim=pow(1.-abs(dot(normalP,viewRay)),3.);
      float gleam=pow(max(0.,dot(env,normalize(vec3(-driftSun.x,1.,-driftSun.y)))),23.);
      outgoingLight*=mix(shadowColor,daylight,light)*(.974+fleck*.054+.013*banding);
      outgoingLight+=specularTint*gleam*light+edgeTint*rim*(.32+light*.68);
      #include <opaque_fragment>`)
   }
 }
 stage.userData.sunMap=map
}

// Project the animated joints onto a local receiver. A union of soft
// silhouettes avoids double-darkening where articulated limbs overlap.
export function actorShadow(root){
 const points=Array.from({length:10},()=>new T.Vector2())
 const mat=new T.ShaderMaterial({
   uniforms:{joint:{value:points},opacity:{value:.37}},
   transparent:true,depthWrite:false,
   vertexShader:`varying vec2 ground;
   void main(){
     ground=position.xy*vec2(1.,-1.);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:`varying vec2 ground;
    uniform vec2 joint[10];
    uniform float opacity;
    float bone(vec2 a,vec2 b,float radius){
      vec2 d=b-a;
      vec2 p=ground-a-d*clamp(dot(ground-a,d)/max(.0001,dot(d,d)),0.,1.);
      return length(p)-radius;
    }
    void main(){
      float d=bone(joint[0],joint[1],.193);
      d=min(d,length(ground-joint[2])-.137);
      d=min(d,bone(joint[0],joint[3],.086));
      d=min(d,bone(joint[0],joint[4],.086));
      d=min(d,bone(joint[3],joint[5],.074));
      d=min(d,bone(joint[4],joint[6],.074));
      d=min(d,bone(joint[1],joint[7],.092));
      d=min(d,bone(joint[1],joint[8],.092));
      d=min(d,bone(joint[1],joint[9],.074));
      gl_FragColor=vec4(.045,.052,.129,opacity*(1.-smoothstep(-.018,.073,d)));
    }`
 })
 const mesh=new T.Mesh(new T.PlaneGeometry(4.42,4.42),mat)
 mesh.rotation.x=-Math.PI/2;mesh.position.y=.032
 root.add(mesh)
 const v=new T.Vector3()
 return (char,outdoors,dead,upper,phase=0)=>{
   // Westfield's flat roof receives shadows. Keep the planar projection
   // off the sloping ramps and the arcade's open gallery edges.
   mesh.visible=!upper||outdoors&&!isRamp(root.position.x,root.position.z)
   if(!mesh.visible)return
   const yaw=root.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw)
   const [x,z]=shadowDrift(!outdoors,phase)
   const X=(x*c-z*s)*root.scale.y/root.scale.x,Z=(x*s+z*c)*root.scale.y/root.scale.z
   // The receiver follows the centre of the longer evening silhouette so
   // the shadow of an upright head stays inside the original small quad.
   const shift=phase===1&&!dead?.81:0
   mesh.position.x=shift*X;mesh.position.z=shift*Z
   const put=i=>points[i].set(v.x+X*(v.y-shift),v.z+Z*(v.y-shift))
   const {p,legs,knees,feet}=char
   const torso=(i,x,y,z)=>{
     v.set(x,y,z).applyQuaternion(p.quaternion).add(p.position);put(i)
   }
   torso(0,0,0,0);torso(1,0,.433,0);torso(2,0,.742,0)
   for(let i=0;i<2;i++){
     const leg=legs[i],knee=knees[i]
     v.copy(knee.position).applyQuaternion(leg.quaternion).add(leg.position);put(i+3)
     v.copy(feet[i].position).applyQuaternion(knee.quaternion).add(knee.position).applyQuaternion(leg.quaternion).add(leg.position);put(i+5)
     torso(7+i,(i?1:-1)*.26,.32,.17)
   }
   torso(9,.03,.365,.594)
   mat.uniforms.opacity.value=dead?.145:phase===2?.21:outdoors?.42:.264
 }
}

// Park lanterns warm the gravel paths and the underside of the canopy.
// The lawn stays matte, even at grazing angles.
const parkLighting=`
 if(localHour>.5){
   vec3 pool=texture2D(poolMap,.5+districtPos.xz/${contactUV}).rgb;
   float lamp=(localHour>1.5?1.:.47)*(1.-smoothstep(2.6,7.5,relativeHeight));
   float incidence=.6+.4*max(0.,surface.y);
   outgoingLight+=pool*lamp*incidence*(.42+.58*groundAO)*(.19+outgoingLight*.85);
 }
`

// The ramps are open to the sky. Use the same rise and run as the playable
// surface. Above the ceiling the pillars and cars have their own contact map.
const deckSurface=`
 vec2 bay=abs(districtPos.xz);
 bool ramp=bay.x>11.&&bay.x<17.&&bay.y>=18.&&bay.y<40.;
 bool rooftop=districtPos.y>=${DECK}-.06&&bay.y<40.;
 if(ramp)relativeHeight-=${DECK}*(40.-bay.y)/22.;
 else if(rooftop)relativeHeight-=${DECK};
 if(rooftop||ramp)groundAO=texture2D(upperContact,.5+districtPos.xz/${contactUV}).r;
`
const deckLighting=`
 vec2 floorUV=.5+districtPos.xz/${contactUV};
 float cover=(1.-smoothstep(4.18,${DECK},districtPos.y))*(1.-smoothstep(38.5,40.,bay.y));
 if(ramp)cover=0.;
 float incidence=.52+.48*max(0.,surface.y);
 vec3 fluorescent=texture2D(tubeMap,floorUV).rgb;
 // Cool indirect light stays on all day, even under the central slab.
 vec3 bounced=vec3(.105,.146,.185)+fluorescent*incidence;
 float occlusion=.36+.64*groundAO;
 float spill=ramp?.74*(1.-smoothstep(.74,2.1,relativeHeight)):cover;
 outgoingLight+=bounced*(.17+.67*outgoingLight)*spill*occlusion;
 if(localHour>.5){
   float intensity=(localHour>1.5?1.:.46)*(1.-smoothstep(2.,7.,relativeHeight));
   vec3 lamps=texture2D(poolMap,floorUV).rgb;
   outgoingLight+=lamps*intensity*incidence*(1.-cover)*occlusion*(.19+.74*outgoingLight);
 }
 if(abs(relativeHeight)<.045&&surface.y>.9){
   vec3 grit=texture2D(wear,districtPos.xz*vec2(.17,.32)).rgb;
   float finish=.27+.73*smoothstep(.19,.78,grit.r*.7+grit.b*.3);
   ${deckWear}
   float fresnel=pow(1.-abs(sight.y),3.);
   if(cover>0.){
     // Project a reflected view ray onto the light fittings. Smear the
     // reflection in worn concrete instead of drawing a second sharp lamp.
     vec2 hit=districtPos.xz-sight.xz*(3.65/max(.12,sight.y))+.37*(grit.gb-.5);
     vec3 glare=texture2D(tubeMap,.5+hit/${contactUV}).rgb;
     // The tubes run east-west at 5 m intervals. Keep the bright core
     // on the polished patches, with a broad halo on rougher concrete.
     float strip=abs(fract(hit.y*.2+.5)-.5)*5.;
     float core=1.-smoothstep(.03,.39,strip);
     outgoingLight+=glare*glare*finish*(.1+.33*fresnel+core*(.21+.55*fresnel))*groundAO*cover;
   }else{
     float glint=pow(max(0.,dot(reflect(-sight,surface),keyDirection)),23.);
     vec3 tint=localHour<.5?vec3(.52,.62,.71):localHour<1.5?vec3(.82,.28,.09):vec3(.11,.17,.26);
     outgoingLight+=tint*finish*(glint*.49+fresnel*.059)*groundAO;
   }
 }
`

// Apply short-lived light to the baked architecture and paving. Preserve
// the existing sunlight, lantern and reflection shaders on each material.
// Camden Vale shades its curved tiles directly in stationLighting.
export function districtLighting(stage,lights,venue,walls){
 const carPark=venue===WESTFIELD,park=venue===HYDE_PARK
 const plaza=venue===GRANARY||venue===PEMBURY||venue===REGENT||venue===SOHO
 const lamps=stage.userData.fixtures??[]
 const tubes=carPark&&streetLights(stage,lamps.filter(l=>l.y<DECK))
 const pools=streetLights(stage,carPark?lamps.filter(l=>l.y>=DECK):lamps)
 if(pools)stage.userData.lampHalos=pools.lights
 const contact=contacts(carPark?walls.filter(w=>w.deck!==1):walls)
 const upperContact=carPark&&contacts(walls.filter(w=>w.deck!==0))
 // contacts() draws positive Z down the canvas. Match the orientation
 // of the light pools, which have positive Z at high V.
 if(park||carPark||plaza)contact.flipY=false
 if(carPark)upperContact.flipY=false
 const materials=new Set(),floors=new Set()
 stage.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||!o.material.isMeshBasicMaterial)return
   if(o.name==='marble'||o.name==='wet paving')floors.add(o.material)
   if(o.material.vertexColors||o.name==='marble'||o.name==='wet paving')materials.add(o.material)
 })
 for(const mat of materials){
   const original=mat.onBeforeCompile,key=mat.customProgramCacheKey()
   mat.customProgramCacheKey=()=>key+'-district-'+venue+'-'+(mat.map?.name||'')+'-'+floors.has(mat)
   mat.onBeforeCompile=shader=>{
     original(shader)
     if(pools||carPark){
       shader.uniforms.poolMap={value:pools?.map??null}
       shader.uniforms.localHour=stage.userData.timeOfDay
       shader.uniforms.keyDirection=stage.userData.architecture.lightDir
       shader.fragmentShader='uniform sampler2D poolMap; uniform float localHour; uniform vec3 keyDirection;\n'+shader.fragmentShader
     }
     if(carPark){
       bindTraffic(shader)
       shader.uniforms.upperContact={value:upperContact}
       shader.uniforms.tubeMap={value:tubes?.map??null}
       shader.fragmentShader='uniform sampler2D tubeMap,upperContact;\n'+shader.fragmentShader
     }
     shader.uniforms.contact={value:contact}
     shader.uniforms.wear={value:wearMap()}
     shader.uniforms.burst={value:lights.burst}
     shader.uniforms.impactGlow={value:lights.impact}
     shader.vertexShader='varying vec3 districtPos;\n'+shader.vertexShader.replace(
       '#include <begin_vertex>','#include <begin_vertex>\n districtPos=(modelMatrix*vec4(transformed,1.)).xyz;')
     shader.fragmentShader=finishGLSL+'varying vec3 districtPos; uniform vec4 burst,impactGlow;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 surface=normalize(cross(dFdx(districtPos),dFdy(districtPos)));
       vec3 sight=normalize(cameraPosition-districtPos);
       float groundAO=texture2D(contact,.5+districtPos.xz/${contactUV}).r;
       float relativeHeight=districtPos.y;
       ${carPark?deckSurface:''}
       ${venue===4?`
         float court=abs(districtPos.z);
         relativeHeight-=.4*(clamp(22.-court,0.,5.)+clamp(15.-court,0.,5.));
       `:''}
       ${venue===SOHO?`
         float climb=abs(districtPos.z);
         relativeHeight-=.2*clamp(40.-climb,0.,8.)+.225*clamp(26.-climb,0.,8.);
       `:''}
       ${park&&mat.map?.name==='park grass'?`
         vec2 grassWear=texture2D(wear,districtPos.xz*.17).rg;
         outgoingLight*=groundAO*(.82+.26*grassWear.r+.12*grassWear.g);
       `:'outgoingLight=finishMaterial(outgoingLight,districtPos,surface,sight,relativeHeight,groundAO);'}
       ${venue===1||venue===4||venue===5||plaza?`
         // Break up painted road stripes and catch light on the raised aggregate.
         if(relativeHeight>=0.&&relativeHeight<.037&&surface.y>.9){
           vec3 grit=texture2D(wear,districtPos.xz*.63).rgb;
           if(relativeHeight>.006)outgoingLight*=.3+.62*smoothstep(.27,.59,grit.r*.56+grit.g*.44);
           outgoingLight*=.71+.49*texture2D(wear,districtPos.xz*.068).r;
         }`:''}
       ${carPark?deckLighting:!pools?'':park?parkLighting:`
       // Warm pools of shop light break up the cool ambient shadows.
       float front=abs(abs(districtPos.x)-${venue===0?'9.5':venue===4?'19.8':venue===5||plaza?'23.8':'7.5'});
       float lamp=exp(-.54*front-.61*abs(districtPos.y-2.65));
       float band=.5+.5*cos(districtPos.z*.7854);
       vec3 shop=mix(vec3(.12,.56,.82),vec3(1.28,.48,.16),smoothstep(.08,.93,band));
       outgoingLight*=vec3(.89,.95,1.)+lamp*shop*.66;
       outgoingLight+=lamp*shop*.096;
       float strength=localHour>1.5?1.:localHour>.5?.39:0.;
       if(strength>0.){
         vec3 pool=texture2D(poolMap,.5+districtPos.xz/${contactUV}).rgb;
         float vertical=1.-smoothstep(1.6,7.5,relativeHeight);
         float incidence=.54+.46*max(0.,surface.y);
         vec3 spill=pool*(strength*vertical*incidence)*(.36+.64*groundAO);
         outgoingLight+=spill*(.165+outgoingLight*.83);
         ${venue===5?`
           // Architectural uplights wash the Portland stone, keeping a
           // blue shadow on the reverse side of the column.
           float column=1.-smoothstep(1.8,3.9,length(districtPos.xz-vec2(0.,8.)));
           float gallery=smoothstep(54.,56.,-districtPos.z);
           float flank=.48+.52*max(0.,dot(surface,vec3(-.63,.25,.72)));
           float wash=column*(1.-smoothstep(5.,27.,relativeHeight))+gallery*.82;
           outgoingLight+=strength*wash*flank*vec3(.51,.29,.118)*(.35+outgoingLight);
         `:''}
       }
       // Stretched reflections under the glazed roof and on damp asphalt.
       if(abs(relativeHeight)<.025){
         vec2 ground=districtPos.xz;
         vec3 grit=texture2D(wear,ground*vec2(.183,.279)).rgb;
         float grain=grit.g;
         float wet=smoothstep(.2,.68,grit.r*.71+grit.b*.29);
         vec3 view=sight;
         vec2 reflected=ground-view.xz*3.8/max(.13,view.y);
         float shine=exp(-.26*abs(abs(reflected.x)-10.));
         float streak=.5+.5*cos(reflected.y*.7854+grain*.8);
         vec3 neon=mix(vec3(.01,.18,.29),vec3(.43,.16,.055),streak);
         float fresnel=pow(1.-abs(view.y),4.);
         ${venue===1||venue===4||venue===5||plaza?`
         // Puddles catch the light through gaps in the terraces.
         float sunlight=pow(max(0.,dot(reflect(-view,vec3(0.,1.,0.)),keyDirection)),16.);
         outgoingLight*=1.-.24*wet;
         vec3 skyGlint=localHour<.5?vec3(.54,.61,.71):localHour<1.5?vec3(.93,.31,.09):vec3(.07,.13,.245);
         outgoingLight+=skyGlint*sunlight*wet*(grain+.13)*groundAO;
         `:`
         float vein=abs(grit.r+.064*grit.b+.03*grit.g-.535);
         outgoingLight*=.82+.29*grit.r+.08*grit.g-.119*exp(-vein*82.);
         diffuseColor.a*=1.-.146*wet*fresnel;
         `}
         if(strength>0.){
           vec2 lookup=mix(ground,reflected,.72)+.52*(grit.gb-.5);
           vec3 reflectedPool=texture2D(poolMap,.5+lookup/${contactUV}).rgb;
           outgoingLight+=reflectedPool*strength*groundAO*wet*(.11+.24*fresnel)*(.34+grain);
         }
         outgoingLight+=groundAO*wet*(.28+.72*grain)*(neon*shine+vec3(.065,.08,.14)*fresnel);
       }`}
       vec3 df=burst.xyz-districtPos,di=impactGlow.xyz-districtPos;
       float flare=burst.w*max(0.,dot(surface,normalize(df))+.24)/(1.+dot(df,df));
       float spark=impactGlow.w/(1.+6.*dot(di,di));
       outgoingLight+=(vec3(1.,.42,.085)*flare+vec3(1.,.64,.29)*spark)*(.29+outgoingLight);
       #include <opaque_fragment>`)
     if(carPark)westfieldRelief(shader,mat.map?.name)
     else addRelief(shader,mat.map?.name)
     if(floors.has(mat))reflectiveFloor(shader,venue===0)
   }
 }
}
