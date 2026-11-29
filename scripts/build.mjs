// PetZone static site build. Zero dependencies (Node 18+).
//   node scripts/build.mjs
// Reads data/*.json, validates it, writes data/*.md (RAG), public/**/index.html, sitemap.xml and robots.txt.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DATA, PUBLIC, SITE_URL, loadJSON, writeFile, writePage } from './lib/util.mjs';
import { validate } from './lib/validate.mjs';
import { homePage, productsPage, productPage, faqPage, policiesPage, sitemapPage, notFoundPage } from './lib/pages.mjs';
import { productsMd, customersMd, ordersMd, shipmentsMd, paymentsMd, faqMd, policiesMd } from './lib/md.mjs';

const { products, categories } = loadJSON('products.json');
const { customers } = loadJSON('customers.json');
const { orders } = loadJSON('orders.json');
const { shipments } = loadJSON('shipments.json');
const { payments } = loadJSON('payments.json');
const { faqs } = loadJSON('faq.json');
const { policies, company } = loadJSON('policies.json');

const errors = validate({ products, categories, customers, orders, shipments, payments, faqs, policies });
if (errors.length) {
  console.error(`Data validation failed (${errors.length}):\n - ${errors.join('\n - ')}`);
  process.exit(1);
}

// ---- RAG markdown ---------------------------------------------------------------------------
const md = {
  'products.md': productsMd({ products, categories }),
  'customers.md': customersMd({ customers, categories, orders }),
  'orders.md': ordersMd({ orders, payments, shipments }),
  'shipments.md': shipmentsMd({ shipments }),
  'payments.md': paymentsMd({ payments }),
  'faq.md': faqMd({ faqs }),
  'policies.md': policiesMd({ policies, company }),
};
for (const [name, content] of Object.entries(md)) writeFileSync(join(DATA, name), content);

// ---- Pages ----------------------------------------------------------------------------------
const ctx = { products, categories, customers, faqs, policies, company };
writePage('/', homePage(ctx));
writePage('/products/', productsPage(ctx));
for (const p of products) writePage(`/products/${p.slug}/`, productPage(p, ctx));
writePage('/faq/', faqPage(ctx));
writePage('/policies/', policiesPage(ctx));
writePage('/sitemap/', sitemapPage(ctx));
writeFile(join(PUBLIC, '404.html'), notFoundPage());

// ---- sitemap.xml + robots.txt -----------------------------------------------------------------
const today = new Date().toISOString().slice(0, 10);
const urls = [
  ['/', '1.0', 'weekly'],
  ['/products/', '0.9', 'daily'],
  ...products.map((p) => [`/products/${p.slug}/`, '0.8', 'weekly']),
  ['/faq/', '0.6', 'monthly'],
  ['/policies/', '0.4', 'yearly'],
  ['/sitemap/', '0.2', 'monthly'],
];
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([loc, pri, freq]) => `  <url><loc>${SITE_URL}${loc}</loc><lastmod>${today}</lastmod><changefreq>${freq}</changefreq><priority>${pri}</priority></url>`).join('\n')}
</urlset>
`;
writeFile(join(PUBLIC, 'sitemap.xml'), xml);
writeFile(join(PUBLIC, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

console.log(`Built ${urls.length + 1} pages, ${Object.keys(md).length} markdown files. Site URL: ${SITE_URL}`);
