import {cable,condenser,scatter} from './dressing.js'
import {scan,brick} from './materials.js'
import {wearMap} from './surfaces.js'
import {lanternCourts} from './quarters.js'
import {fullLength,halfLength} from './bounds.js'
import * as T from 'three'
import {box,cyl,orb,group,batch,blockers,paint,pi,sign} from './world.js'
import {fragile,glazing,collectProps} from './breakables.js'
import {pot} from './ceramics.js'
import {at,fascia,gate,gold,ink,jade,lanterns,lit,laneLighting,panel,red,rod,roof,shops,streetFloor,streetPlate,windowPane,shopLighting} from './chinatown-art.js'

const sides=[-1,1],cream=0xe2ccac,slate=0x213153,wood=0x82361b
const bulb=lit(0xffdb89),lamp=lit(0xfff1c2),neon=lit(0xff3651),cyan=lit(0x67ede6)
const block=(x,z,w,d,h=16)=>blockers.push({x,z,w,d,h})
function sky(stage){
 stage.fog=new T.FogExp2(0x283247,.019)
 stage.background=new T.Color(0x202553)
 const moon=new T.DirectionalLight(0xffe3c7,1.48)
 moon.position.set(-6,10,4)
 stage.add(moon,new T.HemisphereLight(0xc1d3f2,0xd59f95,1.48))
 const dome=new T.Mesh(new T.SphereGeometry(123,24,14),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,
   uniforms:{festivalTime:stage.userData.timeOfDay,clouds:{value:wearMap()}},
   vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 v;
     uniform float festivalTime;
     uniform sampler2D clouds;
     void main(){
       vec3 c;
       if(festivalTime>1.5){
         float h=normalize(v).y;
         c=mix(vec3(.132,.106,.139),vec3(.018,.043,.098),smoothstep(.01,.38,h));
         c=mix(c,vec3(.008,.019,.084),smoothstep(.3,1.,h));
       }else{
         // The low evening sun looks down Gerrard Street, under the clouds.
         bool dusk=festivalTime>.5;
         vec3 dir=normalize(v-cameraPosition);
         vec3 sun=normalize(dusk?vec3(2.4,4.,-9.):vec3(-4.,10.,-6.));
         float facing=max(0.,dot(dir,sun));
         vec2 uv=dir.xz*vec2(.177,.28)/max(.11,dir.y+.08);
         float vapour=.65*texture2D(clouds,uv).r+.24*texture2D(clouds,uv*2.3).r+.11*texture2D(clouds,uv*6.1).r;
         float cover=smoothstep(.46,.71,vapour);
         vec3 horizon=dusk?vec3(1.,.398,.185):vec3(.84,.889,.97);
         vec3 zenith=dusk?vec3(.106,.107,.315):vec3(.115,.344,.654);
         c=mix(horizon,zenith,smoothstep(.025,.92,dir.y));
         vec3 cloud=dusk?mix(vec3(.47,.26,.375),vec3(1.,.56,.235),facing*facing):vec3(.91,.94,.97);
         c=mix(c,cloud,cover*.74);
         c+=(dusk?vec3(1.,.49,.106):vec3(1.,.888,.69))*
            ((dusk?.63:.28)*pow(facing,8.)+.94*pow(facing,170.))*(1.-.59*cover);
       }
       gl_FragColor=vec4(c,1.);
       #include <colorspace_fragment>
     }`
 }))
 stage.add(dome)
}
// Carved stone lions sit on plinths at the base of the main gate.
function guardian(root,s){
 const x=3.45*s,z=21.07,p=at(root,x,0,z,-s*.21)
 const stone=0xc1c0b7,dark=0x80858e
 block(x,z,1.01,1.08,1.92)
 box(p,0,.356,0,.914,.69,.821,dark)
 for(const h of [.085,.672])box(p,0,h,0,1.015,.139,.989,stone)
 box(p,0,.378,.422,.56,.263,.031,gold)
 orb(p,0,1.143,-.08,.727,.925,.83,stone)
 for(const k of sides){
   orb(p,.239*k,.979,-.2,.411,.491,.571,dark)
   orb(p,.202*k,1.082,.211,.234,.684,.244,stone)
   orb(p,.228*k,.818,.327,.291,.161,.373,stone)
 }
 for(let i=0;i<13;i++){
   const a=i*pi*2/13
   orb(p,.361*Math.sin(a),1.604+.339*Math.cos(a),.046,.232,.224,.237,dark)
 }
 orb(p,0,1.601,.182,.737,.69,.599,stone)
 for(const k of sides){
   orb(p,k*.155,1.672,.444,.101,.089,.08,ink)
   orb(p,k*.157,1.732,.436,.266,.095,.124,stone).rotation.z=k*.27
   orb(p,k*.113,1.545,.453,.248,.182,.22,stone)
 }
 orb(p,0,1.599,.543,.186,.096,.088,ink)
 orb(p,0,1.428,.436,.251,.064,.057,dark)
 orb(p,s*.274,.884,.443,.251,.258,.251,gold)
}
function menu(){
 return paint(480,720,(c,w,h)=>{
   c.fillStyle='#181828';c.fillRect(0,0,w,h)
   c.strokeStyle='#f0be68';c.lineWidth=8;c.strokeRect(9,9,w-18,h-18)
   c.fillStyle='#ffbe73';c.font='75px D';c.textAlign='center';c.fillText('CHEF’S MENU',240,112,396)
   for(const [i,name] of ['Prawn dumplings','Steamed buns','Crispy duck','Wonton soup','Egg tarts','Jasmine tea'].entries()){
     const y=207+i*83
     c.textAlign='left';c.font='40px B';c.fillStyle='#fff1d5';c.fillText(name,34,y,299)
     c.textAlign='right';c.fillStyle='#ff9079';c.fillText('£'+[7,5,15,9,4,3][i],438,y)
   }
 })
}
function windowDisplay(p,x,i,w,a,glow){
 const bakery=i===2||i===10
 box(p,x,1.934,-.985,(w-.56)/3,2.172,.065,glow)
 if(i===8||i===5){
   // A row of lacquered roast ducks in the front display.
   box(p,x,2.517,-.45,1.95,.044,.057,ink)
   for(const k of [-1,0,1]){
     const duck=at(p,x+k*.581,1.763,-.45,.33*k)
     cyl(duck,0,.546,0,.031,.419,.031,ink)
     orb(duck,0,.332,0,.155,.438,.171,wood).rotation.z=.272
     orb(duck,0,0,0,.412,.694,.383,0xaf3d0c)
     for(const s of sides){
       orb(duck,.173*s,.016,.084,.126,.41,.15,wood).rotation.z=s*.167
       orb(duck,.136*s,-.305,0,.127,.328,.13,0xb14313).rotation.z=s*.338
     }
   }
 }else if(a===0&&!bakery){
   box(p,x,1.78,-.551,1.34,1.893,.044,wood)
   panel(p,x,1.78,-.522,1.205,1.813,menu())
 }else for(let j=0;j<3;j++){
   box(p,x,.939+j*.557,-.606,(w-.45)/3,.056,.51,wood)
   for(let k=-2;k<=2;k++){
     const shade=[0xe99c48,0x9b1b18,0x1d6863,0xffc958][(i+j+k+2)%4]
     const q=at(p,x+k*.319,.977+j*.557,-.553)
     if(bakery){
       cyl(q,0,.022,0,.313,.043,.313,gold)
       orb(q,0,.109,0,.295,.189,.284,j%2?cream:0xeb9f4e)
     }else if(i%2){
       cyl(q,0,.168,0,.214,.31,.214,shade)
       cyl(q,0,.323,0,.246,.036,.246,cream)
       cyl(q,0,.384,0,.033,.123,.033,red).rotation.z=.281
     }else{
       box(q,0,.153,0,.233,.298,.23,shade)
       box(q,0,.157,.116,.106,.145,.012,cream)
     }
   }
 }
}
function stall(root,anchors){
 const p=at(root,0,0,0)
 const counter={x:0,z:0,w:4.18,d:2.42,h:1.42}
 blockers.push(counter)
 box(p,0,.65,0,4.1,1.3,2.32,red)
 box(p,0,1.36,0,4.2,.127,2.43,wood)
 box(p,0,.18,0,4.15,.28,2.37,ink)
 roof(p,3.26,5.3,3.41,.79)
 box(p,0,3.03,0,4.38,.51,2.68,jade)
 for(const s of sides){
   panel(p,0,3,1.36*s,4.34,.619,fascia(shops[11]),s<0?pi:0)
   panel(p,1.996*s,.83,0,1.67,.41,fascia(shops[10]),s*pi/2)
   pot(p,1.734*s,1.423,0,.586,false,s>0).userData.shelf=counter
   for(const k of sides){
     box(p,s*1.923,1.61,k, .176,3.22,.177,red)
     block(s*1.923,k,.178,.18,3.2)
     anchors.push([s*1.86,2.67,k*1.37,.72])
     for(let j=0;j<3;j++){
       cyl(p,1.19*s,1.49+.178*j,k*.62,.634,.168,.634,0xd39b53)
       cyl(p,1.19*s,1.56+.178*j,k*.62,.643,.03,.643,0x945829)
     }
     for(let i=0;i<7;i++)box(p,s*(i*.247+.157),.767,k*1.167,.067,.764,.044,gold)
   }
   for(let i=-2;i<=2;i++){
     box(p,i*.36,2.45,s*1.124,.334,.68,.035,red)
     pot(p,i*.36,1.423,.815*s,.406-.035*Math.abs(i),true,i%2!==0).userData.shelf=counter
   }
 }
}
function dining(root,x,z){
 const table=at(root,x,0,z)
 fragile(table,'table',[1.24,1.24,.82])
 cyl(table,0,.765,0,1.22,.118,1.22,wood)
 cyl(table,0,.705,0,1.19,.042,1.19,gold)
 cyl(table,0,.356,0,.178,.713,.178,ink)
 cyl(table,0,.052,0,.714,.097,.714,ink)
 for(const s of sides){
   fragile(cyl(table,.28*s,.935,.13,.122,.214,.122,cream),'cup',null,table)
   const chair=at(root,x,0,z+s*1.058,s>0?0:pi)
   fragile(chair,'chair',[.57,.58,1.03])
   box(chair,0,.472,0,.562,.099,.55,red)
   for(const k of sides){
     box(chair,.226*k,.526,.222,.066,1.052,.069,wood)
     box(chair,.226*k,.216,-.217,.066,.43,.069,wood)
   }
   box(chair,0,.923,.214,.552,.194,.074,wood)
 }
}
// The outside booths have a solid base. Each pane and seat is independent.
function planters(root,x,z,w=2.64,d=1.22){
 block(x,z,w,d,1.38)
 const p=at(root,x,0,z)
 box(p,0,.585,0,w,1.17,d,0x374252)
 box(p,0,.19,0,w+.025,.135,d+.025,ink)
 for(const y of [.99,1.17])box(p,0,y,0,w+.048,.051,d+.049,gold)
 box(p,0,1.213,0,w-.096,.055,d-.096,0x20322b)
 for(let i=0;i<21;i++){
   const a=(i%7-3)*w*.133,b=(Math.floor(i/7)-1)*d*.271
   box(p,a,1.288,b,.41,.31,.39,i%2?0x397445:0x2f5952,new T.IcosahedronGeometry(.56,0))
   for(const s of sides)box(p,a,1.39,b,.091,.33,.112,i%2?0x6b9035:0x509853).rotation.z=s*.66
 }
}
function phone(root,x,z){
 const p=at(root,x,0,z)
 block(x,z,.998,.998,2.68)
 box(p,0,1.177,0,1.06,2.35,1.06,ink)
 box(p,0,2.42,0,1.23,.318,1.23,red)
 orb(p,0,2.542,0,1.33,.44,1.33,red)
 for(let i=0;i<4;i++){
   const side=at(p,0,0,0,pi*i/2)
   sign(side,0,2.41,.626,.97,.219,'TELEPHONE','#ffeeb1','#141322')
   for(let j=0;j<=3;j++)box(side,(j-1.5)*.349,1.12,.537,.077,2.25,.092,red)
   for(let j=0;j<=8;j++)box(side,0,.22+j*.251,.543,1.128,.056,.082,red)
   glazing(side,0,1.239,.531,.99,1.961)
 }
}
function archLight(root,x,z){
 const p=at(root,x,0,z)
 block(x,z,.435,.435,4.55)
 cyl(p,0,1.93,0,.141,3.86,.141,ink)
 cyl(p,0,.386,0,.341,.772,.341,ink)
 for(const h of [.22,.81,3.56,3.83])cyl(p,0,h,0,.288,.085,.288,gold)
 box(p,0,4.23,0,.464,.715,.464,lamp)
 for(const k of sides)for(const s of sides)box(p,k*.226,4.23,s*.226,.052,.748,.052,ink)
 box(p,0,4.617,0,.625,.089,.625,ink)
 cyl(p,0,4.79,0,1,1,1,ink,new T.ConeGeometry(.427,.327,4)).rotation.y=pi*.25
}
export function chinatown(stage){
 sky(stage)
 const root=group(),anchors=[],steam=[]
 stage.add(root)
 const bricks=scan(brick),windowMaps=[windowPane(false),windowPane(true)]
 const brickwork=[0xffffff,0xccbbb7,0xffccb6,0x847888,0xe8b6b1].map(color=>new T.MeshLambertMaterial({map:bricks,color}))
 const plates=[streetPlate('GERRARD STREET','爵祿街'),streetPlate('WARDOUR STREET','華都街')]
 const signs=shops.map(info=>fascia(info)),projecting=shops.map(info=>fascia(info,true))
 function upper(p,w,i){
   const n=2+i%3,h=3*n
   const wall=new T.BoxGeometry(w,h,4.54)
   const uv=wall.attributes.uv
   for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*w*.48,uv.getY(j)*h*.48)
   box(p,0,4.33+h/2,-2.27,1,1,1,brickwork[i%5],wall)
   for(const y of [4.36,4.57,4.3+h,4.54+h])box(p,0,y,-2.127,w+.04,.134,4.94,cream)
   for(let j=0;j<n;j++)for(let k=-1;k<=1;k++){
     const x=k*1.92,y=6.03+3*j
     box(p,x,y,.045,1.37,2.148,.145,0xbfa68f)
     panel(p,x,y,.141,1.175,1.965,windowMaps[+(Math.sin(i*22+j*11+k*42)>.48)])
     box(p,x,y,.173,1.234,.063,.094,ink)
     box(p,x,y-1.12,.118,1.546,.137,.432,cream)
     for(const a of sides)box(p,x+a*.528,y-1.273,.096,.164,.19,.258,0xb89a82)
     box(p,x,y+1.113,.115,1.533,.164,.222,cream)
   }
   for(const k of sides){
     box(p,1.917*k,4.9+h,-1.85,.928,1.232,1.083,brickwork[0])
     for(const a of sides)cyl(p,1.917*k+a*.23,5.771+h,-1.85,.293,.59,.293,wood)
   }
   if(i%2)condenser(p,-w*.269,7.53,.13)
   for(let j=0;j<2;j++){
     cable(p,[[-w*.5,4.69,.23],[-w*.35,4.614,.29],[.112,4.61-j*.154,.27],[w*.38,4.637,.312],[w*.5,4.69,.23]],.019)
   }
   for(const a of sides){
     box(p,a*w*.447,5.043,.125,.245,.351,.192,0x454243)
     box(p,a*w*.447,5.056,.233,.103,.106,.024,gold)
   }
   cyl(p,w/2-.188,4.449+h/2,.121,.121,h,.121,ink)
 }
 function storefront(p,i,w,pass){
   const base=[0x801a26,0x103b39,0x5b322a,0x184a38,0x582337,0x8b2118,0x222646][i%7]
   const glow=[bulb,cyan,lamp,bulb,neon][i%5]
   box(p,0,3.74,.092,w,1.065,.44,base)
   panel(p,0,3.729,.327,w-.25,.949,signs[i])
   box(p,0,3.129,.377,w,.087,.92,glow)
   for(const s of sides){
     box(p,s*(w/2-.136),1.603,.005,.272,3.197,.393,base)
     for(const h of [.56,2.84])box(p,s*(w/2-.136),h,.032,.301,.095,.424,gold)
   }
   const q=at(p,w*.383,5.63,.917)
   box(q,0,0,0,.22,2.85,.926,base)
   for(const s of sides){
     panel(q,.113*s,0,0,.86,2.782,projecting[i],s*pi/2)
     box(q,0,1.424*s,-.18,.27,.072,1.398,glow)
   }
   for(const s of sides)anchors.push([p.position.x-Math.sign(p.position.x)*.921,3.084,p.position.z+2.46*s,.635])
   if(!pass){
     box(p,0,1.503,-1.085,w,3.08,.121,0x322232)
     box(p,0,.37,0,w,.74,.235,base)
     for(const a of [-1,0,1]){
       const x=a*(w-.42)/3
       windowDisplay(p,x,i,w,a,glow)
       glazing(p,x,1.906,.046,(w-.63)/3,2.291)
       for(const s of sides)box(p,x+s*(w-.42)/6,1.846,.081,.09,2.54,.137,base)
     }
     box(p,0,2.676,.109,w,.066,.114,base)
     box(p,0,3.019,.097,w,.135,.159,base)
   }
 }
 function restaurant(s){
   const p=at(root,s*7,0,0,-s*pi/2)
   box(p,0,3.68,-2.3,12,1.137,4.6,wood)
   for(const k of sides){
     for(let j=-2;j<=2;j++)box(p,5.731*k,1.568,-2.3+j*.928,.044,3.133,.046,gold)
     for(const h of [.29,1.079,2.645])box(p,5.708*k,h,-2.3,.074,.077,4.548,gold)
   }
   for(const k of sides){
     box(p,k*5.874,1.58,-2.3,.26,3.16,4.6,red)
     block(9.3*s,k*5.874,4.6,.26)
     panel(p,k*5.687,1.83,-2.3,2.82,.61,signs[s>0?10:6],-k*pi/2)
     dining(root,s*9.3,k*3)
     for(const x of [-4.9,0,4.9]){
       const d=x?2.18:3.5
       const z=k>0?0:-4.5
       box(p,x,.626,z,d,1.252,.241,jade)
       block(s*(7-z),x,.245,d,1.252)
       glazing(p,x,2.197,z,d-.075,1.845)
       for(const j of sides)box(p,x+j*(d/2-.034),2.207,z,.085,1.951,.103,gold)
     }
   }
   for(let j=-2;j<=2;j++){
     const q=at(p,2.07*j,0,-2.26)
     box(q,0,3.067,0,.125,.135,4.52,red)
     anchors.push([s*9.26,3.02,2.07*j,.59])
   }
 }
 for(const s of sides){
   let n=0
   for(const [start,end] of [[-40,-27],[-23,-10],[-6,6],[10,23],[27,40]]){
     const mid=(start+end)/2,w=(end-start)/2
     if(mid){
       block(s*9.3,mid,4.6,w*2)
       box(root,s*9.8,1.976,mid,3.62,3.96,w*2,brickwork[1])
       for(const k of sides){
         const q=at(root,s*9.25,0,mid+k*(w-.072))
         box(q,0,1.961,0,4.54,3.92,.146,ink)
         panel(q,0,2.47,k*.082,2.45,.799,plates[+(mid>0)],k<0?pi:0)
         box(q,0,3.15,k*.126,2.33,.071,.25,bulb)
         // Ribbed stall shutters, conduit and a perforated brass sill.
         const face=at(q,0,0,k*.087,k<0?pi:0)
         for(let j=-7;j<=7;j++)box(face,j*.265,1.001,0,.065,1.758,.042,slate)
         for(const y of [.107,1.956,3.684])box(face,0,y,.02,4.479,.093,.089,wood)
         for(const a of sides){
           cyl(face,a*1.835,2.819,.065,.072,1.619,.072,gold)
           for(let j=0;j<5;j++)box(face,a*(1.35+j*.112),.252,.053,.069,.166,.053,gold)
         }
       }
     }else restaurant(s)
     for(const k of sides){
       const i=(n+++(s<0?0:5))%shops.length
       const p=at(root,s*7,0,mid+k*w/2,-s*pi/2)
       upper(p,w,i)
       storefront(p,i,w,!mid)
     }
   }
   // Service lanes, loading bays, drainpipes and lit back doors.
   if(s<0)block(s*15.17,0,.39,fullLength)
   else for(const side of sides)block(15.17,32*side,.39,48)
   for(let i=-2;i<12;i++){
     const p=at(root,s*15,0,-36+i*8,-s*pi/2)
     upper(p,8,i+4)
     if(s>0&&(i===4||i===5))continue
     box(p,0,2.177,-.526,8,4.365,1.044,0x3a3947)
     box(p,0,1.35,.024,2.226,2.704,.111,i%2?red:jade)
     box(p,0,3.151,.23,2.082,.11,.297,i%2?bulb:cyan)
     for(let j=0;j<13;j++)box(p,0,j*.182+.15,.082,2.087,.043,.055,slate)
     for(const k of sides)cyl(p,k*3.631,2.17,.113,.166,4.345,.166,ink)
     if(i%3===0)planters(root,s*14.151,p.position.z,1.33,2.25)
     panel(p,-2.4,2.58,.051,1.27,.411,plates[0])
     box(p,2.38,2.85,.205,1.61,.89,.36,0x807c86)
     cyl(p,2.77,2.85,.416,.685,.122,.685,ink).rotation.x=pi/2
     for(let k=0;k<7;k++)box(p,1.951,2.546+k*.094,.397,.53,.049,.046,ink)
     for(let k=0;k<5;k++)box(p,2.77,2.85,.481,.66,.032,.032,0x656674).rotation.z=k*.628
     for(let k=0;k<3;k++)box(p,0,3.91+k*.143,.167,8,.062,.085,k===2?wood:ink)
     if(i%2){
       box(p,-2.245,1.108,.051,1.487,2.217,.108,0x173d49)
       box(p,-2.256,1.456,.117,.582,.596,.069,bulb)
       box(p,-2.743,1.039,.133,.234,.047,.096,gold)
     }
   }
   for(const z of [-31,-14,14,31])archLight(root,s*5.99,z)
   // Flank entrances without blocking the restaurant doors or cross streets.
   for(const k of sides){
     pot(root,s*6.24,0,k*1.04,1.58,false,s<0)
     pot(root,s*6.29,0,k*11.08,1.19,true,k<0)
     pot(root,s*6.33,0,k*28.03,1.44,false,k>0)
     pot(root,s*6.34,0,k*38.7,1.1,true,s*k>0)
     pot(root,s*6.56,0,k*46.86,1.65,false,s*k<0)
     pot(root,s*6.51,0,k*47.8,.89,true,s*k>=0)
   }
   planters(root,s*3.84,s*12.01)
   planters(root,s*3.74,-s*25.14)
   planters(root,s*4.56,-s*6.65,2.47,1.28)
   phone(root,s*5.67,s*25.1)
   dining(root,s*5.23,-s*16.86)
   dining(root,s*5.09,-s*31.95)
   dining(root,s*4.78,s*49.3)
   planters(root,s*4.89,-s*46,1.51,3.37)
   archLight(root,s*3.7,s*52.27)
   // Stagger the two approaches and interrupt the centre sight line.
   planters(root,s*1.19,-s*15.64,2.38,1.24)
   for(const z of [-8.12,8.12]){
     for(let i=0;i<4;i++)anchors.push([s*(8.18+i*1.72),4.49,z,.68])
     rod(root,[7*s,4.51,z],[15*s,4.51,z],.027,ink)
   }
 }
 gate(root,20,block)
 for(const s of sides)guardian(root,s)
 stall(root,anchors)
 for(const s of sides){
   steam.push([s*1.19,1.91,.62])
   const p=at(root,0,0,halfLength*s,s>0?pi:0)
   block(0,halfLength*s,30,.155)
   for(let j=-2;j<=2;j++){
     const q=at(p,j*6,0,0)
     upper(q,6,6+j)
     box(q,0,2,-.15,6,4.27,.275,ink)
     if(!j){
       sign(q,0,3.315,.189,5.74,1.12,s<0?'WEST END':'CHINATOWN','#841226','#ffcd67')
       panel(q,0,4.976,.16,2.67,.87,plates[+(s>0)])
       for(const k of sides)for(let i=0;i<24;i++)box(q,i*.248-2.84,3.315+k*.592,.258,.133,.132,.092,bulb)
     }else panel(q,0,3.38,.023,5.751,1,signs[5+j])
     for(const k of [-1,0,1]){
       box(q,k*1.771,1.251,.035,1.689,2.458,.097,red)
       box(q,k*1.771,1.451,.09,1.429,1.71,.045,0x433549)
       box(q,k*1.771,1.031,.154,1.458,.067,.052,gold)
     }
   }
 }
 for(const z of [-52,-47,-42,-37,-32,-27,-22,-17,-12,-7,-3,3,8,13,26,31,37,42,47,52]){
   const height=x=>(Math.abs(z)===42?6.94:5.63)+1.16*(x/7)**2+.34*Math.sin(z)
   for(let i=-5;i<=5;i++){
     const x=i*1.26
     anchors.push([x,height(x),z,Math.abs(i)%2?.69:.91])
     const x2=i===5?7:x+1.26
     rod(root,[x,height(x),z],[x2,height(x2),z],.03,ink)
   }
   rod(root,[-7,height(-7),z],[-6.3,height(-6.3),z],.03,ink)
 }
 scatter(root,false,true)
 lanternCourts(root,anchors)
 collectProps(stage,root)
 batch(root,true)
 laneLighting(root,stage.userData.timeOfDay)
 stage.userData.afterBake=()=>{
   shopLighting(stage)
   const sway=lanterns(stage,anchors)
   // Reflect static silhouettes, lettering and lamps in the damp paving.
   const reflection=group()
   stage.traverse(o=>{
     if(o.isMesh&&o.material.vertexColors&&o.material.map?.name!==brick&&!stage.userData.fine.includes(o)){
       const copy=o.clone()
       if(o.isInstancedMesh)copy.instanceMatrix=o.instanceMatrix
       reflection.add(copy)
     }
   })
   reflection.scale.y=-1;stage.add(reflection)
   streetFloor(stage,blockers)
   const puff=paint(128,128,c=>{
     const g=c.createRadialGradient(64,64,0,64,64,64)
     g.addColorStop(0,'#ffead6b6');g.addColorStop(1,'#f6d6cb00')
     c.fillStyle=g;c.fillRect(0,0,128,128)
   })
   const vapour=steam.flatMap(([x,y,z])=>Array.from({length:6},(_,i)=>{
     const sprite=new T.Sprite(new T.SpriteMaterial({map:puff,transparent:true,depthWrite:false}))
     stage.add(sprite)
     return t=>{
       const u=(t*.63+i/6)%1
       sprite.position.set(x+Math.sin(u*6+x+t)*u*.19,y+u*1.25,z+u*.18)
       sprite.scale.setScalar(.38+u*.75);sprite.material.opacity=.38*(1-u)
     }
   }))
   stage.userData.animate=t=>{sway(t);for(const update of vapour)update(t)}
 }
}
