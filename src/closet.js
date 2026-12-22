import {perks} from './perks.js'
import {factions} from './factions.js'
import {padGlyph} from './bindings.js'
import {articles,choices,fits,fitsFor,ownsFit,palette,colours,hexTone,owns,plain,tintable,colourFor,draft,itemAt} from './clothes.js'
import {cash,refreshWallet,currentStyle,wearItem,wearOutfit,money,sessionOnly} from './progression.js'
import {displayFit,finishFit} from './fitting-room.js'
const by=id=>document.getElementById(id)
const fmt=n=>String(n).padStart(2,'0')
const wrap=(n,count)=>(n%count+count)%count
export function wardrobeRoom(root,exit,cashChange,pad,crew=1,next=null,change=null){
 // The Roadmen also mix tracksuits, trainers, masks and caps. Category 4 holds
 // whole outfits: jackets, or Police uniforms. Other crews have the original only.
 const outfits=[0,...fitsFor(crew)],OUTFIT=4
 const fixed=outfits.length===1,racks=fixed?[]:crew===1?[0,OUTFIT,1,2,3]:[OUTFIT]
 const rackName=k=>k===OUTFIT?crew?'Jackets':'Uniforms':choices[k]
 const stock=k=>k===OUTFIT?outfits.map(id=>id?[fits[id].name,fits[id].price,fits[id].detail,fits[id].chip]:['Original',0,crew===1?'Your tracksuit and usual look':crew?'The crew’s usual outfit':'Standard uniform and peaked cap',hexTone([0,0,30]).slice(1)]):articles[k]
 const has=(style,k,i)=>k===OUTFIT?ownsFit(style,outfits[i]):owns(style,k,i)
 const on=(style,k)=>k===OUTFIT?outfits.indexOf(style.fits.worn[crew]):style.equipped[itemAt(k)]
 const tint=(k,i)=>k!==OUTFIT&&tintable(k,i)
 const team=factions[crew]
 refreshWallet()
 const coarse=matchMedia('(pointer:coarse)').matches
 let category=racks[0]??0,selected=fixed?0:on(currentStyle(),category),dye=colourFor(currentStyle(),0,category===OUTFIT?0:selected)
 if(crew===1&&currentStyle().fits.worn[1]){category=OUTFIT;selected=on(currentStyle(),OUTFIT)}
 let angle=.28,close=false,paint=false,confirm=false,drag,stop=false,drawing=0,activeDye=0
 root.className='locker'
 root.classList.toggle('prematch',!!next)
 root.style.setProperty('--crew',team.color)
 root.querySelector('h2').innerHTML=team.name+' <span>SHOP</span>'
 root.insertAdjacentHTML('beforeend',`
 <div class="fcFunds"><small>IN YOUR WALLET</small><b id="fcAmount"></b></div>
 <section class="fcWindow">
  <div class="fcClothes">
    <div class="fcTabs" aria-label="Categories">${racks.map(k=>'<button data-rack="'+k+'">'+rackName(k)+'</button>').join('')}</div>
    <div id="fcRows"></div>
    <div id="fcColour" hidden>
      <div id="fcSwatches"></div>
      <div class="fcRanges">${['Hue','Saturation','Brightness'].map((n,i)=>'<label><span>'+n+'</span><input aria-label="'+n+'" type="range" min="0" max="'+(i?100:359)+'"><b></b></label>').join('')}</div>
      <button id="fcToShoes">‹ &nbsp; Trainers</button>
    </div>
    <p id="fcInfo"></p>
  </div>
  <div class="fcSet">
   <div class="fcStudio">
     <canvas id="fcStage" aria-label="Rotatable outfit preview"></canvas>
    <p class="fcPerk"><small>CREW PERK</small><b>${perks[crew].name}</b><span>${perks[crew].text}</span></p>
     <button id="fcZoom" aria-pressed="false">Zoom</button>
     <div class="fcSpin"><button aria-label="Turn left" id="fcLeft">‹</button><span>360°</span><button aria-label="Turn right" id="fcRight">›</button></div>
   </div>
   <div class="fcDescription">
    <h3 id="fcItem"></h3>
    <p id="fcDetail"></p>
   </div>
   <div class="fcSale">
    <button id="fcDye">Colour</button>
    <button id="fcBuy"></button>
   </div>
  </div>
 </section>
 <div class="fcFoot"><button id="fcReturn">‹ &nbsp; ${next?'Factions':'Bossman’s'}</button><span id="fcHint"></span><button id="fcGo" ${next?'':'hidden'}>Continue</button></div>`)
 const stage=by('fcStage'),buy=by('fcBuy'),info=by('fcInfo')
 info.setAttribute('role','status')
 const tabs=[...root.querySelectorAll('.fcTabs button')]
 if(tabs.length)tabs[0].parentElement.style.setProperty('--tabs',tabs.length)
 if(change){
   root.querySelector('h2').insertAdjacentHTML('beforeend','<button id="fcPrev" aria-label="Previous crew">‹</button><button id="fcNext" aria-label="Next crew">›</button>')
   by('fcPrev').onclick=()=>change(wrap(crew-1,factions.length));by('fcNext').onclick=()=>change(wrap(crew+1,factions.length))
 }
 const ranges=[...root.querySelectorAll('.fcRanges input')]
 function draw(){
   if(stop||!stage.isConnected)return
   const r=stage.getBoundingClientRect(),d=Math.min(2,Math.max(1.25,devicePixelRatio),840/Math.max(1,r.height))
   const w=Math.round(d*r.width),h=Math.round(d*r.height)
   if(!w||!h)return
   if(stage.width!==w||stage.height!==h){stage.width=w;stage.height=h}
   const style=currentStyle(),look=fixed?[...plain]:crew!==1?[...plain.slice(0,13),outfits[selected]]:category===OUTFIT?[...style.equipped.slice(0,13),outfits[selected]]:draft(style,category,selected,dye)
   if(category===0&&!fixed)look[13]=0
   const view=close?[4,1,2,2,4][category]:0
   displayFit(stage,look,0,view,angle,crew)
   stage.dataset.outfit=look.join('.')
   stage.setAttribute('aria-label',fixed?team.name+' original':look[13]?team.name+' '+fits[look[13]].name:crew!==1?team.name+' original':articles.map((items,i)=>items[look[itemAt(i)]][0]).join(', '))
   stage.parentElement.classList.toggle('zoom',!!view&&view!==1)
 }
 function request(){
   if(!drawing)drawing=requestAnimationFrame(()=>{drawing=0;draw()})
 }
 const observer=new ResizeObserver(request)
 observer.observe(stage)
 function turn(by){angle+=by;request()}
 function controls(controller=pad){
   pad=controller
   by('fcGo').textContent=(controller?(fixed?padGlyph('A'):padGlyph('Menu'))+'    ':coarse?'':'Space    ')+'Continue ›'
   if(fixed){
      by('fcHint').textContent=controller?'Right stick   Rotate    ·    '+padGlyph('Y')+'   Zoom':'V   Zoom    ·    Drag to rotate'
      return
   }
   by('fcHint').textContent=controller?(paint?'D-pad   Colour    ·    '+padGlyph('A')+'   Save    ·    '+padGlyph('B')+'   Back':(racks.length>1?padGlyph('LB')+'  /  '+padGlyph('RB')+'   Category    ·    ':'')+(change?padGlyph('LT')+'  /  '+padGlyph('RT')+'   Crew    ·    ':'')+padGlyph('Y')+'   Zoom    ·    Right stick   Rotate'):(paint?'Adjust the sliders or choose a swatch':(racks.length>1?'Q  /  E   Category    ·    ':'')+(change?'Z  /  X   Crew    ·    ':'')+'V   Zoom    ·    Drag to rotate')
 }
 const canPaint=()=>tint(category,selected)&&owns(currentStyle(),category,selected)
 const teamName=team.name[0]+team.name.slice(1).toLowerCase().replace(/ (.)/g,(_,c)=>' '+c.toUpperCase())
 const msg=()=>sessionOnly?'Storage unavailable. This outfit lasts for this session.':'Your choices appear on '+teamName+' next round.'
 function render(message=''){
   const style=currentStyle(),row=stock(fixed?0:category)
   const [title,price,detail]=row[selected]
   const owned=has(style,category,selected)
   const worn=on(style,category)===selected&&!(category===0&&style.fits.worn[1])&&(!canPaint()||colourFor(style,category,selected).join()===dye.join())
   by('fcAmount').textContent=money(cash())
   by('fcItem').textContent=fixed?team.name:title
   by('fcDetail').textContent=fixed?'Original outfit':detail
   by('fcZoom').setAttribute('aria-pressed',String(close))
   by('fcZoom').textContent=close?'Full outfit':'Zoom'
   by('fcGo').disabled=paint||confirm
   if(fixed){
      controls()
      request()
      return
   }
   by('fcToShoes').textContent='‹    '+rackName(category)
   by('fcRows').hidden=paint
   by('fcColour').hidden=!paint
   by('fcDye').hidden=!canPaint()||paint
   by('fcDye').textContent=pad?padGlyph('X')+'   Colour':'Colour'
   tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(category===racks[i])))
   if(!paint){
     by('fcRows').innerHTML=row.map(([name,cost,,chip],i)=>{
       const active=on(style,category)===i&&!(category===0&&style.fits.worn[1]),have=has(style,category,i)
       const tone=tint(category,i)?hexTone(colourFor(style,category,i)):'#'+chip
       return '<button data-item="'+i+'" aria-pressed="'+(selected===i)+'"><i style="--sw:'+tone+'"></i>'+name+'<small>'+(active?'ON':have?'OWNED':money(cost))+'</small></button>'
     }).join('')
     for(const [i,b] of [...by('fcRows').children].entries())b.onclick=()=>select(category,i)
   }else{
     ranges.forEach((r,i)=>{
       r.value=dye[i]
       r.nextElementSibling.textContent=dye[i]+(i?'%':'°')
       r.parentElement.classList.toggle('adjust',pad&&i===activeDye)
     })
     for(const [i,b] of [...by('fcSwatches').children].entries())b.setAttribute('aria-pressed',String(dye.join()===palette[i].join()))
     by('fcColour').style.setProperty('--sw',hexTone(dye))
   }
   const short=!owned&&cash()<price
   buy.disabled=worn&&!paint||short
   buy.textContent=worn&&!paint?'Wearing':short?money(price-cash())+' to go':!owned?(confirm?'Confirm  ·  ':'Unlock  ·  ')+money(price):paint?'Save & equip':'Equip'
   info.textContent=message||(confirm?'Spend '+money(price)+' on '+title+'? Press confirm to buy and equip.':paint?'Save to equip this colour. You can change it for free.':msg())
   info.classList.toggle('ask',confirm)
   controls()
   request()
 }
 function select(k,i){
   if(fixed)return
   if(k!==category||i===undefined){
     category=k;close=k!==0&&k!==OUTFIT;angle=[.28,-.74,.41,.49,.28][k]
   }
   paint=confirm=false
   selected=i??on(currentStyle(),k)
   dye=colourFor(currentStyle(),k===OUTFIT?0:k,k===OUTFIT?0:selected)
   render()
 }
 function colour(){
   if(!canPaint())return
   confirm=false;paint=close=true;angle=category===1?-.74:.39;activeDye=0
   render()
 }
 function take(){
   if(fixed||buy.disabled)return
   if(!has(currentStyle(),category,selected)&&!confirm){confirm=true;render();return}
   const ok=category===OUTFIT?wearOutfit(crew,outfits[selected]):wearItem(category,selected,dye)
   confirm=paint=false
   cashChange()
   const note=ok?stock(category)[selected][0]+' equipped. '+msg():'You need more cash for this item.'
   render(note)
 }
 function back(){
   if(confirm){confirm=false;render()}
   else if(paint)select(category,selected)
   else exit()
 }
 function zoom(){close=!close;render()}
 by('fcZoom').onclick=zoom
 by('fcLeft').onclick=()=>turn(-Math.PI/4)
 by('fcRight').onclick=()=>turn(Math.PI/4)
 by('fcReturn').onclick=back
 const proceed=()=>{if(next&&!paint&&!confirm)next()}
 by('fcGo').onclick=proceed
 by('fcToShoes').onclick=()=>select(category,selected)
 by('fcDye').onclick=colour
 buy.onclick=take
 for(const [i,t] of tabs.entries())t.onclick=()=>select(racks[i])
 for(const [i,sw] of palette.entries()){
   const c=document.createElement('button')
   c.setAttribute('aria-label',colours[i])
   c.style.background=hexTone(sw);c.title=colours[i]
   c.onclick=()=>{dye=[...sw];render()}
   by('fcSwatches').append(c)
 }
 for(const [i,r] of ranges.entries())r.oninput=()=>{dye[i]=Number(r.value);render()}
 stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);drag=e.clientX}
 stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId)){turn((e.clientX-drag)*.012);drag=e.clientX}}
 function command(direction,hit){
   if(hit(1)){back();return}
   if(hit(3)){zoom();return}
   if(hit(9)||fixed&&hit(0)){proceed();return}
   if(change&&!paint&&!confirm&&(hit(6)||hit(7))){change(wrap(crew+(hit(6)?-1:1),factions.length));return}
   if(fixed){if(direction==='ArrowLeft'||direction==='ArrowRight')turn(direction==='ArrowLeft'?-.27:.27);return}
   if(hit(0)){take();return}
   if(hit(4)||hit(5)){select(racks[wrap(racks.indexOf(category)+(hit(4)?-1:1),racks.length)]);return}
   if(hit(2)){if(paint)select(category,selected);else colour();return}
   const v=direction==='ArrowDown'?1:direction==='ArrowUp'?-1:0
   const h=direction==='ArrowRight'?1:direction==='ArrowLeft'?-1:0
   if(paint){
     if(v)activeDye=wrap(activeDye+v,3)
     else if(h){
       if(!activeDye)dye[0]=wrap(dye[0]+h*5,360)
       else dye[activeDye]=Math.min(100,Math.max(0,dye[activeDye]+h*5))
     }
     render()
   }else if(v){
     select(category,wrap(selected+v,stock(category).length))
     by('fcRows').children[selected]?.scrollIntoView({block:'nearest'})
   }
   else if(h&&racks.length>1)select(racks[wrap(racks.indexOf(category)+h,racks.length)])
 }
 function key(e){
   if(e.ctrlKey||e.metaKey||e.altKey)return false
   if(e.target.tagName==='INPUT'&&e.code.startsWith('Arrow'))return false
   if(e.target.tagName==='BUTTON'&&e.code==='Enter'&&e.target.matches(':focus-visible'))return false
   const codes={Space:9,Enter:0,NumpadEnter:0,Escape:1,Backspace:1,KeyC:2,KeyV:3,KeyQ:4,KeyE:5,KeyZ:6,KeyX:7}
   const dir=e.code.startsWith('Arrow')?e.code:''
   if(!dir&&!Object.hasOwn(codes,e.code))return false
   e.preventDefault()
   if(!e.repeat||dir){controls(false);command(dir,i=>codes[e.code]===i)}
   return true
 }
 function controller(dir,hit,rx,dt){
   if(Math.abs(rx)>.12){turn(rx*dt*.00234)}
   if(dir||[0,1,2,3,4,5,6,7,9].some(i=>hit(i))){
     if(!pad)controls(true)
     command(dir,hit)
   }
 }
 function dispose(){
   stop=true;observer.disconnect()
   cancelAnimationFrame(drawing)
   finishFit()
 }
 if(fixed){
   root.classList.add('fixed')
   for(const el of root.querySelectorAll('.fcTabs,#fcRows,#fcColour,.fcSale'))el.hidden=true
   info.innerHTML='<span>Current outfit</span><strong>ORIGINAL <b>Equipped</b></strong>This is the only outfit for this faction.'+(next?' Continue to choose your loadout and map.':'')
 }
 render()
 return {back,key,controller,dispose}
}
