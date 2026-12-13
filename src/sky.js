import * as T from 'three'
import {wearMap} from './surfaces.js'

// The same directional sky drives the street and both courts. The dome
// follows the eye so the cloud layer stays at infinity when crossing the map.
export function daylight(stage){
 const dome=new T.Mesh(new T.SphereGeometry(118,32,20),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,
   uniforms:{noiseMap:{value:wearMap()}},
   vertexShader:`varying vec3 dir;
     void main(){
       dir=position;
       gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
     }`,
   fragmentShader:`uniform sampler2D noiseMap;
     varying vec3 dir;
     void main(){
       vec3 d=normalize(dir);
       float sun=max(0.,dot(d,normalize(vec3(-.68,1.,-.59))));
       vec2 cloudUV=d.xz/max(.09,d.y+.085)*vec2(.165,.25);
       float mist=texture2D(noiseMap,cloudUV).r*.66+
                  texture2D(noiseMap,cloudUV*2.7).r*.24+
                  texture2D(noiseMap,cloudUV*8.).r*.1;
       float cloud=smoothstep(.47,.73,mist);
       vec3 air=mix(vec3(.78,.825,.877),vec3(.162,.313,.568),smoothstep(-.21,.89,d.y));
       air=mix(air,vec3(.96,.97,1.),cloud*.41);
       air+=vec3(1.,.91,.76)*(.33*pow(sun,9.)+1.04*pow(sun,210.));
       gl_FragColor=vec4(air,1.);
       #include <colorspace_fragment>
     }`
 }))
 dome.renderOrder=-10;stage.add(dome)
 stage.background=new T.Color(0xdbe4ec)
 stage.add(new T.HemisphereLight(0xd8e8ff,0xd5c4b6,1.83))
 const sun=new T.DirectionalLight(0xffedcf,2.48)
 sun.position.set(-6.8,10,-5.9);stage.add(sun)
}
