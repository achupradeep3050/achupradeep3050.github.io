/* achupradeep.online v3: plain JavaScript, no dependencies. */
(() => {
  'use strict';
  window.__apAlive = true; /* tells boot.js the loading screen is being handled here */
  const d = document;
  const root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- help box (top left) ---------- */
  const helpEl = $('#help');
  let helpTimer;
  function help(html, ms = 4200) {
    helpEl.innerHTML = html;
    helpEl.classList.add('show');
    clearTimeout(helpTimer);
    helpTimer = setTimeout(() => helpEl.classList.remove('show'), ms);
  }

  /* ---------- loading screen ---------- */
  const loader = $('#loader');
  let loaderDone = !root.classList.contains('is-loading');
  function afterLoader() {
    const canHover = matchMedia('(hover: hover) and (min-width: 900px)').matches;
    let hinted = false;
    try { hinted = sessionStorage.getItem('ap_hint') === '1'; sessionStorage.setItem('ap_hint', '1'); } catch (e) { /* ignore */ }
    const tip = () => (helpEl.classList.contains('show') ? setTimeout(tip, 1500) : help('Tip: type <b>ALUVA</b> anywhere for a cheat.'));
    if (canHover && !hinted && !reduced) setTimeout(tip, 1400);
  }
  function endLoader() {
    if (loaderDone) return;
    loaderDone = true;
    try { sessionStorage.setItem('ap_loaded', '1'); } catch (e) { /* ignore */ }
    loader.classList.add('out');
    setTimeout(() => root.classList.remove('is-loading'), 400);
    afterLoader();
  }
  let loaderTimer;
  if (!loaderDone) {
    loaderTimer = setTimeout(endLoader, 1900);
    loader.addEventListener('click', endLoader);
    addEventListener('keydown', endLoader, { once: true });
  }

  /* ---------- clock (Aluva time) ---------- */
  const clock = $('#clock');
  const phoneClock = $('#phoneClock');
  let fmt;
  try {
    fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' });
  } catch (e) { fmt = null; }
  function tick() {
    if (!fmt) return;
    const t = fmt.format(new Date());
    if (clock) clock.textContent = t + ' IST';
    if (phoneClock) phoneClock.textContent = t;
  }
  tick();
  setInterval(tick, 15000);

  /* ---------- section tracking: tabs, minimap, zone name, stars ---------- */
  const secs = $$('main > section');
  const tabsBox = $('.menu__tabs');
  const tabs = $$('.menu__tabs a');
  const blips = $$('.radar .blip');
  const stars = $$('#stars i');
  const hp = $('#hp');
  const zone = $('#zone');
  let current = null;
  let zoneTimer;
  let first = true;

  function showZone(name) {
    if (!name) return;
    zone.textContent = name;
    zone.classList.add('show');
    clearTimeout(zoneTimer);
    zoneTimer = setTimeout(() => zone.classList.remove('show'), 2600);
  }

  function setActive(id) {
    tabs.forEach((a) => {
      const on = a.dataset.tab === id;
      a.classList.toggle('is-on', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      if (on && tabsBox.scrollWidth > tabsBox.clientWidth) {
        tabsBox.scrollTo({ left: Math.max(0, a.offsetLeft - tabsBox.offsetLeft), behavior: reduced ? 'auto' : 'smooth' });
      }
    });
    blips.forEach((b) => b.classList.toggle('is-on', b.getAttribute('href') === '#' + id));
  }

  let ticking = false;
  function measure() {
    ticking = false;
    const max = root.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    if (hp) hp.style.setProperty('--p', (p * 100).toFixed(1) + '%');
    stars.forEach((s, i) => s.classList.toggle('on', p >= (i + 1) / 5 - 0.02));

    let cur = secs[0];
    for (const s of secs) {
      if (s.getBoundingClientRect().top <= innerHeight * 0.42) cur = s;
    }
    if (cur !== current) {
      current = cur;
      setActive(cur.id);
      if (!(first && cur === secs[0])) showZone(cur.dataset.zone);
    }
    first = false;
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(measure); }
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  measure();

  /* ---------- reveal on scroll ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  /* ---------- loadout wheel ---------- */
  const wheel = $('#wheel');
  const slots = $$('#slots > li');
  if (wheel && slots.length) {
    const svg = $('svg', wheel);
    const NS = 'http://www.w3.org/2000/svg';
    const n = slots.length;
    const R1 = 96;
    const R2 = 196;
    const gap = 1.6;
    const step = 360 / n;
    const segs = [];
    const nameEl = $('#wheelName');
    const countEl = $('#wheelCount');
    const pt = (r, deg) => {
      const rad = (deg - 90) * Math.PI / 180;
      return [(r * Math.cos(rad)).toFixed(2), (r * Math.sin(rad)).toFixed(2)];
    };
    const select = (i) => {
      slots.forEach((li, k) => li.classList.toggle('is-on', k === i));
      segs.forEach((g, k) => {
        g.classList.toggle('is-on', k === i);
        g.setAttribute('aria-pressed', k === i ? 'true' : 'false');
      });
      nameEl.textContent = slots[i].dataset.short;
      countEl.textContent = $$('ul li', slots[i]).length + ' items';
    };
    slots.forEach((li, i) => {
      const a0 = i * step - step / 2 + gap / 2;
      const a1 = (i + 1) * step - step / 2 - gap / 2;
      const [x0, y0] = pt(R2, a0);
      const [x1, y1] = pt(R2, a1);
      const [x2, y2] = pt(R1, a1);
      const [x3, y3] = pt(R1, a0);
      const g = d.createElementNS(NS, 'g');
      g.setAttribute('class', 'seg');
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', $('h3', li).textContent);
      const path = d.createElementNS(NS, 'path');
      path.setAttribute('d', `M${x0} ${y0}A${R2} ${R2} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${R1} ${R1} 0 0 0 ${x3} ${y3}Z`);
      const [tx, ty] = pt((R1 + R2) / 2, i * step);
      const text = d.createElementNS(NS, 'text');
      text.setAttribute('x', tx);
      text.setAttribute('y', ty);
      text.textContent = li.dataset.short;
      g.append(path, text);
      svg.append(g);
      segs.push(g);
      const pick = () => select(i);
      g.addEventListener('click', pick);
      g.addEventListener('mouseenter', pick);
      g.addEventListener('focus', pick);
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); segs[(i + 1) % n].focus(); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); segs[(i - 1 + n) % n].focus(); }
      });
    });
    wheel.hidden = false;
    select(0);
  }

  /* ---------- mission strands (tabs) ---------- */
  const strandBox = $('#strandTabs');
  if (strandBox) {
    const st = $$('[role="tab"]', strandBox);
    const panels = st.map((t) => d.getElementById(t.getAttribute('aria-controls')));
    const show = (i, focus) => {
      st.forEach((t, k) => {
        t.setAttribute('aria-selected', k === i ? 'true' : 'false');
        t.tabIndex = k === i ? 0 : -1;
        panels[k].hidden = k !== i;
      });
      if (focus) st[i].focus();
    };
    st.forEach((t, i) => {
      t.addEventListener('click', () => show(i));
      t.addEventListener('keydown', (e) => {
        let j = -1;
        if (e.key === 'ArrowRight') j = (i + 1) % st.length;
        if (e.key === 'ArrowLeft') j = (i - 1 + st.length) % st.length;
        if (e.key === 'Home') j = 0;
        if (e.key === 'End') j = st.length - 1;
        if (j > -1) { e.preventDefault(); show(j, true); }
      });
    });
    strandBox.hidden = false;
    show(0);
  }

  /* ---------- radio: looping background music ---------- */
  const radioBtn = $('#radio');
  if (radioBtn) {
    const SRC = 'assets/audio/radio.mp3';
    const VOL = 0.3;      /* master volume */
    const XFADE = 1.2;    /* seconds of overlap at the loop seam */
    const PAD = 0.03;     /* skip the encoder padding at both ends */
    const AC = window.AudioContext || window.webkitAudioContext;
    const hover = matchMedia('(hover: hover)').matches;
    const GESTURES = ['mousedown', 'pointerup', 'touchend', 'click', 'keydown'];
    let ctx, master, buffer, el, pumpTimer;
    let nextAt = 0;
    let firstSeg = true;
    let loading = false;
    let gated = false;
    let on = false;
    let pref = null;
    try { pref = localStorage.getItem('ap_radio'); } catch (e) { /* ignore */ }
    const saveData = !!(navigator.connection && navigator.connection.saveData);
    /* auto: the music should start by itself. It stays true until it has started or the visitor used the button. */
    let auto = pref !== 'off' && !saveData;

    const curve = (up) => {
      const a = new Float32Array(33);
      for (let i = 0; i < 33; i++) a[i] = up ? Math.sin((i / 32) * Math.PI / 2) : Math.cos((i / 32) * Math.PI / 2);
      return a;
    };
    const UP = curve(true);
    const DOWN = curve(false);

    const paint = () => {
      radioBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      radioBtn.title = on ? 'Radio on' + (hover ? ' (M to mute)' : '') : 'Radio off' + (hover ? ' (M to play)' : '');
    };
    const remember = (v) => { try { localStorage.setItem('ap_radio', v); } catch (e) { /* ignore */ } };
    const announce = () => help(hover ? 'Radio on. Press <b>M</b> or use the Radio button to mute.' : 'Radio on. Tap the bars at the top to mute.', 5200);
    const fadeTo = (v, secs) => {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(v, t + secs);
    };

    /* Schedules each pass of the clip a little ahead of time; passes overlap by XFADE with equal-power fades. */
    function pump() {
      if (!on || !buffer || ctx.state !== 'running') return;
      const len = buffer.duration - PAD * 2;
      while (nextAt < ctx.currentTime + 1.5) {
        const t = Math.max(nextAt, ctx.currentTime + 0.03);
        const src = ctx.createBufferSource();
        const g = ctx.createGain();
        src.buffer = buffer;
        src.connect(g);
        g.connect(master);
        if (firstSeg) { g.gain.value = 1; firstSeg = false; } else { g.gain.value = 0; g.gain.setValueCurveAtTime(UP, t, XFADE); }
        g.gain.setValueCurveAtTime(DOWN, t + len - XFADE, XFADE);
        src.start(t, PAD, len);
        nextAt = t + len - XFADE;
      }
    }
    function arm() {
      fadeTo(VOL, 1.2);
      pump();
      clearInterval(pumpTimer);
      pumpTimer = setInterval(pump, 400);
    }
    function useElement() {
      /* No Web Audio, or decoding failed: a plain looping element. */
      if (!el) { el = new Audio(SRC); el.loop = true; el.volume = VOL; }
      if (on) el.play().catch(() => { on = false; paint(); });
    }
    function load() {
      if (buffer || loading || !ctx) return;
      loading = true;
      fetch(SRC)
        .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
        .then((ab) => new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej)))
        .then((b) => { buffer = b; loading = false; if (on && ctx.state === 'running') arm(); })
        .catch(() => { loading = false; useElement(); });
    }
    function ensure() {
      if (ctx || !AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      /* Fires when the browser lets the sound run: straight away where autoplay is allowed, otherwise on the first gesture. */
      ctx.addEventListener('statechange', () => { if (ctx.state === 'running' && auto && !on) begin(); });
    }
    function begin() {
      on = true;
      auto = false;
      paint();
      unbindKick();
      if (buffer) arm(); else load();
      announce();
      if (gated && !loaderDone) setTimeout(endLoader, 500);
    }
    function start() {
      if (on) return;
      on = true;
      paint();
      if (el || !AC) { useElement(); return; }
      ensure();
      ctx.resume().then(() => {
        if (!on) return;
        if (buffer) arm(); else load();
      }).catch(() => { on = false; paint(); });
    }
    function stop() {
      if (!on) return;
      on = false;
      paint();
      clearInterval(pumpTimer);
      if (el) el.pause();
      if (ctx && master) {
        fadeTo(0, 0.25);
        setTimeout(() => { if (!on && ctx.state === 'running') ctx.suspend(); }, 320);
      }
    }
    function toggle() {
      auto = false;
      unbindKick();
      if (on) { stop(); remember('off'); } else { start(); remember('on'); }
    }
    /* Any real click, tap or key press: ask the browser again to let the sound run. */
    function kick(e) {
      if (!auto || on) { unbindKick(); return; }
      if (e.type === 'keydown' && ['Escape', 'Shift', 'Control', 'Alt', 'Meta', 'm', 'M'].indexOf(e.key) > -1) return;
      if (radioBtn.contains(e.target)) return;
      if (ctx) { ctx.resume().catch(() => {}); return; }
      on = true;
      auto = false;
      paint();
      unbindKick();
      useElement();
    }
    function unbindKick() { GESTURES.forEach((t) => removeEventListener(t, kick, true)); }

    radioBtn.hidden = false;
    paint();
    radioBtn.addEventListener('click', toggle);
    addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (e.key === 'm' || e.key === 'M') toggle();
    });
    d.addEventListener('visibilitychange', () => {
      if (!on) return;
      if (ctx) { if (d.hidden) ctx.suspend(); else ctx.resume(); }
      if (el) { if (d.hidden) el.pause(); else el.play().catch(() => {}); }
    });

    /* Autoplay. The page asks for sound as it loads. Browsers that allow it start the music at once.
       The others refuse until the visitor clicks, taps or presses a key, so the loading screen turns
       into a "press to start" screen and the first gesture anywhere starts the music. */
    if (auto) {
      ensure();
      GESTURES.forEach((t) => addEventListener(t, kick, true));
      if (ctx) {
        load();
        if (ctx.state === 'running') begin(); else ctx.resume().catch(() => {});
      }
      if (!loaderDone) {
        setTimeout(() => {
          if (on || loaderDone) return;
          gated = true;
          root.classList.add('is-gated');
          const tipEl = $('.loader__tip');
          if (tipEl) tipEl.textContent = hover ? 'Click or press any key to start' : 'Tap to start';
          clearTimeout(loaderTimer);
          loaderTimer = setTimeout(endLoader, 7000);
        }, 450);
      }
    }
  }

  /* ---------- cheat code: type "aluva" ---------- */
  let buf = '';
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || !e.key || e.key.length !== 1) return;
    buf = (buf + e.key.toLowerCase()).slice(-5);
    if (buf === 'aluva') {
      buf = '';
      const on = root.classList.toggle('cheat');
      help(on ? 'Cheat activated: <b>night swim</b>. Type it again to switch back.' : 'Cheat deactivated.');
    }
  });
})();
