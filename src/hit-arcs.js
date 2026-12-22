// Red arcs around the crosshair, one for each rival who has just hit you. Each
// one keeps pointing at where that shot came from while you turn.
export const arcLife=1.7,arcCount=4
export function hitArcs(root){
 const slots=Array.from({length:arcCount},()=>{
   const el=document.createElement('i')
   el.hidden=true;root.append(el)
   return {el,by:null,x:0,z:0,at:-9,size:0}
 })
 let shown=false
 // A second hit from the same rival renews its arc instead of adding another.
 function add(by,x,z,value,time){
   const slot=slots.find(s=>s.by===by&&time-s.at<arcLife)||slots.reduce((a,b)=>b.at<a.at?b:a)
   Object.assign(slot,{by,x,z,at:time,size:Math.min(1,Math.max(.25,value/60))})
 }
 function clear(){for(const s of slots){s.at=-9;s.by=null}}
 function draw(me,yaw,time,hidden){
   let any=false
   for(const s of slots){
     const age=time-s.at,on=!hidden&&age>=0&&age<arcLife
     if(s.el.hidden===on)s.el.hidden=!on
     if(!on)continue
     any=true
     s.el.style.transform='rotate('+(Math.atan2(s.x-me.x,me.z-s.z)+yaw)+'rad)'
     s.el.style.opacity=Math.min(1,(arcLife-age)/.6)
     s.el.style.setProperty('--w',(1.1+.9*s.size)+'vmin')
   }
   if(any!==shown){shown=any;root.hidden=!any}
 }
 return {add,clear,draw,slots}
}
