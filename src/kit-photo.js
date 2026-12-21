// Pictures of the equipment, five to a row. Every crew shares both sheets.
import {SW9,PISTOL,SHOTGUN,SNIPER,MELEE,SKORPION,SAWN_OFF,CROSSBOW,UZI,DUAL_UZI,STUN_GRENADE,GRENADE,SMOKE_GRENADE,TEAR_GAS,FLASH_GRENADE,STUN_GUN,TASER} from './kit.js'
export const gunSheet=[SW9,PISTOL,SHOTGUN,SNIPER,SKORPION,SAWN_OFF,CROSSBOW,UZI,DUAL_UZI]
// The ten crews' melee weapons follow these, in faction order.
export const gearSheet=[STUN_GRENADE,GRENADE,SMOKE_GRENADE,TEAR_GAS,FLASH_GRENADE,STUN_GUN,TASER]
export function image(id,crew=0){
 const gun=gunSheet.indexOf(id)
 const [sheet,n,rows]=gun>=0?['gun',gun,2]:['gear',id===MELEE?gearSheet.length+crew:gearSheet.indexOf(id),4]
 return '<i aria-hidden="true" class="kitPhoto '+sheet+'" style="background-position:'+n%5*25+'% '+(100*Math.floor(n/5)/(rows-1)).toFixed(3)+'%"></i>'
}
