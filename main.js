const drills=[
 ['Разгон и тормоз','Разгонись до 40 км/ч. Удерживай тормоз до заднего хода.'],
 ['Гребёнка','Сравни ход колёс и качание кузова на разной скорости.'],
 ['Прыжок с трамплина','Нос идёт вниз — нажми тормоз. Нос вверх — газ.'],
 ['Удар в стену','Подъедь медленно, затем повтори с разгона.'],
 ['Посадка на выступ','Под днищем узкая опора. Попробуй съехать.'],
 ['Затяжной подъём','Сравни базовую тягу и полную прокачку.'],
 ['Подвесной мост','Остановись посередине и посмотри на прогиб.'],
 ['Вертикальный сброс','Отпусти педали и следи за сжатием подвески.'],
 ['Полёт носом вниз','Пока держишь газ, вращение усиливается. Тормоз его гасит.'],
 ['Полёт носом вверх','Тормоз усиливает вращение, газ гасит.'],
 ['Падение на крышу','Проверь столкновение кабины с землёй.'],
 ['Свободный накат','Старт с 43 км/ч. Сравни накат и торможение.']
]
let drill=0,tune=0,slow=false,ready=false
const presets=['Базовая','Управление +5','Подвеска +5','Тяга +5','Всё +5','Мой гараж']
function levels(){return drillId(test)&&tune!==5?[[0,0,0,0,0],[0,0,5,0,0],[0,0,0,0,5],[5,0,0,0,0],[5,5,5,5,5]][tune]:data.L}
function stand(){
 drill=$('drill').selectedIndex;tune=$('tune').selectedIndex
 run(51+drill)
}
function rigMenu(){
 panel.innerHTML='<div class=card><small>ПЕРЕВАЛ　/　PHYSICS V4</small><h2>Испытания</h2><select id=drill>'+drills.map(([title],i)=>'<option '+(i===drill?'selected':'')+'>'+(i+1)+' · '+title+'</option>').join('')+'</select><p id=tip></p><select id=tune>'+presets.map((title,i)=>'<option '+(i===tune?'selected':'')+'>'+title+'</option>').join('')+'</select><button class=go onclick="stand()">На старт →</button><button onclick="screenMode(&quot;garage&quot;)">В гараж</button></div>'
 $('drill').onchange=()=>$('tip').textContent=drills[$('drill').selectedIndex][1]
 $('drill').onchange()
}
const $=id=>document.getElementById(id),panel=$('panel'),labels=['Тяга','Скорость','Управление','Сцепление','Подвеска']
let data={cash:0,L:[0,0,0,0,0],best:0},storage=true
try{Object.assign(data,JSON.parse(localStorage.pereval2||'{}'))}catch{storage=false}
function save(){try{localStorage.pereval2=JSON.stringify(data)}catch{storage=false}}
let s=start(111),mode='',gas=false,back=false,until=0,test=0,B=0
function award(v,label){
 if(!test){data.cash+=v;save()}
 if(v>1){$('toast').innerText=label+'  +'+v;until=s.t+1.15}
}
const seasons=['Весна','Лето','Осень','Зима']
let selectedSeason=-1
function run(id=0,b=0){
 test=id;B=b;s=start(id?123:crypto.getRandomValues(new Uint32Array(1))[0],id,b);if(selectedSeason>=0)s.season=selectedSeason;until=0;slowFrames=0;ready=drillId(id)
 if(id===55){s.x=8;s.y=2.1;s.cx=9}
 if(id===58||id===59||id===60){s.y=7;s.cy=4;s.w=id===58?0:id===59?-1:1;s.air=.1}
 if(id===61){s.y=3;s.a=PI}
 if(id===62)s.v=12
 screenMode('play')
}
function price(j){return [24,55,105,185,300][data.L[j]]}
function buy(j){if(price(j)<=data.cash){data.cash-=price(j);data.L[j]++;save();screenMode('garage')}}
function screenMode(m){
 mode=m;gas=back=false;$('toast').innerText=''
 $('menu').hidden=m!='play'
 let restart='<button class=go onclick="run()">Новый заезд →</button>',garage='<button onclick="screenMode(\'garage\')">В гараж</button>',lab='<button onclick="screenMode(\'lab\')">Полигон · 53 препятствия</button>'
 let standButton='<button onclick="screenMode(&quot;stand&quot;)">Испытания V4</button>'
 if(m==='stand'){test=0;s=start(111);s.y=1.14;rigMenu();return}
 if(m=='garage'){
 s=start(111);s.y=1.14;test=0;if(selectedSeason>=0)s.season=selectedSeason
 panel.innerHTML='<div class=card><div class=row><h2>Гараж</h2><small>Рекорд '+floor(data.best)+' м</small></div>'+labels.map((l,j)=>'<button class=row onclick="buy('+j+')" '+(price(j)<=data.cash?'':'disabled')+'><span>'+l+'</span><span>'+'▰'.repeat(data.L[j])+'▱'.repeat(5-data.L[j])+'</span><b>'+(price(j)||'MAX')+'</b></button>').join('')+restart+standButton+lab+'</div>'

 panel.firstElementChild.insertAdjacentHTML('afterbegin','<select id=weather aria-label="Начало года"><option>Сезон · случайный</option>'+seasons.map(t=>'<option>'+t+'</option>').join('')+'</select>')
 $('weather').selectedIndex=selectedSeason+1
 $('weather').onchange=()=>{selectedSeason=$('weather').selectedIndex-1;s.season=selectedSeason<0?undefined:selectedSeason}
 }else if(m=='lab'){
 panel.innerHTML='<div class=card><h2>Полигон</h2>Без начисления монет · seed 123<select id=region>'+regions.map((l,i)=>'<option '+(i==B?'selected':'')+'>'+l+'</option>').join('')+'</select><select id=trial>'+names.map((l,i)=>'<option '+((i<50?i+1:i+13)==test?'selected':'')+'>'+(i+1)+' · '+l+'</option>').join('')+'</select><button class=go onclick="run($(\'trial\').selectedIndex+1+($(\'trial\').selectedIndex>=50?12:0),$(\'region\').selectedIndex)">Испытать</button>'+garage+'</div>'
 }else if(m=='play'){
 panel.innerHTML='<div class="row ped"><button class=stop id=left>◀ Тормоз<br><small>Задний ход</small></button><button class=go id=right>Газ ▶</button></div>'
 if(drillId(test)){
 panel.insertAdjacentHTML('afterbegin','<div class=row><button onclick="screenMode(&quot;stand&quot;)">Тесты</button><button onclick="run(test)">↻ Снова</button><button id=rate onclick="slow=!slow;this.innerText=slow?&quot;¼×&quot;:&quot;1×&quot;">'+(slow?'¼×':'1×')+'</button></div>')
 if(ready)panel.insertAdjacentHTML('afterbegin','<button id=startRig class=go onclick="ready=false;this.remove()">Старт · '+drills[drill][0]+'</button>')
 }
 for(let id of ['left','right']){
 let el=$(id),set=v=>{if(id=='left')back=v;else gas=v;if(v&&ready){ready=false;$('startRig')?.remove()}el.classList.toggle('down',v)}
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);set(true)}
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>set(false)
 }
 }else panel.innerHTML='<div class=card><h2>'+(m=='pause'?'Пауза':'Авария · '+floor(s.far)+' м')+'</h2>'+(m=='pause'?'<button class=go onclick="screenMode(\'play\')">Продолжить</button>':'')+(test?'<button onclick="run(test,B)">Повторить</button>'+(drillId(test)?standButton:lab):'')+restart+garage+'</div>'
}
$('menu').onclick=()=>screenMode('pause')
onkeydown=e=>{if(ready&&e.key.startsWith('Arrow'))$('startRig')?.click();if(e.key=='ArrowRight')gas=true;if(e.key=='ArrowLeft')back=true}
onkeyup=e=>{if(e.key=='ArrowRight')gas=false;if(e.key=='ArrowLeft')back=false}
onblur=()=>{if(mode=='play')screenMode('pause')}
let slowFrames=0,last=0,acc=0
function frame(now){
 if(mode=="play"&&s.t>1.5&&s.t<4&&now-last>48&&++slowFrames===12)renderer.setPixelRatio(min(.8,renderer.getPixelRatio()))
 acc+=min(.13,(now-last)/1000)*(drillId(test)&&slow?.25:1);last=now
 while(acc>=dt){
 if(mode=='play'&&!ready){
 tick(s,+gas-back,levels(),award)
 if(s.dead||test&&!drillId(test)&&s.x>40){
 if(!test){data.best=max(data.best,s.far);save()}
 screenMode(s.dead?'dead':'lab')
 }}
 acc-=dt}
 let {n,d}=zone(s,s.x)
 $('info').innerHTML=(mode=='garage'||mode=='stand')?'<small>Сезоны / 04</small><br><strong>ПЕРЕВАЛ</strong>':'<strong>'+floor(s.far)+' м</strong>　'+floor(abs(s.v)*3.6)+' км/ч'
 $('bank').innerText='● '+data.cash
 $('hint').innerText=!storage?'Хранилище недоступно':(mode=='garage'||mode=='stand')?'':seasons[Math.round(season(s,s.x))%4]+' · '+regions[floor(biome(s,s.x))%8]+(d>-16&&d<25?'  /  '+titleOf(n):'')
 if(s.t>until)$('toast').innerText=['','Попутный ветер','Дождь · скользко','Золотая полоса ×4'][eventAt(s)]
 if(drillId(test)){
 let impact={floor:'Днище',bumper:'Бампер',cab:'Кабина',roof:'Крыша'}
 $('bank').innerText='V4'
 $('hint').innerText=drills[drill][0]+' · '+presets[tune]+'\n'+(s.contact&&s.t-s.contactTime<1?impact[s.contact]:s.air>.025?'В воздухе':s.braking?'Торможение':s.v<-.2?'Задний ход':'На колёсах')+'  ·  '+Math.round(Math.atan2(sin(s.a),cos(s.a))*180/PI)+'°  ·  '+s.w.toFixed(1)+' рад/с'
 if(s.t>=until)$('toast').innerText='Сжатие   зад / перед   '+s.wheels.map(h=>Math.round(cl((.75-h)/.54,0,1)*100)+'%').join(' / ')
 }
 paint(s,levels());requestAnimationFrame(frame)
}
screenMode('garage');requestAnimationFrame(frame)
