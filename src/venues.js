// Stable Tube stop IDs also index saved time-of-day preferences.
export const HYDE_PARK=6,WESTFIELD=7,GRANARY=8,PEMBURY=9,REGENT=10,SOHO=11,ALDERWICK=14,BRENT=15
export const venueKeys=['arcade','brixton','tube','chinatown','estate','trafalgar','hyde-park','westfield','granary','pembury',
 'regent','soho','regent-stash','soho-stash','alderwick','brent-cross']
// Every player for themselves, on stages with several floors.
export const isSolo=venue=>venue>=ALDERWICK
// Deathmatch always goes to 30, whatever the team target is set to.
export const soloGoal=30
export const isStash=venue=>venue===4||venue===HYDE_PARK||venue===WESTFIELD||venue>SOHO&&venue<ALDERWICK
// The last two places each have a second ID for Stash Run. They share the
// scenery, the photographs and the time of day with the first.
export const site=venue=>venue>SOHO?venue-2:venue
// Places that teams play in. The two after them are for Deathmatch alone.
export const teamSites=SOHO+1
export const siteCount=site(BRENT)+1,bothModes=venue=>venue>=REGENT&&venue<ALDERWICK
// The menus list places. This finds the level a place opens with.
export const firstVenue=place=>place>SOHO?place+2:place
export const inMode=(venue,stash)=>bothModes(venue)?site(venue)+(stash?2:0):venue
