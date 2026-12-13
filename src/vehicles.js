// Vehicles face local +Z. Put the glazing just outside the collision shell
// so panels can shatter independently while the chassis remains cover.
import * as T from 'three'
import {box,cyl,round,paint,sign,group,pi} from './world.js'
import {glazing} from './breakables.js'

const sides=[-1,1]
const rubber=0x131921,trim=0x303d4b,steel=0x8596a1,alloy=0xcbd2d1,white=0xf9faf5,red=0xdd1721,claret=0x801225,yellow=0xffbe32
const lamp=color=>new T.MeshBasicMaterial({color})
const amber=lamp(0xffa330),led=lamp(0xfaf9da),tail=lamp(0xfc352e),blue=lamp(0x1370f5),ice=lamp(0x96dbff)
const graphics=new Map()
// The stage packer places these printed panels in the shared sign atlas.
function panel(p,x,y,z,w,h,yaw,key,draw){
 if(!graphics.has(key)){
   const tex=paint(768,Math.round(768*h/w),draw)
   graphics.set(key,new T.MeshBasicMaterial({map:tex}))
 }
 const face=new T.Mesh(new T.PlaneGeometry(w,h),graphics.get(key))
 face.position.set(x,y,z);face.rotation.y=yaw;p.add(face)
 return face
}
function label(c,text,x,y,w,h,colour,align='center'){
 c.textAlign=align;c.textBaseline='middle';c.fillStyle=colour
 c.font=h+'px D';c.fillText(text,x,y,w)
}
const tyre=new T.CylinderGeometry(.5,.5,1,24)
function wheels(p,width,z,r,coach){
 for(const j of sides){
   // A black recess behind each tyre cuts through the coloured side panels.
   for(const [d,t,x,c] of [[2.28,.052,.02,rubber],[2,.265,-.07,0x22262b],[1.33,.045,.065,0x0d1218],[1.21,.038,.082,alloy],[.955,.03,.11,trim],[.48,.034,.126,steel]]){
     box(p,j*(width+x),r,z,r*d,t,r*d,c,tyre).rotation.z=pi/2
   }
   for(let i=0;i<8;i++){
     const a=i*pi/4
     box(p,j*(width+.128),r*(1+.349*Math.sin(a)),z+.349*r*Math.cos(a),.02,r*(coach?.098:.22),r*.39,alloy).rotation.x=-a
     cyl(p,j*(width+.144),r*(1+.16*Math.sin(a)),z+.16*r*Math.cos(a),r*.058,.022,r*.058,rubber).rotation.z=pi/2
   }
 }
}

function destination(p,y,z,w,route,place,via){
 panel(p,0,y,z,w,.48,z>0?0:pi,place,(c,W,H)=>{
   c.fillStyle='#101719';c.fillRect(0,0,W,H)
   label(c,place,25,H*.39,W*.69,H*.67,'#ffcf66','left')
   label(c,via,26,H*.8,W*.66,H*.26,'#f7aa31','left')
   label(c,route,W-24,H*.54,W*.225,H*.94,'#ffdd77','right')
   c.fillStyle='#1006008c'
   for(let x=0;x<W;x+=5)c.fillRect(x,0,1,W)
   for(let y=0;y<H;y+=5)c.fillRect(0,y,W,1)
 })
}

function busAd(p,j,x,w,square){
 const tint=square?'#d6af54':'#55d0bb'
 panel(p,x,2.535,0,w,.455,j*pi/2,square?'WC2':'SW9',(c,W,H)=>{
   c.fillStyle=square?'#152137':'#162f39';c.fillRect(0,0,W,H)
   for(let i=0;i<11;i++){
     c.fillStyle=i%2?tint:'#ec6045'
     c.beginPath();c.arc(i*15,H/2,24-i*1.4,0,2*pi);c.fill()
   }
   label(c,square?'THE WEST END  /  AFTER DARK':'BRIXTON  /  LIVE AT THE RITZY',W*.515,H*.56,W*.56,H*.85,'#fff4d3')
   c.fillStyle=tint;c.fillRect(W*.835,0,W*.165,H)
   label(c,square?'WC2':'SW9',W*.917,H*.56,96,H*.89,'#112236')
 })
}

export function doubleDecker(root,x,z,s,square=false){
 const p=group();root.add(p);p.position.set(x,0,z);p.rotation.y=s>0?0:pi
 const W=square?1.37:1.34,D=square?4.68:4.1,bay=(2*D-.34)/7
 const route=square?'24':'159',place=square?'Trafalgar Sq':'Brixton'
 const via=square?'VIA CHARING CROSS':'VIA KENNINGTON'
 const registration=(square?'LX24 ':'LC25 ')+(x>0?'E':'H')+(s>0?'XM':'VA')
 round(p,0,.696,0,2*W,.76,2*D,red,.18)
 round(p,0,2.53,0,2*W,.546,2*D,red,.16)
 round(p,0,4.173,0,2*W,.41,2*D,red,.18)
 box(p,0,.346,0,2*W-.12,.151,2*D-.11,rubber)
 box(p,0,4.368,0,1.94,.056,D*1.52,0x9f2933)
 for(const j of sides){
   box(p,j*(W-.078),4.323,0,.048,.066,2*D-.25,claret)
   box(p,j*(W+.006),2.792,0,.035,.044,2*D-.21,claret)
   box(p,j*(W+.006),2.271,0,.032,.033,2*D-.25,white)
   busAd(p,j,j*(W+.019),D*1.64,square)
   for(const side of sides){
     box(p,j*(W-.052),2.531,side*(D-.063),.104,3.127,.116,red)
     box(p,j*(W-.132),2.531,side*(D-.054),.073,3.04,.12,rubber)
     box(p,j*(W+.019),.558,side*(D-.28),.024,.051,.148,amber)
     box(p,j*(W+.021),4.092,side*(D-.29),.017,.05,.144,amber)
   }
   for(const [deck,y] of [[0,1.665],[1,3.39]]){
     // Recess the seat rows, yellow rails and ceiling strips behind the
     // glass. The dark central bulkhead prevents sightlines through cover.
     if(j>0)box(p,0,y,0,.128,1.265,2*D-1.33,0x152132)
     box(p,j*.76,y+.532,0,.097,.048,2*D-.46,0xffe9c7)
     box(p,j*(W-.088),y-.59,0,.171,.092,2*D-.08,rubber)
     box(p,j*(W-.088),y+.566,0,.171,.094,2*D-.08,rubber)
     for(let i=-3;i<=3;i++){
       const u=bay*i,door=!deck&&j===1&&(i===0||i===3)
       box(p,j*(W-.038),y,u-.5*bay,.112,1.176,.068,rubber)
       if(door){
         box(p,j*(W+.013),1.255,u,.046,1.93,bay-.032,rubber)
         for(const k of sides){
           const centre=u+k*bay*.231
           glazing(p,j*(W+.056),1.259,centre,bay*.406,1.742,j*pi/2)
           box(p,j*(W+.041),1.03,centre,.021,.043,bay*.389,yellow)
         }
         box(p,j*(W+.054),.323,u,.101,.054,bay,alloy)
         sign(p,j*(W+.068),1.741,u,.43,.094,i?'ENTRANCE':'EXIT ONLY','#faf3dc','#0b2034',j*pi/2)
         continue
       }
       glazing(p,j*(W+.022),y,u,bay-.051,1.076,j*pi/2)
       if(i%2===0)box(p,j*(W+.036),y+.291,u,.024,.033,bay-.041,rubber)
       box(p,j*(W-.097),y-.19,u,.033,.046,bay,0xc3924c)
       box(p,j*.573,y,u-.38*bay,.034,1.077,.034,yellow)
       if(i===3&&!deck)continue
       box(p,j*.845,y-.334,u-.17,.64,.445,.122,0x2d4975).rotation.x=-.16
       box(p,j*.845,y-.128,u-.195,.635,.05,.115,0x5c79a3)
       box(p,j*.845,y-.469,u+.052,.64,.112,.39,0x182941)
     }
     box(p,0,y,j*(D-.039),.064,1.2,.072,rubber)
     for(const k of sides)glazing(p,k*(W-.136)*.5,y,j*(D+.021),W-.172,1.092,j>0?0:pi)
     for(const dy of [-.564,.569])box(p,0,y+dy,j*(D-.039),2*W-.196,.085,.089,rubber)
     box(p,0,y,j*(D-.723),2.25,1.22,.065,0x192339)
     box(p,0,y-.375,j*(D-.294),2.36,.061,.046,steel)
   }
   destination(p,2.53,j*(D+.027),2*W-.19,route,place,via)
   for(const k of sides){
     const h=k*(W-.396)
     round(p,h,.77,j*(D+.004),.492,.195,.067,trim,.028)
     for(let i=-1;i<=1;i++){
       const u=h+k*i*.138
       cyl(p,u,.766,j*(D+.049),.123,.036,.123,alloy).rotation.x=pi/2
       cyl(p,u,.766,j*(D+.071),.092,.02,.092,i===1?amber:j>0?led:tail).rotation.x=pi/2
     }
     box(p,k*(W-.251),4.082,j*(D-.008),.142,.061,.042,j>0?led:tail)
   }
   box(p,0,.492,j*D,2.31,.109,.062,claret)
   box(p,0,.538,j*(D+.03),.632,.164,.062,rubber)
   sign(p,0,.54,j*(D+.065),.579,.118,registration,j>0?'#fff9df':'#ffd132','#151f29',j>0?0:pi)
   const grille=j>0?4:7
   for(let i=0;i<grille;i++)box(p,0,.69+i*.046,j*(D+.014),1.215,.026,.033,0x380f1a)
   // Service doors, reflectors, hinge lines, fleet markings.
   for(let i=-3;i<=2;i++)if(j<0||i!==-1)box(p,j*(W+.006),.722,(i+.5)*bay,.014,.572,.013,claret)
   for(let i=0;i<6;i++)box(p,j*(W+.011),.625+i*.054,-3*bay,.024,.019,.76*bay,0x500f20)
   cyl(p,j*(W+.022),.787,-bay,.351,.018,.351,white).rotation.z=pi/2
   cyl(p,j*(W+.034),.787,-bay,.211,.018,.211,red).rotation.z=pi/2
   sign(p,j*(W+.048),.787,-bay,.418,.097,'LONDON','#142d55','#fefdef',j*pi/2)
   sign(p,j*(W+.035),.751,1.068*bay,.56,.147,'LT  '+route,'#ac1017','#fff2e1',j*pi/2)
   box(p,j*.631,1.285,D+.067,.911,.033,.018,rubber).rotation.z=-.193
   box(p,j*.631+.176,1.193,D+.056,.029,.337,.019,rubber).rotation.z=-.831
   box(p,j*W,2.191,D-.179,.426,.062,.059,rubber)
   round(p,j*(W+.189),2.018,D-.175,.15,.382,.137,trim,.038)
   box(p,j*(W+.189),2.018,D-.248,.121,.302,.019,steel)
 }
 // Driver's position, fare reader and yellow handrails.
 box(p,0,1.243,D-.352,2.27,.34,.37,trim)
 for(const i of [-1,1])box(p,i*.274,1.664,D-.338,.046,1.21,.046,yellow)
 box(p,.467,1.491,D-.319,.224,.256,.145,0x1b4893)
 cyl(p,.467,1.485,D-.237,.135,.04,.135,yellow).rotation.x=pi/2
 for(const j of sides)wheels(p,W,j*bay*2,.508,true)
 return p
}

function rearStripes(c,W,H){
 c.fillStyle='#e6ed43';c.fillRect(0,0,W,H)
 c.fillStyle='#ea3323'
 for(const j of sides)for(let i=-3;i<=7;i++){
   c.beginPath();c.moveTo(W/2,i*96);c.lineTo(W/2+j*W/2,i*96-285)
   c.lineTo(W/2+j*W/2,i*96-237);c.lineTo(W/2,i*96+48);c.fill()
 }
}

export function patrolCar(root,x,z){
 const p=group();root.add(p);p.position.set(x,0,z)
 const plate=z>0?'BX24 LNF':'BX24 LNK'
 round(p,0,.674,0,1.95,.799,4.405,white,.198)
 box(p,0,.327,0,1.78,.144,3.55,rubber)
 round(p,0,1.594,-.13,1.702,.154,2.566,white,.075)
 // Dark footwell, partition, front seats, rear bench and dashboard.
 box(p,0,1.276,-.225,1.69,.499,.043,0x152335)
 box(p,0,1.132,.943,1.632,.149,.435,trim)
 box(p,0,1.179,-1.111,1.631,.27,.273,trim)
 for(const j of sides){
   for(const u of [.057,-.964]){
     box(p,j*.43,1.171,u,.621,.342,.165,trim).rotation.x=-.184
     round(p,j*.43,1.386,u-.036,.288,.165,.145,rubber,.048)
   }
   // Window seals, raked pillars, split breakable passenger windows.
   box(p,j*.834,1.294,-.13,.089,.497,.143,rubber)
   for(const k of sides){
     const u=-.13+k*.668
     glazing(p,j*.891,1.283,u,1.217,.455,j*pi/2)
     box(p,j*.865,1.29,-.13+k*1.293,.085,.545,.138,white).rotation.x=-k*.302
     box(p,j*.977,.967,u,.037,.032,.204,steel)
     box(p,j*.983,.944,u,.02,.025,.194,trim)
     box(p,j*.985,.811,u+.148,.019,.028,.061,white)
   }
   box(p,j*.858,1.507,-.13,.058,.053,2.532,rubber)
   box(p,j*.877,1.054,-.13,.066,.057,2.74,rubber)
   box(p,j*.958,.362,0,.053,.113,3.616,rubber)
   for(let i=-3;i<=3;i++)for(let row=0;row<2;row++)
     box(p,j*.977,.574+row*.256,i*.554,.025,.254,.551,(i+row)%2?0xebfa28:0x185cbd)
   for(const u of [-.191,.893,-1.037])box(p,j*.996,.71,u,.012,.656,.011,trim)
   sign(p,j*1.008,.79,.37,.961,.247,'POLICE','#113e86','white',j*pi/2)
   sign(p,j*1.006,.497,.37,.863,.099,'METROPOLITAN','#f8faef','#142e58',j*pi/2)
   box(p,j*.93,1.124,.91,.215,.039,.089,rubber)
   round(p,j*1.061,1.175,.921,.205,.129,.194,white,.043)
   box(p,j*1.07,1.177,.829,.162,.091,.022,steel)
   box(p,j*1.124,1.162,.994,.067,.033,.064,amber)
   // Windscreen and hatch sit beyond the narrower upper collision box.
   const end=j*1.47-.13
   const pane=glazing(p,0,1.284,end,1.647,.507,j>0?0:pi)
   pane.rotation.x=-j*.326
   box(p,0,1.044,end+j*.091,1.633,.053,.049,rubber)
   box(p,0,1.528,end-j*.076,1.623,.048,.106,trim)
   box(p,j*.401,1.112,1.418,.689,.024,.022,rubber).rotation.z=-.14
   box(p,j*.41,1.085,1.808,.032,.026,.077,trim)
   box(p,j*.558,1.687,0,.105,.105,.266,trim)
   box(p,j*.41,1.739,0,.812,.052,.339,rubber)
   box(p,j*.437,1.821,0,.764,.125,.297,blue)
   for(let i=0;i<7;i++){
     box(p,j*(.123+i*.105),1.818,0,.071,.063,.309,i%2?ice:blue)
   }
   box(p,j*.436,1.889,0,.802,.023,.315,alloy)
   box(p,j*.673,1.655,-.713,.021,.075,1.137,rubber)
   // Bumpers, inset number plates and smoked lenses.
   box(p,0,.411,j*2.187,1.732,.161,.105,rubber)
   box(p,0,.484,j*2.249,.606,.145,.037,trim)
   sign(p,0,.485,j*2.271,.551,.115,plate,j>0?'#fffef6':'#ffce23','#111c29',j>0?0:pi)
   for(const k of sides){
     const dx=k*.679
     round(p,dx,.851,j*2.194,.457,.173,.085,trim,.036)
     box(p,dx,.901,j*2.241,.381,.027,.028,j>0?led:tail)
     box(p,dx+k*.145,.83,j*2.239,.068,.059,.021,amber)
     for(const offset of [-.088,.046]){
       const u=dx+k*offset
       cyl(p,u,.828,j*2.243,.091,.033,.091,alloy).rotation.x=pi/2
       cyl(p,u,.828,j*2.264,.069,.02,.069,j>0?led:tail).rotation.x=pi/2
     }
     box(p,dx,.491,j*2.247,.248,.088,.041,j>0?trim:tail)
     if(j===1)box(p,dx,.491,2.273,.142,.033,.019,blue)
   }
 }
 panel(p,0,.795,-2.215,1.591,.431,pi,'patrol',rearStripes)
 sign(p,0,.779,-2.224,.806,.204,'POLICE','#173779','white',pi)
 box(p,0,.773,2.202,.881,.298,.044,rubber)
 for(let i=-2;i<=2;i++)box(p,0,.767+i*.06,2.228,.843,.019,.017,steel)
 for(const j of sides)box(p,j*.306,.751,2.243,.123,.046,.031,blue)
 cyl(p,0,.791,2.247,.117,.029,.117,alloy).rotation.x=pi/2
 const bonnet=sign(p,0,1.077,1.771,1.174,.31,'POLICE','#184691','#ffffff')
 bonnet.rotation.x=-pi/2
 box(p,0,1.804,0,.129,.069,.273,trim)
 cyl(p,0,1.809,-.997,.019,.322,.019,rubber).rotation.x=-.358
 for(const j of sides)wheels(p,.959,j*1.365,.382,false)
 return p
}
