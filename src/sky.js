import * as T from 'three'
import {wearMap} from './surfaces.js'

// Horizontal displacement of a shadow per metre of height. The key light,
// sky, buildings and animated silhouettes all follow this direction.
const street=[[.68,.59],[-.63,1.35],[.34,-.54]]
const gallery=[[.29,-.37],[-.57,.87],[.19,-.23]]
export function shadowDrift(indoors,phase){
 return (indoors?gallery:street)[phase]
}

// The same directional sky drives the street and both courts. The dome
// follows the eye so the cloud layer stays at infinity when crossing the map.
export function daylight(stage){
 const key=street.map(([x,z])=>new T.Vector3(-x,1,-z).normalize())
 const dome=new T.Mesh(new T.SphereGeometry(118,32,20),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,
   uniforms:{noiseMap:{value:wearMap()},skyPhase:stage.userData.timeOfDay,skyKey:{value:key}},
   vertexShader:`varying vec3 dir;
     void main(){
       dir=position;
       gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
     }`,
   fragmentShader:`uniform sampler2D noiseMap;
     uniform float skyPhase;
     uniform vec3 skyKey[3];
     varying vec3 dir;
     void main(){
       vec3 d=normalize(dir);
       vec2 cloudUV=d.xz/max(.09,d.y+.085)*vec2(.165,.25);
       float mist=texture2D(noiseMap,cloudUV).r*.66+
                  texture2D(noiseMap,cloudUV*2.7).r*.24+
                  texture2D(noiseMap,cloudUV*8.).r*.1;
       float cloud=smoothstep(.47,.73,mist);
       vec3 air;
       if(skyPhase<.5){
         float sun=max(0.,dot(d,normalize(vec3(-.68,1.,-.59))));
         air=mix(vec3(.78,.825,.877),vec3(.162,.313,.568),smoothstep(-.21,.89,d.y));
         air=mix(air,vec3(.96,.97,1.),cloud*.41);
         air+=vec3(1.,.91,.76)*(.33*pow(sun,9.)+1.04*pow(sun,210.));
       }else if(skyPhase<1.5){
         // Light the sunward edges of a low bank of cloud, leaving the
         // underside muted against the late glow above the rooftops.
         float sun=clamp(dot(d,skyKey[1]),0.,1.);
         float edge=texture2D(noiseMap,cloudUV+skyKey[1].xz*.029).r;
         float rim=cloud*smoothstep(.015,.154,mist-edge);
         float haze=pow(sun,5.);
         air=mix(vec3(.95,.398,.182),vec3(.406,.223,.316),smoothstep(.01,.43,d.y));
         air=mix(air,vec3(.054,.105,.246),smoothstep(.23,.96,d.y));
         air+=vec3(.68,.325,.085)*haze;
         vec3 vapour=mix(vec3(.29,.134,.159),vec3(.083,.067,.13),smoothstep(.08,.8,d.y));
         vapour+=vec3(.78,.326,.094)*haze;
         air=mix(air,vapour,cloud*.75);
         air+=vec3(1.,.465,.136)*(rim*(.33+.86*haze)+(.67*pow(sun,54.)+1.7*pow(sun,640.))*(1.-cloud*.84));
       }else{
         // Light pollution warms the horizon. Only the brightest stars
         // pierce the haze, and clouds pass in front of the moon.
         float moon=clamp(dot(d,skyKey[2]),0.,1.);
         float halo=pow(moon,16.);
         float radius=length(d-skyKey[2]);
         air=mix(vec3(.122,.076,.083),vec3(.015,.032,.082),smoothstep(.0,.32,d.y));
         air=mix(air,vec3(.003,.008,.029),smoothstep(.22,.95,d.y));
         vec2 field=d.xz*(140./max(1.,1.+d.y));
         float star=texture2D(noiseMap,(floor(field)+.5)/512.).g;
         float sparkle=1.-smoothstep(.015,.135,length(fract(field)-.5));
         air+=vec3(.48,.61,.83)*smoothstep(.855,.998,star)*sparkle*smoothstep(.12,.68,d.y);
         air+=vec3(.43,.61,1.)*(.105*halo+.304*pow(moon,263.));
         float rock=texture2D(noiseMap,(d.xz-skyKey[2].xz)*11.).r;
         air+=vec3(.82,.89,1.)*(.77+.55*rock)*(1.-smoothstep(.015,.018,radius));
         vec3 vapour=vec3(.043,.063,.111)+vec3(.106,.125,.157)*halo;
         air=mix(air,vapour,cloud*.7*smoothstep(.0,.27,d.y));
       }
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
