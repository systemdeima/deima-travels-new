/* Visa checker: what to prepare for a trip abroad; the consultant confirms type, time and fees. */
(()=>{
const box=document.getElementById('visa-check');if(!box)return;
const f=box.querySelector('.vForm'),res=box.querySelector('.vRes');
const T=s=>window.DeimaLang?DeimaLang.t(s):s;
const DOCS={
 Holiday:['Passport valid for the whole stay, with blank pages','Recent photos in the embassy’s size','Bank statements for recent months','Flight booking and hotel booking','Employment letter or business registration','Day-by-day travel plan'],
 Business:['Passport valid for the whole stay, with blank pages','Recent photos in the embassy’s size','Invitation letter from the company you’re visiting','Letter from your employer','Bank statements for recent months','Flight booking and hotel booking'],
 'Visiting family':['Passport valid for the whole stay, with blank pages','Recent photos in the embassy’s size','Invitation letter from your family member','Copy of their passport or residence card','Proof of relationship','Bank statements for recent months'],
 Study:['Passport valid for the whole stay, with blank pages','Recent photos in the embassy’s size','Offer letter from the school or university','Proof of funds for fees and living costs','Educational certificates','Language test results, if asked'],
 Work:['Passport valid for the whole stay, with blank pages','Recent photos in the embassy’s size','Job offer or employment contract','Educational and work certificates','Medical report, if asked','Police clearance, if asked']
};
let last=null;
f.addEventListener('submit',e=>{e.preventDefault();
 const pp=f.pp.value,to=f.to.value,why=f.why.value;last={pp,to,why};
 res.querySelector('.vFor').textContent=(pp==='Sri Lanka'?T('Sri Lankan passport'):T('Another passport'))+' → '+T(to)+' · '+T(why);
 res.querySelector('.vDocs').innerHTML=(DOCS[why]||DOCS.Holiday).map(d=>`<li><label><input type="checkbox"><span>${T(d)}</span></label></li>`).join('');
 const G=window.DeimaVisaGuides,g=G&&pp==='Sri Lanka'&&G.g[to],box=res.querySelector('.vGuide');
 if(box){if(g){box.hidden=false;box.querySelector('.vgRule').textContent=T(g.s)+(g.st?' · '+T(g.st):'');box.querySelector('.vgDate').textContent=T('Checked')+' '+G.checked;const a=box.querySelector('a');a.href=g.u;a.querySelector('span').textContent=T('Read the full guide')+': '+T(to)}else box.hidden=true}
 res.hidden=false;res.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
});
res.querySelector('[data-vgo]').onclick=()=>{if(window.DeimaQQ&&last)DeimaQQ(last.to+' visa',{kind:'visa'})};
res.querySelector('[data-vdl]').onclick=()=>{if(!last)return;
 const items=[...res.querySelectorAll('.vDocs li')].map(li=>(li.querySelector('input').checked?'[x] ':'[ ] ')+li.textContent.trim());
 const txt=['Deima Travels · Visa checklist',res.querySelector('.vFor').textContent,'',...items,'','Your consultant confirms the visa type, time and fees before you apply.','deima.travel'].join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/plain'}));a.download='Visa checklist - '+last.to.replace(/[^\w ]/g,'')+'.txt';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)};
})();
