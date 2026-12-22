// Every lamp on the two Deathmatch stages, as [x, height, z, reach, colour,
// strength]. The scenery draws a fitting at each and the light is baked from
// the same list, so a lamp and its glow can never drift apart.
const signs=[-1,1]
export function lampsOf(name,data){
 const list=data.lights.map(l=>[...l])
 if(name==='alderwick'){
   for(const s of signs)for(let f=0;f<3;f++){
     // Bulkheads along each balcony, a pendant over each table, and the stairs.
     for(const z of [-18.6,-12.6,-7.4,-2.6,2.6,7.4,12.6,18.6])list.push([s*11.7,3.6*f+3.12,z,5.6,'#ffc477',46])
     for(const z of [-6.15,6.15])list.push([s*15.5,3.6*f+2.25,z,5.6,'#ffb45e',66])
     for(const z of [-9.6,-2.4,2.4,9.6])list.push([s*20.4,3.6*f+3.2,z,6,'#ffd9a4',52])
     for(const z of [-16,16])list.push([s*17.2,3.6*f+3.0,z,5.2,s<0?'#ffd987':'#a9e9ff',56])
   }
   for(const x of [-7,0,7])list.push([x,6.2,-18,4.6,'#d9f1ff',40],[x,9.8,18,4.6,'#ffd9a0',40])
   list.push([-8.6,4.6,-9.6,9,'#ffb65c',84],[8.9,4.6,2.6,9,'#ffb65c',84],[-8.6,4.6,16.6,8,'#ffb65c',70],[2.6,2.75,-7.4,5.2,'#e6fbff',74],[7,2.75,-10,5.2,'#e6fbff',74])
   // Security lights along the back walls.
   for(const x of [-8.4,1.6,8.9])list.push([x,2.95,-20.5,6.8,'#ffd08a',74]);for(const x of [-9.4,1.35,9.6])list.push([x,2.95,20.5,6.4,'#ffd08a',62])
 }else{
   for(const s of signs)for(let f=0;f<2;f++)for(const z of [-21.5,-16,-10.5,-5,.5,6,11.5,17,22.5])list.push([s*12.8,4.8*f+4.2,z,6.4,'#ffdfae',44])
   for(const x of [-9,-4.5,0,4.5,9])list.push([x,4.25,-22.2,6.5,'#fffaf0',70],[x,4.25,-28.6,6.2,'#fffaf0',62],[x,13.3,-20.4,6.4,'#ffc98a',52],[x,4.25,26.6,6.4,'#ffe6c2',48],[x,9.0,26.6,6.4,'#ffe6c2',46])
   for(const s of signs)for(const z of [-26.5,26.5])for(let f=0;f<3;f++)list.push([s*18.8,4.8*f+3.6,z,6.2,s<0?'#ffd9a0':'#cdeaff',50])
   for(const [x,z] of [[-4.6,2.8],[4.6,2.8],[0,-2.2],[0,7.6]])list.push([x,3.0,z,5.4,'#ffcf8a',50])
 }
 return list
}
