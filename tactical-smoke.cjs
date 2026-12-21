// Run with node tactical-smoke.cjs. No renderer or personal save is required.
const assert=require('node:assert/strict'),{test,before}=require('node:test')
const {buildSync}=require('esbuild')
let fx
before(async()=>{
 const js=buildSync({entryPoints:['src/tactical.js'],bundle:true,write:false,format:'esm'}).outputFiles[0]
 fx=await import('data:text/javascript;base64,'+Buffer.from(js.contents).toString('base64'))
})
test('smoke is 15% wider, gas spreads further and both fade',()=>{
 assert.ok(Math.abs(fx.spread(1,false)-3.45)<1e-6)
 assert.ok(fx.spread(1,true)>fx.spread(1,false))
 for(const gas of [false,true]){
   const full=fx.spread(2,gas)
   assert.equal(fx.spread(0,gas),0)
   assert.ok(fx.spread(.2,gas)>0&&fx.spread(.2,gas)<full)
   assert.equal(fx.spread(5,gas),full)
   assert.ok(fx.spread(6.8,gas)<full)
   assert.equal(fx.spread(7,gas),0)
 }
})
test('multiple clouds share one tick clock, recovery clears the tilt and respawn resets it',()=>{
 const a={},hits=[]
 const harm=(o,v,n)=>{assert.equal(a,v);hits.push([o,n])}
 fx.gasTick(1,a,0,harm);fx.gasTick(2,a,.2,harm);fx.gasTick(2,a,fx.GAS_TICK,harm)
 assert.deepEqual(hits,[[1,2],[2,2]])
 const camera={rotation:{x:.3,z:0}}
 fx.disorient(camera,a,.8,true)
 assert.deepEqual(camera.rotation,{x:.3,z:0})
 fx.disorient(camera,a,.8,false)
 assert.notEqual(camera.rotation.z,0)
 assert.deepEqual(fx.exposure(a,2),{gas:0,flash:0})
 fx.clearEffects(a)
 assert.deepEqual([a.flashUntil,a.gasUntil,a.gasAfter],[0,0,0])
})
test('a distant flash has no effect, looking away attenuates it, weaker hits never shorten it',()=>{
 const a={},b={}
 assert.equal(fx.flashHit(a,0,fx.FLASH_RANGE,1),false)
 fx.flashHit(a,0,2,1);fx.flashHit(b,0,2,-1)
 assert.ok(b.flashUntil>0&&a.flashUntil>b.flashUntil)
 const end=a.flashUntil
 fx.flashHit(a,.05,3,-1)
 assert.equal(a.flashUntil,end)
 const props={},layer={style:{setProperty:(k,v)=>props[k]=+v}}
 fx.overlay(layer,a,.1,false)
 const light=props['--burst']
 fx.overlay(layer,a,.1,true)
 assert.ok(!layer.hidden&&light>props['--burst']&&props['--burst']>0)
 fx.overlay(layer,a,end,false)
 assert.equal(layer.hidden,true)
 fx.overlay(layer,{...a,dead:1},0,false)
 assert.equal(layer.hidden,true)
})
