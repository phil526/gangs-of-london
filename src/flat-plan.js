// How each flat on Alderwick Estate is divided up. One plan serves all twelve,
// mirrored: distances are from the middle of the courtyard, so x runs from the
// balcony (13.71) to the back wall (23.65) and z from the wall shared with next
// door (.11) to the stairs (11.85).
//
//   balcony | hall     | living room
//           | bedroom  |-------------
//           | or table | passage | bathroom
//           | porch    | kitchen
//
// Every room is closed on all sides and reached by a doorway. Walls, routes,
// lamp light and decoration all come from this one list.
const signs=[-1,1],thick=.18,top=2.2,high=3.46
export const rooms={
 hall:[[13.71,17.17,8.51,11.85]],front:[[13.71,17.17,3.81,8.33]],porch:[[13.71,17.17,.11,3.63]],
 kitchen:[[17.35,23.65,.11,4.37],[17.35,19,4.37,6.32]],bath:[[19.18,23.65,4.55,6.32]],living:[[17.35,23.65,6.5,11.85]]
}
// Which way the wall runs across, where its middle is, and from where to where.
export const doorways=[
 {name:'kitchen',x:17.26,from:1.2,to:2.7},{name:'living',x:17.26,from:8.6,to:10.1},
 {name:'porch',z:3.72,from:15.6,to:17.1},{name:'front',z:8.42,from:15.6,to:17.1},
 {name:'passage',z:6.41,from:17.41,to:19},{name:'bath',x:19.09,from:4.55,to:6}
]
// The two doors onto the balcony, as measured in the brickwork.
export const entrances=[{x:13.57,from:1.54,to:3.25,top:2.34},{x:13.57,from:8.75,to:10.49,top:2.34}]
// Doors stand open against a wall: [x, z of the hinge, which way it lies, width].
export const leaves=[[17.42,10.14,0,1,1.42],[17.42,2.74,0,1,1.42],[15.56,8.26,-1,0,1.42],[19.24,4.6,1,0,1.38]]
// A front door opens into the flat, off from the middle of its doorway.
export const frontLeaf=e=>({hand:e===entrances[0]?-1:1,off:(e.to-e.from)/2-.06,wide:e.to-e.from-.1,set:.16})
const runs=[
 {x:17.26,from:.11,to:11.85},{z:3.72,from:13.71,to:17.17},{z:8.42,from:13.71,to:17.17},
 {z:6.41,from:17.35,to:23.65},{z:4.46,from:19,to:23.65},{x:19.09,from:4.55,to:6.32}
]
// The surface of every wall as seen from inside a room: [room, axis, position,
// facing, from, to].
export const faces=Object.entries({
 hall:[['x',13.73,1,8.51,11.85],['x',17.17,-1,8.51,11.85],['z',8.51,1,13.71,17.17],['z',11.855,-1,13.71,17.17]],
 front:[['x',13.73,1,3.81,8.33],['x',17.17,-1,3.81,8.33],['z',3.81,1,13.71,17.17],['z',8.33,-1,13.71,17.17]],
 porch:[['x',13.73,1,.11,3.63],['x',17.17,-1,.11,3.63],['z',.11,1,13.71,17.17],['z',3.63,-1,13.71,17.17]],
 kitchen:[['x',17.35,1,.11,6.32],['z',.11,1,17.35,23.65],['x',23.656,-1,.11,4.37],['z',4.37,-1,19,23.65],['x',19,-1,4.37,6.32],['z',6.32,-1,17.35,19]],
 bath:[['x',19.18,1,4.55,6.32],['z',4.55,1,19.18,23.65],['x',23.656,-1,4.55,6.32],['z',6.32,-1,19.18,23.65]],
 living:[['x',17.35,1,6.5,11.85],['z',6.5,1,17.35,23.65],['x',23.656,-1,6.5,11.85],['z',11.855,-1,17.35,23.65]]
}).flatMap(([room,list])=>list.map(f=>[room,...f]))
const holes=(axis,at,from,to,slack)=>[...doorways,...entrances].filter(d=>d[axis]!==undefined&&Math.abs(d[axis]-at)<slack&&d.to>from+.01&&d.from<to-.01).sort((a,b)=>a.from-b.from)
// Splits a stretch of wall into the pieces beside and above its doorways, each
// as [from, to, bottom].
export function pieces(axis,at,from,to,slack=.2){
 const out=[];let u=from
 for(const d of holes(axis,at,from,to,slack)){if(d.from-u>.005)out.push([u,d.from,0]);out.push([Math.max(u,d.from),Math.min(to,d.to),d.top||top]);u=Math.min(to,d.to)}
 if(to-u>.005)out.push([u,to,0])
 return out
}
export const doorTop=top
// Swaps the few walls that stood on their own for whole rooms, and moves the
// furniture to where each room needs it.
export function furnish(solids){
 const near=(a,b)=>Math.abs(Math.abs(a)-b)<.02,out=[]
 for(const s of solids){
   const [x,z,y,w,d,h,...rest]=s,a=Math.sign(x),b=Math.sign(z)
   if(near(x,17.26)&&near(z,6.07)||near(x,20.62)&&near(z,6.41))continue
   if(near(x,15.5)&&near(z,6.15))out.push([a*14.67,z,y,1.86,d,h,...rest])
   else if(near(x,15.68)&&near(z,6.2))out.push([a*14.95,z,y,1.3,d,h,...rest])
   else if(near(x,22.85)&&near(z,3.19))out.push([x,b*2.25,y,w,d,h,...rest])
   else if(near(x,22.61)&&near(z,3.1))out.push([x,b*2.7,y,w,d,h,...rest])
   // A little more of the porch door, so it can be walked through at a run.
   else if(near(x,13.57)&&near(z,.87))out.push([x,b*.77,y,w,1.54,h,...rest])
   else out.push(s)
 }
 for(const a of signs)for(const b of signs)for(let f=0;f<3;f++){
   const y=3.6*f
   for(const r of runs){
     const axis=r.x===undefined?'z':'x',at=r[axis]
     for(const [from,to,low] of pieces(axis,at,r.from,r.to,.05)){
       const mid=(from+to)/2,long=to-from,size=axis==='x'?[thick,long]:[long,thick],spot=axis==='x'?[at,mid]:[mid,at]
       out.push([a*spot[0],b*spot[1],y+low,...size,high-low,'Stock',13157036,'partition'])
     }
   }
   // Every door stops bullets, eyes and people, just where it is drawn.
   for(const [x,z,dx,dz,w] of leaves)out.push([a*(x+dx*w/2),b*(z+dz*w/2),y,dx?w:.05,dz?w:.05,2.12,'Paint',15790320,'door'])
   for(const e of entrances){const l=frontLeaf(e);out.push([a*(e.x+l.set+l.wide/2),b*(e.from+e.to)/2+a*l.hand*l.off,y,l.wide,.05,2.18,'Paint',15790320,'door'])}
   out.push([a*23.27,b*5.435,y,.72,1.72,.56,'Paint',15790320,'bath'],[a*21.9,b*6.04,y,.42,.54,.78,'Paint',15790320,'loo'])
 }
 return out
}
