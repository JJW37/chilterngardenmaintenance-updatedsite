(function () {
  'use strict';
  function init() {
    var body = document.body;
    if (!body || !body.classList.contains('cgm-sticky-section-page')) return;
    var header = document.querySelector('header.header');
    var bar = document.querySelector('.services-command-bar,.content-command-bar,.estimator-command-bar,.knowledge-command-bar,.about-command-bar,.portfolio-showroom .command-bar');
    var rail = document.querySelector('.services-chapter-rail,.content-chapter-rail,.estimator-chapter-rail,.knowledge-chapter-rail,.about-chapter-rail,.portfolio-showroom .chapter-rail');
    if (!header || !bar || !rail) return;
    var root = document.documentElement;
    function measure() {
      var h = header.getBoundingClientRect().height;
      var b = bar.getBoundingClientRect().height;
      var r = rail.getBoundingClientRect().height;
      root.style.setProperty('--cgm-sticky-header', h + 'px');
      root.style.setProperty('--cgm-sticky-bar', b + 'px');
      root.style.setProperty('--cgm-sticky-rail', r + 'px');
      body.dataset.cgmStickyOffset = String(h + b + r + 12);
    }
    [bar,rail].forEach(function(nav) {
      nav.querySelectorAll('a[href^="#"],[data-studio-action]').forEach(function(link) {
        var id = link.getAttribute('data-studio-action') || (link.getAttribute('href') || '').slice(1);
        var target = document.getElementById(id);
        if (target) target.classList.add('cgm-sticky-anchor');
      });
    });
    document.querySelectorAll('[data-service-chapter],[data-about-chapter],[data-estimator-chapter],[data-knowledge-chapter],[data-studio-chapter],[data-cgm-section-chapter],[data-chapter]').forEach(function(section) {
      section.classList.add('cgm-sticky-anchor');
    });
    measure();
    window.addEventListener('resize',measure,{passive:true});
    window.addEventListener('load',measure,{once:true});
    if (typeof ResizeObserver === 'function') {
      var observer = new ResizeObserver(measure);
      [header,bar,rail].forEach(function(el){observer.observe(el);});
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
}());
