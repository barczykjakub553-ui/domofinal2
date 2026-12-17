/* Domokoncept — product gallery, listing producer filter + sort, product search. No dependencies. */
(() => {
  /* data loader: assets/data/<name>.js sets window.DK_DATA[name]; <script> works on any host and from disk (file://), unlike fetch() */
  const DATA_BASE = new URL('../data/', document.currentScript.src).href;
  const pending = {};
  window.DKLoad = name => {
    const D = window.DK_DATA || {};
    if (D[name]) return Promise.resolve(D[name]);
    return pending[name] || (pending[name] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = DATA_BASE + name + '.js?v=20261217';
      s.onload = () => (window.DK_DATA && window.DK_DATA[name]) ? resolve(window.DK_DATA[name]) : reject(new Error(name));
      s.onerror = () => { delete pending[name]; s.remove(); reject(new Error(name)); };
      document.head.appendChild(s);
    }));
  };
  const SHOP_URL = new URL('../../sklep/', document.currentScript.src).href;
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l');
  const plural = n => n === 1 ? 'produkt' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) ? 'produkty' : 'produktów';
  const ICON_SEARCH = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.8-4.8"/></svg>';

  /* ---------- product-page gallery ---------- */
  const gal = document.querySelector('[data-gallery]');
  if (gal) {
    const main = gal.querySelector('#gal-main');
    gal.querySelectorAll('.gal__thumb').forEach(t => {
      t.addEventListener('click', () => {
        if (main) main.src = t.dataset.full;
        gal.querySelectorAll('.gal__thumb').forEach(x => x.classList.remove('is-active'));
        t.classList.add('is-active');
      });
    });
  }

  /* ---------- product search (magnifier → overlay) ---------- */
  let index = null;
  const loadIndex = () => index || (index = window.DKLoad('products').then(d =>
    Object.entries(d).map(([slug, p]) => ({
      slug, name: p.name, img: p.img, brand: p.brand || '', cat: p.catTitle || '', outlet: p.outlet,
      key: fold([p.name, p.brand, p.catsMeta || p.catTitle, slug.replace(/-/g, ' ')].join(' '))
    }))).catch(() => { index = null; return []; }));

  const sb = document.createElement('div');
  sb.className = 'search';
  sb.setAttribute('role', 'dialog');
  sb.setAttribute('aria-modal', 'true');
  sb.setAttribute('aria-label', 'Szukaj produktów');
  sb.innerHTML = `
    <div class="search__panel">
      <div class="search__bar">
        ${ICON_SEARCH}
        <input class="search__input" type="search" placeholder="Szukaj produktu, np. sofa, stół, Fameg…" autocomplete="off" aria-label="Szukaj produktu" />
        <button class="search__close" type="button" aria-label="Zamknij">&times;</button>
      </div>
      <div class="search__meta" aria-live="polite"></div>
      <ul class="search__results"></ul>
    </div>`;
  const input = sb.querySelector('.search__input');
  const list = sb.querySelector('.search__results');
  const meta = sb.querySelector('.search__meta');
  let lastFocus = null;

  const render = async () => {
    const q = fold(input.value.trim());
    if (q.length < 2) { list.innerHTML = ''; meta.textContent = 'Wpisz co najmniej 2 znaki.'; return; }
    const items = await loadIndex();
    if (fold(input.value.trim()) !== q) return;   // a newer keystroke won
    const words = q.split(/\s+/);
    const hits = items.filter(p => words.every(w => p.key.includes(w)))
      .sort((a, b) => (fold(b.name).startsWith(words[0]) - fold(a.name).startsWith(words[0])) || a.name.localeCompare(b.name, 'pl'));
    meta.textContent = hits.length ? `${hits.length} ${plural(hits.length)}` : 'Nic nie znaleziono. Spróbuj innej nazwy.';
    list.innerHTML = hits.slice(0, 40).map(p => `
      <li><a class="search__hit" href="${SHOP_URL}product.html?p=${encodeURIComponent(p.slug)}">
        <img src="${esc(new URL(p.img, SHOP_URL).href)}" alt="" loading="lazy" />
        <span><strong>${esc(p.name)}</strong><small>${esc([p.brand, p.cat].filter(Boolean).join(' · '))}${p.outlet && p.cat !== 'Outlet' ? ' · Outlet' : ''}</small></span>
      </a></li>`).join('');
  };
  let t;
  input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(render, 120); });

  const openSearch = () => {
    if (!sb.isConnected) document.body.appendChild(sb);
    lastFocus = document.activeElement;
    loadIndex();
    sb.classList.add('is-open');
    document.documentElement.classList.add('search-lock');
    input.focus();
    setTimeout(() => input.focus(), 60);   // again after the fade-in starts (Safari)
    render();
  };
  const closeSearch = () => {
    sb.classList.remove('is-open');
    document.documentElement.classList.remove('search-lock');
    if (lastFocus) lastFocus.focus();
  };
  sb.addEventListener('click', e => { if (e.target === sb || e.target.closest('.search__close')) closeSearch(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { const first = list.querySelector('a'); if (first) location.href = first.href; }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && sb.classList.contains('is-open')) closeSearch();
    else if (e.key === '/' && !sb.classList.contains('is-open') && !/input|textarea|select/i.test(document.activeElement.tagName)) {
      e.preventDefault(); openSearch();
    }
  });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-search-open]')) { e.preventDefault(); openSearch(); }
  });

  /* ---------- listing: producer filter + sort ---------- */
  const grid = document.querySelector('[data-grid]');
  const bar = document.querySelector('[data-filters]');
  if (!grid || !bar) return;
  const items = [...grid.querySelectorAll('.product')];   // original DOM order
  const sort = bar.querySelector('#f-sort');
  const countEl = bar.querySelector('#f-count');

  // magnifier button in the filter bar
  const sBtn = document.createElement('button');
  sBtn.type = 'button';
  sBtn.className = 'filters__search';
  sBtn.setAttribute('data-search-open', '');
  sBtn.innerHTML = ICON_SEARCH + '<span>Szukaj</span>';
  bar.insertBefore(sBtn, bar.firstChild);

  // select filters built from the values present on this page:
  // producer (category pages, data-brand) and category (brand pages, data-cat)
  const params = new URLSearchParams(location.search);
  const makeFilter = (attr, id, label, all, param) => {
    const counts = {};
    items.forEach(el => { const v = el.dataset[attr]; if (v) counts[v] = (counts[v] || 0) + 1; });
    const vals = Object.keys(counts).sort((a, b) => a.localeCompare(b, 'pl'));
    if (vals.length < 2) return null;
    const g = document.createElement('div');
    g.className = 'filters__group';
    g.innerHTML = `<label for="${id}">${label}</label><select id="${id}"><option value="">${all}</option>` +
      vals.map(v => `<option value="${esc(v)}">${esc(v)} (${counts[v]})</option>`).join('') + '</select>';
    const sortGroup = sort && sort.closest('.filters__group');
    bar.insertBefore(g, sortGroup || bar.querySelector('.filters__count'));
    const sel = g.querySelector('select');
    const v = params.get(param);
    if (v && counts[v]) sel.value = v;
    return { sel, attr, param };
  };
  const filters = [
    makeFilter('brand', 'f-brand', 'Producent', 'Wszyscy producenci', 'producent'),
    makeFilter('cat', 'f-cat', 'Kategoria', 'Wszystkie kategorie', 'kategoria')
  ].filter(Boolean);

  const apply = () => {
    let vis = items.slice();
    if (sort && sort.value === 'name') vis.sort((x, y) => x.dataset.name.localeCompare(y.dataset.name, 'pl'));
    vis.forEach(el => {
      el.hidden = filters.some(f => f.sel.value && el.dataset[f.attr] !== f.sel.value);
      grid.appendChild(el);
    });
    const n = items.filter(el => !el.hidden).length;
    if (countEl) {
      countEl.textContent = n;
      if (countEl.nextSibling) countEl.nextSibling.textContent = ' ' + plural(n);
    }
    if (filters.length) {
      const u = new URL(location.href);
      filters.forEach(f => { if (f.sel.value) u.searchParams.set(f.param, f.sel.value); else u.searchParams.delete(f.param); });
      history.replaceState(null, '', u);
    }
  };
  if (sort) sort.addEventListener('change', apply);
  filters.forEach(f => f.sel.addEventListener('change', apply));
  if (filters.some(f => f.sel.value)) apply();
})();
