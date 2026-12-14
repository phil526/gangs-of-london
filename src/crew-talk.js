// Callers are indexed by the player's crew. Civilians in Open World never
// enter this roster. Police recordings are indexed by the number in sight.
import {factions} from './factions.js'

const calls=[
 [
  "Control, one male spotted. Over.",
  "Control, two males spotted. Over.",
  "Control, I've got three males in sight.",
  "Four males spotted, Control.",
  "Control, I've got five males in sight."
 ],
 [
  "Yo, mandem, the police are here!",
  null,
  "Bruv, them Old Boys are back!",
  "Yo, it's the Triads, fam!",
  "Oi, the Travellers are here!",
  "Oi, it's the Spice Boys!",
  "Yo, it's E Block, fam!",
  "Oi, bruv, it's the Turks!"
 ],
 [
  "Here we go, lads. It's the Old Bill!",
  "Look lively, lads. Roadmen!",
  null,
  "Oi, lads, it's the Triads!",
  "Travellers, lads. Here we go!",
  "Spice Boys, lads. Sunday best!",
  "E Block, lads. Game on!",
  "It's the Turks, boys!"
 ],
 [
  "Police. You seeing this?",
  "Roadmen. Here they come.",
  "Old Boys. I'd know those caps anywhere.",
  null,
  "Travellers. I see them.",
  "Spice Boys. Right on cue.",
  "E Block. There they are.",
  "The Turks. Right on time."
 ],
 [
  "Ah, lads, it's the police!",
  "There's the Roadmen now, lads.",
  "Would you look at that! The Old Boys.",
  "Here come the Triads, lads.",
  null,
  "Spice Boys, lads. Fancy seeing you here!",
  "Look who's here, lads. E Block!",
  "Ah, lads, it's the Turks!"
 ],
 [
  "Lads, the police just turned up.",
  "Roadmen, boys. Right on time.",
  "It's the Old Boys. Love the hats.",
  "Triads, boys. Here we go.",
  "The Travellers just showed up.",
  null,
  "Boys, E Block just showed up!",
  "It's the Turks, lads. Right on cue!"
 ],
 [
  "Police. There goes the quiet night!",
  "Roadmen, lads. You clocked them?",
  "Here come the Old Boys!",
  "Triads. Right on schedule.",
  "Travellers. See them, lads?",
  "Spice Boys. Dressed for the occasion!",
  null,
  "It's the Turks. Here we go!"
 ],
 [
  "Oi, police! Everyone seeing this?",
  "Roadmen. Knew I heard you lot!",
  "Old Boys. Recognise the hats?",
  "It's the Triads, boys!",
  "Travellers, mate. There they are!",
  "The Spice Boys just rocked up!",
  "E Block, boys. Here we go!",
  null
 ]
]
const answers=[
 ["Received. Standing by.","Copy that. Control out."],
 ["Yeah, fam. I see 'em.","I clocked 'em, bruv."],
 ["Right you are, son.","Yeah, I've seen 'em, mate."],
 ["Got it. Eyes on.","Yeah. Right there."],
 ["Aye, I've seen them.","I see them. Grand."],
 ["Yeah, mate. Hard to miss.","Right, boys. Show time."],
 ["Yeah, I've got them.","Seen them, mate."],
 ["Yeah, I see them.","Already clocked it, mate."]
]
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const available=(a,t)=>!a.dead&&!(a.stunUntil>t)

// A report belongs to a single witness. Two teammates looking round
// different corners must never double-count the same rival.
export function spot(actors,time,sight,used){
 const player=actors[0],f=player.faction
 if(!available(player,time))return
 const radio=f===0
 let selected,range=Infinity
 for(const mate of actors){
   if(mate===player||mate.team!==player.team||!available(mate,time))continue
   const d=dist(player,mate)
   let count=0,rival
   for(const other of actors){
     if(other.team===mate.team||other.dead||dist(mate,other)>30||!sight(mate,other))continue
     count++;rival=other.faction
     if(!radio)break
   }
   if(!count||count<(selected?.count||0)||count===selected?.count&&d>=range)continue
   const index=radio?count-1:rival
   const line=calls[f][index],key=radio?'radio'+index:'call'+f+index
   if(!line||used.has(key))continue
   selected={speaker:mate,key,line,count}
   range=d
 }
 return selected
}

export function answer(actors,time,caller,index){
 const player=actors[0],f=player.faction
 if(!available(player,time))return
 // Control answers over the radio. Crews need a second living teammate.
 let speaker
 if(f!==0){
   for(const a of actors){
     if(a===caller||a===player||a.team!==player.team||!available(a,time))continue
     if(!speaker||dist(a,player)<dist(speaker,player))speaker=a
   }
   if(!speaker)return
 }
 return {speaker,key:'copy'+f+index,line:answers[f][index]}
}

export function label(f,speaker){
 return factions[f].name+' · '+(f===0?(speaker?'RADIO':'CONTROL'):factions[f].names[speaker.n].toUpperCase())
}
