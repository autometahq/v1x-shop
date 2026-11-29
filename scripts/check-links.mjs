// Crawl public/**/*.html and confirm every internal href/src resolves to a file. Usage: node scripts/check-links.mjs
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const pub = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const pages = walk(pub).filter((f) => f.endsWith('.html'));

const resolveTarget = (path) => {
  const clean = path.split('#')[0].split('?')[0];
  const f = join(pub, clean);
  if (clean.endsWith('/')) return existsSync(join(f, 'index.html'));
  return existsSync(f);
};

let bad = 0, checked = 0;
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url = m[1];
    if (/^(https?:|mailto:|tel:|data:|\/\/)/.test(url)) continue;
    checked++;
    if (url.startsWith('#')) { if (url.length > 1 && !ids.has(url.slice(1))) { bad++; console.log(`${page.replace(pub, '')}: missing anchor ${url}`); } continue; }
    if (!url.startsWith('/')) { bad++; console.log(`${page.replace(pub, '')}: relative link ${url}`); continue; }
    if (!resolveTarget(url)) { bad++; console.log(`${page.replace(pub, '')}: broken ${url}`); continue; }
    // check cross-page anchors
    const [pathOnly, hash] = url.split('#');
    if (hash && pathOnly.endsWith('/')) {
      const target = readFileSync(join(pub, pathOnly, 'index.html'), 'utf8');
      if (!new RegExp(`\\sid="${hash}"`).test(target)) { bad++; console.log(`${page.replace(pub, '')}: ${url} anchor not found`); }
    }
  }
}
console.log(`${pages.length} pages, ${checked} internal references checked, ${bad} problem(s).`);
process.exit(bad ? 1 : 0);
