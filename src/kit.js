// Game slots are shared by the selector, ammo display and simulation.
export const SW9=0,PISTOL=1,SHOTGUN=2,SNIPER=3,MELEE=4
export const STUN_GRENADE=5,GRENADE=6,SMOKE_GRENADE=7,STUN_GUN=8,TASER=9
export const SKORPION=10,SAWN_OFF=11,CROSSBOW=12,TEAR_GAS=13,FLASH_GRENADE=14,UZI=15,DUAL_UZI=16
const gadget={capacity:1,lift:0,zoom:0,load:1,gadget:true}
const orb={...gadget,capacity:3,throwable:true,delay:.56}
export const kit=[
 {name:'SW9',capacity:30,delay:.105,load:1.36,points:36,zoom:24,lift:1,
  icon:'M1 12H9V9H39V6H43V9H50V2H61V9H64V7H68V9H75L97 13V23L78 17H67L64 27H57L59 18H48L45 28L37 26L40 17H10V15H1ZM53 4V8H58V4Z'},
 {name:'PISTOL',capacity:12,delay:.24,load:.92,points:48,zoom:16,lift:.82,
  icon:'M26 5H30V3H34V5H65V2H69V5H73V12L68 14L72 28H58L55 19H47L43 14H29V11H26ZM48 13L50 16H55V13Z'},
 // Seven pellets a shell. Each keeps its damage to 9 m and fades to 46% by 26 m.
 {name:'THAMES',unlock:true,capacity:7,delay:.79,load:1.66,points:21,falloff:[9,26,.46],finish:'STEEL & WALNUT',zoom:12,lift:1.52,
  icon:'M2 6H45V4H60L66 8L76 11L98 17V28L88 25L74 17L66 16Q70 24 60 24Q50 24 48 16H42V15H22V13H3V10H2ZM52 17Q54 21 60 21Q64 20 62 16Z'},
 {name:'SNIPER',unlock:true,capacity:5,delay:1.13,load:1.94,points:50,headPoints:100,zoom:49,lift:1.31,
  icon:'M1 12H10V13H27V10H52V8H43L37 10V2L43 4H55V2H60V4H66L70 2V10L65 8H61V10H77V13L99 12V24L79 19H72L69 27H63L65 18H56V25H46V18H28V16H1Z'},
 {name:'MELEE',delay:.59,points:70,lift:0,zoom:0,load:1,capacity:0},
 {...orb,name:'STUN GRENADE',price:400,colour:'#59d9ff',
  icon:'M47 0H53L55 8L63 5L58 13L66 16L58 19L61 27L53 23L50 30L47 23L39 27L42 19L34 16L42 13L37 5L45 8ZM50 8L48 14L42 16L48 18L50 23L52 18L58 16L52 14ZM25 6L27 10L31 12L27 14L25 18L23 14L19 12L23 10ZM73 15L75 19L79 21L75 23L73 27L71 23L67 21L71 19Z'},
 {...orb,name:'GRENADE',price:600,colour:'#ff8046',
  icon:'M50 1A14 14 0 1 1 49.99 1ZM48 5L47 12L40 9L45 16L40 21L48 19L51 26L53 19L60 21L55 15L60 9L52 12ZM16 13H32V17H16ZM68 13H84V17H68ZM24 2L35 7L33 10L22 5ZM76 2L65 7L67 10L78 5ZM24 28L35 23L33 20L22 25ZM76 28L65 23L67 20L78 25Z'},
 {...orb,name:'SMOKE GRENADE',price:350,colour:'#62e5bc',
  icon:'M30 21C17 21 19 8 31 10C33 1 44 1 48 7C55 -4 69 1 69 11C82 8 83 21 72 21H56C58 16 66 18 65 12C60 17 51 12 49 21H43C42 14 34 18 31 14C30 19 38 17 38 21ZM33 24H65L60 27H38Z'},
 {...gadget,name:'STUN GUN',price:850,colour:'#ffdc50',delay:2.6,
  icon:'M55 0L39 17H49L45 30L62 12H52ZM34 4L24 15L34 26L39 22L32 15L39 8ZM66 4L76 15L66 26L61 22L68 15L61 8Z'},
 {...gadget,name:'TASER',price:1000,colour:'#bd93ff',delay:5,
  icon:'M12 14H34L39 4L45 21L53 3L60 14H78V9L90 16L78 23V18H58L54 12L45 30L38 14L36 18H12Z'},
 {name:'SKORPION',unlock:true,finish:'STEEL & WALNUT',colour:'#61d8ff',capacity:24,delay:.076,load:1.25,points:26,zoom:18,lift:.59,
  icon:'M11 9H19V7H25V4H28V7H34L41 2H70L76 7V16L71 17L74 28H62L59 20H52L49 16H43L39 29L29 26L33 15H21V13H11ZM40 7H70L68 5H43ZM53 15L55 18H60V15Z'},
 {name:'SAWN-OFF',unlock:true,finish:'STEEL & WALNUT',colour:'#ffaf66',capacity:2,delay:.43,load:1.51,points:22,zoom:10,lift:1.69,
  icon:'M7 6H10V4H14V6H47L51 4H61L64 8H70L87 18L92 25L84 28L67 18H63L60 22H51L47 17H24L21 14H7V11H46V10H7ZM52 16L54 19H58L60 16Z'},
 {name:'CROSSBOW',unlock:true,colour:'#8affdb',capacity:1,delay:.61,load:1.4,points:112,zoom:26,lift:.37,
  icon:'M8 15L21 9V13H30L39 2H52L51 5H42L37 11H63L68 8H79L75 13H91L96 8V23L91 18H75L79 22H68L63 19H37L42 25H51L52 28H39L30 17H21V21ZM41 14V16H68V14Z'},
 {...orb,name:'TEAR GAS',price:550,colour:'#d0ea77',
  icon:'M23 18Q20 10 29 10Q30 1 40 5Q48 -3 54 5Q68 0 71 11Q82 11 76 21H62L57 19L54 17H46L39 21H25ZM38 10L42 15H47L45 9ZM62 10L58 15H53L55 9ZM36 20H43V29H35L31 24ZM64 20H57V29H65L69 24ZM46 20H54V29H46Z'},
 {...orb,name:'FLASH GRENADE',price:450,colour:'#ffe9a1',
  icon:'M55 0L48 11H60L43 30L48 17H38L45 0ZM28 1L38 9L36 11L24 5ZM17 14H32V17H17ZM26 28L37 20L39 22L30 30ZM72 1L62 9L64 11L76 5ZM83 14H68V17H83ZM74 28L63 20L61 22L70 30Z'},
 {name:'UZI',unlock:true,finish:'STEEL & WALNUT',capacity:24,delay:.076,load:1.25,points:26,zoom:18,lift:.59,
  icon:'M8 9H20V7H31V3H36V6H66V2H72V7H77V16H64L66 30H56L54 18H50V16H38V15H21V12H8Z'},
 {name:'DUAL UZI',unlock:true,finish:'STEEL & WALNUT',capacity:32,delay:.064,load:2.18,points:22,zoom:14,lift:.56,draw:.38,
  icon:'M2 5H10V4H16V1H19V3H37V1H41V4H45V11H37L38 21H31L30 12H27V10H12V8H2ZM42 14H50V13H56V10H59V12H77V10H81V13H85V20H77L78 30H71L70 21H67V19H52V17H42Z'}
]
const gloveIcon='M24 20V11Q24 1 36 1Q48 1 46 14Q52 12 48 21L45 23H26ZM27 25H44V30H27ZM76 20V11Q76 1 64 1Q52 1 54 14Q48 12 52 21L55 23H74ZM56 25H73V30H56Z'
const caneIcon='M13 26L65 7Q73 -3 83 3Q94 14 80 21L77 16Q85 11 79 8Q74 5 68 12L15 30Z'
export const signatures=[
 {name:'BATON',icon:'M17 23L61 7L64 12L20 28ZM61 3L64 2L69 14L66 15ZM66 5L81 0L84 7L69 12Z'},
 {name:'ZOMBIE KNIFE',icon:'M9 26L25 12L56 6L60 16L54 15L52 18L46 17L44 20L38 19L35 22ZM56 3L60 1L66 18L62 20ZM63 5L85 1L88 8L66 14Z'},
 {name:'CRICKET BAT',icon:'M12 17L57 4L69 6L70 10L62 17L16 29ZM71 6L89 0L91 5L73 11Z'},
 {name:'FOLDING FAN',icon:'M50 29L20 13Q50 -11 80 13ZM44 11L50 25L54 11L50 21ZM31 12L44 22L36 11ZM67 11L56 22L71 12Z'},
 {name:'BOXING GLOVES',gloves:true,icon:gloveIcon},
 {name:'GOLD CANE',icon:caneIcon},
 {name:'BLUE GLOVES',gloves:true,icon:gloveIcon},
 {name:'AMBER CANE',icon:caneIcon},
 {name:'LAPTOP BAG',icon:'M21 8H37V1H63V8H79V29H21ZM42 8H58V5H42ZM26 12V15H74V12ZM45 16V21H55V16Z'},
 {name:'STAGE MIC',icon:'M16 23L58 9L62 19L19 29ZM63 13Q61 1 73 1Q84 1 84 12Q84 23 73 23Q64 23 63 13Z'}
]
export function kitBar(element,onPick,capacityOf,initial,onThrow){
 const slots=kit.map(({icon},i)=>{
   const button=document.createElement('button')
   button.innerHTML='<b></b><svg viewBox="0 0 100 30" aria-hidden="true"><path fill-rule="evenodd" d="'+(icon||'')+'"/></svg>'
   if(kit[i].throwable)button.append(document.createElement('small'))
   if(kit[i].colour)button.style.setProperty('--item',kit[i].colour)
   button.onclick=()=>onPick(i)
   if(kit[i].throwable){
     // Hold the icon for distance. A click without a pointer, such as one from
     // a screen reader, is a quick throw.
     let finger=null
     button.onpointerdown=e=>{
       if(e.button||finger!==null)return
       finger=e.pointerId
       button.setPointerCapture(finger)
       onThrow(i,'start')
     }
     const finish=phase=>e=>{
       if(e.pointerId!==finger)return
       finger=null
       onThrow(i,phase)
     }
     button.onpointerup=finish('release')
     button.onpointercancel=button.onlostpointercapture=finish('cancel')
     button.onclick=e=>{if(!e.detail&&(e.pointerId==null||e.pointerId<0))onPick(i)}
   }
   button.hidden=!initial.includes(i)
   button.style.order=initial.indexOf(i)
   element.append(button)
   return button
 })
 return (slot,faction,stock,order)=>{
   const special=signatures[faction],item=slot===MELEE?special:kit[slot]
   slots[MELEE].querySelector('path').setAttribute('d',special.icon)
   slots.forEach((el,i)=>{
     const label=i===MELEE?special.name:kit[i].name
     const position=order.indexOf(i)
     el.hidden=position<0
     el.setAttribute('aria-pressed',i===slot)
     if(el.hidden){
       el.removeAttribute('aria-keyshortcuts')
       el.removeAttribute('aria-label')
       el.removeAttribute('title')
       return
     }
     el.style.order=position
     el.title=label
     if(kit[i].throwable){
       el.lastElementChild.textContent=stock(i)
       el.title+=' · Throw · '+stock(i)+' left'
       el.setAttribute('aria-disabled',stock(i)===0)
     }
     el.setAttribute('aria-label',el.title)
   })
   document.querySelector('#stock path').setAttribute('d',item.icon)
   const capacity=capacityOf(slot)
   document.getElementById('capacity').textContent=slot===MELEE||item.gadget&&!item.throwable?'':'/ '+capacity
   document.getElementById('ticks').style.setProperty('--unit',100/(capacity||1)+'%')
   document.getElementById('hud').dataset.slot=slot
   document.getElementById('fire').textContent=item.throwable?'THROW':item.gadget?'ZAP':slot===MELEE?'STRIKE':'FIRE'
   document.getElementById('reload').hidden=document.getElementById('aim').hidden=slot===MELEE||!!item.gadget
 }
}
