/* =========================================================
   ATELIER template — interactions
   No dependencies. Everything degrades gracefully.
   ========================================================= */
(() => {
  // Site root derived from this script's own URL, so links built in JS work under
  // any base path: GitHub Pages /<repo>/, a custom domain, or a local subfolder.
  const SITE_ROOT = (() => {
    const s = document.currentScript ||
      [...document.getElementsByTagName('script')].find(x => /assets\/js\/main\.js(\?|$)/.test(x.src));
    return s ? s.src.replace(/assets\/js\/main\.js.*$/, '') : (location.origin + '/');
  })();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const lerp = (a, b, n) => a + (b - a) * n;

  /* ---------- 1. Custom cursor (desktop, non-reduced only) ---------- */
  if (finePointer && !reduced) {
    document.body.classList.add('has-cursor');
    const ring = document.querySelector('.cursor__ring');
    const dot  = document.querySelector('.cursor__dot');
    let mx = innerWidth / 2, my = innerHeight / 2;   // mouse
    let rx = mx, ry = my;                            // ring (trails)

    addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
    });
    (function raf() {
      rx = lerp(rx, mx, 0.18); ry = lerp(ry, my, 0.18);
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(raf);
    })();

    // grow ring over interactive things
    document.querySelectorAll('[data-cursor-hover], a, button, input').forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  }

  /* ---------- 2. Header stuck + scroll progress ---------- */
  const header = document.querySelector('[data-header]');
  const progress = document.querySelector('[data-progress]');
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('is-stuck', y > 20);
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 3. Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));

  /* ---------- 4. Parallax (rAF, throttled to scroll) ---------- */
  if (!reduced) {
    const items = [...document.querySelectorAll('[data-parallax]')];
    let ticking = false;
    const move = () => {
      const vh = innerHeight;
      items.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const speed = parseFloat(el.dataset.parallax) || 0.15;
        const offset = (r.top + r.height / 2 - vh / 2) * -speed;
        el.style.transform = `translateY(${offset.toFixed(1)}px)`;
      });
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(move); } }, { passive: true });
    move();
  }

  /* ---------- 5. Fading transform carousels (hero + quotes) ---------- */
  document.querySelectorAll('[data-carousel]').forEach(car => {
    const track = car.querySelector('[data-track]');
    const dotsBox = car.querySelector('[data-dots]');
    const slides = track.children;
    const count = slides.length;
    let i = 0, timer;
    const interval = parseInt(car.dataset.autoplay) || 0;

    // build dots
    const dots = [...slides].map((_, n) => {
      const b = document.createElement('button');
      b.className = 'dot'; b.setAttribute('aria-label', `Go to slide ${n + 1}`);
      b.addEventListener('click', () => { go(n); restart(); });
      dotsBox.appendChild(b);
      return b;
    });

    const go = (n) => {
      i = (n + count) % count;
      track.style.transform = `translateX(${-i * 100}%)`;
      dots.forEach((d, k) => d.classList.toggle('is-active', k === i));
    };
    const restart = () => {
      if (!interval || reduced) return;
      clearInterval(timer);
      timer = setInterval(() => go(i + 1), interval);
    };

    go(0); restart();
    car.addEventListener('mouseenter', () => clearInterval(timer));
    car.addEventListener('mouseleave', restart);
  });

  /* ---------- 6. Products infinite marquee ---------- */
  const featured = document.getElementById('featured');
  if (featured && !reduced) {
    const track = featured.querySelector('[data-marquee-track]');
    const originals = Array.from(track.children);

    // duplicate the card set so translateX(-50%) loops seamlessly
    originals.forEach(card => {
      const clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelectorAll('[data-cursor-hover]').forEach(el => el.removeAttribute('data-cursor-hover'));
      track.appendChild(clone);
    });

    // constant speed (~50px/s) regardless of how many cards there are
    const setDuration = () => {
      const half = track.scrollWidth / 2;
      track.style.setProperty('--marquee-dur', Math.max(20, Math.round(half / 50)) + 's');
    };
    setDuration();
    addEventListener('resize', setDuration);

    // ← / → flip the scroll direction
    featured.querySelector('[data-prev]')?.addEventListener('click', () => track.classList.add('is-reversed'));
    featured.querySelector('[data-next]')?.addEventListener('click', () => track.classList.remove('is-reversed'));
  }

  /* ---------- 6b. Benefits strip: seamless at any width ---------- */
  const strip = document.querySelector('[data-marquee-strip]');
  if (strip) {
    const sTrack = strip.querySelector('.marquee__track');
    const baseHTML = sTrack.querySelector('.marquee__group').innerHTML;
    const build = () => {
      sTrack.innerHTML = '';
      const group = document.createElement('div');
      group.className = 'marquee__group';
      group.innerHTML = baseHTML;
      sTrack.appendChild(group);
      // repeat the phrase list until one group spans the full viewport width…
      let guard = 0;
      while (group.scrollWidth < strip.clientWidth && guard++ < 40) group.innerHTML += baseHTML;
      // …then add a second identical group so -50% wraps with no gap
      sTrack.appendChild(group.cloneNode(true));
      // constant ~60px/s speed no matter how wide the strip grew
      const half = sTrack.scrollWidth / 2;
      sTrack.style.setProperty('--marquee-dur', Math.max(18, Math.round(half / 60)) + 's');
    };
    build();
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 200); });
  }

  /* ---------- 7. Count-up stats ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const cio = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, target = parseInt(el.dataset.count);
      if (reduced) { el.textContent = target; cio.unobserve(el); return; }
      let n = 0; const t0 = performance.now(), dur = 1200;
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      cio.unobserve(el);
    });
  }, { threshold: 0.6 });
  counters.forEach(c => cio.observe(c));

  /* ---------- 8. Mobile menu ---------- */
  const burger = document.querySelector('[data-burger]');
  const nav = document.querySelector('[data-nav]');
  if (burger && nav) {
    const hdr = burger.closest('.header');
    // contact strip at the bottom of the mobile panel (hidden on desktop via CSS)
    const kontakt = (nav.querySelector('a[href$="kontakt.html"]') || {}).getAttribute?.('href') || 'info/kontakt.html';
    const extra = document.createElement('div');
    extra.className = 'nav__extra';
    extra.innerHTML = `<a href="${kontakt}#napisz" class="btn">Napisz do nas</a>` +
      '<a href="tel:+48511891500" class="btn btn--ghost">Zadzwoń · 511 891 500</a>' +
      '<small>Pon–Pt 10:00–18:00</small>';
    nav.appendChild(extra);
    const backdrop = document.createElement('div');
    backdrop.className = 'nav-backdrop';
    document.body.appendChild(backdrop);

    const setMenu = open => {
      nav.classList.toggle('is-open', open);
      backdrop.classList.toggle('is-open', open);
      hdr?.classList.toggle('menu-open', open);
      document.documentElement.classList.toggle('menu-lock', open);
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Zamknij menu' : 'Menu');
    };
    burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
    backdrop.addEventListener('click', () => setMenu(false));
    nav.querySelectorAll('a').forEach(l => l.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); burger.focus(); } });
    matchMedia('(min-width: 921px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  }

  /* ---------- 9. Cookie consent (RODO) ---------- */
  (function cookies() {
    const KEY = 'dk-cookie-consent';
    let stored = null;
    try { stored = localStorage.getItem(KEY); } catch (e) {}
    if (stored === 'all' || stored === 'essential') return;

    const bar = document.createElement('div');
    bar.className = 'cookiebar';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Zgoda na pliki cookies');
    bar.innerHTML =
      '<p class="cookiebar__text">Używamy plików cookies, aby strona działała poprawnie oraz w celach ' +
      'analitycznych. Możesz zaakceptować wszystkie lub tylko niezbędne. Więcej w ' +
      '<a href="' + SITE_ROOT + 'info/polityka-prywatnosci.html">Polityce prywatności</a>.</p>' +
      '<div class="cookiebar__actions">' +
      '<button type="button" class="btn btn--small btn--ghost" data-cookie="essential">Tylko niezbędne</button>' +
      '<button type="button" class="btn btn--small" data-cookie="all">Akceptuję wszystkie</button>' +
      '</div>';
    document.body.appendChild(bar);
    requestAnimationFrame(() => bar.classList.add('is-shown'));

    bar.addEventListener('click', e => {
      const choice = e.target.closest('[data-cookie]');
      if (!choice) return;
      try { localStorage.setItem(KEY, choice.dataset.cookie); } catch (e) {}
      bar.classList.remove('is-shown');
      setTimeout(() => bar.remove(), 400);
    });
  })();
})();
