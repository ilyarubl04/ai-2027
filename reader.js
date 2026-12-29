(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],num=i=>String(i).padStart(2,'0');
const on=(s,action)=>all(s).forEach(n=>n.addEventListener('click',e=>action(n,e)));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
document.body.classList.add('js');
const dl=$('#reader');
let anchor;
on('[data-popup]',(b,e)=>{
  e.preventDefault();const tab=b.dataset.popup;
  if(!dl.open)anchor=document.elementFromPoint(innerWidth/2,innerHeight*.4)?.closest('article p,figure,.film,h2');
  ['sources','index','clips','author'].forEach(s=>$('#'+s).hidden=tab!==s);
  $('#back').hidden=tab==='index';
  dl.setAttribute('aria-label',$('#'+tab+' h2').textContent);
  if(!dl.open)dl.showModal();dl.scrollTop=0;$('#close').focus({preventScroll:true})
});
dl.onclick=e=>{if(e.target===dl&&e.clientX<dl.getBoundingClientRect().left)dl.close()};
on('#close,dialog a[href^="#"]',()=>dl.close());
let base=[$('#trigger').textContent,$('#condition').textContent];
on('[data-trigger]',b=>{toggle('[data-trigger]',b);let v=[base,['Сравни полную стоимость поездки с прошлой проверкой. Уведоми меня, если цена снизилась на 10% или больше. Не бронируй.','Нужны предыдущая цена, сопоставимые условия и периодичность проверок.'],['Когда придёт заявка на корпоративное обучение, сверь даты с календарём и подготовь черновик ответа. Не отправляй письмо.','Нужны разрешения на чтение почты и календаря. Отправку подтверждает человек.']][b.dataset.trigger];$('#trigger').textContent=v[0];$('#condition').textContent=v[1]});
$('#find').oninput=e=>{let key=e.target.value.trim().toLowerCase(),found=0;all('#refList a').forEach(a=>{a.hidden=!a.textContent.toLowerCase().includes(key);found+=!a.hidden});$('#noRef').hidden=!!found};

function font(on){
  let y=anchor?.getBoundingClientRect().top;
  document.documentElement.classList.toggle('large',on);
  $('#readMode').setAttribute('aria-pressed',on);
  $('#readMode').textContent=on?'Обычный шрифт':'Крупный шрифт';
  if(y!=null)scrollBy({top:anchor.getBoundingClientRect().top-y,behavior:'instant'});
}
try{font(localStorage.getItem('ir27type')==='1')}catch(e){}
on('#readMode',b=>{let v=b.getAttribute('aria-pressed')!=='true';font(v);try{localStorage.setItem('ir27type',Number(v))}catch(e){}});
let sub=all('.chapter'),cur=-2,raf=0;
const here=$('#location'),progress=$('#progress');
function now(){
  raf=0;let y=scrollY,h=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  progress.style.transform='scaleX('+Math.max(0,Math.min(1,y/h))+')';
  let id=-1;sub.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.36)id=i});
  if($('#contact').getBoundingClientRect().top<innerHeight*.5)id=sub.length;
  if(id===cur)return;cur=id;
  here.textContent=cur<0?'':cur===0?'От автора':cur===sub.length?'Менторство':num(cur)+'  /  '+sub[cur].dataset.short;
  all('[data-nav]').forEach((n,i)=>{if(cur===i)n.setAttribute('aria-current','location');else n.removeAttribute('aria-current')});
  if(cur>0&&cur<sub.length)try{localStorage.setItem('ir27edition',cur)}catch(e){}
}
function frame(){if(!raf)raf=requestAnimationFrame(now)}
window.addEventListener('scroll',frame,{passive:true});window.addEventListener('resize',frame);
new ResizeObserver(frame).observe(document.body);
try{let v=+localStorage.getItem('ir27edition');if(v>0&&v<=10&&!location.hash){$('#begin').href='#ch'+v;$('#begin').hidden=false;$('#begin').textContent='Продолжить с главы '+v}}catch(e){}now();
function toggle(q,b){all(q).forEach(e=>e.setAttribute('aria-pressed',e===b))}
on('[data-pct]',b=>{toggle('[data-pct]',b);let k=+b.dataset.pct;$('#pct').textContent=k+'%';all('#dotmat i').forEach((el,j)=>el.classList.toggle('on',j<k));$('#frequency').textContent=k+' из 100 сотрудников пользуются ИИ по работе '+({53:'хотя бы несколько раз в год.',32:'несколько раз в неделю или чаще.',16:'каждый день.'})[k]});
function range(){all('input[type=range]').forEach(s=>{s.previousElementSibling.textContent=s.value+(s.id==='senior'?'':' $');s.style.setProperty('--value',100*(s.value-s.min)/(s.max-s.min)+'%')});let n=+$('#senior').value+2,p=+(200/n).toFixed(1);$('#share').textContent=p.toLocaleString('ru-RU')+'%';$('#ratio').textContent='2 начинающих из '+n+' сотрудников';$('.people').innerHTML=Array.from({length:n},(_,k)=>'<i class="'+(k<2?'on':'')+'"></i>').join('');let b=+$('#r0').value-$('#r1').value,c=+$('#r2').value,r=Math.max(0,Math.floor(b/c));$('#runs').textContent=r;$('#sum').textContent=b<0?'До покрытия общих расходов не хватает '+(-b)+' $.':(r%10===1&&r%100!==11?'проверка':(r%10>=2&&r%10<=4&&(r%100<12||r%100>14)?'проверки':'проверок'))+' в месяц. Остаток '+(b-r*c)+' $.'}
all('input[type=range]').forEach(s=>s.oninput=range);range();
on('[data-quiz]',b=>{toggle('[data-quiz]',b);$('#reply').textContent=['У 92 писем нет отметки об ошибке. Узнать, кто прочитал письмо, по этим данным нельзя.','Список отправки показывает число адресатов. В нём нет данных о прочтении.','Верно. Даже подтверждённая доставка на почтовый сервер сама по себе не доказывает прочтение.'][b.dataset.quiz]});

const videos=all('video');
videos.forEach(v=>{
  const b=v.nextElementSibling, start=Number(v.dataset.preview),screen=v.parentElement;
  let active=false,sampled=false,preview=false,timer=0;
  v.controls=false;b.hidden=false;
  v.addEventListener('click',()=>{if(!active)b.click()});
  function freeze(){
    if(!preview)return;
    preview=false;clearTimeout(timer);v.pause();screen.classList.remove('previewing');
  }
  b.onclick=()=>{
    if(active)return;
    freeze();active=true;
    b.hidden=true;v.controls=true;v.muted=false;
    try{v.currentTime=0}catch{}
    v.play().then(()=>{if(b.matches(':focus-visible'))v.focus()}).catch(()=>{v.controls=true});
  };
  v.onplay=()=>{
    if(active)videos.filter(e=>e!==v).forEach(e=>e.pause());
  };
  v.ontimeupdate=()=>{if(preview&&v.currentTime>=start+2.35)freeze()};
  const watch=new IntersectionObserver(entries=>entries.forEach(({isIntersecting,intersectionRatio})=>{
    if(!isIntersecting){
      freeze();
      if(!document.fullscreenElement&&!v.webkitDisplayingFullscreen&&document.pictureInPictureElement!==v)v.pause();
    }else if(intersectionRatio>.42&&!sampled&&!active&&!reduce.matches&&!document.hidden&&!navigator.connection?.saveData&&!videos.some(e=>!e.paused)){
      sampled=true;preview=true;v.muted=true;
      v.currentTime=start;
      screen.classList.add('previewing');
      timer=setTimeout(freeze,3800);
      v.play().catch(freeze)
    }
  }),{threshold:[0,.45]});
  watch.observe(v);
  reduce.addEventListener?.('change',()=>{if(reduce.matches)freeze()});
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!document.pictureInPictureElement)videos.forEach(v=>v.pause())});

// A single note appears in the right margin, only when reading a citation.
const citation=$('#citation'), items=all('#refList a');
function clearNote(){citation.hidden=true}
all('.chapter>p a').forEach(a=>{
  const sup=a.querySelector('sup'),source=items[+(sup?.textContent)-1];
  if(!source)return;
  a.setAttribute('aria-label',a.textContent.replace(/\d+$/,'')+'. Источник '+sup.textContent+', '+source.lastElementChild.firstChild.textContent+'. В новой вкладке.');
  function show(){
    const b=sup.getBoundingClientRect(),r=$('article').getBoundingClientRect().right+32;
    if(innerWidth-r<192)return;
    citation.replaceChildren(source.lastElementChild.cloneNode(true));citation.hidden=false;
    citation.style.left=r+'px';citation.style.top=Math.max(76,Math.min(b.top-1,innerHeight-citation.offsetHeight-28))+'px';
  }
  a.addEventListener('mouseenter',show);a.addEventListener('focus',show);
  a.addEventListener('mouseleave',clearNote);a.addEventListener('blur',clearNote)
});
window.addEventListener('scroll',clearNote,{passive:true});window.addEventListener('resize',clearNote);

// Start the illustrations once and let the text stay still.
const entrance=new IntersectionObserver(entries=>entries.forEach(({target:e,isIntersecting})=>{
  if(!isIntersecting)return;
  entrance.unobserve(e);e.classList.remove("pending");
  if(reduce.matches)return;
  e.classList.add('entered');
  if(e.id==='gallup'){
    all('#dotmat i.on').forEach((dot,i)=>dot.animate([{transform:'scale(.23)',backgroundColor:'#dedbd2'},{transform:'scale(1.07)',offset:.78},{transform:'scale(1)'}],{duration:405,delay:16*i,fill:'backwards',easing:'cubic-bezier(.2,.67,.28,1)'}));
  }
}),{threshold:.08,rootMargin:'0px 0px -2% 0px'});
if(!reduce.matches)all('.plate').forEach(e=>e.classList.add('pending'));
all('.plate,.chapter-title,#gallup,#pew,.contact,.film .ftext').forEach(e=>entrance.observe(e));
reduce.addEventListener?.('change',()=>all('.plate').forEach(e=>e.classList.remove('pending')));
})();

