/* Career atoms: one atom = one week.
   Used by the homepage (Career Journey) and by /blog/career-in-atoms/.
   blog/figures.js borrows the drawing helpers through window.Atoms.

   To add a role: add one entry to LAYERS and one line to PAINT.
   The newest layer grows by itself, one atom a week. */
(function () {
  'use strict';

  var BG = '#0c1022', GHOST = '#6f7a9c', MUTED = '#b9c1d8';
  var COLOUR = { teal: '#12b5a5', teal2: '#8fe6dc', gold: '#cf8f12', gold2: '#f3c566', pink: '#e8196a', gap: '#39425f', white: '#aeb8d4' };
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var COLS = 13;                                        // 13 weeks = a quarter, so 4 rows = a year
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function ym(y, m) { return y + (m - 1) / 12; }        // start of a month, in years
  var START = ym(2010, 8), LEFT_ASM = 2025 + 2.5 / 12, NOW_ON = 9999;

  /* ---------- the career, oldest layer first ---------- */
  var LAYERS = [
    { id: 'degrees', a: START, b: ym(2015, 1), k: 'teal', title: 'Nanotechnology degrees', sub: 'Amity University, India', note: 'Lighter rows: summer research at BARC and Delhi University', years: '2010–15',
      when: 'Aug 2010 to Aug 2015', where: 'Amity University, Noida, India',
      facts: ['B.Tech and M.Tech in nanotechnology', 'Lighter rows: summer research at BARC and Delhi University'], link: ['/#internships', 'See the internships'] },
    { id: 'unisa', a: ym(2015, 1), b: ym(2015, 8), k: 'teal2', title: 'Post-graduate research intern', short: 'Research intern', sub: 'University of South Australia', years: '2015',
      when: 'Jan to Jul 2015', where: 'University of South Australia, Adelaide',
      facts: ['Nano-carriers for drug delivery', 'Porous silicon research'], link: ['/#internships', 'See the internships'] },
    { id: 'intas', a: ym(2016, 1), b: ym(2016, 8), k: 'gold', title: 'Associate engineer', sub: 'Intas Pharmaceuticals, India', years: '2016',
      when: 'Jan to Jul 2016', where: 'Intas Pharmaceuticals, India',
      facts: ['Biologics characterization', 'GMP analytical methods'], link: ['/#experience', 'See the experience'] },
    { id: 'phd', a: ym(2016, 11), b: ym(2020, 12), k: 'teal', title: 'PhD, nanoplasmonic sensors', short: 'PhD, nanoplasmonics', sub: 'LIST, Luxembourg + UTT, France', years: '2016–20',
      when: 'Nov 2016 to Nov 2020', where: 'LIST, Luxembourg and UTT, France',
      facts: ['Turned faint optical signals from nanostructures into measurements you can trust', '6 journal papers and 1 patent filing'], link: ['/#publications', 'See the publications'] },
    { id: 'founder', a: ym(2021, 2), b: ym(2022, 6), k: 'pink', title: 'Founding team member', short: 'Founding team', sub: 'Two startups, India', years: '2021–22',
      when: 'Feb 2021 to May 2022', where: 'Flamboyant and SanWalk, India',
      facts: ['ERP and IT solutions, plus a consumer hardware startup', '10+ enterprise clients'], link: ['/#experience', 'See the experience'] },
    { id: 'imec', a: ym(2022, 6), b: ym(2023, 8), k: 'gold2', title: 'Atomic layer deposition (ALD)', short: 'Atomic layer deposition', sub: 'ASM at IMEC, Belgium', years: '2022–23',
      when: 'Jun 2022 to Jul 2023', where: 'ASM International at IMEC, Leuven, Belgium',
      facts: ['ALD for sub-3nm GAA and CFET gate stacks', 'Embedded in IMEC’s 300mm fab'], link: ['/#experience', 'See the experience'] },
    { id: 'arizona', a: ym(2023, 8), b: LEFT_ASM, k: 'gold', title: 'Taking ALD to customer fabs', short: 'ALD to customer fabs', sub: 'ASM, Arizona, USA', years: '2023–25',
      when: 'Aug 2023 to Mar 2025', where: 'ASM International, Arizona, USA',
      facts: ['Supported 4+ process transfers to HVM beta at customer fabs', '6 patent filings'], link: ['/#publications', 'See the patent filings'] },
    { id: 'independent', a: LEFT_ASM, b: NOW_ON, k: 'pink', title: 'Advisor and AI tool builder', sub: 'Independent, India', years: '2025–now',
      when: 'Mar 2025 to now', where: 'Independent, India',
      facts: ['Advising PE firms, hedge funds and deep tech companies', '6 tools built with AI in 2026'], link: ['/#builds', 'See what I build'] }
  ];
  var NEXT = { id: 'next', title: 'Next layer', sub: 'Open to full-time roles', years: '', when: 'From now', where: 'Open to full-time roles',
    facts: ['Technical strategy', 'Business development', 'Applications engineering', 'Operator at a deep tech startup'], link: ['/#contact', 'Start a conversation'] };

  // start, end, colour, layer, note. Later lines sit on top of earlier ones; anything uncovered is time between roles.
  var PAINT = [
    [START, ym(2015, 9), 'teal', 'degrees'],
    [ym(2012, 5), ym(2012, 7), 'teal2', 'degrees', 'Summer research, Delhi University'],
    [ym(2013, 5), ym(2013, 7), 'teal2', 'degrees', 'Summer research, BARC'],
    [ym(2014, 5), ym(2014, 7), 'teal2', 'degrees', 'Summer research, Delhi University'],
    [ym(2015, 1), ym(2015, 8), 'teal2', 'unisa'],
    [ym(2016, 1), ym(2016, 8), 'gold', 'intas'],
    [ym(2016, 11), ym(2020, 12), 'teal', 'phd'],
    [ym(2021, 2), ym(2022, 6), 'pink', 'founder'],
    [ym(2022, 6), ym(2023, 8), 'gold2', 'imec'],
    [ym(2023, 8), LEFT_ASM, 'gold', 'arizona'],
    [LEFT_ASM, NOW_ON, 'pink', 'independent']
  ];
  function today() {
    var d = new Date(), y = d.getFullYear();
    return y + Math.floor((Date.UTC(y, d.getMonth(), d.getDate()) - Date.UTC(y, 0, 1)) / 864e5) / 365;
  }
  function week(i) {
    var t = START + (i + 0.5) / 52, hit = { k: 'gap', layer: null, note: 'Between roles', t: t };
    PAINT.forEach(function (p) { if (p[0] <= t && t < p[1]) hit = { k: p[2], layer: p[3], note: p[4], t: t }; });
    return hit;
  }
  function month(t) { var y = Math.floor(t); return MONTHS[Math.min(11, Math.floor((t - y) * 12))] + ' ' + y; }

  /* ---------- drawing helpers ---------- */
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(q) { return q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; }
  function copy(p) { return { x: p.x, y: p.y, a: p.a, r: p.r, k: p.k }; }
  function mix(a, b, f) {
    var s = '#';
    for (var i = 1; i < 6; i += 2) s += ('0' + Math.round(parseInt(a.substr(i, 2), 16) * (1 - f) + parseInt(b.substr(i, 2), 16) * f).toString(16)).slice(-2);
    return s;
  }
  function random(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function bar(c, x, y, w, h, fill) { c.fillStyle = fill; c.beginPath(); c.moveTo(x + h / 2, y); c.arcTo(x + w, y, x + w, y + h, h / 2); c.arcTo(x + w, y + h, x, y + h, h / 2); c.arcTo(x, y + h, x, y, h / 2); c.arcTo(x, y, x + w, y, h / 2); c.fill(); }
  function write(c, s, x, y, size, fill, weight, align) { c.font = (weight || 400) + ' ' + size + 'px "DM Sans",sans-serif'; c.textAlign = align || 'left'; c.fillStyle = fill; c.fillText(s, x, y); }

  // n points thrown at random into w x h without touching each other
  function scatter(n, w, h, r, seed) {
    var rnd = random(seed), d = Math.max(2 * r, 0.7 * Math.sqrt(w * h / n)), grid = {}, out = [], miss = 0, pad = r + 1;
    while (out.length < n) {
      var x = pad + rnd() * (w - 2 * pad), y = pad + rnd() * (h - 2 * pad), gx = Math.floor(x / d), gy = Math.floor(y / d), ok = true;
      for (var i = gx - 1; ok && i <= gx + 1; i++) for (var j = gy - 1; ok && j <= gy + 1; j++) (grid[i + ',' + j] || []).forEach(function (p) { if ((p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) < d * d) ok = false; });
      if (ok) { var p = { x: x, y: y }; (grid[gx + ',' + gy] = grid[gx + ',' + gy] || []).push(p); out.push(p); miss = 0; }
      else if (++miss > 1500) { miss = 0; d *= 0.95; var all = out; grid = {}; all.forEach(function (q) { var key = Math.floor(q.x / d) + ',' + Math.floor(q.y / d); (grid[key] = grid[key] || []).push(q); }); }
    }
    return out;
  }

  function ball(k, r, dpr) {                            // one shaded atom, ready to stamp
    var s = document.createElement('canvas'), q = (r + 1) * dpr, x, g;
    s.width = s.height = Math.ceil(q * 2); x = s.getContext('2d');
    g = x.createRadialGradient(q - 0.28 * r * dpr, q - 0.36 * r * dpr, 0, q - 0.28 * r * dpr, q - 0.36 * r * dpr, 1.44 * r * dpr);
    g.addColorStop(0, mix(COLOUR[k], '#ffffff', k === 'gap' ? 0.16 : 0.62)); g.addColorStop(0.38, COLOUR[k]); g.addColorStop(1, mix(COLOUR[k], BG, 0.62));
    x.fillStyle = g; x.beginPath(); x.arc(q, q, r * dpr, 0, 7); x.fill();
    return s;
  }

  /* ---------- a set of atoms that can be loose (0) or in order (1) ----------
     For more than one arrangement, give spec.shapes: the loose one first, then each ordered one. */
  function Swarm(canvas, spec) {
    var c = canvas.getContext('2d'), sprites = {}, W = 0, H = 0, dpr = 1, raf = 0, self = this;
    var ends = [[], []], cur = [], from = [], wait = [], state = 0, order = 0, flow = 0, order0 = 0, flow0 = 0, began = 0, until = 0;
    var stagger = spec.stagger || 700;

    function sprite(k, r) {
      var key = k + r; return sprites[key] || (sprites[key] = ball(k, r, dpr));
    }
    function draw() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      if (spec.under) { c.save(); spec.under(c, W, H, flow, order); c.restore(); }
      for (var i = 0; i < cur.length; i++) {
        var p = cur[i], a = p.a * (spec.alpha ? spec.alpha(i, order) : 1);
        c.globalAlpha = a; c.drawImage(sprite(p.k, p.r), p.x - p.r - 1, p.y - p.r - 1, 2 * p.r + 2, 2 * p.r + 2);
      }
      c.globalAlpha = 1;
      if (spec.over) { c.save(); spec.over(c, W, H, order); c.restore(); }
      if (spec.changed) spec.changed(order);
    }
    function tick(now) {
      var e = Math.max(0, now - began), dur = state ? 950 : 700, last = state ? stagger + 150 : 200, moving = now < until;
      if (from.length) {
        var busy = false;
        for (var i = 0; i < cur.length; i++) {
          var q = clamp((e - wait[i]) / dur), z = ease(q), a = from[i], b = ends[state][i];
          cur[i].x = a.x + (b.x - a.x) * z; cur[i].y = a.y + (b.y - a.y) * z; cur[i].a = a.a + (b.a - a.a) * z;
          if (q < 1) busy = true;
        }
        flow = state ? Math.max(flow0, clamp(e / 500)) : Math.min(flow0, 1 - clamp(e / 400));
        order = state ? Math.max(order0, clamp((e - last - dur * 0.6) / 420)) : Math.min(order0, 1 - clamp(e / 220));
        if (busy || order !== (state ? 1 : 0)) moving = true; else from = [];
      }
      draw(); raf = moving ? requestAnimationFrame(tick) : 0;
    }
    this.size = function (w, h) {
      W = w; H = h; dpr = Math.min(3, window.devicePixelRatio || 1); sprites = {};
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ends = (spec.shapes || [spec.loose, spec.home]).map(function (f) { return f(W, H); }); cur = ends[state].map(copy); from = []; order = flow = state ? 1 : 0; draw();
    };
    this.to = function (s) {
      if (s === state) return; state = s;
      if (calm) { cur = ends[s].map(copy); order = flow = s ? 1 : 0; draw(); return; }
      from = cur.map(copy); order0 = order; flow0 = flow; began = performance.now();
      wait = cur.map(function (_, i) { return s ? stagger * i / cur.length + 150 * Math.random() : 200 * Math.random(); });
      if (!raf) raf = requestAnimationFrame(tick);
    };
    this.run = function (ms) { until = Math.max(until, performance.now() + (calm ? 0 : ms)); if (!raf) raf = requestAnimationFrame(tick); };
    this.state = function () { return state; };
    this.settled = function () { return state === 1 && order === 1; };
    self.draw = draw;
  }

  // calls fn once, when at least `part` of el (or of the screen) is in view
  function whenSeen(el, part, fn) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && (e.intersectionRatio >= part || e.intersectionRect.height >= innerHeight * 0.5)) { io.disconnect(); fn(); } });
    }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7] });
    io.observe(el);
  }
  function onWidth(el, fn) {
    var last = 0; function go() { var w = el.clientWidth; if (w && w !== last) { last = w; fn(w); } }
    new ResizeObserver(go).observe(el); go();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { last = 0; go(); });
  }

  /* ---------- the career stack ---------- */
  function careerStack(root) {
    var N = Math.round((today() - START) * 52), weeks = [], count = {}, last = (Math.floor(N / COLS) + 3) * COLS, i;
    for (i = 0; i < N; i++) { weeks.push(week(i)); count[weeks[i].layer] = (count[weeks[i].layer] || 0) + 1; }
    var list = LAYERS.concat(NEXT).reverse();           // top of the stack first
    function layer(id) { return list.filter(function (l) { return l.id === id; })[0]; }

    root.insertAdjacentHTML('beforeend',
      '<div class="cs-grid"><div class="cs-stage"><canvas role="img" aria-label="A stack of ' + N + ' atoms, one for each week since August 2010, coloured by type of work."></canvas>' +
      '<ul class="cs-labels">' + list.map(function (l) {
        return '<li data-id="' + l.id + '"><button type="button" aria-pressed="false"><span class="cs-row"><b><span class="cs-long">' + l.title + '</span><span class="cs-short">' + (l.short || l.title) + '</span></b><span class="cs-years">' + l.years + '</span></span><span class="cs-sub">' + l.sub + '</span>' + (l.note ? '<span class="cs-sub">' + l.note + '</span>' : '') + '</button></li>';
      }).join('') + '</ul><div class="cs-tip" hidden></div></div><div class="cs-detail" aria-live="polite"></div></div>' +
      '<div class="cs-foot"><ul class="cs-key">' + [['teal', 'Research'], ['gold', 'Industry'], ['pink', 'Building and advising'], ['gap', 'Between roles']].map(function (k) { return '<li><i class="atom ' + k[0] + '"></i>' + k[1] + '</li>'; }).join('') +
      '</ul><button type="button" class="cs-btn">Scatter them</button></div>');

    var $ = function (s) { return root.querySelector(s); }, stage = $('.cs-stage'), canvas = $('canvas'), tip = $('.cs-tip'), detail = $('.cs-detail'), btn = $('.cs-btn');
    var items = [].slice.call(root.querySelectorAll('.cs-labels li')), g = null, narrow = false;
    var B = 0, D = 40, picked = null, hover = null, lit = null, litBefore = null, litAt = 0, ring = -1, bloom = null;

    function at(i) { var r = Math.floor(i / COLS), c = i % COLS; return { x: g.x0 + (c + (r % 2) * 0.5) * g.px, y: g.y0 - r * g.py }; }
    function yAt(t) { return g.y0 + g.py / 2 - (t - START) * 4 * g.py; }
    function dim(id, focus) { return !focus || focus === id ? 1 : 0.16; }
    function fade(id) { var f = calm ? 1 : clamp((performance.now() - litAt) / 170); return dim(id, litBefore) * (1 - f) + dim(id, lit) * f; }
    function light() { var to = hover || picked; if (to === lit) return; litBefore = lit; lit = to; litAt = performance.now(); swarm.run(200); }

    var swarm = new Swarm(canvas, {
      stagger: 1500,
      loose: function (w, h) { return scatter(N, w - B, h - D, g.r, 11).map(function (p, i) { return { x: p.x + B, y: p.y, a: 1, r: g.r, k: weeks[i].k }; }); },
      home: function () { return weeks.map(function (v, i) { var p = at(i); return { x: p.x, y: p.y, a: 1, r: g.r, k: v.k }; }); },
      alpha: function (i, o) { return 1 - o + o * fade(weeks[i].layer); },
      under: function (c, w, h, flow, o) { if (o && bloom) { c.globalAlpha = 0.34 * o * (lit ? 0.35 : 1); c.drawImage(bloom, 0, 0, w, h); } },
      over: function (c, w, h, o) {
        if (!o) return;
        var p, j, y1, y2, f;
        c.strokeStyle = GHOST; c.lineWidth = Math.max(1, g.r * 0.18); f = fade('next');
        for (j = N; j < last; j++) { p = at(j); c.globalAlpha = o * f; c.beginPath(); c.arc(p.x, p.y, g.r * 0.86, 0, 7); c.stroke(); }
        [[3, 2.2, 0.95], [7, 3.2, 0.8], [10, 2.4, 0.9], [5, 4.3, 0.55], [11.9, 4.6, 0.45]].forEach(function (q) { c.globalAlpha = o * f * q[2]; c.beginPath(); c.arc(g.x0 + q[0] * g.px, at(last - 1).y - q[1] * g.py, g.r * 0.86, 0, 7); c.stroke(); });
        items.forEach(function (li) {                   // coloured bracket beside each layer, and a line to its label
          var l = layer(li.dataset.id), open = l === NEXT;
          y1 = open ? at(last - 1).y - g.r : yAt(Math.min(l.b, START + N / 52)) + 2; y2 = (open ? yAt(START + N / 52) : yAt(l.a)) - 2;
          c.globalAlpha = o * fade(l.id); c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = open ? GHOST : COLOUR[l.k];
          c.beginPath(); c.moveTo(g.bx, y1 + 2); c.lineTo(g.bx, y2 - 2); c.stroke();
          c.globalAlpha *= 0.4; c.lineWidth = 1; c.strokeStyle = MUTED; c.beginPath(); c.moveTo(g.bx + 5, (y1 + y2) / 2); c.lineTo(g.lx - 2, li._y); c.stroke();
        });
        if (ring >= 0 && ring < N) { p = at(ring); c.globalAlpha = o; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y, g.r + 2.5, 0, 7); c.stroke(); }
      },
      changed: function (o) { root.classList.toggle('is-ordered', o > 0.02); }
    });

    function fit(w) {
      narrow = w < 560;
      var rows = last / COLS, tall = Math.max(600, Math.min(800, innerHeight - 150));
      var px = narrow ? Math.min(12, w * 0.4 / 13.5) : Math.min(w * 0.34 / 13.5, tall / (rows + 5.6) / 0.6473), py = px * 0.6473, r = px * 0.384;
      B = Math.min(44, Math.round(root.getBoundingClientRect().left)); canvas.style.left = -B + 'px'; canvas.style.width = w + B + 'px';   // B and D let the glow fade out past the left and bottom edges
      g = { px: px, py: py, r: r, x0: B + r + 1, bx: 0, lx: 0, y0: 0 };
      g.bx = g.x0 + 12.5 * px + r + (narrow ? 9 : 14); g.lx = g.bx + (narrow ? 12 : 26);
      var gap = narrow ? 1 : 2, need = 0, hs, ys, n = items.length, h, k, over;
      items.forEach(function (li) { li.style.left = g.lx - B + 'px'; });
      hs = items.map(function (li) { return li.offsetHeight; }); need = hs.reduce(function (a, b) { return a + b + gap; }, 0);
      h = Math.round(Math.max((rows + 5.6) * py + r, need + 4)); g.y0 = h - r - 4; stage.style.height = h + 'px'; canvas.style.height = h + D + 'px';
      // each label sits beside its layer; neighbours that would overlap push each other apart
      ys = items.map(function (li, i) { var l = layer(li.dataset.id), mid = l === NEXT ? (at(last - 1).y - g.r + yAt(START + N / 52)) / 2 : (yAt(l.a) + yAt(Math.min(l.b, START + N / 52))) / 2; return mid - hs[i] / 2; });
      for (k = 0; k < 400; k++) {
        for (var i = 0; i < n - 1; i++) { over = ys[i] + hs[i] + gap - ys[i + 1]; if (over > 0) { ys[i] -= over / 2; ys[i + 1] += over / 2; } }
        ys[0] = Math.max(0, ys[0]); ys[n - 1] = Math.min(h - hs[n - 1], ys[n - 1]);
      }
      items.forEach(function (li, i) { li.style.top = ys[i].toFixed(1) + 'px'; li._y = ys[i] + hs[i] / 2; });
      bloom = document.createElement('canvas'); bloom.width = Math.ceil(w + B); bloom.height = h + D;
      var b = bloom.getContext('2d'); b.shadowBlur = 46; b.shadowOffsetX = 5000;
      PAINT.forEach(function (p) { if (p[4]) return; var top = yAt(Math.min(p[1], START + N / 52)); b.shadowColor = COLOUR[p[2]]; b.fillStyle = '#000'; b.fillRect(g.x0 - r - 5000, top, 13 * px, yAt(p[0]) - top); });
      swarm.size(w + B, h + D);
    }

    function show(id) {
      var l = id && layer(id);
      detail.innerHTML = !l ?
        '<p class="cs-big">' + N + '<small>weeks so far</small></p><p class="cs-text">One atom for every week since August 2010. A new one lands each week.</p>' +
        '<ul class="cs-stats"><li><b>7</b>patent filings</li><li><b>6</b>journal papers</li><li><b>6</b>countries</li></ul><p class="cs-hint">Pick a layer to see what I was working on.</p>' :
        '<p class="cs-when">' + l.when + '</p><h4>' + l.title + '</h4>' + (l === NEXT ? '' : '<p class="cs-where">' + l.where + '</p><p class="cs-count"><i class="atom ' + l.k + '"></i>' + count[l.id] + ' weeks</p>') +
        '<ul class="cs-facts">' + (l === NEXT ? '<li class="cs-lead">Full-time roles I’m looking for:</li>' : '') + l.facts.map(function (f) { return '<li>' + f + '</li>'; }).join('') + '</ul><p class="cs-links"><a href="' + l.link[0] + '">' + l.link[1] + ' →</a><button type="button" class="cs-clear">Show all layers</button></p>';
    }
    function pick(id, jump) {
      picked = id === picked ? null : id; hover = null;
      items.forEach(function (li) { li.firstChild.setAttribute('aria-pressed', String(li.dataset.id === picked)); });
      show(picked); light();
      if (picked && jump && getComputedStyle(root.querySelector('.cs-grid')).gridTemplateColumns.split(' ').length < 2) detail.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    }
    function atomUnder(e) {
      if (!g || !swarm.settled()) return -1;
      var b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, best = -1, d = Math.pow(g.px * 0.75, 2), r0 = Math.round((g.y0 - y) / g.py);
      for (var r = r0 - 1; r <= r0 + 1; r++) for (var c = 0; c < COLS; c++) { var i = r * COLS + c; if (r < 0 || i >= last) continue; var p = at(i), q = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y); if (q < d) { d = q; best = i; } }
      return best;
    }
    function point(i) {
      if (i === ring) return; ring = i;
      var w = i >= 0 && i < N ? weeks[i] : null, id = i < 0 ? null : w ? w.layer : 'next';
      canvas.style.cursor = id ? 'pointer' : ''; tip.hidden = i < 0;
      if (i >= 0) { var p = at(i); tip.textContent = w ? month(w.t) + ' · ' + (w.note || layer(w.layer).title) : 'Still open'; tip.style.left = p.x - B + 'px'; tip.style.top = p.y + 'px'; }
      hover = id; light(); swarm.run(0);
    }
    canvas.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') point(atomUnder(e)); });
    canvas.addEventListener('pointerleave', function () { point(-1); });
    canvas.addEventListener('click', function (e) { var i = atomUnder(e), id = i < 0 ? null : i < N ? weeks[i].layer : 'next'; if (id) pick(id, true); });
    items.forEach(function (li) {
      li.addEventListener('mouseenter', function () { hover = li.dataset.id; light(); });
      li.addEventListener('mouseleave', function () { hover = null; light(); });
      li.firstChild.addEventListener('click', function () { pick(li.dataset.id, true); });
    });
    detail.addEventListener('click', function (e) { if (e.target.className === 'cs-clear') { var id = picked; pick(id); var l = items.filter(function (li) { return li.dataset.id === id; })[0]; if (l) l.firstChild.focus({ preventScroll: true }); } });
    root.addEventListener('keydown', function (e) { if (e.key === 'Escape' && picked) pick(picked); });
    function toggle(s) { if (!s && picked) pick(picked); point(-1); swarm.to(s); btn.textContent = s ? 'Scatter them' : 'Stack them'; }
    btn.addEventListener('click', function () { toggle(swarm.state() ? 0 : 1); });

    show(null); btn.textContent = 'Stack them';
    onWidth(stage, fit);
    var tall = innerHeight; addEventListener('resize', function () { if (!narrow && Math.abs(innerHeight - tall) > 60 && stage.clientWidth) { tall = innerHeight; fit(stage.clientWidth); } });
    whenSeen(stage, 0.3, function () { setTimeout(function () { toggle(1); }, calm ? 0 : 700); });
    [].forEach.call(document.querySelectorAll('[data-weeks]'), function (el) { el.textContent = N; });
    [].forEach.call(document.querySelectorAll('[data-years]'), function (el) { el.textContent = Math.floor(today() - START); });
  }

  /* ---------- the article's figures ---------- */
  var PEAK = [2, 2, 2, 2, 3, 3, 3, 4, 5, 6, 8, 9, 11, 12, 13, 14, 14, 14, 13, 12, 11, 9, 8, 6, 5, 4, 3, 3, 3, 2, 2, 2, 2];   // 212
  var CURVE = [1, 1, 1, 1, 3, 4, 7, 9, 10, 11, 11, 11, 11, 11];                                                              // 92
  var LISTS = [['Facts', 8], ['Claims', 6], ['Dates', 5]];                                                                   // 19

  function columns(heights, x, y, r, k) {
    var out = []; heights.forEach(function (h, j) { for (var i = 0; i < h; i++) out.push({ x: x(j), y: y(i), a: 1, r: r, k: k }); }); return out;
  }
  function wrap(cx, cy, straight, rad, n) {              // n points evenly around a rounded bar
    var per = 2 * straight + 2 * Math.PI * rad, out = [], s, a;
    for (var i = 0; i < n; i++) {
      s = (i + 0.5) * per / n;
      if (s < straight) out.push([cx - straight / 2 + s, cy - rad]);
      else if ((s -= straight) < Math.PI * rad) { a = s / rad - Math.PI / 2; out.push([cx + straight / 2 + rad * Math.cos(a), cy + rad * Math.sin(a)]); }
      else if ((s -= Math.PI * rad) < straight) out.push([cx + straight / 2 - s, cy + rad]);
      else { a = (s - straight) / rad + Math.PI / 2; out.push([cx - straight / 2 + rad * Math.cos(a), cy + rad * Math.sin(a)]); }
    }
    return out;
  }
  function looseFrom(home, seed, alpha) {
    return function (w, h) { var t = home(w, h), p = scatter(t.length, w, h, t[0].r, seed); return t.map(function (q, i) { return { x: p[i].x, y: p[i].y, a: alpha, r: q.r, k: q.k }; }); };
  }

  var FIGURES = {
    gap: function () {                                   // 99 atoms on 100 sites
      var s = function (w) { return w / 410; }, home = function (w) { var out = []; for (var r = 0; r < 10; r++) for (var c = 0; c < 10; c++) if (c !== 6 || r !== 3) out.push({ x: (16 + c * 42) * s(w), y: (16 + r * 42) * s(w), a: 1, r: 14 * s(w), k: 'white' }); return out; };
      return { height: function (w) { return w; }, home: home, loose: looseFrom(home, 17, 1), wait: true, words: ['Line them up', 'Scatter them'], alt: '99 atoms. In a 10 by 10 grid, the empty site is obvious.',
        over: function (c, w, h, o) { c.globalAlpha = o; c.strokeStyle = COLOUR.pink; c.lineWidth = Math.max(2, 3 * s(w)); c.beginPath(); c.arc((16 + 6 * 42) * s(w), (16 + 3 * 42) * s(w), 15 * s(w), 0, 7); c.stroke(); } };
    },
    peak: function () {                                  // PhD: a faint signal becomes a peak
      var s = function (w) { return w / 936; }, yb = function (w) { return 372 * s(w); }, f = function (w) { return Math.max(12, 22 * s(w)); };
      var home = function (w) { return columns(PEAK, function (j) { return (468 + (j - 16) * 26.8) * s(w); }, function (i) { return yb(w) - i * 26.4 * s(w); }, 11.4 * s(w), 'teal'); };
      return { height: function (w) { return yb(w) + 18 * s(w) + f(w) + 16; }, home: home, loose: looseFrom(home, 5, 0.42), alt: '212 atoms, one per week of the PhD, arranged as a spectral peak over wavelength.',
        over: function (c, w, h, o) { c.globalAlpha = o; c.fillStyle = '#39425f'; c.fillRect(30 * s(w), yb(w) + 18 * s(w), 876 * s(w), 1.5); write(c, 'wavelength', w / 2, yb(w) + 18 * s(w) + f(w) + 7, f(w), MUTED, 400, 'center'); } };
    },
    film: function () {                                  // ASM: films around three silicon nanosheets
      var s = function (w) { return w / 400; }, cy = function (i) { return 82 + i * 153; };
      var home = function (w) {
        var first = [], next = [];
        [21, 20, 20].forEach(function (n, i) { wrap(200, cy(i), 192, 38, n).forEach(function (p) { first.push({ x: p[0] * s(w), y: p[1] * s(w), a: 1, r: 12.4 * s(w), k: 'gold2' }); }); });
        [28, 28, 28].forEach(function (n, i) { wrap(200, cy(i), 192, 64, n).forEach(function (p) { next.push({ x: p[0] * s(w), y: p[1] * s(w), a: 1, r: 12.4 * s(w), k: 'gold' }); }); });
        return first.concat(next);
      };
      return { height: function (w) { return 470 * s(w); }, home: home, loose: looseFrom(home, 9, 0.42), stagger: 1100, alt: '145 atoms, one per week at ASM, wrapped in two layers around three silicon nanosheets.',
        under: function (c, w, h, flow) { c.globalAlpha = flow; for (var i = 0; i < 3; i++) bar(c, 82 * s(w), (cy(i) - 22) * s(w), 236 * s(w), 44 * s(w), '#4a5578'); } };
    },
    curve: function () {                                 // advising: when a technology is worth a bet
      var s = function (w) { return w / 936; }, yb = function (w) { return 352 * s(w); }, f = function (w) { return Math.max(12.5, 26 * s(w)); }, x = function (j) { return 65 + j * 62; };
      var home = function (w) { return columns(CURVE, function (j) { return x(j) * s(w); }, function (i) { return yb(w) - i * 32 * s(w); }, 14.2 * s(w), 'pink'); };
      return { height: function (w) { return yb(w) + 26 * s(w) + f(w) + 22; }, home: home, loose: looseFrom(home, 4, 0.42), alt: '92 atoms, one per week of independent work, arranged as the adoption curve of a chip technology: too early, right time, too late.',
        over: function (c, w, h, o) {
          var q = s(w), y = yb(w) + 26 * q, z = f(w); c.globalAlpha = o;
          write(c, 'Adoption of a', 45 * q, z + 4, z, MUTED); write(c, 'chip technology', 45 * q, z * 2.3 + 4, z, MUTED);
          [[0, 4, 'Too early'], [5, 8, 'Right time'], [9, 13, 'Too late']].forEach(function (p, i) { bar(c, (x(p[0]) - 20) * q, y - 1.5, (x(p[1]) - x(p[0]) + 40) * q, 3, i === 1 ? '#ffffff' : '#4a5578'); write(c, p[2], (x(p[0]) + x(p[1])) / 2 * q, y + z + 10, z, i === 1 ? '#ffffff' : MUTED, i === 1 ? 600 : 400, 'center'); });
        } };
    },
    page: function () {                                  // AI tools: what matters, pulled out of a long document
      var s = function (w) { return w / 936; }, f = function (w) { return Math.max(13, 30 * s(w)); }, gap = function (w) { return Math.max(17, 42 * s(w)); }, r = function (w) { return Math.max(4.2, 11 * s(w)); };
      var height = function (w) { return f(w) + gap(w) * 8.6; }, col = function (i) { return 4 + i * 322; };
      var rnd = random(77), words = [], slots = [], LINES = 10, i, x, n;
      for (i = 0; i < LINES; i++) for (x = 0; x < 900;) { n = Math.min(34 + rnd() * 86, 936 - x); words.push([x, i, n]); x += n; if (x < 900) slots.push([x + 13, i]); x += 26; }
      var chosen = []; while (chosen.length < 19) { var q = slots.splice(Math.floor(rnd() * slots.length), 1)[0]; if (chosen.every(function (p) { return Math.abs(p[0] - q[0]) > 70 || Math.abs(p[1] - q[1]) > 1; })) chosen.push(q); }
      var widths = chosen.map(function (_, i) { return i < 14 ? 110 + rnd() * 100 : 120; });
      var line = function (w, i) { return (i + 0.5) * height(w) / LINES; }, row = function (w, i) { return f(w) + gap(w) * (0.9 + i); };
      var home = function (w) { var out = []; LISTS.forEach(function (l, i) { for (var j = 0; j < l[1]; j++) out.push({ x: (col(i) * s(w)) + r(w) + 1, y: row(w, j), a: 1, r: r(w), k: 'pink' }); }); return out; };
      return { height: height, home: home, loose: function (w) { return chosen.map(function (p) { return { x: p[0] * s(w), y: line(w, p[1]), a: 0.9, r: r(w), k: 'pink' }; }); }, stagger: 500, alt: '19 atoms hidden in lines of text, then sorted into facts, claims and dates.',
        under: function (c, w, h, flow, o) {
          var q = s(w), k = 0; c.globalAlpha = 1 - flow; words.forEach(function (p) { bar(c, p[0] * q, line(w, p[1]) - 3.5 * Math.max(0.55, q), p[2] * q, 7 * Math.max(0.55, q), '#39425f'); });
          c.globalAlpha = o; LISTS.forEach(function (l, i) { write(c, l[0], col(i) * q, f(w) * 0.85, f(w), '#ffffff', 600); for (var j = 0; j < l[1]; j++) bar(c, col(i) * q + 2 * r(w) + 12 * q + 3, row(w, j) - 5 * Math.max(0.6, q), widths[k++] * q, 10 * Math.max(0.6, q), '#56618a'); });
        } };
    }
  };
  function figure(el) {
    var spec = FIGURES[el.dataset.atoms](), words = spec.words || ['Redraw it', 'Scatter it'], box = document.createElement('div'), canvas = document.createElement('canvas'), btn = document.createElement('button');
    box.className = 'fig-stage'; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', spec.alt); box.appendChild(canvas);
    btn.type = 'button'; btn.className = 'cs-btn'; btn.textContent = words[0];
    el.insertBefore(box, el.firstChild); (el.querySelector('[data-button]') || el).appendChild(btn);
    var swarm = new Swarm(canvas, spec);
    function go(s) { swarm.to(s); btn.textContent = words[s]; el.classList.toggle('is-ordered', !!s); }
    onWidth(box, function (w) { var h = Math.round(spec.height(w)); box.style.height = h + 'px'; swarm.size(w, h); });
    btn.addEventListener('click', function () { go(swarm.state() ? 0 : 1); });
    if (!spec.wait) whenSeen(box, 0.6, function () { setTimeout(function () { if (!swarm.state()) go(1); }, calm ? 0 : 650); });
  }

  window.Atoms = { Swarm: Swarm, ball: ball, scatter: scatter, whenSeen: whenSeen, onWidth: onWidth, calm: calm, COLOUR: COLOUR };

  [].forEach.call(document.querySelectorAll('[data-career-stack]'), careerStack);
  [].forEach.call(document.querySelectorAll('[data-atoms]'), figure);
})();
