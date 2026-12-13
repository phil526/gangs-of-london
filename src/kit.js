// Game slots are shared by the selector, ammo display and simulation.
export const SW9=0,PISTOL=1,SHOTGUN=2,SNIPER=3,MELEE=4
export const kit=[
 {name:'SW9',capacity:30,delay:.105,load:1.36,points:36,zoom:24,lift:1,
  icon:'M1 12H9V9H39V6H43V9H50V2H61V9H64V7H68V9H75L97 13V23L78 17H67L64 27H57L59 18H48L45 28L37 26L40 17H10V15H1ZM53 4V8H58V4Z'},
 {name:'PISTOL',price:300,capacity:12,delay:.24,load:.92,points:48,zoom:16,lift:.82,
  icon:'M26 5H30V3H34V5H65V2H69V5H73V12L68 14L72 28H58L55 19H47L43 14H29V11H26ZM48 13L50 16H55V13Z'},
 {name:'SHOTGUN',price:750,capacity:6,delay:.79,load:1.66,points:18,zoom:12,lift:1.52,
  icon:'M2 8H8V6H11V8H48V6H70L81 12L98 14V25L78 17L68 16L66 21H57L54 16H42V19H19V15H4ZM58 15L60 18H64L65 15Z'},
 {name:'SNIPER',price:1200,capacity:5,delay:1.13,load:1.94,points:110,zoom:49,lift:1.31,
  icon:'M1 12H10V13H27V10H52V8H43L37 10V2L43 4H55V2H60V4H66L70 2V10L65 8H61V10H77V13L99 12V24L79 19H72L69 27H63L65 18H56V25H46V18H28V16H1Z'},
 {name:'MELEE',delay:.59,points:70,lift:0,zoom:0,load:1,capacity:0}
]
export const signatures=[
 {name:'BATON',icon:'M17 23L61 7L64 12L20 28ZM61 3L64 2L69 14L66 15ZM66 5L81 0L84 7L69 12Z'},
 {name:'ZOMBIE KNIFE',icon:'M9 26L25 12L56 6L60 16L54 15L52 18L46 17L44 20L38 19L35 22ZM56 3L60 1L66 18L62 20ZM63 5L85 1L88 8L66 14Z'},
 {name:'CRICKET BAT',icon:'M12 17L57 4L69 6L70 10L62 17L16 29ZM71 6L89 0L91 5L73 11Z'},
 {name:'FOLDING FAN',icon:'M50 29L20 13Q50 -11 80 13ZM44 11L50 25L54 11L50 21ZM31 12L44 22L36 11ZM67 11L56 22L71 12Z'},
 {name:'BOXING GLOVES',icon:'M24 20V11Q24 1 36 1Q48 1 46 14Q52 12 48 21L45 23H26ZM27 25H44V30H27ZM76 20V11Q76 1 64 1Q52 1 54 14Q48 12 52 21L55 23H74ZM56 25H73V30H56Z'},
 {name:'GOLD CANE',icon:'M13 26L65 7Q73 -3 83 3Q94 14 80 21L77 16Q85 11 79 8Q74 5 68 12L15 30Z'}
]
export function kitBar(element,onPick,owns,pending){
 const slots=kit.map(({icon},i)=>{
   const button=document.createElement('button')
   button.innerHTML='<b>'+(i+1)+'</b><svg viewBox="0 0 100 30" aria-hidden="true"><path fill-rule="evenodd" d="'+(icon||'')+'"/></svg>'
   button.onclick=()=>onPick(i)
   element.append(button)
   return button
 })
 return (slot,faction)=>{
   const special=signatures[faction],item=slot===MELEE?special:kit[slot]
   slots[MELEE].querySelector('path').setAttribute('d',special.icon)
   slots.forEach((el,i)=>{
     const label=i===MELEE?special.name:kit[i].name
     const locked=!owns(i)
     el.setAttribute('aria-pressed',i===slot)
     el.setAttribute('aria-disabled',locked)
     el.title=locked?label+(pending(i)?' · Collect at Bossman’s':' · Locked · £'+kit[i].price):label
     el.setAttribute('aria-label',el.title)
   })
   document.querySelector('#stock path').setAttribute('d',item.icon)
   document.getElementById('capacity').textContent=slot===MELEE?'':'/ '+item.capacity
   document.getElementById('ticks').style.setProperty('--unit',100/(item.capacity||1)+'%')
   document.getElementById('hud').dataset.slot=slot
   document.getElementById('fire').textContent=slot===MELEE?'STRIKE':'FIRE'
   document.getElementById('reload').hidden=document.getElementById('aim').hidden=slot===MELEE
 }
}
