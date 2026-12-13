// Static wear follows the bay layout. The same texture is shared between
// levels, reflected north/south so the individual repairs don't repeat.
import * as T from 'three'
import {slab,asphalt,scan} from './materials.js'

function pattern(width,height,draw){
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 let seed=1207
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 draw(canvas.getContext('2d'),random)
 const map=new T.CanvasTexture(canvas)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=4
 return map
}

// Cast concrete, four shuttering panels per repeat. Thin raised edges from
// the mould, recessed tie holes, aggregate pits and streaks below each tie.
let shuttering
function formwork(){
 return shuttering??=pattern(512,512,(c,rand)=>{
   for(const x of [0,256])for(const y of [0,256]){
     const tone=208+rand()*30
     c.fillStyle='rgb('+tone+','+tone+','+tone+')'
     c.fillRect(x,y,256,256)
     for(let j=0;j<110;j++){
       c.fillStyle=rand()<.66?'#5947380a':'#ffffff19'
       c.fillRect(x+rand()*251,y,1+rand()*5,256)
     }
     for(const i of [45,211])for(const j of [45,211]){
       const u=x+i,v=y+j
       for(let k=0;k<12;k++){
         c.fillStyle='#6442290b'
         c.fillRect(u-5+rand()*10,v,1+rand()*2,rand()*44)
       }
       for(const [r,off,ink] of [[6,1,'#fffbed'],[5,0,'#908a80'],[3.6,-.4,'#565256'],[2.9,.8,'#9c9994']]){
         c.beginPath();c.arc(u,v+off,r,0,Math.PI*2);c.fillStyle=ink;c.fill()
       }
     }
     c.fillStyle='#6a655e'
     c.fillRect(x,y,2,256);c.fillRect(x,y,256,2)
     c.fillStyle='#f9efde'
     c.fillRect(x+2,y,1,256);c.fillRect(x,y+2,256,1)
   }
   for(let i=0;i<7500;i++){
     const x=rand()*512,y=rand()*512,r=.5+rand()**6*2.7
     c.fillStyle='#fffbe770';c.fillRect(x,y+.78,r,r)
     c.fillStyle=i%5?'#514d4754':'#49453fa0';c.fillRect(x,y,r,r)
   }
 })
}

// A single linear RGB lookup stores rubber, oil and repairs independently.
// Canvas units are metres, with positive Z towards the foot of the map.
let tracks
function traffic(){
 return tracks??=pattern(768,1792,(c,rand)=>{
   c.fillStyle='black';c.fillRect(0,0,768,1792)
   c.translate(384,896);c.scale(16,-16)
   c.globalCompositeOperation='lighter'
   function tyre(x,z,u,v,a,b,endX,endZ,density){
     const fade=c.createLinearGradient(x,z,endX,endZ)
     const ink='rgba(255,0,0,'+density+')'
     fade.addColorStop(0,'transparent');fade.addColorStop(.3,ink)
     fade.addColorStop(.72,ink);fade.addColorStop(1,'transparent')
     c.strokeStyle=fade
     c.beginPath();c.moveTo(x,z);c.bezierCurveTo(u,v,a,b,endX,endZ)
     c.globalAlpha=.24;c.lineWidth=.53;c.stroke()
     c.globalAlpha=.74;c.lineWidth=.221;c.stroke()
     c.globalAlpha=.4;c.lineWidth=.088;c.stroke()
     c.globalAlpha=1
   }
   function oil(x,z,r){
     const dye=c.createRadialGradient(x,z,0,x,z,r)
     dye.addColorStop(0,'#00bd00');dye.addColorStop(.61,'#005400');dye.addColorStop(1,'#000000')
     c.fillStyle=dye;c.fillRect(x-r,z-r,2*r,2*r)
     c.fillStyle='#006200'
     for(let i=0;i<13;i++){
       c.beginPath();c.arc(x+(rand()-.5)*r*2.6,z+(rand()-.5)*r*2.6,.026+rand()*.092,0,Math.PI*2);c.fill()
     }
   }
   for(const s of [-1,1]){
     for(const end of [-1,1]){
       for(const t of [-.79,.79]){
         // Two-way centre aisle, then the sweep around to each ramp.
         const x=s*(1.52+t),outer=s*(14.08+t)
         tyre(x,55*end,x+.43,12*end,x-.36,-28*end,x,-54*end,.29)
         tyre(outer,end*13,outer+.31,end*31,outer-.08,end*(45+t),s*(6+t),end*(46+t),.43)
         tyre(x,end*9,x,end*(18+t),s*6,end*(17.37+t),s*17,end*(17.37+t),.47)
         tyre(x,end*33,x,end*(43+t),s*8,end*(44+t),s*20,end*(44+t),.38)
       }
       for(const bay of [1.667,5,8.333,11.667,23.333,26.667,30,33.333,36.667]){
         const z=bay*end
         if(rand()<.74)oil(s*(4.35+rand()*2.85),z+rand()-.5,.24+rand()*.62)
         const dir=rand()<.5?-1:1,density=.18+rand()*.37
         for(const t of [-.8,.8]){
           const x=s*(1.3+t),b=z-dir*t
           tyre(x,z-7*dir,x,z-2*dir,s*2.7,b,s*7.9,b,density)
         }
       }
     }
   }
   // Bitumen patches, broken edges and narrow tar-filled cracks.
   for(let i=0;i<45;i++){
     const x=rand()*46-23,z=rand()*108-54,w=.4+rand()*2.8,h=.31+rand()*2.4
     c.lineWidth=.065;c.strokeStyle='#00006c';c.fillStyle='#000039'
     c.fillRect(x,z,w,h);c.strokeRect(x,z,w,h)
     c.beginPath();c.moveTo(x,z)
     for(let k=1;k<=13;k++)c.lineTo(x-k*.16,z+rand()*.29-k*.078)
     c.stroke()
   }
 })
}

// Expose the concrete underside of the rooftop slab. World-space projection
// keeps formwork and joints continuous across adjacent meshes.
export function westfieldRelief(shader,name){
 if(name!==slab&&name!==asphalt)return
 shader.uniforms.relief={value:scan(name,true)}
 shader.uniforms.shuttering={value:formwork()}
 shader.fragmentShader='uniform sampler2D relief,shuttering;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 face=normalize(cross(dFdx(districtPos),dFdy(districtPos)));
   if(face.y>.92${name===slab?'&&districtPos.y<.05':''}){
     vec2 uvDeck=districtPos.xz/${name===slab?'3.6':'4.65'};
     vec3 aggregate=texture2D(map,uvDeck).rgb;
     vec2 dents=texture2D(relief,uvDeck).rg*2.-1.;
     float rake=dot(dents,vec2(-.77,.64));
     diffuseColor.rgb*=aggregate*clamp(1.+rake*1.66,.45,1.7);
   }else{
     vec2 plane=abs(face.y)>.69?districtPos.xz:abs(face.x)>.69?districtPos.zy:districtPos.xy;
     vec3 shutter=texture2D(shuttering,plane/vec2(3.,2.4)+vec2(.33,.04)).rgb;
     vec3 streak=texture2D(wear,plane*vec2(.26,.104)).rgb;
     float grime=smoothstep(.51,.78,streak.b*.76+streak.r*.24);
     diffuseColor.rgb*=shutter*(.94+.24*streak.g)*(1.-grime*vec3(.23,.27,.31));
     if(face.y<-.9)diffuseColor.rgb*=.47;
   }
 `)
}

export function bindTraffic(shader){
 shader.uniforms.traffic={value:traffic()}
 shader.fragmentShader='uniform sampler2D traffic;\n'+shader.fragmentShader
}

export const deckWear=`
 vec2 wearAt=districtPos.xz;
 vec3 useMap=texture2D(traffic,.5+wearAt/vec2(48.,rooftop?-112.:112.)).rgb;
 vec2 chip=texture2D(wear,wearAt*.72).rg;
 float rubber=useMap.r*(.56+.78*chip.g);
 float oil=smoothstep(.08,.64,useMap.g+.29*(grit.r-.49)+.1*(chip.g-.5));
 float repair=useMap.b*(.76+.52*chip.r);
 // Saw-cut panels on the lower slab and sealed movement joints on top.
 vec2 spacing=rooftop?vec2(12.,16.):vec2(6.2,5.);
 vec2 joint=abs(fract(wearAt/spacing+vec2(0.,.5))-.5)*spacing;
 float gap=ramp?abs(fract(wearAt.y*2.8)-.5)*.357:min(joint.x,joint.y);
 float width=min(.31,max(.004,fwidth(gap)*.56));
 float seal=(1.-smoothstep(-width,width,gap-.023))*min(1.,.038/width);
 float lip=(1.-smoothstep(-width,width,abs(gap-.045)-.015))*min(1.,.026/width);
 if(ramp){seal*=.47;lip*=.48;}
 float paint=step(.005,relativeHeight);
 float abrasion=smoothstep(.46,.69,.54*chip.g+.46*chip.r+rubber*.38);
 outgoingLight=mix(outgoingLight,vec3(.044,.047,.049),paint*abrasion*.82);
 outgoingLight*=max(.19,1.-rubber*.68-repair*.61-oil*.56);
 outgoingLight*=1.-seal*.8+lip*.24;
 finish=clamp(finish*(1.-.48*seal-.34*repair)+oil*.64,.0,1.);
`
