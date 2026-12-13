import * as T from 'three'

// Texture pairs are embedded in the HTML. Reuse a single GPU allocation per
// image across every material, section and district that uses it.
const cache=new Map()
export function scan(name,normal=false){
 const id=name+(normal?'_n':'')
 if(cache.has(id))return cache.get(id)
 const image=document.getElementById('tex-'+id)
 const t=new T.Texture(image)
 t.name=name
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.anisotropy=4
 if(!normal)t.colorSpace=T.SRGBColorSpace
 if(image.complete)t.needsUpdate=true
 else image.addEventListener('load',()=>{t.needsUpdate=true},{once:true})
 cache.set(id,t)
 return t
}

export const brick='red_brick_03',asphalt='asphalt_02',flags='concrete_pavement_02',slab='concrete_floor_worn_02'
export function masonry(name,color=0xffffff){
 return new T.MeshLambertMaterial({map:scan(name),color})
}

// Repeat lengths in scene metres. Project onto the actual face so the same
// brick course continues around corners and across different sized meshes.
const lengths={[brick]:1.22,[asphalt]:4.65,[flags]:2.7,[slab]:3.6}
export function addRelief(shader,name){
 if(!Object.hasOwn(lengths,name))return
 shader.uniforms.relief={value:scan(name,true)}
 shader.fragmentShader='uniform sampler2D relief;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 faceN=normalize(cross(dFdx(districtPos),dFdy(districtPos)));
   vec2 detailUV=(abs(faceN.y)>.6?districtPos.xz:abs(faceN.x)>.6?districtPos.zy:districtPos.xy)/${lengths[name]};
   vec3 albedo=texture2D(map,detailUV).rgb;
   vec2 reliefXY=texture2D(relief,detailUV).rg*2.-1.;
   float raking=dot(reliefXY,vec2(-.77,.64));
   diffuseColor.rgb*=albedo*clamp(1.+raking*${name===brick?'1.7':'1.13'},.45,1.66);
   ${name===asphalt?`
     float tyre=abs(abs(abs(districtPos.x)-2.65)-.86);
     diffuseColor.rgb*=.82+.21*smoothstep(.06,.37,tyre);
   `:''}
 `)
}

// Veins and joints break up the reflection of the glass roof or lanterns.
// Keep the existing painted inlays and the real mirrored shop silhouettes.
export function reflectiveFloor(shader,arcade){
 const stone=arcade?'marble_01':'brick_pavement_02'
 shader.uniforms.stoneColour={value:scan(stone)}
 shader.uniforms.stoneNormal={value:scan(stone,true)}
 shader.fragmentShader='uniform sampler2D stoneColour,stoneNormal;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 streetUV=districtPos.xz/${arcade?'4.':'3.2'};
   vec3 stoneRGB=texture2D(stoneColour,streetUV).rgb;
   vec2 normalRG=texture2D(stoneNormal,streetUV).rg*2.-1.;
   float lustre=clamp(1.-length(normalRG)*2.,.0,1.);
   float variation=texture2D(wear,districtPos.xz*.13).r;
   ${arcade?`
     outgoingLight*=mix(vec3(.69),stoneRGB*vec3(1.88,1.96,2.14),.86);
     float glass=exp(-.13*abs(districtPos.x-10.*sight.x/max(.12,sight.y)));
     vec3 glaze=localHour<.5?vec3(.16,.192,.23):localHour<1.5?vec3(.22,.087,.049):vec3(.016,.037,.086);
     if(localHour>1.5)outgoingLight*=vec3(.38,.43,.54);
     outgoingLight+=glaze*glass*lustre*groundAO;
     diffuseColor.a=clamp(.89-.22*lustre+.085*variation,.58,.97);
   `:`
     outgoingLight*=clamp(.21+stoneRGB*10.,vec3(.12),vec3(1.45));
     vec2 streetRay=reflect(-sight,normalize(vec3(.29*normalRG.x,1.,.29*normalRG.y))).xz;
     float glimmer=pow(max(0.,cos(1.24*districtPos.z+streetRay.y*13.)),8.);
     float pool=smoothstep(.29,.72,variation+.12*lustre);
     outgoingLight+=vec3(.21,.052,.018)*glimmer*pool*groundAO;
     diffuseColor.a=clamp(.98-pool*(.21+.2*lustre)-.08*lustre,.45,1.);
   `}
   #include <opaque_fragment>`)
}
