// Two independently generated maps must agree on every destructible index.
// Check the shared world without rendering or starting the network transport.
const {chromium}=require('playwright')
const assert=require('node:assert/strict'),fs=require('node:fs'),esbuild=require('esbuild')
const script=esbuild.buildSync({stdin:{resolveDir:__dirname,contents:`
 import * as T from 'three'
 import {buildWorld,group,box,blockers} from './src/world.js'
 import {arcade} from './src/arcade.js'
 import {tube} from './src/tube.js'
 import {chinatown} from './src/chinatown.js'
 import {estate} from './src/estate.js'
 import {square} from './src/square.js'
 import {hydePark} from './src/hyde-park.js'
 import {westfield} from './src/westfield.js'
 import {granary,pembury} from './src/new-districts.js'
 import {stashRound} from './src/stash.js'
 import {interior} from './src/indoor.js'
 import {breakables,fragile,collectProps} from './src/breakables.js'
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 window.layout=id=>{
   blockers.length=0
   const stage=new T.Scene()
   stage.userData.timeOfDay={value:0}
   ;[arcade,buildWorld,tube,chinatown,estate,square,hydePark,westfield,granary,pembury][id](stage,{})
   const hall=interior(stage,id)
   hall.reset()
   const initial=hall.snapshot()
   check(hall.use({x:hall.consoleX,z:0},2),'switch')
   const opening=hall.snapshot()
   check(hall.step(2.8),'shutter')
   const opened=hall.snapshot()
   hall.reset()
   check(hall.restore(opening)&&!hall.gate.gone&&hall.powerAt===2,'opening shutter')
   check(hall.restore(opened)&&hall.gate.gone,'open shutter')
   check(!hall.restore([null,true])&&!hall.restore([Infinity,false])&&hall.gate.gone,'invalid shutter')
   check(hall.restore(initial)&&!hall.gate.gone&&hall.powerAt===null,'closed shutter')
   return stage.userData.parts.map(p=>[p.userData.breakable.kind,...p.matrixWorld.elements.map(n=>Math.round(n*1000))])
 }
 window.syncProps=()=>{
   function scene(){
     const stage=group(),root=group()
     const table=fragile(box(root,0,.9,0,1,.2,1,0xffffff),'table',[1,1,1])
     fragile(box(root,0,1.1,0,.15,.2,.15,0xcccccc),'cup',null,table)
     collectProps(stage,root)
     return breakables(stage)
   }
   const host=scene(),guest=scene(),sounds=[]
   const sync=()=>check(guest.restore(host.snapshot(),hit=>sounds.push(hit.kind)),'props restore')
   const table=guest.pieces.find(p=>p.kind==='table')
   check(host.strike({x:0,z:2},.9,0,0,-1,4)?.kind==='table','table hit')
   sync()
   const count=guest.fx.particles.length
   check(table.block.gone&&guest.pieces.every(p=>p.cool&&!p.obj.visible)&&count,'broken table and cup')
   sync()
   check(sounds.length===2&&guest.fx.particles.length===count,'replayed break')
   check(!guest.restore([0,200,15,1])&&!guest.restore([0,2,0,2])&&table.cool===18,'invalid prop packet')
   host.tick(19,[{x:0,y:0,z:0,dead:0}]);sync()
   check(table.block.gone&&table.cool===.001,'occupied')
   host.tick(.02,[]);sync()
   check(!table.block.gone&&table.obj.visible&&!table.cool,'restored table')
   host.tick(.02,[]);sync()
   check(guest.pieces.every(p=>!p.cool&&p.obj.visible),'restored cup')
 }
 window.syncStash=(venue,raid)=>{
   const view=()=>({pad:group(),shade:{},bag:{},marker:group(),carry(){},rest(){}})
   function team(flip){
     const actors=Array.from({length:10},(_,netId)=>({netId,team:+(netId>=5)^flip,
       x:0,y:0,z:0,dead:0,upper:false,char:{a:group()}}))
     if(flip)actors.unshift(...actors.splice(5))
     return actors
   }
   const actors=team(0),host=stashRound(raid,actors,view(),()=>{},venue)
   const runner=actors[raid*5]
   const clients=[0,1].map(flip=>{
     const players=team(flip),messages=[]
     const s=stashRound(raid^flip,players,view(),m=>messages.push(m),venue,!!flip)
     check(s.home.z===host.home.z&&s.base.z===host.base.z,'flipped map')
     return {s,players,messages,flip}
   })
   function sync(){
     host.step(.02,100)
     for(const {s} of clients)check(s.restore(host.snapshot()),'objective packet')
   }
   Object.assign(runner,host.home)
   sync();sync()
   for(const {s,players,messages,flip} of clients){
     check(s.carrier===players.find(a=>a.netId===runner.netId),'carrier')
     check(messages.length===1&&messages[0]===(raid===flip?'YOU HAVE THE STASH':'STASH TAKEN'),'pickup call')
     check(!s.restore([91,0,0,null,null,null,0])&&!s.restore([null,0,1,[null,2,0,0],null,null,0])&&s.carrier,'invalid stash')
   }
   Object.assign(runner,{dead:1,x:14,z:29})
   sync()
   for(const {s,messages} of clients){
     check(!s.carrier&&s.drop.y===host.drop.y&&s.drop.slope===host.drop.slope,'drop height')
     check(s.remaining===host.remaining&&messages.at(-1)==='STASH DROPPED','drop timer')
   }
   host.step(12,100);sync()
   for(const {s,messages} of clients)check(!s.drop&&messages.at(-1)==='STASH RETURNED','return')
   for(let k=1;k<=3;k++){
     Object.assign(runner,host.home,{dead:0});sync()
     const before=host.snapshot()
     Object.assign(runner,host.base,{upper:false,y:0});sync()
     for(const {s,messages} of clients){
       check(s.delivered===k,'guest tally '+k)
       if(k!==3)check(!s.carrier&&!s.drop&&s.winner===null,'guest bag reset')
       const count=messages.length
       check(!s.restore(before)&&!s.restore([...before.slice(0,6),4])&&!s.restore([...before.slice(0,6),1.5]),'out-of-date or invalid tally')
       check(s.restore(host.snapshot())&&messages.length===count,'duplicate snapshot')
     }
   }
   for(const {s,flip} of clients)check(s.winner===(flip^raid),'extraction winner')
 }
`},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
   const textures=fs.readdirSync('materials').filter(n=>n.endsWith('.webp')).map(n=>'<img id="tex-'+n.slice(0,-5)+'">').join('')
   const layouts=[]
   for(let pass=0;pass<2;pass++){
     const p=await browser.newPage()
     await p.setContent(textures)
     await p.addScriptTag({content:script})
     if(!pass){
       await p.evaluate(()=>syncProps())
       for(const venue of [4,6,7])for(const raid of [0,1])
         await p.evaluate(args=>syncStash(...args),[venue,raid])
     }
     for(let i=0;i<10;i++){
       const id=pass?9-i:i,entries=await p.evaluate(id=>layout(id),id)
       assert.ok(entries.length>0)
       if(pass)assert.deepEqual(entries,layouts[id],'Destructible layout for venue '+id)
       else layouts[id]=entries
     }
     await p.close()
   }
   console.log('Shared collision, shutter and stash passed. Matching breakables per venue',layouts.map(v=>v.length))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
