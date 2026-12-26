const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.1,145),renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:false})
onresize=()=>{renderer.setPixelRatio(min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};onresize()
// Light flat faces once per vertex. Instance transforms rotate around Z only.
const shaded=new T.ShaderMaterial({
 vertexShader:`
 varying vec3 lit;
 void main(){
  vec4 eye=modelViewMatrix*instanceMatrix*vec4(position,1.);
  mat3 m=mat3(instanceMatrix);
  vec3 n=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
  float sun=max(0.,dot(n,normalize(vec3(-6.,9.,5.))));
  vec3 ambient=mix(vec3(.28,.29,.37),vec3(1.,.96,1.),n.y*.5+.5);
  vec3 rgb=instanceColor*(ambient*.637+sun*vec3(.669,.565,.415));
  lit=mix(mix(12.92*rgb,1.055*pow(rgb,vec3(.416667))-.055,step(vec3(.0031308),rgb)),vec3(1.,.902,.745),smoothstep(24.,85.,-eye.z));
  gl_Position=projectionMatrix*eye;
 }`,
 fragmentShader:`varying vec3 lit;void main(){gl_FragColor=vec4(lit,1.);}`
})
let batches=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,16).rotateX(PI/2),new T.ConeGeometry(.65,1,7),new T.DodecahedronGeometry(.55)].map(g=>{
 let m=new T.InstancedMesh(g,shaded,1300);m.frustumCulled=false;scene.add(m);return m})
const temp=new T.Object3D(),ink=new T.Color()
function draw(x,y,z,w,h,l,c,r=0,b=0){
 let m=batches[b];temp.position.set(x,y,z);temp.scale.set(w,h,l);temp.rotation.z=r;temp.updateMatrix();m.setMatrixAt(m.count,temp.matrix);m.setColorAt(m.count++,ink.set(c))
}
const regions=['Равнины','Предгорья','Горы','Лес','Пустыня','Болота','Снежные горы','Скалы'],grass=[0x86b755,0xb7bd69,0x92979a,0x39795a,0xf1bc6c,0x66926b,0xf0fbff,0xb86950],skies=[0x83cee2,0xffc190,0x9caeca,0x76bdbe,0xffbe75,0x90aeba,0xc0e2ff,0xf99e72]
function paint(s,L){
 for(let m of batches)m.count=0
 let f=biome(s,s.x),i=floor(f)%8,mix=A=>new T.Color(A[i]).lerp(new T.Color(A[(i+1)%8]),cl((f-floor(f)-.73)/.27,0,1)),top=mix(grass),rock=top.clone().multiplyScalar(.34),base=hill(s,s.x)
 scene.background=mix(skies)
 let z=((mode=='garage'||mode=='stand')?10:s.z)*max(1,.51/cam.aspect),cx=(mode=='garage'||mode=='stand')?s.x:s.cx,cy=(mode=='garage'||mode=='stand')?s.y-1.66:s.cy
 cam.position.set(cx-2.4,cy+z*.213,z);cam.lookAt(cx,cy,0)
 draw(cx+12,cy+16,-42,7,7,.2,0xfff7cd,0,1)
 for(let j=floor(cx/5)-16;j<cx/5+17;j++){
 let r=rand(s,j+217),h=12+24*r
 draw(j*5,base-10,-24-r*19,21,h,17,rock,0,2)
 draw(j*5,base-10+h*.35,-24-r*19,6.36,h*.31,5.2,0xfff6ea,0,2)
 if(j%4==0)for(let k=0;k<3;k++)draw(j*5+k*2,cy+8+r*10+k%2,-17,5,1.3,2,0xfff6e2,0,3)
 if(abs(j*5-cx)>z*cam.aspect*.65+7)continue
 let x=j*5,y=hill(s,x),H=(i==3?6:3)*(.5+r)
 if(i==4||i==7||i==2)draw(x,y,-4,H,H,2,rock,0,3)
 else{
 draw(x,y,-4,.32,H, .32,0x603e35)
 for(let k=0;k<3;k++)draw(x,y+H*(.4+k*.26),-4,H*(.62-k*.1),H*.8,H*.6,i==6?0xe5faff:k==1?0x286655:0x398461,0,2)}
 if(s.id<51&&j>0&&!s.flags['coin'+j]){
 let Y=road(s,x)+1.4
 draw(x,Y,0,.68,.68,.16,0xffab0b,0,1);draw(x,Y,.1,.49,.49,.07,0xffe462,0,1);draw(x,Y,.15,.09,.26,.04,0xc4780a)}
 }
 // Include a margin for tall props, perspective and the angled camera.
 let extent=Math.ceil(z*cam.aspect*.65+5)
 if(s.planks)for(let link of s.planks){
  let {x,y}=link.getPosition(),a=link.getAngle()
  draw(x,y,0,1.01,.24,4,0xb57740,a)
  draw(x,y,2.04,.13,.13,.06,0xffd77e,a,1)
 }
 let seen=new Set()
 for(let j=floor(cx*4)-extent*4;j<cx*4+extent*4;j++){
 let x=j/4,y=road(s,x),Y=road(s,x+.25),{d,n,i:key,t}=zone(s,x),active=d>2&&d<23,bridge=active&&[4,7,21,22,25,26,31,33,34,42].includes(n)
 if(!seen.has(key)){seen.add(key);for(let o of objects(s,x)){
 draw(o.x,o.y,0,o.w,o.h,2,o.type=='box'?0xbe742d:o.type=='rock'?0x616977:o.type=='log'?0x945330:0xe24534,o.angle??(n==28?t*2:0),o.type=='rock'?3:['ball','log'].includes(o.type)?1:0)
 if(n==28||n==24){let dx=x-d+12-o.x,dy=hill(s,x-d+12)+(n==28?3.7:7)-o.y;draw(o.x+dx/2,o.y+dy/2,-.4,.16,Math.hypot(dx,dy),.18,0x263345,-Math.atan2(dx,dy))}
 if(n==27)draw(o.x,o.y+5,-.4,.15,10,.15,0x354455)
 }}
 if(s.planks&&key===zone(s,s.x).i&&d>=5&&d<19)continue
 if(y<base-22)continue
 let c=active?({15:0xf7bd56,16:d%6<4?0x92eaff:top,30:0x314652,36:0x705238,37:0xffffff,38:0x75dbff,39:0x26263b,40:0x3086cd,42:0xa6efff,44:0xeab454,48:0x805241,50:0x2082bd})[n]:null
 if(!bridge)draw(x+.125,y-10,0,.254,19.86,3.8,rock)
 draw(x+.125,(y+Y)/2-.13,0,.03+Math.hypot(.25,Y-y),.32,4,c??(bridge?0xc88045:top),atan((Y-y)*4))
 if(j%5==0)draw(x,y-.15,2.02,.52,.11,.08,bridge?0xffdc69:0xffe8bc)
 if(active&&[40,50,36,37].includes(n))draw(x,y+.21,-.54,.27,.54,3,c)
 if(active&&n==30&&j%4==0)draw(x-(t*3)%1,y+.05,1,.34,.06,2,0xffdb66)
 if(active&&n==46&&sin(t*4+d*.8)>.4)draw(x,y+1,-1,.22,2.6,.18,0xabf8ff)
 if(active&&[23,35].includes(n)&&abs(d-12)<.13){
 draw(x,y-3,2.1,6,6,.22,0x39536b,t,1)
 for(let k=0;k<6;k++)draw(x,y-3,2.25,5.8,.14,.12,0xffad43,t+k*PI/6)}
 }
 const dark=0x192638,orange=0xff5425
 function part(x,y,z,w,h,l,c,r=0,b=0){draw(s.x+x*cos(s.a)-y*sin(s.a),s.y+y*cos(s.a)+x*sin(s.a),z,w,h,l,c,s.a+r,b)}
 part(0,-.14,0,3.12,.42,1.58,dark)
 part(0,.1,0,3.27,.52,1.64,orange)
 part(-.24,.64,0,1.74,.81,1.49,orange)
 for(let j of [-1,1]){
 part(-.24+j*.405,.68,.76,.71,.56,.05,0x214760)
 part(j*1.52,.15,.84,.27,.2,.08,j==1?0xfff7bf:0x9f1737)
 let h=(mode=='garage'||mode=='stand')?.62:s.wheels[(j+1)/2]
 part(j*1.03,-h/2,.84,.14,h,.11,L[4]?0xffda49:0xadbacc)
 for(let k of [-1,1])part(j*1.03,-h,k*.8,1.04,1.04,.46+L[3]*.04,dark,+(s.roll?.[(j+1)/2]||0),1)
 part(j*1.03,-h,1.15,.55,.55,.1,L[2]?0x58ecc4:0xd9e1eb,0,1)
 for(let k=0;k<3;k++)part(j*1.03,-h,1.22,.44,.085,.03,dark,k*PI/3+(s.roll?.[(j+1)/2]||0))
 }
 part(-.24,1.08,0,1.94,.13,1.63,dark)
 part(1.63,.18,0,.08,.23,1.41,0xfff3bd)
 for(let k=0;k<L[0];k++)part(.77+k*.15,.42,0,.105,.17,1,dark)
 if(L[1])part(-1.47,.5+L[1]*.06,0,.49,.14,1.88,dark,.24)
 if(eventAt(s)==2)for(let k=0;k<62;k++)draw(cx+sin(k*467)*10,cy+10-(k*13+s.t*18)%20,2,.019,.42,.02,0xc0eaff,-.23)
 if(abs(s.v)>11||eventAt(s)==1||zone(s,s.x).n==45)for(let k=0;k<15;k++)draw(cx+10-(k*13+s.t*21)%20,cy+sin(k*19)*6,2,1.2,.018,.02,0xfffadd)
 for(let m of batches){if(!m.count)continue
 m.instanceMatrix.addUpdateRange(0,m.count*16);m.instanceMatrix.needsUpdate=true
 m.instanceColor.addUpdateRange(0,m.count*3);m.instanceColor.needsUpdate=true}
 renderer.render(scene,cam)
}
