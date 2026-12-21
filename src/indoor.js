import {hint as controlHint} from './bindings.js'
// Each street opens into a building on its east side. Depth runs along
// world +X and the shopfront spans world Z. All dimensions are in metres.
import {buildHall} from './hall-art.js'
import {blockers} from './world.js'
import {gridZ} from './bounds.js'
import {WESTFIELD,site} from './venues.js'

export const halls=[
 // Name, district, theme, trim, front, half width, depth, ground.
 ['CROWN CLOCKS','THE HOROLOGY ROOMS',0x164337,0xffd17d,15,8,14,0],
 ['BRIXTON SOUND','VINYL  •  DUB  •  SOUL',0x612838,0xffb155,15,8,16,0],
 ['LOST LONDON','TRANSPORT EXHIBITION',0x173c6c,0x78e1fc,15,8,14,0],
 ['LOTUS HOUSE','TEA  •  LANTERNS  •  GIFTS',0x802335,0xffb555,15,8,15,0],
 ['RISE BOXING CLUB','COMMUNITY SPORTS HALL',0x124453,0xffb943,20,10,16,4],
 ['STRAND GALLERY','THE COLOUR OF LONDON',0x3a3853,0xffcb86,24,14,16,0],
 ['THE PALM HOUSE','TROPICAL COLLECTION',0x125147,0xe6f28b,24,10,14,0],
 ['LANE EIGHT','BOWLING  •  W12',0x37234f,0x5cf6ed,22,8,16,0],
 ['GRANARY WORKS','ART  •  TEXTILES  •  DESIGN',0x105564,0xffb96c,24,14,16,0],
 ['PEMBURY SOCIAL','HACKNEY COMMUNITY CLUB',0x493354,0xffcb48,24,14,16,0],
 ['THE CROWN & FINCH','BRASSERIE  /  DINING ROOM',0x194835,0xffc260,24,14,16,0],
 ['NIGHTJAR CLUB','BOOKS  /  VINYL  /  TERRACE',0x24384d,0xf8b169,24,14,16,3.4]
]
export const maxHallCells=Math.max(...halls.map(h=>h[6]*(h[5]*2-1)))

export function interior(stage,venue){
 const index=site(venue)
 const [name,byline,colour,trim,x,half,depth,y]=halls[index]
 const door=half===14?8:half===10?5.5:4.5
 // Keep a generous lane through each side of the room and a shortcut
 // through the illuminated centre shutter once the switch is activated.
 const wall=(u,d,w,length,h)=>{
   const b={x:x+d,z:u,w:length,d:w,h:y+h}
   if(index===WESTFIELD)b.deck=0
   blockers.push(b)
   return b
 }
 const gate=wall(0,0,3.14,.22,3.13)
 const consoleX=x+depth-4
 const art=buildHall(stage,{index,name,byline,colour,trim,x,half,depth,y,door,wall})
 let started=null,firstCell,edge
 const open=(time,powerAt=started)=>powerAt!==null&&time-powerAt>=.76
 function inside(a){
   return !a.upper&&a.x>x+.05&&a.x<x+depth&&Math.abs(a.z)<half
 }
 function near(a){
   return a&&!a.dead&&inside(a)&&Math.hypot(a.x-consoleX,a.z)<2.85
 }
 function use(a,time){
   if(!near(a)||started!==null)return false
   started=time
   return true
 }
 function step(time){
   if(gate.gone||!open(time))return false
   gate.gone=true
   return true
 }
 function animate(time,powerAt=started){
   const on=powerAt!==null&&time>=powerAt
   art(on?time-powerAt:0,on,time)
 }
 function reset(){
   started=null;gate.gone=false
   animate(0)
 }
 // Send the collision change as well as the animation start. A guest's
 // clock may be one render frame either side of the opening threshold.
 function snapshot(){return [started,!!gate.gone]}
 function restore(data){
   if(!Array.isArray(data)||data.length!==2)return false
   const [at,gone]=data
   if(typeof gone!=='boolean'||(at===null?gone:!Number.isFinite(at)||at<0||at>241))return false
   started=at;gate.gone=gone
   return true
 }
 function hint(a,button,pad){
   if(started!==null||!near(a))return
   button.hidden=button.disabled=false
   const text=(!pad&&matchMedia('(pointer:coarse)').matches?'':'[ '+controlHint('match',pad?2:'KeyF')+' ]  ')+'POWER ON  /  OPEN SHUTTER'
   if(button.textContent!==text)button.textContent=text
 }
 // Append just the extra room cells, retaining the street's indexing,
 // including both decks and all four links at Westfield.
 const rows=2*half-1
 function cell(X,Z){return firstCell+(X-edge)*rows+Z+half-1}
 function connect(grid,width,radius,free){
   firstCell=grid.length;edge=radius
   for(let X=edge;X<x+depth;X++)for(let Z=1-half;Z<half;Z++){
     const n=grid.length,p={x:X,z:Z,upper:false,edges:[],open:free(X,Z)}
     grid.push(p)
     const prev=X===edge?(Z+gridZ+1)*width-1:n-rows
     for(const j of Z===1-half?[prev]:[prev,n-1]){
       const q=grid[j]
       if(q.open)p.edges.push(j)
       if(p.open)q.edges.push(n)
     }
   }
 }
 function radar(c,a){
   if(a.upper)return
   c.save()
   c.strokeStyle='#70ffe0';c.lineWidth=.28;c.fillStyle='#53dfbc21'
   c.fillRect(x,-half,depth,2*half)
   c.beginPath();c.moveTo(x,-half);c.lineTo(x+depth,-half);c.lineTo(x+depth,half);c.lineTo(x,half);c.stroke()
   c.lineWidth=.53
   for(const s of [-1,1]){
     c.beginPath();c.moveTo(x-.85,s*door-1.23);c.lineTo(x+.57,s*door);c.lineTo(x-.85,s*door+1.23);c.stroke()
   }
   // Keep the unpowered switch visible at the edge of a rotating radar.
   // Use canvas pixels so it is equally legible on the bigger maps.
   const m=c.getTransform()
   const dx=m.e+consoleX*m.a-150,dy=m.f+consoleX*m.b-150
   const r=Math.hypot(dx,dy)
   if(started===null||r<127){
     const k=Math.min(1,127/Math.max(1,r))
     c.setTransform(1,0,0,1,150+dx*k,150+dy*k)
     if(r>127){
       c.save();c.rotate(Math.atan2(dy,dx))
       c.fillStyle='#70ffe0';c.beginPath()
       c.moveTo(11,-8);c.lineTo(21,0);c.lineTo(11,8);c.fill()
       c.restore()
     }
     c.rotate(Math.PI/4)
     c.fillStyle='#071623';c.fillRect(-9,-9,18,18)
     c.fillStyle=started===null?'#ffd35d':'#52ffd9';c.fillRect(-6.5,-6.5,13,13)
   }
   c.restore()
 }
 return {name,x,y,depth,half,door,consoleX,gate,get powerAt(){return started},
   reset,near,inside,use,step,open,animate,hint,radar,connect,cell,snapshot,restore}
}
