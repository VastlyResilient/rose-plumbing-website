/* Rose demo G "The service sheet": entrance by role, the developing plate, the scroll-settled film, the index. */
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
  // season.js may reorder the services; renumber them in their new order
  $$('.svc__list li').forEach(function (li, i) { var n = $('.n', li); if (n) n.textContent = (i < 9 ? '0' : '') + (i + 1); });

  /* ---------- hero entrance: the reference timeline (rules, statement, payoff, actions, plate) ---------- */
  var plate = $('#plate');
  var st0 = $('.stripe'); if (st0) requestAnimationFrame(function () { st0.classList.add('in'); });
  function heroEntrance() {
    if (!root.classList.contains('is-entering')) return;
    var anims = [], done = false;
    function finish() {
      if (done) return; done = true; clearTimeout(window.__rel);
      root.classList.remove('is-entering');
      anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
    }
    if (!document.body.animate) { finish(); return; }
    var E = { rise: 'cubic-bezier(.19,1,.22,1)', settle: 'cubic-bezier(.22,.61,.36,1)', develop: 'cubic-bezier(.32,.08,.24,1)' };
    // Reduce Motion: the same entrance, gentler (shorter, ~2px of travel, the headline fades instead of rising through its mask)
    var K = RM ? 0.55 : 1;
    function play(sel, fr, dur, at, ease, st) {
      $$(sel).forEach(function (el, i) { anims.push(el.animate(fr, { duration: dur * K, delay: (at + i * (st || 0)) * K, easing: ease, fill: 'both' })); });
    }
    var LIFT = [{ opacity: 0, transform: 'translateY(' + (RM ? 2 : 6) + 'px)' }, { opacity: 1, transform: 'none' }];
    play('.hero .eyebrow, .hero .rate', LIFT, 520, 60, E.settle, 70);
    play('.hero .hl-line > span', RM ? [{ opacity: 0, transform: 'translateY(.08em)' }, { opacity: 1, transform: 'none' }] : [{ transform: 'translateY(120%)' }, { transform: 'none' }], 900, 180, E.rise, 90);
    play('.hero .hero__sub', LIFT, 560, 440, E.settle);
    play('.hero .cta-row > .btn', LIFT, 520, 500, E.settle, 70);
    play('#plate', [{ clipPath: 'inset(' + (RM ? 4 : 12) + '% 0 0 0)', opacity: 0 }, { clipPath: 'inset(0)', opacity: 1 }], 1100, 420, E.develop);
    var left = anims.length;
    anims.forEach(function (a) { a.finished.then(tick, tick); });
    function tick() { if (--left <= 0) finish(); }
  }
  if (document.fonts && document.fonts.ready) { var ran = false; var go = function () { if (!ran) { ran = true; heroEntrance(); } }; document.fonts.ready.then(go); setTimeout(go, 400); }
  else heroEntrance();

  /* ---------- below the fold: WIPE / RISE / LIFT / INK / DEVELOP once, as each part reaches view ----------
     Dec 13 motion pass: the sheet is filled in like a work order. Head cells wipe across (WIPE), ruled rows fill in
     top to bottom and their hairline draws after them (RULE / FILL), and four drafting marks play once on entry:
     schematic service symbols plot, the visit boxes are ticked, the gauge needle settles, the check stamp presses.
     Reduce Motion gets the same entrances, shorter and with ~2px of travel (g.css). Hidden states only apply under
     .gm, which this script sets, so the page reads complete if g.js never runs. */
  root.classList.add('gm');
  // a wiping head is fully clipped before it runs, which IntersectionObserver reads as not visible, so its cell is watched instead
  var hosts = [];
  $$('main .cell__head, .ftr .cell__head').forEach(function (el) {
    el.classList.add('wipe');
    var h = el.parentElement; (h._wipe = h._wipe || []).push(el); if (hosts.indexOf(h) < 0) hosts.push(h);
  });
  $$('.weak li, .steps li, .svc__list li, .faq details').forEach(function (el) {
    if (parseFloat(getComputedStyle(el).borderBottomWidth) > 0) el.classList.add('rule');
  });
  $$('.svc__list li, .faq details, .rv__top, .ftr__brand, .ftr .col ul, .bottom-bar').forEach(function (el) { el.classList.add('fill'); });
  var roles = $$('.stripe, .rise, .num, .ink, .develop, .proof, main .lift:not(.hero .lift), .rule, .fill, .gauge').concat(hosts);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      var k = 0;
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var t = e.target, d = Math.min(k++ * 70, 420) + 'ms';
        io.unobserve(t);
        (t._wipe || [t]).forEach(function (el) {
          el.style.transitionDelay = d;
          el.style.setProperty('--d', d);
          el.classList.add('in');
          setTimeout(function () { el.style.transitionDelay = ''; }, 1700);
        });
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    roles.forEach(function (el) { io.observe(el); });
  } else roles.forEach(function (t) { (t._wipe || [t]).forEach(function (el) { el.classList.add('in'); }); });

  /* ---------- header: its Call/Book pair appears once the hero's pair has left the screen ---------- */
  var hdr = $('#hdr'), cta = $('#herocta');
  function hdrCheck() {
    var r = cta.getBoundingClientRect();
    hdr.classList.toggle('on', r.bottom < hdr.offsetHeight + 4 || root.classList.contains('film-past'));
  }

  /* ---------- the film plate: frame 40 develops on load; the first ~0.6 screen of scroll settles the camera 40 -> 79 ---------- */
  var can = $('#fcan'), ctx = can.getContext('2d');
  var F0 = 0, F1 = 79, N = F1 - F0 + 1, imgs = new Array(N), dir = '', last = '', cw = 0, ch = 0;
  function pickDir() {
    var portrait = innerHeight > innerWidth, dpr = window.devicePixelRatio || 1;
    if (portrait) return dpr >= 2 ? 'fb-mh' : 'fb-m';
    return plate.clientWidth * dpr > 1500 ? 'fb-dh' : 'fb-d';
  }
  function load(i) {
    if (imgs[i]) return;
    var im = new Image(); im.decoding = 'async';
    im.onload = function () { im._ok = true; if (i === 0 || needDraw) req(); };
    im.src = 'media/film/' + dir + '/' + ('00' + (F0 + i)).slice(-3) + '.webp?v=1214d';
    imgs[i] = im;
  }
  function loadAll() {
    imgs = new Array(N); last = '';
    load(0);
    var order = [];
    for (var s = 4; s >= 1; s = s / 2 | 0) { for (var i = 0; i < N; i += s) if (order.indexOf(i) < 0) order.push(i); if (s === 1) break; }
    order.push(N - 1);
    var q = order.slice(), busy = 0;
    function next() { while (busy < 4 && q.length) { var i = q.shift(); if (imgs[i]) continue; busy++; (function (i) { load(i); imgs[i].addEventListener('load', function () { busy--; next(); }); imgs[i].addEventListener('error', function () { busy--; next(); }); })(i); } }
    setTimeout(next, 250);
  }
  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = Math.round(plate.clientWidth * dpr); ch = Math.round(plate.clientHeight * dpr);
    if (can.width !== cw || can.height !== ch) { can.width = cw; can.height = ch; last = ''; }
    var d = pickDir(); if (d !== dir) { dir = d; loadAll(); }
  }
  var needDraw = true;
  var heroEl = $('#top'), stageEl = $('#stage');
  function progress() { var r = heroEl.getBoundingClientRect(), span = heroEl.offsetHeight - stageEl.offsetHeight; return span > 0 ? Math.max(0, Math.min(1, -r.top / span)) : 0; }
  function drawFrame(p) {
    var want = Math.round(p * (N - 1)), use = -1;
    for (var d = 0; d < N; d++) {
      if (want - d >= 0 && imgs[want - d] && imgs[want - d]._ok) { use = want - d; break; }
      if (want + d < N && imgs[want + d] && imgs[want + d]._ok) { use = want + d; break; }
    }
    if (use < 0) return;
    var im = imgs[use], iw = im.naturalWidth, ih = im.naturalHeight;
    var sc = Math.max(cw / iw, ch / ih), sw = cw / sc, sh = ch / sc;
    var slackY = ih - sh, sy = slackY * 0.5;
    var sx = (iw - sw) / 2;
    var key = use + ':' + Math.round(sy) + ':' + cw + 'x' + ch;
    if (key === last) return;
    last = key; plate._probe = { frame: F0 + use, want: F0 + want };
    ctx.drawImage(im, sx, sy, sw, sh, 0, 0, cw, ch);
    if (!plate.classList.contains('live')) plate.classList.add('live');
    needDraw = use !== want;
  }

  /* ---------- pain: the house warms as "Then you call Dave." lands (and cools if you scroll back) ---------- */
  var pain = $('#pain'), turn = $('#turn');

  /* ---------- the review, word by word ---------- */
  var said = $('#saidq p'), words = [];
  if (said) {
    var txt = said.textContent.trim().split(/\s+/);
    said.textContent = '';
    txt.forEach(function (w, i) { var s = document.createElement('span'); s.className = 'w'; s.textContent = w; said.appendChild(s); if (i < txt.length - 1) said.appendChild(document.createTextNode(' ')); words.push(s); });
  }
  var lit = -1;

  /* ---------- services: the plate shows the service you are on ---------- */
  var btns = $$('.svc__list button'), pics = $$('#svcplate [data-k]'), svc = $('#services'), svcPlate = $('.svc__plate'), active = '', hold = 0;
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
  // warm the next pictures once the section is near
  function spy() {
    if (hold !== 0 && Math.abs(scrollY - hold) < 80) return;
    hold = 0;
    var r = svc.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    var phone = innerWidth <= 760;
    var line = phone ? svcPlate.getBoundingClientRect().bottom + innerHeight * 0.12 : innerHeight * 0.45;
    var best = null, bd = 1e9;
    btns.forEach(function (b) { var br = b.getBoundingClientRect(); var d = Math.abs((br.top + br.bottom) / 2 - line); if (d < bd) { bd = d; best = b; } });
    if (best) setSvc(best.getAttribute('data-k'));
  }

  /* ---------- one scroll loop, drawing only when something changed ---------- */
  var raf = 0;
  function frame() {
    raf = 0;
    var again = false;
    if (plate.getBoundingClientRect().bottom > 0) {
      // the picture eases toward the scroll position (fluid), then stops: no rAF once it has caught up
      var tp = progress();
      if (shownP < 0 || RM || Math.abs(tp - shownP) > 0.5) shownP = tp;
      else { shownP += (tp - shownP) * 0.2; if (Math.abs(tp - shownP) < 0.002) shownP = tp; else again = true; }
      drawFrame(shownP);
    }
    hdrCheck();
    if (turn) pain.classList.toggle('warmed', turn.getBoundingClientRect().top < innerHeight * 0.72);
    if (words.length) {
      var r = said.getBoundingClientRect();
      var p = (innerHeight * 0.86 - r.top) / (r.height + innerHeight * 0.36);
      var n = Math.max(0, Math.min(words.length, Math.round(p * words.length)));
      if (n !== lit) { lit = n; for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < n); }
    }
    spy();
    if (again) req();
  }
  var shownP = -1;
  function req() { if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', function () { size(); req(); });
  size(); req();
})();

/* Burner flame (Dec 13, Bobby: "have this flame slightly burning").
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
    var nw = img.naturalWidth, nh = img.naturalHeight, s = Math.min(W / nw, H / nh); // photo shown whole (contain)
    var dw = nw * s, dh = nh * s, ox = (W - dw) * .5, oy = (H - dh) * .5;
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

/* Dec 13: full-bleed photo breaks. Words arrive once (IntersectionObserver). While a break is on screen and the
   page is scrolling, the picture drifts slower than the page and the pre-blurred copy fades from sharp to soft.
   Nothing runs at rest or off screen. Under Reduce Motion the drift is a third as large; the blur still eases in. */
(function () {
  var els = Array.prototype.slice.call(document.querySelectorAll('.bleed'));
  if (!els.length) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var AMP = RM ? 0.025 : 0.07;
  var live = [], raf = 0;
  function apply() {
    raf = 0;
    var vh = innerHeight;
    live.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var p = (vh - r.top) / (vh + r.height); // 0 entering at the bottom, 1 leaving at the top
      p = Math.max(0, Math.min(1, p));
      var soft = Math.max(0, Math.min(1, (p - 0.12) / 0.3));
      el._m.style.transform = 'translate3d(0,' + ((0.5 - p) * AMP * 2 * r.height).toFixed(1) + 'px,0) scale(' + (1.12 - 0.12 * Math.min(1, p * 1.6)).toFixed(4) + ')'; // G+: slow push-in
      el.style.setProperty('--soft', (0.15 + soft * 0.8).toFixed(3));
    });
  }
  function req() { if (!raf && live.length) raf = requestAnimationFrame(apply); }
  els.forEach(function (el) { el._m = el.querySelector('.bleed__media'); });
  if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var i = live.indexOf(e.target);
      if (e.isIntersecting) { if (i < 0) live.push(e.target); } else if (i >= 0) live.splice(i, 1);
    });
    req();
  }, { rootMargin: '10% 0px' });
  var words = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); words.unobserve(e.target); } });
  }, { threshold: 0.32 });
  els.forEach(function (el) { io.observe(el); words.observe(el); });
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
})();

/* Dec 14: the figures panorama drifts slower than the page (Asterre). Runs only while on screen and scrolling. */
(function () {
  var sec = document.querySelector('.fig--dusk'), d = sec && sec.querySelector('.bd__drift');
  if (!d) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches, on = false, raf = 0;
  function apply() {
    raf = 0;
    var r = sec.getBoundingClientRect(), vh = innerHeight;
    var p = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
    d.style.transform = 'translate3d(0,' + ((p - 0.5) * (RM ? 0.08 : 0.22) * r.height).toFixed(1) + 'px,0)';
  }
  function req() { if (on && !raf) raf = requestAnimationFrame(apply); }
  new IntersectionObserver(function (es) { on = es[0].isIntersecting; req(); }, { rootMargin: '10% 0px' }).observe(sec);
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
})();
