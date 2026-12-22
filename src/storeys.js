// Walking, sight and routes for places with floors above floors. Everything
// comes from three lists in metres: slabs [left, right, north, south, top,
// thickness], ramps [centre x, width, start z, end z, bottom, top] and solids
// [x, z, base, width, depth, height, kind]. Kind 1 can be seen and shot through.
export const escalatorPace=.82,stepUp=.62,drop=.75,bodyRadius=.36,bodyHeight=1.72
const {abs,min,max,hypot,round,ceil,floor}=Math
export function storeys({slabs,ramps,solids,width,depth}){
 const half={x:width,z:depth},size=3,buckets=new Map()
 const key=(x,z)=>floor(x/size)*512+floor(z/size)
 solids.forEach((s,i)=>{
   const [x,z,,w,d]=s
   for(let a=floor((x-w/2-.5)/size);a<=floor((x+w/2+.5)/size);a++)for(let b=floor((z-d/2-.5)/size);b<=floor((z+d/2+.5)/size);b++){
     const k=a*512+b;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(i)
   }
 })
 const onRamp=(r,x,z,slack=0)=>abs(x-r[0])<=r[1]/2+slack&&z>=min(r[2],r[3])-slack&&z<=max(r[2],r[3])+slack
 const rampHeight=(r,z)=>r[4]+(r[5]-r[4])*min(1,max(0,(z-r[2])/(r[3]-r[2])))
 function surfaces(x,z){
   const list=[]
   for(const s of slabs)if(x>=s[0]-.001&&x<=s[1]+.001&&z>=s[2]-.001&&z<=s[3]+.001)list.push(s[4])
   for(const r of ramps)if(onRamp(r,x,z))list.push(rampHeight(r,z))
   return list.sort((a,b)=>a-b).filter((h,i,all)=>!i||h-all[i-1]>.03)
 }
 // The floor under someone at this height, or null over a gap.
 function under(x,z,y,up=stepUp){
   let best=null
   for(const h of surfaces(x,z))if(h<=y+up&&(best===null||h>best))best=h
   return best
 }
 // Is there room for a body standing here? extra holds walls that come and go.
 // climb lets a body pass over anything whose top is no more than that far up.
 function free(x,z,y,extra,climb=0){
   if(abs(x)>half.x-.4||abs(z)>half.z-.4)return false
   const low=y+.46,high=y+bodyHeight,hit=(s)=>s[2]<high&&s[2]+s[5]>low&&!(climb&&s[2]+s[5]<=y+climb)&&abs(x-s[0])<s[3]/2+bodyRadius&&abs(z-s[1])<s[4]/2+bodyRadius
   for(const i of buckets.get(key(x,z))||[])if(hit(solids[i]))return false
   if(extra)for(const b of extra)if(!b.gone&&b.y<high&&b.h>low&&!(climb&&b.h<=y+climb)&&abs(x-b.x)<b.w/2+bodyRadius&&abs(z-b.z)<b.d/2+bodyRadius)return false
   // Low ceilings: the underside of a floor or a flight of stairs.
   for(const s of slabs)if(s[4]>y+stepUp&&s[4]-s[5]<high&&x>s[0]-.2&&x<s[1]+.2&&z>s[2]-.2&&z<s[3]+.2)return false
   for(const r of ramps)if(onRamp(r,x,z,.1)){const h=rampHeight(r,z);if(h>y+stepUp&&h-.2<high)return false}
   return true
 }
 // Top of the highest thing in the way of a body here that is under this limit.
 function crest(x,z,y,extra,climb){
   let top=y
   const see=(cx,cz,w,d,base,h)=>{if(h>y+.46&&h<=y+climb&&base<y+bodyHeight&&h>top&&abs(x-cx)<w/2+bodyRadius&&abs(z-cz)<d/2+bodyRadius)top=h}
   for(const i of buckets.get(key(x,z))||[]){const s=solids[i];see(s[0],s[1],s[3],s[4],s[2],s[2]+s[5])}
   for(const b of extra||[])if(!b.gone)see(b.x,b.z,b.w,b.d,b.y,b.h)
   return top
 }
 // Slides along whatever is in the way. Never steps off an edge.
 function move(a,dx,dz,extra,climb=0){
   const parts=max(1,ceil(max(abs(dx),abs(dz))/.18))
   for(let i=0;i<parts;i++){
     for(const side of [0,1]){
       const x=side?a.x:a.x+dx/parts,z=side?a.z+dz/parts:a.z
       if(x===a.x&&z===a.z)continue
       const y=under(x,z,a.y)
       if(y===null||y<a.y-drop||!free(x,z,y,extra,climb))continue
       a.x=x;a.z=z;a.y=y
     }
   }
 }
 // Escalators carry anyone standing on them. The west lane goes north and up,
 // the east lane south and down.
 function ride(a,dt,extra){
   for(const r of ramps)if(r[6]==='escalator'&&onRamp(r,a.x,a.z)&&abs(rampHeight(r,a.z)-a.y)<.12){
     const from=a.z;move(a,0,(a.x<r[0]?-1:1)*escalatorPace*dt,extra);return a.z-from
   }
   return 0
 }
 // Distance along the ground to the first thing a straight line meets.
 function ray(p,dx,dz,dy,eye,limit=95,extra){
   let best=limit
   const ix=1/(dx||1e-7),iz=1/(dz||1e-7),iy=1/(dy||1e-7)
   const hit=(x,z,w,d,low,high)=>{
     let a=(x-w/2-p.x)*ix,b=(x+w/2-p.x)*ix;if(a>b)[a,b]=[b,a]
     let c=(z-d/2-p.z)*iz,e=(z+d/2-p.z)*iz;if(c>e)[c,e]=[e,c]
     let f=(low-eye)*iy,g=(high-eye)*iy;if(f>g)[f,g]=[g,f]
     const enter=max(a,c,f),exit=min(b,e,g)
     if(exit>=max(0,enter)&&enter<best)best=max(0,enter)
   }
   for(const s of solids)if(s[6]!==1)hit(s[0],s[1],s[3],s[4],s[2],s[2]+s[5])
   if(extra)for(const b of extra)if(!b.gone)hit(b.x,b.z,b.w,b.d,b.y,b.h)
   if(abs(dy)>1e-5)for(const s of slabs)hit((s[0]+s[1])/2,(s[2]+s[3])/2,s[1]-s[0],s[3]-s[2],s[4]-s[5],s[4])
   else for(const s of slabs)if(eye<s[4]&&eye>s[4]-s[5])hit((s[0]+s[1])/2,(s[2]+s[3])/2,s[1]-s[0],s[3]-s[2],s[4]-s[5],s[4])
   for(const r of ramps){
     // eye + dy t = bottom + rate (p.z + dz t - start)
     const rate=(r[5]-r[4])/(r[3]-r[2]),k=dy-rate*dz
     if(abs(k)<1e-7)continue
     const t=(r[4]+rate*(p.z-r[2])-eye)/k
     if(t>.02&&t<best&&onRamp(r,p.x+dx*t,p.z+dz*t))best=t
   }
   return best
 }
 // ---- Routes ---------------------------------------------------------------
 let nodes=[],at=new Map(),from,queue
 const cell=(x,z)=>(x+64)*256+z+128
 function build(extra){
   nodes=[];at=new Map()
   for(let z=1-half.z;z<half.z;z++)for(let x=1-half.x;x<half.x;x++){
     const here=[]
     for(const y of surfaces(x,z))if(free(x,z,y,extra)){here.push(nodes.length);nodes.push({x,z,y,edges:[],open:true})}
     if(here.length)at.set(cell(x,z),here)
   }
   for(const [i,n] of nodes.entries())for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])for(const j of at.get(cell(n.x+dx,n.z+dz))||[]){
     const q=nodes[j]
     if(abs(q.y-n.y)<1.45&&step(n,q,extra))n.edges.push(j)
   }
   from=new Int32Array(nodes.length);queue=new Int32Array(nodes.length)
   return nodes
 }
 // Walk it in short steps, so a doorway or a stair edge between cells counts.
 function step(a,b,extra){
   const r=hypot(b.x-a.x,b.z-a.z),n=max(1,ceil(r/.24));let y=a.y
   for(let i=1;i<=n;i++){
     const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n,h=under(x,z,y,.5)
     if(h===null||h<y-.5||!free(x,z,h,extra))return false
     y=h
   }
   return abs(y-b.y)<.35
 }
 function near(p){
   const cx=round(p.x),cz=round(p.z);let best=-1,score=Infinity
   for(let ring=0;ring<4&&(best<0||ring<2);ring++)for(let x=cx-ring;x<=cx+ring;x++)for(let z=cz-ring;z<=cz+ring;z++){
     if(max(abs(x-cx),abs(z-cz))!==ring)continue
     for(const i of at.get(cell(x,z))||[]){const n=nodes[i],s=hypot(n.x-p.x,n.z-p.z)+3*abs(n.y-(p.y||0));if(s<score){score=s;best=i}}
   }
   return best
 }
 // The cell to join the grid at, and the way there. The closest one can be on
 // the far side of a wall, so it has to be one that can be walked to.
 function join(p,extra){
   const here={x:p.x,z:p.z,y:p.y||0},open=q=>{
     const cx=round(q.x),cz=round(q.z);let best=-1,score=Infinity
     for(let x=cx-1;x<=cx+1;x++)for(let z=cz-1;z<=cz+1;z++)for(const i of at.get(cell(x,z))||[]){
       const n=nodes[i],s=hypot(n.x-q.x,n.z-q.z)+3*abs(n.y-q.y);if(s<score&&step(q,n,extra)){score=s;best=i}
     }
     return best
   }
   let node=open(here);if(node>=0)return {node,way:[]}
   // Behind an open door or a sofa: feel the way out in short steps.
   const list=[{...here,back:-1}],seen=new Set(['0 0'])
   list[0].i=list[0].j=0
   for(let n=0;n<list.length&&n<500;n++)for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
     const c=list[n],i=c.i+di,j=c.j+dj,k=i+' '+j
     if(abs(i)>20||abs(j)>20||seen.has(k))continue
     seen.add(k)
     const x=here.x+i*.14,z=here.z+j*.14,y=under(x,z,c.y,.5)
     if(y===null||y<c.y-.5||!free(x,z,y,extra))continue
     const q={x,z,y,upper:y,i,j,back:n};list.push(q);node=open(q)
     if(node>=0){const way=[];for(let t=q;t.back>=0;t=list[t.back])way.unshift(t);return {node,way}}
   }
   return {node:near(p),way:[]}
 }
 // The furthest of these points, taken in order, that can be walked to directly.
 function furthest(a,points,extra){
   let pick=points[0]
   for(const p of points){if(!step({x:a.x,z:a.z,y:a.y||0},p,extra))break;pick=p}
   return pick
 }
 function path(a,b,extra){
   if(abs((a.y||0)-(b.y||0))<.6&&step({...a,y:a.y||0},{...b,y:b.y||0},extra))return b
   const {node:s,way:out}=join(a,extra),{node:e,way:into}=join(b,extra)
   if(s<0||e<0)return b
   if(out.length)return furthest(a,[...out,nodes[s]],extra)
   if(s===e)return into.length?furthest(a,[nodes[e],...into.toReversed()],extra):hypot(nodes[e].x-a.x,nodes[e].z-a.z)>.26?nodes[e]:b
   from.fill(-1);from[s]=s;queue[0]=s
   for(let n=0,last=1;n<last;n++){
     const i=queue[n]
     if(i===e){
       const trail=[];for(let k=e;k!==s;k=from[k])trail.push(k)
       // The furthest point along the way that can be walked to directly.
       let pick=trail.at(-1)??e
       for(let k=trail.length-2;k>=0&&trail.length-k<9;k--){const q=nodes[trail[k]];if(!step({x:a.x,z:a.z,y:a.y||0},q,extra))break;pick=trail[k]}
       return nodes[pick]
     }
     for(const j of nodes[i].edges)if(from[j]<0){from[j]=i;queue[last++]=j}
   }
   return b
 }
 function reach(start){
   const s=near(start),seen=new Set([s]),list=[s]
   while(list.length)for(const j of nodes[list.pop()].edges)if(!seen.has(j)){seen.add(j);list.push(j)}
   return seen
 }
 return {surfaces,under,free,crest,move,ride,ray,build,path,step,near,reach,get nodes(){return nodes}}
}
