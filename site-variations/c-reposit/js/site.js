/* Rose Plumbing & Heating, demo C ("reposit", motion-276).
 * Scroll is the playhead: the pinned hero goes from the cold cape (no heat) to the warm cape (heat back).
 * Today the stage uses three aligned stills (cold, cold + lit windows, warm). When the locked-camera
 * film exists, set FRAMES.count and drawFrame() draws the sequence to the canvas instead (neighbour
 * frames are blended, allowed because the camera is locked).
 */
var FRAMES = { count: 0, path: 'film/fc-%03d.webp', pathM: 'film/fc-m-%03d.webp' };

(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var probeOn = /[?&]probe\b/.test(location.search);

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function smooth(a, b, v) { var t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* ---------------- season copy (headline keeps the two-tone accent) ---------------- */
  var S = window.ROSE_SEASON || { season: 'winter', all: null };
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var month = MONTHS[new Date().getMonth()];
  var LEAD = { winter: 'heating comes first', spring: 'drains and sump pumps come first', summer: 'hot water and drains come first', fall: 'getting the heat ready comes first' };
  var FOOT = { winter: 'winter heating', spring: 'spring drains and sump pumps', summer: 'summer hot water and drains', fall: 'getting heating ready for winter' };
  try {
    if (S.season !== 'winter' && S.copy) {
      $('#hl1').textContent = S.copy.headline;
      $('#hl2').textContent = S.copy.headlineShort;
    }
    $('#seasonLine').textContent = "It's " + month + ', so ' + LEAD[S.season] + '.';
    $('#seasonFoot').textContent = 'This page leads with ' + FOOT[S.season] + ' because it is ' + month + '.';
  } catch (e) { /* keep the winter HTML */ }

  /* ---------------- header: drawer ---------------- */
  var nav = $('#nav'), burger = $('#burger'), links = $('#navLinks'), navCtas = $('#navCtas');
  burger.addEventListener('click', function () {
    var open = !links.classList.contains('active');
    links.classList.toggle('active', open);
    burger.classList.toggle('active', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  $$('a', links).forEach(function (a) {
    a.addEventListener('click', function () {
      links.classList.remove('active'); burger.classList.remove('active'); burger.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------------- hero film ---------------- */
  var film = $('#top'), pin = $('#pin'), front = $('#bgFront');
  var imgLit = $('.ph-lit', front), imgWarm = $('.ph-warm', front), canvas = $('#filmCanvas');
  var ovCold = $$('.ov-cold'), ovWarm = $$('.ov-warm');
  var backWarm = $('.back-warm'), stripWarm = $$('.strip-warm');
  var units = $$('.film .u').map(function (el) {
    var r = el.getAttribute('data-in').split(',');
    return { el: el, a: +r[0], b: +r[1], k: -1 };
  });
  var heroCtas = $('#heroCtas');
  var gCold = $('.g-cold', pin), gWarm = $('.g-warm', pin), h1 = $('.hero-title', pin);
  var toggleBtns = $$('.film .toggle-btn');
  var cue = $('#cue');
  var LIGHT_A = 0.27, LIGHT_B = 0.67;           // light-up window of the runway
  var P_COLD = 0.265, P_WARM = 0.76;            // where a switch click lands
  var state = { p: -1, f: -1, warm: null, override: null, animating: false };

  // optional frame sequence (FRAMES.count > 0)
  var frames = [], ctx = null, lastDrawn = -1;
  function loadFrames() {
    if (!FRAMES.count) return;
    var portrait = innerHeight > innerWidth;
    var path = portrait ? FRAMES.pathM : FRAMES.path;
    canvas.hidden = false; ctx = canvas.getContext('2d');
    var order = [0, FRAMES.count - 1], seen = {}, step;
    for (step = 8; step >= 1; step = step >> 1) for (var i = 0; i < FRAMES.count; i += step) order.push(i);
    order = order.filter(function (i) { if (seen[i]) return false; seen[i] = 1; return true; });
    var q = order.slice();
    function next() {
      var batch = q.splice(0, 6);
      if (!batch.length) return;
      Promise.all(batch.map(function (i) {
        var im = new Image();
        im.src = path.replace('%03d', ('00' + i).slice(-3));
        return (im.decode ? im.decode() : Promise.resolve()).then(function () { frames[i] = im; }, function () {});
      })).then(function () { lastDrawn = -1; drawFrame(state.p < 0 ? 0 : state.p); next(); });
    }
    next();
  }
  function nearest(i) {
    for (var d = 0; d < FRAMES.count; d++) {
      if (frames[i - d]) return i - d;
      if (frames[i + d]) return i + d;
    }
    return -1;
  }
  function sizeCanvas() {
    if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 3);
    var w = Math.min(2560, Math.round(canvas.clientWidth * dpr)), h = Math.min(2560, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; lastDrawn = -1; }
  }
  function cover(im, alpha) {
    var cw = canvas.width, ch = canvas.height, s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
    var w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.globalAlpha = alpha; ctx.drawImage(im, (cw - w) / 2, (ch - h) * 0.4, w, h);
  }

  function setOp(el, v) { if (el && el._op !== v) { el._op = v; el.style.opacity = v; } }

  /* drawFrame(progress): progress is the whole runway 0..1 */
  function drawFrame(p) {
    var f = clamp((p - LIGHT_A) / (LIGHT_B - LIGHT_A));
    if (FRAMES.count && ctx) {
      var x = f * (FRAMES.count - 1), i0 = Math.floor(x), t = x - i0, key = Math.round(x * 20);
      if (key !== lastDrawn) {
        sizeCanvas();
        var a = nearest(i0), b = nearest(Math.min(FRAMES.count - 1, i0 + 1));
        if (a >= 0) { cover(frames[a], 1); if (b >= 0 && b !== a && t > 0.01) cover(frames[b], t); ctx.globalAlpha = 1; lastDrawn = key; }
      }
    } else {
      setOp(imgLit, smooth(0, 0.5, f).toFixed(3));   // windows light first
      setOp(imgWarm, smooth(0.4, 1, f).toFixed(3));  // then the sky warms and the chimney wisp appears
    }
    var w = smooth(0.35, 0.65, f);
    ovWarm.forEach(function (o) { setOp(o, w.toFixed(3)); }); ovCold.forEach(function (o) { setOp(o, (1 - w).toFixed(3)); });
    setOp(gWarm, w.toFixed(3)); setOp(gCold, (1 - w).toFixed(3));
    var sw = state.override === null ? smooth(0.4, 1, f) : state.override;
    stripWarm.forEach(function (s) { setOp(s, sw.toFixed(3)); });
    var warm = f >= 0.5;
    if (state.override === null) setOp(backWarm, warm ? '1' : '0');
    if (warm !== state.warm) {
      state.warm = warm;
      root.classList.toggle('t-cold', !warm);
      toggleBtns.forEach(function (b) {
        var on = (b.getAttribute('data-state') === 'warm') === warm;
        b.classList.toggle('active', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
      });
    }
    for (var n = 0; n < units.length; n++) {
      var u = units[n], k = smooth(u.a, u.b, p);
      k = Math.round(k * 1000) / 1000;
      if (k !== u.k) {
        u.k = k;
        u.el.style.opacity = k;
        u.el.style.transform = k >= 1 ? 'none' : 'translateY(' + ((1 - k) * 20).toFixed(1) + 'px)';
        u.el.style.visibility = k <= 0 ? 'hidden' : 'visible';
      }
    }
    setOp(cue, (0.8 * (1 - clamp(p / 0.03))).toFixed(3));
    state.p = p; state.f = f;
  }

  // framing: keep the stills scaled from the top edge, and push them down just enough (never more than the
  // opaque part of the 10vh top strip) that the chimney (phones) / the chimney wisp (desktop) sits below the
  // headline. Fractions are measured on the stills: wisp .155-.283, chimney top .283, ridge .352.
  var heroContent = $('.hero-content', pin), heroTop = $('.hero-top', pin);
  function frameHero() {
    var portrait = innerHeight > innerWidth;
    var iw = portrait ? 861 : 1600, ih = portrait ? 1530 : 900;
    var S = portrait ? 1.2 : 1.0;                 // reference: 1.2 phones; desktop 1.0 keeps the house above the copy
    var target = portrait ? 0.19 : 0.205, margin = 6;   // aim: the lower part of the wisp clears the headline
    var W = pin.clientWidth, H = pin.clientHeight;
    var s0 = Math.max(W / iw, H / ih), rh = ih * s0, top0 = (H - rh) * 0.4;
    var T = heroContent.offsetTop + heroTop.offsetTop + heroTop.offsetHeight;
    var d = Math.min(T + margin - (top0 + target * rh) * S, 0.07 * H);
    var slack = (top0 + rh) * S - H;             // room below for the -26px spring overshoot
    d = Math.max(0, d, 28 - slack);
    pin.style.setProperty('--fy', d.toFixed(1) + 'px');
    pin.style.setProperty('--fs', String(S));
    // headline grade sits on the h1 box (pin coordinates)
    var hy = heroContent.offsetTop + heroTop.offsetTop + h1.offsetTop + h1.offsetHeight / 2;
    pin.style.setProperty('--gy', hy.toFixed(0) + 'px');
    pin.style.setProperty('--gw', Math.min(W * (portrait ? 1.0 : 0.62), Math.max.apply(null, $$('.hl-line', h1).map(function (l) { return l.offsetWidth; })) * 0.5 + 320).toFixed(0) + 'px');
    pin.style.setProperty('--gh', (h1.offsetHeight * 0.5 + 70).toFixed(0) + 'px');
    var rr = $('.rating', pin).getBoundingClientRect(), pr = pin.getBoundingClientRect();
    pin.style.setProperty('--ry', (rr.top + rr.height / 2 - pr.top).toFixed(0) + 'px');
    pin.style.setProperty('--rw', (rr.width / 2 + 70).toFixed(0) + 'px');
    pin.style.setProperty('--rh', (rr.height / 2 + 22).toFixed(0) + 'px');
    pin._frame = { d: d, S: S, T: T, chimney: (top0 + 0.283 * rh) * S + d, wispTop: (top0 + 0.155 * rh) * S + d, ridge: (top0 + 0.352 * rh) * S + d };
  }

  function runway() { return Math.max(1, film.offsetHeight - pin.offsetHeight); }
  function filmProgress() { return clamp((window.scrollY - film.offsetTop) / runway()); }

  // the reference's pull-down then spring back, played on a switch click; the click also moves the
  // playhead (scroll position) to the matching end of the light-up, so scroll and switch never disagree
  function toggleTheme(toWarm) {
    if (toWarm === state.warm || state.animating) return;
    state.animating = true;
    state.override = toWarm ? 1 : 0;
    setOp(backWarm, toWarm ? '1' : '0');                    // blurred target behind
    stripWarm.forEach(function (s) { setOp(s, toWarm ? '1' : '0'); });
    front.classList.add('pull-down');
    setTimeout(function () {
      var target = film.offsetTop + (toWarm ? P_WARM : P_COLD) * runway();
      window.scrollTo({ top: Math.round(target), left: 0, behavior: 'instant' });
      state.override = null;
      drawFrame(toWarm ? P_WARM : P_COLD);
      setTimeout(function () { front.classList.remove('pull-down'); state.animating = false; }, 30);
    }, 300);
  }
  toggleBtns.forEach(function (b, i) {
    b.addEventListener('click', function () { toggleTheme(b.getAttribute('data-state') === 'warm'); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); var o = toggleBtns[1 - i]; o.focus(); o.click(); }
    });
  });

  /* ---------------- where the heat goes ---------------- */
  var heatFilm = $('#heatFilm'), heatPin = $('.heat-pin', heatFilm);
  var hot = $('#pipeHot'), hotLen = 1;
  var tints = { living: $('#tLiving'), bed: $('#tBed'), dining: $('#tDining'), base: $('#tBase'), heater: $('#tHeater') };
  var flame = $('#flame'), wisp = $('#wisp');
  var stopEls = $$('#cutSvg .stop'), stopItems = $$('#stops .stopx');
  // where each radiator sits along the loop (fraction of length), measured once
  var RAD = { living: 0.2, bed: 0.4, dining: 0.66 };
  var heat = { p: -1, stop: -1 };
  function measureHeat() {
    try {
      hotLen = hot.getTotalLength();
      hot.style.strokeDasharray = hotLen + ' ' + hotLen;
      var base = $('#pipeBase');
      function frac(x, y) {
        var best = 0, bd = 1e9;
        for (var s = 0; s <= 400; s++) {
          var pt = base.getPointAtLength(hotLen * s / 400), d = (pt.x - x) * (pt.x - x) + (pt.y - y) * (pt.y - y);
          if (d < bd) { bd = d; best = s / 400; }
        }
        return best;
      }
      RAD = { living: frac(314, 466), bed: frac(456, 312), dining: frac(714, 466) };
    } catch (e) { /* keep defaults */ }
  }
  var FLOW_A = 0.1, FLOW_B = 0.84;
  var STOPS = [0, 0.22, 0.47, 0.72];
  function drawHeat(p) {
    var t = clamp((p - FLOW_A) / (FLOW_B - FLOW_A));
    hot.style.strokeDashoffset = (hotLen * (1 - t)).toFixed(1);
    setOp(flame, (0.12 + 0.88 * smooth(0.0, 0.08, p)).toFixed(3));
    setOp(tints.base, (0.6 * smooth(0.02, 0.14, p)).toFixed(3));
    setOp(tints.living, smooth(RAD.living - 0.02, RAD.living + 0.12, t).toFixed(3));
    setOp(tints.bed, smooth(RAD.bed - 0.02, RAD.bed + 0.12, t).toFixed(3));
    setOp(tints.dining, smooth(RAD.dining - 0.02, RAD.dining + 0.12, t).toFixed(3));
    setOp(tints.heater, (0.35 * smooth(0.74, 0.82, p)).toFixed(3));
    setOp(wisp, (0.6 * smooth(0.86, 0.95, p)).toFixed(3));
    var s = 0;
    for (var i = 0; i < STOPS.length; i++) if (p >= STOPS[i]) s = i;
    if (s !== heat.stop) {
      heat.stop = s;
      stopEls.forEach(function (el, j) { el.classList.toggle('on', j === s); });
      stopItems.forEach(function (el, j) { el.classList.toggle('on', j === s); el.setAttribute('aria-current', j === s ? 'step' : 'false'); });
    }
    heat.p = p;
  }
  function heatProgress() {
    var r = heatFilm.offsetHeight - heatPin.offsetHeight;
    return clamp((window.scrollY - (heatFilm.getBoundingClientRect().top + window.scrollY)) / Math.max(1, r));
  }

  /* ---------------- seasons: the same segmented control, four states ---------------- */
  var seasonToggle = $('#seasonToggle'), list = $('#svcList');
  var sBtns = $$('.toggle-btn', seasonToggle), sPill = $('.toggle-indicator', seasonToggle);
  var current = S.season || 'winter';
  function placePill() {
    var b = sBtns.filter(function (x) { return x.getAttribute('data-season-btn') === current; })[0];
    sPill.style.width = b.offsetWidth + 'px';
    sPill.style.transform = 'translateX(' + (b.offsetLeft - 1) + 'px)';
  }
  function orderList(season, animate) {
    var focus = (S.all && S.all[season] && S.all[season].focus) || ['boiler-furnace', 'emergency', 'water-heater', 'pipes', 'drains', 'plumbing', 'hvac'];
    var items = $$('li', list);
    var before = {};
    if (animate) items.forEach(function (li) { before[li.getAttribute('data-svc')] = li.getBoundingClientRect().top; });
    items.sort(function (a, b) { return focus.indexOf(a.getAttribute('data-svc')) - focus.indexOf(b.getAttribute('data-svc')); });
    items.forEach(function (li, i) {
      list.appendChild(li);
      $('.svc-n', li).textContent = ('0' + (i + 1));
      li.classList.toggle('first', i < 3); li.classList.toggle('later', i >= 3);
    });
    if (!animate) return;
    items.forEach(function (li) {
      var dy = before[li.getAttribute('data-svc')] - li.getBoundingClientRect().top;
      if (!dy) return;
      li.style.transition = 'none';
      li.style.transform = 'translateY(' + dy + 'px)';
    });
    list.offsetHeight; // commit the inverted positions
    items.forEach(function (li) {
      li.style.transition = 'transform 0.5s var(--return-easing), opacity 0.4s ease';
      li.style.transform = '';
    });
  }
  function setSeason(s, animate) {
    current = s;
    sBtns.forEach(function (b) {
      var on = b.getAttribute('data-season-btn') === s;
      b.classList.toggle('active', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    placePill();
    orderList(s, animate);
  }
  sBtns.forEach(function (b, i) {
    b.addEventListener('click', function () { if (b.getAttribute('data-season-btn') !== current) setSeason(b.getAttribute('data-season-btn'), true); });
    b.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault(); var o = sBtns[(i + d + sBtns.length) % sBtns.length]; o.focus(); o.click();
    });
  });

  /* ---------------- frame loop: runs only when the page scrolls or resizes ---------------- */
  var queued = false, probe = $('#probe'), draws = 0, slow = 0, worst = 0;
  function update() {
    queued = false;
    var t0 = performance.now();
    var p = filmProgress();
    if (p !== state.p) drawFrame(p);
    var hp = heatProgress();
    if (hp !== heat.p) drawHeat(hp);
    // one Call + Book pair: header pair steps aside while the hero pair is on screen
    var hide = false;
    {
      var r = heroCtas.getBoundingClientRect();
      hide = r.bottom > nav.offsetHeight && r.top < window.innerHeight;
    }
    if (hide !== navCtas._h) { navCtas._h = hide; navCtas.classList.toggle('handoff', hide); }
    var solid = window.scrollY > film.offsetTop + film.offsetHeight - nav.offsetHeight;
    if (solid !== nav._s) { nav._s = solid; nav.classList.toggle('solid', solid); }
    var dt = performance.now() - t0; draws++; if (dt > 16) slow++; if (dt > worst) worst = dt;
    if (probeOn) probe.textContent = 'film p ' + p.toFixed(3) + '  light ' + state.f.toFixed(2) + '  ' + (state.warm ? 'warm' : 'cold') +
      '\nheat p ' + hp.toFixed(3) + '  stop ' + (heat.stop + 1) + '\nreduce ' + reduce + '  frames ' + (FRAMES.count ? frames.filter(Boolean).length + '/' + FRAMES.count : 'stills') +
      '\ndraws ' + draws + '  slow ' + slow + '  worst ' + worst.toFixed(1) + 'ms';
  }
  function req() { if (!queued) { queued = true; requestAnimationFrame(update); } }

  try {
    root.classList.add('live');
    measureHeat();
    frameHero();
    setSeason(current, false);
    loadFrames();
    state.p = -1;
    update();
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', function () { frameHero(); sizeCanvas(); placePill(); state.p = -1; heat.p = -1; req(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { placePill(); frameHero(); });
    if (probeOn) probe.hidden = false;
    window.__rose = { frame: function () { return pin._frame; }, drawFrame: drawFrame, FRAMES: FRAMES, state: state, heat: heat, runway: runway, film: film, heatFilm: heatFilm, setSeason: setSeason, toggleTheme: toggleTheme };
  } catch (e) {
    root.classList.remove('live', 't-cold');
    if (window.console) console.warn('film init failed, showing the still', e);
  }
})();
