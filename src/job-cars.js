// Vehicles for the killstreaks: the Old Boys' claret saloon and scooter, the
// Spice Boys' boom car, the Travellers' caravan and pickup, and the Roadmen's
// e-bikes. All face +z with the wheels on the ground at y 0.
import * as T from 'three'
import {forge,finish,reflecting,card,print,words,plate,flare,pool,shade,speaker,wheel,bend} from './job-kit.js'
const {sin,cos,PI,abs,max,min,sqrt,exp}=Math,lerp=T.MathUtils.lerp,ease=T.MathUtils.smoothstep
const black=0x101216,ink=0x08090b,chrome=0xdfe5ec,steel=0x8b939e,tan=0x8a5a33
const both=[-1,1]

// The lower body is lofted from cross sections, with real wheel arches cut out.
function bodywork(f,s){
 const {L,W,r,axles,sill,colour}=s,arch=s.arch||r+.055,roll=s.roll||.16
 const wide=z=>W*(1-(s.pinch||.1)*abs(z/L)**4)+(s.flare||0)*max(...axles.map(a=>exp(-(((z-a)/.42)**2))))
 const bottom=z=>{for(const a of axles){const d=abs(z-a);if(d<arch)return r+sqrt(arch*arch-d*d)}return sill}
 const side=(z,u,inset=0)=>{const w=wide(z)-inset,b=bottom(z)+(inset?inset*.6:0),h=s.waist(z)-inset*.55;return [w*(.945+.055*sin(PI*min(1,u*.86+.1))),b+(h-b)*u]}
 const rows=[]
 for(let i=0;i<=6;i++){const q=i/6*PI/2;rows.push([-L+roll*(1-sin(q)),roll*(1-cos(q))])}
 rows.reverse()
 const inner=[];for(let i=1;i<64;i++)inner.push(lerp(-L+roll,L-roll,i/64))
 for(const a of axles)for(const e of [-1,1])for(const t of [.9999,1.0001,.97,.9,.78])inner.push(a+e*arch*t)
 inner.sort((a,b)=>a-b)
 const list=[]
 for(let i=6;i>=0;i--)list.push([-L+roll*(1-sin(i/6*PI/2)),roll*(1-cos(i/6*PI/2))])
 for(const z of inner)if(z>-L+roll&&z<L-roll)list.push([z,0])
 for(let i=0;i<=6;i++)list.push([L-roll*(1-sin(i/6*PI/2)),roll*(1-cos(i/6*PI/2))])
 const point=(z,inset,v)=>{
   const k=abs(v),e=Math.sign(v)
   if(k>.5){const [x,y]=side(z,(1-k)*2,inset);return [e*x,y,z]}
   const q=(1-k*2)*PI/2,[x,y]=side(z,1,inset),t=s.top(z)-inset
   return [e*x*cos(q)**.42,y+(t-y)*sin(q)**.8,z]
 }
 // Rows nearer each end curl inwards, which rounds the nose and the tail.
 const curl=i=>list[i][0]<0?i<7?roll*(1-cos((6-i)/6*PI/2)):0:i>=list.length-7?roll*(1-cos((i-list.length+7)/6*PI/2)):0
 f.grid('paint',colour,44,list.length-1,(u,t)=>{const i=Math.round(t*(list.length-1));return point(list[i][0],curl(i),u*2-1)},true)
 for(const e of both)f.grid('paint',colour,28,8,(u,t)=>{const p=point(e*L,roll,u*2-1),m=lerp(bottom(e*L)+roll*.6,s.top(e*L)-roll,.5);return [p[0]*(1-t),lerp(p[1],m,t),e*L]},e<0)
 // Inside of the arches, the floor, and a lip that catches the light.
 f.box('matte',ink,0,(sill+s.waist(0))/2-.04,0,W*1.5,s.waist(0)-sill-.1,L*2-.3)
 for(const a of axles)for(const e of both){
   const x=wide(a)*.985
   f.tube(s.lip?'chrome':'paint',s.lip||colour,.011,Array.from({length:13},(_,i)=>{const q=PI*i/12;return [e*(wide(a+arch*cos(q))*.955+.012),r+arch*sin(q),a+arch*cos(q)]}))
   f.add('matte',ink,new T.CylinderGeometry(arch,arch,.34,24,1,true,0,PI),e*(x-.2),r,a,0,0,PI/2)
 }
 const along=(y,z)=>{const b=bottom(z),h=s.waist(z);return side(z,min(1,max(0,(y-b)/(h-b))))[0]}
 return {along,wide,bottom}
}
// Pillars, roof and separate panes. Each window is a real opening.
function cabin(f,s,c){
 const {y0,y1,w0,w1,colour}=c,corner=c.corner||.13
 const span=h=>({w:lerp(w0,w1,h)+.035*sin(PI*h),a:lerp(c.back[0],c.back[1],h)-.02*sin(PI*h),b:lerp(c.front[0],c.front[1],h)+.03*sin(PI*h)})
 const at=(seg,u,h,out=0)=>{
   const {w,a,b}=span(h),y=lerp(y0,y1,h),r=corner
   if(seg<2){const e=seg?-1:1,k=2*u-1;return [e*(w-.02*k*k+out),y,lerp(a+r,b-r,u)]}
   if(seg===2)return [lerp(w-r,-(w-r),u),y,b+.05*(1-(2*u-1)**2)+out]
   if(seg===3)return [lerp(-(w-r),w-r,u),y,a-.04*(1-(2*u-1)**2)-out]
   // Rounded corners, seg 4 to 7.
   const e=seg===4||seg===7?1:-1,z=seg<6?1:-1,q=u*PI/2
   return [e*(w-.02-(r-.02)*(1-cos(q))+out*.7),y,(z>0?b-r:a+r)+z*(r*sin(q)+out*.7)]
 }
 const patch=(m,col,seg,u0,u1,h0,h1,out=0,n=6)=>{
   const flip=[true,false,false,false,true,false,false,true][seg]
   f.grid(m,col,n,5,(u,v)=>at(seg,lerp(u0,u1,u),lerp(h0,h1,v),out),!flip)
 }
 const low=.1,high=.86
 for(let seg=4;seg<8;seg++)patch('paint',colour,seg,0,1,0,1)
 for(const seg of [2,3]){
   if(c.open===seg)continue
   patch('paint',colour,seg,0,1,0,low);patch('paint',colour,seg,0,1,high,1);patch('paint',colour,seg,0,.03,low,high,0,1);patch('paint',colour,seg,.97,1,low,high,0,1)
 }
 for(const seg of [0,1]){
   patch('paint',colour,seg,0,1,0,low);patch('paint',colour,seg,0,1,high,1)
   let from=0
   for(const [a,b] of [...c.side,[1,1]]){if(a>from)patch('paint',colour,seg,from,a,low,high,0,2);from=b}
 }
 const pane=(seg,a,b,skip)=>{
   if(!skip)patch('glass',c.tint||0x24364a,seg,a,b,low,high,-.012,8)
   const edge=[],ring=[[a,low],[b,low],[b,high],[a,high]];for(let k=0;k<4;k++)for(let i=0;i<8;i++){const p=ring[k],q=ring[(k+1)%4],t=[0,.06,.2,.4,.6,.8,.94,.98][i];edge.push(at(seg,lerp(p[0],q[0],t),lerp(p[1],q[1],t),.004))}
   f.tube(c.trim?'chrome':'satin',c.trim||black,.0095,edge,true,72,5)
 }
 for(const [i,[a,b]] of c.side.entries())for(const seg of [0,1])pane(seg,a,b,c.down?.includes(i))
 pane(2,.03,.97);if(c.open!==3)pane(3,.03,.97)
 // A gently crowned roof that carries on from the tops of the pillars.
 const rim=[];for(const [seg,back] of [[3],[7,1],[0],[4],[2],[5,1],[1,1],[6]])for(let i=0;i<8;i++)rim.push([seg,back?1-i/8:i/8])
 const {a,b}=span(1),mid=(a+b)/2
 f.grid('paint',colour,rim.length,8,(u,v)=>{const [seg,k]=rim[Math.round(u*rim.length)%rim.length],p=at(seg,k,1),q=v*PI/2,n=cos(q)**.7;return [p[0]*n,y1+(c.crown||.055)*sin(q),mid+(p[2]-mid)*n]},false)
 return {at,span}
}
export const haze=()=>print('haze',128,128,c=>{const q=c.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#ffffff90');q.addColorStop(1,'#fff0');c.fillStyle=q;c.fillRect(0,0,128,128)})
const lampFace=()=>print('lamp',128,128,c=>{
 const q=c.createRadialGradient(64,64,4,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.4,'#fff3cf');q.addColorStop(.8,'#e8c27a');q.addColorStop(1,'#6f6a60');c.fillStyle=q;c.beginPath();c.arc(64,64,64,0,7);c.fill()
 c.strokeStyle='#ffffff70';c.lineWidth=2;for(let i=-5;i<6;i++){c.beginPath();c.moveTo(64+i*11,6);c.lineTo(64+i*11,122);c.stroke()}
})
function headlamp(f,p,x,y,z,r){
 f.lathe('chrome',chrome,[[-.05,r*1.05],[.012,r*1.2],[.03,r*1.12],[.022,r*.98]],x,y,z,'z',26);f.lathe('metal',0x767d88,[[-.04,0],[.014,r]],x,y,z,'z',20)
 const m=new T.Mesh(new T.CircleGeometry(r*1.02,24),new T.MeshBasicMaterial({map:lampFace(),toneMapped:false,transparent:true}));m.position.set(x,y,z+.024);p.add(m)
}
function seats(f,colour,rows,y=.5,x=.36){
 for(const z of rows)for(const s of both){f.box('satin',colour,s*x,y+.06,z+.1,.48,.16,.5,.06);f.box('satin',colour,s*x,y+.42,z-.16,.46,.66,.14,.06,-.16);f.box('satin',colour,s*x,y+.8,z-.24,.24,.16,.09,.04,-.16)
   for(let i=-1;i<2;i++)f.box('matte',ink,s*x+i*.12,y+.42,z-.083,.006,.5,.006,0,-.16)}
}

// The Getaway.
export function saloon(){
 const g=new T.Group(),body=new T.Group(),f=forge(),wheels=[];g.add(body)
 const claret=0x8c1230,s={L:2.17,W:.875,r:.335,axles:[-1.32,1.33],sill:.25,colour:claret,flare:.022,pinch:.13,lip:chrome,roll:.13,
   waist:z=>.865-.05*ease(z,.9,2.17)-.07*ease(-z,1.1,2.17)+.02*exp(-(((abs(z)-1.32)/.5)**2)),
   top:z=>z>.4?lerp(.965,.865,ease(z,.6,2.17)):z<-.8?lerp(.945,.85,ease(-z,1,2.17)):.93}
 const {along}=bodywork(f,s)
 cabin(f,s,{y0:.905,y1:1.41,w0:.775,w1:.6,back:[-1.36,-.92],front:[.86,.3],colour:claret,trim:chrome,side:[[.04,.47],[.53,.95]],down:[0],crown:.06})
 // Interior, seen through the glass.
 f.box('matte',ink,0,.93,-.2,1.42,.02,2.1);seats(f,0x6b3f22,[.18,-.68]);f.box('satin',0x5a3018,0,.96,.66,1.36,.1,.2,.04);f.ring('satin',ink,-.36,1.03,.46,.16,.013,'z',26);f.drum('chrome',chrome,-.36,1.0,.56,.02,.2,'z')
 for(const e of both){
   // Waist strip, sill, seams, handles, mirrors and a painted coachline.
   const zs=Array.from({length:15},(_,i)=>lerp(-2.02,2.02,i/14))
   f.tube('chrome',chrome,.012,zs.map(z=>[e*(along(.77,z)+.004),.77-.03*ease(abs(z),1.3,2.1),z]),false,60);f.tube('chrome',0xd3b46a,.004,zs.map(z=>[e*(along(.715,z)+.003),.715-.03*ease(abs(z),1.3,2.1),z]),false,60)
   f.box('chrome',chrome,e*.845,.265,0,.03,.045,1.86,.012)
   for(const z of [.82,.02,-.86])f.tube('matte',ink,.0042,[.29,.45,.62,.78,.88].map(y=>[e*(along(y,z)+.0015),y,z+(z<-.5?-.12*ease(y,.4,.9)+.12:0)]))
   for(const z of [.18,-.62]){f.box('chrome',chrome,e*(along(.82,z)+.018),.82,z,.018,.02,.15,.008);f.ball('chrome',chrome,e*(along(.82,z)+.012),.82,z+.09,.026,.026,.026)}
   f.rod('chrome',chrome,[e*.8,.9,.72],[e*.93,1.0,.7],.009);f.lathe('chrome',chrome,[[-.04,.02],[-.02,.06],[.012,.066]],e*.94,1.02,.7,'z',18);f.drum('metal',0x9fb0c4,e*.94,1.02,.688,.058,.004,'z')
   // Lamps.
   for(const [x,r] of [[.62,.098],[.4,.078]])headlamp(f,body,e*x,.665,2.165,r)
   f.box('glow',0xff8a22,e*.62,.5,2.17,.16,.05,.04,.015);f.box('chrome',chrome,e*.62,.5,2.155,.19,.075,.03,.015)
   f.box('chrome',chrome,e*.7,.66,-2.15,.17,.25,.05,.03);f.box('glow',0xc3161c,e*.7,.695,-2.17,.13,.15,.05,.02);f.box('glow',0xe27a1c,e*.7,.585,-2.17,.13,.055,.05,.015)
   f.drum('chrome',0xaab2bd,e*.5,.24,-2.15,.032,.2,'z');f.drum('matte',ink,e*.5,.24,-2.252,.026,.004,'z')
   f.rod('satin',ink,[e*.3+.12,.985,.86],[e*.3-.2,1.06,.72],.006);f.rod('satin',ink,[e*.3+.12,.985,.86],[e*.3+.06,.965,.93],.008)
 }
 // Bumpers with overriders, upright grille, bonnet mascot and badges.
 for(const e of both){const z=e*2.24;f.tube('chrome',chrome,.052,[[-.87,.4,e*1.98],[-.82,.4,z-e*.04],[-.4,.4,z+e*.02],[0,.4,z+e*.035],[.4,.4,z+e*.02],[.82,.4,z-e*.04],[.87,.4,e*1.98]],false,40,8);for(const x of both)f.box('chrome',chrome,x*.44,.43,z+e*.05,.06,.2,.07,.028)}
 f.box('chrome',chrome,0,.66,2.17,.5,.36,.06,.05);f.box('matte',ink,0,.655,2.19,.43,.29,.04,.03);for(let i=-6;i<=6;i++)f.box('chrome',0xb9c1cb,i*.032,.655,2.212,.011,.285,.014);f.box('chrome',chrome,0,.655,2.216,.02,.3,.02)
 f.lathe('chrome',chrome,[[0,.03],[.02,.012],[.07,.016],[.1,0]],0,.865,2.07,'y',12);f.tube('chrome',chrome,.007,[[0,.972,.95],[0,.945,1.4],[0,.885,2.05]])
 f.tube('matte',ink,.0035,[[-.6,.93,.98],[-.62,.9,1.5],[-.5,.84,2.08]]);f.tube('matte',ink,.0035,[[.6,.93,.98],[.62,.9,1.5],[.5,.84,2.08]]);f.box('matte',ink,0,.968,.95,1.2,.004,.006)
 f.tube('matte',ink,.0035,[[-.6,.91,-1.42],[-.56,.86,-2.03],[.56,.86,-2.03],[.6,.91,-1.42]]);f.box('chrome',chrome,0,.74,-2.17,.4,.022,.03,.01);f.rod('chrome',chrome,[.66,.9,1.2],[.7,1.75,1.1],.004)
 f.done(body)
 card(body,plate('OLD 80Y',false),0,.44,2.312,.5,.108);card(body,plate('OLD 80Y',true),0,.56,-2.185,.5,.108,{ry:PI})
 card(body,print('football',128,128,c=>{c.fillStyle='#7a1730';c.beginPath();c.arc(64,64,62,0,7);c.fill();c.strokeStyle='#f3ead2';c.lineWidth=6;c.stroke();words(c,'OLD BOYS',64,50,25,'#f3ead2',108);words(c,'EST. 1966',64,84,18,'#e0ad3c',90)}),-.4,1.0,-1.36,.15,.15,{ry:PI,clear:true})
 const look={kind:'cap',colour:claret,white:true,rim:.205}
 for(const x of both)for(const z of s.axles){const hub=new T.Group(),w=wheel(s.r,.19,look);if(x<0)w.rotation.y=PI;hub.position.set(x*.775,s.r,z);const turn=new T.Group();turn.add(w);hub.add(turn);g.add(hub);wheels.push({turn,hub,front:z>0})}
 shade(g,2.5,5.1)
 const glow=[];for(const x of both){glow.push(flare(body,0xffe3a4,.85,x*.6,.665,2.28));}
 const beam=pool(g,0xffdca0,3.4,6.4,0,5.2,'beam'),tails=both.map(x=>flare(body,0xff2a22,.5,x*.7,.68,-2.25)),red=pool(g,0xff2418,2.4,1.9,0,-2.9)
 return {g,body,wheels,glow,beam,tails,red}
}

// The Getaway where a car will not fit. A claret scooter with too much chrome.
export function scooter(){
 const g=new T.Group(),lean=new T.Group(),f=forge(),claret=0x8c1230,cream=0xf0e6cf,wheels=[];g.add(lean)
 // Rear shell and side panels, floor and leg shield.
 f.grid('paint',claret,20,18,(u,v)=>{const q=(u-.5)*2*1.92,z=lerp(-.98,-.14,v),r=.235*sin(PI*min(1,.2+v*.78))**.5;return [r*sin(q)*1.02,.62+r*1.02*cos(q)+.03*v,z]},false)
 f.ball('paint',claret,0,.62,-.93,.42,.44,.18);for(const e of both){f.ball('paint',claret,e*.18,.52,-.56,.24,.44,.74);f.ball('chrome',chrome,e*.265,.55,-.6,.05,.1,.42);f.box('matte',ink,e*.298,.47,-.72,.01,.07,.16,.004)}
 f.box('paint',claret,0,.32,.06,.36,.07,.6,.03);for(let i=-2;i<=2;i++)f.box('matte',ink,i*.06,.36,.06,.026,.012,.5,.005)
 f.grid('paint',claret,16,14,(u,v)=>{const x=(u-.5)*2,w=.31*sin(PI*(.18+.68*v))**.55;return [x*w,.3+.74*v,.36+.13*v-.12*x*x]},true);f.grid('satin',cream,16,14,(u,v)=>{const x=(u-.5)*2,w=.3*sin(PI*(.18+.68*v))**.55;return [x*w,.31+.72*v,.345+.13*v-.12*x*x]},false)
 f.tube('chrome',chrome,.012,Array.from({length:15},(_,i)=>{const v=i/14,q=v*PI,x=-cos(q),h=sin(q)**.7;return [x*.3*(h>.2?1:.7+h),.34+.72*h,.36+.13*h-.1*x*x]}))
 f.box('satin',0x3b2417,0,.89,-.42,.29,.12,.78,.055);f.tube('chrome',chrome,.006,[[-.145,.865,-.05],[-.15,.865,-.45],[-.13,.865,-.8],[.13,.865,-.8],[.15,.865,-.45],[.145,.865,-.05]],false,30)
 for(const e of both)f.rod('chrome',chrome,[e*.12,.86,-.82],[e*.12,1.24,-1.0],.011);f.tube('chrome',chrome,.011,[[-.12,1.24,-1.0],[0,1.3,-1.02],[.12,1.24,-1.0]]);f.box('satin',0x3b2417,0,1.14,-.94,.2,.14,.04,.02,-.43)
 f.rod('chrome',0xaab2bd,[.2,.27,-.35],[.24,.27,-.98],.036,.045,12);f.drum('metal',0x4a505b,.12,.31,-.6,.13,.18,'x');f.box('chrome',chrome,0,.36,-1.0,.3,.02,.1,.008)
 f.done(lean)
 const steer=new T.Group();steer.position.set(0,0,.5);lean.add(steer);const h=forge()
 h.ball('paint',claret,0,.44,.16,.22,.3,.46);h.rod('chrome',chrome,[0,.27,.17],[0,1.03,-.04],.024);h.ball('paint',claret,0,1.08,-.02,.26,.18,.22);h.tube('chrome',chrome,.013,[[-.36,1.12,-.13],[-.16,1.1,-.03],[.16,1.1,-.03],[.36,1.12,-.13]])
 for(const e of both){h.rod('satin',ink,[e*.24,1.112,-.07],[e*.38,1.122,-.14],.019);h.rod('chrome',chrome,[e*.24,1.09,-.03],[e*.36,1.1,-.07],.006);h.ball('glow',0xff8a22,e*.2,.93,.03,.05,.04,.04)
   for(const [x,y,r] of [[.24,1.36,.062],[.36,1.3,.05]]){h.rod('chrome',chrome,[e*.16,1.12,-.05],[e*x,y,-.06],.005);h.lathe('chrome',chrome,[[-.012,r],[.012,r*1.05],[.02,r*.9],[.024,0]],e*x,y,-.06,'z',16)}
 }
 headlamp(h,steer,0,1.09,.095,.066);for(const x of [-.13,.13])headlamp(h,steer,x,.86,.09,.05);h.tube('chrome',chrome,.008,[[-.2,.84,.03],[0,.82,.12],[.2,.84,.03]])
 h.done(steer);card(steer,plate('OLD 5',false),0,.62,.13,.24,.055)
 for(const [p,z] of [[steer,.17],[lean,-.72]]){const w=wheel(.25,.1,{kind:'cap',colour:claret,white:true,rim:.145}),t=new T.Group();t.position.set(0,.25,z);t.add(w);p.add(t);const o=wheel(.249,.098,{kind:'cap',colour:claret,rim:.145});o.rotation.y=PI;t.add(o);wheels.push(t)}
 card(lean,plate('OLD 5',true),0,.52,-1.04,.2,.075,{ry:PI});const lamp=flare(steer,0xffe3a4,.8,0,1.09,.2),tail=flare(lean,0xff2a22,.4,0,.68,-1.06);const beam=pool(g,0xffdca0,2,4.4,0,3.2,'beam');shade(g,.95,2.2)
 return {g,lean,steer,wheels,lamp,tail,beam}
}

// Metallic hatchback on gold wheels, boot open on a wall of speakers.
export function hatchback(){
 const g=new T.Group(),body=new T.Group(),f=forge(),wheels=[],cones=[];g.add(body)
 const plum=0x7a22c4,gold=0xe5ac35,neon=0xc86bff
 const s={L:2.03,W:.865,r:.325,axles:[-1.26,1.27],sill:.19,colour:plum,flare:.05,pinch:.1,arch:.37,roll:.17,
   waist:z=>.85-.1*ease(z,1.1,2.03)+.03*ease(-z,.6,1.8),top:z=>z>.5?lerp(.98,.8,ease(z,.75,2.03)):.93}
 const {along}=bodywork(f,s)
 cabin(f,s,{y0:.9,y1:1.36,w0:.77,w1:.6,back:[-1.96,-1.62],front:[1.02,.28],colour:plum,trim:0,tint:0x140d1f,side:[[.05,.24],[.28,.62],[.65,.96]],open:3,crown:.05})
 f.box('matte',ink,0,.92,-.2,1.4,.02,1.9);seats(f,0x1a1420,[.12]);f.box('satin',ink,0,.96,.78,1.3,.1,.2,.04)
 for(const e of both){
   for(const z of [.98,-.22])f.tube('matte',ink,.004,[.25,.42,.6,.75,.86].map(y=>[e*(along(y,z)+.0015),y,z]));f.box('paint',plum,e*(along(.76,.02)+.012),.76,.02,.02,.026,.17,.008)
   // Skirts, vents, crew stripe and a mirror.
   f.box('satin',black,e*.87,.17,0,.07,.07,1.76,.02);f.tube('chrome',gold,.006,Array.from({length:9},(_,i)=>{const z=lerp(-.8,.82,i/8);return [e*(along(.3,z)+.004),.3,z]}))
   for(let i=0;i<3;i++)f.box('matte',ink,e*(along(.62,.9-i*.055)+.002),.62,.9-i*.055,.012,.1,.022,.004,0,0,.0)
   f.box('paint',plum,e*.92,1.0,.68,.17,.11,.09,.04);f.box('metal',0x9fb0c4,e*.92,1.0,.63,.13,.08,.006);f.rod('satin',black,[e*.79,.94,.72],[e*.88,.98,.69],.014)
   // Slim lamps front and rear.
   f.box('matte',ink,e*.56,.64,1.965,.42,.13,.09,.035,0,e*.12);f.box('glow',0xeaf2ff,e*.55,.685,2.015,.34,.018,.02,.005,0,e*.12);for(const x of [.46,.62])f.ball('glow',0xfff7e2,e*x,.632,2.0,.075,.075,.03)
   f.box('glow',0xff8a22,e*.74,.6,1.94,.05,.05,.05,.01)
   f.box('matte',ink,e*.72,.74,-1.985,.2,.22,.09,.03);for(let i=0;i<3;i++)f.box('glow',[0xff2430,0xff2430,0xff8a22][i],e*.72,.81-i*.062,-2.033,.16,.036,.02,.008)
   f.lathe('chrome',gold,[[-.08,.05],[.06,.055],[.07,.05],[.02,.044]],e*.2,.22,-2.05,'z',18);f.drum('matte',ink,e*.2,.22,-2.06,.043,.02,'z')
 }
 // Deep bumpers, splitter, honeycomb grille, bonnet scoop and rear diffuser.
 f.box('satin',black,0,.17,2.0,1.6,.05,.26,.02);f.box('paint',plum,0,.36,1.99,1.56,.2,.12,.05);f.box('matte',ink,0,.35,2.045,.94,.17,.03,.03);f.box('matte',ink,0,.655,2.03,.62,.09,.02,.02)
 for(let i=-6;i<=6;i++)for(let j=0;j<3;j++)f.ring('satin',0x3d424c,i*.068+(j%2)*.034,.3+j*.05,2.064,.03,.005,'z',6);f.box('chrome',gold,0,.655,2.045,.6,.014,.012,.004);f.ring('chrome',gold,0,.655,2.055,.04,.01)
 f.box('paint',plum,0,.965,1.12,.46,.07,.42,.03,.09);f.box('matte',ink,0,.968,1.335,.38,.04,.02,.01)
 f.box('paint',plum,0,.4,-2.0,1.58,.24,.14,.05);f.box('satin',black,0,.24,-2.03,1.2,.15,.13,.03);for(let i=-3;i<=3;i++)f.box('satin',black,i*.15,.2,-2.1,.014,.13,.1,.004)
 // The boot build: cabinet, trim, amplifier rack and lit edges.
 f.box('satin',0x1a1023,0,.93,-1.8,1.3,.88,.52,.03);for(const e of both)f.box('satin',0x241530,e*.62,.93,-2.1,.05,.88,.1,.012);for(const y of [.51,1.35])f.box('satin',0x241530,0,y,-2.1,1.3,.05,.1,.012);f.box('paint',plum,0,1.352,-2.15,1.3,.03,.03,.01);for(const e of both)f.box('glow',neon,e*.638,.93,-2.156,.018,.82,.014,.005);f.box('glow',neon,0,.51,-2.156,1.28,.018,.014,.005);f.box('glow',neon,0,1.345,-2.165,1.26,.012,.01,.004)
 f.box('metal',0x70777f,0,1.285,-2.1,.5,.08,.05,.012);for(let i=0;i<13;i++)f.box('matte',ink,-.22+i*.036,1.285,-2.128,.01,.06,.006)
 // Tailgate up on its struts, with light bars and a wing.
 const lid=forge(),tail=new T.Group();tail.position.set(0,1.375,-1.62);tail.rotation.x=.42;body.add(tail)
 lid.box('paint',plum,0,.02,-.06,1.2,.045,.12,.02);for(const e of both)lid.box('paint',plum,e*.6,.015,-.48,.1,.045,.86,.02);lid.box('paint',plum,0,.015,-.88,1.3,.05,.2,.022);lid.box('glass',0x170f22,0,.02,-.45,1.12,.012,.7)
 for(const e of both){lid.box('glow',0xf2c8ff,e*.3,-.022,-.86,.44,.014,.03,.005);lid.box('glow',neon,e*.55,-.014,-.46,.014,.01,.66,.004)}lid.box('paint',plum,0,.075,-1.03,1.36,.03,.2,.014,.12);lid.done(tail)
 for(const e of both){f.rod('chrome',0xb9c0c9,[e*.62,1.1,-1.72],[e*.6,1.52,-2.12],.009);f.rod('satin',ink,[e*.62,1.1,-1.72],[e*.61,1.33,-1.94],.014)}
 for(const [x,y,r] of [[-.34,.73,.185],[.34,.73,.185],[-.36,1.12,.15],[.36,1.12,.15],[0,1.1,.12]])cones.push(speaker(body,x,y,-2.12,r,neon,{ry:PI,into:f}).cone)
 f.done(body)
 // Level meters between the speakers. They jump with the bass.
 const bars=[];for(let i=0;i<6;i++){const m=new T.Mesh(new T.BoxGeometry(.022,.24,.012).translate(0,.12,0),new T.MeshBasicMaterial({color:[0x4dffb0,0x4dffb0,0x9cff5a,0xffe14d,0xff9a3d,0xff4a66][i],toneMapped:false}));m.position.set(-.07+i*.028,.6,-2.075);body.add(m);bars.push(m)}
 card(body,plate('B4 SS UP',true),0,.42,-2.078,.44,.098,{ry:PI});card(body,plate('B4 SS UP',false),0,.2,2.14,.4,.088)
 for(const e of both)card(body,print('spice',512,96,c=>{c.strokeStyle='#e5ac35';c.lineWidth=7;for(let i=0;i<7;i++){c.beginPath();c.moveTo(20+i*30,90);c.lineTo(50+i*30,6);c.stroke()}c.font='italic 900 66px Arial,sans-serif';c.fillStyle='#f6cf6b';c.textBaseline='middle';c.fillText('SPICE',250,50,240)}),e*.893,.47,.02,1.0,.19,{ry:e*PI/2,clear:true,glow:true,opacity:.85})
 for(const x of both)for(const z of s.axles){const hub=new T.Group(),w=wheel(s.r,.23,{kind:'spoke',colour:gold,lip:gold,spokes:5,rim:.235,badge:plum}),turn=new T.Group();if(x<0)w.rotation.y=PI;turn.add(w);hub.add(turn);hub.position.set(x*.8,s.r,z);g.add(hub);wheels.push({turn,hub,front:z>0})}
 shade(g,2.5,4.9);const under=pool(g,neon,4,6.4),glow=[...both.map(x=>flare(body,0xe8f0ff,.6,x*.55,.64,2.1)),...both.map(x=>flare(body,0xff2430,.42,x*.72,.76,-2.1))],halo=card(body,null,0,.95,-2.32,2.7,2.1,{ry:PI,finish:new T.MeshBasicMaterial({map:haze(),color:neon,transparent:true,opacity:.5,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending})})
 return {g,body,wheels,cones,bars,under,glow,halo}
}

// Polished aluminium, riveted panel by panel. Long side across the road.
const panels=()=>print('alloy',1024,512,c=>{
 c.fillStyle='#cdd4db';c.fillRect(0,0,1024,512)
 for(let i=0;i<900;i++){const n=abs(sin(i*91.7)*4e4)%1,m=abs(sin(i*37.3)*4e4)%1;c.fillStyle=n>.5?'#ffffff16':'#4a566414';c.fillRect(m*1024,n*512,30+n*160,1+m*2)}
 for(let i=0;i<8;i++){const x=i*128;const q=c.createLinearGradient(x,0,x+128,0);q.addColorStop(0,'#00000026');q.addColorStop(.08,'#ffffff30');q.addColorStop(.5,'#00000000');q.addColorStop(.95,'#0000001c');c.fillStyle=q;c.fillRect(x,0,128,512)}
 c.fillStyle='#56606d';for(let i=0;i<8;i++)c.fillRect(i*128-1,0,3,512);for(const y of [118,330])c.fillRect(0,y,1024,2)
 for(let i=0;i<8;i++)for(let y=8;y<512;y+=17)for(const d of [-7,8]){c.fillStyle='#5a6572';c.beginPath();c.arc(i*128+d,y+1,3.1,0,7);c.fill();c.fillStyle='#f3f7fb';c.beginPath();c.arc(i*128+d-.7,y,2,0,7);c.fill()}
 for(const y of [118,330])for(let x=6;x<1024;x+=17){c.fillStyle='#5a6572';c.beginPath();c.arc(x,y+8,3,0,7);c.fill();c.fillStyle='#f3f7fb';c.beginPath();c.arc(x-.7,y+7,1.9,0,7);c.fill()}
 // Road dirt creeping up from the bottom.
 for(let i=0;i<900;i++){const n=abs(sin(i*13.1)*4e4)%1,m=abs(sin(i*71.9)*4e4)%1;c.fillStyle='rgba(74,52,34,'+(.02+.07*n)+')';c.beginPath();c.ellipse(m*1024,512-n*n*120,6+n*30,3+m*7,0,0,7);c.fill()}
})
export function caravan(){
 const g=new T.Group(),body=new T.Group(),f=forge(),wheels=[],turn=new T.Group();g.add(body)
 // x runs along its length. A rounded loaf, tucked in at the bottom.
 const L=2.36,W=.99,low=.5,high=2.32,shell=new T.BufferGeometry(),pos=[],uv=[],ix=[],A=64,B=26
 for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){
   const q=i/A*2*PI,v=j/B*2-1,round=(1-abs(v)**4.6)**(1/3),y=lerp(low,high,(v*.5+.5)),cx=bend(cos(q),.3),cz=bend(sin(q),.36)
   const wide=j===0||j===B?0:round;pos.push(cx*(L-.62+.62*wide)*(j===0||j===B?.001:1),y,cz*W*(.42+.58*wide)*(j===0||j===B?.001:1));uv.push(abs(sin(q))>.5?cx*.5+.5:(cz*.2+.5),(y-low)/(high-low))
   if(i&&j){const k=j*(A+1)+i;ix.push(k-A-2,k,k-A-1,k,k-A-2,k-1)}
 }
 shell.setAttribute('position',new T.Float32BufferAttribute(pos,3));shell.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shell.setIndex(ix);shell.computeVertexNormals()
 body.add(new T.Mesh(shell,reflecting(new T.MeshPhongMaterial({map:panels(),shininess:110,specular:0xd6dde6,side:T.DoubleSide}),.95,1.3,.12,false,true)))
 const curtains=print('curtains',256,140,c=>{const q=c.createLinearGradient(0,0,0,140);q.addColorStop(0,'#ffd993');q.addColorStop(1,'#d9822f');c.fillStyle=q;c.fillRect(0,0,256,140)
   c.fillStyle='#7a3b1a66';c.beginPath();c.ellipse(128,150,26,58,0,0,7);c.fill();c.beginPath();c.arc(128,82,15,0,7);c.fill()
   for(const s of [0,1])for(let i=0;i<8;i++){const x=s?256-(i+1)*10:i*10;c.fillStyle=i%2?'#b8402e':'#8f2c22';c.fillRect(x,0,10,140)}c.fillStyle='#c9553a';c.fillRect(0,0,256,16);c.fillStyle='#e8c27a';for(let i=0;i<22;i++)c.fillRect(i*12,15,5,5)})
 for(const e of both){
   for(const [x,w] of [[-1.42,.92],[1.4,.92]]){
     f.box('metal',0x9aa3ae,x,1.52,e*.985,w+.12,.62,.05,.05);f.box('matte',ink,x,1.52,e*1.004,w+.04,.54,.03,.04)
     card(body,curtains,x,1.52,e*1.022,w,.5,{ry:e>0?0:PI,glow:true});f.box('metal',0xb8c0ca,x,1.52,e*1.034,.022,.52,.016);f.box('chrome',chrome,x,1.86,e*1.04,w+.2,.022,.13,.008,e*.25)
     flare(body,0xffb45a,1.5,x,1.52,e*1.16).material.opacity=.32
   }
   // Door with a porthole, handle, hinge and a pull-down step.
   f.box('metal',0xc3cbd4,0,1.24,e*.99,.72,1.4,.04,.07);f.box('matte',ink,0,1.24,e*.982,.76,1.44,.03,.08);f.lathe('chrome',chrome,[[0,.17],[.025,.165],[.03,.14],[.01,.135]],0,1.6,e*1.004,'z',26);f.drum('glow',0xffc877,0,1.6,e*1.012,.136,.006,'z')
   f.box('chrome',chrome,.27,1.2,e*1.03,.05,.13,.04,.015);f.box('metal',0xa7b0ba,0,.92,e*1.012,.5,.42,.012,.03);for(let i=0;i<5;i++)f.box('metal',0x6d7681,0,.78+i*.07,e*1.02,.42,.012,.01,.004);for(const x of both)for(let i=0;i<13;i++)f.ball('metal',0xe3e8ee,x*.33,.6+i*.105,e*1.012,.014,.014,.01,0,0,0,6)
   // A striped canopy, and a string of coloured bulbs under the roof.
   for(let i=0;i<8;i++){const c=i%2?0xe9dfc6:0xa9362c;f.box('cloth',c,-.49+i*.14,2.06,e*1.17,.14,.018,.4,.004,e*.38);f.box('cloth',c,-.49+i*.14,1.95,e*1.355,.14,.09,.012,.004)}for(const x of both)f.rod('metal',steel,[x*.55,1.86,e*1.0],[x*.55,1.99,e*1.34],.009)
   const bulbs=[];for(let i=0;i<=16;i++){const x=-2.05+i*.256;bulbs.push([x,2.0-.05*abs(sin(i*PI/4)),e*(1.02-.05*ease(abs(x),1.5,2.1))])}f.tube('matte',ink,.006,bulbs)
   for(const [i,p] of bulbs.entries())if(i%2)f.ball('glow',[0xffd27a,0xff7a5a,0x7fe0c0,0xffd27a][(i>>1)%4],p[0],p[1]-.03,p[2],.045,.055,.045,0,0,0,8)
   for(const y of [.75,1.72])f.box('metal',steel,-.355,y,e*1.012,.03,.12,.02,.006);f.box('metal',0x5b626c,0,.36,e*1.1,.6,.03,.24,.01);for(const x of both)f.rod('metal',steel,[x*.26,.52,e*.95],[x*.26,.36,e*1.06],.012)
   f.box('chrome',0x1c7d8c,0,.92,e*1.0,4.1,.035,.03,.01);f.box('chrome',0xe0ad3c,0,.875,e*1.0,4.1,.016,.03,.006)
   // Twin axles under one long arch.
   f.tube('metal',0xa9b2bc,.03,[[-.78,.46,e*.99],[-.72,.74,e*1.0],[-.45,.84,e*1.01],[.45,.84,e*1.01],[.72,.74,e*1.0],[.78,.46,e*.99]],false,40);f.box('matte',ink,0,.6,e*.93,1.4,.42,.1,.05)
   for(const x of [-.37,.37]){const hub=new T.Group(),w=wheel(.31,.16,{kind:'cap',colour:0x1c7d8c,white:true,rim:.19}),t=new T.Group();w.rotation.y=e>0?-PI/2:PI/2;t.add(w);hub.position.set(x,.31,e*.93);hub.add(t);g.add(hub);wheels.push(t)}
   for(const x of both){f.box('glow',0xff8a22,x*2.02,.72,e*.82,.09,.05,.05,.012);f.drum('metal',steel,x*1.9,.27,e*.72,.028,.5);f.box('metal',steel,x*1.9,.03,e*.72,.16,.03,.16,.01)}
   for(const [x,y] of [[-.55,1.1],[.62,1.95],[-2.0,1.3],[1.96,1.72],[.75,.72]]){f.drum('matte',0x15171b,x,y,e*(abs(x)>1.8?.93:1.0),.016,.02,'z');f.ring('metal',0x6e7782,x,y,e*(abs(x)>1.8?.94:1.01),.024,.006)}
 }
 f.box('metal',0x59616c,0,.45,0,4.1,.12,1.5,.03);f.box('satin',0xd8dde2,-.9,2.35,0,.62,.13,.62,.05);f.box('satin',0xc4cbd2,.9,2.33,0,.9,.07,.5,.03);f.drum('metal',steel,.1,2.42,-.5,.05,.22);f.lathe('metal',steel,[[0,.09],[.05,.02]],.1,2.53,-.5,'y')
 f.rod('chrome',chrome,[1.6,2.3,.5],[1.66,2.95,.5],.006);for(let i=0;i<4;i++)f.rod('chrome',chrome,[1.5-i*.02,2.72+i*.05,.5],[1.82-i*.05,2.72+i*.05,.5],.004)
 // Tail lamps at one end. Drawbar, gas bottles, chain and jockey wheel at the other.
 for(const e of both){f.box('glow',0xff2a22,-2.3,.82,e*.62,.06,.2,.12,.02);f.box('glow',0xff8a22,-2.3,.68,e*.62,.06,.07,.12,.02);f.rod('metal',0x3d434c,[2.1,.44,e*.55],[2.86,.44,0],.035);f.drum('paint',e>0?0xd9502c:0x2f6fb0,2.38,.72,e*.16,.125,.42);f.ball('paint',e>0?0xd9502c:0x2f6fb0,2.38,.93,e*.16,.25,.14,.25);f.drum('chrome',0xc79a45,2.38,1.03,e*.16,.03,.08)}
 f.box('metal',0x3d434c,2.38,.48,0,.4,.04,.62,.01);f.box('metal',0x2d3239,2.9,.46,0,.2,.1,.1,.03);f.ball('chrome',chrome,3.0,.45,0,.09);f.drum('metal',steel,2.72,.45,.1,.022,.66);f.drum('matte',ink,2.72,.1,.1,.09,.05,'z');f.rod('satin',ink,[2.72,.78,.1],[2.72,.78,.24],.012)
 for(let i=0;i<9;i++)f.ring('chrome',0xaab2bd,2.86-i*.03,.4-.13*sin(i/8*PI),-.06-i*.012,.017,.005,i%2?'z':'x',10)
 f.done(body);card(body,plate('T1 NKR',true),-2.375,.62,0,.5,.11,{ry:-PI/2})
 card(body,print('sticker',256,128,c=>{c.fillStyle='#f3ead2';c.beginPath();c.roundRect(4,4,248,120,18);c.fill();words(c,'IF THIS VAN’S',128,34,26,'#1c7d8c',230);words(c,'A-ROCKIN’',128,68,38,'#c1301f',230);words(c,'GO AROUND',128,102,28,'#1c2b3a',230)}),-.62,1.12,1.0,.26,.13,{clear:true})
 shade(g,5.6,2.9);pool(g,0xffb45a,5.2,3.6).material.opacity=.3
 const tails=both.map(z=>flare(body,0xff2a22,.5,-2.4,.8,z*.62))
 return {g,body,wheels,tails}
}

export function pickup(){
 const g=new T.Group(),body=new T.Group(),f=forge(),wheels=[],green=0x35614a;g.add(body)
 const s={L:2.32,W:.88,r:.385,axles:[-1.38,1.42],sill:.36,colour:green,flare:.03,pinch:.05,arch:.45,roll:.1,waist:z=>1.0-.04*ease(z,1.5,2.3),top:z=>z>1?lerp(1.1,1.02,ease(z,1,2.3)):1.03}
 const {along}=bodywork(f,s)
 cabin(f,s,{y0:1.0,y1:1.62,w0:.79,w1:.63,back:[-.36,-.26],front:[1.1,.6],colour:green,trim:0,side:[[.05,.95]],crown:.05})
 f.box('matte',ink,0,1.03,.3,1.4,.02,1.2);seats(f,0x2c2620,[.3],.62)
 f.box('matte',0x1b1e22,0,1.045,-1.32,1.5,.02,1.78);for(const e of both){f.box('paint',green,e*.81,1.12,-1.3,.1,.2,1.9,.03);f.box('chrome',steel,e*.81,1.225,-1.3,.05,.02,1.86,.008);f.box('satin',black,e*.9,.36,.1,.12,.05,1.7,.02)
   f.tube('matte',ink,.004,[.45,.65,.85,.98].map(y=>[e*(along(y,-.36)+.002),y,-.36]));f.tube('matte',ink,.004,[.45,.65,.85,.98].map(y=>[e*(along(y,.98)+.002),y,.98]));f.box('chrome',chrome,e*(along(.9,-.2)+.015),.9,-.2,.02,.025,.14,.008)
   headlamp(f,body,e*.64,.84,2.31,.1);f.box('glow',0xff8a22,e*.64,.68,2.32,.17,.05,.03,.01);f.box('glow',0xff2a22,e*.79,.86,-2.32,.13,.28,.04,.015);f.box('satin',black,e*.98,1.18,.82,.06,.24,.17,.03);f.rod('satin',black,[e*.8,1.08,.86],[e*.96,1.16,.84],.012)}
 f.box('chrome',0xaab2bd,0,.84,2.32,.96,.26,.03,.02);for(let i=0;i<4;i++)f.box('matte',ink,0,.76+i*.052,2.338,.9,.026,.01);f.box('chrome',steel,0,.52,2.36,1.8,.17,.12,.04);f.box('chrome',steel,0,.5,-2.38,1.74,.15,.1,.04)
 f.tube('chrome',steel,.028,[[-.6,1.03,-.42],[-.6,1.7,-.46],[.6,1.7,-.46],[.6,1.03,-.42]],false,30);for(const x of [-.4,-.13,.13,.4])f.box('glow',0xfff0c4,x,1.75,-.42,.15,.09,.06,.03);f.box('metal',0x3d434c,0,.44,-2.5,.09,.07,.3,.02);f.ball('chrome',chrome,0,.52,-2.62,.075)
 f.drum('matte',0x23262b,-.3,1.22,-1.5,.36,.2,'y',.36,24);f.box('satin',0xb3402a,.42,1.18,-.85,.3,.3,.4,.04);f.done(body);card(body,plate('T2 OWT',true),0,.7,-2.335,.48,.105,{ry:PI});card(body,plate('T2 OWT',false),0,.52,2.425,.48,.105)
 for(const x of both)for(const z of s.axles){const hub=new T.Group(),w=wheel(s.r,.25,{kind:'spoke',colour:0xaab2bd,spokes:6,rim:.235}),turn=new T.Group();if(x<0)w.rotation.y=PI;turn.add(w);hub.add(turn);hub.position.set(x*.79,s.r,z);g.add(hub);wheels.push({turn,hub})}
 shade(g,2.5,5.3);for(const x of both){flare(body,0xffe3a4,.8,x*.64,.84,2.42);flare(body,0xff2a22,.7,x*.79,.86,-2.4)}pool(g,0xffdca0,3.2,5.5,0,4.9,'beam');pool(g,0xff2418,2.4,2,0,-3)
 return {g,body,wheels}
}

// Stripped-down electric dirt bike. The rider is added by job-people.js.
export function ebike(accent=0xff7a1c){
 const g=new T.Group(),lean=new T.Group(),f=forge(),wheels=[];g.add(lean)
 // Perimeter frame, battery box, motor, swingarm and shock.
 for(const e of both){f.tube('metal',accent,.02,[[e*.05,.86,.33],[e*.1,.74,.14],[e*.1,.6,-.08],[e*.08,.42,-.16]]);f.tube('metal',accent,.017,[[e*.05,.7,.37],[e*.1,.5,.2],[e*.09,.36,.02],[e*.08,.4,-.16]]);f.rod('metal',0xb9c0c9,[e*.085,.42,-.14],[e*.08,.33,-.57],.022,.016);f.rod('metal',0x767d88,[e*.07,.55,-.12],[e*.075,.36,-.46],.012)
   f.rod('metal',steel,[e*.1,.38,-.08],[e*.2,.37,-.1],.013);f.box('matte',ink,e*.23,.375,-.1,.1,.02,.075,.006);f.rod('metal',accent,[e*.06,.72,-.1],[e*.05,.84,-.56],.012)}
 f.box('satin',0x181a1f,0,.61,.1,.15,.29,.34,.035,-.25);f.box('metal',0x4b525d,0,.61,.1,.158,.2,.24,.02,-.25);for(let i=0;i<5;i++)f.box('matte',ink,0,.54+i*.036,.1,.164,.009,.2,0,-.25);f.box('glow',0x4dffb0,.084,.7,.05,.004,.014,.09,0,-.25)
 f.drum('metal',0x9aa3ae,0,.4,-.1,.1,.17,'x');f.drum('satin',ink,.0,.4,-.1,.075,.18,'x');for(let i=0;i<10;i++)f.box('metal',0x767d88,0,.4+.1*sin(i*PI/5),-.1+.1*cos(i*PI/5),.15,.012,.012,0,-i*PI/5)
 f.rod('chrome',0xc79a45,[0,.7,-.13],[0,.45,-.3],.022);for(let i=0;i<7;i++)f.ring('satin',0xd0352b,0,.68-i*.031,-.145-i*.021,.032,.006,'y',14)
 f.box('satin',0x1b1d22,0,.885,-.28,.17,.06,.66,.028,.06);f.box('satin',accent,0,.86,-.28,.175,.02,.6,.008,.06);f.box('paint',0x15171b,0,.87,-.7,.13,.02,.32,.008,.2);f.box('paint',0x15171b,0,.83,.13,.17,.12,.26,.04,-.14)
 f.lathe('metal',0x59606b,[[-.004,.085],[.004,.085],[.004,.06]],.075,.33,-.6,'x',26);f.tube('metal',0x2d3138,.006,[[.075,.41,-.57],[.075,.45,-.35],[.075,.48,-.1],[.075,.4,-.03],[.075,.33,-.1],[.075,.29,-.35],[.075,.25,-.6]],false,30);f.box('glow',0xff2430,0,.845,-.86,.11,.03,.02,.006)
 f.done(lean)
 const steer=new T.Group();steer.position.set(0,0,.36);lean.add(steer);const h=forge()
 for(const e of both){h.rod('chrome',0xe0b040,[e*.085,.56,.12],[e*.085,.93,-.01],.021);h.rod('chrome',0xc3cad2,[e*.085,.33,.21],[e*.085,.6,.115],.016);h.rod('satin',ink,[e*.2,1.035,-.06],[e*.35,1.045,-.1],.018);h.rod('metal',steel,[e*.22,1.03,-.02],[e*.33,1.03,-.045],.005);h.tube('satin',ink,.005,[[e*.2,1.02,-.05],[e*.12,.96,.1],[e*.07,.7,.1]])}
 h.tube('metal',0x23262b,.014,[[-.35,1.045,-.1],[-.12,1.02,-.03],[.12,1.02,-.03],[.35,1.045,-.1]]);for(const y of [.62,.92])h.box('metal',0x2d3138,0,y,y>.8?0:.11,.24,.03,.07,.01);h.box('paint',0x15171b,0,.7,.16,.13,.025,.5,.01,.18)
 h.box('paint',0x15171b,0,.88,.07,.2,.2,.05,.04,-.25);h.box('glow',0xfff6da,0,.9,.105,.13,.045,.02,.01,-.25);h.box('glow',0xff3a2a,0,.83,.112,.15,.014,.012,.004,-.25);h.box('satin',ink,0,1.07,-.02,.08,.05,.02,.01,-.6);h.done(steer)
 for(const [p,z] of [[steer,.215],[lean,-.6]]){const w=wheel(.33,.095,{kind:'wire',rim:.24,lip:0x2a2d33}),t=new T.Group();t.add(w);t.position.set(0,.33,z);p.add(t);wheels.push(t);const d=forge();d.lathe('metal',0xaab2bd,[[-.003,.1],[.003,.1],[.003,.055]],z>0?-.06:0,0,0,'x',26);d.done(t)}
 const lamp=flare(steer,0xfff0cf,.6,0,.9,.2),tail=flare(lean,0xff2430,.42,0,.845,-.92),beam=pool(g,0xffeccb,1.5,3.6,0,2.6,'beam');shade(g,.9,2)
 return {g,lean,steer,wheels,lamp,tail,beam}
}
