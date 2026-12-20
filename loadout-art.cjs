// Print equipment cards using the player models. Requires playwright-core and Chrome.
// Run with CHROME_PATH set if Chrome is not installed at the default Windows path.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright-core'),esbuild=require('esbuild')
const root=__dirname
const from=(n)=>fs.readFileSync(path.join(root,'src',n+'.js'),'utf8')
const src=String.raw`import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {kit,signatures} from './src/kit.js'
import {viewModel} from './src/models.js'
import {extraModel} from './src/props.js'
import {gadgetModel} from './src/gadget-models.js'
import {crossbow} from './src/crossbow.js'
import {skorpion} from './src/skorpion.js'
import {sawnOff} from './src/sawn-off.js'
const W=544,H=256
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
renderer.setPixelRatio(1);renderer.setSize(W,H)
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22
const scene=new T.Scene(),lights=new T.PMREMGenerator(renderer)
scene.environment=lights.fromScene(new RoomEnvironment(),.025).texture
scene.environmentIntensity=.74
scene.add(new T.HemisphereLight(0xc0dbff,0xf6dcc5,.87))
for(let [x,y,z,col,power] of [[3,5,2,0xffefd9,2.95],[-2,2,3,0x6bbdff,4.35],[2,2,-4,0xc9edff,1.36],[0,-3,-3,0xffd290,.51]]){
 const light=new T.DirectionalLight(col,power)
 light.position.set(x,y,z);scene.add(light)
}
const cam=new T.OrthographicCamera(-W/H,W/H,1,-1,.01,30)
cam.position.z=5
const out=document.createElement('canvas')
out.width=4*W;out.height=2*H
const g=out.getContext('2d')
window.printTeam=(team)=>{
 g.clearRect(0,0,out.width,out.height)
 const notes=[]
 const items=team===10?[5,6,7,8,9]:[0,1,2,3,4,10,11,12]
 if(team===10)team=0
 for(let n of items){
    const item=kit[n]
    const gun=[viewModel,,,,,,,,,,skorpion,sawnOff,crossbow][n]?.(team)??(item.gadget?gadgetModel(team,n):extraModel(team,n,new T.Group()))
    const prop=gun.weapon
    prop.removeFromParent()
    if(!signatures[team].gloves||n!==4)gun.hand.removeFromParent()
    gun.flash?.removeFromParent()
    gun.charm?.removeFromParent()
    prop.traverse(part=>{if(part.isSprite)part.visible=false})
    if(gun.sleeves)gun.sleeves.right?.removeFromParent()
    prop.position.set(0,0,0);prop.rotation.set(0,0,0)
    const pivot=new T.Group(),turn=new T.Group()
    pivot.add(turn);turn.add(prop);scene.add(pivot)
    const utility=item.gadget
    turn.rotation.set(.19,utility?-.38:-1.285,utility?.112:-.125,'ZXY')
    if(n===4){
      const pose=[[.17,-1.3,-.86],[.13,-1.06,-.97],[.1,-1.27,-.88],[.04,-.46,.13],[.05,-.78,-.32],[.05,-.54,-1.08],[.05,-.73,.29],[.05,-.52,-1.12],[.13,-.51,-.1],[.05,-1.4,1.1]][team]
      turn.rotation.set(...pose,'ZXY')
    }
    if(n===12)turn.rotation.set(.52,-1.22,-.073,'ZXY')
    if(n===8||n===9)turn.rotation.set(.08,-.42,-.22,'ZXY')
    turn.updateWorldMatrix(true,true)
    const bounds=new T.Box3(),v=new T.Vector3()
    prop.traverseVisible(node=>{
      if(!node.isMesh)return
      const p=node.geometry.attributes.position
      for(let i=0;i<p.count;i++)bounds.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(node.matrixWorld))
    })
    const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3())
    const scale=(utility?1.65:1.81)/Math.max(size.y,size.x*H/W)
    if(!Number.isFinite(scale))throw Error('Empty item '+n)
    pivot.scale.setScalar(scale);pivot.position.copy(center).multiplyScalar(-scale)
    notes.push([n,size.x.toFixed(2),size.y.toFixed(2)])
    renderer.render(scene,cam)
    const cell=items.indexOf(n)
    g.drawImage(renderer.domElement,cell%4*W,Math.floor(cell/4)*H)
    scene.remove(pivot)
 }
 return {image:out.toDataURL('image/webp',.882),notes}
}`

async function run(){
 const bundle=await esbuild.build({absWorkingDir:root,stdin:{contents:src,resolveDir:root},write:false,bundle:true,plugins:[{
   name:'hide-player-hands',
   setup(build){
     // These optional frame-only parts are attached to the item bone in a match.
     build.onLoad({filter:/[\\/](props|sidearm|models)\.js$/},args=>{
       if(path.dirname(args.path)!==path.join(root,'src'))return
       const name=path.basename(args.path,'.js')
       const contents=from(name)
          .replace('function rightHand(p,colour,edge){','function rightHand(p,colour,edge){return;')
          .replace('function glove(parent,s,cloth,edge){','function glove(parent,s,cloth,edge){parent=group();')
          .replace('orb(weapon,.085,-.308,.131,.202,.226,.278,ink)','')
          .replace(/ for\(let i=0;i<3;i\+\+\)round\(weapon,-\.041,[^\n]*/,'')
       return {contents}
     })
   }
 }]})
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking']})
 try{
    const page=await browser.newPage()
    page.on('pageerror',e=>console.error(e.message))
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,500))})
    await page.setContent('<!doctype html><meta charset="utf-8"><title>Print cards</title>')
    await page.addScriptTag({content:bundle.outputFiles[0].text})
    const list=process.argv.length>2?process.argv.slice(2).map(Number):Array.from({length:11},(_,i)=>i)
    for(const team of list){
       const {image,notes}=await page.evaluate(i=>window.printTeam(i),team)
       const buffer=Buffer.from(image.split(',')[1],'base64')
       if(!image.startsWith('data:image/webp')||buffer.length<18000)throw Error('Invalid sheet')
       fs.writeFileSync(path.join(root,'generated_images','loadout-'+team+'.webp'),buffer)
       console.log('TEAM',team,buffer.length,notes[4])
    }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
