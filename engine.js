const {sin,cos,abs,min,max,atan,PI,floor}=Math,cl=(x,a,b)=>max(a,min(x,b)),dt=1/120
function spin(w,p,h){
 if(!p||abs(w)<.045&&w*p<0)return w
 return w*p<0?Math.sign(w)*min(5.8,abs(w)*(1+dt*(2+h*.3))):Math.sign(w)*max(0,abs(w)-dt*(5+h))
}
function start(seed,id=0,b=0){
 return {seed,id,b,x:0,y:1.15,v:0,u:0,a:0,w:0,t:0,air:0,turn:0,far:0,cx:3,cy:1,z:17,flags:{},wheels:[.6,.6]}
}
function rand(s,i){let n=Math.imul(i+173,1597334677)^s.seed;n=Math.imul(n^n>>>16,2246822507);return ((n^n>>>13)>>>0)/4294967296}
function biome(s,x){return s.b+max(0,x)/275}
function hill(s,x){
 let k=s.seed%1000,f=biome(s,x),i=floor(f),A=[3,6,11,5,4,2,10,7,3],q=cl((f-i-.73)/.27,0,1)
 return cl((x-4)/28,0,1)*((A[i%8]*(1-q)+A[i%8+1]*q)*sin(x*.043+k)+1.2*sin(x*.124+k)+.27*sin(x*.44+k)+.045*sin(x*1.6+k))
}
const P=typeof planck==='undefined'?require('planck'):planck,V=P.Vec2,rigs=new WeakMap()
function makeRig(s,L){
 const world=new P.World(V(0,-17)),car=world.createDynamicBody({position:V(s.x,s.y),angle:s.a,bullet:true,angularDamping:.12})
 const rig={world,car,axles:[],ground:world.createBody(),props:new Map(),hit:0}
 function fixture(body,shape,density,tag,friction=.46){
  const f=body.createFixture(shape,{density,friction,restitution:.06,filterGroupIndex:-1})
  f.setUserData(tag)
 }
 fixture(car,P.Box(1.56,.21,V(0,-.14),0),1.2,'floor')
 fixture(car,P.Box(1.635,.26,V(0,.1),0),.55,'bumper')
 fixture(car,P.Box(.88,.4,V(-.24,.67),0),.26,'cab')
 fixture(car,P.Box(.97,.065,V(-.24,1.08),0),.22,'roof')
 car.setLinearVelocity(V(s.v,s.u));car.setAngularVelocity(s.w)
 for(let j of [-1,1]){
  const pos=car.getWorldPoint(V(j*1.03,-.69)),wheel=world.createDynamicBody(pos)
  fixture(wheel,P.Circle(.445),.51,'tyre',1.45)
  wheel.setLinearVelocity(V(s.v,s.u));wheel.setAngularVelocity(-s.v/.445)
  const joint=world.createJoint(P.WheelJoint({enableMotor:true,frequencyHz:3.85+.22*L[4],dampingRatio:.58+.045*L[4]},car,wheel,pos,car.getWorldVector(V(0,1))))
  world.createJoint(P.RopeJoint({bodyA:car,bodyB:wheel,localAnchorA:V(j*1.03,0),localAnchorB:V(),maxLength:.81}))
  world.createJoint(P.RopeJoint({bodyA:car,bodyB:wheel,localAnchorA:V(j*1.03,-1.2),localAnchorB:V(),maxLength:.99}))
  rig.axles.push({wheel,joint})
 }
 world.on('pre-solve',c=>{
  let tags=[c.getFixtureA().getUserData(),c.getFixtureB().getUserData()]
  c.setFriction(tags.includes('tyre')?rig.grip:.42)
 })
 world.on('post-solve',(c,imp)=>{
  for(let f of [c.getFixtureA(),c.getFixtureB()]){
   if(f.getBody()!==car)continue
   let tag=f.getUserData(),impact=max(0,...imp.normalImpulses)/car.getMass()
   if(impact>.01)s.contact=tag
   if(tag==='roof'||tag==='cab')rig.roof=true
   rig.hit=max(rig.hit,impact)
  }
 })
 rigs.set(s,rig);return rig
}
function track(r,s,ground){
 let k=floor(s.x/3),z=zone(s,s.x),mutable=[7,21,22,25,26,29,31,33,34,35,42,43,44,49].includes(z.n)&&z.d>-8&&z.d<34
 if(k!==r.k||mutable||r.mutable){
  r.mutable=mutable;r.k=k
  let pts=[]
  for(let j=-24;j<=36;j++){
   let x=k*3+j*.25
   pts.push(V(x,ground(s,x)))
  }
  if(r.path)r.ground.destroyFixture(r.path)
  r.path=r.ground.createFixture(P.Chain(pts,false),0)
 }
 if(ground!==road)return
 const active=new Set()
 objects(s,s.x).forEach((o,j)=>{
  let key=z.i+':'+j
  if(abs(o.x-s.x)>12)return
  active.add(key)
  let b=r.props.get(key)
  if(!b){
   b=r.world.createBody({type:o.type==='box'?'dynamic':'kinematic',position:V(o.x,o.y)})
   b.createFixture(['ball','rock','log'].includes(o.type)?P.Circle(o.w/2):P.Box(o.w/2,o.h/2),{density:.73,friction:.35})
   r.props.set(key,b)
  }
  if(o.type==='box'){s.flags['box'+z.i]=b.getPosition().x-(s.x-z.d+9);return}
  let dx=o.x-b.getPosition().x,dy=o.y-b.getPosition().y
  if(abs(dx)+abs(dy)>1){b.setTransform(V(o.x,o.y),0);dx=dy=0}
  b.setLinearVelocity(V(dx/dt,dy/dt))
 })
 for(let [key,b] of r.props)if(!active.has(key)){r.world.destroyBody(b);r.props.delete(key)}
}
function drive(s,p,L,ground=hill,e={},award=()=>{}){
 let r=rigs.get(s)
 if(!r||abs(r.car.getPosition().x-s.x)+abs(r.car.getPosition().y-s.y)>.001)r=makeRig(s,L)
 const {world,car,axles}=r,[power,speed,handling,grip]=L
 track(r,s,ground)
 r.hit=0;r.roof=false;r.grip=(1.03+grip*.135)*(e.grip??1)
 let braking=s.v*p<-.4,limit=p<0?7:15+speed*3
 for(let {wheel,joint} of axles){
  joint.setMotorSpeed(-p*limit/.445)
  joint.setMaxMotorTorque(s.air>.025?0:p?(braking?12:5.7+power*1.34):.55)
 }
 let mass=car.getMass()
 car.applyForceToCenter(V(mass*((e.force||0)-((e.drag||0)+.075)*s.v),mass*(e.lift||0)),true)
 if(s.air>0)car.setAngularVelocity(spin(s.w,p,handling))
 world.step(dt,10,5)
 let touch=false
 s.roll=axles.map(({wheel},i)=>{
  for(let c=wheel.getContactList();c;c=c.next)if(c.contact.isTouching())touch=true
  s.wheels[i]=-car.getLocalPoint(wheel.getPosition()).y
  return wheel.getAngle()-car.getAngle()
 })
 let pos=car.getPosition(),vel=car.getLinearVelocity()
 s.x=pos.x;s.y=pos.y;s.a=car.getAngle();s.v=vel.x;s.u=vel.y;s.w=car.getAngularVelocity()
 s.t+=dt;s.far=max(s.far,s.x)
 s.inverted=r.roof&&cos(s.a)<.1?(s.inverted||0)+dt:0
 if(s.inverted>.24||r.hit>16||r.roof&&r.hit>4||s.y<hill(s,s.x)-11||s.x< -12)s.dead=true
 if(touch){
  if(!s.dead&&s.air>.44&&cos(s.a)>.55&&s.u>-19)award(3+floor(s.air*4)+20*floor(abs(s.turn)/6),'Прыжок')
  s.air=s.turn=0
 }else{s.air+=dt;s.turn+=s.w*dt}
 s.cx+=(s.x+1.35+s.v*.262-s.cx)*dt*9;s.cy+=(s.y+cl((hill(s,s.x+7)-s.y)*.38,-2,2)-s.cy)*dt*4;s.z+=(17+abs(s.v)*.72-s.z)*dt*2
}
