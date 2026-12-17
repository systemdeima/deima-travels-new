/* Deima Travels motion system. One IntersectionObserver, one rAF scroll loop.
   Adapted from github.com/smr0x/simple-website-animations (MIT): split text, page wipe, glass nav,
   tilt, magnetic, parallax, image reveal, counters, marquee, bento, sticky cards, scroll fill,
   horizontal scroll and cursor spotlight. Text nodes are never split, so i18n.js keeps working. */
(()=>{'use strict';
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement;
const vis=el=>el&&el.offsetParent!==null;
if(!RM)root.classList.add('fx');

/* ------------------------------------------------ reveal observer */
const io=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting){e.target.classList.add('in');e.target._fxIn&&e.target._fxIn();io.unobserve(e.target)}}},{rootMargin:'0px 0px -12% 0px',threshold:.08});
function rise(sel){$$(sel).forEach(el=>{if(el.dataset.fx)return;el.dataset.fx='rise';io.observe(el)})}
function bento(sel){$$(sel).forEach(el=>{if(el.classList.contains('fxBento'))return;el.classList.add('fxBento');[...el.children].forEach((c,i)=>c.style.setProperty('--fx-i',Math.min(i,8)));io.observe(el)})}
function reveal(sel){$$(sel).forEach(el=>{if(el.classList.contains('fxReveal'))return;el.classList.add('fxReveal');io.observe(el)})}

/* ------------------------------------------------ split text, by line (keeps text nodes whole) */
function split(h){
 if(!h||h.classList.contains('fxSplit'))return;
 const parts=[];let cur=[];
 [...h.childNodes].forEach(n=>{if(n.nodeName==='BR'){parts.push(cur);parts.push(n);cur=[]}else cur.push(n)});parts.push(cur);
 let l=0;
 parts.forEach(p=>{if(p.nodeName==='BR')return;if(!p.length||p.every(n=>n.nodeType===3&&!n.nodeValue.trim()))return;
  const line=document.createElement('span');line.className='fxLine';const inner=document.createElement('span');inner.className='fxLi';inner.style.setProperty('--l',l++);
  p[0].parentNode.insertBefore(line,p[0]);line.appendChild(inner);p.forEach(n=>inner.appendChild(n))});
 h.classList.add('fxSplit');
}
function play(h){if(!h||RM)return;h.classList.remove('play');void h.offsetWidth;h.classList.add('play')}
const heads={gate:'.gHead h1',world:'#world .pHero h1',island:'#island .pHero h1',mice:'#mice .mcHero h1'};
function playMode(m){const h=$(heads[m]);if(h){split(h);play(h)}}

/* ------------------------------------------------ page wipe */
let wiping=false;
function wipe(to,swap){
 if(RM||wiping||!document.body){swap();return}
 wiping=true;
 const w=document.createElement('div');w.className='fxWipe';w.dataset.to=to;w.setAttribute('aria-hidden','true');
 w.innerHTML='<i></i><i></i><i></i><i></i><i></i><img class="fxWLogo" src="assets/deima-logo-white.png?v=1" alt="">';
 document.body.appendChild(w);
 const cols=[...w.querySelectorAll('i')],logo=w.querySelector('img');
 const up=cols.map((c,i)=>c.animate([{transform:'translateY(101%)'},{transform:'translateY(0)'}],{duration:460,delay:i*55,easing:'cubic-bezier(.7,0,.3,1)',fill:'forwards'}));
 Promise.all(up.map(a=>a.finished)).then(()=>{
  logo.animate([{opacity:0},{opacity:1}],{duration:160,fill:'forwards'});
  try{swap()}catch(e){console.error(e)}
  setTimeout(()=>{
   logo.animate([{opacity:1},{opacity:0}],{duration:140,fill:'forwards'});
   const out=cols.map((c,i)=>c.animate([{transform:'translateY(0)'},{transform:'translateY(-101%)'}],{duration:480,delay:i*55,easing:'cubic-bezier(.7,0,.3,1)',fill:'forwards'}));
   Promise.all(out.map(a=>a.finished)).then(()=>{w.remove();wiping=false});
  },200);
 });
}

/* ------------------------------------------------ tilt + magnetic */
function tilt(el){
 if(!FINE||RM||el._fxT)return;el._fxT=1;el.classList.add('fxTilt');const g=document.createElement('i');g.className='fxGlare';g.setAttribute('aria-hidden','true');el.appendChild(g);
 el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  el.classList.add('tilting');el.style.setProperty('--ry',((x-.5)*14).toFixed(2)+'deg');el.style.setProperty('--rx',((.5-y)*12).toFixed(2)+'deg');
  el.style.setProperty('--gx',x*100+'%');el.style.setProperty('--gy',y*100+'%')});
 el.addEventListener('pointerleave',()=>{el.classList.remove('tilting');el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')});
}
const mags=new Set();
function magnet(el){if(!FINE||RM||el._fxM)return;el._fxM=1;el.classList.add('fxMag');mags.add(el)}
if(FINE&&!RM)addEventListener('pointermove',e=>{for(const b of mags){if(!vis(b))continue;const r=b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,d=Math.hypot(dx,dy);
 if(d<140){b.classList.add('pull');b.style.transform=`translate(${dx*.28}px,${dy*.32}px)`}else if(b.classList.contains('pull')){b.classList.remove('pull');b.style.transform=''}}},{passive:true});

/* ------------------------------------------------ counters */
function counter(el){
 if(el._fxC)return;const txt=el.textContent;if(!/\d/.test(txt)||/\//.test(txt))return;el._fxC=1;el.classList.add('fxNum');
 if(RM)return;
 const nums=[...txt.matchAll(/\d[\d,]*(\.\d+)?/g)].map(m=>({s:m[0],v:parseFloat(m[0].replace(/,/g,'')),d:(m[1]||'').length-(m[1]?1:0)}));
 const fmt=(n,o)=>{const f=n.toFixed(Math.max(0,o.d));return o.s.includes(',')?Number(f).toLocaleString('en-US',{minimumFractionDigits:Math.max(0,o.d)}):f};
 el._fxIn=()=>{const t0=performance.now(),D=1600;const step=t=>{const p=Math.min(1,(t-t0)/D),k=1-Math.pow(1-p,3);let i=0;
   el.textContent=txt.replace(/\d[\d,]*(\.\d+)?/g,()=>{const o=nums[i++];return fmt(o.v*k,o)});if(p<1)requestAnimationFrame(step);else el.textContent=txt};requestAnimationFrame(step)};
 io.observe(el);
}

/* ------------------------------------------------ scroll loop: nav, parallax, sticky stack, fill, horizontal, marquee, floor manager */
let lastY=scrollY,vel=0,ticking=false,marqX=0;
const par=[];
function addPar(el,speed){if(RM||el._fxP)return;el._fxP=1;el.dataset.speed=speed;par.push(el)}
function frame(){
 ticking=false;const y=scrollY,vh=innerHeight;vel=vel*.8+(y-lastY)*.2;lastY=y;
 document.body.classList.toggle('fxScrolled',y>60);
 // floor manager (phones): one floating thing at a time
 const m=document.body.dataset.mode;
 document.body.classList.toggle('fxPastHero',m!=='gate'&&y>vh*.9);
 document.body.classList.toggle('fxPast2',y>vh*2);
 const dk=$('#dock');document.body.classList.toggle('fxDockOn',!!(dk&&!dk.hidden&&y>vh*.9&&innerWidth<=760));
 if(RM)return;
 if(FINE)for(const el of par){if(!vis(el))continue;const r=el.parentElement.getBoundingClientRect();if(r.bottom<-200||r.top>vh+200)continue;el.style.transform=`translate3d(0,${(-r.top*parseFloat(el.dataset.speed)).toFixed(1)}px,0)`}
 // sticky cards
 const st=$('.mcSteps.fxStack');if(st&&vis(st)&&innerWidth>760){const li=[...st.children];li.forEach((c,i)=>{const nx=li[i+1];if(!nx){c.style.setProperty('--sc',1);c.style.setProperty('--br',1);return}
  const a=c.getBoundingClientRect(),b=nx.getBoundingClientRect(),cover=Math.min(1,Math.max(0,1-(b.top-a.top)/Math.max(1,a.height)));c.style.setProperty('--sc',(1-cover*.08).toFixed(3));c.style.setProperty('--br',(1-cover*.35).toFixed(3))})}
 // scroll fill
 $$('.fxFill').forEach(el=>{if(!vis(el))return;const r=el.getBoundingClientRect(),p=Math.min(1,Math.max(0,(vh*.85-r.top)/(r.height+vh*.35)));el.style.setProperty('--fill',(p*100).toFixed(1)+'%')});
 // horizontal scroll
 const sg=$('#signature.fxHz');if(sg&&vis(sg)&&innerWidth>=1100){const tr=$('.fxHzTrack',sg),row=$('.tlDays',sg);if(tr&&row){const r=tr.getBoundingClientRect(),span=tr.offsetHeight-(vh-(parseFloat(getComputedStyle(root).getPropertyValue('--barH'))||96)),p=Math.min(1,Math.max(0,-r.top/Math.max(1,span)));
  const max=Math.max(0,row.scrollWidth-row.parentElement.clientWidth);row.style.setProperty('--hx',(-max*p).toFixed(1)+'px');row.style.setProperty('--hp',p.toFixed(3));[...row.children].forEach((c,i,a)=>c.classList.toggle('on',p>=i/(a.length)-.02))}}
}
function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(frame)}}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);
// marquee: constant drift, faster with scroll speed, reverses when scrolling up
function marquee(){
 if(RM)return;let dir=1,t0=performance.now();
 const loop=t=>{const dt=Math.min(50,t-t0);t0=t;const rail=$('.logoRail.fxMarq .rail');
  if(rail&&vis(rail)){if(Math.abs(vel)>.5)dir=vel>0?1:-1;const sp=(.04+Math.min(.5,Math.abs(vel)*.02))*dir;const half=rail.scrollWidth/2||1;marqX=(marqX-sp*dt)%half;if(marqX>0)marqX-=half;rail.style.transform=`translate3d(${marqX.toFixed(1)}px,0,0)`}
  requestAnimationFrame(loop)};requestAnimationFrame(loop);
}

/* ------------------------------------------------ cursor spotlight */
function spot(el){if(!FINE||RM||!el||el._fxS)return;el._fxS=1;el.classList.add('fxSpot');
 el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--sx',e.clientX-r.left+'px');el.style.setProperty('--sy',e.clientY-r.top+'px');el.style.setProperty('--so',1)});
 el.addEventListener('pointerleave',()=>el.style.setProperty('--so',0))}

/* ------------------------------------------------ horizontal timeline setup */
function hz(){
 const sg=$('#signature'),row=$('#tlDays');if(!sg||!row||sg._fxH)return;sg._fxH=1;
 if(innerWidth>=1100&&!RM){
  const wrap=$('.wrap',sg);const track=document.createElement('div');track.className='fxHzTrack';const stick=document.createElement('div');stick.className='fxHzStick';
  wrap.parentNode.insertBefore(track,wrap);track.appendChild(stick);stick.appendChild(wrap);sg.classList.add('fxHz');
 }else row.classList.add('fxSwipe');
}

/* ------------------------------------------------ wire everything (also re-run when content renders late) */
function wire(){
 split($('.gHead h1'));
 rise('.mHead,.tlHead,.isleHead,.taL,.pTalk,#visa-check .vForm,.mcRfpB .wrap>*');
 bento('#svcs,.taFeat,#know,.mcGrid4,.mcProgs,.route3,.mcPills,.mcTrustG');
 reveal('.whyArt,.frames .frame');
 $$('.stats b').forEach(counter);$$('.mcStats b').forEach(counter);
 $$('.door').forEach(tilt);$$('#packGrid .pk, #packGrid > *').forEach(tilt);
 $$('.gHead~.doors .dCta, .hActs .btn.acc, .hActs .btn.gold, .finder .go, .mcHIn .btn.acc, .top .btn.acc').forEach(magnet);
 $$('.wHero .slides, .iHero .slides, .mcBg, .planBg').forEach(el=>addPar(el,.18));
 $$('.iHero .frame.f1').forEach(el=>addPar(el,-.08));$$('.iHero .frame.f2').forEach(el=>addPar(el,-.16));$$('.iHero .frame.f3').forEach(el=>addPar(el,-.04));
 const lr=$('#logoRail');if(lr&&lr.firstElementChild&&!lr.classList.contains('fxMarq')){lr.classList.add('fxMarq')}
 const st=$('#mice .mcSteps');if(st&&!st.classList.contains('fxStack')){st.classList.add('fxStack');[...st.children].forEach((c,i)=>c.style.setProperty('--fx-i',i))}
 const why=$('#mcWhy h2');if(why&&!RM&&!why.classList.contains('fxFill')){const p=why.parentElement.querySelector('p');(p||why).classList.add('fxFill')}
 spot($('#mcExp'));hz();onScroll();
}
let mqStarted=false;
function boot(){wire();if(!mqStarted){mqStarted=true;marquee()}playMode(document.body.dataset.mode||'gate')}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
let wt;new MutationObserver(()=>{clearTimeout(wt);wt=setTimeout(wire,250)}).observe(document.documentElement,{childList:true,subtree:true});

/* ------------------------------------------------ 3D globe: lazy, desktop only, not with reduced motion or data saver */
function wantGlobe(){
 if(RM||!FINE||innerWidth<900)return false;
 const c=navigator.connection;if(c&&(c.saveData||/2g/.test(c.effectiveType||'')))return false;
 if((navigator.hardwareConcurrency||4)<2||(navigator.deviceMemory&&navigator.deviceMemory<4))return false;
 try{const cv=document.createElement('canvas');if(!(cv.getContext('webgl')||cv.getContext('experimental-webgl')))return false}catch(e){return false}
 return true;
}
function loadGlobe(){if(!wantGlobe()||window.__gGlobe)return;window.__gGlobe=1;const s=document.createElement('script');s.src='globe3d.js?v=2';s.async=true;document.body.appendChild(s)}
{let fired=0;const kick=()=>{if(fired++)return;(window.requestIdleCallback||(f=>setTimeout(f,600)))(loadGlobe,{timeout:2000})};addEventListener('load',kick);setTimeout(kick,2500)}

window.DeimaMotion={wipe,playMode,wire,reduced:RM};
})();
