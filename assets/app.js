(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var mem = {}, store = { get: function (k) { try { return sessionStorage.getItem(k) || mem[k]; } catch (e) { return mem[k]; } }, set: function (k, v) { mem[k] = v; try { sessionStorage.setItem(k, v); } catch (e) {} }, del: function (k) { delete mem[k]; try { sessionStorage.removeItem(k); } catch (e) {} } };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Smooth wheel scrolling: the page glides to where the wheel is heading instead of jumping a notch at a time.
     Mouse and trackpad only (touch keeps the phone's own scrolling); off for reduced motion.
     It moves the real window scroll, so sticky sections, scroll effects, keyboard and scrollbar all keep working. */
  (function () {
    if (still || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    var de = document.documentElement, target = scrollY, cur = scrollY, set = -1, raf = 0, last = 0, EASE = .1;
    var maxY = function () { return de.scrollHeight - innerHeight; };
    // Leave the wheel alone over anything that scrolls by itself (menus, viewer, code boxes) while it still can.
    function ownScroller(el, dy) {
      for (; el && el !== document.body && el !== de; el = el.parentElement) {
        if (el.nodeType !== 1) continue; var s = getComputedStyle(el), o = s.overflowY;
        if ((o === 'auto' || o === 'scroll') && el.scrollHeight > el.clientHeight + 1) { if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true; }
      }
      return false;
    }
    function stop() { cancelAnimationFrame(raf); raf = 0; last = 0; de.style.scrollBehavior = ''; target = cur = scrollY; }
    function step(now) {
      raf = 0; var dt = last ? Math.min(64, now - last) : 16.7; last = now;
      if (Math.abs(scrollY - set) > 2 && set >= 0) return stop(); // something else moved the page (a link, a key): hand over
      cur += (target - cur) * (1 - Math.pow(1 - EASE, dt / 16.7));
      if (Math.abs(target - cur) < .5) cur = target;
      set = Math.round(cur); scrollTo(0, cur); set = scrollY;
      if (cur !== target) raf = requestAnimationFrame(step); else { last = 0; de.style.scrollBehavior = ''; }
    }
    addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.defaultPrevented || de.style.overflow === 'hidden' || document.querySelector('dialog[open]')) return;
      var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
      if (!dy || Math.abs(e.deltaX) > Math.abs(dy) || ownScroller(e.target, dy)) return;
      e.preventDefault();
      if (!raf) { target = cur = set = scrollY; de.style.scrollBehavior = 'auto'; }
      target = Math.max(0, Math.min(maxY(), target + dy));
      if (!raf) raf = requestAnimationFrame(step);
    }, { passive: false });
    // Keyboard, scrollbar, links and page changes move the page directly: start the next glide from there.
    addEventListener('scroll', function () { if (!raf) target = cur = scrollY; }, { passive: true });
    addEventListener('resize', function () { target = Math.min(target, maxY()); }, { passive: true });
  })();

  /* Header and menus */
  var top = $('#top'), dds = $$('.dd'), burger = $('.burger'), sheet = $('#sheetnav'), timer;
  function setDD(d) { dds.forEach(function (x) { var on = x === d; $('button', x).setAttribute('aria-expanded', on); $('.mega', x).classList.toggle('on', on); }); top.classList.toggle('open', !!d); }
  dds.forEach(function (d) {
    var b = $('button', d);
    b.addEventListener('click', function (e) { if (e.detail && matchMedia('(hover:hover)').matches) return setDD(d); setDD(b.getAttribute('aria-expanded') === 'true' ? null : d); });
    d.addEventListener('mouseenter', function () { clearTimeout(timer); setDD(d); });
    d.addEventListener('mouseleave', function () { timer = setTimeout(function () { setDD(null); }, 160); });
    d.addEventListener('focusout', function (e) { if (!d.contains(e.relatedTarget)) setDD(null); });
  });
  function setSheet(on) { sheet.hidden = !on; burger.setAttribute('aria-expanded', on); burger.setAttribute('aria-label', on ? 'Close menu' : 'Open menu'); document.body.style.overflow = on ? 'hidden' : ''; top.classList.toggle('open', on); }
  burger.addEventListener('click', function () { setSheet(sheet.hidden); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var o = $('.dd button[aria-expanded=true]'); setDD(null); if (o) o.focus(); if (!sheet.hidden) { setSheet(false); burger.focus(); } } });
  matchMedia('(min-width:1121px)').addEventListener('change', function (e) { if (e.matches) setSheet(false); });

  /* Film loops play only while visible, and one control pauses them all */
  var paused = still, seen = new Set();
  function run(v) { if (paused || !seen.has(v) || v.closest('.off') || (v.hasAttribute('data-step') && !v.hasAttribute('data-on'))) return v.pause(); var p = v.play(); if (p) p.catch(function () {}); }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); run(e.target); }); }, { threshold: .05 });
  var vids = $$('video[data-loop],video[data-step]'); vids.forEach(function (v) { v.muted = true; io.observe(v); });
  function label() { $$('[data-pause]').forEach(function (b) { b.setAttribute('aria-pressed', paused); $('span', b).textContent = paused ? 'Play motion' : 'Pause motion'; }); }
  $$('[data-pause]').forEach(function (b) { b.addEventListener('click', function () { paused = !paused; label(); vids.forEach(run); document.dispatchEvent(new CustomEvent('lv-pause', { detail: paused })); }); }); label();

  /* Opening statement lights up word by word */
  var says = $$('[data-lit]').map(function (p) { if (still) return null; p.innerHTML = p.textContent.split(' ').map(function (w) { return '<span>' + w + '</span>'; }).join(' '); p.classList.add('js'); return p; }).filter(Boolean);

  function lit(p, n) { var w = p.children; for (var i = 0; i < w.length; i++) w[i].classList.toggle('lit', i < n); }
  document.addEventListener('lv-engine', function () { says.forEach(function (p) { var s = p.closest('[data-scrub]'); if (s && window.LV_SCRUB) LV_SCRUB(s, function (v) { lit(p, Math.round((v * 1.25 + .06) * p.children.length)); }); else lit(p, 999); }); });
  function onScroll() { top.classList.toggle('stuck', scrollY > 8); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Hero stage: one piece at a time, revealed by a scan line. Chips, the prompt and a slow auto-cycle choose it. */
  $$('[data-focus]').forEach(function (fo) {
    var items = JSON.parse(fo.dataset.focus), slots = $$('.fs', fo), hero = fo.closest('.hero2'), chips = $$('[data-go]', hero), cap = $('[data-cap]', fo), open = $('[data-open]', fo), f = $('form', hero), inp = f && $('input', f), cur = 0, auto = !still, timer, typing, vis = true;
    function media(k, on) {
      var s = slots[k]; s.classList.toggle('off', !on); var v = $('video', s);
      if (v) { if (on && !paused) { v.preload = 'auto'; var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); }
      var mo = $('.mo', s); if (mo && mo._m) { if (on && !paused) mo._m.start(); else mo._m.stop(); }
    }
    function type(s) { if (!inp || !s) return; clearInterval(typing); var i = 0; inp.placeholder = ''; typing = setInterval(function () { inp.placeholder = s.slice(0, ++i); if (i >= s.length) clearInterval(typing); }, 26); }
    function next() { if (vis && !paused) go((cur + 1) % items.length); else timer = setTimeout(next, 2000); }
    function go(k, user) {
      if (user) auto = false; if (k === cur) return; var prev = cur; cur = k;
      chips.forEach(function (c, j) { c.setAttribute('aria-pressed', j === k); });
      slots.forEach(function (s, j) { s.classList.toggle('on', j === k); s.classList.toggle('leaving', j === prev); });
      setTimeout(function () { slots[prev].classList.toggle('leaving', false); if (prev !== cur) media(prev, false); }, 1300);
      media(k, true); fo.classList.toggle('scan', false); void fo.offsetWidth; fo.classList.toggle('scan', true);
      cap.textContent = items[k].cap; open.dataset.open = items[k].id; if (auto) type(items[k].ask);
      clearTimeout(timer); if (auto) timer = setTimeout(next, 6500);
    }
    chips.forEach(function (c, k) { c.addEventListener('click', function () { go(k, true); if (inp) { inp.value = ''; clearInterval(typing); inp.placeholder = items[k].ask; } }); });
    if (f) {
      inp.addEventListener('focus', function () { auto = false; clearTimeout(timer); });
      f.addEventListener('submit', function (e) {
        e.preventDefault(); var v = (inp.value || inp.placeholder).toLowerCase(), best = cur, top = 0;
        items.forEach(function (it, k) { var n = it.keys.filter(function (w) { return new RegExp('(^|[^a-z])' + w).test(v); }).length; if (n > top) { top = n; best = k; } });
        if (inp.value.trim()) store.set('lv-idea', inp.value.trim()); go(best, true);
      });
    }
    new IntersectionObserver(function (es) { vis = es[0].isIntersecting; media(cur, vis); }).observe(fo);
    setTimeout(function () { slots.forEach(function (s, j) { if (j !== cur) media(j, false); }); }, 400);
    fo.classList.toggle('scan', true); if (auto) timer = setTimeout(next, 6500);
  });

  /* Home hero prompt: find the closest example and open it */
  $$('.hero2.home').forEach(function (h) {
    var asks = JSON.parse(h.dataset.asks), f = $('form', h), inp = $('input', f), tid, k = 0, list = ['A website for my clinic', 'An app for our field team', 'A film for our new product', 'A WhatsApp assistant that takes bookings', 'A launch campaign that brings leads', 'One map of all our systems'];
    function type() { if (still || document.activeElement === inp) return; var s = list[k++ % list.length], i = 0; clearInterval(tid); tid = setInterval(function () { inp.placeholder = s.slice(0, ++i); if (i >= s.length) { clearInterval(tid); setTimeout(type, 2600); } }, 34); }
    setTimeout(type, 1500); inp.addEventListener('focus', function () { clearInterval(tid); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var v = (inp.value || inp.placeholder).toLowerCase(), best = asks[0].id, top = 0;
      v += ' '; asks.forEach(function (it) { var n = it.keys.filter(function (w) { return new RegExp('(^|[^a-z])' + w).test(v); }).length * (it.w || 1); if (n > top) { top = n; best = it.id; } });
      if (inp.value.trim()) store.set('lv-idea', inp.value.trim());
      var b = document.createElement('button'); b.type = 'button'; b.hidden = true; b.dataset.open = best; h.appendChild(b); b.click(); b.remove();
    });
  });

  /* Our Work: rows of work drifting left and right. Each row repeats its pieces until it is wider than the screen,
     then doubles so the loop has no seam. Only the first copy of each piece can take keyboard focus. */
  $$('[data-fa]').forEach(function (fa) {
    var rows = $$('.fa-row', fa), seenIds = {}, tiles = $$('.pc', fa).filter(function (t) { if (seenIds[t.dataset.open]) return false; return (seenIds[t.dataset.open] = true); }).map(function (t) { return t.cloneNode(true); }), cur = '', lastW = innerWidth;
    fa.classList.toggle('still', still); fa.classList.toggle('paused', paused);
    function copy(t, ghost) { var c = t.cloneNode(true); if (ghost) { c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; } return c; }
    var vio = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target; if (e.isIntersecting && !paused) { var pr = v.play(); if (pr) pr.catch(function () {}); } else v.pause(); }); }, { rootMargin: '0px 120px' });
    fa._watch = function () { $$('video', fa).forEach(function (v) { v.muted = true; vio.observe(v); }); if (window.LV_MOTION) LV_MOTION.all(fa); };
    fa._fill = function (f) {
      vio.disconnect(); cur = f || ''; var list = tiles.filter(function (t) { return !cur || t.dataset.s === cur; }); setTimeout(function () { fa._watch(); }, 0);
      var n = still ? 1 : list.length >= 12 ? 3 : list.length >= 6 ? 2 : 1;
      rows.forEach(function (r, k) { r.hidden = k >= n; $('.fa-track', r).textContent = ''; });
      for (var k = 0; k < n; k++) {
        var tr = $('.fa-track', rows[k]), mine = list.filter(function (_, i) { return i % n === k; });
        mine.forEach(function (t) { tr.append(copy(t)); }); if (still) continue;
        var w = tr.scrollWidth || 1, reps = Math.max(1, Math.ceil(innerWidth * 1.15 / w));
        for (var r = 1; r < reps; r++) mine.forEach(function (t) { tr.append(copy(t, true)); });
        $$('.pc', tr).slice(0).forEach(function (t, i) { if (i < mine.length * reps) tr.append(copy(t, true)); });
        tr.style.setProperty('--d', (w * reps / (innerWidth < 700 ? 26 : 36)).toFixed(1) + 's');
        tr.style.setProperty('--dir', k % 2 ? 'reverse' : 'normal'); tr.style.animationDelay = (-(w * reps / (innerWidth < 700 ? 26 : 36)) * k * .37).toFixed(1) + 's';
      }
    };
    fa._fill(''); fa._watch();
    addEventListener('resize', function () { if (Math.abs(innerWidth - lastW) < 60) return; lastW = innerWidth; fa._fill(cur); });
    document.addEventListener('lv-pause', function (e) { fa.classList.toggle('paused', e.detail); vio.disconnect(); if (e.detail) $$('video', fa).forEach(function (v) { v.pause(); }); else fa._watch(); });
  });

  /* Why Laveesho: scrolling scrubs one continuous film. Reason i holds on the scene at i*5 s,
     then the camera flows on to the next scene as the next reason comes up. */
  $$('.why').forEach(function (w) {
    var items = $$('dl>div', w), dots = $$('.ws-dots i', w), v = $('.why-film', w), cur = -1, tick = 0, want = 0, at = 0, loop = 0, primed = false, SEG = 5;
    function line() { return innerHeight * (innerWidth < 1061 || innerWidth / innerHeight < 1.05 ? .7 : .55); }
    function pick() {
      tick = 0; var L = line(), k = 0, f = 0;
      items.forEach(function (it, i) { if (it.getBoundingClientRect().top < L) k = i; });
      if (k < items.length - 1) { var t0 = items[k].getBoundingClientRect().top, t1 = items[k + 1].getBoundingClientRect().top; f = Math.max(0, Math.min(1, (L - t0) / ((t1 - t0) || 1))); }
      f = Math.max(0, Math.min(1, (f - .25) / .75)); f = f * f * (3 - 2 * f); // hold on the scene first, then ease into the next
      if (k !== cur) { cur = k; dots.forEach(function (d, i) { d.classList.toggle('on', i === k); }); items.forEach(function (it, i) { it.classList.toggle('now', i === k); }); }
      want = (still || paused) ? k * SEG : (k + f) * SEG; seek();
    }
    function seek() { if (!loop) loop = requestAnimationFrame(step); }
    function step() {
      loop = 0; if (!v || !v.duration) return;
      var end = v.duration - .05, goal = Math.min(want, end);
      at = (still || paused) ? goal : at + (goal - at) * .18;
      if (Math.abs(goal - at) < .01) at = goal;
      if (!v.seeking && Math.abs(v.currentTime - at) > .02) v.currentTime = at;
      if (at !== goal || v.seeking) loop = requestAnimationFrame(step);
    }
    if (v) {
      v.addEventListener('loadedmetadata', pick); v.addEventListener('seeked', seek);
      // iOS only paints a video's frames once it has played; play and pause once when it first comes near.
      new IntersectionObserver(function (es) { if (!es[0].isIntersecting || primed) return; primed = true; var p = v.play(); if (p) p.then(function () { v.pause(); seek(); }).catch(function () {}); }, { rootMargin: '400px 0px' }).observe(v);
    }
    document.addEventListener('lv-pause', function () { setTimeout(pick, 0); });
    addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(pick); }, { passive: true }); addEventListener('resize', pick); pick();
  });

  /* Portfolio filter and viewer */
  $$('[data-f]').forEach(function (b) { b.addEventListener('click', function () { $$('[data-f]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); $$('[data-fa]').forEach(function (fa) { fa._fill(b.dataset.f); }); }); });
  var view = $('#view'), all = JSON.parse($('#pieces').textContent), now = 0, pool = all;
  function showPiece(i) {
    now = (i + pool.length) % pool.length; var x = pool[now], m = $('.view-m', view); m.textContent = ''; m.scrollTop = 0; m.classList.toggle('tall', !!x.tall);
    var el; if (x.type === 'motion') { el = document.createElement('div'); el.className = 'mo'; el.dataset.motion = x.m; m.append(el); if (window.LV_MOTION) LV_MOTION.mount(el); }
    else if (x.type === 'photo') { el = document.createElement('div'); el.className = 'shots' + (x.shots.length > 3 ? ' q' : ''); x.shots.forEach(function (u, k) { var im = document.createElement('img'); im.src = (window.LV_ASSET && u.indexOf('/assets/') === 0 ? LV_ASSET + u.slice(8) : u); im.alt = x.name + ', photo ' + (k + 1) + ' of ' + x.shots.length; im.decoding = 'async'; var c = document.createElement('span'); c.append(im); el.append(c); }); m.append(el); }
    else { el = document.createElement('video'); el.muted = el.loop = el.playsInline = true; el.controls = true; el.poster = x.img; el.autoplay = !paused; el.src = x.video; m.append(el); }
    $('.view-k', view).textContent = x.kind; $('#view-n').textContent = x.name; $('.view-x', view).textContent = x.text; $('.note', view).textContent = x.concept ? 'Concept by Laveesho. The brand name and data are examples.' : x.client ? 'Client work, made by Laveesho and shown with permission.' : x.type === 'photo' ? 'AI photo shoot by Laveesho. The products and models are AI-generated examples.' : 'Film by Laveesho.';
    var ul = $('ul', view); ul.textContent = ''; x.pts.forEach(function (t) { var l = document.createElement('li'); l.textContent = t; ul.append(l); });
    var a = $('a.btn', view); a.dataset.service = x.sn; a.dataset.seed = 'I would like something like ' + x.name + ' (' + x.kind + '). ';
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-open]'); if (!b) return; pool = all; showPiece(all.findIndex(function (x) { return x.id === b.dataset.open; })); view.showModal(); document.documentElement.style.overflow = 'hidden'; });
  view.addEventListener('close', function () { $('.view-m', view).textContent = ''; document.documentElement.style.overflow = ''; });
  view.addEventListener('click', function (e) { if (e.target === view || e.target.closest('.view-c') || e.target.closest('a')) view.close(); });
  $$('[data-v]', view).forEach(function (b) { b.addEventListener('click', function () { showPiece(now + +b.dataset.v); }); });
  view.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') showPiece(now + 1); if (e.key === 'ArrowLeft') showPiece(now - 1); });

  /* Example workflow tabs */
  $$('[data-demo]').forEach(function (d) {
    var tabs = $$('[role=tab]', d), panels = $$('[role=tabpanel]', d);
    function pick(i, f) { tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; panels[k].hidden = k !== i; panels[k].classList.remove('play'); }); void panels[i].offsetWidth; panels[i].classList.add('play'); if (f) tabs[i].focus(); }
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { pick(i); }); t.addEventListener('keydown', function (e) { var n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (n) { e.preventDefault(); pick((i + n + tabs.length) % tabs.length, true); } }); });
  });

  /* Currency */
  $$('[data-cur]').forEach(function (b) { b.addEventListener('click', function () {
    var c = b.dataset.cur; $$('[data-cur]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    $$('.money').forEach(function (m) { var a = +m.dataset.aed; m.textContent = c === 'AED' ? 'AED ' + a.toLocaleString('en-US') : 'USD ' + (Math.round(a / 3.6725 / 10) * 10).toLocaleString('en-US'); });
  }); });

  /* Dubai time, for people reading from elsewhere */
  function tick() {
    var now = new Date(), t = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' });
    var diff = 240 + now.getTimezoneOffset(), h = Math.abs(diff) / 60, txt = diff === 0 ? 'the same time as you' : h + (h === 1 ? ' hour ' : ' hours ') + (diff > 0 ? 'ahead of you' : 'behind you');
    $$('[data-clock]').forEach(function (c) { c.textContent = 'It is ' + t + ' in Dubai, ' + txt + '.'; });
  }
  tick(); setInterval(tick, 20000);

  /* Carry choices into the project form */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    if (a.dataset.service) store.set('lv-service', a.dataset.service);
    if (a.dataset.seed) store.set('lv-idea', a.dataset.seed);
    if (a.dataset.jump) store.set('lv-jump', a.dataset.jump);
    setDD(null); if (!sheet.hidden) setSheet(false);
  });
  $$('[data-idea]').forEach(function (f) { f.addEventListener('submit', function (e) { e.preventDefault(); var v = $('input', f).value.trim(); if (v) store.set('lv-idea', v); if (window.LV_ROUTER) location.hash = 'contact'; else location.href = '/contact'; }); });

  var form = $('#brief');
  function fill() {
    if (!form) return;
    var s = store.get('lv-service'), i = store.get('lv-idea');
    if (s) { $$('[name=services]', form).forEach(function (c) { if (c.value === s) c.checked = true; }); store.del('lv-service'); }
    if (i) { form.goals.value = i; store.del('lv-idea'); }
    if (s || i) show();
  }
  function read() {
    var d = new FormData(form), g = function (k) { return (d.get(k) || '').toString().trim(); };
    return [['Services', d.getAll('services').join(', ')], ['Project and goals', g('goals')], ['Budget', g('budget')], ['Timeline', g('when')], ['Name', g('fullname')], ['Email', g('email')], ['WhatsApp', g('phone')], ['Company', g('company')], ['Industry', g('industry')]];
  }
  function show() {
    var dl = $('#sheet'); dl.textContent = '';
    read().forEach(function (r, i) { if (!r[1] && i > 3) return; var w = document.createElement('div'), t = document.createElement('dt'), d = document.createElement('dd'); t.textContent = r[0]; d.textContent = r[1] || 'Not added yet'; if (!r[1]) w.className = 'empty'; w.append(t, d); dl.append(w); });
  }
  if (form) {
    var text = '';
    var rules = { goals: function (v) { return v.trim() ? '' : 'Add a sentence about the project.'; }, fullname: function (v) { return v.trim() ? '' : 'Enter your name.'; }, email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter an email address like name@company.com.'; }, phone: function (v) { return v.replace(/\D/g, '').length >= 7 ? '' : 'Enter a number with its country code.'; } };
    var check = function (k) { var el = form.elements[k], m = rules[k](el.value); el.setAttribute('aria-invalid', !!m); el.setAttribute('aria-describedby', k + '-e'); $('#' + k + '-e').textContent = m; return !m; };
    Object.keys(rules).forEach(function (k) { form.elements[k].addEventListener('input', function () { if (this.getAttribute('aria-invalid') === 'true') check(k); }); });
    form.addEventListener('input', show);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = Object.keys(rules).filter(function (k) { return !check(k); });
      if (bad.length) return form.elements[bad[0]].focus();
      /* Server hook: POST the same fields here once the enquiry endpoint exists. */
      text = 'New project enquiry\n\n' + read().filter(function (r) { return r[1]; }).map(function (r) { return r[0] + ': ' + r[1]; }).join('\n');
      $('#sendwa').href = 'https://wa.me/971503940721?text=' + encodeURIComponent(text);
      form.hidden = true; form.style.display = 'none'; var r = $('#ready'); r.hidden = false; r.focus(); r.scrollIntoView({ block: 'center' });
    });
    $('#editbrief').addEventListener('click', function () { form.hidden = false; form.style.display = ''; $('#ready').hidden = true; $('#copybrief').textContent = 'Copy brief'; });
    $('#copybrief').addEventListener('click', function () { var b = this; navigator.clipboard.writeText(text).then(function () { b.textContent = 'Brief copied'; }, function () { var s = getSelection(), r = document.createRange(); r.selectNodeContents($('#sheet')); s.removeAllRanges(); s.addRange(r); b.textContent = 'Brief selected'; }); });
    show();
  }
  function mark(key) { $$('.nav>a').forEach(function (a) { var h = a.getAttribute('href').replace(/[#\/]/g, ''); if (h && h === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }

  if (window.LV_ROUTER) {
    var mains = $$('main[data-page]');
    var go = function () {
      var k = location.hash.slice(1) || 'home', m = mains.filter(function (x) { return x.dataset.page === k; })[0]; if (!m) { if (document.getElementById(k)) return; m = mains[0]; k = 'home'; }
      mains.forEach(function (x) { x.hidden = x !== m; });  mark(k); if (k === 'contact') fill();
      var j = store.get('lv-jump'); store.del('lv-jump');
      var t = k === 'industries' && j && document.getElementById(j);
      if (t) t.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: 0, behavior: 'instant' });
      document.dispatchEvent(new CustomEvent('lv-page'));
    };
    addEventListener('hashchange', go); go();
    document.addEventListener('click', function (e) { var a = e.target.closest('a[data-jump]'); if (a && location.hash === a.getAttribute('href')) setTimeout(go); });
  } else { var pg = $('main').dataset.page; mark(pg); fill(); store.del('lv-jump'); }
})();
