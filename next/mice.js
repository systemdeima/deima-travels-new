/* MICE & corporate events: venue directory, pillar shortcuts, programmes and the RFP form. */
(()=>{
const root=document.getElementById('mice');if(!root)return;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const T=s=>window.DeimaLang?DeimaLang.t(s):s;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const U=id=>`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=70`;
const HUBS=[
 {id:'colombo',name:'Colombo',tag:'Commercial capital',img:'1492538368677-f6e0afe31dcc',types:['Conference','Exhibition','Meeting'],best:'Large conferences (500–2,000+), trade exhibitions, corporate AGMs',hi:'World-class ballrooms, oceanfront luxury, modern AV, close to the airport',v:['BMICH','SLECC','Cinnamon Life','Shangri-La Colombo','ITC Ratnadipa','Hilton Colombo','Cinnamon Grand','Taj Samudra','Cinnamon Lakeside']},
 {id:'south',name:'Bentota & south coast',tag:'Beach resorts',img:'1539500473478-f181d31c3906',types:['Incentive','Meeting'],best:'Incentive groups (50–300), product launches, beach galas',hi:'Private beachfront galas, water sports, Madu River safaris, Galle Fort',v:['Cinnamon Bentota Beach','Taj Bentota','Heritance Ahungalla','Sheraton Kosgoda','Cape Weligama']},
 {id:'kandy',name:'Kandy & hill country',tag:'Cultural highlands',img:'1593335663758-4da70281a917',types:['Meeting','Incentive'],best:'Executive retreats, leadership summits, scenic incentive tours',hi:'Chartered highland train rides, tea-plucking challenges, Kandyan cultural shows',v:['Earl’s Regency','Grand Kandyan','Heritance Tea Factory','Grand Hotel Nuwara Eliya','Araliya group']},
 {id:'sigiriya',name:'Sigiriya & Cultural Triangle',tag:'Heritage & eco',img:'1612862862126-865765df2ded',types:['Incentive','Meeting'],best:'High-value incentive extensions, eco-retreats, heritage gala nights',hi:'Torch-lit gala dinners facing Sigiriya Lion Rock, elephant safaris',v:['Heritance Kandalama','Cinnamon Lodge Habarana','Aliya Resort & Spa','Water Garden Sigiriya']}
];
const F={city:'all',type:'all'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function hubs(){
 const list=HUBS.filter(h=>(F.city==='all'||h.id===F.city)&&(F.type==='all'||h.types.includes(F.type)));
 $('#mcHubs').innerHTML=list.map(h=>`<article class="mcHub"><div class="mcHPic"><img src="${U(h.img)}" alt="${esc(T(h.name))}" loading="lazy" onerror="this.remove()"><span>${esc(T(h.tag))}</span></div>
  <div class="mcHBody"><h3>${esc(T(h.name))}</h3><p><b>${esc(T('Best for'))}</b>: <span>${esc(T(h.best))}</span></p><p><b>${esc(T('Highlight'))}</b>: <span>${esc(T(h.hi))}</span></p>
  <div class="mcVen" translate="no">${h.v.map(x=>`<span>${esc(x)}</span>`).join('')}</div>
  <button type="button" class="btn line sm" data-hub="${h.id}"><span>${esc(T('Ask about'))}</span> <span>${esc(T(h.name))}</span></button></div></article>`).join('')||`<p class="mcFine">${esc(T('No area matches both filters. Try another event type.'))}</p>`;
}
$$('.mcChips',root).forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('button',g).forEach(x=>x.setAttribute('aria-pressed',x===b));F[g.dataset.f]=b.dataset.v;hubs()}));
hubs();

/* scrolling helpers */
const go=id=>{const el=document.getElementById(id);if(el)el.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})};
const form=$('#mcRfp');
function prefill(o){
 if(o.cat)$$('[data-name=cat] input',form).forEach(i=>{if(i.value===o.cat)i.checked=true});
 if(o.dest)o.dest.split(',').forEach(d=>$$('[data-name=dest] input',form).forEach(i=>{if(i.value===d)i.checked=true}));
 if(o.note){const n=form.notes;if(!n.value.includes(o.note))n.value=(n.value?n.value+'\n':'')+o.note}
}
function rfp(o){if(o)prefill(o);go('rfp');setTimeout(()=>{const f=form.contact;f&&f.focus({preventScroll:true})},RM?0:500)}
window.DeimaMice={rfp};
document.addEventListener('click',e=>{
 if(document.body.dataset.mode!=='mice')return;
 const t=e.target.closest('[data-rfp],[data-mgo],.mcP,[data-prog],[data-hub]');if(!t)return;
 if(t.matches('[data-mgo]')){e.preventDefault();go(t.dataset.mgo);const n=document.getElementById('nav');if(n)n.classList.remove('open');return}
 if(t.matches('.mcP'))return rfp({cat:t.dataset.cat});
 if(t.matches('[data-prog]'))return rfp({cat:t.dataset.cat,dest:t.dataset.dest,note:T('Starting from the sample programme')+': '+t.dataset.prog});
 if(t.matches('[data-hub]')){const h=HUBS.find(x=>x.id===t.dataset.hub);const map={colombo:'Colombo',south:'Bentota/South Coast',kandy:'Kandy',sigiriya:'Sigiriya'};return rfp({dest:map[h.id]})}
 rfp();
});

/* the RFP: one structured brief to the MICE desk (Power Automate + a Travels file in Deima One) */
const ticks=(f,n)=>$$(`[data-name=${n}] input:checked`,f).map(i=>i.value);
form.addEventListener('submit',async e=>{
 e.preventDefault();const st=$('.mcStatus',form),f=form;
 const cats=ticks(f,'cat'),dest=ticks(f,'dest'),meet=ticks(f,'meet'),svc=ticks(f,'svc');
 const need=[[!f.contact.value.trim(),'Add the contact person and title.'],[!f.company.value.trim(),'Add your company or agency.'],[!/^\S+@\S+\.\S+$/.test(f.email.value.trim()),'Add a work e-mail.'],[f.phone.value.replace(/\D/g,'').length<7,'Add a WhatsApp or phone number with country code.'],[!f.market.value,'Choose your country or source market.'],[!cats.length,'Choose at least one event type.'],[!f.pax.value,'Choose the group size.'],[!f.arr.value||!f.dep.value,'Add arrival and departure dates.'],[f.arr.value&&f.dep.value&&f.dep.value<f.arr.value,'Departure is before arrival.'],[!f.stars.value,'Choose the hotel category.']].find(x=>x[0]);
 if(need){st.hidden=false;st.dataset.state='bad';st.textContent=T(need[1]);return}
 const nights=Math.max(0,Math.round((new Date(f.dep.value)-new Date(f.arr.value))/864e5));
 const lines=['MICE REQUEST FOR PROPOSAL','Company: '+f.company.value.trim(),'Contact: '+f.contact.value.trim(),'Market: '+f.market.value,'Event: '+cats.join(', '),'Group size: '+f.pax.value,
  'Dates: '+f.arr.value+' to '+f.dep.value+' ('+nights+' nights)'+(f.flex.checked?', flexible':''),'Destinations: '+(dest.join(', ')||'open'),'Hotels: '+f.stars.value+(f.twin.value?' · twin '+f.twin.value:'')+(f.single.value?' · single '+f.single.value:''),
  meet.length?'Meeting/gala: '+meet.join(', '):'',svc.length?'Services: '+svc.join(', '):'',f.budget.value?'Budget per person: '+f.budget.value:'',f.notes.value.trim()?'Notes: '+f.notes.value.trim():''].filter(Boolean);
 const input={honeypot:f.website.value,customer:{name:f.contact.value.trim()+' · '+f.company.value.trim(),email:f.email.value.trim(),phone:f.phone.value.trim(),countryOfResidence:f.market.value,preferredContact:'Email'},
  trip:{services:['MICE',...cats],origin:f.market.value,destination:'Sri Lanka'+(dest.length?' ('+dest.join(', ')+')':''),travelDate:f.arr.value,flexibleDays:f.flex.checked?3:0,nights,adults:parseInt(f.pax.value)||0,travellersNote:f.pax.value+' pax',style:f.stars.value,budget:{amount:0,currency:'USD'},notes:lines.slice(1).join('\n')},
  summaryText:lines.join('\n')};
 const b=$('button[type=submit]',f);b.disabled=true;
 if(!window.DeimaQuote){st.hidden=false;st.textContent=T('That didn’t go through. Please try again or chat with us.');b.disabled=false;return}
 const r=await DeimaQuote.submit('mice-rfp',input,st);b.disabled=false;
 if(r.result&&r.result.ok){st.textContent=T('Sent. Your reference is')+' '+r.payload.reference+'. '+T('Our MICE desk will send your proposal within 24–48 hours.')}
});

/* partner agencies: brochure, net tariffs, FAM trip */
const pf=$('#mcPartner');
pf.addEventListener('submit',async e=>{
 e.preventDefault();const st=$('.mcStatus',pf);st.hidden=false;
 const want=ticks(pf,'want');
 if(!pf.nm.value.trim()||!pf.co.value.trim()||!/^\S+@\S+\.\S+$/.test(pf.em.value.trim())||pf.ph.value.replace(/\D/g,'').length<9){st.dataset.state='bad';st.textContent=T('Add your name, agency, work e-mail and phone.');return}
 const b=$('button',pf);b.disabled=true;st.dataset.state='busy';st.textContent=T('Sending…');
 const r=window.DeimaQuote?await DeimaQuote.notify(pf.nm.value.trim()+' · '+pf.co.value.trim(),pf.ph.value.trim(),'MICE PARTNER REQUEST\nAgency: '+pf.co.value.trim()+'\nWants: '+(want.join(', ')||'information')+'\nE-mail: '+pf.em.value.trim(),pf.em.value.trim()):{ok:false};
 b.disabled=false;st.dataset.state=r.ok?'ok':'bad';
 st.textContent=r.ok?T('Thank you. Our MICE desk will e-mail you within one working day.'):T('That didn’t go through. Please try again or chat with us.');
});
})();
