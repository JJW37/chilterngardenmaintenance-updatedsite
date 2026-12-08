/* Chiltern Garden Management - main.js (v3)
   Handles: mobile nav toggle (native click, Safari-safe),
   cookie consent, smooth scroll, contact-float widget.
*/
(function loadPremiumExperience() {
  var path = window.location.pathname;
  var premiumRoutes = ['/about/', '/tips/', '/calculators/', '/guides/', '/garden-passport/', '/plants/', '/services/', '/booking/'];
  if (!premiumRoutes.some(function (route) { return path.indexOf(route) !== -1; })) return;
  if (document.documentElement.dataset.cgmPremiumBooted === 'true') return;
  document.documentElement.dataset.cgmPremiumBooted = 'true';

  var style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = '/chilterngardenmaintenance-updatedsite/css/premium-experience.css?v=20261208header';
  document.head.appendChild(style);

  var script = document.createElement('script');
  script.src = '/chilterngardenmaintenance-updatedsite/js/premium-experience.js?v=20260810-knowledgefix';
  script.defer = true;
  document.head.appendChild(script);
})();

// Shared Stage I mobile accessibility layer, including legacy article/town pages.
(function loadMobileAccessibility() {
  var parts = window.location.pathname.split('/');
  if (parts.some(function (part) { return part === 'portal' || part === 'login' || part === 'cgm-client-portal-dev'; })) return;
  if (document.querySelector('link[data-cgm-mobile-accessibility]')) return;
  var base = window.location.hostname.toLowerCase() === 'jjw37.github.io' ? '/chilterngardenmaintenance-updatedsite' : '';
  var link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = base + '/css/mobile-accessibility.css?v=20261208-stage1';
  link.setAttribute('data-cgm-mobile-accessibility','');
  document.head.appendChild(link);
})();

document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  // ---- Shared brand identity ----
  // Keep the repeated static-site header consistent without rewriting hundreds
  // of otherwise independent HTML pages.
  var isGitHubPagesHost = window.location.hostname.toLowerCase() === "jjw37.github.io";
  var siteBasePath = isGitHubPagesHost ? "/chilterngardenmaintenance-updatedsite" : "";
  var brandName = "Chiltern Garden Management";
  var replaceBrandName = function (value) {
    return value.replace(/Chiltern Garden Maintenance/g, brandName);
  };
  if (document.title) document.title = replaceBrandName(document.title);
  document.querySelectorAll("[alt], [title], [aria-label]").forEach(function (el) {
    ["alt", "title", "aria-label"].forEach(function (attr) {
      var value = el.getAttribute(attr);
      if (value) el.setAttribute(attr, replaceBrandName(value));
    });
  });
  var textWalker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  var textNode;
  while ((textNode = textWalker.nextNode())) {
    var parent = textNode.parentElement;
    if (parent && !parent.closest("script, style, noscript, svg")) {
      textNode.nodeValue = replaceBrandName(textNode.nodeValue);
    }
  }
  document.querySelectorAll("meta[content]").forEach(function (meta) {
    var value = meta.getAttribute("content");
    if (value) meta.setAttribute("content", replaceBrandName(value));
  });
  document.querySelectorAll('script[type="application/ld+json"]').forEach(function (schema) {
    schema.textContent = replaceBrandName(schema.textContent);
  });
  document.querySelectorAll(".brand").forEach(function (brand) {
    brand.href = siteBasePath + "/";
    var brandTitle = brand.querySelector(".brand-title");
    if (brandTitle) {
      var primaryName = brandTitle.querySelector("strong");
      var secondaryName = brandTitle.querySelector("span");
      if (primaryName) primaryName.textContent = "Chiltern Garden";
      if (secondaryName) secondaryName.textContent = "Management";
    }
    brand.querySelectorAll(".brand-logo").forEach(function (logo) {
      // Use the original CGM emblem, identical to the client login page.
      logo.src = siteBasePath + "/images/cgm-logo-square.png";
      logo.alt = "Chiltern Garden Management logo";
    });
  });



  // Show the requested web brand while domain hosting is configured separately.
  document.querySelectorAll("footer").forEach(function (footer) {
    if (footer.querySelector(".cgm-brand-domain")) return;
    var domain = document.createElement("p");
    domain.className = "cgm-brand-domain";
    domain.textContent = "www.chilterngardenmanagement.com";
    domain.style.cssText = "text-align:center;font-size:.8rem;margin:1rem 0;opacity:.85;overflow-wrap:anywhere";
    footer.appendChild(domain);
  });


  // Canonical public navigation; never change private portal pages.
  if (!window.location.pathname.split("/").some(function (part) {
        return part === "portal" || part === "login" || part === "cgm-client-portal-dev";
      }) &&
      !document.body.classList.contains("portal-page") &&
      !document.body.classList.contains("login-page") &&
      !document.body.classList.contains("admin-login-page") &&
      !document.body.classList.contains("admin-dashboard-page")) {
    var publicHeader = document.querySelector("header.header");
    if (publicHeader && publicHeader.querySelector(".nav .brand")) {
      var template = document.createElement("template");
      template.innerHTML = "<header class=\"header\">\n    <div class=\"container\">\n      <nav class=\"nav\" aria-label=\"Primary\">\n        <a class=\"brand\" href=\"/chilterngardenmaintenance-updatedsite/\">\n          <img class=\"brand-logo\" src=\"/chilterngardenmaintenance-updatedsite/images/cgm-logo-square.png\" alt=\"Chiltern Garden Maintenance logo\" width=\"48\" height=\"48\">\n          <span class=\"brand-title\"><strong>Chiltern Garden</strong><span>Maintenance</span></span>\n        </a>\n        <div class=\"nav-links\" aria-label=\"Site links\">\n          <a href=\"/chilterngardenmaintenance-updatedsite/services/\">Services</a>\n          <a href=\"/chilterngardenmaintenance-updatedsite/portfolio/\">Portfolio</a>\n          <div class=\"nav-dropdown\">\n            <button class=\"nav-dropdown-toggle\" type=\"button\" aria-haspopup=\"true\" aria-expanded=\"false\">Garden Knowledge <svg xmlns=\"http://www.w3.org/2000/svg\" width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"margin-left:2px;\"><path d=\"m6 9 6 6 6-6\"/></svg></button>\n            <div class=\"nav-dropdown-menu\"><a href=\"/chilterngardenmaintenance-updatedsite/tips/\">Gardening Knowledge</a>\n<a href=\"/chilterngardenmaintenance-updatedsite/plants/\">Chiltern Plant Library</a>\n<a href=\"/chilterngardenmaintenance-updatedsite/calculators/\">Garden Tools &amp; Planners</a>\n<a href=\"/chilterngardenmaintenance-updatedsite/guides/\">Garden Guides</a>\n<a href=\"/chilterngardenmaintenance-updatedsite/garden-passport/\">Garden Passport</a></div>\n          </div>\n          <a href=\"/chilterngardenmaintenance-updatedsite/locations/\">Locations</a>\n          <a href=\"/chilterngardenmaintenance-updatedsite/about/maintenance.html\">The CGM Method</a>\n        </div>\n        <div class=\"nav-cta\">\n          <a class=\"btn btn-ghost\" href=\"/chilterngardenmaintenance-updatedsite/login/\" data-client-login-link aria-label=\"Open the secure client login\" style=\"margin-right:.5rem;\">Client Login</a>\n          <a class=\"btn btn-primary\" href=\"/chilterngardenmaintenance-updatedsite/booking/\">Get a Quote</a>\n          <button id=\"mobileMenuToggle\" class=\"mobile-menu-toggle\" type=\"button\" aria-controls=\"mobileMenu\" aria-expanded=\"false\" aria-label=\"Open navigation menu\"><span aria-hidden=\"true\">&#9776;</span></button>\n        </div>\n      </nav>\n    </div>\n    <nav id=\"mobileMenu\" class=\"mobile-menu\" hidden aria-label=\"Mobile navigation\">\n      <a href=\"/chilterngardenmaintenance-updatedsite/services/\">Services</a><a href=\"/chilterngardenmaintenance-updatedsite/portfolio/\">Portfolio</a>\n      <div class=\"mobile-gk-section\">\n        <button class=\"mobile-gk-toggle\" type=\"button\" aria-expanded=\"false\" aria-controls=\"mobileGK\">Garden Knowledge <svg xmlns=\"http://www.w3.org/2000/svg\" width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"mobile-gk-chevron\"><path d=\"m6 9 6 6 6-6\"/></svg></button>\n        <div class=\"mobile-gk-items\" id=\"mobileGK\" hidden><a href=\"/chilterngardenmaintenance-updatedsite/tips/\">Gardening Knowledge</a>\n<a href=\"/chilterngardenmaintenance-updatedsite/plants/\">Chiltern Plant Library</a>\n<a href=\"/chilterngardenmaintenance-updatedsite/calculators/\">Garden Tools &amp; Planners</a>\n<a href=\"/chilterngardenmaintenance-updatedsite/guides/\">Garden Guides</a>\n<a href=\"/chilterngardenmaintenance-updatedsite/garden-passport/\">Garden Passport</a></div>\n      </div>\n      <a href=\"/chilterngardenmaintenance-updatedsite/locations/\">Locations</a><a href=\"/chilterngardenmaintenance-updatedsite/about/maintenance.html\">The CGM Method</a>\n      <a href=\"/chilterngardenmaintenance-updatedsite/login/\" data-client-login-link>Client Login</a>\n      <a href=\"/chilterngardenmaintenance-updatedsite/booking/\">Get a Quote</a>\n      <a href=\"https://wa.me/447467657459\" target=\"_blank\" rel=\"noopener\">WhatsApp</a>\n    </nav>\n  </header>".split("/chilterngardenmaintenance-updatedsite/").join(siteBasePath + "/");
      var standardHeader = template.content.firstElementChild;
      var currentNav = publicHeader.querySelector(".nav");
      var currentLinks = currentNav.querySelector(".nav-links");
      var currentActions = currentNav.querySelector(".nav-cta");
      var currentMobile = publicHeader.querySelector("#mobileMenu");
      var activePaths = Array.prototype.map.call(publicHeader.querySelectorAll("a.active, a[aria-current='page']"), function (link) {
        return link.getAttribute("href");
      });
      var standardLinks = standardHeader.querySelector(".nav-links");
      var standardActions = standardHeader.querySelector(".nav-cta");
      var standardMobile = standardHeader.querySelector("#mobileMenu");
      [standardLinks, standardMobile].forEach(function (menu) {
        menu.querySelectorAll("a").forEach(function (link) {
          if (activePaths.indexOf(link.getAttribute("href")) !== -1) link.classList.add("active");
        });
      });
      if (currentLinks) currentLinks.replaceWith(standardLinks);
      else currentNav.insertBefore(standardLinks, currentActions || null);
      if (currentActions) currentActions.replaceWith(standardActions);
      else currentNav.appendChild(standardActions);
      if (currentMobile) currentMobile.replaceWith(standardMobile);
      else publicHeader.appendChild(standardMobile);
    }
  }

  // ---- Client portal entry point ----
  // One small enhancer keeps the public navigation consistent across the
  // static site without hand-editing hundreds of individual HTML files.
  // Portal pages have their own sign-in/sign-out controls and are excluded.
  var clientPortalLoginUrl = siteBasePath + "/login/";
  if (!document.body.classList.contains("portal-page") &&
      !document.body.classList.contains("login-page") &&
      !document.body.classList.contains("admin-login-page") &&
      !document.body.classList.contains("admin-dashboard-page")) {
    var navCta = document.querySelector(".nav-cta");
    if (navCta && !navCta.querySelector("[data-client-login-link], a[href*='/login/']")) {
      var clientLogin = document.createElement("a");
      clientLogin.href = clientPortalLoginUrl;
      clientLogin.className = "btn btn-ghost";
      clientLogin.textContent = "Client Login";
      clientLogin.setAttribute("data-client-login-link", "true");
      clientLogin.setAttribute("aria-label", "Open the secure client login");
      clientLogin.style.marginRight = ".5rem";
      var primaryCta = navCta.querySelector(".btn-primary");
      navCta.insertBefore(clientLogin, primaryCta || navCta.firstChild);
    }
    document.querySelectorAll("[data-client-login-link]").forEach(function (link) {
      link.href = clientPortalLoginUrl;
    });
  }

  // ---- Mobile navigation (Safari-safe native click) ----
  var menuToggle = document.getElementById("mobileMenuToggle");
  var mobileMenu = document.getElementById("mobileMenu");

  if (!menuToggle || !mobileMenu) {
    console.error("CGM mobile navigation elements were not found.");
  } else {
    var setMenuState = function (isOpen) {
      mobileMenu.hidden = !isOpen;
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
      );
      document.documentElement.classList.toggle("mobile-menu-open", isOpen);
      var icon = menuToggle.querySelector("span");
      if (icon) icon.textContent = isOpen ? "×" : "☰";
    };

    menuToggle.addEventListener("click", function (event) {
      event.preventDefault();
      var isCurrentlyOpen =
        menuToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!isCurrentlyOpen);
    });

    // Close menu when a link is tapped
    mobileMenu.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setMenuState(false);
      }
    });

    // Close on Escape
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        setMenuState(false);
        menuToggle.focus();
      }
    });
  }

  // ---- Garden Knowledge collapsible section in mobile menu ----
  var gkToggle = document.querySelector(".mobile-gk-toggle");
  var gkItems = document.getElementById("mobileGK");

  if (gkToggle && gkItems) {
    gkToggle.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      var isOpen = gkToggle.getAttribute("aria-expanded") === "true";
      gkItems.hidden = isOpen;
      gkToggle.setAttribute("aria-expanded", String(!isOpen));
      gkToggle.classList.toggle("gk-open", !isOpen);
    });
  }

  // ---- Cookie banner ----
  var banner = document.getElementById("cookie-banner");
  var acceptBtn = document.getElementById("cookie-accept");
  var rejectBtn = document.getElementById("cookie-reject");
  var KEY = "cgm_cookie_consent";
  var stored = null;
  try {
    stored = localStorage.getItem(KEY);
  } catch (e) {}

  if (banner) {
    if (!stored) {
      banner.hidden = false;
    }
    if (acceptBtn) {
      acceptBtn.addEventListener("click", function () {
        try {
          localStorage.setItem(KEY, "accepted");
          localStorage.setItem("cookieConsent", "accepted");
        } catch (e) {}
        banner.hidden = true;
        loadGA();
        window.dispatchEvent(new CustomEvent("cookieConsentChanged", { detail: "accepted" }));
      });
    }
    if (rejectBtn) {
      rejectBtn.addEventListener("click", function () {
        try {
          localStorage.setItem(KEY, "rejected");
          localStorage.setItem("cookieConsent", "rejected");
        } catch (e) {}
        banner.hidden = true;
        window.dispatchEvent(new CustomEvent("cookieConsentChanged", { detail: "rejected" }));
      });
    }
  }


  // ---- Google Analytics: load only after consent ----
  var GA_ID = "G-SYLGY77VNE";
  var GA_LOADED = false;

  function loadGA() {
    if (GA_LOADED) return;
    GA_LOADED = true;
    // Queue gtag calls before the library is loaded so they fire in order.
    window.dataLayer = window.dataLayer || [];
    function gtag(){ window.dataLayer.push(arguments); }
    window.gtag = gtag;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    s.onerror = function() { GA_LOADED = false; }; // allow retry on network failure
    document.head.appendChild(s);
    gtag("js", new Date());
    gtag("config", GA_ID, { anonymize_ip: true });
  }

  // If user previously accepted, load GA immediately
  if (stored === "accepted") {
    loadGA();
  }


  // ---- Contact float widget ----
  var contactFloat = document.querySelector("[data-contact-float]");
  var contactToggle = document.querySelector("[data-contact-toggle]");
  var contactPanel = document.querySelector("[data-contact-panel]");
  var contactClose = document.querySelector("[data-contact-close]");

  if (contactFloat && contactToggle && contactPanel) {
    setTimeout(function () {
      contactFloat.hidden = false;
    }, 1500);

    contactToggle.addEventListener("click", function () {
      var isHidden = contactPanel.hidden;
      contactPanel.hidden = !isHidden;
    });

    if (contactClose) {
      contactClose.addEventListener("click", function () {
        contactPanel.hidden = true;
      });
    }

    document.addEventListener("click", function (e) {
      if (!contactFloat.contains(e.target) && !contactPanel.hidden) {
        contactPanel.hidden = true;
      }
    });
  }

  // ---- Smooth-scroll for anchor links ----
  if (
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href").slice(1);
        if (!id) return;
        var target = document.getElementById(id);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  // ---- Back to top button ----
  // Appears bottom-left once the user has scrolled down past 400px,
  // smooth-scrolls to the top of the page when clicked.
  var backToTop = document.getElementById("backToTop");
  if (backToTop) {
    var toggleBackToTop = function () {
      // Remove the hidden attribute the first time we want to show it,
      // then use the .is-visible class to animate opacity/transform.
      if (window.scrollY > 400) {
        if (backToTop.hidden) {
          backToTop.hidden = false;
          // Force a reflow so the transition runs on the next frame.
          // Without this, the button snaps in without animating.
          void backToTop.offsetWidth;
        }
        backToTop.classList.add("is-visible");
      } else {
        backToTop.classList.remove("is-visible");
      }
    };

    // Use passive listener for performance - we only read scrollY.
    window.addEventListener("scroll", toggleBackToTop, { passive: true });
    // Run once on load in case the page was reloaded mid-scroll.
    toggleBackToTop();

    backToTop.addEventListener("click", function () {
      var reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: reduceMotion ? "auto" : "smooth"
      });
      // Move focus back to the top of the document for keyboard users.
      document.body.focus({ preventScroll: true });
    });
  }

  // ---- Rotating search suggestions ----
  // Finds every <input> with a data-suggestions attribute (a JSON array of
  // suggestion strings) and cycles the placeholder through them every 3.5
  // seconds. Rotation pauses when the input is focused or has text, and
  // resumes when it's blurred and empty. This gives the search bars a
  // lively, intelligent feel without distracting the user.
  var rotatingInputs = document.querySelectorAll("input[data-suggestions]");
  rotatingInputs.forEach(function (input) {
    var raw = input.getAttribute("data-suggestions");
    var suggestions;
    try {
      suggestions = JSON.parse(raw);
    } catch (e) {
      return; // malformed JSON - skip this input
    }
    if (!suggestions || suggestions.length === 0) return;

    var originalPlaceholder = input.getAttribute("placeholder") || "";
    var index = 0;
    var timer = null;

    function showNext() {
      // Don't rotate if the user is typing or has text in the field
      if (input === document.activeElement || input.value.length > 0) return;
      var suggestion = suggestions[index % suggestions.length];
      input.setAttribute("placeholder", suggestion);
      index++;
    }

    function startRotation() {
      if (timer) return;
      // Show the first suggestion immediately, then rotate every 3.5s
      showNext();
      timer = setInterval(showNext, 3500);
    }

    function stopRotation() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    // Start rotating on load (after a short delay so the page settles)
    setTimeout(startRotation, 1500);

    // Pause on focus
    input.addEventListener("focus", function () {
      stopRotation();
      // Restore the original placeholder while focused so the user sees
      // the generic prompt, not a rotating suggestion
      input.setAttribute("placeholder", originalPlaceholder);
    });

    // Resume on blur if the field is empty
    input.addEventListener("blur", function () {
      if (input.value.length === 0) {
        startRotation();
      }
    });

    // If the user clears the field (via the clear button or Escape),
    // resume rotation
    input.addEventListener("input", function () {
      if (input.value.length === 0 && input !== document.activeElement) {
        startRotation();
      }
    });
  });

  // ---- Reading progress bar ----
  // Shows on article and plant detail pages. A thin forest-green bar on
  // the left edge of the viewport that fills from 0% at the very top of
  // the page to 100% at the very bottom. Tracks the WHOLE PAGE (not just
  // the article element) so the user sees progress from the very first
  // scroll, making the feature obvious rather than confusing.
  var readingProgress = document.getElementById("readingProgress");
  var readingProgressBar = document.getElementById("readingProgressBar");
  if (readingProgress && readingProgressBar) {
    // Only activate on article pages (.article-body) or plant pages (.plant-hero)
    var articleBody = document.querySelector(".article-body");
    var plantHero = document.querySelector(".plant-hero");
    var contentEl = articleBody || plantHero;

    if (contentEl) {
      // Show the bar immediately on page load so the user sees the feature
      // is there, even before they start scrolling.
      readingProgress.hidden = false;

      function updateProgress() {
        var scrollY = window.scrollY || document.documentElement.scrollTop || 0;
        var docHeight = document.documentElement.scrollHeight;
        var windowHeight = window.innerHeight;
        var scrollable = docHeight - windowHeight;

        if (scrollable <= 0) {
          // Page fits in the viewport without scrolling - show full bar
          readingProgressBar.style.height = "100%";
        } else {
          var pct = Math.max(0, Math.min(100, (scrollY / scrollable) * 100));
          readingProgressBar.style.height = pct + "%";
        }
      }

      window.addEventListener("scroll", updateProgress, { passive: true });
      window.addEventListener("resize", updateProgress);
      updateProgress();
    }
  }

  // ---- Services page: interactive service selector ----
  // Clicking an option on the left updates the right panel to show the
  // recommended starting service + next steps.
  (function() {
    var options = document.querySelectorAll('.svc-selector__option');
    var panels = document.querySelectorAll('.svc-selector__panel');
    if (!options.length || !panels.length) return;

    options.forEach(function(opt) {
      opt.addEventListener('click', function() {
        var id = opt.getAttribute('data-svc-option');
        // Update active states on the buttons
        options.forEach(function(o) { o.classList.remove('is-active'); });
        opt.classList.add('is-active');
        // Show the matching panel, hide others
        panels.forEach(function(p) {
          var panelId = p.getAttribute('data-svc-panel');
          if (panelId === id) {
            p.removeAttribute('hidden');
          } else {
            p.setAttribute('hidden', '');
          }
        });
      });
    });
  })();
});
