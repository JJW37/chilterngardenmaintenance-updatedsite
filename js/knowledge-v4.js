(function(){'use strict';
function ready(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn,{once:true});else fn();}
ready(function(){
 const root=document.querySelector('.cgm-knowledge-v4');if(!root)return;
 const mobile=matchMedia('(max-width:768px)');
 const categories=[...root.querySelectorAll('.tip-category-section,.plant-category-section')];
 const buttons=new Map();
 function setCategory(s,open){s.classList.toggle('kv-category-collapsed',!open);const b=buttons.get(s);if(b){b.setAttribute('aria-expanded',String(open));b.textContent=open?'Close −':'Explore +';}}
 for(const s of categories){const header=s.querySelector(':scope > .plant-cat-header');if(!header)continue;const b=document.createElement('button');b.type='button';b.className='kv-category-toggle';b.setAttribute('aria-label','Toggle '+(header.querySelector('h2')?.textContent||'category'));header.append(b);buttons.set(s,b);setCategory(s,!mobile.matches);b.addEventListener('click',()=>setCategory(s,s.classList.contains('kv-category-collapsed')));}
 function compact(el,label){if(!el||el.closest('.kv-compact'))return;const d=document.createElement('details');d.className='kv-compact';d.open=!mobile.matches;const s=document.createElement('summary');s.textContent=label;const body=document.createElement('div');body.className='kv-compact-body';el.before(d);d.append(s,body);body.append(el);return d;}
 for(const [sel,label] of [['.knowledge-route-lab','Browse by garden condition'],['.knowledge-access-panel','Guidance and garden tools'],['.plant-access-panel','Find plants for your garden']]){const e=root.querySelector(sel);const d=compact(e,label);if(d&&sel==='.plant-access-panel')d.open=true;}
 // Keep all original plant profile content, IDs and links; group major sections rather than truncate.
 if(location.pathname.includes('/plants/')&&!root.classList.contains('knowledge-showroom')){
 const article=root.querySelector('.article-body');
 if(article){
  const children=[...article.children];let group=null;
  for(const e of children){
   if(e.matches('h2')){const d=document.createElement('details');d.className='kv-compact';d.open=!mobile.matches;const s=document.createElement('summary'),body=document.createElement('div');body.className='kv-compact-body';e.before(d);d.append(s,body);s.append(e);group=body;}
   else if(e.matches('section,.editorial-quick-answer,.article-toc,script')){group=null;if(e.matches('section.plant-relationships,section.plant-calendar'))compact(e,e.querySelector('h2')?.textContent||'More plant information');}
   else if(group)group.append(e);
  }
  compact(article.querySelector('.article-toc'),'Jump to a section');
 }
 }
 function reveal(id){const e=document.getElementById(id);if(!e)return;let n=e;while(n){if(n.tagName==='DETAILS')n.open=true;if(buttons.has(n))setCategory(n,true);n=n.parentElement;}}
 root.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"],[data-target],[data-knowledge-route-link]');if(!a)return;let id=a.getAttribute('data-target')||(a.getAttribute('href')||'').slice(1);try{id=decodeURIComponent(id)}catch{}if(id)reveal(id);},true);
 if(location.hash)try{reveal(decodeURIComponent(location.hash.slice(1)))}catch{}
 window.addEventListener('hashchange',()=>{try{reveal(decodeURIComponent(location.hash.slice(1)))}catch{}});
 const input=root.querySelector('#plantSearch,#tipSearch');
 if(input){input.addEventListener('input',()=>{if(input.value.trim())for(const s of categories)setCategory(s,true);});}
 // Exact matcher selection is an additional filter, independent of the existing search.
 const cards=[...root.querySelectorAll('.plant-card-premium')];let banner=null,active=false;
 function clearMatches(){active=false;for(const c of cards)c.classList.remove('kv-filtered-out');for(const s of categories)s.classList.remove('kv-filtered-out');if(banner)banner.remove();banner=null;}
 if(input)input.addEventListener('input',()=>{if(active)clearMatches();});
 root.addEventListener('cgm:plant-catalogue',e=>{
  clearMatches();const ids=new Set(e.detail.slugs);if(!input||!cards.length)return;
  input.value='';const clear=root.querySelector('#plantSearchClear');if(clear)clear.click();
  active=true;let shown=0;
  for(const c of cards){const ok=ids.has(c.dataset.plantSlug);c.classList.toggle('kv-filtered-out',!ok);if(ok)shown++;}
  for(const s of categories){const ok=!!s.querySelector('.plant-card-premium:not(.kv-filtered-out)');s.classList.toggle('kv-filtered-out',!ok);setCategory(s,ok);}
  banner=document.createElement('div');banner.className='kv-matches-banner';banner.setAttribute('role','status');const copy=document.createElement('strong');copy.textContent=shown+' plants matching your selected conditions';const b=document.createElement('button');b.type='button';b.className='btn btn-ghost';b.textContent='Clear matches';b.addEventListener('click',clearMatches);banner.append(copy,b);const stage=root.querySelector('#plant-search-stage');stage.after(banner);stage.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});banner.tabIndex=-1;banner.focus({preventScroll:true});
 });
});
})();