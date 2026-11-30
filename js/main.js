/* =============================================================
   BEYOND THE HILLS — presenter engine
   Step-based reveals: every element with data-step="N" appears
   on the Nth click of that slide. When a slide's last step is
   shown, the next click moves to the next slide.
   ============================================================= */
(() => {
  const CFG = window.DECK_CONFIG || { speakers: {}, showPhotoHints: true };
  const stage = document.getElementById('stage');
  const slides = [...stage.querySelectorAll('.slide')];
  const N = slides.length;
  const maxStep = slides.map(s =>
    Math.max(0, ...[...s.querySelectorAll('[data-step]')].map(e => +e.dataset.step || 0)));

  let cur = 0, step = 0;
  // ?static = no animation (used for checking layouts / screenshots)
  const STATIC = new URLSearchParams(location.search).has('static');
  if (STATIC) document.body.classList.add('static');

  /* ---------- fit 1600×900 stage to the window ---------- */
  function fit() {
    const s = Math.min(innerWidth / 1600, innerHeight / 900);
    stage.style.setProperty('--s', s);
  }
  addEventListener('resize', fit); fit();

  /* ---------- split titles into letters ---------- */
  let ci = 0;
  function splitNode(node) {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(word => {
          if (!word) return;
          if (/^\s+$/.test(word)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          [...word].forEach(ch => {
            const c = document.createElement('span'); c.className = 'ch';
            c.style.setProperty('--i', ci++); c.textContent = ch; w.appendChild(c);
          });
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) splitNode(n);
    });
  }
  document.querySelectorAll('.split').forEach(el => { ci = 0; splitNode(el); });

  /* ---------- photos: load lazily, show a placeholder if missing ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function hydrate(slide) {
    if (!slide) return;
    slide.querySelectorAll('.ph[data-src]:not([data-ready])').forEach(fig => {
      fig.dataset.ready = '1';
      if (fig.dataset.pos) fig.style.setProperty('--pos', fig.dataset.pos);
      const img = new Image();
      img.decoding = 'async';
      img.alt = fig.dataset.alt || fig.dataset.need || '';
      img.onload = () => fig.classList.add('loaded');
      img.onerror = () => {
        img.remove();
        fig.classList.add('missing');
        fig.insertAdjacentHTML('afterbegin',
          `<div class="need"><span class="tag">Photo needed</span><b>${esc(fig.dataset.need || fig.dataset.alt || 'Photo')}</b><code>${esc(fig.dataset.src)}</code></div>`);
      };
      img.src = fig.dataset.src;
      fig.prepend(img);
      if (fig.dataset.credit) {
        const c = document.createElement('span'); c.className = 'credit';
        if (fig.querySelector('.ov')) c.classList.add('top');
        c.textContent = fig.dataset.credit; fig.appendChild(c);
      }
    });
  }

  /* ---------- count-up numbers ---------- */
  function countUp(el) {
    if (el.dataset.done) return; el.dataset.done = '1';
    const to = +el.dataset.to, t0 = performance.now(), dur = STATIC ? 0 : 1400;
    const tick = t => {
      const p = dur ? Math.min(1, (t - t0) / dur) : 1, e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e).toLocaleString('en-US');
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- progress bar ---------- */
  const prog = document.getElementById('prog');
  const segs = [];
  const groups = {};
  slides.forEach((s, i) => {
    const sp = s.dataset.speaker;
    if (!groups[sp]) {
      const g = document.createElement('div'); g.className = 'grp';
      g.innerHTML = `<b>SPEAKER ${sp}</b>`; prog.appendChild(g); groups[sp] = g;
    }
    const seg = document.createElement('i'); seg.className = 'seg';
    seg.title = `${i + 1}. ${s.dataset.title.replace(/&amp;/g, '&')}`;
    seg.addEventListener('click', () => go(i, 0));
    groups[sp].appendChild(seg); segs.push(seg);
  });

  /* ---------- render ---------- */
  const leaveTimers = new Map();
  function render() {
    slides.forEach((s, i) => {
      const active = i === cur;
      s.classList.toggle('active', active);
      if (!active && s.dataset.wasActive) {
        clearTimeout(leaveTimers.get(s));
        leaveTimers.set(s, setTimeout(() => {
          if (slides[cur] === s) return;
          s.querySelectorAll('.on').forEach(e => e.classList.remove('on'));
          s.querySelectorAll('.countup').forEach(e => delete e.dataset.done);
          delete s.dataset.wasActive;
        }, 950));
      }
    });
    const s = slides[cur];
    s.dataset.wasActive = '1';
    s.dataset.cur = step;
    s.querySelectorAll('[data-step]').forEach(el => {
      const on = (+el.dataset.step || 0) <= step;
      el.classList.toggle('on', on);
      if (on) el.querySelectorAll('.countup').forEach(countUp);
    });

    // chrome
    const sp = s.dataset.speaker, info = CFG.speakers[sp] || {};
    stage.classList.toggle('tone-light', s.classList.contains('light'));
    stage.classList.toggle('s1', cur === 0);
    stage.classList.toggle('hide-chrome', cur === N - 1 && step >= 7);
    document.getElementById('chipK').textContent = `Speaker ${sp}${info.name ? ' · ' + info.name : ''}`;
    document.getElementById('chipV').textContent = info.topic || '';
    document.getElementById('count').innerHTML = `${String(cur + 1).padStart(2, '0')} <em>/ ${N}</em>`;
    segs.forEach((g, i) => {
      g.classList.toggle('done', i < cur); g.classList.toggle('cur', i === cur);
      g.style.setProperty('--f', i < cur ? '100%' : i === cur ? `${maxStep[i] ? (step / maxStep[i]) * 100 : 100}%` : '0%');
    });
    Object.values(groups).forEach(g => g.classList.toggle('cur', g.contains(segs[cur])));
    const pips = document.getElementById('pips');
    pips.innerHTML = maxStep[cur] ? Array.from({ length: maxStep[cur] + 1 }, (_, k) => `<i class="${k <= step ? 'on' : ''}"></i>`).join('') : '';

    // load this slide and neighbours first
    [cur, cur + 1, cur - 1, cur + 2].forEach(k => hydrate(slides[k]));
    history.replaceState(null, '', `#${cur + 1}${step ? '.' + step : ''}`);
  }

  /* ---------- auto-play ----------
     One click per slide: the slide's reveals then play by themselves.
     A step containing [data-hold] waits for its own click (e.g. the finale).
     Press A to switch to manual click-per-reveal mode and back. */
  const holds = slides.map(s => new Set(
    [...s.querySelectorAll('[data-hold]')].map(e => +e.dataset.step || 0)));
  const storedAuto = localStorage.getItem('bth-auto');
  let auto = storedAuto === null ? CFG.autoPlay !== false : storedAuto === '1';
  let timer = null;
  const pace = () => +(slides[cur].dataset.pace || CFG.autoPace || 1150);
  function stopAuto() { clearTimeout(timer); timer = null; }
  function runAuto(first) {
    stopAuto();
    if (!auto || STATIC) return;
    if (step >= maxStep[cur] || holds[cur].has(step + 1)) return;
    timer = setTimeout(() => { step++; render(); runAuto(false); }, pace() + (first ? 500 : 0));
  }
  // the next step that needs a click on this slide (or null)
  const nextHold = () => [...holds[cur]].filter(h => h > step).sort((a, b) => a - b)[0] ?? null;

  function go(i, st = 0, play = true) {
    cur = Math.max(0, Math.min(N - 1, i));
    step = Math.max(0, Math.min(maxStep[cur], st));
    render();
    play ? runAuto(true) : stopAuto();
  }
  function next() {
    if (auto) {
      const h = nextHold();
      if (h !== null) { step = h; render(); runAuto(false); }
      else if (cur < N - 1) go(cur + 1, 0);
      return;
    }
    if (step < maxStep[cur]) { step++; render(); }
    else if (cur < N - 1) go(cur + 1, 0, false);
  }
  function prev() {
    if (auto) {
      const past = [...holds[cur]].filter(h => h <= step).sort((a, b) => b - a)[0];
      if (past !== undefined) go(cur, past - 1, false);
      else if (cur > 0) go(cur - 1, maxStep[cur - 1], false);
      else go(0, 0);
      return;
    }
    if (step > 0) { step--; render(); }
    else if (cur > 0) go(cur - 1, maxStep[cur - 1], false);
  }

  /* ---------- overview ---------- */
  const ov = document.getElementById('overview'), grid = document.getElementById('ovGrid');
  function buildOverview() {
    grid.innerHTML = '';
    slides.forEach((s, i) => {
      const src = s.querySelector('.ph[data-src]:not(.missing)')?.dataset.src || '';
      const b = document.createElement('button');
      b.className = 'ov-card' + (i === cur ? ' cur' : '');
      b.innerHTML = (src ? `<img src="${src}" alt="" loading="lazy">` : '') +
        `<div class="meta"><small>${String(i + 1).padStart(2, '0')} · Speaker ${s.dataset.speaker}</small><b>${s.dataset.title}</b></div>`;
      b.onclick = () => { toggle(ov, false); go(i, 0); };
      grid.appendChild(b);
    });
  }
  function toggle(el, force) {
    const open = force ?? !el.classList.contains('open');
    if (el === ov && open) buildOverview();
    el.classList.toggle('open', open);
  }

  /* ---------- fullscreen ---------- */
  function fullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.();
  }

  /* ---------- photo hints ---------- */
  const stored = localStorage.getItem('bth-hints');
  const hints = stored === null ? CFG.showPhotoHints !== false : stored === '1';
  document.body.classList.toggle('clean', !hints);

  function toast(msg) {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 1800);
  }

  /* ---------- input ---------- */
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const help = document.getElementById('help'), blk = document.getElementById('blackout');
    const k = e.key;
    if (ov.classList.contains('open') || help.classList.contains('open')) {
      if (k === 'Escape' || k === 'o' || k === 'O' || k === '?') { toggle(ov, false); toggle(help, false); }
      return;
    }
    if (blk.classList.contains('on') && !['b', 'B', '.'].includes(k)) { blk.classList.remove('on'); }
    switch (k) {
      case 'ArrowRight': case 'PageDown': case 'Enter': case 'ArrowDown':
        e.preventDefault(); e.shiftKey ? go(cur + 1, 0) : next(); break;
      case ' ':
        e.preventDefault(); e.shiftKey ? prev() : next(); break;
      case 'ArrowLeft': case 'PageUp': case 'Backspace': case 'ArrowUp':
        e.preventDefault(); e.shiftKey ? go(cur - 1, 0) : prev(); break;
      case 'Home': go(0, 0); break;
      case 'End': go(N - 1, 0); break;
      case 'f': case 'F': fullscreen(); break;
      case 'o': case 'O': case 'Escape': toggle(ov); break;
      case '?': toggle(help); break;
      case 'h': case 'H': {
        const clean = document.body.classList.toggle('clean');
        localStorage.setItem('bth-hints', clean ? '0' : '1'); break;
      }
      case 'b': case 'B': case '.': blk.classList.toggle('on'); break;
      case 'a': case 'A':
        auto = !auto; localStorage.setItem('bth-auto', auto ? '1' : '0');
        toast(auto ? 'Auto-play on — one click per slide' : 'Manual — one click per reveal');
        auto ? runAuto(false) : stopAuto(); break;
    }
  });
  document.getElementById('bNext').onclick = next;
  document.getElementById('bPrev').onclick = prev;
  document.getElementById('bGrid').onclick = () => toggle(ov);
  document.getElementById('bFull').onclick = fullscreen;
  ov.addEventListener('click', e => { if (e.target === ov) toggle(ov, false); });
  document.getElementById('help').addEventListener('click', () => toggle(document.getElementById('help'), false));

  // touch swipe
  let tx = null;
  addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', e => {
    if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) dx < 0 ? next() : prev();
  });

  // gentle parallax + idle cursor
  let idleT;
  addEventListener('mousemove', e => {
    const r = stage.getBoundingClientRect();
    stage.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5) * 2);
    stage.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5) * 2);
    document.body.classList.remove('idle'); clearTimeout(idleT);
    idleT = setTimeout(() => document.body.classList.add('idle'), 2600);
  });

  /* ---------- start ---------- */
  const m = location.hash.match(/^#(\d+)(?:\.(\d+))?/);
  go(m ? +m[1] - 1 : 0, m && m[2] ? +m[2] : 0);
  // warm the cache for every slide once the first one is up
  const idle = window.requestIdleCallback || (f => setTimeout(f, 1200));
  idle(() => slides.forEach(hydrate));
})();

/* slide 1 background video: play only while slide 1 is showing */
(() => {
  const v = document.querySelector('.s01 .bgv');
  if (!v) return;
  const slide = v.closest('.slide');
  const sync = () => {
    if (slide.classList.contains('active')) { const p = v.play(); if (p) p.catch(() => {}); }
    else v.pause();
  };
  new MutationObserver(sync).observe(slide, { attributes: true, attributeFilter: ['class'] });
  sync();
})();
