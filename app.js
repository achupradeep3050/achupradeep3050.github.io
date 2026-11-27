/* achupradeep.online v3: plain JavaScript, no dependencies. */
(() => {
  'use strict';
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
    if (canHover && !hinted && !reduced) setTimeout(() => help('Tip: type <b>ALUVA</b> anywhere for a cheat.'), 1400);
  }
  function endLoader() {
    if (loaderDone) return;
    loaderDone = true;
    try { sessionStorage.setItem('ap_loaded', '1'); } catch (e) { /* ignore */ }
    loader.classList.add('out');
    setTimeout(() => root.classList.remove('is-loading'), 400);
    afterLoader();
  }
  if (!loaderDone) {
    setTimeout(endLoader, 1900);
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
