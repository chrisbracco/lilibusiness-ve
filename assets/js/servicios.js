/* Servicios a negociar · calculadora + motion (GSAP + ScrollTrigger + Lenis, progresivo) */

(function () {
  'use strict';

  var RATE = 13.5; // USD por hora acordado para Lilibeth
  var root = document.documentElement;
  var num = new Intl.NumberFormat('es-VE', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  function money(v) { return '$' + num.format(Math.round(v * 100) / 100); }

  // ----- Calculadora de referencia -----
  var calc = document.querySelector('[data-calc]');
  if (calc) {
    var inHours = calc.querySelector('[data-in="hours"]');
    var inSwap = calc.querySelector('[data-in="swap"]');
    var out = function (k) { return calc.querySelector('[data-out="' + k + '"]'); };
    var paintTrack = function (input) {
      var p = (input.value - input.min) / (input.max - input.min) * 100;
      input.style.setProperty('--fill', p + '%');
    };
    var update = function () {
      var h = parseInt(inHours.value, 10);
      var swap = parseInt(inSwap.value, 10) / 100;
      var total = h * RATE;
      var kind = total * swap;
      out('hours').textContent = h + ' h';
      out('swap').textContent = Math.round(swap * 100) + ' %';
      out('total').textContent = money(total);
      out('cash').textContent = money(total - kind);
      out('kind').textContent = money(kind);
      out('days').textContent = '≈ ' + Math.ceil(h / 2) + ' días de trabajo';
      paintTrack(inHours);
      paintTrack(inSwap);
    };
    inHours.addEventListener('input', update);
    inSwap.addEventListener('input', update);
    update();
  }

  // ----- Header -----
  var header = document.querySelector('[data-header]');
  var lastY = window.scrollY;
  function onScrollHeader(y) {
    if (!header) return;
    header.classList.toggle('is-scrolled', y > 40);
    header.classList.toggle('is-hidden', y > lastY && y > 400);
    lastY = y;
  }

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!(window.gsap && window.ScrollTrigger) || reduceMotion) {
    root.classList.remove('js');
    window.addEventListener('scroll', function () { onScrollHeader(window.scrollY); }, { passive: true });
    return;
  }

  root.classList.add('motion-ready');
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);
  var ease = 'expo.out';
  function $(sel) { return document.querySelector(sel); }

  // ----- Lenis -----
  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', function (e) { ScrollTrigger.update(); onScrollHeader(e.scroll); });
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  } else {
    window.addEventListener('scroll', function () { onScrollHeader(window.scrollY); }, { passive: true });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -10, duration: 1.4 });
      else target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // ----- Intro -----
  gsap.set('.s-hero-title .line-inner', { yPercent: 110, y: 0 });
  var intro = gsap.timeline({ defaults: { ease: ease } });
  intro
    .to('.s-hero-title .line-inner', { yPercent: 0, duration: 1.4, stagger: 0.09 }, 0.15)
    .to('[data-hero-fade]', { opacity: 1, y: 0, duration: 1.1, stagger: 0.1 }, 0.55);
  if ($('[data-map-fill]')) {
    intro
      .to('[data-map-fill]', { scaleY: 1, duration: 1.6, ease: 'expo.inOut' }, 1)
      .from('.phase-map-list li', { opacity: 0, x: 16, duration: 1, stagger: 0.18 }, 1.1);
  }

  gsap.to('.orb-a', {
    yPercent: 30, ease: 'none',
    scrollTrigger: { trigger: '.s-hero', start: 'top top', end: 'bottom top', scrub: true }
  });

  // ----- Reveals -----
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: function (batch) {
      gsap.to(batch, { opacity: 1, y: 0, duration: 1.2, ease: ease, stagger: 0.1, overwrite: true });
    }
  });

  // ----- Barras (panel ilustrativo y comparación de velocidad) -----
  gsap.utils.toArray('[data-bar]').forEach(function (bar, i) {
    var w = parseFloat(getComputedStyle(bar).getPropertyValue('--w')) || 1;
    gsap.to(bar, {
      scaleX: w, duration: 1.6, ease: 'expo.out', delay: (i % 3) * 0.12,
      scrollTrigger: { trigger: bar, start: 'top 90%', once: true }
    });
  });

  // ----- Línea del gráfico de evolución -----
  document.querySelectorAll('[data-draw]').forEach(function (path) {
    var len = path.getTotalLength();
    gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, {
      strokeDashoffset: 0, duration: 2, ease: 'power2.inOut',
      scrollTrigger: { trigger: path, start: 'top 88%', once: true }
    });
  });

  // ----- Tarifa: entrada del número -----
  gsap.from('.rate-v', {
    yPercent: 30, opacity: 0, duration: 1.4, ease: ease,
    scrollTrigger: { trigger: '.rate', start: 'top 80%', once: true }
  });
  gsap.from('.rs-mark', {
    left: '0%', duration: 1.6, ease: 'expo.out',
    scrollTrigger: { trigger: '.rate', start: 'top 80%', once: true }
  });

  // ----- Botones magnéticos -----
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('[data-magnetic]').forEach(function (btn) {
      var xTo = gsap.quickTo(btn, 'x', { duration: 0.6, ease: 'power3.out' });
      var yTo = gsap.quickTo(btn, 'y', { duration: 0.6, ease: 'power3.out' });
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.18);
        yTo((e.clientY - r.top - r.height / 2) * 0.3);
      });
      btn.addEventListener('pointerleave', function () { xTo(0); yTo(0); });
    });
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
