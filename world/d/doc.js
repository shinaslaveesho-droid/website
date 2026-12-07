/* The pages outside the journey (Insights, articles, Pricing, Privacy policy, account): the menu, the journey's two text effects,
   the hand-over of a typed idea to the contact page, and the marker in "On this page". No film, no sound. */
(() => {
  'use strict';
  const d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const body = d.body, root = d.documentElement;

  /* ---------- menu ---------- */
  const mn = $('#mn'), mnB = $('#mnuB'), mnL = $('#mnuL'), rest = $$('main,body>footer');
  let open = false;
  function menu(on) {
    if (!mn || on === open) return; open = on;
    body.classList.toggle('mno', on); root.classList.toggle('lock', on);
    mnB.setAttribute('aria-expanded', on ? 'true' : 'false'); mnL.textContent = on ? 'Close' : 'Menu';
    mn.inert = !on; rest.forEach(e => { e.inert = on; });
    if (on) { $$('.mn-n', mn).forEach((e, i) => dxRun(e, 90 + i * 70, 420)); const a = $('.mn-a', mn); if (a) a.focus({ preventScroll: true }); }
    else mnB.focus({ preventScroll: true });
  }
  if (mn) {
    mn.inert = true;
    mnB.addEventListener('click', () => menu(!open));
    addEventListener('keydown', e => { if (e.key === 'Escape' && open) menu(false); });
    addEventListener('pageshow', e => { if (e.persisted) menu(false); });           // back from another page: never return to an open menu
  }

  /* ---------- text: a heading decodes left to right, a sentence arrives word by word (the journey's own two effects) ---------- */
  const GL = '01<>/[]{}=+*#_AEKMNRSTXZ', anims = new Set();
  function dxShow(e, k) {
    const x = e._dx, L = x.txt.length, n = k <= 0 ? 0 : Math.floor(k * L), w = k > 0 && k < 1 ? Math.min(3, L - n) : 0;
    let g = ''; for (let j = 0; j < w; j++) g += x.txt[n + j] === ' ' ? ' ' : GL[(Math.random() * GL.length) | 0];
    x.p[0].textContent = x.txt.slice(0, n); x.p[1].textContent = g; x.p[2].textContent = x.txt.slice(n + w);
  }
  function dxPrep(e) {
    if (e._dx) return;
    const txt = e.textContent.replace(/\s+/g, ' ').trim();
    e._dx = { txt, p: ['', 'sc', 'hd'].map(c => { const s = d.createElement('span'); if (c) s.className = c; s.setAttribute('aria-hidden', 'true'); return s; }) };
    if (!e.hasAttribute('aria-label') && /^H[1-6]$/.test(e.tagName)) e.setAttribute('aria-label', txt);
    e.textContent = ''; e.append(...e._dx.p);
  }
  function stop(e) { if (e._an) { anims.delete(e._an); e._an = null; } }
  function dxRun(e, delay = 0, dur) {
    dxPrep(e); stop(e); e.classList.add('pr');
    if (RM) { dxShow(e, 1); return; }
    dxShow(e, 0); e._an = { e, kind: 0, t0: performance.now() + delay, dur: dur || Math.min(1000, 280 + e._dx.txt.length * 24), lg: 0 }; anims.add(e._an); kick();
  }
  function stPrep(e) {
    if (e._st) return;
    const t = e.textContent.trim(); e.textContent = '';
    e._st = t.split(/\s+/).map((w, i, a) => { const s = d.createElement('span'); s.className = RM ? 'w in' : 'w'; s.textContent = w; e.append(s); if (i < a.length - 1) e.append(' '); return s; });
    e._sn = RM ? e._st.length : 0; e.classList.add('pr');
  }
  function stRun(e, delay = 0) { stPrep(e); stop(e); if (RM) return; e._an = { e, kind: 1, t0: performance.now() + delay }; anims.add(e._an); kick(); }
  let raf = 0;
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function tick(now) {
    raf = 0;
    for (const a of anims) {
      const e = a.e;
      if (a.kind === 0) {
        const k = (now - a.t0) / a.dur; if (k <= 0) continue;
        if (k >= 1) { dxShow(e, 1); anims.delete(a); e._an = null; } else if (now - a.lg > 36) { a.lg = now; dxShow(e, k); }
      } else {
        const n = Math.min(e._st.length, Math.floor((now - a.t0) / 1000 * 24));
        while (e._sn < n) e._st[e._sn++].classList.add('in');
        if (e._sn >= e._st.length) { anims.delete(a); e._an = null; }
      }
    }
    if (anims.size) kick();
  }
  const wait = new Set();                                                          // text still to arrive
  const done = e => { wait.delete(e); if (io) io.unobserve(e); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => {
    for (const en of es) { if (!en.isIntersecting) continue; const e = en.target; done(e); if (e.dataset.io != null) dxRun(e, +e.dataset.d || 0); else stRun(e, +e.dataset.d || 300); }
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  $$('[data-io]').forEach(e => { dxPrep(e); dxShow(e, RM || !io ? 1 : 0); e.classList.add('pr'); if (io && !RM) { wait.add(e); io.observe(e); } });
  $$('[data-ios]').forEach(e => { if (!io || RM) { e.classList.add('pr'); return; } stPrep(e); wait.add(e); io.observe(e); });
  // a jump down the page (a link in "On this page", a flick) can pass a line without it ever being on screen: whatever is now above the screen is shown whole
  function sweep() {
    for (const e of wait) { if (e.getBoundingClientRect().bottom >= 0) continue; done(e); if (e._dx) dxShow(e, 1); if (e._st) { e._st.forEach(s => s.classList.add('in')); e._sn = e._st.length; } }
  }
  // an article's line in a list decodes again under the pointer, as the menu's names do
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !RM) $$('.bl-card').forEach(c => { const s = $('strong', c); if (s) c.addEventListener('mouseenter', () => dxRun(s, 0, 420)); });

  /* ---------- the bar gets its black backing once the page has moved; the still rests once it is out of sight ---------- */
  const dbg = $('.dbg'), hero = $('.pv-hero');
  let sy = -1;
  function onScroll() {
    const y = scrollY; if (y === sy) return; sy = y;
    body.classList.toggle('pgs', y > 30);
    if (dbg && hero) dbg.classList.toggle('off', y > hero.offsetHeight + 40);
    if (wait.size) sweep();
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- a typed idea, or a link that names what the visitor wants, is handed to the contact page's brief ---------- */
  function hand(service, text) { try { sessionStorage.setItem('lv-seed', JSON.stringify({ service: service || '', text: text || '' })); } catch (e) {} }
  d.addEventListener('submit', e => {
    const f = e.target; if (!f.matches || !f.matches('[data-idea]')) return;
    e.preventDefault(); const v = f.elements.idea.value.trim();
    hand('', (f.dataset.seed || '') + (v ? v + '. ' : '')); location.href = '/contact';
  });
  d.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[data-seed],a[data-service]'); if (a) hand(a.dataset.service, a.dataset.seed); });

  /* ---------- "On this page": the part being read is marked ---------- */
  const toc = $('.bl-toc');
  if (toc) {
    const det = $('details', toc), wide = matchMedia('(min-width:1024px)');
    const fit = () => { if (det) det.open = wide.matches; }; fit(); wide.addEventListener('change', fit);
    const links = $$('a[href^="#"]', toc), heads = links.map(a => d.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean);
    const mark = () => {
      let cur = 0; const line = innerHeight * .32;
      heads.forEach((h, i) => { if (h.getBoundingClientRect().top <= line) cur = i; });
      links.forEach((a, i) => { if (i === cur && heads.length) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    if (heads.length) { addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark); mark(); }
    toc.addEventListener('click', e => { if (e.target.closest('a') && det && !wide.matches) det.open = false; });
  }
})();
