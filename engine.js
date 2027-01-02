const {sin,cos,abs,min,max,atan,PI,floor}=Math,cl=(x,a,b)=>max(a,min(x,b)),dt=1/120
function spin(w,p,h){
 if(!p)return w
 let a=abs(w)
 if(w*p>0)return Math.sign(w)*max(0,a-dt*(6+h*.55))
 if(a<.09||a>=4.5)return w
 return Math.sign(w)*min(4.5,a+dt*(1.9+.08*h)*min(1,(a-.09)*4))
}
function start(seed,id=0,b=0){
 return {seed,id,b,x:0,y:1.29,v:0,u:0,a:0,w:0,t:0,air:0,turn:0,far:0,cx:3,cy:1,z:17,flags:{},wheels:[.6,.6]}
}
function rand(s,i){let n=Math.imul(i+173,1597334677)^s.seed;n=Math.imul(n^n>>>16,2246822507);return ((n^n>>>13)>>>0)/4294967296}
function biome(s,x){return s.b+max(0,x)/275}
function ease(x){x=cl(x,0,1);return x*x*(3-2*x)}
function season(s,x){
 const u=max(0,x)/105+(s.season??floor(rand(s,7313)*4))
 return floor(u)%4+ease((u-floor(u)-.65)/.35)
}
function hills(s,x){
 // Independent quintic noise bands keep slopes continuous across lattice boundaries.
 function noise(span,key){
  const u=x/span,k=floor(u),t=u-k,a=rand(s,key+k),b=rand(s,key+k+1)
  return (a+(b-a)*t*t*t*(10+t*(6*t-15)))*2-1
 }
 let f=biome(s,x),i=floor(f),A=[4,6,9,5,4,3,8,7,4],q=ease((f-i-.65)/.35)
 let h=A[i%8]*(1-q)+A[i%8+1]*q
 return ease(x/18)*(h*noise(49,54013)+2.25*noise(21,32767)+.54*noise(7,56322)
   +(.04+.065*ease(x/220))*noise(2.2,98213)+.019*noise(.92,71912))
}
function hill(s,x){
 if(s.id)return 0
 let {d,n}=zone(s,x),raw=hills(s,x)
 // Provide a predictable grade at bridges, moving props and takeoffs.
 if(d< -7||d>34||[36,37,38,39,45,46].includes(n))return raw
 let centre=x-d+13
 let w=ease((d+7)/12)*ease((34-d)/13)
 return raw+(hills(s,centre)-raw)*w*.77
}
const P=typeof planck==='undefined'?require('planck'):planck,V=P.Vec2,rigs=new WeakMap()
function makeRig(s,L){
 s.parts=[];s.planks=null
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
 const mass=car.getMass(),center=V(-.035,-.018-.015*L[2])
 car.setMassData({mass,center,I:car.getInertia()+mass*center.lengthSquared()})
 car.setLinearVelocity(V(s.v,s.u));car.setAngularVelocity(s.w)
 for(let j of [-1,1]){
  const pos=car.getWorldPoint(V(j*1.03,-.75)),wheel=world.createDynamicBody(pos)
  fixture(wheel,P.Circle(.52),.395,'tyre',1.45)
  wheel.setLinearVelocity(V(s.v,s.u));wheel.setAngularVelocity(-s.v/.52)
  const joint=world.createJoint(P.WheelJoint({enableMotor:true,frequencyHz:3.29+.17*L[4],dampingRatio:.46+.042*L[4]+.026*L[2]},car,wheel,pos,car.getWorldVector(V(0,1))))
  world.createJoint(P.RopeJoint({bodyA:car,bodyB:wheel,localAnchorA:V(j*1.03,0),localAnchorB:V(),maxLength:.97}))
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
   rig.bodyTouch=true
   let tag=f.getUserData(),impact=max(0,...imp.normalImpulses)/car.getMass()
   let normal=c.getWorldManifold(null).normal
   if(impact>.01){s.contact=tag;s.contactTime=s.t}
   if(tag==='roof'||tag==='cab')rig.headHit=max(rig.headHit,impact*(.65+.35*abs(normal.y)))
   if(tag==='floor')impact*=.82
   if(tag==='roof'||tag==='cab')rig.roof=true
   rig.hit=max(rig.hit,impact)
  }
 })
 rigs.set(s,rig);return rig
}
function deck(r,s,z){
 if(r.deck&&r.deck.index!==z.i){
  for(let b of r.deck.links)r.world.destroyBody(b)
  r.deck=null;s.planks=null
 }
 if(![22,57].includes(z.n)||r.deck)return
 let start=s.x-z.d+5,links=[],last=r.ground
 let point=i=>V(start+i,hill(s,start+i)-.12-.72*sin(i*PI/14))
 for(let i=0;i<14;i++){
  let a=point(i),b=point(i+1),len=Math.hypot(b.y-a.y,1)
  let link=r.world.createDynamicBody({position:V(a.x+.5,(a.y+b.y)/2),angle:atan(b.y-a.y),angularDamping:2,linearDamping:1.4})
  link.createFixture(P.Box(len*.5,.12),{density:2.6,filterGroupIndex:-2})
  r.world.createJoint(P.RevoluteJoint({},last,link,a))
  links.push(link);last=link
 }
 r.world.createJoint(P.RevoluteJoint({},last,r.ground,point(14)))
 r.deck={links,index:z.i};s.planks=links
}
function machines(r,s,z){
 if(r.machineIndex===z.i)return
 for(let part of s.parts||[])r.world.destroyBody(part.body)
 s.parts=[];r.machineIndex=z.i
 let origin=s.x-z.d
 function add(k,y,w,h,color,density,hinge){
  let x=origin+k,base=hill(s,x),body=r.world.createDynamicBody({position:V(x,base+y),angularDamping:.6})
  body.createFixture(P.Box(w/2,h/2),{density,friction:.62,restitution:.12})
  if(hinge!==undefined)r.world.createJoint(P.RevoluteJoint({},r.ground,body,V(x,base+hinge)))
  s.parts.push({body,w,h,color,hinge,base,x})
 }
 if(z.n===63)for(let k of [6,11,16])add(k,3.46,.26,3.8,0xf08a38,.31,3.9)
 if(z.n===64)for(let row=0;row<3;row++)for(let j=0;j<4-row;j++)add(10+j*.78+row*.39,.43+row*.76,.74,.72,row%2?0x428394:0xe79543,.19)
 if(z.n===65)for(let k of [7,15]){
  add(k,3.46,3.7,.26,0xcc5b35,.24,3.46)
  add(k,3.46,.26,3.7,0xf4bc42,.24,3.46)
  let a=s.parts.at(-2).body,b=s.parts.at(-1).body
  r.world.createJoint(P.WeldJoint({},a,b,a.getPosition()))
  a.setAngularVelocity(1.3)
 }
}
function track(r,s,ground){
 let k=floor(s.x/3),z=zone(s,s.x),mutable=[7,21,25,26,29,31,33,34,35,42,43,44,49].includes(z.n)&&z.d>-8&&z.d<34
 if(ground===road){deck(r,s,z);machines(r,s,z)}
 if(k!==r.k||mutable||r.mutable){
  r.mutable=mutable;r.k=k
  let pts=[]
  const end=z.n===64?max(36,Math.ceil((s.x-z.d+17-k*3)*4)):36
  for(let j=-24;j<=end;j++){
   let x=k*3+j*.25
   let d=x-s.x+z.d
   pts.push(V(x,r.deck&&d>5&&d<19?-32:ground(s,x)))
  }
  if(r.path)r.ground.destroyFixture(r.path)
  r.path=r.ground.createFixture(P.Chain(pts,false),0)
 }
 if(ground!==road)return
 const active=new Set()
 objects(s,s.x).forEach((o,j)=>{
  let key=z.i+':'+j
  if(abs(o.x-s.x)>(o.type==='log'&&!r.props.has(key)?5:12))return
  active.add(key)
  let b=r.props.get(key)
  if(!b){
   b=r.world.createBody({type:['box','log'].includes(o.type)?'dynamic':'kinematic',position:V(o.x,o.y)})
   b.createFixture(['ball','rock','log'].includes(o.type)?P.Circle(o.w/2):P.Box(o.w/2,o.h/2),{density:.73,friction:.35})
   if(o.type==='log'){b.setLinearVelocity(V(-2,0));b.setAngularVelocity(5)}
   r.props.set(key,b)
  }
  if(o.type==='log')return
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
 r.headHit=0;r.hit=0;r.roof=false;r.grip=(1.03+grip*.135)*(e.grip??1)
 if(p!==r.pedal){r.throttle=0;r.pedal=p;r.stop=0}
 if(p*s.v<-.3)r.stop=.105
 else r.stop=max(0,(r.stop||0)-dt)
 const braking=p&&r.stop>0,limit=p<0?7:15+speed*3
 r.throttle=braking||!p?0:min(1,r.throttle+dt*(6+.4*handling))
 const rpm=cl(abs(s.v)/limit,0,1)
 // Launch torque fades as wheel speed rises. A slipping tyre unloads independently.
 const torque=(8.8+power*1.65)*ease(r.throttle)*(1-.68*rpm**1.45)
 const share=cl(.5+.13*p*(1-rpm)+.08*sin(s.a),.32,.68)
 s.braking=!!braking
 for(let [index,{wheel,joint}] of axles.entries()){
  const slip=max(0,abs(.52*wheel.getAngularVelocity()+s.v)-2)
  const axleTorque=2*torque*(index?1-share:share)/(1+.035*slip)
  joint.setMotorSpeed(braking?0:-p*limit/.52)
  joint.setMaxMotorTorque(s.air>.025?0:braking?12+handling*.6:p?axleTorque:.38)
  // Progressive bump stop. Equal and opposite forces act along the strut.
  const pt=wheel.getPosition(),compression=max(0,.52+car.getLocalPoint(pt).y)
  if(compression>0){
   const push=car.getWorldVector(V(0,compression**2*(1350+100*L[4])))
   car.applyForce(push,pt,true)
   wheel.applyForceToCenter(V(-push.x,-push.y),true)
  }
 }
 let mass=car.getMass()
 car.applyForceToCenter(V(mass*((e.force||0)-((e.drag||0)+.075)*s.v),mass*(e.lift||0)),true)
 if(s.air>0&&!r.bodyTouch)car.applyTorque((spin(s.w,p,handling)-s.w)*car.getInertia()/dt,true)
 r.bodyTouch=false
 world.step(dt,10,5)
 let touch=false
 s.roll=axles.map(({wheel},i)=>{
  for(let c=wheel.getContactList();c;c=c.next)if(c.contact.isTouching()){
   let contact=c.contact,n=contact.getWorldManifold(null).normal
   if(n.y*(contact.getFixtureA().getBody()===wheel?-1:1)>.38)touch=true
  }
  s.wheels[i]=-car.getLocalPoint(wheel.getPosition()).y
  return wheel.getAngle()-car.getAngle()
 })
 let pos=car.getPosition(),vel=car.getLinearVelocity()
 s.x=pos.x;s.y=pos.y;s.a=car.getAngle();s.v=vel.x;s.u=vel.y;s.w=car.getAngularVelocity()
 s.t+=dt;s.far=max(s.far,s.x)
 s.inverted=r.roof&&cos(s.a)<.1?(s.inverted||0)+dt:0
 if(s.inverted>.24||r.hit>16||r.headHit>4.6||s.y<hill(s,s.x)-11||s.x< -12)s.dead=true
 if(s.pending){
  if(s.dead||r.roof||cos(s.a)<.5)s.pending=null
  else if(touch&&(s.pending.time+=dt)>.085){award(s.pending.points,'Прыжок');s.pending=null}
  else if(s.air>.12)s.pending=null
 }
 if(touch){
  if(!s.dead&&s.air>.44&&cos(s.a)>.55&&s.u>-19)s.pending={time:0,points:3+floor(s.air*4)+20*floor(abs(s.turn)/6)}
  s.air=s.turn=0
 }else{s.air+=dt;s.turn+=s.w*dt}
 s.cx+=(s.x+1.35+s.v*.262-s.cx)*dt*9;s.cy+=(s.y+cl((hill(s,s.x+7)-s.y)*.38,-2,2)-s.cy)*dt*4;s.z+=(17+abs(s.v)*.72-s.z)*dt*2
}
