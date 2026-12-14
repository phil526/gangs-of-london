// Each hall faces east. The art, floor plans, player and shoulder camera all
// use metres from its doorstep, across the shopfront and then into the block.
export const halfWidth=14,depth=28,door=2.65
export const halls=[
 ['Orbit Arcade','Piccadilly', -14.5,50,'#56f7ff','#ff41bd',
   ['Play Star Run','Spin the prize wheel','Start the light show']],
 ['Prism Gallery','Soho',-114.5,-150,'#ffcd7e','#86efdc',
   ['Change the print','Turn the sculpture','Curate the triptych']],
 ['Lantern Hall','Chinatown',85.5,-150,'#ff9270','#ffda61',
   ['Light the lanterns','Brew the tea','Strike the gong']]
].map(([name,area,x,z,color,accent,labels],id)=>{
 const fixtures=[]
 function stand(type,u,d,w,l,h){
   fixtures.push({type,u,d,w,l,h})
 }
 stand('counter',9,4.1,5,1.12,1.17)
 stand('staff',9,5.3,.62,.62,1.9)
 stand('left',-6,8,3.8,1.8,id===0?2.18:2.6)
 stand('right',6,14,3.8,2.3,2.88)
 stand('stage',0,25.8,11,4,3.7)
 for(const side of [-1,1]){
   for(const d of [8,16,24])stand('column',side*10,d,.85,.85,5.1)
   if(!id){
     for(const d of [4,11.8,20])stand('games',side*12.8,d,1.2,5.4,2.12)
     stand('seat',side*6.8,20,3.6,1.65,1.1)
   }else if(id===1){
     stand('bench',side*7.5,20,4,1.3,.64)
     stand('vase',side*11.7,12,1.4,1.4,1.75)
   }else{
     for(const d of [11.9,20])stand('stall',side*12,d,3.6,5.8,3.2)
     stand('dining',side*6.8,20,3.6,2.9,1.1)
   }
 }
 const stations=[[-6,5.4],[6,11.15],[0,21.8]].map(([u,d],i)=>
   ({u,d,x:x-d,z:z-u,index:3*id+i,label:labels[i]}))
 // Leave room for the pavement and for a door to open beside the kerb.
 return {x,z,name,area,id,fixtures,color,accent,stations,parking:{x:x+6,z}}
})
export const staff=halls.map(({x,z,id})=>({id:10000+id,x:x-5.3,y:.156,z:z-9,yaw:Math.PI/2,staff:true}))
export const inside=p=>p&&halls.find(h=>h.x>=p.x&&h.x-p.x<depth&&Math.abs(h.z-p.z)<halfWidth)
export function roomSpace(x,z,r=.32,y=.5){
 for(const hall of halls){
   const d=hall.x-x,u=hall.z-z
   if(d< -1||d>depth-.14-r||Math.abs(u)>halfWidth-.14-r)continue
   if(y>5.05||d<.13+r&&(Math.abs(u)>door-r||y>3.68))return false
   for(const b of hall.fixtures)
     if(y<=b.h+.156&&Math.abs(b.u-u)<b.w/2+r&&Math.abs(b.d-d)<b.l/2+r)return false
   return true
 }
 return false
}
export function nearby(s){
 if(s.transfer)return
 return inside(s.foot)?.stations.find(q=>Math.hypot(s.foot.x-q.x,s.foot.z-q.z)<2.05)
}
export const countVisits=(s,h)=>h.stations.filter(q=>s.visits[q.index]).length
// Star Run is played on the cabinet. The travelling star, the catch input
// and the score use the same simulation clock so the map pauses the game.
export function starPosition(s){
 const speed=1.96+.19*s.run.score
 return .5-.47*Math.cos(speed*(s.time-s.run.last))
}
export function starRunning(s){return !!s.run&&s.time<s.run.until}
export function explore(s){
 const q=nearby(s)
 if(!q)return
 if(q.index===0){
   if(!starRunning(s)){
     s.run={until:s.time+20,last:s.time,score:0,result:'Catch the star in the gold zone',best:s.run?.best||0}
   }else{
     const r=s.run,hit=Math.abs(starPosition(s)-.5)<.145
     if(hit)r.score++
     r.result=hit?'Star caught!':'Missed the star'
     r.best=Math.max(r.score,r.best)
     r.last=s.time
   }
 }
 s.visits[q.index]++
 s.changed[q.index]=s.time
 return q
}
