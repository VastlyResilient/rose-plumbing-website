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
    hdr.classList.toggle('on', r.bottom < hdr.offsetHeight + 4);
  }

  /* ---------- the film plate: frame 40 develops on load; the first ~0.6 screen of scroll settles the camera 40 -> 79 ---------- */
  var can = $('#fcan'), ctx = can.getContext('2d');
  var F0 = 40, F1 = 79, N = F1 - F0 + 1, imgs = new Array(N), dir = '', last = '', cw = 0, ch = 0;
  function pickDir() {
    var portrait = innerHeight > innerWidth, dpr = window.devicePixelRatio || 1;
    if (portrait) return dpr >= 2 ? 'fa-mh' : 'fa-m';
    return plate.clientWidth * dpr > 1500 ? 'fa-dh' : 'fa-d';
  }
  function load(i) {
    if (imgs[i]) return;
    var im = new Image(); im.decoding = 'async';
    im.onload = function () { im._ok = true; if (i === 0 || needDraw) req(); };
    im.src = '../shared/film/' + dir + '/' + ('00' + (F0 + i)).slice(-3) + '.webp';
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
  function progress() { return Math.max(0, Math.min(1, scrollY / (innerHeight * 0.6))); }
  function drawFrame(p) {
    var want = Math.round(p * (N - 1)), use = -1;
    for (var d = 0; d < N; d++) {
      if (want - d >= 0 && imgs[want - d] && imgs[want - d]._ok) { use = want - d; break; }
      if (want + d < N && imgs[want + d] && imgs[want + d]._ok) { use = want + d; break; }
    }
    if (use < 0) return;
    var im = imgs[use], iw = im.naturalWidth, ih = im.naturalHeight;
    var sc = Math.max(cw / iw, ch / ih), sw = cw / sc, sh = ch / sc;
    var slackY = ih - sh, sy = Math.max(0, Math.min(slackY, slackY * (0.62 - 0.5 * p)));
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
  var btns = $$('.svc__list button'), pics = $$('#svcplate picture'), svc = $('#services'), svcPlate = $('.svc__plate'), active = '', hold = 0;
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
    if (plate.getBoundingClientRect().bottom > 0) drawFrame(progress());
    hdrCheck();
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
  addEventListener('resize', function () { size(); req(); });
  size(); req();
})();
