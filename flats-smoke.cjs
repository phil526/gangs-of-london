// The flats on Alderwick Estate: every room is closed, has a way in that people and
// bots can use, and has a light. No lamp hangs over a flight of stairs.
const esbuild=require('esbuild')
const entry=`
export {alderwick} from './deathmatch-data.js';export {storeys} from './storeys.js';export {lampsOf} from './tower-lamps.js'
export {rooms,doorways,entrances,windows} from './flat-plan.js'`
const check=(ok,text)=>{if(!ok)throw Error(text)}
;(async()=>{
 const built=await esbuild.build({stdin:{contents:entry,resolveDir:__dirname+'/src'},bundle:true,write:false,format:'cjs'}),m={exports:{}}
 new Function('module','exports',built.outputFiles[0].text)(m,m.exports)
 const {alderwick:d,storeys,lampsOf,rooms,doorways,entrances,windows}=m.exports,signs=[-1,1]
 const homes=signs.flatMap(s=>signs.flatMap(k=>[0,3.6,7.2].map(y=>({s,k,y}))))
 const inside=(list,x,z,by=0)=>list.some(([a,b,c,e])=>x>a-by&&x<b+by&&z>c-by&&z<e+by)

 // Pour water into each room at chest height with its doors shut. None may leave.
 const step=.08,shut=[...doorways,...entrances,...windows]
 for(const {s,k,y} of homes){
   const walls=d.solids.filter(w=>w[0]*s>11&&w[1]*k+w[4]/2>-1&&w[1]*k-w[4]/2<13&&w[2]<y+1.3&&w[2]+w[5]>y+1.3).map(w=>[w[0]*s,w[1]*k,w[3]/2,w[4]/2])
   const solid=(x,z)=>walls.some(w=>Math.abs(x-w[0])<w[2]&&Math.abs(z-w[1])<w[3])
     ||shut.some(o=>o.x!==undefined?Math.abs(x-o.x)<.17&&z>o.from-.02&&z<o.to+.02:Math.abs(z-o.z)<.12&&x>o.from-.02&&x<o.to+.02)
   for(const [name,list] of Object.entries(rooms)){
     const seen=new Set(),queue=[];let area=0
     for(const [a,b,c,e] of list)for(let i=Math.ceil(a/step);i*step<b;i++)for(let j=Math.ceil(c/step);j*step<e;j++)if(!solid(i*step,j*step)&&!queue.length){queue.push([i,j]);seen.add(i+','+j)}
     check(queue.length,name+' is full')
     while(queue.length){
       const [i,j]=queue.pop();area+=step*step
       check(inside(list,i*step,j*step,.12),'the '+name+' is open at '+[s*i*step,k*j*step,y].map(v=>v.toFixed(2)))
       for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const key=(i+u)+','+(j+v);if(!seen.has(key)&&!solid((i+u)*step,(j+v)*step)){seen.add(key);queue.push([i+u,j+v])}}
     }
     check(area>(name==='bath'?4:5),'the '+name+' has hardly any floor')
   }
 }
 console.log('12 flats, 72 rooms, all closed')

 // Every room can be walked into from the courtyard, and every start is clear.
 const open=new Set(['steel','glass','security'])
 const place=storeys({width:d.width,depth:d.depth,slabs:d.slabs.map(s=>[s[0],s[1],s[2],s[3],s[4],s[6]]),ramps:d.ramps,solids:d.solids.map(s=>[...s.slice(0,6),open.has(s[8])?1:0])})
 const nodes=place.build(),seen=place.reach({x:0,z:0,y:0})
 for(const {s,k,y} of homes)for(const [name,list] of Object.entries(rooms))
   check(nodes.some((n,i)=>seen.has(i)&&Math.abs(n.y-y)<.1&&inside(list,n.x*s,n.z*k)),'nobody can reach the '+name+' at '+[s,k,y])
 for(const [x,z,y] of d.pads)check(place.free(x,z,y)&&seen.has(place.near({x,z,y})),'blocked start '+[x,z,y])
 console.log('every room and all '+d.pads.length+' starts can be reached')

 // No shot, or look, goes through a door, from either side and at any height.
 const leaves=d.solids.filter(s=>s[8]==='door');check(leaves.length===12*6,'a door is missing')
 for(const [x,z,y,w,l] of leaves)for(const h of [.3,1,1.6,2])for(const t of [-.4,0,.4])for(const side of signs){
   const flat=w>l,p=flat?{x:x+t*w,z:z-side*.06}:{x:x-side*.06,z:z+t*l},far=place.ray(p,flat?0:side,flat?side:0,0,y+h,5)
   check(far<.04,'a shot goes through the door at '+[x,z,y+h].map(v=>v.toFixed(2)))
 }
 console.log(leaves.length+' doors stop bullets')

 // Each room has a lamp, and the stairs are clear from the steps to head height.
 const lamps=lampsOf('alderwick',d)
 for(const {s,k,y} of homes)for(const [name,list] of Object.entries(rooms))check(lamps.some(l=>l[1]>y+1&&l[1]<y+3.6&&inside(list,l[0]*s,l[2]*k)),'no light in the '+name)
 for(const [x,w,a,b,lo,hi] of d.ramps)for(const l of lamps){
   const t=(l[2]-a)/(b-a);if(t<0||t>1||Math.abs(l[0]-x)>=w/2-.32)continue
   const over=l[1]-(lo+(hi-lo)*t);check(over<0||over>2.3,'a lamp hangs over the stairs at '+l.slice(0,3))
 }
 check(d.ramps.length>7&&lamps.filter(l=>l[6]==='stair').length===12,'the stairs lost their lamps')
 console.log('PASS flats: closed rooms, ways in, lights and clear stairs')
})().catch(e=>{console.error(e.message);process.exit(1)})
