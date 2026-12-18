/* Lilibeth Leaño · una sola experiencia
   Script ligero y diferido: revelados con IntersectionObserver (solo transform/opacity),
   enlaces de WhatsApp desde config, y router que muestra la app dentro de la misma página.
   El código de la app (assets/js/app.js) se carga solo al entrar a una vista de la app. */

(function () {
  'use strict';

  var d = document, root = d.documentElement, body = d.body;
  var CFG = window.LILI_CONFIG || {};
  var KEY = 'lili-app-demo-v1';

  function waLink(msg) {
    return 'https://wa.me/' + String(CFG.whatsappLili || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(msg || '');
  }

  // ---------- WhatsApp e Instagram desde config ----------
  d.querySelectorAll('[data-wa]').forEach(function (a) { a.href = waLink(a.getAttribute('data-wa')); });
  if (CFG.instagramLili) d.querySelectorAll('[data-ig]').forEach(function (a) { a.href = 'https://www.instagram.com/' + encodeURIComponent(CFG.instagramLili) + '/'; });

  var booking = d.querySelector('[data-booking]');
  if (booking) {
    booking.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(booking);
      var name = String(f.get('nombre') || '').trim();
      var msg = 'Hola Lilibeth' + (name ? ', soy ' + name : '') + '. Quiero agendar: ' + f.get('interes') + '. Prefiero horario de ' + f.get('horario') + '.';
      window.open(waLink(msg), '_blank', 'noopener');
    });
  }

  // ---------- Revelados, contadores y estados por visibilidad ----------
  var hasIO = 'IntersectionObserver' in window;
  var nf = new Intl.NumberFormat('es-VE');

  function count(el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = nf.format(end); return; }
    var t0 = 0, dur = 1400;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur);
      el.textContent = nf.format(Math.round(end * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (hasIO) {
    root.classList.add('io');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        if (e.target.hasAttribute('data-count')) count(e.target);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    d.querySelectorAll('.rv, [data-count], .steps-wrap').forEach(function (el) {
      if (el.hasAttribute('data-count')) el.textContent = '0';
      io.observe(el);
    });

    // Cabecera: sombra al bajar (sin escuchar el scroll)
    var sentinel = d.querySelector('.top-sentinel');
    if (sentinel) new IntersectionObserver(function (es) { body.classList.toggle('scrolled', !es[0].isIntersecting); }).observe(sentinel);

    // Botón flotante: visible entre el final del hero y el cierre
    var heroOut = false, ctaIn = false;
    var fabSync = function () { body.classList.toggle('fab-on', heroOut && !ctaIn); };
    var hero = d.getElementById('inicio'), cta = d.getElementById('agenda');
    if (hero) new IntersectionObserver(function (es) { heroOut = !es[0].isIntersecting; fabSync(); }).observe(hero);
    if (cta) new IntersectionObserver(function (es) { ctaIn = es[0].isIntersecting; fabSync(); }).observe(cta);

    // Marquee: se pausa fuera de pantalla
    var mq = d.querySelector('.marquee');
    if (mq) new IntersectionObserver(function (es) { mq.classList.toggle('paused', !es[0].isIntersecting); }).observe(mq);
  }

  // ---------- Router: landing y app en la misma página ----------
  var landing = d.getElementById('landing');
  var appView = d.getElementById('app-view');
  var appState = 'idle'; // idle | loading | ready
  var queue = [];

  function loadApp(cb) {
    if (appState === 'ready') return cb();
    queue.push(cb);
    if (appState === 'loading') return;
    appState = 'loading';
    appView.innerHTML = '<div class="app-loading"><span></span>Cargando…</div>';
    var s = d.createElement('script');
    s.src = 'assets/js/app.js';
    s.onload = function () { appState = 'ready'; var q = queue; queue = []; q.forEach(function (f) { f(); }); };
    s.onerror = function () { appState = 'idle'; queue = []; appView.innerHTML = '<div class="app-loading">No se pudo cargar la app. Revisa tu conexión y vuelve a intentar.</div>'; };
    body.appendChild(s);
  }

  var prefetched = false;
  function prefetch() {
    if (prefetched || appState !== 'idle') return;
    prefetched = true;
    var l = d.createElement('link');
    l.rel = 'prefetch'; l.as = 'script'; l.href = 'assets/js/app.js';
    d.head.appendChild(l);
  }
  ['pointerover', 'touchstart', 'focusin'].forEach(function (ev) {
    d.addEventListener(ev, function (e) {
      if (e.target.closest && e.target.closest('a[href^="#/"]')) prefetch();
    }, { passive: true });
  });

  function isAppRoute(h) { return /^#\/./.test(h); }

  function route() {
    var h = location.hash;
    if (isAppRoute(h)) {
      var entering = !body.classList.contains('mode-app');
      body.classList.add('mode-app');
      landing.hidden = true;
      appView.hidden = false;
      if (entering) window.scrollTo(0, 0);
      loadApp(function () { window.LiliApp.render(); });
    } else {
      var leaving = body.classList.contains('mode-app');
      body.classList.remove('mode-app', 'is-print');
      appView.hidden = true;
      landing.hidden = false;
      d.querySelectorAll('[data-nav]').forEach(function (a) { a.classList.remove('on'); a.removeAttribute('aria-current'); });
      var target = h && h.length > 2 ? d.getElementById(h.slice(1)) : null;
      if (target) target.scrollIntoView();
      else if (leaving || h === '#/') window.scrollTo(0, 0);
    }
  }
  window.addEventListener('hashchange', route);
  route();

  // ---------- Reiniciar demo ----------
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-reset-demo]');
    if (!b) return;
    if (!window.confirm('¿Reiniciar los datos demo? Se borra lo guardado en este navegador.')) return;
    try { localStorage.removeItem(KEY); } catch (err) { /* sin almacenamiento */ }
    if (window.LiliApp) window.LiliApp.reload();
    if (isAppRoute(location.hash)) window.LiliApp && window.LiliApp.render();
    var t = d.getElementById('toast');
    if (t) { t.textContent = 'Datos demo reiniciados'; t.classList.add('show'); setTimeout(function () { t.classList.remove('show'); }, 2000); }
  });
})();
