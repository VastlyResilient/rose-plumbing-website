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
    // frost recedes from the corners as the house warms (motion pass)
    var fr = Math.round((1 - clamp((p - 0.5) / 0.45, 0, 1)) * 50) / 50;
    if (fr !== frostLast) {
      frostLast = fr;
      frosts.forEach(function (f) { f.style.opacity = (fr * 0.9).toFixed(2); f.style.transform = 'scale(' + (0.82 + 0.18 * fr).toFixed(3) + ')'; });
    }
    if (pilot && q > 0.9 && !pilot.classList.contains('lit')) pilot.classList.add('lit');
  }

  /* frost: fine ice-fern line work grown from three corners of the cold screen (decorative, built here so no-JS stays clean) */
  var frosts = [], frostLast = -1, pilot = d.querySelector('.pilot');
  if (painS) {
    d.querySelector('.pain').classList.add('pj');
    var S = 300, seed = 11, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var fern = function () {
      var dd = '';
      for (var k = 0; k < 11; k++) {
        var a = (k + 0.5) / 11 * Math.PI / 2 + (rnd() - 0.5) * 0.12, L = S * (0.22 + 0.5 * rnd() * rnd() + 0.12 * rnd());
        var ca = Math.cos(a), sa = Math.sin(a);
        dd += 'M0 0L' + (L * ca).toFixed(1) + ' ' + (L * sa).toFixed(1);
        for (var t = 8 + rnd() * 6; t < L - 6; t += 7 + rnd() * 5) {
          var bl = (L - t) * (0.16 + 0.12 * rnd()), x = t * ca, y = t * sa;
          [0.95, -0.95].forEach(function (o) { dd += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l' + (bl * Math.cos(a + o)).toFixed(1) + ' ' + (bl * Math.sin(a + o)).toFixed(1); });
        }
      }
      return dd;
    };
    var NS = 'http://www.w3.org/2000/svg';
    [['tl', ''], ['tr', 'translate(' + S + ' 0) scale(-1 1)'], ['br', 'translate(' + S + ' ' + S + ') scale(-1 -1)']].forEach(function (c) {
      var box = d.createElement('div'); box.className = 'frost frost--' + c[0]; box.setAttribute('aria-hidden', 'true');
      box.innerHTML = '<svg viewBox="0 0 ' + S + ' ' + S + '" xmlns="' + NS + '"><defs><radialGradient id="fh' + c[0] + '" cx="0" cy="0" r="1"><stop offset="0" stop-color="#dbe7ee" stop-opacity=".3"/><stop offset=".6" stop-color="#dbe7ee" stop-opacity=".06"/><stop offset="1" stop-color="#dbe7ee" stop-opacity="0"/></radialGradient></defs>' +
        '<g transform="' + c[1] + '"><rect width="' + S + '" height="' + S + '" fill="url(#fh' + c[0] + ')"/><path d="' + fern() + '" fill="none" stroke="rgba(232,241,246,.72)" stroke-width=".9" stroke-linecap="round"/></g></svg>';
      painS.insertBefore(box, d.querySelector('.pain__in'));
      frosts.push(box);
    });
  }

  // one review: words brighten as you read down
  var saidQ = d.getElementById('saidQ'), saidW = saidQ ? splitWords(saidQ, 'w') : [];
  function upSaid() {
    var r = saidQ.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
    var p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1), N = saidW.length;
    for (var i = 0; i < N; i++) saidW[i].style.opacity = (0.18 + 0.82 * clamp((p - i / N + 0.06) / 0.12, 0, 1)).toFixed(2);
  }

  /* light parallax on the photos: a few % inside their frames, only while on screen */
  var AMP = RM ? 1.5 : 3;
  var par = $$('.pain__img img, .feat__img img, .area__img img, .cell--pic img').map(function (im) {
    im.classList.add('px'); return { im: im, box: im.closest('.screen, .area__img, .cell'), last: '' };
  });
  function upPar() {
    for (var i = 0; i < par.length; i++) {
      var o = par[i], r = o.box.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) continue;
      var t = clamp((r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2), -1, 1), v = (t * AMP).toFixed(2);
      if (v !== o.last) { o.last = v; o.im.style.transform = 'translate3d(0,' + v + '%,0) scale(1.075)'; }
    }
  }

  /* the visit rule as a copper pipe: warm light travels along it with scroll and lights each step's dot */
  var stepsEl = d.querySelector('.steps'), stepLis = $$('.steps li'), dotAt = [], flowLast = -1;
  function measureSteps() {
    if (!stepsEl) return;
    var vert = w.innerWidth < 900, W = vert ? stepsEl.offsetHeight : stepsEl.offsetWidth;
    dotAt = stepLis.map(function (li) { return (vert ? li.offsetTop : li.offsetLeft) / W; });
  }
  if (stepsEl) { stepsEl.classList.add('flow'); measureSteps(); w.addEventListener('resize', measureSteps); }
  function upFlow() {
    var r = stepsEl.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
    var f = Math.round(clamp((vh * 0.82 - r.top) / (vh * 0.5), 0, 1) * 200) / 200;
    if (f === flowLast) return; flowLast = f;
    stepsEl.style.setProperty('--flow', f);
    stepsEl.style.setProperty('--fo', (clamp(f / 0.08, 0, 1) * clamp((1 - f) / 0.18, 0, 1)).toFixed(2));
    var lead = 0.2 + f * 0.8;
    stepLis.forEach(function (li, i) { li.classList.toggle('lit', lead > dotAt[i] + 0.02 || f >= 1); });
  }

  var ticking = false;
  function frame() {
    ticking = false;
    if (ctx && F.started && w.scrollY < vh * 1.2) draw(filmPos());
    if (rv) upReveal();
    if (painS) upPain();
    if (saidQ) upSaid();
    upPar();
    if (stepsEl) upFlow();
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

  /* ---------------- motion pass: quiet cinematic reveals for everything that had none ---------------- */
  // [selector, soft-focus?] ; siblings that enter together get a small stagger
  [['.intro .label', 1], ['.intro__acts', 0], ['.trust li', 1], ['.said figcaption', 1], ['.svc__list li', 0],
   ['.price .label', 1], ['.price__l', 0], ['.feat__q figcaption', 1], ['.rv__top .tlink', 1],
   ['.area .label', 1], ['.area__l', 0], ['.area__s', 1], ['.faq details', 0],
   ['.ftr__top > *', 0], ['.ftr__cols p', 1], ['.ftr__fine', 1]].forEach(function (g) {
    $$(g[0]).forEach(function (el, i) { el.setAttribute('data-rv', g[1] ? 'b' : ''); el.style.setProperty('--d', Math.min(i, 7)); });
  });
  onView($$('[data-rv]'), { rootMargin: '0px 0px -4% 0px' }, function (el) { el.classList.add('in'); });
  // review columns: a small left-to-right stagger within a row
  $$('.rv__cols figure').forEach(function (f, i) { f.style.transitionDelay = (w.innerWidth > 1099 ? i * 90 : (w.innerWidth > 599 ? (i % 2) * 90 : 0)) + 'ms'; });

  // letterbox wipe on the framed photos (bars part once, then are gone)
  $$('.svc__frame, .area__img').forEach(function (el) {
    el.classList.add('lbx');
    ['t', 'b'].forEach(function (k) { var b = d.createElement('i'); b.className = 'lb lb--' + k; b.setAttribute('aria-hidden', 'true'); el.appendChild(b); });
  });
  onView($$('.lbx'), { rootMargin: '0px 0px -12% 0px' }, function (el) { el.classList.add('in'); });

  /* ---------------- seasonal footer line ---------------- */
  var note = d.querySelector('[data-season-note]');
  if (note && w.ROSE_SEASON) {
    var M = ['January','February','March','April','May','June','July','August','September','October','November','December'][new Date().getMonth()];
    var lead = { winter: 'winter heating', spring: 'drains and sump pumps', summer: 'hot water and drains', fall: 'heating before the cold' }[w.ROSE_SEASON.season];
    note.textContent = 'This page leads with ' + lead + ' because it is ' + M + '.';
  }
})();
