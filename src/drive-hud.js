import {seatsNear,magazine} from './on-foot.js'
import {physical,label,hint} from './bindings.js'
import {carSpecs} from './car-specs.js'
import {cash,money,ownsCar,sessionOnly} from './progression.js'
import {clamp,deliveryFee,district,distance,roads,route,speeding,speedLimitMph} from './drive-sim.js'
import {first,last,endsAtQuay} from './street-props.js'
import {halls,inside,nearby,countVisits,starPosition,starRunning} from './night-spots.js'
import {phoneTime,phoneValue} from './street-rides.js'

const {PI,cos,sin,abs}=Math,rad=PI/180
export const driveMarkup=`
 <canvas id="driveScene" aria-label="West End open world"></canvas>
 <section id="drive-load" class="full"><div class="kicker">Gangs of London</div><div class="dh">Loading West End…</div></section>
 <section id="garage" hidden class="full">
   <div id="garage-panel">
     <div id="garage-intro"><div class="kicker">Open world &nbsp; / &nbsp; London</div>
     <h2><i class="slash"></i>WEST END</h2>
     <p>Deliver for the crews or explore on foot. Ride an e-bike or scooter and beat rival riders to the gold phones.</p></div>
     <div class="garage-wallet"><span>Garage <b id="garage-count"></b></span>
       <span>Cash <b id="garage-cash" aria-live="polite"></b></span></div>
     <div id="drive-cars"></div>
     <button id="drive-start" aria-label="Change starting location">
       <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10Q20 15 12 22Q4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/></svg>
       Start <b id="drive-origin">Piccadilly</b><span>❯</span>
     </button>
     <div class="drive-actions"><button id="drive-back">Back</button><button id="depart-drive" class="drive-primary"><span id="garage-action"></span><span id="garage-arrow" aria-hidden="true">❯❯</span></button></div>
     <div id="garage-note" role="status"></div>
   </div>
   <div id="drive-preview"><div class="thin" id="drive-stats"></div><b id="drive-title"></b></div>
   <div class="tools car-controls"><button id="weather"></button><button id="spin">Rotate ↻</button></div>
 </section>
 <dialog id="garage-purchase" aria-labelledby="garage-question" aria-describedby="garage-terms">
   <div class="kicker">West End &nbsp; / &nbsp; Garage</div>
   <h2 id="garage-question"></h2>
   <p id="garage-terms"></p>
   <div class="garage-price"><span>Cash</span><b id="garage-before"></b></div>
   <div class="garage-price"><span>Car price</span><b id="garage-cost"></b></div>
   <div class="garage-price garage-after"><span>Cash remaining</span><b id="garage-remaining"></b></div>
   <div class="drive-actions"><button id="garage-cancel">Cancel</button><button id="garage-confirm" autofocus class="drive-primary">Buy car</button></div>
 </dialog>
 <section id="drive-hud" class="full" hidden>
   <div id="district-tag"><div class="dh"><i class="slash"></i><b id="street-name"></b><span>LONDON</span></div>
     <button class="mission" id="job"><span id="mission-crew"></span><b id="mission-name"></b><span id="mission-fee"></span></button>
   </div>
   <div id="drive-nav"><b>↑</b><span></span></div>
   <div class="hud-tools"><div class="tools"><span id="drive-cash"></span><button id="vehicle-toggle"><b></b><span id="vehicle-label">Get out</span></button><button id="view-car">Cam</button><button id="drive-pause" aria-label="Pause drive"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M6 3V15M12 3V15" style="stroke-width:3"/></svg></button></div>
   <div class="thin" id="drive-count"></div></div>
   <div id="drive-event" role="status" hidden><b></b><small></small></div>
   <div id="drive-status" hidden><span></span><i></i></div>
   <div id="phone-run" hidden><span></span><i></i></div>
   <button id="mini" aria-label="Open route map"><canvas width="420" height="420"></canvas></button>
   <div id="dial"><canvas width="400" height="400"></canvas><span id="gear"></span><b id="drive-speed">0</b><span class="thin">MPH</span><span id="drive-model"></span></div>
   <div id="drive-help"></div>
   <div id="on-foot" hidden>
     <button id="spot-use" hidden></button>
     <div id="star-run" hidden><div id="star-score"></div><div><b>★</b></div></div>
     <div id="walk-cross" aria-hidden="true"><i></i><svg viewBox="-20 -20 40 40"><path d="M0 -14V-8M0 8V14M-14 0H-8M8 0H14"/></svg></div>
     <div id="walk-kit"><span id="walk-stance" class="thin">Sidearm</span><div><b id="walk-ammo"></b><span id="walk-mag"></span></div><i></i></div>
     <div id="walk-pad" hidden>
       <button id="walk-stick" aria-label="Move on foot"><i></i></button>
       <button id="walk-aim" aria-pressed="false">Aim</button>
       <button id="walk-crouch" aria-pressed="false" aria-label="Crouch or stand, tap during a sprint to slide, hold to go prone">Crouch</button>
       <button id="walk-fire">Fire</button>
       <button id="walk-load">Load</button>
     </div>
   </div>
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

function floorPlan(g,h,s,p){
 // North is to the top before the same heading rotation as the street map.
 g.fillStyle='#081b2a';g.fillRect(-340,-340,680,680)
 g.scale(8.5,8.5);g.translate(14,0)
 g.fillStyle='#263950';g.fillRect(-28,-14,28,28)
 g.lineWidth=.43;g.strokeStyle=h.color;g.strokeRect(-28,-14,28,28)
 g.fillStyle='#57707d';g.fillRect(-.5,-2.6,5.6,5.2)
 g.fillStyle='#142135'
 for(const b of h.fixtures)g.fillRect(-b.d-b.l/2,-b.u-b.w/2,b.l,b.w)
 for(const q of h.stations){
   g.fillStyle=s.visits[q.index]?'#88ff88':h.color
   g.beginPath();g.arc(-q.d,-q.u,1,0,PI*2);g.fill()
 }
 g.save();g.translate(2.1,0);g.rotate(p.yaw);g.fillStyle='white';g.textAlign='center'
 g.font='1.5px B';g.fillText('EXIT',0,.51)
 g.restore();g.translate(p.x-h.x,p.z-h.z);g.rotate(p.yaw)
 g.scale(1/8.5,1/8.5)
 arrow(g)
}
function arrow(g){
 g.fillStyle='white';g.strokeStyle='#0b1b33';g.lineWidth=2.6
 g.beginPath();g.moveTo(0,-15);g.lineTo(10,11);g.lineTo(0,7);g.lineTo(-10,11);g.closePath();g.fill();g.stroke()
}
function destination(s,place){
 return place?(s.foot?place:place.parking):s.jobs[s.selected]
}
function map(canvas,s,full){
 const g=canvas.getContext('2d'),p=s.focus,job=s.jobs[s.selected]||halls[-s.selected-2],size=canvas.width
 const room=!full&&inside(s.foot)
 const sc=full?(size-68)/(last-first+22):1.38,half=size/2,centre=(first+last)/2
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,size,size)
 g.translate(half,half)
 if(!full)g.rotate(-p.yaw)
 if(room){
   floorPlan(g,room,s,p)
   return
 }
 g.scale(sc,sc)
 if(full)g.translate(-centre,-centre)
 else g.translate(-p.x,-p.z)
 g.fillStyle='#18293b';g.fillRect(first-11,first-11,last-first+22,last-first+22)
 g.fillStyle='#165c81';g.fillRect(214,414,last-203,72)
 g.fillStyle='#247ba2';g.fillRect(214,414,last-203,3);g.fillRect(214,483,last-203,3)
 function line(points,color,w){
   g.strokeStyle=color;g.lineWidth=w;g.beginPath()
   for(const q of points)g.lineTo(q.x,q.z)
   g.stroke()
 }
 for(const r of roads){
   const c=r===first||r===last?'#59748b':'#435e74'
   line([{x:r,z:first},{x:r,z:endsAtQuay(r)?400:last}],c,13)
   if(endsAtQuay(r))line([{x:r,z:500},{x:r,z:last}],c,13)
   line([{x:first,z:r},{x:last,z:r}],c,13)
 }
 for(const x of [400,600]){
   line([{x,z:411},{x,z:489}],'#bfdce9',24)
   line([{x,z:411},{x,z:489}],'#476179',16)
 }
 g.setLineDash([11,6]);line([{x:400,z:310},{x:400,z:390}],'#88e9ed',10);g.setLineDash([])
 if(full){
   g.textAlign='center';g.fillStyle='#adc0d2';g.font='23px B'
   g.strokeStyle='#18293b';g.lineWidth=6;g.lineJoin='round'
   for(const [x,z,title] of [[-249,-149,'MAYFAIR'],[-50,-240,'SOHO'],[150,-150,'CHINATOWN'],[20,53,'PICCADILLY'],[260,50,'COVENT GARDEN'],[50,246,'TRAFALGAR'],[220,355,'STRAND'],[447,154,'CITY'],[-45,557,'WATERLOO'],[262,557,'BOROUGH']]){
     g.strokeText(title,x,z);g.fillText(title,x,z)
   }
   g.font='21px B';g.fillStyle='#90e9f4';g.fillText('THAMES',298,458)
   g.strokeText('UNDERPASS',503,357);g.fillText('UNDERPASS',503,357)
   g.fillStyle='#ffffff';g.font='italic 24px D';g.fillText('LONDON BRIDGE',501,458,157)
 }
 if(job){
   const path=route(p,destination(s,halls[-s.selected-2]))
   g.lineCap='round';g.lineJoin='round'
   line(path,'#4b3517',full?12:9);line(path,'#ffd02a',full?7:5)
 }
 for(const car of s.cars){
   if(car.kind!=='police'&&full)continue
   const police=car.kind==='police'
   g.fillStyle=car.pursuing&&s.time%1<.5?'#ff4961':police?'#54d5ff':'#90a3b7'
   g.beginPath();g.arc(car.x,car.z,police?6:2.4,0,2*PI);g.fill()
 }
 if(!full){
   function marker(q,color,r){
     const d=distance(p,q),k=Math.max(1,15/(d||1))
     g.fillStyle=color;g.strokeStyle='#071326';g.lineWidth=2.2
     g.beginPath();g.arc(p.x+k*(q.x-p.x),p.z+k*(q.z-p.z),r,0,2*PI);g.fill();g.stroke()
   }
   for(const r of s.cycles)if(r!==s.ride)marker(r,r.kind==='bike'?'#b8ff32':'#ff9529',6)
   if(s.foot){
     if(!s.loot)for(const q of s.phones)if(q.phone)marker(q,'#ffe154',4)
     for(const r of s.riders)if(r.carry||r.chasing)marker(r,'#ff3752',7)
   }
 }
 for(const [i,q] of s.jobs.entries()){
   if(q.done)continue
   const scale=full?1:q===job?Math.min(1,133/Math.max(1,distance(p,q))):1
   const x=p.x+(q.x-p.x)*scale,z=p.z+(q.z-p.z)*scale
   g.fillStyle=q.color;g.strokeStyle=q===job?'#ffffff':'#111a28';g.lineWidth=full?4:2
   g.beginPath();g.arc(x,z,full?18:q===job?9:5,0,PI*2);g.fill();g.stroke()
   if(full){g.fillStyle='#071122';g.font='26px D';g.fillText(i+1,x,z+9)}
 }
 for(const h of halls){
   g.save()
   g.translate(h.x-(full?38:12),h.z-(full?14:0));g.rotate(full?0:p.yaw)
   const r=full?17:9
   g.fillStyle=h.color;g.strokeStyle=h===job?'white':'#101629';g.lineWidth=full?4:2
   g.beginPath();g.moveTo(0,-r);g.lineTo(r,0);g.lineTo(0,r);g.lineTo(-r,0);g.closePath();g.fill();g.stroke()
   if(full){g.fillStyle='#0b182b';g.font='20px D';g.fillText('ABC'[h.id],0,7)}
   g.restore()
 }
 if(s.foot){
   const a=Math.atan2(s.p.z-p.z,s.p.x-p.x),r=clamp(distance(p,s.p),full?25:21,full?Infinity:132)
   g.save();g.translate(p.x+cos(a)*r,p.z+sin(a)*r)
   g.rotate(full?0:p.yaw)
   g.fillStyle='#65efff';g.strokeStyle='#07182f';g.lineWidth=3
   g.beginPath();g.arc(0,0,full?16:11,0,PI*2);g.fill();g.stroke()
   g.fillStyle='#0a263c';g.fillRect(-6,-1,12,5);g.fillRect(-4,-4,8,3)
   g.fillRect(-5,4,2,2);g.fillRect(3,4,2,2);g.restore()
 }
 g.translate(p.x,p.z);g.rotate(p.yaw)
 arrow(g)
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
const compactLabels={Mouse0:'LMB',Mouse1:'MMB',Mouse2:'RMB',ShiftLeft:'Shift'}
function controls(walking,pad,compact=false){
 const mode=walking?'foot':'drive'
 const bind=(keyboard,button)=>{
   const id=physical(mode,pad?button:keyboard)
   return compact&&compactLabels[id]||label(id)
 }
 const movement=pad?[]:['KeyW','KeyA','KeyS','KeyD'].map(key=>bind(key))
 const move=pad?'LS':movement.join(movement.every(key=>key.length===1)?'':' / ')
 const shared={move,vehicle:bind('KeyF',4),map:bind('KeyM',8)}
 return walking?{...shared,sprint:bind('ShiftLeft',0),crouch:bind('KeyC',11),aim:bind('Mouse2',6),fire:bind('Mouse0',7),reload:bind('KeyR',2),snatch:bind('KeyE',3)}
   :{...shared,gas:bind('KeyW',7),brake:bind('KeyS',6),slide:bind('Space',0),camera:bind('KeyV',3)}
}
export function drivingHUD(root,s,touch){
 const $=id=>root.querySelector('#'+id)
 const elements=Object.fromEntries([...root.querySelectorAll('[id]')].map(o=>[o.id,o]))
 function set(id,text){if(elements[id].textContent!==text)elements[id].textContent=text}
 $('drive-cars').innerHTML=carSpecs.map((spec,i)=>`<button data-car="${i}" style="--paint:#${spec.color.toString(16).padStart(6,'0')}">
   <i></i><span><b>${spec.name}</b><small>${spec.description}</small></span><em></em></button>`).join('')
 $('walk-pad').hidden=!touch
 let timeout=0,oldSpeed=-1,oldCar=-1,oldPad,oldFoot,oldRide
 function notice(title,subtitle='',duration=2.5){
   timeout=s.time+duration
   const el=$('drive-event');el.hidden=false
   el.firstElementChild.textContent=title;el.lastElementChild.textContent=subtitle
   el.lastElementChild.hidden=!subtitle
 }
 function showCar(index,rain,note=''){
   const car=carSpecs[index],owned=ownsCar(index),due=car.price-cash()
   const action=$('depart-drive')
   let count=0
   root.querySelectorAll('[data-car]').forEach((el,i)=>{
     const spec=carSpecs[i],inGarage=ownsCar(i)
     if(inGarage)count++
     el.setAttribute('aria-pressed',i===index)
     el.classList.toggle('in-garage',inGarage)
     el.querySelector('em').textContent=inGarage?'Owned':money(spec.price)
     el.setAttribute('aria-label',spec.name+' · '+(inGarage?'Owned':'Locked · '+money(spec.price)))
     el.style.setProperty('--funded',inGarage?'0%':Math.min(100,100*cash()/spec.price)+'%')
   })
   set('garage-count',count+' / '+carSpecs.length)
   set('garage-cash',money(cash()))
   action.disabled=!owned&&due>0
   set('garage-action',owned?'Drive':due>0?money(due)+' to go':'Unlock · '+money(car.price))
   $('garage-arrow').hidden=action.disabled
   set('garage-note',sessionOnly?'Cash and unlocks last until you reload.':note||'Earn cash by finishing 5v5 matches.')
   set('drive-title',car.name)
   set('drive-stats',car.mph+' MPH   /   0–60 IN '+(26.83/car.accel).toFixed(1)+' S')
   set('weather',rain?'Rain on':'Rain off')
 }
 function confirmCar(index){
   const car=carSpecs[index]
   const dialog=$('garage-purchase')
   dialog.style.setProperty('--paint','#'+car.color.toString(16).padStart(6,'0'))
   set('garage-question','Unlock '+car.name+'?')
   set('garage-terms',sessionOnly?'Storage unavailable. This unlock will last for this session only.':'The garage and Bossman’s share one balance. The car is yours to keep.')
   set('garage-before',money(cash()))
   set('garage-cost','−'+money(car.price))
   set('garage-remaining',money(cash()-car.price))
   dialog.showModal()
 }
 function plan(pad){
   set('drive-summary','Circuit '+(s.lap+1)+'   /   '+s.done+' delivered   /   '+money(s.earned)+' earned')
   $('routes').innerHTML=s.jobs.map((j,i)=>'<button style="--team:'+j.color+'" data-route="'+i+'" aria-pressed="'+(s.selected===i)+'" '+(j.done?'disabled':'')+'><span><small>'+(i+1)+'   '+j.crew+'</small>'+j.name+'</span>'+(j.done?'PAID':money(deliveryFee(s,j)))+'</button>').join('')+
   '<button style="--team:#9db5ca" data-route="-1" aria-pressed="'+(s.selected===-1)+'">Free drive <span>No route</span></button>'+
   '<div class="kicker">Places to explore on foot</div><div class="places">'+halls.map(h=>
     '<button style="--team:'+h.color+'" data-route="'+(-2-h.id)+'" aria-pressed="'+(s.selected===-2-h.id)+'"><span><small>'+
     'ABC'[h.id]+'   '+h.area+'</small>'+h.name+'</span>'+countVisits(s,h)+'/3</button>').join('')+'</div>'
   const k=controls(!!s.foot,pad)
   const foot=controls(true,pad)
   const rides=(touch?'Tap the vehicle button':foot.vehicle)+' to ride a green bike or orange scooter. '+
     (touch?'Tap Snatch':foot.snatch)+' to snatch a gold phone or take one from a red rider. Keep it for '+phoneTime+'s to bank '+money(phoneValue)+'.'
   if(s.ride){
     set('drive-guide',(touch?'Use the pedals':k.move)+' to steer and ride. Stop to get off. '+rides)
   }else if(s.foot){
     const walk=touch?'Drag to look. Push the stick to the edge to sprint. Tap Aim and hold Fire. Tap Get in by the car.':
       (pad?'Sticks to move and look. ':k.move+' to move. Use the mouse to look. ')+
       k.sprint+' to sprint, '+k.aim+' to aim, '+k.fire+' to fire and '+k.reload+' to reload. Press '+k.vehicle+' by the car to get in.'
     const crouch=' Tap '+(touch?'Crouch':k.crouch)+' to crouch, tap while sprinting to slide or hold to go prone.'
     set('drive-guide',walk+crouch+' The blue marker shows your car. '+rides)
   }else{
     const drive=touch?'Arrows to steer, accelerate and reverse. Tap the map to choose a drop. Tap Get out':
       (pad?k.gas+' to drive, '+k.brake+' to brake or reverse. ':k.move+' or arrows to drive. ')+
       k.slide+' to slide, '+k.camera+' for camera, '+k.map+' for map. Press '+k.vehicle
     set('drive-guide',drive+' when stopped to explore on foot. Stop in the ring to deliver. A police stop ends your streak. '+rides)
   }
   $('garage-link').disabled=s.alert||!!s.foot
   set('drive-reset',s.alert?(s.foot?'Surrender':'Pull over'):'Reset car')
   map($('route-map'),s,true)
 }
 function draw(index,pad){
   const p=s.focus,walking=!!s.foot,job=s.jobs[s.selected],n=$('drive-nav'),status=$('drive-status')
   const room=inside(s.foot),station=nearby(s),leaving=room&&s.exitHall===room
   const place=room&&!leaving?room:halls[-s.selected-2]
   const target=leaving?room:room?room.stations.find(q=>!s.visits[q.index])||room:destination(s,place)
   const riding=!!s.ride,ready=s.snatchReady,button=$('spot-use')
   const mobileGrab=touch&&riding&&!s.loot
   button.hidden=!station&&!ready&&!mobileGrab
   button.classList.toggle('snatch',!!ready)
   button.classList.toggle('anticipate',mobileGrab&&!ready)
   const running=station?.index===0&&starRunning(s)
   if(!button.hidden)set('spot-use',(touch?'':hint('foot',pad?3:'KeyE')+'   ·   ')+(ready||mobileGrab?'Snatch phone':running?'Catch star':station.label))
   const prize=$('phone-run')
   prize.hidden=!s.loot
   if(s.loot){
     prize.firstElementChild.textContent='Keep phone   ·   '+s.loot.remaining.toFixed(1)+'s   /   '+money(s.loot.amount)
     prize.lastElementChild.style.width=(100*(1-s.loot.remaining/phoneTime))+'%'
   }
   const game=$('star-run')
   game.hidden=station?.index!==0||!s.run
   if(!game.hidden){
     const r=s.run
     set('star-score',(running?Math.ceil(r.until-s.time)+'s':'Time up')+'   ·   '+r.score+(r.score===1?' star':' stars')+'   ·   Best '+r.best)
     game.lastElementChild.hidden=!running
     if(running)game.lastElementChild.firstElementChild.style.left=100*starPosition(s)+'%'
   }
   $('drive-hud').classList.toggle('boarding',!!s.transfer)
   $('on-foot').hidden=!walking||!!s.transfer
   $('vehicle-toggle').disabled=!!s.transfer
   const toggle=$('vehicle-toggle'),near=!walking||riding||!!s.rideReady||seatsNear(p,s.p)
   if(oldPad!==pad||oldFoot!==walking||oldRide!==riding){
     oldPad=pad;oldFoot=walking;oldRide=riding
     $('view-car').hidden=walking
     $('dial').hidden=walking&&!riding
     $('pedals').hidden=walking&&!riding||!touch
     $('walk-pad').hidden=!touch||riding
     $('walk-cross').hidden=$('walk-kit').hidden=riding
     const k=controls(walking,pad,true)
     toggle.firstElementChild.textContent=touch?'':k.vehicle
     $('drive-hud').classList.toggle('walking',walking&&!riding)
     $('drive-hud').classList.toggle('riding',riding)
     const hints=riding?{Ride:k.move,Snatch:k.snatch,'Get off':k.vehicle,Map:k.map}
       :walking?{Move:k.move,...(pad?{Look:'RS'}:{}),Sprint:k.sprint,'Crouch / slide / hold prone':k.crouch,Aim:k.aim,Fire:k.fire,Reload:k.reload,Snatch:k.snatch,Ride:k.vehicle}
       :{...(pad?{Drive:k.gas,Brake:k.brake}:{Drive:k.move}),Slide:k.slide,Camera:k.camera,Map:k.map,...(pad?{}:{Pause:'Esc'})}
     $('drive-help').replaceChildren(...Object.entries(hints).map(([name,key])=>{
       const line=document.createElement('span'),button=document.createElement('b')
       button.textContent=key.toUpperCase()
       line.append(button,name.toUpperCase())
       return line
     }))
   }
   set('vehicle-label',riding?'Get off':s.rideReady?s.rideReady.name:near?(walking?'Get in':'Get out'):'Car · '+Math.round(distance(p,s.p))+' m')
   toggle.classList.toggle('for-hire',!!s.rideReady)
   toggle.firstElementChild.hidden=touch||!near
   toggle.classList.toggle('distant',!near)
   if(walking&&!riding){
     const sight=$('walk-cross'),kit=$('walk-kit')
     sight.classList.toggle('marked',!!p.shot?.hit&&s.time-p.shot.time<.23)
     sight.style.setProperty('--spread',.91+p.kick*.42-p.zoom*.21)
     set('walk-crouch',p.canSlide?'Slide':p.stance===1?'Stand':'Crouch')
     $('walk-crouch').setAttribute('aria-pressed',!!p.stance)
     set('walk-stance',p.slide?'Sliding':p.stance===2?'Prone':p.stance?'Crouched':'Sidearm')
     kit.classList.toggle('low',!!p.stance)
     set('walk-ammo',String(s.ammo).padStart(2,'0'))
     set('walk-mag',p.reload?'Loading':'/ '+magazine)
     kit.lastElementChild.style.width=(100*(p.reload?1-p.reload/1.45:s.ammo/magazine))+'%'
   }
   set('street-name',room?.name||district(p.x,p.z))
   set('drive-cash',money(cash()));set('drive-count',s.jobs.filter(j=>j.done).length+' / '+s.jobs.length+' DROPS   ·   ×'+s.streak+' STREAK')
   $('job').style.setProperty('--team',place?.color||job?.color||'#87f2ff')
   set('mission-crew',place?place.area+'  /  '+countVisits(s,place)+' OF 3':job?job.crew+'   /   '+job.contact:'LONDON')
   set('mission-name',room&&!leaving?target.label||'All discovered':place?.name||job?.name||'Free drive')
   set('mission-fee',room?target.label?'Find the next diamond':'Exit to street':place?walking?'Walk through the open doors':'Park and enter on foot':job?'Drop-off   ·   '+money(deliveryFee(s,job)):'Open route map')
   $('drive-hud').classList.toggle('alert',s.alert)
   $('drive-event').hidden=s.time>=timeout
   n.hidden=!target
   const d=job?distance(p,job):Infinity
   if(target){
     const path=room?[p,target]:route(p,target)
     const goal=path.slice(1).find(q=>distance(q,p)>10)||target
     const heading=Math.atan2(goal.x-p.x,p.z-goal.z)-p.yaw
     n.firstElementChild.style.transform='rotate('+heading+'rad)'
     n.lastElementChild.textContent=Math.round(path.slice(1).reduce((a,q,i)=>a+distance(path[i],q),0))+' m'
   }
   status.hidden=!s.alert&&!s.warning&&d>30
   if(!status.hidden){
     status.style.setProperty('--status',s.escape?'#76fbc8':s.alert?'#ff5362':'#ffd320')
     status.firstElementChild.textContent=s.warning?'SLOW DOWN · '+speedLimitMph+' MPH':
       s.escape?'LOSING POLICE':s.stop?(walking?'BEING ARRESTED':'PULLING OVER'):
       s.alert?'POLICE PURSUIT':s.hold?'HANDING OVER':d>6.8?'STOP IN THE RING':walking?'STOP TO DELIVER':'BRAKE TO DELIVER'
     const progress=s.alert?s.escape||s.stop:s.warning||s.hold/1.05
     status.lastElementChild.style.width=(100*clamp(progress,0,1))+'%'
   }
   map($('mini').firstElementChild,s,false)
   if(walking&&!riding)return
   const speed=Math.round(abs(p.speed)*2.237),car=s.ride||carSpecs[index]
   set('drive-speed',String(speed).padStart(3,'0'))
   $('drive-speed').style.color=!s.driveGrace&&speeding(p.speed)?'#ffbe42':''
   set('gear',p.speed<-.3?'R':speed<1?'N':riding||car.electric?'D':String(Math.min(7,1+Math.floor(speed/28))))
   set('drive-model',car.name)
   if(speed!==oldSpeed||oldCar!==car)gauge($('dial').firstElementChild,speed,riding?car.limit*2.237:car.mph)
   oldSpeed=speed;oldCar=car
 }
 return {notice,showCar,confirmCar,plan,draw}
}
