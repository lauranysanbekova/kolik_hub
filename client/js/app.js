// KölikHub — логика сайта: энциклопедия, магазин, корзина, аккаунт, заказы.
// РК-2: два режима работы.
//  • «Сервер» — каталог, аккаунт, корзина, избранное и заказы идут через REST API (js/api.js) в SQLite.
//  • «Демо» — сервер недоступен: всё как в РК-1, данные только в этом браузере (localStorage).
// Отрисовка общая: API отдаёт товары и детали в том же формате, что и shop-data.js / wiki-data.js.
{
// ================= УТИЛИТЫ =================
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tg=n=>Math.round(n).toLocaleString('ru-RU').replace(/\s/g,' ')+' ₸';
const byId=id=>PARTS.find(p=>p.id===id);
const prod=id=>PRODUCTS.find(p=>p.id===id);
const icon=(n,a='')=>`<svg viewBox="0 0 64 64" ${a} aria-hidden="true"><use href="#i-${n}"/></svg>`;
const heart=`<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-heart"/></svg>`;
const carPic=p=>`<svg viewBox="${p.crop}" role="img" aria-label="${esc(p.name)}"><use href="#car" width="1000" height="440"/><circle class="pulse" cx="${p.x}" cy="${p.y}" r="10"/><circle class="pulse pulse2" cx="${p.x}" cy="${p.y}" r="18"/></svg>`;
const compat=p=>p.comp==='all'?'Camry 70 — все версии':'Camry 70 — '+p.comp.join(' / ')+' л';
const STATUS=['Оформлен','В обработке','Отправлен','Доставлен','Отменён'];
const DELIV=[['pickup','Самовывоз из пункта выдачи',0],['courier','Курьер по городу',2000],['kz','Доставка по Казахстану',4500]];
const fmtDate=t=>new Date(t).toLocaleString('ru-RU',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});

// ================= ХРАНИЛИЩЕ (демо, localStorage) =================
const KEY='kolikhub-demo-v1';
const def=()=>({cart:[],fav:[],users:[],uid:null,ret:null});
let S;try{S=Object.assign(def(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S=def()}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}badges()};

// ================= РЕЖИМ СЕРВЕРА (РК-2) =================
const API=window.KolikAPI;
let ONLINE=false;   // true — сервер ответил на /api/health
let BOOTING=true;   // идёт первая проверка связи
let R=null;         // пользователь из БД: {id,name,email,phone,city,address,fav:[],orders:[]}
const errMsg=e=>e&&e.status===0?'Сервер недоступен — проверьте, что он запущен':(e&&e.message)||'Что-то пошло не так';
// Очередь запросов: изменения корзины/избранного уходят на сервер строго по порядку.
// Интерфейс обновляется сразу (оптимистично), а при ошибке — откатывается.
let queue=Promise.resolve(),pending=0;
function sync(call,onOk,onFail){pending++;
 queue=queue.then(call).then(r=>{pending--;onOk&&onOk(r)}).catch(e=>{pending--;toast(errMsg(e));onFail&&onFail(e)});return queue}
// Ответ сервера с корзиной применяем, только когда очередь опустела — иначе мигали бы промежуточные состояния
function applyCart(c){if(pending)return;S.cart=c.items.map(i=>({id:i.id,q:i.q}));save();if(/^#(cart|checkout)$/.test(location.hash))refresh()}
const reloadCart=()=>API.cart.get().then(applyCart).catch(()=>{});
const syncCart=call=>{if(ONLINE&&R)sync(call,applyCart,reloadCart)};
async function loadSession(){
 const [{user,fav},cart,orders]=await Promise.all([API.auth.me(),API.cart.get(),API.orders.list()]);
 R={...user,fav,orders:orders.reverse()};S.cart=cart.items.map(i=>({id:i.id,q:i.q}));save();
}
API.onUnauthorized=()=>{if(!R)return;R=null;S.cart=[];save();toast('Сессия истекла — войдите снова');refresh()};

const me=()=>ONLINE?R:(S.users.find(u=>u.id===S.uid)||null);
const favs=()=>me()?me().fav:S.fav;
const isFav=id=>favs().includes(id);
const pw=s=>{let h=5381;for(const c of s)h=((h*33)^c.charCodeAt(0))>>>0;return 'd'+h.toString(36)}; // демо-хеш, не для продакшена
const cartN=()=>S.cart.reduce((a,x)=>a+x.q,0);
const cartSum=()=>S.cart.reduce((a,x)=>a+(prod(x.id)?.price||0)*x.q,0);
function toggleFav(id){const f=favs(),i=f.indexOf(id);i<0?f.push(id):f.splice(i,1);save();toast(i<0?'Добавлено в избранное':'Удалено из избранного');
 if(ONLINE&&R)sync(()=>i<0?API.fav.add(id):API.fav.remove(id),null,()=>{const j=f.indexOf(id);if(i<0&&j>=0)f.splice(j,1);if(i>=0&&j<0)f.push(id);save();refresh()})}
function addCart(id,q=1){const r=S.cart.find(x=>x.id===id);if(r)r.q=Math.min(99,r.q+q);else S.cart.push({id,q:Math.min(99,q)});save();toast('Добавлено в корзину · всего '+cartN()+' шт.');
 syncCart(()=>API.cart.add(id,q))}
function setQty(id,q){const r=S.cart.find(x=>x.id===id);if(!r)return;q=Math.max(1,Math.min(99,parseInt(q)||1));r.q=q;save();syncCart(()=>API.cart.set(id,q))}
function rmCart(id){S.cart=S.cart.filter(x=>x.id!==id);save();syncCart(()=>API.cart.remove(id))}
function clearCart(){S.cart=[];save();syncCart(()=>API.cart.clear())}
function badges(){$('#cartN').textContent=cartN()||'';$('#favN').textContent=favs().length||'';const u=me();$('#accL').textContent=u?u.name.split(' ')[0]:'Аккаунт'}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2000)}

// ================= ГЛАВНЫЙ ЭКРАН (энциклопедия) =================
const box=$('#carbox');
$('#lines').innerHTML=PARTS.map(p=>`<line class="ln" x1="${p.x}" y1="${p.y}" x2="${p.lx}" y2="${p.ly}"/>`).join('');
box.insertAdjacentHTML('beforeend',PARTS.map(p=>`<button class="dot" id="dot-${p.id}" data-p="${p.id}" style="left:${p.x/10}%;top:${p.y/4.4}%" aria-label="${esc(p.name)}"></button><button class="tag" id="tag-${p.id}" data-p="${p.id}" style="left:${p.lx/10}%;top:${p.ly/4.4}%">${esc(p.name)}</button>`).join(''));
const chips=PARTS.map(p=>`<button class="btn" data-p="${p.id}">${esc(p.name)}</button>`).join('');
$('#chips').innerHTML=chips;$('#quick').innerHTML=chips;
box.addEventListener('mouseover',e=>{const b=e.target.closest('[data-p]');document.querySelectorAll('.hl').forEach(x=>x.classList.remove('hl'));if(b){$('#dot-'+b.dataset.p).classList.add('hl');$('#tag-'+b.dataset.p).classList.add('hl')}});
box.addEventListener('mouseleave',()=>document.querySelectorAll('.hl').forEach(x=>x.classList.remove('hl')));
const gal=$('#gal');
gal.innerHTML=GAL.map(([t,vb,p])=>`<button class="shot" data-p="${p}"><svg viewBox="${vb}" aria-hidden="true"><use href="#car" width="1000" height="440"/></svg><div><b>${esc(t)}</b><br><span class="mute" style="font-size:14px">${p?'Открыть: '+esc(byId(p).name):'Toyota Camry 70, вид сбоку'}</span></div></button>`).join('');
const step=d=>{const w=gal.querySelector('.shot').offsetWidth+16;gal.scrollBy({left:d*w,behavior:'smooth'})};
$('#gprev').onclick=()=>step(-1);$('#gnext').onclick=()=>step(1);
gal.addEventListener('keydown',e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
$('#spec').innerHTML=SPECS.map(r=>`<tr>${r.map((c,i)=>`<td data-l="${['Параметр','2.0','2.5','3.5'][i]}">${i?esc(c):'<b>'+esc(c)+'</b>'}</td>`).join('')}</tr>`).join('');
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText('info@kolikhub.kz');$('#copied').textContent='Скопировано'}catch(e){$('#copied').textContent='Выделите адрес и скопируйте вручную'}};

// ================= КАРТОЧКА ТОВАРА =================
const pimg=p=>`<div class="pimg">${icon(p.icon)}</div>`;
const card=(p,opt={})=>`<article class="pc">
 <button class="pimgb" data-go="item-${p.id}" aria-label="${esc(p.name)}">${pimg(p)}</button>
 <div class="pcb"><span class="mute sm">${esc(byId(p.part).name)} · ${esc(p.brand)}</span>
  <button class="pt" data-go="item-${p.id}">${esc(p.name)}</button>
  <span class="sm mute">${esc(p.specs.slice(0,2).map(s=>s.join(': ')).join(' · '))}</span>
  <span class="ok sm">✓ ${esc(compat(p))}</span>
  <div class="pcf"><b class="price">${tg(p.price)}</b>
   <button class="ico${isFav(p.id)?' on':''}" data-fav="${p.id}" aria-pressed="${isFav(p.id)}" aria-label="${isFav(p.id)?'Убрать из избранного':'В избранное'}" title="${isFav(p.id)?'Убрать из избранного':'В избранное'}">${heart}</button>
   <button class="btn pri sm" data-cart="${p.id}">В корзину</button></div>
  ${opt.fav?`<button class="btn sm dang" data-fav="${p.id}">Удалить из избранного</button>`:''}
 </div></article>`;
const emptyBox=(t,btn='Перейти к запчастям',go='shop')=>`<div class="empty"><p>${t}</p><button class="btn pri" data-go="${go}">${btn}</button></div>`;
const DEMO_LOCAL=`<p class="demo">Демонстрационный режим: сервер недоступен, данные хранятся только в этом браузере. Цены условные, оплата и доставка не выполняются.</p>`;
const DEMO_SRV=`<p class="demo">Данные сохраняются на сервере KölikHub (REST API + SQLite). Цены условные, оплата и доставка не выполняются.</p>`;
const demo=()=>ONLINE?DEMO_SRV:DEMO_LOCAL;
const LOADER=`<div class="empty" aria-busy="true"><span class="spin" aria-hidden="true"></span><p>Загрузка…</p></div>`;

// ================= ЭКРАН ДЕТАЛИ (энциклопедия + связь с магазином) =================
function partHTML(p,sid){
 const s=sid&&p.subs.find(x=>x.id===sid);
 const crumbs=`<div class="crumbs"><button data-go="home">Автомобиль</button><span>›</span>${s?`<button data-go="p-${p.id}">${esc(p.name)}</button><span>›</span><span>${esc(s.name)}</span>`:`<span>${esc(p.name)}</span>`}</div>`;
 const pic=s?`<div class="pic">${icon(s.icon,'class="icon" style="display:block;width:100%;aspect-ratio:16/10;padding:12%"')}</div>`
  :`<div class="pic">${p.photo?`<img src="${esc(p.photo)}" alt="${esc(p.name)}">`:carPic(p)}</div>`;
 const body=s?`<p class="mute" style="margin:0">${esc(p.name)}</p><h1>${esc(s.name)}</h1><p>${esc(s.long)}</p>
   <div class="facts2">${s.facts.map(f=>`<div><b>${esc(f[0])}</b>${esc(f[1])}</div>`).join('')}</div>`
  :`<p class="mute" style="margin:0">Деталь Toyota Camry 70</p><h1>${esc(p.name)}</h1><p>${esc(p.desc)}</p>
   <p class="lbl">Основные характеристики</p><div class="facts2">${p.specs.map(f=>`<div><b>${esc(f[1])}</b>${esc(f[0])}</div>`).join('')}</div>
   <p class="lbl">Назначение</p><ul>${p.funcs.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`;
 const cards=`<p class="lbl" style="margin-top:30px">${s?'Другие составные части':'Составные части'}</p><div class="subs" style="margin-top:12px">${p.subs.map(x=>`<button class="sub${x.id===sid?' on':''}" data-go="p-${p.id}-${x.id}">${icon(x.icon)}<b>${esc(x.name)}</b><span>${esc(x.short)}</span></button>`).join('')}</div>`;
 const exact=s?PRODUCTS.filter(x=>x.part===p.id&&x.sub===s.id):[];
 const rel=(exact.length?exact:PRODUCTS.filter(x=>x.part===p.id)).sort((a,b)=>b.pop-a.pop).slice(0,4);
 const shop=`<div class="shopband"><div><h2>Подходящие запчасти</h2><p class="lead">${s&&exact.length?`Запчасти для узла «${esc(s.name)}», совместимые с Camry 70.`:`Запчасти раздела «${esc(p.name)}», совместимые с Camry 70.`}</p></div>
  <div style="display:flex;gap:10px;flex-wrap:wrap">${exact.length?`<button class="btn pri" data-go="item-${exact[0].id}">Купить запчасть</button>`:''}<button class="btn${exact.length?'':' pri'}" data-go="shop-${p.id}">Посмотреть запчасти (${PRODUCTS.filter(x=>x.part===p.id).length})</button></div></div>
  <div class="grid">${rel.map(x=>card(x)).join('')}</div>`;
 const acts=`<div class="acts">${s?`<button class="btn" data-go="p-${p.id}">← Назад к «${esc(p.name)}»</button>`:''}<button class="btn pri" data-go="home">← Назад к автомобилю</button>
  <button class="btn" data-go="p-${PARTS[(PARTS.indexOf(p)+1)%PARTS.length].id}">Следующая деталь →</button></div>`;
 return crumbs+`<div class="pv">${pic}<div>${body}</div></div>`+cards+shop+acts;
}

// ================= КАТАЛОГ =================
const F={q:'',cat:'',min:'',max:'',comp:'',sort:'pop'};
function filtered(){
 const q=F.q.trim().toLowerCase(),mn=+F.min||0,mx=+F.max||Infinity;
 return PRODUCTS.filter(p=>{
  if(F.cat&&p.part!==F.cat)return false;
  if(p.price<mn||p.price>mx)return false;
  if(F.comp&&p.comp!=='all'&&!p.comp.includes(F.comp))return false;
  if(q){const part=byId(p.part),sub=part.subs.find(s=>s.id===p.sub);
   if(![p.name,p.brand,part.name,sub?.name,p.desc].join(' ').toLowerCase().includes(q))return false}
  return true}).sort((a,b)=>F.sort==='asc'?a.price-b.price:F.sort==='desc'?b.price-a.price:b.pop-a.pop);
}
function shopHTML(){
 const c=F.cat&&byId(F.cat);
 return `<div class="crumbs"><button data-go="home">Автомобиль</button><span>›</span>${c?`<button data-go="p-${c.id}">${esc(c.name)}</button><span>›</span>`:''}<span>Запчасти</span></div>
 <div class="head"><div><h1>${c?'Запчасти: '+esc(c.name):'Запчасти для Camry 70'}</h1><p class="lead">${c?esc(c.desc):'Подбор по детали автомобиля, цене и версии двигателя.'}</p></div>${c?`<button class="btn" data-go="p-${c.id}">Что это за деталь? →</button>`:''}</div>
 ${demo()}
 <div class="shop"><form class="flt" id="flt">
  <label class="f">Поиск<input id="fq" type="search" placeholder="Например, колодки" value="${esc(F.q)}"></label>
  <label class="f">Тип детали<select id="fcat"><option value="">Все детали</option>${PARTS.map(p=>`<option value="${p.id}"${F.cat===p.id?' selected':''}>${esc(p.name)}</option>`).join('')}</select></label>
  <div class="f" style="display:grid;gap:6px;font-size:14px;color:var(--mute)">Цена, ₸<div class="row2" style="grid-template-columns:1fr 1fr"><input id="fmin" inputmode="numeric" placeholder="от" value="${esc(F.min)}" aria-label="Цена от"><input id="fmax" inputmode="numeric" placeholder="до" value="${esc(F.max)}" aria-label="Цена до"></div></div>
  <label class="f">Совместимость<select id="fcomp"><option value="">Любая версия Camry 70</option>${['2.0','2.5','3.5'].map(v=>`<option value="${v}"${F.comp===v?' selected':''}>Двигатель ${v} л</option>`).join('')}</select></label>
  <button class="btn" type="button" data-act="reset">Сбросить фильтры</button>
 </form>
 <div><div class="cats">${[['','Все'],...PARTS.map(p=>[p.id,p.name])].map(([id,n])=>`<button class="btn sm${F.cat===id?' on':''}" data-go="${id?'shop-'+id:'shop'}">${esc(n)}</button>`).join('')}</div>
  <div class="bar"><span class="mute" id="cnt" role="status"></span><label class="sm mute">Сортировка: <select id="fsort" style="display:inline-block;width:auto;margin-left:6px"><option value="pop">по популярности</option><option value="asc">сначала дешевле</option><option value="desc">сначала дороже</option></select></label></div>
  <div class="grid" id="grid"></div></div></div>`;
}
function paintGrid(l,note=''){if(!$('#grid'))return;$('#cnt').textContent=`Найдено: ${l.length}`+note;$('#grid').classList.remove('loading');
 $('#grid').innerHTML=l.length?l.map(x=>card(x)).join(''):`<div class="empty" style="grid-column:1/-1"><p>По этим условиям ничего не нашлось.</p><button class="btn pri" data-act="reset">Сбросить фильтры</button></div>`}
// В серверном режиме фильтрует и сортирует база (GET /api/products?...), иначе — JS в браузере.
let gridReq=0,gridT;
function drawGrid(){
 if(!ONLINE)return paintGrid(filtered());
 const id=++gridReq;clearTimeout(gridT);
 $('#cnt').textContent='Загрузка…';$('#grid').classList.add('loading');
 gridT=setTimeout(()=>API.catalog.products({...F,min:+F.min||'',max:+F.max||''})
  .then(r=>{if(id===gridReq)paintGrid(r.items.map(x=>prod(x.id)||x))})
  .catch(e=>{if(id===gridReq){paintGrid(filtered(),' · фильтр в браузере');toast(errMsg(e))}}),200);
}
function bindShop(){
 $('#fsort').value=F.sort;drawGrid();
 $('#fq').oninput=e=>{F.q=e.target.value;drawGrid()};
 $('#fmin').oninput=e=>{F.min=e.target.value.replace(/\D/g,'');drawGrid()};
 $('#fmax').oninput=e=>{F.max=e.target.value.replace(/\D/g,'');drawGrid()};
 $('#fcomp').onchange=e=>{F.comp=e.target.value;drawGrid()};
 $('#fsort').onchange=e=>{F.sort=e.target.value;drawGrid()};
 $('#fcat').onchange=e=>go(e.target.value?'shop-'+e.target.value:'shop');
}

// ================= СТРАНИЦА ТОВАРА =================
function itemHTML(p){
 const part=byId(p.part),sub=part.subs.find(s=>s.id===p.sub);
 const more=PRODUCTS.filter(x=>x.part===p.part&&x.id!==p.id).slice(0,4);
 return `<div class="crumbs"><button data-go="shop">Запчасти</button><span>›</span><button data-go="shop-${part.id}">${esc(part.name)}</button><span>›</span><span>${esc(p.name)}</span></div>
 <div class="item"><div>${pimg(p)}</div><div>
  <p class="mute" style="margin:0">${esc(p.brand)}</p><h1>${esc(p.name)}</h1>
  <p class="price" style="font-size:30px;margin:14px 0 0;display:block">${tg(p.price)}</p>
  <p class="ok" style="margin:8px 0 0">✓ ${esc(compat(p))}</p>
  <p>${esc(p.desc)}</p>
  <table class="kv"><tbody>${p.specs.map(([k,v])=>`<tr><td class="mute">${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}<tr><td class="mute">Узел автомобиля</td><td>${esc(part.name)}${sub?' · '+esc(sub.name):''}</td></tr></tbody></table>
  <div class="buy"><div class="qty"><button type="button" data-step="-1" aria-label="Меньше">−</button><input id="iq" value="1" inputmode="numeric" aria-label="Количество"><button type="button" data-step="1" aria-label="Больше">+</button></div>
   <button class="btn pri" data-cart="${p.id}" data-useqty="1">В корзину</button>
   <button class="ico${isFav(p.id)?' on':''}" data-fav="${p.id}" aria-pressed="${isFav(p.id)}" aria-label="В избранное">${heart}</button></div>
  <div class="acts" style="margin-top:18px"><button class="btn" data-go="${sub?'p-'+part.id+'-'+sub.id:'p-'+part.id}">Где эта деталь на Camry 70 →</button></div>
 </div></div>
 ${more.length?`<div class="shopband"><h2>Ещё в разделе «${esc(part.name)}»</h2><button class="btn" data-go="shop-${part.id}">Все запчасти раздела</button></div><div class="grid">${more.map(x=>card(x)).join('')}</div>`:''}`;
}

// ================= ИЗБРАННОЕ =================
function favHTML(inCab){
 const l=favs().map(prod).filter(Boolean);
 return `${inCab?'<h2>Избранные запчасти</h2>':'<h1>Избранное</h1>'}
 <p class="lead">${me()?(ONLINE?'Список сохранён в вашем аккаунте на сервере.':'Список сохранён в вашем аккаунте.'):'Список хранится в этом браузере. <button class="btn sm" data-go="account" style="margin-left:6px">Войти</button> — и избранное привяжется к аккаунту.'}</p>
 <div class="grid" style="margin-top:20px">${l.length?l.map(x=>card(x,{fav:1})).join(''):''}</div>${l.length?'':emptyBox('В избранном пока пусто. Нажмите на сердечко в карточке запчасти.')}`;
}

// ================= КОРЗИНА =================
function cartHTML(){
 const rows=S.cart.filter(r=>prod(r.id));
 if(!rows.length)return `<h1>Корзина</h1><div style="margin-top:24px">${emptyBox('Корзина пуста. Добавьте запчасти из каталога.')}</div>`;
 return `<h1>Корзина</h1>${demo()}<div class="two"><div>${rows.map(r=>{const p=prod(r.id);return `<div class="cartrow">
  <button class="pimgb" data-go="item-${p.id}" aria-label="${esc(p.name)}">${pimg(p)}</button>
  <div><button class="pt" data-go="item-${p.id}">${esc(p.name)}</button><div class="sm mute">${tg(p.price)} за шт. · ${esc(p.brand)}</div></div>
  <div class="qty"><button data-dec="${p.id}" aria-label="Меньше">−</button><input data-q="${p.id}" value="${r.q}" inputmode="numeric" aria-label="Количество"><button data-inc="${p.id}" aria-label="Больше">+</button></div>
  <div class="lt">${tg(p.price*r.q)}</div>
  <button class="ico" data-rm="${p.id}" aria-label="Удалить ${esc(p.name)}" title="Удалить">✕</button></div>`}).join('')}
  <div class="acts"><button class="btn" data-go="shop">← Продолжить покупки</button><button class="btn dang" data-act="clearcart">Очистить корзину</button></div></div>
 <aside class="sum"><div class="l"><span class="mute">Товаров</span><span>${cartN()} шт.</span></div><div class="l tot"><span>Итого</span><span>${tg(cartSum())}</span></div>
  <p class="sm mute" style="margin:0">Стоимость доставки рассчитывается при оформлении.</p><button class="btn pri" data-go="checkout" style="justify-content:center">Оформить заказ</button></aside></div>`;
}

// ================= ОФОРМЛЕНИЕ =================
function checkoutHTML(){
 if(!S.cart.length)return `<h1>Оформление заказа</h1><div style="margin-top:24px">${emptyBox('В корзине нет товаров для оформления.')}</div>`;
 const u=me();
 if(!u)return `<h1>Оформление заказа</h1><div class="empty" style="margin-top:24px"><p>Войдите или зарегистрируйтесь, чтобы заказ сохранился в истории покупок.</p><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="btn pri" data-auth="login" data-ret="checkout">Войти</button><button class="btn" data-auth="reg" data-ret="checkout">Регистрация</button></div></div>`;
 return `<div class="crumbs"><button data-go="cart">Корзина</button><span>›</span><span>Оформление</span></div><h1>Оформление заказа</h1>${demo()}
 <form id="checkout" class="two" novalidate><div style="display:grid;gap:28px">
  <fieldset><legend>Проверьте товары</legend>${S.cart.map(r=>{const p=prod(r.id);return p?`<div class="l" style="display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line);padding:8px 0"><span>${esc(p.name)} × ${r.q}</span><span style="white-space:nowrap">${tg(p.price*r.q)}</span></div>`:''}).join('')}<button class="btn sm" type="button" data-go="cart" style="justify-self:start">Изменить корзину</button></fieldset>
  <fieldset><legend>Контактные данные</legend><div class="row2"><label class="f">Имя и фамилия<input name="name" required value="${esc(u.name)}" autocomplete="name"></label><label class="f">Телефон<input name="phone" required type="tel" value="${esc(u.phone)}" placeholder="+7 7__ ___ __ __" autocomplete="tel"></label></div><label class="f">Email<input name="email" type="email" required value="${esc(u.email)}"></label></fieldset>
  <fieldset><legend>Способ доставки</legend>${DELIV.map(([id,n,c],i)=>`<label class="radio"><input type="radio" name="deliv" value="${id}"${i===0?' checked':''}><b>${n}</b><span>${c?tg(c):'бесплатно'}</span></label>`).join('')}</fieldset>
  <fieldset id="addrBox"><legend>Адрес доставки</legend><div class="row2"><label class="f">Город<input name="city" value="${esc(u.city)}" autocomplete="address-level2"></label><label class="f">Улица, дом, квартира<input name="addr" value="${esc(u.address)}" autocomplete="street-address"></label></div><label class="f">Комментарий к заказу<textarea name="comment" rows="2"></textarea></label></fieldset>
 </div>
 <aside class="sum"><div class="l"><span class="mute">Товары</span><span>${tg(cartSum())}</span></div><div class="l"><span class="mute">Доставка</span><span id="dcost">бесплатно</span></div><div class="l tot"><span>Итого</span><span id="otot">${tg(cartSum())}</span></div>
  <p class="sm mute" style="margin:0">Оплата не списывается: это демонстрационное оформление без реального платежа.</p>
  <p class="err" id="cerr" role="alert"></p><button class="btn pri" type="submit" style="justify-content:center">Подтвердить заказ</button></aside></form>`;
}
function bindCheckout(){const f=$('#checkout');if(!f)return;
 const upd=()=>{const d=DELIV.find(x=>x[0]===f.deliv.value);$('#dcost').textContent=d[2]?tg(d[2]):'бесплатно';$('#otot').textContent=tg(cartSum()+d[2]);$('#addrBox legend').textContent=d[0]==='pickup'?'Город получения':'Адрес доставки';f.addr.closest('label').style.display=d[0]==='pickup'?'none':''};
 f.addEventListener('change',upd);upd()}

// ================= АККАУНТ =================
let authTab='login',resetFor=null;
function authHTML(){
 const T=[['login','Вход'],['reg','Регистрация'],['reset','Восстановление пароля']];
 let form='';
 if(authTab==='login')form=`<form id="login" class="form"><label class="f">Email<input name="email" type="email" required autocomplete="email"></label><label class="f">Пароль<input name="pass" type="password" required autocomplete="current-password"></label><p class="err" role="alert"></p><button class="btn pri" style="justify-content:center">Войти</button><button type="button" class="btn" data-tab="reset">Забыли пароль?</button></form>`;
 if(authTab==='reg')form=`<form id="reg" class="form"><label class="f">Имя и фамилия<input name="name" required autocomplete="name"></label><label class="f">Email<input name="email" type="email" required autocomplete="email"></label><label class="f">Телефон<input name="phone" type="tel" placeholder="+7 7__ ___ __ __" autocomplete="tel"></label><div class="row2"><label class="f">Пароль<input name="pass" type="password" required minlength="6" autocomplete="new-password"></label><label class="f">Повторите пароль<input name="pass2" type="password" required autocomplete="new-password"></label></div><p class="err" role="alert"></p><button class="btn pri" style="justify-content:center">Создать аккаунт</button></form>`;
 if(authTab==='reset'&&ONLINE)form=`<div class="form"><p class="mute" style="margin:0">В серверном режиме сброс пароля требует отправки письма со ссылкой — почтовый сервис ещё не подключён (см. раздел «Ограничения» отчёта). Пока что смените пароль в личном кабинете после входа.</p><button class="btn" data-tab="login">← Ко входу</button></div>`;
 else if(authTab==='reset')form=resetFor?`<form id="reset2" class="form"><p class="mute" style="margin:0">Аккаунт ${esc(resetFor)} найден. В демо-режиме письмо не отправляется — задайте новый пароль здесь.</p><label class="f">Новый пароль<input name="pass" type="password" required minlength="6" autocomplete="new-password"></label><p class="err" role="alert"></p><button class="btn pri" style="justify-content:center">Сохранить пароль</button></form>`
  :`<form id="reset1" class="form"><p class="mute" style="margin:0">Укажите email, с которым вы регистрировались.</p><label class="f">Email<input name="email" type="email" required autocomplete="email"></label><p class="err" role="alert"></p><button class="btn pri" style="justify-content:center">Продолжить</button></form>`;
 return `<h1>Аккаунт</h1><p class="lead">Войдите, чтобы хранить избранное и историю заказов.</p>
 ${ONLINE?'<p class="demo">Аккаунт хранится на сервере: пароль — в виде bcrypt-хеша, вход подтверждается JWT-токеном. Учебный проект — не используйте настоящий пароль.</p>':'<p class="demo">Демо-режим: сервер недоступен, аккаунты хранятся только в этом браузере. Не используйте настоящий пароль.</p>'}
 <div class="tabs" role="tablist">${T.map(([id,n])=>`<button role="tab" aria-selected="${authTab===id}" class="${authTab===id?'on':''}" data-tab="${id}">${n}</button>`).join('')}</div>${form}`;
}
function cabHTML(sec,inner){
 const M=[['account-data','Мои данные'],['account-fav','Избранные запчасти'],['account-orders','История заказов'],['account-settings','Настройки аккаунта']];
 return `<div class="head"><div><p class="mute" style="margin:0">Личный кабинет</p><h1>${esc(me().name)}</h1></div></div>
 <div class="cab"><nav class="side">${M.map(([h,n])=>`<button class="btn${sec===h?' on':''}" data-go="${h}">${n}${h==='account-orders'&&me().orders.length?` <span class="badge">${me().orders.length}</span>`:''}</button>`).join('')}<button class="btn dang" data-act="logout">Выйти из аккаунта</button></nav><div>${inner}</div></div>`;
}
function dataHTML(){const u=me();
 return `<h2>Мои данные</h2><form id="medata" class="form" style="margin-top:18px">
 <label class="f">Имя и фамилия<input name="name" required value="${esc(u.name)}"></label><label class="f">Email<input name="email" type="email" required value="${esc(u.email)}"></label>
 <label class="f">Телефон<input name="phone" type="tel" value="${esc(u.phone)}"></label><div class="row2"><label class="f">Город<input name="city" value="${esc(u.city)}"></label><label class="f">Адрес<input name="address" value="${esc(u.address)}"></label></div>
 <p class="err" role="alert"></p><p class="okm" role="status"></p><button class="btn pri" style="justify-content:center">Сохранить изменения</button></form>`}
function ordersHTML(){const l=[...me().orders].reverse();
 return `<h2>История заказов</h2><div style="margin-top:18px">${l.length?l.map(o=>`<button class="ord" data-go="order-${o.no}"><b>№ ${esc(o.no)}</b><span><span class="mute sm">${fmtDate(o.date)}</span><br>${o.items.reduce((a,x)=>a+x.q,0)} шт. · ${esc(o.items.map(x=>x.name).join(', ')).slice(0,90)}</span><span class="pill s${o.st}">${STATUS[o.st]}</span><b style="white-space:nowrap">${tg(o.total)}</b></button>`).join(''):emptyBox('У вас пока нет заказов','Перейти в каталог')}</div>`}
function settingsHTML(){
 return `<h2>Настройки аккаунта</h2><form id="pwform" class="form" style="margin-top:18px"><h3>Смена пароля</h3><label class="f">Текущий пароль<input name="old" type="password" required autocomplete="current-password"></label><label class="f">Новый пароль<input name="pass" type="password" required minlength="6" autocomplete="new-password"></label><p class="err" role="alert"></p><p class="okm" role="status"></p><button class="btn pri" style="justify-content:center">Сменить пароль</button></form>
 <div class="form" style="margin-top:36px"><h3>Удаление аккаунта</h3><p class="mute" style="margin:0">Удалит данные профиля, избранное и историю заказов${ONLINE?' с сервера':' из этого браузера'}.</p><div id="delbox"><button class="btn dang" data-act="delask">Удалить аккаунт</button></div></div>`}
function orderHTML(o){
 const st=o.st===4?`<p class="pill s4" style="margin-top:14px">Заказ отменён</p>`:`<div class="steps">${STATUS.slice(0,4).map((n,i)=>`<div class="${i<=o.st?'done':''}">${n}</div>`).join('')}</div>`;
 const d=DELIV.find(x=>x[0]===o.deliv);
 return `<div class="crumbs"><button data-go="account-orders">История заказов</button><span>›</span><span>№ ${esc(o.no)}</span></div>
 <div class="head"><div><h1>Заказ № ${esc(o.no)}</h1><p class="lead">от ${fmtDate(o.date)}</p></div><span class="pill s${o.st}" style="font-size:15px">${STATUS[o.st]}</span></div>${st}
 <div class="two" style="margin-top:8px"><div><table class="otab"><thead><tr><th>Запчасть</th><th class="n">Цена</th><th class="n">Кол-во</th><th class="n">Сумма</th></tr></thead><tbody>
 ${o.items.map(x=>`<tr><td>${prod(x.id)?`<button class="pt" style="font-size:16px" data-go="item-${x.id}">${esc(x.name)}</button>`:esc(x.name)}</td><td class="n">${tg(x.price)}</td><td class="n">${x.q}</td><td class="n">${tg(x.price*x.q)}</td></tr>`).join('')}</tbody></table>
 <p class="lbl">Получатель</p><p style="margin:6px 0 0">${esc(o.name)} · ${esc(o.phone)} · ${esc(o.email)}</p>
 <p class="lbl">Доставка</p><p style="margin:6px 0 0">${esc(d[1])}${o.city?' · '+esc(o.city):''}${o.addr?', '+esc(o.addr):''}</p>${o.comment?`<p class="mute">${esc(o.comment)}</p>`:''}</div>
 <aside class="sum"><div class="l"><span class="mute">Товары</span><span>${tg(o.sum)}</span></div><div class="l"><span class="mute">Доставка</span><span>${o.dcost?tg(o.dcost):'бесплатно'}</span></div><div class="l tot"><span>Итого</span><span>${tg(o.total)}</span></div>
 ${o.st<2?`<button class="btn dang" data-act="cancel" data-no="${o.no}">Отменить заказ</button>`:''}
 ${o.st<3?`<button class="btn sm" data-act="next" data-no="${o.no}">Демо: перевести в «${STATUS[o.st+1]}»</button><p class="sm mute" style="margin:0">Кнопка только для демонстрации статусов — реальной обработки нет.</p>`:''}
 <button class="btn" data-act="repeat" data-no="${o.no}">Повторить заказ</button></aside></div>`;
}
const doneHTML=o=>`<div class="success"><div class="big">✓</div><h1>Заказ № ${esc(o.no)} оформлен</h1><p class="lead" style="text-align:center">${ONLINE?'Заказ записан в базу данных и появился в истории вашего аккаунта. Оплата не проводилась — это учебный магазин.':'Это демонстрационный заказ: оплата не проводилась, продавцу он не передан. Заказ сохранён в истории вашего аккаунта.'}</p>
 <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="btn pri" data-go="order-${o.no}">Посмотреть заказ</button><button class="btn" data-go="shop">Продолжить покупки</button></div></div>`;

// ================= ФОРМЫ =================
const fd=f=>Object.fromEntries(new FormData(f));
const err=(f,m)=>{f.querySelector('.err').textContent=m;return false};
const emailOk=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
// Отправка формы в серверном режиме: кнопка блокируется, ошибка API показывается под формой
async function busy(f,fn){const b=f.querySelector('button:not([type=button])');if(b)b.disabled=true;f.querySelector('.err').textContent='';
 try{await fn()}catch(e){err(f,errMsg(e))}finally{if(b)b.disabled=false}}
// Вход на сервере: гостевая корзина и избранное переносятся в аккаунт
async function loginOnline(data){
 API.setToken(data.token);
 for(const r of S.cart)await API.cart.add(r.id,r.q).catch(()=>{});
 for(const id of S.fav)if(!data.fav.includes(id))await API.fav.add(id).catch(()=>{});
 S.fav=[];await loadSession();
 const r=S.ret||'account-data';S.ret=null;save();toast('Вы вошли как '+R.name);go(r);
}
function logoutLocal(msg){if(ONLINE){API.setToken(null);R=null;S.cart=[]}else S.uid=null;save();toast(msg);authTab='login';go('account')}
async function submitOnline(f,v){
 const em=(v.email||'').trim().toLowerCase();
 if(f.id==='login')return busy(f,async()=>loginOnline(await API.auth.login(em,v.pass)));
 if(f.id==='reg'){if(!v.name.trim())return err(f,'Укажите имя.');if(!emailOk(em))return err(f,'Проверьте email.');
  if(v.pass.length<6)return err(f,'Пароль — минимум 6 символов.');if(v.pass!==v.pass2)return err(f,'Пароли не совпадают.');
  return busy(f,async()=>loginOnline(await API.auth.register({name:v.name.trim(),email:em,phone:(v.phone||'').trim(),password:v.pass})))}
 if(f.id==='medata')return busy(f,async()=>{const{user}=await API.auth.update({name:v.name.trim(),email:em,phone:v.phone.trim(),city:v.city.trim(),address:v.address.trim()});
  Object.assign(R,user);save();refresh();$('#medata .okm').textContent='Данные сохранены на сервере'});
 if(f.id==='pwform')return busy(f,async()=>{if(v.pass.length<6)throw new Error('Новый пароль — минимум 6 символов.');await API.auth.password(v.old,v.pass);f.reset();f.querySelector('.okm').textContent='Пароль изменён'});
 if(f.id==='checkout'){if(!v.name.trim())return err(f,'Укажите имя получателя.');if(v.phone.replace(/\D/g,'').length<10)return err(f,'Укажите телефон полностью.');if(!emailOk(v.email.trim()))return err(f,'Проверьте email.');
  if(!v.city.trim())return err(f,'Укажите город.');if(v.deliv!=='pickup'&&!v.addr.trim())return err(f,'Укажите адрес доставки.');
  return busy(f,async()=>{await queue; // дождаться, пока все изменения корзины дойдут до сервера
   const o=await API.orders.create({deliv:v.deliv,name:v.name.trim(),phone:v.phone.trim(),email:v.email.trim(),city:v.city.trim(),addr:v.deliv==='pickup'?'':v.addr.trim(),comment:v.comment.trim()});
   R.orders.push(o);S.cart=[];save();API.auth.me().then(d=>Object.assign(R,d.user)).catch(()=>{});go('done-'+o.no)})}
}
// Действие над заказом на сервере (отмена, демо-смена статуса): ответ заменяет заказ в кэше
function orderOnline(call,msg){call.then(o=>{const i=R.orders.findIndex(x=>x.no===o.no);if(i>=0)R.orders[i]=o;if(msg)toast(msg);refresh()}).catch(e=>toast(errMsg(e)))}

function login(u){S.uid=u.id;for(const id of S.fav)if(!u.fav.includes(id))u.fav.push(id);S.fav=[];const r=S.ret||'account-data';S.ret=null;save();toast('Вы вошли как '+u.name);go(r)}
document.addEventListener('submit',e=>{
 const f=e.target,v=fd(f);e.preventDefault();
 if(ONLINE)return void submitOnline(f,v);
 const em=(v.email||'').trim().toLowerCase(),find=x=>S.users.find(u=>u.email===x);
 if(f.id==='login'){const u=find(em);if(!u||u.pass!==pw(v.pass))return err(f,'Неверный email или пароль.');login(u)}
 if(f.id==='reg'){if(!v.name.trim())return err(f,'Укажите имя.');if(!emailOk(em))return err(f,'Проверьте email.');if(find(em))return err(f,'Аккаунт с таким email уже есть — войдите.');
  if(v.pass.length<6)return err(f,'Пароль — минимум 6 символов.');if(v.pass!==v.pass2)return err(f,'Пароли не совпадают.');
  const u={id:'u'+Date.now(),name:v.name.trim(),email:em,phone:(v.phone||'').trim(),city:'',address:'',pass:pw(v.pass),fav:[],orders:[]};S.users.push(u);login(u)}
 if(f.id==='reset1'){if(!find(em))return err(f,'Аккаунт с таким email не найден.');resetFor=em;refresh()}
 if(f.id==='reset2'){if(v.pass.length<6)return err(f,'Пароль — минимум 6 символов.');find(resetFor).pass=pw(v.pass);resetFor=null;authTab='login';save();refresh();toast('Пароль изменён — войдите с новым паролем')}
 if(f.id==='medata'){const u=me();if(!v.name.trim())return err(f,'Укажите имя.');if(!emailOk(em))return err(f,'Проверьте email.');if(em!==u.email&&find(em))return err(f,'Этот email уже занят.');
  Object.assign(u,{name:v.name.trim(),email:em,phone:v.phone.trim(),city:v.city.trim(),address:v.address.trim()});save();refresh();$('#medata .okm').textContent='Данные сохранены'}
 if(f.id==='pwform'){const u=me();if(u.pass!==pw(v.old))return err(f,'Текущий пароль указан неверно.');if(v.pass.length<6)return err(f,'Новый пароль — минимум 6 символов.');u.pass=pw(v.pass);save();f.reset();f.querySelector('.err').textContent='';f.querySelector('.okm').textContent='Пароль изменён'}
 if(f.id==='checkout'){const u=me();if(!v.name.trim())return err(f,'Укажите имя получателя.');if(v.phone.replace(/\D/g,'').length<10)return err(f,'Укажите телефон полностью.');if(!emailOk(v.email.trim()))return err(f,'Проверьте email.');
  if(!v.city.trim())return err(f,'Укажите город.');if(v.deliv!=='pickup'&&!v.addr.trim())return err(f,'Укажите адрес доставки.');
  const d=DELIV.find(x=>x[0]===v.deliv),items=S.cart.filter(r=>prod(r.id)).map(r=>{const p=prod(r.id);return{id:p.id,name:p.name,price:p.price,q:r.q}}),sum=items.reduce((a,x)=>a+x.price*x.q,0);
  const t=new Date(),no='KH'+String(t.getFullYear()).slice(2)+String(t.getMonth()+1).padStart(2,'0')+String(t.getDate()).padStart(2,'0')+String(Math.floor(Math.random()*9000)+1000);
  const o={no,date:t.getTime(),items,sum,dcost:d[2],total:sum+d[2],deliv:d[0],name:v.name.trim(),phone:v.phone.trim(),email:v.email.trim(),city:v.city.trim(),addr:v.deliv==='pickup'?'':v.addr.trim(),comment:v.comment.trim(),st:0};
  u.orders.push(o);if(!u.city)u.city=o.city;if(!u.address&&o.addr)u.address=o.addr;if(!u.phone)u.phone=o.phone;S.cart=[];save();go('done-'+no)}
});

// ================= РОУТИНГ =================
const home=$('#home-view'),pvs=$('#part-view'),avs=$('#app-view'),pv=$('#pv'),av=$('#av');
let last='';
function show(v){home.hidden=v!==home;pvs.hidden=v!==pvs;avs.hidden=v!==avs}
function app(html){show(avs);av.innerHTML=html}
const NAVMAP={item:'shop',checkout:'cart',done:'account',order:'account'};
function route(scroll=true){
 const h=location.hash.slice(1)||'home',[k]=h.split('-');
 const navKey=NAVMAP[k]||(k==='p'?'home':k);
 document.querySelectorAll('[data-nav]').forEach(a=>a.classList.toggle('on',a.dataset.nav===navKey));
 const top=()=>{if(scroll)window.scrollTo(0,0)};
 let m;
 if((m=h.match(/^p-([a-z]+)(?:-([a-z]+))?$/))&&byId(m[1])){show(pvs);pv.innerHTML=partHTML(byId(m[1]),m[2]);last=m[1];return top()}
 if(h==='shop'||((m=h.match(/^shop-([a-z]+)$/))&&byId(m[1]))){F.cat=m&&h!=='shop'?m[1]:'';app(shopHTML());bindShop();return top()}
 if((m=h.match(/^item-([a-z0-9]+)$/))&&prod(m[1])){app(itemHTML(prod(m[1])));return top()}
 if(h==='fav'){app(favHTML());return top()}
 if(h==='cart'){app(cartHTML());return top()}
 if(h==='checkout'){app(checkoutHTML());bindCheckout();return top()}
 if(h==='account'||k==='account'||k==='order'||k==='done'){
  if(!me()){if(BOOTING&&API.hasToken()){app(LOADER);return top()}if(h!=='account')S.ret=h;app(authHTML());return top()}
  const u=me();
  if(k==='order'||k==='done'){const o=u.orders.find(x=>x.no===h.slice(k.length+1));app(o?(k==='done'?doneHTML(o):cabHTML('account-orders',orderHTML(o))):cabHTML('account-orders',ordersHTML()));return top()}
  const sec=['account-fav','account-orders','account-settings'].includes(h)?h:'account-data';
  app(cabHTML(sec,{'account-data':dataHTML,'account-fav':()=>favHTML(1),'account-orders':ordersHTML,'account-settings':settingsHTML}[sec]()));return top()}
 // главная и её разделы
 const wasPart=!pvs.hidden;show(home);
 if(h==='home'||!document.getElementById(h)){if(scroll)window.scrollTo(0,0);if(wasPart&&last){const d=$('#dot-'+last);d.classList.add('hl');d.focus({preventScroll:true});setTimeout(()=>d.classList.remove('hl'),1600)}}
 else if(scroll)document.getElementById(h).scrollIntoView();
}
const refresh=()=>{const y=window.scrollY;route(false);window.scrollTo(0,y)};
function go(h){if(location.hash==='#'+h)route();else location.hash=h}

// ================= КЛИКИ (делегирование) =================
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;
 if(d.fav){toggleFav(d.fav);return refresh()}
 if(d.cart){const q=d.useqty?parseInt($('#iq').value)||1:1;addCart(d.cart,q);return}
 if(d.step){const i=$('#iq');i.value=Math.max(1,Math.min(99,(parseInt(i.value)||1)+ +d.step));return}
 if(d.inc||d.dec){const id=d.inc||d.dec,r=S.cart.find(x=>x.id===id);if(r)setQty(id,r.q+(d.inc?1:-1));return refresh()}
 if(d.rm){rmCart(d.rm);toast('Товар удалён из корзины');return refresh()}
 if(d.tab){authTab=d.tab;resetFor=null;return refresh()}
 if(d.auth){authTab=d.auth;S.ret=d.ret||null;save();return go('account')}
 if(d.act){const u=me(),o=u&&d.no&&u.orders.find(x=>x.no===d.no);
  switch(d.act){
   case 'reset':Object.assign(F,{q:'',min:'',max:'',comp:'',sort:'pop'});return F.cat?go('shop'):refresh();
   case 'clearcart':clearCart();return refresh();
   case 'logout':return logoutLocal('Вы вышли из аккаунта');
   case 'cancel':if(o&&ONLINE)return orderOnline(API.orders.cancel(o.no),'Заказ отменён');if(o){o.st=4;save();toast('Заказ отменён')}return refresh();
   case 'next':if(o&&ONLINE)return orderOnline(API.orders.advance(o.no));if(o&&o.st<3){o.st++;save()}return refresh();
   case 'repeat':if(o){o.items.forEach(x=>prod(x.id)&&addCart(x.id,x.q));go('cart')}return;
   case 'delask':$('#delbox').innerHTML='<p style="margin:0 0 10px">Точно удалить аккаунт? Это действие нельзя отменить.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn dang" data-act="delyes">Да, удалить</button><button class="btn" data-act="delno">Отмена</button></div>';return;
   case 'delno':return refresh();
   case 'delyes':if(ONLINE){API.auth.remove().then(()=>logoutLocal('Аккаунт удалён')).catch(e=>toast(errMsg(e)));return}
    S.users=S.users.filter(x=>x.id!==S.uid);S.uid=null;save();toast('Аккаунт удалён');return go('account');
  }}
 const g=d.go??(d.p!==undefined&&d.p!==''?'p-'+d.p:null);
 if(g){e.preventDefault();go(g)}
});
document.addEventListener('change',e=>{const id=e.target.dataset?.q;if(id){setQty(id,e.target.value);refresh()}});
const links=$('#links'),bg=$('#burger');
bg.onclick=()=>{const o=links.classList.toggle('open');bg.setAttribute('aria-expanded',o)};
links.addEventListener('click',e=>{links.classList.remove('open');bg.setAttribute('aria-expanded','false');const a=e.target.closest('a');if(a&&location.hash===a.getAttribute('href')){e.preventDefault();route()}});
$('#logo').addEventListener('click',e=>{if(location.hash==='#home'){e.preventDefault();route()}});
window.addEventListener('hashchange',()=>route());
window.addEventListener('storage',e=>{if(e.key===KEY){try{S=Object.assign(def(),JSON.parse(e.newValue||'{}'))}catch(x){}badges();refresh()}});
badges();route();

// ================= СТАРТ: проверяем сервер =================
function setMode(){const el=$('#srv');if(!el)return;el.className='srv '+(ONLINE?'on':'off');
 el.textContent=ONLINE?'API онлайн':'Офлайн-демо';el.title=ONLINE?'REST API доступен, данные хранятся в SQLite':'Сервер недоступен, данные хранятся в браузере (localStorage)'}
(async function boot(){
 ONLINE=await API.ping();
 if(ONLINE){
  try{ // каталог и энциклопедия из БД — заменяют встроенные массивы того же формата
   const [parts,prods]=await Promise.all([API.catalog.parts(),API.catalog.products()]);
   if(parts.length)PARTS.splice(0,PARTS.length,...parts);
   if(prods.items.length)PRODUCTS.splice(0,PRODUCTS.length,...prods.items);
  }catch(e){toast('Каталог загружен из резервной копии: '+errMsg(e))}
  if(API.hasToken())await loadSession().catch(e=>{if(e.status!==401)toast(errMsg(e))});
 }
 BOOTING=false;setMode();badges();refresh();
})();
}
