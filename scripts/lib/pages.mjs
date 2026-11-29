import { esc, taka, imgUrl, srcset, discountPct, stockState, fmtDate, SITE, SITE_URL } from './util.mjs';
import { layout, logoMark } from './layout.mjs';

const stars = (rating) => {
  const full = Math.round(rating);
  return `<span class="text-sun-deep" aria-hidden="true">${'★'.repeat(full)}<span class="text-ink/20">${'★'.repeat(5 - full)}</span></span>`;
};

const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink bg-sun px-6 py-3 font-bold shadow-sticker transition hover:-translate-y-0.5 hover:shadow-sticker-lg active:translate-y-0 active:shadow-sticker-sm';
const btnGhost =
  'inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink bg-white px-6 py-3 font-bold shadow-sticker transition hover:-translate-y-0.5 hover:shadow-sticker-lg active:translate-y-0 active:shadow-sticker-sm';

const sectionHead = (eyebrow, title, sub = '') => `
<div class="mb-8 max-w-2xl">
  <p class="mb-2 inline-block rounded-full border-2 border-ink bg-leaf-soft px-3 py-1 text-sm font-bold text-forest">${eyebrow}</p>
  <h2 class="font-display text-3xl font-extrabold tracking-tight md:text-4xl">${title}</h2>
  ${sub ? `<p class="mt-3 text-lg text-ink/70">${sub}</p>` : ''}
</div>`;

const badge = (text, cls) => `<span class="rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold ${cls}">${text}</span>`;

/** Product card used on home, products and related lists. */
export const productCard = (p, catName) => {
  const state = stockState(p);
  const off = discountPct(p);
  const img = p.images[0];
  const badges = [
    off ? badge(`-${off}%`, 'bg-sun') : '',
    state === 'low' ? badge(`Only ${p.stock_quantity} left`, 'bg-white') : '',
    state === 'out' ? badge('Sold out', 'bg-ink text-cream') : '',
  ].join('');
  return `
<article class="group flex flex-col overflow-hidden rounded-3xl border-2 border-ink bg-white shadow-sticker transition hover:-translate-y-1 hover:shadow-sticker-lg" data-product data-category="${p.category}" data-price="${p.price_bdt}" data-name="${esc(p.name.toLowerCase())}" data-search="${esc((p.name + ' ' + p.brand + ' ' + catName + ' ' + p.tags.join(' ')).toLowerCase())}">
  <a href="/products/${p.slug}/" class="relative block aspect-[4/3] overflow-hidden border-b-2 border-ink bg-sun-soft" tabindex="-1" aria-hidden="true">
    <img src="${imgUrl(img.url, 800)}" srcset="${srcset(img.url, [400, 800])}" sizes="(min-width:1024px) 22rem, (min-width:640px) 45vw, 90vw" width="800" height="600" loading="lazy" alt="${esc(img.alt)}" class="h-full w-full object-cover transition duration-500 group-hover:scale-105 ${state === 'out' ? 'grayscale' : ''}">
    <div class="absolute left-3 top-3 flex flex-wrap gap-1.5">${badges}</div>
  </a>
  <div class="flex flex-1 flex-col gap-2 p-5">
    <p class="text-xs font-bold uppercase tracking-wider text-forest">${esc(p.brand)} &middot; ${esc(catName)}</p>
    <h3 class="font-display text-lg font-bold leading-snug"><a href="/products/${p.slug}/" class="hover:underline">${esc(p.name)}</a></h3>
    <p class="text-sm">${stars(p.rating)} <span class="text-ink/60">${p.rating} (${p.review_count})</span></p>
    <div class="mt-auto flex items-end justify-between gap-3 pt-3">
      <p class="font-display text-2xl font-extrabold">${taka(p.price_bdt)}${p.compare_at_price_bdt ? ` <span class="text-sm font-medium text-ink/45 line-through">${taka(p.compare_at_price_bdt)}</span>` : ''}</p>
      <button type="button" data-add data-id="${p.id}" data-name="${esc(p.name)}" ${state === 'out' ? 'disabled' : ''} class="shrink-0 whitespace-nowrap rounded-full border-2 border-ink bg-sun px-4 py-2 text-sm font-bold transition hover:bg-sun-deep disabled:cursor-not-allowed disabled:bg-ink/10 disabled:text-ink/40" aria-label="Add ${esc(p.name)} to cart">${state === 'out' ? 'Sold out' : 'Add +'}</button>
    </div>
  </div>
</article>`;
};

// ---------------------------------------------------------------------------------------------
// Home
// ---------------------------------------------------------------------------------------------
export const homePage = ({ products, categories, faqs, customers }) => {
  const catName = Object.fromEntries(categories.map((c) => [c.slug, c.name]));
  const featured = products.filter((p) => p.featured).slice(0, 6);
  const count = (slug) => products.filter((p) => p.category === slug).length;

  const quotes = [
    { cid: 'C001', text: 'Mishti is fussy about wet food and the pouches always arrive fresh. bKash checkout took ten seconds.' },
    { cid: 'C005', text: 'Coco and Pepper destroyed every toy I bought until I found the wand set. Two weeks and still going.' },
    { cid: 'C009', text: 'Three cats, one subscription-sized order every month. Delivery to Banani is next day, every time.' },
  ].map((q) => {
    const c = customers.find((x) => x.id === q.cid);
    return { ...q, name: c.name, area: c.area, pet: c.pets[0].name };
  });

  const body = `
<section class="relative overflow-hidden border-b-2 border-ink bg-sun">
  <div class="pz-dots absolute inset-0 opacity-40" aria-hidden="true"></div>
  <div class="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
    <div>
      <p class="mb-5 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-cream px-4 py-1.5 text-sm font-bold shadow-sticker-sm">🐾 Cat stuff, delivered in Dhaka &amp; beyond</p>
      <h1 class="font-display text-5xl font-extrabold leading-[1.02] tracking-tight md:text-7xl">Everything your cat <span class="relative inline-block text-forest"><span class="relative z-10">actually</span><svg class="absolute -bottom-2 left-0 h-3 w-full text-leaf" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5 Q 12 0 25 5 T 50 5 T 75 5 T 100 5" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg></span> wants.</h1>
      <p class="mt-6 max-w-lg text-lg text-ink/80">Premium food, cosy beds, safe collars, spotless litter boxes and vet-trusted medicines. Picked by cat people, shipped from Dhaka.</p>
      <div class="mt-8 flex flex-wrap gap-3">
        <a href="/products/" class="${btnPrimary} !bg-ink !text-sun">Shop all products <span aria-hidden="true">→</span></a>
        <a href="/faq/" class="${btnGhost}">How delivery works</a>
      </div>
      <ul class="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold">
        <li>✓ Free delivery over ৳3,000</li><li>✓ 7-day returns</li><li>✓ bKash · Nagad · COD</li>
      </ul>
    </div>
    <div class="relative mx-auto w-full max-w-md">
      <div class="pz-blob absolute inset-4 -z-0 rounded-[40%_60%_55%_45%/50%_45%_55%_50%] border-2 border-ink bg-leaf"></div>
      <div class="relative grid place-items-center p-10">${logoMark('pz-hero-logo h-64 w-64 md:h-80 md:w-80 drop-shadow-[6px_6px_0_#1A1A1A]')}</div>
      <span class="pz-float absolute -left-2 top-6 rounded-2xl border-2 border-ink bg-cream px-3 py-2 text-sm font-bold shadow-sticker-sm">🐟 Fresh stock weekly</span>
      <span class="pz-float pz-float-2 absolute -right-2 bottom-10 rounded-2xl border-2 border-ink bg-cream px-3 py-2 text-sm font-bold shadow-sticker-sm">💛 Vet-approved picks</span>
    </div>
  </div>
</section>

<div class="overflow-hidden border-b-2 border-ink bg-ink py-3 text-sun" aria-hidden="true">
  <div class="pz-marquee flex w-max gap-10 whitespace-nowrap font-display text-lg font-bold">
    ${Array.from({ length: 2 }, () => '<span>FREE DELIVERY OVER ৳3,000 ✦ DHAKA IN 1-2 DAYS ✦ VET-APPROVED PICKS ✦ bKash · NAGAD · COD ✦ 7-DAY RETURNS ✦ CAT-LOVING SUPPORT ✦</span>').join('')}
  </div>
</div>

<section class="mx-auto max-w-6xl px-4 pt-20">
  ${sectionHead('Shop by need', 'Find the good stuff fast', 'Six aisles, zero fluff.')}
  <div class="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
    ${categories
      .map(
        (c, i) => `
    <a href="/products/?category=${c.slug}" class="group flex flex-col items-center gap-2 rounded-3xl border-2 border-ink ${['bg-sun-soft', 'bg-leaf-soft', 'bg-white'][i % 3]} p-5 text-center shadow-sticker transition hover:-translate-y-1 hover:rotate-1 hover:shadow-sticker-lg">
      <span class="text-4xl transition group-hover:scale-125" aria-hidden="true">${c.emoji}</span>
      <span class="font-display font-bold leading-tight">${esc(c.name)}</span>
      <span class="text-xs font-bold text-ink/60">${count(c.slug)} items</span>
    </a>`,
      )
      .join('')}
  </div>
</section>

<section class="mx-auto max-w-6xl px-4 pt-24">
  <div class="flex flex-wrap items-end justify-between gap-4">
    ${sectionHead('Cat-approved', 'Featured favourites')}
    <a href="/products/" class="${btnGhost} mb-8">View all →</a>
  </div>
  <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">${featured.map((p) => productCard(p, catName[p.category])).join('')}</div>
</section>

<section class="mx-auto max-w-6xl px-4 pt-24">
  ${sectionHead('Why PetZone', 'Small shop, big purr')}
  <div class="grid gap-5 md:grid-cols-3">
    ${[
      ['🚚', 'Fast, honest delivery', 'Dhaka in 1 to 2 days for ৳70, rest of Bangladesh in 3 to 5 days for ৳130. Free over ৳3,000.', 'bg-sun-soft'],
      ['🩺', 'Vet-minded picks', 'We stock food and medicine vets actually recommend, and say clearly when to ask a vet first.', 'bg-leaf-soft'],
      ['💳', 'Pay your way', 'bKash, Nagad, cards via SSLCommerz or cash on delivery. No surprises at checkout.', 'bg-white'],
    ]
      .map(([e, t, d, bg]) => `<div class="rounded-3xl border-2 border-ink ${bg} p-7 shadow-sticker"><div class="text-4xl" aria-hidden="true">${e}</div><h3 class="mt-3 font-display text-xl font-bold">${t}</h3><p class="mt-2 text-ink/75">${d}</p></div>`)
      .join('')}
  </div>
</section>

<section class="mx-auto max-w-6xl px-4 pt-24">
  ${sectionHead('Happy customers', 'Cats approve. So do their humans.')}
  <div class="grid gap-5 md:grid-cols-3">
    ${quotes
      .map(
        (q, i) => `
    <figure class="rounded-3xl border-2 border-ink bg-white p-7 shadow-sticker ${i === 1 ? 'md:-rotate-1' : i === 2 ? 'md:rotate-1' : ''}">
      <div class="text-sun-deep" aria-hidden="true">★★★★★</div>
      <blockquote class="mt-3 text-lg leading-snug">“${esc(q.text)}”</blockquote>
      <figcaption class="mt-5 text-sm font-bold">${esc(q.name)} <span class="font-medium text-ink/60">· ${esc(q.area)} · cat parent of ${esc(q.pet)}</span></figcaption>
    </figure>`,
      )
      .join('')}
  </div>
</section>

<section class="mx-auto max-w-3xl px-4 pt-24">
  ${sectionHead('Quick answers', 'Questions we get a lot')}
  <div class="space-y-3">
    ${faqs
      .filter((f) => ['FAQ-005', 'FAQ-006', 'FAQ-010', 'FAQ-014'].includes(f.id))
      .map(
        (f) => `
    <details class="group rounded-2xl border-2 border-ink bg-white p-5 shadow-sticker-sm open:bg-sun-soft">
      <summary class="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-bold">${esc(f.question)}<span class="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink bg-sun text-lg transition group-open:rotate-45" aria-hidden="true">+</span></summary>
      <p class="mt-3 text-ink/80">${esc(f.answer)}</p>
    </details>`,
      )
      .join('')}
  </div>
  <p class="mt-6"><a href="/faq/" class="font-bold underline decoration-leaf decoration-4 underline-offset-4 hover:text-forest">See all FAQs →</a></p>
</section>

<section class="mx-auto max-w-6xl px-4 pt-24">
  <div class="grid items-center gap-6 rounded-[2rem] border-2 border-ink bg-leaf p-8 shadow-sticker-lg md:grid-cols-2 md:p-12">
    <div>
      <h2 class="font-display text-3xl font-extrabold text-cream md:text-4xl">Get 10% off with MEOW10</h2>
      <p class="mt-2 text-cream/90">Use code <strong class="rounded bg-sun px-1.5 text-ink">MEOW10</strong> on orders over ৳1,500 (max ৳300 off). Join the list for restock news and cat-care tips.</p>
    </div>
    <form data-newsletter class="flex flex-col gap-3 sm:flex-row">
      <label class="sr-only" for="nl-email">Email address</label>
      <input id="nl-email" type="email" required placeholder="you@example.com" class="min-w-0 flex-1 rounded-full border-2 border-ink bg-white px-5 py-3 outline-none focus:ring-4 focus:ring-sun">
      <button class="${btnPrimary}" type="submit">Join the list</button>
    </form>
  </div>
</section>
`;
  return layout(
    {
      title: SITE.tagline,
      description: 'PetZone is a minimalist cat shop for Bangladesh: premium cat food, beds, collars, litter boxes and vet-trusted medicines with fast delivery from Dhaka.',
      path: '/',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'PetStore',
        name: SITE.name,
        url: SITE_URL,
        email: SITE.email,
        telephone: SITE.phone,
        areaServed: 'BD',
        priceRange: '৳৳',
      },
    },
    body,
  );
};

// ---------------------------------------------------------------------------------------------
// Products listing
// ---------------------------------------------------------------------------------------------
export const productsPage = ({ products, categories }) => {
  const catName = Object.fromEntries(categories.map((c) => [c.slug, c.name]));
  const chip = (slug, label, n) =>
    `<button type="button" data-filter="${slug}" aria-pressed="${slug === 'all'}" class="pz-chip rounded-full border-2 border-ink bg-white px-4 py-2 text-sm font-bold transition hover:bg-sun-soft aria-pressed:bg-ink aria-pressed:text-sun">${label} <span class="opacity-60">${n}</span></button>`;
  const body = `
<section class="border-b-2 border-ink bg-sun-soft">
  <div class="mx-auto max-w-6xl px-4 py-12">
    <nav aria-label="Breadcrumb" class="mb-3 text-sm font-bold text-forest"><a href="/" class="hover:underline">Home</a> / Shop</nav>
    <h1 class="font-display text-4xl font-extrabold tracking-tight md:text-6xl">All cat things</h1>
    <p class="mt-3 max-w-xl text-lg text-ink/75">${products.length} products across ${categories.length} aisles. Prices in BDT, VAT included.</p>
  </div>
</section>

<section class="mx-auto max-w-6xl px-4 pt-10">
  <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
    <div class="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
      ${chip('all', 'All', products.length)}
      ${categories.map((c) => chip(c.slug, `${c.emoji} ${esc(c.name)}`, products.filter((p) => p.category === c.slug).length)).join('')}
    </div>
    <div class="flex flex-col gap-2 sm:flex-row">
      <label class="sr-only" for="q">Search products</label>
      <input id="q" type="search" data-search placeholder="Search products..." class="rounded-full border-2 border-ink bg-white px-4 py-2 outline-none focus:ring-4 focus:ring-sun">
      <label class="sr-only" for="sort">Sort products</label>
      <select id="sort" data-sort class="rounded-full border-2 border-ink bg-white px-4 py-2 font-bold outline-none focus:ring-4 focus:ring-sun">
        <option value="featured">Sort: Featured</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
        <option value="name">Name: A to Z</option>
      </select>
    </div>
  </div>
  <p class="mt-4 text-sm font-bold text-ink/60" data-result-count aria-live="polite">${products.length} products</p>

  <div data-grid class="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    ${products.map((p, i) => productCard(p, catName[p.category]).replace('<article ', `<article data-order="${i}" `)).join('')}
  </div>
  <div data-empty hidden class="mt-10 rounded-3xl border-2 border-dashed border-ink p-12 text-center">
    <p class="text-5xl" aria-hidden="true">🙀</p>
    <p class="mt-3 font-display text-2xl font-bold">No products match that.</p>
    <p class="mt-1 text-ink/70">Try another category or clear your search.</p>
  </div>
</section>`;
  return layout(
    {
      title: 'Shop cat food, beds, collars, litter & medicine',
      description: `Browse ${products.length} cat products in Bangladesh: food and treats, beds, collars and harnesses, litter boxes, health and medicine, toys and scratchers. Prices in BDT.`,
      path: '/products/',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        itemListElement: products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/products/${p.slug}/`, name: p.name })),
      },
    },
    body,
  );
};

// ---------------------------------------------------------------------------------------------
// Product detail
// ---------------------------------------------------------------------------------------------
export const productPage = (p, { products, categories }) => {
  const catName = Object.fromEntries(categories.map((c) => [c.slug, c.name]));
  const state = stockState(p);
  const off = discountPct(p);
  const related = [...products.filter((x) => x.category === p.category && x.id !== p.id), ...products.filter((x) => x.category !== p.category && x.id !== p.id)].slice(0, 4);
  const stockHtml =
    state === 'out'
      ? `<p class="inline-flex items-center gap-2 font-bold text-red-700"><span class="h-3 w-3 rounded-full bg-red-600"></span> Sold out</p>`
      : state === 'low'
        ? `<p class="inline-flex items-center gap-2 font-bold text-amber-700"><span class="h-3 w-3 rounded-full bg-amber-500"></span> Only ${p.stock_quantity} left, order soon</p>`
        : `<p class="inline-flex items-center gap-2 font-bold text-forest"><span class="h-3 w-3 rounded-full bg-leaf"></span> In stock (${p.stock_quantity} available)</p>`;

  const body = `
<div class="mx-auto max-w-6xl px-4 pt-8">
  <nav aria-label="Breadcrumb" class="text-sm font-bold text-forest">
    <a href="/" class="hover:underline">Home</a> / <a href="/products/" class="hover:underline">Shop</a> /
    <a href="/products/?category=${p.category}" class="hover:underline">${esc(catName[p.category])}</a> / <span class="text-ink/60">${esc(p.name)}</span>
  </nav>

  <div class="mt-6 grid gap-10 lg:grid-cols-2">
    <div data-gallery>
      <div class="overflow-hidden rounded-3xl border-2 border-ink bg-sun-soft shadow-sticker">
        <img data-gallery-main src="${imgUrl(p.images[0].url, 1200)}" srcset="${srcset(p.images[0].url)}" sizes="(min-width:1024px) 36rem, 92vw" width="1200" height="900" alt="${esc(p.images[0].alt)}" class="aspect-[4/3] w-full object-cover">
      </div>
      <div class="mt-4 grid grid-cols-3 gap-3">
        ${p.images
          .map(
            (im, i) => `<button type="button" data-thumb data-full="${imgUrl(im.url, 1200)}" data-srcset="${srcset(im.url)}" data-alt="${esc(im.alt)}" aria-pressed="${i === 0}" aria-label="Show photo ${i + 1}" class="overflow-hidden rounded-2xl border-2 border-ink opacity-60 transition aria-pressed:opacity-100 aria-pressed:shadow-sticker-sm hover:opacity-100"><img src="${imgUrl(im.url, 400)}" width="400" height="300" loading="lazy" alt="${esc(im.alt)}" class="aspect-[4/3] w-full object-cover"></button>`,
          )
          .join('')}
      </div>
      <p class="mt-3 text-xs text-ink/50">Photos: ${p.images.map((im) => `<a class="underline" href="${esc(im.page)}" rel="noopener">${esc(im.photographer)}</a>`).join(', ')} on Pexels. Illustrative only.</p>
    </div>

    <div>
      <p class="text-sm font-bold uppercase tracking-wider text-forest">${esc(p.brand)}</p>
      <h1 class="mt-1 font-display text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">${esc(p.name)}</h1>
      <p class="mt-3">${stars(p.rating)} <span class="font-bold">${p.rating}</span> <span class="text-ink/60">(${p.review_count} reviews)</span></p>
      <div class="mt-5 flex flex-wrap items-baseline gap-3">
        <p class="font-display text-4xl font-extrabold">${taka(p.price_bdt)}</p>
        ${p.compare_at_price_bdt ? `<p class="text-xl text-ink/45 line-through">${taka(p.compare_at_price_bdt)}</p><span class="rounded-full border-2 border-ink bg-sun px-3 py-0.5 text-sm font-bold">Save ${off}%</span>` : ''}
      </div>
      <div class="mt-3">${stockHtml}</div>
      <p class="mt-5 text-lg text-ink/80">${esc(p.short_description)}</p>

      <div class="mt-7 flex flex-wrap items-center gap-4">
        <div class="inline-flex items-center rounded-full border-2 border-ink bg-white" data-qty data-max="${Math.max(p.stock_quantity, 1)}">
          <button type="button" data-qty-minus class="h-12 w-12 text-2xl font-bold hover:bg-sun-soft rounded-l-full" aria-label="Decrease quantity" ${state === 'out' ? 'disabled' : ''}>−</button>
          <input data-qty-input type="number" min="1" max="${Math.max(p.stock_quantity, 1)}" value="1" class="w-14 bg-transparent text-center text-lg font-bold outline-none [appearance:textfield]" aria-label="Quantity" ${state === 'out' ? 'disabled' : ''}>
          <button type="button" data-qty-plus class="h-12 w-12 text-2xl font-bold hover:bg-sun-soft rounded-r-full" aria-label="Increase quantity" ${state === 'out' ? 'disabled' : ''}>+</button>
        </div>
        <button type="button" data-add data-id="${p.id}" data-name="${esc(p.name)}" ${state === 'out' ? 'disabled' : ''} class="${btnPrimary} flex-1 sm:flex-none disabled:cursor-not-allowed disabled:!bg-ink/10 disabled:!text-ink/40 disabled:!shadow-none">${state === 'out' ? 'Sold out' : 'Add to cart'}</button>
      </div>

      <ul class="mt-7 grid gap-3 text-sm font-bold sm:grid-cols-3">
        <li class="rounded-2xl border-2 border-ink bg-leaf-soft p-3">🚚 Free delivery over ৳3,000</li>
        <li class="rounded-2xl border-2 border-ink bg-sun-soft p-3">↩️ 7-day returns</li>
        <li class="rounded-2xl border-2 border-ink bg-white p-3">💳 bKash · Nagad · COD</li>
      </ul>
      <p class="mt-3 text-xs text-ink/50">SKU ${esc(p.sku)}</p>
    </div>
  </div>

  <div class="mt-16 grid gap-10 lg:grid-cols-5">
    <section class="lg:col-span-3">
      <h2 class="font-display text-2xl font-extrabold">About this product</h2>
      <p class="mt-3 text-lg leading-relaxed text-ink/80">${esc(p.description)}</p>
      ${p.category === 'health-medicine' ? `<p class="mt-4 rounded-2xl border-2 border-ink bg-sun-soft p-4 text-sm"><strong>Health note:</strong> read the leaflet and dose by weight and age. Ask a vet before use on kittens, pregnant, nursing or unwell cats. <a class="font-bold underline" href="/policies/#health-disclaimer">Medicine &amp; health disclaimer</a>.</p>` : ''}
      <div class="mt-4 flex flex-wrap gap-2">${p.tags.map((t) => `<span class="rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-bold">#${esc(t)}</span>`).join('')}</div>
    </section>
    <section class="lg:col-span-2">
      <h2 class="font-display text-2xl font-extrabold">Specs</h2>
      <dl class="mt-3 divide-y-2 divide-ink/10 overflow-hidden rounded-3xl border-2 border-ink bg-white">
        ${Object.entries(p.specs)
          .map(([k, v]) => `<div class="flex justify-between gap-4 px-5 py-3"><dt class="font-bold text-ink/60">${esc(k)}</dt><dd class="text-right font-medium">${esc(v)}</dd></div>`)
          .join('')}
      </dl>
    </section>
  </div>

  <section class="mt-20">
    <h2 class="font-display text-3xl font-extrabold">You might also like</h2>
    <div class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">${related.map((r) => productCard(r, catName[r.category])).join('')}</div>
  </section>
</div>`;

  return layout(
    {
      title: p.name,
      description: p.short_description,
      path: `/products/${p.slug}/`,
      activeNav: '/products/',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: p.name,
          sku: p.sku,
          brand: { '@type': 'Brand', name: p.brand },
          description: p.description,
          image: p.images.map((im) => imgUrl(im.url, 1200)),
          category: catName[p.category],
          aggregateRating: { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.review_count },
          offers: {
            '@type': 'Offer',
            url: `${SITE_URL}/products/${p.slug}/`,
            priceCurrency: 'BDT',
            price: p.price_bdt,
            availability: state === 'out' ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
            itemCondition: 'https://schema.org/NewCondition',
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' },
            { '@type': 'ListItem', position: 2, name: 'Shop', item: SITE_URL + '/products/' },
            { '@type': 'ListItem', position: 3, name: p.name, item: `${SITE_URL}/products/${p.slug}/` },
          ],
        },
      ],
    },
    body,
  );
};

// ---------------------------------------------------------------------------------------------
// FAQ
// ---------------------------------------------------------------------------------------------
const slugify = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const faqPage = ({ faqs }) => {
  const groups = [...new Set(faqs.map((f) => f.category))];
  const body = `
<section class="border-b-2 border-ink bg-leaf-soft">
  <div class="mx-auto max-w-4xl px-4 py-12">
    <nav aria-label="Breadcrumb" class="mb-3 text-sm font-bold text-forest"><a href="/" class="hover:underline">Home</a> / FAQ</nav>
    <h1 class="font-display text-4xl font-extrabold tracking-tight md:text-6xl">Frequently asked questions</h1>
    <p class="mt-3 max-w-xl text-lg text-ink/75">Orders, delivery, payments, returns and cat-care. Can't find it? <a class="font-bold underline decoration-leaf decoration-4 underline-offset-4" href="mailto:${SITE.email}">Email us</a>.</p>
    <div class="mt-6 flex flex-wrap gap-2">${groups.map((g) => `<a href="#${slugify(g)}" class="rounded-full border-2 border-ink bg-white px-4 py-2 text-sm font-bold transition hover:bg-sun">${esc(g)}</a>`).join('')}</div>
  </div>
</section>
<div class="mx-auto max-w-4xl px-4 pt-12">
  ${groups
    .map(
      (g) => `
  <section id="${slugify(g)}" class="mb-12 scroll-mt-24">
    <h2 class="mb-4 font-display text-2xl font-extrabold">${esc(g)}</h2>
    <div class="space-y-3">
      ${faqs
        .filter((f) => f.category === g)
        .map(
          (f) => `
      <details id="${f.id.toLowerCase()}" class="group rounded-2xl border-2 border-ink bg-white p-5 shadow-sticker-sm open:bg-sun-soft">
        <summary class="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-bold">${esc(f.question)}<span class="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink bg-sun text-lg transition group-open:rotate-45" aria-hidden="true">+</span></summary>
        <p class="mt-3 leading-relaxed text-ink/80">${esc(f.answer)}</p>
      </details>`,
        )
        .join('')}
    </div>
  </section>`,
    )
    .join('')}
  <div class="rounded-3xl border-2 border-ink bg-sun p-8 text-center shadow-sticker">
    <h2 class="font-display text-2xl font-extrabold">Still curious?</h2>
    <p class="mt-2">Message us at ${esc(SITE.email)} or call ${esc(SITE.phone)} (${esc(SITE.hours)}).</p>
  </div>
</div>`;
  return layout(
    {
      title: 'FAQ: orders, delivery, payments & returns',
      description: 'Answers about ordering, delivery fees and times, payment methods (bKash, Nagad, card, COD), returns and refunds, and cat health products at PetZone.',
      path: '/faq/',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
      },
    },
    body,
  );
};

// ---------------------------------------------------------------------------------------------
// Policies
// ---------------------------------------------------------------------------------------------
export const policiesPage = ({ policies, company }) => {
  const body = `
<section class="border-b-2 border-ink bg-sun-soft">
  <div class="mx-auto max-w-5xl px-4 py-12">
    <nav aria-label="Breadcrumb" class="mb-3 text-sm font-bold text-forest"><a href="/" class="hover:underline">Home</a> / Terms &amp; policies</nav>
    <h1 class="font-display text-4xl font-extrabold tracking-tight md:text-6xl">Terms &amp; policies</h1>
    <p class="mt-3 max-w-xl text-lg text-ink/75">The short, plain-language version of how PetZone works.</p>
  </div>
</section>
<div class="mx-auto grid max-w-5xl gap-10 px-4 pt-12 lg:grid-cols-4">
  <aside class="lg:col-span-1">
    <nav aria-label="On this page" class="rounded-3xl border-2 border-ink bg-white p-5 shadow-sticker-sm lg:sticky lg:top-24">
      <p class="mb-3 font-display font-bold">On this page</p>
      <ul class="space-y-1.5 text-sm font-bold">
        ${policies.map((p) => `<li><a href="#${p.id}" class="block rounded-lg px-2 py-1 hover:bg-sun-soft">${esc(p.title)}</a></li>`).join('')}
      </ul>
    </nav>
  </aside>
  <div class="space-y-12 lg:col-span-3">
    ${policies
      .map(
        (p) => `
    <section id="${p.id}" class="scroll-mt-24">
      <h2 class="font-display text-3xl font-extrabold">${esc(p.title)}</h2>
      <p class="mt-1 text-sm font-bold text-ink/50">Last updated ${fmtDate(p.last_updated)}</p>
      <p class="mt-3 text-lg text-ink/75">${esc(p.summary)}</p>
      <ol class="mt-4 list-decimal space-y-3 pl-6 leading-relaxed marker:font-bold marker:text-forest">
        ${p.clauses.map((c) => `<li id="${c.id}" class="pl-1">${esc(c.text)}</li>`).join('')}
      </ol>
    </section>`,
      )
      .join('')}
    <div class="rounded-3xl border-2 border-ink bg-leaf-soft p-6">
      <h2 class="font-display text-xl font-extrabold">Questions about these policies?</h2>
      <p class="mt-1">Email <a class="font-bold underline" href="mailto:${company.email}">${esc(company.email)}</a> or call ${esc(company.phone)}. ${esc(company.hours)}.</p>
    </div>
  </div>
</div>`;
  return layout(
    {
      title: 'Terms, shipping, returns & privacy policies',
      description: 'PetZone terms of service, shipping and delivery, returns and refunds, cancellation, payment, medicine disclaimer, privacy and cookies policies.',
      path: '/policies/',
    },
    body,
  );
};

// ---------------------------------------------------------------------------------------------
// HTML sitemap
// ---------------------------------------------------------------------------------------------
export const sitemapPage = ({ products, categories, policies }) => {
  const list = (items) => `<ul class="mt-3 space-y-2">${items.map(([href, label]) => `<li><a class="font-bold underline decoration-leaf decoration-2 underline-offset-4 hover:text-forest" href="${href}">${esc(label)}</a></li>`).join('')}</ul>`;
  const body = `
<section class="border-b-2 border-ink bg-leaf-soft">
  <div class="mx-auto max-w-5xl px-4 py-12">
    <nav aria-label="Breadcrumb" class="mb-3 text-sm font-bold text-forest"><a href="/" class="hover:underline">Home</a> / Sitemap</nav>
    <h1 class="font-display text-4xl font-extrabold tracking-tight md:text-6xl">Sitemap</h1>
    <p class="mt-3 text-lg text-ink/75">Every page on PetZone. Search engines can use <a class="font-bold underline" href="/sitemap.xml">sitemap.xml</a>.</p>
  </div>
</section>
<div class="mx-auto grid max-w-5xl gap-8 px-4 pt-12 md:grid-cols-3">
  <section class="rounded-3xl border-2 border-ink bg-white p-6 shadow-sticker-sm"><h2 class="font-display text-xl font-extrabold">Main pages</h2>${list([['/', 'Home'], ['/products/', 'All products'], ['/faq/', 'FAQ'], ['/policies/', 'Terms & policies'], ['/sitemap/', 'Sitemap']])}</section>
  <section class="rounded-3xl border-2 border-ink bg-white p-6 shadow-sticker-sm"><h2 class="font-display text-xl font-extrabold">Shop by category</h2>${list(categories.map((c) => [`/products/?category=${c.slug}`, c.name]))}</section>
  <section class="rounded-3xl border-2 border-ink bg-white p-6 shadow-sticker-sm"><h2 class="font-display text-xl font-extrabold">Policies</h2>${list(policies.map((p) => [`/policies/#${p.id}`, p.title]))}</section>
  <section class="rounded-3xl border-2 border-ink bg-white p-6 shadow-sticker-sm md:col-span-3"><h2 class="font-display text-xl font-extrabold">All products (${products.length})</h2>
    <ul class="mt-3 grid gap-2 sm:grid-cols-2">${products.map((p) => `<li><a class="underline decoration-leaf decoration-2 underline-offset-4 hover:text-forest" href="/products/${p.slug}/">${esc(p.name)}</a></li>`).join('')}</ul>
  </section>
</div>`;
  return layout({ title: 'Sitemap', description: 'A list of every page on PetZone: products, categories, FAQ and policies.', path: '/sitemap/' }, body);
};

// ---------------------------------------------------------------------------------------------
// 404
// ---------------------------------------------------------------------------------------------
export const notFoundPage = () =>
  layout(
    { title: 'Page not found', description: 'That page could not be found.', path: '/404.html', noindex: true },
    `
<section class="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
  ${logoMark('h-40 w-40')}
  <p class="mt-6 font-display text-7xl font-extrabold">404</p>
  <h1 class="mt-2 font-display text-3xl font-extrabold">This page wandered off.</h1>
  <p class="mt-3 text-lg text-ink/70">Cats do that. Let's get you back to somewhere with treats.</p>
  <div class="mt-8 flex flex-wrap justify-center gap-3">
    <a href="/" class="${btnPrimary}">Back home</a>
    <a href="/products/" class="${btnGhost}">Browse products</a>
  </div>
</section>`,
  );
