(function () {
  'use strict';
  function init() {
    var nav = document.querySelector('.cgm-section-navigation');
    if (!nav) return;
    var header = document.querySelector('.header');
    var links = Array.from(nav.querySelectorAll('[data-cgm-section-link]'));
    var sections = links.map(function(link) { return document.getElementById(link.hash.slice(1)); });
    var label = nav.querySelector('[data-cgm-section-progress]');
    var title = nav.querySelector('[data-cgm-section-title]');
    var bar = nav.querySelector('[data-cgm-section-bar]');
    function measure() {
      var height = header ? header.offsetHeight : 0;
      document.documentElement.style.setProperty('--cgm-header-height', height + 'px');
      document.documentElement.style.setProperty('--cgm-section-offset', (height + nav.offsetHeight + 10) + 'px');
    }
    function update() {
      var top = (header ? header.offsetHeight : 0) + nav.offsetHeight + 24;
      var active = 0;
      sections.forEach(function(section,index) { if (section && section.getBoundingClientRect().top <= top) active = index; });
      links.forEach(function(link,index) {
        link.classList.toggle('is-active', index === active);
        if (index === active) link.setAttribute('aria-current','step');
        else link.removeAttribute('aria-current');
      });
      label.textContent = String(active + 1).padStart(2,'0') + ' / ' + String(links.length).padStart(2,'0');
      title.textContent = links[active].textContent.trim();
      bar.style.width = ((active+1)/links.length*100) + '%';
    }
    var pending = false;
    function schedule() { if (pending) return; pending = true; window.requestAnimationFrame(function() { pending=false; update(); }); }
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',function(){ measure(); schedule(); });
    if (typeof ResizeObserver === 'function') { var observer = new ResizeObserver(function(){ measure(); schedule(); }); if(header) observer.observe(header); observer.observe(nav); }
    measure(); update();
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
}());
