/* Deima Travels — journey layer.
   Gate (two doors) → World (outbound) or Island (inbound) → questions that open one by one →
   boarding pass fills itself in → one form → DeimaQuote.submit() → the same Power Automate flow as before. */
(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=(k,st='')=>`<svg aria-hidden="true"${st?` style="${st}"`:''}><use href="#i-${k}"/></svg>`;
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DESK={wa:'94110000000',show:'+94 11 000 0000',mail:'travels@deimagroup.com'};
const EX=window.DeimaExplore||{},C=EX.countries||[],AREA=EX.area||{};
const PK=(window.DeimaPackages&&window.DeimaPackages.list)||[];
const PL=(window.DeimaTrip&&window.DeimaTrip.places)||[];
const byC=id=>C.find(c=>c.id===id);

/* ---------- photos: local footage first, Unsplash for the rest; a drawn gradient + icon always sits underneath ---------- */
const U=(id,w=900)=>{const cap=Math.ceil(innerWidth*Math.min(devicePixelRatio||1,2)/100)*100;return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${Math.min(w,Math.max(600,cap))}&q=72`};
const PH={lk:U('1578519050142-afb511e518de'),mv:U('1590523277543-a94d2e4eb00b'),th:'assets/bangkok-wat-arun.jpg',sg:U('1544625237-5d2ae46de481'),jp:U('1490806843957-31f4c9a91c65'),ae:U('1745750434535-5943ef2fd31a'),gb:'../videos/london.jpg',
 in:U('1587135941948-670b381f08ce'),np:U('1544735716-392fe2489ffa'),my:U('1596422846543-75c6fc197f07'),id:U('1557093793-d149a38a1be8'),vn:U('1528127269322-539801943592'),kr:U('1538485399081-7191377e8241'),tr:U('1695415683093-ae5f213ea898'),fr:U('1502602898657-3e91760cbb34'),it:U('1523906834658-6e24ef2386f9'),ch:U('1527095655060-4026c4af2b25'),au:U('1506973035872-a4ec16b8e8d9'),
 sigiriya:U('1612862862126-865765df2ded'),ella:U('1566296314736-6eaac1ca0cb9'),galle:U('1737008220100-804be759a152'),kandy:U('1665849050430-5e8c16bacf7e'),nuwaraeliya:U('1593335663758-4da70281a917'),yala:U('1728455470905-156f4278056a'),udawalawe:U('1674556275189-e78fd6223e6d'),minneriya:U('1704797389289-2230ca8db591'),mirissa:U('1580910527739-556eb89f9d65'),bentota:U('1539500473478-f181d31c3906'),tangalle:U('1519566335946-e6f65f0f4fdf'),dambulla:U('1612862862126-865765df2ded')};
const PHI={lk:'culture',mv:'beach',in:'temple',np:'snow',th:'culture',sg:'city',my:'city',id:'beach',vn:'food',jp:'culture',kr:'city',ae:'city',tr:'culture',gb:'city',fr:'heart',it:'culture',ch:'snow',au:'beach'};
const TAGC={beach:['#1e6f8a','#0d4f66'],wildlife:['#7a6a2c','#3b3a16'],tea:['#3f7d3a','#1d4a2a'],nature:['#2d6a4f','#143d2c'],culture:['#9a5b2a','#4a2a17'],temples:['#a0522d','#4a2a17'],adventure:['#1f6f8b','#0b3440'],wellness:['#5a7d6a','#264034'],food:['#b5562f','#4a2112']};
function ph(src,a,b,icon,alt){return `<div class="ph" style="--a:${a||'#1e5f74'};--b:${b||'#0A2463'}"><svg class="art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#i-${icon||'globe'}" x="30" y="24" width="40" height="40" style="color:rgba(255,255,255,.22)"/></svg>${src?`<img src="${src}" alt="${esc(alt||'')}" loading="lazy" decoding="async" onerror="this.remove()">`:''}</div>`}
function cPh(c){const g=AREA[c.area]||['#1e5f74','#0A2463'];return ph(PH[c.id],g[0],g[1],PHI[c.id],c.name)}
function pPh(p){const g=TAGC[p.tags[0]]||TAGC.nature;return ph(PH[p.id],g[0],g[1],{beach:'beach',wildlife:'paw',tea:'leaf',nature:'snow',culture:'culture',temples:'temple',adventure:'wave',wellness:'lotus',food:'food'}[p.tags[0]]||'map',p.name)}

/* drawn tiles for missions that have no photo */
const ART={
 window:`<svg class="art" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="aw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb4e8"/><stop offset=".6" stop-color="#bfe3f7"/><stop offset="1" stop-color="#f6d9a8"/></linearGradient></defs><rect width="300" height="400" fill="#0E3275"/><rect x="60" y="70" width="180" height="250" rx="90" fill="url(#aw)"/><g fill="#fff" opacity=".9"><ellipse cx="110" cy="230" rx="60" ry="16"/><ellipse cx="200" cy="250" rx="50" ry="12"/><ellipse cx="150" cy="275" rx="80" ry="14"/></g><path d="M80 200 L230 170 L240 182 L90 214Z" fill="#dfe6f0"/><path d="M200 176l30-30h12l-16 34z" fill="#FFC93C"/><rect x="60" y="70" width="180" height="250" rx="90" fill="none" stroke="#0A2463" stroke-width="16"/><rect x="48" y="58" width="204" height="274" rx="102" fill="none" stroke="#1d3a78" stroke-width="10"/></svg>`,
 passport:`<svg class="art" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="400" fill="#3a2c4f"/><g transform="rotate(-8 150 200)"><rect x="70" y="70" width="160" height="230" rx="14" fill="#7a1f2b"/><circle cx="150" cy="160" r="34" fill="none" stroke="#e6c27a" stroke-width="4"/><path d="M116 160h68M150 126c12 12 12 56 0 68M150 126c-12 12-12 56 0 68" stroke="#e6c27a" stroke-width="3" fill="none"/><rect x="105" y="225" width="90" height="8" rx="4" fill="#e6c27a"/><rect x="120" y="242" width="60" height="6" rx="3" fill="#e6c27a" opacity=".7"/></g><g transform="rotate(14 225 300)" opacity=".9"><circle cx="225" cy="300" r="40" fill="none" stroke="#FFC93C" stroke-width="5"/><text x="225" y="306" text-anchor="middle" fill="#FFC93C" font-family="Outfit" font-weight="800" font-size="18">VISA</text></g></svg>`,
 temple:`<svg class="art" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="at" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2f6b"/><stop offset=".55" stop-color="#e07a5f"/><stop offset="1" stop-color="#ffd27a"/></linearGradient></defs><rect width="300" height="400" fill="url(#at)"/><circle cx="150" cy="190" r="56" fill="#ffe2a0" opacity=".7"/><g fill="#0A2463"><path d="M150 70v40M110 210a40 40 0 0 1 80 0z"/><rect x="146" y="70" width="8" height="50"/><path d="M128 150h44l-6-30h-32z"/><rect x="95" y="210" width="110" height="16"/><rect x="80" y="226" width="140" height="18"/><path d="M0 330 Q150 290 300 330 V400 H0z"/></g></svg>`,
 globe:`<svg class="art" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="400" fill="#0A2463"/><g fill="#fff">${Array.from({length:40},(_,i)=>`<circle cx="${(i*73)%300}" cy="${(i*131)%400}" r="${i%5?1:1.8}" opacity=".5"/>`).join('')}</g><circle cx="150" cy="190" r="84" fill="#1e6f8a"/><path d="M110 140c20-10 40 0 44 16s-14 24-6 40 30 8 34 26-22 34-40 30" fill="#FFC93C" opacity=".85"/><path d="M196 150c10 10 14 26 4 34" fill="#FFC93C" opacity=".85"/><circle cx="150" cy="190" r="84" fill="none" stroke="#fff" stroke-opacity=".3"/><ellipse cx="150" cy="190" rx="124" ry="36" fill="none" stroke="#FFC93C" stroke-width="2" stroke-dasharray="5 7" transform="rotate(-18 150 190)"/><g transform="translate(262 152) rotate(70)"><use href="#i-plane" x="-14" y="-14" width="28" height="28" style="color:#fff"/></g></svg>`,
 ring:`<svg class="art" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="400" fill="#4a1f3a"/><path d="M0 60 Q150 110 300 60" fill="none" stroke="#ffe9a8" stroke-opacity=".6"/>${Array.from({length:12},(_,i)=>`<circle cx="${i*26+8}" cy="${66+Math.sin(i/11*Math.PI)*22}" r="4" fill="${['#ffe9a8','#FFC93C','#f2a65a'][i%3]}"/>`).join('')}<g fill="#ffe9a8" opacity=".9"><rect x="70" y="160" width="160" height="110" rx="12" fill="#fff" opacity=".1"/><path d="M110 270v-70h80v70" fill="none" stroke="#ffe9a8" stroke-width="4"/><circle cx="150" cy="182" r="14"/></g><g fill="#f2a65a">${Array.from({length:24},(_,i)=>`<rect x="${(i*47)%290}" y="${120+(i*67)%260}" width="6" height="10" transform="rotate(${i*30} ${(i*47)%290} ${120+(i*67)%260})" opacity=".8"/>`).join('')}</g></svg>`,
 hand:`<svg class="art" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="400" fill="#0E3275"/><g fill="none" stroke="#1d3a78" stroke-width="1">${Array.from({length:12},(_,i)=>`<path d="M0 ${i*34}H300M${i*30} 0V400"/>`).join('')}</g><path d="M60 300 C 100 200, 200 220, 240 110" fill="none" stroke="#FFC93C" stroke-width="3" stroke-dasharray="6 8"/><circle cx="60" cy="300" r="9" fill="#FFC93C"/><circle cx="240" cy="110" r="9" fill="#fff"/><g transform="translate(150 196)"><use href="#i-hand" x="-46" y="-46" width="92" height="92" style="color:#fff"/></g></svg>`
};

/* ---------- state ---------- */
const KEY='deima-journey-v1';
const fresh=()=>({mode:'',
 world:{mission:'',who:'',vibe:[],month:'',nights:7,budget:'',dest:'',destName:'',pkg:'',
  fl:{type:'Return',from:'Colombo (CMB)',to:'',dep:'',ret:'',ad:1,ch:0,inf:0,cabin:'Economy',bags:'1 checked bag',flex:true,ok:false},
  visa:{country:'',purpose:''},pil:'',size:10,study:''},
 island:{mission:'',who:'',month:'',nights:10,ints:[],route:[],plannerRoute:false,tour:'',combo:'',
  stay:{arrive:'',nights:7,pickup:'Airport pickup',driver:'Chauffeur for the whole trip',hotel:'Comfort',places:'',ok:false},
  ev:{type:'',guests:40},ag:{company:'',country:'',markets:[],volume:'',ok:false}},
 me:{name:'',cc:'+94',phone:'',email:'',reach:'WhatsApp',home:'',notes:''},seen:false});
let J=fresh();
try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v&&typeof v==='object'){J=Object.assign(fresh(),v);J.world=Object.assign(fresh().world,v.world||{});J.island=Object.assign(fresh().island,v.island||{});J.world.fl=Object.assign(fresh().world.fl,(v.world||{}).fl||{});J.island.stay=Object.assign(fresh().island.stay,(v.island||{}).stay||{});J.island.ev=Object.assign(fresh().island.ev,(v.island||{}).ev||{});J.island.ag=Object.assign(fresh().island.ag,(v.island||{}).ag||{});J.me=Object.assign(fresh().me,v.me||{})}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(J))}catch(e){}};

/* months from now */
const NOW=new Date();
const NEXT12=Array.from({length:12},(_,i)=>{const d=new Date(NOW.getFullYear(),NOW.getMonth()+i,1);return {k:`${MON[d.getMonth()]} ${d.getFullYear()}`,m:d.getMonth()+1,s:MON[d.getMonth()],y:String(d.getFullYear())}});
const monthNum=k=>{const i=MON.indexOf(String(k||'').slice(0,3));return i<0?0:i+1};

/* ---------- option data ---------- */
const MISSIONS={
 world:[
  {k:'holiday',t:'A proper holiday',s:'Beaches, cities, snow or theme parks',img:U('1514282401047-d79a71a590e8',700),a:'#0d6f8f',b:'#06262C',tag:'Most loved'},
  {k:'flight',t:'Just the flight',s:'Best fares on any airline',img:U('1507812984078-917a274065be',700),a:'#3a4f6b',b:'#06262C'},
  {k:'visa',t:'Sort my visa',s:'Visit, business or study',img:U('1747115084263-afbe6739b7ba',700),a:'#5b4b3a',b:'#06262C'},
  {k:'pilgrim',t:'Pilgrimage or group tour',s:'Holy sites, school and office trips',img:U('1667374073450-81dfcb5ebfcf',700),a:'#7a5b2a',b:'#06262C'},
  {k:'study',t:'Study, work or move abroad',s:'Together with Deima Group',img:U('1627556704290-2b1f5853ff78',700),a:'#334e68',b:'#06262C'},
  {k:'surprise',t:'Surprise me',s:'Let a planner choose for you',img:U('1575998256921-f3ef8ebdabef',700),a:'#5a4630',b:'#06262C'}],
 island:[
  {k:'route',t:'Design my own route',s:'Pick places on the map',img:U('1609681980718-340e7f4b11d7',700),a:'#2d5d45',b:'#14213D',tag:'Most loved'},
  {k:'tours',t:'Ready-made tours',s:'Tested routes, local guides',img:U('1612862862126-865765df2ded',700),a:'#9a5b2a',b:'#14213D'},
  {k:'stay',t:'Hotels and a driver',s:'Airport pickup, chauffeur, stays',img:U('1653959747793-c7c3775665f0',700),a:'#1e5f74',b:'#14213D'},
  {k:'combo',t:'Sri Lanka and one more',s:'Maldives, India, Dubai…',img:U('1595184979141-090792f6b578',700),a:'#0d6f8f',b:'#14213D'},
  {k:'events',t:'Wedding, event or incentive',s:'Groups and MICE',img:U('1739295191528-bc6defd242d7',700),a:'#7a3a3a',b:'#14213D'},
  {k:'agent',t:"I'm a travel agent",s:'Partner with our ground team',img:U('1559038300-07cb5d6c3d27',700),a:'#3f6b3a',b:'#14213D'}]
};
const WHO=[['solo','Just me','user',1,0],['couple','The two of us','two',2,0],['family','Family with kids','family',2,2],['friends','A gang of friends','gang',4,0],['team','Office or big group','office',10,0]];
const VIBE=[['beach','Beaches & islands','beach'],['city','Cities & shopping','city'],['snow','Snow & mountains','snow'],['culture','Culture & history','culture'],['fun','Theme parks & fun','fun'],['food','Food trails','food'],['romance','Romance','heart']];
const VTAG={beach:['Beaches','Snorkelling','Honeymoon','Surfing'],city:['Shopping','First trip abroad','Stopovers','Nightlife'],snow:['Snow','Mountains','Trekking','Scenic trains'],culture:['Culture','History','Pilgrimage','Art','K-culture'],fun:['Families','First trip abroad'],food:['Food'],romance:['Honeymoon','Luxury']};
const VICO={beach:'beach',city:'city',snow:'nature',culture:'culture',fun:'city',food:'food',romance:'beach'};
const BUDGET=[['easy','Easy on the wallet','Close to home, great value','wallet'],['comfort','Comfortable','Good hotels, no fuss','bed'],['treat','Treat ourselves','Long-haul, the works','spark']];
const PKC={bkk:'th',dxb:'ae',mle:'mv',sin:'sg'};
const VISAS=['Schengen (Europe)','United Kingdom','USA','Canada','Australia','New Zealand','Japan','South Korea','UAE','Singapore','Malaysia','Thailand','India','China','Other'];
const PURPOSE=[['Tourist','beach'],['Visiting family','family'],['Business','office'],['Student','cap'],['Work','hand']];
const PIL=[['Buddhist sites in India & Nepal','Bodh Gaya, Sarnath, Kushinagar, Lumbini','temple'],['Temples of South India','Tamil Nadu and Kerala temple trails','culture'],['Christian pilgrimage','Holy Land, Velankanni and more','heart'],['Umrah','Flights, visa and hotels near the mosques','temple'],['School or university trip','Educational tours abroad','cap'],['Office or club tour','Incentive and team trips','office']];
const STUDY=[['Deima Consultancy','Overseas jobs and work visas. SLBFE licence no. 3533.','Work abroad'],['Deima Language Academy','Japanese, Korean and English for study, work and life abroad.','Learn a language'],['Deima Campus','Digital and career skills courses. Coming 2027.','Study'],['Student visa & flights','Deima Travels handles the student visa file, flights and first-week stay.','Student travel']];
const INT={culture:['Culture & heritage','culture'],wildlife:['Wildlife & safari','paw'],beach:['Beaches & ocean','beach'],tea:['Tea & hill country','leaf'],nature:['Nature & hiking','snow'],adventure:['Adventure & surf','wave'],wellness:['Wellness & Ayurveda','lotus'],food:['Food & local life','food'],temples:['Temples & pilgrimage','temple']};
const IWHO=[['solo','Solo','user',1,0],['couple','Couple','two',2,0],['family','Family','family',2,2],['friends','Friends','gang',4,0],['group','Group of 10+','office',10,0]];
const COMBO=['mv','in','ae','sg','th','my'];
const EVENTS=[['Destination wedding','ring'],['Conference or meeting','office'],['Incentive trip','spark'],['Celebration or reunion','heart']];
const MARKETS=['Independent travellers','Groups','MICE','Luxury','Honeymoon','Adventure'];
const CCS=[['+94','LK'],['+44','UK'],['+91','IN'],['+61','AU'],['+49','DE'],['+971','AE'],['+1','US/CA'],['+960','MV'],['+81','JP'],['+82','KR'],['+86','CN'],['+7','RU'],['+33','FR'],['+39','IT'],['+31','NL'],['+65','SG'],['+60','MY'],['+974','QA'],['+966','SA'],['+965','KW'],['+41','CH'],['+46','SE'],['+64','NZ'],['','Other']];
const HOMES=['United Kingdom','India','Australia','Germany','United Arab Emirates','United States','Maldives','Japan','South Korea','China','Russia','France','Italy','Netherlands','Canada','Other'];

/* ---------- helpers ---------- */
const whoOf=(list,k)=>list.find(w=>w[0]===k);
const hours=c=>{const m=/(\d+)h/.exec(c.fly||'');return m?+m[1]:99};
function opt(k,label,icon,pressed,small,attr='data-v'){return `<button type="button" class="opt" ${attr}="${esc(k)}" aria-pressed="${!!pressed}">${icon?ic(icon):''}<span>${esc(label)}${small?`<br><small>${esc(small)}</small>`:''}</span></button>`}
function stepper(id,val,label){return `<div class="stepper" data-step="${id}"><button type="button" data-d="-1" aria-label="Fewer">−</button><b>${esc(label(val))}</b><button type="button" data-d="1" aria-label="More">+</button></div>`}
function goTo(el,block='start'){if(el)el.scrollIntoView({behavior:RM?'auto':'smooth',block})}
/* reveal: scroll only if the element is not already comfortably on screen, and only as far as needed */
function reveal(el){if(!el)return;const r=el.getBoundingClientRect(),top=(document.querySelector('.top')||{}).offsetHeight||70,dk=document.body.classList.contains('hasDock')?110:0,nav=innerWidth<=760?76:0,bottom=innerHeight-dk-nav;
 const fits=r.height<=bottom-top-24;if(r.top>=top+8&&(fits?r.bottom<=bottom-8:r.top<=bottom-160))return;
 const y=fits&&r.top>top?scrollY+r.bottom-bottom+24:scrollY+r.top-top-16;scrollTo({top:Math.max(0,y),behavior:RM?'auto':'smooth'})}

/* =================================================================== ROUTER */
const gate=$('#gate'),top=$('#topbar'),shared=$('#shared'),dock=$('#dock');
let mode='gate';
{const lk=new URLSearchParams(location.search).get('gate');if(lk)gate.dataset.look=lk}
function show(m,opts={}){
 const DM=window.DeimaMotion;
 if(DM&&!DM.reduced&&!opts.noWipe&&!opts.keepHash&&mode!==m&&document.body.dataset.mode){DM.wipe(m,()=>{show(m,Object.assign({},opts,{noWipe:1}));});return}
 _show(m,opts);if(DM)DM.playMode(m);if(opts.after)setTimeout(opts.after,30);
}
function _show(m,opts={}){
 mode=m;document.body.dataset.mode=m;
 gate.hidden=m!=='gate';top.hidden=m==='gate';shared.hidden=m==='gate'||m==='mice';
 $('#world').hidden=m!=='world';$('#island').hidden=m!=='island';const mc=$('#mice');if(mc)mc.hidden=m!=='mice';
 $$('.dirSw [data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m));
 if(m==='mice'){stopHeroes();xmas()}
 else if(m!=='gate'){J.mode=m;save();setPackHead();const pg=$('#packGrid');if(pg){pg.scrollLeft=0;pg._railUpd&&setTimeout(pg._railUpd,60)}playHero(m);if($('#posts'))drawPosts();tab('packs');xmas()}else{gate.classList.remove('going');$$('.door').forEach(d=>d.classList.remove('pick'));stopHeroes()}
 renderPass();syncNav();barH();
 const h=m==='gate'?'':m;if(location.hash.replace('#','')!==h&&!opts.keepHash)history.pushState(null,'',h?'#'+h:location.pathname+location.search);
 if(!opts.noScroll)window.scrollTo({top:0,behavior:'auto'});
 if(window.DeimaLang&&window.DeimaLang.get()!=='en')window.DeimaLang.set(window.DeimaLang.get());
}
function choose(m,after){
 const door=$(`.door[data-go="${m}"]`);
 if(mode==='gate'&&door&&!RM){door.classList.add('pick');setTimeout(()=>{show(m,{after})},window.DeimaMotion?160:780);if(!window.DeimaMotion)gate.classList.add('going')}
 else{show(m,{after})}
}
addEventListener('popstate',()=>{const h=location.hash.replace('#','');if(h==='world'||h==='island'||h==='mice')show(h,{keepHash:true});else if(!h)show('gate',{keepHash:true})});
$$('.door').forEach(d=>d.addEventListener('click',()=>choose(d.dataset.go)));
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-mode-go],[data-home],[data-jump],[data-sheet],[data-to],.dirSw [data-mode],[data-rail],.fCol [data-guide]');if(!t)return;
 if(t.matches('.fCol [data-guide]')){EX.guide&&EX.guide(t.dataset.guide);return}
 if(t.matches('.dirSw [data-mode]')){show(t.dataset.mode);return}
 if(t.dataset.modeGo){e.preventDefault();show(t.dataset.modeGo);return}
 if(t.hasAttribute('data-home')){e.preventDefault();show('gate');return}
 if(t.dataset.jump){const [m,k]=t.dataset.jump.split(':');choose(m,()=>{if(k==='packs'){tab('packs');goTo($('#trips'))}else{pickMission(m,k)}});return}
 if(t.hasAttribute('data-sheet')){if(mode==='mice'&&window.DeimaMice){DeimaMice.rfp();return}openSheet({});return}
 if(t.dataset.to){e.preventDefault();if(t.dataset.to==='explore'){tab('globe');goTo($('#trips'));return}if(t.dataset.to==='packages'){tab('packs');goTo($('#trips'));return}const id=t.dataset.to==='plan'?(mode==='island'?'plan-island':'plan-world'):t.dataset.to;const tgt=id==='isle'&&$('#isle').classList.contains('lent')?$('#stagesIsland .stage[data-key=iroute]'):$('#'+id);goTo(tgt);$('#nav').classList.remove('open');$('#burger').setAttribute('aria-expanded',false);return}
 if(t.dataset.rail){const r=t.closest('.wrap').querySelector('.rail2');t.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===t));r.scrollBy({left:(+t.dataset.rail)*r.clientWidth*.8,behavior:RM?'auto':'smooth'})}
});
$('#burger').addEventListener('click',()=>{const o=$('#nav').classList.toggle('open');$('#burger').setAttribute('aria-expanded',o)});

/* ---------- gate doors: three photos each, slow crossfade ---------- */
$$('.door').forEach(door=>{
 const box=door.querySelector('.dPic'),items=box.dataset.pics.split('|').map(x=>x.split(':')),now=door.querySelector('.dNow');
 box.innerHTML=`<img class="fall" src="../videos/${box.dataset.fall}.jpg" alt="">`+items.map(([id],i)=>`<img src="${U(id,1100)}" alt="" class="${i?'':'on'}" ${i?'loading="lazy"':''} onerror="this.remove()">`).join('');
 const im=()=>[...box.querySelectorAll('img:not(.fall)')];let i=0;
 const set=()=>{const L=im();if(!L.length)return;i%=L.length;L.forEach((v,j)=>v.classList.toggle('on',j===i));now.textContent=items[i]?items[i][1]:''};
 set();if(!RM)setInterval(()=>{if(mode!=='gate'||document.hidden)return;i++;set()},6500);
});

/* welcome back */
if(J.mode&&(J.world.mission||J.island.mission)&&!location.hash){const wb=$('#welcomeBack');wb.hidden=false;$('#wbText').textContent=J.mode==='world'?'Welcome back! Your trip abroad is saved.':'Welcome back! Your Sri Lanka trip is saved.';
 $('#wbGo').onclick=()=>{wb.hidden=true;choose(J.mode,()=>goTo($(J.mode==='world'?'#plan-world':'#plan-island')))};$('#wbX').onclick=()=>{wb.hidden=true}}

/* ---------- page heroes: full-bleed photography with a slow drift ---------- */
const heroes={};
$$('.pHero').forEach(h=>{
 const page=h.closest('.page').id,sl=h.querySelector('.slides'),dots=h.querySelector('.dots'),nm=h.querySelector('.nowName');
 const items=sl.dataset.slides.split('|').map(x=>x.split(':')),sub=h.querySelector('.nowSub'),cards=dots.classList.contains('dCards');
 sl.innerHTML=items.map(([id],i)=>`<div class="slide${i?'':' on'}"><img src="${U(id,2000)}" alt="" ${i?'loading="lazy"':'fetchpriority="high"'} onerror="this.remove()"></div>`).join('');
 dots.innerHTML=items.map(([id,n,x],i)=>cards?`<button type="button" class="dc" aria-current="${i===0}" aria-label="Show ${esc(n)}"><span class="th"><img src="${U(id,240)}" alt="" loading="lazy" onerror="this.remove()"></span><span><b>${esc(n)}</b><small>${esc(x||'')}</small></span></button>`:`<button type="button" aria-label="Show ${esc(n)}" aria-current="${i===0}"></button>`).join('');
 const S=[...sl.children],D=[...dots.children];let cur=0,tm=null;
 const go=i=>{cur=(i+S.length)%S.length;S.forEach((s,j)=>s.classList.toggle('on',j===cur));D.forEach((d,j)=>d.setAttribute('aria-current',j===cur));if(nm)nm.textContent=items[cur][1];if(sub)sub.textContent=items[cur][2]||''};
 D.forEach((d,j)=>d.onclick=()=>{go(j);auto()});
 const auto=()=>{clearInterval(tm);if(!RM)tm=setInterval(()=>{if(!document.hidden&&mode===page&&scrollY<innerHeight)go(cur+1)},8000)};
 heroes[page]={play:()=>{go(cur);auto()},stop:()=>clearInterval(tm)};
 go(0);
});
function playHero(m){Object.entries(heroes).forEach(([k,h])=>k===m?h.play():h.stop())}
function stopHeroes(){Object.values(heroes).forEach(h=>h.stop())}

/* =================================================================== MISSION TILES */
function renderMissions(){
 $$('[data-missions]').forEach(box=>{const side=box.dataset.missions,cur=J[side].mission;
  box.innerHTML=MISSIONS[side].map(m=>`<button type="button" class="mCard" data-m="${m.k}" aria-pressed="${cur===m.k}">${m.art?`<div class="ph">${ART[m.art]}${m.img?`<img src="${m.img}" alt="" loading="lazy" onerror="this.remove()">`:''}</div>`:ph(m.img,m.a,m.b,'globe','')}${m.tag?`<span class="tag">${m.tag}</span>`:''}<span class="mt"><span><b>${esc(m.t)}</b><small>${esc(m.s)}</small></span><span class="rnd white">${ic(cur===m.k?'check':'ur')}</span></span></button>`).join('');
  box.querySelectorAll('.mCard').forEach(b=>b.onclick=()=>pickMission(side,b.dataset.m));
 });
}
function pickMission(side,k){
 const S=J[side];if(S.mission!==k){S.mission=k;if(side==='world'){S.dest='';S.destName='';S.pkg=''}}
 save();renderMissions();flow(side,true);renderPass(true);
}

/* =================================================================== STAGES */
const STAGES={
 /* ---- WORLD ---- */
 who:{side:'world',icon:'two',q:"Who's coming along?",note:'the more, the merrier',done:()=>!!J.world.who,
  html:()=>`<div class="opts">${WHO.map(w=>opt(w[0],w[1],w[2],J.world.who===w[0])).join('')}</div>`,
  bind:el=>el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{J.world.who=b.dataset.v;commit('world')})},
 vibe:{side:'world',icon:'spark',q:'Pick a vibe (or three)',note:'no wrong answers',hint:'Choose up to three, then tap Next.',done:()=>J.world.vibe.length>0&&J.world._vibeOk,
  html:()=>`<div class="opts">${VIBE.map(v=>opt(v[0],v[1],v[2],J.world.vibe.includes(v[0]))).join('')}</div><div class="next"><button type="button" class="btn dark" data-next ${J.world.vibe.length?'':'disabled'}>Next ${ic('arrow')}</button></div>`,
  bind:el=>{el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=b.dataset.v,a=J.world.vibe;const i=a.indexOf(v);if(i>=0)a.splice(i,1);else{a.push(v);if(a.length>3)a.shift()}J.world._vibeOk=false;commit('world')});el.querySelector('[data-next]').onclick=()=>{J.world._vibeOk=true;commit('world')}}},
 when:{side:'world',icon:'cal',q:'When are you thinking?',note:'roughly is fine',done:()=>!!J.world.month,
  html:()=>`<div class="months">${NEXT12.map(m=>`<button type="button" class="opt" data-v="${m.k}" aria-pressed="${J.world.month===m.k}"><span>${m.s}</span><small>${m.y}</small></button>`).join('')}</div><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">${stepper('nights',J.world.nights,n=>`${n} nights`)}<button type="button" class="opt" data-v="Flexible" aria-pressed="${J.world.month==='Flexible'}" style="margin-top:14px">I'm flexible</button></div>`,
  bind:el=>{el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{J.world.month=b.dataset.v;commit('world')});bindStep(el,'nights',d=>{J.world.nights=Math.max(2,Math.min(30,J.world.nights+d));commit('world')})}},
 budget:{side:'world',icon:'wallet',q:'And the budget, honestly?',note:'we won\'t tell your boss',done:()=>!!J.world.budget,
  html:()=>`<div class="optBig">${BUDGET.map(b=>`<button type="button" class="opt" data-v="${b[0]}" aria-pressed="${J.world.budget===b[0]}">${ic(b[3])}<b>${b[1]}</b><small>${b[2]}</small></button>`).join('')}</div>`,
  bind:el=>el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{J.world.budget=b.dataset.v;commit('world')})},
 match:{side:'world',icon:'globe',q:'We think you\'ll love these',note:'hand-picked, not robot-picked',hint:'Peek inside for the guide, or tap "This one!" to choose.',done:()=>!!J.world.dest,
  html:()=>matchHTML(),bind:el=>bindMatches(el)},
 flight:{side:'world',icon:'plane',q:'Tell us about the flight',note:'we stalk every airline for you',done:()=>J.world.fl.ok,
  html:()=>flightHTML(),bind:el=>bindFlight(el)},
 vwhere:{side:'world',icon:'pass',q:'Which visa do you need?',note:'paperwork is our cardio',done:()=>!!J.world.visa.country,
  html:()=>`<div class="opts">${VISAS.map(v=>opt(v,v,'',J.world.visa.country===v)).join('')}</div>`,
  bind:el=>el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{J.world.visa.country=b.dataset.v;commit('world')})},
 vwhy:{side:'world',icon:'chat',q:"What's the trip for?",done:()=>!!J.world.visa.purpose,
  html:()=>`<div class="opts">${PURPOSE.map(p=>opt(p[0],p[0],p[1],J.world.visa.purpose===p[0])).join('')}</div>${J.world.visa.purpose?visaList():''}`,
  bind:el=>el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{J.world.visa.purpose=b.dataset.v;commit('world')})},
 pwhere:{side:'world',icon:'temple',q:'Where is the group heading?',note:'blessings included, stress not',done:()=>!!J.world.pil,
  html:()=>`<div class="optBig">${PIL.map(p=>`<button type="button" class="opt" data-v="${esc(p[0])}" aria-pressed="${J.world.pil===p[0]}">${ic(p[2])}<b>${esc(p[0])}</b><small>${esc(p[1])}</small></button>`).join('')}</div>`,
  bind:el=>el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{J.world.pil=b.dataset.v;commit('world')})},
 pgroup:{side:'world',icon:'gang',q:'How many, and when?',done:()=>!!J.world.month,
  html:()=>`${stepper('size',J.world.size,n=>`${n} people`)}<div class="months">${NEXT12.map(m=>`<button type="button" class="opt" data-v="${m.k}" aria-pressed="${J.world.month===m.k}"><span>${m.s}</span><small>${m.y}</small></button>`).join('')}</div>`,
  bind:el=>{bindStep(el,'size',d=>{J.world.size=Math.max(2,Math.min(300,J.world.size+(J.world.size>=20?d*5:d)));commit('world')});el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{J.world.month=b.dataset.v;commit('world')})}},
 study:{side:'world',icon:'cap',q:'Which door should we open?',note:'one group, every step',done:()=>!!J.world.study,
  html:()=>`<div class="gCards">${STUDY.map(s=>`<div class="gCard"><b>${esc(s[0])}</b><p>${esc(s[1])}</p>${opt(s[2],J.world.study===s[2]?'Selected':'This is me','',J.world.study===s[2])}</div>`).join('')}</div>`,
  bind:el=>el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{J.world.study=b.dataset.v;commit('world')})},
 spin:{side:'world',icon:'spark',q:'Feeling lucky?',note:'fate is a great travel agent',hint:'Spin for a random pick, or spin the real globe further down.',done:()=>!!J.world.dest,
  html:()=>`<div class="opts"><button type="button" class="btn" data-spin>${ic('spark')} Spin for me</button><button type="button" class="btn line" data-to="explore">${ic('globe')} Spin the real globe</button></div><div class="matches" data-spun>${J.world.dest?matchCard(byC(J.world.dest),[],true):''}</div>`,
  bind:el=>{el.querySelector('[data-spin]').onclick=()=>spin(el)}},
 /* ---- ISLAND ---- */
 iwho:{side:'island',icon:'two',q:"Who's travelling?",note:'so we size the van right',done:()=>!!J.island.who,
  html:()=>`<div class="opts">${IWHO.map(w=>opt(w[0],w[1],w[2],J.island.who===w[0])).join('')}</div>`,
  bind:el=>el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{J.island.who=b.dataset.v;commit('island')})},
 iwhen:{side:'island',icon:'cal',q:'When do you land?',note:'we\'ll match the weather',done:()=>!!J.island.month,
  html:()=>`<div class="months">${NEXT12.map(m=>`<button type="button" class="opt" data-v="${m.k}" aria-pressed="${J.island.month===m.k}"><span>${m.s}</span><small>${m.y}</small></button>`).join('')}</div>${stepper('inights',J.island.nights,n=>`${n} nights`)}${J.island.month?seasonTip(monthNum(J.island.month)):''}`,
  bind:el=>{el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{J.island.month=b.dataset.v;commit('island');syncMap()});bindStep(el,'inights',d=>{J.island.nights=Math.max(3,Math.min(30,J.island.nights+d));commit('island')})}},
 iroute:{side:'island',icon:'map',q:'Now, build your route',note:'tap the map',hint:'Tap places on the map, add the ones you like, then tap Done.',done:()=>(J.island.route.length>0&&J.island._routeOk)||J.island.plannerRoute,
  html:()=>`<div class="mapSlot"></div><div class="opts"><button type="button" class="btn" data-routeok ${J.island.route.length?'':'disabled'}>Done, next step ${ic('arrow')}</button><button type="button" class="opt" data-planner aria-pressed="${J.island.plannerRoute}">Let a planner suggest a route</button></div>`,
  bind:el=>{el.querySelector('[data-planner]').onclick=()=>{J.island.plannerRoute=!J.island.plannerRoute;commit('island')};el.querySelector('[data-routeok]').onclick=()=>{J.island._routeOk=true;commit('island')}}},
 itours:{side:'island',icon:'spark',q:'Pick a ready-made tour',note:'all of them can be tweaked',done:()=>!!J.island.tour,
  html:()=>`<div class="matches">${PK.filter(p=>p.zone==='island').map(p=>`<article class="match${J.island.tour===p.id?' chosen':''}"><div class="pic">${ph(p.img,'#1e5f74','#0b3440','map',p.title)}<span class="badge">${esc(p.ribbon)}</span><span class="fly">${esc(p.len)}</span></div><div class="body"><h4>${esc(p.title)}</h4><p>${esc(p.where)}</p><div class="why">${p.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div><div class="mBtns"><button type="button" class="btn line" data-open="${p.id}">Itinerary &amp; map</button><button type="button" class="btn" data-pick="${p.id}">${J.island.tour===p.id?ic('check')+' Chosen':'This one!'}</button></div></div></article>`).join('')}</div>`,
  bind:el=>{el.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>window.DeimaPackages&&window.DeimaPackages.open(b.dataset.open));el.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{J.island.tour=b.dataset.pick;commit('island')})}},
 istay:{side:'island',icon:'car',q:'Hotels and a driver. Easy.',note:'door to door',done:()=>J.island.stay.ok,
  html:()=>{const s=J.island.stay;return `<div class="fields"><label class="f">Arrival date<input type="date" data-k="arrive" value="${esc(s.arrive)}" min="${isoToday()}"></label><div><span class="f" style="display:block;font-size:13px;font-weight:700;color:var(--soft)">Nights</span>${stepper('snights',s.nights,n=>`${n} nights`)}</div>
   <label class="f">Getting around<select data-k="driver">${['Chauffeur for the whole trip','Airport transfers only','Self-drive help'].map(o=>`<option${s.driver===o?' selected':''}>${o}</option>`).join('')}</select></label>
   <label class="f">Hotel style<select data-k="hotel">${['Luxury','Boutique','Comfort','Budget'].map(o=>`<option${s.hotel===o?' selected':''}>${o}</option>`).join('')}</select></label>
   <label class="f span2">Where do you want to stay? (optional)<input data-k="places" value="${esc(s.places)}" placeholder="e.g. Colombo 2 nights, Kandy 2, Ella 2, Galle 2"></label></div><div class="next"><button type="button" class="btn dark" data-next>Next ${ic('arrow')}</button></div>`},
  bind:el=>{const s=J.island.stay;el.querySelectorAll('[data-k]').forEach(i=>i.onchange=()=>{s[i.dataset.k]=i.value;save();renderPass(true)});bindStep(el,'snights',d=>{s.nights=Math.max(1,Math.min(30,s.nights+d));commit('island')});el.querySelector('[data-next]').onclick=()=>{s.ok=true;if(s.arrive)J.island.month=NEXT12.find(m=>m.m===+s.arrive.slice(5,7))?.k||J.island.month;commit('island')}}},
 icombo:{side:'island',icon:'plane',q:'Which second country?',note:'two islands, one planner',done:()=>!!J.island.combo,
  html:()=>`<div class="matches">${COMBO.map(id=>byC(id)).filter(Boolean).map(c=>`<article class="match${J.island.combo===c.id?' chosen':''}"><div class="pic">${cPh(c)}<span class="fly">${esc(c.fly)} from Colombo</span></div><div class="body"><h4>Sri Lanka + ${esc(c.name)}</h4><p>${esc(c.tag)}</p><div class="mBtns"><button type="button" class="btn line" data-guide="${c.id}">Peek inside</button><button type="button" class="btn" data-pick="${c.id}">${J.island.combo===c.id?ic('check')+' Chosen':'This one!'}</button></div></div></article>`).join('')}</div>`,
  bind:el=>{el.querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>EX.guide&&EX.guide(b.dataset.guide));el.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{J.island.combo=b.dataset.pick;commit('island')})}},
 ievent:{side:'island',icon:'ring',q:"What's the occasion?",note:'we love a party',done:()=>!!J.island.ev.type,
  html:()=>`<div class="opts">${EVENTS.map(e=>opt(e[0],e[0],e[1],J.island.ev.type===e[0])).join('')}</div>${stepper('guests',J.island.ev.guests,n=>`${n} guests`)}`,
  bind:el=>{el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{J.island.ev.type=b.dataset.v;commit('island')});bindStep(el,'guests',d=>{const g=J.island.ev;g.guests=Math.max(10,Math.min(2000,g.guests+d*10));commit('island')})}},
 iagent:{side:'island',icon:'hand',q:'Tell us about your agency',note:'nice to meet you',done:()=>J.island.ag.ok,
  html:()=>{const a=J.island.ag;return `<div class="fields"><label class="f">Company name<input data-k="company" value="${esc(a.company)}" autocomplete="organization"></label><label class="f">Based in<input data-k="country" value="${esc(a.country)}" autocomplete="country-name"></label>
   <label class="f span2">Clients per year (roughly)<select data-k="volume">${['','Under 100','100–500','500–2,000','2,000+'].map(o=>`<option${a.volume===o?' selected':''} value="${o}">${o||'Choose…'}</option>`).join('')}</select></label></div>
   <p class="small" style="margin:14px 0 0">What do you sell?</p><div class="opts" style="margin-top:8px">${MARKETS.map(m=>opt(m,m,'',a.markets.includes(m))).join('')}</div><div class="next"><button type="button" class="btn dark" data-next>Next ${ic('arrow')}</button></div>`},
  bind:el=>{const a=J.island.ag;el.querySelectorAll('[data-k]').forEach(i=>i.onchange=()=>{a[i.dataset.k]=i.value.trim();save()});el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const i=a.markets.indexOf(b.dataset.v);i>=0?a.markets.splice(i,1):a.markets.push(b.dataset.v);commit('island')});
   el.querySelector('[data-next]').onclick=()=>{el.querySelectorAll('[data-k]').forEach(i=>a[i.dataset.k]=i.value.trim());if(!a.company){el.querySelector('[data-k=company]').focus();return}a.ok=true;commit('island')}}},
 /* ---- final (both) ---- */
 send:{icon:'check',q:'Last stop: where do we send your options?',note:'boarding now',done:()=>false,html:()=>'<div class="sendBox"></div>',bind:(el,side)=>mountForm(el.querySelector('.sendBox'),{side,inline:true})}
};
const FLOWS={
 world:{holiday:['who','vibe','when','budget','match','send'],flight:['flight','send'],visa:['vwhere','vwhy','send'],pilgrim:['pwhere','pgroup','send'],study:['study','send'],surprise:['spin','send']},
 island:{route:['iwho','iwhen','iroute','send'],tours:['iwho','iwhen','itours','send'],stay:['istay','iwho','send'],combo:['icombo','iwho','iwhen','send'],events:['ievent','iwhen','send'],agent:['iagent','send']}
};
function bindStep(el,id,fn){const s=el.querySelector(`[data-step="${id}"]`);if(s)s.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>fn(+b.dataset.d))}
function stageEl(key,side){const st=STAGES[key];const d=document.createElement('section');d.className='stage';d.dataset.key=key;
 d.innerHTML=`<span class="pin">${ic(st.icon)}</span><div class="q"><h3>${esc(st.q)}</h3>${st.note?`<span class="note">${esc(st.note)}</span>`:''}<span class="ans"><span></span><button type="button" data-chg>${ic('edit')}Change</button></span></div>${st.hint?`<p class="hint">${esc(st.hint)}</p>`:''}<div class="sBodyX">${st.html()}</div>`;
 st.bind(d,side);d.querySelector('[data-chg]').onclick=()=>{d.parentElement.querySelectorAll('.stage.open').forEach(x=>x.classList.remove('open'));d.classList.add('open');reveal(d)};setAns(d);return d}
function setAns(d){const f=SUM[d.dataset.key];const a=d.querySelector('.ans span');if(a)a.textContent=f?(f()||''):''}
function refreshStage(d,side){const st=STAGES[d.dataset.key];const b=d.querySelector('.sBodyX');if(d.dataset.key==='send')return;if(ISLE_GRID&&b.contains(ISLE_GRID))ISLE_HOME.appendChild(ISLE_GRID);b.innerHTML=st.html();st.bind(d,side);setAns(d)}
const lbl=(list,k)=>(list.find(x=>x[0]===k)||[])[1]||'';
const SUM={who:()=>lbl(WHO,J.world.who),vibe:()=>J.world.vibe.map(v=>lbl(VIBE,v)).join(', '),when:()=>`${J.world.month} · ${J.world.nights} nights`,budget:()=>lbl(BUDGET,J.world.budget),match:()=>J.world.destName,
 flight:()=>{const f=J.world.fl;return `${f.type} · ${f.from.replace(/ \(.*\)/,'')} → ${f.to} · ${f.dep||'Flexible dates'} · ${f.ad+f.ch+f.inf} pax`},vwhere:()=>J.world.visa.country,vwhy:()=>J.world.visa.purpose,pwhere:()=>J.world.pil,pgroup:()=>`${J.world.size} people · ${J.world.month}`,study:()=>J.world.study,spin:()=>J.world.destName,
 iwho:()=>lbl(IWHO,J.island.who),iwhen:()=>`${J.island.month} · ${J.island.nights} nights`,iroute:()=>J.island.route.length?J.island.route.map(id=>(PL.find(p=>p.id===id)||{}).name).join(' → '):'A planner suggests the route',itours:()=>(PK.find(p=>p.id===J.island.tour)||{}).title,
 istay:()=>{const t=J.island.stay;return `${t.arrive||'Flexible'} · ${t.nights} nights · ${t.hotel}`},icombo:()=>'Sri Lanka + '+((byC(J.island.combo)||{}).name||''),ievent:()=>`${J.island.ev.type} · ${J.island.ev.guests} guests`,iagent:()=>J.island.ag.company};
const SINGLE=new Set(['who','budget','vwhere','vwhy','pwhere','study','iwho','itours','icombo','match','spin']);
['#stagesWorld','#stagesIsland'].forEach(sel=>{const box=$(sel);box.addEventListener('click',e=>{const st=e.target.closest('.stage.open');if(!st||!SINGLE.has(st.dataset.key))return;if(e.target.closest('[data-v],[data-pick]'))setTimeout(()=>st.classList.remove('open'),0)},true)});
/* show every stage up to the first unanswered one */
function flow(side,jump){
 const box=$(side==='world'?'#stagesWorld':'#stagesIsland'),empty=$(side==='world'?'#emptyWorld':'#emptyIsland');
 const m=J[side].mission;const list=m?FLOWS[side][m]:[];
 empty.hidden=!!m;
 if(box.dataset.m!==m){box.innerHTML='';box.dataset.m=m||''}
 const want=[];for(const k of list){want.push(k);if(!STAGES[k].done())break}
 const have=[...box.children];
 have.forEach((d,i)=>{if(want[i]!==d.dataset.key)d.remove()});
 let newest=null;
 want.forEach((k,i)=>{let d=box.children[i];if(!d){d=stageEl(k,side);box.appendChild(d);newest=d}else refreshStage(d,side)});
 [...box.children].forEach((d,i)=>{const done=STAGES[d.dataset.key].done();d.classList.toggle('done',done&&d.dataset.key!=='send');d.classList.toggle('now',!done);if(!done)d.classList.remove('open');setAns(d)});
 if(newest&&(jump||box.children.length>1))setTimeout(()=>reveal(newest),RM?0:140);
 else if(jump&&box.children[0])setTimeout(()=>reveal(box.children[0]),RM?0:140);
 placeIsle();
 if(window.DeimaLang&&window.DeimaLang.get()!=='en')window.DeimaLang.set(window.DeimaLang.get());
}
function commit(side){save();flow(side,false);renderPass(true)}

/* ---------- world: matches ---------- */
function scored(){
 const w=J.world,mon=monthNum(w.month),who=w.who;
 return C.filter(c=>c.id!=='lk').map(c=>{let s=0;const why=[];
  w.vibe.forEach(v=>{const hit=VTAG[v].some(t=>c.ideal.includes(t))||(c.p||[]).some(p=>p[0]===VICO[v]&&v!=='fun'&&v!=='romance');if(hit){s+=3;why.push(VIBE.find(x=>x[0]===v)[1])}});
  if(mon&&c.best.includes(mon)){s+=2;why.push(`Great in ${MON[mon-1]}`)}
  if(who==='family'&&c.ideal.includes('Families')){s+=2;why.push('Family friendly')}
  if(who==='couple'&&c.ideal.includes('Honeymoon')){s+=2;why.push('Made for two')}
  if(who==='friends'&&(c.ideal.includes('Nightlife')||c.ideal.includes('Value'))){s+=1}
  const h=hours(c);
  if(w.budget==='easy'){if(h<=5){s+=2;why.push(`${c.fly.replace('≈ ','')}`)}if(c.ideal.includes('Value'))s+=1}
  if(w.budget==='treat'&&(c.ideal.includes('Luxury')||c.area==='Europe'))s+=2;
  if(w.nights<=4&&h>8)s-=2;
  return {c,s,why}}).sort((a,b)=>b.s-a.s).slice(0,6);
}
function matchCard(c,why,chosen){if(!c)return '';const pk=Object.entries(PKC).find(([,v])=>v===c.id);
 return `<article class="match${chosen?' chosen':''}" data-c="${c.id}"><div class="pic">${cPh(c)}${pk?'<span class="badge">Ready-made package</span>':''}<span class="fly">${ic('plane','width:14px;height:14px;vertical-align:-2px')} ${esc(c.fly)}</span></div><div class="body"><h4>${esc(c.name)}</h4><p>${esc(c.tag)}</p>${why.length?`<div class="why">${why.slice(0,3).map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''}<div class="mBtns"><button type="button" class="btn line" data-guide="${c.id}">Peek inside</button>${pk?`<button type="button" class="btn line" data-open="${pk[0]}">The package</button>`:''}<button type="button" class="btn" data-pick="${c.id}">${chosen?ic('check')+' Chosen':'This one!'}</button></div></div></article>`}
function matchHTML(){const list=scored();return `<div class="matches">${list.map(x=>matchCard(x.c,x.why,J.world.dest===x.c.id)).join('')}</div><div class="opts"><button type="button" class="opt" data-pick="__planner" aria-pressed="${J.world.dest==='__planner'}">Can't decide. Let a planner choose.</button><button type="button" class="opt" data-to="explore">${ic('globe')} Browse the whole globe</button></div>`}
function bindMatches(el){
 el.querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>EX.guide&&EX.guide(b.dataset.guide));
 el.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>window.DeimaPackages&&window.DeimaPackages.open(b.dataset.open));
 el.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>setDest(b.dataset.pick));
}
function setDest(id){const w=J.world;w.dest=id;w.destName=id==='__planner'?'Planner\'s pick':(byC(id)||{}).name||id;w.pkg=(Object.entries(PKC).find(([,v])=>v===id)||[])[0]||'';commit('world')}
function spin(el){
 const pool=C.filter(c=>c.id!=='lk'),box=el.querySelector('[data-spun]');let n=0;const total=RM?1:14;
 const tick=()=>{const c=pool[Math.floor(Math.random()*pool.length)];box.innerHTML=matchCard(c,['Fate says so'],false);n++;if(n<total)setTimeout(tick,60+n*14);else{box.querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>EX.guide&&EX.guide(b.dataset.guide));box.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>window.DeimaPackages.open(b.dataset.open));box.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>setDest(b.dataset.pick));if(EX.pick)EX.pick(c.id)}};tick();
}
/* ---------- world: flight ---------- */
const isoToday=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`};
function flightHTML(){const f=J.world.fl;
 return `<div class="opts">${['Return','One way','Multi-city'].map(t=>opt(t,t,'',f.type===t,'','data-ft')).join('')}</div>
 <div class="fields"><label class="f">From<input data-k="from" value="${esc(f.from)}" autocomplete="off"></label><label class="f">To<input data-k="to" value="${esc(f.to)}" list="cityList" placeholder="City or country" autocomplete="off"></label>
 <label class="f">Depart<input type="date" data-k="dep" value="${esc(f.dep)}" min="${isoToday()}"></label>${f.type!=='One way'?`<label class="f">${f.type==='Multi-city'?'Last flight':'Return'}<input type="date" data-k="ret" value="${esc(f.ret)}" min="${esc(f.dep||isoToday())}"></label>`:'<span></span>'}
 <label class="f">Cabin<select data-k="cabin">${['Economy','Premium economy','Business','First'].map(o=>`<option${f.cabin===o?' selected':''}>${o}</option>`).join('')}</select></label>
 <label class="f">Bags<select data-k="bags">${['Cabin bag only','1 checked bag','2+ checked bags'].map(o=>`<option${f.bags===o?' selected':''}>${o}</option>`).join('')}</select></label></div>
 <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">${stepper('ad',f.ad,n=>`${n} adult${n>1?'s':''}`)}${stepper('ch',f.ch,n=>`${n} child${n===1?'':'ren'}`)}${stepper('inf',f.inf,n=>`${n} infant${n===1?'':'s'}`)}</div>
 <label class="check" style="margin-top:14px"><input type="checkbox" data-k="flex" ${f.flex?'checked':''}><span><b>Flexible by ±3 days</b> · often the biggest saving</span></label>
 <datalist id="cityList">${C.filter(c=>c.id!=='lk').map(c=>`<option value="${esc(c.name)}">`).join('')}${['Dubai','Doha','Tokyo','Seoul','London','Melbourne','Sydney','Singapore','Kuala Lumpur','Bangkok','Chennai','Delhi','Male','Paris','Rome','Zurich','Istanbul','Toronto','New York'].map(x=>`<option value="${x}">`).join('')}</datalist>
 <div class="next opts"><button type="button" class="btn dark" data-next>Next ${ic('arrow')}</button><button type="button" class="btn line" data-studio="airlines">${ic('plane')} Not sure which airline? Compare</button></div>`}
function bindFlight(el){const f=J.world.fl;
 el.querySelectorAll('[data-ft]').forEach(b=>b.onclick=()=>{f.type=b.dataset.ft;commit('world')});
 el.querySelectorAll('[data-k]').forEach(i=>i.onchange=()=>{f[i.dataset.k]=i.type==='checkbox'?i.checked:i.value.trim();if(i.dataset.k==='dep'&&f.dep){J.world.month=NEXT12.find(m=>m.m===+f.dep.slice(5,7)&&m.y===f.dep.slice(0,4))?.k||''}save();renderPass(true)});
 bindStep(el,'ad',d=>{f.ad=Math.max(1,Math.min(9,f.ad+d));commit('world')});bindStep(el,'ch',d=>{f.ch=Math.max(0,Math.min(8,f.ch+d));commit('world')});bindStep(el,'inf',d=>{f.inf=Math.max(0,Math.min(f.ad,f.inf+d));commit('world')});
 el.querySelector('[data-next]').onclick=()=>{el.querySelectorAll('[data-k]').forEach(i=>f[i.dataset.k]=i.type==='checkbox'?i.checked:i.value.trim());const to=el.querySelector('[data-k=to]');if(!f.to){to.focus();to.placeholder='Where to? Add a destination';return}f.ok=true;commit('world')};
}
/* ---------- world: visa checklist (general guide; the planner confirms the exact list) ---------- */
function visaList(){const v=J.world.visa,p=v.purpose;
 const L=['Passport valid at least 6 months beyond your trip','Recent passport-size photos to spec','Bank statements, usually the last 3–6 months','Letter from your employer or business registration','Flight and hotel bookings (we can hold these for the application)','Travel insurance (required for Schengen)'];
 if(p==='Visiting family')L.push('Invitation letter and the host\'s ID or residence permit');
 if(p==='Business')L.push('Invitation from the company you will visit');
 if(p==='Student')L.push('Offer letter, fee receipts and proof of funds');
 return `<div class="panel2"><h4>${esc(v.country)} · ${esc(p)} visa: what you'll usually need</h4><ul class="ticks">${L.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="small" style="margin-top:12px">${p==='Work'?'Work visas and job placement are handled by our sister company, Deima Consultancy (SLBFE licence no. 3533). We\'ll connect you. ':''}This is a general guide. Your planner confirms the exact list for ${esc(v.country)}, checks every document and books the appointment.</p></div>`}
/* ---------- island ---------- */
function seasonTip(m){const sw=[12,1,2,3,4].includes(m),ea=[5,6,7,8,9].includes(m);return `<div class="panel2" style="display:flex;gap:12px;align-items:flex-start">${ic('sun','width:28px;height:28px;flex:none;color:var(--acc)')}<p style="margin:0">${sw?'<b>Great timing.</b> The south and west coasts and the hill country are at their best. Whale season on the south coast too.':ea?'<b>Head east.</b> Trincomalee, Pasikudah and Arugam Bay shine, and Minneriya\'s elephant gathering peaks around Aug–Sep.':'<b>Shoulder season.</b> Fewer crowds and good prices; we\'ll pick the drier side of the island for you.'}</p></div>`}

/* =================================================================== BOARDING PASS */
function passData(){
 const side=mode==='island'?'island':'world';
 if(side==='world'){const w=J.world,m=w.mission,ms=MISSIONS.world.find(x=>x.k===m);
  let to='???';const F=[];
  if(m==='holiday'||m==='surprise'){to=w.destName||'???';F.push(['Trip',ms?ms.t:''],['Who',(whoOf(WHO,w.who)||[])[1]],['Vibe',w.vibe.map(v=>VIBE.find(x=>x[0]===v)[1]).join(', ')],['When',w.month],['Nights',w.month?String(w.nights):''],['Budget',(BUDGET.find(b=>b[0]===w.budget)||[])[1]])}
  else if(m==='flight'){const f=w.fl;to=f.to||'???';F.push(['Trip',f.type+' flight'],['Depart',f.dep],['Return',f.type==='One way'?'—':f.ret],['Travellers',`${f.ad}A${f.ch?' '+f.ch+'C':''}${f.inf?' '+f.inf+'I':''}`],['Cabin',f.cabin])}
  else if(m==='visa'){to=w.visa.country||'???';F.push(['Trip','Visa'],['Purpose',w.visa.purpose])}
  else if(m==='pilgrim'){to=w.pil?w.pil.split(' ').slice(0,2).join(' '):'???';F.push(['Trip','Group tour'],['Group',w.pil?w.size+' people':''],['When',w.month])}
  else if(m==='study'){to=w.study||'???';F.push(['Trip','Study / work'],['With',w.study])}
  else F.push(['Trip','Pick a mission above']);
  return {from:'CMB',fromL:'Colombo',to:to.length>14?to.slice(0,13)+'…':to,toL:'To',F}}
 const s=J.island,m=s.mission,ms=MISSIONS.island.find(x=>x.k===m),F=[];
 F.push(['Trip',ms?ms.t:'Pick a way to travel']);
 if(m==='combo')F.push(['Plus',(byC(s.combo)||{}).name]);
 if(m==='events')F.push(['Event',s.ev.type],['Guests',s.ev.type?String(s.ev.guests):'']);
 if(m==='agent')F.push(['Agency',s.ag.company]);
 if(m==='stay')F.push(['Arrive',s.stay.arrive],['Nights',s.stay.ok?String(s.stay.nights):''],['Hotels',s.stay.ok?s.stay.hotel:'']);
 if(m!=='agent'&&m!=='events'&&m!=='stay')F.push(['Who',(whoOf(IWHO,s.who)||[])[1]],['Arrive',s.month],['Nights',s.month?String(s.nights):'']);
 if(m==='events')F.push(['When',s.month]);
 if(m==='route'||s.route.length)F.push(['Route',s.route.length?s.route.length+' stops':(s.plannerRoute?'Planner picks':'')]);
 if(m==='tours')F.push(['Tour',(PK.find(p=>p.id===s.tour)||{}).title]);
 return {from:'✈',fromL:'Your city',to:'CMB',toL:'Colombo',F};
}
let lastPass='';
function renderPass(pop){
 const on=mode!=='gate'&&!!(J[mode]&&J[mode].mission)&&!dock.dataset.closed;dock.classList.toggle('show',on);document.body.classList.toggle('hasDock',on);
 if(mode==='gate'||!J[mode])return;
 const p=passData();$('#pFrom').textContent=p.from;$('#pFromL').textContent=p.fromL;$('#pTo').textContent=p.to;$('#pToL').textContent=p.toL;
 const html=p.F.map(([k,v])=>`<div class="pF${v?'':' empty'}"><small>${esc(k)}</small><b>${esc(v||'—')}</b></div>`).join('');
 const box=$('#pFields');const old=[...box.querySelectorAll('.pF b')].map(b=>b.textContent);box.innerHTML=html;
 if(pop&&lastPass)box.querySelectorAll('.pF').forEach((d,i)=>{if(old[i]!==undefined&&old[i]!==d.querySelector('b').textContent)d.classList.add('pop')});lastPass=html;
}
$('#dockX').onclick=()=>{dock.dataset.closed='1';dock.classList.remove('show')};

/* =================================================================== THE FORM (inline final stage + sheet) */
let sheetCtx=null,sheetFocus=null;
function summaryLines(ctx){
 const side=ctx.side||(mode==='island'?'island':'world');const L=[];
 if(ctx.to)L.push(['Request',ctx.to]);
 if(ctx.kind)L.push(['Service',ctx.kind]);
 if(!ctx.loose&&J[side].mission){const p=(side===mode?passData():null);if(p){L.push(['Route',`${p.from} → ${p.to}`]);p.F.forEach(([k,v])=>{if(v)L.push([k,v])})}}
 if(!ctx.loose&&side==='world'&&J.world.mission==='visa'&&J.world.visa.country)L.push(['Visa',`${J.world.visa.country} · ${J.world.visa.purpose}`]);
 if(!ctx.loose&&side==='island'&&J.island.route.length)L.push(['Stops',J.island.route.map(id=>(PL.find(p=>p.id===id)||{}).name||id).join(' → ')]);
 return L;
}
function paxGuess(side){if(side==='world'){const w=J.world;if(w.mission==='flight')return [w.fl.ad,w.fl.ch];if(w.mission==='pilgrim')return [w.size,0];const x=whoOf(WHO,w.who);return x?[x[3],x[4]]:[2,0]}const s=J.island;if(s.mission==='events')return [s.ev.guests,0];const x=whoOf(IWHO,s.who);return x?[x[3],x[4]]:[2,0]}
function mountForm(box,ctx){
 const side=ctx.side||(mode==='island'?'island':'world'),me=J.me,lines=summaryLines(ctx),island=side==='island';
 const [a0,k0]=paxGuess(side);ctx.ad=ctx.ad??a0;ctx.ch=ctx.ch??k0;
 if(island&&me.cc==='+94'&&!me.phone)me.cc='+44';
 const loose=!!ctx.loose;
 box.innerHTML=`<form novalidate class="jForm">
 ${ctx.inline&&lines.length?`<div class="panel2" style="margin:14px 0 4px"><h4>Your boarding pass</h4><div class="why" style="margin-top:6px">${lines.map(([k,v])=>`<span>${esc(k)}: ${esc(v)}</span>`).join('')}</div></div>`:''}
 <div class="fields">
  ${loose?`<label class="f span2">Where to, or what do you need?<input name="to" value="${esc(ctx.to||'')}" placeholder="${island?'e.g. 10 days in Sri Lanka with a driver':'e.g. Japan in April, or a UK visit visa'}"></label>
  <label class="f">When<input name="date" type="date" min="${isoToday()}" value="${esc(ctx.date||'')}"></label>`:''}
  ${loose||side==='world'&&J.world.mission!=='flight'&&J.world.mission!=='visa'||island&&J.island.mission!=='agent'?`<div class="${loose?'':'span2'}"><span class="f" style="display:block;font-size:13px;font-weight:700;color:var(--soft)">Travellers</span><div style="display:flex;gap:8px;flex-wrap:wrap">${stepper('fa',ctx.ad,n=>`${n} adult${n>1?'s':''}`)}${stepper('fk',ctx.ch,n=>`${n} child${n===1?'':'ren'}`)}</div></div>`:''}
  <label class="f">Your name<input name="name" autocomplete="name" value="${esc(me.name)}" required></label>
  ${island?`<label class="f">You live in<select name="home"><option value="">Choose…</option>${HOMES.map(h=>`<option${me.home===h?' selected':''}>${h}</option>`).join('')}</select></label>`:`<label class="f">Email<input name="email" type="email" autocomplete="email" value="${esc(me.email)}" placeholder="Phone or email, at least one"></label>`}
  <label class="f">WhatsApp / phone<div class="phoneRow"><select name="cc" aria-label="Country code">${CCS.map(([c,n])=>`<option value="${c}"${me.cc===c?' selected':''}>${c?c+' '+n:n}</option>`).join('')}</select><input name="phone" type="tel" autocomplete="tel-national" value="${esc(me.phone)}" placeholder="${island?'7700 900123':'77 123 4567'}"></div></label>
  ${island?`<label class="f">Email<input name="email" type="email" autocomplete="email" value="${esc(me.email)}" placeholder="Phone or email, at least one"></label>`:''}
  <div class="span2"><span class="f" style="display:block;font-size:13px;font-weight:700;color:var(--soft)">Best way to reach you</span><div class="reach">${['WhatsApp','Call','Email'].map(r=>`<button type="button" data-r="${r}" aria-pressed="${me.reach===r}">${r}</button>`).join('')}</div></div>
  <label class="f span2">Anything else? (optional)<textarea name="notes" placeholder="Special occasions, must-sees, diets, a budget figure…">${esc(me.notes)}</textarea></label>
 </div>
 <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
 <div class="sAct"><button class="btn" type="submit">${ic('plane')} Send to a Deima planner</button><span class="small">Free, no obligation. We reply the same working day.</span></div>
 <p class="stat" hidden role="status" aria-live="polite"></p>
 <p class="small" style="margin:10px 0 0">By sending, you agree Deima Travels may contact you about this request.</p></form>`;
 const f=box.querySelector('form');
 bindStep(f,'fa',d=>{ctx.ad=Math.max(1,Math.min(500,ctx.ad+d));f.querySelector('[data-step=fa] b').textContent=`${ctx.ad} adult${ctx.ad>1?'s':''}`});
 bindStep(f,'fk',d=>{ctx.ch=Math.max(0,Math.min(20,ctx.ch+d));f.querySelector('[data-step=fk] b').textContent=`${ctx.ch} child${ctx.ch===1?'':'ren'}`});
 f.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{me.reach=b.dataset.r;f.querySelectorAll('[data-r]').forEach(x=>x.setAttribute('aria-pressed',x===b));save()});
 f.querySelectorAll('input,select,textarea').forEach(i=>{if(['name','email','phone','cc','home','notes'].includes(i.name))i.addEventListener('change',()=>{me[i.name]=i.value.trim();save()})});
 f.addEventListener('submit',e=>{e.preventDefault();send(f,ctx,box)});
}
function request(f,ctx){
 const side=ctx.side||(mode==='island'?'island':'world'),val=n=>{const el=f.elements[n];return el?String(el.value||'').trim():''};
 const me=J.me;['name','email','phone','cc','home','notes'].forEach(k=>{if(f.elements[k])me[k]=val(k)});save();
 const phone=me.phone?`${me.cc} ${me.phone}`.trim():'';
 let source='quick-quote',services=[],dest='',origin='',travelDate='',travelMonth='',nights=0,style='',notes=[],itinerary=[],note2='';
 const w=J.world,s=J.island;
 if(ctx.loose){services=[ctx.kind||(side==='island'?'Sri Lanka tour':'Travel enquiry')];dest=val('to')||ctx.to||'';travelDate=val('date');origin=side==='island'?(me.home||''):'Colombo (CMB)'}
 else if(side==='world'){origin='Colombo (CMB)';travelMonth=w.month==='Flexible'?'':w.month;
  if(w.mission==='holiday'||w.mission==='surprise'){source='custom-quote';services=['Flights','Hotels'];dest=w.destName||'Open to ideas';nights=w.nights;style={easy:'Budget',comfort:'Comfort',treat:'Luxury'}[w.budget]||'';notes.push(`Vibe: ${w.vibe.map(v=>VIBE.find(x=>x[0]===v)[1]).join(', ')||'—'}`);if(w.pkg)notes.push(`Interested in package: ${(PK.find(p=>p.id===w.pkg)||{}).title}`)}
  if(w.mission==='flight'){const fl=w.fl;services=['Flights'];origin=fl.from;dest=fl.to;travelDate=fl.dep;travelMonth='';notes.push(`${fl.type}${fl.ret&&fl.type!=='One way'?`, back ${fl.ret}`:''} · ${fl.cabin} · ${fl.bags}${fl.inf?` · ${fl.inf} infant(s)`:''}${fl.flex?' · flexible ±3 days':''}`)}
  if(w.mission==='visa'){services=['Visa'];dest=w.visa.country;notes.push(`Visa purpose: ${w.visa.purpose}`)}
  if(w.mission==='pilgrim'){source='custom-quote';services=['Flights','Hotels','Tours'];dest=w.pil;notes.push(`Group of ${w.size}`)}
  if(w.mission==='study'){services=[w.study];dest=w.study;notes.push('Lead for Deima Group: '+w.study)}}
 else{origin=me.home||'';dest='Sri Lanka';travelMonth=s.month;nights=s.nights;
  if(s.mission==='route'){source='trip-builder';services=['Hotels','Transfers','Tours'];const r=s.route.map(id=>PL.find(p=>p.id===id)).filter(Boolean);
   if(r.length){const per=Math.max(1,Math.round(s.nights/r.length));let day=1;itinerary=r.map(p=>{const it={day,date:'',title:p.name,activities:p.acts.slice(0,3).map(a=>a[0])};day+=per;return it});dest='Sri Lanka: '+r.map(p=>p.name).join(', ')}
   else notes.push('Planner to suggest the route');if(s.ints.length)notes.push('Interests: '+s.ints.map(k=>INT[k][0]).join(', '))}
  if(s.mission==='tours'){source='custom-quote';services=['Holiday package'];const p=PK.find(p=>p.id===s.tour);dest=p?`${p.title} (${p.where})`:'Sri Lanka tour'}
  if(s.mission==='stay'){services=['Hotels','Transfers'];travelDate=s.stay.arrive;travelMonth=s.stay.arrive?'':s.month;nights=s.stay.nights;style=s.stay.hotel;notes.push(`${s.stay.driver} · ${s.stay.pickup}${s.stay.places?` · Stays: ${s.stay.places}`:''}`)}
  if(s.mission==='combo'){source='custom-quote';services=['Hotels','Transfers','Flights'];const c=byC(s.combo);dest=`Sri Lanka + ${c?c.name:''}`}
  if(s.mission==='events'){services=['Events / MICE'];notes.push(`${s.ev.type} · about ${s.ev.guests} guests`)}
  if(s.mission==='agent'){services=['Partnership (B2B)'];const a=s.ag;dest='Sri Lanka ground handling';nights=0;notes.push(`Agency: ${a.company}${a.country?`, ${a.country}`:''} · ${a.volume||'volume not given'} clients/yr · ${a.markets.join(', ')||'—'}`)}}
 if(ctx.kind&&!ctx.loose&&!services.includes(ctx.kind))services.unshift(ctx.kind);
 if(ctx.to&&!ctx.loose)notes.unshift('Asked about: '+ctx.to);
 if(ctx.paxNote)notes.push('Travellers: '+ctx.paxNote);if(ctx.budget)notes.push('Budget: '+ctx.budget);
 if(me.notes)notes.push(me.notes);
 const lines=summaryLines(ctx);
 const summary=`Hello Deima Travels,\nI'd like help with a ${side==='island'?'trip to Sri Lanka':'trip abroad'}.\n${(ctx.loose?[['Request',dest||'—'],['Date',travelDate||'Flexible']]:lines).map(([k,v])=>`${k}: ${v}`).join('\n')}\nTravellers: ${ctx.ad} adult(s)${ctx.ch?`, ${ctx.ch} child(ren)`:''}\nName: ${me.name}\nPhone: ${phone||'—'}\nEmail: ${me.email||'—'}${me.home?`\nLives in: ${me.home}`:''}\nReach me by: ${me.reach}${notes.length?`\nNotes: ${notes.join(' | ')}`:''}`;
 return {source,input:{honeypot:val('website'),
  customer:{name:me.name,email:me.email,phone,whatsapp:me.reach==='WhatsApp'?phone:'',countryOfResidence:side==='island'?me.home:'Sri Lanka',preferredContact:me.reach},
  trip:{services,origin,destination:dest,travelDate,travelMonth,flexibleDays:(side==='world'&&J.world.mission==='flight'&&J.world.fl.flex)?3:0,nights,adults:ctx.ad,children:ctx.ch,travellersNote:`${side==='island'?'Inbound':'Outbound'} · ${(side==='island'?MISSIONS.island:MISSIONS.world).find(m=>m.k===J[side].mission)?.t||'Quick enquiry'}`,style,budget:{amount:0,currency:''},notes:notes.join(' | ')},
  itinerary,summaryText:summary}};
}
async function send(f,ctx,box){
 const stat=f.querySelector('.stat'),btn=f.querySelector('[type=submit]');
 if(!window.DeimaQuote){stat.hidden=false;stat.textContent='The form could not load. Please WhatsApp us on '+DESK.show;return}
 const {source,input}=request(f,ctx);btn.disabled=true;
 const {payload,result}=await window.DeimaQuote.submit(source,input,stat);btn.disabled=false;
 if(result.invalid){const n=f.elements.name;if(!n.value)n.focus();else f.elements.phone.focus();return}
 const wa=ctx.wa||null,waNum=wa?wa.wa:DESK.wa,waName=wa?wa.name:'Deima Travels';
 const waText=`Hi ${wa?wa.name:'Deima Travels'}, I just sent a request (${payload.reference}).\n`+payload.summaryText.split('\n').slice(1,6).join('\n');
 const sent=result.ok,demo=result.demo;
 box.innerHTML=`<div class="done2"><div class="stamp"><span>${sent?'SENT':'READY'}<small>${esc(payload.reference)}</small></span></div>
  <h4>${sent?'You\'re on the list!':'Almost there!'}</h4>
  <p>${sent?`Your reference is <b>${esc(payload.reference)}</b>. A Deima travel planner will reply the same working day, by ${esc(J.me.reach)}.`:demo?`This preview isn't connected to Deima's system yet, so nothing was sent. Send it on WhatsApp or copy it below (reference ${esc(payload.reference)}).`:`We couldn't send it automatically. Send it on WhatsApp or copy it below (reference ${esc(payload.reference)}).`}</p>
  <pre>${esc(`Reference: ${payload.reference}\n`+payload.summaryText)}</pre>
  <div class="sAct"><a class="btn wa" href="https://wa.me/${waNum}?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener">${ic('wa')} ${sent?'Continue':'Send'} on WhatsApp${wa?' with '+esc(waName):''}</a><button type="button" class="btn line" data-copy>Copy</button><button type="button" class="btn line" data-again>Plan another trip</button></div>
  <p class="small" data-copied style="margin-top:8px">WhatsApp ${DESK.show} · ${DESK.mail}</p></div>`;
 box.querySelector('[data-copy]').onclick=()=>{const t=box.querySelector('pre').textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>box.querySelector('[data-copied]').textContent='Copied. Paste it into WhatsApp or email.').catch(()=>box.querySelector('[data-copied]').textContent='Select the text above to copy it.')};
 box.querySelector('[data-again]').onclick=()=>{closeSheet();const side=ctx.side||mode;if(side==='world'||side==='island'){J[side]=fresh()[side];save();renderMissions();flow(side);renderPass();goTo($('#'+side)||document.body)}};
 reveal(box);
}
/* ---------- sheet ---------- */
function openSheet(ctx){
 const side=mode==='island'?'island':(mode==='world'?'world':(ctx.side||'world'));
 ctx=Object.assign({side},ctx);
 if(!J[side].mission||mode==='gate'||ctx.to)ctx.loose=true;
 if(ctx.to&&J[side].mission&&!ctx.kind){ctx.loose=true}
 sheetCtx=ctx;sheetFocus=document.activeElement;
 const lines=ctx.loose?[]:summaryLines(ctx);
 $('#sheetBox').innerHTML=`<div class="sHead"><button type="button" class="x" data-x aria-label="Close">×</button><span class="script">Boarding gate</span><h3 id="sheetT">${ctx.to?esc(ctx.to):'Where should we send your options?'}</h3><p>${ctx.wa?`Send your details first, then continue on WhatsApp with ${esc(ctx.wa.name)}.`:'A real person in Colombo reads every request. Free, no obligation.'}</p>${lines.length?`<div class="stub">${lines.slice(0,8).map(([k,v])=>`<span><b>${esc(k)}</b>${esc(v)}</span>`).join('')}</div>`:''}</div><div class="sBody"></div>`;
 mountForm($('#sheetBox .sBody'),ctx);
 $('#sheet').hidden=false;document.documentElement.style.overflow='hidden';
 $('#sheetBox [data-x]').onclick=closeSheet;
 setTimeout(()=>{const n=$('#sheetBox [name=to]')&&!ctx.to?$('#sheetBox [name=to]'):$('#sheetBox [name=name]');n&&n.focus()},60);
 if(window.DeimaLang&&window.DeimaLang.get()!=='en')window.DeimaLang.set(window.DeimaLang.get());
}
function closeSheet(){if($('#sheet').hidden)return;$('#sheet').hidden=true;document.documentElement.style.overflow='';if(sheetFocus&&sheetFocus.focus)sheetFocus.focus()}
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet')closeSheet()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#sheet').hidden)closeSheet()});
/* the packages, country guides and globe call this */
window.DeimaQQ=(to,opts)=>{const o=opts||{};openSheet({to:to||'',kind:o.kind||'',wa:o.wa||null})};

/* =================================================================== ISLAND MAP */
const K=150,CX=Math.cos(7.8*Math.PI/180),X=lon=>(lon-79.5)*K*CX+10,Y=lat=>(9.95-lat)*K+10;
const LBL={negombo:'l',colombo:'l',bentota:'l',galle:'l',mirissa:'b',kandy:'l',dambulla:'l',sigiriya:'u',polonnaruwa:'r',minneriya:'u',anuradhapura:'l',wilpattu:'l',jaffna:'r',trinco:'r',pasikudah:'r',arugam:'r',yala:'r',udawalawe:'l',ella:'r',nuwaraeliya:'l',tangalle:'r'};
let selPlace=null;
function buildMap(){
 const svg=$('#lkMap');if(!svg||!PL.length)return;
 const lt=(p)=>{const s=LBL[p.id]||'r',x=X(p.lon),y=Y(p.lat);return s==='l'?[x-12,y+4,'end']:s==='u'?[x,y-14,'middle']:s==='b'?[x,y+24,'middle']:[x+12,y+4,'start']};
 svg.innerHTML=`<path class="lkLand" d="${window.LK_PATH||''}"/><path class="routeLine" id="rLine" d=""/>`+PL.map(p=>{const [tx,ty,an]=lt(p);return `<g class="pt" tabindex="0" role="button" data-p="${p.id}" aria-label="${esc(p.name)}"><circle class="o" cx="${X(p.lon)}" cy="${Y(p.lat)}" r="13"/><circle class="i" cx="${X(p.lon)}" cy="${Y(p.lat)}" r="6"/><text x="${tx}" y="${ty}" text-anchor="${an}">${esc(p.name.replace(' & Weligama',''))}</text></g>`}).join('')+`<g aria-hidden="true"><circle cx="${X(79.88)}" cy="${Y(7.18)}" r="5" fill="#fff"/><use href="#i-plane" x="${X(79.88)-30}" y="${Y(7.18)-9}" width="18" height="18" style="color:#fff" transform="rotate(-30 ${X(79.88)-21} ${Y(7.18)})"/></g>`;
 svg.querySelectorAll('.pt').forEach(g=>{const go=()=>{selPlace=g.dataset.p;syncMap()};g.addEventListener('click',go);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})});
 $('#intChips').innerHTML=Object.entries(INT).map(([k,[l,i]])=>`<button type="button" data-int="${k}" aria-pressed="false">${ic(i,'width:18px;height:18px')}${esc(l)}</button>`).join('');
 $$('#intChips [data-int]').forEach(b=>b.onclick=()=>{const a=J.island.ints,i=a.indexOf(b.dataset.int);i>=0?a.splice(i,1):a.push(b.dataset.int);save();syncMap();renderPass(true)});
 $('#monChips').innerHTML=MON.map((m,i)=>`<button type="button" data-mon="${i+1}" aria-pressed="false" aria-label="${m}">${m}</button>`).join('');
 $$('#monChips [data-mon]').forEach(b=>b.onclick=()=>{const m=+b.dataset.mon;const cur=monthNum(J.island.month);J.island.month=cur===m?'':(NEXT12.find(x=>x.m===m)||{}).k||'';save();syncMap();flow('island');renderPass(true)});
 selPlace=J.island.route[0]||'sigiriya';syncMap();
}
/* the map lives in its own section, and moves into the route question while that question is open */
const ISLE_GRID=$('.isleGrid'),ISLE_HOME=ISLE_GRID&&ISLE_GRID.parentElement;
function placeIsle(){if(!ISLE_GRID)return;const st=$('#stagesIsland .stage[data-key=iroute]'),live=st&&(!st.classList.contains('done')||st.classList.contains('open'));
 const slot=live&&st.querySelector('.mapSlot');
 if(slot){if(ISLE_GRID.parentElement!==slot)slot.appendChild(ISLE_GRID)}else if(ISLE_GRID.parentElement!==ISLE_HOME)ISLE_HOME.appendChild(ISLE_GRID);
 $('#isle').classList.toggle('lent',!!slot)}
function syncMap(){
 const s=J.island,mon=monthNum(s.month),ints=s.ints;
 $$('#intChips [data-int]').forEach(b=>b.setAttribute('aria-pressed',ints.includes(b.dataset.int)));
 $$('#monChips [data-mon]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mon===mon));
 $$('#lkMap .pt').forEach(g=>{const p=PL.find(x=>x.id===g.dataset.p);const fit=(!ints.length||p.tags.some(t=>ints.includes(t)))&&(!mon||p.best.includes(mon));g.classList.toggle('hit',fit&&(ints.length>0||mon>0));g.classList.toggle('dim',!fit);g.classList.toggle('in',s.route.includes(p.id));g.setAttribute('aria-pressed',s.route.includes(p.id))});
 const pts=[[X(79.88),Y(7.18)],...s.route.map(id=>PL.find(p=>p.id===id)).filter(Boolean).map(p=>[X(p.lon),Y(p.lat)])];
 $('#rLine').setAttribute('d',pts.length>1?'M'+pts.map(p=>p.map(n=>n.toFixed(1)).join(' ')).join(' L'):'');
 const p=PL.find(x=>x.id===selPlace)||PL[0];
 if(p){const inR=s.route.includes(p.id);
  $('#placeCard').innerHTML=`<div class="pic">${pPh(p)}</div><div class="body"><span class="reg">${esc(p.reg)}</span><h4>${esc(p.name)}</h4><p>${esc(p.desc)}</p><div class="best" aria-label="Best months">${MON.map((m,i)=>`<i class="${p.best.includes(i+1)?'on':''}${mon===i+1?' now':''}" title="${m}">${m[0]}</i>`).join('')}</div><div class="acts">${p.acts.map(a=>`<span>${esc(a[0])}</span>`).join('')}</div><div class="mBtns"><button type="button" class="btn" data-add="${p.id}">${inR?ic('check')+' On my route':'Add to my route'}</button>${inR?`<button type="button" class="btn line" data-rm="${p.id}">Remove</button>`:''}</div></div>`;
  $('#placeCard [data-add]').onclick=()=>{if(!inR){s.route.push(p.id);if(!s.mission){s.mission='route';renderMissions()}}s._routeOk=false;save();syncMap();flow('island');renderPass(true);const ok=$('#stagesIsland [data-routeok]');if(ok)ok.disabled=false};
  const rm=$('#placeCard [data-rm]');if(rm)rm.onclick=()=>{s.route=s.route.filter(x=>x!==p.id);save();syncMap();flow('island');renderPass(true)}}
 const names=s.route.map(id=>PL.find(p=>p.id===id)).filter(Boolean);
 $('#routeBox').innerHTML=names.length?`<b style="font:800 16px var(--hf)">My route · ${names.length} stop${names.length>1?'s':''}, starting at the airport</b><ol>${names.map(p=>`<li>${esc(p.name)}<button type="button" data-x="${p.id}" aria-label="Remove ${esc(p.name)}">×</button></li>`).join('')}</ol><div class="rActs"><button type="button" class="btn" data-send>${ic('plane')} Send this route</button><button type="button" class="btn line" data-builder>Fine-tune day by day</button></div>`
  :`<b style="font:800 16px var(--hf)">My route is empty</b><p class="small" style="margin:6px 0 0">Tap a pin, then "Add to my route". Not sure? Pick your interests above and follow the highlighted pins.</p>`;
 $$('#routeBox [data-x]').forEach(b=>b.onclick=()=>{s.route=s.route.filter(x=>x!==b.dataset.x);save();syncMap();flow('island');renderPass(true)});
 const sb=$('#routeBox [data-send]');if(sb)sb.onclick=()=>{if(s.mission!=='route'){s.mission='route';renderMissions()}flow('island');s._routeOk=true;save();flow('island');const st=$('#stagesIsland .stage:last-child');reveal(st||$('#plan-island'))};
 const bb=$('#routeBox [data-builder]');if(bb)bb.onclick=()=>{if(!window.DeimaTrip)return;const d=s.month?`${NEXT12.find(x=>x.k===s.month).y}-${String(monthNum(s.month)).padStart(2,'0')}-10`:undefined;const w=whoOf(IWHO,s.who);s.route.forEach((id,i)=>window.DeimaTrip.open({place:id,date:i?undefined:d,adults:i?undefined:(w?w[3]:undefined)}))};
}

/* =================================================================== BEYOND RAIL, SERVICES, PACK HEADINGS */
function renderBeyond(){const ids=['mv','in','ae','sg','th','my','np','jp'];
 $('#beyondRail').innerHTML=ids.map(byC).filter(Boolean).map(c=>`<button type="button" class="dCard" data-guide="${c.id}">${cPh(c)}<span class="fly">${ic('plane','width:12px;height:12px;vertical-align:-1px')} ${esc(c.fly)}</span><span class="t"><span><b>${esc(c.name)}</b><small>${esc(c.ideal.slice(0,3).join(' · '))}</small></span><span class="rnd acc">${ic('ur')}</span></span></button>`).join('');
 $$('#beyondRail [data-guide]').forEach(b=>b.onclick=()=>EX.guide&&EX.guide(b.dataset.guide));
}
function renderServices(){
 const SV=[['map','Holidays & tours','Ready-made and tailor-made trips: abroad for Sri Lankans, and around the island for visitors.',1],['plane','Air tickets','Fares compared across airlines for one-way, return and multi-city trips. Date changes handled.'],['pass','Visas','Forms, documents and appointments prepared and checked before you file.'],['bed','Hotels & transfers','Stays matched to your budget and plan, with airport pickups and chauffeur guides.'],['office','Corporate & MICE','Company trips, conferences, incentives and destination weddings.'],['hand','Travel agents','Ground handling in Sri Lanka for overseas agents and tour operators.']];
 $('#svcs').innerHTML=SV.map(s=>`<div class="svc"><span class="cIc">${ic(s[0])}</span><span><b>${s[1]}</b><p>${s[2]}</p></span></div>`).join('');
}
function setPackHead(){const isl=mode==='island';
 $('#packKick').textContent=isl?'Tried, tested, tweakable':'Smart packages';
 $('#packT').innerHTML=isl?'Ready-made <span class="grad">Sri Lanka tours</span>':'Curated trips for <span class="grad">every explorer</span>';$('#packKick').textContent=isl?'Tried, tested, tweakable':'Smart packages';
 $('#packL').textContent=isl?'Suggested routes with a car and guide. Tap for the day-by-day plan and map; we tailor every one.':'Fixed dates, flights sorted. Tap for the full itinerary and map.';}

/* =================================================================== TABS */
function tab(k){$$('.tabs2 [data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===k));$$('.tabP').forEach(p=>p.hidden=p.dataset.panel!==k);if(k==='globe')window.dispatchEvent(new Event('resize'))}
$$('.tabs2 [data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
document.addEventListener('click',e=>{if(e.target.closest('[data-xmas]')&&window.DeimaPackages)window.DeimaPackages.open('bkk')});

/* =================================================================== CHRISTMAS (December only, quiet) */
const XD=new Date(NOW.getFullYear(),11,23),isXmas=NOW.getMonth()===11&&NOW.getDate()<=22&&PK.some(p=>p.id==='bkk');
const daysTo=Math.ceil((XD-new Date(NOW.getFullYear(),NOW.getMonth(),NOW.getDate()))/864e5);
const xCount=daysTo>1?`${daysTo} <span>days to departure</span>`:daysTo===1?'<span>Departs tomorrow</span>':'<span>Now travelling</span>';
function xmas(){
 const bar=$('#xmasBar');bar.hidden=!(isXmas&&mode==='world');$('#xmasCount').innerHTML=xCount;
 const card=$('.pk[data-pk="bkk"]'),art=card&&card.querySelector('.pkArt');if(!art||art.querySelector('.xmasTag')||!isXmas)return;
 card.classList.add('xmas');
 art.insertAdjacentHTML('beforeend',`<div class="xmasTag" aria-hidden="true"><svg><use href="#i-spark"/></svg><span><b>Christmas departure</b><small>${xCount}</small></span></div>`);
}

/* =================================================================== HERO FINDER, PLAN BAND, SIGNPOSTS */
function initFinders(){
 $$('[data-finder]').forEach(f=>{const side=f.dataset.finder,W=side==='world'?WHO:IWHO;
  f.elements.m.innerHTML=MISSIONS[side].map(m=>`<option value="${m.k}">${esc(m.t)}</option>`).join('');
  f.elements.w.innerHTML=`<option value="">Any time</option>`+NEXT12.map(m=>`<option value="${m.k}">${m.k}</option>`).join('');
  f.elements.p.innerHTML=W.map(w=>`<option value="${w[0]}">${esc(w[1])}</option>`).join('');
  f.elements.p.value=side==='world'?'couple':'couple';
  f.addEventListener('submit',e=>{e.preventDefault();const S=J[side],k=f.elements.m.value,mo=f.elements.w.value,w=f.elements.p.value;
   if(S.mission!==k){S.mission=k;if(side==='world'){S.dest='';S.destName='';S.pkg=''}}
   if(mo)S.month=mo;S.who=w;if(side==='world'&&k==='flight'){const x=whoOf(WHO,w);S.fl.ad=x[3];S.fl.ch=x[4]}if(side==='world'&&k==='pilgrim')S.size=Math.max(S.size,whoOf(WHO,w)[3]);
   save();renderMissions();flow(side,true);renderPass(true)});
 });
 const n=(sel,v)=>$$(sel).forEach(x=>x.textContent=v);
 n('[data-stat=countries]',C.length||18);n('[data-stat=places]',PL.length||21);
}
const POSTS={world:[['Beaches','beach'],['Mountains','snow'],['Cities','city'],['Adventure','fun']],island:[['Tea hills','tea'],['Safari','wildlife'],['Beaches','beach'],['Temples','temples']]};
function initPlan(){
 const f=$('#planForm');f.elements.date.min=isoToday();
 f.addEventListener('submit',e=>{e.preventDefault();const to=f.elements.to.value.trim(),pax=f.elements.pax.value,b=f.elements.budget.value;
  openSheet({to:to||(mode==='island'?'A trip around Sri Lanka':'A trip abroad'),kind:mode==='island'?'Sri Lanka tour':'Holiday package',date:f.elements.date.value,paxNote:pax,budget:b})});
 drawPosts();
}
function drawPosts(){const side=mode==='island'?'island':'world';
 $('#posts').innerHTML=POSTS[side].map(([l,k])=>`<button type="button" class="post" data-post="${k}">${esc(l)}</button>`).join('');
 $$('#posts [data-post]').forEach(b=>b.onclick=()=>{const k=b.dataset.post;
  if(side==='world'){const w=J.world;w.mission='holiday';if(!w.vibe.includes(k))w.vibe=[k];w._vibeOk=true;save();renderMissions();flow('world',true);renderPass(true)}
  else{const s=J.island;if(!s.ints.includes(k))s.ints.push(k);save();syncMap();reveal(ISLE_GRID)}});
}

/* =================================================================== SIGNATURE TIMELINE (inbound) */
function renderTimeline(){const box=$('#tlDays'),p=PK.find(x=>x.id==='lka');if(!box||!p)return;
 box.innerHTML=p.days.map((d,i)=>`<li style="--i:${i}"><span class="tlN">${i+1}</span><small>${esc(d.d)}</small><b>${esc(d.t)}</b><span class="tlS">${esc(d.s.map(x=>x[0].split(',')[0].replace(/ \(.*\)/,'')).join(' · '))}</span></li>`).join('');
}
document.addEventListener('click',e=>{const a=e.target.closest('[data-tour-ask]');if(a)openSheet({to:'Sri Lanka Cultural Triangle (6 days)',kind:'Sri Lanka tour'})});
$$('#signature [data-pk]').forEach(b=>b.onclick=()=>window.DeimaPackages&&window.DeimaPackages.open(b.dataset.pk));

/* keep every jump landing exactly under the sticky bar, whatever its height (Christmas bar, phone, app) */
function barH(){const t=$('#topbar');document.documentElement.style.setProperty('--barH',((t&&!t.hidden?t.offsetHeight:0)+8)+'px')}
if(window.ResizeObserver)new ResizeObserver(barH).observe($('#topbar'));addEventListener('resize',barH);

/* =================================================================== RAILS: one row, arrows on wide screens */
function railify(el,head){if(!el||el.classList.contains('hrail'))return;el.classList.add('hrail');
 if(!head)return;const nav=document.createElement('div');nav.className='railNav';
 nav.innerHTML=`<small>Swipe or use the arrows</small><button type="button" class="prev" aria-label="Previous">${ic('arrow')}</button><button type="button" class="next" aria-label="Next">${ic('arrow')}</button>`;
 head.appendChild(nav);const [pv,nx]=nav.querySelectorAll('button');
 const step=()=>Math.max(300,el.clientWidth*.8);
 pv.onclick=()=>el.scrollBy({left:-step(),behavior:RM?'auto':'smooth'});nx.onclick=()=>el.scrollBy({left:step(),behavior:RM?'auto':'smooth'});
 const upd=()=>{pv.disabled=el.scrollLeft<8;nx.disabled=el.scrollLeft+el.clientWidth>=el.scrollWidth-8;nav.hidden=el.scrollWidth<=el.clientWidth+8};
 el.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);setTimeout(upd,300);el._railUpd=upd}
// rails retired in v6: every panel is shown at once
//railify($("#packGrid"),$('#packages .lead')?(()=>{const h=document.createElement('div');h.className='railHead';$('#packages .lead').after(h);return h})():null);

/* =================================================================== INIT */
renderMissions();renderServices();renderBeyond();renderTimeline();buildMap();initFinders();initPlan();
flow('world');flow('island');
/* keep both language pickers in step */
$$('.langPick').forEach(s=>s.addEventListener('change',()=>{const main=$('#langSel');if(s!==main){main.value=s.value;main.dispatchEvent(new Event('change'))}$$('.langPick').forEach(x=>x.value=s.value)}));
const h0=location.hash.replace('#','');
if(h0==='world'||h0==='island'||h0==='mice')show(h0,{keepHash:true});
else if(h0==='visa'){show('world',{noScroll:true,keepHash:true});setTimeout(()=>goTo($('#visa-check')),300)}
else if(['explore','packages','services','contact','tools','isle','plan'].includes(h0)){show(J.mode||'world',{noScroll:true,keepHash:true});setTimeout(()=>goTo($('#'+(h0==='plan'?'plan-'+(J.mode||'world'):h0))),300)}
else show('gate',{keepHash:true});
window.DeimaJourney={show,openSheet,tab,state:()=>J};

/* =================================================================== APP (installable PWA) */
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
if(standalone)document.documentElement.classList.add('isApp');
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
let deferredInstall=null;const hint=$('#appHint'),isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;$$('[data-app]').forEach(b=>b.hidden=false)});
function showHint(){if(standalone)return;hint.hidden=false;
 if(!deferredInstall){$('#ahText').textContent=isIOS?'On iPhone: tap the Share button, then "Add to Home Screen".':'Open your browser menu and choose "Install app" or "Add to Home screen".';$('#ahGo').hidden=true}else $('#ahGo').hidden=false}
document.addEventListener('click',e=>{if(e.target.closest('[data-app]'))showHint()});
$('#ahX').onclick=()=>{hint.hidden=true;try{localStorage.setItem('deimaAppHint','no')}catch(e){}};
$('#ahGo').onclick=async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;hint.hidden=true};
/* offer the app once, on phones, after the visitor has picked a direction */
setTimeout(()=>{let seen='';try{seen=localStorage.getItem('deimaAppHint')||''}catch(e){}if(!standalone&&!seen&&innerWidth<=760&&mode!=='gate'&&(deferredInstall||isIOS))showHint()},20000);
$$('.appNav [data-mode-go],.appNav [data-home]').forEach(b=>b.addEventListener('click',()=>setTimeout(syncNav,50)));
function syncNav(){$$('.appNav button').forEach(b=>b.classList.toggle('on',(b.dataset.modeGo||'')===mode||(b.hasAttribute('data-home')&&mode==='gate')))}
syncNav();addEventListener('popstate',()=>setTimeout(syncNav,50));
setTimeout(xmas,400);
})();
