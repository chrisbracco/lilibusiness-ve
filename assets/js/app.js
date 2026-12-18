/* App de la propuesta (se carga bajo demanda desde site.js al entrar a una vista #/...).
   Incluye: datos demo + persistencia (localStorage), gráficas SVG propias y vistas.
   Ningún dato de las personas demo corresponde a personas reales. */

/* Persistencia DEMO en localStorage + generador de ~100 personas ficticias.
   Ningún dato aquí corresponde a personas reales. */

(function () {
  'use strict';

  var KEY = 'lili-app-demo-v1';
  var CFG = window.LILI_CONFIG;

  // ---------- Fechas (locales, AAAA-MM-DD) ----------
  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return iso(new Date()); }
  function addDays(isoDate, n) {
    var p = isoDate.split('-').map(Number);
    var d = new Date(p[0], p[1] - 1, p[2]);
    d.setDate(d.getDate() + n);
    return iso(d);
  }
  function daysBetween(a, b) {
    var pa = a.split('-').map(Number), pb = b.split('-').map(Number);
    return Math.round((new Date(pb[0], pb[1] - 1, pb[2]) - new Date(pa[0], pa[1] - 1, pa[2])) / 86400000);
  }

  // ---------- RNG determinístico ----------
  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  var FIRST = ['Ana', 'María', 'Carla', 'Daniela', 'Gabriela', 'Valentina', 'Andrea', 'Paola', 'Luisa', 'Fernanda',
    'Mariana', 'Sofía', 'Isabel', 'Patricia', 'Carolina', 'Verónica', 'Rosa', 'Elena', 'Claudia', 'Natalia',
    'Adriana', 'Beatriz', 'Diana', 'Laura', 'Mónica', 'Sandra', 'Yolanda', 'Milagros', 'Josefina', 'Karina',
    'Luis', 'José', 'Carlos', 'Miguel', 'Andrés', 'Jorge', 'Rafael', 'Pedro', 'Daniel', 'Ricardo'];
  var MEALS = {
    'Desayuno': ['Batido + fruta', 'Arepa con huevo', 'Avena con fruta', 'Pan integral con queso', 'Yogur con granola'],
    'Media mañana': ['Fruta', 'Puñado de frutos secos', 'Yogur', 'Té', 'Nada'],
    'Almuerzo': ['Pollo con ensalada', 'Pescado con arroz', 'Carne con vegetales', 'Pasta con vegetales', 'Lentejas con arroz'],
    'Merienda': ['Fruta', 'Galletas', 'Batido', 'Café con leche', 'Nada'],
    'Cena': ['Ensalada con atún', 'Arepa con pollo', 'Sopa de vegetales', 'Tortilla de vegetales', 'Batido']
  };
  var NOTES = ['Prefiere horario de tarde.', 'Viene acompañada de una amiga.', 'Pidió recordar la cita por WhatsApp.',
    'Le cuesta registrar la cena: reforzar.', 'Interesada en eventos de comunidad.', 'Consultar si quiere pasar a otro tipo de servicio.'];

  var CRM = ['prospecto', 'evaluacion', 'activo', 'inactivo', 'preferente', 'distribuidor'];

  function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
  function round(n, d) { var f = Math.pow(10, d || 1); return Math.round(n * f) / f; }

  function makePerson(r, i, t) {
    var servicios = CFG.servicios;
    var id = 'p' + String(i + 1).padStart(3, '0');
    var first = FIRST[i % FIRST.length];
    var initial = String.fromCharCode(65 + Math.floor(r() * 26));
    var roll = r();
    var status = roll < .55 ? 'activo' : roll < .63 ? 'evaluacion' : roll < .73 ? 'prospecto'
      : roll < .88 ? 'inactivo' : roll < .97 ? 'preferente' : 'distribuidor';
    var engaged = status === 'activo' || status === 'preferente' || status === 'distribuidor';
    var svc = servicios[Math.floor(r() * servicios.length)];

    var p = {
      id: id,
      demo: true,
      name: first + ' ' + initial + '.',
      email: 'persona' + (i + 1) + '@demo.local',
      type: svc.id,
      status: status,
      createdAt: addDays(t, -Math.floor(20 + r() * 160)),
      heightCm: Math.round(150 + r() * 30),
      measurements: [],
      meals: {},
      consumption: {},
      notes: [],
      planText: '',
      lastContact: addDays(t, -Math.floor(r() * 25)),
      nextFollowUp: addDays(t, Math.floor(r() * 12) - 2),
      nextAppointment: engaged || status === 'evaluacion' ? addDays(t, 1 + Math.floor(r() * 10)) : '',
      phone: '',
      instagram: ''
    };
    if (r() < .14) p.nextFollowUp = t;

    // Medidas: cada ~14 días
    if (status !== 'prospecto') {
      var n = status === 'evaluacion' ? 1 : 2 + Math.floor(r() * 6);
      var w = 55 + r() * 40, waist = 70 + r() * 35, hip = 90 + r() * 30, fat = 22 + r() * 18;
      var start = engaged ? addDays(t, -(n - 1) * 14 - Math.floor(r() * 4)) : addDays(t, -(n - 1) * 14 - 30 - Math.floor(r() * 30));
      for (var k = 0; k < n; k++) {
        p.measurements.push({ date: addDays(start, k * 14), peso: round(w), cintura: round(waist), cadera: round(hip), grasa: round(fat) });
        w += -0.9 + r() * 1.2; waist += -1 + r() * 1.3; hip += -0.8 + r() * 1.1; fat += -0.6 + r() * 0.8;
      }
    }

    // Check-in de comidas y consumo: últimos 14 días para personas activas
    if (engaged) {
      var rate = .45 + r() * .5;
      for (var d = 13; d >= 0; d--) {
        var day = addDays(t, -d);
        if (r() < rate) {
          var entry = {};
          CFG.comidas.forEach(function (m) { entry[m] = pick(r, MEALS[m] || ['Registro demo']); });
          p.meals[day] = entry;
          var c = {};
          svc.consumos.forEach(function (item) { if (r() < .8) c[item.id] = true; });
          p.consumption[day] = c;
        }
      }
      if (r() < .3) { delete p.meals[t]; delete p.consumption[t]; }
    }

    if (r() < .35) p.notes.push({ date: addDays(t, -Math.floor(r() * 20)), text: pick(r, NOTES) + ' (nota demo)' });
    return p;
  }

  function seed() {
    var r = rng(20261218);
    var t = today();
    var people = [];
    for (var i = 0; i < 100; i++) people.push(makePerson(r, i, t));
    // La persona demo para "Entrar con perfil demo" siempre tiene historial completo
    var demo = people[0];
    demo.status = 'activo';
    demo.name = 'Ana R.';
    demo.nextAppointment = addDays(t, 3);
    if (demo.measurements.length < 4) {
      demo.measurements = [];
      var w = 72.4;
      for (var k = 0; k < 6; k++) {
        demo.measurements.push({ date: addDays(t, -70 + k * 14), peso: round(w), cintura: round(86 - k * .7), cadera: round(104 - k * .5), grasa: round(33 - k * .4) });
        w -= .4 + (k % 2) * .3;
      }
    }
    if (Object.keys(demo.meals).length < 6) {
      var dsvc = service(demo.type);
      for (var d = 13; d >= 1; d--) {
        if (d % 4 === 0) continue;
        var day = addDays(t, -d), entry = {}, c = {};
        CFG.comidas.forEach(function (m, j) { entry[m] = (MEALS[m] || ['Registro demo'])[(d + j) % 5]; });
        dsvc.consumos.forEach(function (item, j) { if ((d + j) % 5) c[item.id] = true; });
        demo.meals[day] = entry;
        demo.consumption[day] = c;
      }
    }
    delete demo.meals[t];
    delete demo.consumption[t];
    return { version: 1, seededAt: t, currentUserId: null, people: people };
  }

  var state;
  function load() {
    try { state = JSON.parse(localStorage.getItem(KEY)); } catch (e) { state = null; }
    if (!state || state.version !== 1 || !Array.isArray(state.people)) { state = seed(); save(); }
    return state;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* almacenamiento lleno o bloqueado */ }
  }
  function reset() { localStorage.removeItem(KEY); return load(); }

  function person(id) { return state.people.find(function (p) { return p.id === id; }); }
  function current() { return state.currentUserId ? person(state.currentUserId) : null; }
  function service(id) { return CFG.servicios.find(function (s) { return s.id === id; }) || CFG.servicios[0]; }

  function addPerson(data) {
    var t = today();
    var p = {
      id: 'u' + Date.now().toString(36),
      demo: false,
      name: data.name,
      email: data.email,
      type: data.type,
      status: 'evaluacion',
      createdAt: t,
      heightCm: null,
      measurements: [],
      meals: {},
      consumption: {},
      notes: [],
      planText: '',
      lastContact: t,
      nextFollowUp: addDays(t, 1),
      nextAppointment: addDays(t, 7),
      phone: '',
      instagram: '',
      consentAt: new Date().toISOString()
    };
    state.people.unshift(p);
    state.currentUserId = p.id;
    save();
    return p;
  }

  // ---------- Métricas ----------
  function lastActivity(p) {
    var days = Object.keys(p.meals).concat(p.measurements.map(function (m) { return m.date; }));
    return days.sort().pop() || '';
  }
  function isActive(p) {
    if (p.status === 'inactivo' || p.status === 'prospecto') return false;
    var la = lastActivity(p);
    return !!la && daysBetween(la, today()) <= 14;
  }
  function hasCheckinToday(p) { return !!p.meals[today()]; }
  function checkinRate(p, days) {
    var t = today(), n = 0;
    for (var d = 0; d < days; d++) if (p.meals[addDays(t, -d)]) n++;
    return n / days;
  }
  function consumptionRate(p, days) {
    var t = today(), svc = service(p.type), done = 0, total = 0;
    for (var d = 0; d < days; d++) {
      var c = p.consumption[addDays(t, -d)];
      if (!c) continue;
      svc.consumos.forEach(function (item) { total++; if (c[item.id]) done++; });
    }
    return total ? done / total : 0;
  }

  window.Store = {
    load: load, save: save, reset: reset,
    get state() { return state; },
    person: person, current: current, service: service, addPerson: addPerson,
    lastActivity: lastActivity, isActive: isActive, hasCheckinToday: hasCheckinToday,
    checkinRate: checkinRate, consumptionRate: consumptionRate,
    today: today, addDays: addDays, daysBetween: daysBetween, CRM: CRM
  };
})();

/* Gráficas propias en SVG (sin librerías: funcionan offline). */

(function () {
  'use strict';

  var fmtDate = new Intl.DateTimeFormat('es-VE', { day: 'numeric', month: 'short' });
  function d(isoDate) { var p = isoDate.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function n(v) { return String(Math.round(v * 10) / 10).replace('.', ','); }

  /* Línea de progreso. points: [{date:'AAAA-MM-DD', value:Number}] */
  function line(points, opts) {
    opts = opts || {};
    var W = 340, H = 170, L = 36, R = 14, T = 16, B = 28;
    var color = opts.color || '#9C4B55';
    var unit = opts.unit || '';
    var uid = 'g' + Math.random().toString(36).slice(2, 8);
    points = (points || []).filter(function (p) { return typeof p.value === 'number' && !isNaN(p.value); });

    if (points.length === 0) {
      return '<div class="chart-empty">Aún no hay registros para graficar.</div>';
    }

    var xs = points.map(function (p) { return d(p.date).getTime(); });
    var ys = points.map(function (p) { return p.value; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
    var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var pad = Math.max((y1 - y0) * 0.25, 1);
    y0 -= pad; y1 += pad;
    if (x1 === x0) { x0 -= 86400000; x1 += 86400000; }

    function X(t) { return L + (t - x0) / (x1 - x0) * (W - L - R); }
    function Y(v) { return T + (1 - (v - y0) / (y1 - y0)) * (H - T - B); }

    var pts = points.map(function (p, i) { return [X(xs[i]), Y(p.value)]; });
    var path = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    var area = path + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + (H - B) + ' L' + pts[0][0].toFixed(1) + ' ' + (H - B) + ' Z';

    var grid = '';
    for (var g = 0; g <= 3; g++) {
      var gv = y0 + (y1 - y0) * g / 3, gy = Y(gv);
      grid += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + gy.toFixed(1) + '" y2="' + gy.toFixed(1) + '" class="c-grid"/>' +
        '<text x="' + (L - 6) + '" y="' + (gy + 3.5).toFixed(1) + '" class="c-label" text-anchor="end">' + n(gv) + '</text>';
    }

    var dots = pts.map(function (p, i) {
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.6" class="c-dot" style="stroke:' + color + '">' +
        '<title>' + fmtDate.format(d(points[i].date)) + ': ' + n(points[i].value) + ' ' + unit + '</title></circle>';
    }).join('');

    var last = pts[pts.length - 1];
    var lastLabel = '<text x="' + Math.min(last[0], W - R - 2).toFixed(1) + '" y="' + (last[1] - 9).toFixed(1) + '" class="c-value" text-anchor="end" style="fill:' + color + '">' +
      n(points[points.length - 1].value) + ' ' + unit + '</text>';

    var xl = '<text x="' + L + '" y="' + (H - 8) + '" class="c-label">' + fmtDate.format(d(points[0].date)) + '</text>' +
      (points.length > 1 ? '<text x="' + (W - R) + '" y="' + (H - 8) + '" class="c-label" text-anchor="end">' + fmtDate.format(d(points[points.length - 1].date)) + '</text>' : '');

    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (opts.label || 'Gráfica de progreso') + '">' +
      '<defs><linearGradient id="' + uid + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="' + color + '" stop-opacity=".28"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>' +
      grid +
      '<path d="' + area + '" fill="url(#' + uid + ')"/>' +
      '<path d="' + path + '" class="c-line" style="stroke:' + color + '"/>' +
      dots + lastLabel + xl + '</svg>';
  }

  /* Dona. segments: [{label, value, color}] */
  function donut(segments, center) {
    var total = segments.reduce(function (s, x) { return s + x.value; }, 0) || 1;
    var r = 42, c = 2 * Math.PI * r, off = 0;
    var arcs = segments.map(function (s) {
      var len = s.value / total * c;
      var a = '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="' + s.color + '" stroke-width="16" stroke-dasharray="' +
        Math.max(len - 2, 0).toFixed(2) + ' ' + (c - Math.max(len - 2, 0)).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 60 60)"><title>' + s.label + ': ' + s.value + '</title></circle>';
      off += len;
      return a;
    }).join('');
    return '<svg class="donut" viewBox="0 0 120 120" role="img" aria-label="Distribución">' +
      '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="#EFE6DB" stroke-width="16"/>' + arcs +
      (center ? '<text x="60" y="58" text-anchor="middle" class="d-num">' + center[0] + '</text><text x="60" y="74" text-anchor="middle" class="d-lab">' + center[1] + '</text>' : '') +
      '</svg>';
  }

  /* Anillo de progreso (0..1) */
  function ring(p, color) {
    var r = 26, c = 2 * Math.PI * r, len = Math.max(0, Math.min(1, p)) * c;
    return '<svg class="ring" viewBox="0 0 64 64" aria-hidden="true">' +
      '<circle cx="32" cy="32" r="' + r + '" fill="none" stroke="#EEF3E8" stroke-width="7"/>' +
      (len > 0.5 ? '<circle cx="32" cy="32" r="' + r + '" fill="none" stroke="' + (color || '#6FA843') + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + len.toFixed(2) + ' ' + c.toFixed(2) + '" transform="rotate(-90 32 32)"/>' : '') +
      '<text x="32" y="37" text-anchor="middle" class="r-num">' + Math.round(p * 100) + '%</text></svg>';
  }

  window.Charts = { line: line, donut: donut, ring: ring };
})();

/* App boceto de Lili · router por hash + vistas (vanilla JS, sin dependencias). */

(function () {
  'use strict';

  var CFG = window.LILI_CONFIG;
  var S = window.Store;
  var C = window.Charts;
  S.load();

  var view = document.getElementById('app-view');
  var PENDING = 'Por confirmar con Lili';

  // ===================================================================
  // Utilidades
  // ===================================================================
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toDate(isoDate) { var p = isoDate.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  var fShort = new Intl.DateTimeFormat('es-VE', { day: 'numeric', month: 'short' });
  var fLong = new Intl.DateTimeFormat('es-VE', { weekday: 'long', day: 'numeric', month: 'long' });
  var fFull = new Intl.DateTimeFormat('es-VE', { day: 'numeric', month: 'long', year: 'numeric' });
  function dShort(x) { return x ? fShort.format(toDate(x)) : '—'; }
  function dLong(x) { return x ? fLong.format(toDate(x)) : '—'; }
  function dFull(x) { return x ? fFull.format(toDate(x)) : '—'; }
  function num(v, dec) {
    if (v == null || v === '' || isNaN(v)) return '—';
    return Number(v).toLocaleString('es-VE', { minimumFractionDigits: 0, maximumFractionDigits: dec == null ? 1 : dec });
  }
  function pct(v) { return Math.round(v * 100) + '%'; }
  function initials(name) { return String(name || '?').split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase(); }
  function relDays(isoDate) {
    if (!isoDate) return '—';
    var n = S.daysBetween(isoDate, S.today());
    if (n === 0) return 'hoy';
    if (n === 1) return 'ayer';
    if (n === -1) return 'mañana';
    if (n < 0) return 'en ' + (-n) + ' días';
    return 'hace ' + n + ' días';
  }
  function pending(v) { return v ? esc(v) : '<span class="pending">' + PENDING + '</span>'; }

  function waLink(message, number) {
    var n = (number || '').replace(/\D/g, '');
    return 'https://wa.me/' + n + '?text=' + encodeURIComponent(message || '');
  }
  function igLink(user) { return user ? 'https://www.instagram.com/' + encodeURIComponent(user.replace(/^@/, '')) + '/' : ''; }

  var ICON = {
    home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    chart: '<path d="M4 19h16"/><path d="M6 15l4-5 4 3 5-7"/>',
    leaf: '<path d="M5 19C5 10 10 5 20 4c0 10-5 15-15 15z"/><path d="M5 19l8-8"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    chat: '<path d="M4 20l1.4-4A8 8 0 1 1 8.6 19z"/><path d="M9 10c0 2.8 2.2 5 5 5"/>',
    ig: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".6" fill="currentColor"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    print: '<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 20h14"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    award: '<circle cx="12" cy="9" r="5"/><path d="M8.5 13l-1.5 8 5-3 5 3-1.5-8"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    star: '<path d="M12 4l2.3 4.8 5.2.7-3.8 3.6.9 5.2L12 15.8 7.4 18.3l.9-5.2-3.8-3.6 5.2-.7z"/>',
    spark: '<path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>'
  };
  function icon(name, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICON[name] + '</svg>'; }

  var STATUS = {
    prospecto: 'Prospecto', evaluacion: 'Evaluación', activo: 'Activo', inactivo: 'Inactivo',
    preferente: 'Cliente preferente', distribuidor: 'Distribuidor'
  };
  function statusBadge(s) { return '<span class="badge st-' + s + '">' + (STATUS[s] || s) + '</span>'; }
  function demoBadge(p) { return p && p.demo ? '<span class="badge badge-demo">Demo</span>' : ''; }

  var TYPE_COLORS = ['#9C4B55', '#A89483', '#6E5A4D', '#C7AE96', '#2A201B'];
  function typeColor(id) {
    var i = CFG.servicios.findIndex(function (s) { return s.id === id; });
    return TYPE_COLORS[(i < 0 ? 0 : i) % TYPE_COLORS.length];
  }

  // ----- Toast -----
  var toastEl = document.getElementById('toast');
  var toastT;
  function toast(msg) {
    toastEl.innerHTML = icon('check') + '<span>' + esc(msg) + '</span>';
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  // ----- Copiar -----
  function copy(text) {
    if (!text) return;
    var done = function () { toast('Copiado: ' + (text.length > 40 ? text.slice(0, 40) + '…' : text)); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('No se pudo copiar'); }
      document.body.removeChild(ta);
    }
  }

  // ----- Descargas -----
  function download(name, content, type) {
    var blob = new Blob([content], { type: type });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  // ===================================================================
  // Piezas compartidas
  // ===================================================================
  function contactButtons() {
    var wa = waLink('Hola Lili, vengo de la app y quiero más información.', CFG.whatsappLili);
    var ig = igLink(CFG.instagramLili);
    return '<div class="contact-row">' +
      '<a class="btn btn-soft" href="' + wa + '" target="_blank" rel="noopener">' + icon('chat') + 'WhatsApp' + (CFG.whatsappLili ? '' : ' <small class="pending-inline">número por confirmar</small>') + '</a>' +
      (ig ? '<a class="btn btn-soft" href="' + ig + '" target="_blank" rel="noopener">' + icon('ig') + '@' + esc(CFG.instagramLili) + '</a>' : '') +
      '</div>';
  }

  function copyField(label, value) {
    return '<div class="copy-field">' +
      '<span class="cf-label">' + label + '</span>' +
      '<span class="cf-value">' + pending(value) + '</span>' +
      '<button class="btn btn-icon" type="button" data-action="copy" data-copy="' + esc(value || '') + '"' + (value ? '' : ' disabled') + ' aria-label="Copiar ' + label + '">' + icon('copy') + '<span>Copiar</span></button>' +
      '</div>';
  }

  function herbalifePaths() {
    var link = CFG.herbalifeLinkDistribuidor;
    return '<div class="paths">' +
      '<article class="path card">' +
        '<p class="path-k">Camino A</p>' +
        '<h3>Distribuidor(a) Independiente</h3>' +
        '<p>Te registras como Distribuidor(a) Independiente de Herbalife con Lili como tu patrocinadora, usando su enlace personalizado.</p>' +
        (link
          ? '<a class="btn btn-primary btn-block" href="' + esc(link) + '" target="_blank" rel="noopener">Ir al registro de Distribuidor ' + icon('arrow') + '</a>'
          : '<button class="btn btn-primary btn-block" type="button" disabled>Enlace de Lili por confirmar</button>') +
        '<p class="fine">Las condiciones de la modalidad, incluido cualquier costo de inscripción, las define Herbalife en su sitio oficial. Revísalas antes de pagar.</p>' +
      '</article>' +
      '<article class="path card">' +
        '<p class="path-k">Camino B</p>' +
        '<h3>Cliente Preferente</h3>' +
        '<p>Compras productos para tu consumo como Cliente Preferente. En el formulario oficial de Herbalife te pedirán los datos de tu patrocinadora:</p>' +
        '<ol class="steps-mini">' +
          '<li>Ingresa el ID de Lili:' + copyField('ID', CFG.herbalifeId) + '</li>' +
          '<li>Ingresa las 3 primeras letras:' + copyField('Letras', CFG.herbalifeTresLetras) + '</li>' +
          '<li><span><strong>Antes de pagar, verifica que aparezca el nombre de ' + esc(CFG.nombreLili) + '</strong> como patrocinadora. Si no aparece, no continúes y escríbele.</span></li>' +
        '</ol>' +
      '</article>' +
    '</div>' +
    '<p class="note-cost">' + icon('check') + 'Acompañarte en el registro no tiene costo para ti.</p>';
  }

  function noUser() {
    return '<section class="wrap narrow center-block">' +
      '<div class="card empty-card">' +
        '<span class="empty-icon">' + icon('user') + '</span>' +
        '<h2>Tu panel te espera</h2>' +
        '<p>Regístrate en un minuto o explora la app con un perfil demo que ya tiene historial.</p>' +
        '<div class="stack-actions">' +
          '<a class="btn btn-primary" href="#/registro">Empieza ya</a>' +
          '<button class="btn btn-ghost" type="button" data-action="demo-login">Entrar con perfil demo</button>' +
        '</div>' +
      '</div></section>';
  }

  // ===================================================================
  // 2 · Registro
  // ===================================================================
  function vRegister() {
    var types = CFG.servicios.map(function (s, i) {
      return '<label class="type-opt">' +
        '<input type="radio" name="type" value="' + esc(s.id) + '"' + (i === 0 ? ' checked' : '') + '>' +
        '<span class="type-card"><span class="svc-dot" style="background:' + typeColor(s.id) + '"></span><strong>' + esc(s.nombre) + '</strong><small>' + esc(s.descripcion) + '</small></span>' +
      '</label>';
    }).join('');

    return '<section class="wrap narrow">' +
      '<a class="back" href="#/">' + icon('back') + 'Inicio</a>' +
      '<div class="form-head"><p class="eyebrow">Registro · demo</p><h1 class="h-page">Crea tu cuenta</h1><p class="muted">Un minuto. En esta demo los datos se guardan solo en este navegador.</p></div>' +
      '<form class="card form" data-form="register" novalidate>' +
        '<label class="field"><span>Nombre</span><input name="name" autocomplete="name" required placeholder="¿Cómo te llamas?"></label>' +
        '<label class="field"><span>Correo</span><input name="email" type="email" autocomplete="email" required placeholder="tucorreo@ejemplo.com"></label>' +
        '<label class="field"><span>Clave</span><input name="password" type="password" autocomplete="new-password" minlength="6" required placeholder="Mínimo 6 caracteres"><small class="hint">Demo: la clave no se guarda.</small></label>' +
        '<fieldset class="field"><legend>Tipo de usuario</legend><div class="type-grid">' + types + '</div></fieldset>' +
        '<label class="consent"><input type="checkbox" name="consent" required><span>Autorizo que se registren mis datos de salud y bienestar (comidas, peso y medidas) para mi seguimiento con Lili. Entiendo que es un registro de seguimiento y no un diagnóstico médico.</span></label>' +
        '<p class="form-error" data-error hidden></p>' +
        '<button class="btn btn-primary btn-lg btn-block" type="submit">Crear mi cuenta</button>' +
      '</form></section>';
  }

  function vRegisterHerbalife() {
    var p = S.current();
    return '<section class="wrap narrow">' +
      '<div class="form-head">' +
        '<p class="eyebrow eyebrow-green">' + icon('leaf') + 'Opcional</p>' +
        '<h1 class="h-page">' + (p ? esc(p.name.split(' ')[0]) + ', ' : '') + 'regístrate en Herbalife con nosotros y obtén beneficios</h1>' +
        '<p class="muted">Si quieres comprar tus productos con beneficios, puedes registrarte con Lili como patrocinadora. Elige el camino que va contigo, o hazlo después.</p>' +
      '</div>' +
      herbalifePaths() +
      '<div class="stack-actions">' +
        '<a class="btn btn-primary btn-lg" href="#/panel">Listo, ir a mi panel</a>' +
        '<a class="btn btn-ghost btn-lg" href="#/panel">Ahora no</a>' +
      '</div>' +
      disclaimerHerbalife() +
    '</section>';
  }

  function disclaimerHerbalife() {
    return '<p class="legal">Esta app no es un sitio oficial de Herbalife. Lili trabaja con productos Herbalife de forma independiente. Los beneficios y condiciones de cada modalidad los informa Herbalife. No se garantizan resultados de salud ni de ingresos.</p>';
  }

  // ===================================================================
  // 3 · Panel del usuario
  // ===================================================================
  var metricSel = 'peso';

  function vUserPanel(tab) {
    var p = S.current();
    if (!p) return noUser();
    tab = tab || 'hoy';
    var svc = S.service(p.type);
    var tabs = [['hoy', 'Hoy'], ['progreso', 'Progreso'], ['plan', 'Plan']].map(function (t) {
      return '<a class="seg' + (t[0] === tab ? ' on' : '') + '" href="#/panel/' + t[0] + '">' + t[1] + '</a>';
    }).join('');

    var body = tab === 'progreso' ? userProgress(p) : tab === 'plan' ? userPlan(p, svc) : userToday(p, svc);

    return '<section class="wrap narrow-wide">' +
      '<div class="panel-head">' +
        '<span class="av">' + esc(initials(p.name)) + '</span>' +
        '<div><p class="muted small">' + esc(dLong(S.today())) + '</p><h1 class="h-page">Hola, ' + esc(p.name.split(' ')[0]) + '</h1>' +
        '<p class="tags"><span class="badge badge-type" style="--bc:' + typeColor(p.type) + '">' + esc(svc.nombre) + '</span>' + demoBadge(p) + '</p></div>' +
      '</div>' +
      '<div class="card appt">' + icon('cal') +
        '<div><p class="appt-k">Próxima cita</p><p class="appt-v">' + (p.nextAppointment ? esc(dLong(p.nextAppointment)) + ' · ' + relDays(p.nextAppointment) : 'Por agendar') + '</p></div>' +
        '<span class="badge badge-pending">Agenda real por conectar</span>' +
      '</div>' +
      '<nav class="segs" aria-label="Secciones del panel">' + tabs + '</nav>' +
      body +
    '</section>';
  }

  function userToday(p, svc) {
    var t = S.today();
    var meals = p.meals[t] || {};
    var cons = p.consumption[t] || {};
    var done = svc.consumos.filter(function (c) { return cons[c.id]; }).length;
    var prog = svc.consumos.length ? done / svc.consumos.length : 0;
    var streak = 0;
    for (var d = 0; d < 14; d++) if (p.meals[S.addDays(t, -d)]) streak++;

    var checklist = svc.consumos.map(function (c) {
      var on = !!cons[c.id];
      return '<li><button type="button" class="check-item' + (on ? ' on' : '') + '" data-action="toggle-consumo" data-item="' + esc(c.id) + '" aria-pressed="' + on + '">' +
        '<span class="ci-box">' + icon('check') + '</span><span class="ci-name">' + esc(c.nombre) + '</span>' +
        '<span class="ci-state">' + (on ? 'Listo' : 'Marcar') + '</span></button></li>';
    }).join('');

    var mealFields = CFG.comidas.map(function (m) {
      return '<label class="field field-row"><span>' + esc(m) + '</span><input name="' + esc(m) + '" value="' + esc(meals[m] || '') + '" placeholder="¿Qué comiste?" autocomplete="off"></label>';
    }).join('');

    return '<div class="grid-2">' +
      '<article class="card">' +
        '<div class="card-head"><h2 class="h-card">' + icon('leaf', 'ic-green') + 'Lo que te toca hoy</h2>' + C.ring(prog) + '</div>' +
        '<p class="muted small">Márcalo cuando lo tomes en el comercio. Depende de tu tipo de usuario.</p>' +
        '<ul class="checklist">' + checklist + '</ul>' +
      '</article>' +
      '<article class="card">' +
        '<div class="card-head"><h2 class="h-card">' + icon('check') + 'Check-in de comidas</h2>' +
          (p.meals[t] ? '<span class="badge badge-ok">Guardado hoy</span>' : '<span class="badge badge-warn">Pendiente</span>') + '</div>' +
        '<form data-form="meals" class="form-tight">' + mealFields +
          '<button class="btn btn-primary btn-block" type="submit">Guardar check-in</button></form>' +
        '<p class="muted small streak">' + icon('star') + 'Check-ins en los últimos 14 días: <strong>' + streak + '</strong></p>' +
      '</article>' +
    '</div>';
  }

  function measurementForm(p, formName) {
    var fields = CFG.medidas.map(function (m) {
      return '<label class="field"><span>' + esc(m.nombre) + ' <small>(' + esc(m.unidad) + ')' + (m.opcional ? ' · opcional' : '') + '</small></span>' +
        '<input name="' + esc(m.id) + '" type="number" inputmode="decimal" step="' + m.paso + '" min="0"' + (m.opcional ? '' : ' required') + '></label>';
    }).join('');
    return '<form data-form="' + formName + '" data-id="' + esc(p.id) + '" class="measure-form">' +
      '<label class="field"><span>Fecha</span><input name="date" type="date" value="' + S.today() + '" max="' + S.today() + '" required></label>' +
      '<label class="field"><span>Estatura <small>(cm)</small></span><input name="height" type="number" inputmode="numeric" min="100" max="230" value="' + (p.heightCm || '') + '"></label>' +
      fields +
      '<button class="btn btn-primary btn-block" type="submit">' + icon('plus') + 'Guardar medidas</button>' +
    '</form>';
  }

  function metricChips(p) {
    return '<div class="metric-chips" role="tablist">' + CFG.medidas.map(function (m) {
      return '<button type="button" class="chip-btn' + (m.id === metricSel ? ' on' : '') + '" data-action="metric" data-metric="' + m.id + '">' + esc(m.nombre) + '</button>';
    }).join('') + '</div>';
  }

  function metricChart(p) {
    var m = CFG.medidas.find(function (x) { return x.id === metricSel; }) || CFG.medidas[0];
    var pts = p.measurements.map(function (x) { return { date: x.date, value: x[m.id] }; });
    return C.line(pts, { unit: m.unidad, label: 'Evolución de ' + m.nombre });
  }

  function historyTable(p) {
    if (!p.measurements.length) return '<p class="muted small">Sin registros todavía.</p>';
    var head = '<tr><th>Fecha</th>' + CFG.medidas.map(function (m) { return '<th>' + esc(m.nombre) + '</th>'; }).join('') + '</tr>';
    var rows = p.measurements.slice().reverse().map(function (x) {
      return '<tr><td>' + dShort(x.date) + '</td>' + CFG.medidas.map(function (m) { return '<td>' + num(x[m.id]) + '</td>'; }).join('') + '</tr>';
    }).join('');
    return '<div class="table-wrap"><table class="table"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div>';
  }

  function deltaText(p, id, unit) {
    var ms = p.measurements.filter(function (x) { return typeof x[id] === 'number'; });
    if (ms.length < 2) return '—';
    var d = ms[ms.length - 1][id] - ms[0][id];
    return (d > 0 ? '+' : d < 0 ? '−' : '') + num(Math.abs(d)) + ' ' + unit;
  }

  function userProgress(p) {
    var last = p.measurements[p.measurements.length - 1];
    return '<div class="kgrid">' +
      '<div class="ktile"><p class="t-k">Último peso</p><p class="t-v">' + (last ? num(last.peso) + ' <small>kg</small>' : '—') + '</p></div>' +
      '<div class="ktile"><p class="t-k">Desde tu primer registro</p><p class="t-v">' + deltaText(p, 'peso', 'kg') + '</p></div>' +
      '<div class="ktile"><p class="t-k">Registros</p><p class="t-v">' + p.measurements.length + '</p></div>' +
    '</div>' +
    '<div class="grid-2">' +
      '<article class="card">' +
        '<div class="card-head"><h2 class="h-card">' + icon('chart') + 'Tu progreso</h2></div>' +
        metricChips(p) + '<div data-chart>' + metricChart(p) + '</div>' +
        '<p class="muted small">Tus registros, tal cual. Cada cuerpo tiene su ritmo: la gráfica es para acompañarte, no para compararte.</p>' +
      '</article>' +
      '<article class="card">' +
        '<div class="card-head"><h2 class="h-card">' + icon('plus') + 'Registrar medidas</h2></div>' +
        measurementForm(p, 'measure-user') +
      '</article>' +
    '</div>' +
    '<article class="card">' +
      '<div class="card-head"><h2 class="h-card">Historial</h2></div>' + historyTable(p) +
    '</article>' +
    '<article class="card docs">' +
      '<div><h2 class="h-card">' + icon('print') + 'Tus documentos</h2><p class="muted small">Se abren como vista imprimible: elige "Guardar como PDF" en tu navegador.</p></div>' +
      '<div class="stack-actions">' +
        '<a class="btn btn-primary" href="#/imprimir/avance/' + esc(p.id) + '?auto=1">' + icon('download') + 'Generar PDF de avance</a>' +
        '<a class="btn btn-ghost" href="#/imprimir/certificado/' + esc(p.id) + '?auto=1">' + icon('award') + 'Certificado de avance</a>' +
      '</div>' +
    '</article>';
  }

  function planBlock(p, svc) {
    if (p.planText && p.planText.trim()) {
      return '<p class="plan-src"><span class="badge badge-accent">Plan personalizado</span> asignado por Lili</p>' +
        '<div class="plan-text">' + esc(p.planText).replace(/\n/g, '<br>') + '</div>';
    }
    return '<p class="plan-src"><span class="badge badge-accent">Plantilla</span> de ' + esc(svc.nombre) + '</p>' +
      '<ul class="plan-list">' + svc.planPlantilla.map(function (x) {
        return '<li><span>' + esc(x.momento) + '</span><strong>' + (x.detalle === PENDING ? '<span class="pending">' + PENDING + '</span>' : esc(x.detalle)) + '</strong></li>';
      }).join('') + '</ul>';
  }

  function userPlan(p, svc) {
    return '<div class="grid-2">' +
      '<article class="card">' +
        '<div class="card-head"><h2 class="h-card">' + icon('leaf', 'ic-green') + 'Tu plan de alimentación</h2></div>' +
        planBlock(p, svc) +
        '<p class="muted small">El plan de ejemplo lo carga Lili. Si tienes dudas, pregúntale en tu próxima cita.</p>' +
      '</article>' +
      '<article class="card">' +
        '<div class="card-head"><h2 class="h-card">En cada visita</h2></div>' +
        '<ul class="tag-list">' + svc.consumos.map(function (c) { return '<li class="tag tag-green">' + esc(c.nombre) + '</li>'; }).join('') + '</ul>' +
        '<p class="muted small">Según tu tipo de usuario: ' + esc(svc.nombre) + '.</p>' +
      '</article>' +
    '</div>';
  }

  // ===================================================================
  // 4 · Panel de Lili
  // ===================================================================
  var filt = { q: '', type: '', status: '', noCheckin: false, followToday: false };
  var PAGE = 25, listLimit = PAGE;

  function filtered() {
    var q = filt.q.trim().toLowerCase();
    var t = S.today();
    return S.state.people.filter(function (p) {
      if (q && p.name.toLowerCase().indexOf(q) < 0 && p.email.toLowerCase().indexOf(q) < 0) return false;
      if (filt.type && p.type !== filt.type) return false;
      if (filt.status && p.status !== filt.status) return false;
      if (filt.noCheckin && (!S.isActive(p) || S.hasCheckinToday(p))) return false;
      if (filt.followToday && p.nextFollowUp !== t) return false;
      return true;
    });
  }

  function personRow(p) {
    var la = S.lastActivity(p);
    return '<li><a class="p-row" href="#/lili/p/' + esc(p.id) + '">' +
      '<span class="av sm" style="--ac:' + typeColor(p.type) + '">' + esc(initials(p.name)) + '</span>' +
      '<span class="p-main"><strong>' + esc(p.name) + '</strong>' + demoBadge(p) +
        '<small>' + esc(S.service(p.type).nombre) + ' · últ. actividad ' + relDays(la) + '</small></span>' +
      '<span class="p-side">' + statusBadge(p.status) +
        (S.isActive(p) && !S.hasCheckinToday(p) ? '<small class="warn-dot">Sin check-in hoy</small>' : '') +
        (p.nextFollowUp === S.today() ? '<small class="follow-dot">Seguimiento hoy</small>' : '') + '</span>' +
    '</a></li>';
  }

  function renderList() {
    var list = filtered();
    var box = document.querySelector('[data-list]');
    if (!box) return;
    document.querySelector('[data-count]').textContent = list.length + (list.length === 1 ? ' persona' : ' personas');
    box.innerHTML = list.length
      ? list.slice(0, listLimit).map(personRow).join('') +
        (list.length > listLimit ? '<li class="more-li"><button class="btn btn-ghost" type="button" data-action="more">Ver ' + Math.min(PAGE, list.length - listLimit) + ' más de ' + (list.length - listLimit) + '</button></li>' : '')
      : '<li class="muted small empty-li">Nadie coincide con estos filtros.</li>';
  }

  function vAdmin() {
    var people = S.state.people;
    var t = S.today();
    var active = people.filter(S.isActive);
    var inactive = people.length - active.length;
    var noCheck = active.filter(function (p) { return !S.hasCheckinToday(p); });
    var follow = people.filter(function (p) { return p.nextFollowUp === t; });
    var overdue = people.filter(function (p) { return p.nextFollowUp && p.nextFollowUp < t && p.status !== 'inactivo'; });

    var byType = CFG.servicios.map(function (s) {
      return { label: s.nombre, value: people.filter(function (p) { return p.type === s.id; }).length, color: typeColor(s.id) };
    });
    var byStatus = Object.keys(STATUS).map(function (k) { return { k: k, label: STATUS[k], value: people.filter(function (p) { return p.status === k; }).length }; });
    var maxS = Math.max.apply(null, byStatus.map(function (x) { return x.value; })) || 1;

    var typeOpts = '<option value="">Todos los tipos</option>' + CFG.servicios.map(function (s) {
      return '<option value="' + esc(s.id) + '"' + (filt.type === s.id ? ' selected' : '') + '>' + esc(s.nombre) + '</option>';
    }).join('');
    var statusOpts = '<option value="">Todos los estados</option>' + Object.keys(STATUS).map(function (k) {
      return '<option value="' + k + '"' + (filt.status === k ? ' selected' : '') + '>' + STATUS[k] + '</option>';
    }).join('');

    return '<section class="wrap">' +
      '<div class="admin-banner">' + icon('lock') + '<p><strong>Acceso demo de Lili.</strong> En producción este panel pide clave y solo lo ve ella. Personas y datos son ficticios.</p></div>' +
      '<div class="panel-head admin-head"><div><p class="muted small">' + esc(dLong(t)) + '</p><h1 class="h-page">Buen día, Lili</h1><p class="muted">Lo que necesitas saber antes de atender.</p></div>' +
        '<div class="head-actions">' +
          '<button class="btn btn-ghost" type="button" data-action="export-json">' + icon('download') + 'Exportar JSON para IA</button>' +
          '<button class="btn btn-ghost" type="button" data-action="export-txt">' + icon('download') + 'Resumen en texto</button>' +
        '</div></div>' +

      '<div class="kpis">' +
        kpi('Personas', people.length, 'en total (demo)') +
        kpi('Activas', active.length, 'actividad en 14 días', 'violet') +
        kpi('Inactivas', inactive, 'sin actividad reciente') +
        kpi('Sin check-in hoy', noCheck.length, 'de las activas', 'warn', 'no-checkin') +
        kpi('Seguimientos hoy', follow.length, overdue.length + ' atrasados', 'green', 'follow-today') +
      '</div>' +

      '<div class="grid-2 admin-charts">' +
        '<article class="card"><h2 class="h-card">Por tipo de usuario</h2><div class="donut-wrap">' +
          C.donut(byType, [people.length, 'personas']) +
          '<ul class="legend">' + byType.map(function (x) { return '<li><i style="background:' + x.color + '"></i>' + esc(x.label) + '<strong>' + x.value + '</strong></li>'; }).join('') + '</ul>' +
        '</div></article>' +
        '<article class="card"><h2 class="h-card">Por estado</h2><ul class="hbars">' +
          byStatus.map(function (x) { return '<li><span>' + x.label + '</span><i class="hb st-' + x.k + '" style="--w:' + (x.value / maxS).toFixed(3) + '"></i><strong>' + x.value + '</strong></li>'; }).join('') +
        '</ul></article>' +
      '</div>' +

      (follow.length ? '<article class="card follow-card"><h2 class="h-card">' + icon('cal') + 'Seguimientos de hoy</h2><ul class="mini-people">' +
        follow.slice(0, 8).map(function (p) { return '<li><a href="#/lili/p/' + esc(p.id) + '"><span class="av xs" style="--ac:' + typeColor(p.type) + '">' + esc(initials(p.name)) + '</span>' + esc(p.name) + '</a></li>'; }).join('') +
        (follow.length > 8 ? '<li><button class="link-btn" type="button" data-action="quick" data-f="follow-today">Ver los ' + follow.length + '</button></li>' : '') +
      '</ul></article>' : '') +

      '<article class="card people" id="personas">' +
        '<div class="card-head"><h2 class="h-card">Personas</h2><span class="muted small" data-count></span></div>' +
        '<div class="filters">' +
          '<label class="search">' + icon('search') + '<input type="search" placeholder="Buscar por nombre o correo" value="' + esc(filt.q) + '" data-filter="q" aria-label="Buscar"></label>' +
          '<select data-filter="type" aria-label="Filtrar por tipo">' + typeOpts + '</select>' +
          '<select data-filter="status" aria-label="Filtrar por estado">' + statusOpts + '</select>' +
          '<button type="button" class="chip-btn' + (filt.noCheckin ? ' on' : '') + '" data-action="toggle-filter" data-f="noCheckin">Sin check-in hoy</button>' +
          '<button type="button" class="chip-btn' + (filt.followToday ? ' on' : '') + '" data-action="toggle-filter" data-f="followToday">Seguimiento hoy</button>' +
        '</div>' +
        '<ul class="p-list" data-list></ul>' +
      '</article>' +
    '</section>';
  }

  function kpi(label, value, sub, tone, quick) {
    var inner = '<p class="k-label">' + label + '</p><p class="k-value">' + value + '</p><p class="k-sub">' + sub + '</p>';
    return quick
      ? '<button type="button" class="kpi tone-' + (tone || 'base') + '" data-action="quick" data-f="' + quick + '">' + inner + '</button>'
      : '<div class="kpi tone-' + (tone || 'base') + '">' + inner + '</div>';
  }

  // ---- Ficha individual ----
  function templates(p) {
    var first = p.name.split(' ')[0];
    return [
      ['Bienvenida', 'Hola ' + first + ', ¡te doy la bienvenida! Soy Lili. Desde hoy puedes registrar tus comidas y ver tu progreso en la app. Cualquier duda, escríbeme por aquí.'],
      ['Recordatorio de cita', 'Hola ' + first + ', te recuerdo tu cita' + (p.nextAppointment ? ' del ' + dLong(p.nextAppointment) : '') + '. ¿Me confirmas si vienes?'],
      ['Check-in pendiente', 'Hola ' + first + ', hoy no vi tu check-in de comidas. Cuando puedas, regístralo en la app para que en tu próxima visita conversemos con tus datos.'],
      ['Seguimiento', 'Hola ' + first + ', ¿cómo te has sentido esta semana con tu plan? Cuéntame y lo revisamos en tu próxima visita.']
    ];
  }

  function vPerson(id) {
    var p = S.person(id);
    if (!p) return '<section class="wrap narrow"><a class="back" href="#/lili">' + icon('back') + 'Personas</a><div class="card empty-card"><h2>No encontramos esa persona</h2></div></section>';
    var svc = S.service(p.type);
    var t = S.today();
    var last = p.measurements[p.measurements.length - 1];
    var lastDate = S.lastActivity(p);

    var typeOpts = CFG.servicios.map(function (s) { return '<option value="' + esc(s.id) + '"' + (s.id === p.type ? ' selected' : '') + '>' + esc(s.nombre) + '</option>'; }).join('');
    var statusOpts = Object.keys(STATUS).map(function (k) { return '<option value="' + k + '"' + (k === p.status ? ' selected' : '') + '>' + STATUS[k] + '</option>'; }).join('');
    var tplOpts = CFG.servicios.map(function (s) { return '<option value="' + esc(s.id) + '"' + (s.id === p.type ? ' selected' : '') + '>Plantilla · ' + esc(s.nombre) + '</option>'; }).join('');

    // Últimos 7 días
    var days = [];
    for (var d = 6; d >= 0; d--) days.push(S.addDays(t, -d));
    var mealsList = days.slice().reverse().map(function (day) {
      var m = p.meals[day];
      return '<li><span class="ml-day">' + (day === t ? 'Hoy' : dShort(day)) + '</span>' +
        (m ? '<span class="ml-items">' + CFG.comidas.filter(function (k) { return m[k]; }).map(function (k) { return '<em>' + esc(k) + ':</em> ' + esc(m[k]); }).join(' · ') + '</span>'
          : '<span class="ml-items muted">Sin check-in</span>') + '</li>';
    }).join('');

    var consGrid = '<div class="cons-grid" style="--cols:' + days.length + '"><span></span>' +
      days.map(function (day) { return '<span class="cg-h">' + (day === t ? 'Hoy' : toDate(day).getDate()) + '</span>'; }).join('') +
      svc.consumos.map(function (c) {
        return '<span class="cg-name">' + esc(c.nombre) + '</span>' + days.map(function (day) {
          var on = p.consumption[day] && p.consumption[day][c.id];
          return '<span class="cg-cell' + (on ? ' on' : '') + '" title="' + dShort(day) + (on ? ': tomado' : ': sin registro') + '"></span>';
        }).join('');
      }).join('') + '</div>';

    var wa = function (msg) { return waLink(msg, p.phone); };
    var tpls = templates(p).map(function (x, i) {
      return '<li class="tpl"><p class="tpl-k">' + x[0] + '</p><p class="tpl-t" data-tpl="' + i + '">' + esc(x[1]) + '</p>' +
        '<div class="tpl-actions"><button class="btn btn-icon" type="button" data-action="copy" data-copy="' + esc(x[1]) + '">' + icon('copy') + '<span>Copiar</span></button>' +
        '<a class="btn btn-icon" href="' + wa(x[1]) + '" target="_blank" rel="noopener">' + icon('chat') + '<span>WhatsApp</span></a></div></li>';
    }).join('');

    var notes = p.notes.slice().reverse().map(function (n) {
      return '<li><span class="muted small">' + dShort(n.date) + '</span><p>' + esc(n.text) + '</p></li>';
    }).join('') || '<li class="muted small">Sin notas todavía.</li>';

    return '<section class="wrap">' +
      '<a class="back" href="#/lili">' + icon('back') + 'Todas las personas</a>' +
      '<div class="card person-head">' +
        '<span class="av lg" style="--ac:' + typeColor(p.type) + '">' + esc(initials(p.name)) + '</span>' +
        '<div class="ph-main"><h1 class="h-page">' + esc(p.name) + '</h1>' +
          '<p class="tags">' + statusBadge(p.status) + '<span class="badge badge-type" style="--bc:' + typeColor(p.type) + '">' + esc(svc.nombre) + '</span>' + demoBadge(p) + '</p>' +
          '<p class="muted small">' + esc(p.email) + ' · desde ' + dShort(p.createdAt) + '</p></div>' +
        '<div class="ph-actions">' +
          '<a class="btn btn-soft" href="' + wa(templates(p)[3][1]) + '" target="_blank" rel="noopener">' + icon('chat') + 'WhatsApp</a>' +
          (p.instagram ? '<a class="btn btn-soft" href="' + igLink(p.instagram) + '" target="_blank" rel="noopener">' + icon('ig') + 'Instagram</a>'
            : '<button class="btn btn-soft" type="button" disabled title="Usuario de Instagram por cargar">' + icon('ig') + 'Instagram</button>') +
          '<a class="btn btn-primary" href="#/imprimir/avance/' + esc(p.id) + '?auto=1">' + icon('print') + 'PDF de avance</a>' +
        '</div>' +
        (p.phone ? '' : '<p class="fine ph-note">Persona demo sin teléfono: WhatsApp se abre para elegir el contacto.</p>') +
      '</div>' +

      '<div class="kgrid tiles-5">' +
        '<div class="ktile"><p class="t-k">Última medición</p><p class="t-v">' + (last ? num(last.peso) + ' <small>kg</small>' : '—') + '</p><p class="t-s">' + (last ? dShort(last.date) : 'sin registros') + '</p></div>' +
        '<div class="ktile"><p class="t-k">Peso desde el inicio</p><p class="t-v">' + deltaText(p, 'peso', 'kg') + '</p><p class="t-s">' + p.measurements.length + ' registros</p></div>' +
        '<div class="ktile"><p class="t-k">Check-ins 14 días</p><p class="t-v">' + pct(S.checkinRate(p, 14)) + '</p><p class="t-s">' + (S.hasCheckinToday(p) ? 'hizo check-in hoy' : 'sin check-in hoy') + '</p></div>' +
        '<div class="ktile"><p class="t-k">Consumo 14 días</p><p class="t-v">' + pct(S.consumptionRate(p, 14)) + '</p><p class="t-s">de lo que le toca</p></div>' +
        '<div class="ktile"><p class="t-k">Última actividad</p><p class="t-v t-sm">' + relDays(lastDate) + '</p><p class="t-s">próx. cita ' + (p.nextAppointment ? dShort(p.nextAppointment) : '—') + '</p></div>' +
      '</div>' +

      '<div class="grid-2">' +
        '<article class="card"><div class="card-head"><h2 class="h-card">' + icon('user') + 'CRM</h2></div>' +
          '<form data-form="crm" data-id="' + esc(p.id) + '" class="form-tight crm">' +
            '<label class="field"><span>Estado</span><select name="status">' + statusOpts + '</select></label>' +
            '<label class="field"><span>Tipo de usuario</span><select name="type">' + typeOpts + '</select></label>' +
            '<label class="field"><span>Último contacto</span><span class="inline"><input type="date" name="lastContact" value="' + esc(p.lastContact) + '"><button class="btn btn-soft" type="button" data-action="contacted-today">Hoy</button></span></label>' +
            '<label class="field"><span>Próximo seguimiento</span><input type="date" name="nextFollowUp" value="' + esc(p.nextFollowUp) + '"></label>' +
            '<label class="field"><span>Próxima cita</span><input type="date" name="nextAppointment" value="' + esc(p.nextAppointment) + '"></label>' +
            '<button class="btn btn-primary btn-block" type="submit">Guardar CRM</button>' +
          '</form></article>' +

        '<article class="card notes-card"><div class="card-head"><h2 class="h-card">' + icon('lock') + 'Notas internas</h2><span class="badge badge-accent">Solo las ve Lili</span></div>' +
          '<form data-form="note" data-id="' + esc(p.id) + '" class="form-tight"><label class="field"><span class="sr">Nueva nota</span><textarea name="text" rows="3" placeholder="Escribe una nota que la persona no verá" required></textarea></label>' +
          '<button class="btn btn-soft btn-block" type="submit">' + icon('plus') + 'Agregar nota</button></form>' +
          '<ul class="notes">' + notes + '</ul></article>' +
      '</div>' +

      '<div class="grid-2">' +
        '<article class="card"><div class="card-head"><h2 class="h-card">' + icon('chart') + 'Medidas</h2></div>' +
          metricChips(p) + '<div data-chart>' + metricChart(p) + '</div>' + historyTable(p) + '</article>' +
        '<article class="card"><div class="card-head"><h2 class="h-card">' + icon('plus') + 'Registrar medidas en el comercio</h2></div>' + measurementForm(p, 'measure-admin') + '</article>' +
      '</div>' +

      '<div class="grid-2">' +
        '<article class="card"><div class="card-head"><h2 class="h-card">Comidas · últimos 7 días</h2></div><ul class="meal-log">' + mealsList + '</ul></article>' +
        '<article class="card"><div class="card-head"><h2 class="h-card">' + icon('leaf', 'ic-green') + 'Consumo · últimos 7 días</h2></div>' + consGrid +
          '<p class="muted small">Según su tipo: ' + esc(svc.nombre) + '.</p></article>' +
      '</div>' +

      '<article class="card"><div class="card-head"><h2 class="h-card">' + icon('leaf', 'ic-green') + 'Plan de alimentación</h2><span class="muted small">' + (p.planText ? 'Personalizado' : 'Usa la plantilla de su tipo') + '</span></div>' +
        '<form data-form="plan" data-id="' + esc(p.id) + '" class="plan-form">' +
          '<div class="inline"><select name="tpl" aria-label="Plantilla">' + tplOpts + '</select><button class="btn btn-soft" type="button" data-action="load-template">Cargar plantilla</button></div>' +
          '<label class="field"><span>Plan para ' + esc(p.name.split(' ')[0]) + '</span><textarea name="planText" rows="7" placeholder="Escribe el plan o carga una plantilla y ajústala. Vacío = se muestra la plantilla de su tipo.">' + esc(p.planText) + '</textarea></label>' +
          '<button class="btn btn-primary" type="submit">Asignar plan</button>' +
        '</form></article>' +

      '<article class="card"><div class="card-head"><h2 class="h-card">' + icon('chat') + 'Plantillas de mensaje</h2><span class="muted small">Copia o abre en WhatsApp</span></div>' +
        '<ul class="tpls">' + tpls + '</ul></article>' +
    '</section>';
  }

  // ===================================================================
  // 5 · Herbalife
  // ===================================================================
  function vHerbalife() {
    var link = CFG.herbalifeLinkDistribuidor;
    return '<section class="wrap narrow-wide">' +
      '<div class="form-head"><p class="eyebrow eyebrow-green">' + icon('leaf') + 'Herbalife con Lili</p><h1 class="h-page">Regístrate con Lili <em>como patrocinadora</em></h1>' +
        '<p class="muted">Dos caminos, explicados paso a paso. Elige el que va contigo.</p></div>' +
      '<div class="grid-2">' +
        '<article class="card profile">' +
          '<span class="av lg">' + esc(initials(CFG.nombreLili)) + '</span>' +
          '<div><h2 class="h-card">' + esc(CFG.nombreLili) + '</h2><p class="muted small">Coach de bienestar y belleza · trabaja nutrición con productos Herbalife</p>' +
          '<p class="fine">Foto y descripción por confirmar con Lili.</p></div>' +
          contactButtons() +
        '</article>' +
        '<article class="card">' +
          '<h2 class="h-card">Datos de patrocinio</h2>' +
          copyField('ID de Lili', CFG.herbalifeId) +
          copyField('3 primeras letras', CFG.herbalifeTresLetras) +
          copyField('Enlace de Distribuidor', link) +
          (link ? '<a class="btn btn-soft btn-block" href="' + esc(link) + '" target="_blank" rel="noopener">Abrir enlace ' + icon('arrow') + '</a>' : '') +
          '<p class="fine">Se editan en <code>assets/js/config.js</code>.</p>' +
        '</article>' +
      '</div>' +
      '<h2 class="h-section">Los dos caminos</h2>' +
      herbalifePaths() +
      disclaimerHerbalife() +
    '</section>';
  }

  // ===================================================================
  // Vistas imprimibles (PDF del navegador)
  // ===================================================================
  function vPrint(kind, id, auto) {
    var p = S.person(id);
    if (!p) return '<section class="wrap narrow"><div class="card empty-card"><h2>No encontramos esa persona</h2></div></section>';
    var svc = S.service(p.type);
    var toolbar = '<div class="print-toolbar no-print">' +
      '<button class="btn btn-ghost" type="button" data-action="back">' + icon('back') + 'Volver</button>' +
      '<button class="btn btn-primary" type="button" data-action="print">' + icon('print') + 'Imprimir / Guardar PDF</button></div>';
    var brand = '<div class="sheet-brand"><span class="mono">LL</span><div><strong>' + esc(CFG.nombreComercio) + '</strong><small>@' + esc(CFG.instagramLili) + '</small></div><span class="badge badge-demo">Demo</span></div>';

    if (kind === 'certificado') {
      var checkins30 = 0;
      for (var d = 0; d < 30; d++) if (p.meals[S.addDays(S.today(), -d)]) checkins30++;
      return '<section class="print-area">' + toolbar +
        '<article class="sheet cert">' + brand +
          '<p class="cert-k">Certificado de avance</p>' +
          '<p class="cert-intro">Se reconoce a</p>' +
          '<h1 class="cert-name">' + esc(p.name) + '</h1>' +
          '<p class="cert-text">por su constancia en el seguimiento de bienestar con ' + esc(CFG.nombreLili) + '.</p>' +
          '<div class="cert-stats">' +
            '<div><strong>' + p.measurements.length + '</strong><span>registros de medidas</span></div>' +
            '<div><strong>' + checkins30 + '</strong><span>check-ins en 30 días</span></div>' +
            '<div><strong>' + dShort(p.createdAt) + '</strong><span>en seguimiento desde</span></div>' +
          '</div>' +
          '<div class="cert-sign"><span></span><p>' + esc(CFG.nombreLili) + '</p><small>' + dFull(S.today()) + '</small></div>' +
          '<p class="sheet-legal">Reconoce constancia en el registro y seguimiento; no certifica resultados de salud. Documento demo generado por la app boceto.</p>' +
        '</article></section>' + (auto ? '<span data-autoprint></span>' : '');
    }

    var first = p.measurements[0], last = p.measurements[p.measurements.length - 1];
    var compare = CFG.medidas.map(function (m) {
      return '<tr><td>' + esc(m.nombre) + ' (' + esc(m.unidad) + ')</td><td>' + (first ? num(first[m.id]) : '—') + '</td><td>' + (last ? num(last[m.id]) : '—') + '</td><td>' + deltaText(p, m.id, m.unidad) + '</td></tr>';
    }).join('');
    var plan = p.planText && p.planText.trim()
      ? '<p>' + esc(p.planText).replace(/\n/g, '<br>') + '</p>'
      : '<ul>' + svc.planPlantilla.map(function (x) { return '<li><strong>' + esc(x.momento) + ':</strong> ' + esc(x.detalle) + '</li>'; }).join('') + '</ul>';

    return '<section class="print-area">' + toolbar +
      '<article class="sheet">' + brand +
        '<div class="sheet-title"><p class="eyebrow">Reporte de avance</p><h1>' + esc(p.name) + '</h1>' +
          '<p class="muted">' + esc(svc.nombre) + ' · generado el ' + dFull(S.today()) + '</p></div>' +
        '<div class="sheet-grid">' +
          '<div class="sheet-box"><p class="t-k">Registros</p><p class="t-v">' + p.measurements.length + '</p></div>' +
          '<div class="sheet-box"><p class="t-k">Check-ins 14 días</p><p class="t-v">' + pct(S.checkinRate(p, 14)) + '</p></div>' +
          '<div class="sheet-box"><p class="t-k">Consumo 14 días</p><p class="t-v">' + pct(S.consumptionRate(p, 14)) + '</p></div>' +
        '</div>' +
        '<h2>Evolución del peso</h2>' +
        C.line(p.measurements.map(function (x) { return { date: x.date, value: x.peso }; }), { unit: 'kg' }) +
        '<h2>Primer y último registro</h2>' +
        '<div class="table-wrap"><table class="table"><thead><tr><th>Medida</th><th>' + (first ? dShort(first.date) : 'Inicio') + '</th><th>' + (last ? dShort(last.date) : 'Último') + '</th><th>Diferencia</th></tr></thead><tbody>' + compare + '</tbody></table></div>' +
        '<h2>Historial</h2>' + historyTable(p) +
        '<h2>Plan de alimentación</h2>' + plan +
        '<p class="sheet-legal">Registro de seguimiento de bienestar. No es un diagnóstico médico ni promete resultados: cada persona tiene su propio ritmo. Documento demo generado por la app boceto.</p>' +
      '</article></section>' + (auto ? '<span data-autoprint></span>' : '');
  }

  // ===================================================================
  // Router
  // ===================================================================
  var routes = [
    [/^#\/registro$/, function () { return vRegister(); }, 'panel'],
    [/^#\/registro\/herbalife$/, function () { return vRegisterHerbalife(); }, 'panel'],
    [/^#\/panel(?:\/(hoy|progreso|plan))?$/, function (m) { return vUserPanel(m[1]); }, 'panel'],
    [/^#\/lili$/, function () { return vAdmin(); }, 'lili'],
    [/^#\/lili\/p\/([\w-]+)$/, function (m) { return vPerson(m[1]); }, 'lili'],
    [/^#\/herbalife$/, function () { return vHerbalife(); }, 'herbalife'],
    [/^#\/imprimir\/(avance|certificado)\/([\w-]+)$/, function (m, q) { return vPrint(m[1], m[2], q.auto === '1'); }, 'print']
  ];

  function demoLogin() {
    var st = S.state;
    st.currentUserId = st.people.find(function (p) { return p.demo; }).id;
    S.save();
    location.replace('#/panel/hoy');
    toast('Entraste con el perfil demo');
  }

  var lastPath = null;
  function render() {
    var raw = location.hash || '#/';
    var qi = raw.indexOf('?');
    var path = qi >= 0 ? raw.slice(0, qi) : raw;
    var query = {};
    if (qi >= 0) raw.slice(qi + 1).split('&').forEach(function (kv) { var a = kv.split('='); query[a[0]] = decodeURIComponent(a[1] || ''); });

    if (path === '#/demo') { demoLogin(); return; }

    var html = null, section = '';
    for (var i = 0; i < routes.length; i++) {
      var m = path.match(routes[i][0]);
      if (m) { html = routes[i][1](m, query); section = routes[i][2]; break; }
    }
    if (html === null) { location.replace('#/'); return; }

    view.innerHTML = html;
    document.body.classList.toggle('is-print', section === 'print');
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      var on = a.getAttribute('data-nav') === section;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (path !== lastPath) window.scrollTo(0, 0);
    lastPath = path;
    if (document.querySelector('[data-list]')) renderList();
    if (document.querySelector('[data-autoprint]')) setTimeout(function () { window.print(); }, 450);
    view.focus({ preventScroll: true });
  }

  // ===================================================================
  // Eventos (delegación)
  // ===================================================================
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var a = el.getAttribute('data-action');
    var st = S.state;

    if (a === 'copy') { copy(el.getAttribute('data-copy')); return; }
    if (a === 'print') { window.print(); return; }
    if (a === 'back') { if (history.length > 1) history.back(); else location.hash = '#/'; return; }

    if (a === 'demo-login') { demoLogin(); return; }
    if (a === 'logout') { st.currentUserId = null; S.save(); location.hash = '#/'; return; }

    if (a === 'toggle-consumo') {
      var p = S.current(); if (!p) return;
      var t = S.today(), item = el.getAttribute('data-item');
      p.consumption[t] = p.consumption[t] || {};
      p.consumption[t][item] = !p.consumption[t][item];
      S.save(); render();
      toast(p.consumption[t][item] ? 'Marcado como listo' : 'Desmarcado');
      return;
    }

    if (a === 'metric') {
      metricSel = el.getAttribute('data-metric');
      var card = el.closest('.card');
      var pid = (location.hash.match(/\/p\/([\w-]+)/) || [])[1];
      var person = pid ? S.person(pid) : S.current();
      card.querySelectorAll('[data-action="metric"]').forEach(function (b) { b.classList.toggle('on', b === el); });
      card.querySelector('[data-chart]').innerHTML = metricChart(person);
      return;
    }

    if (a === 'quick' || a === 'toggle-filter') {
      var f = el.getAttribute('data-f');
      if (a === 'quick') {
        filt.noCheckin = f === 'no-checkin';
        filt.followToday = f === 'follow-today';
        listLimit = PAGE;
        render();
        var box = document.getElementById('personas');
        if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        filt[f] = !filt[f];
        el.classList.toggle('on', filt[f]);
        listLimit = PAGE;
        renderList();
      }
      return;
    }

    if (a === 'contacted-today') {
      var inp = el.closest('form').querySelector('[name="lastContact"]');
      inp.value = S.today();
      return;
    }

    if (a === 'load-template') {
      var form = el.closest('form');
      var svc = S.service(form.tpl.value);
      form.planText.value = svc.planPlantilla.map(function (x) { return x.momento + ': ' + x.detalle; }).join('\n');
      toast('Plantilla cargada: ajústala y asigna');
      return;
    }

    if (a === 'more') { listLimit += PAGE; renderList(); return; }

    if (a === 'export-json' || a === 'export-txt') { exportData(a === 'export-json' ? 'json' : 'txt'); return; }
  });

  document.addEventListener('input', function (e) {
    var f = e.target.getAttribute && e.target.getAttribute('data-filter');
    if (!f) return;
    filt[f] = e.target.value;
    listLimit = PAGE;
    renderList();
  });

  document.addEventListener('submit', function (e) {
    var form = e.target.closest('[data-form]');
    if (!form) return;
    e.preventDefault();
    var kind = form.getAttribute('data-form');
    var fd = new FormData(form);
    var t = S.today();

    if (kind === 'register') {
      var err = form.querySelector('[data-error]');
      var name = (fd.get('name') || '').trim(), email = (fd.get('email') || '').trim(), pass = fd.get('password') || '';
      var problem = !name ? 'Escribe tu nombre.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Revisa tu correo.'
        : pass.length < 6 ? 'La clave debe tener al menos 6 caracteres.' : !fd.get('consent') ? 'Necesitamos tu consentimiento para registrar tus datos de salud.' : '';
      if (problem) { err.textContent = problem; err.hidden = false; return; }
      S.addPerson({ name: name, email: email, type: fd.get('type') });
      location.hash = '#/registro/herbalife';
      return;
    }

    if (kind === 'meals') {
      var p = S.current(); if (!p) return;
      var entry = {}, any = false;
      CFG.comidas.forEach(function (m) { var v = (fd.get(m) || '').trim(); if (v) { entry[m] = v; any = true; } });
      if (!any) { toast('Escribe al menos una comida'); return; }
      p.meals[t] = entry;
      S.save(); render(); toast('Check-in guardado');
      return;
    }

    if (kind === 'measure-user' || kind === 'measure-admin') {
      var person = S.person(form.getAttribute('data-id'));
      var rec = { date: fd.get('date') || t };
      CFG.medidas.forEach(function (m) { var v = parseFloat(String(fd.get(m.id) || '').replace(',', '.')); if (!isNaN(v)) rec[m.id] = v; });
      var h = parseFloat(fd.get('height'));
      if (!isNaN(h)) person.heightCm = h;
      person.measurements = person.measurements.filter(function (x) { return x.date !== rec.date; });
      person.measurements.push(rec);
      person.measurements.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      S.save(); render(); toast('Medidas guardadas');
      return;
    }

    if (kind === 'crm') {
      var pc = S.person(form.getAttribute('data-id'));
      ['status', 'type', 'lastContact', 'nextFollowUp', 'nextAppointment'].forEach(function (k) { pc[k] = fd.get(k) || ''; });
      S.save(); render(); toast('CRM actualizado');
      return;
    }

    if (kind === 'note') {
      var pn = S.person(form.getAttribute('data-id'));
      var text = (fd.get('text') || '').trim();
      if (!text) return;
      pn.notes.push({ date: t, text: text });
      S.save(); render(); toast('Nota guardada');
      return;
    }

    if (kind === 'plan') {
      var pp = S.person(form.getAttribute('data-id'));
      pp.planText = fd.get('planText') || '';
      S.save(); render(); toast('Plan asignado');
    }
  });

  // ===================================================================
  // Exportar resumen anonimizado (para analizar con IA)
  // ===================================================================
  function exportData(fmt) {
    var t = S.today();
    var people = S.state.people.map(function (p, i) {
      var first = p.measurements[0];
      return {
        ref: 'P-' + String(i + 1).padStart(3, '0'),
        tipo: S.service(p.type).nombre,
        estado: STATUS[p.status],
        activa: S.isActive(p),
        diasEnSeguimiento: S.daysBetween(p.createdAt, t),
        checkinHoy: S.hasCheckinToday(p),
        tasaCheckin14d: Math.round(S.checkinRate(p, 14) * 100) / 100,
        tasaConsumo14d: Math.round(S.consumptionRate(p, 14) * 100) / 100,
        diasDesdeUltimoContacto: p.lastContact ? S.daysBetween(p.lastContact, t) : null,
        seguimientoPendienteDias: p.nextFollowUp ? S.daysBetween(t, p.nextFollowUp) : null,
        medidas: p.measurements.map(function (m) {
          var o = { dia: first ? S.daysBetween(first.date, m.date) : 0 };
          CFG.medidas.forEach(function (x) { if (typeof m[x.id] === 'number') o[x.id] = m[x.id]; });
          return o;
        }),
        tieneNotasInternas: p.notes.length > 0,
        planPersonalizado: !!(p.planText && p.planText.trim())
      };
    });
    var summary = {
      generado: t,
      aviso: 'Resumen anonimizado de la app boceto. Sin nombres, correos, teléfonos ni notas. Datos DEMO ficticios.',
      totales: {
        personas: people.length,
        activas: people.filter(function (x) { return x.activa; }).length,
        sinCheckinHoyActivas: people.filter(function (x) { return x.activa && !x.checkinHoy; }).length
      },
      personas: people
    };
    if (fmt === 'json') {
      download('resumen-anonimizado-' + t + '.json', JSON.stringify(summary, null, 2), 'application/json');
    } else {
      var lines = [
        'RESUMEN ANONIMIZADO · ' + t + ' · DATOS DEMO',
        'Personas: ' + summary.totales.personas + ' · Activas: ' + summary.totales.activas + ' · Activas sin check-in hoy: ' + summary.totales.sinCheckinHoyActivas,
        '',
        'Sugerencia de uso con IA: "Analiza estos datos de seguimiento de bienestar (sin datos personales). Dime qué personas necesitan seguimiento prioritario por baja constancia y qué patrones ves por tipo de usuario. No hagas diagnósticos médicos."',
        ''
      ];
      people.forEach(function (x) {
        lines.push(x.ref + ' | ' + x.tipo + ' | ' + x.estado + ' | check-in 14d ' + Math.round(x.tasaCheckin14d * 100) + '% | consumo 14d ' + Math.round(x.tasaConsumo14d * 100) + '% | registros de medidas ' + x.medidas.length + ' | último contacto hace ' + x.diasDesdeUltimoContacto + ' días');
      });
      download('resumen-anonimizado-' + t + '.txt', lines.join('\n'), 'text/plain');
    }
    toast('Resumen descargado');
  }

  window.LiliApp = {
    render: render,
    reload: function () {
      S.reset();
      filt = { q: '', type: '', status: '', noCheckin: false, followToday: false };
      listLimit = PAGE;
    }
  };
})();
