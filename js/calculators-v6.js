(function(){'use strict';
function init(){
 const root=document.querySelector('body.cgm-calculator-v6 main');if(!root)return;
 const form=root.querySelector('.calc-form');if(!form)return;
 const steps=[...form.querySelectorAll(':scope > .calc-step')];
 const submit=form.querySelector(':scope > button[onclick]');
 if(!steps.length||!submit)return;
 const m=matchMedia('(max-width:768px)'),per=4,count=Math.ceil(steps.length/per);let page=0,all=!m.matches;
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 const help=root.querySelector('.callout-warning');if(help){const d=el('details','cv-guide');d.open=!m.matches;const s=el('summary','','How this tool works');help.before(d);d.append(s,help);}
 const progress=el('div','cv-progress'),top=el('div','cv-progress__top'),label=el('strong','',''),toggle=el('button','','Show all questions'),track=el('div','cv-progress__track');toggle.type='button';toggle.setAttribute('aria-expanded',String(all));label.setAttribute('aria-live','polite');top.append(label,toggle);track.style.gridTemplateColumns='repeat('+count+',minmax(0,1fr))';track.setAttribute('role','group');track.setAttribute('aria-label','Question groups');progress.append(top,track);form.prepend(progress);
 const controls=el('div','cv-controls'),prev=el('button','btn btn-ghost','← Previous'),next=el('button','btn btn-primary','Next questions →');prev.type=next.type='button';controls.append(prev,next);submit.before(controls);
 const tabs=Array.from({length:count},(_,i)=>{const b=el('button','',String(i+1));b.type='button';b.setAttribute('aria-label','Questions '+(i*per+1)+' to '+Math.min(steps.length,(i+1)*per));b.addEventListener('click',()=>{page=i;all=false;render(true);});track.append(b);return b;});
 function render(focus){
  steps.forEach((s,i)=>{s.hidden=!all&&(i<page*per||i>=(page+1)*per);});
  label.textContent=all?'All '+steps.length+' questions':'Questions '+(page*per+1)+'–'+Math.min(steps.length,(page+1)*per)+' of '+steps.length;
  toggle.textContent=all?'Show in groups':'Show all questions';toggle.setAttribute('aria-expanded',String(all));tabs.forEach((t,i)=>{if(!all&&i===page)t.setAttribute('aria-current','step');else t.removeAttribute('aria-current');});
  controls.hidden=all||count===1;prev.disabled=page===0;next.hidden=page===count-1;submit.hidden=!all&&page!==count-1;
  if(focus){label.tabIndex=-1;label.focus({preventScroll:true});progress.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
 }
 prev.addEventListener('click',()=>{page=Math.max(0,page-1);render(true);});next.addEventListener('click',()=>{page=Math.min(count-1,page+1);render(true);});toggle.addEventListener('click',()=>{all=!all;render(false);});
 m.addEventListener?.('change',e=>{all=!e.matches;render(false);});render(false);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();