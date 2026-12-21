// Pictures of the equipment. Every crew shares the gun sheet, five to a row.
import {SW9,PISTOL,SHOTGUN,SNIPER,MELEE,SKORPION,SAWN_OFF,CROSSBOW,UZI,DUAL_UZI,TEAR_GAS,FLASH_GRENADE} from './kit.js'
export const gunSheet=[SW9,PISTOL,SHOTGUN,SNIPER,SKORPION,SAWN_OFF,CROSSBOW,UZI,DUAL_UZI]
export function image(id){
 const n=gunSheet.indexOf(id)
 if(n>=0)return '<i aria-hidden="true" class="kitPhoto gun" style="background-position:'+n%5*25+'% '+(n>4?100:0)+'%"></i>'
 // Each crew's sheet holds its melee item first in the second row.
 if(id===MELEE)return '<i aria-hidden="true" class="kitPhoto" style="background-position:0% 100%"></i>'
 if(id===TEAR_GAS||id===FLASH_GRENADE){
   const gas=id===TEAR_GAS
   return '<i aria-hidden="true" class="kitPhoto utility '+(gas?'gas':'flash')+'" style="background-position:'+(gas?'66.667%':'0%')+' 0%"></i>'
 }
 const i=id-5
 return '<i aria-hidden="true" class="kitPhoto utility" style="background-position:'+i%4*100/3+'% '+(i>3?100:0)+'%"></i>'
}
