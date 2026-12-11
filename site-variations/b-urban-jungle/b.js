/* Rose Plumbing & Heating — demo B "Walk in from the cold" (Urban Jungle / motion-004 port).
 * Scroll is the camera dolly: a sticky stage draws a canvas camera move from the snowy front door
 * into the warm room; the display headline melts away letter by letter; a warm glass panel rises
 * over the last frame. Plain JS, no libraries.
 *
 * Film hook: drawFrame(progress) + FRAMES. While FRAMES.count is 0 the stage uses the two stills
 * (door-night -> room-warm) with a camera move. When the 8 s film exists, set count and the paths
 * (desktop 16:9 frames + phone 9:16 window frames, same numbering) and drawFrame plays the frames.
 */
(function () {
  'use strict';

  var FRAMES = { count: 0, path: 'film/fb-d-%03d.webp', pathM: 'film/fb-m-%03d.webp' };
  var SHARED = '../shared/media/';
  var RM = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var FINE = window.matchMedia ? matchMedia('(hover: hover) and (pointer: fine)') : { matches: false };

  function clamp(v, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function inOut2(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }        // power2.inOut
  function inOut3(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }    // power3.inOut
  function out3(t) { return 1 - Math.pow(1 - t, 3); }                                       // power3.out
  function win(p, a, b) { return clamp((p - a) / (b - a)); }
  function esc(c) { return c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c; }

  /* ---------------- season copy (Bobby principle 04) ---------------- */
  var SEASON = (window.ROSE_SEASON && window.ROSE_SEASON.season) || 'winter';
  var MELT = { winter: ['No heat', 'tonight?'], spring: ['Wet', 'basement?'], summer: ['No hot', 'water?'], fall: ['Cold', 'nights?'] };
  var WARM = { winter: ['Warm,', '<em>again</em>.'], spring: ['Dry,', '<em>again</em>.'], summer: ['Running', '<em>right</em>.'], fall: ['Ready for', '<em>winter</em>.'] };
  var SEASON_LINE = {
    winter: 'This page leads with winter heating because it is December.',
    spring: 'This page leads with drains and sump pumps because it is spring.',
    summer: 'This page leads with water heaters and drains because it is summer.',
    fall: 'This page leads with heating checks because it is fall.'
  };
  if (SEASON === 'winter') {
    var mon = new Date().getMonth();
    SEASON_LINE.winter = 'This page leads with winter heating because it is ' + (mon === 0 ? 'January' : mon === 1 ? 'February' : 'December') + '.';
  }

  var film = document.querySelector('.film');
  var pin = film.querySelector('.pin');
  var canvas = film.querySelector('.film-canvas');
  var cam = film.querySelector('.cam');
  var grade = film.querySelector('.grade');
  var ctx = canvas.getContext('2d');
  var nav = document.querySelector('.pill-nav');
  var navWrap = document.querySelector('.pill-nav-container');

  /* ---------------- melting headline: split into chars ---------------- */
  var meltLines = film.querySelector('.melt-lines');
  var lines = MELT[SEASON] || MELT.winter;
  meltLines.innerHTML = lines.map(function (l) {
    return '<span class="ln">' + l.split(' ').map(function (w) {
      return '<span class="w">' + w.split('').map(function (c) { return '<span class="char">' + esc(c) + '</span>'; }).join('') + '</span>';
    }).join(' ') + '</span>';
  }).join('');
  var chars = Array.prototype.slice.call(meltLines.querySelectorAll('.char'));
  var charE = chars.map(function () { return -1; });

  var w2 = WARM[SEASON] || WARM.winter;
  document.getElementById('ph1').innerHTML = w2[0];
  document.getElementById('ph2').innerHTML = w2[1];
  var sl = document.querySelector('.season-line');
  if (sl) sl.textContent = SEASON_LINE[SEASON] || SEASON_LINE.winter;

  /* ---------------- panel units (staged lettering windows, in film progress) ---------------- */
  var UNIT_WIN = [[.80, .84], [.82, .86], [.85, .89], [.88, .92], [.90, .94], [.92, .955], [.94, .97]];
  var units = Array.prototype.slice.call(film.querySelectorAll('.u')).map(function (el) {
    var i = +el.getAttribute('data-u');
    return { el: el, w: UNIT_WIN[i], last: -1, links: el.querySelectorAll('a') };
  });
  var panelLift = film.querySelector('.panel-lift');
  var panel = film.querySelector('.panel');
  var bake = film.querySelector('.fend');
  var ctaRow = film.querySelector('.ctas');

  /* ---------------- stills, hi-res swap, frame sequence ---------------- */
  var portrait = innerHeight > innerWidth;
  var IM = { door: null, room: null };
  var seq = [];
  var loadToken = 0;

  function loadImg(src, fallback) {
    return new Promise(function (res, rej) {
      var i = new Image();
      i.decoding = 'async';
      i.onload = function () { (i.decode ? i.decode() : Promise.resolve()).then(function () { res(i); }, function () { res(i); }); };
      i.onerror = function () { if (fallback) loadImg(fallback).then(res, rej); else rej(new Error('load ' + src)); };
      i.src = src;
    });
  }
  function stillSrc(name, big) {
    if (portrait) return [SHARED + name + '-m.webp', SHARED + name + '-m.jpg'];
    return big ? [SHARED + name + '-2560.webp', null] : [SHARED + name + '-1600.webp', SHARED + name + '-1600.jpg'];
  }
  function loadStills() {
    var tok = ++loadToken;
    var d = stillSrc('door-night'), r = stillSrc('room-warm');
    loadImg(d[0], d[1]).then(function (im) {
      if (tok !== loadToken) return;
      IM.door = im; dirty = true; kick();
      return loadImg(r[0], r[1]);
    }).then(function (im) {
      if (tok !== loadToken || !im) return;
      IM.room = im; dirty = true; kick();
      // Hi-res only where the canvas can show it (wide or HiDPI landscape screens).
      if (!portrait && canvas.width > 1700) {
        var d2 = stillSrc('door-night', true), r2 = stillSrc('room-warm', true);
        loadImg(d2[0]).then(function (a) { if (tok === loadToken) { IM.door = a; dirty = true; kick(); } }, function () {});
        loadImg(r2[0]).then(function (b) { if (tok === loadToken) { IM.room = b; dirty = true; kick(); } }, function () {});
      }
    }).catch(function () { /* the <picture> still stays visible */ });
  }
  function frameUrl(i) {
    var n = String(i); while (n.length < 3) n = '0' + n;
    return (portrait ? FRAMES.pathM : FRAMES.path).replace('%03d', n);
  }
  function loadSequence() {
    // coarse to fine: first + last, then every 8th, 4th, 2nd, then the rest; 6 at a time
    var N = FRAMES.count, order = [0, N - 1], seen = {}, i, s;
    seen[0] = seen[N - 1] = 1;
    [8, 4, 2, 1].forEach(function (step) { for (i = 0; i < N; i += step) if (!seen[i]) { seen[i] = 1; order.push(i); } });
    seq = new Array(N);
    var k = 0;
    function next() {
      if (k >= order.length) return;
      var idx = order[k++];
      loadImg(frameUrl(idx)).then(function (im) { seq[idx] = im; dirty = true; kick(); }, function () {}).then(next);
    }
    for (s = 0; s < 6; s++) next();
  }

  /* ---------------- canvas ---------------- */
  var dirty = true, drawn = false, draws = 0;
  function sizeCanvas() {
    var r = pin.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 3);
    var w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    var k = Math.min(1, 2560 / Math.max(w, h));
    w = Math.round(w * k); h = Math.round(h * k);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; dirty = true; }
  }
  // Draw an image cover-fitted, zoomed by s, with image point (cx, cy) placed at the screen centre
  // (clamped so the frame never shows an edge).
  function drawCam(img, s, cx, cy, alpha) {
    var W = canvas.width, H = canvas.height, iw = img.naturalWidth, ih = img.naturalHeight;
    var k = Math.max(W / iw, H / ih) * s, dw = iw * k, dh = ih * k;
    var x = clamp(W / 2 - cx * dw, W - dw, 0), y = clamp(H / 2 - cy * dh, H - dh, 0);
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, x, y, dw, dh);
    ctx.globalAlpha = 1;
    return { x: x, y: y, w: dw, h: dh };
  }
  function nearestFrame(i) {
    for (var d = 0; d < seq.length; d++) {
      if (seq[i - d]) return seq[i - d];
      if (seq[i + d]) return seq[i + d];
    }
    return null;
  }

  /* drawFrame(progress): the one function the film will replace. progress 0..1 over the hero runway. */
  function drawFrame(p) {
    var W = canvas.width, H = canvas.height;
    if (FRAMES.count > 0 && seq.length) {
      var f = nearestFrame(Math.round(clamp(p) * (FRAMES.count - 1)));
      if (!f) return false;
      drawCam(f, 1, .5, .5, 1);
      return true;
    }
    if (!IM.door) return false;
    ctx.globalCompositeOperation = 'source-over';
    var mob = portrait;
    // 1. walk up to the door: scale 1 -> 2.2 (phones 1.6, the 9:16 window already starts closer), centred on the door, with a slight rise
    var tz = inOut3(win(p, 0, .58));
    var s = 1 + (mob ? .6 : 1.2) * tz;
    var doorY = mob ? .425 : .43;
    var cy = lerp(.52, doorY, tz);
    var roomA = IM.room ? win(p, .54, .62) : 0;
    if (roomA < 1) {
      var g = drawCam(IM.door, s, .5, cy, 1);
      // 2. the door glow brightens: warm light swells in the two sidelights and the brass lamp
      var glow = win(p, .16, .58);
      if (glow > 0) {
        var spots = mob ? [[.245, .41, .16], [.755, .41, .16], [.0, .31, .12]] : [[.418, .37, .2], [.582, .37, .2], [.333, .27, .14]];
        ctx.globalCompositeOperation = 'screen';
        for (var si = 0; si < spots.length; si++) {
          var gx = g.x + spots[si][0] * g.w, gy = g.y + spots[si][1] * g.h, gr = g.h * spots[si][2];
          var grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
          grad.addColorStop(0, 'rgba(255,190,110,' + (.7 * glow).toFixed(3) + ')');
          grad.addColorStop(.45, 'rgba(255,150,70,' + (.28 * glow).toFixed(3) + ')');
          grad.addColorStop(1, 'rgba(255,140,60,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
        }
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    // 3. at the threshold: a warm wash, and the room crossfades in, settling with a gentle push
    if (roomA > 0) {
      var settle = out3(win(p, .54, .76));
      var sR = lerp(1.22, 1.03, settle) + .05 * win(p, .76, 1);
      drawCam(IM.room, sR, mob ? .46 : .45, mob ? .55 : .52, roomA);
    }
    var wash = win(p, .48, .58) * (1 - win(p, .58, .68));
    if (wash > 0) {
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = 'rgba(255,176,96,' + (.42 * wash).toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
    }
    return true;
  }

  /* ---------------- thermostat ---------------- */
  var visit = document.querySelector('.visit');
  var vpin = visit.querySelector('.visit-pin');
  var ringRot = visit.querySelector('.ring-rot');
  var needle = visit.querySelector('.needle');
  var tglow = visit.querySelector('.tstat-glow');
  var roSet = visit.querySelector('.ro-set'), roRoom = visit.querySelector('.ro-room');
  var steps = Array.prototype.slice.call(visit.querySelectorAll('.step'));
  var notches = Array.prototype.slice.call(visit.querySelectorAll('.notch'));
  var STEP_T = [55, 58, 61, 65, 68];
  var lastQ = -1, lastStep = -1, lastSet = -1, lastRoom = -1;
  function angle(T) { return -135 + (T - 50) * 6.75; }
  function setpoint(q) {
    var T = STEP_T[0];
    for (var i = 1; i < 5; i++) {
      var t = inOut2(win(q, i * .2 - .08, i * .2 + .02));
      T += (STEP_T[i] - STEP_T[i - 1]) * t;
    }
    return T;
  }
  function updateVisit() {
    var r = visit.getBoundingClientRect();
    if (r.bottom < -50 || r.top > innerHeight + 50) return;
    var run = visit.offsetHeight - vpin.offsetHeight;
    var q = run > 0 ? clamp(-r.top / run) : 0;
    if (q === lastQ) return;
    lastQ = q;
    var T = setpoint(q);
    var R = 52 + 16 * Math.pow(clamp(q / .95), 1.2);
    ringRot.style.transform = 'rotate(' + angle(T).toFixed(2) + 'deg)';
    needle.style.transform = 'rotate(' + angle(R).toFixed(2) + 'deg)';
    tglow.style.opacity = ((R - 52) / 16).toFixed(3);
    var st = 0;
    for (var i = 1; i < 5; i++) if (T >= (STEP_T[i - 1] + STEP_T[i]) / 2) st = i;
    if (st !== lastStep) {
      lastStep = st;
      steps.forEach(function (el, j) { el.classList.toggle('on', j === st); el.setAttribute('aria-current', j === st ? 'step' : 'false'); });
      notches.forEach(function (n, j) { n.classList.toggle('on', j <= st); });
    }
    var Ti = Math.round(T), Ri = Math.round(R);
    if (Ti !== lastSet) { lastSet = Ti; roSet.textContent = Ti; }
    if (Ri !== lastRoom) { lastRoom = Ri; roRoom.textContent = Ri; }
  }

  /* ---------------- main loop: runs only while something changes ---------------- */
  var run = 1, pinH = 1, panelOff = 0, filmTop = 0;
  var sy = 0;             // smoothed scroll offset inside the film (reference scrub: 1.5)
  var lastP = -1, lastT = 0, raf = 0;
  var par = { x: 0, y: 0, tx: 0, ty: 0 };
  var lastRise = -1, lastBake = -1, lastGrade = -1, lastIntro = -1;
  var intro = document.getElementById('intro');
  var handoff = false;

  function measure() {
    sizeCanvas();
    pinH = pin.offsetHeight;
    run = Math.max(1, film.offsetHeight - pinH);
    panelOff = (pinH + panelLift.offsetHeight) / 2 + 24;
    filmTop = film.getBoundingClientRect().top + window.pageYOffset;
    lastP = -1; lastQ = -1; lastRise = -1;
    units.forEach(function (u) { u.last = -1; });
    charE = charE.map(function () { return -1; });
  }

  function tick(now) {
    raf = 0;
    var dt = lastT ? Math.min(.1, (now - lastT) / 1000) : .016;
    lastT = now;
    var y = clamp(window.pageYOffset - filmTop, 0, run);
    var p = y / run;
    var busy = false;

    // smoothed playhead for the melt and the panel (camera itself is direct)
    if (RM.matches) sy = y;
    else {
      var k = 1 - Math.exp(-dt / .3);
      sy += (y - sy) * k;
      if (Math.abs(y - sy) < 1.5) sy = y; else busy = true;
    }
    var sp = sy / run;
    var inView = window.pageYOffset - filmTop < run + pinH;

    if (inView) {
      // camera
      // frozen blurred backdrop (baked) fades in as the words rise
      var bk = Math.round(win(sp, .66, .82) * 100) / 100;
      if (bk !== lastBake) { if (lastBake >= 1 && bk < 1) dirty = true; lastBake = bk; bake.style.opacity = bk; }
      // once the frozen blurred backdrop fully covers the stage the canvas is hidden: skip drawing it
      if ((p !== lastP || dirty) && lastBake < 1) {
        if (drawFrame(p)) {
          draws++;
          if (!drawn) { drawn = true; film.classList.add('drawn'); }
        }
        lastP = p; dirty = false;
      }
      // melt: 0 -> 1000 px of scroll, each char scaleY 1.2 / scaleX .9 / drop 250% / fade, stagger .05
      var m = clamp(sy / 1000), n = chars.length, T = 1 + .05 * (n - 1);
      for (var i = 0; i < n; i++) {
        var e = inOut2(clamp(m * T - i * .05));
        e = Math.round(e * 1000) / 1000;
        if (e !== charE[i]) {
          charE[i] = e;
          var c = chars[i].style;
          c.opacity = (1 - e).toFixed(3);
          c.transform = e ? 'translateY(' + (250 * e).toFixed(1) + '%) scale(' + (1 - .1 * e).toFixed(3) + ',' + (1 + .2 * e).toFixed(3) + ')' : '';
          c.visibility = e >= 1 ? 'hidden' : '';
        }
      }
      // first-screen info (HVAC rule 1): trade + town + hours + rating at scroll 0, fading as the headline melts
      var io = Math.round((1 - clamp(m * 2.4)) * 100) / 100;
      if (io !== lastIntro) { lastIntro = io; intro.style.opacity = io; intro.style.transform = io < 1 ? 'translateY(' + ((1 - io) * -14).toFixed(1) + 'px)' : ''; intro.style.visibility = io <= 0 ? 'hidden' : ''; }
      var gr = Math.round((1 - clamp(m * 1.15)) * 100) / 100;
      if (gr !== lastGrade) { lastGrade = gr; grade.style.opacity = gr; }
      // panel rise (reference: y 100% -> 0, scrub 1.5) and the baked frost fading in
      var rise = Math.round(win(sp, .70, .86) * 1000) / 1000;
      if (rise !== lastRise) {
        lastRise = rise;
        panelLift.style.transform = 'translateY(' + ((1 - rise) * panelOff).toFixed(1) + 'px)';
        panelLift.style.visibility = rise <= 0 ? 'hidden' : '';
      }
      // staged lettering inside the panel
      units.forEach(function (u) {
        var t = Math.round(out3(win(sp, u.w[0], u.w[1])) * 1000) / 1000;
        if (t === u.last) return;
        u.last = t;
        u.el.style.opacity = t;
        u.el.style.transform = t < 1 ? 'translateY(' + ((1 - t) * 18).toFixed(1) + 'px)' : '';
        u.el.style.visibility = t <= 0 ? 'hidden' : '';
        for (var j = 0; j < u.links.length; j++) {
          u.links[j].style.pointerEvents = t < .99 ? 'none' : '';
          if (t < .99) u.links[j].setAttribute('tabindex', '-1'); else u.links[j].removeAttribute('tabindex');
        }
      });
    }

    // header Call/Book step aside while the panel's pair is on screen
    var ctaT = units.length ? units[5].last : 0;
    var showPanelPair = false;
    if (inView && ctaT > .5) {
      var cr = ctaRow.getBoundingClientRect();
      showPanelPair = cr.bottom > 72 && cr.top < innerHeight;
    }
    if (showPanelPair !== handoff) { handoff = showPanelPair; nav.classList.toggle('handoff', handoff); }

    updateVisit();

    // mouse parallax on the film (reference: wrapper x/y = offset * -30, 1.5 s) and a 2D drift on the card
    if (FINE.matches && !RM.matches && inView) {
      var kk = 1 - Math.exp(-dt / .45);
      par.x += (par.tx - par.x) * kk; par.y += (par.ty - par.y) * kk;
      if (Math.abs(par.tx - par.x) > .05 || Math.abs(par.ty - par.y) > .05) busy = true;
      else { par.x = par.tx; par.y = par.ty; }
      cam.style.transform = 'translate(' + (-30 * par.x).toFixed(2) + 'px,' + (-30 * par.y).toFixed(2) + 'px) scale(1.05)';
      panel.style.transform = 'translate(' + (20 * par.x).toFixed(2) + 'px,' + (20 * par.y).toFixed(2) + 'px)';
    }

    if (busy) kick(); else lastT = 0;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }

  /* ---------------- nav: pill hover geometry (reference circle maths), menu, smooth scroll ---------------- */
  var pills = Array.prototype.slice.call(document.querySelectorAll('.pill'));
  function layoutPills() {
    pills.forEach(function (p) {
      var c = p.querySelector('.hover-circle');
      if (!c) return;
      var w = p.offsetWidth, h = p.offsetHeight;
      if (!w || !h) return;
      var R = (w * w / 4 + h * h) / (2 * h), D = Math.ceil(2 * R) + 2;
      var delta = Math.ceil(R - Math.sqrt(Math.max(0, R * R - w * w / 4))) + 1;
      c.style.width = c.style.height = D + 'px';
      c.style.bottom = -delta + 'px';
      c.style.transformOrigin = '50% ' + (D - delta) + 'px';
    });
  }

  var menuBtn = document.querySelector('.mobile-menu-button');
  function setMenu(open) {
    navWrap.classList.toggle('open', open);
    if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(!navWrap.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', function (e) { if (!navWrap.contains(e.target)) setMenu(false); });

  var scrollAnim = 0;
  function cancelScroll() { if (scrollAnim) { cancelAnimationFrame(scrollAnim); scrollAnim = 0; } }
  function scrollToY(y, dur) {
    cancelScroll();
    if (RM.matches) { window.scrollTo(0, y); return; }
    var y0 = window.pageYOffset, t0 = 0;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / (dur * 1000));
      window.scrollTo(0, y0 + (y - y0) * inOut3(k));
      scrollAnim = k < 1 ? requestAnimationFrame(step) : 0;
    }
    scrollAnim = requestAnimationFrame(step);
  }
  ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, cancelScroll, { passive: true }); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-scroll]'), function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      var target = id === '#top' ? 0 : (document.querySelector(id) ? document.querySelector(id).getBoundingClientRect().top + window.pageYOffset : null);
      if (target === null) return;
      e.preventDefault();
      setMenu(false);
      scrollToY(target, id === '#top' ? 3 : 1.6);   // reference: HOME = 3 s power3.inOut
      if (history.replaceState) history.replaceState(null, '', id === '#top' ? location.pathname + location.search : id);
    });
  });

  /* ---------------- start ---------------- */
  try {
    film.classList.add('live');
    visit.classList.add('live');
    measure();
    if (FRAMES.count > 0) loadSequence(); else loadStills();
    window.addEventListener('scroll', kick, { passive: true });
    var rT = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rT);
      rT = setTimeout(function () {
        var nowPortrait = innerHeight > innerWidth;
        measure();
        layoutPills();
        if (nowPortrait !== portrait) { portrait = nowPortrait; if (FRAMES.count > 0) loadSequence(); else loadStills(); }
        dirty = true; kick();
      }, 120);
    });
    window.addEventListener('mousemove', function (e) {
      if (!FINE.matches || RM.matches) return;
      par.tx = (e.clientX - innerWidth / 2) / (innerWidth / 2);
      par.ty = (e.clientY - innerHeight / 2) / (innerHeight / 2);
      kick();
    }, { passive: true });
    window.addEventListener('pageshow', function () { measure(); dirty = true; kick(); });
    layoutPills();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layoutPills(); measure(); kick(); });
    kick();
    film._probe = function () { return { p: lastP, sy: sy, draws: draws, drawn: drawn, portrait: portrait, room: !!IM.room, hd: !!(IM.door && IM.door.naturalWidth > 2000), handoff: handoff, rm: RM.matches }; };
  } catch (err) {
    film.classList.remove('live');
    visit.classList.remove('live');
    if (window.console) console.warn('film init failed', err);
  }
})();
