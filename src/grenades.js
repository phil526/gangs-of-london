// The frag, the four printed canisters, the stun gun and the Taser, as held and
// thrown. They match the pictures in the menus. +y is up and +z faces the thrower.
import * as T from 'three'
import {box,round,orb,cyl,group,paint} from './world.js'
import {lacquer} from './finish.js'
import {GRENADE,STUN_GRENADE,SMOKE_GRENADE,TEAR_GAS,FLASH_GRENADE,TASER} from './kit.js'
const {sin,cos,PI}=Math
const steel=0xb9c0c8,dark=0x232a33,black=0x14181f,olive=0x8a9c58,moss=0x65773f,brass=0xe08a3c,cream=0xe9e4d6,amber=0xe7bd5c
// body, band, label ink and small print for each canister.
const cans={
 [STUN_GRENADE]:{name:'STUN',body:0x5d7c94,css:'#5d7c94',line:'#9fd4ee',code:'LDN  05',note:'DISORIENT',vents:true},
 [SMOKE_GRENADE]:{name:'SMOKE',body:0x3a9d7f,css:'#3a9d7f',line:'#8ff0cf',code:'SERIES 07',note:'SW9 GREEN'},
 [TEAR_GAS]:{name:'TEAR GAS',body:0xd9ae3c,css:'#d9ae3c',line:'#ffe07a',code:'LDN  20',note:'AREA CONTROL'},
 [FLASH_GRENADE]:{name:'FLASH',body:0xe4e0d8,css:'#e4e0d8',line:'#f4793a',code:'LDN  21',note:'OPTICAL',vents:true}
}
function ring(p,y,r,t,c){
 const m=box(p,0,y,0,1,1,1,c,new T.TorusGeometry(r,t,6,26));m.rotation.x=PI/2;return m
}
// Fuse, spoon and pull ring, shared by all five.
function fuse(p,y,tint,reach){
 cyl(p,0,y+.008,0,.062,.022,.062,dark);cyl(p,0,y+.026,0,.036,.026,.036,steel);round(p,0,y+.046,0,.05,.03,.04,tint,.008)
 const spoon=group();p.add(spoon)
 round(spoon,.018,y+.066,0,.075,.008,.026,steel,.003);round(spoon,.062,y+.05,0,.008,.036,.026,steel,.003).rotation.z=.42
 const long=round(spoon,.0755,y-.005-reach/2,0,.007,reach,.024,steel,.003);long.rotation.z=.03
 const pin=box(p,-.034,y+.052,.012,1,1,1,steel,new T.TorusGeometry(.027,.0032,6,22));pin.rotation.set(.2,.5,0)
 const screw=cyl(p,-.008,y+.048,.021,.016,.006,.016,dark);screw.rotation.x=PI/2
}
function label(slot){
 const {name,css,line,code,note}=cans[slot]
 return paint(512,192,c=>{
   c.fillStyle=css;c.fillRect(0,0,512,192)
   for(const x of [0,256]){
     c.save();c.translate(x,0)
     c.fillStyle='#161c26';c.fillRect(16,24,224,144);c.strokeStyle=line;c.lineWidth=4;c.strokeRect(24,32,208,128)
     c.fillStyle='#ffffff';c.textBaseline='middle';c.textAlign='left';c.font='900 '+(name.length>6?52:66)+'px "Arial Narrow",Arial,sans-serif';c.fillText(name,36,98,184)
     c.font='bold 15px Arial,sans-serif';c.fillStyle=line;c.fillText(note,36,50);c.textAlign='right';c.fillText(code,222,50)
     c.fillStyle='#e8ecef';for(let i=0;i<22;i++)c.fillRect(38+i*4,130,i%3?1.5:3,18)
     c.restore()
   }
 })
}
function frag(g){
 orb(g,0,-.008,0,.146,.176,.146,olive)
 // Raised pads leave the grooves between them.
 for(let j=0;j<6;j++){
   const v=(j+.5)/6*PI,y=.084*cos(v),r=.068*sin(v),n=Math.max(5,Math.round(12*sin(v)))
   for(let i=0;i<n;i++){
     const a=(i+.5*(j%2?0:0))*2*PI/n,m=round(g,r*sin(a),y-.008,r*cos(a),2*PI*r/n*.83,.024,.017,j===2||j===3?moss:olive,.005)
     m.rotation.set(-(PI/2-v),a,0,'YXZ')
   }
 }
 const band=cyl(g,0,-.006,0,.156,.022,.156,moss);band.rotation.y=.2
 for(const s of [-1,0,1])box(g,s*.012,-.006,.079,.004,.014,.002,brass).rotation.z=-.4
 cyl(g,0,.074,0,.088,.012,.088,brass);cyl(g,0,.082,0,.074,.014,.074,moss);fuse(g,.086,olive,.1)
}
function can(g,slot){
 const {body,vents}=cans[slot],r=.054,half=.086
 cyl(g,0,-.012,0,2*r,2*half,2*r,body)
 const wrap=new T.Mesh(new T.CylinderGeometry(r+.0012,r+.0012,vents?.066:.088,30,1,true),new T.MeshPhongMaterial({map:label(slot),shininess:22,specular:0x2b2f34}))
 // A label faces the thrower and another faces away.
 wrap.position.y=-.012;wrap.rotation.y=-PI/2-.42;g.add(wrap)
 for(const y of [half-.014,-half-.01])ring(g,y,r,.0045,steel)
 const line=new T.Color(cans[slot].line).getHex()
 for(const y of vents?[.03,-.054]:[.048,.057,-.072,-.081])ring(g,y,r+.0005,.0022,vents?line:steel)
 if(vents)for(const y of [.051,-.075])for(let i=0;i<9;i++){
   const a=i*2*PI/9,hole=cyl(g,(r+.0006)*sin(a),y,(r+.0006)*cos(a),.0225,.004,.0225,steel),pit=cyl(g,(r+.002)*sin(a),y,(r+.002)*cos(a),.0165,.004,.0165,black)
   for(const m of [hole,pit])m.rotation.set(PI/2,0,-a,'YXZ'),m.rotation.set(PI/2,a,0,'YXZ')
 }
 cyl(g,0,half-.004,0,.094,.012,.094,slot===FLASH_GRENADE?cream:steel);fuse(g,half+.002,slot===TEAR_GAS?amber:slot===SMOKE_GRENADE?0x57b698:cream,.105)
}
export function grenade(slot){
 const g=group()
 if(slot===GRENADE)frag(g);else can(g,slot)
 lacquer(g,.62)
 return g
}
// Stun gun: a black grip, a yellow head and two contacts with an arc between.
// Taser: a squared pistol with a yellow cartridge. Both point down -z.
export function electric(slot,light){
 const core=group(),shield=group();core.add(shield)
 const taser=slot===TASER
 if(taser){
   round(core,0,.05,-.045,.062,.075,.235,0x3b424d,.012);round(core,0,.088,-.03,.05,.02,.2,0x515a67,.007)
   round(core,0,.05,-.196,.07,.082,.085,amber,.01);box(core,0,.05,-.24,.05,.052,.006,black)
   for(const s of [-1,1]){box(core,s*.032,.052,-.02,.003,.034,.09,black);for(let i=0;i<4;i++)box(core,s*.0325,.052,.048+i*.008,.003,.05,.004,0x6b7583);round(core,s*.034,.026,.0,.008,.014,.032,0xe4572e,.003)}
   const grip=round(core,0,-.055,.045,.052,.165,.068,black,.014);grip.rotation.x=-.2
   for(let i=0;i<6;i++)box(core,0,-.02-.018*i,.083+.0036*i,.036,.006,.004,0x3a4350).rotation.x=-.2
   box(core,0,.004,-.05,.012,.008,.075,black);box(core,0,-.012,-.085,.012,.034,.008,black);box(core,0,.002,-.035,.009,.03,.01,0xe4572e).rotation.x=.25
   box(core,0,.104,-.12,.008,.012,.012,black);for(const s of [-1,1])box(core,s*.013,.104,.055,.009,.012,.012,black)
   for(const s of [-1,1])orb(shield,s*.016,.05,-.246,.011,.011,.008,light)
 }else{
   round(core,0,-.045,.01,.062,.17,.052,black,.014);round(core,0,.064,.004,.074,.07,.06,amber,.014);round(core,0,.064,.031,.05,.044,.008,black,.005)
   for(let i=0;i<7;i++)box(core,0,-.11+.018*i,.037,.042,.006,.003,0x3a4350)
   for(const s of [-1,1]){round(core,s*.027,.11,0,.014,.03,.02,dark,.004);orb(core,s*.02,.128,0,.012,.016,.012,steel);box(core,s*.033,-.03,.01,.004,.05,.016,0xe4572e)}
   for(let i=0;i<4;i++)box(shield,-.012+.008*i,.128+(i%2?.005:-.003),0,.009,.003,.003,light).rotation.z=i%2?-.8:.8
 }
 lacquer(core,.5)
 // A thin charge ring on the back shows how far it has recharged.
 const meter=new T.RingGeometry(.0145,.0185,80,1,PI/2),dial=new T.Mesh(meter,light)
 dial.position.set(0,taser?.066:.064,taser?.0745:.0365);core.add(dial)
 return {core,shield,meter}
}
