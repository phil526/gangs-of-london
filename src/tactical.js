// Effect timers use the match clock. Only the host determines exposure.
import {dazeTime} from './perks.js'
export const SMOKE_RANGE=3*1.15, GAS_RANGE=5.65, GAS_TICK=.77, FLASH_RANGE=11.7875, STUN_RANGE=6.44
export const FLASH_SECONDS=2, STUN_SECONDS=2
export function clearEffects(a){
 a.flashUntil=a.gasUntil=a.gasAfter=0
 a.glare=false
}
const clamp=x=>Math.min(1,Math.max(0,x))
export function exposure(a,t){
 const gas=clamp(((a.gasUntil||0)-t)/.78)
 const flash=clamp(((a.flashUntil||0)-t)/.8)
 return {gas,flash}
}
export function spread(age,gas){
 const radial=gas?GAS_RANGE:SMOKE_RANGE
 return radial*clamp(Math.min(age/(gas?.67:.3),7-age))
}
// A continuous cloud may follow another. A target owns its tick timer,
// so crossing overlapping clouds cannot double the damage.
export function gasTick(owner,a,t,harm){
 a.gasUntil=t+.88*dazeTime(a.faction)
 if(a.gasAfter>t)return
 a.gasAfter=t+GAS_TICK
 harm(owner,a,2)
}
// Anyone hostile and in plain view of the burst is whited out for the full
// two seconds. The ringing belongs to a grenade, never to a searchlight.
export function flashHit(a,t,range){
 if(range>FLASH_RANGE)return false
 a.flashUntil=Math.max(a.flashUntil||0,t+FLASH_SECONDS*dazeTime(a.faction))
 a.glare=false
 return true
}
// Camera motion is visual only. The user's own aim angles are never changed.
export function disorient(cam,player,t,reduced){
 if(reduced||player.dead||!(player.gasUntil>t))return
 const {gas}=exposure(player,t)
 cam.rotation.z+=Math.sin(t*3.15)*.032*gas
 cam.rotation.x+=Math.sin(t*4.4)*.009*gas
}
export function overlay(layer,a,t,reduced){
 const {gas,flash}=exposure(a,t)
 const active=!a.dead&&(gas>0||flash>0)
 layer.hidden=!active
 if(!active)return
 layer.style.setProperty('--fog',String(gas*(reduced?.32:.62)))
 layer.style.setProperty('--burst',String(flash*(reduced?.36:.88)))
}
