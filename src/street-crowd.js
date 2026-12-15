// West End pedestrians. All models face -Z, with joints in metres in the
// same standing pose. One draw per outfit, one for everyone in the distance.
import * as T from 'three'
import {complexion} from './complexion.js'
import {handset} from './cycle-kit.js'
const {PI,cos,sin,abs,max,min}=Math,{lerp,smoothstep:smooth}=T.MathUtils
const sides=[-1,1],limit=224,hip=.95,knee=.518,ankle=.086,shoulder=1.456,elbow=1.134
const chest=0,waist=1,head=2,canopy=13,bones=14
const jacket=0,pants=1,skin=2,hair=3,shoe=4,bag=5
const ink=0x191c26,cream=0xede8de,brass=0xe5bd79
const coats=[0x285369,0xc27640,0x732440,0x206558,0xb3a396,0x25334a,0xa74b3a,0x363744,0x545477,0xc9beaa,0x6f7955,0x452652,0x538198,0xd7caba]
const jeans=[0x252636,0x414961,0x2b425d,0x201e26,0x4a4140,0x537496,0xac9a80,0x222633]
const leather=[0x301f1e,0x88513b,0x2e2733,0x222536,0x562733,0xb78456]
const faces=[
 [0xeeb18b,0x342525],[0x945138,0x1e1721],[0xe0a475,0x191621],[0xf0c2a1,0xa57043],
 [0x784332,0x19141a],[0xcc885e,0x292129],[0xe8b591,0x753c2d],[0xc1815b,0x443335]
]
// Reuse the cast's painted complexions in a small atlas. Eyes and lips
// are painted at the same landmarks so they survive downsampling together.
let faceAtlas
function portraits(){
 if(faceAtlas)return faceAtlas
 const canvas=document.createElement('canvas'),tile=document.createElement('canvas')
 canvas.width=canvas.height=1024;tile.width=tile.height=512
 const c=tile.getContext('2d',{willReadFrequently:true}),atlas=canvas.getContext('2d')
 for(let i=0;i<16;i++){
   const [skin,hair]=faces[i%8],soft=i>=8,beard=!soft&&[0,4,5].includes(i)
   const lip=soft?-78:-82,span=43
   complexion(c,{t:3,id:i%5,skin,hair,soft,lip,span,eye:0,low:0,wide:15,shadow:0x6c2f28,beard,moustache:beard,stubble:!soft})
   for(const s of sides){
     c.save();c.scale(s,1)
     c.fillStyle='#e8d9cb'
     c.beginPath();c.moveTo(span-20,-1);c.quadraticCurveTo(span,15,span+21,2)
     c.quadraticCurveTo(span,-11,span-20,-1);c.fill()
     for(const [x,y,r,col] of [[span,1,9,'#422723'],[span,1,6,'#18121a'],[span+s*3,4,2,'#fff8db']]){
       c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
     }
     c.strokeStyle='#341d1d';c.lineWidth=soft?4:3
     c.beginPath();c.moveTo(span-20,-1);c.quadraticCurveTo(span,15,span+23,2);c.stroke()
     c.restore()
   }
   c.fillStyle=soft?'#a33f49':'#914c42'
   c.beginPath();c.ellipse(0,lip,32,soft?10:8,0,0,2*PI);c.fill()
   c.strokeStyle='#481e21';c.lineWidth=2.6;c.beginPath();c.moveTo(-36,lip+2)
   c.quadraticCurveTo(0,lip-3,36,lip+2);c.stroke()
   atlas.drawImage(tile,256*(i%4),256*(i>>2),256,256)
 }
 faceAtlas=new T.CanvasTexture(canvas)
 faceAtlas.colorSpace=T.SRGBColorSpace
 return faceAtlas
}

// Cross sections define the cut of the fabric. The last two components
// of 'joint' blend neighbouring bone matrices through elbows and knees.
function tailor(){
 const xyz=[],rgb=[],uv=[],index=[],joint=[]
 const tint=new T.Color()
 function surface(n,rows,bone,dye,sample){
   for(let j=0;j<rows;j++)for(let k=0;k<n;k++){
     const a=2*PI*k/n,b=xyz.length/3,l=b-k+(k+1)%n
     const [x,y,z,light=1,col=dye,u=-1,v=0]=sample(a,j,sin(a),cos(a))
     xyz.push(x,y,z);uv.push(u,v)
     tint.set(col>10?col:0xffffff).multiplyScalar(light).toArray(rgb,rgb.length)
     const link=typeof bone==='number'?bone:bone(x,y,z,j)
     if(typeof link==='number')joint.push(link,link,0,col>10?-1:col)
     else joint.push(...link,col>10?-1:col)
     if(j)index.push(b-n,l-n,l,l,b,b-n)
   }
 }
 function form(bone,col,x,rings,steps=12,cloth=false){
   surface(steps,rings.length,bone,col,(a,j,h,d)=>{
     const [y,w,r,z=0,shade=1,paint=col]=rings[j]
     const fold=cloth?sin(5*a+y*69)*cos(2*a+y*28):0
     const scale=1+fold*.038
     return [x+h*w*scale,y+fold*.006,z+d*r*scale,shade*(1+fold*.15),paint]
   })
 }
 function oval(bone,col,x,y,z,w,h,d,steps=8,rows=5,tilt=0){
   surface(steps,rows,bone,col,(a,j,u,v)=>{
     const t=PI*(j/(rows-1)-.5),rx=w*u*cos(t),ry=h*sin(t)
     return [x+rx*cos(tilt)-ry*sin(tilt),y+ry*cos(tilt)+rx*sin(tilt),z+d*v*cos(t),1+.18*sin(t)]
   })
 }
 // Piping, straps, lapels and seams with their own relief.
 function trim(bone,col,w,h,...points){
   surface(6,points.length,bone,col,(a,j,u,v)=>{
     const [x,y,z]=points[j],p=points[max(0,j-1)],q=points[min(points.length-1,j+1)]
     const theta=Math.atan2(q[0]-p[0],q[1]-p[1])
     return [x+w*u*cos(theta),y-w*u*sin(theta),z+h*v]
   })
 }
 function finish(){
   const g=new T.BufferGeometry()
   for(const [name,array,size] of [['position',xyz,3],['color',rgb,3],['uv',uv,2],['joint',joint,4]])
     g.setAttribute(name,new T.Float32BufferAttribute(array,size))
   g.setIndex(index);g.computeVertexNormals()
   return g
 }
 return {surface,form,oval,trim,finish}
}

function features({surface,form,oval,trim},style){
 const woman=style%2===1,knotted=style===1||style===7,curly=style===2||style===5
 const jaw=woman?.87:1
 const rows=[[-155,1,1,55],[-148,46*jaw,53,42],[-126,81*jaw,85,21],
   [-104,91*jaw,99,12],[-84,98*jaw,106,8],[-63,104,110,5],[-53,107,112,4],
   [-40,110,115,2],[-24,111,117,1],[-8,110,118,-2],[4,109,118,-3],
   [19,108,119,-3],[43,108,120,-3],[74,107,121,-7],[119,77,94,-10],[143,45,57,-8],[149,0,0,-7]]
 const bump=(x,y)=>Math.exp(-(x*x+y*y))
 surface(32,rows.length,head,0xffffff,(a,j,u,v)=>{
   const [y,w,d,z]=rows[j]
   // Allocate more vertices around the nose than at the nape.
   const x=w*(v<0?Math.sign(u)*abs(u)**1.28:u),r=abs(x)
   let depth=z-d*Math.sign(v)*max(0,1-(x/(w||1))**2)**.44
   if(v<0){
     depth+=(woman?14:18)*bump(x/13,(y+22)/38)+21*bump(x/16,(y+42)/13)
       +6*bump((r-18)/8,(y+45)/9)+6*bump((r-62)/30,(y+25)/20)
       -7*bump((r-43)/29,y/13)+5*bump(x/28,(y+82)/18)+5*bump(x/32,(y+127)/17)
   }
   return [x*.00079,1.652+y*.00079,-.022-depth*.00081,1,0xffffff,.5+x/256,.5+(v>0?149:y)/320]
 })
 for(const s of sides){
   oval(head,skin,.087*s,1.631,-.023,.012,.026,.015)
   if(woman)oval(head,brass,.094*s,1.606,-.026,.006,.008,.006,6,4)
 }
 // A swept hairline curves past the ears, with a lower back and
 // longer sides on the bob. The crown follows the part towards the back.
 const bob=style===3
 surface(28,9,head,hair,(a,j,u,v)=>{
   const front=smooth(-v,.12,.64),wave=sin(a*12+j*.65)
   const start=lerp(bob?1.464:1.581+.026*abs(u),1.714+.008*sin(5*a),front)+.028*max(0,1-abs(v)*5)
   const t=max(0,(j-4)/4)*PI/2,size=(1+.025*wave)*(bob||curly?1.14:1)
   const radius=(j===0?.73:1)*size*cos(t)
   const y=j<4?lerp(start,1.703,max(0,(j-1)/3)):1.703+(curly?.108:.087)*sin(t)
   const taper=bob?1:.68+.32*smooth(y,1.573,1.651)
   const sweep=knotted?0:.014*sin(2*t)
   return [.096*taper*radius*u+sweep,y+.004*wave*radius,-.014+radius*v*.114*taper-sweep*.51,
     j===0?.42:.91+.19*wave+.31*sin(t)]
 })
 if(knotted){
   oval(head,hair,0,1.757,.081,.054,.052,.054,12,7)
   if(style===7)form(head,hair,0,[[1.448,0,0,.18],[1.495,.026,.028,.166],[1.599,.041,.044,.157],[1.72,.047,.04,.127],[1.763,.027,.024,.10]],10,true)
 }
 if(curly)for(let i=0;i<12;i++){
   const a=i*PI/6
   oval(head,hair,.084*sin(a),1.734+.015*cos(a*3),-.013+.1*cos(a),.029,.036,.03,7,4)
 }
 if(style===4){
   form(head,ink,0,[[1.686,.098,.116,-.016],[1.697,.107,.123,-.016],[1.774,.102,.116,-.01],[1.802,.07,.085,-.01],[1.814,0,0]],16)
   oval(head,ink,0,1.696,-.13,.093,.009,.081,12)
   trim(head,cream,.006,.004,[-.012,1.724,-.141],[.013,1.746,-.141])
 }
 if(style===6||style===3){
   for(const s of sides){
     oval(head,ink,s*.037,1.65,-.118,.032,.021,.011)
     trim(head,ink,.003,.004,[s*.059,1.658,-.12],[s*.093,1.654,-.038],[s*.092,1.653,0])
   }
   trim(head,brass,.003,.003,[-.012,1.654,-.133],[.012,1.654,-.133])
 }
}

function outfit(style,far=false){
 const g=tailor(),{surface,form,oval,trim}=g
 const woman=style%2===1,track=style===0,tailored=style===3||style===6
 const pack=style===2||style===7,worker=style===4,short=worker||style===5
 const w=woman?.181:.207,mid=woman?.143:.174,r=woman?.058:.069
 const hem=tailored?.737:style===5?1.059:.963,collar=style===5?ink:jacket
 const torso=(x,y)=>[waist,chest,smooth(y,1.0,1.33)]
 // The open hem follows each thigh separately. Ease into the waist to
 // keep the coat continuous as the wearer breaks into a run.
 const cloth=(x,y)=>tailored&&y<.95?[waist,x<0?5:10,smooth(abs(x),0,.058)*(1-smooth(y,.78,.958))]:torso(x,y)
 form(waist,pants,0,[[.846,.108,.068],[.89,.159,.114,.015],[.95,.165,.109,.01],[1.069,mid-.008,.104]],far?6:12)
 form(chest,skin,0,[[1.435,.088,.08],[1.514,.057,.067,0,.82],[1.59,.058,.071,-.012,.6]],far?6:12)
 if(far){
   form(torso,jacket,0,[[.927,.182,.124],[1.135,.163,.105],[1.424,.21,.128],[1.512,.09,.076]],8)
   oval(head,skin,0,1.651,-.02,.09,.12,.096,7,4)
   oval(head,hair,0,1.716,0,.107,.083,.111,7,4)
 }else{
   features(g,style)
   const stripe=track||worker?cream:jacket
   const bottom=tailored?[[.74,.216,.176,0,.68],[.76,.22,.177],[.809,.215,.168],[.872,.211,.164],[.949,.203,.159],[1.09,mid+.007,.123]]:
     [[hem-.012,mid+.029,.128,0,.59],[hem+.031,mid+.03,.129,0,.74],[hem+.052,mid+.034,.132]]
   form(cloth,jacket,0,[...bottom,[1.135,mid,.116],[1.206,mid+.009,.12,0,.83],
     [1.265,mid+.016,.126,-.003],[1.311,w-.009,.129,-.012],[1.318,w-.008,.131,-.012,1,stripe],
     [1.39,w,.128,-.01,1,stripe],[1.396,w,.126,-.009],[1.442,w+.006,.116],[1.481,w-.014,.099],
     [1.505,w-.063,.089],[1.515,.066,.072],[1.497,0,0]],16,true)
   form(chest,collar,0,[[1.464,.083,.082],[1.48,.094,.092,0,.75],[1.53,.084,.082,0,.98],
     [1.536,.062,.072,0,.61]],14)
   if(tailored){
     // Open jacket, lapels, cuffs and double breasted buttons.
     form(torso,cream,0,[[1.103,.005,.005,-.122],[1.265,.046,.018,-.127],
       [1.338,.061,.015,-.138],[1.412,.075,.02,-.114],[1.483,.072,.02,-.077]],10)
     for(const s of sides){
       trim(torso,jacket,.024,.017,[0,1.087,-.122],[s*.065,1.308,-.145],[s*.108,1.39,-.122],
          [s*.082,1.396,-.128],[s*.114,1.428,-.107],[s*.07,1.495,-.08])
       trim(waist,jacket,.011,.013,[s*.079,.952,-.124],[s*.167,.988,-.076])
       for(const y of [1.05,.976])oval(waist,brass,s*.037,y,-.135,.009,.009,.005,6,4)
     }
   }else if(style!==5){
     trim(torso,ink,.007,.006,[0,hem,-.133],[0,1.049,-.131],[0,1.156,-.12],[0,1.251,-.13],
       [0,1.335,-.147],[0,1.39,-.141],[0,1.455,-.111],[0,1.497,-.088],[0,1.531,-.085])
     trim(chest,brass,.004,.003,[0,1.445,-.12],[0,1.478,-.103])
     for(const s of sides)trim(waist,jacket,.009,.008,[s*.081,1.036,-.117],[s*.136,1.126,-.075])
   }
   if(worker){
     for(const y of [1.114,1.176])form(torso,cream,0,[[y,.19,.129],[y+.028,.191,.131]],14)
   }
   if(style===8){
     // Long apron, pocket, brass fasteners and cream name badge.
     form(torso,0x14363c,0,[[.813,.213,.144],[.983,.206,.151],[1.05,.196,.143],[1.21,.176,.143],[1.387,.158,.149]],16)
     for(const s of sides){
       trim(chest,0x14363c,.019,.01,[s*.11,1.372,-.108],[s*.115,1.467,-.086],[s*.108,1.503,.038])
       oval(chest,brass,s*.103,1.371,-.118,.006,.006,.005,6,4)
     }
     trim(chest,cream,.013,.005,[-.09,1.32,-.135],[-.028,1.32,-.153])
     trim(waist,0x2e5859,.007,.008,[-.112,1.022,-.123],[0,1.012,-.151],[.112,1.022,-.123])
   }
   if(style===1||style===2||style===7){
     oval(chest,jacket,0,1.463,.084,.151,.089,.104,14,7)
     for(const s of sides)trim(chest,cream,.0035,.0035,[s*.043,1.345,-.149],[s*.053,1.392,-.145],[s*.06,1.481,-.076])
   }
   if(pack){
     for(const s of sides)trim(chest,bag,.021,.012,[s*.172,1.219,.01],[s*.149,1.261,-.08],
       [s*.114,1.375,-.123],[s*.123,1.49,-.077],[s*.124,1.496,.079],[s*.135,1.405,.149])
     form(chest,bag,0,[[1.017,0,0,.161],[1.028,.145,.091,.166],[1.078,.164,.108,.173],
       [1.327,.16,.092,.164],[1.403,.134,.079,.151],[1.432,.071,.037,.142],[1.433,0,0,.146]])
     form(chest,bag,0,[[1.075,.026,.02,.257],[1.102,.133,.052,.248],[1.217,.121,.047,.244],
       [1.239,.1,.034,.231,0.65],[1.248,.038,.026,.226]])
     trim(chest,brass,.014,.004,[-.024,1.325,.261],[.024,1.325,.261])
   }
   if(style===1||style===5){
     trim(torso,bag,.013,.008,[-.133,1.059,-.141],[-.179,1.06,-.037],[-.149,1.064,.082],[-.072,1.18,.121],[.026,1.34,.129],[.088,1.426,.105],[.105,1.452,.096],[.117,1.486,.05],[.105,1.485,-.065],
       [.068,1.393,-.14],[.029,1.33,-.155],[-.068,1.179,-.118],[-.139,1.093,-.095],[-.133,1.059,-.141])
     form(waist,bag,-.106,[[.893,.075,.043,-.137],[.913,.115,.054,-.135],[1.031,.119,.057,-.135],
       [1.076,.117,.055,-.136],[1.083,.093,.04,-.129],[1.075,0,0,-.13]])
     trim(waist,brass,.005,.006,[-.205,1.033,-.17],[-.11,1.023,-.193],[-.009,1.033,-.171])
     oval(waist,brass,-.108,1.024,-.195,.012,.013,.006)
   }
 }
 for(const s of sides){
   const arm=s<0?3:8,leg=arm+2,ax=s*w,lx=s*.087
   const sleeve=(x,y)=>[arm,arm+1,1-smooth(y,elbow-.081,elbow+.083)]
   const denim=(x,y)=>[leg,leg+1,1-smooth(y,knee-.084,knee+.084)]
   if(far){
     form(sleeve,jacket,ax,[[.838,.042,.042],[elbow,.055,.059],[1.405,.073,.077],[1.495,.052,.055]],6)
     oval(arm+1,skin,ax,.776,0,.044,.082,.048,5,3)
     form(denim,pants,lx,[[.116,.054,.058],[.41,.064,.066],[knee,.068,.071],[.933,.092,.102]],6)
     form(leg+2,shoe,lx,[[.004,.058,.132,-.059,1,cream],[.053,.066,.144,-.05],[.121,.046,.079,0]],6)
     continue
   }
   const fabric=worker?ink:jacket
   const armRings=short?[[1.224,r,.067],[1.235,r+.006,.071]]:[
     [.855,.042,.045,0,.63],[.872,.049,.052,0,.72],[.912,.048,.053,0,.87],
     [.928,r,.063],[.972,r*.9,.065],[1.047,r*.98,.066],[1.089,r,.063,0,.85],
     [elbow,r*.95,.067],[1.186,r,.066],[1.222,r,.071]]
   form(sleeve,fabric,ax,[...armRings,[1.303,r*1.07,.078],[1.313,r*1.08,.079,0,1,track?cream:fabric],
     [1.385,r*1.14,.083,0,1,track?cream:fabric],[1.396,r*1.15,.084],
     [1.419,r*1.11,.082],[1.452,r*.98,.076],[1.47,r*.71,.058],[1.481,0,0]],10,true)
   if(short)form(sleeve,skin,ax,[[.836,.028,.034],[.884,.03,.035],[1.03,.047,.05],
     [1.088,.047,.049],[elbow,.042,.044],[1.217,.051,.052],[1.25,.053,.056]],10)
   form(arm+1,skin,ax,[[.71,.009,.019,-.021],[.727,.022,.033,-.012],[.769,.026,.042],
     [.799,.024,.046],[.836,.022,.034],[.866,.026,.031]],9)
   oval(arm+1,skin,ax-s*.015,.794,-.04,.013,.036,.015)
   if(s===1)form(arm+1,ink,ax,[[.839,.033,.037],[.854,.033,.038]],9)
   const fit=woman?.91:1
   form(denim,pants,lx,[[.11,.052,.054,0,.51],[.124,.062,.064],[.155,.065,.067],
     [.179,.058,.061,0,.71],[.203,.064,.067],[.232,.057,.062],[.326,.064*fit,.077,.009],
     [.396,.066*fit,.079,.008],[.439,.062*fit,.073,0,.84],[.48,.066*fit,.073],
     [.501,.071*fit,.075,-.004,.81],[knee,.066*fit,.074,-.006],[.547,.069*fit,.074,-.005],
     [.581,.072*fit,.079],[.704,.085*fit,.092],[.812,.092,.102,.006],[.91,.087,.096,.005,.77],
     [.962,.075,.079,.008,.67],[1.005,0,0]],10,true)
   // Trainers with a raised toe, heel counter, rubber sole and laces.
   const foot=leg+2
   form(foot,ink,lx,[[.097,.05,.052],[.16,.048,.049]],8)
   const outline=[[.003,.05,.135,-.057,.51],[.011,.059,.144,-.057],[.037,.062,.146,-.057],
     [.045,.064,.144,-.057],[.076,.065,.139,-.054],[.093,.059,.11,-.031],
     [.132,.053,.077,.002],[.14,.045,.061,0,.68],[.135,0,0]]
   surface(14,outline.length,foot,shoe,(a,j,u,v)=>{
     const [y,w,d,z=0,shade=1]=outline[j]
     return [lx+Math.sign(u)*abs(u)**.74*w,y+.018*max(0,-v)**7,z+d*v,shade,j<3?cream:shoe]
   })
   trim(foot,jacket,.009,.005,[lx+s*.064,.056,-.085],[lx+s*.067,.067,-.051],[lx+s*.061,.086,-.011])
   for(let i=0;i<3;i++)trim(foot,cream,.003,.005,[lx-.032,.092+i*.011,-.138+i*.019],[lx,.101+i*.012,-.138+i*.019],[lx+.032,.092+i*.011,-.138+i*.019])
 }
 return g.finish()
}

function umbrella(){
 const {surface,form,finish}=tailor()
 surface(36,5,canopy,jacket,(a,j,u,v)=>{
   const r=[.47,.42,.29,.16,0][j],seam=.5+.5*cos(12*a)
   return [.09+u*r,1.903+.202*(1-(r/.47)**2)+.023*seam,.015+v*r,.78+.52*seam]
 })
 form(canopy,ink,.09,[[2.1,.012,.012,.015],[2.16,.006,.006,.015]],6)
 surface(6,2,canopy,0xb7c1c6,(a,j,u,v)=>[.09+.115*(1-j)+u*.007,.997+1.123*j,.015-.303*(1-j)+v*.007])
 return finish()
}

// All instances use one texture containing a row of transforms and colour
// swatches per visible person. The two levels of detail share the same rig.
const width=4*bones+6
function fabric(data){
 const mat=new T.MeshPhongMaterial({map:portraits(),vertexColors:true,shininess:14,specular:0x15171e,side:T.DoubleSide})
 mat.addEventListener('dispose',()=>data.dispose())
 mat.onBeforeCompile=shader=>{
   shader.uniforms.crowd={value:data}
   shader.vertexShader=`
     uniform highp sampler2D crowd;
     attribute float actor;
     attribute vec4 joint;
     vec4 fetchRow(int column){return texelFetch(crowd,ivec2(column,int(actor)),0);}
     mat4 bonePose(float bone){
       int j=int(bone)*4;
       return mat4(fetchRow(j),fetchRow(j+1),fetchRow(j+2),fetchRow(j+3));
     }
   `+shader.vertexShader
     .replace('#include <color_vertex>',`
       #include <color_vertex>
       if(joint.w>=0.)vColor.rgb*=fetchRow(${4*bones}+int(joint.w)).rgb;
       if(uv.x>=0.){
         float face=fetchRow(${4*bones+skin}).a;
         vMapUv=(uv+vec2(mod(face,4.),3.-floor(face*.25)))*.25;
       }`)
     .replace('#include <beginnormal_vertex>',`
       #include <beginnormal_vertex>
       mat4 pose=bonePose(joint.x);
       if(joint.z>0.)pose+=(bonePose(joint.y)-pose)*joint.z;
       objectNormal=mat3(pose)*normal;`)
     .replace('#include <begin_vertex>','vec3 transformed=(pose*vec4(position,1.)).xyz;')
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
     if(vMapUv.x>=0.)diffuseColor*=texture2D(map,vMapUv);`)
 }
 return mat
}

// Choose an outfit and face independently. This hash stays stable if the
// simulation reorders its active blocks or a walker crosses the LOD boundary.
function wardrobe(id,staff){
 let seed=Math.imul(id+4019,0x45d9f3b)
 seed^=seed>>>16
 const pick=n=>((seed=Math.imul(seed,1664525)+1013904223>>>0)*n/4294967296)|0
 const style=staff?8:pick(8),face=pick(8),[tone,cut]=faces[face]
 const colours=[style===4?0xff7726:coats[pick(coats.length)],jeans[pick(jeans.length)],tone,cut,
   [0x202838,0xe5e4df,0xf8f6ec,0x452c27][pick(4)],leather[pick(leather.length)]]
 const paints=new Float32Array(24)
 if(staff)colours[0]=0xe8dec4
 colours.forEach((value,i)=>new T.Color(value).toArray(paints,i*4))
 paints[skin*4+3]=face+8*(style%2)
 return {style,paints,umbrella:pick(10)<4,phase:pick(1000)/1000,wide:.947+pick(13)*.01}
}

// Solve the two links from a planted ankle target. The stance interval
// moves backwards at the exact travel speed. At a run there is a flight
// interval between contacts, and the heel folds up behind the runner.
function rig(table){
 const m=Array.from({length:bones},()=>new T.Matrix4())
 const base=new T.Matrix4(),v=new T.Vector3(),e=new T.Euler()
 function pivot(i,parent,x,y,z,pitch,yaw=0,roll=0){
   const b=m[i]
   b.makeRotationFromEuler(e.set(pitch,yaw,roll,'YXZ'))
   v.set(-x,-y,-z).applyMatrix4(b)
   b.setPosition(v.x+x,v.y+y,v.z+z).premultiply(parent)
 }
 const feet=[{},{}],gaits=new WeakMap()
 return (p,time,index,look,wet,focusX,focusZ)=>{
   const {id,stride=0,down=-1,height=1.79}=p
   const speed=down>=0?p.fallSpeed??p.pace??0:p.speed||0
   let cycle=gaits.get(p)
   if(!cycle||stride<cycle.stride||time-cycle.time>.3){
     cycle={phase:look.phase,stride,speed,time,yaw:p.yaw,bank:0,hold:+wet,reading:p.phone?1:0}
     gaits.set(p,cycle)
   }
   const dt=max(0,time-cycle.time),ease=1-Math.exp(-16*dt)
   const yaw=p.yaw-cycle.yaw
   cycle.bank=lerp(cycle.bank,T.MathUtils.clamp(Math.atan2(sin(yaw),cos(yaw))/max(dt,.01),-5,5),ease)
   cycle.yaw=p.yaw;cycle.time=time
   cycle.speed=lerp(cycle.speed,speed,ease)
   cycle.hold=lerp(cycle.hold,+wet,ease)
   const read=cycle.reading=lerp(cycle.reading,p.phone?1:0,ease)
   const bank=cycle.bank,individual=look.phase-.5
   const walk=smooth(cycle.speed,.03,.79),run=smooth(cycle.speed,1.83,3.93)
   const length=1.4+individual*.18+1.14*run,stance=.553-.259*run
   cycle.phase=(cycle.phase+(stride-cycle.stride)*1.79/(height*length))%1
   cycle.stride=stride
   const phase=cycle.phase,a=phase*PI*2,swing=cos(a+.24)*walk,lean=sin(a-.5)*walk
   const side=id%2?1:-1,beat=time+id
   const breathe=sin(beat*(2.5+individual*.47)),idle=1-walk
   // Stagger the initial recoil and the later look over the shoulder.
   const age=p.alarmAge||0
   const startle=p.flee?smooth(age,0,.12)*(1-smooth(age,.15,.55)):0
   const check=p.flee?smooth(age,.46,.87)*(1-smooth(age,1,1.52)):0
   const peek=(p.lookSide||side)*check
   const browse=p.browse||0,glance=browse*sin(beat*1.19)
   const staff=!!p.staff
   const dx=focusX-p.x,dz=focusZ-p.z
   const greet=staff?1-smooth(Math.hypot(dx,dz),2.6,6):0
   const attention=staff?greet*T.MathUtils.clamp((dx*cos(p.yaw)+dz*sin(p.yaw))*.43,-.88,.88):0
   const gesture=(browse||greet)*smooth(sin(beat*1.65),-.64,.69)
   // A linear stance and cubic swing meet at equal ankle velocities. Do
   // not lift a stationary shopper's heel just because of their phase.
   const sway=.023*lean+.022*idle*sin(.93*beat)-.013*bank*walk
   let pelvis=.939-(.052+.021*cos(2*a-1.25))*walk-.052*run
     -.012*run*cos(2*a-1.72)-.089*startle+.004*breathe*idle
   for(let k=0;k<2;k++){
     const f=feet[k],u=(phase+.5*k)%1,t=max(0,(u-stance)/(1-stance))
     f.z=length*(u-.455*stance-t*t*(3-2*t))*walk+sides[k]*.066*idle
     f.pitch=walk*(.184*(1-smooth(min(u,1-u),0,.09))-(.46+.56*run)*smooth(u,stance*.59,stance+.075)*(1-smooth(t,.21,.83)))
     const contact=max(.083*cos(f.pitch)+.084*sin(f.pitch),.066*cos(f.pitch)-.19*sin(f.pitch))
     f.y=max(ankle,contact)+(.068+.245*run)*sin(t*PI)*(1.28-.7*t)*walk
     pelvis=min(pelvis,f.y+Math.sqrt(max(.01,.86**2-f.z*f.z)))
   }
   // Buckle at the knees, turn the shoulders and catch the ground in
   // sequence. The incoming stride carries through the first reaction.
   const t=down/(1+.22*individual),dir=p.fallDirection??(id%3?-1:1),bias=p.fallSide||side
   const fold=smooth(t,.02,.38)*(1-smooth(t,.38,.78))
   const drop=smooth(t,.09,.62),fall=smooth(t,.21,.72),rest=smooth(t,.53,.89)
   const recoil=smooth(t,0,.09)*(1-smooth(t,.09,.32))
   const impact=smooth(t,.58,.705)*(1-smooth(t,.705,.84))
   const roll=dir*(fall*PI*.5+.099*recoil-.052*impact)
   const shift=bias*(.14+.08*individual)*drop+sway*(1-drop)
   const carry=dir*(.21+.06*min(speed,4))*drop
   const centre=lerp(pelvis,.137,drop)+.023*impact
   base.makeRotationX(roll)
   base.setPosition(shift,centre-hip*cos(roll),carry-hip*sin(roll))
   pivot(waist,base,0,hip,0,0,-.087*swing*(1-fall),-.035*lean*(1-fall))
   const pitch=-(.028+.226*run+.18*startle+.049*gesture+.008*breathe)*(1-drop)-.21*fold+.11*dir*recoil
   const twist=(.122*swing+.026*sin(beat*2)+.17*glance-.036*bank+.27*peek-.16*attention)*(1-fall)+.21*bias*fold
   pivot(chest,base,0,hip,0,pitch,twist,(.039*lean-.039*bank+.026*idle*breathe)*(1-drop)-.23*bias*fold)
   const nod=.027*sin(2*a)*walk+.055*gesture-.21*startle+.013*breathe-.41*read
   pivot(head,m[chest],0,1.526,0,-pitch*.74+nod*(1-drop)-.26*recoil-.15*impact,
     lerp(.12*sin(time*1.33+id)-.08*swing+.43*glance-.67*attention+.79*peek-.05*bank-.31*read,
       bias*(dir<0?.99:.53),fall),(-.028*lean-.079*glance+.023*bank)*(1-drop))
   for(let k=0;k<2;k++){
     const s=sides[k],arm=3+5*k,leg=arm+2,ax=s*(look.style%2?.181:.207),x=s*.087
     const hold=s===1?cycle.hold:0
     const wave=s*swing,speak=s===side?gesture:0
     const pump=wave*(.313+individual*.086+.446*run)
     const reach=staff?.23+.22*greet+.15*gesture:0
     const scroll=s===1?read:0
     const raise=lerp(lerp(-.137-.273*run+pump+.31*speak+.4*startle+reach,-.081,hold),.45+.021*swing,scroll)
     const bend=lerp(lerp(.317+.136*wave+1.01*run+1.09*speak+.62*startle+reach,1.55,hold),1.61+.046*breathe,scroll)
     const brace=s===bias?1:.53
     pivot(arm,m[chest],ax,shoulder,0,lerp(raise,dir*.093,drop)+(dir<0?.79:.36)*fold*brace+.32*recoil,
       -s*(.23*run+.18*startle)*(1-drop),
       s*lerp(.105+.077*run+.37*startle+.106*speak+.026*idle*breathe,.37+.38*brace,drop)+s*.49*fold)
     pivot(arm+1,m[arm],ax,elbow,0,lerp(bend,.14+.073*brace,drop)+.48*fold,
       0,lerp(-s*.11,s*(.26+.29*brace),fall))
     if(wet&&s===1){
       v.set(ax,.79,-.007).applyMatrix4(m[arm+1])
       m[canopy].makeTranslation(v.x-.205,v.y-1.104,v.z+.256)
     }
     const f=feet[k],dy=pelvis-f.y,half=Math.acos(min(1,Math.hypot(f.z,dy)/.864))
     const bendEnd=(s===bias?.19:.046)*(dir===1?1:.54)
     const thigh=lerp(Math.atan2(-f.z,dy)+half,bendEnd,drop)+(.85+brace*.26)*fold
     const shin=lerp(-2*half,-2*bendEnd,drop)-(1.71+brace*.32)*fold
     pivot(leg,base,x,hip,0,thigh,0,lerp(s*.016-sway*1.04,s*(.087+.19*brace),drop))
     pivot(leg+1,m[leg],x,knee,0,shin)
     pivot(leg+2,m[leg+1],x,ankle,0,lerp(f.pitch-thigh-shin,-.19*dir,rest),-s*(.082+(dir<0?.98:.42)*fall))
   }
   if(down>=0){
     // Keep the lowest loaded joint on the pavement as contact moves from
     // the feet to the knees, forearms and torso, including fast falls.
     let floor=centre-.126
     function support(bone,x,y,z,r){
       floor=min(floor,v.set(x,y,z).applyMatrix4(m[bone]).y-r)
     }
     support(head,0,1.655,-.021,.114)
     support(chest,0,1.34,-.01,.135)
     for(const s of sides){
       const leg=s<0?5:10,x=s*.087,ax=s*(look.style%2?.181:.207)
       support(leg,x,knee,0,.068)
       support(leg+2,x,ankle,-.143,.066)
       support(leg+2,x,ankle,.027,.069)
       support(leg-2,ax,elbow,0,.061)
       support(leg-1,ax,.754,0,.046)
     }
     for(const bone of m)bone.elements[13]-=min(0,floor)
   }
   const offset=index*width*4
   for(let i=0;i<bones;i++)m[i].toArray(table,offset+i*16)
   table.set(look.paints,offset+bones*16)
   return m
 }
}

function shadows(scene){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64
 const c=canvas.getContext('2d'),gradient=c.createRadialGradient(32,32,0,32,32,32)
 gradient.addColorStop(0,'#fff');gradient.addColorStop(.48,'#ffffff68');gradient.addColorStop(1,'#fff0')
 c.fillStyle=gradient;c.fillRect(0,0,64,64)
 const mesh=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-PI/2),new T.MeshBasicMaterial({
   map:new T.CanvasTexture(canvas),depthWrite:false,transparent:true,color:0x101324,opacity:.55
 }),limit*3)
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.count=0;scene.add(mesh)
 return mesh
}

export function pedestrians(scene){
 const rows=new Float32Array(limit*width*4)
 const data=new T.DataTexture(rows,width,limit,T.RGBAFormat,T.FloatType)
 const animate=rig(rows),mat=fabric(data),batches=[],looks=new Map()
 function batch(geometry){
   const actor=new T.InstancedBufferAttribute(new Float32Array(limit),1).setUsage(T.DynamicDrawUsage)
   geometry.setAttribute('actor',actor)
   const mesh=new T.InstancedMesh(geometry,mat,limit)
   mesh.count=0;mesh.frustumCulled=false
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   scene.add(mesh);batches.push(mesh)
   return mesh
 }
 const near=Array.from({length:9},(_,i)=>batch(outfit(i))),far=batch(outfit(0,true))
 const umbrellas=batch(umbrella()),shade=shadows(scene)
 const phones=[],phoneOffset=new T.Matrix4().makeRotationX(-2.52)
 const frustum=new T.Frustum(),bound=new T.Sphere(new T.Vector3(),1.54)
 const transform=new T.Matrix4(),shadow=new T.Matrix4(),point=new T.Vector3(),scale=new T.Vector3()
 function add(mesh,index){
   mesh.geometry.attributes.actor.setX(mesh.count,index)
   mesh.setMatrixAt(mesh.count++,transform)
 }
 return (time,playerX,playerZ,camera,people=[],rain=false,staff=[])=>{
   for(const b of batches)b.count=0
   shade.count=0
   if(camera){
     camera.updateMatrixWorld()
     frustum.setFromProjectionMatrix(transform.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   }
   let i=0,held=0
   for(let j=-staff.length;j<people.length;j++){
     const p=j<0?staff[j+staff.length]:people[j]
     const {id,x,y,z,yaw,down=-1}=p
     const d2=(x-(camera?.position.x??playerX))**2+(z-(camera?.position.z??playerZ))**2
     if(d2>115**2)continue
     bound.center.set(x,y+.94,z)
     if(camera&&!frustum.intersectsSphere(bound))continue
     if(!looks.has(id))looks.set(id,wardrobe(id,p.staff))
     const look=looks.get(id),size=(p.height||1.79)/1.79,close=d2<27**2
     const wet=rain&&!p.phone&&!p.staff&&look.umbrella&&p.canopy!==false&&p.flee<=0&&down<0
     scale.set(size*look.wide,size,size)
     transform.makeRotationY(-yaw).scale(scale).setPosition(x,y,z)
     add(close?near[look.style]:far,i)
     if(wet)add(umbrellas,i)
     const joints=animate(p,time,i,look,wet,playerX,playerZ)
     if(close&&p.phone&&down<0){
       if(!phones[held]){
         const device=phones[0]?.clone()||handset()
         device.name='street-phone';device.matrixAutoUpdate=false
         scene.add(device);phones.push(device)
       }
       const device=phones[held++]
       // Attach the handset to the same forearm matrix the GPU uses.
       phoneOffset.setPosition((look.style%2?.181:.207)-.017,.745,-.052)
       device.matrix.copy(transform).multiply(joints[9]).multiply(phoneOffset)
       device.matrixWorldNeedsUpdate=true;device.visible=true
     }
     const fall=smooth(down,.13,.71)
     scale.set(1.02+fall*.3,1,1.28+fall*1.57)
     point.set(0,hip,0).applyMatrix4(joints[waist]).applyMatrix4(transform)
     shadow.makeRotationY(-yaw).scale(scale).setPosition(lerp(x,point.x,fall),y+.012,lerp(z,point.z,fall))
     shade.setMatrixAt(shade.count++,shadow)
     if(close&&down<0)for(const foot of [7,12]){
       point.set(foot===7?-.087:.087,0,-.053).applyMatrix4(joints[foot]).applyMatrix4(transform)
       scale.set(.259,1,.504).multiplyScalar(1-smooth(point.y-y,.007,.227))
       shadow.makeRotationY(-yaw).scale(scale).setPosition(point.x,y+.013,point.z)
       shade.setMatrixAt(shade.count++,shadow)
     }
     if(++i===limit)break
   }
   while(held<phones.length)phones[held++].visible=false
   for(const b of batches)if(b.count){
     b.instanceMatrix.needsUpdate=true
     b.geometry.attributes.actor.needsUpdate=true
   }
   shade.instanceMatrix.needsUpdate=true;data.needsUpdate=true
 }
}
