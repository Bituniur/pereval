for(let n=1;n<=50;n++){
 let best=0
 outer:for(let speed of [25,15,11,8,19,6,13])for(let delay=0;delay<4;delay+=.25){
 let s=start(123,n)
 while(s.t<16&&!s.dead&&s.x<40)tick(s,s.t<delay?0:s.v<speed?1:0,[5,5,5,5,5],()=>{})
 if(!s.dead)best=max(best,s.x)
 if(!s.dead&&s.x>=40)break outer
 }
 if(best<40)throw Error('blocked '+n)
}
