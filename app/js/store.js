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
