(function () {
  'use strict';
  function init() {
    document.querySelectorAll('[data-cgm-comparison]').forEach(function (frame) {
      var control = frame.querySelector('input[type="range"]');
      if (!control) return;
      function render() {
        var v = Math.max(0,Math.min(100,Number(control.value)));
        frame.style.setProperty('--split',v+'%');
        control.setAttribute('aria-valuetext',v+'% before, '+(100-v)+'% after');
      }
      control.addEventListener('input',render);
      control.addEventListener('change',render);
      render();
      control.disabled=false;
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
}());
