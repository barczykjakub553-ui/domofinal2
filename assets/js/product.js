/* Domokoncept — renders a single product page from products.json (?p=<slug>).
   Replaces ~800 static p-*.html files with one template + one JSON. */
(async () => {
  const root = document.getElementById('product-root');
  if (!root) return;
  const esc = s => (s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const notFound = () => {
    root.innerHTML = '<section class="page-hero"><div class="container">' +
      '<nav class="breadcrumb"><a href="../">Home</a> <span>/</span> <a href="../sklep/">Sklep</a></nav>' +
      '<h1 class="page-hero__title">Nie znaleziono produktu</h1>' +
      '<p class="page-hero__sub"><a href="../sklep/">← Wróć do sklepu</a></p></div></section>';
  };

  const slug = new URLSearchParams(location.search).get('p');
  let index;
  try { index = await (await fetch('../assets/data/products.json')).json(); }
  catch (e) { notFound(); return; }
  const p = slug && index[slug];
  if (!p) { notFound(); return; }

  document.title = p.name + ' — Domokoncept';
  const md = document.querySelector('meta[name="description"]');
  if (md) md.content = p.name + ' — Domokoncept. Oferta na zapytanie — napisz do nas.';

  const imgs = (p.imgs && p.imgs.length) ? p.imgs : [p.img];
  const thumbs = imgs.length > 1
    ? '<div class="gallery__thumbs">' + imgs.map((u, i) =>
        `<button class="gal__thumb${i === 0 ? ' is-active' : ''}" data-full="${esc(u)}" aria-label="Zdjęcie ${i + 1}"><img loading="lazy" src="${esc(u)}" alt="" /></button>`
      ).join('') + '</div>'
    : '';
  const desc = p.desc || [];
  const lead = desc[0] ? `<p class="product-lead">${esc(desc[0])}</p>` : '';
  const full = desc.length > 1
    ? '<section class="section section--flush product-desc"><div class="container"><h2>Opis produktu</h2>' +
      desc.slice(1).map(d => `<p>${esc(d)}</p>`).join('') + '</div></section>'
    : '';

  const card = q => `      <a class="product product--link" href="../sklep/product.html?p=${q.slug}" data-cursor-hover data-name="${esc(q.name)}">
        <div class="product__media"><img loading="lazy" src="${esc(q.img)}" alt="${esc(q.name)}" />${q.outlet ? '<span class="product__tag">Outlet</span>' : ''}</div>
        <div class="product__info"><h3>${esc(q.name)}</h3><strong>Oferta na zapytanie</strong></div>
      </a>`;
  const rel = (p.rel || []).map(s => Object.assign({ slug: s }, index[s])).filter(q => q.name);
  const relHtml = rel.length
    ? '<section class="section section--flush"><div class="container"><header class="section__head"><p class="eyebrow">Zobacz też</p><h2 class="section__title">Podobne produkty</h2></header><div class="product-grid">' +
      rel.map(card).join('') + '</div></div></section>'
    : '';

  root.innerHTML = `
    <section class="page-hero page-hero--tight">
      <div class="container product-crumbs"><nav class="breadcrumb"><a href="../sklep/">Sklep</a> <span>/</span> <a href="../sklep/k-${p.catSlug}.html">${esc(p.catTitle)}</a> <span>/</span> ${esc(p.name)}</nav><button type="button" class="filters__search" data-search-open aria-label="Szukaj produktów"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.8-4.8"/></svg><span>Szukaj</span></button></div>
    </section>
    <section class="section section--flush">
      <div class="container product-single">
        <div class="gallery" data-gallery>
          <div class="gallery__main"><img id="gal-main" src="${esc(imgs[0])}" alt="${esc(p.name)}" /></div>
          ${thumbs}
        </div>
        <div class="product-summary">
          <h1 class="product-single__title">${esc(p.name)}</h1>
          <div class="product-single__price">Oferta na zapytanie</div>
          ${lead}
          <div class="product-single__cta">
            <a href="../info/kontakt.html?produkt=${encodeURIComponent(p.name)}#napisz" class="btn" data-cursor-hover>Zapytaj o produkt</a>
            <a href="tel:+48511891500" class="btn btn--ghost" data-cursor-hover>Zadzwoń · 511 891 500</a>
          </div>
          <ul class="product-single__meta">
            ${p.brand ? `<li><span>Producent</span><span><a href="../sklep/k-${p.catSlug}.html?producent=${encodeURIComponent(p.brand)}">${esc(p.brand)}</a></span></li>` : ''}
            <li><span>Kategoria</span><span>${esc(p.catsMeta)}</span></li>
            <li><span>Raty</span><span>0% z Comfino</span></li>
            <li><span>Kontakt</span><span>Pon–Pt 10:00–18:00 · <a href="../info/kontakt.html?produkt=${encodeURIComponent(p.name)}#napisz">napisz do nas</a></span></li>
          </ul>
        </div>
      </div>
    </section>
    ${full}
    ${relHtml}`;

  // gallery thumb switching (shop.js ran before this content existed)
  const gal = root.querySelector('[data-gallery]');
  const main = gal && gal.querySelector('#gal-main');
  let current = 0;
  const setActive = i => {
    current = i;
    main.src = imgs[i];
    gal.querySelectorAll('.gal__thumb').forEach((x, j) => x.classList.toggle('is-active', j === i));
  };
  if (gal && main) {
    gal.querySelectorAll('.gal__thumb').forEach((t, i) => t.addEventListener('click', () => setActive(i)));
  }

  /* ---------- lightbox: click main image → full, uncropped photo ---------- */
  if (!main) return;
  const multi = imgs.length > 1;
  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Powiększone zdjęcie: ' + p.name);
  lb.innerHTML = `
    <button class="lightbox__close" aria-label="Zamknij">&times;</button>
    ${multi ? '<button class="lightbox__nav lightbox__nav--prev" aria-label="Poprzednie zdjęcie">&#8249;</button><button class="lightbox__nav lightbox__nav--next" aria-label="Następne zdjęcie">&#8250;</button>' : ''}
    <figure class="lightbox__stage"><img class="lightbox__img" alt="${esc(p.name)}" /></figure>
    ${multi ? '<div class="lightbox__count"></div>' : ''}`;
  document.body.appendChild(lb);
  const lbImg = lb.querySelector('.lightbox__img');
  const lbCount = lb.querySelector('.lightbox__count');
  let lastFocus = null;

  const show = i => {
    current = (i + imgs.length) % imgs.length;
    lbImg.classList.remove('is-loaded');
    lbImg.onload = () => lbImg.classList.add('is-loaded');
    lbImg.src = imgs[current];
    if (lbImg.complete) lbImg.classList.add('is-loaded');
    if (lbCount) lbCount.textContent = `${current + 1} / ${imgs.length}`;
  };
  const open = () => {
    lastFocus = document.activeElement;
    show(current);
    lb.classList.add('is-open');
    document.documentElement.classList.add('lightbox-lock');
    lb.querySelector('.lightbox__close').focus();
  };
  const close = () => {
    lb.classList.remove('is-open');
    document.documentElement.classList.remove('lightbox-lock');
    setActive(current);
    if (lastFocus) lastFocus.focus();
  };

  const mainWrap = gal.querySelector('.gallery__main');
  mainWrap.classList.add('is-zoomable');
  mainWrap.setAttribute('role', 'button');
  mainWrap.setAttribute('tabindex', '0');
  mainWrap.setAttribute('aria-label', 'Powiększ zdjęcie');
  mainWrap.addEventListener('click', open);
  mainWrap.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });

  lb.addEventListener('click', e => {
    if (e.target.closest('.lightbox__nav--prev')) show(current - 1);
    else if (e.target.closest('.lightbox__nav--next')) show(current + 1);
    else if (!e.target.closest('.lightbox__img')) close();   // backdrop or ×
  });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft' && multi) show(current - 1);
    else if (e.key === 'ArrowRight' && multi) show(current + 1);
  });
  let touchX = null;
  lb.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (touchX === null || !multi) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });
})();
