/* Rose demo I "Cream" (motion-372 language): blurred fade-up stagger, the boomerang basement film,
   the header pair, the review that comes clear word by word, the warming radiator and thermostat,
   and G's burner flame. Every loop runs only while its subject is on screen, then stops. */
(function () {
  var root = document.documentElement;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- season: headline lines and the footer line (season.js picks the season) ---------- */
  var S = (window.ROSE_SEASON && window.ROSE_SEASON.season) || 'winter';
  var HL = {
    winter: ['Heat back on.', 'The owner on the job.'],
    spring: ['A dry basement again.', 'The owner on the job.'],
    summer: ['Hot water, running right.', 'The owner on the job.'],
    fall: ['Heating ready for winter.', 'The owner on the job.']
  };
  var LEAD = { winter: 'winter heating', spring: 'spring drains and sump pumps', summer: 'water heaters and drains', fall: 'getting the heating ready' };
  var h1 = $('[data-hl="1"]'), h2 = $('[data-hl="2"]');
  if (h1 && HL[S]) { h1.textContent = HL[S][0]; h2.textContent = HL[S][1]; }
  var month = new Date().toLocaleString('en-US', { month: 'long' });
  var sl = $('#seasonline');
  if (sl) sl.textContent = 'This page leads with ' + LEAD[S] + ' because it is ' + month + '.';

  /* ---------- fade-up (reference FadeUp): hero cascade on mount, the rest once as each enters ---------- */
  function show(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    // drop the filter once settled, so nothing keeps a blur layer at rest
    var done = function (e) { if (e && e.target !== el) return; el.removeEventListener('transitionend', done); el.classList.add('rest'); };
    el.addEventListener('transitionend', done);
    setTimeout(done, 1600);
  }
  var heroFu = $$('.hdr .fu, .hero .fu, .ledger .fu');
  var started = false;
  function mount() {
    if (started) return; started = true; clearTimeout(window.__rel);
    requestAnimationFrame(function () { heroFu.forEach(show); });
  }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(mount); setTimeout(mount, 450); } else mount();

  var rest = $$('.fu').filter(function (el) { return heroFu.indexOf(el) < 0; });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -60px 0px' });
    rest.forEach(function (el) { io.observe(el); });
  } else rest.forEach(show);

  /* ---------- header: cream glass once scrolled; its Call / Book fold away while an in-page one is on screen ---------- */
  var hdr = $('#hdr'), hCall = $('.hdr__call'), hBook = $('.hdr__book');
  var inCall = $$('main .btn[href^="tel:"]'), inBook = $$('main .btn[href="../book/"]');
  var seen = new Map();
  function pair() {
    var c = inCall.some(function (b) { return seen.get(b); }), k = inBook.some(function (b) { return seen.get(b); });
    hCall.classList.toggle('off', c); hBook.classList.toggle('off', k);
  }
  hCall.classList.add('off'); hBook.classList.add('off');
  if ('IntersectionObserver' in window) {
    var po = new IntersectionObserver(function (es) { es.forEach(function (e) { seen.set(e.target, e.isIntersecting); }); pair(); });
    inCall.concat(inBook).forEach(function (b) { po.observe(b); });
  } else { hCall.classList.remove('off'); hBook.classList.remove('off'); }

  var navA = $$('.nav a'), navS = navA.map(function (a) { return $(a.getAttribute('href')); });
  var turn = $('.turn'), plate = $('#painplate');
  var raf = 0;
  function onScroll() {
    raf = 0;
    var y = scrollY, vh = innerHeight;
    hdr.classList.toggle('solid', y > 24);
    var cur = -1;
    navS.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < vh * .4) cur = i; });
    navA.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
    // pain: the house and the radiator warm as "Then you call Dave." passes 72% of the screen (cool again if you scroll back)
    if (turn) { var w = $('#turn').getBoundingClientRect().top < vh * .72; turn.classList.toggle('warm', w); plate.classList.toggle('warm', w); }
    said();
  }
  function req() { if (!raf) raf = requestAnimationFrame(onScroll); }
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);

  /* ---------- one review, given room: its words come clear as it rises (opacity only) ---------- */
  var q = $('#saidq p'), words = [], lit = -1;
  if (q) {
    var parts = q.textContent.split(/(\s+)/); q.textContent = '';
    parts.forEach(function (p) {
      if (/^\s+$/.test(p) || !p) { q.appendChild(document.createTextNode(p)); return; }
      var s = document.createElement('span'); s.className = 'w'; s.textContent = p; q.appendChild(s); words.push(s);
    });
  }
  function said() {
    if (!q) return;
    var r = q.getBoundingClientRect(), vh = innerHeight;
    var p = (vh * .9 - r.top) / (vh * .9 - vh * .35 + r.height * .5);
    var n = Math.max(0, Math.min(words.length, Math.round(p * words.length)));
    if (n !== lit) { lit = n; for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < n); }
  }

  /* ---------- figures: the round thermostat warms as the four figures arrive (once) ---------- */
  var fig = $('#figures');
  if (fig && 'IntersectionObserver' in window) {
    var fo = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { fig.classList.add('on'); fo.disconnect(); } }, { rootMargin: '0px 0px -25% 0px' });
    fo.observe(fig);
  } else if (fig) fig.classList.add('on');

  onScroll();

  /* ---------- hero film: a slow boomerang sway through frames 40 → 79 → 40, painted to a canvas ----------
     ~11 fps (7 under Reduce Motion, slower legs), eased at each turn like the reference's ping-pong.
     Runs only while the hero is on screen and the tab is visible; stops completely otherwise. */
  var film = $('#film'), cv = $('#fcan');
  if (!film || !cv || !cv.getContext) return;
  var cx = cv.getContext('2d');
  var portrait = matchMedia('(orientation: portrait)').matches;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var dir = portrait ? (innerWidth * (window.devicePixelRatio || 1) > 1200 ? 'fa-mh' : 'fa-m') : (innerWidth * dpr > 1700 ? 'fa-dh' : 'fa-d');
  var F0 = 40, F1 = 79, N = F1 - F0 + 1, frames = new Array(N), loaded = 0;
  var LEG = RM ? 11000 : 7000, FPS = RM ? 7 : 11;
  var probe = film._probe = { frame: F0, draws: 0, set: dir, running: false };
  var vis = true, onScreen = true, timer = 0, rf = 0, cur = -1, acc = 0, last = 0, W = 0, H = 0;

  function size() {
    W = film.clientWidth; H = film.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cur = -1;
  }
  function paint(i) {
    var im = frames[i]; if (!im) return;
    var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
    var s = Math.max(cv.width / iw, cv.height / ih), dw = iw * s, dh = ih * s;
    cx.drawImage(im, (cv.width - dw) * .5, (cv.height - dh) * .6, dw, dh);
    cur = i; probe.frame = F0 + i; probe.draws++;
  }
  function frameAt(ms) {
    var ph = (ms % (2 * LEG)) / LEG, p = ph < 1 ? ph : 2 - ph;
    return Math.round((1 - Math.cos(Math.PI * p)) / 2 * (N - 1));
  }
  function step(now) {
    rf = 0; if (!running()) { stop(); return; }
    acc += Math.min(now - last, 250); last = now;
    var i = frameAt(acc);
    if (i !== cur) paint(i);
    timer = setTimeout(function () { timer = 0; rf = requestAnimationFrame(step); }, 1000 / FPS);
  }
  function running() { return loaded === N && vis && onScreen; }
  function start() {
    if (!running() || rf || timer) return;
    probe.running = true; last = performance.now(); rf = requestAnimationFrame(step);
  }
  function stop() { probe.running = false; if (rf) cancelAnimationFrame(rf); if (timer) clearTimeout(timer); rf = 0; timer = 0; }

  function load() {
    var next = 0, active = 0;
    function pump() {
      while (active < 4 && next < N) (function (i) {
        active++; var im = new Image(); im.decoding = 'async';
        var src = '../shared/film/' + dir + '/0' + (F0 + i) + '.webp';
        var fin = function (ok) {
          active--; if (ok) { frames[i] = im; } loaded++;
          if (loaded === N) { size(); paint(frameAt(acc)); cv.classList.add('live'); start(); }
          pump();
        };
        im.onload = function () { (im.decode ? im.decode() : Promise.resolve()).then(function () { fin(true); }, function () { fin(true); }); };
        im.onerror = function () { fin(false); };
        im.src = src;
      })(next++);
    }
    pump();
  }
  if (document.readyState === 'complete') setTimeout(load, 200); else addEventListener('load', function () { setTimeout(load, 200); });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; if (onScreen) start(); else stop(); }).observe(film.parentNode);
  }
  document.addEventListener('visibilitychange', function () { vis = !document.hidden; if (vis) start(); else stop(); });
  addEventListener('resize', function () { if (loaded === N) { size(); paint(frameAt(acc)); } });
})();

/* Burner flame (copied from G, Dec 13, Bobby: "have this flame slightly burning").
   Re-draws only the sight-glass ellipse of the photo with a gentle sway, stretch and glow.
   ~24fps, only while the plate is on screen; stops completely when it leaves. */
(function () {
  var fig = document.querySelector('.visit__plate'); if (!fig) return;
  var img = fig.querySelector('img'); if (!img || !window.HTMLCanvasElement) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // sight glass in source-image fractions: centre x/y, radius x (of width) / y (of height)
  var GLASS = { d: [.455, .54, .069, .142], m: [.397, .542, .169, .15] };
  var cv = document.createElement('canvas'); cv.className = 'flame'; cv.setAttribute('aria-hidden', 'true');
  fig.appendChild(cv);
  var cx = cv.getContext('2d'), on = false, raf = 0, t0 = performance.now(), g = null;
  fig._flame = { draws: 0 };
  function geo() {
    if (!img.naturalWidth) return null;
    var dpr = Math.min(devicePixelRatio || 1, 2), W = fig.clientWidth, H = fig.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var nw = img.naturalWidth, nh = img.naturalHeight, s = Math.max(W / nw, H / nh);
    var dw = nw * s, dh = nh * s, ox = (W - dw) * .4, oy = (H - dh) * .5;
    var k = /-m\./.test(img.currentSrc || img.src) ? GLASS.m : GLASS.d;
    return { dpr: dpr, s: s, ox: ox, oy: oy, nw: nw, nh: nh,
      gx: ox + k[0] * dw, gy: oy + k[1] * dh, rx: k[2] * dw, ry: k[3] * dh };
  }
  function n(t, a, b) { return Math.sin(t * a) * .6 + Math.sin(t * b + 1.7) * .4; } // soft pseudo-noise
  function draw(now) {
    if (!g) return;
    fig._flame.draws++;
    var t = (now - t0) / 1000, amp = RM ? .45 : 1;
    var c = cx; c.setTransform(g.dpr, 0, 0, g.dpr, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
    c.save(); c.beginPath(); c.ellipse(g.gx, g.gy, g.rx * .97, g.ry * .97, 0, 0, Math.PI * 2); c.clip();
    var top = g.gy - g.ry, bot = g.gy + g.ry, base = g.gy + g.ry * .78, h = bot - top;
    var sy = 1 + .045 * amp * (n(t, 2.3, 3.7) * .7 + .3);         // flame breathes taller/shorter from its base
    var step = 2;
    for (var y = top; y < bot; y += step) {
      var up = Math.max(0, Math.min(1, (base - y) / h));           // 0 at base, ~1 at tip
      var sway = g.rx * .045 * amp * up * up * (Math.sin(t * 5.1 - y * .09) * .7 + Math.sin(t * 8.3 - y * .21) * .3);
      var srcY = base + (y - base) / sy;                           // display row -> source row
      var sx = (g.gx - g.rx - g.ox) / g.s, sw = (2 * g.rx) / g.s;
      c.drawImage(img, sx, (srcY - g.oy) / g.s, sw, step / g.s, g.gx - g.rx + sway, y, 2 * g.rx, step + .5);
    }
    // warm glow that rises and falls with the flame
    var a = (.10 + .08 * (n(t, 3.1, 6.7) * .5 + .5)) * (RM ? .7 : 1);
    var gr = c.createRadialGradient(g.gx - g.rx * .2, base - g.ry * .3, 0, g.gx - g.rx * .2, base - g.ry * .3, g.rx * 1.1);
    gr.addColorStop(0, 'rgba(255,170,70,' + a + ')'); gr.addColorStop(1, 'rgba(255,120,40,0)');
    c.globalCompositeOperation = 'lighter'; c.fillStyle = gr; c.fillRect(g.gx - g.rx, top, 2 * g.rx, h);
    c.restore(); c.globalCompositeOperation = 'source-over';
  }
  function loop(now) {
    raf = 0; if (!on) return;
    draw(now);
    raf = -1; setTimeout(function () { raf = 0; if (on) raf = requestAnimationFrame(loop); }, 36); // ~24fps, no idle rAF wakeups
  }
  function start() { if (!raf && on && g) raf = requestAnimationFrame(loop); }
  function ready() { g = geo(); start(); }
  img.addEventListener('load', ready); if (img.complete && img.naturalWidth) ready();
  addEventListener('resize', function () { if (img.naturalWidth) { g = geo(); if (!on) draw(performance.now()); } });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      on = es[0].isIntersecting;
      if (on) { if (!g && img.naturalWidth) g = geo(); start(); }
      else if (raf > 0) { cancelAnimationFrame(raf); raf = 0; }
    }, { rootMargin: '0px' }).observe(fig);
  }
})();
