/* Rose Plumbing & Heating · F "Screen" (after motion-032 "Prisma").
   One gentle film moment: on load the framed film plays frames 0 -> 29 once (~3.5 s, eased) and holds on the
   lit bulkhead while the cream "Rose" pulls up. Afterwards it only drifts: the first 0.3 screen of scroll moves
   29 -> 33 (and back), and a fine pointer leans the frame a few pixels. Native scroll everywhere, no pin.
   Runs under Reduce Motion too (house rule); only the small entrances shorten there. Idle at rest: nothing draws. */
(function () {
  'use strict';
  var d = document, w = window, root = d.documentElement;
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = w.matchMedia('(pointer: fine)').matches;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var vh = w.innerHeight;

  /* ---------------- the film ---------------- */
  var HOLD = 29, LAST = 33, PLAY_MS = 3500, DRIFT = 0.3; // frames 34-39 are never used (double exposure)
  var screen = d.getElementById('screen'), box = d.getElementById('film'), cv = d.getElementById('fcan');
  var ctx = cv && cv.getContext('2d');
  var F = { set: '', imgs: [], ok: [], frame: 0, play: 0, landed: false, started: false, drawn: -1 };
  w.__film = F;

  function pickSet() {
    var r = box.getBoundingClientRect(), dpr = Math.min(w.devicePixelRatio || 1, 2);
    var portrait = r.height > r.width, px = r.width * dpr;
    return portrait ? (px > 820 ? 'fa-mh' : 'fa-m') : (px > 1500 ? 'fa-dh' : 'fa-d');
  }
  function sizeCanvas() {
    var r = box.getBoundingClientRect(), dpr = Math.min(w.devicePixelRatio || 1, 2);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    F.drawn = -1;
  }
  function load(set) {
    F.set = set; F.imgs = []; F.ok = [];
    for (var i = 0; i <= LAST; i++) (function (i) {
      var im = new Image();
      im.decoding = 'async';
      im.onload = function () { F.ok[i] = true; if (!F.started) maybeStart(); if (i === 0 && !F.started) draw(0); };
      im.src = '../shared/film/' + set + '/' + ('00' + i).slice(-3) + '.webp';
      F.imgs[i] = im;
    })(i);
  }
  function nearest(n) { for (var k = n; k >= 0; k--) if (F.ok[k]) return k; for (k = n + 1; k <= LAST; k++) if (F.ok[k]) return k; return -1; }
  function cover(im, a) {
    var cw = cv.width, ch = cv.height, s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
    var iw = im.naturalWidth * s, ih = im.naturalHeight * s;
    ctx.globalAlpha = a; ctx.drawImage(im, (cw - iw) / 2, (ch - ih) / 2, iw, ih);
  }
  function draw(pos) {
    pos = clamp(pos, 0, LAST);
    var key = Math.round(pos * 50) / 50;
    if (key === F.drawn) return;
    var a = Math.floor(pos), b = Math.min(a + 1, LAST), f = pos - a;
    var ia = nearest(a); if (ia < 0) return;
    cover(F.imgs[ia], 1);
    if (f > 0.02 && F.ok[b] && b !== ia) cover(F.imgs[b], f);
    ctx.globalAlpha = 1;
    F.drawn = key; F.frame = pos;
  }
  function drift() { return clamp(w.scrollY / (vh * DRIFT), 0, 1) * (LAST - HOLD); }
  function ease(x) { return -(Math.cos(Math.PI * x) - 1) / 2; } // easeInOutSine: slow out, slow arrival
  function filmPos() { return F.play * HOLD + drift() * (F.landed ? 1 : F.play); }

  function maybeStart(force) {
    if (F.started) return;
    var ready = true; for (var i = 0; i <= HOLD; i++) if (!F.ok[i]) { ready = false; break; }
    if (!ready && !force) return;
    F.started = true;
    var t0 = performance.now();
    (function tick(now) {
      var x = clamp((now - t0) / PLAY_MS, 0, 1);
      F.play = ease(x);
      if (!F.landed && x >= 0.82) { F.landed = true; screen.classList.add('landed'); }
      draw(filmPos());
      if (x < 1) requestAnimationFrame(tick); else { F.landed = true; screen.classList.add('landed'); }
    })(t0);
  }

  if (ctx) {
    sizeCanvas(); load(pickSet());
    setTimeout(function () { maybeStart(true); }, 4000); // slow network: play with what has arrived
    var rz;
    w.addEventListener('resize', function () {
      clearTimeout(rz);
      rz = setTimeout(function () {
        vh = w.innerHeight; sizeCanvas();
        var s = pickSet(); if (s !== F.set) { load(s); }
        draw(filmPos());
      }, 150);
    });
  } else { screen && screen.classList.add('landed'); }
  setTimeout(function () { screen && screen.classList.add('go'); }, RM ? 0 : 200);

  /* pointer lean: a few pixels, settles and stops */
  if (FINE && !RM && box) {
    var tx = 0, ty = 0, cx = 0, cy = 0, leaning = false;
    var lean = function () {
      cx += (tx - cx) * 0.07; cy += (ty - cy) * 0.07;
      box.style.transform = 'translate3d(' + (-cx * 10).toFixed(2) + 'px,' + (-cy * 7).toFixed(2) + 'px,0) scale(1.02)';
      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) requestAnimationFrame(lean); else leaning = false;
    };
    w.addEventListener('pointermove', function (e) {
      if (w.scrollY > vh) return;
      tx = e.clientX / w.innerWidth * 2 - 1; ty = e.clientY / w.innerHeight * 2 - 1;
      if (!leaning) { leaning = true; requestAnimationFrame(lean); }
    }, { passive: true });
  }

  /* ---------------- text splitting ---------------- */
  function splitWords(el, cls) {
    var n = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var parts = c.textContent.split(/(\s+)/), frag = d.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(' ')); return; }
            var s = d.createElement('span'); s.className = cls; s.style.setProperty('--i', n++); s.textContent = p; frag.appendChild(s);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1) walk(c);
      });
    })(el);
    return el.querySelectorAll('.' + cls);
  }

  var io = 'IntersectionObserver' in w;
  function onView(els, opts, fn) {
    if (!io) { els.forEach(function (e) { fn(e); }); return; }
    var ob = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { fn(e.target); ob.unobserve(e.target); } }); }, opts);
    els.forEach(function (e) { ob.observe(e); });
  }
  var $$ = function (s) { return Array.prototype.slice.call(d.querySelectorAll(s)); };

  // heading pull-ups (reference WordsPullUp: y 20 -> 0, once in view)
  $$('.pull').forEach(function (el) { splitWords(el, 'w'); });
  onView($$('.pull'), { rootMargin: '0px 0px -8% 0px' }, function (el) { el.classList.add('in'); });

  // manifesto paragraph: letter-by-letter brightening (reference AnimatedLetter), wrapped by word so no word is cut
  var rv = d.getElementById('reveal'), chars = [], rvLast = [];
  if (rv) {
    var words = rv.textContent.trim().split(/\s+/); rv.textContent = '';
    words.forEach(function (wd, k) {
      var ws = d.createElement('span'); ws.className = 'wd';
      wd.split('').forEach(function (c) { var s = d.createElement('span'); s.className = 'ch'; s.textContent = c; ws.appendChild(s); chars.push(s); });
      rv.appendChild(ws); if (k < words.length - 1) rv.appendChild(d.createTextNode(' '));
    });
  }
  function upReveal() {
    var r = rv.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return;
    var p = clamp((vh * 0.8 - r.top) / (r.height + vh * 0.6), 0, 1), N = chars.length;
    for (var i = 0; i < N; i++) {
      var c = i / N, o = 0.2 + 0.8 * clamp((p - (c - 0.1)) / 0.15, 0, 1);
      o = Math.round(o * 50) / 50;
      if (rvLast[i] !== o) { chars[i].style.opacity = o; rvLast[i] = o; }
    }
  }

  // pain stage: troubles brighten in turn, then the windows light and "Then you call Dave." lands
  var painS = d.querySelector('.pain .screen'), painLis = $$('.pain__list li'), painWarm = d.getElementById('painWarm'), painThen = d.querySelector('.pain__then');
  function upPain() {
    var r = painS.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
    var p = clamp((vh * 0.9 - r.top) / (vh * 0.8), 0, 1);
    painLis.forEach(function (li, i) { li.style.opacity = (0.22 + 0.78 * clamp((p - (0.1 + i * 0.14)) / 0.12, 0, 1)).toFixed(3); });
    var q = clamp((p - 0.68) / 0.24, 0, 1);
    painWarm.style.opacity = q.toFixed(3);
    painThen.style.opacity = q.toFixed(3);
    painThen.style.transform = 'translateY(' + ((1 - q) * 16).toFixed(1) + 'px)';
  }

  // one review: words brighten as you read down
  var saidQ = d.getElementById('saidQ'), saidW = saidQ ? splitWords(saidQ, 'w') : [];
  function upSaid() {
    var r = saidQ.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
    var p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1), N = saidW.length;
    for (var i = 0; i < N; i++) saidW[i].style.opacity = (0.18 + 0.82 * clamp((p - i / N + 0.06) / 0.12, 0, 1)).toFixed(2);
  }

  var ticking = false;
  function frame() {
    ticking = false;
    if (ctx && F.started && w.scrollY < vh * 1.2) draw(filmPos());
    if (rv) upReveal();
    if (painS) upPain();
    if (saidQ) upSaid();
  }
  w.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  w.addEventListener('resize', function () { vh = w.innerHeight; frame(); });
  frame();

  /* ---------------- services: rows choose the picture ---------------- */
  var list = d.querySelector('.svc__list'), pics = {};
  $$('.svc__frame img').forEach(function (im) { pics[im.getAttribute('data-k')] = im; });
  function pick(li) {
    $$('.svc__list li').forEach(function (x) { var on = x === li; x.classList.toggle('on', on); x.querySelector('button').setAttribute('aria-expanded', on); });
    var k = li.getAttribute('data-svc');
    Object.keys(pics).forEach(function (key) { pics[key].classList.toggle('on', key === k); });
    if (pics[k].loading === 'lazy') pics[k].loading = 'eager';
  }
  if (list) {
    var items = $$('.svc__list li');
    items.forEach(function (li, i) {
      li.querySelector('.n').textContent = '(0' + (i + 1) + ')'; // after the season reorder
      var b = li.querySelector('button');
      b.addEventListener('click', function () { pick(li); });
      if (FINE) b.addEventListener('pointerenter', function () { pick(li); });
    });
    pick(items[0]);
  }

  /* ---------------- figures: the strip scales in, digits roll up ---------------- */
  $$('.fig').forEach(function (f) {
    var t = f.textContent; f.textContent = ''; f.setAttribute('aria-label', t);
    t.split('').forEach(function (c, j) { var o = d.createElement('span'), i = d.createElement('span'); o.className = 'dg'; o.setAttribute('aria-hidden', 'true'); o.style.setProperty('--j', j); i.textContent = c; o.appendChild(i); f.appendChild(o); });
  });
  $$('.cell').forEach(function (c, i) { c.style.setProperty('--i', i); });
  onView($$('.cell'), { rootMargin: '0px 0px -100px 0px' }, function (el) { el.classList.add('in'); });

  $$('.steps li').forEach(function (li, i) { li.style.setProperty('--i', i); });
  onView($$('.steps'), { rootMargin: '0px 0px -15% 0px' }, function (el) { el.classList.add('in'); });
  onView($$('.rv__cols figure'), { rootMargin: '0px 0px -8% 0px' }, function (el) { el.classList.add('in'); });
  onView($$('.feat'), { threshold: 0.35 }, function (el) { el.classList.add('in'); });

  /* ---------------- seasonal footer line ---------------- */
  var note = d.querySelector('[data-season-note]');
  if (note && w.ROSE_SEASON) {
    var M = ['January','February','March','April','May','June','July','August','September','October','November','December'][new Date().getMonth()];
    var lead = { winter: 'winter heating', spring: 'drains and sump pumps', summer: 'hot water and drains', fall: 'heating before the cold' }[w.ROSE_SEASON.season];
    note.textContent = 'This page leads with ' + lead + ' because it is ' + M + '.';
  }
})();
