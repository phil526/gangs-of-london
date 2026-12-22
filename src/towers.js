// Loads a Deathmatch stage: its floors for walking and sight, its scenery, and
// what the radar shows of the storey the player is on.
import {ALDERWICK} from './venues.js'
import {alderwick,brent} from './deathmatch-data.js'
import {storeys} from './storeys.js'
import {buildAlderwick} from './alderwick.js'
import {buildBrent} from './brent-cross.js'

// Railings, glass and mesh stop people, not eyes or bullets.
const open=new Set(['steel','glass','security'])
// These stages have no locked room, so the shared code gets one that is never there.
export const noHall=()=>({name:'',x:0,y:0,depth:0,half:0,door:0,consoleX:0,gate:{gone:false},powerAt:null,reset(){},near:()=>false,inside:()=>false,use:()=>false,
 step:()=>false,open:()=>false,animate(){},hint(){},radar(){},connect(){},cell:()=>0,snapshot:()=>[null,false],restore:()=>true})
export function tower(stage,lights,index){
 const first=index===ALDERWICK,data=first?alderwick:brent
 const place=storeys({width:data.width,depth:data.depth,slabs:data.slabs.map(s=>[s[0],s[1],s[2],s[3],s[4],s[6]]),ramps:data.ramps,
   solids:data.solids.map(s=>[s[0],s[1],s[2],s[3],s[4],s[5],open.has(s[8])?1:0])})
 stage.userData.debrisHeight=(p,y)=>place.under(p.x,p.z,y,.12)??0
 // Walls and furniture between knee and head height, storey by storey.
 const near=y=>data.solids.filter(s=>s[2]<y+1.3&&s[2]+s[5]>y+.5)
 let shown=null,walls=[]
 function radar(map,y){
   const level=Math.round(y/data.level*2)/2*data.level
   if(shown!==level){shown=level;walls=near(level)}
   map.fillStyle='#ffffff10'
   for(const s of data.slabs)if(Math.abs(s[4]-level)<1.9)map.fillRect(s[0],s[2],s[1]-s[0],s[3]-s[2])
   map.fillStyle='#ffe2a322'
   for(const r of data.ramps)if(Math.min(r[4],r[5])<level+1&&Math.max(r[4],r[5])>level-1)map.fillRect(r[0]-r[1]/2,Math.min(r[2],r[3]),r[1],Math.abs(r[3]-r[2]))
   map.fillStyle='#f6f0ff30';map.strokeStyle='#fff6edc4';map.lineWidth=.14
   for(const [x,z,,w,d] of walls){map.fillRect(x-w/2,z-d/2,w,d);map.strokeRect(x-w/2,z-d/2,w,d)}
   map.strokeStyle='#f2e3cc';map.lineWidth=.2;map.strokeRect(-data.width,-data.depth,2*data.width,2*data.depth)
 }
 const floorName=y=>first?y<1.6?'GROUND':y<5.2?'FIRST':'SECOND':y<2.2?'GROUND':y<7?'GALLERY':'TERRACE'
 const area=first?p=>{
   const side=Math.abs(p.x)<10?p.y>2.6?p.z<0?'NORTH BRIDGE':'DRYING DECK':p.x>1&&p.z<2?'LAUNDERETTE':p.z>4?'BALL COURT':'COURTYARD':
     Math.abs(p.z)>14?(p.x<0?'YELLOW':'BLUE')+' STAIR':(p.x<0?'WEST':'EAST')+' BLOCK'
   return side+'   /   '+floorName(p.y)
 }:p=>{
   const side=p.y>7?'FOOD TERRACE':p.z<-19&&Math.abs(p.x)<15&&p.y<2?'FOOD HALL':Math.abs(p.x)<10?p.y>3?'CROSSING':'CLOCK COURT':(p.x<0?'WEST':'EAST')+(p.y>3?' GALLERY':' SHOPS')
   return side+'   /   '+floorName(p.y)
 }
 stage.userData.tower={place,pads:data.pads,data,radar,area}
 ;(first?buildAlderwick:buildBrent)(stage,data,lights)
}
