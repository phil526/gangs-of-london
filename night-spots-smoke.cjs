// Use real street movement, camera and input bindings. Only the test bundle
// can put a visitor at a particular pavement or jump between displays.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),esbuild=require('esbuild')
const fixture=`
window.tour={
 parking(){
   select(-2);hud.draw(model,padMode)
   const d=$('drive-nav').lastElementChild.textContent
   select(0);hud.draw(model,padMode)
   return d
 },
 exit(id){
   this.pose(id,0,.18,Math.PI)
   for(let k=0;k<32;k++)tick(step,{forward:1},carSpecs[model])
   if(inside(s.foot))throw Error('Still inside')
   hud.draw(model,padMode)
   return s.selected
 },
 leaveCar(){
   vehicle()
   for(let i=0;i<245;i++)tick(step,{},carSpecs[model])
   if(!s.foot||s.transfer)throw Error('Could not leave car')
 },
 pose(id,u,d,angle=0,pitch=.01){
   const h=halls[id],yaw=-Math.PI/2+angle
   Object.assign(s.foot,{x:h.x-d,z:h.z-u,y:.156,yaw,pitch,facing:yaw,forward:0,strafe:0,speed:0})
   hud.draw(model,padMode)
 },
 check(id){
   const h=halls[id],f=s.foot
   const check=(ok,msg)=>{if(!ok)throw Error(h.name+' '+msg)}
   check(s.selected===-2-id,'route choice')
   const move=(forward,n)=>{for(let i=0;i<n;i++)walk(s,{forward,run:true},step)}
   this.pose(id,4,-1.34);move(1,80)
   check(f.x>h.x+.76,'solid window')
   this.pose(id,0,-1.34);move(1,160)
   check(inside(f)===h&&h.x-f.x>6,'walk through doorway')
   const view=shoulderView(s)
   check(view.x<h.x&&view.x>f.x+3,'shoulder view in entrance')
   move(1,500)
   check(h.x-f.x>23&&h.x-f.x<23.7,'back stage blocks movement')
   move(-1,505)
   check(!inside(f)&&f.x>h.x,'return to pavement')
   this.pose(id,3,7)
   f.yaw=0;move(1,350)
   check(inside(f)===h&&h.z-f.z<14,'side wall')
   this.pose(id,0,3)
   check(!explore(s),'out of reach')
   return h.name
 },
 station(id,i){
   const q=halls[id].stations[i]
   this.pose(id,q.u,q.d)
   if(nearby(s)!==q)throw Error('Wrong station')
   return q.label
 },
 pad(){controller(null,i=>i===4,()=>false,0,0,0,0,0,0)},
 advance(dt){s.time+=dt;hud.draw(model,padMode)},
 status(){return s.visits},
 draw(dt=0){
   s.time+=dt;hud.draw(model,padMode)
   view.draw(.016,mode,model,camera,wet,s.time,orbit,origin)
 }
}
`
;(async()=>{
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,plugins:[{
   name:'tour',setup(build){
     build.onLoad({filter:/[\\/]drive\.js$/},args=>({contents:
       "import {halls,nearby} from './night-spots.js';import {walk,shoulderView} from './on-foot.js';"+
       fs.readFileSync(args.path,'utf8').replace('const hud=drivingHUD',fixture+'\nconst hud=drivingHUD')}))
     build.onLoad({filter:/[\\/]main\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace('requestAnimationFrame(frame)\n','')}))
   }
 }]})).outputFiles[0].text
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
   const p=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true})
   p.setDefaultTimeout(120000)
   const errors=[]
   p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
   p.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
   await p.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>{}})
   const body=fs.readFileSync('index.html','utf8').split('<script>')[0]+'<script>'+js+'</script>'
   await p.route('**/index.html',r=>r.fulfill({contentType:'text/html',body}))
   await p.goto('http://localhost:3000/index.html')
   await p.click('#openWorld')
   await p.click('#depart-drive')
   // From Piccadilly spawn the arcade parking spot is 11 m away. The
   // doorway across the pavement is 15 m away and unreachable in a car.
   assert.equal(await p.evaluate(()=>tour.parking()),'11 m')
   await p.evaluate(()=>tour.leaveCar())
   await p.evaluate(()=>tour.pose(0,0,4))
   assert.equal(await p.textContent('#mission-name'),'Play Star Run')
   assert.equal(await p.evaluate(()=>tour.exit(0)),0,'detour kept the original delivery')
   await p.evaluate(()=>tour.pose(0,0,4))
   await p.click('#drive-pause')
   assert.ok(await p.isDisabled('#garage-link'))
   await p.click('[data-route="-3"]')
   assert.equal(await p.textContent('#mission-name'),'Prism Gallery')
   assert.equal(await p.textContent('#mission-fee'),'Exit to street')
   assert.equal(await p.evaluate(()=>tour.exit(0)),-3,'kept new route on exit')
   const capture=async name=>{
     if(process.env.SNAPSHOTS)await p.screenshot({path:process.env.SNAPSHOTS+'/west-end-'+name+'.jpg',quality:95})
   }
   const counts=Array(9).fill(0)
   for(let id=0;id<3;id++){
     await p.click('#drive-pause')
     const route='[data-route="'+(-2-id)+'"]'
     assert.match(await p.textContent(route),/0\/3/)
     if(!id)await capture('map')
     await p.click(route)
     const name=await p.evaluate(id=>tour.check(id),id)
     if(process.env.SNAPSHOTS){
       await p.evaluate(id=>{tour.pose(id,-34,-14.5,1.44,.169);tour.draw()},id)
       await capture(id+'-approach')
     }
     await p.evaluate(id=>{tour.pose(id,0,-4.8,.03,.084);tour.draw()},id)
     await capture(id+'-entrance')
     for(let i=0;i<3;i++){
       const label=await p.evaluate(([id,i])=>tour.station(id,i),[id,i])
       assert.equal(await p.textContent('#street-name'),name)
       assert.ok(await p.isVisible('#spot-use'))
       assert.ok((await p.textContent('#spot-use')).includes(label),label+' vs '+await p.textContent('#spot-use'))
       if(!i)await p.keyboard.press('KeyE')
       else if(i===1)await p.evaluate(()=>tour.pad())
       else await p.tap('#spot-use')
       counts[id*3+i]++
       assert.deepEqual(await p.evaluate(()=>tour.status()),counts)
       if(!id&&!i){
         await p.evaluate(()=>tour.advance(.8))
         await p.keyboard.press('KeyE')
         counts[0]++
         await p.evaluate(()=>tour.advance(.7))
         assert.match(await p.textContent('#star-score'),/Best 1/)
         if(process.env.SNAPSHOTS){
           await p.evaluate(()=>tour.draw())
           await capture('star')
         }
         await p.evaluate(()=>tour.advance(20))
         assert.match(await p.textContent('#star-score'),/Time up/)
       }
     }
     await p.evaluate(id=>{tour.pose(id,.15,5.8,0,.045);tour.draw(2)},id)
     assert.equal(await p.textContent('#mission-name'),'All discovered')
     await capture(id+'-hall')
     assert.equal(await p.evaluate(id=>tour.exit(id),id),-1,'completed hall route cleared')
     console.log(name,'entry, windows, stage, walls, exit, keyboard, controller, touch and discoveries passed')
   }
   await p.click('#mini')
   assert.equal(await p.locator('.places button').filter({hasText:'3/3'}).count(),3)
   await p.click('[data-route="0"]')
   assert.deepEqual(await p.evaluate(()=>tour.status()),counts)
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
