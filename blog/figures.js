/* Live figures for the posts that started on LinkedIn. Load atoms.js first.

   data-figure="steps"    which step counts as "made"?      /blog/made-in-usa-chips/
   data-figure="beam"     a radar beam steered by timing    /blog/rf-chips-india/
   data-figure="loop"     dollars going round               /blog/digital-dollar/
   data-figure="ladder"   transistors, atom by atom         /blog/you-cant-skip-the-ladder/
   data-figure="count"    one atom per billion dollars      /blog/reading-a-fab/ and /blog/digital-dollar/
   data-dots="58 teal, 12 gap"   a plain row of atoms */
(function () {
  'use strict';

  var A = window.Atoms, calm = A.calm, TAU = 2 * Math.PI;
  var LINE = 'rgba(185,193,216,.28)', PINK = A.COLOUR.pink;

  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sharp(canvas, w, h) {                        // size a canvas for this screen and return its pixel ratio
    var dpr = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
    return dpr;
  }

  // a row of buttons where exactly one is on
  function choice(names, label, pick) {
    var box = el('<div class="pick" role="group" aria-label="' + label + '">' + names.map(function (n) { return '<button type="button">' + n + '</button>'; }).join('') + '</div>');
    box.set = function (i) { [].forEach.call(box.children, function (b, j) { b.setAttribute('aria-pressed', String(i === j)); }); };
    [].forEach.call(box.children, function (b, i) { b.addEventListener('click', function () { box.set(i); pick(i); }); });
    return box;
  }
  function controls(root) { return root.querySelector('[data-controls]'); }

  // runs frame(seconds) only while the figure is on screen; draws still pictures if the reader prefers less motion
  function animate(node, frame) {
    var on = false, raf = 0, t = 0, last = 0;
    function tick(now) { t += Math.min(0.05, (now - last) / 1000); last = now; frame(t); raf = on ? requestAnimationFrame(tick) : 0; }
    new IntersectionObserver(function (es) {
      on = !calm && es[es.length - 1].isIntersecting;
      if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    }).observe(node);
    return function () { if (!raf) frame(t); };
  }

  /* ---------- which step counts as "made"? ---------- */
  var STEPS = ['Wafer', 'Transistors', 'Wiring', 'Wafer test', 'Cut and attach', 'Advanced packaging', 'Final test'], FRONT = 4;
  var CHIPS = [['Chip A', 'Fab in Arizona<br>Packaged in Asia', 'teal', 'gold'], ['Chip B', 'Fab in Asia<br>Packaged in Arizona', 'gold', 'teal']];

  function steps(root) {
    var at = 1, grid = el('<div class="steps"><i class="steps-mark"></i>' +
      '<span class="steps-side" style="--a:1;--b:5;--r:2">Front end: the fab</span><span class="steps-side" style="--a:5;--b:8;--r:7">Back end: packaging</span>' +
      STEPS.map(function (s, i) { return '<button type="button" style="--i:' + (i + 1) + ';--r:' + (i < FRONT ? i + 3 : i + 4) + '">' + s + '</button>'; }).join('') +
      CHIPS.map(function (c, j) {
        return '<span class="steps-chip" style="--j:' + (j + 1) + '"><b>' + c[0] + '</b><span>' + c[1] + '</span></span>' +
          STEPS.map(function (s, i) { return '<span class="steps-dot" data-i="' + i + '" style="--i:' + (i + 1) + ';--j:' + (j + 1) + ';--r:' + (i < FRONT ? i + 3 : i + 4) + '"><i class="atom ' + c[i < FRONT ? 2 : 3] + '"></i></span>'; }).join('') +
          '<span class="steps-tag" style="--j:' + (j + 1) + '"></span>';
      }).join('') + '</div>');
    var note = root.querySelector('[data-note]'), mark = grid.querySelector('.steps-mark');
    var buttons = [].slice.call(grid.querySelectorAll('button')), tags = grid.querySelectorAll('.steps-tag'), dots = [].slice.call(grid.querySelectorAll('.steps-dot'));
    root.insertBefore(grid, root.firstChild);

    function place() {                                  // the highlight covers the chosen step and both chips
      var b = buttons[at], d = dots.filter(function (x) { return +x.dataset.i === at; }), all = [b].concat(d);
      var x1 = Math.min.apply(0, all.map(function (n) { return n.offsetLeft; })), y1 = Math.min.apply(0, all.map(function (n) { return n.offsetTop; }));
      var x2 = Math.max.apply(0, all.map(function (n) { return n.offsetLeft + n.offsetWidth; })), y2 = Math.max.apply(0, all.map(function (n) { return n.offsetTop + n.offsetHeight; }));
      mark.style.width = x2 - x1 + 'px'; mark.style.height = y2 - y1 + 'px'; mark.style.transform = 'translate(' + x1 + 'px,' + y1 + 'px)';
    }
    function set(i) {
      var front = i < FRONT; at = i;
      buttons.forEach(function (b, j) { b.setAttribute('aria-pressed', String(i === j)); });
      dots.forEach(function (d) { d.classList.toggle('on', +d.dataset.i === i); });
      CHIPS.forEach(function (c, j) { var us = c[front ? 2 : 3] === 'teal'; tags[j].textContent = us ? 'Made in USA' : 'Not made in USA'; tags[j].classList.toggle('yes', us); });
      note.textContent = front ? 'Count a step in the fab and only chip A is American. That’s close to how US customs rules today.' : 'Count a step in packaging and only chip B is. Same two chips, same factories.';
      place();
    }
    buttons.forEach(function (b, i) { b.addEventListener('click', function () { set(i); }); });
    set(1); A.onWidth(grid, place);
    requestAnimationFrame(function () { requestAnimationFrame(function () { mark.classList.add('ready'); }); });
  }

  /* ---------- a radar beam, steered by timing alone ----------
     A line of antennas half a wavelength apart. Each one sends the same wave slightly later than
     its neighbour, and the waves add up in one direction. The dots show the field around them. */
  function beam(root) {
    var COUNT = [1, 4, 16], MAX = 55 * Math.PI / 180, LEVELS = 14;
    var box = el('<div class="beam"><canvas role="img" aria-label="Waves from a row of antennas add up into one beam that follows a target."></canvas></div>');
    var cv = box.firstChild, c = cv.getContext('2d'), foot = controls(root);
    var n = 16, W = 0, H = 0, gap = 13, wave = 55, half = 27, cx = 0, cy = 0, xs = [], ys = [], re = [], im = [], scale = 1, balls = [], chip = null;
    var turn = 0.45, goal = 0.45, steered = calm, solved = null;
    root.insertBefore(box, root.firstChild);

    function solve() {                                  // add up the waves from every antenna at every dot
      var key = n + ':' + turn.toFixed(4) + ':' + W; if (key === solved) return; solved = key;
      var k = TAU / wave, lean = Math.sin(turn), top = 0;
      for (var i = 0; i < xs.length; i++) {
        var a = 0, b = 0;
        for (var e = 0; e < n; e++) {
          var off = (e - (n - 1) / 2) * half, dx = xs[i] - cx - off, dy = cy - ys[i], r = Math.sqrt(dx * dx + dy * dy), p = k * (r + off * lean), g = Math.sqrt(dy / r) / Math.sqrt(r + wave);
          a += g * Math.cos(p); b += g * Math.sin(p);
        }
        re[i] = a; im[i] = b; if (dy > wave * 2) top = Math.max(top, a * a + b * b);
      }
      scale = 1 / (0.86 * Math.sqrt(top));
    }
    function aim() {                                    // where the target sits for this angle: along the top edge, then down the sides
      var s = Math.sin(turn), o = Math.cos(turn), far = Math.min((cy - 26) / o, Math.abs(s) < 0.01 ? 1e9 : (W / 2 - 22) / Math.abs(s));
      return { x: cx + far * s, y: cy - far * o };
    }
    function frame(t) {
      if (!steered) goal = 0.62 * Math.sin(t * 0.55 + 0.8);
      turn += (goal - turn) * (calm ? 1 : steered ? 0.2 : 0.08); solve();
      var w = t * 5.2, co = Math.cos(w), si = Math.sin(w), i, v, l, p, lag;
      c.clearRect(0, 0, W, H);
      for (i = 0; i < xs.length; i++) {
        v = (re[i] * co + im[i] * si) * scale; l = v <= 0 ? 0 : Math.min(LEVELS - 1, Math.round(Math.pow(v, 1.15) * (LEVELS - 1)));
        p = balls[l]; c.globalAlpha = 0.3 + 0.7 * l / (LEVELS - 1); c.drawImage(p.s, xs[i] - p.r - 1, ys[i] - p.r - 1, 2 * p.r + 2, 2 * p.r + 2);
      }
      c.globalAlpha = 1; c.fillStyle = '#39425f'; c.fillRect(cx - (n - 1) / 2 * half - 18, cy + chip.r + 3, (n - 1) * half + 36, 3);
      for (i = 0; i < n; i++) {                         // the antennas, brightening as each one sends its crest
        lag = (i - (n - 1) / 2) * half; c.globalAlpha = 0.62 + 0.38 * Math.cos(w - TAU / wave * lag * Math.sin(turn));
        c.drawImage(chip.s, cx + lag - chip.r - 1, cy - chip.r - 1, 2 * chip.r + 2, 2 * chip.r + 2);
      }
      p = aim(); c.globalAlpha = 1; c.fillStyle = 'rgba(12,16,34,.72)'; c.beginPath(); c.arc(p.x, p.y, 13, 0, 7); c.fill();
      c.strokeStyle = PINK; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, 12, 0, 7); c.stroke(); c.fillStyle = PINK; c.beginPath(); c.arc(p.x, p.y, 4.5, 0, 7); c.fill();
      if (!steered) range.value = Math.round(turn * 180 / Math.PI);
    }
    function steer(a) { steered = true; goal = clamp(a, -MAX, MAX); redraw(); }

    var range = el('<input type="range" min="-55" max="55" value="26" aria-label="Steer the beam, in degrees">');
    var pick = choice(['1 chip', '4 chips', '16 chips'], 'Number of chips', function (i) { n = COUNT[i]; redraw(); });
    var redraw = animate(box, frame);
    pick.set(2); foot.appendChild(pick); foot.appendChild(el('<label class="beam-range"><span>Steer</span></label>')).appendChild(range);
    range.addEventListener('input', function () { steer(range.value * Math.PI / 180); });
    function follow(e) {
      var b = cv.getBoundingClientRect(), x = e.clientX - b.left - cx, y = cy - (e.clientY - b.top); if (y < 12) return;
      steer(Math.atan2(x, y)); range.value = Math.round(goal * 180 / Math.PI);
    }
    cv.addEventListener('pointermove', follow); cv.addEventListener('pointerdown', follow);

    A.onWidth(box, function (w) {
      var small = w < 560; W = w; H = Math.round(small ? w * 1.05 : Math.min(470, w * 0.42)); gap = small ? 9 : 13; wave = gap * 4.2; half = wave / 2; cx = W / 2; cy = H - 14;
      box.style.height = H + 'px'; var dpr = sharp(cv, W, H), cols = Math.floor(W / gap), rows = Math.floor((cy - gap * 1.3) / gap), x0 = (W - (cols - 1) * gap) / 2, i, j;
      xs = []; ys = []; for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) { xs.push(x0 + i * gap); ys.push(cy - gap * 1.5 - j * gap); }
      balls = []; for (i = 0; i < LEVELS; i++) { var r = gap * (0.09 + 0.37 * i / (LEVELS - 1)); balls.push({ r: r, s: A.ball(i > LEVELS * 0.62 ? 'teal2' : 'teal', r, dpr) }); }
      chip = { r: gap * 0.46, s: A.ball('gold2', gap * 0.46, dpr) }; solved = null; redraw();
    });
  }

  /* ---------- the dollar loop ---------- */
  var LOOPS = [
    { name: 'Oil', word: 'Oil', k: 'gold', say: ['The world needs oil', 'Oil is priced in dollars', 'Sellers save those dollars in US debt', 'That helps fund America'] },
    { name: 'Stablecoins', word: 'Digital dollars', k: 'teal', say: ['The world wants digital dollars', 'Each one is bought with a real dollar', 'Issuers hold many of those dollars in US debt', 'That helps fund America'] }
  ];
  function loop(root) {
    var box = el('<div class="loop"><canvas aria-hidden="true"></canvas><p class="loop-word"></p><ol class="loop-say" aria-live="polite"><li></li><li></li><li></li><li></li></ol></div>');
    var cv = box.firstChild, c = cv.getContext('2d'), word = box.querySelector('.loop-word'), say = box.querySelectorAll('li');
    var W = 0, H = 0, pad = 16, rad = 60, long = 1, dots = [], balls = {}, now = 0, changed = -9, old = 'gold', clock = 0;
    root.insertBefore(box, root.firstChild);

    function point(s) {                                 // s from 0 to 1, clockwise from the middle of the top left corner
      var w = W - 2 * pad - 2 * rad, h = H - 2 * pad - 2 * rad, q = Math.PI * rad / 2, d = ((s + 1) % 1) * long + q / 2, a, legs = [q, w, q, h, q, w, q, h], i = 0;
      while (d >= legs[i % 8]) { d -= legs[i % 8]; i++; } i %= 8;
      var L = pad + rad, R = W - pad - rad, T = pad + rad, B = H - pad - rad; a = d / rad;
      if (i === 0) return [L - rad * Math.cos(a), T - rad * Math.sin(a)];
      if (i === 1) return [L + d, pad];
      if (i === 2) return [R + rad * Math.sin(a), T - rad * Math.cos(a)];
      if (i === 3) return [W - pad, T + d];
      if (i === 4) return [R + rad * Math.cos(a), B + rad * Math.sin(a)];
      if (i === 5) return [R - d, H - pad];
      if (i === 6) return [L - rad * Math.sin(a), B + rad * Math.cos(a)];
      return [pad, B - d];
    }
    function corners() { var w = W - 2 * pad - 2 * rad, h = H - 2 * pad - 2 * rad, q = Math.PI * rad / 2; return [0, (w + q) / long, (w + h + 2 * q) / long, (2 * w + h + 3 * q) / long]; }
    function frame(t) {
      clock = t; var front = calm ? 1 : clamp((t - changed) / 1.5, 0, 1), i, p, b, s;
      c.clearRect(0, 0, W, H); c.strokeStyle = LINE; c.lineWidth = 2; c.beginPath(); c.roundRect(pad, pad, W - 2 * pad, H - 2 * pad, rad); c.stroke();
      for (i = 0; i < dots.length; i++) {
        s = (dots[i] + t * 0.045) % 1; p = point(s); b = balls[s <= front ? LOOPS[now].k : old];
        c.drawImage(b.s, p[0] - b.r - 1, p[1] - b.r - 1, 2 * b.r + 2, 2 * b.r + 2);
      }
      corners().forEach(function (s, i) {
        p = point(s); c.fillStyle = '#0c1022'; c.beginPath(); c.arc(p[0], p[1], 17, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#fff'; c.font = '600 15px "DM Sans",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, p[0], p[1] + 1);
      });
    }
    var redraw = animate(box, frame);
    function set(i) { old = LOOPS[now].k; now = i; changed = clock; word.textContent = LOOPS[i].word; LOOPS[i].say.forEach(function (s, j) { say[j].textContent = s; }); redraw(); }
    var pick = choice(LOOPS.map(function (l) { return l.name; }), 'What the world needs', set);
    pick.set(0); set(0); controls(root).appendChild(pick);

    A.onWidth(box, function (w) {
      var small = w < 640; W = w; H = small ? 430 : Math.min(400, Math.round(w * 0.34)); pad = 18; rad = small ? 54 : 84;
      box.style.height = H + 'px'; var dpr = sharp(cv, W, H), r = small ? 4.6 : 6.4;
      long = 2 * (W - 2 * pad - 2 * rad) + 2 * (H - 2 * pad - 2 * rad) + TAU * rad;
      dots = []; var m = Math.round(long / (r * 3.3)); for (var i = 0; i < m; i++) dots.push(i / m);
      balls = { gold: { r: r, s: A.ball('gold', r, dpr) }, teal: { r: r, s: A.ball('teal', r, dpr) } }; redraw();
    });
  }

  /* ---------- the ladder: every transistor from the same kit of atoms ----------
     Each device is a list of blocks on a 30 x 20 grid, seen end-on (current flows towards you):
     [type, first column, last column, first row, last row]. Later blocks replace earlier ones. */
  var KIT = { base: 'gap', wall: 'white', gate: 'gold', n: 'teal', p: 'teal2' };
  function sheets(x1, x2, list, type) { return list.map(function (y) { return [type || 'n', x1, x2, y, y + 1]; }); }
  var FLOOR = [['base', 0, 29, 0, 3], ['wall', 0, 29, 4, 4]];
  var RUNGS = [                                         // top of the ladder first
    { id: 'flat', name: '2D channel', node: 'after A3', when: 'one day', text: 'Swap silicon for a channel only a few atoms thick, such as MoS₂ or WSe₂.',
      draw: FLOOR.concat([['gate', 4, 25, 5, 18]], [7, 10, 13, 16].map(function (y) { return ['n', 6, 23, y, y]; })) },
    { id: 'cfet', name: 'CFET', node: 'A7', when: 'around 2033', text: 'Stack one transistor on top of the other, so two fit in the space of one.',
      draw: FLOOR.concat([['gate', 4, 25, 5, 19]], sheets(8, 21, [6, 9], 'p'), [['wall', 8, 21, 12, 12]], sheets(8, 21, [14, 17], 'n')), tags: [['n-type', 16], ['p-type', 8]] },
    { id: 'fork', name: 'Forksheet', node: 'A10', when: 'around 2030', text: 'Press the sheets against an insulating wall, so the next transistor can sit closer.',
      draw: FLOOR.concat([['gate', 2, 27, 5, 18], ['wall', 14, 15, 5, 19]], sheets(5, 13, [7, 11, 15]), sheets(16, 24, [7, 11, 15])) },
    { id: 'sheet', name: 'Nanosheet', node: '3nm to A14', when: 'since 2022', text: 'Lay the channel flat in a stack of sheets and wrap the gate all the way around each one.',
      draw: FLOOR.concat([['gate', 4, 25, 5, 18]], sheets(8, 21, [7, 11, 15])) },
    { id: 'fin', name: 'FinFET', node: '22nm to 3nm', when: 'since 2012', text: 'Stand the channel on its edge and wrap the gate around three sides.',
      draw: [['base', 0, 29, 0, 6], ['wall', 0, 29, 4, 6], ['gate', 2, 27, 7, 17]].concat([6, 14, 22].map(function (x) { return ['base', x, x + 1, 4, 6]; }), [6, 14, 22].map(function (x) { return ['n', x, x + 1, 7, 14]; })) },
    { id: 'planar', name: 'Planar', node: '28nm', when: 'since 2011', text: 'The gate sits on top of a flat channel. Go much smaller and current leaks underneath it.',
      draw: [['base', 0, 29, 0, 8], ['wall', 0, 5, 4, 8], ['wall', 24, 29, 4, 8], ['n', 6, 23, 7, 8], ['gate', 2, 27, 9, 15]] },
    { id: 'soi', name: 'FD-SOI', node: '28nm to 18nm', when: 'since 2012', text: 'Keep the transistor flat, and stop the leak with a layer of insulator under a very thin channel.',
      draw: [['base', 0, 29, 0, 5], ['wall', 0, 29, 6, 8], ['n', 6, 23, 8, 8], ['gate', 2, 27, 9, 15]] }
  ];
  function ladder(root) {
    var list = el('<ol class="rungs">' + RUNGS.map(function (r, i) {
      var head = i === 0 ? '<li class="rungs-head">In the lab</li>' : r.id === 'sheet' ? '<li class="rungs-head">In production</li>' : r.id === 'soi' ? '<li class="rungs-head">The parallel track</li>' : '';
      return head + '<li class="rung" data-id="' + r.id + '"><button type="button"><b>' + r.name + '</b><span class="rung-at"><span>' + r.node + '</span><span>' + r.when + '</span></span></button><p>' + r.text + '</p></li>';
    }).join('') + '</ol>');
    var box = el('<div class="ladder-stage"><canvas role="img"></canvas></div>'), cv = box.firstChild, side = root.querySelector('.ladder-foot');
    root.insertBefore(box, root.firstChild); root.appendChild(list);

    // sort every device into lists of sites, one list per type of atom
    RUNGS.forEach(function (r) {
      var at = {}; r.sites = { base: [], wall: [], gate: [], n: [], p: [] };
      r.draw.forEach(function (b) { for (var y = b[3]; y <= b[4]; y++) for (var x = b[1]; x <= b[2]; x++) at[y * 30 + x] = b[0]; });
      Object.keys(at).forEach(function (i) { r.sites[at[i]].push(+i); });
      Object.keys(r.sites).forEach(function (t) { r.sites[t].sort(function (a, b) { return a - b; }); });
    });
    var pool = []; Object.keys(KIT).forEach(function (t) { var most = Math.max.apply(0, RUNGS.map(function (r) { return r.sites[t].length; })); for (var i = 0; i < most; i++) pool.push([t, i]); });
    function pitch(w, h) { return Math.min(w / 30, h / 20.3); }
    function place(w, h, i) { var q = pitch(w, h), x = i % 30, y = Math.floor(i / 30); return { x: (w - 29 * q) / 2 + x * q, y: h - q * 0.6 - y * q }; }
    function shape(r) {
      return function (w, h) {
        var away = A.scatter(pool.length, w, h, pitch(w, h) * 0.43, 23);
        return pool.map(function (a, j) { var i = r ? r.sites[a[0]][a[1]] : undefined, p = i === undefined ? away[j] : place(w, h, i); return { x: p.x, y: p.y, a: i !== undefined ? 1 : r ? 0 : 0.5, r: pitch(w, h) * 0.43, k: KIT[a[0]] }; });
      };
    }
    var now = -1, swarm = new A.Swarm(cv, {
      stagger: 420, shapes: [shape(null)].concat(RUNGS.map(shape)),
      over: function (c, w, h, o) {
        var tags = now >= 0 && RUNGS[now].tags; if (!tags || w < 1) return;
        var q = pitch(w, h); c.globalAlpha = o; c.fillStyle = '#fff'; c.font = '600 ' + Math.max(12, q * 0.82) + 'px "DM Sans",sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
        tags.forEach(function (t) { c.fillText(t[0], (w - 29 * q) / 2 + 26 * q, h - q * 0.6 - t[1] * q); });
      }
    });
    var rungs = [].slice.call(list.querySelectorAll('.rung')), up = el('<button type="button" class="cs-btn">Climb one rung</button>');
    function set(i) {
      now = i; swarm.to(i + 1); cv.setAttribute('aria-label', RUNGS[i].name + ' transistor seen end-on, drawn in atoms. ' + RUNGS[i].text);
      rungs.forEach(function (li, j) { li.classList.toggle('on', i === j); li.firstChild.setAttribute('aria-expanded', String(i === j)); });
      up.textContent = i === 0 ? 'Back to the bottom' : RUNGS[i].id === 'soi' ? 'Back to the ladder' : 'Climb one rung';
    }
    rungs.forEach(function (li, i) { li.firstChild.addEventListener('click', function () { set(i); }); });
    up.addEventListener('click', function () { set(now === 0 || RUNGS[now].id === 'soi' ? 5 : now - 1); });
    side.appendChild(up);
    A.onWidth(box, function (w) { var h = Math.round(Math.min(450, w * 0.677)); box.style.height = h + 'px'; swarm.size(w, h); });
    var start = RUNGS.length - 2; rungs[start].classList.add('on');
    A.whenSeen(box, 0.4, function () { setTimeout(function () { if (now < 0) set(start); }, calm ? 0 : 500); });
  }

  /* ---------- one atom per billion dollars, before and after ---------- */
  function count(root) {
    var d = root.dataset, a = +d.a, b = +d.b, names = d.names.split('|'), big = d.big.split('|'), small = d.small.split('|'), tall = +d.height || 380, touched = false;
    var head = el('<p class="count-big" aria-live="polite"><b></b><span></span></p>'), box = el('<div class="count-stage"><canvas role="img" aria-label="' + d.alt + '"></canvas></div>');
    root.insertBefore(box, root.firstChild); root.insertBefore(head, box);
    function plan(w) { var h = w < 560 ? Math.min(tall, w * 1.02) : tall, q = Math.sqrt(w * h / b) * 0.985; q = Math.min(q, 26); return { q: q, cols: Math.floor(w / q - 0.5), h: h }; }
    function site(p, w, h, i) { var row = Math.floor(i / p.cols), q = w / (p.cols + 0.5); return { x: q * 0.5 + (i % p.cols + (row % 2) * 0.5) * q, y: h - q * 0.5 - row * q * 0.9 }; }
    function shape(shown) {
      return function (w, h) {
        var p = plan(w), q = w / (p.cols + 0.5), r = q * 0.41, out = [], s, i;
        for (i = 0; i < b; i++) { s = site(p, w, h, i); out.push({ x: s.x, y: i < shown ? s.y : s.y - h * 0.9, a: i < shown ? 1 : 0, r: r, k: i < a ? 'teal' : 'gold' }); }
        return out;
      };
    }
    var swarm = new A.Swarm(box.firstChild, { stagger: 900, shapes: [shape(0), shape(a), shape(b)] });
    function set(i) { pick.set(i); swarm.to(i + 1); head.firstChild.textContent = big[i]; head.lastChild.textContent = small[i]; }
    var pick = choice(names, d.label, function (i) { touched = true; set(i); });
    controls(root).appendChild(pick); pick.set(0); head.firstChild.textContent = big[0]; head.lastChild.textContent = small[0];
    A.onWidth(box, function (w) { var p = plan(w), q = w / (p.cols + 0.5), h = Math.ceil((Math.ceil(b / p.cols) - 1) * q * 0.9 + q); box.style.height = h + 'px'; swarm.size(w, h); });
    A.whenSeen(box, 0.4, function () {
      if (calm) { if (!touched) set(1); return; }
      if (!touched) set(0);
      setTimeout(function () { if (!touched) set(1); }, 2600);
    });
  }

  /* ---------- a plain row of atoms ---------- */
  function dots(node) {
    node.innerHTML = node.dataset.dots.split(',').map(function (g) { var p = g.trim().split(' '); return new Array(+p[0] + 1).join('<i class="atom ' + p[1] + '"></i>'); }).join('');
  }

  /* ---------- the original LinkedIn slides, with arrows for mouse users ---------- */
  function slides(row) {
    if (row.children.length < 2) return;
    var nav = el('<div class="slide-nav"><button type="button" aria-label="Previous slide">←</button><button type="button" aria-label="Next slide">→</button></div>');
    row.parentNode.insertBefore(nav, row.nextSibling);
    var prev = nav.firstChild, next = nav.lastChild;
    function by(d) { var w = row.firstElementChild.getBoundingClientRect().width + 14; row.scrollBy({ left: d * w, behavior: calm ? 'auto' : 'smooth' }); }
    function check() { prev.disabled = row.scrollLeft < 4; next.disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 4; }
    prev.addEventListener('click', function () { by(-1); }); next.addEventListener('click', function () { by(1); });
    row.addEventListener('scroll', check, { passive: true }); A.onWidth(row, check); check();
  }

  var MAKE = { steps: steps, beam: beam, loop: loop, ladder: ladder, count: count };
  [].forEach.call(document.querySelectorAll('[data-figure]'), function (n) { MAKE[n.dataset.figure](n); });
  [].forEach.call(document.querySelectorAll('[data-dots]'), dots);
  [].forEach.call(document.querySelectorAll('[data-slides]'), slides);
})();
