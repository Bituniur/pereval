const $=id=>document.getElementById(id),panel=$('panel'),labels=['Тяга','Скорость','Управление','Сцепление','Подвеска']
let data={cash:0,L:[0,0,0,0,0],best:0},storage=true
try{Object.assign(data,JSON.parse(localStorage.pereval2||'{}'))}catch{storage=false}
function save(){try{localStorage.pereval2=JSON.stringify(data)}catch{storage=false}}
let s=start(111),mode='',gas=false,back=false,until=0,test=0,B=0
function award(v,label){
 if(!test){data.cash+=v;save()}
 if(v>1){$('toast').innerText=label+'  +'+v;until=s.t+1.15}
}
function run(id=0,b=0){
 test=id;B=b;s=start(id?123:crypto.getRandomValues(new Uint32Array(1))[0],id,b);until=0;slowFrames=0;screenMode('play')
}
function price(j){return [24,55,105,185,300][data.L[j]]}
function buy(j){if(price(j)<=data.cash){data.cash-=price(j);data.L[j]++;save();screenMode('garage')}}
function screenMode(m){
 mode=m;gas=back=false;$('toast').innerText=''
 $('menu').hidden=m!='play'
 let restart='<button class=go onclick="run()">Новый заезд →</button>',garage='<button onclick="screenMode(\'garage\')">В гараж</button>',lab='<button onclick="screenMode(\'lab\')">Полигон · 50 препятствий</button>'
 if(m=='garage'){
 s=start(111);s.y=.985;test=0
 panel.innerHTML='<div class=card><div class=row><h2>Гараж</h2><small>Рекорд '+floor(data.best)+' м</small></div>'+labels.map((l,j)=>'<button class=row onclick="buy('+j+')" '+(price(j)<=data.cash?'':'disabled')+'><span>'+l+'</span><span>'+'▰'.repeat(data.L[j])+'▱'.repeat(5-data.L[j])+'</span><b>'+(price(j)||'MAX')+'</b></button>').join('')+restart+lab+'</div>'
 }else if(m=='lab'){
 panel.innerHTML='<div class=card><h2>Полигон</h2>Без начисления монет · seed 123<select id=region>'+regions.map((l,i)=>'<option '+(i==B?'selected':'')+'>'+l+'</option>').join('')+'</select><select id=trial>'+names.map((l,i)=>'<option '+(i+1==test?'selected':'')+'>'+(i+1)+' · '+l+'</option>').join('')+'</select><button class=go onclick="run($(\'trial\').selectedIndex+1,$(\'region\').selectedIndex)">Испытать</button>'+garage+'</div>'
 }else if(m=='play'){
 panel.innerHTML='<div class="row ped"><button class=stop id=left>◀ Тормоз<br><small>Задний ход</small></button><button class=go id=right>Газ ▶</button></div>'
 for(let id of ['left','right']){
 let el=$(id),set=v=>{if(id=='left')back=v;else gas=v;el.classList.toggle('down',v)}
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);set(true)}
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>set(false)
 }
 }else panel.innerHTML='<div class=card><h2>'+(m=='pause'?'Пауза':'Авария · '+floor(s.far)+' м')+'</h2>'+(m=='pause'?'<button class=go onclick="screenMode(\'play\')">Продолжить</button>':'')+(test?'<button onclick="run(test,B)">Повторить</button>'+lab:'')+restart+garage+'</div>'
}
$('menu').onclick=()=>screenMode('pause')
onkeydown=e=>{if(e.key=='ArrowRight')gas=true;if(e.key=='ArrowLeft')back=true}
onkeyup=e=>{if(e.key=='ArrowRight')gas=false;if(e.key=='ArrowLeft')back=false}
onblur=()=>{if(mode=='play')screenMode('pause')}
let slowFrames=0,last=0,acc=0
function frame(now){
 if(mode=="play"&&s.t>1.5&&s.t<4&&now-last>48&&++slowFrames===12)renderer.setPixelRatio(min(.8,renderer.getPixelRatio()))
 acc+=min(.13,(now-last)/1000);last=now
 while(acc>=dt){
 if(mode=='play'){
 tick(s,+gas-back,data.L,award)
 if(s.dead||test&&s.x>40){
 if(!test){data.best=max(data.best,s.far);save()}
 screenMode(s.dead?'dead':'lab')
 }}
 acc-=dt}
 let {n,d}=zone(s,s.x)
 $('info').innerHTML=mode=='garage'?'<small>Экспедиция / 01</small><br><strong>ПЕРЕВАЛ</strong>':'<strong>'+floor(s.far)+' м</strong>　'+floor(abs(s.v)*3.6)+' км/ч'
 $('bank').innerText='● '+data.cash
 $('hint').innerText=!storage?'Хранилище недоступно':mode=='garage'?'':regions[floor(biome(s,s.x))%8]+(d>-16&&d<25?'  /  '+names[n-1]:'')
 if(s.t>until)$('toast').innerText=['','Попутный ветер','Дождь · скользко','Золотая полоса ×4'][eventAt(s)]
 paint(s,data.L);requestAnimationFrame(frame)
}
screenMode('garage');requestAnimationFrame(frame)
