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
    var color = opts.color || '#8B7AB8';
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
      '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="#F1ECE8" stroke-width="16"/>' + arcs +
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
