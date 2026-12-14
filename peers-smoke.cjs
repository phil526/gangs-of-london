// Chromium's own WebRTC channels in separate browser contexts. Via local
// TURN and simulated signalling. PEERJS_CLOUD=1 also
// exercises real internet signalling using the same code as the release.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const esbuild=require('esbuild')
const cloud=process.env.PEERJS_CLOUD==='1'
const scripts=esbuild.buildSync({entryPoints:['src/peers.js'],bundle:true,minify:true,write:false,globalName:'transport'}).outputFiles[0].text
async function pageFor(context,relay,offline=false){
 const page=await context.newPage()
 page.on('pageerror',error=>{throw error})
 await page.route('http://localhost/room',route=>route.fulfill({contentType:'text/html',body:'<!doctype html>'}))
 await relay.init(page,!offline&&!cloud)
 if(offline)await page.routeWebSocket('wss://0.peerjs.com/**',ws=>ws.close())
 await page.goto('http://localhost/room')
 await page.evaluate(()=>{
   window.dial=code=>{
     window.events={opened:false,clients:[],data:[],left:[],errors:[]}
     window.net=transport.openPeers({
       code,
       onOpen(){events.opened=true},
       onConnect(id){events.clients.push(id);net.send(id,{first:true})},
       onData(id,message){events.data.push(message)},
       onDisconnect(id){events.left.push(id)},
       onError(message,fatal){events.errors.push({message,fatal})}
     })
     return net.code
   }
 })
 await page.addScriptTag({content:scripts})
 assert.equal(await page.evaluate(()=>rtcLinks.length),0)
 return page
}
async function check(browser,relay,local){
 const context=await browser.newContext()
 const host=await pageFor(context,relay,local)
 const guest=await pageFor(local?context:await browser.newContext(),relay,local)
 const code=await host.evaluate(()=>dial())
 assert.match(code,/^[A-HJ-NP-Z2-9]{8}$/)
 await host.waitForFunction(()=>events.opened||events.errors.length)
 if(local)assert.equal(await host.evaluate(()=>events.errors[0]?.fatal),false)
 else assert.deepEqual(await host.evaluate(()=>events.errors),[])
 await guest.evaluate(code=>dial(code.slice(0,4)+' - '+code.slice(4).toLowerCase()),code)
 await Promise.all([host,guest].map(async page=>{
   await page.waitForFunction(()=>events.data.length||events.errors[0]?.fatal)
   const result=await page.evaluate(()=>({clients:events.clients.length,errors:events.errors,data:events.data,connected:rtcLinks.some(pc=>pc.connectionState==='connected')}))
   assert.deepEqual(result.data,[{first:true}],JSON.stringify(result))
   assert.equal(result.clients,1)
   assert.equal(result.connected,!local)
 }))
 assert.ok(await guest.evaluate(()=>Array.from({length:64},(_,index)=>net.send(events.clients[0],{index})).every(Boolean)))
 await host.waitForFunction(()=>events.data.length===65)
 assert.deepEqual(await host.evaluate(()=>events.data.slice(1).map(obj=>obj.index)),Array.from({length:64},(_,index)=>index))
 await host.evaluate(()=>{const id=events.clients[0];net.send(id,{reason:'full'});net.drop(id)})
 await guest.waitForFunction(()=>events.left.length===1)
 await host.waitForFunction(()=>events.left.length===1)
 assert.deepEqual(await guest.evaluate(()=>events.data.at(-1)),{reason:'full'})
 await guest.evaluate(()=>net.close())
 await guest.evaluate(code=>dial(code),code)
 await guest.waitForFunction(()=>events.data.length)
 await host.evaluate(()=>net.close())
 await guest.waitForFunction(()=>events.left.length===1)
 assert.equal(await guest.evaluate(()=>net.send(events.clients[0],{stale:true})),false)
 await guest.evaluate(()=>net.close())
 await guest.evaluate(()=>dial('00'))
 await guest.waitForFunction(()=>events.errors[0]?.fatal)
 assert.equal(await guest.evaluate(()=>events.clients.length),0)
 if(!local)await guest.context().close()
 await context.close()
 console.log(local?'Same-browser fallback':cloud?'PeerJS Cloud + WebRTC':'WebRTC with local signalling','passed')
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 const relay=await require('./peers-relay.cjs')()
 try{
   await check(browser,relay,true)
   await check(browser,relay,false)
 }finally{relay.close();await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
