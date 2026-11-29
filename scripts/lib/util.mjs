import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const PUBLIC = join(ROOT, 'public');
export const DATA = join(ROOT, 'data');

// Absolute URL base used for canonical links and the sitemap.
// Priority: SITE_URL env, then the Vercel production domain, then a placeholder.
export const SITE_URL = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
  'https://petzonex.vercel.app'
).replace(/\/+$/, '');

export const SITE = {
  name: 'PetZone',
  tagline: 'Everything your cat actually wants',
  email: 'hello@petzone.example',
  phone: '+880 1700-000000',
  hours: 'Sat to Thu, 10:00 to 20:00',
};

export const loadJSON = (file) => JSON.parse(readFileSync(join(DATA, file), 'utf8'));

export const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// "৳2,650"
export const taka = (n) => '৳' + Number(n).toLocaleString('en-US');

export const writeFile = (path, content) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
};

// Write an HTML page at a folder-style URL: '/faq/' -> public/faq/index.html
export const writePage = (urlPath, html) => {
  const rel = urlPath === '/' ? 'index.html' : join(urlPath.replace(/^\/|\/$/g, ''), 'index.html');
  writeFile(join(PUBLIC, rel), html);
};

// Pexels CDN image at a given width.
export const imgUrl = (base, w) => `${base}?auto=compress&cs=tinysrgb&w=${w}`;
export const srcset = (base, widths = [400, 800, 1200]) => widths.map((w) => `${imgUrl(base, w)} ${w}w`).join(', ');

export const discountPct = (p) =>
  p.compare_at_price_bdt && p.compare_at_price_bdt > p.price_bdt
    ? Math.round(((p.compare_at_price_bdt - p.price_bdt) / p.compare_at_price_bdt) * 100)
    : 0;

export const stockState = (p) => (p.stock_quantity <= 0 ? 'out' : p.stock_quantity <= 10 ? 'low' : 'in');

export const fmtDate = (isoStr) => {
  const d = new Date(isoStr.length === 10 ? isoStr + 'T00:00:00Z' : isoStr);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};
