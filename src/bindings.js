// Each row is keyed by its original control, so existing input handlers,
// touch controls and saved preferences use stable semantic codes.

const movement=[['KeyW','Move forward'],['KeyS','Move back'],['KeyA','Move left'],['KeyD','Move right']]
const fire=[['Mouse0','Fire'],['Mouse2','Aim']]
const map=[['KeyM','Route map']]
const jump=[['Space','Jump / skip replay']]
const triggers=[[7,'Fire'],[6,'Aim']]
const layouts={
 match:{
   key:[...movement,['ShiftLeft','Sprint'],...jump,['KeyC','Crouch / slide / hold prone'],...fire,
     ['KeyR','Reload'],['KeyF','Interact / shop'],['KeyE','Killstreak call'],['Tab','Scoreboard'],
     ['Mouse1','Ping'],['KeyZ','Ping · alt'],['KeyQ','Camera'],['KeyH','Switch shoulder'],['KeyV','Draw melee'],['WheelUp','Swap weapons'],['WheelDown','Swap weapons · alt'],
     ['Digit1','Primary'],['Digit2','Secondary'],['Digit3','Throw / hold for distance'],['Digit4','Next grenade type'],['Digit5','Draw melee · alt']],
   pad:[...triggers,[0,'Jump / skip replay'],[1,'Crouch / slide / hold prone'],[10,'Sprint toggle'],
     [2,'Reload / interact'],[11,'Melee'],[8,'Scoreboard'],[12,'Ping'],[13,'Camera'],
     [3,'Tap to swap / hold for melee'],[5,'Throw / hold for distance'],[4,'Swap / killstreak call'],[14,'Swap · left'],[15,'Tap to switch shoulder or gun / hold for next grenade']]
 },
 drive:{
   key:[['KeyW','Accelerate'],['KeyS','Brake / reverse'],['KeyA','Steer left'],['KeyD','Steer right'],
     ['Space','Handbrake'],['KeyC','Rear view'],['KeyV','Camera'],['KeyH','Horn'],['KeyF','Exit car'],
     ['KeyR','Recover car'],['KeyG','Garage'],...map],
   pad:[[7,'Accelerate'],[6,'Brake / reverse'],[0,'Handbrake'],[2,'Rear view'],[3,'Camera'],
     [10,'Horn'],[4,'Exit car'],[8,'Route map']]
 },
 foot:{
   key:[...movement,['ShiftLeft','Sprint'],['KeyC','Crouch / hold prone'],...fire,['KeyR','Reload'],['KeyE','Interact / snatch'],['KeyF','Enter car / ride'],
     ...map,['ArrowLeft','Turn left'],['ArrowRight','Turn right'],['Space','Fire · alt'],['KeyQ','Aim · alt']],
   pad:[...triggers,[0,'Sprint'],[11,'Crouch / hold prone'],[2,'Reload'],[3,'Interact / snatch'],[4,'Enter car / ride'],[8,'Route map']]
 }
}
export const buttonNames=['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS','RS','D-pad ↑','D-pad ↓','D-pad ←','D-pad →']
const dualNames=['×','○','□','△','L1','R1','L2','R2','Create','Options','L3','R3',...buttonNames.slice(12)]
export let padName='Xbox'
export function identifyPad(id){
 padName=/DualSense|PlayStation|PS5|054c|DualShock/i.test(id||'')?'PlayStation':'Xbox'
}
export function padGlyph(text){
 if(!text||padName==='Xbox')return text
 const key=text.replace(/^Hold /,'')
 const index=buttonNames.indexOf(key)
 return index<0?text:text.slice(0,-key.length)+dualNames[index]
}
const names={
 Mouse0:'Left click',Mouse1:'Middle click',Mouse2:'Right click',Mouse3:'Mouse 4',Mouse4:'Mouse 5',
 WheelUp:'Wheel up',WheelDown:'Wheel down',ShiftLeft:'Left Shift',ShiftRight:'Right Shift',
 ControlLeft:'Left Ctrl',ControlRight:'Right Ctrl',AltLeft:'Left Alt',AltRight:'Right Alt',
 ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Backquote:'`',Minus:'−',Equal:'=',
 BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/'
}
export function label(code){
 if(typeof code==='number')return padGlyph(buttonNames[code])
 return names[code]||code.replace(/^(Key|Digit)/,'').replace('Numpad','Num ')
}
const keyPattern=/^(Key[A-Z]|Digit[0-9]|Numpad([0-9]|Enter|Decimal|Add|Subtract|Multiply|Divide)|F([1-9]|1[0-2])|Tab|Space|Enter|Backspace|Delete|Insert|Home|End|PageUp|PageDown|CapsLock)$/
function allowed(mode,device,id,value){
 if(device==='pad')return Number.isInteger(value)&&value>=0&&value<16&&value!==9
 if(typeof value!=='string'||(!keyPattern.test(value)&&!Object.hasOwn(names,value)))return false
 if(['KeyP','ShiftRight'].includes(value))return false
 if(mode!=='match'&&(['Tab','ArrowUp','ArrowDown'].includes(value)||mode==='drive'&&value.startsWith('Arrow')))return false
 // A wheel tick is an impulse. It cannot operate a held action.
 if(value.startsWith('Wheel')&&!['WheelUp','WheelDown'].includes(id))return false
 return true
}

const storage='gangs-of-london.bindings.v1'
const profiles={}
function standard(mode,device,id){
 if(device!=='pad')return id
 const pad=mode==='drive'?{2:1,3:13,4:3}:mode==='foot'?{0:10,11:1,3:4,4:3}:{}
 return pad[id]??id
}
let stored
try{stored=JSON.parse(localStorage.getItem(storage))}catch{}
for(const [mode,devices] of Object.entries(layouts)){
 profiles[mode]={}
 for(const [device,rows] of Object.entries(devices)){
   const ids=rows.map(([id])=>id)
   const saved=stored?.[mode]?.[device]
   let values=ids.map(id=>saved?.[id]??id)
   if(device==='pad'&&values.every((v,i)=>v===ids[i]))values=ids.map(id=>standard(mode,device,id))
   // Old on-foot layouts could use C or RS for another action. Give
   // crouch the vacated control without resetting the player's other binds.
   if(mode==='match'&&device==='key'&&saved){
     // Preserve existing rebinds of the new defaults, even when both are taken.
     for(const id of ['Mouse1','KeyZ','Digit4']){
       if(saved[id]==null&&values.indexOf(id)!==values.lastIndexOf(id)){
         const free=ids.find(key=>!key.startsWith('Wheel')&&!values.includes(key))
         if(free)values[ids.indexOf(id)]=free
       }
     }
   }
   if(mode==='foot'&&saved){
     const id=device==='pad'?11:'KeyC'
     if(saved[id]==null&&values.indexOf(id)!==values.lastIndexOf(id)){
       values[ids.indexOf(id)]=ids.find(value=>!values.includes(value))
     }
   }
   const ok=values.every((value,i)=>allowed(mode,device,ids[i],value))&&new Set(values).size===ids.length
   profiles[mode][device]=Object.fromEntries(ids.map((id,i)=>[id,ok?values[i]:standard(mode,device,id)]))
 }
}
function save(){
 try{localStorage.setItem(storage,JSON.stringify(profiles));return true}catch{return false}
}
export function physical(mode,id){
 return profiles[mode][typeof id==='number'?'pad':'key'][id]??id
}
export function entries(mode,device){
 return layouts[mode][device].map(([id,label])=>({id,label,value:physical(mode,id),standard:standard(mode,device,id)}))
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
 for(const [id] of layouts[mode][device])profiles[mode][device][id]=standard(mode,device,id)
 return save()
}
export const hint=(mode,id)=>label(physical(mode,id))
