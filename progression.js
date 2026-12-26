function attempt(seed,level,cap,limit=145,stabilize=false){
 let s=start(seed),cash=0,L=[level,0,0,0,0],events=new Set()
 while(!s.dead&&s.x<limit&&s.t<30){tick(s,stabilize&&s.air>.08?Math.sign(s.w):s.v<cap?1:0,L,v=>cash+=v);events.add(eventAt(s))}
 return [floor(s.far),cash,zone(s,35).n,...events]
}
const assert=require('node:assert')
let passes=[]
for(let level of [0,1]){
 let a=Array.from({length:100},(_,j)=>attempt(j+1,level,18))
 let best=a.map((v,i)=>{
  let top=v
  for(let cap of [18,12,10,8,6]){
   if(top[0]>=140)break
   let run=attempt(i+1,level,cap,145,true)
   if(run[0]>top[0])top=run
  }
  return top
 })
 assert(best.every(v=>v[0]>=60))
 assert(a.every(v=>v[1]>=12))
 passes.push(best.filter(v=>v[0]>=140).length)
 console.log({level,firstPurchase:a.filter(v=>v[1]>=24).length,minCash:Math.min(...a.map(v=>v[1])),reach140:passes[level]})
}
assert(passes[1]>passes[0])
// Record the old input sequence separately for comparison.
if(process.argv.includes("--legacy-route")){
let route=start(3469),seen=new Set(),weather=new Set()
for(let cap of [12,12,12,12,9,9,12,12,12,12,12,17,12,12,17,12,12,12,12,17,12,12,12,7,12,26,12,12].entries()){
 while(route.x<(cap[0]+1)*70){
 assert(!route.dead&&route.t<600)
 tick(route,route.air>.15?Math.sign(route.w):route.v<cap[1]?1:0,[5,5,5,5,5],()=>{})
 seen.add(floor(biome(route,route.x)));weather.add(eventAt(route))
 }}
console.log(route.x,seen,weather)
assert.equal(seen.size,8);assert.equal(weather.size,4)
}
