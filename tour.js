/* First-visit guide: short, spotlighted, skippable. */
(()=>{
const $=s=>document.querySelector(s);
const vis=el=>{if(!el)return false;const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden'&&el.offsetParent!==null};
const tr=s=>window.DeimaLang?DeimaLang.t(s):s;
const SETS={
 gate:[
  {t:['.doors'],h:'Three doors. Choose yours.',p:'Flying out of Sri Lanka, flying in, or bringing a whole team for an event? Pick one and the site rearranges itself around it.'},
  {t:['.gQuick'],h:'Short on time?',p:'Go straight to flights, visas, packages or a route of your own. No layovers.'},
  {t:['.gNav .lang'],h:'English, 日本語, 한국어 and more',p:'Switch language here and the whole journey switches with you.'},
  {t:['.gNav .btn','.appNav [data-sheet]','.appNav'],h:'A real planner, on standby',p:'Stuck at any point? Our Colombo team replies, usually before your tea cools.'}
 ],
 world:[{t:['#world .finder','#plan-world'],h:'Start with the essentials',p:'Tell us where from, where to and when. We handle the fine print: fares, visas and the seat with the better view.'}],
 mice:[{t:['.mcStats','#mice .mcHero'],h:'Planning for a group?',p:'Tell us dates, group size and goals. Our MICE desk replies with a full proposal within 24–48 hours.'}],
 island:[{t:['.ivoryFind .finder','#plan-island'],h:'Sri Lanka, built your way',p:'Choose your days and interests. We draw the route and send a driver who knows the shortcuts.'}]
};
const KEY='deimaTour';
const done=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}};
const mark=k=>{try{const d=done();d[k]=1;localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}};
let ov,ring,card,steps=[],i=0,set='',tgt=null,shownAt=0;
function build(){
 ov=document.createElement('div');ov.className='tourOv';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
 ov.innerHTML='<div class="tourRing"></div><div class="tourCard"><div class="tcTop"><span class="tcKick"></span><span class="tcN"></span></div><h3></h3><p></p><div class="tcBtns"><button type="button" class="tcSkip">Skip the tour</button><button type="button" class="btn acc sm tcNext">Next</button></div></div>';
 document.body.appendChild(ov);ring=ov.querySelector('.tourRing');card=ov.querySelector('.tourCard');
 ov.querySelector('.tcSkip').onclick=()=>end(true);ov.querySelector('.tcNext').onclick=()=>go(i+1);
 ov.addEventListener('click',e=>{if(e.target===ov)end(true)});
 document.addEventListener('keydown',e=>{if(!ov.hidden&&e.key==='Escape')end(true);if(!ov.hidden&&(e.key==='Enter'||e.key==='ArrowRight'))go(i+1)});
 addEventListener('resize',place);addEventListener('scroll',place,{passive:true});
}
function place(){
 if(!ov||ov.hidden||!tgt)return;
 const r=tgt.getBoundingClientRect(),pad=8,vw=innerWidth,vh=innerHeight;
 // the visitor scrolled away from the highlighted part: close the tip instead of letting it float over other content
 if(!tgt.isConnected||!vis(tgt)||r.bottom<-40||r.top>vh+40){if(Date.now()-shownAt>900)end(false);return}
 ring.style.cssText=`left:${r.left-pad}px;top:${r.top-pad}px;width:${r.width+pad*2}px;height:${r.height+pad*2}px;border-radius:${Math.min((parseFloat(getComputedStyle(tgt).borderTopLeftRadius)||14)+pad,(r.height+pad*2)/2)}px`;
 const cw=Math.min(340,vw-24);card.style.width=cw+'px';const ch=card.offsetHeight;
 let top=r.bottom+16;
 if(vw<=760&&r.height>vh*.45){const nav=document.querySelector('.appNav');const nb=nav&&nav.offsetParent?nav.getBoundingClientRect().height:0;card.style.left='12px';card.style.top=(vh-nb-ch-14)+'px';return}if(top+ch>vh-12)top=r.top-ch-16;if(top<12)top=Math.max(12,Math.min(vh-ch-12,r.top+r.height/2-ch/2));
 let left=r.left+r.width/2-cw/2;left=Math.max(12,Math.min(vw-cw-12,left));
 card.style.left=left+'px';card.style.top=top+'px';
}
function go(n){
 if(n>=steps.length)return end(false);i=n;const s=steps[n];
 tgt=s.el;shownAt=Date.now();const r=tgt.getBoundingClientRect();
 if(r.top<80||r.bottom>innerHeight-20)tgt.scrollIntoView({block:r.height>innerHeight*.6?'start':'center',behavior:'smooth'});
 card.querySelector('.tcKick').textContent=tr(set==='gate'?'Quick tour':'Good to know');
 card.querySelector('.tcN').textContent=steps.length>1?`${n+1} / ${steps.length}`:'';
 card.querySelector('h3').textContent=tr(s.h);card.querySelector('p').textContent=tr(s.p);
 card.querySelector('.tcNext').textContent=tr(n===steps.length-1?(set==='gate'?"Let's go":'Got it'):'Next');
 card.querySelector('.tcSkip').style.visibility=n===steps.length-1?'hidden':'';
 place();setTimeout(place,350);setTimeout(place,700);card.querySelector('.tcNext').focus({preventScroll:true});
}
function end(skipped){ov.hidden=true;document.documentElement.classList.remove('touring');mark(set);if(skipped&&set==='gate'){mark('world');mark('island')}}
function run(k,force){
 if(!SETS[k])return;
 if(!force&&done()[k])return;if(ov&&!ov.hidden)return;
 steps=SETS[k].map(s=>({...s,el:s.t.map(q=>$(q)).find(vis)})).filter(s=>s.el);if(!steps.length)return;
 if(!ov)build();set=k;ov.hidden=false;document.documentElement.classList.add('touring');go(0);
}
function current(){return document.body.dataset.mode||'gate'}
// switching side (Abroad, Sri Lanka, Events) closes a tip that belongs to the side the visitor left
new MutationObserver(()=>{if(ov&&!ov.hidden&&set!==current()){ov.hidden=true;document.documentElement.classList.remove('touring')}}).observe(document.body,{attributes:true,attributeFilter:['data-mode']});
window.DeimaTour={run:(k)=>run(k||current(),true)};
// first visit on the gate; a single tip the first time each side is opened
const start=()=>setTimeout(()=>{const m=current();if(m==='gate'||!done().gate)run(m==='gate'?'gate':m)},900);
if(document.readyState==='complete')start();else addEventListener('load',start);
new MutationObserver(()=>{const m=current();if(m!=='gate')setTimeout(()=>run(m),900)}).observe(document.body,{attributes:true,attributeFilter:['data-mode']});
document.addEventListener('click',e=>{if(e.target.closest('[data-tour]')){e.preventDefault();run(current(),true)}});
})();
