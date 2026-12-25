function attempt(seed,level,cap,limit=145){
 let s=start(seed),cash=0,L=[level,0,0,0,0],events=new Set()
 while(!s.dead&&s.x<limit&&s.t<30){tick(s,s.v<cap?1:0,L,v=>cash+=v);events.add(eventAt(s))}
 return [floor(s.far),cash,zone(s,35).n,...events]
}
const assert=require('node:assert')
let passes=[]
for(let level of [0,1]){
 let a=Array.from({length:100},(_,j)=>attempt(j+1,level,18))
 let best=a.map((v,i)=>[v,...[6,8,10,12].map(c=>attempt(i+1,level,c))].sort((a,b)=>b[0]-a[0])[0])
 assert(best.every(v=>v[0]>=60))
 assert(a.every(v=>v[1]>=12))
 passes.push(best.filter(v=>v[0]>=140).length)
 console.log({level,firstPurchase:a.filter(v=>v[1]>=24).length,minCash:Math.min(...a.map(v=>v[1])),reach140:passes[level]})
}
assert(passes[1]>passes[0])
let route=start(3469),seen=new Set(),weather=new Set()
for(let cap of [12,12,12,12,9,9,12,12,12,12,12,17,12,12,17,12,12,12,12,17,12,12,12,7,12,26,12,12].entries()){
 while(route.x<(cap[0]+1)*70){
 assert(!route.dead&&route.t<600)
 tick(route,route.air>.15?Math.sign(route.w):route.v<cap[1]?1:0,[5,5,5,5,5],()=>{})
 seen.add(floor(biome(route,route.x)));weather.add(eventAt(route))
 }}
console.log(route.x,seen,weather)
assert.equal(seen.size,8);assert.equal(weather.size,4)
