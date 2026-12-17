/* Deima Travels: English (default), Japanese and Korean.
   Every English string the site shows is looked up here and swapped in place, including text the
   trip builder, quote form, globe and seat guide draw later. The request text sent to Deima
   (the "What Deima receives" box and the quick-quote summary) stays in English for the team. */
(()=>{'use strict';
// "English": ["日本語", "한국어"]
let T=null; // Japanese + Korean words, loaded from i18n-jako.js only when needed

const MONS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
let L=0; // 0 en, 1 ja, 2 ko, 3+ language packs (es, fr)
const LANGS=['en','ja','ko','es','fr'];
let PK=null,PP=null; // active pack + its patterns
const look=s=>{if(L>=3)return PK&&PK.T[s]!=null?PK.T[s]:null;const e=T&&T[s];return e?e[L-1]:null};
const tw=s=>look(s)||s; // translate a fragment or keep it
const pick=(ja,ko)=>L===1?ja:ko;
const plural=n=>n;
// patterns for text with numbers, names and dates
const P=[
 [/^Hub: (.+)$/,m=>pick(`ハブ空港:${m[1]}`,`허브 공항: ${m[1]}`)],
 [/^Get a quote for (.+)$/,m=>pick(`${tw(m[1])}の見積もりを依頼`,`${tw(m[1])} 견적 받기`)],
 [/^Ask about (.+)$/,m=>pick(`${tw(m[1])}について相談`,`${tw(m[1])} 문의하기`)],
 [/^Open (.+) guide$/,m=>pick(`${tw(m[1])}のガイドを開く`,`${tw(m[1])} 가이드 열기`)],
 [/^Show (.+)$/,m=>pick(`${tw(m[1])}を表示`,`${tw(m[1])} 보기`)],
 [/^Best months: (.+)$/,m=>pick('ベストシーズン:','좋은 달: ')+m[1].split(', ').map(tw).join(pick('、',', '))],
 [/^(.+) · Deima destination guide$/,m=>pick(`${tw(m[1])} · Deima旅行ガイド`,`${tw(m[1])} · Deima 여행 가이드`)],
 [/^We don't have a guide for (.+) on the globe yet — but our planners can still put a trip together\.$/,m=>pick(`${tw(m[1])}のガイドはまだありませんが、プランナーが旅程を作成できます。`,`${tw(m[1])} 가이드는 아직 없지만 플래너가 여행을 꾸려 드릴 수 있어요.`)],
 [/^Seat (\w+), (window|aisle|middle)(, exit row)?(, bulkhead)?$/,m=>{const p={window:pick('窓側','창가'),aisle:pick('通路側','통로'),middle:pick('中央','가운데')}[m[2]];return pick(`座席 ${m[1]}、${p}${m[3]?'、非常口座席':''}${m[4]?'、最前列':''}`,`좌석 ${m[1]}, ${p}${m[3]?', 비상구 좌석':''}${m[4]?', 맨 앞줄':''}`)}],
 [/^Budget is \$(\d+) cheaper$/,m=>pick(`格安の方が$${m[1]}安い`,`저비용이 $${m[1]} 더 저렴`)],
 [/^Full-service is \$(\d+) cheaper$/,m=>pick(`フルサービスの方が$${m[1]}安い`,`풀서비스가 $${m[1]} 더 저렴`)],
 [/^· (\d+) seats glow on this plane\.$/,m=>pick(` · この機体では${m[1]}席が光っています。`,` · 이 비행기에서 ${m[1]}개 좌석이 빛나요.`)],
 [/^Seat guide · (.+)$/,m=>pick(`座席ガイド · ${tw(m[1])}`,`좌석 가이드 · ${tw(m[1])}`)],
 [/^(Business|Economy) · (.+)$/,m=>`${tw(m[1])} · ${tw(m[2])}`],
 [/^(.+) · (Full-service|Hybrid|Budget)$/,m=>`${tw(m[1])} · ${tw(m[2])}`],
 [/^See what it's really like — the good, the bad, and what it usually costs on (.+)\.$/,m=>pick(`実際の乗り心地、良い点・悪い点、そして${tw(m[1])}での一般的な料金がわかります。`,`실제 느낌, 장단점, 그리고 ${tw(m[1])}에서의 일반적인 비용을 확인하세요.`)],
 [/^(\d) of 3 selected · tap “\+ Compare” to change$/,m=>pick(`3社中${m[1]}社を選択中 · 「+ 比較」で変更`,`3곳 중 ${m[1]}곳 선택 · '+ 비교'로 변경`)],
 [/^Step (\d) of (\d)$/,m=>pick(`ステップ ${m[1]} / ${m[2]}`,`${m[2]}단계 중 ${m[1]}단계`)],
 [/^(Fewer|More) (.+)$/,m=>pick(`${tw(m[2])}を${m[1]==='Fewer'?'減らす':'増やす'}`,`${tw(m[2])} ${m[1]==='Fewer'?'줄이기':'늘리기'}`)],
 [/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat), (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d+)$/,m=>{const mo=MONS.indexOf(m[2])+1;return pick(`${mo}月${m[3]}日(${tw(m[1])})`,`${mo}월 ${m[3]}일 (${tw(m[1])})`)}],
 [/^Day (\d+)$/,m=>pick(`${m[1]}日目`,`${m[1]}일차`)],
 [/^Arrive in Sri Lanka, transfer to (.+)$/,m=>pick(`スリランカ到着、${tw(m[1])}へ移動`,`스리랑카 도착, ${tw(m[1])}(으)로 이동`)],
 [/^Travel to (.+)$/,m=>pick(`${tw(m[1])}へ移動`,`${tw(m[1])}(으)로 이동`)],
 [/^Explore (.+)$/,m=>pick(`${tw(m[1])}を観光`,`${tw(m[1])} 둘러보기`)],
 [/^At leisure in (.+)$/,m=>pick(`${tw(m[1])}で自由時間`,`${tw(m[1])}에서 자유 시간`)],
 [/^≈(\d+) km · ([\d.]+)h by road from (.+)$/,m=>pick(`${m[3]==='the airport'?'空港':tw(m[3])}から車で約${m[1]}km・${m[2]}時間`,`${m[3]==='the airport'?'공항':tw(m[3])}에서 차로 약 ${m[1]}km · ${m[2]}시간`)],
 [/^≈(\d+) km · ([\d.]+)h by road$/,m=>pick(`車で約${m[1]}km・${m[2]}時間`,`차로 약 ${m[1]}km · ${m[2]}시간`)],
 [/^(\d+) nights$/,m=>pick(`${m[1]}泊`,`${m[1]}박`)],
 [/^(\d+) days$/,m=>pick(`${m[1]}日間`,`${m[1]}일`)],
 [/^(\d+)n$/,m=>pick(`${m[1]}泊`,`${m[1]}박`)],
 [/^(\d+) of (\d+) nights planned$/,m=>pick(`${m[2]}泊中${m[1]}泊を計画済み`,`${m[2]}박 중 ${m[1]}박 계획됨`)],
 [/^(From the airport|Drive|Back to the airport) · (\d+) km · ([\d.]+)h( · long drive, consider a stop between)?$/,m=>{const a={'From the airport':pick('空港から','공항에서'),'Drive':pick('移動','이동'),'Back to the airport':pick('空港へ戻る','공항으로 복귀')}[m[1]];return `${a} · ${m[2]} km · ${m[3]}${pick('時間','시간')}${m[4]?pick(' · 長距離です。途中で1泊するのも検討を',' · 장거리이니 중간 경유를 고려하세요'):''}`}],
 [/^(\d+) activities · (.+)$/,m=>pick(`アクティビティ${m[1]}件 · ${tw(m[2])}`,`액티비티 ${m[1]}개 · ${tw(m[2])}`)],
 [/^(\d+) nights? left\. Add another place, or leave them for Deima to suggest\.$/,m=>pick(`残り${m[1]}泊。場所を追加するか、Deimaの提案にまかせましょう。`,`${m[1]}박 남았어요. 장소를 추가하거나 Deima의 제안에 맡기세요.`)],
 [/^That's (\d+) nights? more than your stay\. Reduce a stop or add nights in step 1\.$/,m=>pick(`滞在より${m[1]}泊多くなっています。立ち寄り先を減らすか、ステップ1で泊数を増やしてください。`,`체류 기간보다 ${m[1]}박 많아요. 경유지를 줄이거나 1단계에서 박수를 늘리세요.`)],
 [/^(.+), in your route$/,m=>pick(`${tw(m[1])}(ルートに追加済み)`,`${tw(m[1])}, 경로에 포함`)],
 [/^Move (.+) (earlier|later)$/,m=>pick(`${tw(m[1])}を${m[2]==='earlier'?'前':'後ろ'}へ移動`,`${tw(m[1])}을(를) ${m[2]==='earlier'?'앞으로':'뒤로'} 이동`)],
 [/^One night (less|more) in (.+)$/,m=>pick(`${tw(m[2])}の宿泊を1泊${m[1]==='less'?'減らす':'増やす'}`,`${tw(m[2])} 1박 ${m[1]==='less'?'줄이기':'늘리기'}`)],
 [/^Hotel preference for (.+)$/,m=>pick(`${tw(m[1])}のホテルの希望`,`${tw(m[1])} 호텔 선호`)],
 [/^suggested for (\d+) adults?( and (\d+) child(ren)?)?$/,m=>pick(`大人${m[1]}名${m[3]?`・子ども${m[3]}名`:''}向けの提案`,`성인 ${m[1]}명${m[3]?`, 어린이 ${m[3]}명`:''} 기준 제안`)],
 [/^based on (\d+) travellers$/,m=>pick(`旅行者${m[1]}名の場合`,`여행자 ${m[1]}명 기준`)],
 [/^🚗 (.+) for the whole trip\.$/,m=>pick(`🚗 全行程:${tw(m[1])}`,`🚗 전 일정: ${tw(m[1])}`)],
 [/^ℹ Travellers from (.+) usually need a Sri Lanka visa or ETA before arrival\. Deima will confirm and can apply for you\.$/,m=>pick(`ℹ ${tw(m[1])}からの旅行者は通常、到着前にスリランカのビザまたはETAが必要です。Deimaが確認し、代理申請もできます。`,`ℹ ${tw(m[1])}에서 오는 여행자는 보통 도착 전에 스리랑카 비자나 ETA가 필요해요. Deima가 확인하고 대신 신청해 드릴 수 있어요.`)],
 [/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) is a good time for:$/,m=>pick(`${tw(m[1])}のおすすめ:`,`${tw(m[1])}에 좋은 곳:`)],
 [/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec):$/,m=>tw(m[1])+':'],
 [/^few places are at their best this month( \(best: (.+)\))?\. Deima will suggest the best mix for your dates\. A rough guide\.$/,m=>pick(`今月がベストの場所は多くありません${m[2]?`(おすすめ:${m[2]})`:''}。日程に合う組み合わせをDeimaがご提案します。目安です。`,`이번 달이 가장 좋은 곳은 많지 않아요${m[2]?` (추천: ${m[2]})`:''}. 날짜에 맞는 조합을 Deima가 제안해 드려요. 대략적인 기준입니다.`)],
 [/^(.+)\. A rough guide\.$/,m=>`${m[1]}${pick('。目安です。','. 대략적인 기준입니다.')}`],
 [/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) isn't the best month here\. Deima can suggest an alternative\.$/,m=>pick(`${tw(m[1])}はここのベストシーズンではありません。Deimaが代わりの場所をご提案できます。`,`${tw(m[1])}은(는) 이곳에 가장 좋은 달이 아니에요. Deima가 대안을 제안해 드릴 수 있어요.`)],
 [/^(\d+) adults?(, (\d+) child)?$/,m=>pick(`大人${m[1]}名${m[3]?`・子ども${m[3]}名`:''}`,`성인 ${m[1]}명${m[3]?`, 어린이 ${m[3]}명`:''}`)],
 [/^(.+) · (\d+) rooms?$/,m=>pick(`${tw(m[1])} · ${m[2]}室`,`${tw(m[1])} · 객실 ${m[2]}개`)],
 [/^(.+) · (.+) guide$/,m=>pick(`${tw(m[1])} · ${tw(m[2])}ガイド`,`${tw(m[1])} · ${tw(m[2])} 가이드`)],
 [/^to (.+)\.$/,m=>pick(`(${m[1]==='your email'?'メールアドレス':m[1]==='your number'?'電話番号':m[1]})`,`(${m[1]==='your email'?'이메일':m[1]==='your number'?'전화번호':m[1]})`)],
 [/^: (.+)$/,m=>': '+tw(m[1])],
 [/^(\d+)A( (\d+)C)?$/,m=>pick(`大人${m[1]}${m[3]?` 子${m[3]}`:''}`,`성인 ${m[1]}${m[3]?` 아이 ${m[3]}`:''}`)],
 [/^(\d+)\. (.+)$/,m=>`${m[1]}. ${tw(m[2])}`],
 [/^Day (\d+) · (.+)$/,m=>`${pick(`${m[1]}日目`,`${m[1]}일차`)} · ${tr(m[2])}`],
 [/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat) (\d+) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)$/,m=>{const mo=MONS.indexOf(m[3])+1;return pick(`${mo}月${m[2]}日(${tw(m[1])})`,`${mo}월 ${m[2]}일 (${tw(m[1])})`)}],
 [/^(.+): \$(\d+)$/,m=>`${tw(m[1])}: $${m[2]}`],
 [/^≈ (\d+)h( (\d+)m)? (direct|with one stop)( to (.+))?$/,m=>{const t=pick(`${m[1]}時間${m[3]?m[3]+'分':''}`,`${m[1]}시간${m[3]?' '+m[3]+'분':''}`);const k=m[4]==='direct'?pick('直行','직항'):pick('乗り継ぎ1回','1회 경유');return m[6]?pick(`${tw(m[6])}へ${k}約${t}`,`${tw(m[6])} ${k} 약 ${t}`):pick(`${k}約${t}`,`${k} 약 ${t}`)}],
 [/^WhatsApp (\w+)( · (.+))?$/,m=>pick(`WhatsAppで${m[1]}に連絡${m[3]?' · '+m[3]:''}`,`WhatsApp으로 ${m[1]}에게 문의${m[3]?' · '+m[3]:''}`)],
 [/^Call (.+)$/,m=>pick(`${m[1]}に電話`,`${m[1]}로 전화`)],
 [/^≈ ([\d.]+)h from (.+)$/,m=>pick(`${tw(m[2])}から約${m[1]}時間`,`${tw(m[2])}에서 약 ${m[1]}시간`)],
 [/^≈ ([\d,]+) km · ~(\d+) h flying$/,m=>pick(`約${m[1]}km · 飛行約${m[2]}時間`,`약 ${m[1]}km · 비행 약 ${m[2]}시간`)],
 [/^Return to (.+)$/,m=>pick(`${tw(m[1])}に戻る`,`${tw(m[1])}(으)로 귀환`)],
 [/^Remove (.+)$/,m=>pick(`${tw(m[1])}を削除`,`${tw(m[1])} 삭제`)],
 [/^(.+) \(([A-Z]{3})\)$/,m=>`${tw(m[1])} (${m[2]})`],
 [/^Fewer$/,()=>pick('減らす','줄이기')]
];
function tr(raw){
 if(!L)return raw;
 const lead=raw.match(/^\s*/)[0],trail=raw.match(/\s*$/)[0],s=raw.replace(/\s+/g,' ').trim();
 if(!s||!/[A-Za-z]/.test(s))return raw;
 let out=look(s);
 if(out==null)for(const [re,fn] of (L>=3?(PP||[]):P)){const m=s.match(re);if(m){out=fn(m);break}}
 if(out==null){ // lists like "Legroom, With a baby" or "Flights · Visa help"
  for(const sep of [', ',' · ']){if(s.includes(sep)){const parts=s.split(sep);if(parts.every(p=>look(p)!=null)){out=parts.map(look).join(sep===', '?(L===1?'、':', '):sep);break}}}
 }
 return out==null?raw:lead+out+trail;
}
// ---- DOM swapping ----
const ORIG=new WeakMap(),SHOWN=new WeakMap(),AORIG=new WeakMap();
const ATTRS=['placeholder','aria-label','title'];
const skip=el=>!el||el.closest('script,style,pre,[translate=no],#langSel,textarea,code');
function doText(n){
 const p=n.parentElement;if(skip(p))return;
 const cur=n.nodeValue;
 if(SHOWN.get(n)!==cur)ORIG.set(n,cur); // app wrote fresh English
 const o=ORIG.get(n),v=L?tr(o):o;
 if(v!==cur)n.nodeValue=v;
 SHOWN.set(n,v);
}
function doAttrs(el){
 if(skip(el))return;
 let rec=AORIG.get(el);if(!rec){rec={};AORIG.set(el,rec)}
 for(const a of ATTRS){if(!el.hasAttribute(a))continue;const cur=el.getAttribute(a);
  if(!rec[a]||rec[a].shown!==cur)rec[a]={orig:cur};
  const v=L?tr(rec[a].orig):rec[a].orig;if(v!==cur)el.setAttribute(a,v);rec[a].shown=v}
}
function walk(root){
 if(root.nodeType===3){doText(root);return}
 if(root.nodeType!==1)return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())doText(n);
 doAttrs(root);root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(doAttrs);
}
const mo=new MutationObserver(ms=>{
 for(const m of ms){
  if(m.type==='childList')m.addedNodes.forEach(walk);
  else if(m.type==='characterData')doText(m.target);
  else if(m.type==='attributes')doAttrs(m.target);
 }
 mo.takeRecords();
});
const PACKV=10,loading={};
function loadPack(lang,cb){
 const have=lang==='jako'?window.DeimaJaKo:window.DeimaLangPack&&window.DeimaLangPack[lang];if(have){cb();return}
 if(!loading[lang]){loading[lang]=[];const sc=document.createElement('script');sc.src='i18n-'+lang+'.js?v='+PACKV;sc.async=true;
  sc.onload=()=>{(loading[lang]||[]).forEach(f=>f());loading[lang]=null};sc.onerror=()=>{loading[lang]=null};document.head.appendChild(sc)}
 loading[lang]&&loading[lang].push(cb);
}
function apply(lang){
 const want=Math.max(0,LANGS.indexOf(lang));
 if(want>=3&&!(window.DeimaLangPack&&window.DeimaLangPack[LANGS[want]])){loadPack(LANGS[want],()=>apply(lang));document.querySelectorAll('.langPick').forEach(x=>x.value=LANGS[want]);return}
 if((want===1||want===2)&&!T){if(window.DeimaJaKo){T=window.DeimaJaKo}else{loadPack('jako',()=>{T=window.DeimaJaKo;apply(lang)});document.querySelectorAll('.langPick').forEach(x=>x.value=LANGS[want]);return}}
 if(want===2&&!document.getElementById('krFull')){const st=document.createElement('style');st.id='krFull';st.textContent='@font-face{font-family:"Noto Sans KR";src:url(assets/fonts/notosanskr.woff?v=3) format("woff");font-weight:400 900;font-display:swap}';document.head.appendChild(st)}
 L=want;PK=L>=3?window.DeimaLangPack[LANGS[L]]:null;PP=PK?(PK._p||(PK._p=PK.makeP(tw,tr))):null;
 document.documentElement.lang=LANGS[L];
 mo.disconnect();walk(document.body);mo.takeRecords();
 mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS});
 try{localStorage.setItem('deimaLang',LANGS[L])}catch(e){}
 document.querySelectorAll('.langPick').forEach(x=>x.value=LANGS[L]);
}
const sel=document.getElementById('langSel');
if(sel){sel.setAttribute('translate','no');sel.addEventListener('change',()=>apply(sel.value))}
let saved='en';try{saved=localStorage.getItem('deimaLang')||'en'}catch(e){}
const q=new URLSearchParams(location.search).get('lang');if(q&&LANGS.includes(q))saved=q;
apply(saved);
window.DeimaLang={set:apply,get:()=>LANGS[L],t:s=>L?tr(s):s};
})();
