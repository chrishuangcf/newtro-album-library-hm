/* Donations. Put your link here (Buy Me a Coffee, Ko-fi, GitHub Sponsors, PayPal.me...).
   Leave all empty and the whole "Support" block stays hidden. Use `url` for one link, or set coffee/beer separately. */
const DONATE = { url: "https://ko-fi.com/photodesignch", coffee: "", beer: "" };

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- scroll reveal ---- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; io.observe(el); });

  /* ---- image swap helper (fade out, swap, fade in) ---- */
  const swap = (img, src, alt, done) => {
    if (img.getAttribute('src') === src) return;
    const pre = new Image();
    pre.src = src;
    const go = () => {
      img.classList.add('swap');
      setTimeout(() => {
        img.src = src; img.alt = alt || '';
        requestAnimationFrame(() => img.classList.remove('swap'));
        done && done();
      }, reduced ? 0 : 280);
    };
    pre.decode ? pre.decode().then(go, go) : go();
  };

  /* ---- hero tilt follows the pointer ---- */
  const stage = $('[data-tilt]');
  if (stage && !reduced && matchMedia('(hover: hover)').matches) {
    const shot = $('.hero-shot', stage);
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      shot.style.transform = `rotateY(${-7 + x * 8}deg) rotateX(${3 - y * 6}deg) rotate(.6deg)`;
    });
    stage.addEventListener('pointerleave', () => { shot.style.transform = ''; });
  }

  /* ---- 01 library tabs ---- */
  const lib = $('[data-tabs]');
  if (lib) {
    const tabs = $$('[role="tab"]', lib);
    const img = $('#lib-img'), cap = $('#lib-cap');
    const select = (t) => {
      tabs.forEach((b) => { b.setAttribute('aria-selected', String(b === t)); b.tabIndex = b === t ? 0 : -1; });
      swap(img, t.dataset.src, t.dataset.alt, () => { cap.textContent = t.dataset.cap; });
    };
    tabs.forEach((t, i) => {
      t.tabIndex = i ? -1 : 0;
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (!k) return;
        e.preventDefault();
        const n = tabs[(i + k + tabs.length) % tabs.length];
        n.focus(); select(n);
      });
    });
  }

  /* ---- 01 catalog: CD / MiniDisc ---- */
  const cat = $('[data-cat]');
  if (cat) {
    const tabs = $$('.cat-switch [role="tab"]', cat);
    const pick = (t) => {
      tabs.forEach((b) => {
        const on = b === t;
        b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
        $('#' + b.getAttribute('aria-controls')).hidden = !on;
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(t));
      t.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        n.focus(); pick(n);
      });
    });
  }

  /* ---- rooms parallax ---- */
  const bg = $('[data-parallax]');
  if (bg && !reduced) {
    const sec = bg.parentElement;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = sec.getBoundingClientRect();
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // -1..1 around centre
      bg.style.transform = `translate3d(0, ${(-p * 60).toFixed(1)}px, 0) scale(1.06)`;
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    update();
  }

  /* ---- 04 rail: drag, arrows ---- */
  const rail = $('[data-rail]');
  if (rail) {
    const step = () => rail.querySelector('.rail-item').getBoundingClientRect().width + 22;
    $('[data-rail-prev]').addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' }));
    $('[data-rail-next]').addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' }));
    rail.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') rail.scrollBy({ left: step(), behavior: 'smooth' });
      if (e.key === 'ArrowLeft') rail.scrollBy({ left: -step(), behavior: 'smooth' });
    });
    let down = false, sx = 0, sl = 0, moved = false;
    rail.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft;
    });
    addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 4) { moved = true; rail.classList.add('drag'); }
      rail.scrollLeft = sl - dx;
    });
    addEventListener('pointerup', () => {
      if (!down) return;
      down = false; rail.classList.remove('drag');
      if (moved) rail.dataset.justDragged = '1', setTimeout(() => delete rail.dataset.justDragged, 0);
    });
    // a drag should not open the lightbox
    rail.addEventListener('click', (e) => { if (rail.dataset.justDragged) e.stopPropagation(); }, true);
  }

  /* ---- 05 bookshelf: the sticky image follows the step in view ---- */
  const steps = $$('.step');
  if (steps.length) {
    const img = $('#shelf-img'), pips = $$('.pips li');
    const so = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const s = e.target;
        steps.forEach((x) => x.classList.toggle('on', x === s));
        pips.forEach((p, i) => p.classList.toggle('on', i === +s.dataset.step));
        swap(img, s.dataset.src, s.dataset.alt);
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach((s) => so.observe(s));
    steps[0].classList.add('on');
  }

  /* ---- 06 audiophile: auto-advancing tabs ---- */
  const aud = $('[data-aud]');
  if (aud) {
    const bar = $('.aud-tabs', aud);
    const tabs = $$('[role="tab"]', bar);
    const img = $('#aud-img'), cap = $('#aud-cap');
    const DUR = 6000;
    let idx = 0, timer = 0, auto = !reduced, visible = false;
    bar.style.setProperty('--dur', `${DUR}ms`);

    const show = (i, user) => {
      idx = i;
      const t = tabs[i];
      // restart the progress bar
      tabs.forEach((b) => b.setAttribute('aria-selected', 'false'));
      void bar.offsetWidth;
      t.setAttribute('aria-selected', 'true');
      swap(img, t.dataset.src, t.dataset.alt, () => { cap.textContent = t.dataset.cap; });
      if (user) { auto = false; bar.classList.add('paused'); }
      schedule();
    };
    const schedule = () => {
      clearTimeout(timer);
      if (auto && visible) timer = setTimeout(() => show((idx + 1) % tabs.length), DUR);
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(i, true));
      t.addEventListener('keydown', (e) => {
        const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!k) return;
        e.preventDefault();
        const n = (i + k + tabs.length) % tabs.length;
        tabs[n].focus(); show(n, true);
      });
    });
    if (!auto) bar.classList.add('paused');
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) show(idx); else clearTimeout(timer); }, { threshold: 0.35 }).observe(aud);
  }

  /* ---- lightbox over every screenshot ---- */
  const lb = $('#lightbox'), lbImg = $('img', lb), lbCap = $('.lb-cap', lb);
  const shots = () => $$('[data-open]').filter((el) => el.getClientRects().length);
  let cur = -1, lastFocus = null;
  const srcOf = (el) => $('img', el);
  const open = (i) => {
    const list = shots();
    cur = (i + list.length) % list.length;
    const im = srcOf(list[cur]);
    lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt;
    const c = $('figcaption', list[cur]);
    lbCap.textContent = c ? c.textContent.trim() : im.alt;
    if (lb.hidden) { lastFocus = document.activeElement; lb.hidden = false; document.body.style.overflow = 'hidden'; $('.lb-close', lb).focus(); }
  };
  const close = () => { lb.hidden = true; document.body.style.overflow = ''; lastFocus && lastFocus.focus && lastFocus.focus(); };
  document.addEventListener('click', (e) => {
    const f = e.target.closest('[data-open]');
    if (f && !lb.contains(e.target)) { e.preventDefault(); open(shots().indexOf(f)); }
  });
  $('.lb-close', lb).addEventListener('click', close);
  $('.lb-prev', lb).addEventListener('click', () => open(cur - 1));
  $('.lb-next', lb).addEventListener('click', () => open(cur + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target === lbImg) close(); });
  addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') open(cur - 1);
    if (e.key === 'ArrowRight') open(cur + 1);
  });

  /* ---- donate buttons: only shown when a link is configured ---- */
  (() => {
    const links = { coffee: DONATE.coffee || DONATE.url, beer: DONATE.beer || DONATE.url };
    if (!links.coffee && !links.beer) return;
    $$('[data-donate-link]').forEach((a) => {
      const href = links[a.dataset.donateLink];
      if (href) a.href = href; else a.hidden = true;
    });
    $$('[data-donate], [data-donate-foot]').forEach((el) => { el.hidden = false; });
  })();
})();
