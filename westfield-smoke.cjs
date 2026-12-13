// Exercise the real Westfield props, collision queries and match clock. The
// fixture is bundled into this browser test only, never the standalone game.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
window.testParking=()=>{
 init(()=>{})
 const begin=()=>start([0,1],WESTFIELD)
 begin()
 const parking=maps[active].stage.userData.parking
 const {vehicles,alarms,lights}=parking
 const check=(ok,msg)=>{if(!ok)throw Error('Westfield '+msg+' at '+time.toFixed(2)+' s')}
 const glass=props.pieces.filter(p=>p.obj.userData.vehicle)
 const windows=car=>glass.filter(p=>p.obj.userData.vehicle===car)
 const centre=p=>p.local.getCenter(new T.Vector3()).applyMatrix4(p.matrix)
 const broken=()=>props.pieces.filter(p=>p.cool).length
 function visible(p){
   const matrix=new T.Matrix4()
   p.model.getMatrixAt(p.slot,matrix)
   return matrix.getMaxScaleOnAxis()>0
 }
 function advance(dt){
   time+=dt
   props.tick(dt,[])
   parking.update(time)
 }
 function restored(){
   check(!alarms.length&&!lights.count,'stale alarm or hazard lights')
   check(!broken()&&glass.every(p=>visible(p)&&!p.fringe?.visible)&&!props.fx.particles.length,'stale pane or debris')
 }
 function bodyContact(car){
   const dx=car.facing,x=car.x-dx*(car.length/2+.45)
   const from={x,z:car.z,y:car.y,upper:!!car.deck}
   shift(from,dx*.25,0)
   check(from.x===x&&!alarms.includes(car),'walking into '+car.model)
   const sample=sampleHit(from,car.y+car.waist/2,dx,0,0,1,false,0)
   check(sample.contact&&!sample.prop&&!sample.victim&&Math.abs(sample.closest-.45)<.01,'missing body contact')
   check(alarms.includes(car)===car.premium,'wrong body alarm on '+car.model)
 }

 // Bays face along X. Pair the front and rear screens or two opposite
 // side windows by their real centres, independent of mesh creation order.
 function crossing(car,axis){
   const panes=windows(car),side=axis==='z',label=car.model+' P'+(car.deck+1)+' '+axis
   const candidates=panes.filter(p=>(Math.abs(centre(p).z-car.z)>.1)===side)
   const near=candidates.find(p=>side?centre(p).z>car.z:(centre(p).x-car.x)*car.facing>0)
   const far=candidates.find(p=>p!==near&&(!side||Math.abs(centre(p).x-centre(near).x)<.01))
   check(near&&far,label+' missing window pair')
   const a=centre(near),d=centre(far).sub(a)
   d.divideScalar(Math.hypot(d.x,d.z))
   const width=side?car.width:car.length
   const from=a.clone().addScaledVector(d,Math.abs(a[axis]-car[axis])-width/2-.45)
   from.upper=!!car.deck
   const roof=wall(from,d.x,d.z,0,car.y+(car.roof+car.height)/2,true)
   check(roof>0&&roof<width,label+' missing roof')
   function strike(pane){
     const count=broken(),limit=wall(from,d.x,d.z,d.y,from.y,true)
     check(limit>width+.55,label+' cabin blocked')
     const hit=propHit(from,from.y,d.x,d.y,d.z,Math.min(limit,width+.55))
     if(!pane){
       check(!hit&&broken()===count,label+' crossed broken glass twice')
       return
     }
     check(hit?.kind==='glass'&&hit.vehicle===car,label+' wrong contact')
     check(pane.cool&&!visible(pane)&&broken()===count+1,label+' pane did not break independently')
     check(props.fx.particles.length&&props.fx.particles.every(p=>p.scale.x<.1),label+' missing chips')
     check(pane.fringe?.visible&&pane.fringe.matrix.equals(pane.matrix),label+' missing glass in seal')
   }
   return {near,far,strike}
 }

 function flash(car){
   let on=false,off=false
   for(let i=0;i<20;i++){
     advance(.05)
     if(!lights.count){
       off=true
       parking.update(time,false)
       check(lights.count===car.lamps.length,'steady lights with flicker disabled')
       continue
     }
     on=true
     check(lights.visible&&lights.count===car.lamps.length,'wrong number of lights')
     const positions=[]
     for(let k=0;k<lights.count;k++){
       const m=new T.Matrix4()
       lights.getMatrixAt(k,m)
       positions.push(new T.Vector3().setFromMatrixPosition(m))
     }
     check(car.lamps.every(lamp=>positions.some(v=>v.distanceTo(lamp)<.05)),'misplaced hazard lights')
   }
   check(on&&off,'hazards not flashing')
 }
 check(vehicles.length===40,'missing parked cars')
 for(const car of vehicles){
   check(car.model&&car.y===car.deck*DECK&&!free(car.x,car.z,!!car.deck),'invalid car or deck')
   const panes=windows(car)
   check(panes.length>=6&&panes.every(p=>p.kind==='glass'&&p.local),'missing glass on '+car.model)
   check(car.premium===(car.model==='Range Rover Vogue'),'unexpected premium model '+car.model)
 }
 const premium=vehicles.filter(v=>v.premium)
 for(const car of premium){
   check(car.lamps.length>=4&&car.lamps.every(p=>p.y>car.y&&p.y<car.y+car.height&&
     Math.abs(p.x-car.x)<car.length/2+.15&&Math.abs(p.z-car.z)<car.width/2+.15),'lamp outside car')
 }
 for(const deck of [0,1]){
   begin()
   restored()
   const ordinary=vehicles.find(v=>v.deck===deck&&v.model===(deck?'Estate':'Saloon'))
   const cars=premium.filter(v=>v.deck===deck),car=cars[0]
   check(cars.length===4+deck,'premium count on deck '+deck)
   check(ordinary&&car,'missing car types on deck '+deck)
   bodyContact(ordinary)
   for(const axis of ['x','z']){
     const path=crossing(ordinary,axis)
     path.strike(path.near);path.strike(path.far);path.strike()
   }
   advance(.1)
   check(!alarms.length&&!lights.count,'ordinary car alarm')
   const cabin=crossing(car,'x'),side=crossing(car,'z')
   const startTime=time
   cabin.strike(cabin.near)
   check(alarms.length===1&&alarms[0]===car&&car.start===startTime,'premium car alarm')
   flash(car)
   cabin.strike(cabin.far);cabin.strike()
   check(alarms.length===1&&car.start===startTime,'duplicate or restarted alarm')
   check(!free(car.x,car.z,!!deck),'car lost its walking collision')
   advance(5.95)
   check(alarms.length===1,'alarm ended early')
   advance(.1)
   check(!alarms.length&&!lights.count,'alarm did not end')
   side.strike(side.near)
   check(alarms.length===1&&car.start===time,'fresh pane did not restart alarm')
   side.strike(side.far);side.strike()
   advance(6)
   check(visible(cabin.near)&&!cabin.near.cool&&!visible(cabin.far)&&cabin.far.cool,'individual glass recovery')
   advance(7)
   restored()
   console.log('P'+(deck+1)+' '+ordinary.model+' and '+car.model+' glass, alarms and hazards passed')
 }
 // Distinct alarms can coexist. A new match must clear all of them,
 // even though Westfield's scene and the glass instances are reused.
 for(const car of premium)bodyContact(car)
 const path=crossing(premium[0],'x')
 path.strike(path.near)
 advance(.05)
 check(alarms.length===premium.length&&premium.every(v=>alarms.includes(v)),'concurrent alarms')
 check(lights.count===premium.reduce((n,v)=>n+v.lamps.length,0),'concurrent hazard lights')
 begin()
 restored()
 // Check each unique transform, including the small quarter lights. A
 // swapped instance slot or a reversed panel can hide in a fleet count.
 check(glass.length===280,'wrong total glass count')
 for(const close of [false,true]){
   for(const pane of glass){
     const car=pane.obj.userData.vehicle,from=centre(pane)
     const side=Math.abs(from.z-car.z)>.1
     const dx=side?0:Math.sign(car.x-from.x),dz=side?Math.sign(car.z-from.z):0
     const gap=side?car.width/2-Math.abs(from.z-car.z):car.length/2-Math.abs(from.x-car.x)
     // A very close start can fall inside the bounds of a tilted screen.
     const distance=close?.2:gap+.45
     from.x-=dx*distance;from.z-=dz*distance;from.upper=!!car.deck
     const limit=wall(from,dx,dz,0,from.y,true)
     const hit=propHit(from,from.y,dx,0,dz,Math.min(limit,distance+.2))
     check(hit?.vehicle===car&&pane.cool&&!visible(pane)&&pane.fringe?.visible,
       'pane at '+from.toArray().join(','))
   }
   check(broken()===glass.length&&alarms.length===premium.length,'fleet damage state')
   advance(13.01)
   restored()
 }
 console.log(vehicles.length+' cars, '+glass.length+' windows, simultaneous alarms and rematch passed')
}
`
;(async()=>{
 const js=esbuild.buildSync({stdin:{contents:fs.readFileSync('src/game.js','utf8')+fixture,
   resolveDir:path.resolve('src')},bundle:true,write:false}).outputFiles[0].text
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const page=await browser.newPage({viewport:{width:960,height:540}})
   const errors=new Set()
   page.on('pageerror',e=>errors.add(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.add(m.text());else if(m.type()==='log')console.log(m.text())})
   const body=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
   await page.route('**/index.html',r=>r.fulfill({contentType:'text/html',body}))
   await page.goto('http://localhost:3000/index.html',{timeout:120000})
   await page.evaluate(()=>document.fonts.ready)
   await page.evaluate(()=>testParking())
   assert.deepEqual([...errors],[])
 }finally{await browser.close()}
})()
