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
function drive(s,p,L,ground=hill,e={},award=()=>{}){
 let [power,speed,handling,grip,spring]=L,{x,y,a,w,v,u}=s,C=cos(a),S=sin(a),N=0,T=0,F=0,touch=0
 for(let j of [-1,1]){
 let dx=j*1.03*C+.56*S,X=x+dx,Y=y+j*1.03*S-.56*C,g=ground(s,X),m=cl((ground(s,X+.06)-ground(s,X-.06))/.12,-2,2),d=g+.425-Y
 s.wheels[(j+1)/2]=.56-cl(d,-.14,.32)
 if(d>0&&C>.08){
 touch++
 let n=cl((110+12*spring)*d-(u+w*dx-v*m)*(9+spring),0,100)
 N+=n;T+=n*dx;F-=n*m
 }}
 if(touch){
 let brake=p*v<0,force=p*(brake?16:6.8+power*1.65)*cl(1-(brake?0:abs(v)/(p<0?7:15+speed*3))**4,0,1)
 F+=cl(force,-(8+grip*2)*(e.grip??1),(8+grip*2)*(e.grip??1))-(p?.045:.27)*v
 T+=force*.14-w*(1+handling*.45)
 if(y+.62*C>=ground(s,x-.62*S)&&s.air>.44&&C>.55&&u>-19)award(3+floor(s.air*4)+20*floor(abs(s.turn)/6),'Прыжок')
 s.air=s.turn=0
 }else{s.air+=dt;s.turn+=w*dt;s.w=spin(w,p,handling)}
 s.w=cl(s.w+T*dt/1.35,-5.8,5.8);s.a+=s.w*dt
 s.v=cl(v+(F+(e.force||0)-(e.drag||0)*v)*dt,-10,18+speed*3)
 s.u=u+(N-17+(e.lift||0))*dt
 s.x=max(-4,x+s.v*dt);s.y+=s.u*dt;s.t+=dt;s.far=max(s.far,s.x)
 if(s.x<=-4)s.v=max(0,s.v)
 if(y<hill(s,x)-12||y+.62*C<ground(s,x+.62*-S)||e.hit)s.dead=true
 s.cx+=(x+1.35+v*.262-s.cx)*dt*9;s.cy+=(y+cl((hill(s,x+7)-y)*.38,-2,2)-s.cy)*dt*4;s.z+=(17+abs(v)*.72-s.z)*dt*2
}
