import * as T from 'three'
import {character} from './cast.js'
import {visibleLook} from './clothes.js'
import {cutFor} from './fleece.js'
import {retire} from './fitting-room.js'

export function costume(a,wear,scene){
 const active=visibleLook(a.faction,wear)
 if((active?.join()||'')===(a.wear?.join()||''))return
 const old=a.char,next=character(a.faction,a.n,active)
 const root=next.a
 root.position.copy(old.a.position)
 root.rotation.copy(old.a.rotation)
 root.visible=old.a.visible
 root.add(a.marker)
 scene.add(root)
 a.char=next
 a.wear=active
 retire(old)
}

// Undercover: wear a rival's whole look for a while. The real character is kept
// aside, so ending it restores exactly what was there.
export function disguise(a,as,scene){
 if(!as&&!a.alias)return
 const old=a.char,next=as?character(as.faction,as.n,as.wear):a.ownChar
 if(as&&a.alias)retire(old)
 next.a.position.copy(old.a.position)
 next.a.rotation.copy(old.a.rotation)
 next.a.visible=old.a.visible
 next.a.add(a.marker)
 scene.add(next.a)
 a.char=next
 if(as){
   if(!a.alias){a.ownChar=old;old.a.visible=false}
   a.alias=as
 }else{retire(old);a.alias=a.ownChar=null}
}

const sleeves=new WeakMap()
export function jacket(gun,wear){
 const cut=cutFor(wear)
 const id=cut?.id||0
 const colour=cut&&new T.Color(cut.cuff)
 if(gun.clothing===id)return
 gun.clothing=id
 gun.root.traverse(arm=>{
   const original=arm.userData.wardrobe
   if(!original)return
   for(const part of arm.children){
     const c=part.geometry?.attributes?.color
     if(!c)continue
     if(!sleeves.has(c)){
       const indices=[]
       for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-original[0])+Math.abs(c.getY(i)-original[1])+Math.abs(c.getZ(i)-original[2])<1e-5)indices.push(i)
       sleeves.set(c,indices)
     }
     const rgb=colour?colour.toArray():original
     for(const i of sleeves.get(c))c.setXYZ(i,...rgb)
     c.needsUpdate=true
   }
 })
}
