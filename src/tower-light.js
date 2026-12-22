// Light and surfaces for the stages with several floors. Each storey has its own
// baked map of lamp light. It warms walls and floors alike, and wet paving or
// polished terrazzo picks up a stretched reflection of it. Cracks, stains and
// grit are laid over everything in metres, except where somebody keeps house.
import * as T from 'three'
import {addRelief,flags,scan} from './materials.js'
import {wearMap} from './surfaces.js'
import {paint} from './world.js'
import {streetLights} from './streetlights.js'
import {metres} from './tower-textures.js'
let tiles
// Glazed wall tiles, laid in metres like the scanned brick and stone. Each has
// its own tone, and a few are chipped or crazed.
export function tileMap(){
 if(tiles)return tiles
 tiles=paint(1024,1024,c=>{
   let seed=77031;const rand=()=>(seed=seed*16807%2147483647)/2147483647
   c.fillStyle='#8b8a80';c.fillRect(0,0,1024,1024)
   for(let i=0;i<8;i++)for(let j=0;j<8;j++){
     const v=214+Math.floor(rand()*40),x=i*128,y=j*128;c.fillStyle='rgb('+v+','+v+','+(v-4)+')';c.fillRect(x+4,y+4,120,120)
     const g=c.createLinearGradient(x,y,x+120,y+120);g.addColorStop(0,'#ffffff55');g.addColorStop(.4,'#ffffff00');g.addColorStop(1,'#00000026');c.fillStyle=g;c.fillRect(x+4,y+4,120,120)
     if(rand()<.2){c.strokeStyle='#3a332a55';c.lineWidth=1.6;c.beginPath();let a=x+4+rand()*120,b=y+4;c.moveTo(a,b);while(b<y+122){a=Math.min(x+122,Math.max(x+6,a+rand()*34-17));b+=9+rand()*16;c.lineTo(a,Math.min(b,y+124))}c.stroke()}
     if(rand()<.1){c.fillStyle='#6f675a';c.beginPath();const u=rand()<.5?x+4:x+124,w=rand()<.5?y+4:y+124,r=12+rand()*26;c.moveTo(u,w);for(let k=0;k<=6;k++){const t=k/6*Math.PI/2,q=r*(.7+rand()*.5);c.lineTo(u+(u>x+60?-1:1)*Math.cos(t)*q,w+(w>y+60?-1:1)*Math.sin(t)*q)}c.fill()}
   }
 })
 tiles.wrapS=tiles.wrapT=T.RepeatWrapping;tiles.name='glazed tile';metres['glazed tile']=1.2
 return tiles
}
export const tiled=color=>new T.MeshLambertMaterial({map:tileMap(),color})
export const terrazzo=color=>new T.MeshLambertMaterial({map:scan('terrazzo_tiles'),color})
const number=v=>Number(v).toFixed(4)
export function towerLighting(stage,lights,{width,depth,level},name,indoors){
 const lamp=scan(name+'_light'),grime=scan('grime')
 lamp.wrapS=lamp.wrapT=T.ClampToEdgeWrapping;lamp.generateMipmaps=false;lamp.minFilter=T.LinearFilter;lamp.colorSpace=T.NoColorSpace
 grime.colorSpace=T.NoColorSpace;grime.anisotropy=8
 const halos=streetLights(stage)
 if(halos){stage.userData.lampHalos=halos.lights;halos.map.dispose()}
 // Numbers for a wet estate and for a polished shopping centre.
 const k=indoors?{evening:'.88',day:'.62',shade:'.74',gain:'.7',haze:'.03',wall:'.14',floor:'.34',age:'vec3(.97,.94,.89)',dim:'.14',mirror:'.09+.42',spread:'.4',roof:3.5,home:'0.',puddle:'0.'}:
   {evening:'.66',day:'.2',shade:'mix(1.,.6,strength)',gain:'2.25',haze:'.06',wall:'.4',floor:'1.',age:'vec3(.86,.96,.78)',dim:'.5',mirror:'.2+.85',spread:'.7',roof:.9,
     home:'step(13.6,abs(districtPos.x))*step(abs(districtPos.x),23.67)*step(abs(districtPos.z),11.94)',puddle:'(1.-home)*smoothstep(.6,.64,stain*.78+old.g*.24)'}
 const done=new Set()
 stage.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||o.name==='unlit'||!o.material.isMeshBasicMaterial||!o.material.vertexColors||done.has(o.material))return
   const mat=o.material,original=mat.onBeforeCompile,key=mat.customProgramCacheKey(),map=mat.map?.name||''
   done.add(mat)
   mat.customProgramCacheKey=()=>key+'-tower-'+name+'-'+map
   mat.onBeforeCompile=shader=>{
     original(shader)
     Object.assign(shader.uniforms,{lampMap:{value:lamp},wear:{value:wearMap()},grimeMap:{value:grime},localHour:stage.userData.timeOfDay,burst:{value:lights.burst},impactGlow:{value:lights.impact}})
     shader.vertexShader='varying vec3 districtPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n districtPos=(modelMatrix*vec4(transformed,1.)).xyz;')
     shader.fragmentShader=`varying vec3 districtPos; uniform sampler2D lampMap,wear,grimeMap; uniform float localHour; uniform vec4 burst,impactGlow;
       vec3 lampAt(vec3 p){
         float storey=clamp(floor((p.y+.27)/${number(level)}),0.,2.);
         vec2 at=clamp(p.xz/vec2(${number(2*width)},${number(2*depth)})+.5,vec2(.003),vec2(.997));
         vec3 v=texture2D(lampMap,vec2(at.x,1.-(storey+at.y)/3.)).rgb;
         float inside=step(abs(p.x),${number(width+.4)})*step(abs(p.z),${number(depth+.4)})*(1.-smoothstep(${number(level*3+.2)},${number(level*3+k.roof)},p.y));
         return v*v*3.*inside;
       }
`+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 surface=normalize(cross(dFdx(districtPos),dFdy(districtPos)));
       vec3 sight=normalize(cameraPosition-districtPos);
       vec2 face=abs(surface.y)>.69?districtPos.xz:abs(surface.x)>.69?districtPos.zy:districtPos.xy;
       float level=step(.69,abs(surface.y));
       vec3 coat=texture2D(wear,face*.357).rgb;
       // Cracks, stains and grit, at three sizes so they never repeat in step.
       vec3 old=texture2D(grimeMap,face*.157).rgb,fine=texture2D(grimeMap,face.yx*.43+.37).rgb;
       float stain=texture2D(grimeMap,face*.047+.21).g;
       float home=${k.home};
       float rough=(1.-home)*mix(${k.wall},${k.floor},level);
       float strength=localHour>1.5?1.:localHour>.5?${k.evening}:${k.day};
       vec3 lamp=lampAt(districtPos+surface*.24)*strength;
       ${map===flags&&!indoors?`
         // Council paving: staggered slabs, each its own shade, some sunk.
         if(level>.5&&districtPos.y<.1){
           vec2 cell=districtPos.xz/vec2(.9,.6);cell.x+=.5*mod(floor(cell.y),2.);
           vec2 id=floor(cell),edge=min(fract(cell),1.-fract(cell))*vec2(.9,.6);
           float tone=fract(sin(dot(id,vec2(41.3,289.1)))*4375.85),joint=1.-smoothstep(.006,.022,min(edge.x,edge.y)-.006*old.g);
           outgoingLight*=(.8+.34*tone)*(1.-.62*joint);
           outgoingLight=mix(outgoingLight,outgoingLight*vec3(.72,1.02,.5),joint*smoothstep(.5,.3,stain));
         }`:''}
       // Grime gathers at the foot of a wall and runs down it. Floors just stain.
       float foot=mod(districtPos.y+.02,${number(level)});
       outgoingLight*=mix(.8+.17*coat.r+.17*coat.b,.88+.18*old.g,level);
       outgoingLight*=1.-(.12+.2*(1.-home))*(1.-smoothstep(.0,.55,foot+.2*old.g))*(1.-level);
       outgoingLight*=mix(1.,.72+.5*old.g+.22*(stain-.5),rough);
       outgoingLight*=1.-rough*(mix(.26,.7,level)*old.r+.3*fine.r*step(.5,stain)+.26*old.b*level);
       ${indoors?'':`
         float run=texture2D(grimeMap,vec2(face.x*.41,face.y*.035+.61)).g,drop=1.-smoothstep(.1,2.5,${number(level)}-foot);
         outgoingLight*=1.-(1.-home)*(1.-level)*.42*smoothstep(.5,.74,run)*(.25+.75*drop);`}
       outgoingLight*=mix(vec3(1.),${k.age},rough*smoothstep(.54,.3,stain)*(.35+.65*fine.g));
       float within=step(abs(districtPos.x),${number(width+.4)})*step(abs(districtPos.z),${number(depth+.4)})*step(districtPos.y,${number(level*3)});
       outgoingLight*=mix(1.,${k.shade},within);
       outgoingLight+=outgoingLight*lamp*${k.gain}+lamp*${k.haze}*(.4+.6*fine.g);
       if(surface.y>.92){
         // Shallow puddles with an edge outdoors, an even polish indoors.
         float puddle=${k.puddle};
         float damp=${indoors?'(.6+.4*old.g)*(1.-.5*fine.b)':'max(puddle,mix(.34*smoothstep(.36,.62,old.g),.16,home))'};
         vec3 beyond=districtPos-vec3(sight.x,0.,sight.z)*(1.5+2.2*(1.-sight.y))/max(.22,sight.y);
         vec3 mirrored=lampAt(beyond+vec3((fine.g-.5)*${k.spread},0.,(old.g-.5)*${k.spread}))*strength;
         float fresnel=pow(1.-abs(sight.y),3.);
         outgoingLight*=1.-${k.dim}*damp;
         outgoingLight+=mirrored*damp*${{carpet:'.06',lino:'.5','worn boards':'.42'}[map]||'1.'}*(${k.mirror}*fresnel)*mix(.6+.4*fine.g,.46,puddle);
       }
       vec3 df=burst.xyz-districtPos,di=impactGlow.xyz-districtPos;
       float flare=burst.w*max(0.,dot(surface,normalize(df))+.24)/(1.+dot(df,df)),spark=impactGlow.w/(1.+6.*dot(di,di));
       outgoingLight+=(vec3(1.,.42,.085)*flare+vec3(1.,.64,.29)*spark)*(.29+outgoingLight);
       #include <opaque_fragment>`)
     if(metres[map]){
       shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
         vec3 faceN=normalize(cross(dFdx(districtPos),dFdy(districtPos)));
         vec2 detailUV=(abs(faceN.y)>.6?districtPos.xz:abs(faceN.x)>.6?districtPos.zy:districtPos.xy)/${number(metres[map])};
         diffuseColor.rgb*=texture2D(map,detailUV).rgb;`)
     }else addRelief(shader,map)
   }
 })
}
