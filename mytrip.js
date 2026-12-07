/* Deima Travels website: "My trip" — the Deima Traveller account inside the website app.
   Signs in to Deima One (Supabase Auth) and reads the traveller's own trip with the same
   my_trip() function the Traveller app uses: only their trip, never other guests or our costs. */
(()=>{
const API='https://zxtidkmxwozhhqvzfcrc.supabase.co',KEY='sb_publishable_SQND0yfkHnVU2PoYxK5ezA_n8GzQaso';
const TRAV='https://deimagroup.pages.dev/traveller',SK='deimaTravSes';
const $=(s,r=document)=>r.querySelector(s);
const t=s=>window.DeimaLang?DeimaLang.t(s):s;
const H=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let SES=null,DATA=null,ERR='',TAB='today',busy=false;
try{SES=JSON.parse(localStorage.getItem(SK)||'null')}catch(e){}
const save=s=>{SES=s;try{s?localStorage.setItem(SK,JSON.stringify(s)):localStorage.removeItem(SK)}catch(e){}};

/* ---------- Deima One calls ---------- */
async function call(path,{body,auth=false}={}){
  const h={'Content-Type':'application/json',apikey:KEY,Authorization:'Bearer '+(auth&&SES?SES.access_token:KEY)};
  let r;try{r=await fetch(API+path,{method:'POST',headers:h,body:JSON.stringify(body||{})})}catch(e){throw new Error(t('No internet connection. Please try again.'))}
  const j=await r.json().catch(()=>null);
  if(!r.ok){const m=(j&&(j.msg||j.message||j.error_description||j.error))||'';const e=new Error(/invalid login/i.test(m)?t('That e-mail and password don’t match.'):/not confirmed/i.test(m)?t('Please confirm your e-mail first, then sign in.'):m||t('Something went wrong. Please try again.'));e.status=r.status;throw e}
  return j;
}
const keep=x=>save({access_token:x.access_token,refresh_token:x.refresh_token,expires_at:x.expires_at||Math.floor(Date.now()/1000)+(+x.expires_in||3600)});
async function fresh(){
  if(!SES)return;
  if((SES.expires_at||0)*1000-Date.now()>90000)return;
  try{keep(await call('/auth/v1/token?grant_type=refresh_token',{body:{refresh_token:SES.refresh_token}}))}
  catch(e){if(e.status===400||e.status===401){save(null);DATA=null}throw e}
}
async function load(){
  if(!SES)return;busy=true;ERR='';render();
  try{await fresh();DATA=await call('/rest/v1/rpc/my_trip',{auth:true})}
  catch(e){DATA=null;ERR=e.message;if(/travellers/i.test(ERR)){ERR=t('This account is not a Deima Traveller account. Staff use Deima One.');signOut(true)}}
  busy=false;render();badge();
}
async function signIn(em,pw){keep(await call('/auth/v1/token?grant_type=password',{body:{email:em,password:pw}}));await load()}
function signOut(quiet){const s=SES;save(null);DATA=null;if(!quiet)ERR='';if(s)fetch(API+'/auth/v1/logout',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+s.access_token}}).catch(()=>{});render();badge()}

/* ---------- dates ---------- */
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Colombo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const addD=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const dayNo=(a,b)=>Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5);
const fmt=d=>{if(!d)return '';try{return new Date(d+'T12:00:00').toLocaleDateString(document.documentElement.lang||'en',{weekday:'short',day:'numeric',month:'short'})}catch(e){return d}};
const map=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
const wa=p=>{let d=String(p||'').replace(/\D/g,'');if(d.startsWith('0'))d='94'+d.slice(1);return d?'https://wa.me/'+d:''};

/* ---------- pieces ---------- */
const person=(name,phone,role)=>`<div class="mtRow"><span class="mtAv">${H((name||'?').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase())}</span><span class="mtGrow"><b>${H(name||'')}</b><small>${H(t(role))}${phone?'':' · '+H(t('phone not added yet'))}</small></span>${phone?`<a class="mtBtn" href="tel:${H(phone)}" aria-label="${H(t('Call'))}"><svg><use href="#i-phone"/></svg></a><a class="mtBtn wa" href="${wa(phone)}" target="_blank" rel="noopener" aria-label="WhatsApp"><svg><use href="#i-wa"/></svg></a>`:''}</div>`;
const card=(title,body,ic)=>`<section class="mtCard">${title?`<h4>${ic?`<svg><use href="#${ic}"/></svg>`:''}${H(t(title))}</h4>`:''}${body}</section>`;
const kv=(k,v)=>v?`<div class="mtKv"><span>${H(t(k))}</span><b>${H(v)}</b></div>`:'';
const roleOf=m=>m.type==='guide'?'Guide':m.type==='driver-guide'?'Chauffeur guide':'Driver';

function viewTour(D){
  const td=today(),n=dayNo(D.arr,td),on=td>=D.arr&&td<=D.dep,day=(D.days||[])[n];
  const tonight=(D.hotels||[]).find(h=>h.in<=td&&h.out>td),next=(D.transfers||[]).find(x=>x.date>=td&&x.status!=='Done');
  const team=(D.team||[]).filter(m=>m.type!=='vehicle');
  const hero=`<div class="mtHero"><span class="mtRef">${H(D.ref)}</span><b>${on&&day?H(t('Day'))+' '+(n+1)+' · '+H(day.city||''):H(D.title)}</b><p>${on&&day?H(day.plan||''):td<D.arr?H(t('Your trip starts'))+' '+fmt(D.arr)+' · <strong>'+dayNo(td,D.arr)+'</strong> '+H(t('days to go')):H(t('Thank you for travelling with us!'))}</p></div>`;
  if(TAB==='today')return hero+
    (tonight?card('Tonight',`<p><b>${H(tonight.hotel)}</b>, ${H(tonight.city||'')}</p><small>${H(tonight.meal||'')}${tonight.conf?' · '+H(t('booking'))+' '+H(tonight.conf):''}</small><a class="mtLink" href="${map(tonight.hotel+' '+(tonight.city||''))}" target="_blank" rel="noopener">${H(t('Open in Maps'))} →</a>`,'i-bed'):'')+
    (next?card('Next pickup',`<p><b>${fmt(next.date)} ${H(next.time||'')}</b> · ${H(next.type||'')}</p><small>${H(next.from||'')} → ${H(next.to||'')}${next.driver?' · '+H(t('Driver'))+': '+H(next.driver):''}${next.vehicle?' · '+H(next.vehicle):''}</small>`,'i-car'):'')+
    card('Your team',(team.map(m=>person(m.name,m.phone,roleOf(m))).join('')+(D.incharge?person(D.incharge.name,D.incharge.phone,'Deima staff in charge'):''))||`<p class="mtMuted">${H(t('Your team will be added soon.'))}</p>`,'i-two');
  if(TAB==='plan')return `<div class="mtSub">${fmt(D.arr)} → ${fmt(D.dep)}${D.arrFlight?' · '+H(t('arriving'))+' '+H(D.arrFlight):''}${D.depFlight?' · '+H(t('leaving'))+' '+H(D.depFlight):''}</div>`+
    ((D.days||[]).map((d,i)=>{const dt=addD(D.arr,i);return `<div class="mtDay${dt===td?' now':''}"><i>${i+1}</i><div><b>${H(t('Day'))} ${i+1} · ${fmt(dt)} · ${H(d.city||'')}</b><p>${H(d.plan||'')}</p><small>${[d.hotel?t('Overnight')+': '+d.hotel:'',d.meals?t('Meals')+': '+d.meals:''].filter(Boolean).map(H).join(' · ')}</small></div></div>`}).join('')||`<p class="mtMuted">${H(t('Your planner is still finishing the day-by-day plan.'))}</p>`);
  if(TAB==='stay')return card('Hotels',(D.hotels||[]).map(h=>`<div class="mtRow"><span class="mtGrow"><b>${H(h.hotel)}</b><small>${H(h.city||'')} · ${fmt(h.in)} → ${fmt(h.out)}${h.room?' · '+H(h.room):''}${h.meal?' · '+H(h.meal):''}${h.conf?' · '+H(t('booking'))+' '+H(h.conf):''}</small></span><a class="mtBtn" href="${map(h.hotel+' '+(h.city||''))}" target="_blank" rel="noopener" aria-label="${H(t('Open in Maps'))}"><svg><use href="#i-pin"/></svg></a></div>`).join('')||`<p class="mtMuted">${H(t('None yet.'))}</p>`,'i-bed')+
    card('Pickups and transfers',(D.transfers||[]).map(x=>`<div class="mtRow"><span class="mtGrow"><b>${fmt(x.date)} ${H(x.time||'')} · ${H(x.type||'')}</b><small>${H(x.from||'')} → ${H(x.to||'')}${x.flight?' · '+H(x.flight):''}</small></span><span class="mtChip">${H(t(x.status||'Planned'))}</span></div>`).join('')||`<p class="mtMuted">${H(t('None yet.'))}</p>`,'i-car');
  return help(D);
}
function viewGroup(D){
  const td=today(),me=D.me||{},paid=+me.paid||0,due=Math.max(0,(+D.price||0)-paid);
  const chk=[['Passport number given',!!me.passport],['Passport valid 6 months after return',!!(me.pexp&&D.ret&&me.pexp>=addD(D.ret,183))],['Visa approved',me.visa==='Approved'],['Travel insurance',!!me.ins],['Fully paid',due<=0]];
  const hero=`<div class="mtHero"><span class="mtRef">${H(D.ref)}</span><b>${H(D.title)}</b><p>${H(D.dest||'')} · ${fmt(D.dep)} → ${fmt(D.ret)}${D.dep>td?' · <strong>'+dayNo(td,D.dep)+'</strong> '+H(t('days to go')):''}</p></div>`;
  if(TAB==='today'||TAB==='stay')return hero+card('Your checklist',chk.map(c=>`<div class="mtRow"><span class="mtDot ${c[1]?'ok':'warn'}"></span><span class="mtGrow">${H(t(c[0]))}</span><span class="mtChip ${c[1]?'ok':'warn'}">${H(t(c[1]?'Done':'Needed'))}</span></div>`).join('')+(due>0?`<p class="mtDue">${H(t('Still to pay'))}: <b>LKR ${due.toLocaleString('en-US')}</b></p>`:''),'i-check')+
    (D.incharge?card('Your contact at Deima',person(D.incharge.name,D.incharge.phone,'Staff in charge'),'i-two'):'');
  if(TAB==='plan')return card('',kv('Type',D.type)+kv('Flights',D.airline||'—')+kv('Group leader',D.leader||'—'))+(D.incl?card('Included',`<p class="mtPre">${H(D.incl)}</p>`,'i-check'):'');
  return help(D);
}
function help(D){
  const o=(D&&D.office)||{};
  return card('Deima Travels office',person('Deima Travels',o.phone||'070 788 8020','Office')+`<p class="mtMuted">${H(t('Office hours Mon–Fri 8:30–5:00, Sat 8:30–1:00. Outside these hours call your staff in charge.'))}</p>`,'i-office')+
    card('Emergency in Sri Lanka',[['Police emergency','119'],['Ambulance (Suwa Seriya)','1990'],['Tourist hotline','1912']].map(x=>`<div class="mtRow"><span class="mtGrow">${H(t(x[0]))}</span><a class="mtBtn txt" href="tel:${x[1]}">${x[1]}</a></div>`).join(''),'i-shield')+
    card('More in the Traveller app',`<p class="mtMuted">${H(t('Live driver location, trip feedback and notifications are in the Deima Traveller app.'))}</p><a class="mtLink" href="${TRAV}" target="_blank" rel="noopener">${H(t('Open Deima Traveller'))} →</a>`,'i-pass');
}

/* ---------- panel ---------- */
let el;
function build(){
  el=document.createElement('div');el.className='mtOv';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','My trip');
  el.innerHTML='<div class="mtBox"><header class="mtTop"><span class="mtTitle"><svg><use href="#i-pass"/></svg><b>My trip</b><small>Deima Traveller</small></span><button type="button" class="mtX" aria-label="Close">✕</button></header><nav class="mtTabs" hidden></nav><div class="mtBody"></div></div>';
  document.body.appendChild(el);
  el.addEventListener('click',e=>{
    if(e.target===el||e.target.closest('.mtX'))return close();
    const tb=e.target.closest('[data-mt-tab]');if(tb){TAB=tb.dataset.mtTab;render();el.querySelector('.mtBody').scrollTop=0;return}
    if(e.target.closest('[data-mt-out]'))return signOut();
    if(e.target.closest('[data-mt-reload]'))return load();
  });
  document.addEventListener('keydown',e=>{if(!el.hidden&&e.key==='Escape')close()});
}
const TABS=[['today','Today','i-sun'],['plan','Itinerary','i-map'],['stay','Hotels & pickups','i-bed'],['help','Help','i-phone']];
function render(){
  if(!el)return;const body=el.querySelector('.mtBody'),nav=el.querySelector('.mtTabs');
  if(!SES){nav.hidden=true;body.innerHTML=`<div class="mtSign"><h3>${H(t('Sign in to see your trip'))}</h3><p class="mtMuted">${H(t('Use the e-mail and password of your Deima Traveller account.'))}</p>
    <form class="mtForm" novalidate><label><span>${H(t('E-mail'))}</span><input type="email" name="em" autocomplete="email" required></label><label><span>${H(t('Password'))}</span><input type="password" name="pw" autocomplete="current-password" required></label>
    <p class="mtErr" role="alert">${H(ERR)}</p><button class="btn acc" type="submit">${H(t('Sign in'))}</button></form>
    <div class="mtAlt"><a href="${TRAV}?activate=1" target="_blank" rel="noopener">${H(t('First time? Activate with your code'))} →</a><a href="${TRAV}" target="_blank" rel="noopener">${H(t('Forgot password?'))}</a></div>
    <p class="mtFine">${H(t('Your activation code arrives by e-mail from Deima Travels after you book.'))}</p></div>`;
    const f=body.querySelector('form');f.onsubmit=async e=>{e.preventDefault();const em=f.em.value.trim().toLowerCase(),pw=f.pw.value;const er=f.querySelector('.mtErr'),b=f.querySelector('button');
      if(!em||!pw){er.textContent=t('Enter your e-mail and password.');return}
      b.disabled=true;b.textContent=t('Signing in…');er.textContent='';try{ERR='';await signIn(em,pw)}catch(x){er.textContent=x.message;b.disabled=false;b.textContent=t('Sign in');f.pw.select()}};
    return}
  nav.hidden=!DATA;nav.innerHTML=TABS.map(([k,l,ic])=>`<button type="button" data-mt-tab="${k}" aria-pressed="${TAB===k}"><svg><use href="#${ic}"/></svg><span>${H(t(l))}</span></button>`).join('');
  if(busy&&!DATA){body.innerHTML=`<p class="mtMuted mtCenter">${H(t('Loading your trip…'))}</p>`;return}
  if(!DATA){body.innerHTML=`<div class="mtSign"><p class="mtErr">${H(ERR||t('Your trip could not be loaded.'))}</p><button class="btn acc" type="button" data-mt-reload>${H(t('Try again'))}</button><button class="btn line" type="button" data-mt-out>${H(t('Sign out'))}</button></div>`;return}
  body.innerHTML=(DATA.kind==='group'?viewGroup(DATA):viewTour(DATA))+`<div class="mtFoot"><button type="button" class="mtLinkBtn" data-mt-reload>${H(t('Refresh'))}</button><button type="button" class="mtLinkBtn" data-mt-out>${H(t('Sign out'))}</button></div>`;
}
function open(){if(!el)build();el.hidden=false;document.documentElement.classList.add('mtOpen');render();if(SES&&(!DATA||Date.now()-(open.at||0)>60000)){open.at=Date.now();load()}setTimeout(()=>{const i=el.querySelector('input');(i||el.querySelector('.mtX')).focus({preventScroll:true})},60)}
function close(){el.hidden=true;document.documentElement.classList.remove('mtOpen')}
function badge(){
  const D=DATA,td=today();let txt='';
  if(D){const start=D.kind==='group'?D.dep:D.arr,end=D.kind==='group'?D.ret:D.dep;if(start&&td<start)txt=dayNo(td,start)+t('d');else if(start&&end&&td<=end)txt=t('Now')}
  document.querySelectorAll('[data-trav-open]').forEach(b=>{let s=b.querySelector('.mtBadge');if(!txt){if(s)s.remove();return}if(!s){s=document.createElement('i');s.className='mtBadge';b.appendChild(s)}s.textContent=txt});
}
/* every "My trip" button on the site opens the panel; activation links still go to the Traveller app */
document.addEventListener('click',e=>{const a=e.target.closest('[data-trav-open]');if(!a)return;e.preventDefault();open()});
window.DeimaMyTrip={open,close,signedIn:()=>!!SES};
if(location.hash==='#mytrip-open')setTimeout(open,600);
if(SES)load();
})();
