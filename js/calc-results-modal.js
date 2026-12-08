/* CGM Calculator Results Modal v3.
   The modal always clones the visible calculator result itself. It does not
   calculate, summarise, or invent a second answer, so the popup and the page
   show exactly the same horticultural output. */
(function () {
  'use strict';
  var modal;
  var modalBody;
  var resultEl;
  var isOpen = false;
  var previousFocus;

  function buildModal() {
    modal = document.createElement('div');
    modal.className = 'calc-result-modal';
    modal.id = 'calcResultModal';
    modal.innerHTML =
      '<div class="calc-result-modal__inner" role="dialog" aria-modal="true" aria-labelledby="calcModalTitle">' +
        '<div class="calc-result-modal__header">' +
          '<h3 class="calc-result-modal__title" id="calcModalTitle">Your tailored result</h3>' +
          '<button type="button" class="calc-result-modal__close" id="calcModalClose" aria-label="Close result">&times;</button>' +
        '</div>' +
        '<div class="calc-result-modal__body" id="calcModalBody"></div>' +
        '<div class="calc-result-modal__footer">' +
          '<a class="btn btn-primary" href="/chilterngardenmaintenance-updatedsite/booking/">Get a Quote</a>' +
          '<a class="btn btn-whatsapp" href="https://wa.me/447467657459" target="_blank" rel="noopener">WhatsApp</a>' +
          '<a class="btn btn-ghost" href="/chilterngardenmaintenance-updatedsite/guides/">Garden Guides</a>' +
        '</div>' +
      '</div>';
    // Calculator output must never wait for a scroll-triggered reveal.
    // The clone is not observed by the page's IntersectionObserver.
    var style = document.createElement('style');
    style.textContent =
      '.calc-result[data-cgm-reveal], .calc-result [data-cgm-reveal], .calc-result-modal__body .calc-result, .calc-result-modal__body [data-cgm-reveal] { opacity:1 !important; transform:none !important; visibility:visible !important; transition:none !important; }' +
      '.calc-result-modal .calc-result-modal__title { color:#fff !important; }' +
      '.calc-result-modal { background:rgba(21,40,28,.8) !important; border:0 !important; border-radius:0 !important; box-shadow:none !important; }';
    document.head.appendChild(style);
    document.body.appendChild(modal);
    modalBody = modal.querySelector('#calcModalBody');
    modal.addEventListener('click', function (event) {
      if (event.target === modal || event.target.closest('#calcModalClose')) {
        event.preventDefault();
        closeModal();
      }
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen) closeModal();
    });
  }

  function copyExactResult() {
    if (!resultEl || !modalBody) return false;
    var clone = resultEl.cloneNode(true);
    clone.removeAttribute('id');
    clone.hidden = false;
    clone.style.display = '';
    [clone].concat(Array.prototype.slice.call(clone.querySelectorAll('[data-cgm-reveal]'))).forEach(function (node) {
      node.removeAttribute('data-cgm-reveal');
    });
    clone.style.opacity = '1';
    clone.style.transform = 'none';
    clone.style.visibility = 'visible';
    modalBody.innerHTML = '';
    modalBody.appendChild(clone);
    return !!clone.textContent.trim();
  }

  function openModal() {
    if (!copyExactResult() || isOpen) return;
    previousFocus = document.activeElement;
    isOpen = true;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    modal.querySelector('#calcModalClose').focus();
  }

  function closeModal() {
    if (!modal || !isOpen) return;
    isOpen = false;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    if (previousFocus && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
  }

  function init() {
    resultEl = document.querySelector('.calc-result[id$="-result"]');
    if (!resultEl) return;
    buildModal();
    var observer = new MutationObserver(function () {
      if (!resultEl.hidden && resultEl.textContent.trim().length > 30) openModal();
    });
    observer.observe(resultEl, { childList: true, subtree: true, attributes: true, characterData: true, attributeFilter: ['hidden'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
