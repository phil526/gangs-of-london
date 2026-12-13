// Shared by the street meshes and the on-foot simulation. Distances in metres.
export const roads=Array.from({length:11},(_,i)=>(i-4)*100)
export const first=roads[0],last=roads.at(-1)
export const street=v=>Math.max(first,Math.min(last,Math.round(v/100)*100))
// Only the two bridge decks continue across the Thames. The other streets
// end at the quays. Cars, the pedestrian capsule and camera share this grid.
export const endsAtQuay=x=>x===300||x===500
export const streetX=(x,z)=>z>400&&z<500&&x>200?Math.round(x/200)*200:street(x)
export const roadDistance=(x,z)=>Math.min(Math.abs(x-streetX(x,z)),Math.abs(z-street(z)))
export function streetRandom(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}

// Rotations are positive quarter turns about Y. The opposite kerb uses a
// different pattern, rotated half a turn about the same segment centre.
export const oppositeKerb=kind=>(kind+5)%8
export function streetLayout(roads,segment,edge,junction){
 const last=roads.length-1
 for(const [i,x] of roads.entries())for(const [j,z] of roads.entries()){
   if(i>0&&j>0&&i<last&&j<last&&(i+j)%3===2)junction?.(x,z)
   if(i===0||i===last)edge(x,z,i?2:0)
   if(j===0||j===last)edge(x,z,j?1:-1)
   for(let axis=0;axis<2;axis++){
     if((axis?i:j)===last)continue
     const tx=x+(axis?50:0),tz=z+(axis?0:50)
     // The bridge decks and the underpass provide their own kerbs and lights.
     if(!axis&&(tz===450&&tx>200||tz===350&&tx===400))continue
     // A roundel, phone box and blossom frame the Piccadilly approach.
     const pattern=tx===0&&tz===50?0:(i*3+j*5+axis*2)%8
     segment(tx,tz,axis,pattern)
   }
 }
}

export function kerb(kind,place){
 for(const z of [-30,-7,7,30])place('lamp',-11.53,z)
 for(const s of [-1,1]){
   // Original tree seeds, split so changes to a canopy cannot move a planter.
   const rand=streetRandom(s<0?92+kind*379:4233406085+kind*178879063)
   const pink=kind===0&&s<0||(kind===4||kind===6)&&s>0
   place('tree',-11.97,s*(18+rand()*2),pink,rand)
 }
 for(const s of [-1,1])place('railing',-11.28,s*26.23,5.95)
 if(kind!==1&&kind!==4&&kind!==7)place('railing',-11.28,-10.64,5.47)
 if(kind!==2&&kind!==5)place('railing',-11.28,10.64,5.47)
 place('signal',-11.43,-34.34)
 place('beacon',-11.41,34.36)
 if(kind===0||kind===5)place('tube',-11.56,-12)
 else if(kind===3||kind===7)place('bench',-12.05,-22.71)
 else place('speedLimit',-11.46,-14)
 if(kind===2||kind===5)place('shelter',-12.04,13.26)
 else if(kind===0||kind===3||kind===6)place('phone',-11.93,13.1)
 else place('bench',-12.05,12)
 if(kind===0||kind===4)place('phone',-11.93,-23.1)
 if(kind===1||kind===4||kind===7)place('shelter',-12.04,-10.94)
}

// Build a sparse 10 m grid once, without requiring Three or a scene. Index
// each footprint in every cell it touches, including a pedestrian's radius.
const cells=new Map(),radius=.28
const cell=v=>Math.floor(v/10)
const firstCell=cell(roads[0]-15),lastCell=cell(roads.at(-1)+15)
const poles={lamp:.29,tube:.14,signal:.062,beacon:.059,speedLimit:.049}
function indexProps(){
 function side(X,Z,turn,kind){
   const swap=turn%2!==0,sign=turn===0||turn===1?1:-1
   // Omit top on narrow objects that should not pull the camera forward.
   // A zero-size rectangle with padding represents a circular post.
   function box(x,z,w,d,top=0,base=.15,pad=0){
     const cx=X+sign*(swap?z:x),cz=Z+sign*(swap?-x:z)
     const a=(swap?d:w)/2,b=(swap?w:d)/2,r=radius+pad
     const p={left:cx-a,right:cx+a,near:cz-b,far:cz+b,base,top,r}
     for(let i=cell(p.left-r);i<=cell(p.right+r);i++){
       for(let j=cell(p.near-r);j<=cell(p.far+r);j++){
         const key=i+j*128
         if(!cells.has(key))cells.set(key,[])
         cells.get(key).push(p)
       }
     }
   }
   if(kind==='bridge'){
     for(let z=-30;z<=30;z+=15)box(-11.47,z,0,0,0,.15,.235)
     return
   }
   if(kind==='tunnel')return box(-14.26,0,.58,78.44,6.4)
   if(kind===undefined)return box(-11.28,0,.105,20)
   kerb(kind,(type,x,z,length)=>{
     if(type==='railing')box(x,z,.105,length+.105)
     else if(type==='phone')box(x,z,1.18,1.18,2.66)
     else if(type==='tree'){
       box(x,z,1.58,2.44,.6)
       box(x,z+.04,.36,.38,3.5,.6)
     }else if(type==='bench'){
       box(x,z,.55,1.87,.61)
       box(x-.24,z,.075,1.87,1.13,.61)
       box(x,z+1.61,0,0,0,.15,.282)
     }else if(type==='shelter'){
       // Pass through the open front and look out over the seat.
       box(x-.59,z,.076,4.36,2.67)
       box(x-.28,z,.52,2.93,.81)
       for(const s of [-1,1])box(x,z+s*2.1,1.39,.2,2.62)
       box(x,z,1.72,4.71,2.734,2.59)
       box(x+.53,z+2.73,0,0,0,.15,.052)
     }else box(x,z,0,0,0,.15,poles[type])
   })
 }
 streetLayout(roads,(x,z,axis,kind)=>{
   side(x,z,axis,kind)
   side(x,z,axis+2,oppositeKerb(kind))
 },side)
 for(const x of [400,600])for(const turn of [0,2])side(x,450,turn,'bridge')
 for(const turn of [0,2])side(400,350,turn,'tunnel')
}

function resolve(p,props){
 let moved=false
 for(const {left,right,near,far,r,base} of props){
   if(base>1.9||p.x<left-r||p.x>right+r||p.z<near-r||p.z>far+r)continue
   const dx=p.x-Math.max(left,Math.min(p.x,right)),dz=p.z-Math.max(near,Math.min(p.z,far))
   const d2=dx*dx+dz*dz
   if(d2>=r*r-1e-12)continue
   moved=true
   if(d2>0){
     const k=r/Math.sqrt(d2)-1
     p.x+=dx*k;p.z+=dz*k
   }else{
     // A spawn or external push can start inside the footprint.
     const l=p.x-left,h=right-p.x,n=p.z-near,f=far-p.z
     const d=Math.min(l,h,n,f)
     if(d===l)p.x=left-r
     else if(d===h)p.x=right+r
     else if(d===n)p.z=near-r
     else p.z=far+r
   }
 }
 return moved
}

export function pushProps(p){
 if(!cells.size)indexProps()
 // Recheck contacts when one surface pushes us against another, for
 // instance at the end of a bench beside the railings.
 for(let pass=0;pass<3;pass++){
   const props=cells.get(cell(p.x)+128*cell(p.z))
   if(!props||!resolve(p,props))return
 }
}

// Intersect a unit ray with the three slabs of each nearby solid prop.
export function propDistance(x,y,z,dx,dy,dz,limit){
 if(!cells.size)indexProps()
 const X=dx?x+dx*limit:x,Z=dz?z+dz*limit:z
 const i0=Math.max(firstCell,cell(Math.min(x,X))),i1=Math.min(lastCell,cell(Math.max(x,X)))
 const j0=Math.max(firstCell,cell(Math.min(z,Z))),j1=Math.min(lastCell,cell(Math.max(z,Z)))
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
   const props=cells.get(i+j*128)
   if(!props)continue
   for(const {left,right,near,far,base,top} of props){
     if(!top)continue
     let lo=0,hi=limit
     if(dx){
       lo=Math.max(lo,((dx>0?left:right)-x)/dx)
       hi=Math.min(hi,((dx>0?right:left)-x)/dx)
     }else if(x<left||x>right)continue
     if(hi<lo)continue
     if(dz){
       lo=Math.max(lo,((dz>0?near:far)-z)/dz)
       hi=Math.min(hi,((dz>0?far:near)-z)/dz)
     }else if(z<near||z>far)continue
     if(hi<lo)continue
     if(dy){
       lo=Math.max(lo,((dy>0?base:top)-y)/dy)
       hi=Math.min(hi,((dy>0?top:base)-y)/dy)
     }else if(y<base||y>top)continue
     if(lo<=hi)limit=lo
   }
 }
 return limit
}
