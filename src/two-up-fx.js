// The cobalt motorcycle and its two riders. Closed black helmets on both. The
// driver holds the bars and puts a boot down. The passenger twists round,
// raises the Uzi and fires. Faces +z, with the tyres on the ground at y 0.
import * as T from 'three'
import {box,round,orb,cyl,group,batch,paint} from './world.js'
import {shoulder} from './two-up.js'
const {sin,cos,PI,max,min}=Math
const cobalt=0x2448b8,deep=0x15296b,black=0x1b1f28,graphite=0x2c323c,steel=0x8d97a5,gold=0xc79632,red=0xd02a30,white=0xeef3fb,leather=0x3b4354,denim=0x2b3346
const up=new T.Vector3(0,1,0)
function rod(p,a,b,r,c,taper=1){
 const from=new T.Vector3(...a),to=new T.Vector3(...b),v=to.clone().sub(from),length=v.length()
 const m=cyl(p,0,0,0,1,1,1,c,new T.CylinderGeometry(r*taper,r,length,10))
 m.position.copy(from).lerp(to,.5);m.quaternion.setFromUnitVectors(up,v.normalize())
 return m
}
const joint=(p,a,r,c)=>orb(p,...a,r*2,r*2,r*2,c)
function limb(p,points,radii,c){
 for(let i=0;i<points.length;i++){
   joint(p,points[i],radii[i],c)
   if(i)rod(p,points[i-1],points[i],radii[i-1],c,radii[i]/radii[i-1])
 }
}
// Smooth highlights for paint, helmets and metal without another texture.
function gloss(p,shine){
 batch(p)
 for(const m of p.children)if(m.isMesh&&m.material.vertexColors)m.material=new T.MeshPhongMaterial({vertexColors:true,shininess:shine,specular:shine>40?0x8a94a8:0x20242c})
}
function wheel(p,z,front){
 const w=group();w.position.set(0,.32,z);p.add(w)
 const ring=(r,t,c)=>{const m=box(w,0,0,0,1,1,1,c,new T.TorusGeometry(r,t,10,30));m.rotation.y=PI/2;return m}
 ring(.262,.062,0x14161b).scale.z=1.12;ring(.205,.014,red);ring(.19,.012,graphite)
 for(let i=0;i<5;i++){const a=i*2*PI/5;rod(w,[0,0,0],[0,.19*sin(a),.19*cos(a)],.018,graphite)}
 for(const s of front?[-1,1]:[1]){const d=cyl(w,s*.05,0,0,.23,.012,.23,steel);d.rotation.z=PI/2}
 cyl(w,0,0,0,.09,.15,.09,steel).rotation.z=PI/2
 gloss(w,50)
 return w
}
function helmet(p){
 const h=group();p.add(h)
 orb(h,0,.02,-.012,.29,.31,.33,black);round(h,0,-.075,.055,.235,.14,.2,black,.06)
 const visor=orb(h,0,.028,.038,.262,.13,.27,0x526783);visor.rotation.x=.06
 orb(h,-.05,.05,.15,.05,.03,.04,0x9fb3cc)
 for(const s of [-1,1])round(h,s*.075,.15,-.03,.045,.022,.12,graphite,.01).rotation.x=.25
 round(h,0,-.115,.152,.09,.03,.02,graphite,.008)
 gloss(h,90)
 return h
}
function uzi(p){
 const g=group();p.add(g)
 round(g,0,0,.06,.045,.062,.27,0x1a1d22,.012);box(g,0,-.07,.05,.034,.13,.05,0x14161a);box(g,0,-.16,.05,.027,.13,.036,0x23272d)
 rod(g,[0,.004,.19],[0,.004,.27],.011,0x3a4048);box(g,0,.042,.13,.012,.022,.014,0x3a4048);box(g,0,.042,-.03,.02,.02,.014,0x3a4048)
 gloss(g,60)
 return g
}
let halo
function build(){
 const g=group(),lean=group(),body=group();g.add(lean);lean.add(body)
 // Frame, engine, tank, seat and tail.
 orb(body,0,.83,.2,.34,.3,.56,cobalt);orb(body,0,.875,.16,.3,.25,.44,cobalt)
 round(body,0,.79,-.1,.27,.1,.32,leather,.04);round(body,0,.85,-.47,.25,.1,.44,leather,.045).rotation.x=.1
 round(body,0,.8,-.62,.24,.1,.42,cobalt,.05).rotation.x=.24;round(body,0,.865,-.86,.17,.06,.12,deep,.02)
 round(body,0,.47,.06,.27,.3,.4,graphite,.05);round(body,0,.63,.1,.29,.13,.3,black,.03)
 for(const s of [-1,1]){
   const cover=cyl(body,s*.15,.45,0,.24,.05,.24,black);cover.rotation.z=PI/2
   const small=cyl(body,s*.155,.45,.17,.15,.05,.15,black);small.rotation.z=PI/2
   round(body,s*.165,.68,.27,.05,.2,.22,cobalt,.03).rotation.z=s*.12
   for(let i=0;i<3;i++)box(body,s*.194,.69,.21+i*.06,.01,.1,.026,black).rotation.x=.35
   rod(body,[s*.1,.68,-.2],[s*.07,.36,-.7],.022,graphite);rod(body,[s*.09,.78,-.52],[s*.09,.5,-.18],.018,red)
   rod(body,[s*.1,.74,-.5],[s*.1,.38,-.64],.032,red)
   box(body,s*.17,.36,-.16,.13,.025,.05,black);box(body,s*.17,.42,-.47,.13,.025,.05,black)
 }
 rod(body,[-.14,.3,.24],[-.16,.25,-.2],.036,steel);rod(body,[-.16,.25,-.2],[-.18,.34,-.82],.052,0x5b636e,1.15)
 round(body,0,.62,-.93,.17,.13,.02,0xe7c640,.006).rotation.x=-.3
 gloss(body,75)
 const rear=wheel(lean,-.737,false)
 // The fork, front wheel, lamp and bars all turn together.
 const steer=group();steer.position.set(0,0,.43);lean.add(steer)
 const fork=group();steer.add(fork)
 for(const s of [-1,1]){
   rod(fork,[s*.1,.32,.307],[s*.1,.62,.16],.027,steel);rod(fork,[s*.1,.6,.17],[s*.1,.98,-.01],.035,gold)
   rod(fork,[s*.06,1.0,-.03],[s*.36,1.06,-.13],.016,black);rod(fork,[s*.25,1.04,-.09],[s*.38,1.06,-.14],.024,graphite)
   rod(fork,[s*.2,1.03,-.06],[s*.29,1.26,.0],.009,black);round(fork,s*.31,1.29,.0,.13,.085,.03,graphite,.03)
   orb(fork,s*.17,.9,.12,.07,.045,.045,0xff9a35)
 }
 box(fork,0,.96,0,.26,.04,.09,black);box(fork,0,.7,.12,.26,.05,.08,black)
 orb(fork,0,.9,.14,.27,.23,.22,black);round(fork,0,1.06,.1,.24,.17,.02,deep,.02).rotation.x=-.65
 round(fork,0,.655,.3,.16,.03,.42,cobalt,.015).rotation.x=.13
 gloss(fork,75)
 const front=wheel(steer,.307,true)
 const lamp=new T.Mesh(new T.SphereGeometry(.078,16,10),new T.MeshBasicMaterial({color:0xfffbe8,toneMapped:false}))
 lamp.position.set(0,.895,.215);lamp.scale.z=.55;steer.add(lamp)
 halo??=paint(64,64,c=>{const q=c.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#ffffff');q.addColorStop(.13,'#dfeaffb8');q.addColorStop(.4,'#c6d8ff26');q.addColorStop(1,'#bcd2ff00');c.fillStyle=q;c.fillRect(0,0,64,64)})
 const beam=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 beam.position.set(0,.895,.33);beam.scale.setScalar(.7);steer.add(beam)
 const tail=new T.Mesh(new T.BoxGeometry(.14,.035,.02),new T.MeshBasicMaterial({color:0xff2b30}));tail.position.set(0,.85,-.925);lean.add(tail)
 // Driver: crouched over the tank with both hands on the bars.
 const driver=group();lean.add(driver)
 const torso=group();driver.add(torso)
 limb(torso,[[0,.93,-.1],[0,1.16,.02],[0,1.34,.1]],[.165,.185,.17],leather)
 round(torso,0,1.33,.08,.42,.15,.21,cobalt,.07).rotation.x=.35;round(torso,0,1.1,.01,.36,.22,.25,leather,.08).rotation.x=.3
 box(torso,0,1.2,-.12,.2,.1,.012,white).rotation.x=.48
 rod(torso,[0,1.4,.12],[0,1.5,.16],.06,black);gloss(torso,18)
 const head=helmet(driver);head.position.set(0,1.62,.2)
 const arms=group();driver.add(arms)
 for(const s of [-1,1]){limb(arms,[[s*.2,1.35,.1],[s*.33,1.15,.17]],[.078,.06],cobalt);limb(arms,[[s*.33,1.15,.17],[s*.33,1.07,.3]],[.062,.05],leather);joint(arms,[s*.33,1.07,.31],.056,black)}
 gloss(arms,18)
 const leg=(s,z,reach)=>{
   const l=group();l.position.set(s*.1,.9,z);driver.add(l)
   limb(l,[[0,0,0],[s*.1,-.09,reach],[s*.08,-.47,reach-.22]],[.095,.075,.055],denim)
   round(l,s*.08,-.52,reach-.16,.095,.09,.25,black,.03);gloss(l,14)
   return l
 }
 const legs=[leg(-1,-.12,.4),leg(1,-.12,.4)]
 // Passenger: braces with the left hand and twists from the waist.
 const mate=group();lean.add(mate)
 for(const s of [-1,1]){
   const l=group();mate.add(l)
   limb(l,[[s*.11,.98,-.46],[s*.24,.9,-.12],[s*.2,.5,-.4]],[.095,.075,.055],denim);round(l,s*.2,.45,-.36,.095,.09,.25,black,.03);gloss(l,14)
 }
 const twist=group();twist.position.set(0,.98,-.48);mate.add(twist)
 limb(twist,[[0,0,0],[0,.24,.01],[0,.42,.02]],[.16,.18,.165],leather)
 round(twist,0,.43,.01,.42,.15,.22,cobalt,.07);round(twist,0,.16,.01,.36,.24,.26,leather,.08);box(twist,0,.3,-.18,.22,.11,.012,white)
 rod(twist,[0,.5,.02],[0,.6,.04],.06,black);gloss(twist,18)
 const mateHead=helmet(mate);mateHead.position.set(0,1.7,-.44)
 const brace=group();mate.add(brace)
 limb(brace,[[.2,1.4,-.46],[.27,1.17,-.3]],[.078,.06],cobalt);limb(brace,[[.27,1.17,-.3],[.17,1.06,-.12]],[.062,.05],leather);joint(brace,[.17,1.06,-.1],.055,black);gloss(brace,18)
 // The gun arm turns at the shoulder. Its muzzle matches muzzle() in two-up.js.
 const gunArm=group();gunArm.position.set(0,1.42,-.4);mate.add(gunArm)
 const reach=group();gunArm.add(reach)
 limb(reach,[[0,0,0],[.015,-.035,.27]],[.078,.062],cobalt);limb(reach,[[.015,-.035,.27],[0,-.045,.5]],[.064,.05],leather);joint(reach,[0,-.045,.53],.055,black);gloss(reach,18)
 const gun=uzi(reach);gun.position.set(0,0,.57)
 const flash=new T.Sprite(new T.SpriteMaterial({map:halo,color:0xffc65a,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 flash.position.set(0,0,.88);flash.scale.setScalar(.5);reach.add(flash)
 const shade=new T.Mesh(new T.CircleGeometry(1,24).rotateX(-PI/2),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.36,depthWrite:false}))
 shade.position.y=.02;shade.scale.set(.46,1,1.12);g.add(shade)
 // Friend or foe, in the same colours as the dogs' collars.
 const glow=new T.Mesh(new T.RingGeometry(.93,1,40).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,opacity:.5,depthWrite:false}))
 glow.position.y=.03;glow.scale.set(.62,1,1.32);g.add(glow)
 return {g,lean,rear,front,steer,beam,tail,driver,torso,head,legs,twist,mateHead,gunArm,reach,flash,glow}
}
export function twoUpFX(root){
 const made=[]
 function update(now,bikes,team,reduced,day){
   while(made.length<bikes.length){const m=build();root.add(m.g);made.push(m)}
   made.forEach((m,i)=>{
     const b=bikes[i]
     m.g.visible=!!b
     if(!b)return
     const shake=reduced?0:sin(now*83)*.0035*(1+min(1,Math.abs(b.speed)/4)),hurt=b.age-b.lastHit<.12
     m.g.position.set(b.x,b.y,b.z);m.g.rotation.set(b.pitch||0,b.heading,0,'YXZ')
     m.lean.rotation.z=-b.roll-.07*b.brake;m.lean.position.y=shake
     m.steer.rotation.y=b.steer*.9
     m.front.rotation.x=m.rear.rotation.x=b.spin
     m.beam.material.opacity=day?.5:1;m.beam.scale.setScalar(day?.5:1.05)
     m.tail.material.color.setHex(b.stopping?0xff4b46:0x8e1519)
     // One boot goes down at a stop. The other stays on the peg.
     m.legs[0].rotation.set(.62*b.brake,0,-.34*b.brake)
     m.torso.rotation.x=-.12*b.brake;m.head.rotation.set(.12,b.steer*.7,0)
     const raise=b.raise*b.raise*(3-2*b.raise),aim=b.aim
     m.twist.rotation.y=aim*.42*raise
     m.mateHead.rotation.y=max(-1.35,min(1.35,aim))*(.25+.75*raise)
     m.gunArm.position.x=shoulder(aim)*raise-.2*(1-raise)
     m.gunArm.rotation.y=aim*raise-.35*(1-raise)
     const kick=max(0,1-(b.age-b.fired)*14)
     m.reach.rotation.x=-(b.lift*raise)+1.05*(1-raise)-.05*kick
     m.reach.position.z=-.03*kick
     m.flash.visible=b.age-b.fired<.05;m.flash.material.rotation=b.shots*2.4
     m.glow.material.color.setHex(hurt?0xffffff:b.team===team?0x3df0c4:0xff4433)
   })
 }
 return {update,clear(){for(const m of made)m.g.visible=false}}
}
