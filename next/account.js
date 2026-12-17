/* Deima Travels: free visitor accounts (anyone can join). Saved trips, price and offer alerts, "Picked for you",
   profile, download and delete. Kept apart from Deima One: website data lives in web_members etc. (migration 55),
   reached only through web_* functions. Seeing a booked trip still needs the code from the company (My trip). */
(()=>{'use strict';
const API='https://zxtidkmxwozhhqvzfcrc.supabase.co',KEY='sb_publishable_SQND0yfkHnVU2PoYxK5ezA_n8GzQaso',SK='deimaAccSes';
const t=s=>window.DeimaLang?DeimaLang.t(s):s;
const H=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let SES=null,ME=null,VIEW='join',ERR='',OK='',busy=false,pan=null,lastFocus=null;
try{SES=JSON.parse(localStorage.getItem(SK)||'null')}catch(e){}
const save=s=>{SES=s;try{s?localStorage.setItem(SK,JSON.stringify(s)):localStorage.removeItem(SK)}catch(e){}};
const keep=x=>save({access_token:x.access_token,refresh_token:x.refresh_token,expires_at:x.expires_at||Math.floor(Date.now()/1000)+(+x.expires_in||3600)});
async function call(path,body,auth){const h={'Content-Type':'application/json',apikey:KEY,Authorization:'Bearer '+(auth&&SES?SES.access_token:KEY)};
 let r;try{r=await fetch(API+path,{method:'POST',headers:h,body:JSON.stringify(body||{})})}catch(e){throw new Error('No internet connection. Please try again.')}
 const j=await r.json().catch(()=>null);
 if(!r.ok){const m=(j&&(j.msg||j.message||j.error_description||j.error))||'';const e=new Error(/invalid login/i.test(m)?'That e-mail and password don’t match.':/already (registered|exists|been registered)/i.test(m)?'That e-mail already has an account. Sign in instead.':/password/i.test(m)&&/weak|short|least/i.test(m)?'Use at least 10 characters with letters and numbers.':m||'Something went wrong. Please try again.');e.status=r.status;throw e}
 return j}
async function fresh(){if(!SES)return;if((SES.expires_at||0)*1000-Date.now()>90000)return;
 try{keep(await call('/auth/v1/token?grant_type=refresh_token',{refresh_token:SES.refresh_token}))}catch(e){if(e.status===400||e.status===401){save(null);ME=null}throw e}}
async function rpc(fn,body){await fresh();if(!SES)throw new Error('Please sign in again.');return call('/rest/v1/rpc/'+fn,body,true)}
const member=()=>!!(ME&&ME.member);
const pwWeak=p=>{p=String(p||'');if(p.length<10)return 'Use at least 10 characters for the password.';if(!/[A-Za-z]/.test(p)||!/\d/.test(p))return 'Use letters and numbers in the password.';return ''};

/* ---------- local saves and watches (packages.js) <-> account ---------- */
const getL=k=>{try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return []}};
const setL=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
async function sync(first){if(!member())return;
 const svd=new Set((ME.saves||[]).filter(s=>s.kind==='pkg').map(s=>s.item)),loc=getL('deimaSaved');
 for(const id of loc)if(!svd.has(id)){try{ME=await rpc('web_save',{p_kind:'pkg',p_item:id,p_on:true})}catch(e){}}
 const wat=new Set((ME.alerts||[]).filter(a=>a.kind==='price').map(a=>a.item));
 for(const w of getL('deimaWatch'))if(!wat.has(w.id)){try{ME=await rpc('web_alert',{p_kind:'price',p_item:w.id,p_on:true})}catch(e){}}
 setL('deimaSaved',(ME.saves||[]).filter(s=>s.kind==='pkg').map(s=>s.item));
 setL('deimaWatch',(ME.alerts||[]).filter(a=>a.kind==='price').map(a=>({id:a.item,at:Date.now()})));
 /* trips looked at on this device, if allowed, become the first signals */
 if(first&&ME.pers&&window.DeimaConsent){const v=DeimaConsent.views();for(const k of Object.keys(v).slice(0,20))rpc('web_signal',{p_item:k}).catch(()=>{})}
 document.dispatchEvent(new Event('deima:saved'))}
let lastSaved=null;
document.addEventListener('deima:saved',async()=>{if(!member()||busy)return;const now=getL('deimaSaved'),had=new Set((ME.saves||[]).filter(s=>s.kind==='pkg').map(s=>s.item));
 if(JSON.stringify(now)===lastSaved)return;lastSaved=JSON.stringify(now);
 for(const id of now)if(!had.has(id)){try{ME=await rpc('web_save',{p_kind:'pkg',p_item:id,p_on:true})}catch(e){}}
 for(const id of had)if(!now.includes(id)){try{ME=await rpc('web_save',{p_kind:'pkg',p_item:id,p_on:false})}catch(e){}}
 badge();if(pan&&!pan.hidden&&VIEW==='me')draw()});
/* what visitors look at: kept on this device (if allowed) and, for members with suggestions on, in their account */
function seen(item){if(window.DeimaConsent)DeimaConsent.view(item);if(member()&&ME.pers)rpc('web_signal',{p_item:item}).catch(()=>{})}
document.addEventListener('deima:view',e=>seen(e.detail));
document.addEventListener('click',e=>{const g=e.target.closest('[data-guide]');if(g&&g.dataset.guide)seen('dest:'+g.dataset.guide)});

/* ---------- Picked for you ---------- */
const INTERESTS=[['beach','Beaches & islands',/maldiv|beach|wild south|lkmv|island/i],['culture','Culture & temples',/temple|buddhist|golden|cultural|tirupati|bhutan|nepal|palace|taj/i],['shop','Shopping',/shopping|bangkok|chennai|dubai|malaysia|kuala/i],['nature','Mountains & nature',/hill|shimla|manali|kerala|munnar|nepal|bhutan|tea/i],['family','Family trips',/family|singapore|dubai|malaysia|genting/i],['honeymoon','Honeymoon',/honeymoon|maldiv|kerala|munnar/i],['pilgrim','Pilgrimage',/buddhist|tirupati|pilgrim|bodh/i],['lk','Sri Lanka tours',/sri lanka|hill country|wild south|cultural triangle/i]];
function picks(){const P=(window.DeimaPackages&&DeimaPackages.list)||[];if(!P.length)return [];
 const saved=new Set(getL('deimaSaved')),ints=(ME&&ME.interests)||[],top=((ME&&ME.top)||[]).concat(Object.keys((window.DeimaConsent&&DeimaConsent.views())||{}));
 const seenP=top.filter(x=>/^pkg:/.test(x)).map(x=>P.find(p=>p.id===x.slice(4))).filter(Boolean);
 const country=p=>String(p.where||'').split(/[,·]/).pop().trim().toLowerCase();
 const txt=p=>[p.title,p.where,p.ribbon,p.zone==='island'?'sri lanka':''].join(' ');
 return P.filter(p=>!saved.has(p.id)&&!(p.until&&p.until<new Date().toISOString().slice(0,10))).map(p=>{let s=0;
   INTERESTS.forEach(([k,,re])=>{if(ints.includes(k)&&re.test(txt(p)))s+=3});
   seenP.forEach(q=>{if(q.id===p.id)s+=1;else if(country(q)===country(p))s+=2;else INTERESTS.forEach(([,,re])=>{if(re.test(txt(q))&&re.test(txt(p)))s+=.5})});
   if(p.feat)s+=.5;return [s,p]}).sort((a,b)=>b[0]-a[0]).slice(0,4).map(x=>x[1])}

/* ---------- panel ---------- */
const css=`.ac-pan{position:fixed;right:18px;top:18px;bottom:18px;z-index:9996;width:min(440px,calc(100vw - 24px));background:#fff;color:#0f172a;border-radius:18px;box-shadow:0 18px 60px rgba(2,12,27,.35);display:flex;flex-direction:column;overflow:hidden;color-scheme:only light;font-size:15px}
@media (max-width:820px){.ac-pan{inset:0;width:auto;border-radius:0;padding-bottom:env(safe-area-inset-bottom)}}
.ac-hd{display:flex;align-items:center;gap:10px;padding:14px 16px;background:#0b3b5c;color:#fff}.ac-hd b{font-size:17px}.ac-hd small{display:block;opacity:.85;font-size:12.5px}
.ac-x{margin-left:auto;background:rgba(255,255,255,.15);border:0;color:#fff;width:36px;height:36px;border-radius:50%;font-size:22px;cursor:pointer;flex:none}
.ac-bd{flex:1;overflow:auto;padding:16px;overscroll-behavior:contain}
.ac-tabs{display:flex;gap:6px;margin-bottom:14px}.ac-tabs button{flex:1;min-height:42px;border-radius:10px;border:1.5px solid #cbd5e1;background:#fff;font-family:inherit;font-weight:700;font-size:14.5px;color:#334155;cursor:pointer}.ac-tabs button[aria-pressed=true]{border-color:#0b3b5c;background:#0b3b5c;color:#fff}
.ac-f{display:flex;flex-direction:column;gap:10px}.ac-f label{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600;color:#334155}
.ac-f input,.ac-f select{border:1px solid #cbd5e1;border-radius:10px;padding:10px 12px;font-family:inherit;font-size:15px;color:#0f172a;background:#fff;width:100%;box-sizing:border-box;min-height:44px}
.ac-ck{flex-direction:row!important;align-items:flex-start;gap:8px;font-weight:500!important}.ac-ck input{width:20px!important;height:20px;min-height:0!important;flex:none;margin-top:1px}
.ac-chips{display:flex;flex-wrap:wrap;gap:6px}.ac-chips label{flex-direction:row!important;align-items:center;gap:6px;border:1.5px solid #cbd5e1;border-radius:999px;padding:6px 12px;font-weight:600;cursor:pointer}.ac-chips input{width:16px;height:16px;min-height:0;margin:0}
.ac-chips label:has(input:checked){border-color:#0b3b5c;background:#e8f1f8}
.ac-btn{border:0;border-radius:12px;background:#f59e0b;color:#1f1300;font-family:inherit;font-weight:700;font-size:15px;min-height:46px;padding:0 18px;cursor:pointer}.ac-btn[disabled]{opacity:.6}
.ac-line{border:1.5px solid #0b3b5c;background:#fff;color:#0b3b5c}.ac-link{background:none;border:0;color:#0b3b5c;text-decoration:underline;font-family:inherit;font-size:14px;cursor:pointer;padding:6px 0}
.ac-err{color:#b91c1c;font-size:14px;margin:0;min-height:1em}.ac-ok{color:#15803d;font-size:14px;margin:0}.ac-hint{font-size:13px;color:#64748b;margin:0}
.ac-sec{border-top:1px solid #e2e8f0;padding-top:14px;margin-top:16px}.ac-sec h3{font-size:16px;margin:0 0 8px}
.ac-cards{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ac-card{border:1px solid #e2e8f0;border-radius:12px;padding:10px;text-align:left;background:#f8fafc;font-family:inherit;color:inherit;cursor:pointer}.ac-card b{display:block;font-size:14px;line-height:1.3}.ac-card small{color:#64748b;font-size:12.5px}
.ac-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f1f5f9}
.ac-sw{position:relative;width:46px;height:28px;flex:none}.ac-sw input{opacity:0;width:100%;height:100%;margin:0;cursor:pointer;position:absolute;inset:0;z-index:1}.ac-sw span{position:absolute;inset:0;border-radius:99px;background:#cbd5e1;transition:.2s}.ac-sw span:after{content:'';position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:.2s}.ac-sw input:checked+span{background:#0b3b5c}.ac-sw input:checked+span:after{transform:translateX(18px)}
.ac-trip{background:#fff7e6;border:1px solid #fcd9a0;border-radius:12px;padding:12px}
.gNav .gAcct,.gNav .gAcct:hover{background:#fff!important;color:#0b3b5c!important;box-shadow:inset 0 0 0 1.5px #cfe0f5!important}
@media(max-width:600px){.gAcct span{display:none}}
[data-account] .acDot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#22c55e;margin-left:4px;vertical-align:middle}`;
function build(){if(pan)return;const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
 pan=document.createElement('div');pan.className='ac-pan';pan.hidden=true;pan.setAttribute('role','dialog');pan.setAttribute('aria-modal','true');pan.setAttribute('aria-labelledby','acT');
 pan.innerHTML='<div class="ac-hd"><div><b id="acT"></b><small id="acS"></small></div><button type="button" class="ac-x" aria-label="Close">×</button></div><div class="ac-bd" id="acB"></div>';
 document.body.appendChild(pan);pan.querySelector('.ac-x').onclick=close;pan.addEventListener('keydown',e=>{if(e.key==='Escape')close()})}
function head(a,b){pan.querySelector('#acT').textContent=t(a);pan.querySelector('#acS').textContent=t(b)}
const ints=sel=>`<div class="ac-chips" role="group" aria-label="${H(t('What do you like?'))}">${INTERESTS.map(([k,l])=>`<label><input type="checkbox" name="int" value="${k}"${sel.includes(k)?' checked':''}>${H(l)}</label>`).join('')}</div>`;
function draw(){build();const b=pan.querySelector('#acB');
 if(SES&&!ME){head('Your account','');b.innerHTML='<p class="ac-hint">Loading…</p>';return}
 if(SES&&ME&&!ME.member){VIEW='finish'}
 if(SES&&member())VIEW='me';
 if(VIEW==='join'||VIEW==='in'){head(VIEW==='join'?'Create a free account':'Sign in','Save trips, get price and offer alerts, and suggestions picked for you.');
  b.innerHTML=`<div class="ac-tabs"><button type="button" data-v="join" aria-pressed="${VIEW==='join'}">Create account</button><button type="button" data-v="in" aria-pressed="${VIEW==='in'}">Sign in</button></div>`+(VIEW==='join'?joinForm():inForm());}
 else if(VIEW==='finish'){head('Finish your account','One more step.');b.innerHTML=finishForm()}
 else if(VIEW==='forgot'){head('Reset your password','');b.innerHTML=`<form class="ac-f" id="acForgot"><p class="ac-hint">Enter your e-mail. We’ll send a link to choose a new password.</p><label>E-mail<input name="em" type="email" autocomplete="email" required></label><p class="ac-err" role="alert">${H(t(ERR))}</p>${OK?`<p class="ac-ok">${H(t(OK))}</p>`:''}<button class="ac-btn">Send the link</button><button type="button" class="ac-link" data-v="in">Back to sign in</button></form>`}
 else meView(b);
 wire()}
function joinForm(){return `<form class="ac-f" id="acJoin" novalidate>
 <label>Your name *<input name="name" autocomplete="name" maxlength="120" required></label>
 <label>E-mail *<input name="em" type="email" autocomplete="email" required></label>
 <label>Password *<input name="pw" type="password" autocomplete="new-password" minlength="10" required></label><p class="ac-hint">At least 10 characters, with letters and numbers.</p>
 <label>Country you live in<input name="country" autocomplete="country-name" maxlength="60" placeholder="Sri Lanka"></label>
 <span style="font-size:13px;font-weight:600;color:#334155">What do you like? (helps us suggest trips)</span>${ints([])}
 <label class="ac-ck"><input type="checkbox" name="terms" required><span>I agree to the privacy policy. *</span></label><a href="privacy/" target="_blank" rel="noopener" style="font-size:13px;margin-top:-6px;color:#0b3b5c">Read the privacy policy</a>
 <label class="ac-ck"><input type="checkbox" name="mkt"><span>E-mail me travel deals and offers (optional, stop any time).</span></label>
 <label class="ac-ck"><input type="checkbox" name="pers"><span>Use the trips I look at to suggest trips for me (optional, stop any time).</span></label>
 <p class="ac-err" role="alert">${H(t(ERR))}</p><button class="ac-btn" type="submit">Create my free account</button>
 <p class="ac-hint">Booked a trip with us? Your trip details open with the code from your booking, under <button type="button" class="ac-link" data-trav-open>My trip</button>.</p></form>`}
function inForm(){return `<form class="ac-f" id="acIn" novalidate><label>E-mail<input name="em" type="email" autocomplete="email" required></label><label>Password<input name="pw" type="password" autocomplete="current-password" required></label>
 <p class="ac-err" role="alert">${H(t(ERR))}</p><button class="ac-btn" type="submit">Sign in</button><button type="button" class="ac-link" data-v="forgot">Forgot password?</button></form>`}
function finishForm(){return `<form class="ac-f" id="acFin" novalidate><p class="ac-hint">${H(t('You’re signed in as'))} ${H(ME.email||'')}. ${H(t('Add your name and choices to finish your website account.'))}</p>
 <label>Your name *<input name="name" autocomplete="name" maxlength="120" required></label>${ints([])}
 <label class="ac-ck"><input type="checkbox" name="terms" required><span>I agree to the privacy policy. *</span></label><a href="privacy/" target="_blank" rel="noopener" style="font-size:13px;margin-top:-6px;color:#0b3b5c">Read the privacy policy</a>
 <label class="ac-ck"><input type="checkbox" name="mkt"><span>E-mail me travel deals and offers (optional, stop any time).</span></label>
 <label class="ac-ck"><input type="checkbox" name="pers"><span>Use the trips I look at to suggest trips for me (optional, stop any time).</span></label>
 <p class="ac-err" role="alert">${H(t(ERR))}</p><button class="ac-btn" type="submit">Finish</button><button type="button" class="ac-link" data-out>Sign out</button></form>`}
function sw(id,on,label,hint){return `<div class="ac-row"><span><b style="font-weight:600">${H(label)}</b>${hint?`<br><small class="ac-hint">${H(hint)}</small>`:''}</span><span class="ac-sw"><input type="checkbox" data-sw="${id}" aria-label="${H(t(label))}"${on?' checked':''}><span></span></span></div>`}
function meView(b){const first=(ME.name||'').split(' ')[0];head(first?t('Hello')+', '+first:'Your account',ME.email||'');
 const P=(window.DeimaPackages&&DeimaPackages.list)||[],saved=(ME.saves||[]).filter(s=>s.kind==='pkg').map(s=>P.find(p=>p.id===s.item)).filter(Boolean),pk=picks();
 const al=k=>(ME.alerts||[]).some(a=>a.kind===k);
 const card=p=>`<button type="button" class="ac-card" data-pk="${H(p.id)}"><b>${H(p.title)}</b><small>${H(p.len||'')} · ${H(p.price||'')}</small></button>`;
 b.innerHTML=`${OK?`<p class="ac-ok" role="status">${H(t(OK))}</p>`:''}
 <div class="ac-sec" style="border:0;margin:0;padding:0"><h3>Picked for you</h3>${pk.length?`<div class="ac-cards">${pk.map(card).join('')}</div>`:'<p class="ac-hint">Save a few trips or pick what you like below and we’ll suggest trips here.</p>'}</div>
 <div class="ac-sec"><h3>Saved trips</h3>${saved.length?`<div class="ac-cards">${saved.map(card).join('')}</div>`:'<p class="ac-hint">Tap “Save trip” on any package to keep it here, on all your devices.</p>'}</div>
 <div class="ac-sec"><h3>Alerts</h3>${sw('mkt',ME.mkt,'Travel deals and offers by e-mail','New trips, fare drops and seasonal offers.')}${sw('visa',al('visa'),'Visa rule changes','When visa rules change for Sri Lankan passports.')}
  ${(ME.alerts||[]).filter(a=>a.kind==='price').map(a=>{const p=P.find(x=>x.id===a.item);return p?sw('price:'+p.id,true,t('Price alert')+': '+p.title,''):''}).join('')}
  <p class="ac-hint">Turn on “Watch this trip” on a package for price and seat alerts.</p></div>
 <div class="ac-sec ac-trip"><h3>Your booked trip</h3><p class="ac-hint" style="margin-bottom:8px">Booked with Deima Travels? Your schedule, hotels, driver and documents open with the code from your booking.</p><button type="button" class="ac-btn ac-line" data-trav-open>Open My trip</button></div>
 <form class="ac-sec ac-f" id="acMe" novalidate><h3>Your details</h3>
  <label>Name<input name="name" value="${H(ME.name||'')}" maxlength="120"></label><label>Mobile number<input name="phone" type="tel" value="${H(ME.phone||'')}" maxlength="40"></label>
  <label>Country you live in<input name="country" value="${H(ME.country||'')}" maxlength="60"></label><label>Passport (country)<input name="passport" value="${H(ME.passport||'')}" maxlength="60" placeholder="Sri Lanka"></label>
  <span style="font-size:13px;font-weight:600;color:#334155">What do you like?</span>${ints(ME.interests||[])}
  ${sw('pers',ME.pers,'Suggestions from trips I look at','Turn off to stop and delete what we kept.')}
  <p class="ac-err" role="alert">${H(t(ERR))}</p><button class="ac-btn" type="submit">Save</button></form>
 <div class="ac-sec"><h3>Your data</h3><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="ac-btn ac-line" data-dl>Download my data</button><button type="button" class="ac-btn ac-line" data-out>Sign out</button></div>
  <button type="button" class="ac-link" data-del style="color:#b91c1c;margin-top:8px">Delete my account</button></div>`}
function wire(){const b=pan.querySelector('#acB');
 b.querySelectorAll('[data-v]').forEach(x=>x.onclick=()=>{VIEW=x.dataset.v;ERR='';OK='';draw()});
 b.querySelectorAll('[data-pk]').forEach(x=>x.onclick=()=>{close();window.DeimaPackages&&DeimaPackages.open(x.dataset.pk)});
 b.querySelectorAll('[data-trav-open]').forEach(x=>x.addEventListener('click',close));
 b.querySelectorAll('[data-out]').forEach(x=>x.onclick=signOut);
 const chosen=f=>[...f.querySelectorAll('input[name=int]:checked')].map(i=>i.value);
 const go=async(f,fn)=>{if(busy)return;busy=true;ERR='';const btn=f.querySelector('button[type=submit],.ac-btn');if(btn){btn.disabled=true}
  try{await fn()}catch(e){ERR=e.message}busy=false;draw()};
 const j=b.querySelector('#acJoin');if(j)j.onsubmit=e=>{e.preventDefault();const v=k=>(j.elements[k].value||'').trim();
  ERR=!v('name')?'Enter your name.':!/^\S+@\S+\.\S+$/.test(v('em'))?'Check your e-mail address.':pwWeak(j.elements.pw.value)||(!j.elements.terms.checked?'Please agree to the privacy policy.':'');
  if(ERR){j.querySelector('.ac-err').textContent=t(ERR);return}
  go(j,async()=>{const x=await call('/auth/v1/signup',{email:v('em'),password:j.elements.pw.value});
   if(!x||!x.access_token)throw new Error('Check your e-mail and open the confirmation link, then sign in.');
   keep(x);ME=await rpc('web_join',{p:{name:v('name'),country:v('country'),interests:chosen(j),terms:true,mkt:j.elements.mkt.checked,pers:j.elements.pers.checked,lang:document.documentElement.lang||'en'}});
   OK='Welcome! Your account is ready.';await sync(true);badge()})};
 const i=b.querySelector('#acIn');if(i)i.onsubmit=e=>{e.preventDefault();go(i,async()=>{keep(await call('/auth/v1/token?grant_type=password',{email:i.elements.em.value.trim(),password:i.elements.pw.value}));ME=await rpc('web_me',{});await sync(true);badge()})};
 const fg=b.querySelector('#acForgot');if(fg)fg.onsubmit=e=>{e.preventDefault();go(fg,async()=>{await call('/auth/v1/recover',{email:fg.elements.em.value.trim()});OK='If that e-mail has an account, a reset link is on its way.'})};
 const fi=b.querySelector('#acFin');if(fi)fi.onsubmit=e=>{e.preventDefault();if(!fi.elements.name.value.trim()||!fi.elements.terms.checked){fi.querySelector('.ac-err').textContent=t('Add your name and agree to the privacy policy.');return}
  go(fi,async()=>{ME=await rpc('web_join',{p:{name:fi.elements.name.value.trim(),interests:chosen(fi),terms:true,mkt:fi.elements.mkt.checked,pers:fi.elements.pers.checked,lang:document.documentElement.lang||'en'}});await sync(true);badge()})};
 const me=b.querySelector('#acMe');if(me)me.onsubmit=e=>{e.preventDefault();const v=k=>me.elements[k].value.trim();
  go(me,async()=>{ME=await rpc('web_update',{p:{name:v('name'),phone:v('phone'),country:v('country'),passport:v('passport'),interests:chosen(me)}});OK='Saved.'})};
 b.querySelectorAll('[data-sw]').forEach(x=>x.onchange=async()=>{const k=x.dataset.sw,on=x.checked;ERR='';OK='';
  try{if(k==='mkt'||k==='pers')ME=await rpc('web_update',{p:{[k]:on}});
   else if(k==='visa')ME=await rpc('web_alert',{p_kind:'visa',p_item:'',p_on:on});
   else if(k.startsWith('price:')){const id=k.slice(6);ME=await rpc('web_alert',{p_kind:'price',p_item:id,p_on:on});setL('deimaWatch',getL('deimaWatch').filter(w=>w.id!==id).concat(on?[{id,at:Date.now()}]:[]))}
   OK='Saved.'}catch(e){ERR=e.message;x.checked=!on}draw()});
 const dl=b.querySelector('[data-dl]');if(dl)dl.onclick=()=>{const blob=new Blob([JSON.stringify(Object.assign({},ME,{exported:new Date().toISOString(),note:'Your Deima Travels website account data. Booking records are kept by Deima Travels; ask travels@deimagroup.com for a copy.'}),null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='deima-travels-my-data.json';document.body.appendChild(a);a.click();a.remove()};
 const del=b.querySelector('[data-del]');if(del)del.onclick=async()=>{if(!confirm(t('Delete your website account? Your saved trips, alerts and choices will be deleted. This cannot be undone.')))return;
  try{const r=await rpc('web_delete_me',{});setL('deimaSaved',[]);setL('deimaWatch',[]);save(null);ME=null;VIEW='join';OK='';ERR='';draw();badge();
   alert(t(r==='deleted'?'Your account has been deleted.':'Your website data has been deleted. Your booked-trip login stays so you can still open My trip.'))}catch(e){ERR=e.message;draw()}}}
function signOut(){const s=SES;save(null);ME=null;VIEW='in';OK='';ERR='';if(s)fetch(API+'/auth/v1/logout',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+s.access_token}}).catch(()=>{});draw();badge()}
function badge(){document.querySelectorAll('[data-account]').forEach(a=>{const s=a.querySelector('span'),d=a.querySelector('.acDot');
  if(s&&!a.hasAttribute('data-account-fixed'))s.textContent=t(member()?'Account':'Sign in');if(member()&&!d)a.insertAdjacentHTML('beforeend','<i class="acDot" aria-hidden="true"></i>');if(!member()&&d)d.remove()})}
async function open(view){build();lastFocus=document.activeElement;if(view)VIEW=view;else if(!SES)VIEW=VIEW==='in'?'in':'join';ERR='';OK='';pan.hidden=false;draw();
 if(SES&&!ME){try{ME=await rpc('web_me',{});await sync()}catch(e){ERR=e.message}draw();badge()}
 setTimeout(()=>{const f=pan.querySelector('input:not([type=checkbox]),.ac-card,button.ac-btn');if(f)f.focus()},60)}
function close(){if(pan)pan.hidden=true;if(lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}}
document.addEventListener('click',e=>{const a=e.target.closest('[data-account]');if(!a)return;e.preventDefault();open(a.getAttribute('data-account')||'')});
window.DeimaAccount={open,member,watch:async(id,on)=>{if(!member())return false;ME=await rpc('web_alert',{p_kind:'price',p_item:id,p_on:on});return true}};
const boot=async()=>{build();badge();if(SES){try{ME=await rpc('web_me',{});if(member())await sync()}catch(e){}badge()}};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',boot):boot();
})();
