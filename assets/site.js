/* ===== EDIT THESE ===== */
const CONFIG = {
  price: null,            // e.g. 349  -> shows ₱349
  oldPrice: null,         // e.g. 499  -> strikethrough
  launchDate: "2026-12-12T00:00:00+08:00",
  messenger: "https://m.me/61595783015125",
  facebook: "https://www.facebook.com/profile.php?id=61595783015125",
  // ---- fill these in before launch (leave "" to disable) ----
  metaPixelId: "",        // e.g. "123456789012345"
  gaId: "",               // e.g. "G-XXXXXXXXXX"
  supabaseUrl: "https://xrgtiwznudtrruldvwmi.supabase.co",
  supabaseKey: "sb_publishable_vwupQwstjvfahkKLqb3uOw_6Rp_O_-u" // publishable key (safe for browser)
};
// ---- analytics loaders (only run when IDs are set) ----
function track(ev,params){try{window.fbq&&fbq('track',ev,params);window.gtag&&gtag('event',ev,params)}catch(e){}}
if(CONFIG.metaPixelId){!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',CONFIG.metaPixelId);fbq('track','PageView')}
if(CONFIG.gaId){const g=document.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id='+CONFIG.gaId;document.head.appendChild(g);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',CONFIG.gaId)}
/* ====================== */
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
$('#yr')&&($('#yr').textContent=new Date().getFullYear());
const peso=n=>'₱'+Number(n).toLocaleString('en-PH',{minimumFractionDigits:0,maximumFractionDigits:2});
function applyPrice(){window.renderBundles&&renderBundles();if(!CONFIG.price||!$('#price'))return;$('#price').textContent=peso(CONFIG.price);
  const t=$('#priceTag');if(CONFIG.oldPrice&&CONFIG.oldPrice>CONFIG.price){$('#priceOld').textContent=peso(CONFIG.oldPrice);t.textContent='Save '+peso(CONFIG.oldPrice-CONFIG.price);t.classList.remove('blue');t.style.display=''}
  else t.style.display='none'}
applyPrice();
// Supabase REST helper (publishable key only)
const SB=(path,opt={})=>fetch(CONFIG.supabaseUrl+'/rest/v1/'+path,{...opt,headers:{apikey:CONFIG.supabaseKey,'Content-Type':'application/json',...(opt.headers||{})}});
// live settings: price + launch date editable in Supabase (table lulumi_settings)
if(CONFIG.supabaseUrl&&CONFIG.supabaseKey){SB('lulumi_settings?id=eq.1&select=price,old_price,launch_date').then(r=>r.ok?r.json():[]).then(([row])=>{if(!row)return;
  if(row.price){CONFIG.price=+row.price;CONFIG.oldPrice=row.old_price?+row.old_price:null;applyPrice();typeof updOrder==='function'&&updOrder()}
  if(row.launch_date){CONFIG.launchDate=row.launch_date;window.setLaunch&&setLaunch(row.launch_date)}}).catch(()=>{})}
$$('.js-msg').forEach(a=>{a.href=CONFIG.messenger;a.target='_blank';a.rel='noopener'});

// header shadow + mobile bar
const hdr=$('header'), mbar=$('#mbar');
let sTick=false,lastS=-1,lastM=-1;addEventListener('scroll',()=>{if(sTick)return;sTick=true;requestAnimationFrame(()=>{const a=scrollY>10,b=scrollY>700;if(a!==lastS){hdr.classList.toggle('scrolled',a);lastS=a}if(b!==lastM){mbar.classList.toggle('show',b);lastM=b}sTick=false})},{passive:true});
// rotating announcement
(()=>{const ps=[...document.querySelectorAll('.ann-rot p')];let i=0;setInterval(()=>{if(document.hidden)return;ps[i].classList.remove('on');i=(i+1)%ps.length;ps[i].classList.add('on')},4200)})();
// scroll-spy for nav underline

// pause CSS loops when offscreen
const pio=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('paused',!e.isIntersecting)));
document.querySelectorAll('.marquee,#benefits,.hero,.mission,.how2,.bn-prod').forEach(el=>pio.observe(el));

// drawer
const drawer=$('#drawer');
$('#menuBtn').onclick=()=>drawer.classList.add('open');
drawer.onclick=e=>{if(e.target===drawer||e.target.tagName==='A')drawer.classList.remove('open')};

// reveal
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.reveal').forEach(el=>io.observe(el));

// gallery
const main=$('#mainImg');
main&&$$('#thumbs button').forEach(b=>b.onclick=()=>{
  $$('#thumbs button').forEach(x=>x.classList.remove('on'));b.classList.add('on');
  main.style.opacity=0;
  $('#viewTag')&&($('#viewTag').textContent=b.dataset.name+' view');
  setTimeout(()=>{main.src=b.dataset.src;main.classList.toggle('full',b.hasAttribute('data-full'));main.style.opacity=1},200);
});

// qty + bag
let qty=1,bag=0;
const toast=(m)=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),2600)};
if($('#plus')){$('#plus').onclick=()=>{qty=Math.min(qty+1,20);$('#qty').textContent=qty};
$('#minus').onclick=()=>{qty=Math.max(qty-1,1);$('#qty').textContent=qty}}

// faq
$$('#accs .acc button').forEach(b=>b.onclick=()=>{const a=b.parentElement,o=a.classList.contains('open');$$('#accs .acc').forEach(x=>x.classList.remove('open'));if(!o)a.classList.add('open')});

// countdown
let end=new Date(CONFIG.launchDate).getTime();
window.setLaunch=d=>{end=new Date(d).getTime();tick()};
const pad=n=>String(n).padStart(2,'0');
function tick(){if(!$('#cd-d'))return;let d=Math.max(0,end-Date.now());const D=Math.floor(d/864e5);d%=864e5;const H=Math.floor(d/36e5);d%=36e5;const M=Math.floor(d/6e4);const S=Math.floor(d%6e4/1e3);
  $('#cd-d').textContent=pad(D);$('#cd-h').textContent=pad(H);$('#cd-m').textContent=pad(M);$('#cd-s').textContent=pad(S)}
tick();setInterval(tick,1000);

// newsletter
$('#newsForm')&&($('#newsForm').onsubmit=e=>{e.preventDefault();const f=e.target,inp=f.querySelector('input'),m=$('#formMsg'),v=inp.value.trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){m.className='form-msg err';m.textContent='Please enter a valid email address.';inp.focus();return}
  const ok=()=>{f.classList.add('done');m.className='form-msg ok';m.textContent="You're on the list! We'll email you at launch.";f.reset();track('Lead',{content_name:'Lulumi waitlist'})};
  if(!CONFIG.supabaseUrl||!CONFIG.supabaseKey){ok();return} // not connected yet
  const btn=f.querySelector('button');btn.disabled=true;m.className='form-msg';m.textContent='Saving…';
  SB('lulumi_waitlist',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({email:v.toLowerCase(),source:location.hostname||'local'})})
   .then(r=>{if(r.ok||r.status===409)ok();else throw 0})
   .catch(()=>{m.className='form-msg err';m.textContent='Something went wrong. Please try again or message us on Facebook.'})
   .finally(()=>btn.disabled=false)});

// ===== modals =====
let lastFocus=null;
function openModal(id){const m=document.getElementById('m-'+id);if(!m)return;lastFocus=document.activeElement;m.hidden=false;document.body.classList.add('lock');requestAnimationFrame(()=>m.classList.add('open'));m.querySelector('[data-close]').focus()}
function closeModal(m){m.classList.remove('open');document.body.classList.remove('lock');setTimeout(()=>{m.hidden=true;lastFocus&&lastFocus.focus()},250)}
document.querySelectorAll('.modal').forEach(m=>{m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-close]'))closeModal(m)})});
addEventListener('keydown',e=>{if(e.key==='Escape'){const m=document.querySelector('.modal.open');m&&closeModal(m)}});
document.querySelectorAll('[data-modal]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openModal(a.dataset.modal)}));

// ===== order flow (Messenger) =====
let moQ=1;
function updOrder(){$('#moQty').textContent=moQ;
  if(CONFIG.price)$('#moPrice').textContent=peso(CONFIG.price*moQ);
  const msg=`Hi Lulumi! I'd like to pre-order ${moQ} × Lulumi Strawberry Personal Care Gel (80 mL). Please confirm the total and delivery details. Thank you!`;
  $('#moSend').href=CONFIG.messenger+'?text='+encodeURIComponent(msg)}
$('#moPlus').onclick=()=>{moQ=Math.min(moQ+1,20);updOrder()};
$('#moMinus').onclick=()=>{moQ=Math.max(moQ-1,1);updOrder()};
document.querySelectorAll('[data-order]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();moQ=(b.id==='addBtn')?qty:1;updOrder();openModal('order');track('InitiateCheckout',{content_name:'Lulumi Strawberry'})}));
$('#moSend').addEventListener('click',()=>{track('Contact',{content_name:'Lulumi Strawberry',num_items:moQ});if(CONFIG.supabaseUrl)SB('lulumi_order_requests',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({quantity:moQ,source:location.hostname||'local'})}).catch(()=>{});setTimeout(()=>closeModal($('#m-order')),300)});

(()=>{const t=document.querySelectorAll('#thumbs button[data-src]');if(!t.length)return;const go=()=>t.forEach(b=>{const i=new Image();i.decoding='async';i.src=b.dataset.src});window.requestIdleCallback?requestIdleCallback(go,{timeout:1500}):setTimeout(go,800)})();

// ===== PDP bundles =====
(()=>{const box=document.getElementById('bundles');if(!box)return;
 function render(){box.querySelectorAll('.bnd-p').forEach(p=>{const n=+p.dataset.n;
   if(CONFIG.price){p.querySelector('b').textContent=peso(CONFIG.price*n);p.querySelector('small').textContent=n>1?peso(CONFIG.price)+' / tube':'Launch price'}})}
 window.renderBundles=render;render();
 box.addEventListener('change',e=>{if(e.target.name==='bundle'){qty=+e.target.value}});
})();

// scroll progress + back to top
(()=>{const bar=document.getElementById('scrollProg'),top=document.getElementById('toTop');if(!bar)return;let t=false,shown=false;
function upd(){const h=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?scrollY/h:0)+')';const s=scrollY>600;if(s!==shown){top.classList.toggle('show',s);shown=s}t=false}
addEventListener('scroll',()=>{if(!t){t=true;requestAnimationFrame(upd)}},{passive:true});upd();
top.onclick=()=>scrollTo({top:0,behavior:'smooth'})})();
// smooth in-page jump links with header offset
document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach(a=>a.addEventListener('click',e=>{const el=document.querySelector(a.getAttribute('href'));if(!el||a.hasAttribute('data-modal'))return;e.preventDefault();scrollTo({top:el.getBoundingClientRect().top+scrollY-84,behavior:'smooth'})}));
