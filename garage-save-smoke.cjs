// Each tab runs a fresh copy of the real wallet against the same saved data.
const assert=require('node:assert/strict'),vm=require('node:vm'),esbuild=require('esbuild')
const key='gangs-of-london.armoury.v1'
const bundle=esbuild.buildSync({
 absWorkingDir:__dirname,entryPoints:['src/progression.js'],bundle:true,write:false,
 format:'iife',globalName:'wallet'
})
const script=new vm.Script(bundle.outputFiles[0].text+'\nwallet')
const tab=localStorage=>script.runInNewContext({localStorage})
function storage(save){
 const data=new Map([['gangs-of-london.xp.v1','200000']])
 if(save)data.set(key,JSON.stringify(save))
 return {
   getItem:k=>data.get(k)??null,
   setItem:(k,v)=>data.set(k,String(v)),
   read:()=>JSON.parse(data.get(key))
 }
}

const fresh=tab(storage())
assert.equal(fresh.cash(),0)
assert.equal(fresh.ownsCar(0),true)
assert.equal(fresh.buyCar(0),false)
for(const [index,id,price] of [[1,'sabre',1800],[2,'apex',3000],[3,'ion',900]]){
 const store=storage({cash:price-1}),garage=tab(store)
 assert.equal(fresh.ownsCar(index),false)
 assert.equal(garage.buyCar(index),false,id+' costs more than the balance')
 assert.equal(garage.cash(),price-1)
 garage.payDelivery(1)
 assert.equal(garage.buyCar(index),true,id+' at exact price')
 assert.equal(garage.ownsCar(index),true)
 assert.equal(garage.cash(),0)
 assert.deepEqual(store.read().cars,[id])
 const restored=tab(store)
 assert.equal(restored.ownsCar(index),true)
 assert.equal(restored.cash(),0)
 restored.payDelivery(price)
 assert.equal(restored.buyCar(index),false)
 assert.equal(restored.cash(),price)
}
const invalid=tab(storage({cash:5000,cars:'sabre'}))
assert.equal(invalid.ownsCar(1),false)
for(const index of [-1,4,1.5,NaN,'1',null]){
 assert.equal(invalid.ownsCar(index),false)
 assert.equal(invalid.buyCar(index),false)
}
assert.equal(invalid.cash(),5000)
console.log('Free starter, price boundaries, stable car IDs and invalid purchases passed')

// A pre-garage save has a paid order and an owned item. Both tabs start
// with enough for the Apex, but the first purchase changes that.
const legacy={cash:3600,owned:['PISTOL'],orders:['SHOTGUN']}
const shared=storage(legacy),a=tab(shared),b=tab(shared)
assert.ok(a.owns(1)&&a.pending(2)&&a.ownsCar(0))
assert.equal(a.buyCar(1),true)
assert.deepEqual(shared.read(),{...legacy,cash:1800,cars:['sabre']})
assert.equal(b.buyCar(2),false)
assert.equal(b.buyCar(1),false)
assert.equal(b.collect(2),true)
assert.equal(b.cash(),1800)
assert.equal(a.order(5),true)
assert.equal(a.cash(),1400)
assert.equal(b.payMatch([20,16],5).total,550)
a.payDelivery(1050)
assert.equal(a.cash(),3000)
assert.equal(b.buyCar(2),true)
a.refreshWallet()
assert.equal(a.cash(),0)
assert.equal(a.ownsCar(2),true)
const saved=tab(shared)
assert.equal(saved.cash(),0)
assert.ok(saved.owns(1)&&saved.owns(2)&&saved.pending(5)&&!saved.pending(2))
assert.ok(saved.ownsCar(0)&&saved.ownsCar(1)&&saved.ownsCar(2)&&!saved.ownsCar(3))
console.log('Legacy saves, stale tabs, Bossman’s orders, match rewards and deliveries passed')

// Choosing a tactical never edits the shared wallet or unlocks upgrades.
const grenades=[5,6,7]
const allocation=player=>grenades.map(i=>player.matchCapacity(i))
const account={cash:600,owned:['SMOKE GRENADE'],orders:['STUN GRENADE']}
const store=storage(account)
store.setItem('gangs-of-london.tactical',9)
const player=tab(store)
assert.equal(player.tactical,5)
assert.deepEqual(allocation(player),[1,2,3])
player.chooseTactical(7)
player.chooseTactical(6)
assert.deepEqual(allocation(player),[0,2,3])
assert.deepEqual(store.read(),account)
const loaded=tab(store)
assert.equal(loaded.tactical,7)
assert.ok(!loaded.available(5)&&loaded.pending(5)&&loaded.available(6)&&!loaded.owns(6))
assert.ok(loaded.collect(5)&&loaded.collect(6))
assert.deepEqual(allocation(loaded),[3,3,3])
assert.equal(loaded.cash(),0)
console.log('Tactical preferences, invalid choices, outstanding orders and paid upgrades passed')

for(const blocked of ['getItem','setItem']){
 const store=storage({cash:900})
 store[blocked]=()=>{throw Error('Storage unavailable')}
 const session=tab(store)
 session.chooseTactical(7)
 assert.deepEqual(allocation(session),[0,2,1])
 if(blocked==='getItem')session.payDelivery(900)
 assert.equal(session.buyCar(3),true)
 assert.equal(session.sessionOnly,true)
 for(let i=0;i<3;i++)session.payMatch([0,1])
 assert.equal(session.order(8),true)
 assert.ok(session.ownsCar(3)&&session.pending(8))
 assert.equal(session.cash(),50)
 assert.equal(tab(store).ownsCar(3),false)
}
console.log('Session-only progress after storage read or write failure passed')

// Extra grenades. Every purchase and every issue is one write to the wallet.
{
 const store=storage({cash:360,owned:['PISTOL']}),a=tab(store),b=tab(store)
 assert.deepEqual([...a.supplyTypes].map(a.supplyPrice),[75,100,50,125,75])
 assert.equal(a.buySupply(6,0),'bought')
 assert.deepEqual(store.read(),{cash:260,owned:['PISTOL'],orders:[],cars:[],supplies:{GRENADE:1}})
 // The other tab still shows none. Its press, or a repeat, costs nothing.
 assert.equal(b.buySupply(6,0),'changed')
 assert.equal(a.buySupply(6,0),'changed')
 assert.equal(b.cash(),260)
 assert.equal(b.buySupply(6,1),'bought')
 assert.equal(a.buySupply(6,2),'bought')
 assert.equal(a.buySupply(6,3),'full')
 assert.equal(a.buySupply(5,0),'cash')
 assert.equal(a.buySupply(7,0),'bought')
 assert.equal(a.buySupply(7,1),'cash')
 assert.equal(a.cash(),10)
 for(const slot of [0,8,99,-1,'6',null])assert.equal(a.buySupply(slot,0),'changed')
 assert.equal(a.cash(),10)
 // Other spending and payouts leave the pending stock alone.
 b.payDelivery(5)
 const restored=tab(store)
 assert.deepEqual([...restored.supplyTypes].map(restored.supplied),[0,3,1,0,0])
 // Only one tab can take the stock into a round, and only once.
 assert.deepEqual([...restored.takeSupplies()],[0,3,1,0,0])
 assert.deepEqual([...a.takeSupplies()],[0,0,0,0,0])
 assert.deepEqual([...restored.takeSupplies()],[0,0,0,0,0])
 assert.deepEqual(store.read(),{cash:15,owned:['PISTOL'],orders:[],cars:[]})
}
{
 const store=storage({cash:200}),a=tab(store)
 assert.equal(a.buySupply(13,0),'bought')
 assert.equal(a.buySupply(14,0),'bought')
 assert.equal(a.cash(),0)
 const b=tab(store)
 assert.deepEqual([...b.takeSupplies()],[0,0,0,1,1])
 assert.deepEqual([...a.takeSupplies()],[0,0,0,0,0])
}
for(const supplies of [null,[],'3',{GRENADE:4},{GRENADE:-1},{GRENADE:1.5},{GRENADE:'2'},{SNIPER:1}]){
 const player=tab(storage({cash:5,supplies}))
 assert.deepEqual([...player.takeSupplies()],[0,0,0,0,0])
}
{
 const store=storage({cash:500}),write=store.setItem,player=tab(store)
 assert.equal(player.buySupply(6,0),'bought')
 // A write that fails charges nothing and issues nothing. It works again later.
 store.setItem=()=>{throw Error('Storage full')}
 assert.equal(player.buySupply(6,1),'unsaved')
 assert.equal(player.buySupply(5,0),'unsaved')
 assert.deepEqual([player.cash(),player.supplied(6),player.supplied(5),player.sessionOnly],[400,1,0,false])
 assert.deepEqual([...player.takeSupplies()],[0,0,0,0,0])
 store.setItem=write
 assert.deepEqual([...player.takeSupplies()],[0,1,0,0,0])
 assert.equal(tab(store).supplied(6),0)
 assert.equal(tab(store).cash(),400)
}
console.log('Extra grenades: prices, cap, repeats, stale tabs, single issue, bad saves and failed writes passed')
