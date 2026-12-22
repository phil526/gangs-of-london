// Original synthesised cues for warnings, results and faction streaks. The bag,
// Taser, flash, phone and dog recordings are in the audio folder.
// Each one is rendered once into a small buffer, so a pause or a cut can stop
// it with every other effect and no timers are left behind.
const rate=24000
const lengths={returned:.4,
 minute:.52,final:.62,approach:.42,approachRival:.46,point:.94,pointRival:.98,
 win:1.3,lose:1.4,draw:1.1,ready:.6,denied:.3,radio:1,phone:1.06,jam:.86,sweep:.34,
 rotor:1,yelp:.38,static:2,laundry:4,
 amp:.8,bass:.95,blackout:1.2,clunk:.7,shutter:1,smash:.9,cash:.7,step:.2,silenced:.24,snatch:.3,whirr:1.1,yield:.5}
export const cueNames=Object.keys(lengths)
export function renderCue(ac,name){
 const seconds=lengths[name]
 const buffer=ac.createBuffer(1,Math.round(rate*seconds),rate),wave=buffer.getChannelData(0)
 // A pitch glide, or a moving band of noise, with a soft attack and decay.
 function layer(start,length,from,to,level,air=false,rise=.004,bend=3){
   const first=Math.round(start*rate),count=Math.round(length*rate)
   let phase=0,fast=0,slow=0
   for(let i=0;i<count&&first+i<wave.length;i++){
     const t=i/rate,u=i/count,hz=to+(from-to)*(1-u)**bend
     const env=t<rise?t/rise:Math.max(0,(length-t)/(length-rise))**2
     const step=2*Math.PI*hz/rate
     if(air){
       const a=1-Math.exp(-step)
       fast+=a*(Math.random()*2-1-fast)
       slow+=a*.23*(fast-slow)
     }else phase+=step
     wave[first+i]+=level*env*(air?fast-slow:Math.sin(phase))
   }
 }
 // A rounded bell with a quiet octave above it.
 function note(at,hz,length,level){
   layer(at,length,hz,hz,level,false,.006)
   layer(at,length*.62,hz*2.003,hz*2.003,level*.27,false,.004)
 }
 function thump(at,level){
   layer(at,.36,104,36,level,false,.003,4)
   layer(at,.13,1300,150,level*.92,true,.002)
 }
 switch(name){
   case 'returned':note(0,660,.16,.26);note(.12,494,.26,.26);break
   case 'minute':note(0,622,.2,.33);note(.2,622,.3,.33);break
   case 'final':note(0,880,.16,.36);note(.15,880,.16,.36);note(.3,1175,.31,.4);break
   case 'approach':note(0,740,.16,.3);note(.13,988,.28,.32);break
   case 'approachRival':note(0,370,.18,.38);note(.15,277,.3,.4);break
   case 'point':thump(0,.5);note(.03,784,.2,.36);note(.19,988,.2,.38);note(.35,1319,.58,.46);break
   case 'pointRival':thump(0,.62);note(.03,392,.21,.44);note(.2,330,.21,.46);note(.38,247,.58,.54);break
   case 'win':thump(0,.6);[523,659,784].forEach(hz=>note(.02,hz,.5,.2));[587,784,1175].forEach(hz=>note(.34,hz,.95,.22));layer(.26,.7,900,7000,.2,true,.4,1);break
   case 'lose':thump(0,.7);[330,392,494].forEach(hz=>note(.02,hz,.52,.21));[277,330,415].forEach(hz=>note(.38,hz,1,.23));break
   case 'draw':thump(0,.5);[440,587].forEach(hz=>note(.02,hz,.45,.24));[440,659].forEach(hz=>note(.34,hz,.75,.24));break
   case 'ready':[659,880,1319].forEach((hz,i)=>note(i*.09,hz,.32,.29));break
   case 'denied':note(0,233,.12,.4);note(.13,208,.16,.4);break
   case 'radio':
     layer(0,.05,2400,2400,.3);layer(.02,.88,2300,1500,.44,true,.03,1)
     for(const [at,hz] of [[.13,620],[.24,810],[.33,560],[.47,730],[.55,590],[.68,680]])layer(at,.085,hz,hz*.82,.25)
     layer(.9,.09,1500,1500,.34);break
   case 'phone':
     for(const [i,[a,b]] of [[697,1209],[770,1336],[852,1477],[697,1477]].entries()){
       layer(i*.13,.1,a,a,.22,false,.005);layer(i*.13,.1,b,b,.2,false,.005)
     }
     for(const at of [.6,.84]){layer(at,.18,400,400,.21,false,.02);layer(at,.18,450,450,.21,false,.02)}
     break
   case 'jam':layer(0,.82,2600,160,.4,false,.01,2);layer(0,.8,5200,420,.62,true,.02);for(let i=0;i<11;i++)layer(i*.066,.03,900+(i*617)%1500,300,.2);break
   case 'sweep':layer(0,.32,1240,1090,.3,false,.01);break
   case 'rotor':
     // Twelve even chops, so the end meets the start when it loops.
     for(let i=0;i<12;i++){layer(i/12,.082,460,130,.95,true,.017);layer(i/12,.078,72,50,.44,false,.013)}
     break
   case 'laundry':
     // A motor under a wash that slaps round once a second. It loops cleanly.
     for(let i=0;i<wave.length;i++){const t=i/rate;wave[i]+=.2*Math.sin(2*Math.PI*50*t)*(1+.3*Math.sin(2*Math.PI*t))+.09*Math.sin(2*Math.PI*100*t+.6)+.04*Math.sin(2*Math.PI*151*t)}
     for(let i=0;i<4;i++){layer(i+.08,.72,520,260,1.1,true,.26,1);layer(i+.52,.3,190,90,.9,true,.05,2);layer(i+.3,.5,1500,700,.34,true,.2,1)}
     break
   // Crew jobs. All made here, so none needs a recording.
   case 'amp':layer(0,.78,146,138,.42,false,.006,1);layer(0,.7,220,207,.3,false,.006,1);layer(0,.7,293,276,.22,false,.006,1);layer(0,.5,2600,900,.5,true,.004);thump(0,.55);break
   case 'bass':layer(0,.9,86,31,1,false,.005,3);layer(0,.55,43,38,.5,false,.01,1);layer(0,.16,900,120,.7,true,.002);break
   case 'blackout':layer(0,1.1,120,28,.6,false,.004,2);layer(0,.09,3800,500,.9,true,.001);layer(.12,.07,3300,500,.7,true,.001);layer(.05,1,900,90,.3,true,.02,2);break
   case 'clunk':thump(0,.95);note(.01,196,.3,.24);note(.02,331,.22,.16);layer(.01,.3,2300,420,.8,true,.002);break
   case 'shutter':for(let i=0;i<17;i++)layer(i*.052,.05,1900+(i%3)*420,520,.55,true,.003);thump(.9,.4);break
   case 'smash':thump(0,.8);layer(0,.6,3600,420,1,true,.002);for(let i=0;i<9;i++)note(.03+i*.05,900+(i*613)%1700,.12,.11);break
   case 'cash':note(0,1319,.16,.3);note(.09,1760,.5,.34);layer(0,.05,4200,2600,.5,true,.002);break
   case 'step':layer(0,.11,190,60,.75,false,.003,3);layer(0,.06,1500,360,.55,true,.002);break
   case 'silenced':layer(0,.09,1900,260,1.2,true,.001);layer(0,.12,240,70,.6,false,.001,3);layer(.1,.05,2900,1700,.25,true,.002);break
   case 'snatch':layer(0,.22,700,2900,.8,true,.05,1);layer(.12,.1,320,120,.45,false,.004);break
   case 'whirr':layer(0,1.05,210,520,.3,false,.12,1);layer(0,1.05,420,1040,.16,false,.12,1);layer(0,1,800,2100,.3,true,.2,1);break
   case 'yield':layer(0,.2,170,60,.7,false,.004,3);layer(.02,.4,1100,220,.7,true,.01);break
   case 'yelp':layer(0,.17,880,1390,.46,false,.012,1);layer(.17,.19,1180,560,.36,false,.006);break
   case 'static':for(let i=0;i<46;i++)layer(i*.0425,.05,1300+Math.random()*4700,700,.25+.5*Math.random(),true,.002);break
 }
 for(let i=0;i<wave.length;i++)wave[i]=Math.tanh(1.15*wave[i])
 return buffer
}
