// Light and surfaces for the stages with several floors. Each storey has its own
// baked map of lamp light. It warms walls and floors alike, and wet paving or
// polished terrazzo picks up a stretched reflection of it.
import * as T from 'three'
import {addRelief,scan} from './materials.js'
import {wearMap} from './surfaces.js'
import {paint} from './world.js'
import {streetLights} from './streetlights.js'
let tiles
// Glazed wall tiles, laid in metres like the scanned brick and stone.
export function tileMap(){
 if(tiles)return tiles
 tiles=paint(256,256,c=>{
   c.fillStyle='#8b8a80';c.fillRect(0,0,256,256)
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
     const v=236+((i*7+j*13)%5)*4;c.fillStyle='rgb('+v+','+v+','+(v-4)+')';c.fillRect(i*64+2,j*64+2,60,60)
     const g=c.createLinearGradient(i*64,j*64,i*64+60,j*64+60);g.addColorStop(0,'#ffffff66');g.addColorStop(.4,'#ffffff00');g.addColorStop(1,'#00000022');c.fillStyle=g;c.fillRect(i*64+2,j*64+2,60,60)
   }
 })
 tiles.wrapS=tiles.wrapT=T.RepeatWrapping;tiles.name='glazed tile'
 return tiles
}
export const tiled=color=>new T.MeshLambertMaterial({map:tileMap(),color})
export const terrazzo=color=>new T.MeshLambertMaterial({map:scan('terrazzo_tiles'),color})
const number=v=>Number(v).toFixed(4)
export function towerLighting(stage,lights,{width,depth,level},name,indoors){
 const lamp=scan(name+'_light')
 lamp.wrapS=lamp.wrapT=T.ClampToEdgeWrapping;lamp.generateMipmaps=false;lamp.minFilter=T.LinearFilter;lamp.colorSpace=T.NoColorSpace
 const halos=streetLights(stage)
 if(halos){stage.userData.lampHalos=halos.lights;halos.map.dispose()}
 const done=new Set()
 stage.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||o.name==='unlit'||!o.material.isMeshBasicMaterial||!o.material.vertexColors||done.has(o.material))return
   const mat=o.material,original=mat.onBeforeCompile,key=mat.customProgramCacheKey(),map=mat.map?.name||''
   done.add(mat)
   mat.customProgramCacheKey=()=>key+'-tower-'+name+'-'+map
   mat.onBeforeCompile=shader=>{
     original(shader)
     Object.assign(shader.uniforms,{lampMap:{value:lamp},wear:{value:wearMap()},localHour:stage.userData.timeOfDay,burst:{value:lights.burst},impactGlow:{value:lights.impact}})
     shader.vertexShader='varying vec3 districtPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n districtPos=(modelMatrix*vec4(transformed,1.)).xyz;')
     shader.fragmentShader=`varying vec3 districtPos; uniform sampler2D lampMap,wear; uniform float localHour; uniform vec4 burst,impactGlow;
       vec3 lampAt(vec3 p){
         float storey=clamp(floor((p.y+.27)/${number(level)}),0.,2.);
         vec2 at=clamp(p.xz/vec2(${number(2*width)},${number(2*depth)})+.5,vec2(.003),vec2(.997));
         vec3 v=texture2D(lampMap,vec2(at.x,1.-(storey+at.y)/3.)).rgb;
         float inside=step(abs(p.x),${number(width+.4)})*step(abs(p.z),${number(depth+.4)})*(1.-smoothstep(${number(level*3+.2)},${number(level*3+(indoors?3.5:.9))},p.y));
         return v*v*3.*inside;
       }
`+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 surface=normalize(cross(dFdx(districtPos),dFdy(districtPos)));
       vec3 sight=normalize(cameraPosition-districtPos);
       vec2 face=abs(surface.y)>.69?districtPos.xz:abs(surface.x)>.69?districtPos.zy:districtPos.xy;
       vec3 coat=texture2D(wear,face*.357).rgb,broad=texture2D(wear,face*.061).rgb;
       float strength=localHour>1.5?1.:localHour>.5?${indoors?'.88':'.66'}:${indoors?'.62':'.2'};
       vec3 lamp=lampAt(districtPos+surface*.24)*strength;
       // Grime gathers at the foot of a wall, and everything wears a little.
       float foot=mod(districtPos.y+.02,${number(level)});
       outgoingLight*=.84+.22*coat.r+.1*broad.g;
       outgoingLight*=1.-.2*(1.-smoothstep(.0,.55,foot))*(1.-abs(surface.y));
       float within=step(abs(districtPos.x),${number(width+.4)})*step(abs(districtPos.z),${number(depth+.4)})*step(districtPos.y,${number(level*3)});
       outgoingLight*=mix(1.,${indoors?'.74':'mix(1.,.6,strength)'},within);
       outgoingLight+=outgoingLight*lamp*${indoors?'.7':'2.25'}+lamp*${indoors?'.03':'.06'}*(.4+.6*coat.r);
       if(surface.y>.92){
         float damp=${indoors?'.72+.28*broad.r':'smoothstep(.24,.62,broad.r*.7+coat.b*.3)'};
         vec3 beyond=districtPos-vec3(sight.x,0.,sight.z)*(1.5+2.2*(1.-sight.y))/max(.22,sight.y);
         vec3 mirrored=lampAt(beyond+vec3((coat.g-.5)*${indoors?'.35':'.9'},0.,(coat.b-.5)*${indoors?'.35':'.9'}))*strength;
         float fresnel=pow(1.-abs(sight.y),3.);
         outgoingLight*=1.-${indoors?'.16':'.36'}*damp;
         outgoingLight+=mirrored*damp*(${indoors?'.09+.42':'.2+.85'}*fresnel)*(.45+.55*coat.g);
       }
       vec3 df=burst.xyz-districtPos,di=impactGlow.xyz-districtPos;
       float flare=burst.w*max(0.,dot(surface,normalize(df))+.24)/(1.+dot(df,df)),spark=impactGlow.w/(1.+6.*dot(di,di));
       outgoingLight+=(vec3(1.,.42,.085)*flare+vec3(1.,.64,.29)*spark)*(.29+outgoingLight);
       #include <opaque_fragment>`)
     if(map==='glazed tile'||map==='terrazzo_tiles'){
       shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
         vec3 faceN=normalize(cross(dFdx(districtPos),dFdy(districtPos)));
         vec2 detailUV=(abs(faceN.y)>.6?districtPos.xz:abs(faceN.x)>.6?districtPos.zy:districtPos.xy)/${map==='glazed tile'?'.6':'2.4'};
         diffuseColor.rgb*=texture2D(map,detailUV).rgb;`)
     }else addRelief(shader,map)
   }
 })
}
