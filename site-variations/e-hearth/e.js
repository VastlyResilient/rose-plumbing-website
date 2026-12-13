/* Rose Plumbing & Heating, demo E "Hearth". Native scroll everywhere; nothing here locks or paces the page.
   One film moment: frames 0-29 of the Omni take, scrubbed by the first ~0.8 screen of scroll while the cream
   sheet rides up over the hero. Draws only while the frame is changing; idle = no work. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Season: headline split into plain + serif-italic accent ---------- */
  function seasonal() {
    var S = window.ROSE_SEASON;
    if (!S) return;
    var h = S.copy.headline || '';
    var a = h, b = '';
    var q = h.indexOf('? ');
    if (q > -1) { a = h.slice(0, q + 1); b = h.slice(q + 2); }
    else {
      var w = h.split(' ');
      if (w.length > 3) { b = w.slice(-2).join(' '); a = w.slice(0, -2).join(' '); }
    }
    var ha = document.querySelector('.hero__a'), hb = document.querySelector('.hero__b');
    if (ha && hb && b) { ha.textContent = a; hb.textContent = b; }
    var line = document.getElementById('seasonLine');
    var months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    var lead = { winter: 'winter heating', spring: 'spring drains and sump pumps', summer: 'summer hot water and drains', fall: 'getting the heat ready' };
    if (line && lead[S.season]) line.textContent = 'This page leads with ' + lead[S.season] + ' because it is ' + months[new Date().getMonth()] + '.';
  }

  /* ---------- Film ---------- */
  var FILM = { first: 0, last: 29, base: '../shared/film/' };
  var can = document.getElementById('film');
  var heroIn = document.getElementById('heroIn');
  var ctx = can && can.getContext('2d');
  var frames = [], dir = '', cur = 0, target = 0, drawn = -1, raf = 0, cw = 0, ch = 0;

  function pickDir() {
    var portrait = innerHeight > innerWidth;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (portrait) return innerWidth * dpr > 760 ? 'fa-mh/' : 'fa-m/';
    return innerWidth * dpr > 1400 ? 'fa-dh/' : 'fa-d/';
  }
  function load(d) {
    dir = d; frames = [];
    var n = FILM.last - FILM.first + 1;
    // nearest-first order: start frame, then the rest in sequence
    for (var i = 0; i < n; i++) {
      (function (i) {
        var im = new Image();
        im.decoding = 'async';
        im.onload = function () { im._ok = true; if (Math.round(cur) === i || drawn < 0) { drawn = -2; kick(); } };
        im.src = FILM.base + d + String(FILM.first + i).padStart(3, '0') + '.webp';
        frames[i] = im;
      })(i);
    }
  }
  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var r = can.getBoundingClientRect();
    var w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (w !== cw || h !== ch) { cw = can.width = w; ch = can.height = h; drawn = -2; }
  }
  function nearestLoaded(i) {
    for (var k = 0; k < frames.length; k++) {
      var a = frames[i - k], b = frames[i + k];
      if (a && a._ok) return a;
      if (b && b._ok) return b;
    }
    return null;
  }
  function draw(i) {
    var im = nearestLoaded(i);
    if (!im) return false;
    var iw = im.naturalWidth, ih = im.naturalHeight;
    var s = Math.max(cw / iw, ch / ih);
    var dw = iw * s, dh = ih * s;
    ctx.drawImage(im, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    if (!can.classList.contains('on')) can.classList.add('on');
    return im === frames[i];
  }
  function progress() {
    return Math.min(1, Math.max(0, (window.scrollY || 0) / (innerHeight * 0.8)));
  }
  function tick() {
    raf = 0;
    var d = target - cur;
    cur = reduce || Math.abs(d) < 0.02 ? target : cur + d * 0.2;
    var f = Math.round(cur);
    if (f !== drawn) { drawn = draw(f) ? f : -3; can._f = drawn; }
    // the hero words lift and fade over the first half of the push, so the film is clean as the sheet arrives
    var p = cur / (FILM.last - FILM.first);
    var t = Math.min(1, p / 0.55);
    heroIn.style.opacity = String(1 - t);
    heroIn.style.transform = t ? 'translate3d(0,' + (-36 * t).toFixed(1) + 'px,0)' : '';
    if (cur !== target) raf = requestAnimationFrame(tick);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function onScroll() {
    var t = progress() * (FILM.last - FILM.first);
    if (t !== target) { target = t; kick(); }
  }
  if (can && ctx) {
    size();
    load(pickDir());
    target = cur = progress() * (FILM.last - FILM.first);
    addEventListener('scroll', onScroll, { passive: true });
    var lastW = innerWidth;
    addEventListener('resize', function () {
      var d = pickDir();
      size();
      if (d !== dir) load(d);
      if (innerWidth !== lastW) { lastW = innerWidth; }
      onScroll(); kick();
    });
    kick();
  }

  /* ---------- Header: menu + one Call/Book pair in view ---------- */
  var hdr = document.getElementById('hdr'), burger = document.getElementById('burger'), menu = document.getElementById('menu');
  burger.addEventListener('click', function () {
    var open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
  });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) { burger.setAttribute('aria-expanded', 'false'); menu.classList.remove('open'); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('open')) { burger.click(); burger.focus(); }
  });
  if ('IntersectionObserver' in window) {
    var seen = new Set();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
      hdr.classList.toggle('yield', seen.size > 0);
    }, { threshold: 0 });
    document.querySelectorAll('[data-cta]').forEach(function (el) { io.observe(el); });
  }

  /* ---------- Entrances ---------- */
  function reveal() {
    var els = document.querySelectorAll('[data-r], .card, #qLogo');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        ro.unobserve(e.target);
        if (e.target.hasAttribute('data-count')) count(e.target);
        var c = e.target.querySelector && e.target.querySelector('[data-count]');
        if (c) count(c);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    // small stagger for siblings that enter together
    els.forEach(function (el) {
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      if (el.closest('.woes, .figs, .faq__list')) el.style.transitionDelay = Math.min(sib * 0.08, 0.4) + 's';
      ro.observe(el);
    });
  }
  function count(el) {
    var to = +el.getAttribute('data-count'), suf = el.getAttribute('data-suf') || '';
    if (to > 100 || reduce) return; // years are shown as they are
    var t0 = performance.now(), dur = 900;
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * e) + suf;
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- Review, word by word (scroll is the playhead, reverses) ---------- */
  function words() {
    var q = document.getElementById('saidQ');
    if (!q) return;
    var p = q.querySelector('p');
    var parts = p.textContent.split(/(\s+)/);
    p.textContent = '';
    var ws = [];
    parts.forEach(function (s) {
      if (/^\s+$/.test(s)) { p.appendChild(document.createTextNode(s)); return; }
      if (!s) return;
      var sp = document.createElement('span'); sp.className = 'w'; sp.textContent = s; p.appendChild(sp); ws.push(sp);
    });
    var lit = -1, on = false, r2 = 0;
    function upd() {
      r2 = 0;
      var r = q.getBoundingClientRect(), vh = innerHeight;
      var k = (vh * 0.86 - r.top) / (r.height + vh * 0.32);
      var n = Math.round(Math.min(1, Math.max(0, k)) * ws.length);
      if (n === lit) return;
      for (var i = 0; i < ws.length; i++) ws[i].classList.toggle('lit', i < n);
      lit = n;
    }
    new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on) upd(); }).observe(q);
    addEventListener('scroll', function () { if (on && !r2) r2 = requestAnimationFrame(upd); }, { passive: true });
  }

  /* ---------- Services: one open at a time, one picture ---------- */
  function services() {
    var list = document.getElementById('svcList');
    if (!list) return;
    var pics = {};
    document.querySelectorAll('.svc__pics img').forEach(function (im) { pics[im.getAttribute('data-pic')] = im; });
    function set(it) {
      list.querySelectorAll('.svc__it').forEach(function (x) {
        var on = x === it;
        x.classList.toggle('on', on);
        x.querySelector('button').setAttribute('aria-expanded', String(on));
      });
      var k = it.getAttribute('data-svc');
      Object.keys(pics).forEach(function (key) { pics[key].classList.toggle('on', key === k); });
      // warm the chosen picture even if lazy
      if (pics[k]) pics[k].loading = 'eager';
    }
    list.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      set(b.parentElement);
    });
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      list.addEventListener('mouseover', function (e) {
        var it = e.target.closest('.svc__it'); if (it && !it.classList.contains('on')) set(it);
      });
    }
    set(list.querySelector('.svc__it'));
  }

  /* ---------- Visit: scrollspy tabs (desktop) ---------- */
  function visit() {
    var tabs = document.querySelectorAll('#tabs button'), cards = document.querySelectorAll('.card');
    if (!tabs.length) return;
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = e.target.getAttribute('data-i');
        tabs.forEach(function (t) { t.classList.toggle('on', t.getAttribute('data-i') === i); });
      });
    }, { threshold: 0.6 });
    cards.forEach(function (c) { so.observe(c); });
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        cards[+t.getAttribute('data-i')].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      });
    });
  }

  function start() { seasonal(); reveal(); words(); services(); visit(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
