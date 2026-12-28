// Extra work pulled from Behance (data in behance/01..10.json, images served by Behance's CDN)
{
const CDN='https://mir-s3-cdn-cf.behance.net/';
const s=(ar,en)=>({ar,en});
const G=[{g:'all',l:s('الكل','All')},{g:'ar',l:s('واجهات وفلل','Facades & villas')},{g:'ud',l:s('تصميم عمراني ومخططات','Urban design & masterplans')},{g:'cm',l:s('تجاري وضيافة ولاندسكيب','Commercial, hospitality & landscape')}];
const T={h:s('أعمال إضافية من Behance','More work on Behance'),
  lead:s('واجهات معمارية وفلل ومخططات ومشاريع تجارية، من حسابي على Behance. اضغط على أي مشروع لعرض صوره.','Facades, villas, masterplans and commercial projects from my Behance. Open any project to see its images.'),
  more:s('عرض المزيد','Show more'),imgs:s('صورة','images'),open:s('افتح على Behance','Open on Behance'),
  back:s('رجوع','Back'),load:s('جارٍ التحميل…','Loading…'),err:s('تعذّر تحميل أعمال Behance.','Could not load the Behance work.')};
const $=i=>document.getElementById(i);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lang=()=>document.documentElement.lang==='en'?'en':'ar';
const L=o=>o[lang()];
const full=(p,f)=>f.replace('~',p.id+'.');
const thumb=(p,f)=>CDN+'project_modules/disp_webp/'+full(p,f);
const big=(p,f)=>CDN+'project_modules/1400_webp/'+full(p,f);
const cover=p=>CDN+'projects/808_webp/'+p.c;
let B=[],grp='all',shown=12,cur=null;

// styles
document.head.insertAdjacentHTML('beforeend',`<style>
#behance{background:var(--bg2)}
.bh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:18px}
.bh-card{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;transition:transform .25s,box-shadow .25s}
.bh-card:hover{transform:translateY(-4px);box-shadow:0 16px 36px rgba(0,0,0,.12)}
.bh-card:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
.bh-card figure{margin:0;aspect-ratio:808/632;background:var(--bg2);overflow:hidden}
.bh-card img{width:100%;height:100%;object-fit:cover;transition:transform .5s}
.bh-card:hover img{transform:scale(1.05)}
.bh-card .b{padding:14px 16px 16px;display:flex;flex-direction:column;gap:6px;flex:1}
.bh-card h3{font:600 16px/1.35 Montserrat,"IBM Plex Sans Arabic",sans-serif;direction:ltr;text-align:start}
html[dir=rtl] .bh-card h3{text-align:right}
.bh-card .m{margin-top:auto;display:flex;justify-content:space-between;gap:8px;color:var(--mut);font-size:13px}
.bh-more{display:flex;justify-content:center;margin-top:26px}
.bh-more button{border:1px solid var(--line);background:var(--card);border-radius:99px;min-height:48px;padding:0 26px;font-weight:600}
.bh-more button:hover{border-color:var(--gold)}
.bh-head h1{direction:ltr;text-align:start;font-family:Montserrat,"IBM Plex Sans Arabic",sans-serif}
html[dir=rtl] .bh-head h1{text-align:right}
.bh-head{padding-block:clamp(28px,5vw,48px) 8px;max-width:900px}
.bh-head p{color:var(--mut);direction:ltr;text-align:start;font-family:Montserrat,sans-serif;font-size:16px}
html[dir=rtl] .bh-head p{text-align:right}
.bh-tags{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 18px}
.bh-tags span{border:1px solid var(--line);border-radius:99px;padding:4px 12px;font-size:13px;color:var(--mut)}
.bh-link{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 20px;border-radius:99px;background:var(--ink);color:var(--bg);text-decoration:none;font-weight:600}
</style>`);

// section
document.getElementById('projects').insertAdjacentHTML('afterend',`<section class="sec" id="behance"><div class="wrap">
  <div class="head"><div><h2 id="bh-h"></h2><p class="lead" id="bh-lead"></p></div><div class="tabs" role="tablist" id="bh-tabs"></div></div>
  <div class="bh-grid" id="bh-grid"></div><div class="bh-more" id="bh-more"></div>
</div></section>`);
// overlay (reuses the project page styles)
document.body.insertAdjacentHTML('beforeend',`<div class="pj" id="bh-pj" role="dialog" aria-modal="true" aria-labelledby="bh-pt">
  <div class="pbar"><div class="wrap"><button class="ib" type="button" id="bh-back" aria-label="Back"><span class="flip">←</span></button><h2 id="bh-pt"></h2>
  <div class="pn"><button class="ib" type="button" id="bh-prev" aria-label="Previous"><span class="flip">‹</span></button><button class="ib" type="button" id="bh-next" aria-label="Next"><span class="flip">›</span></button></div></div></div>
  <div class="wrap" id="bh-body"></div></div>`);
// nav link
document.querySelector('.nav a[href="#services"]')?.insertAdjacentHTML('beforebegin','<a href="#behance">Behance</a>');

const list=()=>B.filter(p=>grp==='all'||p.g===grp);
function render(){
  $('bh-h').textContent=L(T.h);$('bh-lead').textContent=L(T.lead);
  $('bh-tabs').innerHTML=G.map(t=>`<button class="tab" role="tab" type="button" data-g="${t.g}" aria-selected="${t.g===grp}">${esc(L(t.l))} <small>${t.g==='all'?B.length:B.filter(p=>p.g===t.g).length}</small></button>`).join('');
  const ls=list();
  $('bh-grid').innerHTML=ls.slice(0,shown).map(p=>`<button class="bh-card" type="button" data-id="${p.id}"><figure><img src="${esc(cover(p))}" alt="${esc(p.n)}" loading="lazy" width="808" height="632"></figure>
    <div class="b"><h3>${esc(p.n)}</h3><div class="m"><span>${esc(p.i.length)} ${esc(L(T.imgs))}</span><span>${esc(p.y)}</span></div></div></button>`).join('');
  $('bh-more').innerHTML=ls.length>shown?`<button type="button" id="bh-mb">${esc(L(T.more))} (${ls.length-shown})</button>`:'';
  if(cur)renderProj();
}
function renderProj(){
  const p=cur;$('bh-pt').textContent=p.n;
  $('bh-body').innerHTML=`<div class="bh-head"><h1>${esc(p.n)}</h1>${p.d?`<p>${esc(p.d)}${p.d.length>=255?'…':''}</p>`:''}
    <div class="bh-tags"><span>${esc(p.y)}</span>${p.t.map(t=>`<span>${esc(t)}</span>`).join('')}</div>
    <a class="bh-link" href="https://www.behance.net/gallery/${p.id}" target="_blank" rel="noopener">${esc(L(T.open))} ↗</a></div>
    <div class="mas">${p.i.map((x,k)=>`<figure data-k="${k}"><img src="${esc(thumb(p,x[0]))}" alt="" loading="lazy" width="${x[1]}" height="${x[2]}"></figure>`).join('')}</div>`;
}
function open(p,push=true){cur=p;renderProj();window.hyTrack&&hyTrack('behance-view',{project:p.n});$('bh-pj').classList.add('on');$('bh-pj').scrollTop=0;document.body.style.overflow='hidden';if(push)history.replaceState(null,'','#b-'+p.id);$('bh-back').focus({preventScroll:true})}
function close(){$('bh-pj').classList.remove('on');document.body.style.overflow='';cur=null;history.replaceState(null,'','#behance')}
function step(d){const ls=list().length?list():B;let k=ls.indexOf(cur);if(k<0)k=0;open(ls[(k+d+ls.length)%ls.length])}

$('bh-tabs').addEventListener('click',e=>{const b=e.target.closest('.tab');if(b){grp=b.dataset.g;shown=12;render()}});
$('bh-grid').addEventListener('click',e=>{const b=e.target.closest('.bh-card');if(b)open(B.find(p=>p.id===+b.dataset.id))});
$('bh-more').addEventListener('click',e=>{if(e.target.closest('button')){shown+=12;render()}});
$('bh-body').addEventListener('click',e=>{const f=e.target.closest('[data-k]');if(f&&window.HY)window.HY.openViewer(cur.n,String(cur.y),cur.i.map(x=>({src:big(cur,x[0]),th:thumb(cur,x[0])})),+f.dataset.k)});
$('bh-back').onclick=close;$('bh-prev').onclick=()=>step(-1);$('bh-next').onclick=()=>step(1);
addEventListener('keydown',e=>{if(e.key==='Escape'&&cur&&!document.getElementById('vw').classList.contains('on')&&!document.getElementById('zoom').classList.contains('on'))close()});
addEventListener('hy-lang',render);
function route(){const m=location.hash.match(/^#b-(\d+)$/);if(m){const p=B.find(x=>x.id===+m[1]);if(p)open(p,false)}}
addEventListener('hashchange',route);

$('bh-grid').innerHTML=`<p class="lead">${esc(L(T.load))}</p>`;$('bh-h').textContent=L(T.h);$('bh-lead').textContent=L(T.lead);
Promise.all(Array.from({length:10},(_,i)=>fetch(`behance/${String(i+1).padStart(2,'0')}.json`).then(r=>r.ok?r.json():[]).catch(()=>[])))
  .then(a=>{B=a.flat();const order={ar:0,ud:1,cm:2};B.sort((x,y)=>order[x.g]-order[y.g]||y.y-x.y);render();route()})
  .catch(()=>{$('bh-grid').innerHTML=`<p class="lead">${esc(L(T.err))}</p>`});
}
