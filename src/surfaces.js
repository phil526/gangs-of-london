import * as T from 'three'
import {fullLength} from './bounds.js'

// One repeatable material sample for all the districts. Store coarse wear,
// fine grit and thin drip marks separately so the glaze varies independently
// from the pigment. Mips keep the small marks stable down a long street.
let weather
export function wearMap(){
 if(weather)return weather
 const size=512,bytes=new Uint8Array(size*size*4)
 let seed=1953
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const fade=t=>t*t*(3-2*t)
 function noise(cols,rows=cols){
   const data=Float32Array.from({length:cols*rows},random)
   return (x,y)=>{
     x*=cols/size;y*=rows/size
     const i=x|0,j=y|0,k=(i+1)%cols,a=j*cols,b=(j+1)%rows*cols
     const u=fade(x-i),v=fade(y-j)
     return (data[a+i]*(1-u)+data[a+k]*u)*(1-v)+(data[b+i]*(1-u)+data[b+k]*u)*v
   }
 }
 const cloud=noise(5),patch=noise(13),chip=noise(47),drip=noise(174,6),stain=noise(39,3)
 for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++){
   bytes[i++]=116*cloud(x,y)+88*patch(x,y)+51*chip(x,y)
   bytes[i++]=176*random()+79*chip(x,y)
   bytes[i++]=168*drip(x,y)+87*stain(x,y)
   bytes[i++]=255
 }
 weather=new T.DataTexture(bytes,size,size)
 weather.wrapS=weather.wrapT=T.RepeatWrapping
 weather.generateMipmaps=true
 weather.magFilter=T.LinearFilter;weather.minFilter=T.LinearMipmapLinearFilter
 weather.needsUpdate=true
 return weather
}

// Baked contact shadows for fixed architecture only. Moving furniture
// and animated characters are shaded independently.
export function contacts(walls){
 const canvas=document.createElement('canvas'),scale=16
 canvas.width=52*scale;canvas.height=fullLength*scale
 const c=canvas.getContext('2d')
 c.fillStyle='white';c.fillRect(0,0,canvas.width,canvas.height)
 c.translate(canvas.width/2,canvas.height/2)
 for(const radius of [22,6]){
   c.fillStyle='#494949';c.shadowColor='#000000af';c.shadowBlur=radius
   for(const {x,z,w,d,prop} of walls)if(!prop)c.fillRect((x-w/2)*scale,(z-d/2)*scale,w*scale,d*scale)
 }
 const t=new T.CanvasTexture(canvas)
 return t
}

export const contactUV='vec2(52.,'+fullLength+'.)'
export const finishGLSL=`
 uniform sampler2D wear,contact;
 vec3 finishMaterial(vec3 base,vec3 pos,vec3 N,vec3 V,float height,float ao){
   vec2 face=abs(N.y)>.69?pos.xz:abs(N.x)>.69?pos.zy:pos.xy;
   vec3 coat=texture2D(wear,face*.357).rgb;
   float marks=coat.r*.61+coat.b*.39;
   float damp=(1.-smoothstep(.02,.98,height))*(1.-abs(N.y));
   float stain=smoothstep(.48,.84,marks)*(.17+damp*.57);
   vec3 erosion=texture2D(wear,face*.098).rgb;
   float runnel=smoothstep(.48,.82,erosion.b*.76+coat.b*.24);
   base*=.84+.29*erosion.r-runnel*(.16+damp*.14);
   base*=1.-.31*damp*(.42+marks);
   base*=vec3(.802+.275*coat.r+.12*coat.g-stain);
   base*=mix(.61+.39*ao,1.,smoothstep(.0,1.25,height));
   // Grazing highlights catch on the sides of projecting trim. A narrower
   // highlight tracks the brass and warm-painted edges.
   vec3 R=reflect(-V,N);
   float edge=pow(clamp(1.-dot(V,N),0.,1.),3.);
   float warm=smoothstep(.024,.25,base.r-base.b);
   float broad=pow(max(0.,R.y),6.);
   float trim=pow(max(0.,dot(R,vec3(.36,.8,-.48))),43.);
   vec3 sheen=mix(vec3(.57,.74,1.),vec3(1.,.73,.36),warm);
   return base+sheen*(.36+.92*coat.r)*(.018*edge+(.018+.083*warm)*broad+(.068+.28*warm)*trim)*ao;
 }
`
