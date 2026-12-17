/* Lilibeth Leaño · Propuesta boceto
   Motion: GSAP + ScrollTrigger + Lenis (progresivo: sin librerías, la página se ve completa). */

(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // CONFIGURACIÓN · PENDIENTE: número de WhatsApp de Lilibeth
  // Formato internacional sin "+" ni espacios, p. ej. "58412XXXXXXX".
  // Mientras esté vacío, los enlaces abren WhatsApp con el mensaje listo
  // para elegir el contacto (wa.me/?text=...).
  // ---------------------------------------------------------------------------
  var WHATSAPP_NUMBER = '';

  var root = document.documentElement;

  function waLink(message) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
  }

  // ----- Enlaces de paquetes -----
  document.querySelectorAll('.js-wa').forEach(function (a) {
    var interest = a.getAttribute('data-wa-interest');
    a.href = waLink('Hola Lilibeth, vi tu página y quiero información sobre: ' + interest + '.');
  });

  // ----- Formulario de pre-agenda -----
  var form = document.querySelector('[data-booking]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var name = (data.get('nombre') || '').toString().trim();
      var interest = data.get('interes');
      var time = data.get('horario');
      var msg = 'Hola Lilibeth' + (name ? ', soy ' + name : '') +
        '. Quiero agendar: ' + interest + '. Prefiero horario de ' + time + '.';
      window.open(waLink(msg), '_blank', 'noopener');
    });
  }

  // ----- Header: fondo al hacer scroll, se oculta al bajar -----
  var header = document.querySelector('[data-header]');
  var lastY = window.scrollY;
  function onScrollHeader(y) {
    if (!header) return;
    header.classList.toggle('is-scrolled', y > 40);
    var goingDown = y > lastY && y > 400;
    header.classList.toggle('is-hidden', goingDown);
    lastY = y;
  }

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = window.gsap && window.ScrollTrigger;

  if (!hasGsap || reduceMotion) {
    // Sin animaciones: todo visible
    root.classList.remove('js');
    window.addEventListener('scroll', function () { onScrollHeader(window.scrollY); }, { passive: true });
    return;
  }

  root.classList.add('motion-ready');

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  // ----- Lenis (scroll suave) -----
  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', function (e) { ScrollTrigger.update(); onScrollHeader(e.scroll); });
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  } else {
    window.addEventListener('scroll', function () { onScrollHeader(window.scrollY); }, { passive: true });
  }

  // Anclas internas
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: id === '#inicio' ? -200 : -10, duration: 1.4 });
      else target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  var ease = 'expo.out';

  // ----- 01 · Intro del hero -----
  gsap.set('.hero-title .line-inner', { yPercent: 110, y: 0 });
  var intro = gsap.timeline({ defaults: { ease: ease } });
  intro
    .to('.hero-title .line-inner', { yPercent: 0, duration: 1.4, stagger: 0.09 }, 0.15)
    .to('[data-portrait] .portrait-frame', { opacity: 1, duration: 0.01 }, 0.25)
    .fromTo('[data-portrait-media]',
      { clipPath: 'inset(100% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut' }, 0.25)
    .fromTo('.monogram', { scale: 1.25, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.8 }, 0.8)
    .fromTo('.portrait-arcs path', { opacity: 0 }, { opacity: 1, duration: 1.2, stagger: 0.12 }, 1)
    .to('[data-hero-fade]', { opacity: 1, y: 0, duration: 1.1, stagger: 0.1 }, 0.6)
    .to('[data-float]', { opacity: 1, duration: 1 }, 1.3)
    .from('[data-float]', { y: 24, duration: 1.2, stagger: 0.15 }, 1.3);

  // Flotación suave continua de las tarjetas
  gsap.utils.toArray('[data-float]').forEach(function (el, i) {
    gsap.to(el, { y: i % 2 ? 8 : -8, duration: 3.2 + i, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 2.4 });
  });

  // Parallax del retrato
  gsap.to('[data-portrait-media] .monogram', {
    yPercent: 14, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });
  gsap.to('.orb-a', {
    yPercent: 30, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });

  // ----- Reveals genéricos -----
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: function (batch) {
      gsap.to(batch, { opacity: 1, y: 0, duration: 1.2, ease: ease, stagger: 0.12, overwrite: true });
    }
  });

  // ----- Línea del proceso -----
  var fill = document.querySelector('[data-steps-fill]');
  if (fill) {
    gsap.to(fill, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: '[data-steps]', start: 'top 70%', end: 'bottom 60%', scrub: 0.6 }
    });
  }

  // ----- Contadores -----
  var fmt = new Intl.NumberFormat('es-VE');
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    var obj = { v: 0 };
    el.textContent = '0';
    ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: function () {
        gsap.to(obj, {
          v: end, duration: 2, ease: 'power3.out',
          onUpdate: function () { el.textContent = fmt.format(Math.round(obj.v)); }
        });
      }
    });
  });

  // ----- Frase destacada: palabras que se encienden con el scroll -----
  var statement = document.querySelector('[data-statement] p');
  if (statement) {
    var words = [];
    (function split(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var s = document.createElement('span');
            s.className = 'word';
            s.textContent = part;
            frag.appendChild(s);
            words.push(s);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          split(child);
        }
      });
    })(statement);
    gsap.fromTo(words, { opacity: 0.16 }, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: statement, start: 'top 80%', end: 'bottom 45%', scrub: true }
    });
  }

  // ----- Galería con parallax por tile -----
  gsap.utils.toArray('.tile').forEach(function (tile) {
    var speed = parseFloat(tile.getAttribute('data-speed')) || 0;
    gsap.fromTo(tile.querySelector('.tile-in'), { yPercent: -speed }, {
      yPercent: speed, ease: 'none',
      scrollTrigger: { trigger: tile, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });
  gsap.from('.tile', {
    scale: 0.94, opacity: 0, duration: 1.2, ease: ease, stagger: 0.08,
    scrollTrigger: { trigger: '.gallery', start: 'top 85%', once: true }
  });

  // ----- CTA: título con leve escala -----
  gsap.fromTo('.cta-title', { scale: 0.92, transformOrigin: 'left bottom' }, {
    scale: 1, ease: 'none',
    scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'top 30%', scrub: true }
  });

  // ----- Botones magnéticos (solo puntero fino) -----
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
