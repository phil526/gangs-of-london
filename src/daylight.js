import * as T from 'three'
import {shadowDrift} from './sky.js'

export const times=['day','evening','night']
// Only deliberate time preferences override the night service.
export const defaults=Array(14).fill('night')

// The main light, bounced light, background and atmospheric haze describe
// a single scene. Dynamic actors and static architecture use the same rig.
function rig(sky,ground,fill,key,tint,background,fog,density,hands,direction){
 return {sky,ground,fill,key,tint,background,fog,density,hands,direction}
}
const presets=[
 // Crown Arcade, under the glass roof.
 [null,
  rig(0xf4c2ab,0xd59875,1.51,2.08,0xffb463,0xd68058,0xb88374,.013,.52),
  rig(0x99b3e0,0x9c8391,1.14,1.24,0xb1cdff,0x182541,0x3b374b,.017,.39)],
 // Brixton High Street.
 [null,
  rig(0xd5bbcc,0xc88e72,1.57,2.25,0xffb261,0xf4ad74,0xbc806b,.014,.52),
  rig(0x9fbfe9,0x817e9f,1.09,1.14,0x90b6ff,0x0e1b37,0x253756,.019,.4)],
 // Camden Vale. The 1.27 and 1.26 station rigs are Daytime and Evening.
 [null,
  rig(0xfffaf2,0x9f9aa4,1.92,1.03,0xfff5df,0x101821,0x222026,.032,.31,[-2,6,1]),
  rig(0xbfdcff,0x768cae,1.63,.95,0xdceaff,0x060e1b,0x102543,.037,.35,[-2,6,1])],
 // Chinatown's original scene is at night.
 [rig(0xc9dfff,0xdbc7b6,1.96,2.35,0xffedd0,0xcaddf1,0xaebed1,.011,.7,[-4,10,-6]),
  rig(0xbebadc,0xd19880,1.69,2.15,0xffaa6a,0xf5ad7c,0xab776d,.014,.57,[2.4,4,-9]),null],
 // Grahame Rise, with cooler light in the shadow of the towers.
 [null,
  rig(0xcbbed3,0xc39384,1.54,2.36,0xffac63,0xe79a70,0xae7f72,.011,.56),
  rig(0x9bc0e9,0x81879b,1.18,1.17,0x9bbcff,0x0a1933,0x263851,.016,.44)],
 // Trafalgar Square, open sky over pale stone.
 [null,
  rig(0xdeb9c0,0xd69475,1.58,2.21,0xffb366,0xf2aa78,0xc69079,.0105,.61),
  rig(0xa1bde0,0x878695,1.04,1.07,0x8cb5ff,0x0f1d39,0x28364b,.014,.45)],
 // Hyde Park. Warm light through the canopy, green bounce from the lawn.
 [null,
  rig(0xdbc2cb,0xc3a376,1.64,2.34,0xffb964,0xffbc80,0xbe8f73,.011,.61),
  rig(0xa3c7ed,0x778e89,1.25,1.19,0xa0caff,0x0b1b32,0x253e50,.015,.48)],
 // Westfield. Cool concrete and open sky above the fluorescent lower deck.
 [null,
  rig(0xc6c1db,0xbd9e91,1.73,2.16,0xffa961,0xf5a170,0xad7c78,.011,.62),
  rig(0xacc8ee,0x7d8ba9,1.34,1.24,0x9ebeff,0x0d1d36,0x243754,.014,.53)],
 // King's Cross brick, cool reflections and a warm canal-side sunset.
 [null,
  rig(0xf3c5ca,0xc58b6e,1.62,2.37,0xffbc75,0xf7ae79,0xc99074,.0105,.63,[-6,4,-9]),
  rig(0xa4c8ec,0x8c86a2,1.22,1.21,0x9ac3ff,0x10243e,0x334962,.014,.47)],
 // Soft courtyard bounce between the Hackney blocks.
 [null,
  rig(0xc9c4ea,0xc99389,1.67,2.26,0xffa25c,0xe89678,0xa47d88,.011,.59,[7,5,6]),
  rig(0x94bee7,0x8b8ea5,1.28,1.15,0x98b8ff,0x101e39,0x293f58,.015,.46)],
 // Regent Quarter. Warm shop light on Portland stone under a deep blue sky.
 [null,
  rig(0xe9c3c4,0xcc9877,1.6,2.3,0xffb56a,0xeea678,0xbf8d78,.0095,.6),
  rig(0xa6bfe8,0x9c8b86,1.24,1.1,0x9dbcff,0x0f1c3a,0x2c3a52,.0115,.47)],
 // Soho Roof Gardens, open to the sky above the glow of the streets.
 [null,
  rig(0xe0c0cf,0xc89a80,1.7,2.4,0xffb061,0xf2a56f,0xbd8c80,.0085,.63),
  rig(0x9fbdeb,0x94818a,1.3,1.22,0xa5c4ff,0x0e1a38,0x283852,.0105,.48)],
 // Alderwick Estate. Sodium light on wet brick under a deep blue evening.
 [null,
  rig(0xd2bcc8,0xc4957c,1.62,2.05,0xffa965,0xdf9270,0x9c7674,.0105,.56),
  rig(0x9dbce8,0xa68b72,1.42,.92,0x9fbaff,0x101e3c,0x26364f,.0125,.47)],
 // Brent Cross Galleria. Warm terrazzo indoors, the sky only through the vault.
 [null,
  rig(0xf6dcc4,0xd9b08c,1.98,1.35,0xffc98e,0xc9826b,0xa78474,.0075,.6),
  rig(0xffe6c6,0xc7a27e,2.02,.82,0xffdcae,0x0d1a36,0x413a44,.0082,.55)]
]

export function prepareLight(stage,venue){
 const data=stage.userData
 const sun=stage.children.find(o=>o.isDirectionalLight)
 const hemi=stage.children.find(o=>o.isHemisphereLight)
 const original=rig(hemi.color.getHex(),hemi.groundColor.getHex(),hemi.intensity,sun.intensity,sun.color.getHex(),
   stage.background.getHex(),stage.fog.color.getHex(),stage.fog.density,[.61,.68,.64,.49,.74,.82,.78,.76,.81,.78,.8,.83,.72,.7][venue],sun.position.toArray())
 // Uniform objects stay bound to the cached meshes across rematches.
 const lights=data.architecture={
   skyBounce:{value:new T.Color()},groundBounce:{value:new T.Color()},
   lightTint:{value:new T.Color()},lightDir:{value:new T.Vector3()}
 }
 let last
 data.relight=phase=>{
   const preset=presets[venue][phase]||original
   if(phase!==last){
     last=phase
     data.timeOfDay.value=phase
     const [x,z]=shadowDrift(venue===0,phase)
     sun.position.fromArray(preset.direction||[-x,1,-z])
     sun.updateMatrix()
     sun.color.setHex(preset.tint);sun.intensity=preset.key
     hemi.color.setHex(preset.sky);hemi.groundColor.setHex(preset.ground);hemi.intensity=preset.fill
     lights.skyBounce.value.copy(hemi.color).multiplyScalar(hemi.intensity/Math.PI)
     lights.groundBounce.value.copy(hemi.groundColor).multiplyScalar(hemi.intensity/Math.PI)
     lights.lightTint.value.copy(sun.color).multiplyScalar(sun.intensity/Math.PI)
     lights.lightDir.value.copy(sun.position).normalize()
     stage.fog.color.setHex(preset.fog);stage.fog.density=preset.density
     stage.background.setHex(preset.background)
     if(data.lampHalos)data.lampHalos.visible=phase!==0
     data.updateShadows?.(phase)
     data.updateLocalTime?.(phase)
   }
   return preset.hands
 }
}
