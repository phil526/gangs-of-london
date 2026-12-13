import {carSpecs} from './motorcars.js'
import {cash,money} from './progression.js'
import {clamp,deliveryFee,district,distance,roads,route} from './drive-sim.js'

const {PI,cos,sin,abs}=Math,rad=PI/180
export const driveMarkup=`
 <canvas id="driveScene" aria-label="West End driving view"></canvas>
 <section id="drive-load" class="full"><div class="kicker">Gangs of London</div><div class="dh">Loading West End…</div></section>
 <section id="garage" hidden class="full">
   <div id="garage-panel">
     <div id="garage-intro"><div class="kicker">Open world &nbsp; / &nbsp; London W1</div>
     <h2><i class="slash"></i>WEST END</h2><p>Stop in the ring to deliver to rival crews, or explore in Free Drive. Watch for police patrols.</p></div>
     <div id="drive-cars"></div>
     <div class="drive-actions"><button id="drive-back">Back</button><button id="depart-drive" class="drive-primary">Drive <span>❯❯</span></button></div>
   </div>
   <div id="drive-preview"><div class="thin" id="drive-stats"></div><b id="drive-title"></b></div>
   <div class="tools car-controls"><button id="weather"></button><button id="spin">Rotate ↻</button></div>
 </section>
 <section id="drive-hud" class="full" hidden>
   <div id="district-tag"><div class="dh"><i class="slash"></i><b id="street-name"></b><span>WEST END</span></div>
     <button class="mission" id="job"><span id="mission-crew"></span><b id="mission-name"></b><span id="mission-fee"></span></button>
   </div>
   <div id="drive-nav"><b>↑</b><span></span></div>
   <div class="hud-tools"><div class="tools"><span id="drive-cash"></span><button id="view-car">Cam</button><button id="drive-pause" aria-label="Pause drive"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M6 3V15M12 3V15" style="stroke-width:3"/></svg></button></div>
   <div class="thin" id="drive-count"></div></div>
   <div id="drive-event" role="status" hidden><b></b><small></small></div>
   <div id="drive-status" hidden><span></span><i></i></div>
   <button id="mini" aria-label="Open route map"><canvas width="420" height="420"></canvas></button>
   <div id="dial"><canvas width="400" height="400"></canvas><span id="gear"></span><b id="drive-speed">0</b><span class="thin">MPH</span><span id="drive-model"></span></div>
   <div id="drive-help"></div>
   <div id="pedals" hidden>
     <div><button data-drive="KeyA" aria-label="Left">◀︎</button><button data-drive="KeyD" aria-label="Right">▶︎</button><button class="minor" data-drive="Space">Slide</button></div>
     <div><button class="minor" data-drive="KeyC">Rear</button><button data-drive="KeyS" aria-label="Brake and reverse">▼</button><button data-drive="KeyW" class="go" aria-label="Accelerate">▲</button></div>
   </div>
 </section>
 <section id="roadbook" class="full" hidden>
   <div><div class="plan"><canvas width="700" height="700" id="route-map" aria-label="West End map"></canvas></div>
   <div class="pages">
     <div class="kicker" id="drive-summary"></div><h2>ROUTE MAP</h2><div id="routes"></div>
     <p id="drive-guide"></p>
     <div class="drive-menu"><button id="garage-link">Garage</button><button id="drive-reset">Reset car</button><button id="drive-quit">Main menu</button></div>
     <div class="drive-actions"><button class="drive-primary" id="resume-drive">Resume <span>❯❯</span></button></div>
   </div></div>
 </section>`

function map(canvas,s,full){
 const g=canvas.getContext('2d'),p=s.p,job=s.jobs[s.selected],size=canvas.width
 const sc=full?.74:1.38,half=size/2
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,size,size)
 g.translate(half,half)
 if(!full)g.rotate(-p.yaw)
 g.scale(sc,sc)
 if(!full)g.translate(-p.x,-p.z)
 g.fillStyle='#18293b';g.fillRect(-411,-411,822,822)
 function line(points,color,w){
   g.strokeStyle=color;g.lineWidth=w;g.beginPath()
   for(const q of points)g.lineTo(q.x,q.z)
   g.stroke()
 }
 for(const r of roads){
   const c=abs(r)===400?'#59748b':'#435e74'
   line([{x:r,z:-400},{x:r,z:400}],c,13)
   line([{x:-400,z:r},{x:400,z:r}],c,13)
 }
 if(full){
   g.textAlign='center';g.fillStyle='#9bafc5';g.font='21px B'
   for(const [x,z,title] of [[-249,-149,'MAYFAIR'],[-50,-240,'SOHO'],[150,-150,'CHINATOWN'],[-47,53,'PICCADILLY'],[240,50,'COVENT GARDEN'],[50,246,'TRAFALGAR'],[247,355,'STRAND']])g.fillText(title,x,z)
 }
 if(job){
   const path=route(p,job)
   g.lineCap='round';g.lineJoin='round'
   line(path,'#4b3517',full?12:9);line(path,'#ffd02a',full?7:5)
 }
 for(const car of s.cars){
   if(car.kind!=='police'&&full)continue
   const police=car.kind==='police'
   g.fillStyle=car.pursuing&&s.time%1<.5?'#ff4961':police?'#54d5ff':'#90a3b7'
   g.beginPath();g.arc(car.x,car.z,police?6:2.4,0,2*PI);g.fill()
 }
 for(const [i,q] of s.jobs.entries()){
   if(q.done)continue
   const scale=full?1:q===job?Math.min(1,133/Math.max(1,distance(p,q))):1
   const x=p.x+(q.x-p.x)*scale,z=p.z+(q.z-p.z)*scale
   g.fillStyle=q.color;g.strokeStyle=q===job?'#ffffff':'#111a28';g.lineWidth=full?4:2
   g.beginPath();g.arc(x,z,full?18:q===job?9:5,0,PI*2);g.fill();g.stroke()
   if(full){g.fillStyle='#071122';g.font='26px D';g.fillText(i+1,x,z+9)}
 }
 g.translate(p.x,p.z);g.rotate(p.yaw)
 g.fillStyle='white';g.strokeStyle='#0b1b33';g.lineWidth=2.6
 g.beginPath();g.moveTo(0,-15);g.lineTo(10,11);g.lineTo(0,7);g.lineTo(-10,11);g.closePath();g.fill();g.stroke()
 if(!full){
   g.setTransform(1,0,0,1,half,half)
   g.fillStyle='white';g.font='22px B';g.textAlign='center'
   g.fillText('N',-sin(p.yaw)*185,8-cos(p.yaw)*185)
 }
}
function gauge(canvas,mph,top){
 const ctx=canvas.getContext('2d'),start=129*rad,end=411*rad
 ctx.setTransform(1,0,0,1,200,200);ctx.clearRect(-200,-200,400,400)
 const progress=Math.min(1,mph/top)
 const arc=(to,width,r,col)=>{
   ctx.strokeStyle=col;ctx.lineWidth=width;ctx.beginPath()
   ctx.arc(0,0,r,start,start+to*(end-start));ctx.stroke()
 }
 arc(1,5,178,'#dbe5ef88')
 arc(Math.max(.015,progress),12,178,'#ffc827')
 for(let i=0;i<=50;i++){
   const a=start+i*(end-start)/50
   ctx.beginPath();ctx.strokeStyle=i>=44?'#ff7267':'#fff'
   ctx.lineWidth=i%5?1.4:4
   ctx.moveTo(164*cos(a),164*sin(a))
   ctx.lineTo((i%5?158:147)*cos(a),(i%5?158:147)*sin(a))
   ctx.stroke()
 }
 const q=start+(end-start)*progress
 ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.beginPath()
 ctx.moveTo(145*cos(q),145*sin(q));ctx.lineTo(190*cos(q),190*sin(q));ctx.stroke()
}
export function drivingHUD(root,s,touch){
 const $=id=>root.querySelector('#'+id)
 const elements=Object.fromEntries([...root.querySelectorAll('[id]')].map(o=>[o.id,o]))
 function set(id,text){if(elements[id].textContent!==text)elements[id].textContent=text}
 $('drive-cars').innerHTML=carSpecs.map((spec,i)=>'<button data-car="'+i+'" style="--paint:#'+spec.color.toString(16).padStart(6,'0')+'"><i></i><span><b>'+spec.name+'</b><small>'+spec.description+'</small></span><em>'+spec.mph+' <small>MPH</small></em></button>').join('')
 $('pedals').hidden=!touch
 let timeout=0,oldSpeed=-1,oldCar=-1,oldPad
 function notice(title,subtitle='',duration=2.5){
   timeout=s.time+duration
   const el=$('drive-event');el.hidden=false
   el.firstElementChild.textContent=title;el.lastElementChild.textContent=subtitle
   el.lastElementChild.hidden=!subtitle
 }
 function showCar(index,rain){
   root.querySelectorAll('[data-car]').forEach((el,i)=>el.setAttribute('aria-pressed',i===index))
   const car=carSpecs[index]
   set('drive-title',car.name)
   set('drive-stats',car.mph+' MPH   /   0–60 IN '+(26.83/car.accel).toFixed(1)+' S')
   set('weather',rain?'Rain on':'Rain off')
 }
 function plan(pad){
   set('drive-summary','Circuit '+(s.lap+1)+'   /   '+s.done+' delivered   /   '+money(s.earned)+' earned')
   $('routes').innerHTML=s.jobs.map((j,i)=>'<button style="--team:'+j.color+'" data-route="'+i+'" aria-pressed="'+(s.selected===i)+'" '+(j.done?'disabled':'')+'><span><small>'+(i+1)+'   '+j.crew+'</small>'+j.name+'</span>'+(j.done?'PAID':money(deliveryFee(s,j)))+'</button>').join('')+
   '<button style="--team:#9db5ca" data-route="-1" aria-pressed="'+(s.selected<0)+'">Free drive <span>No route</span></button>'
   set('drive-guide',(touch?'Arrows to steer, accelerate and reverse. Tap the map to choose a drop.':pad?'RT to drive, LT to brake or reverse, A to slide, Y for camera.':'WASD or arrows to drive. Space to slide, V for camera, M for map.')+' Stop in the ring to deliver. Crashes or speeds over 40 mph can start a pursuit. A police stop ends your streak.')
   $('garage-link').disabled=s.alert
   set('drive-reset',s.alert?'Pull over':'Reset car')
   map($('route-map'),s,true)
 }
 function draw(index,pad){
   const p=s.p,job=s.jobs[s.selected],n=$('drive-nav'),status=$('drive-status')
   if(oldPad!==pad){
     oldPad=pad
     const hints=pad?['RT Drive','LT Brake','A Slide','Y Camera','View Map']:['WASD Drive','Space Slide','V Camera','M Map','Esc Pause']
     $('drive-help').innerHTML=hints.map(h=>'<span><b>'+h.split(' ')[0].toUpperCase()+'</b>'+h.split(' ')[1].toUpperCase()+'</span>').join('')
   }
   set('street-name',district(p.x,p.z))
   set('drive-cash',money(cash()));set('drive-count',s.jobs.filter(j=>j.done).length+' / 5 DROPS   ·   ×'+s.streak+' STREAK')
   $('job').style.setProperty('--team',job?.color||'#87f2ff')
   set('mission-crew',job?job.crew+'   /   '+job.contact:'WEST END')
   set('mission-name',job?.name||'Free drive')
   set('mission-fee',job?'Drop-off   ·   '+money(deliveryFee(s,job)):'Open route map')
   $('drive-hud').classList.toggle('alert',s.alert)
   $('drive-event').hidden=s.time>=timeout
   n.hidden=!job
   const d=job?distance(p,job):Infinity
   if(job){
     const path=route(p,job)
     const goal=path.slice(1).find(q=>distance(q,p)>10)||job
     const heading=Math.atan2(goal.x-p.x,p.z-goal.z)-p.yaw
     n.firstElementChild.style.transform='rotate('+heading+'rad)'
     n.lastElementChild.textContent=Math.round(path.slice(1).reduce((a,q,i)=>a+distance(path[i],q),0))+' m'
   }
   status.hidden=!s.alert&&d>30
   if(!status.hidden){
     status.style.setProperty('--status',s.alert?'#ff5362':'#ffd320')
     status.firstElementChild.textContent=s.alert?(s.stop>0?'PULLING OVER':s.escape?'LOSING POLICE':'POLICE PURSUIT'):
       s.hold?'HANDING OVER':d>6.8?'STOP IN THE RING':'BRAKE TO DELIVER'
     status.lastElementChild.style.width=(100*clamp(s.alert?(s.escape?s.escape/4:s.stop/2.4):s.hold/1.05,0,1))+'%'
   }
   const speed=Math.round(abs(p.speed)*2.237),car=carSpecs[index]
   set('drive-speed',String(speed).padStart(3,'0'))
   $('drive-speed').style.color=abs(p.speed)>18?'#ffbe42':''
   set('gear',p.speed<-.3?'R':speed<1?'N':car.electric?'D':String(Math.min(7,1+Math.floor(speed/28))))
   set('drive-model',car.name)
   if(speed!==oldSpeed||oldCar!==index)gauge($('dial').firstElementChild,speed,car.mph)
   oldSpeed=speed;oldCar=index
   map($('mini').firstElementChild,s,false)
 }
 return {notice,showCar,plan,draw}
}
