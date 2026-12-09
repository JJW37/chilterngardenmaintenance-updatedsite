(function(){
'use strict';
function init(){
 const root=document.querySelector('.cgm-location-v5');if(!root)return;
 const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
 const now=new Date().getMonth(),mobile=matchMedia('(max-width:768px)');
 function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
 function calendar(host,items,strip,fullTable){
  if(items.length!==12||host.querySelector(':scope > .lv-calendar'))return;
  const box=el('div','lv-calendar'),label=el('p','lv-calendar__label','Select a month · gold underline marks the current month'),nav=el('div','lv-months'),panel=el('div','lv-calendar__panel'),full=el('button','lv-calendar__full','Show full year');full.type='button';full.setAttribute('aria-expanded','false');
  nav.setAttribute('role','group');nav.setAttribute('aria-label','Choose a calendar month');
  const cells=strip?[...strip.querySelectorAll('.cal-cell')]:[];
  const buttons=items.map((item,i)=>{const b=el('button','',months[i].slice(0,3));b.type='button';b.setAttribute('aria-label',months[i]);b.setAttribute('aria-pressed','false');if(i===now)b.setAttribute('aria-current','date');
   const dots=el('span','lv-month-dots');dots.setAttribute('aria-hidden','true');
   if(cells[i])for(const bar of cells[i].querySelectorAll('.cal-cell__bar.is-active')){const dot=el('i');dot.dataset.kind=(bar.className.match(/cal-cell__bar--([\w-]+)/)||[])[1]||'activity';dots.append(dot);}
   if(dots.childNodes.length)b.append(dots);b.addEventListener('click',()=>show(i,false));nav.append(b);return b;});
  box.append(label,nav,panel,full);host.insertBefore(box,items[0].parentNode===host?items[0]:fullTable||null);
  let selected=now,expanded=false;
  if(fullTable){box.append(fullTable);fullTable.hidden=true;}else for(const item of items)panel.append(item);
  function show(i,all){
   selected=i;expanded=all;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(!all&&i===j)));
   if(fullTable){fullTable.hidden=!all;panel.hidden=all;if(!all){panel.replaceChildren();const row=items[i],cells=row.querySelectorAll('th,td');panel.append(el('h3','',cells[0]?.textContent||months[i]));if(cells[1]){const p=el('p');p.append(el('strong','','Seasonal activity: '),document.createTextNode(cells[1].textContent));panel.append(p);}if(cells[2]){const p=el('p');p.append(el('strong','','Local focus: '),document.createTextNode(cells[2].textContent));panel.append(p);}}}
   else items.forEach((item,j)=>{item.hidden=!all&&j!==i;item.style.display=item.hidden?'none':'';});
   full.textContent=all?'Show selected month':'Show full year';full.setAttribute('aria-expanded',String(all));
  }
  full.addEventListener('click',()=>show(selected,!expanded));show(now,false);
 }
 function fold(head,nodes,open){
  if(!head||!nodes.length)return;
  const d=el('details','lv-fold'),sum=el('summary'),body=el('div','lv-fold__body');d.open=open;head.before(d);d.append(sum,body);sum.append(head);for(const n of nodes)body.append(n);return d;
 }
 const article=root.querySelector('.article-body');
 if(article&&root.querySelector('#local-calendar')){
  const start=root.querySelector('#local-calendar');
  const monthHeads=[...article.querySelectorAll(':scope > h3')].filter(h=>months.some(m=>h.textContent.trim().startsWith(m+':')));
  if(monthHeads.length===12){
   const strip=start.parentElement.querySelector('.cal-strip');
   const groups=monthHeads.map(h=>{const g=el('div','lv-month-detail');h.before(g);let n=h;while(n){const next=n.nextElementSibling;if(n!==h&&(n.matches('h2,h3')||n.querySelector('a[href*="calendar.html?town="]')))break;g.append(n);n=next;}return g;});
   calendar(article,groups,strip,null);
  }
  const heads=[...article.querySelectorAll(':scope > h2')];
  const jump=el('nav','lv-jump');jump.setAttribute('aria-label','Town guide sections');
  [['local-calendar','Seasonal calendar'],['local-plants','Local plants'],['local-services','Services'],['town-soil-exposure','Soil and exposure']].forEach(([id,label])=>{if(document.getElementById(id)){const a=el('a','',label);a.href='#'+id;jump.append(a);}});
  if(jump.childNodes.length)article.prepend(jump);
  // Keep the calendar immediately accessible; group the other existing sections.
  for(const h of heads){if(h.id==='local-calendar')continue;const nodes=[];let n=h.nextElementSibling;while(n&&!n.matches('h2')&&!n.classList.contains('lv-calendar')){nodes.push(n);n=n.nextElementSibling;}if(nodes.length)fold(h,nodes,!mobile.matches);}
  const openHash=()=>{if(!location.hash)return;let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}let node=document.getElementById(id);while(node){if(node.tagName==='DETAILS')node.open=true;node=node.parentElement;}};
  window.addEventListener('hashchange',openHash);root.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;let node=document.getElementById(a.getAttribute('href').slice(1));while(node){if(node.tagName==='DETAILS')node.open=true;node=node.parentElement;}});openHash();
 }
 // Observe only the original dynamic containers. No changes to town selection or data.
 const annual=root.querySelector('#calendarMonths');
 if(annual){const enhance=()=>{const cards=[...annual.querySelectorAll(':scope > .seasonal-calendar-card')];if(cards.length===12)calendar(annual,cards,annual.querySelector('.cal-strip'),null);};new MutationObserver(enhance).observe(annual,{childList:true});enhance();}
 const grid=root.querySelector('#townDataGrid');
 if(grid){const enhance=()=>{const card=grid.querySelector('.town-data-card--calendar-table');if(!card||card.querySelector('.lv-calendar'))return;const table=card.querySelector('.town-calendar-table-wrap');if(table){const rows=[...table.querySelectorAll('tbody tr')];calendar(card,rows,null,table);}};new MutationObserver(enhance).observe(grid,{childList:true});enhance();}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
}());