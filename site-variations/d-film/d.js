/* Rose Plumbing & Heating · demo D "Down the bulkhead". One scheduler for the whole page.
   Scrolling is the browser's own (free, every tap lands). Animations read a PACED copy of the scroll position: it follows the
   scroll but never faster than about 1.2 screens a second, sets off and lands softly, and is never more than about 0.9 s late.
   Reveals that hold information "stack in by themselves": crossing a point starts a clock (clock()), going back rewinds it.
   Nothing runs at rest: the loop stops as soon as nothing is moving. ?pace=0 turns pacing off, ?probe shows a readout. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sm = (t) => t * t * (3 - 2 * t), eo = (t) => 1 - Math.pow(1 - t, 3), eio = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const qs = new URLSearchParams(location.search);
  const root = document.documentElement;
  const isPortrait = () => innerHeight > innerWidth;

  /* ---------------- pacing ---------------- */
  const PACE_ON = qs.get('pace') !== '0';
  const PV = +(qs.get('pv') || 1.2), PA = 4, PD = 4.5, PT = .9, TS = .03;
  let pp = scrollY, pvel = 0, s1 = scrollY, s2 = scrollY, PY = scrollY, jumpUntil = 0;
  function pace(dt) {
    const vh = innerHeight || 1, tgt = scrollY;
    if (!PACE_ON || performance.now() < jumpUntil || Math.abs(tgt - pp) > vh * 6) { pp = s1 = s2 = PY = tgt; pvel = 0; return false; }
    const d = (tgt - pp) / vh, ad = Math.abs(d), dir = d < 0 ? -1 : 1;
    if (ad < .0004) { pp = tgt; pvel = 0; }
    else {
      let v = pvel * dir; const top = Math.max(PV, ad / PT, (ad - 2) / .3), vt = Math.min(top, Math.sqrt(2 * PD * ad));
      v = v < 0 ? v + 2 * PD * dt : v + PA * dt * (top / PV); if (v > vt) v = vt;
      const st = v * dt; if (st >= ad) { pp = tgt; pvel = 0; } else { pvel = v * dir; pp += dir * st * vh; }
    }
    const k = 1 - Math.exp(-dt / TS); s1 += (pp - s1) * k; s2 += (s1 - s2) * k;
    if (pp === tgt && Math.abs(s2 - tgt) < .5) { s1 = s2 = tgt; }
    PY = s2; return PY !== tgt;
  }
  /* in-page links jump straight there (the animations don't replay the whole way) */
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) { jumpUntil = performance.now() + 900; queue(); } }, true);

  /* ---------------- clocks: information stacks in by itself ---------------- */
  const TM = new Map(); let FDT = 1 / 60, clockBusy = false;
  function clock(key, on, dur) {
    let t = TM.get(key); if (!t) TM.set(key, t = { v: 0 });
    const step = (FDT * 1000) / dur;
    if (on && t.v < 1) { t.v = Math.min(1, t.v + step); clockBusy = true; }
    else if (!on && t.v > 0) { t.v = Math.max(0, t.v - step * 2.5); clockBusy = true; }
    return t.v;
  }
  /* write a style only when it changed */
  const W = new WeakMap();
  function put(el, prop, val) { let m = W.get(el); if (!m) W.set(el, m = {}); if (m[prop] !== val) { m[prop] = val; el.style[prop] = val; } }
  function show(el, t, dy = 16) { put(el, 'opacity', t >= .999 ? '1' : t.toFixed(3)); put(el, 'transform', t >= .999 ? 'none' : `translateY(${((1 - eo(t)) * dy).toFixed(1)}px)`); put(el, 'visibility', t <= 0 ? 'hidden' : 'visible'); }

  /* ---------------- geometry ---------------- */
  const G = {};
  const secs = { film: $('#film'), pain: $('.pain'), said: $('.said'), svc: $('#services'), fig: $('#figures'), visit: $('#visit'), lock: $('#lock'), rv: $('#reviews') };
  const stages = { film: $('#fpin'), pain: $('.pain__st'), svc: $('.svc__st'), visit: $('.visit__st'), lock: $('.lock__st'), rv: $('.rv__st') };
  function measure() {
    G.vh = innerHeight; G.vw = innerWidth;
    for (const k in secs) { const el = secs[k]; if (!el) continue; const top = el.getBoundingClientRect().top + scrollY; const st = stages[k]; G[k] = { top, run: Math.max(1, el.offsetHeight - (st ? st.offsetHeight : 0)), h: el.offsetHeight }; }
  }
  const prog = (k) => clamp((PY - G[k].top) / G[k].run);

  /* ---------------- 1. film ---------------- */
  const film = secs.film, can = $('#fcan'), ctx = can.getContext('2d'), still = $('.fstill', film), fend = $('.fend', film), fshade = $('.fshade', film), fwash = $('.fwash', film);
  const hero = $('#hero'), cue = $('.cue', film), units = $$('[data-u]', film);
  const F = { N: +film.dataset.n || 0, frames: [], keys: [], loaded: 0, hd: 0, dirty: true, lastKey: '', fp: -1, portrait: isPortrait(), worst: 0, draws: 0 };
  const FILM_END = .6;
  const probe = film._probe = { frame: -1, get loaded() { return F.N ? F.loaded : F.keys.filter(Boolean).length; }, get N() { return F.N || 101; }, get mode() { return F.N ? 'frames' : 'keyframes'; },
    rm: matchMedia('(prefers-reduced-motion: reduce)').matches, get draws() { return F.draws; }, get worst() { return F.worst; }, can };
  let webpOK = true;
  const loadImg = (src) => new Promise((res) => { const im = new Image(); im.decoding = 'async'; im.onload = () => (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => res(im)); im.onerror = () => res(null); im.src = src; });
  const wantHD = (w, h) => webpOK && qs.get('hd') !== '0' && !(navigator.connection && (navigator.connection.saveData || /(^|-)2g|3g/.test(navigator.connection.effectiveType || ''))) && Math.max(can.width / w, can.height / h) > 1.1;
  async function startFilm() {
    webpOK = await new Promise((r) => { const t = new Image(); t.onload = () => r(t.width > 0); t.onerror = () => r(false); t.src = 'data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA'; });
    const p = F.portrait;
    if (F.N > 0) { /* the real film: frames NNN.webp, coarse to fine, nearest drawn; then HD twins where the screen can show them */
      const base = p ? film.dataset.m : film.dataset.d, ext = webpOK ? 'webp' : 'jpg', n = F.N;
      const order = []; const seen = new Set(); const add = (i) => { if (i >= 0 && i < n && !seen.has(i)) { seen.add(i); order.push(i); } }; add(0); add(n - 1); for (const st of [8, 4, 2, 1]) for (let i = 0; i < n; i += st) add(i);
      for (let k = 0; k < order.length; k += 6) await Promise.all(order.slice(k, k + 6).map(async (i) => { const im = await loadImg(base + String(i).padStart(3, '0') + '.' + ext); if (im) { F.frames[i] = im; F.loaded++; F.dirty = true; queue(); } }));
      const hb = p ? film.dataset.mh : film.dataset.dh;
      if (hb && wantHD(p ? 720 : 1280, p ? 1280 : 720)) for (let k = 0; k < order.length; k += 4) await Promise.all(order.slice(k, k + 4).map(async (i) => { const im = await loadImg(hb + String(i).padStart(3, '0') + '.webp'); if (im) { F.frames[i] = im; F.hd++; F.dirty = true; queue(); } }));
    } else { /* placeholder until the film exists: the two Flow keyframes, crossfade-scrubbed on the same canvas */
      const list = (p ? film.dataset.keysM : film.dataset.keysD).split(' ').map((s) => (webpOK ? s : s.replace('.webp', '.jpg')));
      await Promise.all(list.map(async (s, i) => { F.keys[i] = await loadImg(s); F.dirty = true; queue(); }));
      const hl = (p ? film.dataset.keysMh : film.dataset.keysDh || '').split(' ');
      if (hl[0] && wantHD(p ? 720 : 1920, p ? 1280 : 1080)) await Promise.all(hl.map(async (s, i) => { const im = await loadImg(s); if (im) { F.keys[i] = im; F.hd++; F.dirty = true; queue(); } }));
    }
  }
  function sizeCanvas() {
    const r = stages.film, w = r.clientWidth, h = r.clientHeight, dpr = Math.min(devicePixelRatio || 1, 3, 2560 / Math.max(w, h, 1));
    const cw = Math.round(w * dpr), ch = Math.round(h * dpr); if (cw !== can.width || ch !== can.height) { can.width = cw; can.height = ch; F.dirty = true; }
  }
  /* cover-fit an image, scaled about an anchor point that stays put on screen */
  function cover(im, scale, ax, ay, alpha) {
    const cw = can.width, ch = can.height, iw = im.naturalWidth, ih = im.naturalHeight, s0 = Math.max(cw / iw, ch / ih), s = s0 * scale;
    const px = (cw - iw * s0) / 2 + ax * iw * s0, py = (ch - ih * s0) / 2 + ay * ih * s0;
    ctx.globalAlpha = alpha; ctx.drawImage(im, px - ax * iw * s, py - ay * ih * s, iw * s, ih * s);
  }
  const nearest = (i) => { if (F.frames[i]) return F.frames[i]; for (let d = 1; d < F.N; d++) { if (F.frames[i - d]) return F.frames[i - d]; if (F.frames[i + d]) return F.frames[i + d]; } return null; };
  function drawFilm(fp) {
    const t0 = performance.now();
    if (F.N > 0) {
      const i = Math.round(fp * (F.N - 1)), im = nearest(i), key = i + ':' + F.loaded + ':' + F.hd;
      probe.frame = i; if (!im || (key === F.lastKey && !F.dirty)) return; F.lastKey = key; cover(im, 1, .5, .5, 1);
    } else {
      const [a, b] = F.keys; probe.frame = Math.round(fp * 100);
      const key = fp.toFixed(4) + ':' + !!a + !!b + F.hd; if (!a || (key === F.lastKey && !F.dirty)) return; F.lastKey = key;
      /* down the bulkhead: push into the lit stairwell, then the boiler room settles into place as the stairwell light takes over */
      /* the camera goes in and down: the stairwell fills the frame and dims, then the boiler room comes up out of the dark (no double exposure) */
      const out = sm(clamp((fp - .4) / .2)), inn = sm(clamp((fp - .54) / .24)), push = eio(clamp(fp / .62));
      ctx.globalAlpha = 1; ctx.fillStyle = '#1b130d'; ctx.fillRect(0, 0, can.width, can.height);
      if (out < 1) cover(a, 1 + 1.35 * push, .5, .53, 1 - out);
      if (b && inn > 0) cover(b, 1.24 - .24 * eo(clamp((fp - .54) / .46)), .5, .62, inn);
      ctx.globalAlpha = 1;
    }
    F.dirty = false; F.draws++; can.classList.add('ready'); still.style.visibility = 'hidden';
    const dt = performance.now() - t0; if (dt > F.worst) F.worst = dt;
  }
  function updFilm() {
    /* 92% of the move plays before the intro; the last 8% is a slow settle that keeps going under the intro */
    const p = prog('film'), fp = p < FILM_END ? .92 * clamp(p / FILM_END) : .92 + .08 * clamp((p - FILM_END) / (1 - FILM_END));
    if (fp !== F.fp || F.dirty) { drawFilm(fp); F.fp = fp; }
    const ho = 1 - sm(clamp((p - .025) / .085));
    put(hero, 'opacity', ho.toFixed(3)); put(hero, 'transform', ho >= .999 ? 'none' : `translateY(${(-(1 - ho) * 34).toFixed(1)}px)`); put(hero, 'visibility', ho <= 0 ? 'hidden' : 'visible');
    put(fwash, 'opacity', ho.toFixed(3)); put(cue, 'opacity', (1 - clamp(p / .02)).toFixed(3));
    const e = sm(clamp((p - .6) / .07)); put(fend, 'opacity', e.toFixed(3)); put(fshade, 'opacity', e.toFixed(3));
    const v = clock('intro', p >= .655, 2700), n = units.length;
    units.forEach((u, k) => show(u, clamp((v - k / (n + 1)) / (2.2 / (n + 1))), 18));
  }

  /* ---------------- 2. pain ---------------- */
  const floors = $$('.floors li'), painH = $('.pain__h'), painThen = $('.pain__then');
  function updPain() {
    const q = prog('pain'), out = 1 - sm(clamp((q - .66) / .08));
    floors.forEach((li, k) => { const t = clamp((q - (.06 + k * .11)) / .07); put(li, 'opacity', (t * out).toFixed(3)); put(li, 'transform', t >= 1 ? 'none' : `translateY(${((1 - eo(t)) * 14).toFixed(1)}px)`); });
    put(painH, 'opacity', out.toFixed(3));
    const th = sm(clamp((q - .72) / .08)); put(painThen, 'opacity', th.toFixed(3)); put(painThen, 'transform', `translateY(${((1 - th) * 22).toFixed(1)}px)`);
  }

  /* ---------------- 3. a customer's words: lines rise out of their masks, on a clock ---------------- */
  const saidP = $('.said__q p'); let saidLines = [];
  function splitSaid() {
    const text = saidP.dataset.text || (saidP.dataset.text = saidP.textContent.trim());
    saidP.innerHTML = text.split(' ').map((w) => `<span class="w">${w}</span>`).join(' ');
    const ws = $$('.w', saidP), lines = []; let top = null;
    ws.forEach((w) => { const t = w.offsetTop; if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; } lines[lines.length - 1].push(w.textContent); });
    saidP.innerHTML = lines.map((l) => `<span class="ln"><span>${l.join(' ')}</span></span>`).join('');
    saidLines = $$('.ln > span', saidP); TM.delete('said');
  }
  function updSaid() {
    const on = G.said.top - PY < G.vh * .72 && G.said.top + G.said.h - PY > 0, v = clock('said', on, 2200), n = saidLines.length;
    saidLines.forEach((s, k) => { const t = eo(clamp((v - k * .7 / Math.max(1, n)) / .4)); put(s, 'transform', t >= 1 ? 'none' : `translateY(${((1 - t) * 105).toFixed(1)}%)`); });
  }

  /* ---------------- 4. services ---------------- */
  const items = $$('.svc__it'), svcTx = items.map((it) => $('.svc__tx', it)), svcImg = items.map((it) => $('img', it)), meterFill = $('.meter__tr i'), meterN = $('.meter__n');
  $('.meter__of').textContent = String(items.length).padStart(2, '0');
  function updSvc() {
    const q = prog('svc'), n = items.length, f = clamp((q - .03) / .92) * (n - 1); let act = 0;
    items.forEach((it, i) => {
      if (i > 0) { const e = sm(clamp((f - (i - 1) - .2) / .6)); put(it, 'clipPath', e >= 1 ? 'none' : `inset(${((1 - e) * 100).toFixed(2)}% 0 0 0)`); put(svcImg[i], 'transform', e >= 1 ? 'none' : `translateY(${((1 - e) * 7).toFixed(2)}%)`); if (e > .5) act = i; }
    });
    items.forEach((it, i) => show(svcTx[i], clock('svc' + i, i === act && G.svc.top - PY < G.vh * .5, 650), 18));
    put(meterFill, 'transform', `scaleY(${((f + 1) / n).toFixed(4)})`);
    const lab = String(act + 1).padStart(2, '0'); if (meterN.textContent !== lab) meterN.textContent = lab;
  }

  /* ---------------- 5. readout: odometer figures roll in, one after another ---------------- */
  const odos = $$('.odo__v').map((el) => {
    const v = el.dataset.v, suf = el.dataset.suf || ''; el.setAttribute('aria-label', v + suf);
    el.innerHTML = [...v].map((c) => { const d = +c; return `<span class="d" aria-hidden="true"><span>${Array.from({ length: d + 1 }, (_, k) => `<span>${k}</span>`).join('')}</span></span>`; }).join('') + (suf ? `<span class="suf" aria-hidden="true">${suf}</span>` : '');
    return { cols: $$('.d > span', el).map((c) => ({ c, d: c.children.length - 1 })), suf: $('.suf', el) };
  });
  function updFig() {
    const on = G.fig.top - PY < G.vh * .6 && G.fig.top + G.fig.h - PY > 0, v = clock('fig', on, 2200) * 2200;
    odos.forEach((o, k) => { const t = eo(clamp((v - k * 400) / 900)); o.cols.forEach(({ c, d }) => put(c, 'transform', `translateY(${(-d * t).toFixed(3)}em)`)); if (o.suf) put(o.suf, 'opacity', clamp((t - .7) / .3).toFixed(3)); });
  }

  /* ---------------- 6. the visit, then "Curious what's inside yours?" ---------------- */
  const steps = $$('.step'), stepP = steps.map((s) => $('p', s)), wins = $$('.visit__win picture'), pipeI = $('.pipe i'), cur = $('#curious'), curU = $$('[data-c]', cur);
  function updVisit() {
    const q = prog('visit'), SPAN = .22; const act = Math.min(2, Math.floor(q / SPAN));
    steps.forEach((s, k) => { const t = clock('st' + k, k === act && G.visit.top - PY < G.vh * .45, 900); s.classList.toggle('on', k === act); put(s, 'opacity', (.28 + .72 * t).toFixed(3)); show(stepP[k], t, 10); });
    wins.forEach((w, k) => { if (k) put(w, 'opacity', sm(clamp((q - k * SPAN + .03) / .06)).toFixed(3)); });
    put(pipeI, 'transform', `scaleY(${clamp(q / (SPAN * 3)).toFixed(4)})`);
    const c = clock('cur', q >= .72, 1300); put(cur, 'opacity', sm(clamp(c / .3)).toFixed(3)); put(cur, 'visibility', c <= 0 ? 'hidden' : 'visible');
    curU.forEach((u, k) => show(u, clamp((c - .18 - k * .2) / .4), 14));
  }

  /* ---------------- 8. the lock: navy (plumbing) rises, red (heating) comes down, they lock, the flame lights ---------------- */
  const lBlue = $('.lock__blue'), lRed = $('.lock__red'), lGlow = $('.lock__glow'), lQ = $('.lock__q'), lName = $('.lock__name'), lWipe = $('.lock__wipe');
  function updLock() {
    const L = G.lock, on = PY >= L.top - G.vh * .3 && PY < L.top + L.h, E = clock('lock', on, 2400), q = prog('lock');
    const e1 = eo(clamp(E / .5)), e2 = eo(clamp((E - .42) / .36));
    put(lBlue, 'opacity', e1.toFixed(3)); put(lBlue, 'transform', `translateY(${((1 - e1) * 46).toFixed(2)}%)`);
    put(lRed, 'opacity', e1.toFixed(3)); put(lRed, 'transform', `translateY(${(-(1 - e1) * 46).toFixed(2)}%)`);
    put(lGlow, 'opacity', (e2 * (1 - .4 * clamp((E - .78) / .22))).toFixed(3));
    show(lQ, clamp((E - .58) / .26), 16); show(lName, clamp((E - .8) / .2), 10);
    const w = sm(clamp((q - .7) / .3)); put(lWipe, 'transform', w >= 1 ? 'none' : `translateY(${((1 - w) * 100).toFixed(2)}%)`);
  }

  /* ---------------- 9. reviews: each one stacks in by itself ---------------- */
  const rvs = $$('.rv__it'), rvQ = rvs.map((r) => [$('blockquote', r), $('.rv__who', r)]), rvN = $('.rv__n');
  function updRv() {
    const q = prog('rv'), NR = rvs.length, f = clamp((q - .02) / .9) * NR; let cur = 0;
    rvs.forEach((r, j) => {
      if (j) put(r, 'opacity', sm(clamp((f - j + .7) / .4)).toFixed(3));
      if (f >= j - .5) cur = j;
      const t = clock('rv' + j, j === 0 ? PY > G.rv.top - G.vh * .5 : f >= j - .5, 1100), out = j === NR - 1 ? 0 : clamp((f - j - .3) / .2);
      show(rvQ[j][0], clamp(t / .7) * (1 - out), 18); show(rvQ[j][1], clamp((t - .35) / .65) * (1 - out), 10);
    });
    const lab = String(cur + 1); if (rvN.textContent !== lab) rvN.textContent = lab;
  }

  /* ---------------- scheduler ---------------- */
  let queued = false, lastTs = 0;
  function update() { updFilm(); updPain(); updSaid(); updSvc(); updFig(); updVisit(); updLock(); updRv(); }
  function frame(ts) {
    queued = false; FDT = lastTs ? Math.min(.05, (ts - lastTs) / 1000) : 1 / 60; clockBusy = false;
    const moving = pace(FDT); update();
    if (moving || clockBusy || F.dirty) { lastTs = ts; queue(); } else lastTs = 0;
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(frame); } }

  try {
    root.classList.add('js'); film.classList.add('live'); document.body.classList.add('live');
    measure(); sizeCanvas(); splitSaid();
    addEventListener('scroll', queue, { passive: true });
    let lw = innerWidth;
    addEventListener('resize', () => { const p = isPortrait(); sizeCanvas(); measure(); if (innerWidth !== lw) { lw = innerWidth; splitSaid(); } if (p !== F.portrait) { F.portrait = p; F.frames = []; F.keys = []; F.loaded = 0; startFilm(); } queue(); });
    addEventListener('load', () => { measure(); queue(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { splitSaid(); measure(); queue(); });
    if (window.ResizeObserver) new ResizeObserver(() => { measure(); queue(); }).observe($('main'));
    startFilm(); queue();
  } catch (err) { root.classList.remove('js'); film.classList.remove('live'); film._probeErr = String(err && err.message || err); }

  /* ?probe: a small readout for checking a real phone (never shown to visitors) */
  if (qs.has('probe')) {
    const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:9999;font:600 12px/1.35 ui-monospace,Menlo,monospace;color:#0f0;background:rgba(0,0,0,.78);padding:6px 8px;border-radius:6px;pointer-events:none;white-space:pre';
    document.body.appendChild(box); let fc = 0, ft = performance.now(), slow = 0, prev = performance.now(), d0 = 0;
    const loop = (t) => { fc++; if (t - prev > 34) slow++; prev = t; requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    setInterval(() => { const now = performance.now(), fps = Math.round((fc * 1000) / (now - ft)); fc = 0; ft = now; const d = F.draws - d0; d0 = F.draws;
      box.textContent = `film ${film.classList.contains('live') ? 'RUNNING' : 'OFF'} (${probe.mode})  reduce-motion ${probe.rm ? 'on' : 'off'}\nframe ${probe.frame} of ${probe.N}  loaded ${probe.loaded}  HD ${F.hd}\nscreen ${fps} fps  film draws ${d}/s  slow ${slow}  worst ${F.worst.toFixed(1)}ms\ncanvas ${can.width}x${can.height}  paced lag ${Math.round(scrollY - PY)}px` + (film._probeErr ? '\nERROR ' + film._probeErr : ''); }, 1000);
  }
})();
