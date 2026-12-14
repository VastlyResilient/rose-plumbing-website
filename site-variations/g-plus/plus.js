/* G+ scroll choreography. One rAF per scroll event at most; nothing runs at rest. */
(function () {
  var root = document.documentElement, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hero = document.getElementById('top'), stage = document.getElementById('stage');
  var b1 = hero.querySelector('.beat--1'), b2 = hero.querySelector('.beat--2'), b3 = hero.querySelector('.beat--3');
  var shade = hero.querySelector('.film__shade'), glow = hero.querySelector('.film__glow'), bar = hero.querySelector('.film__bar i');
  var ticks = [].slice.call(hero.querySelectorAll('.film__ticks b'));
  var thermo = document.getElementById('thermo'), tn = document.getElementById('thermo-n');
  var papers = [document.body].concat([].slice.call(document.querySelectorAll('.lb__paper,.lb__facts')));
  var COLD = [228, 234, 238], WARM = [243, 232, 216];
  var TRAVEL = RM ? 8 : 28;
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ramp(p, a, b) { return cl((p - a) / (b - a)); }
  function win(p, a, b, c, d) { return Math.min(ramp(p, a, b), 1 - ramp(p, c, d)); }
  var raf = 0, lastT = -1, lastBg = '';
  function apply() {
    raf = 0;
    var span = hero.offsetHeight - stage.offsetHeight, r = hero.getBoundingClientRect();
    var p = span > 0 ? cl(-r.top / span) : 0;
    root.classList.toggle('film-past', p > 0.14);
    root.classList.toggle('film-moved', p > 0.02);
    var o1 = 1 - ramp(p, 0.07, 0.15);
    b1.style.opacity = o1.toFixed(3); b1.style.transform = 'translate3d(0,' + (-ramp(p, 0.04, 0.15) * TRAVEL * 2).toFixed(1) + 'px,0)';
    b1.style.pointerEvents = o1 < 0.5 ? 'none' : '';
    var o2 = win(p, 0.24, 0.32, 0.5, 0.57);
    b2.style.opacity = o2.toFixed(3); b2.style.transform = 'translate3d(0,calc(-50% + ' + ((1 - ramp(p, 0.24, 0.34)) * TRAVEL - ramp(p, 0.5, 0.57) * TRAVEL).toFixed(1) + 'px),0)';
    var o3 = ramp(p, 0.68, 0.78);
    b3.style.opacity = o3.toFixed(3); b3.style.transform = 'translate3d(0,' + ((1 - o3) * TRAVEL).toFixed(1) + 'px,0)';
    shade.style.opacity = (Math.max(win(p, 0.16, 0.26, 0.55, 0.62), ramp(p, 0.64, 0.74)) * 0.9).toFixed(3);
    glow.style.opacity = ramp(p, 0.8, 0.98).toFixed(3);
    bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    var ti = p < 0.2 ? 0 : p < 0.72 ? 1 : 2;
    ticks.forEach(function (t, i) { t.classList.toggle('on', i === ti); });

    // the house warms as you read: whole-document progress
    var dh = root.scrollHeight - innerHeight, w = dh > 0 ? cl(scrollY / dh) : 0;
    var c = COLD.map(function (v, i) { return Math.round(v + (WARM[i] - v) * w); }), bg = 'rgb(' + c.join(',') + ')';
    if (bg !== lastBg) { lastBg = bg; papers.forEach(function (el) { el.style.backgroundColor = bg; }); }
    var t = Math.round(52 + 18 * w);
    if (t !== lastT) {
      lastT = t; tn.textContent = t;
      thermo.style.setProperty('--thermo-a', (8 + 67 * w).toFixed(1));
      var cold = [91, 143, 176], hot = [200, 20, 20];
      thermo.style.setProperty('--thermo-c', 'rgb(' + cold.map(function (v, i) { return Math.round(v + (hot[i] - v) * w); }).join(',') + ')');
    }
  }
  function req() { if (!raf) raf = requestAnimationFrame(apply); }
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  req();

  // numbers count up once when the figures arrive (2004 stays a year)
  var nums = [].slice.call(document.querySelectorAll('.fig__row .num > span'));
  var fig = document.getElementById('figures');
  if (fig && 'IntersectionObserver' in window) {
    var targets = nums.map(function (s) { var m = s.textContent.match(/^(\d+)(\D*)$/); return m && m[1] !== '2004' ? { el: s, n: +m[1], suf: m[2] } : null; }).filter(Boolean);
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect();
      var t0 = performance.now(), D = RM ? 500 : 1300;
      (function step(now) {
        var k = cl((now - t0) / D), e = 1 - Math.pow(1 - k, 3);
        targets.forEach(function (x) { x.el.textContent = Math.round(x.n * e) + x.suf; });
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }, { threshold: 0.35 });
    io.observe(fig);
  }
})();

/* the house goes from winter day to night as it comes on screen: 0 when the photo's top reaches 85% of the
   viewport, fully night once its top is at 25%. Scroll-driven only. */
(function () {
  var pain = document.getElementById('pain'), plate = document.getElementById('painplate'); if (!pain || !plate) return;
  var raf = 0, last = -1, on = false;
  function apply() {
    raf = 0;
    var r = plate.getBoundingClientRect(), vh = innerHeight;
    var k = Math.max(0, Math.min(1, (vh * 0.98 - r.top) / (vh * 0.45))); // starts as the photo enters, full night by mid-screen
    k = Math.round(k * 100) / 100;
    if (k !== last) { last = k; pain.style.setProperty('--night', k); }
  }
  function req() { if (on && !raf) raf = requestAnimationFrame(apply); }
  new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on) req(); }, { rootMargin: '40% 0px' }).observe(pain);
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req);
})();

/* Dec 14 (Bobby): each scroll through the opening film glides and stops at a scene: Cellar doors, Basement, Boiler.
   Inside the film, one gesture (wheel turn, trackpad swipe, phone flick, arrow/space/page key) = one eased glide
   to the next scene in that direction; one more step hands over to the first section. Below the film the page
   scrolls natively. Menu links, the scrollbar and find-in-page are untouched. Nothing runs at rest. */
(function () {
  var root = document.documentElement, hero = document.getElementById('top'), stage = document.getElementById('stage');
  if (!hero || !stage) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STOPS = [0, 0.41, 1], S = [], anim = 0, lastWheel = 0, gestureUsed = false;
  function place() {
    var span = hero.offsetHeight - stage.offsetHeight, top = hero.getBoundingClientRect().top + scrollY;
    var pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    // hand-over stop: the first section after the film, sitting just under the header
    var nx = hero.nextElementSibling; while (nx && nx.classList.contains('stripe')) nx = nx.nextElementSibling;
    var hdr = document.getElementById('hdr'), hh = hdr ? hdr.offsetHeight : pad;
    var exit = nx ? nx.getBoundingClientRect().top + scrollY - hh : top + hero.offsetHeight - pad;
    S = [0, top + STOPS[1] * span, top + span, exit].map(Math.round);
  }
  function inFilm(y, dir) { var ex = S[3]; return y < ex - 2 || (dir < 0 && y <= ex + 2); }
  function target(y, dir) {
    if (dir > 0) { for (var i = 0; i < S.length; i++) if (S[i] > y + 4) return S[i]; return null; }
    for (var j = S.length - 1; j >= 0; j--) if (S[j] < y - 4) return S[j]; return null;
  }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function glide(to) {
    var from = scrollY, d = to - from; if (!d) return;
    var dur = RM ? 260 : Math.min(1250, 760 + Math.abs(d) * 0.12), t0 = performance.now();
    anim = 1;
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur);
      scrollTo(0, from + d * ease(k));
      if (k < 1) requestAnimationFrame(step); else anim = 0;
    })(t0);
  }
  function go(dir) { var y = scrollY; if (!inFilm(y, dir)) return false; var to = target(y, dir); if (to === null) return false; glide(to); return true; }

  addEventListener('wheel', function (e) {
    if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX) || inChat(e)) return;
    var dir = e.deltaY > 0 ? 1 : e.deltaY < 0 ? -1 : 0, now = performance.now(), fresh = now - lastWheel > 200;
    lastWheel = now;
    if (!dir || !inFilm(scrollY, dir) && !anim) return;
    e.preventDefault();
    if (anim) return;                                  // one gesture, one scene; trackpad inertia is swallowed
    if (fresh || !gestureUsed) { gestureUsed = go(dir); }
  }, { passive: false });
  addEventListener('scroll', function () { if (!anim && performance.now() - lastWheel > 200) gestureUsed = false; }, { passive: true });

  var ty = null;
  function inChat(e) { return e.target && e.target.closest && e.target.closest('.assist') || document.body.classList.contains('assist-on'); } // the chat scrolls itself
  addEventListener('touchstart', function (e) { ty = e.touches.length === 1 && !inChat(e) ? e.touches[0].clientY : null; }, { passive: true });
  addEventListener('touchmove', function (e) {
    if (ty === null) return;
    var dy = ty - e.touches[0].clientY, dir = dy > 0 ? 1 : -1;
    if (anim || (Math.abs(dy) > 2 && inFilm(scrollY, dir))) e.preventDefault();
  }, { passive: false });
  addEventListener('touchend', function (e) {
    if (ty === null) return;
    var dy = ty - e.changedTouches[0].clientY; ty = null;
    if (!anim && Math.abs(dy) > 24) go(dy > 0 ? 1 : -1);
  }, { passive: true });

  addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    var k = e.key, dir = (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) ? 1 : (k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) ? -1 : 0;
    if (!dir) return;
    if (anim) { e.preventDefault(); return; }
    if (go(dir)) e.preventDefault();
  });
  addEventListener('resize', place);
  addEventListener('load', place);
  place();
})();
