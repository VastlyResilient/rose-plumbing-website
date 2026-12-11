/* Rose Plumbing & Heating, demo A: "The house opens".
 * The Mostar Guide engine, kept as built: one smoothed scroll value (lerp .14 per frame, snap
 * under .08px), every beat a smoothstep segment of it, written to CSS custom properties, and one
 * rAF loop that re-requests itself only until the value settles (nothing draws at rest).
 * Reference thresholds are kept and shifted by O (the hero-lettering windows come first) plus one
 * added beat (the boiler-room pins) before the reference's finale slider.
 *
 * Film hook (brief rule 6): drawFrame(progress) draws the stage for 0..1 of the pinned runway.
 * With FRAMES.count === 0 it drives the still plates; set count/path to drop a frame sequence in
 * (frames are drawn to the canvas and the still plates are hidden; text beats keep running).
 */
(() => {
  const FRAMES = { count: 0, path: 'film/fa-%03d.webp' };

  const root = document.documentElement;
  const section = document.querySelector('.cinema-scroll');
  const stage = section.querySelector('.stage');
  const header = document.querySelector('.site-header');
  const hdrActions = header.querySelector('.header-actions');
  const title = document.querySelector('.hero-title');
  const halfL = document.querySelector('.house-left');
  const halfR = document.querySelector('.house-right');
  const cut = document.querySelector('.house-cut');
  const plate = document.querySelector('.boiler-plate');
  const sightsTrack = document.querySelector('.sights-track');
  const sightsControls = document.querySelector('.sights-controls');
  const pins = Array.from(document.querySelectorAll('.pin'));
  const cards = Array.from(document.querySelectorAll('.pin-card'));
  const canvas = document.querySelector('.film');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---- timeline (px of smoothed scroll into the pinned section) ----
  const O = 810;                     // reference s=0 maps here; before it the hero letters arrive
  const END = 5900;                  // runway; section height = 100svh + END
  root.style.setProperty('--runway', END + 'px');

  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const smoothstep = (e0, e1, v) => { const x = clamp((v - e0) / (e1 - e0)); return x * x * (3 - 2 * x); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const segmentInOut = (s, a, b, c, d) => {
    const enter = smoothstep(a, b, s), exit = smoothstep(c, d, s);
    return { enter, exit, active: enter * (1 - exit) };
  };
  const setVar = (name, value) => root.style.setProperty(name, value);
  const f = (n, d = 4) => Number(n).toFixed(d);

  let targetMouseX = 0, targetMouseY = 0, mouseX = 0, mouseY = 0;
  let targetScroll = 0, smoothScroll = 0, initialized = false, rafPending = false;
  let G = {};                        // geometry measured on resize

  const getScrollDistance = () =>
    clamp(-section.getBoundingClientRect().top, 0, Math.max(0, section.offsetHeight - stage.offsetHeight));

  // ---- geometry: roofline tuck, curtain travel, slider placement ----
  function measure() {
    const vw = window.innerWidth, vh = stage.offsetHeight;
    const portrait = window.innerHeight > window.innerWidth;
    const W = halfL.offsetWidth, H = halfL.offsetHeight, top = halfL.offsetTop;
    const hdrH = header.offsetHeight;
    setVar('--hdr-h', hdrH + 'px');
    const fs = parseFloat(getComputedStyle(title).fontSize);
    let probe = title.querySelector('.baseline-probe');
    if (!probe) { probe = document.createElement('i'); probe.className = 'baseline-probe'; probe.setAttribute('aria-hidden', 'true'); title.querySelector('.hero-word').after(probe); }
    const baseline = probe.offsetTop;
    const ridgeY = top + 0.3361 * H;                  // roof ridge, measured off the master photo
    const titleTop = ridgeY + 0.09 * fs - baseline;   // letters' feet tuck behind the ridge
    const capTop = titleTop + baseline - 0.72 * fs;
    setVar('--title-top', f(titleTop, 1) + 'px');
    setVar('--eyebrow-top', f(Math.max(hdrH + 12, capTop - 44), 1) + 'px');
    // The reference moves each tower 46vw; its towers fill only the outer third of their frame.
    // Our halves run to the door, so solve the travel that takes the door edge just off-screen.
    const T = 0.53 * vw + 0.2146 * W;
    const cardW = sightsTrack.firstElementChild ? sightsTrack.firstElementChild.offsetWidth : 360;
    const gap = parseFloat(getComputedStyle(sightsTrack).columnGap || '0') || 0;
    const base = portrait || vw < 700 ? (vw - cardW) / 2 : 48;
    const sTop = Math.max(Math.min(220, Math.max(112, vh * 0.19)) - 50, hdrH + 16);
    setVar('--sights-base', f(base, 1) + 'px');
    setVar('--sights-top', f(sTop, 1) + 'px');
    let maxH = 0; sightsTrack.querySelectorAll('.sight-card').forEach((c) => { maxH = Math.max(maxH, c.offsetHeight); });
    setVar('--sights-h', maxH + 'px');
    G = { fs, vw, vh, portrait, W, H, top, T, oL: vw / 2 - 0.29 * W, oR: vw / 2 + 0.29 * W, oy: top + 0.52 * H, cx: vw / 2, cy: vh / 2,
      plateW: plate.offsetWidth, plateH: plate.offsetHeight, cardW, gap, base, hdrH };
  }

  // ---- the stage at scroll s ----
  function applyScene(s, stills) {
    const vw = G.vw;
    // Hero lettering windows (rule 7): text-free at 0, complete by 630, held to 900.
    const tIn = smoothstep(30, 300, s), tFade = smoothstep(30, 170, s);
    const ebIn = smoothstep(170, 330, s);
    const hlIn = smoothstep(250, 440, s);
    const rtIn = smoothstep(360, 520, s);
    const actIn = smoothstep(450, 630, s);

    const frame2 = segmentInOut(s, O + 560, O + 900, O + 1300, O + 1620);
    const frame3 = segmentInOut(s, O + 1760, O + 2140, O + 2540, O + 2700);
    const pinsSeg = segmentInOut(s, 3560, 3860, 4760, 4960);
    const progress = clamp((s - O) / 2700);
    const introExit = smoothstep(O + 90, O + 650, s);
    const sightsEnter = Math.pow(smoothstep(4900, 5700, s), 1.55);
    const sightsControlsEnter = smoothstep(5500, 5800, s);
    const blurActive = clamp(frame2.active + frame3.active);
    const splitDrift = Math.pow(frame2.enter, 1.5);
    // our halves cover the middle longer than the reference towers (they run to the door), so the
    // first panel waits for the gap to open instead of printing over the house facade
    const panel2Opacity = frame2.active * (1 - frame2.exit) * smoothstep(0.45, 1, frame2.enter);
    const panel3Opacity = frame3.active * (1 - frame3.exit);
    const backScale = 0.76 + progress * 0.2 + frame2.enter * 0.18 + frame3.enter * 0.16;
    const sharedHeroY = progress * -74;
    const sharedHeroScale = progress * 0.23;
    const mx = reduceMotion.matches ? 0 : mouseX, my = reduceMotion.matches ? 0 : mouseY;

    // title + eyebrow (lift-out exactly as the reference: -210px, scale .92)
    const fs = G.fs || 176;
    setVar('--title-y', `${f((1 - tIn) * fs * 0.9 + introExit * -210, 2)}px`);
    setVar('--title-scale', f(1 - introExit * 0.08));
    setVar('--title-opacity', f(tFade * (1 - introExit)));
    setVar('--eyebrow-o', f(ebIn * (1 - introExit)));
    setVar('--eyebrow-y', `${f((1 - ebIn) * 14 + introExit * -210, 2)}px`);

    // intro copy: staged in, then the reference's sink-out (+90px, fade)
    setVar('--hl-o', f(hlIn)); setVar('--hl-y', `${f((1 - hlIn) * 26, 2)}px`);
    setVar('--rt-o', f(rtIn)); setVar('--rt-y', `${f((1 - rtIn) * 18, 2)}px`);
    setVar('--act-o', f(actIn)); setVar('--act-y', `${f((1 - actIn) * 18, 2)}px`);
    const heroPair = actIn * (1 - introExit);
    setVar('--act-vis', heroPair > 0.02 ? 'visible' : 'hidden');
    setVar('--intro-copy-y', `${f(introExit * 90, 2)}px`);
    setVar('--intro-copy-opacity', f(1 - introExit));
    // one Call + Book pair at a time: the header pair hands over to the hero pair and back
    const hdr = 1 - heroPair;
    // set on the element itself: WebKit can skip repainting the fixed, backdrop-filtered header
    // when only an inherited custom property changes
    hdrActions.style.opacity = f(hdr, 3);
    hdrActions.style.visibility = hdr > 0.02 ? 'visible' : 'hidden';

    // house halves (reference towers): curtain split + shared push-in
    const R = 1 + sharedHeroScale, rigY = sharedHeroY + my * 10;
    const S = 1 + frame2.enter * 0.74;
    const txL = -splitDrift * G.T + mx * 22, txR = splitDrift * G.T + mx * 22, ty = -splitDrift * 180;
    const yOff = (R - 1) * (G.oy - G.cy) + R * ty + rigY;
    setVar('--split-left-x', `${f((R - 1) * (G.oL - G.cx) + R * txL, 2)}px`);
    setVar('--split-right-x', `${f((R - 1) * (G.oR - G.cx) + R * txR, 2)}px`);
    setVar('--split-left-y', `${f(yOff, 2)}px`);
    setVar('--split-right-y', `${f(yOff, 2)}px`);
    setVar('--split-left-scale', f(R * S));
    setVar('--split-right-scale', f(R * S));
    const housesGone = splitDrift > 0.999;
    halfL.style.visibility = halfR.style.visibility = housesGone || !stills ? 'hidden' : 'visible';
    // roofline cutout: pixel-identical to the halves until they move, then it steps aside
    setVar('--cut-vis', frame2.enter > 0 || !stills ? 'hidden' : 'visible');
    setVar('--cut-y', `${f((R - 1) * (G.oy - G.cy) + rigY, 2)}px`);
    setVar('--cut-s', f(R));

    // boiler plate (reference back stack + arch): revealed behind the opening house, slow push-in
    const plateScale = 0.94 + 0.06 * frame2.enter + Math.max(0, backScale - 1.0067) * 0.55;
    let pan = 0.5;
    if (G.portrait) {
      // phones: the 9:16 window starts where the -m file sits (x .56), then the camera walks to
      // the boiler, gauge and pump, then to the stairs, then settles back for the slider.
      pan = 0.56 + (0.345 - 0.56) * smoothstep(3560, 3900, s) + (0.74 - 0.345) * smoothstep(4230, 4480, s) + (0.56 - 0.74) * smoothstep(4760, 5200, s);
    }
    const panX = (0.5 - pan) * G.plateW * plateScale;
    setVar('--plate-x', `calc(-50% + ${f(panX + mx * -12, 2)}px)`);
    setVar('--plate-y', `calc(-50% + ${f(my * -4, 2)}px)`);
    setVar('--plate-scale', f(plateScale));
    setVar('--plate-vis', s > O + 520 && stills ? 'visible' : 'hidden');
    setVar('--blur-o', f(frame2.active));
    setVar('--blur-top-o', f(frame3.active * (1 - frame2.active)));
    setVar('--shade-top-alpha', f(blurActive * 0.465));
    setVar('--shade-mid-alpha', f(Math.max(blurActive * 0.42, pinsSeg.active * 0.1)));
    setVar('--shade-bottom-alpha', f(Math.max(blurActive * 0.51, pinsSeg.active * 0.42)));

    // story panels (verbatim)
    setVar('--panel2-opacity', f(panel2Opacity));
    setVar('--panel2-y', `calc(-50% + ${f(-frame2.exit * 86 + (1 - frame2.enter) * 58, 2)}px)`);
    setVar('--panel2-vis', panel2Opacity > 0.02 ? 'visible' : 'hidden');
    setVar('--panel3-opacity', f(panel3Opacity));
    setVar('--panel3-y', `calc(-50% + ${f(-frame3.exit * 86 + (1 - frame3.enter) * 58, 2)}px)`);
    setVar('--panel3-vis', panel3Opacity > 0.02 ? 'visible' : 'hidden');

    // boiler-room pins
    const pinsO = pinsSeg.active;
    setVar('--pins-o', f(pinsO));
    setVar('--pins-vis', pinsO > 0.02 && stills ? 'visible' : 'hidden');
    setVar('--pins-panel-y', `${f((1 - pinsSeg.enter) * 30 - pinsSeg.exit * 40, 2)}px`);
    updatePins(s, pinsO, plateScale, panX + mx * -12);

    // services slider (reference fly-in from 420vw, enter^1.55)
    setVar('--sights-controls-opacity', f(sightsControlsEnter));
    sightsControls.classList.toggle('is-ready', sightsControlsEnter > 0.98);
    setVar('--sights-visibility', sightsEnter > 0.01 ? 'visible' : 'hidden');
    setVar('--sights-enter-x', `${f((1 - sightsEnter) * 420, 3)}vw`);
    if (sightsEnter > 0.01) markEdgeCards((1 - sightsEnter) * 4.2 * vw);
  }

  // ---- pins ----
  let openPin = null;
  function pinScreen(px, py, plateScale, tx) {
    // plate: centred, scaled about its bottom-centre
    const W = G.plateW, H = G.plateH;
    const left0 = G.cx - W / 2, top0 = G.cy - H / 2;
    const ox = G.cx, oy = top0 + H;
    const x = ox + (left0 + px * W - ox) * plateScale + tx;
    const y = oy + (top0 + py * H - oy) * plateScale;
    return { x, y };
  }
  function updatePins(s, pinsO, plateScale, tx) {
    pins.forEach((pin, i) => {
      const p = pinScreen(parseFloat(pin.style.getPropertyValue('--px')), parseFloat(pin.style.getPropertyValue('--py')), plateScale, tx);
      const onScreen = p.x > 24 && p.x < G.vw - 24 && p.y > G.hdrH + 10 && p.y < G.vh - 10;
      const stagger = G.portrait ? 1 : smoothstep(3600 + i * 70, 3760 + i * 70, s);
      const o = onScreen ? stagger : 0;
      pin.style.setProperty('--pin-o', f(o, 3));
      pin.tabIndex = o > 0.5 && pinsO > 0.5 ? 0 : -1;
      pin.classList.toggle('pin-label-left', p.x > G.vw * 0.62);
      pin._screen = p;
      if (openPin === pin && (o < 0.5 || pinsO < 0.5)) closeCard();
    });
    if (openPin) placeCard(openPin);
  }
  function placeCard(pin) {
    const card = document.getElementById(pin.getAttribute('aria-controls'));
    if (!card) return;
    const p = pin._screen || { x: G.cx, y: G.cy };
    const h = card.offsetHeight || 240;
    if (G.vw <= 640) {
      // phones: a sheet at the bottom, or under the header when the pin sits low
      card.classList.toggle('at-top', p.y > G.vh - h - 48);
      return;
    }
    const w = card.offsetWidth || 360;
    const r = pin.querySelector('.pin-label').getBoundingClientRect();   // the label hangs outside the dot
    const labelLeft = pin.classList.contains('pin-label-left');
    let x = labelLeft ? p.x + 30 : r.right + 18;
    if (x + w > G.vw - 24) x = (labelLeft ? r.left - 18 : p.x - 30) - w;
    x = clamp(x, 24, G.vw - 24 - w);
    const y = clamp(p.y - 70, G.hdrH + 16, G.vh - h - 24);
    card.style.setProperty('--cx', x + 'px');
    card.style.setProperty('--cy', y + 'px');
  }
  function openCard(pin) {
    if (openPin === pin) { closeCard(); return; }
    closeCard();
    openPin = pin;
    pin.setAttribute('aria-expanded', 'true');
    const card = document.getElementById(pin.getAttribute('aria-controls'));
    placeCard(pin);
    card.classList.add('is-open');
  }
  function closeCard() {
    if (!openPin) return;
    openPin.setAttribute('aria-expanded', 'false');
    const card = document.getElementById(openPin.getAttribute('aria-controls'));
    if (card) card.classList.remove('is-open');
    openPin = null;
  }

  // ---- services slider (reference loop: 3 clone sets, silent jump on transitionend) ----
  let sightCards = [], activeSight = 0, originalCount = 0;
  function updateSightSlider() {
    if (!sightCards.length) return;
    const step = G.cardW + G.gap;
    setVar('--sights-shift', `${-step * activeSight}px`);
    markEdgeCards(lastEnterX);
  }
  let lastEnterX = 0;
  function markEdgeCards(enterX) {
    lastEnterX = enterX;
    const step = G.cardW + G.gap;
    sightCards.forEach((card, i) => {
      const left = enterX + G.base + (i - activeSight) * step;
      const out = left < 4 || left + G.cardW > G.vw - 4;
      card.classList.toggle('is-edge', out);
      card.tabIndex = out ? -1 : 0;
    });
  }
  function moveSightSlider(dir) { activeSight += dir; updateSightSlider(); }
  function jumpSightSlider(i) {
    sightsTrack.classList.add('is-jumping');
    activeSight = i;
    updateSightSlider();
    requestAnimationFrame(() => requestAnimationFrame(() => sightsTrack.classList.remove('is-jumping')));
  }
  function normalizeSightSlider(e) {
    if (e && e.target !== sightsTrack) return;
    if (activeSight >= originalCount * 2) jumpSightSlider(activeSight - originalCount);
    else if (activeSight < originalCount) jumpSightSlider(activeSight + originalCount);
  }
  function setupSightSlider() {
    const originals = Array.from(sightsTrack.querySelectorAll('.sight-card'));
    originalCount = originals.length;
    sightsTrack.replaceChildren();
    for (let set = 0; set < 3; set++) {
      originals.forEach((card, idx) => {
        const node = set === 1 ? card : card.cloneNode(true);
        node.dataset.sightIndex = String(set * originalCount + idx);
        if (set !== 1) node.setAttribute('aria-hidden', 'true');
        sightsTrack.appendChild(node);
      });
    }
    sightCards = Array.from(sightsTrack.querySelectorAll('.sight-card'));
    activeSight = originalCount;
    let downX = null, swiped = false;
    sightsTrack.addEventListener('pointerdown', (e) => { downX = e.clientX; swiped = false; });
    sightsTrack.addEventListener('pointerup', (e) => {
      if (downX === null) return;
      const dx = e.clientX - downX; downX = null;
      if (Math.abs(dx) > 40) { swiped = true; moveSightSlider(dx < 0 ? 1 : -1); }
    });
    sightCards.forEach((card) => {
      card.addEventListener('click', () => {
        if (swiped) { swiped = false; return; }
        const idx = Number(card.dataset.sightIndex);
        if (Number.isFinite(idx)) { activeSight = idx; updateSightSlider(); }
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); }
        if (e.key === 'ArrowRight') { e.preventDefault(); moveSightSlider(1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); moveSightSlider(-1); }
      });
    });
    sightsTrack.addEventListener('transitionend', normalizeSightSlider);
  }

  // ---- film hook ----
  const filmFrames = [];
  let filmCtx = null, lastFrame = -1;
  function initFilm() {
    if (!FRAMES.count) return;
    root.classList.add('has-film');
    filmCtx = canvas.getContext('2d');
    for (let i = 0; i < FRAMES.count; i++) {
      const img = new Image();
      img.decoding = 'async';
      img.src = FRAMES.path.replace('%03d', String(i).padStart(3, '0'));
      filmFrames.push(img);
    }
  }
  function drawFilm(progress) {
    const i = Math.round(progress * (FRAMES.count - 1));
    const img = filmFrames[i];
    if (!img || !img.complete || i === lastFrame) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(G.vw * dpr), h = Math.round(G.vh * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const sc = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * sc, dh = img.naturalHeight * sc;
    filmCtx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    lastFrame = i;
  }
  function drawFrame(progress) {
    const s = progress * END;
    if (FRAMES.count) drawFilm(progress);
    applyScene(s, !FRAMES.count);
  }
  window.ROSE_A = { drawFrame, FRAMES, END };

  // ---- loop ----
  function update() {
    rafPending = false;
    targetScroll = getScrollDistance();
    if (!initialized || reduceMotion.matches) { smoothScroll = targetScroll; initialized = true; }
    else smoothScroll = lerp(smoothScroll, targetScroll, 0.14);
    if (Math.abs(smoothScroll - targetScroll) < 0.08) smoothScroll = targetScroll;
    mouseX = lerp(mouseX, targetMouseX, 0.12);
    mouseY = lerp(mouseY, targetMouseY, 0.12);
    if (Math.abs(mouseX - targetMouseX) < 0.001) mouseX = targetMouseX;
    if (Math.abs(mouseY - targetMouseY) < 0.001) mouseY = targetMouseY;

    drawFrame(smoothScroll / END);

    if (smoothScroll !== targetScroll || mouseX !== targetMouseX || mouseY !== targetMouseY) requestTick();
  }
  function requestTick() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(update);
  }

  // ---- images: hi-res on wide/HiDPI, boiler plate after first paint ----
  function loadImages() {
    const dpr = window.devicePixelRatio || 1;
    const wide = window.innerWidth * dpr > 1800 && window.innerWidth > window.innerHeight;
    if (wide) document.querySelectorAll('.scene-img[data-src-wide]').forEach((img) => { img.src = img.dataset.srcWide; });
    const plateWide = plate.offsetWidth * dpr > 1800;
    plate.querySelectorAll('img[data-src]').forEach((img) => {
      img.decoding = 'async';
      img.src = plateWide && img.dataset.srcWide ? img.dataset.srcWide : img.dataset.src;
    });
  }

  function jumpTo(which) {
    const at = { boiler: 4120, services: END - 60 }[which];
    if (at == null) return false;
    window.scrollTo({ top: section.offsetTop + at, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    return true;
  }

  function init() {
    setupSightSlider();
    measure();
    initFilm();
    updateSightSlider();
    pins.forEach((pin) => pin.addEventListener('click', () => openCard(pin)));
    cards.forEach((card) => card.querySelector('.pin-close').addEventListener('click', () => {
      const pin = openPin; closeCard(); if (pin) pin.focus();
    }));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCard(); });
    document.querySelectorAll('[data-jump]').forEach((a) => a.addEventListener('click', (e) => {
      if (jumpTo(a.dataset.jump)) e.preventDefault();
    }));
    document.querySelectorAll('.sight-prev').forEach((b) => b.addEventListener('click', () => moveSightSlider(-1)));
    document.querySelectorAll('.sight-next').forEach((b) => b.addEventListener('click', () => moveSightSlider(1)));
    window.addEventListener('scroll', requestTick, { passive: true });
    let rz = 0;
    window.addEventListener('resize', () => {
      cancelAnimationFrame(rz);
      rz = requestAnimationFrame(() => { measure(); updateSightSlider(); applyScene(smoothScroll, !FRAMES.count); requestTick(); });
    });
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      targetMouseX = e.clientX / window.innerWidth - 0.5;
      targetMouseY = e.clientY / window.innerHeight - 0.5;
      requestTick();
    }, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); requestTick(); });
    if (document.readyState === 'complete') setTimeout(loadImages, 150);
    else window.addEventListener('load', () => setTimeout(loadImages, 150));
    requestTick();
  }

  // season.js (in the head) reorders the service list on DOMContentLoaded; run after it.
  // (a deferred script runs while readyState is 'interactive', before DOMContentLoaded fires)
  if (document.readyState === 'complete') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
