// Shared by matches and the West End. Never tie a player's layout to a save or room.
const key='gangs-of-london.touch-size.v1'
const controls=[['stick','Joystick',160],['buttons','Action buttons',150]]
const sizes={}
let saved
try{saved=JSON.parse(localStorage.getItem(key))}catch{}
function apply(name,value){
 sizes[name]=value
 document.documentElement.style.setProperty('--touch-'+name,value/100)
}
for(const [name,,max] of controls){
 const value=saved?.[name]
 apply(name,Number.isInteger(value)&&value>=80&&value<=max&&value%5===0?value:100)
}

export function touchSizes(panel){
 panel.className='touchSizes'
 panel.innerHTML=`<div>TOUCH SIZE<button type="button">Reset sizes</button></div>`+
   controls.map(([name,label,max])=>`
     <label><span>${label}</span>
       <input type="range" aria-label="${label} size" min="80" max="${max}" step="5">
       <output></output><i aria-hidden="true" class="${name}"></i>
     </label>`).join('')
 function save(){
   try{localStorage.setItem(key,JSON.stringify(sizes))}catch{}
 }
 const inputs=panel.querySelectorAll('input')
 function refresh(){
   inputs.forEach((input,i)=>{
     const value=sizes[controls[i][0]]
     input.value=value
     input.nextElementSibling.value=value+'%'
     input.setAttribute('aria-valuetext',value+'%')
   })
 }
 inputs.forEach((input,i)=>input.oninput=()=>{
   apply(controls[i][0],input.valueAsNumber)
   refresh()
   save()
 })
 panel.querySelector('button').onclick=()=>{
   for(const [name] of controls)apply(name,100)
   refresh()
   save()
 }
 refresh()
}
