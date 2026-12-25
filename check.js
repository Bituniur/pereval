const ok=require('node:assert')
for(let i of [-1,1]){
 ok(abs(spin(i,-i,0))>1);ok(abs(spin(i,i,0))<1);ok.equal(spin(.01,i,5),.01);ok.equal(spin(.05*i,i,5),0)
}
let car=start(42)
for(let i=0;i<800;i++)drive(car,1,[0,0,0,0,0])
console.log(car.x,car.z,car.dead);ok(car.x>30&&car.z>18&&!car.dead)
ok(hill(car,50)!=hill(start(4),50))
ok.equal(names.length,50)
for(let n=1;n<=50;n++){
 let s=start(123,n,n%8)
 for(let j=0;j<320;j++){s.x=j/8;s.y=hill(s,s.x)+1;tick(s,1,[1,1,1,1,1],()=>{});ok(Number.isFinite(s.y+s.a+road(s,s.x)))}
}
