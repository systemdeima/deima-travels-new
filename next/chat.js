/* Deima Travels website chat (no WhatsApp). Any element with data-chat opens it; data-chat-msg pre-fills the
   message and data-chat-topic tags the chat. A new chat opens a travel file in Deima One and staff answer it in
   Travels enquiries › Website chat. The visitor keeps a private key for their chat in this browser only
   (localStorage, needed for the chat to work, so no consent banner choice applies). */
(()=>{'use strict';
const API='https://zxtidkmxwozhhqvzfcrc.supabase.co/rest/v1/rpc/',KEY='sb_publishable_SQND0yfkHnVU2PoYxK5ezA_n8GzQaso',SK='deima-chat-v1';
const t=s=>window.DeimaLang?DeimaLang.t(s):s;
const H=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const root=(document.querySelector('base')||{}).href||'';
let st=null;try{st=JSON.parse(localStorage.getItem(SK)||'null')}catch(e){}
const save=()=>{try{st?localStorage.setItem(SK,JSON.stringify(st)):localStorage.removeItem(SK)}catch(e){}};
let msgs=[],last=0,open=false,timer=0,unread=0,busy=false,topic='',pre='';
async function rpc(fn,body){const r=await fetch(API+fn,{method:'POST',headers:{'Content-Type':'application/json',apikey:KEY,Authorization:'Bearer '+KEY},body:JSON.stringify(body)});
 const j=await r.json().catch(()=>null);if(!r.ok)throw new Error((j&&j.message)||'Could not send. Check your connection and try again.');return j}

const css=`.dc-fab{position:fixed;right:18px;bottom:18px;z-index:9990;display:flex;align-items:center;gap:8px;border:0;border-radius:999px;padding:12px 18px;background:#0b3b5c;color:#fff;font-family:inherit;font-weight:600;font-size:15px;line-height:1;box-shadow:0 8px 24px rgba(11,59,92,.35);cursor:pointer}
.dc-fab svg{width:20px;height:20px}.dc-fab .dc-n{background:#ef4444;border-radius:999px;min-width:20px;height:20px;padding:0 6px;font-size:12px;display:inline-grid;place-items:center}
@media (max-width:820px){.dc-fab{display:none}}
.dc-pan{position:fixed;right:18px;bottom:18px;z-index:9995;width:min(380px,calc(100vw - 24px));height:min(600px,calc(100vh - 36px));background:#fff;color:#0f172a;border-radius:18px;box-shadow:0 18px 60px rgba(2,12,27,.35);display:flex;flex-direction:column;overflow:hidden;color-scheme:only light}
@media (max-width:820px){.dc-pan{inset:0;width:auto;height:auto;border-radius:0;padding-bottom:env(safe-area-inset-bottom)}}
.dc-hd{display:flex;align-items:center;gap:10px;padding:14px 16px;background:#0b3b5c;color:#fff}.dc-hd b{display:block;font-size:16px}.dc-hd small{opacity:.85;font-size:12.5px;line-height:1.35;display:block}
.dc-hd .dc-x{margin-left:auto;background:rgba(255,255,255,.15);border:0;color:#fff;width:36px;height:36px;border-radius:50%;font-size:22px;cursor:pointer;flex:none}
.dc-av{width:38px;height:38px;border-radius:50%;background:#f59e0b;display:grid;place-items:center;font-weight:800;flex:none}
.dc-bd{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:8px;background:#f8fafc;overscroll-behavior:contain}
.dc-m{max-width:82%}.dc-m.visitor{align-self:flex-end;text-align:right}.dc-m.system{align-self:center;text-align:center;max-width:94%}
.dc-b{display:inline-block;padding:9px 13px;border-radius:16px;background:#fff;border:1px solid #e2e8f0;text-align:left;font-size:15px;line-height:1.4;overflow-wrap:anywhere;white-space:pre-wrap}
.dc-m.visitor .dc-b{background:#0b3b5c;color:#fff;border-color:#0b3b5c}.dc-m.system .dc-b{background:none;border:0;color:#64748b;font-size:13px}
.dc-w{font-size:11.5px;color:#64748b;margin-top:2px}
.dc-ft{display:flex;gap:8px;padding:10px;border-top:1px solid #e2e8f0;background:#fff}.dc-ft textarea{flex:1;resize:none;border:1px solid #cbd5e1;border-radius:12px;padding:10px 12px;font-family:inherit;font-size:15px;line-height:1.35;color:inherit;background:#fff;max-height:120px}
.dc-btn{border:0;border-radius:12px;background:#f59e0b;color:#1f1300;font-family:inherit;font-weight:700;font-size:15px;line-height:1;padding:0 16px;min-height:44px;cursor:pointer}.dc-btn[disabled]{opacity:.6}
.dc-f{display:flex;flex-direction:column;gap:10px}.dc-f label{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600;color:#334155}
.dc-f input,.dc-f textarea{border:1px solid #cbd5e1;border-radius:10px;padding:10px 12px;font-family:inherit;font-size:15px;line-height:1.35;color:#0f172a;background:#fff;width:100%;box-sizing:border-box}
.dc-f .dc-ck{flex-direction:row;align-items:flex-start;gap:8px;font-weight:500}.dc-f .dc-ck input{width:18px;height:18px;margin-top:1px;flex:none}
.dc-f a{color:#0b3b5c}.dc-hint{font-size:12.5px;color:#64748b;margin:-4px 0 0}.dc-err{color:#b91c1c;font-size:13.5px;min-height:1em;margin:0}
.dc-new{align-self:center;background:none;border:0;color:#0b3b5c;text-decoration:underline;font-family:inherit;font-weight:600;font-size:13px;cursor:pointer;padding:6px}
.appNav .dc-dot{position:absolute;top:4px;right:calc(50% - 18px);width:9px;height:9px;border-radius:50%;background:#ef4444}`;
const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
let pan,fab;
function build(){if(pan)return;const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
 fab=document.createElement('button');fab.type='button';fab.className='dc-fab';fab.setAttribute('data-chat','');fab.innerHTML=ICON+'<span>Chat with us</span>';document.body.appendChild(fab);
 pan=document.createElement('div');pan.className='dc-pan';pan.hidden=true;pan.setAttribute('role','dialog');pan.setAttribute('aria-modal','false');pan.setAttribute('aria-labelledby','dcT');
 pan.innerHTML=`<div class="dc-hd"><span class="dc-av">D</span><div><b id="dcT">Chat with Deima Travels</b><small>A travel planner replies here, usually within working hours (Colombo time).</small></div><button type="button" class="dc-x" aria-label="Close">×</button></div><div class="dc-bd" id="dcB"></div><div class="dc-ft" id="dcF" hidden><textarea id="dcIn" rows="1" maxlength="2000"></textarea><button type="button" class="dc-btn" id="dcSend">Send</button></div>`;
 document.body.appendChild(pan);
 pan.querySelector('.dc-x').onclick=close;
 pan.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 const inp=pan.querySelector('#dcIn');inp.placeholder=t('Write a message…');inp.setAttribute('aria-label',t('Write a message…'));
 inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}});
 inp.addEventListener('input',()=>{inp.style.height='auto';inp.style.height=Math.min(120,inp.scrollHeight)+'px'});
 pan.querySelector('#dcSend').onclick=send;
 dots();}
function dots(){if(fab){const n=fab.querySelector('.dc-n');if(unread&&!open){if(!n)fab.insertAdjacentHTML('beforeend','<span class="dc-n">'+unread+'</span>');else n.textContent=unread}else if(n)n.remove()}
 document.querySelectorAll('.appNav [data-chat]').forEach(a=>{a.style.position='relative';const d=a.querySelector('.dc-dot');if(unread&&!open){if(!d)a.insertAdjacentHTML('beforeend','<i class="dc-dot" aria-label="New reply"></i>')}else if(d)d.remove()})}
function who(m){return m.frm==='visitor'?t('You'):m.frm==='staff'?(m.by?m.by+' · Deima Travels':'Deima Travels'):t('Automatic reply')}
function time(s){try{return new Date(s).toLocaleTimeString(document.documentElement.lang||'en',{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
function draw(){const b=pan.querySelector('#dcB'),f=pan.querySelector('#dcF');
 if(!st){f.hidden=true;b.innerHTML=form();wire();return}
 f.hidden=false;const end=b.scrollHeight-b.scrollTop-b.clientHeight<60;
 b.innerHTML=msgs.map(m=>`<div class="dc-m ${H(m.frm)}"><div class="dc-b">${H(m.frm==='system'?t(m.body):m.body)}</div><div class="dc-w">${H(who(m))} · ${H(time(m.at))}</div></div>`).join('')+'<button type="button" class="dc-new" id="dcNew">Start a new chat</button>';
 b.querySelector('#dcNew').onclick=()=>{if(confirmNew()){st=null;save();msgs=[];last=0;draw()}};
 if(end||!b.dataset.seen){b.scrollTop=b.scrollHeight;b.dataset.seen='1'}}
function confirmNew(){return window.confirm?window.confirm(t('Start a new chat? This conversation will close on this device.')):true}
function form(){return `<form class="dc-f" id="dcForm" novalidate><p class="dc-hint" style="margin:0">Tell us where you'd like to go. We'll reply here, and by e-mail or phone if you leave.</p>
 <label>Your name *<input name="name" autocomplete="name" maxlength="120" required></label>
 <label>E-mail<input name="email" type="email" autocomplete="email" maxlength="160"></label>
 <label>Mobile number<input name="phone" type="tel" autocomplete="tel" maxlength="40" placeholder="+94 7X XXX XXXX"></label>
 <p class="dc-hint">Add an e-mail or a mobile number so we can reply if you leave.</p>
 <label>How can we help? *<textarea name="msg" rows="3" maxlength="2000" required>${H(pre)}</textarea></label>
 <label class="dc-ck"><input type="checkbox" name="terms" required><span>I agree that Deima Travels uses these details to answer me and plan my trip. <a href="${root}privacy/" target="_blank" rel="noopener">Privacy policy</a></span></label>
 <label class="dc-ck"><input type="checkbox" name="mkt"${topic==='Travel deals'?' checked':''}><span>Also send me travel deals and offers (optional, stop any time).</span></label>
 <p class="dc-err" id="dcErr" role="alert"></p><button class="dc-btn" type="submit">Start chat</button></form>`}
function wire(){const f=pan.querySelector('#dcForm');const err=pan.querySelector('#dcErr');
 f.onsubmit=async e=>{e.preventDefault();if(busy)return;const v=k=>f.elements[k].value.trim();err.textContent='';
  if(!v('name'))return bad(f.elements.name,'Enter your name.');
  if(v('email')&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email')))return bad(f.elements.email,'Check your e-mail address.');
  if(!v('email')&&v('phone').replace(/\D/g,'').length<9)return bad(f.elements.email,'Add an e-mail or a mobile number so we can reply if you leave.');
  if(!v('msg'))return bad(f.elements.msg,'Write your message.');
  if(!f.elements.terms.checked)return bad(f.elements.terms,'Please tick the box to agree.');
  busy=true;const btn=f.querySelector('button[type=submit]');btn.disabled=true;btn.textContent=t('Sending…');
  try{const r=await rpc('web_chat_start',{p:{name:v('name'),email:v('email'),phone:v('phone'),msg:v('msg'),terms:true,mkt:f.elements.mkt.checked,topic,page:location.pathname+location.hash,lang:document.documentElement.lang||'en'}});
   st={id:r.id,token:r.token,name:v('name')};save();pre='';topic='';try{if('Notification' in window&&Notification.permission==='default')Notification.requestPermission()}catch(e){}msgs=[];last=0;await pull();draw();pan.querySelector('#dcIn').focus()}
  catch(x){err.textContent=t(x.message);btn.disabled=false;btn.textContent=t('Start chat')}
  busy=false};
 function bad(el,m){err.textContent=t(m);el.focus();return false}}
async function pull(){if(!st)return;try{const r=await rpc('web_chat_get',{p_id:st.id,p_tok:st.token,p_after:last});
  const n=(r.msgs||[]);if(n.length){msgs=msgs.concat(n);last=n[n.length-1].id;const staff=n.filter(m=>m.frm==='staff').length;
   if(staff&&!open){unread+=staff;dots();try{if(document.hidden&&'Notification' in window&&Notification.permission==='granted')new Notification('Deima Travels',{body:n.filter(m=>m.frm==='staff').pop().body.slice(0,120),icon:root+'assets/app/icon-192.png'})}catch(e){}}
   if(open)draw()}}
 catch(e){if(/ended/i.test(e.message)){msgs.push({frm:'system',body:'This chat has ended. Please start a new one.',at:new Date().toISOString(),id:last});st=null;save();if(open)draw()}}}
async function send(){const i=pan.querySelector('#dcIn'),b=i.value.trim();if(!b||!st||busy)return;busy=true;i.value='';i.style.height='auto';
 const tmp={frm:'visitor',body:b,at:new Date().toISOString(),id:-1};msgs.push(tmp);draw();
 try{await rpc('web_chat_send',{p_id:st.id,p_tok:st.token,p_body:b});msgs=msgs.filter(m=>m!==tmp);await pull();draw()}
 catch(e){msgs=msgs.filter(m=>m!==tmp);i.value=b;draw();msgs.push({frm:'system',body:e.message,at:new Date().toISOString(),id:-2});draw();msgs.pop()}
 busy=false}
function loop(){clearTimeout(timer);if(!st)return;timer=setTimeout(async()=>{if(!document.hidden||!open)await pull();loop()},open?4000:30000)}
let lastFocus=null;
function show(o){build();o=o||{};if(o.topic)topic=o.topic;if(o.msg&&!st)pre=o.msg;
 lastFocus=document.activeElement;{const i=pan.querySelector('#dcIn');i.placeholder=t('Write a message…');i.setAttribute('aria-label',i.placeholder)}open=true;unread=0;dots();pan.hidden=false;fab.hidden=true;draw();
 if(st&&o.msg){const i=pan.querySelector('#dcIn');i.value=o.msg}
 if(st)pull().then(draw);loop();
 setTimeout(()=>{const f=pan.querySelector(st?'#dcIn':'#dcForm input[name=name]');if(f)f.focus()},50);
}
function close(){open=false;if(pan)pan.hidden=true;if(fab)fab.hidden=false;loop();if(lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}}
document.addEventListener('click',e=>{const a=e.target.closest('[data-chat]');if(!a)return;e.preventDefault();
 show({topic:a.getAttribute('data-chat-topic')||'',msg:a.getAttribute('data-chat-msg')||''})},true);
window.DeimaChat={open:show,close};
const boot=()=>{build();if(st){pull();loop()}};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',boot):boot();
})();
