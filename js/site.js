// Trade Park - shared site script. Works on every page; each feature guards on the elements it needs.
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var isHome = document.body.getAttribute('data-page') === 'home';

  // ---- image slots: drop in real photos with siteSlots({ about:'x.jpg', ... }) ----
  window.siteSlots = function (m) {
    for (var k in m) {
      var v = m[k], s = document.querySelector('[data-slot="' + k + '"]');
      if (!s) continue;
      var im = new Image();
      im.src = typeof v === 'string' ? v : v.src;
      im.alt = (typeof v === 'object' && v.alt) || s.dataset.alt || '';
      Array.prototype.forEach.call(s.querySelectorAll(':scope > img'), function (o) { o.remove(); });
      s.prepend(im);
    }
  };
  document.querySelectorAll('[data-slot] img').forEach(function (i) {
    if (i.complete && !i.naturalWidth) i.remove();
    else i.addEventListener('error', function () { i.remove(); }, { once: true });
  });

  // ---- mobile menu ----
  var nav = document.querySelector('.nav');
  var toggle = nav && nav.querySelector('.nav__toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.querySelectorAll('.nav__links a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); });
    });
  }

  // ---- logo / name scrolls to top (on home) ----
  var brandLink = document.querySelector('a.brand');
  if (brandLink && isHome) {
    brandLink.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', location.pathname);
    });
  }

  // ---- scroll: sticky nav, progress bar, scroll-to-top button + percentage ----
  var bar = document.querySelector('.progress__bar');
  var toTop = document.querySelector('.to-top');
  var fill = toTop && toTop.querySelector('.to-top__fill');
  var pctEl = toTop && toTop.querySelector('.to-top__pct');
  var RING = 157; // 2*pi*25

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var max = root.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.min(y / max, 1) : 0;
    if (nav) nav.classList.toggle('is-stuck', y > 10);
    if (bar) bar.style.transform = 'scaleX(' + pct + ')';
    if (fill) fill.style.strokeDashoffset = RING * (1 - pct);
    if (pctEl) pctEl.textContent = Math.round(pct * 100) + '%';
    if (toTop) toTop.classList.toggle('is-visible', y > 400);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  // ---- demo forms: validate and confirm inline (no backend) ----
  document.querySelectorAll('form.form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      var endpoint = form.getAttribute('data-ajax');
      if (!endpoint) return; // no JS endpoint: let the native POST to the form's action run
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var btn = form.querySelector('button[type="submit"]');
      var ok = form.querySelector('.form__ok');
      var label = btn && btn.textContent;
      if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
      fetch(endpoint, { method: 'POST', headers: { 'Accept': 'application/json' }, body: new FormData(form) })
        .then(function (r) { return r.json(); })
        .then(function () { if (ok) ok.hidden = false; if (btn) btn.textContent = 'Request received'; form.reset(); })
        .catch(function () { form.submit(); }); // network/CORS failure: fall back to a full-page POST
    });
  });

  // ---- enhanced motion (only with GSAP + motion allowed) ----
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (!hasGsap || reduce) { root.classList.remove('js'); return; } // reveal everything, static page
  root.classList.add('anim');
  gsap.registerPlugin(ScrollTrigger);

  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 86%',
    onEnter: function (els) { gsap.to(els, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.9, stagger: 0.08, ease: 'power3.out', overwrite: true }); }
  });

  gsap.utils.toArray('[data-parallax]').forEach(function (el) {
    gsap.fromTo(el, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el.closest('section'), scrub: true, start: 'top bottom', end: 'bottom top' } });
  });

  var stage = document.querySelector('.stage__parallax');
  var hero = document.querySelector('.hero');
  if (stage && hero && window.matchMedia('(pointer:fine)').matches) {
    var qx = gsap.quickTo(stage, 'x', { duration: 0.6, ease: 'power3' });
    var qy = gsap.quickTo(stage, 'y', { duration: 0.6, ease: 'power3' });
    hero.addEventListener('mousemove', function (e) {
      var r = this.getBoundingClientRect();
      qx((e.clientX - r.left - r.width / 2) * 0.02);
      qy((e.clientY - r.top - r.height / 2) * 0.02);
    });
  }

  var track = document.querySelector('[data-journey]');
  if (track && window.innerWidth > 960) {
    var getScroll = function () { return track.scrollWidth - window.innerWidth + 120; };
    gsap.to(track, {
      x: function () { return -getScroll(); },
      ease: 'none',
      scrollTrigger: { trigger: '.journey', pin: true, scrub: 0.6, start: 'top top', end: function () { return '+=' + getScroll(); }, invalidateOnRefresh: true }
    });
  }

  gsap.utils.toArray('[data-route]').forEach(function (p, i) {
    var len = p.getTotalLength();
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(p, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut', delay: i * 0.12, scrollTrigger: { trigger: '.dest__map', start: 'top 70%' } });
  });

  if (window.matchMedia('(pointer:fine)').matches) {
    root.classList.add('has-cursor');
    var dot = document.querySelector('.cursor-dot'), ring = document.querySelector('.cursor-ring');
    if (dot && ring) {
      var dx = gsap.quickTo(dot, 'x', { duration: 0.12 }), dy = gsap.quickTo(dot, 'y', { duration: 0.12 });
      var rx = gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power3' });
      window.addEventListener('mousemove', function (e) { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
      document.querySelectorAll('a, button, [data-cursor]').forEach(function (el) {
        el.addEventListener('mouseenter', function () { root.classList.add('cursor-active'); });
        el.addEventListener('mouseleave', function () { root.classList.remove('cursor-active'); });
      });
    }
  }

  ScrollTrigger.refresh();
})();
