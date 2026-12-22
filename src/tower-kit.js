// Parts shared by the stages with several floors: stairs, railings, lamp
// fittings and printed windows, all drawn to the measured walls and slabs.
import * as T from 'three'
import {box,cyl,paint,sign,pi} from './world.js'
import {at,rail,print} from './new-districts.js'
import {fixture} from './streetlights.js'
import {lampsOf} from './tower-lamps.js'

export const signs=[-1,1],iron=0x222b30,steel=0x7c878c,brass=0xc79a4c,cream=0xeee3cd,white=0xf1efe6
const art=new Map(),glow=new Map()
export function picture(key,w,h,draw){
 if(!art.has(key))art.set(key,paint(w,h,draw))
 return art.get(key)
}
export function lit(color){
 if(!glow.has(color))glow.set(color,new T.MeshBasicMaterial({color}))
 return glow.get(color)
}
export const hex=c=>'#'+c.toString(16).padStart(6,'0')
// Scanned maps are darker than paint, so lift a colour before tinting one.
export const up=(c,k)=>[16,8,0].reduce((n,s)=>n|Math.min(255,Math.round((c>>s&255)*k))<<s,0)
export const maker=seed=>()=>(seed=seed*16807%2147483647)/2147483647

// Treads, risers and worn nosings over a straight ramp.
export function stairs(p,[x,w,a,b,lo,hi],tread,edge,riser=.18){
 const n=Math.round((hi-lo)/riser),run=(b-a)/n,rise=(hi-lo)/n
 for(let i=0;i<n;i++){
   const top=lo+rise*(i+.62),z=a+run*(i+.5)
   box(p,x,top-.16,z,w,.32,Math.abs(run)+.02,tread)
   box(p,x,top+.004,z-run*.42,w-.1,.012,.055,edge)
 }
 for(const s of signs)rail(p,[x+s*(w/2-.05),lo-.18,a],[x+s*(w/2-.05),hi-.18,b],.1,tread)
}
export function handrail(p,x,a,b,lo,hi,colour=iron){
 rail(p,[x,lo+.98,a],[x,hi+.98,b],.055,colour)
 for(let i=0;i<=3;i++){const u=i/3;box(p,x,lo+(hi-lo)*u+.9,a+(b-a)*u,.05,.14,.05,colour)}
}
// Uprights between two rails, drawn along whichever side is longer.
export function railing(p,x,z,y,w,d,h,colour,{gap=.17,bars=true,top=.075,cap=colour}={}){
 const along=w>d,len=Math.max(w,d),posts=Math.max(1,Math.round(len/1.9)),q=at(p,x,z,along?0:pi/2,y)
 box(q,0,h-.03,0,len,top,top*1.1,cap);box(q,0,.11,0,len,.04,.04,colour)
 for(let i=0;i<=posts;i++)box(q,(i/posts-.5)*(len-.06),h/2,0,.055,h,.055,colour)
 if(bars){const n=Math.floor(len/gap);for(let i=1;i<n;i++)box(q,(i/n-.5)*len,h*.53,0,.017,h-.2,.017,colour)}
 return q
}
// A framed pane of printed light. Local +z faces the viewer.
export function windowPane(q,x,y,w,h,map,{frame=white,sill=true,bars=1}={}){
 box(q,x,y,0,w+.16,h+.16,.07,frame);print(q,x,y,.046,w,h,map)
 for(let i=1;i<=bars;i++)box(q,x+(i/(bars+1)-.5)*w,y,.056,.045,h,.032,frame)
 box(q,x,y+h*.2,.052,w,.045,.032,frame)
 if(sill)box(q,x,y-h/2-.11,.08,w+.3,.07,.22,up(frame,.86))
}
// Every lamp gets a fitting where its light comes from: under the ceiling, on
// a stem, on a post, or whatever the stage draws for it.
export function fittings(stage,p,name,data,extra=[],special=()=>false){
 const roofs=[...data.slabs.map(s=>[s[0],s[1],s[2],s[3],s[4]-s[6]]),...extra]
 for(const l of lampsOf(name,data)){
   const [x,h,z,r,c]=l,shine=lit(parseInt(new T.Color(c).lerp(new T.Color(0xfff4dc),.45).getHexString(),16))
   fixture(stage,x,h,z,r,c,.62)
   if(special(l,shine))continue
   const above=Math.min(99,...roofs.filter(s=>x>s[0]&&x<s[1]&&z>s[2]&&z<s[3]&&s[4]>h-.05).map(s=>s[4])),gap=above-h
   if(gap<.75){
     box(p,x,above-.035,z,.2,.07,1.02,iron);box(p,x,above-.09,z,.14,.06,.92,shine)
   }else if(gap<3){
     cyl(p,x,h+gap/2+.1,z,.025,gap-.2,.025,iron);cyl(p,x,h+.14,z,.3,.12,.3,iron);cyl(p,x,h+.03,z,.24,.12,.24,shine)
   }else{
     cyl(p,x,h/2,z,.1,h,.1,iron);cyl(p,x,.35,z,.2,.7,.2,iron);cyl(p,x,h+.12,z,.52,.07,.52,iron);cyl(p,x,h,z,.32,.2,.32,shine)
   }
 }
}
// Tower blocks past the edge of the map, with a printed grid of lit rooms.
export function horizon(p,list){
 const map=picture('blocks',256,512,(c,W,H)=>{
   const rand=maker(4171);c.fillStyle='#2b3440';c.fillRect(0,0,W,H)
   for(let j=0;j<32;j++)for(let i=0;i<12;i++){c.fillStyle=rand()<.34?['#ffd58c','#ffe9bd','#f7b867'][Math.floor(rand()*3)]:'#465260';c.fillRect(i*21+4,j*16+4,13,9);c.fillStyle='#1d242c';c.fillRect(i*21+1,j*16+14,20,2)}
 }),face=new T.MeshLambertMaterial({map,color:0xb9c2cc})
 for(const [x,z,w,d,h] of list){box(p,x,h/2-2,z,w,h,d,face);box(p,x,h-1.4,z,w*.94,1.2,d*.94,0x3b444d);box(p,x+w*.2,h,z,w*.25,2.2,d*.3,0x47515a);cyl(p,x-w*.2,h+2,z,.12,5,.12,iron);box(p,x-w*.2,h+4.6,z,.3,.3,.3,lit(0xff5a48))}
}
export {at,rail,print,sign,box,cyl,pi}
