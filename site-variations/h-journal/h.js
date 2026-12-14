/* Rose demo H "Dave's journal of the house": the cover film, the calm reveals, the margin drawings, the index. */
(function () {
  var root = document.documentElement;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- season: headline lines and the footer line (same rule and words as G) ---------- */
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
  var sl = $('#seasonline');
  if (sl) sl.textContent = 'This page leads with ' + LEAD[S] + ' because it is ' + new Date().toLocaleString('en-US', { month: 'long' }) + '.';
  $$('.svc__list li').forEach(function (li, i) { var n = $('.n', li); if (n) n.textContent = (i < 9 ? '0' : '') + (i + 1); });

  /* ---------- reveals: each block fades once (the reference's 1s appear), drawings run on .in ---------- */
  root.classList.add('hm');
  var watch = $$('.r, .band, .thermo, .gauge');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      var k = 0;
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var t = e.target; io.unobserve(t);
        var d = t.classList.contains('band') ? 0 : Math.min(k++ * 80, 400);
        if (d) { t.style.transitionDelay = d + 'ms'; setTimeout(function () { t.style.transitionDelay = ''; }, 1400 + d); }
        t.classList.add('in');
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    watch.forEach(function (el) { io.observe(el); });
  } else watch.forEach(function (el) { el.classList.add('in'); });

  /* ---------- header: its Call/Book pair folds away while the hero pair is on screen ---------- */
  var hdr = $('#hdr'), cta = $('#herocta');
  function hdrCheck() { hdr.classList.toggle('on', cta.getBoundingClientRect().bottom < hdr.offsetHeight + 4); }

  /* ---------- the cover film: frames 40 -> 79 play once on load (~3.6s, eased) and hold on the boiler ---------- */
  var plate = $('#plate'), box = $('#coverin'), can = $('#fcan'), ctx = can.getContext('2d');
  var F0 = 40, F1 = 79, N = F1 - F0 + 1, imgs = [], dir = '', cw = 0, ch = 0, cur = 0, lastKey = '', loaded = 0;
  var DUR = RM ? 3000 : 3600, played = false, playing = false;
  function pickDir() {
    var portrait = innerHeight > innerWidth, dpr = window.devicePixelRatio || 1;
    if (portrait) return box.clientWidth * dpr > 760 ? 'fa-mh' : 'fa-m';
    return box.clientWidth * dpr > 1500 ? 'fa-dh' : 'fa-d';
  }
  function loadAll() {
    imgs = []; loaded = 0; lastKey = '';
    for (var i = 0; i < N; i++) (function (i) {
      var im = new Image(); im.decoding = 'async';
      im.onload = function () { im._ok = true; loaded++; if (i === cur) draw(cur); maybePlay(); };
      im.onerror = function () { loaded++; maybePlay(); };
      im.src = '../shared/film/' + dir + '/' + ('00' + (F0 + i)).slice(-3) + '.webp';
      imgs[i] = im;
    })(i);
  }
  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.round(can.clientWidth * dpr), h = Math.round(can.clientHeight * dpr);
    if (w !== cw || h !== ch) { cw = can.width = w; ch = can.height = h; lastKey = ''; }
    var d = pickDir(); if (d !== dir) { dir = d; loadAll(); }
    draw(cur);
  }
  function draw(i) {
    var use = -1;
    for (var d = 0; d < N; d++) {
      if (i - d >= 0 && imgs[i - d] && imgs[i - d]._ok) { use = i - d; break; }
      if (i + d < N && imgs[i + d] && imgs[i + d]._ok) { use = i + d; break; }
    }
    if (use < 0 || !cw) return;
    var key = use + ':' + cw + 'x' + ch; if (key === lastKey) return; lastKey = key;
    var im = imgs[use], iw = im.naturalWidth, ih = im.naturalHeight;
    var sc = Math.max(cw / iw, ch / ih), sw = cw / sc, sh = ch / sc;
    ctx.drawImage(im, (iw - sw) * 0.5, (ih - sh) * 0.56, sw, sh, 0, 0, cw, ch);
    plate._probe = { frame: F0 + use, want: F0 + i, draws: (plate._probe ? plate._probe.draws : 0) + 1 };
    if (!plate.classList.contains('live')) plate.classList.add('live');
  }
  // start when every frame is in (or after 2.5s with what has arrived), once the page has faded in
  var t0w = performance.now();
  function maybePlay() {
    if (played || playing) return;
    var el = performance.now() - t0w;
    if (el < 500) { if (!maybePlay._t) maybePlay._t = setTimeout(maybePlay, 520 - el); return; } // let the page fade begin first
    if (loaded >= N || (el > 2500 && loaded > N / 2)) play();
  }
  setTimeout(function () { if (!played && !playing && loaded > 0) play(); }, 3200);
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; } // ease-in-out cubic
  function play() {
    playing = true;
    var start = 0;
    function step(now) {
      if (!start) start = now;
      var t = Math.min(1, (now - start) / DUR);
      cur = Math.round(ease(t) * (N - 1)); draw(cur);
      if (t < 1) setTimeout(function () { requestAnimationFrame(step); }, 30); // stepped at ~30fps
      else { playing = false; played = true; cur = N - 1; lastKey = ''; draw(cur); }
    }
    requestAnimationFrame(step);
  }

  /* ---------- pain: the house warms and the pencil underlines "Then you call Dave." as it lands ---------- */
  var pain = $('#pain'), turn = $('#turn');

  /* ---------- the review, word by word ---------- */
  var said = $('#saidq p'), words = [];
  if (said) {
    var txt = said.textContent.trim().split(/\s+/);
    said.textContent = '';
    txt.forEach(function (w, i) { var s = document.createElement('span'); s.className = 'w'; s.textContent = w; said.appendChild(s); if (i < txt.length - 1) said.appendChild(document.createTextNode(' ')); words.push(s); });
  }
  var lit = -1;

  /* ---------- services: the plate shows the entry you are on ---------- */
  var btns = $$('.svc__list button'), pics = $$('#svcplate img'), svc = $('#services'), svcPlate = $('.svc__plate'), active = '', hold = 0;
  function setSvc(k) {
    if (k === active) return; active = k;
    btns.forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-k') === k); });
    pics.forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-k') === k); });
  }
  btns.forEach(function (b) {
    var k = b.getAttribute('data-k');
    b.addEventListener('click', function () { hold = scrollY; setSvc(k); });
    b.addEventListener('mouseenter', function () { if (matchMedia('(hover: hover)').matches) { hold = scrollY; setSvc(k); } });
    b.addEventListener('focus', function () { setSvc(k); });
  });
  setSvc(btns.length ? btns[0].getAttribute('data-k') : '');
  function spy() {
    if (hold !== 0 && Math.abs(scrollY - hold) < 80) return;
    hold = 0;
    var r = svc.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    var line = innerWidth < 810 ? svcPlate.getBoundingClientRect().bottom + innerHeight * 0.1 : innerHeight * 0.5;
    var best = null, bd = 1e9;
    btns.forEach(function (b) { var br = b.getBoundingClientRect(); var d = Math.abs((br.top + br.bottom) / 2 - line); if (d < bd) { bd = d; best = b; } });
    if (best) setSvc(best.getAttribute('data-k'));
  }

  /* ---------- one passive, rAF-throttled scroll loop; nothing runs at rest ---------- */
  var raf = 0, nudge = -1;
  function frame() {
    raf = 0;
    hdrCheck();
    // the cover's tiny scroll nudge: up to 10px of drift (transform only, no redraw)
    var nn = Math.round(Math.min(1, Math.max(0, scrollY / innerHeight)) * 10);
    if (nn !== nudge) { nudge = nn; can.style.setProperty('--nudge', (-nn) + 'px'); }
    if (turn) pain.classList.toggle('warmed', turn.getBoundingClientRect().top < innerHeight * 0.72);
    if (words.length) {
      var r = said.getBoundingClientRect();
      var p = (innerHeight * 0.86 - r.top) / (r.height + innerHeight * 0.36);
      var n = Math.max(0, Math.min(words.length, Math.round(p * words.length)));
      if (n !== lit) { lit = n; for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < n); }
    }
    spy();
  }
  function req() { if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener('scroll', req, { passive: true });
  var rt = 0; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); req(); }, 120); });
  size(); req();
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
