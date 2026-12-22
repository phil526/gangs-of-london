// Call for Backup: a police carrier, four riot officers and one shield line.
// The host fixes the line as the call is accepted. After that every browser
// works out the same van, officers and barrier from the line and its age.
// Heading 0 faces +z. Local offsets are right-hand x and forward z, in metres.
const {sin,cos,hypot,atan2,min,max,PI,abs,ceil}=Math
export const formTime=4.47,holdTime=10,leaveTime=4.2,backupLength=formTime+holdTime+leaveTime
export const lineReach=.9144,bearerGap=.33,postGap=.816,lineWidth=3.3,lineHeight=1.855
export const vanWidth=2.05,vanLength=5.2,vanHeight=2.5
const posts=[-1.5,-.5,.5,1.5],turn=42*PI/180
const arrive=1.25,opened=1.62,shut=formTime+holdTime+2.35,away=shut+.35
const wrap=a=>atan2(sin(a),cos(a))
const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
export const at=(p,h,x,z)=>({x:p.x+x*cos(h)+z*sin(h),z:p.z-x*sin(h)+z*cos(h),upper:p.upper})

// Face the best rival ahead of the caller, up to 42 degrees off the aim. Someone
// behind them or out of sight never turns the line. An empty lane uses the aim.
export function facing(caller,heading,foes,see){
 let best=null
 for(const b of foes){
   const dx=b.x-caller.x,dz=b.z-caller.z,rise=(b.y||0)-(caller.y||0),d=hypot(dx,dz,rise)
   if(dx*sin(heading)+dz*cos(heading)<1.16||abs(rise)>5.8||d>42||!see(caller,b))continue
   const delta=wrap(atan2(dx,dz)-heading),score=abs(delta)*180/PI+.77*d
   if(!best||score<best.score)best={score,delta}
 }
 return max(-turn,min(turn,best?.delta??0))
}
// game supplies free(x,z,upper), floor(p), clear(a,b) and people().
export function placeLine(caller,heading,foes,see,game){
 const delta=facing(caller,heading,foes,see),floor=game.floor(caller),upper=typeof caller.upper==='number'?caller.upper:!!caller.upper
 const base={x:caller.x,z:caller.z,upper}
 for(const h of new Set([heading+delta,heading+delta*.5,heading])){
   const mid=at(base,h,0,lineReach)
   const stands=posts.flatMap(f=>[at(mid,h,f*postGap,0),at(mid,h,f*postGap,-bearerGap)])
   if(!stands.every(p=>game.free(p.x,p.z,upper)&&abs(game.floor(p)-floor)<.34))continue
   if(!game.clear(base,stands[0])||!game.clear(base,stands[6])||!game.clear(stands[0],stands[6]))continue
   return {x:mid.x,z:mid.z,y:floor,upper,heading:wrap(h),van:parkVan(mid,h,floor,upper,game)}
 }
 return null
}
// The van backs up beside the line with its rear doors towards the rivals. No
// room, as on a station platform, means the officers come in on foot.
function parkVan(mid,h,floor,upper,game){
 if(game.indoors())return null
 for(const back of [.7,1.6,2.6,3.8,5.2])for(const out of [3.15,3.9,4.7,5.7,6.8])for(const side of [-1,1]){
   const rear=at(mid,h,side*out,-back),centre=at(rear,h,0,-vanLength/2)
   if(!fits(centre,h,floor,upper,game,0)||game.people().some(a=>!a.dead&&inside(a,centre,h,.55)))continue
   let run=0
   while(run<8&&fits(at(centre,h,0,-run-1),h,floor,upper,game,.1))run++
   if(run<3||!game.clear(at(rear,h,0,.7),at(mid,h,side*postGap*1.5,-bearerGap)))continue
   return {x:centre.x,z:centre.z,side,run}
 }
 return null
}
function fits(p,h,floor,upper,game,slack){
 for(const x of [-.7,0,.7])for(const z of [-2.3,-1.4,-.5,.5,1.4,2.3]){
   const q=at(p,h,x,z)
   if(!game.free(q.x,q.z,upper)||abs(game.floor(q)-floor)>.34+slack)return false
 }
 return true
}
export function inside(a,p,h,margin=0){
 const dx=a.x-p.x,dz=a.z-p.z,x=dx*cos(h)-dz*sin(h),z=dx*sin(h)+dz*cos(h)
 return abs(x)<vanWidth/2+margin&&abs(z)<vanLength/2+margin
}
// How far the van still is from its place, along its own length.
export function vanAway(line,t){
 if(!line.van)return 0
 if(t<arrive)return line.van.run*(1-t/arrive)**2
 return t>away?line.van.run*((t-away)/(backupLength-away))**2:0
}
export const vanParked=(line,t)=>!!line.van&&t>=arrive&&t<away
export const vanDoors=t=>ease((t-arrive)/.37)*(1-ease((t-shut)/.35))
export const barrierUp=t=>t>=formTime&&t<formTime+holdTime
export function vanPlace(line,t){
 const p=at({...line.van,upper:line.upper},line.heading,0,-vanAway(line,t))
 return {...p,heading:line.heading}
}
// Two files leave by the rear doors. The outer pair goes first.
export function officer(line,i,t){
 const {heading:h,van}=line,mid={x:line.x,z:line.z,upper:line.upper}
 const post=at(mid,h,posts[i]*postGap,-bearerGap)
 const side=van?van.side:i<2?-1:1,rank=van?(side>0?i:3-i):i%2,file=rank%2?.36:-.36
 const door=van?at({...van,upper:line.upper},h,file,vanLength/2-.5):at(mid,h,side*(.6+.5*rank),-4.6)
 const step=van?at({...van,upper:line.upper},h,file,vanLength/2+.75):at(mid,h,side*(.7+.5*rank),-2.4)
 const start=opened+.36*(rank>>1)+.13*(rank%2),back=formTime+holdTime+.2+.3*((3-rank)>>1)
 // 0 inside, 1 on the street, 2 in the line.
 const go=t<formTime+holdTime?ease((t-start)/(formTime-.12-start))*2:2*(1-ease((t-back)/(shut-back)))
 const a=go<1?door:step,b=go<1?step:post,k=go<1?go:go-1
 const x=a.x+(b.x-a.x)*k,z=a.z+(b.z-a.z)*k,leaving=t>=formTime+holdTime
 const walk=go<=0||go>=2?0:atan2((b.x-a.x)*(leaving?-1:1),(b.z-a.z)*(leaving?-1:1))
 const set=ease((go-1.72)/.28)
 return {x,z,shown:van?go>.02:t>start*.5&&t<shut,set,moving:go>0&&go<2,heading:set>=1?h:wrap(walk+wrap(h-walk)*set),stride:hypot(x-door.x,z-door.z),
   drop:van&&go<1?.42*(1-ease(go*1.6)):0}
}
// Upright boxes that follow a turned rectangle closely enough for bodies, shots
// and thrown items. They join the level's own walls while the line stands.
export function boxes(p,h,width,length,height,floor,upper,step){
 const list=[],nx=max(1,ceil(width/step)),nz=max(1,ceil(length/step))
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const q=at(p,h,(i+.5)/nx*width-width/2,(j+.5)/nz*length-length/2)
   list.push({x:q.x,z:q.z,w:step*1.12,d:step*1.12,y:floor,h:floor+height,...(upper?{deck:1}:{}),police:true})
 }
 return list
}
export const barrierBoxes=line=>boxes(line,line.heading,lineWidth-.1,.1,lineHeight,line.y,line.upper,.2)
export const vanBoxes=line=>boxes(line.van,line.heading,vanWidth-.2,vanLength-.2,vanHeight,line.y,line.upper,.65)

const round=n=>Math.round(n*1000)/1000
export const packLine=l=>[l.x,l.y,l.z,l.heading,+l.upper,l.van?l.van.x:0,l.van?l.van.z:0,l.van?l.van.side:0,l.van?l.van.run:0].map(round)
export function unpackLine([x,y,z,heading,upper,vx,vz,side,run]){
 return {x,y,z,heading,upper:upper===0||upper===1?!!upper:upper,van:side?{x:vx,z:vz,side,run}:null}
}
export function validLine(row){
 return Array.isArray(row)&&row.length===9&&row.every(n=>Number.isFinite(n))&&abs(row[0])<=60&&abs(row[1])<=15&&abs(row[2])<=60&&abs(row[3])<=PI+.001&&
   row[4]>=0&&row[4]<=12&&abs(row[5])<=70&&abs(row[6])<=70&&[-1,0,1].includes(row[7])&&row[8]>=0&&row[8]<=8
}
