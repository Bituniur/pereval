const names='Пропасть с трамплином|Двойная пропасть|Высокий трамплин|Разорванный мост|Наклонное приземление|Прыжок в тоннель|Движущаяся платформа|Каскад трамплинов|Обрыв|Перевёрнутый трамплин|Затяжной подъём|Подъём из впадины|Стенка|Уступы|Песчаная гора|Ледяной подъём|Лестница|Котловина|Тяжёлый ящик|Камнепад|Мост-качели|Подвесной мост|Вращающееся колесо|Маятник|Падающие платформы|Подъёмный мост|Пресс|Молоты|Поршни|Конвейер|Грузовой лифт|Брёвна|Раздвижные платформы|Пружинный мост|Шестерёнка|Болото|Глубокий снег|Гололёд|Масло|Река|Валуны|Тонкий лёд|Оползень|Зыбучий песок|Встречный ветер|Гейзеры|Лавина|Грязевой спуск|Разрушающаяся скала|Затопленный тоннель'.split('|')
names.push('Подвесные ворота','Грузовая пирамида','Вертушки')
const drillId=n=>n>=51&&n<=62
const titleOf=n=>names[n>=63?n-13:n-1]
function zone(s,x){
 if(drillId(s.id))return {i:0,d:x-6,n:s.id,t:s.t}
 if(s.id)return {i:0,d:x-12,n:s.id,t:s.t+rand(s,0)*8}
 // Jitter both boundaries and approaches, with enough space for a 26 m challenge.
 let i=floor(x/74),boundary=j=>j*74+22*(rand(s,j+8041)-.5)
 if(x<boundary(i))i--
 else if(x>=boundary(i+1))i++
 const left=boundary(i),right=boundary(i+1),r=rand(s,i+750)
 let start=i===0?min(right-36,22+9*r):left+10+r*(right-left-46)
 let pool=i===0?[36,37,8,22,63,64]:i<3?[1,8,12,14,19,22,32,41,63,64,65]:null
 let n=pool?pool[floor(rand(s,i+363)*pool.length)]:1+floor(rand(s,i+631)*53)
 if(!pool&&n>50)n+=12
 if(i>2&&i%5===3)n=63+floor(rand(s,i+910)*3)
 return {i,d:x-start,n,t:s.t+r*8}
}
function road(s,x){
 let base=hill(s,x),{i,d,n,t}=zone(s,x)
 if(n===52)return x>4&&x<34?.12*sin((x-4)*PI*1.6)+.065*sin((x-4)*PI*3):0
 if(n===53)return x>6&&x<15?2.45*((x-6)/9)**2:0
 if(n===56)return max(0,min(x-6,23))**1.65*.054
 if(n===11&&d>0&&d<35)return base+7*ease(d/19)*ease((35-d)/16)
 // Long crests descend over a separate runout instead of dropping at the edge.
 if(!s.id&&[14,15,16,17].includes(n)&&d>=20&&d<35){
  let h=n===14?6.2:n===15?5:n===16?7:.27*14
  return base+h*ease((35-d)/15)
 }
 if(d<=0||d>=26)return base
 let edge=min(1,d/3,(26-d)/5),h=0,b=d>5&&d<19,R=(a,b)=>cl((d-a)/(b-a),0,1),gap=-32,phase=sin(t*2),part=floor(d/3),fall=cl(s.t-(s.flags[i+'_'+part]??s.t)-.78,0,3)
 switch(n){
 case 1:case 5:case 6:h=d<8?1.9*R(2,8):d<13?gap:n==5?(d-17)*.42:0;break
 case 2:h=d%10<6?1.25*(d%10)/6:d<20?gap:0;break
 case 3:h=d<10?5*R(2,10)**2:0;break
 case 4:h=abs(d-12)<1.9?gap:1;break
 case 7:h=b?(abs(d-12-2*phase)<4?.6*cos(t):gap):0;break
 case 8:h=d%7*(i===0&&!s.id?.14:.28);break
 case 9:h=d<8?0:-3.6*(1-R(14,22));break
 case 10:h=d<9?1.5*(1-R(3,9)**2):d<11?gap:-1;break

 case 12:h=-3*sin(d*.24);break
 case 13:h=(.89*(1-cos(PI*R(4,11)))+.12*(1-cos(PI*R(8.4,8.6))))*(1-R(13,23));break
 case 14:h=1.55*(R(2,5)+R(7,10)+R(12,15)+R(17,20));break
 case 15:case 16:h=(n==15?5:7)*R(1,18);break
 case 17:h=.27*(floor(d/1.35)+cl((d%1.35-1)*3,0,1));break
 case 18:h=-2.9*(R(4,8)-R(13,18));break
 case 20:h=3*R(0,19);break
 case 21:h=b?(d-12)*cl((12-zone(s,s.x).d)*.048,-.22,.22):0;break
 case 57:case 22:h=b?-sin((d-5)*PI/14)*(1.4+.24*sin(t*5)):0;break
 case 23:case 35:h=2.5*max(0,1-((d-12)/6)**2)**1.6+(n==35&&abs(d-12)<4?.16*cos(d*5-t*6):0);break
 case 25:case 42:case 49:h=b?-fall*fall*(n==25?6:n==42?13:9):0;if(n==49)h+=1.1*edge;break
 case 26:h=b?(d-5)*.24*(1+phase):0;break
 case 29:h=b?max(0,sin(t*3+part))*1.65:0;break
 case 31:h=d<7?0:d<15?2+2*sin(t):4;break
 case 33:h=abs(d-12)<2.6*(1+phase)?gap:0;break
 case 34:h=b?sin((d-5)*PI/14)*sin(t*5):0;break
 case 41:h=.45*(1-cos(d*1.69));break
 case 43:h=sin(d*.8+t*2)+d*.14;break
 case 44:h=-min(3,s.flags['sand'+i]||0);break
 case 48:h=2.2-d*.195
 }
 return base+h*edge
}
function objects(s,x){
 let {n,d,t,i}=zone(s,x),a=[],o=x-d
 function put(k,y,w,h,type='danger'){a.push({x:o+k,y:(n==20?road:hill)(s,o+k)+y,w,h,type})}
 if(n===54)put(6,1.8,.65,3.6)
 if(n===55)put(2,.52,.52,1.04)
 switch(n){
 case 6:case 50: for(let k=n==6?14:4;k<24;k++)put(k,n==6?4:2.9,1.05,.75);break
 case 19:put(9+(s.flags['box'+i]||0),.8,1.6,1.6,'box');break
 case 32:
 for(let j=0;j<3;j++){
  const body=rigs.get(s)?.props.get(i+':'+j),k=o+7+j*5
  a.push({x:body?.getPosition().x??k,y:body?.getPosition().y??hill(s,k)+.44,w:.8,h:.8,type:'log',angle:body?.getAngle()??0})
 }
 break
 case 20:case 47:
 for(let j=0;j<(n==47?5:3);j++)put(n==20?7+j*5:21-(t*(n==47?5:2)+j*6)%18,n==20?10-(t*5+j*3)%14:n==47?1.4+sin(t*2)*2.5+j*.35:.42,.9,.9,'rock');break
 case 24:put(12+5*sin(t*2),1+3*sin(t*2)**2,2,2,'ball');break
 case 27:put(12,4+2.7*sin(t*2),4,3);break
 case 28:for(let j of [-1,1])put(12+j*3*cos(t*2),3.7+j*3*sin(t*2),1.6,1.6);break
 }
 return a
}
function tick(s,p,L,award){
 let {i,d,n,t}=zone(s,s.x),e={},f=s.flags,k=i+'_'+floor(d/3),low=s.y-road(s,s.x)<1.38
 if(d>2&&d<23){
 if(low){
 if([25,42,49].includes(n))f[k]??=s.t
 if(n==44)f['sand'+i]=(f['sand'+i]||0)+dt*.85
 if(n==15)e.drag=.38
 if(n==16&&d%6<4||n==38)e.grip=.16
 if(n==39){e.grip=.06;e.force=sin(t*6)*4}
 if(n==30)e.force=-5
 if(n==23||n==35)e.force=n==23?5:-3
 if(n==36||n==37||n==44)e.drag=n==36?.93:n==37?.66:1.28
 if(n==40||n==50){e.drag=.56;e.force=n==40?-2:1}
 if(n==48){e.grip=.3;e.drag=.31}
 if(n==46&&sin(t*4+d*.8)>.4)e.lift=71
 }
 if(n==45)e.force=-5.4
 }
 if(eventAt(s)==1)e.force=(e.force||0)+3
 if(eventAt(s)==2)e.grip=.58
 let fSeason=season(s,s.x),winter=1-min(1,abs(fSeason-3))
 if(low&&!s.id)e.grip=(e.grip??1)*(1-.32*winter)
 drive(s,p,L,road,e,award)
 if(drillId(n))return
 if(i>=0&&d>24&&!f['pass'+i]){f['pass'+i]=1;award(8,'Участок')}
 let j=Math.round(s.x/5)
 if(j>0&&!f['coin'+j]&&abs(j*5-s.x)<1&&abs(s.y-road(s,j*5)-1.4)<1.55){f['coin'+j]=1;award(eventAt(s)==3?4:rand(s,j+92)<.12?5:1,'Монета')}
}
function eventAt(s){
 let j=floor(s.x/70)
 if(s.id||j<1||s.x%70>19)return 0
 return floor(rand(s,j+801)*4)
}
