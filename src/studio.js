import * as T from 'three'
import {character} from './cast.js'
import {factions,teamSize} from './factions.js'
const el=s=>document.querySelector(s)
const canvas=el('canvas'),slider=el('input'),portrait=el('#portrait')
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.03,15)
const key=new T.DirectionalLight(0xffe5ce,2.14),rim=new T.DirectionalLight(0xffe6c1,3.32)
key.position.set(3,4,4);rim.position.set(-2,3,-3)
scene.add(key,rim,new T.HemisphereLight(0xf6fbff,0xaaa9be,1.84))
const models=new Map()
let model,num=2*teamSize,angle=.44,drag=null
function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!model||!w||!h)return
 const dpr=Math.min(devicePixelRatio*1.35,2,Math.sqrt(3200000/(w*h)))
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr))renderer.setSize(Math.round(w*dpr),Math.round(h*dpr),false)
 model.a.rotation.y=angle
 // Freeze the idle pose between blinks.
 model.lod(2,.12,.03,.63,.12,0,0,0,0,0,9.9)
 model.project(model,0,0,false)
 const z=+slider.value/100,tall=w/h<.8,close=T.MathUtils.smoothstep(z,.45,1)
 portrait.setAttribute('aria-pressed',z===1)
 // Track the head as the torso turns, allowing for the Punks' taller spikes.
 const focusY=Math.floor(num/teamSize)===9?.75:.725
 const head=model.p.localToWorld(new T.Vector3(0,focusY,.059))
 const top=matchMedia('(orientation: portrait)').matches?Math.min(110,h*.29):0
 const distance=model.a.scale.y*Math.max(1.11*h/(h-top),.98*h/w)
 const target=new T.Vector3(0,.866+.622*z+(tall?.158:0),0).lerp(head,close)
 camera.position.set(0,1.23+.34*z,(4.65-2.85*z)*(tall?1.18:1))
 camera.position.lerp(head.add(new T.Vector3(0,.036,distance)),close)
 camera.lookAt(target)
 camera.setViewOffset(w,h,top?0:-w*.1*close,-top*.5*close,w,h)
 renderer.render(scene,camera)
}
function select(n){
 const count=factions.length*teamSize
 num=(n+count)%count
 const team=Math.floor(num/teamSize),id=num%teamSize,f=factions[team]
 if(model)scene.remove(model.a)
 if(!models.has(num)){
   const m=character(team,id)
   m.p.rotation.set(.062,-.23,.013)
   m.p.position.y=.872
   for(let j=0;j<2;j++){
     const s=j*2-1
     m.legs[j].position.y=.872
     m.legs[j].rotation.set(-.247+.122*s,0,s*.132,'ZXY')
     m.knees[j].rotation.x=.49
     m.feet[j].rotation.set(-.49-m.legs[j].rotation.x,0,-s*.132)
   }
   models.set(num,m)
 }
 model=models.get(num);scene.add(model.a)
 document.body.style.setProperty('--accent',f.color)
 el('h1').textContent=f.names[id]
 el('p').textContent=f.name+'    /    0'+(id+1)+' OF 0'+teamSize
 document.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',i===team))
 draw()
}
async function init(){
 await Promise.all([document.fonts.load('20px D'),document.fonts.load('20px B')])
 factions.forEach((f,i)=>{
   const b=document.createElement('button');b.textContent=f.name
   b.onclick=()=>select(i*teamSize);el('nav').append(b)
 })
 el('#prev').onclick=()=>select(num-1)
 el('#next').onclick=()=>select(num+1)
 el('#turn').onclick=()=>{angle+=Math.PI;draw()}
 portrait.onclick=()=>{slider.value=slider.value===slider.max?slider.defaultValue:slider.max;draw()}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e.clientX}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onpointermove=e=>{
   if(drag===null)return
   angle+=(e.clientX-drag)*.012;drag=e.clientX;draw()
 }
 canvas.onwheel=e=>{e.preventDefault();slider.value=+slider.value-.076*e.deltaY;draw()}
 slider.oninput=draw
 document.onkeydown=e=>{
   if(e.target===slider)return
   if(e.key==='ArrowLeft')select(num-1)
   if(e.key==='ArrowRight')select(num+1)
 }
 // Shared portrait links open the requested character in close-up.
 const name=new URLSearchParams(location.search).get('portrait')
 const member=factions.flatMap(f=>f.names).indexOf(name)
 if(member!==-1){num=member;slider.value=slider.max}
 select(num);new ResizeObserver(draw).observe(canvas.parentNode)
}
init()
