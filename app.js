const services = [
  {id:'parcel',title:'شحنة صغيرة',sub:'ورق، مفاتيح، شنطة',from:'من 20 ج'},
  {id:'ride',title:'مشوار',sub:'توصيلة ليك من مكان لمكان',from:'من 18 ج'},
  {id:'errand',title:'طلب من السوق',sub:'هاتلي حاجة من أي مكان',from:'من 25 ج'}];
const labels={parcel:'شحنة صغيرة',ride:'مشوار',errand:'طلب من السوق'};
const pricing={parcel:{base:15,perKm:6,min:20},ride:{base:12,perKm:5,min:18},errand:{base:20,perKm:6,min:25}};
const fieldLabels={parcel:{from:'بتروح منين؟',to:'رايحة فين؟',detail:'الشحنة إيه؟'},ride:{from:'بتروح منين؟',to:'رايحة فين؟',detail:'ملاحظة للكابتن'},errand:{from:'هات إيه؟',to:'من فين؟',detail:'توصّله فين؟'}};
const starters={parcel:{from:'',to:'',detail:'شنطة صغيرة'},ride:{from:'',to:'',detail:''},errand:{from:'عيش ولبن وفاكهة',to:'',detail:''}};
const steps=['الكابتن جاي عليك','استلم الحاجة','في الطريق','وصل'];
const S={screen:'home',service:'parcel',distance:4,fields:{...starters.parcel},step:0,stars:0,a:{lat:null,lon:null},b:{lat:null,lon:null},km:null,min:null,approx:false,override:false,res:{a:[],b:[]}};
const gk=k=>k==='a'?(S.service==='errand'?'detail':'from'):'to';
const tk=()=>S.service==='errand'?'from':'detail';
const auto=()=>S.km!=null&&!S.override;
const dist=()=>auto()?S.km:S.distance;
const distTxt=()=>{const d=dist();return Number.isInteger(d)?String(d):d.toFixed(1);};
const ev=x=>esc(x)||'—';
const FILES_DEF=[['nid','صورة البطاقة (الرقم القومي)'],['dl','صورة رخصة القيادة'],['ml','صورة رخصة الموتوسيكل'],['mp','صورة الموتوسيكل'],['pp','صورة شخصية'],['cr','صورة الفيش والتشبيه']];
S.reg={name:'',phone:'',dob:'',gname:'',gphone:'',files:{}};
const dig=x=>String(x).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g,'');
const okPhone=x=>/^01[0125]\d{8}$/.test(dig(x));
const ageOf=d=>{if(!d)return null;const b=new Date(d),n=new Date();let a=n.getFullYear()-b.getFullYear();const m=n.getMonth()-b.getMonth();if(m<0||(m===0&&n.getDate()<b.getDate()))a--;return a;};
S.offer=null;S.agreed=null;S.neg=null;
const band=()=>{const e=price();return [Math.round(e*.8),Math.round(e*1.2)];};
const clampB=v=>{const [lo,hi]=band();return Math.min(hi,Math.max(lo,Math.round(v)));};
const off=()=>S.offer==null?price():clampB(S.offer);
const fare=()=>S.agreed!=null?S.agreed:price();
function evalOffer(o,prev){const e=price();const [lo,hi]=band();
 if(prev==null){ if(o>=e*.97)return {offer:o,reply:'accept',counter:o};
  const c=o>=e*.85?clampB((o+e)/2):clampB(e*.92); return c<=o+1?{offer:o,reply:'accept',counter:o}:{offer:o,reply:'counter',counter:c,round:1}; }
 if(o>=prev-1||prev-o<=2)return {offer:o,reply:'accept',counter:o};
 const c=clampB(Math.ceil((o+prev)/2));return c<=o+1?{offer:o,reply:'accept',counter:o}:{offer:o,reply:'counter',counter:c,round:(S.neg&&S.neg.round||1)+1};}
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
const price=()=>{const p=pricing[S.service];return Math.max(p.min,Math.round(p.base+p.perKm*Math.max(1,dist())));};
function map(p){const pts=[[36,118],[150,62],[222,46],[268,30]];const [cx,cy]=pts[Math.min(p,3)];
 return `<svg class="map" viewBox="0 0 300 150" aria-hidden="true"><defs><pattern id="g" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0v24" fill="none" stroke="#eeeae7"/></pattern></defs><rect width="300" height="150" fill="#f7f5f3"/><rect width="300" height="150" fill="url(#g)"/><path d="M36 118C96 118 92 66 150 62S232 50 268 30" fill="none" stroke="#cfd8d4" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round"/><circle cx="36" cy="118" r="5" fill="#251f21"/><circle cx="268" cy="30" r="5" fill="#73a89a"/><circle cx="${cx}" cy="${cy}" r="9" fill="#73a89a" opacity=".18"/><circle cx="${cx}" cy="${cy}" r="4.5" fill="#4c8074"/></svg>`;}
function orderText(){const f=S.fields,l=fieldLabels[S.service];return ['طلب جديد',`الخدمة: ${labels[S.service]}`,`${l.from}: ${f.from}`,`${l.to}: ${f.to}`,`${l.detail}: ${f.detail||'—'}`,`المسافة: ${distTxt()} كم`,`السعر المتفق عليه: ${fare()} ج`].join('\n');}
function toast(m){const t=document.getElementById('toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1800);}
function view(){
 const f=S.fields,l=fieldLabels[S.service],pr=fare();
 if(S.screen==='home')return `<div class="top"><span class="brand"><span class="mark"><svg viewBox="-34 -34 68 68" width="20" height="20"><path d="M0-30L30-15V15L0 30L-30 15V-15Z" fill="#fff"/><path d="M0-30L30-15L0 0L-30-15Z" fill="#FFD2B3"/><path d="M0 0V30" stroke="#FF6A13" stroke-width="5"/></svg></span>دلوقتي</span><span class="tag">نموذج</span></div>
 <p class="where">${icons.pin} هنحدد موقعك لما تطلب</p><p class="h1">محتاج إيه دلوقتي؟</p>
 <div class="tiles">${services.map(s=>`<button class="tile" data-pick="${s.id}"><span class="ico">${icons[s.id]}</span><span class="tile-body"><span class="tile-title">${s.title}</span><span class="tile-sub">${s.sub}</span></span><span class="tile-val">${s.from}</span></button>`).join('')}</div>
 <p class="hint">اختار الخدمة، اكتب التفاصيل، وشوف الطلب بيمشي إزاي.</p>
 <div class="actions"><button class="btn" data-go="about">شارك التطبيق</button><button class="btn" data-go="reg">سجّل ككابتن</button></div>
 <p class="foot">نموذج للعرض. مفيش طلبات حقيقية ولا كباتن، والأسعار تقديرية للتوضيح. · v9</p>`;
 if(S.screen==='reg'){const r=S.reg;return `<button class="back" data-go="home">${icons.back} رجوع</button><p class="h1">سجّل ككابتن</p>
 <div class="demo"><b>نموذج تجريبي</b><span>الصور والبيانات هنا بتفضل على موبايلك بس، ومش بتتبعت ولا بتتخزن في أي مكان. مفيش تسجيل حقيقي.</span></div>
 <div class="fields">
 <label class="fld"><span>الاسم بالكامل</span><input data-r="name" value="${esc(r.name)}" autocomplete="off"></label>
 <label class="fld"><span>رقم الموبايل</span><input data-r="phone" type="tel" inputmode="tel" value="${esc(r.phone)}" placeholder="01xxxxxxxxx" autocomplete="off"></label>
 <label class="fld"><span>تاريخ الميلاد (لازم 21 سنة أو أكتر)</span><input data-r="dob" type="date" value="${esc(r.dob)}"></label></div>
 <p class="gl2">الصور المطلوبة</p><div class="files">${FILES_DEF.map(([k,t])=>`<label class="file"><input type="file" accept="image/*" data-file="${k}"><span class="file-thumb" id="th-${k}">${r.files[k]?`<img src="${r.files[k].url}" alt="">`:'+'}</span><span class="file-t"><b>${t}</b><span id="fn-${k}">${r.files[k]?esc(r.files[k].name):'اضغط واختار صورة'}</span></span></label>`).join('')}</div>
 <p class="gl2">الضامن</p><div class="fields">
 <label class="fld"><span>اسم الضامن</span><input data-r="gname" value="${esc(r.gname)}" autocomplete="off"></label>
 <label class="fld"><span>موبايل الضامن</span><input data-r="gphone" type="tel" inputmode="tel" value="${esc(r.gphone)}" placeholder="01xxxxxxxxx" autocomplete="off"></label></div>
 <p id="rst" class="gst rerr"></p>
 <div class="actions"><button class="btn primary" data-act="reg-submit">ابعت الطلب (تجريبي)</button></div>
 <p class="foot">نموذج للعرض فقط. مفيش حاجة بتتبعت.</p>`;}
 if(S.screen==='regdone')return `<div class="done"><span class="check">${icons.check}</span><p class="h1">وصلنا الطلب (تجريبي)</p><p class="done-sub">ده نموذج للعرض بس، ومفيش حاجة اتبعتت أو اتخزنت.</p></div>
 <div class="order"><span class="order-label">اللي اتملّى على موبايلك</span><div class="rows"><div class="row"><span>الاسم</span><b>${ev(S.reg.name)}</b></div><div class="row"><span>الموبايل</span><b>${ev(S.reg.phone)}</b></div><div class="row"><span>السن</span><b>${ageOf(S.reg.dob)} سنة</b></div><div class="row"><span>الصور</span><b>${Object.keys(S.reg.files).length} من ${FILES_DEF.length}</b></div><div class="row"><span>الضامن</span><b>${ev(S.reg.gname)}</b></div></div></div>
 <div class="actions"><button class="btn primary" data-act="reg-clear">امسح كل حاجة وارجع</button></div>
 `;
 if(S.screen==='about')return `<button class="back" data-go="home">${icons.back} رجوع</button><p class="h1">شارك دلوقتي</p><img class="promo" src="promo.png" alt="دلوقتي"><p class="hint">نموذج تجريبي لتطبيق توصيل على موتوسيكل. افتح اللينك من الموبايل وأضفه لشاشتك الرئيسية.</p><div class="actions"><button class="btn primary" data-act="sharelink">شارك اللينك</button><button class="btn" data-act="copylink">انسخ اللينك</button></div>`;
if(S.screen==='form'){const er=S.service==='errand';return `<button class="back" data-go="home">${icons.back} رجوع</button><p class="h1">${labels[S.service]}</p>
 <div class="fields"><label class="fld"><span>${er?'هات إيه؟':l.detail}</span><input data-f="${tk()}" value="${esc(f[tk()])}" autocomplete="off"></label></div>
 <div class="geo">
 <div class="gf"><span class="gl">${er?'مكانك (التوصيل)':'مكانك'}</span><div class="grow"><input data-g="a" value="${esc(f[gk('a')])}" placeholder="اكتب عنوانك أو استخدم موقعك" autocomplete="off"><button class="mini" data-act="search-a">ابحث</button></div><button class="loc" data-act="locate">${icons.pin} استخدم موقعي</button><button class="lnk" data-act="map-a">أو حدد على الخريطة</button><div id="res-a" class="res"></div></div>
 <div class="gf"><span class="gl">${er?'المحل أو المكان':'الوجهة'}</span><div class="grow"><input data-g="b" value="${esc(f.to)}" placeholder="ابحث عن عنوان أو مكان" autocomplete="off"><button class="mini" data-act="search-b">ابحث</button></div><button class="lnk" data-act="map-b">أو حدد على الخريطة</button><div id="res-b" class="res"></div></div>
 <p id="gst" class="gst"></p>
 <div id="mapbox" class="mapbox" hidden><p id="maphint" class="gst"></p><div id="map" dir="ltr"></div><button class="lnk" data-act="map-close">قفل الخريطة</button></div></div>
 <div class="slider" id="slwrap" ${auto()?'hidden':''}><div class="slider-head"><span>المسافة (بإيدك)</span><b id="dist">${distTxt()} كم</b></div><input type="range" id="range" min="1" max="30" value="${Math.round(dist())}"></div>
 <button class="back" id="ovr" data-act="override" ${auto()?'':'hidden'}>عدّل المسافة بإيدك</button>
 <div class="price"><span><span class="price-label">السعر التقديري</span><span class="price-sub" id="psub">${psub()}</span></span><span class="price-num" id="pnum">${price()} ج</span></div>

 <div class="neg"><div class="neg-h"><b>سعرك</b><span class="neg-sub">عدّل السعر لحد ٢٠٪ زيادة أو نقصان والكابتن يرد عليك</span></div>
 <div class="stp"><button class="stp-b" data-act="dec" aria-label="أقل">−</button><span class="stp-v" id="offv">${off()} ج</span><button class="stp-b" data-act="inc" aria-label="أكتر">+</button></div>
 <input type="range" id="offr" min="${band()[0]}" max="${band()[1]}" value="${off()}"><div class="neg-r"><span id="offlo">${band()[0]} ج</span><span id="offhi">${band()[1]} ج</span></div></div>
 <div class="actions"><button class="btn primary" data-act="search">اطلب كابتن</button></div>
 <p class="foot">موقعك بيفضل على موبايلك ومش بنحفظه. بنبعته بس لخرائط OpenStreetMap المجانية عشان نحسب المسافة. نموذج تجريبي.</p>`;}
  if(S.screen==='search')return `<div class="search"><span class="pulse">${icons.bike}</span><p class="search-title">بندور على كابتن قريب</p><p class="search-sub">ثواني ونجيبلك أقرب واحد لـ${esc(S.fields[gk('a')]||'مكانك')}</p></div>`;
 if(S.screen==='captain'){const n=S.neg||evalOffer(off());const acc=n.reply==='accept';return `<button class="back" data-go="form">${icons.back} رجوع</button><p class="h1">لقينالك كابتن</p>
 <div class="cap"><span class="ava">م</span><span class="cap-body"><span class="cap-name">كابتن محمود</span><span class="cap-meta">SYM Jet 14 · أ ب ج ١٢٣٤</span></span><span class="cap-eta">3 د</span></div>
 <div class="rows"><div class="row"><span>من</span><b>${ev(f.from)}</b></div><div class="row"><span>إلى</span><b>${ev(f.to)}</b></div><div class="row"><span>المسافة</span><b>${distTxt()} كم</b></div><div class="row"><span>السعر التقديري</span><b>${price()} ج</b></div><div class="row"><span>عرضك</span><b>${n.offer} ج</b></div></div>
 <div class="bubble ${acc?'ok':''}"><span class="bubble-who">كابتن محمود</span><span class="bubble-t">${acc?`تمام، موافق على ${n.offer} ج.`:`أقدر أعملها بـ ${n.counter} ج.`}</span></div>
 ${acc?`<div class="row total cap-total"><span>السعر المتفق عليه</span><b>${n.offer} ج</b></div><div class="actions"><button class="btn primary" data-act="agree">أكّد الطلب بـ ${n.offer} ج</button><button class="btn ghost" data-act="search">شوف كابتن تاني</button></div>`
 :`<div class="actions"><button class="btn primary" data-act="agree-counter">وافق على ${n.counter} ج</button></div>
 <div class="neg"><div class="neg-h"><b>أو قدّم عرض تاني</b><span class="neg-sub">في حدود ${band()[0]} إلى ${band()[1]} ج</span></div><div class="stp"><button class="stp-b" data-act="cdec" aria-label="أقل">−</button><span class="stp-v">${S.neg.offer} ج</span><button class="stp-b" data-act="cinc" aria-label="أكتر">+</button></div><button class="btn" data-act="resend">ابعت العرض</button></div>
 <div class="actions"><button class="btn ghost" data-act="search">شوف كابتن تاني</button></div>`}`;}
  if(S.screen==='track')return `<p class="h1">${steps[S.step]}</p>${map(S.step)}
 <div class="eta"><span class="eta-num">${S.step===3?'وصل':Math.max(1,4-S.step)+' دقايق'}</span><span class="eta-label">كابتن محمود · SYM Jet 14</span></div>
 <div class="steps">${steps.map((t,i)=>`<div class="step${i<S.step?' done':''}${i===S.step?' now':''}"><span class="dot"></span><span><span class="step-label">${t}</span>${i===S.step?'<span class="step-note">دلوقتي</span>':''}</span></div>`).join('')}</div>
 <div class="actions"><button class="btn primary" data-act="next">${S.step<3?'الخطوة اللي بعدها':'خلص الطلب'}</button></div>`;
 return `<div class="done"><span class="check">${icons.check}</span><p class="h1">الطلب وصل</p><p class="done-sub">${labels[S.service]} · ${pr} ج</p></div>
 <div class="stars"><span>قيّم كابتن محمود</span><span class="stars-row">${[1,2,3,4,5].map(v=>`<button class="star${v<=S.stars?' on':''}" data-star="${v}" aria-label="${v} نجوم">★</button>`).join('')}</span></div>
 <div class="order"><span class="order-label">ملخص الطلب</span><div class="rows"><div class="row"><span>الخدمة</span><b>${labels[S.service]}</b></div><div class="row"><span>${l.from}</span><b>${ev(f.from)}</b></div><div class="row"><span>${l.to}</span><b>${ev(f.to)}</b></div><div class="row"><span>المسافة</span><b>${distTxt()} كم</b></div><div class="row total"><span>السعر المتفق عليه</span><b>${pr} ج</b></div></div>
 <div class="order-actions"><button class="btn" data-act="copy">انسخ الطلب</button><button class="btn" data-act="share">شارك</button></div></div>
 <div class="actions"><button class="btn" data-act="again">اطلب تاني</button></div>`;
}
function go(s){clearTimeout(timer);S.screen=s;if(s==='captain'&&!S.neg)S.neg=evalOffer(off());if(s==='form'){S.neg=null;S.agreed=null;}render();if(s==='search')timer=setTimeout(()=>go('captain'),2200);}
function render(){document.getElementById('app').innerHTML=view();window.scrollTo(0,0);}

function psub(){return auto()?`${distTxt()} كم${S.min?' · حوالي '+S.min+' دقيقة':''}${S.approx?' · تقريبي':''} · الكابتن بيأكد السعر قبل ما يبدأ`:`${distTxt()} كم · الكابتن بيأكد السعر قبل ما يبدأ`;}
function updPrice(){const q=id=>document.getElementById(id);if(!q('pnum'))return;q('pnum').textContent=price()+' ج';q('psub').textContent=psub();q('dist').textContent=distTxt()+' كم';q('range').value=Math.round(dist());q('slwrap').hidden=auto();if(q('offv')){const [lo,hi]=band(),o=off();q('offv').textContent=o+' ج';const r=q('offr');r.min=lo;r.max=hi;r.value=o;q('offlo').textContent=lo+' ج';q('offhi').textContent=hi+' ج';}q('ovr').hidden=!auto();}
function gst(m){const e=document.getElementById('gst');if(e)e.textContent=m||'';}
function setPlace(k,p){S[k]={lat:p.lat,lon:p.lon};S.fields[gk(k)]=p.label;const i=document.querySelector(`[data-g="${k}"]`);if(i)i.value=p.label;}
const shortName=d=>String(d).split('،').slice(0,3).join('،').split(', ').slice(0,3).join('، ');
async function jget(url,ms=10000){const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(url,{signal:c.signal,headers:{'Accept':'application/json'}});if(!r.ok)throw new Error(r.status);return await r.json();}finally{clearTimeout(t);}}
function hav(a,b){const R=6371,t=x=>x*Math.PI/180,dl=t(b.lat-a.lat),dn=t(b.lon-a.lon);const h=Math.sin(dl/2)**2+Math.cos(t(a.lat))*Math.cos(t(b.lat))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h));}
async function calc(){
 if(S.a.lat==null||S.b.lat==null){S.km=null;updPrice();return;}
 gst('بنحسب المسافة…');S.override=false;
 try{const j=await jget(`https://router.project-osrm.org/route/v1/driving/${S.a.lon},${S.a.lat};${S.b.lon},${S.b.lat}?overview=false`);
  const r=j.routes&&j.routes[0];if(!r)throw new Error('noroute');
  S.km=Math.max(0.1,Math.round(r.distance/100)/10);S.min=Math.max(1,Math.round(r.duration/60));S.approx=false;gst('');
 }catch(e){S.km=Math.max(0.1,Math.round(hav(S.a,S.b)*1.3*10)/10);S.min=null;S.approx=true;gst('مقدرناش نحسب الطريق بالظبط، ده تقدير تقريبي. تقدر تعدّل المسافة بإيدك.');}
 updPrice();}
const STOP=['كشري','كشرى','مطعم','محل','كافيه','كافي','كوفي','صيدلية','صيدليه','سوبر','ماركت','سوبرماركت','مخبز','فرن','عيادة','عياده','مستشفى','مدرسة','بنك','شركة','معرض','مول','فرع','عند','قدام','جنب','بجوار','في','فى','هايبر','مغسلة','كوافير','حلواني','حلوانى','فطاير','بيتزا','شاورما','فول','طعمية','مكتبة'];
const strip=q=>{const t=q.replace(/[،,]/g,' ').split(/\s+/).filter(Boolean);const k=t.filter(w=>!STOP.includes(w));return (k.length?k:t).join(' ');};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function bias(k){const o=S[k==='a'?'b':'a'];const p=S.a.lat!=null?S.a:(o.lat!=null?o:null);return p?{lat:p.lat,lon:p.lon,r:.35}:{lat:30.04,lon:31.2,r:.6};}
async function nom(q,k){const b=bias(k);const u=`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=eg&accept-language=ar&viewbox=${b.lon-b.r},${b.lat+b.r},${b.lon+b.r},${b.lat-b.r}&q=${encodeURIComponent(q)}`;const j=await jget(u);return j.map(x=>({label:shortName(x.display_name),lat:+x.lat,lon:+x.lon}));}
async function pho(q,k){const b=bias(k);const j=await jget(`https://photon.komoot.io/api/?limit=6&lat=${b.lat}&lon=${b.lon}&q=${encodeURIComponent(q)}`);
 return (j.features||[]).filter(f=>!f.properties.countrycode||f.properties.countrycode==='EG').map(f=>{const p=f.properties;return {label:[p.name,p.street,p.district,p.city].filter((x,i,a)=>x&&a.indexOf(x)===i).join('، ')||'مكان على الخريطة',lat:f.geometry.coordinates[1],lon:f.geometry.coordinates[0]};});}
function merge(list,add){add.forEach(r=>{if(r.lat!=null&&!list.some(x=>x.label===r.label||(Math.abs(x.lat-r.lat)<.0004&&Math.abs(x.lon-r.lon)<.0004)))list.push(r);});}
async function doSearch(k){
 const i=document.querySelector(`[data-g="${k}"]`);const q=(i&&i.value||'').trim();const box=document.getElementById('res-'+k);
 if(q.length<2){gst('اكتب اسم الشارع أو المكان الأول.');return;}
 gst('بندور…');box.innerHTML='';
 const st=strip(q),words=st.split(' '),tail=words.slice(-2).join(' ');
 const steps=[()=>pho(q,k),()=>nom(st,k),()=>pho(st,k),()=>nom(st+' الجيزة',k),()=>nom(st+' القاهرة',k),()=>nom(tail,k)];
 const list=[];let fails=0;
 for(let n=0;n<steps.length;n++){
  try{merge(list,await steps[n]());}catch(e){fails++;}
  if(list.length>=3)break;
  if(n<steps.length-1)await sleep(1100);
 }
 const bb=bias(k);list.sort((x,y)=>hav(bb,x)-hav(bb,y));S.res[k]=list.slice(0,6);
 if(!list.length){gst(fails>=steps.length-1?'البحث مش شغال دلوقتي. حدد المكان على الخريطة أو أدخل المسافة بإيدك.':'مالقيناش المكان ده. جرّب اسم الشارع والمنطقة بس، أو حدده على الخريطة.');openMap(k);return;}
 gst('اختار المكان الصح من القايمة، أو حدده على الخريطة.');box.innerHTML=S.res[k].map((r,n)=>`<button class="rs" data-res="${k}:${n}">${esc(r.label)}</button>`).join('');
}
let LMAP=null,LMARK=null,LLOAD=null;
function loadLeaflet(){if(window.L)return Promise.resolve();if(LLOAD)return LLOAD;LLOAD=new Promise((ok,no)=>{const c=document.createElement('link');c.rel='stylesheet';c.href='lib/leaflet.css?v=7';document.head.appendChild(c);const j=document.createElement('script');j.src='lib/leaflet.js?v=7';j.onload=ok;j.onerror=()=>{LLOAD=null;no();};document.head.appendChild(j);});return LLOAD;}
async function openMap(k){
 const w=document.getElementById('mapbox');if(!w)return;w.hidden=false;w.dataset.k=k;document.getElementById('maphint').textContent=(k==='a'?'اضغط على الخريطة عشان تحط دبوس مكانك':'اضغط على الخريطة عشان تحط دبوس الوجهة');
 try{await loadLeaflet();}catch(e){gst('الخريطة مش شغالة دلوقتي. أدخل المسافة بإيدك.');S.override=true;updPrice();w.hidden=true;return;}
 const other=S[k==='a'?'b':'a'];const o=S[k].lat!=null?S[k]:(other.lat!=null?other:{lat:30.04,lon:31.22});
 if(!LMAP||LMAP._container!==document.getElementById('map')){LMAP=L.map('map',{zoomControl:true}).setView([o.lat,o.lon],o.lat===30.04?12:14);L.Icon.Default.imagePath='lib/images/';
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(LMAP);LMARK=null;
  LMAP.on('click',async ev=>{const kk=document.getElementById('mapbox').dataset.k;const {lat,lng}=ev.latlng;if(LMARK)LMARK.setLatLng(ev.latlng);else LMARK=L.marker(ev.latlng).addTo(LMAP);
   let label='نقطة على الخريطة';setPlace(kk,{label,lat,lon:lng});gst('بنحدد العنوان…');calc();
   try{const j=await jget(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&accept-language=ar&lat=${lat}&lon=${lng}`,8000);if(j&&j.display_name){label=shortName(j.display_name);setPlace(kk,{label,lat,lon:lng});}}catch(e){}gst('');});}
 else{LMAP.setView([o.lat,o.lon],o.lat===30.04?12:14);}
 setTimeout(()=>LMAP.invalidateSize(),50);
 if(S[k].lat!=null){if(LMARK)LMARK.setLatLng([S[k].lat,S[k].lon]);else LMARK=L.marker([S[k].lat,S[k].lon]).addTo(LMAP);}else if(LMARK){LMAP.removeLayer(LMARK);LMARK=null;}
}
function locate(){
 if(!navigator.geolocation){gst('جهازك مش بيدعم تحديد الموقع. اكتب العنوان أو أدخل المسافة بإيدك.');return;}
 gst('بنحدد موقعك…');
 navigator.geolocation.getCurrentPosition(async pos=>{
  const lat=pos.coords.latitude,lon=pos.coords.longitude;let label='موقعي الحالي';
  try{const j=await jget(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&accept-language=ar&lat=${lat}&lon=${lon}`,8000);if(j&&j.display_name)label=shortName(j.display_name);}catch(e){}
  setPlace('a',{label,lat,lon});gst('');calc();
 },err=>{gst(err.code===1?'مسمحتش بتحديد الموقع. اكتب عنوانك أو أدخل المسافة بإيدك.':'مقدرناش نحدد موقعك. اكتب عنوانك أو أدخل المسافة بإيدك.');S.override=true;updPrice();},{enableHighAccuracy:true,timeout:12000,maximumAge:60000});}
const app=document.getElementById('app');
app.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.res){const [k,n]=b.dataset.res.split(':');setPlace(k,S.res[k][+n]);S.res[k]=[];document.getElementById('res-'+k).innerHTML='';gst('');calc();}
 else if(b.dataset.pick){S.service=b.dataset.pick;S.fields={...starters[S.service]};S.a={lat:null,lon:null};S.b={lat:null,lon:null};S.km=null;S.min=null;S.override=false;S.distance=4;S.offer=null;S.agreed=null;S.neg=null;S.res={a:[],b:[]};go('form');}
 else if(b.dataset.go)go(b.dataset.go);
 else if(b.dataset.star){S.stars=+b.dataset.star;const y=window.scrollY;render();window.scrollTo(0,y);}
 else if(b.dataset.act){const a=b.dataset.act;
  if(a==='reg-submit'){const r=S.reg,e=[];
   if(r.name.trim().length<3)e.push('اكتب اسمك بالكامل.');
   if(!okPhone(r.phone))e.push('رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 01.');
   const ag=ageOf(r.dob);if(ag==null)e.push('اكتب تاريخ ميلادك.');else if(ag<21)e.push('السن لازم يكون 21 سنة أو أكتر.');
   const miss=FILES_DEF.filter(([k])=>!r.files[k]).map(([,t])=>t);if(miss.length)e.push('لسه ناقص: '+miss.join('، ')+'.');
   if(r.gname.trim().length<3)e.push('اكتب اسم الضامن.');
   if(!okPhone(r.gphone))e.push('موبايل الضامن غلط.');
   if(e.length){document.getElementById('rst').innerHTML=e.map(esc).join('<br>');document.getElementById('rst').scrollIntoView({block:'center'});}
   else go('regdone');}
  else if(a==='reg-clear'){Object.values(S.reg.files).forEach(f=>URL.revokeObjectURL(f.url));S.reg={name:'',phone:'',dob:'',gname:'',gphone:'',files:{}};go('home');}
  else if(a==='search'){S.step=0;S.neg=null;S.agreed=null;go('search');}
  else if(a==='dec'||a==='inc'){S.offer=clampB(off()+(a==='inc'?2:-2));updPrice();}
  else if(a==='agree'){S.agreed=S.neg.offer;S.step=0;go('track');}
  else if(a==='agree-counter'){S.agreed=S.neg.counter;S.step=0;go('track');}
  else if(a==='cdec'||a==='cinc'){S.neg.offer=clampB(S.neg.offer+(a==='cinc'?2:-2));render();}
  else if(a==='resend'){const prev=S.neg.counter;S.neg=evalOffer(S.neg.offer,prev);render();}
  else if(a==='locate')locate();
  else if(a==='search-a')doSearch('a');
  else if(a==='map-a')openMap('a');
  else if(a==='map-b')openMap('b');
  else if(a==='map-close'){document.getElementById('mapbox').hidden=true;}
  else if(a==='search-b')doSearch('b');
  else if(a==='override'){S.override=true;S.distance=Math.max(1,Math.round(S.km||4));updPrice();}
  else if(a==='confirm'){S.step=0;go('track');}
  else if(a==='next'){if(S.step<3){S.step++;render();}else go('done');}
  else if(a==='again'){S.stars=0;go('home');}
  else if(a==='copy'){(navigator.clipboard?navigator.clipboard.writeText(orderText()):Promise.reject()).then(()=>toast('اتنسخ'),()=>toast('مقدرتش أنسخ'));}
  else if(a==='sharelink'){const u=location.href.split('#')[0];if(navigator.share)navigator.share({title:'دلوقتي',text:'جرّب تطبيق دلوقتي (نموذج تجريبي)',url:u}).catch(()=>{});else navigator.clipboard.writeText(u).then(()=>toast('اتنسخ'),()=>toast('مقدرتش أنسخ'));}
  else if(a==='copylink'){(navigator.clipboard?navigator.clipboard.writeText(location.href.split('#')[0]):Promise.reject()).then(()=>toast('اتنسخ'),()=>toast('مقدرتش أنسخ'));}
  else if(a==='share'){if(navigator.share)navigator.share({text:orderText()}).catch(()=>{});else toast('المشاركة مش متاحة على جهازك');}}
});
app.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.file;if(!k)return;const f=e.target.files&&e.target.files[0];if(!f)return;
 if(S.reg.files[k])URL.revokeObjectURL(S.reg.files[k].url);const url=URL.createObjectURL(f);S.reg.files[k]={name:f.name,url};
 document.getElementById('th-'+k).innerHTML=`<img src="${url}" alt="">`;document.getElementById('fn-'+k).textContent=f.name;});
app.addEventListener('input',e=>{
 if(e.target.dataset&&e.target.dataset.r){S.reg[e.target.dataset.r]=e.target.value;return;}
 if(e.target.dataset.f){S.fields[e.target.dataset.f]=e.target.value;}
 else if(e.target.dataset.g){const k=e.target.dataset.g;S[k]={lat:null,lon:null};S.fields[gk(k)]=e.target.value;S.km=null;S.min=null;S.override=false;updPrice();}
 else if(e.target.id==='offr'){S.offer=clampB(+e.target.value);updPrice();}
 else if(e.target.id==='range'){S.distance=+e.target.value;S.override=true;updPrice();}
});
app.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.g){e.preventDefault();doSearch(e.target.dataset.g);}});
render();
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js?v=9').catch(()=>{}));
