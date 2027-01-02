for(let n of Array.from({length:53},(_,i)=>i<50?i+1:i+13)){
 let best=0
 outer:for(let speed of [25,15,11,8,19,6,13])for(let delay=0;delay<4;delay+=.25){
 let s=start(123,n);s.t=delay
 while(s.t<16&&!s.dead&&s.x<40)tick(s,s.v<speed?1:0,[5,5,5,5,5],()=>{})
 if(!s.dead)best=max(best,s.x)
 if(!s.dead&&s.x>=40)break outer
 }
 if(best<40)throw Error("blocked "+n)
}
