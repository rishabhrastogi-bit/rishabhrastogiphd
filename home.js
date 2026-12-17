/* Homepage atoms: pictures that build themselves when they come into view.
   Load atoms.js first. Each picture is a list of atoms with a home on a grid;
   the atoms start loose, fly home in order (bottom layer first, like a chip
   being built), and scatter away from the pointer, then come back together.

   data-cloud="transistor"   hero
   data-cloud="carrier"      internship: drug delivery
   data-cloud="grains"       internship: reactor surface
   data-cloud="sensor"       internship: thin-film gas sensor */
(function () {
  'use strict';
  var A = window.Atoms; if (!A) return;
  var calm = A.calm;

  function random(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  /* ---------- the pictures: [column, row from the bottom, colour] ---------- */
  function grid(fill) { var m = {}; fill(function (k, x1, x2, y1, y2) { for (var y = y1; y <= y2; y++) for (var x = x1; x <= x2; x++) m[x + ',' + y] = k; }); return m; }
  function cells(m) { return Object.keys(m).map(function (s) { var p = s.split(','); return [+p[0], +p[1], m[s]]; }).filter(function (c) { return c[2]; }); }

  var PICTURES = {
    transistor: function () {                          // a gate-all-around transistor, seen end-on
      return { cols: 34, rows: 22, alt: 'A gate-all-around transistor drawn in atoms: three silicon sheets, each wrapped in deposited films, inside the gate.',
        cells: cells(grid(function (put) {
          put('gap', 0, 33, 0, 4); put('gold', 4, 29, 5, 21);
          [7, 12, 17].forEach(function (y) { put('white', 8, 25, y - 1, y + 2); put('teal', 9, 24, y, y + 1); });
        })) };
    },
    carrier: function () {                             // porous silicon particle carrying a drug, releasing some of it
      var rnd = random(7), m = {}, x, y;
      for (y = 0; y < 13; y++) for (x = 0; x < 30; x++) {
        var dx = x + (y % 2) * 0.5 - 11, dy = (y - 6) * 0.88, d = Math.sqrt(dx * dx + dy * dy);
        if (d <= 5.6) m[x + ',' + y] = d > 4.7 ? 'white' : rnd() < 0.3 ? 'pink' : 'white';
      }
      [[19, 9], [21, 10], [24, 11], [20, 3], [22, 2], [25, 1], [21, 6], [24, 6], [27, 7], [27, 4], [18, 12], [18, 0]].forEach(function (p) { m[p[0] + ',' + p[1]] = 'pink'; });
      return { cols: 30, rows: 13, hex: true, alt: 'A porous silicon particle, drawn in atoms, releasing drug molecules.', cells: cells(m) };
    },
    grains: function () {                              // metal grains under a thin surface oxide
      var seeds = [[3, 2], [9, 6], [15, 1], [21, 5], [27, 2], [5, 8], [17, 8], [26, 8]], tint = ['teal', 'white', 'teal2', 'teal', 'white', 'teal2', 'teal', 'teal2'], m = {}, x, y;
      for (y = 0; y < 10; y++) for (x = 0; x < 30; x++) {
        var d = seeds.map(function (s, i) { var dx = x + (y % 2) * 0.5 - s[0], dy = (y - s[1]) * 0.88; return [dx * dx + dy * dy, i]; }).sort(function (a, b) { return a[0] - b[0]; });
        m[x + ',' + y] = Math.sqrt(d[1][0]) - Math.sqrt(d[0][0]) < 0.55 ? null : tint[d[0][1]];
      }
      for (x = 0; x < 30; x++) { m[x + ',10'] = 'gold'; if (x % 7 > 1) m[x + ',11'] = 'gold2'; }
      return { cols: 30, rows: 12, hex: true, alt: 'Metal grains drawn in atoms, with gaps at the grain boundaries and a thin oxide on top.', cells: cells(m) };
    },
    sensor: function () {                              // gas molecules landing on a thin film, read with light
      var m = grid(function (put) { put('gap', 0, 29, 0, 2); put('teal', 0, 29, 3, 4); });
      [[4, 5], [5, 5], [13, 5], [14, 5], [22, 5], [23, 5], [8, 8], [9, 8], [18, 10], [19, 10], [26, 8], [27, 8], [2, 10], [3, 10]].forEach(function (p) { m[p[0] + ',' + p[1]] = 'pink'; });
      for (var i = 0; i <= 6; i++) { m[(3 + i) + ',' + (11 - i)] = m[(3 + i) + ',' + (11 - i)] || 'gold2'; m[(10 + i) + ',' + (6 + i)] = m[(10 + i) + ',' + (6 + i)] || 'gold2'; }
      return { cols: 30, rows: 12, hex: true, alt: 'A thin film drawn in atoms, with gas molecules landing on it and a beam of light reflecting off it.', cells: cells(m) };
    }
  };

  /* ---------- a cloud of atoms that builds the picture and keeps it ---------- */
  function Cloud(box, pic) {
    var cv = document.createElement('canvas'), c = cv.getContext('2d'), rnd = random(3);
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', pic.alt); box.appendChild(cv);
    var W = 0, H = 0, dpr = 1, q = 1, r = 1, sprites = {}, raf = 0, seen = false, built = false, start = 0, last = 0, ptr = null;
    var pts = pic.cells.map(function (cl) { return { cx: cl[0], cy: cl[1], k: cl[2], x: 0, y: 0, vx: 0, vy: 0, hx: 0, hy: 0, wait: 0, placed: false }; });
    var top = pic.rows - 1;
    pts.forEach(function (p) { p.wait = (p.cy / top) * 1100 + rnd() * 380; });   // bottom layer first, like a chip being built

    function sprite(k) { return sprites[k] || (sprites[k] = A.ball(k, r, dpr)); }
    function size() {
      var w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
      W = w; H = h; dpr = Math.min(3, window.devicePixelRatio || 1); sprites = {};
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var rowH = pic.hex ? 0.87 : 1; q = Math.min(W / (pic.cols + 0.4), H / ((pic.rows - 1) * rowH + 1.3)); r = q * (pic.hex ? 0.45 : 0.43);
      var x0 = (W - (pic.cols - 1 + (pic.hex ? 0.5 : 0)) * q) / 2, y0 = H - (H - (pic.rows - 1) * rowH * q) / 2;
      pts.forEach(function (p) {
        p.hx = x0 + (p.cx + (pic.hex && p.cy % 2 ? 0.5 : 0)) * q; p.hy = y0 - p.cy * rowH * q;
        if (calm || built) { p.x = p.hx; p.y = p.hy; } else if (!p.placed) { p.x = r + rnd() * (W - 2 * r); p.y = r + rnd() * (H - 2 * r); p.vx = (rnd() - 0.5) * 0.6; p.vy = (rnd() - 0.5) * 0.6; }
        p.placed = true;
      });
      draw(); wake();
    }
    function draw() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) { var p = pts[i], s = sprite(p.k); c.drawImage(s, p.x - r - 1, p.y - r - 1, 2 * r + 2, 2 * r + 2); }
    }
    function step(now) {
      var f = Math.min(2.5, (now - last) / 16.7), busy = false, t = now - start, R = Math.max(60, q * 5), i, p, dx, dy, d, push;
      last = now;
      for (i = 0; i < pts.length; i++) {
        p = pts[i];
        if (built && t > p.wait) { p.vx += (p.hx - p.x) * 0.05 * f; p.vy += (p.hy - p.y) * 0.05 * f; p.vx *= Math.pow(0.84, f); p.vy *= Math.pow(0.84, f); }
        else {                                          // still loose: drift and bounce off the edges
          p.vx += (rnd() - 0.5) * 0.06 * f; p.vy += (rnd() - 0.5) * 0.06 * f; p.vx *= Math.pow(0.985, f); p.vy *= Math.pow(0.985, f);
          if (p.x < r || p.x > W - r) p.vx = -p.vx; if (p.y < r || p.y > H - r) p.vy = -p.vy;
        }
        if (ptr) { dx = p.x - ptr.x; dy = p.y - ptr.y; d = Math.sqrt(dx * dx + dy * dy) || 1; if (d < R) { push = (1 - d / R) * (1 - d / R) * 3.2 * f; p.vx += dx / d * push; p.vy += dy / d * push; } }
        p.x += p.vx * f; p.y += p.vy * f;
        if (!built || t < p.wait || Math.abs(p.vx) + Math.abs(p.vy) > 0.02 || Math.abs(p.x - p.hx) + Math.abs(p.y - p.hy) > 0.08) busy = true;
      }
      draw();
      if (busy || ptr) raf = requestAnimationFrame(step);
      else { pts.forEach(function (p) { p.x = p.hx; p.y = p.hy; p.vx = p.vy = 0; }); draw(); raf = 0; }
    }
    function wake() { if (calm || raf || !seen || !W) return; last = performance.now(); raf = requestAnimationFrame(step); }
    function build() { if (built) return; built = true; start = performance.now(); wake(); }

    new IntersectionObserver(function (es) {
      var e = es[es.length - 1]; seen = e.isIntersecting;
      if (seen && e.intersectionRatio > 0.45) setTimeout(build, 250);
      if (seen) wake(); else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }, { threshold: [0, 0.45, 0.8] }).observe(box);

    if (!calm) {
      cv.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; var b = cv.getBoundingClientRect(); ptr = { x: e.clientX - b.left, y: e.clientY - b.top }; build(); wake(); });
      cv.addEventListener('pointerleave', function () { ptr = null; });
      cv.addEventListener('pointerdown', function (e) {           // a tap or click scatters them; they come back together
        var b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
        pts.forEach(function (p) { var dx = p.x - x, dy = p.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1, s = Math.max(0, 1 - d / (q * 14)) * 16; p.vx += dx / d * s; p.vy += dy / d * s; });
        build(); start = Math.min(start, performance.now() - 5000); wake();
      });
    }
    A.onWidth(box, size);
  }

  [].forEach.call(document.querySelectorAll('[data-cloud]'), function (box) { var make = PICTURES[box.dataset.cloud]; if (make) Cloud(box, make()); });

  // section dividers: three atoms that land when the heading comes into view
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }); }, { threshold: 1 });
  [].forEach.call(document.querySelectorAll('.divider'), function (d) { io.observe(d); });
})();
