/* Domokoncept — renders a single product page from assets/data/products.js (?p=<slug>).
   Replaces ~800 static p-*.html files with one template + one JSON. */
(async () => {
  const root = document.getElementById('product-root');
  if (!root) return;
  const esc = s => (s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const notFound = () => {
    root.innerHTML = '<section class="page-hero"><div class="container">' +
      '<nav class="breadcrumb"><a href="../index.html">Home</a> <span>/</span> <a href="../sklep/index.html">Sklep</a></nav>' +
      '<h1 class="page-hero__title">Nie znaleziono produktu</h1>' +
      '<p class="page-hero__sub"><a href="../sklep/index.html">← Wróć do sklepu</a></p></div></section>';
  };

  /* brand -> its page listing every product of that brand (sklep/m-<slug>.html) */
  const BRAND_PAGE = { 'Vilmers': 'vilmers', 'SITS': 'sits', 'Comforty': 'comforty', 'Paged': 'paged', 'Fameg': 'fameg',
    'Flexlux': 'flexlux', 'Selfia': 'selfia', 'Take Me Home': 'take-me-home', 'Szyszka': 'szyszka', 'Tamm Room': 'tamm-room',
    'Fargotex': 'fargotex', 'LoftDecora': 'loftdecora', 'Doki': 'doki', 'Thoro': 'thoro', 'Iwona Kosicka': 'iwona-kosicka' };
  const slug = new URLSearchParams(location.search).get('p');
  let index;
  try { index = await window.DKLoad('products'); }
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

  /* karta produktu: manufacturer's PDF data sheet (dimensions, modules, materials) from assets/pdf/karty/ */
  const model = p.name.replace(/\s+[–-]\s+Domokoncept.*$/i, '').replace(/\s+(Vilmers|SITS|Comforty)\b.*$/i, '').trim();
  const sheet = p.card ? {
    href: '../assets/pdf/karty/' + p.card.f,
    title: 'Karta produktu ' + model,
    info: `PDF · ${p.card.lang === 'PL' ? 'po polsku' : 'po angielsku'} · ${p.card.kb >= 1024 ? (p.card.kb / 1024).toFixed(1).replace('.', ',') + ' MB' : p.card.kb + ' KB'}`
  } : null;
  const PDF_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 11v6m-3-3 3 3 3-3"/></svg>';
  const sheetLink = sheet
    ? `<a class="product-sheet-link" href="${sheet.href}" target="_blank" rel="noopener" data-cursor-hover>${PDF_ICON}<span>Do pobrania: <strong>${esc(sheet.title)}</strong> <small>(${sheet.info})</small></span></a>`
    : '';
  const sheetSection = sheet
    ? `<section class="section section--flush product-sheet" id="karta-produktu"><div class="container"><div class="product-sheet__box">
        <div class="product-sheet__icon">${PDF_ICON}</div>
        <div class="product-sheet__text"><p class="eyebrow">Karta produktu</p><h2>${esc(sheet.title)}</h2>
          <p>Wymiary, warianty i materiały — oficjalna karta producenta ${esc(p.brand || '')}. <small>${sheet.info}</small></p></div>
        <div class="product-sheet__actions">
          <a class="btn" href="${sheet.href}" target="_blank" rel="noopener" data-cursor-hover>Otwórz kartę</a>
          <a class="btn btn--ghost" href="${sheet.href}" download data-cursor-hover>Pobierz PDF</a>
        </div></div></div></section>`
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
      <div class="container product-crumbs"><nav class="breadcrumb"><a href="../sklep/index.html">Sklep</a> <span>/</span> <a href="../sklep/k-${p.catSlug}.html">${esc(p.catTitle)}</a> <span>/</span> ${esc(p.name)}</nav><button type="button" class="filters__search" data-search-open aria-label="Szukaj produktów"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.8-4.8"/></svg><span>Szukaj</span></button></div>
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
          ${sheetLink}
          <ul class="product-single__meta">
            ${p.brand ? `<li><span>Producent</span><span><a href="${BRAND_PAGE[p.brand] ? `../sklep/m-${BRAND_PAGE[p.brand]}.html` : `../sklep/k-${p.catSlug}.html?producent=${encodeURIComponent(p.brand)}`}">${esc(p.brand)}</a></span></li>` : ''}
            <li><span>Kategoria</span><span>${esc(p.catsMeta)}</span></li>
            <li><span>Raty</span><span>0% z Comfino</span></li>
            <li><span>Kontakt</span><span>Pon–Pt 10:00–18:00 · <a href="../info/kontakt.html?produkt=${encodeURIComponent(p.name)}#napisz">napisz do nas</a></span></li>
          </ul>
        </div>
      </div>
    </section>
    ${full}
    ${sheetSection}
    <div data-swatch-slot></div>
    ${relHtml}`;

  renderSwatches(p).catch(() => {});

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

  /* ---------- wzorniki: fabric / wood-finish swatches from assets/data/wzorniki.js ---------- */
  async function renderSwatches(p) {
    const slot = root.querySelector('[data-swatch-slot]');
    if (!slot) return;
    const data = await window.DKLoad('wzorniki');
    const rule = (data.rules || []).find(r => r.brand === p.brand && (!r.cats || r.cats.includes(p.catSlug)));
    const samplers = rule ? rule.samplers.map(k => Object.assign({ key: k }, data.samplers[k])).filter(s => s.collections) : [];
    if (!samplers.length) { slot.remove(); return; }

    const IMG = '../images/wzorniki/';
    const isWood = s => s.key.endsWith('drewno');
    const heading = samplers.every(isWood) ? 'Wybarwienia drewna' : samplers.some(isWood) ? 'Tkaniny i wybarwienia' : 'Tkaniny i kolory';
    const inquiry = extra => `../info/kontakt.html?produkt=${encodeURIComponent(p.name + (extra ? ' — ' + extra : ''))}#napisz`;
    const askBtn = root.querySelector('.product-single__cta .btn');

    // small hint in the summary, next to the CTA
    const cta = root.querySelector('.product-single__cta');
    if (cta) cta.insertAdjacentHTML('afterend',
      `<a class="product-swatch-link" href="#wzornik"><span class="product-swatch-link__dots" aria-hidden="true">${
        samplers[0].collections[0].swatches.slice(0, 4).map(s => `<img src="${IMG}${samplers[0].key}/${esc(s[0])}" alt="" />`).join('')
      }</span>Zobacz dostępne ${samplers.every(isWood) ? 'wybarwienia' : 'tkaniny i kolory'}</a>`);

    slot.outerHTML = `
    <section class="section section--flush swatches" id="wzornik">
      <div class="container">
        <header class="section__head"><p class="eyebrow">Wzorniki · personalizacja</p><h2 class="section__title">${heading}</h2></header>
        ${samplers.length > 1 ? `<div class="sw-tabs" role="tablist">${samplers.map((s, i) =>
          `<button type="button" role="tab" class="sw-tab" data-sampler="${i}" aria-selected="${i === 0}">${esc(s.tab)}</button>`).join('')}</div>` : ''}
        <div class="sw-body" data-sw-body></div>
      </div>
    </section>`;
    const sec = root.querySelector('#wzornik');
    const body = sec.querySelector('[data-sw-body]');
    let si = 0, ci = 0;

    const collLabel = c => c.group ? `<small>${esc(c.group.replace('Grupa ', 'gr. ').replace('Kat. ', 'kat. '))}</small>` : '';
    const drawSampler = () => {
      const s = samplers[si];
      body.innerHTML = `
        <div class="sw-colls" role="listbox" aria-label="Kolekcja">${s.collections.map((x, i) =>
          `<button type="button" class="sw-coll" role="option" data-coll="${i}" aria-selected="${i === ci}">${esc(x.name)}${collLabel(x)}</button>`).join('')}</div>
        <div class="sw-detail" data-sw-detail></div>`;
      drawColl();
    };
    const drawColl = () => {
      const s = samplers[si], c = s.collections[ci];
      body.querySelectorAll('.sw-coll').forEach((b, j) => b.setAttribute('aria-selected', String(j === ci)));
      const meta = [c.maker, c.group].filter(Boolean).map(esc).join(' · ');
      const spec = (c.spec || []).map(([k, v]) => `<li><span>${esc(k)}</span><span>${esc(v)}</span></li>`).join('');
      body.querySelector('[data-sw-detail]').innerHTML = `
          <div class="sw-detail__head">
            <div><h3 class="sw-detail__title">${esc(c.name)}</h3>${meta ? `<p class="sw-detail__meta">${meta}</p>` : ''}</div>
            ${spec ? `<ul class="sw-spec">${spec}</ul>` : ''}
          </div>
          ${c.note ? `<p class="sw-detail__note">${esc(c.note)}</p>` : ''}
          <div class="sw-grid">${c.swatches.map((w, i) =>
            `<button type="button" class="sw" data-sw="${i}" aria-pressed="false" title="${esc(c.name + ' ' + w[1])}">
              <img loading="lazy" src="${IMG}${s.key}/${esc(w[0])}" alt="${esc(c.name + ' ' + w[1])}" width="140" height="140" />
              <span class="sw__name">${esc(w[1])}</span>${w[2] ? `<span class="sw__sub">${esc(w[2])}</span>` : ''}
            </button>`).join('')}</div>
          <div class="sw-pick" data-sw-pick hidden></div>
          <p class="sw-foot">${esc(s.note || '')} <a href="${esc(s.pdf)}" target="_blank" rel="noopener">Pobierz pełny wzornik (PDF, ${esc(s.pdfSize)})</a></p>`;
      if (askBtn) askBtn.href = inquiry('');
    };
    const choose = i => {
      const s = samplers[si], c = s.collections[ci], w = c.swatches[i];
      body.querySelectorAll('.sw').forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      const what = `${isWood(s) ? 'wybarwienie' : 'tkanina'}: ${c.name} ${w[1]}${c.group ? ', ' + c.group.toLowerCase() : ''}`;
      const box = body.querySelector('[data-sw-pick]');
      box.hidden = false;
      box.innerHTML = `<img src="${IMG}${s.key}/${esc(w[0])}" alt="" />
        <div class="sw-pick__txt"><small>Wybrano</small><strong>${esc(c.name)} · ${esc(w[1])}</strong>${w[2] ? `<span>${esc(w[2])}</span>` : ''}</div>
        <a class="btn" href="${inquiry(what)}">Zapytaj o ten wariant</a>`;
      if (askBtn) askBtn.href = inquiry(what);
    };

    sec.addEventListener('click', e => {
      const tab = e.target.closest('[data-sampler]');
      if (tab) {
        si = +tab.dataset.sampler; ci = 0;
        sec.querySelectorAll('.sw-tab').forEach(t => t.setAttribute('aria-selected', String(t === tab)));
        drawSampler(); return;
      }
      const coll = e.target.closest('[data-coll]');
      if (coll) { ci = +coll.dataset.coll; drawColl(); return; }
      const sw = e.target.closest('[data-sw]');
      if (sw) choose(+sw.dataset.sw);
    });
    drawSampler();
  }
})();
