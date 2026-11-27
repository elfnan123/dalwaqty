const services = [
  {id:'parcel',title:'شحنة صغيرة',sub:'ورق، مفاتيح، شنطة',from:'من 20 ج'},
  {id:'ride',title:'مشوار',sub:'توصيلة ليك من مكان لمكان',from:'من 18 ج'},
  {id:'errand',title:'طلب من السوق',sub:'هاتلي حاجة من أي مكان',from:'من 25 ج'}];
const labels={parcel:'شحنة صغيرة',ride:'مشوار',errand:'طلب من السوق'};
const pricing={parcel:{base:15,perKm:6,min:20},ride:{base:12,perKm:5,min:18},errand:{base:20,perKm:6,min:25}};
const fieldLabels={parcel:{from:'بتروح منين؟',to:'رايحة فين؟',detail:'الشحنة إيه؟'},ride:{from:'بتروح منين؟',to:'رايحة فين؟',detail:'ملاحظة للكابتن'},errand:{from:'هات إيه؟',to:'من فين؟',detail:'توصّله فين؟'}};
const starters={parcel:{from:'فيصل، الجيزة',to:'الدقي، الجيزة',detail:'شنطة صغيرة'},ride:{from:'فيصل، الجيزة',to:'المهندسين',detail:''},errand:{from:'عيش ولبن وفاكهة',to:'سوبر ماركت قريب',detail:'فيصل، الجيزة'}};
const steps=['الكابتن جاي عليك','استلم الحاجة','في الطريق','وصل'];
const S={screen:'home',service:'parcel',distance:4,fields:{...starters.parcel},step:0,stars:0};
let timer=null;
const sv=(d,w=22)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const icons={
 parcel:sv('<path d="M3 8.4 12 4l9 4.4-9 4.4-9-4.4Z"/><path d="M3 8.4V16l9 4.4V12.8"/><path d="M21 8.4V16l-9 4.4"/>'),
 ride:sv('<path d="M6 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M18 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M6 16h5l3-6h3"/><path d="M14 10h-3"/><path d="M9 16l2-4"/>'),
 errand:sv('<path d="M5 9h14l-1.2 10.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 9Z"/><path d="M9 9V6.5a3 3 0 0 1 6 0V9"/>'),
 pin:sv('<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.4"/>',14),
 bike:sv('<path d="M6 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M18 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M6 16h5l3-6h3"/><path d="M14 10h-3"/><path d="M9 16l2-4"/>',40),
 check:sv('<path d="m5 12.5 4.5 4.5L19 7.5"/>',26),
 back:sv('<path d="M10 6l6 6-6 6"/>',16)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const price=()=>{const p=pricing[S.service];return Math.max(p.min,Math.round(p.base+p.perKm*S.distance));};
function map(p){const pts=[[36,118],[150,62],[222,46],[268,30]];const [cx,cy]=pts[Math.min(p,3)];
 return `<svg class="map" viewBox="0 0 300 150" aria-hidden="true"><defs><pattern id="g" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0v24" fill="none" stroke="#eeeae7"/></pattern></defs><rect width="300" height="150" fill="#f7f5f3"/><rect width="300" height="150" fill="url(#g)"/><path d="M36 118C96 118 92 66 150 62S232 50 268 30" fill="none" stroke="#cfd8d4" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round"/><circle cx="36" cy="118" r="5" fill="#251f21"/><circle cx="268" cy="30" r="5" fill="#73a89a"/><circle cx="${cx}" cy="${cy}" r="9" fill="#73a89a" opacity=".18"/><circle cx="${cx}" cy="${cy}" r="4.5" fill="#4c8074"/></svg>`;}
function orderText(){const f=S.fields,l=fieldLabels[S.service];return ['طلب جديد',`الخدمة: ${labels[S.service]}`,`${l.from}: ${f.from}`,`${l.to}: ${f.to}`,`${l.detail}: ${f.detail||'—'}`,`المسافة: ${S.distance} كم`,`السعر التقديري: ${price()} ج`].join('\n');}
function toast(m){const t=document.getElementById('toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1800);}
function view(){
 const f=S.fields,l=fieldLabels[S.service],pr=price();
 if(S.screen==='home')return `<div class="top"><span class="brand"><span class="mark"><svg viewBox="-34 -34 68 68" width="20" height="20"><path d="M0-30L30-15V15L0 30L-30 15V-15Z" fill="#fff"/><path d="M0-30L30-15L0 0L-30-15Z" fill="#FFD2B3"/><path d="M0 0V30" stroke="#FF6A13" stroke-width="5"/></svg></span>دلوقتي</span><span class="tag">نموذج</span></div>
 <p class="where">${icons.pin} موقعك · فيصل، الجيزة</p><p class="h1">محتاج إيه دلوقتي؟</p>
 <div class="tiles">${services.map(s=>`<button class="tile" data-pick="${s.id}"><span class="ico">${icons[s.id]}</span><span class="tile-body"><span class="tile-title">${s.title}</span><span class="tile-sub">${s.sub}</span></span><span class="tile-val">${s.from}</span></button>`).join('')}</div>
 <p class="hint">اختار الخدمة، اكتب التفاصيل، وشوف الطلب بيمشي إزاي.</p>
 <div class="actions"><button class="btn" data-go="about">شارك التطبيق</button></div>
 <p class="foot">نموذج للعرض. مفيش طلبات حقيقية ولا كباتن، والأسعار تقديرية للتوضيح. · v4</p>`;
 if(S.screen==='about')return `<button class="back" data-go="home">${icons.back} رجوع</button><p class="h1">شارك دلوقتي</p><img class="promo" src="promo.png" alt="دلوقتي"><p class="hint">نموذج تجريبي لتطبيق توصيل على موتوسيكل. افتح اللينك من الموبايل وأضفه لشاشتك الرئيسية.</p><div class="actions"><button class="btn primary" data-act="sharelink">شارك اللينك</button><button class="btn" data-act="copylink">انسخ اللينك</button></div>`;
 if(S.screen==='form')return `<button class="back" data-go="home">${icons.back} رجوع</button><p class="h1">${labels[S.service]}</p>
 <div class="fields">${['from','to','detail'].map(k=>`<label class="fld"><span>${l[k]}</span><input data-f="${k}" value="${esc(f[k])}" autocomplete="off"></label>`).join('')}</div>
 <div class="slider"><div class="slider-head"><span>المسافة</span><b id="dist">${S.distance} كم</b></div><input type="range" id="range" min="1" max="15" value="${S.distance}"></div>
 <div class="price"><span><span class="price-label">السعر التقديري</span><span class="price-sub" id="psub">${S.distance} كم · الكابتن بيأكد السعر قبل ما يبدأ</span></span><span class="price-num" id="pnum">${pr} ج</span></div>
 <div class="actions"><button class="btn primary" data-act="search">اطلب كابتن</button></div>`;
 if(S.screen==='search')return `<div class="search"><span class="pulse">${icons.bike}</span><p class="search-title">بندور على كابتن قريب</p><p class="search-sub">ثواني ونجيبلك أقرب واحد لـ${esc(f.from)}</p></div>`;
 if(S.screen==='captain')return `<button class="back" data-go="form">${icons.back} رجوع</button><p class="h1">لقينالك كابتن</p>
 <div class="cap"><span class="ava">م</span><span class="cap-body"><span class="cap-name">كابتن محمود</span><span class="cap-meta">SYM Jet 14 · أ ب ج ١٢٣٤</span></span><span class="cap-eta">3 د</span></div>
 <div class="rows"><div class="row"><span>من</span><b>${esc(f.from)}</b></div><div class="row"><span>إلى</span><b>${esc(f.to)}</b></div><div class="row"><span>المسافة</span><b>${S.distance} كم</b></div><div class="row total"><span>السعر</span><b>${pr} ج</b></div></div>
 <div class="actions"><button class="btn primary" data-act="confirm">أكّد الطلب</button><button class="btn ghost" data-act="search">شوف كابتن تاني</button></div>`;
 if(S.screen==='track')return `<p class="h1">${steps[S.step]}</p>${map(S.step)}
 <div class="eta"><span class="eta-num">${S.step===3?'وصل':Math.max(1,4-S.step)+' دقايق'}</span><span class="eta-label">كابتن محمود · SYM Jet 14</span></div>
 <div class="steps">${steps.map((t,i)=>`<div class="step${i<S.step?' done':''}${i===S.step?' now':''}"><span class="dot"></span><span><span class="step-label">${t}</span>${i===S.step?'<span class="step-note">دلوقتي</span>':''}</span></div>`).join('')}</div>
 <div class="actions"><button class="btn primary" data-act="next">${S.step<3?'الخطوة اللي بعدها':'خلص الطلب'}</button></div>`;
 return `<div class="done"><span class="check">${icons.check}</span><p class="h1">الطلب وصل</p><p class="done-sub">${labels[S.service]} · ${pr} ج</p></div>
 <div class="stars"><span>قيّم كابتن محمود</span><span class="stars-row">${[1,2,3,4,5].map(v=>`<button class="star${v<=S.stars?' on':''}" data-star="${v}" aria-label="${v} نجوم">★</button>`).join('')}</span></div>
 <div class="order"><span class="order-label">ملخص الطلب</span><div class="rows"><div class="row"><span>الخدمة</span><b>${labels[S.service]}</b></div><div class="row"><span>${l.from}</span><b>${esc(f.from)}</b></div><div class="row"><span>${l.to}</span><b>${esc(f.to)}</b></div><div class="row"><span>المسافة</span><b>${S.distance} كم</b></div><div class="row total"><span>السعر التقديري</span><b>${pr} ج</b></div></div>
 <div class="order-actions"><button class="btn" data-act="copy">انسخ الطلب</button><button class="btn" data-act="share">شارك</button></div></div>
 <div class="actions"><button class="btn" data-act="again">اطلب تاني</button></div>`;
}
function go(s){clearTimeout(timer);S.screen=s;render();if(s==='search')timer=setTimeout(()=>go('captain'),2200);}
function render(){document.getElementById('app').innerHTML=view();window.scrollTo(0,0);}
const app=document.getElementById('app');
app.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.pick){S.service=b.dataset.pick;S.fields={...starters[S.service]};go('form');}
 else if(b.dataset.go)go(b.dataset.go);
 else if(b.dataset.star){S.stars=+b.dataset.star;const y=window.scrollY;render();window.scrollTo(0,y);}
 else if(b.dataset.act){const a=b.dataset.act;
  if(a==='search'){S.step=0;go('search');}
  else if(a==='confirm'){S.step=0;go('track');}
  else if(a==='next'){if(S.step<3){S.step++;render();}else go('done');}
  else if(a==='again'){S.stars=0;go('home');}
  else if(a==='copy'){(navigator.clipboard?navigator.clipboard.writeText(orderText()):Promise.reject()).then(()=>toast('اتنسخ'),()=>toast('مقدرتش أنسخ'));}
  else if(a==='sharelink'){const u=location.href.split('#')[0];if(navigator.share)navigator.share({title:'دلوقتي',text:'جرّب تطبيق دلوقتي (نموذج تجريبي)',url:u}).catch(()=>{});else navigator.clipboard.writeText(u).then(()=>toast('اتنسخ'),()=>toast('مقدرتش أنسخ'));}
  else if(a==='copylink'){(navigator.clipboard?navigator.clipboard.writeText(location.href.split('#')[0]):Promise.reject()).then(()=>toast('اتنسخ'),()=>toast('مقدرتش أنسخ'));}
  else if(a==='share'){if(navigator.share)navigator.share({text:orderText()}).catch(()=>{});else toast('المشاركة مش متاحة على جهازك');}}
});
app.addEventListener('input',e=>{
 if(e.target.dataset.f){S.fields[e.target.dataset.f]=e.target.value;}
 else if(e.target.id==='range'){S.distance=+e.target.value;document.getElementById('dist').textContent=S.distance+' كم';document.getElementById('pnum').textContent=price()+' ج';document.getElementById('psub').textContent=S.distance+' كم · الكابتن بيأكد السعر قبل ما يبدأ';}
});
render();
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js?v=4').catch(()=>{}));
