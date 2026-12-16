// Each row is keyed by its original control, so existing input handlers,
// touch controls and saved preferences use stable semantic codes.
import {kit,slotKeys} from './kit.js'

const movement=[['KeyW','Move forward'],['KeyS','Move back'],['KeyA','Move left'],['KeyD','Move right']]
const fire=[['Mouse0','Fire'],['Mouse2','Aim']]
const map=[['KeyM','Route map']]
const jump=[['Space','Jump / skip replay']]
const triggers=[[7,'Fire'],[6,'Aim']]
const layouts={
 match:{
   key:[...movement,['ShiftLeft','Sprint'],...jump,['KeyC','Crouch / slide / hold prone'],...fire,
     ['KeyR','Reload'],['KeyF','Interact / shop'],['KeyE','Answer phone'],['Tab','Scoreboard'],
     ['KeyV','Quick melee'],['WheelUp','Previous slot'],['WheelDown','Next slot'],
     ...kit.map((item,i)=>[(i<10?'Digit':'Key')+slotKeys[i],i===4?'Melee slot':item.name])],
   pad:[...triggers,[0,'Jump / skip replay'],[1,'Crouch / slide / hold prone'],[10,'Sprint toggle'],
     [2,'Reload / interact'],[11,'Melee'],[8,'Scoreboard'],[12,'Answer phone'],
     [4,'Previous slot'],[5,'Next slot'],[3,'Next slot · alt'],[14,'Previous slot · alt'],[15,'Next slot · D-pad']]
 },
 drive:{
   key:[['KeyW','Accelerate'],['KeyS','Brake / reverse'],['KeyA','Steer left'],['KeyD','Steer right'],
     ['Space','Handbrake'],['KeyC','Rear view'],['KeyV','Camera'],['KeyH','Horn'],['KeyF','Exit car'],
     ['KeyR','Recover car'],['KeyG','Garage'],...map],
   pad:[[7,'Accelerate'],[6,'Brake / reverse'],[0,'Handbrake'],[2,'Rear view'],[3,'Camera'],
     [10,'Horn'],[4,'Exit car'],[8,'Route map']]
 },
 foot:{
   key:[...movement,['ShiftLeft','Sprint'],['KeyC','Crouch / slide / hold prone'],...fire,['KeyR','Reload'],['KeyE','Interact / snatch'],['KeyF','Enter car / ride'],
     ...map,['ArrowLeft','Turn left'],['ArrowRight','Turn right'],['Space','Fire · alt'],['KeyQ','Aim · alt']],
   pad:[...triggers,[0,'Sprint'],[11,'Crouch / slide / hold prone'],[2,'Reload'],[3,'Interact / snatch'],[4,'Enter car / ride'],[8,'Route map']]
 }
}
const buttonNames=['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS','RS','D-pad ↑','D-pad ↓','D-pad ←','D-pad →']
const names={
 Mouse0:'Left click',Mouse1:'Middle click',Mouse2:'Right click',Mouse3:'Mouse 4',Mouse4:'Mouse 5',
 WheelUp:'Wheel up',WheelDown:'Wheel down',ShiftLeft:'Left Shift',ShiftRight:'Right Shift',
 ControlLeft:'Left Ctrl',ControlRight:'Right Ctrl',AltLeft:'Left Alt',AltRight:'Right Alt',
 ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Backquote:'`',Minus:'−',Equal:'=',
 BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/'
}
export function label(code){
 if(typeof code==='number')return buttonNames[code]
 return names[code]||code.replace(/^(Key|Digit)/,'').replace('Numpad','Num ')
}
const keyPattern=/^(Key[A-Z]|Digit[0-9]|Numpad([0-9]|Enter|Decimal|Add|Subtract|Multiply|Divide)|F([1-9]|1[0-2])|Tab|Space|Enter|Backspace|Delete|Insert|Home|End|PageUp|PageDown|CapsLock)$/
function allowed(mode,device,id,value){
 if(device==='pad')return Number.isInteger(value)&&value>=0&&value<16&&value!==9&&(mode==='match'||value!==1)
 if(typeof value!=='string'||(!keyPattern.test(value)&&!Object.hasOwn(names,value)))return false
 if(['KeyP','ShiftRight'].includes(value))return false
 if(mode!=='match'&&(['Tab','ArrowUp','ArrowDown'].includes(value)||mode==='drive'&&value.startsWith('Arrow')))return false
 // A wheel tick is an impulse. It cannot operate a held action.
 if(value.startsWith('Wheel')&&!['WheelUp','WheelDown'].includes(id))return false
 return true
}

const storage='gangs-of-london.bindings.v1'
const profiles={}
let stored
try{stored=JSON.parse(localStorage.getItem(storage))}catch{}
for(const [mode,devices] of Object.entries(layouts)){
 profiles[mode]={}
 for(const [device,rows] of Object.entries(devices)){
   const ids=rows.map(([id])=>id)
   const saved=stored?.[mode]?.[device]
   const values=ids.map(id=>saved?.[id]??id)
   // Old on-foot layouts could use C or RS for another action. Give
   // crouch the vacated control without resetting the player's other binds.
   if(mode==='foot'&&saved){
     const id=device==='pad'?11:'KeyC'
     if(saved[id]==null&&values.indexOf(id)!==values.lastIndexOf(id)){
       values[ids.indexOf(id)]=ids.find(value=>!values.includes(value))
     }
   }
   const ok=values.every((value,i)=>allowed(mode,device,ids[i],value))&&new Set(values).size===ids.length
   profiles[mode][device]=Object.fromEntries(ids.map((id,i)=>[id,ok?values[i]:id]))
 }
}
function save(){
 try{localStorage.setItem(storage,JSON.stringify(profiles));return true}catch{return false}
}
export function physical(mode,id){
 return profiles[mode][typeof id==='number'?'pad':'key'][id]??id
}
export function entries(mode,device){
 return layouts[mode][device].map(([id,label])=>({id,label,value:physical(mode,id)}))
}
export function resolve(mode,code){
 const profile=profiles[mode].key
 for(const [id] of layouts[mode].key)if(profile[id]===code)return id
 return Object.hasOwn(profile,code)?'':code
}
export function assign(mode,device,id,value){
 const rows=layouts[mode][device],profile=profiles[mode][device]
 if(!rows.some(row=>row[0]===id)||!allowed(mode,device,id,value))
   return {error:'That control is reserved or unavailable. Choose another.',saved:false}
 const other=rows.find(row=>profile[row[0]]===value&&row[0]!==id)
 if(other){
   if(!allowed(mode,device,other[0],profile[id]))return {error:'Bind that action to a spare key before moving it here.',saved:false}
   profile[other[0]]=profile[id]
 }
 profile[id]=value
 return {saved:save(),swapped:other?.[1]}
}
export function reset(mode,device){
 for(const [id] of layouts[mode][device])profiles[mode][device][id]=id
 return save()
}
export const hint=(mode,id)=>label(physical(mode,id))
