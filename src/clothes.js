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
// Whole outfits, kept apart from the Roadmen's mix and match. One purchase of a
// jacket covers all four of its crews. Each crew remembers what it wears.
const jacketCrews=[1,5,6,7]
export const fits=[null,
 {name:'Redline',price:1200,detail:'Gloss puffer with a red chest tab',chip:'d62f28',crews:jacketCrews},
 {name:'North Seven',price:1400,detail:'Finely quilted nylon and a round crest',chip:'2c323d',crews:jacketCrews},
 {name:'Kingsland',price:1750,detail:'Fur-trimmed parka and light denim',chip:'9db5cd',crews:jacketCrews},
 {name:'Undercover',price:850,detail:'Grey hoodie, low-profile vest and jeans',chip:'94989d',crews:[0]},
 {name:'Armed Response',price:1650,detail:'Ballistic helmet, headset and tactical armour',chip:'243143',crews:[0]},
 {name:'Met Constable',price:1150,detail:'Custodian helmet, white shirt and duty vest',chip:'eff1f0',crews:[0]},
 {name:'High Vis Patrol',price:0,detail:'Lime and navy jacket with the chequered cap',chip:'c6ee33',crews:[0]}
]
export const fitsFor=crew=>fits.flatMap((item,id)=>item?.crews.includes(crew)?[id]:[])
export const fitFor=(crew,id)=>fits[id]?.crews.includes(crew)?id:0
export const ownsFit=(style,id)=>!id||!!fits[id]&&(!fits[id].price||style.fits.owned.includes(id))
export const choices=['Tracksuits','Trainers','Facewear','Headwear']
export const palette=[[0,0,8],[0,0,100],[208,82,76],[356,91,82],[154,73,41],[273,33,92],[333,68,97],[35,92,99],[84,88,83],[204,10,60]]
export const colours=['Black','White','Royal','Red','Pine','Lilac','Pink','Orange','Lime','Slate']
const inkDefaults={12:palette[0],22:[230,12,15],23:[220,19,17],31:[204,43,81],32:[352,83,61]}
const validInk=v=>Array.isArray(v)&&v.length===3&&[359,100,100].every((n,i)=>Number.isInteger(v[i])&&v[i]>=0&&v[i]<=n)
export const itemAt=k=>k===3?6:k
export const tintable=(k,i)=>Object.hasOwn(inkDefaults,k*10+i)
// The last number is the crew outfit. It covers the tracksuit top and bottoms.
export const plain=[0,0,0,0,0,8,0,0,0,8,0,0,8,0]
const bounds=[6,2,3,359,100,100,2,359,100,100,359,100,100,fits.length-1]
export const correctWear=a=>Array.isArray(a)&&(a.length===6||a.length===13||a.length===14)&&bounds.slice(0,a.length).every((cap,i)=>Number.isInteger(a[i])&&a[i]>=0&&a[i]<=cap)
export function expanded(a){
 if(!correctWear(a))return [...plain]
 if(a.length===14)return [...a]
 if(a.length===13)return [...a,0]
 const hat=Number(a[0]===6&&a[2]<2)
 return [...a,hat,...(inkDefaults[20+a[2]]||palette[0]),...(inkDefaults[30+hat]||palette[0]),0]
}
// Outfits only the game itself may hand out, such as the Cleaner's coat. A look
// that came from a profile or another player can never be in this set.
const staged=new WeakSet()
export const stage=look=>{staged.add(look);return look}
export const isStaged=look=>!!look&&staged.has(look)
// What another player may see on this crew. Anything it does not stock is dropped.
export function visibleLook(crew,wear){
 if(!correctWear(wear))return null
 const look=expanded(wear),fit=fitFor(crew,look[13])
 if(crew===1){look[13]=fit;return look.slice(0,3).some(Boolean)||look[6]||fit?look:null}
 return fit?[...plain.slice(0,13),fit]:null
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
 // A tracksuit goes on instead of a jacket.
 if(k===0&&i!==style.equipped?.[0])a[13]=0
 for(let group=1;group<4;group++){
   const index=a[itemAt(group)]
   const paint=group===k&&tintable(k,i)&&validInk(hsv)?hsv:colourFor(style,group,index)
   a.splice([0,3,7,10][group],3,...paint)
 }
 return a
}
export function cleanWardrobe(raw){
 const equipped=expanded(raw?.equipped),owned=[],paint={}
 const kept=raw?.fits,worn=Array(10).fill(0)
 const bought=fits.flatMap((item,id)=>item?.price&&Array.isArray(kept?.owned)&&kept.owned.includes(id)?[id]:[])
 const style={equipped,owned,paint,fits:{owned:bought,worn}}
 for(let crew=0;crew<10;crew++){
   const id=fitFor(crew,kept?.worn?.[crew])
   if(ownsFit(style,id))worn[crew]=id
 }
 equipped[13]=worn[1]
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
 if(k===0)style.equipped[13]=0
 style.fits.worn[1]=style.equipped[13]
 profile.style=style
 return true
}
export function fitOutfit(profile,crew,id){
 if(id&&!fitFor(crew,id)||!Number.isInteger(id)||id<0||!Number.isSafeInteger(profile.cash)||profile.cash<0)return false
 const style=cleanWardrobe(profile.style)
 if(!ownsFit(style,id)){
   if(profile.cash<fits[id].price)return false
   profile.cash-=fits[id].price
   style.fits.owned.push(id)
 }
 style.fits.worn[crew]=id
 if(crew===1)style.equipped[13]=id
 profile.style=style
 return true
}
export const hasStyle=style=>!!(style.owned.length||style.equipped[2]||style.fits.owned.length||style.fits.worn.some(Boolean))
