// The host sets one profile for all CPU seats. No damage, visibility,
// health, respawn or accuracy changes apply to people in those seats.
export const levels=['Easy','Normal','Hard','Very Hard']
const skills=[
 {delay:.36,pace:1.32,repath:1.33,aim:-.17},
 {delay:0,pace:1,repath:1,aim:0},
 {delay:0,pace:.91,repath:.87,aim:.078},
 {delay:0,pace:.81,repath:.73,aim:.149,tactics:true}
]
export const validLevel=v=>Number.isInteger(v)&&v>=0&&v<levels.length
export const level=v=>validLevel(v)?v:1
export const profile=v=>skills[level(v)]
export const accuracy=(skill,base)=>Math.min(.925,Math.max(.09,base+skill.aim))
const key='gangs-of-london.bots.v1'
export function readLevel(){
 try{return level(JSON.parse(localStorage.getItem(key)))}catch{return 1}
}
export function rememberLevel(v){
 try{if(validLevel(v))localStorage.setItem(key,String(v))}catch{}
}
