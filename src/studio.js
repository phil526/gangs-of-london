import * as T from 'three'
import {character} from './cast.js'
import {factions,teamSize} from './factions.js'
const el=s=>document.querySelector(s)
const canvas=el('canvas'),slider=el('input')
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
 const z=+slider.value/100,portrait=w/h<.8
 const y=.866+.622*z+(portrait?.158:0)
 camera.aspect=w/h
 camera.position.set(0,1.23+.34*z,(4.65-2.85*z)*(portrait?1.18:1))
 camera.lookAt(0,y,0);camera.updateProjectionMatrix()
 model.a.rotation.y=angle
 model.lod(2,.12,.03,.63,.12,0,0,0,0,0,.9)
 model.project(model,0,0,false)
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
 select(num);new ResizeObserver(draw).observe(canvas.parentNode)
}
init()
