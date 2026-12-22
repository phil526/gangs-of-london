# The Dons of London 1.72.0

[Play on Trocadero Arcade](https://www.trocaderoarcade.com/gangs-of-london/?v=1.72.0) or open index.html in a WebGL 2 browser. All assets are embedded. A desktop with hardware acceleration is recommended.

## In 1.72.0

**Turf War is a new mode.** Two crews fight over one zone that moves every minute. The crew with more people in it scores a point a second, level numbers stop the count, and KOs score nothing. First to 100, or whoever leads after four minutes. It is on the nine levels that have Team Deathmatch, under Map and rules, with bots or in a private room. A ring on the ground, a line under the clock and the map show where the zone is and who has it.

**There is a practice range.** It is on the loadout screen: P on the keyboard, the left stick button on Xbox, or a tap. Five rivals walk to and fro in Trafalgar Square, from 9 to 42 metres away, and never shoot. It is always daytime there. Pause to pick any gun, grenade, melee weapon or killstreak, including ones not unlocked yet. Grenades and killstreaks come back by themselves. Nothing there counts towards XP, gun parts, challenges or cash, and bought grenades are kept for a real match.

The host owns the zone and the score. Everyone in a private room needs this version. It does not connect to 1.71.0 or earlier.

src/turf.js holds the mode. The range is in src/game.js under Practice range. Run node turf-smoke.cjs to check both.

## In 1.71.0

**Guns have parts.** KOs with a gun unlock its parts at 5, 15, 30 and 50: a sight, a grip, a suppressor and a bigger magazine. Two can be fitted at once, in the loadout, with R, RT or a tap. No part changes how much damage a gun does. A suppressor makes the shot quieter and the flash smaller, and whoever is hit gets no arc showing where it came from. The sniper keeps its own scope, the sawn-off and crossbow take only a sight and a grip, and the Dual Uzi has no hand free for one.

**Every crew has a perk.** It is shown on the crew screen and in the loadout, and bots have it too. Police shake off flashes, stuns and gas a third sooner. Roadmen sprint 5% faster. Old Boys take 20% less from explosions. Triads swap weapons a quarter faster. Travellers swing melee weapons 20% faster. Spice Boys start healing after 3 seconds, not 4. E Block show on the map only from close by, and bots react to them later. Turks have 15% less kick. Tech Bros' pings last 7 seconds, not 4. Punks reload 12% faster.

**Three challenges a day.** They are on the title screen, pay 300 to 500 XP each, and count in any match. The date picks them, and none asks for a gun you have not unlocked.

In a private room a guest tells the host which parts are fitted, once a round. The host works out magazine, reload and swap times from that itself, so nothing else can be claimed. Everyone in a private room needs this version. It does not connect to 1.70.0 or earlier.

Resetting XP also resets gun parts. src/attachments.js, src/perks.js and src/challenges.js hold the rules. Run node gear-smoke.cjs to check them.

## In 1.70.0

**You can climb over low things.** Run at a counter, a barrier, a planter or a car bonnet and jump to go over it. It works on all sixteen levels with keyboard, Xbox and touch. The top has to be within 1.32 metres of your feet, and there has to be open ground behind it that could be walked to anyway. You cannot shoot until you land. Bots still walk round.

**Bots on your side answer your markers.** Ping a rival or a spot on the ground and the two nearest bots go there, with their names on screen. In a private room this works for guests too: the host checks the marker and sends bots from the guest's own crew.

**Bots work together.** They help a teammate who is already in a fight, and one who gets too far ahead slows for up to four seconds so the others can catch up. In Stash Run two of them stay with whoever has the bag. What bots can see, and how well they shoot, has not changed. Deathmatch has no teams, so none of this applies there.

Everyone in a private room needs this version. It does not connect to 1.69.0 or earlier.

src/vault.js holds the climbing and src/squad.js the teamwork. Run node climb-smoke.cjs and node squad-smoke.cjs to check them.

## In 1.69.0

**The controller helps you aim.** The right stick slows down over a rival in plain view, up to 45 metres away. It never moves the aim or fires for you, and it ignores teammates, anyone behind a wall or smoke, and an undercover officer. Choose Off, Light, Normal or Strong under Settings. Mouse, keyboard and touch are unchanged.

**The controller shakes.** Each gun has its own kick, and you feel hits, knock-outs and grenades going off nearby. Choose Off, Light or Full under Settings. The browser and the pad both have to support it.

**You can see who is shooting you.** A red arc around the crosshair marks where each shot came from for 1.7 seconds and holds its place as you turn. Up to four rivals show at once. It replaces a marker that was gone in under half a second.

All three work for the host and for guests in a private room. Private rooms on this version still connect to 1.67.0 and 1.68.0.

src/pad-feel.js holds the aim help and rumble, and src/hit-arcs.js the arcs. Run node pad-feel-smoke.cjs to check them.

## In 1.68.0

**The eleven new killstreaks have been redrawn.** What they do has not changed.

- The Getaway is a claret saloon with chrome, an interior and a driver, and the gunman leans out of the window. The moped carries two riders.
- Wall of Sound and Boom Car have speaker cones that move, level meters and rings of sound on the ground.
- Ride Out brings three hooded riders on electric bikes. They now keep apart instead of riding through each other.
- Lights Out shows rivals as green silhouettes, and Hacked projects flickering figures from the ground.
- Tow Job has a pickup that brings a polished caravan and drives off where there is room. The steel sheets have sandbags at the ends.
- The Cleaner wears a long hooded coat, and the Armed Response officers carry clear shields.
- Safe House has a shutter that opens on a lit kitchen. Bounty has a spinning coin, falling notes and a mark on the ground.

The models are prepared while the match loads, so the picture does not stutter when a call comes in.

Private rooms on this version still connect to 1.67.0.

## In 1.67.0

**Eleven new killstreaks.** Every crew has a second one of its own, and any crew can put up a Bounty. Pick yours in the Killstreak row of the loadout. Bots use them too. They still take five KOs in one life, and a call that cannot go ahead is kept.

| Crew | Killstreak | What it does | How to beat it |
|---|---|---|---|
| Old Boys | The Getaway | A claret saloon drives through for 9 s with a gunman at the window. A moped comes instead where a car will not fit. | Shoot it. It has 600 health, and the moped 350. |
| Punks | Wall of Sound | A stack of amps spoils the aim of rivals within 9 m, for 14 s. | Smash it, or keep a wall in between. |
| Roadmen | Ride Out | Three riders each push past rivals and take a grenade for the caller, for 10 s. | Shoot the riders. |
| Triads | Lights Out | The lights go down for 10 s, and rivals in view are outlined for the caller’s side. | Stay out of sight or fight close. |
| Travellers | Tow Job | A caravan blocks the way for 20 s and stops bullets. Steel sheets go up indoors. | Go round it, or use three grenades. |
| Spice Boys | Boom Car | Each bass drop shows rivals within 16 m through walls, for 14 s. | Smash the car or the speaker. |
| E Block | The Cleaner | A hitman walks after the rival with the most KOs for 20 s. | Shoot back. |
| The Turks | Safe House | A serving hatch or a cart heals the caller’s side and refills guns and grenades once each, for 15 s. | Watch the counter. |
| Tech Bros | Hacked | Rival maps show false dots and their calls take 3 s longer, for 12 s. | Trust your eyes. |
| Police | Armed Response | Two shield officers walk forward for 14 s. | Get round the side, or use grenades. |
| Any crew | Bounty | Marks the top rival for 20 s. Taking them down pays £150 at the end of the match. So does surviving. | Survive. |

A player can earn two bounties a match. It is match cash only.

Private rooms on this version only connect to 1.67.0. Everybody needs to refresh the page first.

## In 1.66.0

**The windows at Alderwick Estate are real.** You can see and shoot through every one, from the balconies into the flats and out of the back onto a street of terraced houses. The glass smashes and leaves jagged edges in the frame for a minute. Grenades go through it, and a blast breaks what is near. Nobody can climb through.

**The televisions are on.** Each home has the football, the news, a cartoon or somebody's racing game. Shoot one and the screen cracks and goes dead.

**The launderette is open.** Eight washing machines and four dryers turn, spin and count down, with a hum when you are close. Their doors and the shopfront smash. In the courtyard there are now a phone box, a skip, a moped, a climbing frame, pigeons and puddles.

**You can see the way out at Brent Cross.** A panel in the shop's colour was drawn across each opening between the shops and the staff corridors, so an open doorway looked like a solid door. The panels have gone. Every way through has a frame, a door latched back, a lit sign and arrows on the floor.

**The shops at Brent Cross are worth a look.** There are 30 new mannequins in eight outfits, clear windows, price tickets, headers and tills, and each shop has something of its own, from listening posts to a toy train. The mannequins, windows and screens all smash.

**Bots no longer get stuck on a balcony.** At one corner of the flats a bot could walk into the wall for a minute or more, trying to reach somebody on the other side.

The walls and the list of things that break have changed, so private rooms on this version only connect to 1.66.0. Everybody needs to refresh the page first.
## In 1.65.0

**The flats at Alderwick Estate make sense.** Each of the twelve now has a hall, a bedroom or dining room, a porch, a kitchen, a bathroom and a living room, all closed on every side with doorways between them. There are panelled doors, skirting, tiled bathrooms with a bath, basin and toilet, made beds, and a light in every room. The ground floor has a youth club and a caretaker's office laid out the same way. Bots and players can use every room.

**Doors stop bullets.** Every door at Alderwick is now as solid as it looks, for players and bots alike. A white board that closed off the launderette's side door, but let people and shots straight through, has gone.

**The stairs are clear.** A lamppost stood in the middle of each flight. The light now comes from lamps on the tiled walls. The concrete beams that floated at head height in the passages at the ends of the estate have gone too.

**Far less flickering.** Walls, door frames, tiles, mats and signs that shared the same spot no longer fight to be seen. Railings, frames and other thin edges are smoother on both Deathmatch levels, unless picture quality is under 70% or the computer is struggling, and corners on every level have lost their dashed shadows.

The walls have moved, so private rooms on this version only connect to 1.65.0. Everybody needs to refresh the page first.
## In 1.64.0

**Brent Cross Galleria is a close fight too.** Its nine bots now bring the same mixture of guns as Alderwick's, from shotguns to one sniper, and run in through the shops and up the stairs and escalators to use them. In test matches the typical KO went from about 12 metres to 4 on Normal, and from 23 to 4 on Very Hard, where about six in ten used to be sniper shots.

The team levels play as before. This version plays with 1.59.0 to 1.63.0 in private rooms, and the host's version decides how the bots behave.

## In 1.63.0

**Alderwick Estate is a close fight.** Each of the nine bots brings its own gun and keeps it for the match: two Thames shotguns, a sawn-off, one sniper, two Uzis, a Skorpion and two SW9s. Who gets which changes every match, and you can see the gun in their hands.

**They come to you.** A bot that spots somebody runs in, up the stairs or through a flat if it has to, and fires on the way. Shotguns want to be within a few steps and nobody but the sniper fires from further than 16 metres. The sniper still takes the odd long shot, uses cover, and draws a pistol when you get close. In test matches the typical KO on Normal went from about 16 metres to 4.

**Fewer grenades from Very Hard bots.** On every level, a bot has one frag a life instead of two, and after any bot throws one they all hold off for at least 14 seconds.

All four difficulty levels fight up close at Alderwick. Apart from the grenades, the other levels play as before, Brent Cross included. This version plays with 1.59.0 to 1.62.0 in private rooms, and the host's version decides how the bots behave.

## In 1.62.0
**Music under the fighting.** The two Deathmatch levels now have the desktop game's background tracks: [Rear View](audio/rear-view.mp3) at Alderwick Estate and [Night Rate](audio/night-rate.mp3) at Brent Cross Galleria. The track starts when the fighting does, stops for a pause and picks up from the same place, and makes way for the result. **Settings → Music** sets its volume, and it sits at about half the level of the menu music so footsteps and gunfire stay clear. The other levels keep their street sounds, as on the desktop. This version plays with 1.59.0 to 1.61.0 in private rooms.

## In 1.61.0

**Alderwick Estate looks lived in.** The courtyard is cracked council paving with puddles, moss and weeds. Litter gathers along the walls and round the bins, with leaves under the tree, graffiti, posters, fly-tipping, and bikes, pots and washing outside the front doors. The stair tiles are chipped.

**Each of the eight flats belongs to somebody.** They have their own wallpaper, carpets and curtains, bookshelves, a kitchen in use, a television, coats and shoes by the door, and things left on the floor. Three are bedsits. On the ground floor, the caretaker has a workshop and the youth club has its trophies and darts.

**Brent Cross Galleria is stocked.** All eight shops sell something you can recognise, from trainers and records to lamps and toys. The food hall has real packets on the shelves and crates of fruit. The floor is chipped terrazzo, the walls and pillars are honed stone, and there are banners, trailing plants, posters, benches, a cash machine and dropped receipts.

The walls, floors and cover are exactly where they were, and nothing new gets in the way of a player or a bullet. Shop windows still break. Both levels draw about as quickly as the others. This version plays with 1.59.0 and 1.60.0 in private rooms.

## In 1.60.0

**A new Kill Cam.** It now watches from over the attacker’s shoulder instead of through their eyes. A yellow marker shows which one is you until you hit the floor, and the bar at the top names the weapon that got you, including grenades and killstreaks. The camera changes shoulder to avoid a wall, and only looks through their eyes when there is no room behind them. You also hear their shots.

**The moment before it** loses its colour almost at once, with dark red drops around the edges of the screen, heaviest on the side the shot came from. A few run down the glass. **Settings → Blood on screen** has Light, Moderate and Gore. Turning blood effects off, or asking your device for reduced motion, keeps the grey and hides the drops.

**Spoken level intros.** The flight over each level now has the desktop game’s sound: a rush of air and a station chime, then a radio voice with the mode and the goal, such as [first team to 30 points](audio/brief5.mp3). Attackers and defenders in Stash Run hear [their](audio/brief20.mp3) [own](audio/brief21.mp3) orders. There is a line for every score target, for points and for kills. Deathmatch has [the flight sound](audio/flight-cut.mp3) on its own, because the lines speak to a team. **Settings → Team voices** sets the voice, and skipping the flight stops it. Run `node level-intro-smoke.cjs` to check them.

**Final Kill.** If you are the last one knocked out in a round, you see that replay before the results.

You still come back after the same time as before, and can skip with Space, Enter or A. A guest can play this version with a host on 1.59.0.

## In 1.59.0

**Deathmatch: ten players, every player for themselves.** Two new stages, each on three floors. Look for the red and white squares on the map.

| Stage | Where you fight |
| --- | --- |
| **Alderwick Estate** | Two brick blocks of flats face a wet courtyard. Run the balconies, cut through a flat by either door, or cross the north bridge and the drying deck. The launderette, ball court and youth club are at the bottom. |
| **Brent Cross Galleria** | A shopping centre after closing. Two moving escalators and four stairwells link the clock court, eight shops, the food hall and the food terrace under a glass roof. |

- The first player to 30 KOs wins. There is no clock, and the goal is the same whatever you set for team matches.
- The board shows your score, the best rival and the goal, with a warning at three to go and at match point.
- Ten different crews take part, one player each. There are no teammates, so there are no assists and no crew skulls.
- The scoreboard and results rank all ten players by KOs, then fewer outs, then best streak.
- You come back somewhere open that rivals cannot see. All ten killstreaks work, and yours are against everybody else.
- Private rooms have ten single seats. Empty seats are filled by AI players.
- Bossman’s has no counter on these two stages. The shop is still on the results screen.

Private matches need everyone on 1.59.0, so refresh the page before joining. Every other stage keeps its teams and rules.

Run `node deathmatch-smoke.cjs` for full matches, returns, floors and killstreaks, and `node deathmatch-online-smoke.cjs` for a host and a guest in a private room.

**Also fixed:** the time of day in Settings was blank when you paused a Stash Run at Regent Quarter or Soho.

## In 1.58.0

**New killstreaks for the Police and Tech Bros.** Pick one in the Killstreak row of the loadout. Each crew remembers its own choice. Every call still takes five KOs in one life, and a call that cannot go ahead is kept.

| Crew | Killstreak | What it does |
| --- | --- | --- |
| Police | Eye in the Sky | The helicopter, as before. |
| Police | **Undercover** | A burst of smoke, then you look like a rival for 20 seconds. Their bots, radar and markers take you for one of their own. Shoot one of them and that rival fights back for a moment. You keep your own team, score and stash rights. |
| Police | **Call for Backup** | A dark blue carrier backs in beside you. Four riot officers form a shield line one metre ahead and hold it for ten seconds. Nobody on either side can shoot or walk through it. |
| Tech Bros | Dead Signal | The phone hack, as before. |
| Tech Bros | **Frag, Flash or Smoke Drone** | A drone takes one matching grenade from your bag, flies to a rival and drops it. |

**Grenades, the stun gun and the Taser have new models** in your hand and in the air, to match the menu pictures.

**Stash defenders** come back 1.2 seconds later than before, at a different place each time. The game looks for somewhere open that attackers cannot see, away from the stash, live grenades and the last knock-out. Attackers and Team Deathmatch keep their timings.

**Fixed:** in third person, looking at glass, plants or furniture could break them.

Private matches need everyone on 1.58.0, so refresh the page before joining.

## In 1.57.1

**The menus show the new grenades and melee weapons.** The loadout, Bossman’s and the grenade shop now use the desktop game’s pictures of the frag, stun, smoke, tear gas and flash grenades, the stun gun, the Taser and all ten crew melee weapons. They share one sheet, `generated_images/gear.webp`. The older per-crew sheets are no longer embedded, so the page is about 1.4 MB smaller.

## In 1.57.0

**Match XP now has levels, and levels unlock the guns.** A KO pays 50 XP. A headshot or an assist adds 12.5. Every 5,000 XP is a level, and levels carry on past 35. Existing career XP is kept and counted at the new rate.

| Level | Career XP | Gun | Grenade |
| ---: | ---: | --- | --- |
| 0 | 0 | SW9, pistol | Frag |
| 5 | 25,000 | Skorpion | Stun |
| 10 | 50,000 | Thames shotgun | Smoke |
| 15 | 75,000 | Uzi | Tear gas |
| 20 | 100,000 | Sawn-off | Flash |
| 25 | 125,000 | Sniper | |
| 30 | 150,000 | Crossbow | |
| 35 | 175,000 | Dual Uzi | |

Free Play and Career are now one mode with one saved loadout. Locked items can be previewed and show the level they need. Guns bought before this release stay unlocked, and paid orders can still be collected. The stun gun and Taser still cost cash at Bossman’s. After each match, win or lose, an XP report shows the split, the level bar, new unlocks and the next target. The first press fills the bar and the next one continues.

**Three new guns.** The **Uzi** holds 24 rounds. The **Dual Uzi** holds 16 in each hand, fires them in turn, and closes both guns onto the sight when you aim. The **Thames** is a seven-shell lever shotgun that takes the old shotgun’s place. Its pellets keep full damage to 9 metres and fade to 46% by 26. The Thames and the pair have their own reload sounds. A kit can hold one of the Skorpion, Uzi and Dual Uzi. Every gun now has a black steel finish, most with walnut. Crew colours stay on the gloves and sleeves.

**Crew outfits.** The Police have Undercover (£850), Armed Response (£1,650), Met Constable (£1,150) and a free High Vis Patrol. The Roadmen, Spice Boys, E Block and The Turks share Redline (£1,200), North Seven (£1,400) and Kingsland (£1,750). One purchase of a jacket covers all four, and each crew remembers its own choice. Find them after picking a faction, or under **Crew outfits** at Bossman’s, where Z / X or LT / RT change crew. They show in matches, on the scoreboard and to everyone in a private room.

**Also new**

- **Crosshair** in Settings and Pause: Red Circle or Lined Target. It is saved for you alone.
- **Killstreak** row in the loadout: your crew’s call or None, saved for each crew.
- **Reset progress** in Settings from the title screen. It needs a fresh two-second hold and clears XP, cash, unlocks, orders and grenades. Clothes, cars and settings stay.

Private matches need everyone on 1.57.0 or later, so refresh the page before joining. As before, each browser keeps its own save, so a host cannot verify a guest’s level.

## In 1.56.0

**Two new places, each with Team Deathmatch and Stash Run.** They share the layouts of the desktop levels, including walls, cars, planters and lamps. Choose a place on the map, then pick a mode on its card.

![Regent Quarter](stops/10-night.jpg)

**Regent Quarter** is a Mayfair avenue at the end of the working day. A colonnade of lit shops runs the length of the west side, sixteen parked cars and vans break up the road, and bus shelters, kiosks and works give cover between them. The Crown & Finch on the east side has a switch for the shortcut through its shutter.

![Soho Roof Gardens](stops/11-night.jpg)

**Soho Roof Gardens** climbs from a car deck at each end up two timber ramps to a planted terrace, 3.4 metres higher. Light wells split the ramps into three lanes. There is a slatted pergola to the west and the Nightjar Club to the east, with the streets of Soho four floors below.

Extra cover changes with the mode, so Stash Run keeps clear routes round the bag and the exit. Every killstreak call works in both. Private matches need everyone on 1.56.0, so refresh the page before joining.

## In 1.55.0

**E Block has its own killstreak call, Two Up.** Five KOs in one life bring in a cobalt motorcycle with two riders in black helmets for ten seconds. The driver finds a clear lane and brakes near rivals. The passenger turns, raises an Uzi and fires short bursts, then they move again. The bike and both riders share 450 health, shown under the countdown. Rivals see **ENEMY BIKE** with the time left, and its health when it is close and in view.

Bullets, blades and blasts damage it. Flash and stun effects do not. KOs count for the caller but never towards the next call. If there is no safe space for a bike, the call is kept. E Block no longer borrows the dogs. Very Hard bots call it too, and half of a crew will shoot back at it. The six sounds include [the engine](audio/two-up-twin.mp3) and [its arrival](audio/two-up-ignition.mp3).

Private matches need everyone on 1.55.0, so refresh the page before joining.

## In 1.54.2

**Off the Lead** now has its own recordings. The call plays the handler’s [whistle](audio/dog-call.mp3), then the dogs are [let loose](audio/dog-loose.mp3) as the caller shouts one of two new ElevenLabs lines. The Roadmen have “[Dogs are out, fam!](audio/v1-dogs0.mp3)” and “[Off the lead, bruv!](audio/v1-dogs1.mp3)”. The Travellers have “[Go on, lads! Fetch!](audio/v4-dogs0.mp3)” and “[Mind your ankles, boys!](audio/v4-dogs1.mp3)”. Each dog has its own bark, [one](audio/dog-bark0.mp3) and [two](audio/dog-bark1.mp3), and barks faster near a rival. A [snarl](audio/dog-snarl.mp3) warns of a jump and there is a new [bite](audio/dog-bite.mp3). Roadmen and Travellers have them, in solo and private matches. **Team voices** and **Effects** in Settings control them.

## In 1.54.1

The grey screen after a KO now holds for two more seconds before Kill Cam. The replay is the same length, so a full wait is 6.6 seconds. Skipping Kill Cam puts you straight back in.

Every killstreak call now starts on a mobile. The caller lifts it in the free hand, dials and puts it away as the call lands. Everyone else sees it held to the caller’s ear. Aiming or firing brings the weapon straight back up.

The helicopter flies in ahead of the caller, lower, larger and with a stronger searchlight, by day and by night. It now covers Crown Arcade through the glass roof. The covered shop sides there and the lower level at Westfield get the radar sweep instead. The Tube is underground, so its call stays on radar only.

Kill Cam and the match highlight now replay the gunfight. Bullets, muzzle flash, gun smoke, impact sparks, grenade blasts and smoke clouds appear where and when they happened. The flash is timed from each shot, so a knife no longer sets it off.

Private matches need everyone on 1.54.1, so refresh the page before joining.

## In 1.54.0

**Match endings.** You get a warning at one minute, a second by second count from ten, and a call when either side is close to winning. The deciding moment holds for a second and a half with the result and final score before the podium or round board. Press A, B, Space, Enter or Escape, click or tap to skip it. Skipping never changes the score or your pay.

**Teammate skulls.** A white skull marks where each teammate went down, with the distance and a pointer at the edge of the screen. It stays there and on the map until that teammate is back. Your own KO flashes red and fades to grey until Kill Cam starts.

**Killstreak calls replace Rush Hour.** Five KOs in one life earn every crew one call. Press **E** or **LB / L1**, or tap the panel under the map. A KO clears a part-built streak but not a call you have earned. Only one call runs per side, and a refused press costs nothing. KOs made by a call do not build the next one.

| Crew | Call | Effect |
| --- | --- | --- |
| Police, Old Boys, Spice Boys | Eye in the Sky | A helicopter circles for 15 seconds. Its searchlight blinds rivals for two seconds and shows anyone in the open on your map. Roofs, cover and smoke block it. |
| Roadmen, Travellers | Off the Lead | Two bulldogs hunt separate rivals for 15 seconds. They crouch before each jump and can be shot, stunned or dodged. |
| Tech Bros, Triads, The Turks, Punks | Dead Signal | Jams the rival map for six seconds and shows you two still pictures of where they are. Their phones ring for ten seconds. |

The Rush Hour phone and its double points are gone. Every elimination now scores one in both Points and Kills.

**Stash Run** has separate sounds for a pickup, a delivery and a dropped bag, and tells attackers to bring it home and defenders to intercept near the exit. [Pickup](audio/stash-lift.mp3), [drop](audio/stash-drop.mp3), [delivery](audio/stash-bank.mp3), [Taser](audio/taser-impact.mp3), [flash ringing](audio/flash-ring.mp3) and [hacked phone](audio/hacked-phone.mp3) are new recordings. The other new cues are synthesised in the browser.

**Taser, flash and stun.** The Taser is a one-hit KO. The stun gun and stun grenade never are. A flash grenade blinds rivals in sight within about 12 metres for two seconds, with ringing ears. A stun leaves you able to move, with scrambled controls, for two seconds.

**Very Hard bots** swap between shotgun, SW9 and sniper by range, throw the odd frag when no teammate is near the landing point and use their faction's call. Easy, Normal and Hard are unchanged.

Run `node round-flow-smoke.cjs`, `node match-ending-smoke.cjs` and `node support-online-smoke.cjs` with Playwright to check all of this in single player, through the real menus and controls, and between a host and a guest. Set `PART` to one name, such as `streaks`, to run part of the first.

## In 1.53.1

**Blackfriars**, a bass, brass and grime instrumental, replaces First Pick on faction select, the outfit shop and the loadout screen.

## In 1.53.0

Choose your crew, try an outfit and set your loadout. The rival crew is picked at random. **Blackfriars** plays during selection. **Last Bus** plays after a loss. Listen to both under [Menu, lobby and match music](#menu-lobby-and-match-music).

Team Deathmatch starts at **30 points** by default. Stash Run takes **three deliveries** in one four-minute round. Choose the bot difficulty from Easy to Very Hard. Watch the warnings as time runs down or either side closes in. A headshot or an assist earns a bonus on the kill confirmation.

## Weapon slots and the grenade shop

Carry any two guns, one melee item and one grenade type. The primary and secondary rows list the same guns. Choosing the gun from the other row trades the pair. The melee slot takes your faction’s melee weapon, the stun gun or the Taser. Kits saved with an electric item or melee weapon in a gun slot move it to the melee slot and fill the gap with an available gun. A new player starts with the SW9 and pistol.

Tap **3**, **RB** or a grenade icon for a short throw of about 8 metres. Hold it to wind up and release to throw. A bar below the reticle fills in just over a second, for up to about 20 metres on the flat. A stun, a death, a menu or leaving the window drops the wind-up without using a grenade.

The **Grenade Shop** sells extras for your next round. Press **G** in Loadout, **J** on a round or match result, or **View / Create** on a controller. It uses the cash you earn in matches.

| Extra | Price each | Limit per round |
| --- | ---: | ---: |
| Frag | £100 | 3 |
| Stun | £75 | 3 |
| Smoke | £50 | 3 |
| Tear gas | £125 | 3 |
| Flash | £75 | 3 |

Extras add to the free grenades you get every life. The free ones are used first. Extras do not refill when you respawn, and unused ones are lost when the round ends. You can bring all five types into one round. Press **4** or hold **D-pad right** to choose the next type. An order stays saved if you go back, change your gear or reload before the round starts.

In a private room each player shops with their own wallet. The Ready countdown keeps running while a guest shops. The host fixes each guest’s extras at the start of the round, allows no more than three of each type and counts every throw. A wallet lives in its owner’s browser, so the host cannot check that a guest paid.

## The Dons of London and weapon audio in 1.52.1

The title, character studio, Open World loading screen and arcade listing now use **The Dons of London**. Existing bookmarks, progress and saved controls keep working. Build with Node 22, `npm ci` and `npm run build`. The build packs the six original menu images into lossless WebP and checks the decoded pixels.

The SW9, pistol, Thames, sniper, Skorpion, sawn-off and crossbow each have three close recordings, a distance recording and separate tails for outdoor streets, arcades, station tiles and the car park. Nearby rivals sound muffled through solid walls. An unloaded clip can fall back to a short cue while the browser decodes the recording. On foot in the West End, pistol shots and reloads use the same kit as matches.

**Settings → Effects** controls these recordings, melee contact, gadget launches, blasts and pings. The sounds are embedded for offline play. Run `node kit-audio-smoke.cjs` and `node audio-smoke.cjs` to check the weapon mix and input timing.

## Detection and quiet streets in 1.52

In a match, press **D-pad up**, **middle click** or **Z** to mark one rival or place a yellow waypoint for four seconds. A short orange triangle marks an exposed rival above their head. A clear contact in radar range, a confirmed crew hit within two seconds or your own ping can reveal them. Firing alone cannot. Smoke and walls hide the triangle immediately. The radar can hold the last known location until a hit or ping times out. Pings are personal, including in rooms. **LB / L1** answers a ringing phone and otherwise swaps weapons. **E** still answers on a keyboard.

Outdoor night matches have quiet distant traffic and occasional bird calls. Enter a building to soften the road sound. The station, arcade and park keep their own ambience. Use Effects volume to change this mix. Open World controls are independent.

## Faction and loadout in 1.51

Choose **Play Now** and pick your faction. A rival is drawn from the other nine. Continue through the outfit shop and press **Start Match** to use your gear immediately. Your first match starts in Chinatown at night. Every map defaults to night unless you set a preference. **Random** rolls one time of day for the match, including respawns and later rounds.

![Loadout with faction equipment and a night match in Chinatown](docs/loadout-151.jpg)

| In Loadout | Keyboard | Xbox | PS5 |
| --- | --- | --- | --- |
| Change category or item | ↑ ↓ or ← → | D-pad or left stick | D-pad or left stick |
| Previous or next map | Q / E | LB / RB | L1 / R1 |
| Toggle random lighting | T | Y | Triangle |
| Open map and rules | F | X | Square |
| Killstreak call | ↑ from Primary, then ← → | ↑ from Primary, then ← → | ↑ from Primary, then ← → |
| Grenade shop | G | View | Create |
| Start with this gear | Enter | A | Cross |

Your level decides which guns and grenades you can select. Collected gear stays available too. In a private room, the host sets the map and time. Guests have 30 seconds to make their own selection before their current choices are used.

| In a match | Keyboard / mouse | Xbox | PS5 |
| --- | --- | --- | --- |
| Primary / secondary | 1 / 2 or wheel | Tap Y | Tap Triangle |
| Draw melee item | V or 5 | Hold Y or click RS | Hold Triangle or click R3 |
| Throw, or hold and release for distance | 3 | RB | R1 |
| Next grenade type | 4 | Hold D-pad right | Hold D-pad right |
| Ping | Middle click or Z | D-pad up | D-pad up |
| Change view | Q | D-pad down | D-pad down |
| Change shoulder in third person | H | Tap D-pad right | Tap D-pad right |
| Killstreak call when ready | E | LB | L1 |

Hold the swap button for about a third of a second to bring out your melee item. Tap again to restore the last gun. Each grenade press throws one of your selected type and automatically brings your previous weapon back. Use the icons on touchscreens, and hold a grenade icon to throw further.

The seven projectile weapons have distinct kick and recovery curves. Short bursts rise gently, with less kick when aiming, crouching or prone. Returning to rest preserves your own look input. The open-world sidearm uses the same response. The operating system’s reduced motion preference suppresses the camera kick.

## Going prone in 1.50

**Hold crouch for 0.45 seconds** to lie flat. Release and use the movement controls to crawl. Tap once to rise into a crouch and again to stand. In matches, jump to get straight up. A quick tap during a sprint still starts a slide. Keep holding crouch through the slide to finish prone.

| Where | Keyboard | Xbox | Touch |
| --- | --- | --- | --- |
| Team Deathmatch and Stash Run | Hold C | Hold B | Hold Crouch |
| Open World on foot | Hold C | Hold B | Hold Crouch |

Your custom crouch binding works for both tapping and holding. The lower view, body animation and cover checks follow the same stance. Other players can see the crawl in multiplayer, Kill Cam and MVP highlights.

| Chinatown · Team Deathmatch | Piccadilly Circus · Open World |
| --- | --- |
| ![Two players prone in Chinatown, with the stance and grenade counts visible](docs/prone-chinatown.jpg) | ![A player lying flat in the West End](docs/prone-west-end.jpg) |

Choose **frag**, **stun**, **smoke**, **tear gas** or **flash** before deploying. Each life gives you two frags or one of the other types. A permanent upgrade raises that type to three when selected.

Bossman’s upgrades give three of the selected type each life. The base supply stays usable while an order awaits collection.

## Open World car chases in 1.49.1

You get 15 seconds of driving before traffic offences can trigger a pursuit. A nearby patrol gives you an amber warning above 55 mph. Slow down before the bar fills to cancel it. A single patrol follows you if a chase starts. The green **Losing Police** bar fills in two seconds when you pull away or turn out of sight behind a building.

## King’s Cross and Hackney in 1.49

Choose your crew and rivals, then look for two new stops on the purple line. Both are **5v5 Team Deathmatch** maps in solo and multiplayer. The layouts are fictional takes on the two London locations.

| Granary Square · King’s Cross | Pembury Estate · Hackney |
| --- | --- |
| ![Fountains lighting up at sunset beneath the Granary clock](stops/8-evening.jpg) | ![The fenced ball court and mural between the estate blocks](stops/9.jpg) |
| Run through four banks of pulsing fountains or follow the canal past the narrowboats. Power up the loom in Granary Works to open the central shutter. | Cross the ball court, pass the swings or take the side streets beneath the balconies. Turn on the E8 Radio display inside Pembury Social to open a shortcut. |

### Tech Bros and Punks

![Tech Bros and Punks in the Character Studio](docs/tech-punks.jpg)

* **Tech Bros** wear quilted gilets over collared shirts with jeans. Their five players are [Hugo](https://phil526.github.io/gangs-of-london/Cast.html?portrait=Hugo), Toby, Josh, Arun and Felix.
* **Punks** wear studded leather, spikes, piercings and tattoos. Their five players are [Spike](https://phil526.github.io/gangs-of-london/Cast.html?portrait=Spike), Sid, Dex, Kit and Riff.

Both crews are available on either side of every match. The 46 new ElevenLabs recordings include [Tech Bros spotting Punks](audio/call89.mp3) and [Punks spotting Tech Bros](audio/call98.mp3). In Open World, Josh and Kit take the first circuit’s new deliveries at Silicon Roundabout and Camden High Street.

### Open World phone snatching

| Rival riders | The eight-second countdown |
| --- | --- |
| ![Tech Bro and Punk rivals crossing Piccadilly with red phone markers](docs/rival-riders.jpg) | ![A rider takes a phone near Piccadilly Circus as the countdown starts](docs/phone-run.jpg) |

Start at Piccadilly and leave your car. Look for a **green e-bike** or an **orange scooter** on the pavement. You can switch rides at any time by stopping and getting off. Your parked car stays marked in blue.

| Action | Keyboard | Xbox | Touch |
| --- | --- | --- | --- |
| Leave the car, mount or dismount | F | Y | Vehicle button |
| Ride | WASD or arrows | Left stick | Pedals and steering |
| Snatch a phone on foot or riding | E | LB | Snatch |

Look for a **gold phone** over a pedestrian. Get close and tap Snatch. Keep the phone for **8 seconds** to bank **£75** in your Bossman’s wallet. Tech Bros on e-bikes and Punks on scooters compete for the phones. If a rival takes one, catch the red rider and snatch it back. Nearby police can join the chase. Getting stopped before the timer finishes costs you the phone.

## Sniper damage in 1.48.1

A full-health opponent takes **two body shots or one headshot** in solo and multiplayer matches. Each body hit deals 50 damage and a headshot deals 100. Health recovery still starts after four seconds without damage.

## E Block and The Turks in 1.48

Choose either crew as your side against a random rival in **Team Deathmatch** and **Stash Run**, solo or in multiplayer. Open **Play Now** or **Multiplayer → Host Match** to see all ten crews in the [crew selector](docs/crew-select.jpg).

![The five members of E Block and the five members of The Turks in Character Studio](docs/eblock-turks.jpg)

* **E Block** brings together [Milan](https://phil526.github.io/gangs-of-london/Cast.html?portrait=Milan), Viktor, Dima, Luka and Stefan. This Eastern European crew wears cobalt track jackets with twin white stripes, silver chains and an embroidered EB shield. The shield also appears on their blue boxing gloves.
* **The Turks** are [Emre](https://phil526.github.io/gangs-of-london/Cast.html?portrait=Emre), Kerem, Cem, Deniz and Ozan. The Turkish crew wears oxblood leather over open ivory shirts. Look for the gold sunburst on their lapels and amber cane.

The game includes 38 new ElevenLabs recordings for the two crews and their rivals. Hear [E Block spotting The Turks](audio/call67.mp3) and [The Turks spotting E Block](audio/call76.mp3). Micky voices E Block and Ali voices The Turks. The existing **Team voices** and **Dialogue captions** settings apply.

In **Open World**, open the route map to meet Milan in Moorgate or Kerem on Charlotte Street in the first circuit. The new jobs pay £225 and £250 before bonuses. Each circuit visits nine crews, with 36 destinations across four circuits.

## Kill feedback and XP in 1.47

[Watch two quick eliminations in Trafalgar Square](docs/kill-xp.mp4)

Each confirmed opponent kill earns **50 XP**. A gold counter and a small skull appear just above and to the right of your crosshair. Score again within 2.2 seconds and the counter adds the new XP to the previous award. Up to three lines show recent kills, including double and triple kills.

In Team Deathmatch, each line shows the amount added to your team's score. Each elimination counts once. In Stash Run you earn XP and see **Carrier Down** for stopping the carrier. Only the objective decides that round.

Open the scoreboard with **Tab**, **Xbox View** or a tap on the score to check match and career XP. Match XP carries across rounds and appears in the results. Career XP stays in this browser, or lasts for the session if saving is unavailable. XP is separate from cash and streak payouts. Open World has no match scoring.

## Controls and slide recovery in 1.46

Open **Controls** from the title screen or a paused match. Select an action to change it straight away. Choose **Show Xbox** for controller buttons. **Done** takes you back to the same spot, with changed bindings marked in green.

You can also open **Remap Controls** from either **Controls** or **Settings**. Choose **Keyboard & mouse** or **Xbox**, then select **Match**, **Driving** or **On foot**. Match covers both solo and multiplayer. The other two profiles are for Open World.

* Pick an action and press the new key, mouse button or controller button. An occupied input swaps the two actions. Scroll wheel directions work for cycling equipment.
* Use Escape or Xbox Menu to cancel a change. Reset restores just the current mode and device. Changes save automatically in this browser, with a session-only fallback when storage is unavailable.
* Under **Settings → Touch size**, adjust **Joystick** (80–160%) and **Action buttons** (80–150%) in 5% steps. Open Settings from the title screen or pause menu. In Open World, use the route map. Changes apply immediately and are saved in this browser. **Reset sizes** restores both to 100% without changing your other settings. Controls fit the available space on smaller screens.
* Pause and menu navigation stay fixed so you can always get back to Settings. Stick axes also stay fixed. The Controls screen and gameplay prompts show your current bindings.

To slide, tap crouch during a sprint. Keep moving with sprint active to run as soon as the slide ends. Release sprint or stop moving to stay in cover. Moving and sprinting again takes you straight out of cover. On Xbox, keep the stick tilted to continue a sprint or centre it to stop.

You can hold Aim and tap or hold Fire, then release either button independently. Short presses between rendered frames register once. On touchscreens, tap Aim to toggle it, then tap or hold Fire.

## Private multiplayer in 1.44

Select **Multiplayer** on the title screen, or press **View** on Xbox. Invite 1–9 friends to a 5v5 match. Play alongside them or take opposite sides. Bots fill the remaining places. **Play Now** still starts a solo match against AI. **Open World** stays single-player.

1. Choose **Host Match** and pick your faction. Check your loadout, map and lighting. Press **Create Room**.
2. Send friends the invite link or eight-character code. Opening the link fills in the code. Each friend presses **Join** and can select any free AI seat on either crew. On Xbox use the D-pad and A to enter the code, X to erase and Y to join.
3. The host presses **Start Match**. Each guest may change their loadout, buy extra grenades and press **Ready**. Press Tab or View during play to see live scores.
4. The host advances rounds and chooses **Rematch** or **Next Match** for everyone. Cash, purchases, sound and blood settings stay local to each player.

| Mode | Multiplayer maps |
| --- | --- |
| Team Deathmatch | Crown Arcade, Brixton High Street, Camden Vale Tube, Chinatown, Trafalgar Square, Granary Square, Pembury Estate |
| Stash Run | Grahame Rise, Hyde Park, Westfield Car Park |

Keep the host's tab active. Opening the menu leaves a network match running. If a guest leaves, a bot takes that seat. If the host leaves, the room closes. Set up the roster before starting as rooms lock when the first round loads. These are invite-only matches for friends, with no public matchmaking or host migration.

**Connection and privacy.** Play with people you trust and keep the code private. Hosting or joining uses PeerJS Cloud for signalling, with WebRTC data channels and the library's Google STUN and PeerJS TURN services. Direct peers may see each other's network addresses. No microphone, camera or account is needed. Restricted networks can block WebRTC. For a local test, open the same page in two visible windows of the same browser profile. The guest will try a local BroadcastChannel before using the online room service.

## Team radio and sound effects in 1.43

[Listen to the 36-second audio preview](docs/team-radio.mp3). The preview brings the clips closer together so you can hear the original six crews.

In a match, a teammate who spots a rival can start a short conversation. Police use the radio to report how many people one officer can see. Control acknowledges the report. The nine other crews recognise each rival by name, and a second teammate can answer. For example, the Roadmen call out [the Police](audio/call10.mp3) or [the Spice Boys](audio/call15.mp3).

* A sighting requires a living teammate with a clear view of a rival within 30 metres. Smoke, walls and separate floors affect what they can see. The radio count comes from a single officer.
* Each report takes an existing dialogue slot. If nobody spots a rival during the opening window, the crews trade their usual shouts. Exchanges have 24–38 seconds of quiet between them. A gang names its rival at most once per round. Police can make a second report if the count changes, after an intervening exchange.
* **Settings → Team voices** controls radio, acknowledgements and banter. **Dialogue captions** identifies the speaker and works with voices muted. **Effects** controls the new sounds alongside the original ones.

The 1.43 release introduced 42 voice clips and 14 effects from ElevenLabs. The weapon mix was revised in 1.52.1. All 310 current recordings play offline.

## Inside London in 1.42

| Chinatown on foot | Orbit Arcade in Piccadilly |
| --- | --- |
| ![Red lanterns over the wet street on the way to Lantern Hall](docs/lantern-street.jpg) | ![Neon cabinets, prize wheel and dance floor](docs/orbit-arcade.jpg) |

### Three West End venues

In **Open World**, open the route map with **M**, **View** on Xbox or a tap on the minimap. Pick a venue below Free Drive. Park nearby, get out with **F**, **LB** or **Get out** and walk through the lit doorway. Each building has a 28 × 28 metre floor and three activities. Step onto a glowing ring and press **E**, **Y** on Xbox or tap the action on screen.

* **Orbit Arcade, Piccadilly** — Spin the wheel, start a light show or play Star Run. Catch the moving star in the gold zone as many times as you can in 20 seconds.
* **Prism Gallery, Soho** — Pick a print, turn the sculpture and curate the three panels on the back wall.
* **Lantern Hall, Chinatown** — Light the lanterns, brew tea and strike the gong.

The route map tracks discoveries. Visits and your Star Run high score last for the current Open World session. You can explore during a delivery and return to your route.

### A new building on every match map

| Lotus House | The Palm House |
| --- | --- |
| ![Hanging lanterns and tea service in Lotus House](docs/lotus-house.jpg) | ![Glass roof and planting inside the Palm House](docs/palm-house.jpg) |

Near the middle of each map, look east for the **mint arrows** on the radar. Either side door leads inside. Follow the **gold diamond** to the power console and press **F**, **X** on Xbox or tap **Power On**. The display starts and a central shutter rises, opening a third route for both teams for the rest of the round.

| Stop | Visit | Power up | Look out for |
| --- | --- | --- | --- |
| Crown Arcade | Crown Clocks | Clock hands and gears | Art Deco crown under the glass roof |
| Brixton High Street | Brixton Sound | Spinning record | Electric Avenue lights and market signs |
| Camden Vale Tube | Lost London on the platform | Vintage carriage doors | Departure boards timed to passing trains |
| Chinatown | Lotus House in the east lane | Lantern display | Festival dragon above the street |
| Grahame Rise | Rise Boxing Club on the concourse | Swinging bags | NW9 murals and bunting |
| Trafalgar Square | Strand Gallery | Moving sculpture | Outdoor prints and flocks of pigeons |
| Hyde Park | The Palm House | Fountain | Bandstand instruments and butterflies |
| Westfield Car Park | Lane Eight on P1 | Bowling lane | Deck counts and a passing train |
| Granary Square | Granary Works | Weaving loom | Fountains, narrowboats and a gasholder |
| Pembury Estate | Pembury Social | E8 Radio equaliser | A mural, ball court and swings |

### Character movement

[Watch members of the original crews run, stumble and fall in the character studio](docs/cast-movement.mp4)

All 50 crew members have facial detail, clothing textures and accessories. Running now follows the direction and speed of travel, with planted feet, a shift of weight through the hips and an opposing shoulder swing. Five fall sequences carry the character’s momentum through the stagger, landing and final pose. Kill Cam and MVP replays use the same motion.

On the street, pedestrians vary their stride, turn to flee and have eight fall variations. Staff greet visitors and delivery contacts wave you over and reach for the parcel.

## Next Match and the Hyde Park playground in 1.41

| Next Match | On the play fort |
| --- | --- |
| ![Results with Rematch and Next Match](docs/next-match.jpg) | ![Hyde Park rope bridge from the upper landing](docs/park-bridge.jpg) |

**Next Match** keeps your faction, selects another map and draws a rival. Stash Run also draws a role. **Rematch** keeps the current map, crews and role. Both open Loadout before you play. Rounds within a series keep the current match settings.

In **Hyde Park**, follow the new green fingerposts past the flower beds and the bandstand mosaic. Look up for gulls over the Serpentine. Walk into either ladder on the fence side of the play fort to climb. Stop to hold your position, reverse to descend or cross the rope bridge and take the red slide down. You can still walk underneath. If you drop the stash up there, it lands on reachable ground at the ladder, under the bridge or by the slide exit.

Break any of the 52 sections of rose hedge to open a path for either team. Leaves and petals scatter, and the section grows back after 18 seconds when the gap is clear of players and dropped bags.

A collected grenade upgrade supplies three of that type per life when selected. The HUD counts down after every throw.

## Westfield vehicles and the Stash Run carrier in 1.40

[Watch the carrier run through Hyde Park and hear a Westfield car alarm](docs/stash-run-140.mp4)

| Westfield Car Park | Stash Run |
| --- | --- |
| ![A Vogue with broken glass and lit amber indicators](docs/vogue.jpg) | ![Gold canvas holdall with stitched webbing and a brass zip](docs/holdall.jpg) |

Westfield has **40 parked cars with 280 individually breakable windows**. Break a side window or windscreen to see the seats, dashboard and remaining glass. A broken pane leaves chips in the frame and returns after 13 seconds. The car body stays in place.

Only the **nine Range Rover Vogue SUVs** have alarms. Four are on P1 and five are on P2. A hit on the bodywork or glass starts seven seconds of sound and amber lights. Further hits during that time leave the original timer running. Walking into a car is quiet. The two loudest alarms play together and the sound softens across floors. Adjust **Effects** for volume and turn off **Light flicker** for steady indicators.

On all three Stash Run maps, the carrier dips as the holdall swings up, braces the strap and takes shorter strides. The bag moves with their shoulders and settles on the ground when dropped. Look for worn tarmac, tyre marks and concrete joints at Westfield, timber grain on the park benches, and numbered shutters and worn steps at Grahame Rise.

## Two new Stash Run maps in 1.39

Choose your crew and rivals, then select **Hyde Park** or **Westfield Car Park** on the Tube map. Choose **Raid** to bring the gold bag back to the green ring or **Defend** to hold out for four minutes. Both maps support 5v5, configurable rounds, match cash and all three times of day.

| Hyde Park | Westfield Car Park |
| --- | --- |
| ![Hyde Park playground](docs/hyde-playground.jpg) | ![Westfield lower deck](docs/westfield-p1.jpg) |
| Cross the open lawns or follow the jogging path around the bandstand. Benches, rose beds and two kiosks break up the long sight lines. The playground has a rope bridge, slide, swings and roundabout. | Start on **P1** under the car park. Four ramps lead to the **P2** rooftop stash. Bring it back downstairs to your end of P1. The objective arrow points towards a ramp when you need to change floors. |

A dropped bag stays where it lands, including on a ramp. A raider can pick it up, a defender can return it, and after 12 seconds it returns automatically.

## Unlock cars with match cash in 1.38

![The West End garage showing car prices, the shared cash balance and the Ion S preview](docs/garage.jpg)

Choose **Open World** to visit the West End garage. The Vesper GTR is ready to drive from the start. Finish a **Team Deathmatch** or **Stash Run** match to earn at least £300. A win pays £450 before any killstreak bonus. Two wins cover the Ion S.

| Car | Unlock price |
| --- | ---: |
| Vesper GTR | Free |
| Ion S | £900 |
| Sabre R | £1,800 |
| Apex V12 | £3,000 |

Preview any car for free. The yellow bar tracks your progress towards the price and the button shows any shortfall. Choose **Unlock** to see the balance you’ll have left. Confirm **Buy car**, then select **Drive**. When you visit the garage mid-drive, backing out of a preview leaves your current car and route intact.

Bossman’s and the garage share your balance. Delivery fees still go into the same wallet. You pay once per car. Existing cash, equipment, prepaid orders and car unlocks are saved in this browser on the current site.

## Three new unlocks at Bossman’s in 1.37

[Watch all three first-person animations with sound](docs/bossmans-137.mp4)

| [Skorpion · £900](docs/skorpion.jpg) | [Sawn-off · £1,050](docs/sawn-off.jpg) | [Crossbow · £1,350](docs/crossbow.jpg) |
| --- | --- | --- |
| ![Roadmen gold Skorpion in Chinatown](docs/skorpion.jpg) | ![Old Boys claret sawn-off in Chinatown](docs/sawn-off.jpg) | ![Spice Boys amethyst crossbow in Chinatown](docs/crossbow.jpg) |
| Rapid fire with 24 rounds. The light below the scorpion emblem shows how much is left. | Two shots with a wider spread. Two lights track the ammo and the gold crest spins during the reload. | A single glowing bolt travels through the scene. The wings fold and the gloved hand sweeps across as the next bolt appears. |

Earn cash in **Team Deathmatch** or **Stash Run**. Order through **Bossman’s** and collect at the **£** counter behind your starting point, or buy there directly. Each purchase unlocks all ten crew finishes. Your saved cash, orders and existing shortcuts carry over.

Choose any of the three as your primary once your level unlocks it. Use the right stick to scroll the shop. Open World keeps its separate on-foot equipment.

## London Bridge and Monument Underpass in 1.36

![Looking across the Thames towards London Bridge as a ferry heads under the lights](docs/london-bridge.jpg)

Choose **Open World** and tap the blue **Start** row below the cars to cycle between **Piccadilly**, **London Bridge** and **Underpass**. You can also press **L** on the keyboard or **X** on an Xbox controller. Choose **Underpass → Drive** and head straight through the tunnel, across London Bridge and into Borough Market.

Piccadilly still starts with the Dean Street delivery. The two new starts open in Free Drive. Pick a paid job at any time on the route map. The first circuit now includes Borough Market. There are 36 drop-off locations over four circuits.

| [Monument approach](docs/monument.jpg) | [Inside the underpass](docs/underpass.jpg) |
| --- | --- |
| ![A train crosses the viaduct above the north entrance](docs/monument.jpg) | ![Driving through the tunnel towards London Bridge](docs/underpass.jpg) |

The fictional street grid extends east and south. Its 218 connected road sections total **21.8 km**, up from 14.4 km. The two quays have continuous footways, with crossings on London Bridge and at the eastern edge of the map. Four ferries run along the Thames. The train and ferry sounds follow their movement, and engines and footsteps echo in the tunnel.

There are 2,618 pedestrians and 72 traffic vehicles across the city. Some people stop to chat or look in shop windows. Others walk together or follow the riverside. Look for the changing Piccadilly screen, fluttering flags, pigeons, drifting blossom and steam. Traffic has individual registrations, rolling wheels and turn signals. The four garage cars have matching front and rear plates, parked wipers and tunnel reflections.

## Getting in and out of cars in 1.35

[Watch the driver step out of the Vesper GTR and get back in](docs/car-doors.mp4)

In **Open World → Drive**, stop and press **F** on a keyboard, **Y** on Xbox or **Get out** on a touchscreen. The camera moves beside the car as the driver opens the door, turns in the seat, steps over the sill and pulls the door shut. The glass, mirror and trim move with the door. You can hear the latch, the shift in the seat and the door closing.

The driver normally gets out on the right. If that side is blocked, the driver tries the other door. Come back beside the car and use the same button to get in. From the front or back, the driver walks around the car first. The game restores your driving camera once you are seated. Pausing freezes the animation. The street and any pursuit continue while the doors move during play.

## On foot in the West End in 1.34

![The new third-person view beside a parked car in Piccadilly Circus](docs/on-foot.jpg)

Choose **Open World → Drive**, stop and get out. Explore the pavements, complete a delivery on foot or return to your parked car using the blue marker on the map. Your car, route, cash and completed deliveries stay with you when you switch.

| Action | Keyboard and mouse | Xbox | Touch |
| --- | --- | --- | --- |
| Get out or get back in nearby | F | Y | Get out / Get in |
| Walk and look around | WASD and mouse | Left and right sticks | Left stick and drag the screen |
| Sprint | Hold Shift | Hold LS | Push the stick to its edge |
| Crouch / go prone | Tap / hold C | Tap / hold B | Tap / hold Crouch |
| Aim and fire | Right and left mouse buttons | LT and RT | Tap Aim, hold Fire |
| Reload | R | X | Load |
| Route map and pause | M or Esc | View or Menu | Tap the map |

The on-foot sidearm is available from the start. It reloads automatically when empty. Drag to turn if your browser blocks mouse capture. The arrows, Q and Space also let you move forward or back, turn, aim and fire without a mouse.

Pedestrians walk in both directions, step around each other and bring out umbrellas in the rain. Shots scatter the crowd and draw a police response. A hit triggers a fall and a brief marker on the reticle. The **Blood effects** and **Light flicker** preferences apply here too. Getting back in the car keeps a pursuit active. If arrested you lose your streak and return to Piccadilly with your cash and completed jobs.

## New stock at Bossman’s in 1.33

![All eight items on the shelves at Bossman’s Off Licence](docs/bossmans.jpg)

Order grenade upgrades and two electric items from **Bossman’s Off Licence**. Collect prepaid orders at either **£** counter in a match, or buy directly at the till. A purchase unlocks the item permanently across all crews. Existing orders, cash and unlocks carry over.

| Category | Item | Price | Match effect |
| --- | --- | ---: | --- |
| Throwable | Stun grenade | £400 | Slows nearby rivals and scrambles their controls for two seconds. Stars mark affected characters. |
| Throwable | Frag grenade | £600 | Deals area damage to rivals. Walls block the effect. |
| Throwable | Smoke grenade | £350 | Blocks sight for seven seconds with a 15% wider radius. |
| Throwable | Tear gas | £550 | Briefly disorients exposed rivals and inflicts two damage per tick. Overlapping clouds share one tick timer. |
| Throwable | Flash grenade | £450 | Blinds rivals in sight for two seconds, with ringing ears. |
| Melee | Stun gun | £850 | A short-range electric stun with a 2.6-second recharge. |
| Melee | Taser | £1,000 | A longer-range one-hit KO with a five-second recharge. |

Only the selected grenade and any extras you bought for the round appear in your kit. A crossed-out icon means the item is spent or recharging. Both electric items recharge while you carry other equipment.

## Open World · West End in 1.32

![Driving the Vesper GTR through Piccadilly Circus in the rain](docs/west-end.jpg)

Choose **Open World** on the title screen for a night drive around a fictional, condensed West End. **Play Now** still opens the 5v5 matches. The [garage](docs/garage.jpg) has three supercars and a dual-motor electric saloon. Preview a car, drag to look around it, switch the rain on or off and press **Drive** with an owned car.

Start at Piccadilly Circus and follow the yellow line towards Dean Street. Stop in the ring for just over a second to hand over the parcel. The route map lets you choose any outstanding drop or select **Free Drive** to explore. Each circuit has one meeting with each of the Roadmen, Old Boys, Triads, Travellers, Spice Boys, E Block, The Turks, Tech Bros and Punks. Finish all nine for a new set of contacts and destinations. There are now 36 meeting points in rotation.

Each drop pays £100–£300 into your Bossman’s wallet. Each consecutive delivery adds £25 to the next fee, up to £100 extra per drop. The last drop of the circuit pays another £250. The map shows the full fee. Earnings are saved after each delivery. Leaving the mode ends the current run.

After the opening grace period, speeding above 55 mph in sight of a patrol within 36 metres starts a 1.25-second warning. A hard crash nearby can still trigger an immediate chase. Small bumps are forgiven. Get more than 35 metres clear or break sight behind a building for two seconds to end the chase. You then have 12 seconds of driving before traffic offences can trigger another pursuit.

Police need to keep you almost stationary within eight metres for 3.5 seconds to pull you over. You cannot make a delivery or change cars during a pursuit. A police stop returns you to Piccadilly with your cash and completed drops intact. Your streak resets. Phone snatching and incidents on foot still draw their usual police response.

| Action | Keyboard | Xbox |
| --- | --- | --- |
| Open garage from title | Select Open World | X |
| Change starting location before driving | L | X |
| Preview a car | Left / right | LB / RB |
| Unlock, confirm or drive | Enter | A |
| Cancel a purchase | Escape | B |
| Steer | A / D or left / right | Left stick |
| Accelerate, brake or reverse | W / S or up / down | RT / LT |
| Handbrake | Space | A |
| Chase, wide, bonnet, [cockpit](docs/cockpit.jpg) | V | D-pad down |
| Look back | Hold C | Hold B |
| Horn | H | Press left stick |
| Route map and pause | M, Tab or Esc | View or Menu |
| Change car or reset | G or R | Choose on route map |

On touchscreens, hold the arrows to drive, use **Slide** for the handbrake and tap **Cam** to change views. Tap the minimap to choose a job, switch cars or return to the main menu. **Settings → Effects** controls the driving sounds. Lower **Render scale** on slower devices.

## Character portraits in 1.31

![PC Webb and PC Moore posed in Crown Arcade with the daytime lighting](docs/officers.jpg)

Open [PC Webb](https://phil526.github.io/gangs-of-london/Cast.html?portrait=PC+Webb) or [PC Moore](https://phil526.github.io/gangs-of-london/Cast.html?portrait=PC+Moore) in Character Studio. Drag to turn the model, use the arrows to browse all 30 characters and press **Portrait** to switch between a close-up and a full figure. The same viewer works offline in Cast.html.

All ten crews use the new faces in matches and replays. Each character has a sculpted nose, cheekbones and jaw. Look for the greying temples and tinted aviators on PC Webb, the swept-back hair and freckles on PC Moore and the eyes moving behind the Roadmen's masks. Eyelids close during a blink or fall, and the winners smile on the podium. Distant players keep simplified models.

## Menu, lobby and match music

Click, tap or press a key to enable audio. **Settings → Music** adjusts these ElevenLabs instrumentals independently of voices and effects.

| Screen | Track | Length |
| --- | --- | --- |
| Main menu | [Night Service](audio/night-service.mp3) | 48-second loop |
| Character selection, pre-match outfit shop and loadout | [Blackfriars](audio/lobby.mp3) | 54.86-second loop |
| Victory | [Top of the Table](audio/victory.mp3) | 18 seconds |
| Defeat | [Last Bus](audio/defeat.mp3) | 41.14-second loop |
| Deathmatch at Alderwick Estate | [Rear View](audio/rear-view.mp3) | 41.14-second loop |
| Deathmatch at Brent Cross Galleria | [Night Rate](audio/night-rate.mp3) | 41.14-second loop |

Blackfriars and Last Bus are instrumental UK grime at 140 BPM. Blackfriars keeps its place during setup and fades as the match loads. Last Bus starts after a loss, including a lost round before the end of a series. Other breaks between rounds use Blackfriars. The final result follows the series winner. A final draw stays quiet. Replays and visits to the shop keep the current track.


## Time of day in 1.29

Choose **Daytime**, **Evening**, **Night** or **Random** on any stop on the Tube map. The stop photo previews your choice. You can also open **Settings → Time of day**, choose a district from the list and set its lighting. Each map remembers its own setting in this browser. Pause a match to change it without losing time, score or damage to scenery.

**Random** picks one of the three times with equal probability at the start of each match or rematch. The light stays the same through rounds, respawns and replays. The same time can come up twice in a row.

**Xbox** players can press **X** to cycle the time on the map. At any Stash Run stop, use **Y** for time and **X** to switch between Raid and Defend.

All districts open at night by default. Existing choices that differ from the original presets carry over. **Light flicker** and **Graphics** work independently of the time of day.

| District | Daytime | Evening | Night |
| --- | --- | --- | --- |
| Crown Arcade | ![Crown Arcade by day](stops/0.jpg) | ![Crown Arcade at sunset](stops/0-evening.jpg) | ![Crown Arcade at night](stops/0-night.jpg) |
| Brixton High Street | ![Brixton High Street by day](stops/1.jpg) | ![Brixton High Street at sunset](stops/1-evening.jpg) | ![Brixton High Street at night](stops/1-night.jpg) |
| Camden Vale Tube | ![Camden Vale Tube by day](stops/2.jpg) | ![Camden Vale Tube at sunset](stops/2-evening.jpg) | ![Camden Vale Tube at night](stops/2-night.jpg) |
| Chinatown | ![Chinatown by day](stops/3.jpg) | ![Chinatown at sunset](stops/3-evening.jpg) | ![Chinatown at night](stops/3-night.jpg) |
| Grahame Rise | ![Grahame Rise by day](stops/4.jpg) | ![Grahame Rise at sunset](stops/4-evening.jpg) | ![Grahame Rise at night](stops/4-night.jpg) |
| Trafalgar Square | ![Trafalgar Square by day](stops/5.jpg) | ![Trafalgar Square at sunset](stops/5-evening.jpg) | ![Trafalgar Square at night](stops/5-night.jpg) |
| Hyde Park | ![Hyde Park by day](stops/6.jpg) | ![Hyde Park at sunset](stops/6-evening.jpg) | ![Hyde Park at night](stops/6-night.jpg) |
| Westfield Car Park | ![Westfield by day](stops/7.jpg) | ![Westfield at sunset](stops/7-evening.jpg) | ![Westfield at night](stops/7-night.jpg) |
| Granary Square | ![Granary by day](stops/8.jpg) | ![Granary at sunset](stops/8-evening.jpg) | ![Granary at night](stops/8-night.jpg) |
| Pembury Estate | ![Pembury by day](stops/9.jpg) | ![Pembury at sunset](stops/9-evening.jpg) | ![Pembury at night](stops/9-night.jpg) |

## Camden Vale, scenery damage and Kill Cam in 1.27

- Camden Vale has brighter ticket halls, clearer stair treads and more reflected light along the platform. A few fluorescent strips flicker briefly, with matching pools of light and reflections. **Settings → Light flicker** steadies the station lights and the Brixton patrol beacons. The browser remembers your choice. On devices that request reduced motion, flicker starts off.
- Impacts leave bullet holes and chipped edges on solid scenery on all ten maps. The marks follow the actual surfaces, including the curved tiles above the stairs. Each finish keeps its 56 most recent marks until the next round.
- Chinatown has 36 breakable painted vases and jars. Fragments scatter across the market stall or pavement. Pots return after 18 seconds once the space is clear.
- Routes 159 in Brixton and 24 at Trafalgar Square have new interiors, destination displays and independently breakable windows. Brixton's police cars have detailed cabins, chevrons, light bars and breakable glass.
- Kill Cam shows blood impacts at the times the opponent who eliminated you landed hits. **Settings → Blood effects** controls both gameplay and replays.

## Match settings and sound in 1.26

From Loadout, choose **Map & rules** to set the rules below the destination photo on the Tube map. The default is one four-minute round with a 30-point target.

- **Rounds** offers a single round or a best of 3, 5, 7 or 9. A draw uses a round and awards neither crew a win. The match ends when one side is out of reach or the last round ends. The crew with more round wins takes the match. Equal wins give a draw.
- **First to** sets a Team Deathmatch target of 5, 10, 15, 20, 25, 30, 40, 50, 75 or 100. Tap **Points** to switch to **Kills**. Both count one for every opposing death. If the clock expires, the higher score takes the round.
- **Grahame Rise, Hyde Park and Westfield Car Park** use the Stash Run objective. Choose Raid or Defend for the whole match and set the round count.
- On **Xbox**, use **LB / RB** for rounds, **LT / RT** for the target, **Y** to switch scoring and **X** to switch Stash Run roles. Press **A** to apply and return to Loadout.

Between rounds, check the score and choose **Next Round**. Streaks reset each round. Match totals, best streaks and MVP highlights carry over. Only a finished match pays out, once.

[Night Service](audio/night-service.mp3) is the original UK drill title theme, generated with ElevenLabs and edited into a 48-second loop.

Sustained sprinting brings up the player's breathing. It eases off during recovery. Hits alternate between two short reactions with a cooldown, and a fatal hit has a separate groan. Passing traffic is clearest in Brixton and muffled inside Crown Arcade. At Camden Vale the rail sound follows the train cycle. These six new effects also use ElevenLabs recordings. Those 48 audio files are still embedded and play offline.

The other crew waits about 1.2–1.8 seconds after a shout before answering. After the reply, both crews go quiet for 24–38 seconds. Kills can influence who speaks next without cutting the wait short. A round break preserves the remaining wait and the pool of unused lines.

## Match winners and MVP replay in 1.25

After the final point or whistle, the five winners celebrate together for 5.8 seconds. The MVP takes the centre spot. The game then shows a 5.4-second slow-motion replay before opening the results and shop.

- **Team Deathmatch** gives MVP to the winner with the most kills, breaking ties by best streak and then fewer deaths. The replay shows the last elimination of their longest streak.
- **Stash Run** gives MVP to the player who extracts the bag. If the defence wins, carrier stops come first, followed by the same tiebreakers as Team Deathmatch. A defence without an elimination shows the MVP on patrol.
- **Draws** go straight to the best play from either side. A scoreless draw goes straight to results.

Press **A** on Xbox, **Space** or **Enter**, or tap the button to advance one scene. **B** or **Escape** skips straight to results. **Watch Again** plays the sequence from the start. Cash is paid once when the match ends.

The replay uses a short in-memory recording of player positions and poses. It reconstructs the action in third person, including the final knockdown. Breakable scenery keeps its end-of-match state. Master volume, effects volume and blood settings carry over.

## Xbox controller in 1.24

Connect an Xbox controller by USB or Bluetooth and open the [game](https://phil526.github.io/gangs-of-london/) in a browser that supports the standard Gamepad API. Keep the game tab in focus and press **A**. If the browser blocks audio, click once or press a keyboard key. The game also works with keyboard, mouse and touch.

Use the **D-pad** or **left stick** to navigate menus. **A** selects and **B** goes back. **Y** opens Bossman’s from the title screen. On the Tube map, move to a stop, use **X** to switch between Raid and Defend at Stash Run stops and press **A** to apply. In Settings, use up and down to choose a row, left and right to adjust sliders and **A** to toggle checkboxes.

| Xbox input | In a match |
| --- | --- |
| Left stick | Move. Click to toggle sprint while moving. Centring the stick stops sprinting. |
| Right stick | Look. Click to select the melee slot. |
| LT / RT | Aim / attack |
| A / B | Jump or skip Kill Cam / tap to crouch, hold to go prone |
| X | Reload, or open Bossman’s when at the counter |
| Y | Tap to switch primary and secondary, hold for melee |
| RB | Tap for a short throw, or hold and release to throw further |
| LB | Use a ready killstreak call, otherwise swap weapons |
| D-pad left / right | Left swaps guns. Tap right to change shoulder in third person or swap in first person. Hold right to cycle grenade types. |
| D-pad up | Ping a rival or a location |
| View / Menu | Toggle scoreboard / pause and resume |

Open **Controls** to view or change the bindings. **Look sensitivity** affects the right stick and mouse. If your active controller disconnects, the game pauses. Reconnect and press **Menu** to resume.

## London map selection in 1.23

Press **Play Now** and pick your faction. The game chooses the opposing faction. Use **Map & rules** for the full London network. Tap a stop or use the arrow keys to preview a map. Choose **Apply** to return to your loadout and **Start Match** when ready.

- **Round stops** start Team Deathmatch at Crown Arcade, Brixton High Street, Camden Vale Tube, Chinatown or Trafalgar Square. Chinatown is selected for your first match.
- **Yellow diamonds** mark Grahame Rise, Hyde Park and Westfield Car Park. Choose **Raid** or **Defend** for Stash Run.

Every match is **5v5**. You play alongside four bots against five opponents. The diagram and levels are fictional adaptations of London.

## Five-a-side matches in 1.22

Both Team Deathmatch and Stash Run now have five players per side. Two new members join each crew. The ten players start in separate positions, with the outer pair using different routes around the buildings on each map. At Grahame Rise the raiders split across all three stairways, then regroup around the carrier. The map boundaries, score target and four-minute clock are unchanged.

## Trafalgar Square, Kill Cam and scoreboard in 1.21

After selecting your faction, select **Trafalgar Square** on the map. The new Team Deathmatch map stretches from the Whitehall approach past Nelson’s Column and the fountains to the National Gallery. Side streets run past double-deckers and café tables. Bossman’s has a counter at each end.

Press **View** on Xbox (Back or Select on some controllers), press **Tab** or tap the score at the top to open the scoreboard. Press the same button again or tap the overlay to close it. Both teams’ scores and the clock stay live. The ten player rows show kills, deaths, current streak and best streak. A hollow dot means that player is waiting to respawn. Team totals follow the rules of the mode, so they can differ from the sum of individual kills.

In both modes, **Kill Cam** starts 2.64 seconds after the KO and shows about four seconds from the opponent’s viewpoint, with their name and crew visible throughout. The knockdown and replay together last 6.6 seconds. It reconstructs the action from recorded character positions. Scenery and ambient sound continue live. Press **A** on Xbox, press **Space** or tap **Skip** to dismiss it. Skipping returns you immediately.

## Killstreaks in 1.20

The HUD above the pulse monitor shows your current killstreak and your best streak this match. Each opponent you eliminate counts once. A death resets the current count. Both counters reset for a rematch.

Finish the match to receive a single bonus based on your best streak. Three consecutive kills earn £50, five earn £100 and ten earn £200. Only the highest tier pays. Both modes use the same bonuses. In Stash Run only the objective decides the winner.

## Match cash, the garage and Bossman’s Off Licence

Every player starts with the SW9, pistol, frag, their crew's melee item and £0. Finish a Team Deathmatch or Stash Run to earn £300 plus £150 for a win or £75 for a draw. Leaving early earns nothing. The results screen shows the payout and current balance.

Order at **Bossman’s Off Licence** from the main menu, pause screen or results. Grenade upgrades cost £350–£600 once your level unlocks them. The stun gun costs £850 and the Taser £1,000. Levels unlock the guns. All cash is earned in the game.

Look behind your starting point for the red and white awning. Both ends of every map have a shop marked **£** on the radar. Walk up, press **X** on Xbox, press **F** or tap the shop prompt, then select **Collect** on a paid order. You can also buy directly at the till. Collecting gear replaces the corresponding choice for that match and permanently unlocks it. Online matches keep running while you shop.

Cash, uncollected orders, equipment and unlocked cars are saved in this browser for the current site. Clearing site data resets progress. If browser storage is unavailable, progress lasts until you reload or close the page.

## Districts in 1.18

The original six levels use seven [CC0 surface scans](materials/README.md) with colour and normal maps. The game embeds them in the standalone HTML. Brick courses and paving keep their scale across different sized buildings and streets. Both graphics modes use these textures. Adaptive lighting also adds a cooler tone in shadow and softer highlights.

| Map | What to look for |
| --- | --- |
| Brixton High Street | Daylight on worn asphalt, overhead lines, drainpipes and tree shadows with gaps between the leaves |
| Grahame Rise | Concrete courts, blinds, vents, estate noticeboards and window displays on the concourse |
| Crown Arcade | Sunlight through the iron roof bars, brass pendants and shop reflections broken up by marble joints |
| Camden Vale Tube | Terrazzo floors, fluorescent reflections, service conduits, ventilation grilles and lights along the steps |
| Chinatown | A darker sky, light from signs on the brickwork, shop fittings and patchy reflections in the wet paving |

## First-person animation in 1.17

The pistol now sits low near the centre of the screen. Both gloved hands rise into view with folded sleeves in your crew’s colours. The left hand opens, moves away and settles back during the reload. The SW9 has its own turn, sprint swing and draw animation. These changes affect the first-person view across all six maps. Controls, shot timing, damage and reload durations are unchanged.

## Grahame Rise · Stash Run in 1.16

The new 48 × 112 metre estate draws inspiration from Grahame Park in north-west London. Two courts sit below a shopping concourse with striped market stalls and clocks. Each court has two covered stairwells and a central flight. Look for the red North Court signs and teal South Court signs. The shelters have breakable glass and the wooden benches can break and return during play.

Choose your crew and the **Grahame Rise** stop, then select **Raid** or **Defend**. Try Police versus Roadmen, or play either role with any of the ten crews.

- **Raid** starts you in South Court. Follow the gold arrow to the bag in North Court. Touch it to pick it up, then follow the green arrow back to the extraction ring in South Court. Bring it back three times within the same four minutes to win. If a teammate carries the bag, the arrow points to them.
- **Defend** starts you near the stash in South Court. Prevent a third delivery to the extraction ring in North Court for four minutes. You win when the clock runs out, even if the raiders are carrying the bag.
- **Dropped stash** appears where the carrier was tagged. Any raider can pick it up. Defenders can touch it to send it back, or wait for its 12-second reset. Kills count towards personal stats. Only the objective decides the round.

Both roles use the same controls and equipment. Pickup, return and extraction happen automatically. Bots pursue the same objectives as the player.

## Controls and Team Deathmatch

By default a Team Deathmatch round ends at 30 points or after four minutes. The team with the higher score wins.

Move with WASD, sprint with Shift, jump with Space, tap C to crouch or hold it to go prone, look with the mouse, fire with left click, aim with right click, reload with R and pause with P or Esc. Five personal kills in one life earn a killstreak call. Use it with E or tap the panel under the map. On touchscreens push the left stick to the edge to sprint, use JUMP or hold CROUCH to go prone, drag to look, and tap the action buttons. Landscape is recommended.

## Equipment

Select two guns, one melee item and one grenade type. Use the mouse wheel to swap guns, or tap an icon to switch or throw. **V** draws melee. Any gun below fits either gun slot. Each life starts on the primary.

| Category | Item | In game |
| --- | --- | --- |
| Gun | SW9 | The original 30-round slot |
| Gun | Pistol | 12 rounds with a short reload |
| Gun | Thames | 7 shells and a spread indicator. Multiple hits on one rival score one kill. |
| Gun | Sniper | 5 rounds, circular scope, 50 body damage or 100 head damage |
| Melee | Crew melee | Unlimited uses. The bar shows when the next strike is ready. |
| Gun | Skorpion | 24 rounds and a live meter |
| Gun | Sawn-off | 2 rounds and an amber spread indicator |
| Gun | Crossbow | 1 travelling bolt with an automatic reload |

Police carry a baton, Roadmen a zombie knife, Old Boys a cricket bat, Triads a folding fan and Spice Boys a gold cane. The Travellers wear red boxing gloves and E Block wear blue ones. Both alternate hands. The Turks carry an amber cane. On touchscreens FIRE changes to STRIKE and the AIM and LOAD buttons disappear when you select melee.

Switching keeps the current ammo count in each slot and interrupts a reload or unfinished swing. Respawning refills your gear and returns you to the selected primary. The new sounds layer existing recordings and add a synthesised swish for each crew.

## Two new crews in 1.14

All ten factions are playable on every map. Each has five members. The game loads your chosen side and rivals on demand, then keeps those characters ready for rematches.

- **Travellers** are Finn, Dec, Shay, Niall and Rory, five Irish Traveller friends from a London boxing club. Their petrol-blue jackets have shearling collars and an embroidered boxing-glove crest. Look for Finn’s copper beard, Dec’s watch cap, Shay’s blond hair and the swinging silver pendants.
- **Spice Boys** are Zayan, Ravi, Aman, Dev and Imran, a British South Asian crew with expensive taste. Their purple satin bombers feature gold embroidery and a custom SB monogram. They mix amber and violet lenses, gold chains, diamond studs and white trainers.

The two crews have five original lines each. Dublin Grit voices the Travellers and Taimur voices the Spice Boys. The ten new clips were generated with ElevenLabs, edited and embedded with the existing audio. The team voices and banter caption settings apply to all eight sides.

## Larger arenas in 1.13

Each arena now measures **30 × 112 metres**, up from 30 × 80. The extra 16 metres at each end bring the total footprint to 3,360 m², a 40% increase. The streets, stairs and central crossings keep their original scale. Both teams start in the new areas. The minimap shows the district as you move between them.

| Arena | New areas | Scenery |
| --- | --- | --- |
| Crown Arcade | Winter Garden and Book Market | Brass arches, pendant lights, flower and book displays, fluted columns and reflected roof trusses |
| Brixton High Street | Electric Row and Station Yard | Glazed bus shelters, zebra crossings with amber beacons, record kiosks, weathered brickwork and wet asphalt |
| Camden Vale Tube | Booking Hall and North Exit | Tiled ticket counters, poster bays, tactile strips, ceiling conduits and pools of fluorescent light |
| Chinatown | Lantern Court and Moon Court | Lacquered pavilions, fretwork, hanging lanterns, outdoor tables and additional routes to the service lanes |

The materials use fine grain, patches of wear, contact shadows and highlights that move with the camera. The shop glass uses a projected reflection. The arcade and Chinatown reflect selected scenery in their floors.

## Shared presentation in 1.12

The original six venues share Chinatown’s warm highlights and cool shadows. The light changes with the setting, from Crown Arcade’s glass roof and Brixton’s daylight to the fluorescent Tube stairs and the lanterns over Chinatown. Flashes briefly light nearby surfaces and the player’s hands. Impacts throw sparks and drifting smoke. Characters flinch in the direction of the hit.

The hands kick back and settle after each shot, with a small delay in the wrist and sleeve. Shaking builds during bursts and when your pulse rises. Aiming steadies the animation. These movements leave your aim point and hit detection unchanged.

The lower-left monitor shows health and a simulated pulse. Sprinting and taking damage increase the pulse and breathing rate. A double heartbeat becomes audible as the pulse rises. The Effects slider controls its volume. A red tint at the edge of the screen indicates the direction of a hit. Getting tagged out starts a camera roll before Kill Cam takes over.

## Blood effects

Open **Settings** from the title screen or pause menu to switch **Blood effects** on or off. The default is on. The game remembers the choice in this browser when local storage is available. Turning blood off clears the splashes on characters and at the screen edges across all six maps. The directional warning and health display stay active.

## Chinatown in 1.10

This West End arena takes inspiration from Wardour Street and Gerrard Street at blue hour. The gate, guardian lions and street plates mark one end. Follow the lanterns towards the central food stall and the theatre beyond. The layout and businesses are fictional.

Take a side street to either service lane or cut through the dining rooms on either side of the stall. Each has glass screens and breakable tables, cups and chairs. Look for the red phone boxes, roast duck displays and bamboo steamers. The new sound loop mixes the existing street recording with synthesized cooking and crockery sounds.

## Camden Vale Tube

Two ticket halls sit 4.5 metres above the platform at the fictional Camden Vale station. Follow the blue signs down one of three tiled stairways from either hall. The centre route has a divider. The outer routes lead towards the train and the opposite wall. The yellow Way out signs lead back upstairs.

The train arrives and leaves on a 36-second cycle. It is scenery and the tracks are outside the play area. Glass windscreens shatter, wooden benches break apart and tile hits leave chips and a puff of dust. The glass and benches return during play. The station has its own lighting, original travel posters, route diagrams and a rail loop mixing an ElevenLabs sound effect with synthesized tunnel air, wheel noise, brake tones and door chimes.

Fluorescent strips light all six stairways. The curved tile glaze catches the strip lights and warm flashes.

## Other maps

Crown Arcade runs from the food hall past the central gallery to Crown Terminus. Brixton High Street connects the market to the station. Crown Arcade has a second route across the middle. Walk onto an escalator from its lower landing to reach the gallery, change lanes on the bridge and descend at the far side. You can ride the steps in one direction or walk against them. The minimap identifies the current district. Your character’s watch shows health and match time.

The default Adaptive graphics mode adds soft contact shadows, glow and edge smoothing. It scales down under sustained load. Select Performance in Settings to skip these screen effects. Both modes use automatic render scaling, with projected sunlight on the outdoor maps and fluorescent lighting underground.

## Match audio in 1.8

The original Police, Roadmen, Old Boys and Triads each have an English voice and five lines of banter. The teams trade shouts during the match. One character speaks at a time. The mixer lowers the effects while someone is speaking.

Open Settings to change Master volume, Effects, Team voices, Music or Dialogue captions. You can leave the captions on with the voices muted. The speaker button on the title screen mutes all sound.

The stereo mix uses position and distance for gunfire and breaking objects. The arcade adds short reflections, while Brixton has open street ambience. Alongside the station and Chinatown loops, the audio folder holds the original 29 edited ElevenLabs recordings, including the two background loops, footsteps, reload, glass and wood impacts, two shot sounds and twenty voice clips. The four synthetic voices are Daniel, Tobi, Eastend Steve and Oliver, respectively. These recordings are embedded at build time. No API key or ongoing ElevenLabs access is needed to play.

## Character and scenery updates in 1.7

The original twelve characters have moulded faces, larger heads, chunky trainers and rounded hands. Glassy eyes blink and shift during matches. Look for the enamel cap badges, little freckles, gold headphones, tinted glasses, facial hair and lapel rose.

### Breakable scenery

Try the glass screens on the way out of the market or food hall, then follow the shopfronts to the café tables. The first hit breaks a pane. Follow-up shots can pass through the opening if the space behind it is clear. Shop walls and the bodies of vehicles remain solid. Individual cups, drinks, vases and chairs can break without taking out the table. Breaking a table drops the rest of its contents. Broken furniture also disappears from the minimap and opens space for both teams to move.

| Object | Time to return |
| --- | --- |
| Cups, drinks and vases | 10 seconds |
| Glass panels | 13 seconds |
| Tables, chairs, benches and Hyde Park hedge sections | 18 seconds |

These timers count match time. Objects wait until the space is clear and a tabletop item waits for its supporting table. Rematches reset the scenery immediately. Buildings, stalls, vehicle bodies and structural railings stay in place. Debris is decorative and fades after a few seconds.

### Character viewer

Open Cast.html to inspect all 50 character models. Pick a faction, use the arrows to cycle through the lineup, drag to rotate and use the slider or mouse wheel to zoom in. The Play Game link opens index.html in the same folder. The viewer and game use the same geometry and materials. The viewer has studio lighting and a fixed pose.

Nearby sleeves and trousers now deform across the elbows and knees. The character pass also reshapes faces, hair, necks, headwear, hands and trainers. The game uses simplified models at long range to control rendering cost.

Crown Arcade has new brass arches, hanging lights, balcony planting, display forms, paving inlays and station details. Brixton adds shop-specific window displays, flower boxes, street plates, road markings and tactile paving. This update preserves the map layouts and controls.

## Movement and cover

In 5v5 matches, press **C**, tap **Crouch** or press **B** on Xbox once to stay low. Hold the same control to go prone from standing or crouching. Tap to rise one stance at a time or jump to stand. A tap during a sprint starts a slide. Keep sprinting to run out of it, or let go to finish low and sprint again when ready. You can move slowly and aim while crouched. Solid cover blocks shots when it breaks the line of sight. You can still be hit in the open or from an exposed side.

| Standing in Hyde Park | Crouched in the same spot |
| --- | --- |
| ![Rival visible over a park bench](docs/cover-standing.jpg) | ![The backrest blocks the view and the HUD shows Crouched](docs/cover-crouched.jpg) |

Both teams can dash for cover, duck out of view, look over a low wall or step around a corner, and pull back again. Characters check sight lines against the scenery. They can give up a hiding place if the opposing player moves around it. These actions are automatic for your four teammates and all five rivals. Your controls stay the same.

Running and crouching now move the knees, feet, shoulders, elbows and hands independently. Five animated falls blend from the current pose into a trip, a backward fall, a collapse onto one knee or a fall to either side. Each ends with a brief settling motion. These are procedural animations, so a limb or a dropped object may occasionally overlap scenery, particularly on stairs.

Look for a swinging scarf and football crest on the Old Boys, a checker band and keys on the Police, a quilted jacket on the Roadmen and a gold dragon on the Triads. Visit the arcade café and the station, or watch the train cross the viaduct over Brixton. Low partitions in both maps provide new places to duck.

## Development

Use Node.js 22 or newer. Install with `npm ci`, rebuild with `npm run build` and serve with `npm start` (requires Python 3). Visit http://localhost:3000. The production HTML file works without the development server.

- src/index.html contains the UI and responsive styles.
- src/indoor.js connects the ten match interiors to the radar, walking grid and replays. src/hall-art.js and src/hall-exhibits.js build the rooms, shutters and displays.
- src/district-life.js, src/festival-dragon.js and src/borough-life.js add animated landmarks to the original eight maps.
- src/night-spots.js defines the West End interiors, activities and parking destinations. src/night-art.js builds the street lighting, buildings and exhibits.
- src/textiles.js supplies shared clothing materials. src/motion.js handles match movement, impacts and falls. src/street-player.js and src/street-crowd.js animate the driver and pedestrians.
- src/main.js handles menus and input. src/bindings.js stores six independent input profiles, validates saved values and swaps duplicate assignments. src/bindings-ui.js builds the settings editor.
- src/room-ui.js draws the multiplayer lobby and manages invitations. src/rooms.js owns seat assignments, readiness and round transitions. src/peers.js opens the connections on demand.
- src/match-sync.js sends client movement and actions to the host, reconciles local prediction and broadcasts shared state. The host runs AI, collision, damage, the clock, objective and scoring. Each browser renders its own first-person camera, local effects, Kill Cam and results. Private rooms rely on a trusted host and local unlocks.
- src/series.js tracks the match rules, round scores and wins, and builds the between-round summary.
- src/network.js draws the ten-stop diagram and handles selection. The build embeds all 30 district previews from stops/.
- src/time-menu.js shares the time selector and saved map preferences between Settings and the map.
- src/daylight.js sets the sky, ground and directional light, foreground brightness and fog for each time of day. src/sky.js controls clouds, sunset, moonlight and the direction of projected shadows.
- src/streetlights.js draws a light map from the lamp positions and batches their halos into a single draw.
- src/square.js builds Trafalgar Square and animates the fountains.
- src/new-districts.js builds Granary Square and Pembury Estate, including the animated fountains, boats and playground.
- src/street-rides.js manages ride selection, phone ownership, rival riders and rewards. src/drive-cycles.js, src/cycle-kit.js and src/ride-pose.js handle bike and scooter models, rider poses, the camera and street markers.
- src/replay.js stores a short history in memory and renders Kill Cam. src/shot-replay.js keeps the last few seconds of shots and grenades and redraws them in Kill Cam and the match highlight.
- src/highlights.js selects the winning play and animates the replay camera. src/finale.js handles transitions between the celebration, replay and results.
- src/podium.js stages the crew against the district backdrop. src/emotes.js animates their victory poses.
- src/scores.js tracks the ten players and displays live scores.
- src/controller.js polls standard gamepads, maps sticks and buttons to game actions, manages menu focus and pauses on disconnect.
- src/factions.js defines faction names, player aliases, colours and finishes.
- src/audio.js handles soundtrack transitions, sample playback, spatial effects, faction dialogue and captions.
- src/crew-talk.js chooses a witness and a second speaker, counts visible rivals and supplies the captions for the team recordings.
- src/game.js contains the simulation, bots, scoring and effects.
- src/breakables.js tracks destructible objects, shot intersections, debris, collision changes and respawn timers.
- src/ceramics.js builds the painted vases and jars. src/vehicles.js builds the double-deckers and patrol cars.
- src/impacts.js indexes static surfaces and reuses small batches of marks and dust.
- src/bounds.js defines the arena length, navigation grid dimensions and opening position.
- src/quarters.js builds the new landmarks, seating, shelters and ticket counters.
- src/sky.js draws the daylight sky. src/materials.js applies the embedded textures, and src/dressing.js adds architectural and street details.
- src/surfaces.js generates the wear texture, contact shadows and shared surface shader.
- src/world.js builds the street, shared geometry and textures.
- src/chinatown.js builds the West End street, restaurants, market and alleys.
- src/chinatown-art.js draws the gate, signs, lanterns, lights and wet paving.
- fonts/han.woff contains the Chinese characters used on signs, subset from Noto Serif CJK TC Bold under the SIL Open Font License in fonts/LICENSE.
- src/venues.js defines Stash Run membership. src/hyde-park.js, src/park-landscape.js, src/park-details.js and src/park-playground.js build the park and animate its scenery. src/park-fort.js defines the climb, bridge and slide.
- src/westfield.js and src/westfield-art.js build the parking decks. src/decks.js handles ramp transitions, floor visibility and route guidance. src/venue-audio.js creates the park ambience and car park acoustics.
- src/estate.js builds Grahame Rise and calculates floor heights and stair visibility.
- src/westfield-cars.js builds the fleet. src/parking.js connects the vehicles to collisions and hazard lights. src/vehicle-glass.js adds broken edges. src/car-alarm.js generates the shared alarm sound and flash timing.
- src/westfield-surfaces.js adds car park materials and wear. src/timber.js supplies weathered wood for the park and estate.
- src/stash.js handles objectives, carrier movement and markers. src/stash-bag.js builds the holdall, webbing, articulated loops and zip.
- src/tube.js builds the station, handles the train and defines the height of the stairs.
- src/match-goals.js decides the clock, score and Stash warnings. src/round-finish.js times the closing shot and picks the result. src/match-cues.js synthesises the warning, result and support cues.
- src/downed.js tracks teammate skulls and the fade to grey. src/support.js runs the killstreak calls and says which crew has which, and src/support-fx.js draws the helicopter, searchlight and dogs. src/crew-jobs.js holds the rules added in 1.67.0 and src/crew-jobs-fx.js draws them, with the models in src/job-cars.js, src/job-people.js and src/job-props.js, the effects in src/job-effects.js and the shared parts in src/job-kit.js. src/west-end.js builds Regent Quarter and Soho Roof Gardens from src/west-end-data.js, and src/west-end-ground.js holds their ramps and ceilings. src/two-up.js drives E Block’s motorcycle and src/two-up-fx.js draws it. src/call-phone.js draws the caller’s mobile. src/bot-kit.js handles Very Hard weapon choice and throws.
- src/solo.js holds the Deathmatch line-up, table and return places. src/deathmatch-data.js has the measured walls, floors and stairs of both stages, and src/storeys.js uses it for walking, sight and routes on every floor. src/towers.js loads a stage, src/alderwick.js and src/brent-cross.js draw them with src/tower-kit.js, and src/tower-light.js lights each floor from the lamps in src/tower-lamps.js. src/estate-life.js and src/galleria-life.js add the clutter, with artwork from src/tower-print.js and surfaces from src/tower-textures.js.
- src/feedback.js manages flashes, sparks, drifting smoke, directional feedback and the pulse monitor.
- src/tube-art.js draws signs, posters and materials and manages station lighting and reflections.
- src/arcade.js creates the shopping arcade, floor lighting and reflection geometry.
- src/finish.js contains the enamel shader, London bus charm and first-person surface details.
- src/cast.js builds the articulated characters and their near and distant meshes.
- src/portraits.js shapes the head and ears. src/complexion.js paints skin and facial hair. src/expression.js animates eyelids, gaze and smiles. src/hair.js and src/eyewear.js add hair and fitted glasses.
- src/tailoring.js shapes the continuous clothing meshes and trainers.
- src/streetscape.js builds the gallery details, storefronts and street furniture.
- src/studio.html and src/studio.js provide the character viewer.
- src/wardrobe.js creates faction badges and animated clothing details.
- src/rush.js deals the Deathmatch bots their guns and decides who they chase and how close they get. src/carried-guns.js draws the guns in their hands.
- src/cover.js finds sheltered locations and manages the bots' movements between them.
- src/motion.js handles fall direction, impact, settling and recovery on respawn.
- src/landmarks.js builds the viaduct, train, station clocks, posters, café and street trees.
- src/drive.js manages the driving session and inputs. src/drive-sim.js runs the fixed-step vehicle simulation, traffic, routes, police and deliveries. src/drive-hud.js and src/drive.css provide the garage, map and dashboard.
- src/boarding.js checks the path to the door and synchronises the hinges, the camera and the audio cues. src/seat-pose.js poses the driver as they move between the seat and the road.
- src/foot-input.js handles on-foot controls. src/on-foot.js handles the shoulder view, movement and visibility. src/street-props.js shares the pavement layout between collision and rendering.
- src/street-player.js builds and animates the playable character. src/foot-traffic.js simulates pedestrians and reactions. src/street-crowd.js animates and renders the crowd in batches. src/street-fx.js draws on-foot action effects.
- src/drive-scene.js handles the shoulder, chase and interior views. src/drive-light.js renders the wet road, reflections and night lighting. src/westend.js, src/westend-art.js and src/boulevard.js build the city.
- src/london-bridge.js and src/underpass.js build the Thames crossings, skyline and railway. src/river-traffic.js synchronises the boats and their sounds. src/city-life.js animates the street scenery.
- src/motorcars.js and src/cockpit.js model the four cars and their interiors. src/fleet.js supplies traffic. src/motorsound.js synthesises engine, weather, siren, hand-off, door, footstep and action sounds.
- src/car-specs.js lists the car IDs, prices and handling. src/progression.js tracks saved cash, ownership, deliveries and match payouts. src/armoury.js draws the shop and receipts. src/counter.js creates the off-licence counters and radar markers.
- src/gadgets.js manages the five new arcade items. src/gadget-models.js draws the held items and animations. src/gadget-fx.js and src/gadget-audio.js handle visual effects and sound cues.
- src/loadout.js defines equipment, rival selection, saved choices and tap/hold timing. src/rack.js and src/loadout.css render the setup screen. src/supplies.js renders the grenade shop and src/progression.js holds its prices, limit and saved orders. src/impulse.js handles recoil and recovery.
- src/kit.js defines the slots and selector. src/props.js builds the extra first-person models.
- src/skorpion.js, src/sawn-off.js and src/crossbow.js build and animate the new equipment. src/bolt-flight.js handles the travelling bolt and impact effect.
- src/models.js builds the SW9 and the wristwatch.
- src/sidearm.js builds the pistol, gloves and shared sleeve geometry. src/poses.js animates the pistol and SW9 using the match clock.
- src/districts.js contains the station and market extensions.
- src/static.js packs shop signs, stores compact surface normals for relighting and splits architecture into sections.
- src/gallery.js builds the raised walkway, animates the treads and handles movement between floors.
- src/light.js projects district shadows and applies the camera effects.
- src/ambience.js builds the stall displays, drifting leaves, light effects and dust.
- generated_images contains the generated menu artwork and faction portraits. The game generates the 3D faces directly from geometry.
- build.cjs embeds the game, artwork, fonts and dependency licences into index.html and builds Cast.html.

Run `node detection-smoke.cjs` for contact, occlusion, expiry, saved controls and ambience checks. Run `node loadout-smoke.cjs` for all 378 equipment combinations, older saved kits, rival draws, timing, saves, controller prompts and recoil bounds. Run `node loadout-art.cjs` with Playwright and Chrome to rebuild the included preview sheets from the game models. Set `CHROME_PATH` if needed.

For a shorter run, `QUICK_SMOKE=1 node smoke.cjs` plays 14 Team Deathmatch fixtures covering all ten crews on both sides and all seven Team Deathmatch maps. Run `node cycle-motion-smoke.cjs` to check steering, grip, pedalling, mounting, the chase camera and phone markers.

The optional browser checks in smoke.cjs require Playwright and Chromium. Run `npm install --no-save playwright`, `npx playwright install chromium`, then `node smoke.cjs` after building. You can set CHROMIUM_PATH to use an installed browser. The checks load the HTML locally through a Playwright route, check the dimensions and shader bindings of each texture pair, render the original six districts and simulate all 630 ordered Team Deathmatch faction and map combinations, escalator crossings, all six station stairways, flash decay, steady rifle poses at rest and after sprinting or firing, hand motion, pulse response and knockdown recovery across all venues, Chinatown crossings, lanterns, slide recovery, respawning killstreak tiers, streak resets and scoring. For Grahame Rise, both roles are tested for route connectivity, six stair crossings, occlusion, pickup, drops, returns, timeouts, bot extraction and clean transitions to Team Deathmatch. For each crew, they also check pistol framing, finger movement, recoil recovery, sprinting, the SW9 reload and returning to a previously interrupted animation. They check crew items, slot switching, reload cancellation, zoom, scoring, delayed melee hits and gear on respawn. They verify that all open navigation cells connect, both ends are reachable and the original four maps have at least 20% more open cells than in 1.12. Trafalgar Square has a separate connectivity and landmark check. The tests check all ten spawn positions and names, the nine bots’ opening routes, and Kill Cam timing and scoring for the fifth opponent on the original six maps. They check the blood toggle and fade on all five Team Deathmatch maps, then check breakable scenery on each map, including pane occlusion, collision changes, debris cleanup, timed restoration and occupied spaces. They sample the transforms of every bot's joints, validate deformed clothing vertices and normals, and report cover actions and fall variations for each team.

Run `node interiors-smoke.cjs` to walk through the entrances, operate the shutters with keyboard, touch and controller and check navigation on each map. Run `node night-spots-smoke.cjs` to check the three West End routes, doorways, windows, indoor cameras, activities and Star Run. Set `SNAPSHOTS` to an existing directory for rendered views.

Run `node motion-smoke.cjs` and `node street-motion-smoke.cjs` for browser-free checks of foot contact, movement, falling, settling and resets at different frame rates.

Run `node next-match-smoke.cjs` to check the fresh map, retained faction and random rivals, results controls, rewards, rematches and series progression. Run `node playground-smoke.cjs` for the climb, bridge, slide, drops and respawn. Run `node hedge-smoke.cjs` for individual hedge sections, open routes, debris and regrowth.

Run `node westfield-smoke.cjs` to check individual panes, frame fragments, the car body, both parking decks, alarm triggers, lights and reset. Run `node car-alarm-smoke.cjs` to check the generated chirps, matching light pulses, distance, deck separation, simultaneous alarms, mute, pause and rematch.

Run `node stash-maps-smoke.cjs` with the same browser setup to check the two new Stash Run locations, all four ramps, floor separation, cover, player routes, carrier motion, bag drops and returns, the defence clock, Kill Cam timing and unassisted bot extractions for both teams.

Run `node garage-save-smoke.cjs` to check old saves, all car prices, duplicate purchases, shared spending, stale tabs, session-only saves and extra grenades, including repeated presses, failed writes and single issue. Run `node supplies-smoke.cjs` with Playwright and Chromium for the grenade shop by keyboard and touch, deaths, round changes, Stash Run and a private guest. The browser checks in `drive-smoke.cjs` include previewing locked cars, confirming and cancelling purchases, switching cars from the map and restoring ownership after reload. `series-smoke.cjs` spends match payouts on the Ion S, then uses the remaining cash at Bossman’s.

Run `node drive-sim-smoke.cjs` to check all four cars, road length, both crossings on foot, quays, tunnel, pedestrian bounds, traffic loops and spacing, 36 destinations, circuit and streak pay, police pursuits, resets, street boundaries, ride switching, phone ownership, rival pursuits, payouts, door travel, 384 close approaches, alternate doors, re-entry, on-foot deliveries, camera clearance, hits, crowd reactions and arrests. Run `node drive-smoke.cjs` with the browser setup above for desktop, simulated Xbox and phone checks covering all three starting locations, the full drive through the tunnel onto London Bridge, cameras, controls, route selection, free drive, delivery, on-foot movement, aim, fire, reload, police response, e-bike controls, phone snatching, wallet persistence and return to matches. Set `SNAPSHOTS` to an existing directory to save screenshots. Run `node drive-audio-smoke.cjs` to check engine output, e-bike and scooter motors, phone cues, river and tunnel ambience, mixer controls, door and seat sounds, on-foot cues, wet and dry steps, pause and shutdown.

Run `node door-smoke.cjs` with the same browser setup to render both directions on all four cars and check the return to each driving camera. Set `SNAPSHOTS` to an existing folder to save frames. With `MOTION=1` and `SNAPSHOTS` set, it records the Vesper sequence at 24 fps as numbered JPEGs with a sound cue log.

Run `node faces-smoke.cjs` to check all 50 portraits, blinking, gaze, celebration smiles, face reset, zoom, rotation, crew selection, mobile framing and direct portrait links in Cast.html. Set `SNAPSHOTS` to a folder to save one close-up per character.

Run `node daylight-smoke.cjs` to compare rendered frames for all 30 combinations, check existing and new saved preferences, test all Random outcomes across rounds and verify that changes from pause preserve the clock, scores and broken glass. Set `SNAPSHOTS` to an existing directory to save the views used on the stop cards.

Run `node scenery-smoke.cjs` to check lighting, the reduced motion preference, marks on all ten maps, breakable glazing and ceramics, occupied spaces and restoration. Run `node replay-shots-smoke.cjs` for the bullets, flashes, smoke and grenades shown in replays. Run `node replay-blood-smoke.cjs` for Kill Cam timing, blood settings, short lives and cleanup on skip or respawn. Both accept SNAPSHOTS set to an existing directory.

Run `node crouch-smoke.cjs` to check sight lines and incoming damage while standing, crouched and prone across all ten maps, including both Westfield decks. It also checks low cover at Trafalgar Square, crawling, the prone hit area, sprinting out of a slide, holding through a slide, jumping and respawning.

Run `node controller-smoke.cjs` with the same Playwright setup to exercise a simulated Xbox controller, including menu navigation, analog movement and look, dead zones, tapping and holding Y, holding and releasing RB, grenade types, the grenade shop, crouching, going prone, sliding, match actions, shop collection, replay skip, disconnect and keyboard fallback.

Run `node finale-smoke.cjs` to check winner and MVP selection, motion on all five characters, a saved play across respawns, both Stash Run outcomes, draws, replay cameras, audio cues, blood settings, skipping, watching again, payouts and rematches. Set SNAPSHOTS to an existing directory for desktop and phone screenshots.

Run `node features-smoke.cjs` to check Police and Roadmen portrait framing, crew selection, all ten stops and their images, keyboard map navigation, going back, Stash Run roles, starting at Trafalgar Square, simulated gamepad Select, touch controls, scoreboard updates and reset, phone layouts, replay rendering, skipping and respawn. Set SNAPSHOTS to an existing directory to capture screenshots.

Run `node specials-smoke.cjs` to exercise the three new shortcuts, draw, idle, aim and reload poses, switching mid-animation, delayed impacts, cover, rematches, all ten crew finishes and portrait rendering. Set `SNAPSHOTS` to a directory to save the frames.

Run `node tactical-smoke.cjs` for cloud size, exposure, damage timing and reduced motion. Run `node gadget-smoke.cjs` to check all five grenade choices, both electric items, three-grenade upgrades, throw distance, interrupted wind-ups, bought extras, overlapping throws, temporary stuns, smoke clearing, area scoring, cooldowns, refills and rematches. Set `SNAPSHOTS` to an existing directory to save the rendered models and effects.

Run `node armoury-smoke.cjs` with the same Chromium setup to test streak payouts, purchases, repeated visits and reloads on desktop and touch layouts. Run `node counter-smoke.cjs` for an in-match check of prepaid collection, buying at the till, automatic equipment selection and leaving early. The gameplay suite checks both shop approaches on all ten maps, starting inventory, locked slots, wheel selection, collection and spending limits before earning all three items. The audio checks start with those items already unlocked.

Run `node series-smoke.cjs` to check configurable targets, scoring modes, controller input, round transitions, cumulative totals, MVP replay and single payouts in Team Deathmatch and Stash Run.

Run `node crew-talk-smoke.cjs` for all 90 ordered matchups, the five officer counts, voice selection, sighting and reply timing, captions and round resets. Run `node kit-audio-smoke.cjs` for all 13 equipment slots, the four reflection types, shots through walls, reload timing, cancellation, muted playback and Open World.

Run `node soundscape-smoke.cjs` to check title and lobby loops, match results, replays, rematches, mixer controls, sprint and recovery, hurt and death reactions, ambience across all ten maps, and dialogue spacing with frequent kills and a round change.

Run `node crew-jobs-smoke.cjs` for the eleven killstreaks added in 1.67.0, on every map and for private guests. Run `node new-calls-smoke.cjs` for Undercover, Call for Backup and the drone on every map. Run `node returns-smoke.cjs` for Stash defender returns and aim in every stance. Run `node close-quarters-smoke.cjs` for the guns, models and close fighting of the bots on the two Deathmatch levels. Run `node glass-smoke.cjs` for the windows, televisions, washing machines, mannequins and corridor doorways on the two Deathmatch levels. Run `node flats-smoke.cjs` for the rooms, doorways, doors and lights of the flats and stairs on Alderwick Estate. Run `node gear-pictures-smoke.cjs` for the grenade and melee pictures in every menu. Run `node progression-smoke.cjs` for XP, levels, unlocks, the match report, the reset, crosshairs and the new guns. It checks the rules against `progression-examples.json`, which comes from the desktop game. Run `node outfits-smoke.cjs` for crew outfits in the shop, a match and a private room. Run `node west-end-smoke.cjs` for the layout, ramps, ceilings, rooms, bots and Stash Run at Regent Quarter and Soho Roof Gardens. Run `node two-up-smoke.cjs` for E Block’s bike on every map, its health, shots, sounds and limits. Run `node dog-audio-smoke.cjs` to hear out Off the Lead: the whistle, release, barks, snarl, bite and gang lines with the real recordings. Run `node audio-smoke.cjs` with the same Playwright setup to check all 287 built-in recordings, the six synthesised action and reload cues, sleeve movement while crawling, stereo hedge rustles, opening dialogue in both directions for the Travellers against the Spice Boys, E Block against The Turks and Tech Bros against Punks, primary selection and attacks, the sprint heartbeat on four Team Deathmatch maps, ambience and role selection at all three Stash Run stops, Trafalgar Square, Granary Square and Pembury Estate ambience and scoreboards, sound controls and pause behaviour.

Run `node kill-award-smoke.cjs` in Chromium to check single and rapid kills, capped points, Stash Run, revenge, compact layouts, reduced motion, the last kill and saved XP. The multiplayer test checks that only the confirmed scorer receives an award and that XP carries across rounds and resets on rematch.

Run `node bindings-smoke.cjs` with Chromium for direct remapping from the title and pause screens, mouse chords, quick clicks, scoped aim, Xbox triggers, keyboard and controller swaps, resets, saved controls and two-finger play. Run `node drive-bindings-smoke.cjs` to check Open World key and button changes, analog input, on-foot aim and fire, remapped riding and phone controls, saved payouts, HUD prompts and transitions.

Run `node rooms-smoke.cjs` and `node match-sync-smoke.cjs` for full rooms, input validation, seat changes, movement, prone animation, grenade limits, bought extras, throw power, action timing, disconnect handling and round transitions. With the same Playwright setup, run `node world-sync-smoke.cjs` for all ten maps, shared scenery and the three Stash Run objectives.

Run `node peers-smoke.cjs` to exercise ordered WebRTC delivery in two browser contexts, plus same-browser fallback. Run `node multiplayer-smoke.cjs` to play both modes in two local windows, test rewards, multiple rounds and bot takeover, and check that Open World stays offline. Set `PEERJS_CLOUD=1` on either command to use live PeerJS signalling. In the latter test this also switches the game from two local tabs to two isolated browser contexts. WebRTC tests use a loopback-only TURN fixture in `peers-relay.cjs` so they run where direct UDP is blocked. This fixture is excluded from the game build.

See [surface credits](materials/README.md) for the Poly Haven assets.

## Arcade deployment

Trocadero Arcade serves a copy of this project's built `index.html` at `gangs-of-london/index.html` in `phil526/phil526.github.io`. Keep that file in sync with game releases. The arcade homepage lists the game and uses `thumbs/gangs-of-london.webp` for the card. The title screen, pause menu and results screen link back to the arcade when hosted on its domains.
