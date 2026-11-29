/* PetZone front-end behaviour. No dependencies. The cart is display-only (demo). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ---- storage helpers (may throw in private mode) --------------------------------------------
  const KEY = 'petzone-cart';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = (c) => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* ignore */ } };
  let memoryCart = load();

  const totalQty = () => Object.values(memoryCart).reduce((s, n) => s + n, 0);
  const renderCount = () => $$('[data-cart-count]').forEach((el) => (el.textContent = totalQty()));

  // ---- toast ----------------------------------------------------------------------------------
  let toastTimer;
  const toast = (msg) => {
    const el = $('[data-toast]');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2600);
  };

  // ---- mobile menu ----------------------------------------------------------------------------
  const toggle = $('[data-menu-toggle]');
  const mobileNav = $('#mobile-nav');
  toggle?.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('hidden') === false;
    toggle.setAttribute('aria-expanded', String(open));
  });

  // ---- cart (display only) --------------------------------------------------------------------
  document.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    if (add && !add.disabled) {
      const wrap = add.closest('main') || document;
      const qtyInput = $('[data-qty-input]', wrap);
      const qty = Math.max(1, parseInt(qtyInput?.value, 10) || 1);
      memoryCart[add.dataset.id] = (memoryCart[add.dataset.id] || 0) + qty;
      save(memoryCart);
      renderCount();
      toast(`Added ${qty} × ${add.dataset.name} (demo cart)`);
      return;
    }
    if (e.target.closest('[data-cart-open]')) {
      const n = totalQty();
      toast(n ? `${n} item${n === 1 ? '' : 's'} in your demo cart. Checkout is not enabled yet.` : 'Your cart is empty. Add something fun!');
    }
  });
  renderCount();

  // ---- quantity picker ------------------------------------------------------------------------
  $$('[data-qty]').forEach((box) => {
    const input = $('[data-qty-input]', box);
    const max = parseInt(box.dataset.max, 10) || 99;
    const clamp = () => { input.value = Math.min(max, Math.max(1, parseInt(input.value, 10) || 1)); };
    $('[data-qty-minus]', box).addEventListener('click', () => { input.value = (parseInt(input.value, 10) || 1) - 1; clamp(); });
    $('[data-qty-plus]', box).addEventListener('click', () => { input.value = (parseInt(input.value, 10) || 1) + 1; clamp(); });
    input.addEventListener('change', clamp);
  });

  // ---- gallery --------------------------------------------------------------------------------
  const gallery = $('[data-gallery]');
  if (gallery) {
    const main = $('[data-gallery-main]', gallery);
    $$('[data-thumb]', gallery).forEach((btn) => {
      btn.addEventListener('click', () => {
        main.src = btn.dataset.full;
        main.srcset = btn.dataset.srcset;
        main.alt = btn.dataset.alt;
        $$('[data-thumb]', gallery).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });
  }

  // ---- newsletter (non-functional demo) -------------------------------------------------------
  $('[data-newsletter]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    e.target.reset();
    toast('Thanks! (Demo form, nothing was sent)');
  });

  // ---- products: filter, search, sort ---------------------------------------------------------
  const grid = $('[data-grid]');
  if (grid) {
    const cards = $$('[data-product]', grid);
    const chips = $$('[data-filter]');
    const search = $('[data-search]');
    const sort = $('[data-sort]');
    const count = $('[data-result-count]');
    const empty = $('[data-empty]');
    const state = { category: 'all', q: '', sort: 'featured' };

    const param = new URLSearchParams(location.search).get('category');
    if (param && chips.some((c) => c.dataset.filter === param)) state.category = param;

    const apply = () => {
      const q = state.q.trim().toLowerCase();
      const shown = cards.filter((c) => (state.category === 'all' || c.dataset.category === state.category) && (!q || c.dataset.search.includes(q)));
      const cmp = {
        featured: (a, b) => a.dataset.order - b.dataset.order,
        'price-asc': (a, b) => a.dataset.price - b.dataset.price,
        'price-desc': (a, b) => b.dataset.price - a.dataset.price,
        name: (a, b) => a.dataset.name.localeCompare(b.dataset.name),
      }[state.sort];
      shown.sort(cmp);
      cards.forEach((c) => (c.hidden = !shown.includes(c)));
      shown.forEach((c) => grid.appendChild(c)); // reorder in DOM
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === state.category)));
      count.textContent = `${shown.length} product${shown.length === 1 ? '' : 's'}`;
      empty.hidden = shown.length > 0;
    };

    chips.forEach((c) => c.addEventListener('click', () => {
      state.category = c.dataset.filter;
      const url = new URL(location.href);
      state.category === 'all' ? url.searchParams.delete('category') : url.searchParams.set('category', state.category);
      history.replaceState(null, '', url);
      apply();
    }));
    search?.addEventListener('input', () => { state.q = search.value; apply(); });
    sort?.addEventListener('change', () => { state.sort = sort.value; apply(); });
    apply();
  }
})();
