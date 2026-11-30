import { esc, SITE, SITE_URL } from './util.mjs';

/** The animated PetZone mark: a cat head inside a location-pin "zone". Animations live in site.css. */
export const logoMark = (cls = 'h-10 w-10') => `
<svg class="pz-logo ${cls}" viewBox="0 0 68 66" role="img" aria-label="PetZone logo" xmlns="http://www.w3.org/2000/svg">
  <path class="pz-tail" d="M52 44c9-1 11-9 8-15" fill="none" stroke="#0E5E3A" stroke-width="4.5" stroke-linecap="round"/>
  <path class="pz-pin" d="M32 3C17 3 6 14 6 28.5 6 43 19 51 32 62c13-11 26-19 26-33.500C58 14 47 3 32 3z" fill="#FFD43B" stroke="#1A1A1A" stroke-width="3" stroke-linejoin="round"/>
  <polygon class="pz-ear pz-ear-l" points="17,26 19,10 31,19" fill="#2BB673" stroke="#1A1A1A" stroke-width="3" stroke-linejoin="round"/>
  <polygon class="pz-ear pz-ear-r" points="47,26 45,10 33,19" fill="#2BB673" stroke="#1A1A1A" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="32" cy="31" rx="15.5" ry="13" fill="#2BB673" stroke="#1A1A1A" stroke-width="3"/>
  <ellipse class="pz-eye" cx="26" cy="30" rx="2.3" ry="3.2" fill="#1A1A1A"/>
  <ellipse class="pz-eye" cx="38" cy="30" rx="2.3" ry="3.2" fill="#1A1A1A"/>
  <path d="M30 35.500h4l-2 2.500z" fill="#1A1A1A" stroke="#1A1A1A" stroke-width="1.500" stroke-linejoin="round"/>
  <path d="M32 38c-1.500 2.500-4.500 2.500-6 .5M32 38c1.500 2.500 4.500 2.500 6 .5" fill="none" stroke="#1A1A1A" stroke-width="1.800" stroke-linecap="round"/>
  <path d="M21 35l-6-1.500M21 38l-6 1.500M43 35l6-1.500M43 38l6 1.500" stroke="#1A1A1A" stroke-width="1.500" stroke-linecap="round"/>
</svg>`;

export const wordmark = (size = 'text-2xl') =>
  `<span class="font-display font-extrabold tracking-tight ${size} leading-none text-ink">Pet<span class="text-leaf">Zone</span></span>`;

export const logoLockup = () =>
  `<a href="/" class="group inline-flex items-center gap-2" aria-label="PetZone home">${logoMark('h-11 w-11')}${wordmark()}</a>`;

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/products/', label: 'Shop' },
  { href: '/faq/', label: 'FAQ' },
  { href: '/policies/', label: 'Policies' },
];

const themeCss = `
@theme {
  --color-sun: #FFD43B;
  --color-sun-deep: #F5B700;
  --color-sun-soft: #FFF3B8;
  --color-leaf: #2BB673;
  --color-leaf-soft: #D5F5E3;
  --color-forest: #0E5E3A;
  --color-cream: #FFFBEA;
  --color-ink: #1A1A1A;
  --font-display: 'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif;
  --font-sans: 'DM Sans', ui-sans-serif, system-ui, sans-serif;
  --shadow-sticker: 4px 4px 0 0 #1A1A1A;
  --shadow-sticker-sm: 2px 2px 0 0 #1A1A1A;
  --shadow-sticker-lg: 6px 6px 0 0 #1A1A1A;
}`;

/**
 * Full HTML document.
 * opts: { title, description, path, jsonLd?, ogImage?, noindex?, activeNav? }
 */
export const layout = (opts, body) => {
  const { title, description, path, jsonLd = [], noindex = false, activeNav = path } = opts;
  const fullTitle = path === '/' ? `${SITE.name} | ${SITE.tagline}` : `${title} | ${SITE.name}`;
  const canonical = SITE_URL + path;
  const og = SITE_URL + '/assets/img/og-image.svg';
  const ld = (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n');

  const navLinks = (extra = '') =>
    NAV.map((n) => {
      const active = n.href === activeNav || (n.href !== '/' && activeNav.startsWith(n.href));
      return `<a href="${n.href}" class="${extra} font-semibold rounded-full px-4 py-2 transition ${active ? 'bg-ink text-sun' : 'hover:bg-sun-soft'}"${active ? ' aria-current="page"' : ''}>${n.label}</a>`;
    }).join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta name="theme-color" content="#FFD43B">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(og)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="/assets/img/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.1.11"></script>
<style type="text/tailwindcss">${themeCss}</style>
<link rel="stylesheet" href="/assets/css/site.css">
${ld}
</head>
<body class="bg-cream font-sans text-ink antialiased">
<a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sun">Skip to content</a>

<header class="sticky top-0 z-40 border-b-2 border-ink bg-cream/95 backdrop-blur">
  <div class="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
    ${logoLockup()}
    <nav class="hidden items-center gap-1 md:flex" aria-label="Main">${navLinks()}</nav>
    <div class="flex items-center gap-2">
      <button type="button" data-cart-open class="relative inline-flex items-center gap-2 rounded-full border-2 border-ink bg-sun px-4 py-2 font-bold shadow-sticker-sm transition hover:-translate-y-0.5" aria-label="Cart">
        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.400 11.200a2 2 0 0 0 2 1.600h7.700a2 2 0 0 0 1.900-1.400L21 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>
        <span class="hidden sm:inline">Cart</span>
        <span data-cart-count class="grid h-6 min-w-6 place-items-center rounded-full bg-ink px-1.5 text-xs font-bold text-sun">0</span>
      </button>
      <button type="button" data-menu-toggle class="grid h-11 w-11 place-items-center rounded-full border-2 border-ink md:hidden" aria-expanded="false" aria-controls="mobile-nav" aria-label="Menu">
        <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
      </button>
    </div>
  </div>
  <nav id="mobile-nav" class="hidden border-t-2 border-ink bg-cream px-4 pb-4 pt-2 md:hidden" aria-label="Mobile">
    <div class="flex flex-col gap-1">${navLinks('text-lg')}</div>
  </nav>
</header>

<main id="main">
${body}
</main>

<footer class="mt-24 border-t-2 border-ink bg-ink text-cream">
  <div class="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-4">
    <div class="md:col-span-2">
      <div class="inline-flex items-center gap-2 rounded-2xl bg-cream px-3 py-2">${logoMark('h-10 w-10')}${wordmark('text-2xl')}</div>
      <p class="mt-4 max-w-sm text-cream/80">Food, beds, collars, litter boxes and medicines for happy cats across Bangladesh. Delivered from Dhaka.</p>
      <p class="mt-4 text-sm text-cream/60">${esc(SITE.hours)} &middot; ${esc(SITE.phone)}<br>${esc(SITE.email)}</p>
    </div>
    <div>
      <h2 class="font-display text-lg font-bold text-sun">Shop</h2>
      <ul class="mt-3 space-y-2 text-cream/80">
        <li><a class="hover:text-sun" href="/products/">All products</a></li>
        <li><a class="hover:text-sun" href="/products/?category=food-treats">Food &amp; treats</a></li>
        <li><a class="hover:text-sun" href="/products/?category=litter-boxes">Litter &amp; boxes</a></li>
        <li><a class="hover:text-sun" href="/products/?category=health-medicine">Health &amp; medicine</a></li>
      </ul>
    </div>
    <div>
      <h2 class="font-display text-lg font-bold text-sun">Help</h2>
      <ul class="mt-3 space-y-2 text-cream/80">
        <li><a class="hover:text-sun" href="/faq/">FAQ</a></li>
        <li><a class="hover:text-sun" href="/policies/">Terms &amp; policies</a></li>
        <li><a class="hover:text-sun" href="/policies/#shipping">Shipping</a></li>
        <li><a class="hover:text-sun" href="/policies/#returns">Returns &amp; refunds</a></li>
        <li><a class="hover:text-sun" href="/sitemap/">Sitemap</a></li>
      </ul>
    </div>
  </div>
  <div class="border-t border-cream/15 px-4 py-5 text-center text-sm text-cream/60">
    &copy; 2026 PetZone. A demo store: products, people and payments are mock data. Photos from <a class="underline hover:text-sun" href="https://www.pexels.com" rel="noopener">Pexels</a>.
  </div>
</footer>

<div data-toast role="status" aria-live="polite" class="pointer-events-none fixed inset-x-0 bottom-6 z-50 mx-auto w-fit max-w-[90vw] translate-y-24 rounded-full border-2 border-ink bg-sun px-5 py-3 font-bold opacity-0 shadow-sticker transition duration-300"></div>
<script src="/assets/js/main.js" defer></script>
<script src="https://v1x.nexzencx.ai/webchat/chatbot-loader.js" defer></script>
</body>
</html>
`;
};
