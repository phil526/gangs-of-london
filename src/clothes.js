// Loadouts and purchases are independent. Only a validated visual recipe
// leaves the player, never a local profile, balance or purchase history.
export const articles=[
 [['Original',0,'Navy hoodie and cargo trousers','2e3e54'],
 ['Grey Heather',650,'Smooth fleece and black chest tape','c8cdce'],
 ['Steel Blue',850,'Blue shoulders and a charcoal body','6085ad'],
 ['After Hours',950,'Black hood and a white back print','282b30'],
 ['Nightline',1150,'Black panels edged in ivory','15181c'],
 ['Acid Rail',1350,'Lime patterned panels and black sleeves','b8da44'],
 ['Sky Blue',750,'Sky fleece and tapered joggers','80b2d2']],
 [['Street Black',0,'Black high-tops with white soles','24272a'],
 ['White Court Low',550,'White leather and a silver lace tag','eeeee9'],
 ['Panda Low',700,'Two-tone leather and free colour changes','131722']],
 [['As supplied',0,'Keep your original face covering','454a51'],
 ['Uncovered',0,'Show your face','99795f'],
 ['Ribbed ski mask',250,'Knit with three bound openings','252529'],
 ['Tech balaclava',350,'One eye opening and a vented front','383f4d']],
 [['No cap',0,'Restore the original hood or hairstyle','725447'],
 ['Park Cap',250,'Curved peak and three embroidered bars','77aaca'],
 ['Diamond Baseball',350,'Flat peak and an embroidered crest','a01c2d']]
]
export const choices=['Tracksuits','Trainers','Facewear','Headwear']
export const palette=[[0,0,8],[0,0,100],[208,82,76],[356,91,82],[154,73,41],[273,33,92],[333,68,97],[35,92,99],[84,88,83],[204,10,60]]
export const colours=['Black','White','Royal','Red','Pine','Lilac','Pink','Orange','Lime','Slate']
const inkDefaults={12:palette[0],22:[230,12,15],23:[220,19,17],31:[204,43,81],32:[352,83,61]}
const validInk=v=>Array.isArray(v)&&v.length===3&&[359,100,100].every((n,i)=>Number.isInteger(v[i])&&v[i]>=0&&v[i]<=n)
export const itemAt=k=>k===3?6:k
export const tintable=(k,i)=>Object.hasOwn(inkDefaults,k*10+i)
export const plain=[0,0,0,0,0,8,0,0,0,8,0,0,8]
const bounds=[6,2,3,359,100,100,2,359,100,100,359,100,100]
export const correctWear=a=>Array.isArray(a)&&(a.length===6||a.length===13)&&bounds.slice(0,a.length).every((cap,i)=>Number.isInteger(a[i])&&a[i]>=0&&a[i]<=cap)
export function expanded(a){
 if(!correctWear(a))return [...plain]
 if(a.length===13)return [...a]
 const hat=Number(a[0]===6&&a[2]<2)
 return [...a,hat,...(inkDefaults[20+a[2]]||palette[0]),...(inkDefaults[30+hat]||palette[0])]
}
export function wireLook(a){
 const v=expanded(a)
 return v.join()===expanded(v.slice(0,6)).join()?v.slice(0,6):v
}
export function tone([h=0,s=0,v=8]){
 const wheel=h/60
 const rgb=i=>Math.round(v*2.55*(1-.01*s*Math.max(0,Math.min((i+wheel)%6,4-(i+wheel)%6,1)))+1e-8)
 return (rgb(5)<<16)|(rgb(3)<<8)|rgb(1)
}
export const hexTone=hsv=>'#'+tone(hsv).toString(16).padStart(6,'0')
export const owns=(style,k,i)=>!!articles[k]?.[i]&&(!articles[k][i][1]||style.owned.includes(k*10+i))
export function colourFor(style,k,i){
 const code=k*10+i
 return [...(style?.paint?.[code]||inkDefaults[code]||palette[0])]
}
export function draft(style,k,i,hsv){
 const a=expanded(style.equipped)
 a[itemAt(k)]=i
 for(let group=1;group<4;group++){
   const index=a[itemAt(group)]
   const paint=group===k&&tintable(k,i)&&validInk(hsv)?hsv:colourFor(style,group,index)
   a.splice([0,3,7,10][group],3,...paint)
 }
 return a
}
export function cleanWardrobe(raw){
 const equipped=expanded(raw?.equipped),owned=[],paint={}
 const style={equipped,owned,paint}
 const old=raw?.equipped?.length===6
 for(let k=0;k<articles.length;k++){
   articles[k].forEach((a,i)=>{
     const code=k*10+i
     if(a[1]&&Array.isArray(raw?.owned)&&(raw.owned.includes(code)||(old&&code===31&&raw.owned.includes(6)))){
       owned.push(code)
       if(tintable(k,i)){
         const colour=raw.paint?.[code]
         paint[code]=validInk(colour)?[...colour]:code===12?equipped.slice(3,6):[...inkDefaults[code]]
       }
     }
   })
   if(!owns(style,k,equipped[itemAt(k)]))equipped[itemAt(k)]=0
 }
 style.equipped=draft(style,0,equipped[0])
 return style
}
export function fit(profile,k,i,hsv){
 const item=articles[k]?.[i]
 if(!item||!Number.isInteger(k)||!Number.isInteger(i)||!Number.isSafeInteger(profile.cash)||profile.cash<0)return false
 const style=cleanWardrobe(profile.style)
 if(!owns(style,k,i)){
   if(profile.cash<item[1])return false
   profile.cash-=item[1]
   style.owned.push(10*k+i)
 }
 if(tintable(k,i)){
   style.paint[k*10+i]=validInk(hsv)?[...hsv]:colourFor(style,k,i)
 }
 style.equipped=draft(style,k,i)
 profile.style=style
 return true
}
