/* Deima Travels: privacy choices (Sri Lanka PDPA, in force 1 January 2027).
   The site needs no cookies to work. Two optional uses are asked for, with equal "Accept all" and "Only necessary" buttons:
   - analytics: count page visits (no cookies, no personal data; just page + day) so we know what people read
   - pers: remember which trips you look at, on this device, to suggest similar ones
   Choices are kept in this browser and, as proof of consent, recorded with a random id (web_consent). */
(()=>{'use strict';
const API='https://zxtidkmxwozhhqvzfcrc.supabase.co/rest/v1/rpc/',KEY='sb_publishable_SQND0yfkHnVU2PoYxK5ezA_n8GzQaso',CK='deimaConsent',VK='deimaViews',V=1;
const t=s=>window.DeimaLang?DeimaLang.t(s):s;
const get=()=>{try{const c=JSON.parse(localStorage.getItem(CK)||'null');return c&&c.v===V?c:null}catch(e){return null}};
let C=get();
const anon=()=>{try{let a=localStorage.getItem('deimaAnon');if(!a){a=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');localStorage.setItem('deimaAnon',a)}return a}catch(e){return ''}};
const rpc=(fn,body)=>fetch(API+fn,{method:'POST',headers:{'Content-Type':'application/json',apikey:KEY,Authorization:'Bearer '+KEY},body:JSON.stringify(body),keepalive:true}).catch(()=>{});
function set(analytics,pers){C={v:V,analytics:!!analytics,pers:!!pers,at:new Date().toISOString()};try{localStorage.setItem(CK,JSON.stringify(C))}catch(e){}
 if(!C.pers)try{localStorage.removeItem(VK)}catch(e){}
 rpc('web_consent',{p:{anon:anon(),analytics:C.analytics,pers:C.pers}});hide();hit();document.dispatchEvent(new CustomEvent('deima:consent',{detail:C}))}
let counted=false;
function hit(){if(counted||!C||!C.analytics)return;counted=true;rpc('web_hit',{p_path:location.pathname})}
/* trips looked at, on this device only, when allowed */
function view(item){if(!C||!C.pers||!item)return;try{const l=JSON.parse(localStorage.getItem(VK)||'{}');l[item]=(l[item]||0)+1;localStorage.setItem(VK,JSON.stringify(l))}catch(e){}}
function views(){if(!C||!C.pers)return {};try{return JSON.parse(localStorage.getItem(VK)||'{}')}catch(e){return {}}}

const css=`.ck{position:fixed;left:12px;right:12px;bottom:12px;z-index:9980;max-width:560px;margin:0 auto;background:#fff;color:#0f172a;border-radius:16px;box-shadow:0 14px 50px rgba(2,12,27,.3);padding:16px 18px;font-size:14.5px;line-height:1.45;color-scheme:only light}
@media (max-width:820px){.ck{bottom:calc(76px + env(safe-area-inset-bottom))}}
.ck b{font-size:16px;display:block;margin-bottom:4px}.ck p{margin:0 0 10px}.ck a{color:#0b3b5c}
.ck-btns{display:flex;gap:8px;flex-wrap:wrap}.ck-btns button{flex:1 1 140px;min-height:44px;border-radius:12px;border:1.5px solid #0b3b5c;background:#fff;color:#0b3b5c;font-family:inherit;font-weight:700;font-size:15px;cursor:pointer}
.ck-btns button.ck-main{background:#0b3b5c;color:#fff}
.ck-opts{display:flex;flex-direction:column;gap:8px;margin:0 0 12px}.ck-opts label{display:flex;gap:10px;align-items:flex-start;font-size:14px}.ck-opts input{width:20px;height:20px;flex:none;margin-top:1px}
.ck-opts small{display:block;color:#64748b}`;
let el;
function show(choose){if(!el){const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);el=document.createElement('div');el.className='ck';el.setAttribute('role','dialog');el.setAttribute('aria-labelledby','ckT');document.body.appendChild(el)}
 const c=C||{analytics:false,pers:false};
 el.innerHTML=`<b id="ckT">Your privacy choices</b><p>The site works without cookies. With your OK we would also count page visits (no personal data) and remember the trips you look at on this device to suggest similar ones. <a href="privacy/">Privacy policy</a></p>
 <div class="ck-opts" ${choose?'':'hidden'}><label><input type="checkbox" checked disabled><span>Necessary<small>Your language, saved trips and chat on this device. Always on.</small></span></label>
 <label><input type="checkbox" id="ckA" ${c.analytics?'checked':''}><span>Visit counts<small>Which pages are read, counted per day. No cookies, nothing about you.</small></span></label>
 <label><input type="checkbox" id="ckP" ${c.pers?'checked':''}><span>Suggestions for you<small>Remember trips you look at to suggest similar ones.</small></span></label></div>
 <div class="ck-btns">${choose?'<button type="button" class="ck-main" data-ck="save">Save my choices</button>':'<button type="button" data-ck="all" class="ck-main">Accept all</button><button type="button" data-ck="none" class="ck-main">Only necessary</button><button type="button" data-ck="choose">Choose</button>'}</div>`;
 el.hidden=false;
 el.onclick=e=>{const b=e.target.closest('[data-ck]');if(!b)return;const k=b.dataset.ck;
  if(k==='all')set(true,true);else if(k==='none')set(false,false);else if(k==='choose')show(true);else set(el.querySelector('#ckA').checked,el.querySelector('#ckP').checked)};
 const f=el.querySelector('button');if(f&&choose)f.focus()}
function hide(){if(el)el.hidden=true}
document.addEventListener('click',e=>{if(e.target.closest('[data-consent]')){e.preventDefault();show(true)}});
window.DeimaConsent={get:()=>C,view,views,open:()=>show(true),set};
const boot=()=>{if(!C)setTimeout(()=>show(false),1200);else hit()};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',boot):boot();
})();
