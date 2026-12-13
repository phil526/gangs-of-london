import * as T from 'three'
import {fullLength} from './bounds.js'

// Record actual fixture positions before the static batches are merged.
// The light pools take one texture sample, regardless of the lamp count.
export function fixture(stage,x,y,z,radius,color='#ff9c43',halo=1){
 const lamps=stage.userData.fixtures??=[]
 lamps.push({x,y,z,radius,color,halo})
}

export function streetLights(stage,lamps=stage.userData.fixtures){
 if(!lamps?.length)return
 const canvas=document.createElement('canvas')
 canvas.width=52*6;canvas.height=fullLength*6
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='black';ctx.fillRect(0,0,canvas.width,canvas.height)
 ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(6,-6)
 ctx.globalCompositeOperation='lighter'
 const centres=[],tints=[],sizes=[]
 for(const {x,y,z,radius,color,halo} of lamps){
   const falloff=ctx.createRadialGradient(x,z,0,x,z,radius)
   falloff.addColorStop(0,color)
   falloff.addColorStop(.38,color+'9c')
   falloff.addColorStop(.78,color+'19')
   falloff.addColorStop(1,color+'00')
   ctx.fillStyle=falloff;ctx.fillRect(x-radius,z-radius,2*radius,2*radius)
   if(!halo)continue
   centres.push(x,y,z);sizes.push(halo)
   new T.Color(color).lerp(new T.Color(0xffebbf),.28).toArray(tints,tints.length)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(centres,3))
 geometry.setAttribute('tint',new T.Float32BufferAttribute(tints,3))
 geometry.setAttribute('diameter',new T.Float32BufferAttribute(sizes,1))
 // A single depth-tested draw for the halos. Keep the small glow close to
 // the glass and let intervening walls hide it naturally.
 const material=new T.ShaderMaterial({
   uniforms:{hour:stage.userData.timeOfDay,heightPx:{value:1}},
   blending:T.AdditiveBlending,transparent:true,depthWrite:false,
   vertexShader:`attribute vec3 tint; attribute float diameter;
    uniform float hour,heightPx;
    varying vec3 glow;
    void main(){
      vec4 eye=modelViewMatrix*vec4(position,1.);
      float range=max(.5,-eye.z);
      glow=tint*(hour>1.5?1.:.48)*(1.-smoothstep(21.,54.,range));
      eye.xyz-=normalize(eye.xyz)*.32;
      gl_Position=projectionMatrix*eye;
      gl_PointSize=clamp(diameter*heightPx*projectionMatrix[1][1]/range,2.,178.);
    }`,
   fragmentShader:`varying vec3 glow;
    void main(){
      vec2 d=gl_PointCoord*2.-1.;
      float r=dot(d,d);
      if(r>1.)discard;
      float fog=.29*exp(-5.*r)+.58*exp(-44.*r)+.67*exp(-178.*r);
      gl_FragColor=vec4(glow*fog,1.);
      #include <colorspace_fragment>
    }`
 })
 const lights=new T.Points(geometry,material)
 lights.onBeforeRender=renderer=>{material.uniforms.heightPx.value=renderer.domElement.height}
 stage.add(lights)
 return {map,lights}
}
