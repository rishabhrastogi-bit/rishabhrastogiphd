/* World map of the career, drawn in atoms. Load atoms.js first.
   Land is a grid of dim atoms (Natural Earth 1:110m land, via world-atlas); each stop is a coloured atom.
   Wide screens: logo cards sit on the map, laid out on a 1296 x 540 design and scaled to fit.
   Narrow screens: numbered atoms on the map, and the same cards listed underneath. */
(function () {
  'use strict';
  var A = window.Atoms; if (!A) return;
  var DW = 1296, DH = 540, WIDE = 860;

  var STOPS = {
    india: { ll: [77.2, 28.6], ks: ['teal', 'gold', 'pink'], n: '1 3 6' },
    adelaide: { ll: [138.6, -34.9], ks: ['teal2'], n: '2' },
    lux: { ll: [6.13, 49.6], ks: ['teal'], n: '4' },
    troyes: { ll: [4.08, 48.3], ks: ['teal'] },
    leuven: { ll: [4.7, 50.9], ks: ['gold2'], n: '5' },
    arizona: { ll: [-112.07, 33.45], ks: ['gold'], n: '5' }
  };
  var ARCS = [['india', 'adelaide', -0.22], ['india', 'lux', 0.18], ['leuven', 'arizona', 0.2]];
  var GOLD = '#f3c566', TEAL = '#00e5cc';
  // stop, left, top (design px), card numbers, country, colour, rows: [[logo, square?]...], name, years
  var CARDS = [
    ['arizona', 34, 222, [5], 'USA', GOLD, [[[['asm.png']], 'ASM, Arizona', '2023–25']]],
    ['leuven', 448, 26, [5], 'Belgium', GOLD, [[[['asm.png'], ['imec.png']], 'ASM at IMEC', '2022–23']]],
    ['lux', 420, 168, [4], 'Luxembourg · France', TEAL, [[[['list.png', 1], ['utt.png']], 'PhD at LIST and UTT', '2016–20']]],
    ['india', 578, 268, [1, 3, 6], 'India', TEAL, [
      [[['amity.png', 1]], 'Amity University', '2010–15'],
      [[['du.png', 1], ['barc.png', 1]], 'Delhi University · BARC', 'Summer research, 2012–14'],
      [[['intas.png']], 'Intas Pharmaceuticals', '2016'],
      [[['atom']], 'Two startups', '2021–22'],
      [[['atom']], 'Independent advisor', '2025–now']], true],
    ['adelaide', 880, 446, [2], 'South Australia', TEAL, [[[['unisa.svg', 1]], 'University of South Australia', '2015']]]
  ];
  var ORGS = { 'asm.png': 'ASM', 'imec.png': 'IMEC', 'list.png': 'LIST', 'utt.png': 'UTT', 'amity.png': 'Amity University', 'du.png': 'University of Delhi', 'barc.png': 'BARC', 'intas.png': 'Intas Pharmaceuticals', 'unisa.svg': 'University of South Australia' };

  function card(q) {
    var rows = q[6].map(function (r) {
      var tiles = r[0].map(function (t) {
        return t[0] === 'atom' ? '<span class="wm-tile wm-atom" aria-hidden="true"><b></b></span>'
          : '<span class="wm-tile' + (t[1] ? ' sq' : '') + '"><img src="logos/' + t[0] + '" alt="' + ORGS[t[0]] + '" loading="lazy" decoding="async"></span>';
      }).join('');
      return '<div class="wm-row"><span class="wm-tiles">' + tiles + '</span><span><b>' + r[1] + '</b><em>' + r[2] + '</em></span></div>';
    }).join('');
    return '<div class="wm-card' + (q[7] ? ' wm-multi' : '') + '" data-stop="' + q[0] + '"><div class="wm-country" style="color:' + q[5] + '"><span class="wm-n">' +
      q[3].map(function (n) { return '<i>' + n + '</i>'; }).join('') + '</span>' + q[4] + '</div>' + rows + '</div>';
  }

  function land() {
    return LAND.rows.map(function (h) {
      var s = ''; for (var i = 0; i < h.length; i++) s += ('000' + parseInt(h[i], 16).toString(2)).slice(-4);
      return s.slice(0, LAND.cols);
    });
  }

  function WorldMap(box) {
    var rows = land(), cols = LAND.cols, S = LAND.step;
    box.innerHTML = '<div class="wm-stage"><canvas role="img" aria-label="World map of my career: India, Australia, Luxembourg, France, Belgium and the USA."></canvas>' +
      '<div class="wm-layer">' + CARDS.map(card).join('') +
      '<div class="wm-title"><div>6 countries · 4 continents</div><b>Where the work happened</b></div>' +
      '<ul class="cs-key wm-key"><li><i class="atom teal"></i>Research</li><li><i class="atom gold"></i>Industry</li><li><i class="atom pink"></i>Building and advising</li></ul></div></div>' +
      '<div class="wm-list"></div>';
    var stage = box.querySelector('.wm-stage'), cv = box.querySelector('canvas'), c = cv.getContext('2d'), layer = box.querySelector('.wm-layer'), list = box.querySelector('.wm-list');
    var cards = [].slice.call(layer.querySelectorAll('.wm-card')), wide = null;

    // design-space projection: the same numbers as the approved mock-up
    var k = (DW - 40) / ((cols - 0.5) * S), mapH = (rows.length - 1) * S * 0.87 * k, X0 = 20, Y0 = (DH - mapH) / 2 + 6;
    function xy(ll) { return [X0 + (ll[0] - LAND.lon0) * k, Y0 + (LAND.lat1 - ll[1]) * k]; }

    function draw(W) {
      var s = W / DW, H = Math.round(DH * s), dpr = Math.min(3, window.devicePixelRatio || 1), sprites = {};
      stage.style.height = H + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      function atom(kk, p, r, a) { var key = kk + r, sp = sprites[key] || (sprites[key] = A.ball(kk, r, dpr)); c.globalAlpha = a == null ? 1 : a; c.drawImage(sp, p[0] * s - r - 1, p[1] * s - r - 1, 2 * r + 2, 2 * r + 2); c.globalAlpha = 1; }
      var r = Math.max(0.9, S * k * 0.36 * s), big = Math.max(3, S * k * 0.36 * 2.3 * s);
      rows.forEach(function (row, ri) {
        var lat = LAND.lat1 - ri * S * 0.87;
        for (var ci = 0; ci < row.length; ci++) if (row[ci] === '1') atom('gap', xy([LAND.lon0 + ci * S + (ri % 2) * S / 2, lat]), r, 0.9);
      });
      c.save(); c.setLineDash([2, 7]); c.lineCap = 'round'; c.lineWidth = Math.max(1.2, 2 * s); c.strokeStyle = 'rgba(243,197,102,.55)';
      ARCS.forEach(function (a) {
        var p = xy(STOPS[a[0]].ll), q = xy(STOPS[a[1]].ll), dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
        c.beginPath(); c.moveTo(p[0] * s, p[1] * s); c.quadraticCurveTo(((p[0] + q[0]) / 2 - dy * a[2]) * s, ((p[1] + q[1]) / 2 + dx * a[2]) * s, q[0] * s, q[1] * s); c.stroke();
      });
      c.restore();
      if (wide) cards.forEach(function (el) {                 // a thin line from each stop to its card
        var p = xy(STOPS[el.dataset.stop].ll), x0 = el.offsetLeft, y0 = el.offsetTop, x1 = x0 + el.offsetWidth, y1 = y0 + el.offsetHeight;
        c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1; c.beginPath(); c.moveTo(p[0] * s, p[1] * s);
        c.lineTo(Math.max(x0, Math.min(p[0], x1)) * s, Math.max(y0, Math.min(p[1], y1)) * s); c.stroke();
      });
      var G = { teal: '#12b5a5', teal2: '#8fe6dc', gold: '#cf8f12', gold2: '#f3c566', pink: '#e8196a' };
      Object.keys(STOPS).forEach(function (id) {
        var st = STOPS[id], p = xy(st.ll), R = big * 4.5, g = c.createRadialGradient(p[0] * s, p[1] * s, 0, p[0] * s, p[1] * s, R);
        g.addColorStop(0, G[st.ks[0]] + '66'); g.addColorStop(1, G[st.ks[0]] + '00'); c.fillStyle = g; c.beginPath(); c.arc(p[0] * s, p[1] * s, R, 0, 7); c.fill();
      });
      var u = big / s;                                        // stop atoms, nudged apart where cities sit close together
      atom('teal', xy(STOPS.india.ll).map(function (v, i) { return v + [-0.9, 0.5][i] * u; }), big);
      atom('gold', xy(STOPS.india.ll).map(function (v, i) { return v + [0.9, 0.5][i] * u; }), big);
      atom('pink', xy(STOPS.india.ll).map(function (v, i) { return v + [0, -0.85][i] * u; }), big);
      atom('gold2', xy(STOPS.leuven.ll).map(function (v, i) { return v + [0.2, -1.1][i] * u; }), big * 0.9);
      atom('teal', xy(STOPS.lux.ll).map(function (v, i) { return v + [0.9, 0.4][i] * u; }), big * 0.9);
      atom('teal', xy(STOPS.troyes.ll).map(function (v, i) { return v + [-0.7, 0.9][i] * u; }), big * 0.9);
      atom('teal2', xy(STOPS.adelaide.ll), big);
      atom('gold', xy(STOPS.arizona.ll), big);
      if (!wide) Object.keys(STOPS).forEach(function (id) {   // on small maps, number the stops instead
        var st = STOPS[id]; if (!st.n) return;
        var p = xy(st.ll), t = st.n, w = 8 + t.length * 5.4, x = p[0] * s + big + 3, y = p[1] * s - big - 12;
        if (id === 'leuven') { x = p[0] * s - w - big - 2; y = p[1] * s - big - 16; }
        if (id === 'india') y = p[1] * s - big - 18;
        c.fillStyle = 'rgba(11,15,32,.85)'; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, 15, 7.5) : c.rect(x, y, w, 15); c.fill();
        c.font = '600 10.5px "DM Sans",sans-serif'; c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.fillText(t, x + 4, y + 8);
      });
    }

    function size() {
      var W = box.clientWidth; if (!W) return;
      var isWide = W >= WIDE, panel = box.closest('.career-panel');
      if (isWide !== wide) {
        wide = isWide; box.classList.toggle('wm-wide', wide); box.classList.toggle('wm-narrow', !wide);
        if (panel) panel.classList.toggle('wm-narrow-panel', !wide);
        var title = layer.querySelector('.wm-title');
        if (wide) cards.forEach(function (el, i) { el.style.left = CARDS[i][1] + 'px'; el.style.top = CARDS[i][2] + 'px'; layer.insertBefore(el, title); });
        else [3, 4, 2, 1, 0].forEach(function (i) { var el = cards[i]; el.style.left = el.style.top = ''; list.appendChild(el); });
      }
      layer.style.transform = wide ? 'scale(' + (W / DW) + ')' : '';
      draw(W);
    }
    A.onWidth(box, size);
  }

  var LAND = { lon0: -168, lat1: 76, step: 2.2, cols: 159, rows: [
    '000004d310007ffff000000000e001ff80080000',
    '00000e0040001fffe000000006000ffc00000000',
    '00000de9cf600fffc0000000040cbffffe0f8000',
    '1f80207c67f81fff000001c0001bfffffffff800',
    '8000006744e3f800fffff001b402000000000000',
    'a000000005e0f00ffbffc0080000000000000000',
    '0ffffffffb7e07c01c003efbfffffffffffffffc',
    '7fffffffc20403800001f3fffffffffffffffffc',
    '3fffffffc03800800001f9fffffffffffffff1e0',
    '0e07ffffc07b00000001f1fffffffffffff80400',
    '0400fffff03f8000003073fffffffffffff00e00',
    '20007ffffe7fc000003083ffffffffffffc01c00',
    '00003fffff7ff0000059fffffffffffffffc0800',
    '00003fffffffe000003ffffffffffffffff40000',
    '000007fffffcb800000ffffffffffffffffe0000',
    '00000ffffff60000001fffffffffffffffe00000',
    '000007ffffff8000000fdfcbcfffffffffe00000',
    '00000ffffff0000000cf6f81cfffffffffc60000',
    '00000ffffff80000007c33d8e7ffffffff000000',
    '00000fffffe0000000f092ffe7ffffffe4080000',
    '000007ffffe000000078107fe7ffffffe3080000',
    '000007ffffc00000000f8007ffffffffe2300000',
    '000001ffff800000003fc007fffffffff0e00000',
    '000001ffff00000000ffe60ffffffffff0000000',
    '000000bff3000000007ffffffffffffff0000000',
    '000000bf0100000001ffffefcfffffffe0000000',
    '0000001f8000000003fffff7f3ffffffe0000000',
    '0000001f0000000007fffff7f41fffffd0000000',
    '000000070080000007fffff9ff0ffdff80000000',
    '0000000f1840000007fffffbfe07f3fa00000000',
    '00000003d80c000003fffffcfe03e0fa00000000',
    '00000001f000000007fffffcf803c17810000000',
    '000000001e00000007fffffee001807c00000000',
    '000000000400000007ffffff8003807c10000000',
    '00000000021c000003ffffffb001800c0c000000',
    '0000000002bf800003ffffffe001004004000000',
    '00000000003fc00001ffffffe000402004000000',
    '00000000007ff00000f1ffffc00000a060000000',
    '00000000003ffc0000007fffc0000050c0000000',
    '0000000000fffc0000007fff80000073c2000000',
    '0000000000fffe0000007fff00000033c0000000',
    '0000000000ffff8000007ffe00000033b0300000',
    '0000000000fffff000003ffe00000008183e0000',
    '0000000000fffff000003ffc00000008005f8000',
    '00000000007ffff800001ffe00000001a01d0000',
    '00000000007ffff000003ffe0000000008008000',
    '00000000003ffff000001ffe0000000000440000',
    '00000000003fffe000003ffe2000000001c40000',
    '00000000001fffe000003ffe2000000007e60000',
    '00000000000fffe000003ff8e00000000ffe0004',
    '000000000007ffe000001ff8600000000fff0000',
    '00000000000fffc000001ff0c00000007fff0000',
    '000000000007ff0000001ff8600000007fff8000',
    '00000000000ffc0000001fe000000000ffffc000',
    '000000000007fe0000000ff0000000007fffc000',
    '00000000000ffc0000000fe0000000007fffc000',
    '00000000000ffc00000007e0000000007fffc000',
    '00000000000ff0000000078000000000787f8000',
    '00000000000fe0000000000000000000200f8010',
    '00000000001fe0000000000000000000000f8000',
    '00000000000f800000000000000000000000000c',
    '00000000001f0000000000000000000000000008',
    '00000000000f0000000000000000000000010010',
    '00000000001e0000000000000000000000000040',
    '00000000001c0000000000000000000000000040',
    '00000000003c0000000000000000000000000000',
    '00000000001c0000000000000000000000000000',
    '0000000000380000000000000000000000000000',
    '00000000000c0000000000000000000000000000'] };
  [].forEach.call(document.querySelectorAll('[data-worldmap]'), WorldMap);
})();
