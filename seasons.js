const assert=require('node:assert')
const stockV4=[0,0,0,0,0]
let worst=0,passed=0,types=new Set()
for(let seed=1;seed<=36;seed++){
 let s=start(seed),last=zone(s,0)
 for(let x=0;x<2000;x++){
  let z=zone(s,x)
  types.add(z.n)
  if(z.i!==last.i){
   assert(z.d<0&&last.d>=34)
   assert(abs(road(s,x)-road(s,x-.001))<.01)
  }
  worst=max(worst,abs(hill(s,x+.25)-hill(s,x))*4)
  last=z
 }
 while(s.x<66&&!s.dead&&s.t<16)tick(s,s.air>.12?Math.sign(s.w):1,stockV4,()=>{})
 if(s.x>=66&&!s.dead)passed++
}
console.log({passed,types:types.size,worst})
assert(passed===36&&types.size===53)
let s=start(123,51),rear=[]
for(let j=0;j<600;j++){tick(s,1,stockV4,()=>{});rear.push(s.wheels[0])}
assert(rear[590]-min(...rear)>.09)
for(let id of [63,64,65]){
 let car=start(123,id),moved=0
 while(car.t<10&&car.x<40&&!car.dead){
  tick(car,1,stockV4,()=>{})
  if(id===64&&car.x<18)assert(car.parts.length===9&&car.parts.every(p=>p.body.getPosition().y>0))
  moved=max(moved,...car.parts.map(p=>abs(p.body.getPosition().x-p.x)))
 }
 console.log(id,car.x,moved)
 assert(moved>.1||id===65&&abs(car.parts[0].body.getAngle())>.25)
}
