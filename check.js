const ok=require('node:assert')
for(let i of [-1,1]){
 ok(abs(spin(i,-i,0))>1);ok(abs(spin(i,i,0))<1);ok(abs(spin(.01,i,5))<=.01);ok.equal(spin(.05*i,i,5),0)
}
let car=start(42)
for(let i=0;i<800;i++)drive(car,1,[0,0,0,0,0])
console.log(car.x,car.z,car.dead);ok(car.x>30&&car.z>18&&!car.dead)
ok(hill(car,50)!=hill(start(4),50))
ok.equal(names.length,53)
for(let n=1;n<=50;n++){
 let s=start(123,n,n%8)
 for(let j=0;j<320;j++){s.x=j/8;s.y=hill(s,s.x)+1;tick(s,1,[1,1,1,1,1],()=>{});ok(Number.isFinite(s.y+s.a+road(s,s.x)))}
}
let jump=start(42),prize=0
jump.y=6
for(let i=0;i<60;i++)drive(jump,0,[0,0,0,0,0],hill,{},v=>prize+=v)
ok.equal(prize,0)
for(let i=0;i<60;i++)drive(jump,0,[0,0,0,0,0],hill,{},v=>prize+=v)
ok(prize>0)
for(let i=0;i<8;i++)ok.equal(floor(biome(jump,i*275)),i)
// Physical contact with a wall, a narrow ridge between wheels and a roof landing.
const stock=[0,0,0,0,0],flat=()=>0
let wall=start(3),wallRig=makeRig(wall,stock)
wallRig.world.createBody(V(5,2)).createFixture(P.Box(.2,2))
for(let j=0;j<320;j++)drive(wall,1,stock,flat)
console.log('wall',wall.x,wall.contact)
ok(wall.far<3.22&&wall.contact)
let ridge=start(3);ridge.y=2
let ridgeRig=makeRig(ridge,stock)
ridgeRig.world.createBody(V(0,.55)).createFixture(P.Box(.25,.55))
for(let j=0;j<120;j++)drive(ridge,0,stock,flat)
console.log('ridge',ridge.y,ridge.contact)
ok(ridge.y>1.41&&ridge.contact==='floor')
let roof=start(3);roof.a=PI;roof.y=1.75
for(let j=0;j<120&&!roof.dead;j++)drive(roof,0,stock,flat)
console.log('roof',roof.y,roof.contact)
ok(roof.dead&&roof.y>1.05&&roof.contact==='roof')
let accel=start(3)
for(let j=0;j<100;j++)drive(accel,1,stock,flat)
console.log('acceleration',accel.a,accel.wheels)
ok(accel.wheels[0]<accel.wheels[1]&&accel.a>.01)
for(let j=0;j<120;j++)drive(accel,-1,stock,flat)
ok(accel.v<0)
let side=start(5),bonus=0
Object.assign(side,{y:4,air:.75,v:1})
makeRig(side,stock).world.createBody(V(1.65,3.25)).createFixture(P.Box(.1,.18))
for(let j=0;j<4;j++)drive(side,0,stock,flat,{},v=>bonus+=v)
ok(side.air>.75&&bonus===0)
for(let sign of [-1,1]){
 let a=start(3);Object.assign(a,{y:20,w:sign,air:.1})
 for(let j=0;j<120;j++)drive(a,sign,stock,flat)
 ok(abs(a.w)<.06&&abs(a.a)<.3)
}
let bridge=start(123,57)
for(let i=0;i<420;i++)tick(bridge,1,stock,()=>{})
ok(bridge.planks.length===14&&bridge.x>26&&!bridge.dead)
