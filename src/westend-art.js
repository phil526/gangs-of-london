import * as T from 'three'

// Art direction for the night streets. Every facade, shop, marquee and
// projecting sign gets its own inset UV rectangle in one shared atlas.
const stone=['#586078','#574450','#655a5a','#4e5968','#3b4051','#525164']
const trim=['#9198a7','#b08f7f','#b4a38f','#868b98','#767c8c','#848093']
const stores=[
 ['GROVE & FINCH','#17384b','FINE TAILORS'],['THE CROWN','#4e1822','PUBLIC HOUSE'],
 ['PICCADILLY','#103542','LONDON • W1'],['SAFFRON','#82283c','KITCHEN & BAR'],
 ['ROYAL ARCADE','#211939','LUXURY GOODS'],['WEST END','#83361a','NEWS & GIFTS'],
 ['NOCTURNE','#240e36','LATE NIGHT JAZZ'],['SOHO SOCIAL','#49224f','LIVE MUSIC'],
 ['RECORDS','#0f4953','VINYL • SOUL • FUNK'],['NEON ROOM','#732439','COCKTAIL BAR'],
 ['NIGHT BUS','#11385e','CAFÉ • OPEN 24H'],['CLUB ZERO','#321975','AFTER HOURS'],
 ['GOLDEN LION','#991c28','DIM SUM'],['JADE GARDEN','#12514b','RESTAURANT'],
 ['RED LANTERN','#881332','TEA HOUSE'],['WOK STAR','#5a1823','OPEN LATE'],
 ['BLOOM','#272154','FLOWER MARKET'],['POLAR','#0a3951','GALLERY'],
 ['COVENT HOUSE','#6a2731','LONDON • WC2'],['LA PIAZZA','#08393a','TRATTORIA'],
 ['MONARCH','#292232','BOX OFFICE'],['STAGE DOOR','#593826','TICKETS'],
 ['RITZ & RYE','#47222a','COFFEE ROASTERS'],['BOSSMAN’S','#105144','OFF LICENCE']
]
const blades=[
 ['HOTEL','#bc1929'],['JAZZ','#8a1b52'],['CLUB','#7137a4'],['SOHO','#006273'],
 ['TEA','#a73b14'],['RECORDS','#09488a'],['DIM SUM','#971223'],['KARAOKE','#9f2c5d'],
 ['CASINO','#9c192f'],['PALACE','#174591'],['BOX OFFICE','#7d2028'],['CINEMA','#155863']
]
const shows=[
 ['NIGHTFALL','THE MUSICAL','#642f92','#ff56b7'],
 ['MIDNIGHT','LIVE IN SOHO','#143387','#26f8ff'],
 ['ROYAL','BALLET','#902433','#ffb063'],
 ['WEST END','ON STAGE','#07265a','#5ce4ed']
]
export function westEndAtlas(){
 let seed=716
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const canvas=document.createElement('canvas')
 const W=canvas.width=3072,H=canvas.height=2048,c=canvas.getContext('2d')
 const uv={},rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const grad=(x,y,w,h,a,b,side=false)=>{
   const g=c.createLinearGradient(x,y,side?x+w:x,side?y:y+h)
   g.addColorStop(0,a);g.addColorStop(1,b);rect(x,y,w,h,g)
 }
 function text(str,x,y,size,color,max,font='D'){
   c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
   c.font=size+'px '+font+', sans-serif';c.fillText(str,x,y,max)
 }
 function tile(name,x,y,w,h,draw){
   c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
   draw()
   c.restore()
   uv[name]=[(x+1.25)/W,1-(y+h-1.25)/H,(x+w-1.25)/W,1-(y+1.25)/H]
 }
 function bulb(x,y,r,col){
   c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 function glow(x,y,r,col){
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,g)
 }
 // Masonry with lintels, draped sash windows, reflected lights and railings.
 for(let style=0;style<6;style++)for(let k=0;k<4;k++)tile('bay'+style+k,style*512+k%2*256,(k>>1)*256,256,256,()=>{
   const col=trim[style],wall=stone[style],bright=k<2
   rect(0,0,256,256,wall)
   const brick=style===1||style===4,bh=brick?8:22,bw=brick?23:66
   for(let y=0;y<256;y+=bh)for(let x=-(y/bh%2)*bw*.5;x<256;x+=bw){
     rect(x,y,bw-1,bh-1,random()>.5?'#100a201c':'#ebcea810')
     rect(x,y,bw,1,'#18102542')
   }
   grad(0,0,256,60,'#100d1fbb','#070e1f00')
   if(style!==4)for(let x of [-10,246]){
     rect(x-4,0,28,256,'#1c182755');rect(x,0,20,256,col)
     grad(x,0,20,256,'#13182744','#17132799',true)
     for(let y=11;y<256;y+=30)rect(x,y,20,2,'#10152677')
   }
   const curved=style===0||style===2||style===3
   if(curved){
     c.beginPath();c.arc(128,93,77,Math.PI,0);c.lineTo(205,211);c.lineTo(51,211);c.closePath()
     c.fillStyle=col;c.fill()
     for(let i=0;i<12;i++){
       const a=Math.PI*i/11
       c.beginPath();c.moveTo(128+60*Math.cos(a),93-60*Math.sin(a));c.lineTo(128+77*Math.cos(a),93-77*Math.sin(a));c.strokeStyle='#120e204d';c.lineWidth=2;c.stroke()
     }
     rect(118,11,20,23,col)
   }else{
     rect(52,38,152,177,col)
     rect(42,22,172,18,col);rect(47,40,162,9,'#090d2577')
   }
   c.save();c.beginPath()
   if(curved)c.arc(128,93,61,Math.PI,0)
   else{c.moveTo(67,52);c.lineTo(189,52)}
   c.lineTo(189,205);c.lineTo(67,205);c.closePath();c.clip()
   const cool=(style===3||style===4)&&!k
   grad(65,31,126,180,bright?cool?'#e6fcff':k?'#ffc881':'#fff3bc':'#192238',bright?cool?'#22519a':k?'#63302a':'#a7623c':'#101224')
   if(bright){
     rect(77,74,112,3,'#fff5d256')
     for(let x of [65,166])grad(x,34,25,180,'#4c253094','#faad570f',true)
     for(let x=68;x<190;x+=9)rect(x,37,3,166,'#39112224')
     rect(128,70,2,32,'#523535')
     bulb(129,107,10,'#fffada');glow(129,107,41,'#fffcb788')
     rect(89,175,74,35,'#1914236f');rect(98,158,18,23,'#301b2e66')
   }else{
     grad(63,38,130,82,'#44709140','#0e192d11')
     for(let i=0;i<7;i++)rect(70+random()*105,75+random()*120,6,5,'#8accea47')
   }
   rect(123,22,9,187,'#212335');rect(67,90,124,7,'#202331');rect(67,142,124,5,'#202331')
   rect(67,36,6,180,'#242232');rect(183,36,6,180,'#242232')
   c.restore()
   rect(43,205,170,12,col);rect(39,205,178,3,'#eadfcc99');rect(45,217,166,6,'#1310249c')
   if(style%2===0){
     for(let x=43;x<215;x+=13)rect(x,166,4,46,'#151425')
     for(let y of [166,174,207])rect(39,y,178,4,'#121421')
   }
   grad(0,224,256,32,'#1c172600','#171c284a')
   rect(0,248,256,8,col)
   if(bright)glow(128,121,135,cool?'#4599fb24':'#ff944428')
 })
 // Shop windows have a second layer of display stock, ceiling lights, blinds
 // and reflected light behind the mullions, all baked into the same draw.
 stores.forEach(([name,bg,small],i)=>tile('store'+i,i%6*512,512+Math.floor(i/6)*256,512,256,()=>{
   const glowCol=['#ffc87c','#ff9994','#87eef1','#ffb869','#e7c3ff','#ffe5a1'][i%6]
   rect(0,0,512,256,bg);rect(13,82,486,158,'#0e1121')
   for(let bay=0;bay<3;bay++){
     const x=bay===0?20:bay===1?211:312,w=bay===1?90:180
     grad(x,86,w,147,glowCol,'#351f36')
     rect(x,94,w,135,'#160b1e4c')
     for(let q=0;q<4;q++){
       const y=132+q*28
       for(let j=0;j<w-14;j+=12){
         const height=9+random()*13
         rect(x+6+j,y-height,8,height,['#302634','#412332','#3d4952','#c98550','#f2d4a8'][Math.floor(random()*5)])
         rect(x+6+j,y-height*.68,8,4,'#f8d4a26b')
       }
       rect(x,y,w,6,'#151627');rect(x,y,w,1,glowCol)
     }
     if(bay!==1&&[6,7,11,17,20,21].includes(i)){
       // Backlit playbills, a lit ticket counter and brass grilles.
       grad(x,91,w,139,bg,'#12152d')
       for(let j=0;j<2;j++){
         const mid=x+45+90*j,[title,,color,tint]=shows[(j+i+bay)%4]
         rect(mid-31,113,62,87,glowCol)
         grad(mid-29,115,58,83,color,'#141124')
         glow(mid,148,32,tint)
         text('✦',mid,144,41,'#fff5da',51,'Georgia')
         text(title,mid,184,15,'#fffdf4',52)
         rect(mid-41,214,82,4,glowCol)
       }
     }else if(bay!==1&&[1,3,10,12,13,14,15,18,19,22].includes(i)){
       // Warm pools of light behind banquettes and candlelit tables.
       grad(x,93,w,137,'#452836',bg)
       for(let j=0;j<4;j++){
         const mid=x+22+j*45
         rect(mid-20,118,40,67,'#301423')
         rect(mid-17,121,34,61,'#673440')
         glow(mid,132,48,glowCol+'ce')
         rect(mid-20,198,40,22,'#321d2d')
         bulb(mid,195,4,'#fffaca');glow(mid,195,20,'#ff9f40')
         rect(mid-17,203,34,4,'#e59169')
         rect(mid-2,207,4,25,'#201126')
       }
     }else if(bay!==1&&(i===0||i===4)){
       grad(x,93,w,137,'#523548','#1b1729')
       for(let mid of [x+44,x+135]){
         glow(mid,147,64,glowCol+'99')
         bulb(mid,133,10,'#ebcca6')
         rect(mid-4,142,8,13,'#ddb790')
         rect(mid-4,198,8,20,'#cd9973')
         rect(mid-21,217,42,4,'#ffdda6')
         c.fillStyle=mid===x+44?'#181b2f':'#6c1a39'
         c.beginPath();c.moveTo(mid,151)
         for(let [dx,dy] of [[-21,156],[-28,189],[-17,193],[-13,174],[-14,201],[14,201],[13,174],[17,193],[28,189],[21,156]])c.lineTo(mid+dx,dy)
         c.fill()
         c.beginPath();c.moveTo(mid-8,151);c.lineTo(mid,169);c.lineTo(mid+8,151);c.fillStyle='#ffe2c7';c.fill()
       }
     }
     for(let j=1;j<=3;j++){
       const px=x+w*j/4
       rect(px,88,1.5,18,'#191928')
       bulb(px,109,6,'#fff2cb');glow(px,110,26,'#ffdfa37a')
     }
     if(bay===1){
       rect(x,90,w,143,'#132039ac');rect(x,230,w,26,'#131629')
       rect(x+6,166,4,27,'#e6ac76');rect(x,126,w,7,'#0e1823')
       rect(x+16,147,60,16,'#521d39');text('O P E N',x+46,155,13,'#ffd7d0',52)
     }else{
       rect(x+86,86,7,147,'#17152a')
       rect(x,163,w,5,'#1f1422')
     }
     c.save();c.transform(1,0,-.37,1,62,0)
     rect(x+42,90,13,135,'#b6d7ff1f');rect(x+60,90,4,135,'#fff6f02e');c.restore()
   }
   for(let x of [2,200,303,496]){
     rect(x,75,13,181,bg);rect(x+2,75,2,163,'#fff0c464')
     rect(x,77,11,5,'#fffcbe');rect(x,222,13,28,'#15142276')
   }
   grad(0,74,512,24,'#0b1022c2','#120e1900')
   for(let y of [7,72])rect(4,y,504,2,glowCol)
   text(name,256,35,45,'#fff8df',463,i%4===0?'Georgia':'D')
   text(small.split('').join(' '),256,61,11,glowCol,435,'B')
   for(let x of [24,488]){bulb(x,39,4,'#fffed5');glow(x,39,39,glowCol+'55')}
 }))
 blades.forEach(([str,bg],i)=>tile('blade'+i,80*i,1536,80,512,()=>{
   rect(0,0,80,512,bg);grad(0,0,80,512,'#ffffff33','#ffedf000',true)
   c.strokeStyle='#ffeed8';c.lineWidth=2;c.strokeRect(6,8,68,496)
   const n=str.length,h=Math.min(78,420/n)
   for(let j=0;j<n;j++){
     const y=256+(j-(n-1)/2)*h
     text(str[j],40,y,h*.96,'#fffbe9',55);glow(40,y,65,'#fff4b932')
   }
   for(let y of [26,486])bulb(40,y,6,'#fff8de')
 }))
 for(let i=0;i<4;i++)tile('tower'+i,1024+i%2*256,1536+(i>>1)*256,256,256,()=>{
   rect(0,0,256,256,'#142036')
   for(let x=2;x<256;x+=16)for(let y=2;y<256;y+=24){
     const color=random()<.47?(random()<.45?'#bad5ee':i%2?'#d2a374':'#61a0ce'):'#384966'
     grad(x,y,12,17,color,'#162235');rect(x,y+2,12,1,'#f4fafa22')
   }
   if(i===3)rect(1,0,3,256,'#91ffff')
 })
 for(let i=0;i<2;i++)tile('theatre'+i,1536,1536+i*256,512,256,()=>{
   grad(0,0,512,256,i?'#113549':'#621728','#241b2e')
   for(let j=0;j<20;j++)for(let y of [20,235])bulb(19+25*j,y,6,'#fff6cf')
   text(i?'THE ROYAL':'PALACE',256,102,98,'#fff6d7',455,'Georgia')
   text('T H E A T R E',256,184,45,'#ffcf87',468)
 })
 shows.forEach(([name,subtitle,bg,tint],i)=>tile('poster'+i,2048+256*i,1536,256,512,()=>{
   grad(0,0,256,512,bg,'#080f1c')
   glow(128,215,195,tint+'b0')
   for(let j=0;j<90;j++)bulb(random()*256,random()*512,random()*1.6,'#fff6caaa')
   const n=i%2?6:13
   c.strokeStyle=tint;c.lineWidth=2
   for(let j=0;j<n;j++){
     c.beginPath();c.ellipse(128,216,94,28,j*Math.PI/n,0,Math.PI*2);c.stroke()
   }
   bulb(128,216,26,'#fffaef');glow(128,216,78,'#fffffab0')
   text('✦   W  1   ✦',128,49,19,'#ffd9bc',180,'Georgia')
   text(name,128,374,59,'#fffafa',224)
   text(subtitle,128,421,20,tint,200,'B')
   rect(49,459,158,2,tint)
 }))
 tile('clock',960,1536,64,64,()=>{
   rect(0,0,64,64,'#453540');bulb(32,32,30,'#ffca74');bulb(32,32,28,'#fff2ce')
   c.translate(32,32)
   for(let i=0;i<12;i++){rect(-1,-26,2,5,'#262036');c.rotate(Math.PI/6)}
   c.rotate(-.9);rect(-1.8,-16,3.6,19,'#24192c');c.rotate(2);rect(-1,-21,2,21,'#161430')
 })
 tile('plain',960,1600,64,64,()=>rect(0,0,64,64,'#ffffff'))
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return {map,uv}
}

// Two spots between radio idents on Piccadilly's wraparound display.
function nightPosters(c){
 function wash(a,b,d){
   const gradient=c.createLinearGradient(0,0,1536,320)
   gradient.addColorStop(0,a);gradient.addColorStop(.47,b);gradient.addColorStop(1,d)
   c.fillStyle=gradient;c.fillRect(0,0,1536,512)
 }
 function line(text,x,y,size,col,max){
   c.fillStyle=col;c.font=size+'px D,sans-serif';c.fillText(text,x,y,max)
 }
 c.save();c.translate(0,512)
 wash('#04225c','#610981','#ff4067')
 // An iridescent record sleeve in Soho's shop colours.
 c.save();c.translate(353,256);c.scale(1.37,1)
 for(let r=237;r>85;r-=6){
   c.beginPath();c.arc(0,0,r,0,Math.PI*2)
   c.fillStyle=r%12===3?'#2c255b':'#130f38';c.fill()
   c.lineWidth=3;c.strokeStyle=r===237?'#fff8cc':'#59f8ef'
   c.beginPath();c.arc(0,0,r,r*.007,r*.007+1.24);c.stroke()
   c.beginPath();c.arc(0,0,r,r*.007+Math.PI,r*.007+4.38);c.stroke()
 }
 for(const [r,col] of [[90,'#fa4780'],[63,'#ffba4b'],[18,'#0b1941']]){
   c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.fill()
 }
 c.restore()
 line('SOHO',743,208,235,'#5dfbed',738)
 line('SOCIAL',740,400,235,'#fff8d8',756)
 line('L I V E     T O N I G H T',751,471,58,'#ffe381',715)
 c.translate(0,512)
 wash('#ff437d','#5735ac','#036cb9')
 // Three illuminated spans and their broken reflections in the Thames.
 c.fillStyle='#1a1f54'
 for(let i=0;i<42;i++){
   const x=i*37,h=24+32*Math.sin(i*31)**2
   c.fillRect(x,372-h,35,h)
   c.fillStyle='#ffdb80'
   for(let y=367-h;y<350;y+=10)c.fillRect(x+5,y,15,3)
   c.fillStyle='#1a1f54'
 }
 c.fillRect(0,352,1536,160)
 for(let i=0;i<3;i++){
   const x=i*512,col=['#ff627b','#f35aea','#4fdfff'][i]
   c.fillStyle=col;c.beginPath();c.moveTo(x,351);c.lineTo(x+512,351);c.lineTo(x+512,456)
   c.lineTo(x+476,456);c.quadraticCurveTo(x+256,315,x+36,456);c.lineTo(x,456);c.fill()
   c.fillStyle='#fff3d7';c.fillRect(x,350,512,7)
   for(let j=0;j<5;j++)c.fillRect(x+j*110+21,318,7,34)
   c.fillStyle=col
   for(let j=0;j<26;j++)c.fillRect(x+j*19,466+34*Math.sin(31*j)**2,26,6)
 }
 c.textAlign='center'
 line('LONDON',768,151,181,'#fff8c6',1260)
 line('BRIDGE',768,300,181,'#fff9eb',1190)
 c.restore()
}

// Sample three stacked designs. The dissolve and travelling highlights
// run on the GPU without uploading a new canvas on each frame.
export function circusLights(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1536
 const c=canvas.getContext('2d'),g=c.createLinearGradient(0,512,1350,0)
 g.addColorStop(0,'#007cad');g.addColorStop(.38,'#12235b');g.addColorStop(.8,'#a31068');g.addColorStop(1,'#ec213c')
 c.fillStyle=g;c.fillRect(0,0,1536,512)
 const band=(color,width,x1,y1,x2,y2)=>{
   c.lineWidth=width;c.strokeStyle=color;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()
 }
 c.save();c.translate(280,256);c.scale(1,.65)
 for(let j=0;j<10;j++){
   const r=238-j*4.2
   c.strokeStyle=j===0?'#fef7ea':'#27dafc'
   c.lineWidth=j===0?5:2
   c.beginPath();c.arc(0,0,r,-.16*j,Math.PI*1.9-.16*j);c.stroke()
 }
 c.beginPath();c.arc(0,0,178,0,Math.PI*2);c.clip()
 for(const [color,w] of [['#fff8fa',51],['#ea174e',21]]){
   band(color,w,-220,-125,220,125);band(color,w,-220,125,220,-125)
 }
 for(const [color,w] of [['#fffdfa',92],['#f3193f',56]]){
   band(color,w,0,-205,0,205);band(color,w,-200,0,200,0)
 }
 c.restore()
 for(let j=0;j<145;j++){
   const x=525+j*7
   const h=13+65*Math.pow(Math.sin(j*.1)*Math.cos(j*.38),2)
   band('#fffabe54',3,x,444-h,x,444+h)
 }
 c.fillStyle='#ffbf42';c.font='43px B, sans-serif';c.fillText('W E S T    E N D    F M      /      1 0 3 . 5',591,83)
 c.fillStyle='#fffbe5';c.font='italic 212px D, sans-serif'
 c.fillText('LONDON',566,243,908);c.fillText('CALLING',566,394,913)
 nightPosters(c)
 for(let y=0;y<canvas.height;y+=4){c.fillStyle='#09154127';c.fillRect(0,y,1536,1)}
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const material=new T.MeshBasicMaterial({map,color:new T.Color(1.35,1.28,1.36)})
 const timer={value:0}
 material.onBeforeCompile=shader=>{
   shader.uniforms.uBroadcast=timer
   shader.fragmentShader='uniform float uBroadcast;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      float page=mod(floor(uBroadcast/7.),3.);
      float fade=smoothstep(5.5,7.,mod(uBroadcast,7.));
      vec2 p=vec2(vMapUv.x,clamp(vMapUv.y,.007,.993));
      vec4 a=texture2D(map,vec2(p.x,(2.-page+p.y)/3.));
      vec4 b=texture2D(map,vec2(p.x,(2.-mod(page+1.,3.)+p.y)/3.));
      diffuseColor*=mix(a,b,fade);
      float sweep = 1.-smoothstep(0.,.085,abs(vMapUv.x-.09*vMapUv.y+1.-mod(uBroadcast*.84,3.)));
      diffuseColor.rgb += vec3(.14,.17,.19)*sweep;
      diffuseColor.rgb *= .96+.04*sin(5.*uBroadcast);
   `)
 }
 return {material,timer}
}
