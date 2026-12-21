// Exercise the public single-faction flow with a reproducible opponent.
// Only the synchronous menu click sees the chosen draw. No test API ships.
async function lineup(page,side,opponent){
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
module.exports={lineup,setupMap,launch}
