// Most tests want every item, so give a new profile a top level and, with no
// wallet of its own, the two electric items.
async function allGear(page){
 await page.evaluate(()=>{if(localStorage.getItem('gangs-of-london.xp.v1')===null)localStorage.setItem('gangs-of-london.xp.v1','200000');const key='gangs-of-london.armoury.v1';if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify({cash:0,owned:['STUN GUN','TASER']}))})
}
// Finish the XP bar, then continue to the results.
async function passReport(page){
 await page.evaluate(()=>{for(let i=0;i<2;i++)document.getElementById('reportDone')?.click()})
}
// Exercise the public single-faction flow with a reproducible opponent.
// Only the synchronous menu click sees the chosen draw. No test API ships.
async function lineup(page,side,opponent){
 await allGear(page)
 const teams=page.locator('.team')
 const n=await teams.count()
 if(!Number.isInteger(opponent)||opponent<0||opponent>=n||opponent===side)throw Error('Invalid rival')
 const value=(opponent-(opponent>side?1:0)+.5)/(n-1)
 await teams.nth(side).evaluate((button,value)=>{
   const saved=Math.random
   try{Math.random=()=>value;button.click()}finally{Math.random=saved}
 },value)
 await page.click('#fcGo')
 await page.waitForSelector('#deploy')
}
async function setupMap(page,side,opponent){
 await lineup(page,side,opponent)
 await page.click('#mapRules')
}
async function launch(page){
 await page.click('#depart')
 await page.click('#deploy')
}
module.exports={allGear,passReport,lineup,setupMap,launch}
