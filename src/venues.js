// Stable Tube stop IDs also index saved time-of-day preferences.
export const HYDE_PARK=6,WESTFIELD=7,GRANARY=8,PEMBURY=9,REGENT=10,SOHO=11
export const venueKeys=['arcade','brixton','tube','chinatown','estate','trafalgar','hyde-park','westfield','granary','pembury',
 'regent','soho','regent-stash','soho-stash']
export const isStash=venue=>venue===4||venue===HYDE_PARK||venue===WESTFIELD||venue>SOHO
// The last two places each have a second ID for Stash Run. They share the
// scenery, the photographs and the time of day with the first.
export const site=venue=>venue>SOHO?venue-2:venue
export const siteCount=SOHO+1,bothModes=venue=>venue>=REGENT
export const inMode=(venue,stash)=>bothModes(venue)?site(venue)+(stash?2:0):venue
