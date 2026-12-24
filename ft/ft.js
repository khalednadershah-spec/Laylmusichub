/* LAY-L — I Guess the Fortune Teller Was Right…
   The site that already knows what you're about to do. */
(function () {
  'use strict';
  const FT = window.FT, FX = window.FTFX || { ok: false };
  const $ = (id) => document.getElementById(id);
  const qa = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;
  const T = FT.tracks;
  const mmss = (s) => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const lum = (h) => { const n = parseInt(h.slice(1), 16); return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255); };
  const onColor = (h) => { const L = lum(h); return (lum('#F9D9A6') + 0.05) / (L + 0.05) >= (L + 0.05) / (lum('#0E1319') + 0.05) ? '#F9D9A6' : '#0E1319'; };
  const inView = (el, m = 0) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.bottom > m && r.top < innerHeight - m && r.width > 0; };
  const totalSecs = T.reduce((a, t) => { const [m, s] = t.len.split(':').map(Number); return a + m * 60 + s; }, 0);

  /* ================================================================ audio + analyser */
  const player = $('player');
  const AU = (window.FTAudio = { on: false, level: 0, bass: 0, beat: 0 });
  let actx = null, an = null, fbin = null, bassAvg = 0.2;
  function ensureAudio() {
    if (actx) { if (actx.state === 'suspended') actx.resume(); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      actx = new C(); const src = actx.createMediaElementSource(player);
      an = actx.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = 0.78;
      src.connect(an); an.connect(actx.destination); fbin = new Uint8Array(an.frequencyBinCount);
    } catch (e) { actx = null; an = null; }
  }
  (function tick() {
    if (an && !player.paused) {
      an.getByteFrequencyData(fbin);
      const hz = actx.sampleRate / an.fftSize, nb = Math.max(2, Math.round(160 / hz));
      let b = 0; for (let i = 1; i <= nb; i++) b += fbin[i]; b /= nb * 255;
      let l = 0; for (let i = 0; i < fbin.length; i += 2) l += fbin[i]; l /= (fbin.length / 2) * 255;
      AU.bass += (b - AU.bass) * 0.35; AU.level += (l - AU.level) * 0.2;
      bassAvg = bassAvg * 0.97 + b * 0.03;
      if (b > bassAvg * 1.25 && b > 0.32 && AU.beat < 0.25) AU.beat = 1;
      AU.beat *= 0.88; AU.on = true;
    } else { AU.bass *= 0.9; AU.level *= 0.9; AU.beat *= 0.85; AU.on = false; }
    root.style.setProperty('--bass', (reduce ? 0 : AU.bass).toFixed(3));
    requestAnimationFrame(tick);
  })();

  /* ================================================================ the player */
  let cur = null, queue = null, qPos = 0, everPlayed = false, seeking = false;
  const pl = $('pl');
  function plSet(i) {
    const t = T[i];
    $('plCardImg').src = t.card; $('plCardImg').alt = 'Card ' + t.num + ': ' + t.title;
    $('plTitle').textContent = t.title;
    $('plK').textContent = queue ? 'Your fortune · ' + (qPos + 1) + ' of ' + queue.length : 'Now reading · ' + t.num;
    pl.classList.remove('idle');
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: 'LAY-L', album: 'I Guess the Fortune Teller Was Right…', artwork: [{ src: new URL(t.card, location.href).href, sizes: t.cw + 'x' + t.ch, type: 'image/webp' }] });
      } catch (e) {}
    }
  }
  function play(i, at, opts = {}) {
    if (!opts.keepQueue) { queue = null; qPos = 0; }
    ensureAudio();
    const changed = cur !== i;
    cur = i; everPlayed = true; plSet(i);
    if (changed || !player.src) { player.src = T[i].audio; kReset(); }
    if (at) player.addEventListener('loadedmetadata', () => { player.currentTime = at; }, { once: true });
    else if (!changed && player.ended) player.currentTime = 0;
    player.play().catch(() => {});
    if (LP.open) lpBuild(LP.song === i || LP.follow ? i : LP.song);
    renderCards(); refreshVision(); fxPrefer();
    if (FX.ok) FX.setPlaying(FX.current() && FX.current().dataset.i == i);
  }
  function toggle() {
    if (cur === null) { play(0); return; }
    ensureAudio();
    if (player.paused) player.play().catch(() => {}); else player.pause();
  }
  function next(d = 1) {
    if (queue) { qPos += d; if (qPos >= 0 && qPos < queue.length) { play(queue[qPos], 0, { keepQueue: true }); return; } const last = queue[Math.min(queue.length - 1, Math.max(0, qPos - d))]; queue = null; play((last + (d > 0 ? 1 : T.length - 1)) % T.length); return; }
    play(cur === null ? 0 : (cur + d + T.length) % T.length);
  }
  player.addEventListener('ended', () => next(1));
  player.addEventListener('play', () => { $('plPlay').setAttribute('aria-label', 'Pause'); $('plPlay').innerHTML = ICON.pause; ensureAudio(); if (!K.raf) K.raf = requestAnimationFrame(kTick); refreshVision(); renderCards(); });
  player.addEventListener('pause', () => { $('plPlay').setAttribute('aria-label', 'Play'); $('plPlay').innerHTML = ICON.play; refreshVision(); renderCards(); });
  player.addEventListener('timeupdate', plProg);
  player.addEventListener('loadedmetadata', () => { plProg(); kReset(); if (LP.open && LP.song === cur) { lpBuild(cur); lpTick(true); } });
  player.addEventListener('seeked', () => { K.line = -2; LP.line = -2; kTick(); });
  function plProg() {
    const d = player.duration || 0, c = player.currentTime || 0, f = d ? c / d : 0;
    $('plCur').textContent = mmss(c); $('plDur').textContent = d ? mmss(d) : (cur !== null ? T[cur].len : '0:00');
    if (!seeking) { $('plFill').style.width = f * 100 + '%'; $('plMoon').style.left = f * 100 + '%'; }
    $('plSeek').setAttribute('aria-valuenow', Math.round(c)); $('plSeek').setAttribute('aria-valuemax', Math.round(d)); $('plSeek').setAttribute('aria-valuetext', mmss(c) + ' of ' + mmss(d));
  }
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.5h4v15h-4zm7 0h4v15h-4z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h2.5v14H6zm3.5 7L19 5v14z"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 5H18v14h-2.5zM5 5l9.5 7L5 19z"/></svg>',
  };
  $('plPlay').innerHTML = ICON.play; $('plPrev').innerHTML = ICON.prev; $('plNext').innerHTML = ICON.next;
  $('plPlay').addEventListener('click', toggle);
  $('plPrev').addEventListener('click', () => { if (cur !== null && player.currentTime > 4) { player.currentTime = 0; return; } next(-1); });
  $('plNext').addEventListener('click', () => next(1));
  $('plCard').addEventListener('click', () => { if (cur === null) return; openVision(cur, true); $('spread').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
  (function seekbar() {
    const s = $('plSeek');
    const at = (e) => { const r = s.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); };
    s.addEventListener('pointerdown', (e) => { if (cur === null || !player.duration) return; seeking = true; s.setPointerCapture(e.pointerId); const f = at(e); $('plFill').style.width = f * 100 + '%'; $('plMoon').style.left = f * 100 + '%'; });
    s.addEventListener('pointermove', (e) => { if (!seeking) return; const f = at(e); $('plFill').style.width = f * 100 + '%'; $('plMoon').style.left = f * 100 + '%'; });
    s.addEventListener('pointerup', (e) => { if (!seeking) return; seeking = false; player.currentTime = at(e) * player.duration; });
    s.addEventListener('keydown', (e) => { if (cur === null || !player.duration) return; const k = { ArrowRight: 5, ArrowLeft: -5, PageUp: 30, PageDown: -30 }[e.key]; if (k) { e.preventDefault(); player.currentTime = Math.min(player.duration, Math.max(0, player.currentTime + k)); } if (e.key === 'Home') player.currentTime = 0; });
  })();
  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.setActionHandler('play', () => toggle());
      navigator.mediaSession.setActionHandler('pause', () => player.pause());
      navigator.mediaSession.setActionHandler('previoustrack', () => next(-1));
      navigator.mediaSession.setActionHandler('nexttrack', () => next(1));
      navigator.mediaSession.setActionHandler('seekto', (d) => { player.currentTime = d.seekTime; });
    } catch (e) {}
  }
  const plH = () => root.style.setProperty('--pl-h', Math.round(pl.getBoundingClientRect().height + 14) + 'px');
  addEventListener('resize', plH);

  /* ================================================================ karaoke + the lyrics reader */
  const K = { line: -1, word: -1, raf: 0, data: null };
  function kFind(a, t, get) { let lo = 0, hi = a.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (get(a[m]) <= t) { r = m; lo = m + 1; } else hi = m - 1; } return r; }
  function kReset() {
    K.line = -2; K.word = -1; K.data = cur === null ? null : (window.LYRICS_SYNC || {})[cur] || null;
    $('karaoke').hidden = !K.data; $('kLine').innerHTML = ''; $('kNext').textContent = ''; $('kLine').className = '';
    plH();
  }
  function kTick() {
    K.raf = 0; if (!K.data) { lpTick(false); return; }
    const t = player.currentTime, L = K.data, kl = $('kLine');
    let li = kFind(L, t + 0.05, (l) => l.t), show = li, gap = false;
    if (li < 0 || t > L[li].e) { const nx = li + 1; if (nx < L.length && L[nx].t - t < 1.8) show = nx; else gap = true; }
    const key = gap ? 'gap' + li : show;
    if (key !== K.line) {
      K.line = key; K.word = -2;
      if (gap) { kl.className = 'gap'; kl.textContent = '♪'; } else { kl.className = ''; kl.innerHTML = L[show].w.map((w) => '<span>' + esc(w[0]) + '</span>').join(' '); }
      const nx = L[gap ? li + 1 : show + 1]; $('kNext').textContent = nx ? nx.w.map((w) => w[0]).join(' ') : '';
    }
    if (!gap) {
      const ws = L[show].w, wi = t < ws[0][1] - 0.05 ? -1 : kFind(ws, t + 0.05, (w) => w[1]);
      if (wi !== K.word) { K.word = wi; const sp = kl.children; for (let k = 0; k < sp.length; k++) sp[k].className = k < wi ? 'on' : k === wi ? 'now' : ''; }
    }
    lpTick(false);
    if (!player.paused) K.raf = requestAnimationFrame(kTick);
  }
  const LP = { open: false, song: null, follow: true, line: -1, word: -2, userAt: 0 };
  function lpBuild(i) {
    LP.song = i; const t = T[i]; const sync = (window.LYRICS_SYNC || {})[i]; const text = (window.LYRICS_TEXT || {})[i];
    $('lypNum').textContent = t.num; $('lypTitle').textContent = t.title; $('lypFull').href = 'lyrics.html#' + t.slug;
    const live = i === cur && !!sync;
    const b = $('lypBody'); b.classList.toggle('static', !live);
    if (sync) b.innerHTML = sync.map((l, k) => '<p data-i="' + k + '"' + (k && l.t - sync[k - 1].e > 1.5 ? ' class="gapb"' : '') + '>' + (live ? l.w.map((w) => '<span>' + esc(w[0]) + '</span>').join(' ') : esc(l.w.map((w) => w[0]).join(' '))) + '</p>').join('');
    else if (text) b.innerHTML = text.map((l, k) => (l ? '<p' + (k && !text[k - 1] ? ' class="gapb"' : '') + '>' + esc(l) + '</p>' : '')).join('');
    else b.innerHTML = '<p>No lyrics for this one.</p>';
    LP.line = -1; LP.word = -2; b.scrollTop = 0;
  }
  function lpOpen(on, i) {
    LP.open = on; $('lyPanel').hidden = !on; $('plLyrics').setAttribute('aria-expanded', String(on));
    if (on) { plH(); LP.follow = i === undefined; lpBuild(i === undefined ? (cur === null ? 0 : cur) : i); LP.userAt = 0; lpTick(true); $('lyClose').focus({ preventScroll: true }); }
  }
  function lpTick(force) {
    if (!LP.open || LP.song !== cur || !K.data) return;
    const t = player.currentTime, L = K.data, ps = $('lypBody').children;
    const li = kFind(L, t + 0.05, (l) => l.t);
    if (li !== LP.line || force) {
      for (let k = 0; k < ps.length; k++) { ps[k].classList.toggle('past', k < li); ps[k].classList.toggle('cur', k === li); if (k !== li) for (const sp of ps[k].children) sp.className = ''; }
      LP.line = li; LP.word = -2;
      if (li >= 0 && Date.now() - LP.userAt > 4000) { const p = ps[li], b = $('lypBody'); b.scrollTo({ top: p.offsetTop - b.clientHeight * 0.4, behavior: force || reduce ? 'auto' : 'smooth' }); }
    }
    if (li >= 0) { const ws = L[li].w, wi = kFind(ws, t + 0.05, (w) => w[1]); if (wi !== LP.word) { LP.word = wi; const sp = ps[li].children; for (let k = 0; k < sp.length; k++) sp[k].className = k < wi ? 'on' : k === wi ? 'now' : ''; } }
  }
  ['wheel', 'touchmove'].forEach((ev) => $('lypBody').addEventListener(ev, () => { LP.userAt = Date.now(); }, { passive: true }));
  $('lypBody').addEventListener('click', (e) => { const p = e.target.closest('p[data-i]'); if (!p || LP.song !== cur || !K.data) return; player.currentTime = Math.max(0, K.data[+p.dataset.i].t - 0.15); LP.userAt = 0; if (player.paused) player.play().catch(() => {}); });
  $('plLyrics').addEventListener('click', () => lpOpen(!LP.open));
  $('lyClose').addEventListener('click', () => { lpOpen(false); $('plLyrics').focus(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && LP.open) { lpOpen(false); $('plLyrics').focus(); } });

  /* ================================================================ header */
  (function header() {
    const top = $('top'); let lastY = scrollY;
    addEventListener('scroll', () => {
      const y = scrollY; top.classList.toggle('solid', y > 40);
      if (!top.classList.contains('open')) top.classList.toggle('hide', y > lastY && y > 300);
      lastY = y;
    }, { passive: true });
    $('menuBtn').addEventListener('click', () => { const o = !top.classList.contains('open'); top.classList.toggle('open', o); $('menuBtn').setAttribute('aria-expanded', String(o)); document.body.classList.toggle('locked', o); });
    qa('#nav a').forEach((a) => a.addEventListener('click', (e) => {
      if (a.dataset.navlyrics !== undefined && cur !== null && !player.paused) { e.preventDefault(); lpOpen(true); }
      top.classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false'); document.body.classList.remove('locked');
    }));
    const secs = qa('main section[id]'); const links = qa('#nav a[data-sec]');
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) links.forEach((l) => l.setAttribute('aria-current', String(l.dataset.sec === en.target.id))); }), { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach((s) => io.observe(s));
  })();

  /* ================================================================ the opening */
  const gate = $('gate'), main = $('main');
  let gateGL = null, gateBusy = false;
  function gateLayout() {
    if (!gateGL) return;
    const gr = $('gateGlass').getBoundingClientRect(), tr = $('gateTitle').getBoundingClientRect(), cr = $('gateGL').getBoundingClientRect();
    gateGL.st.ball = [gr.left - cr.left + gr.width / 2, gr.top - cr.top + gr.height / 2, gr.width / 2];
    gateGL.st.tr = [tr.left - cr.left, tr.top - cr.top, tr.width, tr.height];
  }
  function openGate(first) {
    gate.hidden = false; gate.classList.remove('leaving', 'gone', 'ready'); $('gateStage').style.transform = '';
    $('gateQ').textContent = 'Would you like to know?'; gate.dataset.knew = '';
    document.body.classList.add('locked'); main.inert = true; $('top').inert = true; pl.inert = true;
    const v = $('gateVid'); v.play().catch(() => {});
    if (FX.gate && !gateGL) gateGL = FX.gate($('gateGL'), v, $('gateTitle'));
    gate.classList.toggle('gl', !!gateGL);
    requestAnimationFrame(() => { gateLayout(); gate.classList.add('ready'); });
    if (gateGL) { const t0 = performance.now(), D = reduce ? 10 : 2800; (function em(now) { const k = Math.min(1, (now - t0) / D); gateGL.st.emerge = 1 - Math.pow(1 - k, 3); if (k < 1 && gateGL) requestAnimationFrame(em); })(t0); }
    setTimeout(() => { if (!gate.hidden) $('gateQ').focus({ preventScroll: true, focusVisible: false }); }, reduce ? 50 : 1500);
    if (!first) gateBusy = false;
  }
  addEventListener('resize', gateLayout);
  /* it knows: heading for the button changes the question */
  (function anticipate() {
    let px = 0, py = 0, pt = 0;
    gate.addEventListener('pointermove', (e) => {
      if (gateGL) { const cr = $('gateGL').getBoundingClientRect(); gateGL.st.mouse = [e.clientX - cr.left, e.clientY - cr.top]; }
      const now = performance.now(), dt = Math.max(1, now - pt), vx = (e.clientX - px) / dt, vy = (e.clientY - py) / dt; px = e.clientX; py = e.clientY; pt = now;
      if (gate.dataset.knew || !gate.classList.contains('ready')) return;
      const b = $('gateQ').getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      const dx = cx - e.clientX, dy = cy - e.clientY, dist = Math.hypot(dx, dy), sp = Math.hypot(vx, vy);
      const toward = sp > 0.25 && (dx * vx + dy * vy) / (dist * sp + 1e-6) > 0.85;
      if (dist < 260 && toward) { gate.dataset.knew = '1'; $('gateQ').textContent = 'You already know.'; }
    });
  })();
  function enter() {
    if (gateBusy || gate.hidden) return; gateBusy = true;
    try { sessionStorage.setItem('ft.gate', '1'); } catch (e) {}
    const stage = $('gateStage'), glass = $('gateGlass');
    const gr = glass.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    const cx = gr.left + gr.width / 2, cy = gr.top + gr.height / 2, R0 = gr.width / 2;
    stage.style.transformOrigin = (cx - sr.left) + 'px ' + (cy - sr.top) + 'px';
    const far = Math.max(Math.hypot(cx, cy), Math.hypot(innerWidth - cx, cy), Math.hypot(cx, innerHeight - cy), Math.hypot(innerWidth - cx, innerHeight - cy));
    const smax = (far / R0) * 1.25;
    $('reading').scrollIntoView({ behavior: 'instant' });
    gate.classList.add('leaving');
    const D = reduce ? 300 : 1500, t0 = performance.now();
    let arrived = false;
    (function step(now) {
      const k = Math.min(1, (now - t0) / D), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      const s = reduce ? 1 : 1 + (smax - 1) * Math.pow(k, 2.4);
      stage.style.transform = 'scale(' + s.toFixed(4) + ')';
      if (gateGL) { gateGL.st.ball = [cx - $('gateGL').getBoundingClientRect().left, cy, R0 * s]; gateGL.st.expand = e; }
      gate.style.opacity = String(1 - Math.max(0, (k - 0.55) / 0.45));
      if (!arrived && k > 0.38) { arrived = true; main.classList.add('arriving'); }
      if (k < 1) requestAnimationFrame(step);
      else {
        gate.hidden = true; gate.style.opacity = ''; stage.style.transform = '';
        if (gateGL) { gateGL.stop(); gateGL = null; }
        $('gateVid').pause();
        document.body.classList.remove('locked'); main.inert = false; $('top').inert = false; pl.inert = false;
        setTimeout(() => main.classList.remove('arriving'), 1700);
        revealReading(true); $('drawKick').focus({ preventScroll: true, focusVisible: false }); gateBusy = false; fxPrefer();
      }
    })(t0);
  }
  $('gateQ').addEventListener('click', enter);
  gate.addEventListener('keydown', (e) => { if (e.key === 'Escape') enter(); if (e.key === 'Tab') { e.preventDefault(); $('gateQ').focus(); } });
  $('ballBtn').addEventListener('click', () => { scrollTo({ top: 0, behavior: 'instant' }); openGate(false); });

  /* ================================================================ the hero (when the ball has already been opened this visit) */
  $('heroVid').play().catch(() => {});

  /* ================================================================ the reading */
  let drawn = Math.floor(Math.random() * T.length); const deck = [];
  const WHISPERS = ['Before you ask: it’s random. Mostly.', 'It picked you first.', 'Draw again. It still knew.', 'The ball has a favourite. It won’t say which.', 'You were going to press that.'];
  function renderDrawn() {
    const t = T[drawn], img = $('drawImg');
    img.src = t.card; img.width = t.cw; img.height = t.ch; img.alt = 'Tarot card ' + t.num + ': ' + t.title + '. ' + t.alt;
    $('draw').classList.toggle('wide', t.cw / t.ch > 0.55);
    $('drawLine').innerHTML = '“' + t.line.split(' ').map((w, k) => '<span class="w" style="transition-delay:' + k * 55 + 'ms">' + esc(w) + '</span>').join(' ') + '”';
    $('drawMeta').textContent = 'From track ' + t.num + ', ' + t.title + ' · ' + t.len;
    $('drawHost').dataset.i = drawn;
  }
  function revealReading(first) {
    const q = $('drawLine'); q.classList.remove('in'); void q.offsetWidth; requestAnimationFrame(() => q.classList.add('in'));
    const w = $('drawWhisper'); w.classList.remove('on'); w.textContent = first ? 'The crystal ball chose before you arrived.' : WHISPERS[Math.floor(Math.random() * WHISPERS.length)];
    setTimeout(() => w.classList.add('on'), first ? 1400 : 900);
  }
  function drawNext() {
    if (!deck.length) { for (let i = 0; i < T.length; i++) if (i !== drawn) deck.push(i); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } }
    drawn = deck.pop(); const c = $('drawCard');
    if (reduce) { renderDrawn(); revealReading(); fxPrefer(true); return; }
    c.classList.add('flip');
    setTimeout(() => { renderDrawn(); c.style.setProperty('--tilt', (Math.random() * 8 - 4).toFixed(1) + 'deg'); c.classList.remove('flip'); revealReading(); fxPrefer(true); }, 300);
  }

  /* ================================================================ lyric strip */
  (function marquee() {
    const run = (hidden) => '<div class="mq-run"' + (hidden ? ' aria-hidden="true"' : '') + '>' + FT.marquee.map(([l, i, at]) => '<button type="button" class="mq-l" data-song="' + i + '" data-at="' + at + '"' + (hidden ? ' tabindex="-1"' : '') + ' aria-label="Play ' + esc(T[i].title) + ' from “' + esc(l) + '”">' + esc(l) + '</button><span class="mq-s" aria-hidden="true">✦</span>').join('') + '</div>';
    $('mqTrack').innerHTML = run(false) + run(true);
    $('mq').addEventListener('click', (e) => { const b = e.target.closest('.mq-l'); if (!b) return; play(+b.dataset.song, +b.dataset.at || 0); qa('.mq-l').forEach((x) => x.classList.toggle('on', x.textContent === b.textContent)); });
  })();

  /* ================================================================ the spread */
  const ROT = [-4, 2.5, -1.5, 3.5, -2.5, 1.5, -3, 2], LIFT = [0, 34, -8, 22, 6, 40, -4, 18];
  let openCard = null, shownVision = null, visionScroll = false, visionCols = 0;
  function renderCards() {
    const cards = qa('#cards .card');
    if (!cards.length) {
      $('cards').innerHTML = T.map((t, i) => {
        const k = (t.cw / t.ch) / (600 / 1289);
        return '<button type="button" class="card" data-i="' + i + '" aria-expanded="false" aria-label="' + esc(t.title) + ', track ' + t.num + '. Show its artwork" style="--r:' + ROT[i % 8] + 'deg;--y:' + LIFT[(i + 3) % 8] + 'px;--k:' + (Math.abs(k - 1) < 0.1 ? 1 : k.toFixed(3)) + '">'
          + '<span class="card-knew" aria-hidden="true">(knew it)</span><span class="card-face"><img src="' + t.card + '" alt="" width="' + t.cw + '" height="' + t.ch + '" loading="lazy" decoding="async"><span class="fx-host" data-i="' + i + '"></span></span>'
          + '<span class="card-cap">' + esc(t.title) + '</span></button>';
      }).join('');
      return renderCards();
    }
    cards.forEach((c, i) => { const on = i === cur && !player.paused; c.classList.toggle('on', on); c.querySelector('.card-cap').textContent = (i === cur ? (player.paused ? 'Paused · ' : 'Playing · ') : '') + T[i].title; c.setAttribute('aria-expanded', String(i === openCard)); });
  }
  function placeVision() {
    qa('#cards .vision').forEach((v) => v.remove());
    if (openCard === null) { shownVision = null; return; }
    const g = $('cards'), cards = qa('#cards .card');
    const cols = getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
    const end = Math.min(cards.length - 1, Math.floor(openCard / cols) * cols + cols - 1);
    const t = T[openCard], v = document.createElement('div');
    v.className = 'vision' + (shownVision === openCard ? ' still' : ''); shownVision = openCard; visionCols = cols;
    v.setAttribute('role', 'region'); v.setAttribute('aria-label', t.title + ', the artwork'); v.id = 'vision';
    v.style.setProperty('--c', t.color); v.style.setProperty('--fg', onColor(t.color));
    const playing = openCard === cur && !player.paused;
    v.innerHTML = '<div class="vision-art"><img src="' + t.art + '" alt="' + esc(t.title + ': ' + t.alt) + '" width="1400" height="788"></div>'
      + '<div class="vision-cap"><span class="vision-no">Track ' + t.num + ' · ' + t.len + '</span><span class="vision-t">' + esc(t.title) + '</span><span class="vision-q">“' + esc(t.line) + '”</span>'
      + '<span class="vision-acts"><button type="button" class="vb vb-main" data-act="vPlay" data-i="' + openCard + '">' + (playing ? 'Pause' : openCard === cur ? 'Play' : cur !== null && !player.paused ? 'Play this instead' : 'Play') + '</button>'
      + '<button type="button" class="vb" data-act="vLyrics" data-i="' + openCard + '">Lyrics</button><button type="button" class="vb" data-act="vClose">Close</button></span></div>';
    cards[end].after(v);
    const gr = g.getBoundingClientRect(), cr = cards[openCard].getBoundingClientRect();
    const x = ((cr.left + cr.width / 2 - gr.left) / gr.width) * 100; v.style.setProperty('--x', x.toFixed(2) + '%'); v.style.setProperty('--cx', x.toFixed(2) + '%');
    if (visionScroll) {
      visionScroll = false;
      let y = 0; for (let el = v; el; el = el.offsetParent) y += el.offsetTop;
      const bar = pl.offsetHeight + 24, pad = 24, h = v.offsetHeight;
      let to = scrollY; if (h > innerHeight - bar - 2 * pad || y - pad - 70 < scrollY) to = y - pad - 70; else if (y + h > scrollY + innerHeight - bar - pad) to = y + h - (innerHeight - bar - pad);
      if (Math.abs(to - scrollY) > 2) scrollTo({ top: to, behavior: reduce ? 'auto' : 'smooth' });
    }
  }
  function openVision(i, scroll) { openCard = i; visionScroll = !!scroll; shownVision = null; renderCards(); placeVision(); }
  function refreshVision() { if (openCard === null) return; const b = document.querySelector('#vision [data-act="vPlay"]'); if (!b) return; const i = +b.dataset.i; b.textContent = i === cur && !player.paused ? 'Pause' : i === cur ? 'Play' : cur !== null && !player.paused ? 'Play this instead' : 'Play'; }
  let visT = 0; addEventListener('resize', () => { if (openCard === null) return; clearTimeout(visT); visT = setTimeout(() => { const c = getComputedStyle($('cards')).gridTemplateColumns.split(' ').filter(Boolean).length; if (c !== visionCols) { shownVision = openCard; placeVision(); } }, 150); });
  $('cards').addEventListener('click', (e) => {
    const c = e.target.closest('.card'); if (!c) return;
    const i = +c.dataset.i;
    if (openCard === i) { openCard = null; renderCards(); placeVision(); return; }
    const knew = c.querySelector('.card-knew'); if (knew && Math.random() < 0.34) { knew.classList.add('on'); setTimeout(() => knew.classList.remove('on'), 1600); }
    openVision(i, true);
    if (!everPlayed) play(i);
    if (FX.ok) { FX.click(); fxAttachCard(i, true); }
  });

  /* the big title above the spread: the song you point at, and what it really says */
  const mt = $('mtInner'); let mtSong = -1, mtTimer = 0;
  function mtSet(i) {
    if (i === mtSong) return; mtSong = i; clearTimeout(mtTimer);
    const t = i < 0 ? null : T[i];
    const text = t ? t.title : 'Thirteen cards'; const num = t ? t.num : '';
    mt.innerHTML = (num ? '<span class="mt-num">' + num + '</span>' : '') + [...text].map((ch) => (ch === ' ' ? '<span class="ch sp"> </span>' : '<span class="ch">' + esc(ch) + '</span>')).join('');
    mtFit(); $('mtSub').textContent = t ? 'Track ' + t.num + ' · ' + t.len + ' — “' + t.line + '”' : 'Point at one. Or don’t. We’ll know either way.';
    if (!reduce) qa('.ch', mt).forEach((s, k) => s.animate([{ opacity: 0, transform: 'translateY(.3em)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: k * 14, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
    if (t && t.anagram) mtTimer = setTimeout(() => mtMorph(t), 1300);
  }
  function mtFit() { mt.style.transform = ''; const w = mt.scrollWidth, W = $('mt').clientWidth; if (w > W) mt.style.transform = 'scale(' + (W / w).toFixed(3) + ')'; }
  function mtMorph(t) {
    if (reduce || mtSong !== t.i) return;
    const olds = qa('.ch:not(.sp)', mt), oldR = olds.map((o) => o.getBoundingClientRect()), base = $('mt').getBoundingClientRect();
    const num = mt.querySelector('.mt-num'); const used = new Set();
    mt.innerHTML = (num ? num.outerHTML : '') + [...t.anagram].map((ch) => (ch === ' ' ? '<span class="ch sp"> </span>' : '<span class="ch">' + esc(ch) + '</span>')).join('');
    mtFit();
    qa('.ch:not(.sp)', mt).forEach((s, k) => {
      const j = olds.findIndex((o, idx) => !used.has(idx) && o.textContent === s.textContent); const r = s.getBoundingClientRect();
      if (j >= 0) { used.add(j); s.animate([{ transform: 'translate(' + (oldR[j].left - r.left) + 'px,' + (oldR[j].top - r.top) + 'px)' }, { transform: 'none' }], { duration: 950, delay: k * 22, easing: 'cubic-bezier(.75,0,.2,1)', fill: 'backwards' }); }
      else s.animate([{ opacity: 0, transform: 'translateY(-.7em) rotate(-10deg)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 420 + k * 30, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    });
    olds.forEach((o, idx) => {
      if (used.has(idx)) return; const g = o.cloneNode(true), r = oldR[idx];
      Object.assign(g.style, { position: 'absolute', left: r.left - base.left + 'px', top: r.top - base.top + 'px', margin: 0 }); $('mt').appendChild(g);
      g.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(.8em) rotate(12deg)' }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).onfinish = () => g.remove();
    });
    $('mtSub').textContent = t.title + ' … or ' + t.anagram.toLowerCase().replace(/^./, (c) => c.toUpperCase()) + '?';
  }
  $('cards').addEventListener('pointerover', (e) => { const c = e.target.closest('.card'); if (c) mtSet(+c.dataset.i); });
  $('cards').addEventListener('focusin', (e) => { const c = e.target.closest('.card'); if (c) mtSet(+c.dataset.i); });
  addEventListener('resize', mtFit);

  /* ================================================================ which card is alive right now */
  let hoverCard = null, fxT = 0;
  function fxHostFor(i) { return document.querySelector('#cards .card[data-i="' + i + '"] .fx-host'); }
  function fxAttachCard(i, hover) { const h = fxHostFor(i); if (h && FX.ok) { FX.attach(h, T[i].card, i, { hover, playing: i === cur }); } }
  function fxPrefer(force) {
    if (!FX.ok || !gate.hidden) return;
    clearTimeout(fxT);
    fxT = setTimeout(() => {
      if (hoverCard !== null) return;
      const ph = cur !== null ? fxHostFor(cur) : null;
      const cands = [];
      if (ph && inView(ph, 60)) cands.push([ph, cur]);
      if (inView($('drawHost'), 60)) cands.push([$('drawHost'), drawn]);
      const pick = cands[0];
      if (pick) { if (force || FX.current() !== pick[0]) FX.attach(pick[0], T[pick[1]].card, pick[1], { playing: pick[1] === cur }); }
      else if (FX.current()) FX.detach();
    }, force ? 0 : 120);
  }
  if (FX.ok) {
    $('cards').addEventListener('pointerenter', (e) => {}, true);
    $('cards').addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse') return; const c = e.target.closest('.card'); if (!c) return;
      const i = +c.dataset.i; if (hoverCard === i) return; hoverCard = i; fxAttachCard(i, true);
    });
    $('cards').addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; hoverCard = null; FX.hover(false); setTimeout(() => fxPrefer(), 700); });
    $('cards').addEventListener('pointerout', (e) => { if (e.pointerType !== 'mouse') return; const to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.card'); if (!to) { hoverCard = null; FX.hover(false); } });
    addEventListener('pointermove', (e) => FX.pointer(e.clientX, e.clientY), { passive: true });
    addEventListener('pointerdown', (e) => { const h = FX.current(); if (h && h.parentNode && h.parentNode.contains(e.target)) FX.click(); }, { passive: true });
    addEventListener('scroll', () => fxPrefer(), { passive: true });
  }

  /* ================================================================ your fortune */
  const FO = { picks: [], pred: Math.floor(Math.random() * T.length), busy: false, shared: false };
  const POS = ['What you knew', 'What you ignored', 'What you know now'];
  function foBack() { return '<span class="back-face"><img src="brand/layl-logo-2027.webp" alt="" width="640" height="260"></span>'; }
  function foDeckRender() {
    const n = T.length, deckEl = $('foDeck');
    deckEl.innerHTML = Array.from({ length: n }, (_, k) => '<button type="button" class="fo-back" data-k="' + k + '" style="--a:' + ((k - (n - 1) / 2) * 8.5).toFixed(1) + 'deg" aria-label="Face-down card ' + (k + 1) + ' of ' + n + '">' + foBack() + '</button>').join('');
    deckEl.classList.remove('done');
  }
  function foReset() {
    FO.picks = []; FO.pred = Math.floor(Math.random() * T.length); FO.shared = false;
    qa('.fo-slot').forEach((s, k) => { s.querySelector('.fo-place').innerHTML = 'Card ' + (k + 1); s.querySelector('.fo-place').classList.remove('filled'); const r = s.querySelector('.fo-read'); r.classList.remove('on'); r.innerHTML = ''; });
    $('foPred').innerHTML = '<span class="flipper">' + foBack() + '<span class="front"></span></span>'; $('foPred').classList.remove('shown');
    $('foPredText').textContent = 'I wrote my prediction down before you arrived. It stays sealed until your third card.';
    $('foAfter').hidden = true; $('foNudge').textContent = ''; foDeckRender();
    if (location.hash.startsWith('#fortune=')) history.replaceState(null, '', location.pathname + location.search);
  }
  function foChoose() {
    const k = FO.picks.length; if (k === 2) return FO.pred;
    const pool = T.map((t) => t.i).filter((i) => i !== FO.pred && !FO.picks.includes(i));
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function foReveal(slot, i, animateFrom) {
    const t = T[i], place = qa('.fo-slot')[slot].querySelector('.fo-place'), read = qa('.fo-slot')[slot].querySelector('.fo-read');
    place.classList.add('filled');
    place.innerHTML = '<span class="fo-card"><span class="flipper">' + foBack() + '<span class="front"><img src="' + t.card + '" alt="Card ' + t.num + ': ' + esc(t.title) + '"></span></span></span>';
    const card = place.querySelector('.fo-card');
    if (animateFrom && !reduce) {
      const to = place.getBoundingClientRect();
      card.animate([{ transform: 'translate(' + (animateFrom.left - to.left) + 'px,' + (animateFrom.top - to.top) + 'px) scale(' + (animateFrom.width / to.width).toFixed(3) + ')', transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: 750, easing: 'cubic-bezier(.75,0,.2,1)' });
    }
    setTimeout(() => card.classList.add('shown'), reduce ? 0 : 700);
    read.innerHTML = '<span class="fo-song">' + t.num + ' · ' + esc(t.title) + '</span><p class="fo-lyric">“' + t.excerpt.map(esc).join(' / ') + '”</p><p class="fo-int">' + esc(t.fortune[slot]) + '</p>';
    setTimeout(() => read.classList.add('on'), reduce ? 0 : 1300);
  }
  $('foDeck').addEventListener('click', (e) => {
    const b = e.target.closest('.fo-back'); if (!b || FO.busy || FO.picks.length >= 3) return;
    FO.busy = true; const slot = FO.picks.length, i = foChoose(); FO.picks.push(i);
    const from = b.getBoundingClientRect(); b.classList.add('taken');
    foReveal(slot, i, from);
    const nudges = ['', 'One more, then the third. You already feel which one.', 'The third card has been waiting for you specifically.'];
    $('foNudge').textContent = nudges[FO.picks.length] || '';
    setTimeout(() => {
      FO.busy = false;
      if (FO.picks.length === 3) {
        $('foDeck').classList.add('done'); $('foNudge').textContent = '';
        const p = T[FO.pred]; $('foPred').querySelector('.front').innerHTML = '<img src="' + p.card + '" alt="My prediction: card ' + p.num + ', ' + esc(p.title) + '">';
        setTimeout(() => { $('foPred').classList.add('shown'); $('foPredText').innerHTML = 'Sealed before you chose: <strong>' + p.num + ' · ' + esc(p.title) + '</strong>. I knew.'; $('foAfter').hidden = false; history.replaceState(null, '', '#fortune=' + FO.picks.map((x) => x + 1).join('-')); }, reduce ? 0 : 1600);
      }
    }, reduce ? 50 : 900);
  });
  function foShared(ids) {
    foReset(); FO.shared = true; FO.picks = ids.slice(0, 3);
    FO.picks.forEach((i, s) => foReveal(s, i, null)); $('foDeck').classList.add('done');
    $('foPred').classList.add('shown'); $('foPred').querySelector('.front').innerHTML = '<img src="' + T[FO.picks[2]].card + '" alt="">';
    $('foPredText').textContent = 'Someone’s fortune, passed on to you. Draw your own below.'; $('foAfter').hidden = false;
  }

  /* ================================================================ the readers */
  $('members').outerHTML = FT.members.map((m, i) => '<div class="member" style="--r:' + (i % 2 ? 1.5 : -1.5) + 'deg;--ar:' + m.ar + '"><div class="member-face"><img src="' + m.img + '" alt="' + esc(m.alt) + '" width="' + m.w + '" height="' + m.h + '" loading="lazy" decoding="async"></div><span class="member-name">' + m.name + '</span><span class="member-role" style="color:' + m.accent + '">' + m.role + '</span><p>' + esc(m.line) + '</p></div>').join('');

  /* ================================================================ the exhibition */
  (function exhibition() {
    const st = $('exStrip');
    st.innerHTML = FT.gallery.map((g) => '<figure class="ex-it' + (g.w === g.h ? ' sq' : '') + '"><div class="ex-frame"><img src="' + g.src + '" alt="' + esc(g.alt) + '" width="' + g.w + '" height="' + g.h + '" loading="lazy" decoding="async" draggable="false"><span class="ex-light" aria-hidden="true"></span></div><figcaption class="ex-cap"><span class="ex-no">' + g.no + '</span><span class="ex-t">' + esc(g.t) + '</span><span class="ex-m">' + esc(g.m) + '</span>' + (g.play !== undefined ? '<button type="button" class="ex-play" data-play="' + g.play + '" aria-label="Play ' + esc(g.t) + '">▸ Play</button>' : '') + '</figcaption></figure>').join('');
    const step = () => Math.max(260, st.clientWidth * 0.7);
    qa('[data-ex]').forEach((b) => b.addEventListener('click', () => st.scrollBy({ left: +b.dataset.ex * step(), behavior: reduce ? 'auto' : 'smooth' })));
    st.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); st.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }); } if (e.key === 'ArrowLeft') { e.preventDefault(); st.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }); } });
    const upd = () => { const max = st.scrollWidth - st.clientWidth; $('exBar').style.width = 8 + (max > 0 ? st.scrollLeft / max : 1) * 92 + '%'; };
    st.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
    let down = false, sx = 0, sl = 0, moved = false;
    st.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.target.closest('button')) return; down = true; moved = false; sx = e.clientX; sl = st.scrollLeft; st.classList.add('drag'); });
    addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; st.scrollLeft = sl - dx; });
    addEventListener('pointerup', () => { if (!down) return; down = false; st.classList.remove('drag'); });
    st.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; } const b = e.target.closest('[data-play]'); if (b) play(+b.dataset.play); }, true);
    st.addEventListener('pointermove', (e) => { const f = e.target.closest('.ex-frame'); if (!f) return; const r = f.getBoundingClientRect(); const l = f.querySelector('.ex-light'); l.style.setProperty('--lx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); l.style.setProperty('--ly', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); }, { passive: true });
  })();

  /* ================================================================ the boutique */
  function shopRender() {
    if ($('shopGrid').children.length) return;
    $('shopGrid').innerHTML = FT.shop.map((p, k) => '<article class="item" style="--d:' + k + ';--rot:' + (k % 2 ? 1.5 : -1.5) + 'deg"><button type="button" class="item-img" data-zoom="' + p.img + '" data-zname="' + esc(p.name) + '" data-zalt="' + esc(p.alt) + '" aria-label="View ' + esc(p.name) + ' larger"><img src="' + p.img + '" alt="' + esc(p.alt) + '" loading="lazy" decoding="async"></button><div class="item-body"><span class="item-k">' + esc(p.kind) + '</span><span class="item-n">' + esc(p.name) + '</span><span class="item-l">' + esc(p.line) + '</span><button type="button" class="btn btn--ink" data-notify="' + esc(p.name) + '">Notify me</button></div></article>').join('');
  }
  const showDlg = (d) => (d.showModal ? d.showModal() : d.setAttribute('open', ''));

  /* ================================================================ forms: the board and Notify me */
  function wireForm(form, onDone) {
    const msg = form.parentElement.querySelector('.signup-msg') || form.querySelector('.signup-msg');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const em = form.querySelector('input[type=email]'), btn = form.querySelector('button[type=submit]');
      msg.className = 'signup-msg';
      if (!em.value || !em.checkValidity()) { msg.textContent = 'That email doesn’t look right yet.'; msg.classList.add('err'); em.focus(); return; }
      if (!FT.formspree) { msg.textContent = 'Sign-ups open very soon. Follow @wearelayl in the meantime.'; msg.classList.add('err'); return; }
      btn.disabled = true; msg.textContent = 'Sending…';
      try {
        const r = await fetch('https://formspree.io/f/' + FT.formspree, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!r.ok) throw 0; form.reset(); msg.textContent = 'You’re on the list. The cards will find you.'; msg.classList.add('ok'); onDone && onDone(true);
      } catch (_) { msg.textContent = 'The spirits dropped that one. Please try again.'; msg.classList.add('err'); onDone && onDone(false); }
      btn.disabled = false;
    });
  }
  (function board() {
    const board = $('board'), box = $('bLetters'), pl2 = $('planchette'); if (!board) return;
    const rows = ['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ', '1234567890'], pos = {};
    rows.forEach((r, ri) => [...r].forEach((ch, ci) => {
      const n = r.length, f = n > 1 ? ci / (n - 1) : 0.5, spread = ri === 2 ? 0.5 : 0.84, x = 50 + (f - 0.5) * 100 * spread;
      const arc = ri === 2 ? 0 : Math.sin(f * Math.PI) * (ri === 0 ? 16 : 12), y = (ri === 0 ? 40 : ri === 1 ? 60 : 80) - arc;
      const sp = document.createElement('span'); sp.textContent = ch; sp.style.left = x + '%'; sp.style.top = y + '%'; if (ri === 2) sp.style.fontSize = 'clamp(14px,1.6vw,22px)'; box.appendChild(sp); pos[ch] = [x, y, sp];
    }));
    pos.YES = [6, 12, board.querySelector('.b-yes')]; pos.NO = [94, 12, board.querySelector('.b-no')]; pos.BYE = [50, 96, board.querySelector('.b-bye')];
    let lit = null;
    function go(k) { const p = pos[k]; if (!p) return; pl2.style.left = p[0] + '%'; pl2.style.top = p[1] + '%'; pl2.style.setProperty('--pr', (((p[0] - 50) / 50) * 12).toFixed(1) + 'deg'); if (lit) lit.classList.remove('lit'); lit = p[2]; lit.classList.add('lit'); }
    const em = $('email'); let last = '';
    em.addEventListener('focus', () => { if (!em.value) go('YES'); });
    em.addEventListener('input', () => { const v = em.value; if (v.length > last.length) { const c = v[v.length - 1].toUpperCase(); if (pos[c]) go(c); else if (c === '@') go('YES'); } last = v; });
    em.addEventListener('blur', () => { if (lit) { lit.classList.remove('lit'); lit = null; } });
    wireForm($('signupForm'), (ok) => go(ok ? 'YES' : 'NO'));
    if (!reduce) { const word = ['L', 'A', 'Y', 'L']; let idle = 0; setInterval(() => { if (document.activeElement === em || em.value || !inView(board)) return; go(word[idle++ % 4]); setTimeout(() => { if (lit && document.activeElement !== em) { lit.classList.remove('lit'); lit = null; } }, 900); }, 1600); }
  })();
  wireForm($('notifyForm'), (ok) => { if (ok) setTimeout(() => $('notifyDlg').close(), 1600); });

  /* ================================================================ one click handler for the rest */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act],[data-notify],[data-zoom]'); if (!a) return;
    if (a.dataset.notify !== undefined) {
      const n = a.dataset.notify; $('ndlgH').textContent = 'Tell me when the ' + n.replace(/^The /, '') + ' drops'; $('ndlgP').textContent = 'The shop opens in 2027. One email when it’s ready, nothing else.';
      const f = $('notifyForm'); f.reset(); f.querySelector('[name=interest]').value = n; $('notifyDlg').querySelector('.signup-msg').textContent = ''; showDlg($('notifyDlg')); setTimeout(() => f.querySelector('input[type=email]').focus(), 50); return;
    }
    if (a.dataset.zoom !== undefined) { $('zImg').src = a.dataset.zoom; $('zImg').alt = a.dataset.zalt; $('zName').textContent = a.dataset.zname; showDlg($('zoomDlg')); return; }
    const k = a.dataset.act;
    if (k === 'playAll') play(0);
    else if (k === 'playDrawn') play(drawn);
    else if (k === 'draw') drawNext();
    else if (k === 'vPlay') { const i = +a.dataset.i; if (i === cur) toggle(); else play(i); }
    else if (k === 'vLyrics') lpOpen(true, +a.dataset.i);
    else if (k === 'vClose') { const i = openCard; openCard = null; renderCards(); placeVision(); const c = document.querySelector('#cards .card[data-i="' + i + '"]'); if (c) c.focus({ preventScroll: true }); }
    else if (k === 'openShop') { shopRender(); showDlg($('shopDlg')); $('shopDlg').scrollTop = 0; }
    else if (k === 'foPlay') { if (FO.picks.length) { queue = FO.picks.slice(); qPos = 0; play(queue[0], 0, { keepQueue: true }); } }
    else if (k === 'foAgain') { foReset(); $('fortune').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
    else if (k === 'foCopy') { const url = location.origin + location.pathname + '#fortune=' + FO.picks.map((x) => x + 1).join('-'); (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => { a.textContent = 'Link copied'; setTimeout(() => (a.textContent = 'Copy the link'), 1800); }, () => { prompt('Copy this link:', url); }); }
  });
  $('zoomDlg').addEventListener('click', (e) => { if (e.target.id === 'zoomDlg') e.target.close(); });
  $('shopDlg').addEventListener('click', (e) => { if (e.target.id === 'shopDlg') e.target.close(); });

  /* ================================================================ start */
  $('spreadMeta').textContent = 'The spread · ' + T.length + ' cards · ' + mmss(totalSecs);
  renderCards(); mtSet(-1); renderDrawn(); foReset(); plH();
  pl.classList.add('idle'); $('plTitle').textContent = 'I Guess the Fortune Teller Was Right…'; $('plK').textContent = T.length + ' songs · press play';
  const hash = location.hash;
  const shared = hash.match(/^#fortune=(\d+)-(\d+)-(\d+)$/);
  let seen = false; try { seen = sessionStorage.getItem('ft.gate') === '1'; } catch (e) {}
  if (shared) { const ids = shared.slice(1, 4).map((x) => Math.min(T.length, Math.max(1, +x)) - 1); foShared(ids); seen = true; requestAnimationFrame(() => $('fortune').scrollIntoView({ behavior: 'instant' })); }
  if (!seen && !(hash && hash.length > 1 && !shared)) openGate(true);
  else { gate.hidden = true; revealReading(false); }
  setTimeout(fxPrefer, 400);
  console.log('%cLattam read this before you did.', 'font:italic 600 15px Georgia,serif;color:#E2B36E');
})();
