/**
 * build_page_data.mjs
 * Run: node scripts/build_page_data.mjs (part of `npm run build`, after the data scripts and before vite build)
 *
 * Splits the generated catalog and city data into one small JSON file per page under
 * public/data/ (git-ignored, copied to dist/ by Vite), so a page downloads only its own data:
 *
 *   data/product/<category>/<slug>.json  { product, related }   product page (related = the 4 cards it shows)
 *   data/products/<category>.json        listing fields only     /products/<category> (and all.json for /products)
 *   data/product-index/<c>.json          { id or part number: fullSlug }, split by first character, for
 *                                        product URLs that do not name the exact slug
 *   data/city/<slug>.json                one city page
 *
 * Before this, a product page loaded its whole category (up to 3.9 MB), a category page the whole
 * 13 MB catalog and a city page all 140 cities (2.6 MB).
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { encodeSchemaContacts } from '../src/utils/contactDetails.js';
import { CONTACT_DETAIL } from './html_to_markdown.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'public', 'data');

const gen = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'products.js')).href);
const { products, categories, getProductsByCategory } = gen;
const cityPages = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'cityPages.json'), 'utf8'));

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const writeJson = (rel, data) => {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data), 'utf8');
};

// A slug becomes a file path, so it must not be able to leave public/data.
const SAFE_SLUG = /^[a-z0-9][a-z0-9._-]*(\/[a-z0-9][a-z0-9._-]*)*$/;

// Fields the product cards, filters, search and sorting use (ProductsPage.jsx, related cards on
// ProductDetailPage.jsx). name and partNumber are always present because search calls toLowerCase on them.
function cardFields(p) {
  const card = { id: p.id, fullSlug: p.fullSlug, name: p.name || '', partNumber: p.partNumber || '' };
  for (const k of ['brand', 'package', 'stockStatus', 'priority', 'price', 'priceDisplay', 'applications', 'categoryLabel']) {
    if (p[k] !== undefined && p[k] !== null && p[k] !== '') card[k] = p[k];
  }
  if (p.heroImage?.filename) card.heroImage = { filename: p.heroImage.filename, title: p.heroImage.title || '' };
  return card;
}

// ── Product pages ──────────────────────────────────────────────────────────────
// Related cards: same URL folder and same category, most popular first, and parts in stock before
// parts quoted on request.
const PRIORITY = { High: 0, Medium: 1, Low: 2 };
const onRequest = (p) => (p.stockStatus === 'In Stock' ? 0 : 1);
const byFolder = new Map();
for (const p of products) {
  const folder = p.fullSlug.split('/')[0];
  if (!byFolder.has(folder)) byFolder.set(folder, []);
  byFolder.get(folder).push(p);
}
const index = {}; // first character of the key -> { key: fullSlug }
const indexShard = (key) => (/^[a-z0-9]/.test(key) ? key[0] : '_');
let productFiles = 0;
for (const p of products) {
  if (!SAFE_SLUG.test(p.fullSlug)) throw new Error(`build_page_data: unsafe product slug "${p.fullSlug}"`);
  const related = byFolder.get(p.fullSlug.split('/')[0])
    .filter(q => q.category === p.category && q.id !== p.id)
    .sort((a, b) => (PRIORITY[a.priority] ?? 1) - (PRIORITY[b.priority] ?? 1) || onRequest(a) - onRequest(b))
    .slice(0, 4)
    .map(cardFields);
  writeJson(`product/${p.fullSlug}.json`, { product: p, related });
  productFiles++;
  // For URLs such as /product/LM358 or a product filed under another folder. The page first tries the
  // exact slug (lower-cased), so only ids and part numbers are listed; the first product with a key wins,
  // as in the catalog lookup the page used before.
  for (const key of [p.id, p.partNumber]) {
    const k = String(key || '').toLowerCase();
    if (!k) continue;
    const shard = (index[indexShard(k)] ||= {});
    if (!(k in shard)) shard[k] = p.fullSlug;
  }
}
for (const [shard, entries] of Object.entries(index)) writeJson(`product-index/${shard}.json`, entries);

// ── Category listings ─────────────────────────────────────────────────────────
const listKeys = new Set(categories.flatMap(c => [c.id, c.slug])); // the page asks by the URL slug
listKeys.add('connector'); // getProductsByCategory answers /products/connector as well as /products/connectors
for (const key of listKeys) writeJson(`products/${key}.json`, getProductsByCategory(key).map(cardFields));
writeJson('products/all.json', products.map(cardFields));

// ── City pages ────────────────────────────────────────────────────────────────
for (const page of cityPages) {
  const slug = page.slug.replace(/^\/+|\/+$/g, '');
  if (!SAFE_SLUG.test(slug)) throw new Error(`build_page_data: unsafe city slug "${page.slug}"`);
  // City pages show no phone or email before a form is sent, so their public file has none in readable
  // form either; CitySEOPage.jsx decodes the ones their JSON-LD carries.
  const data = { ...page, schema: encodeSchemaContacts(page.schema) };
  const readable = CONTACT_DETAIL.exec(JSON.stringify(data));
  if (readable) throw new Error(`build_page_data: ${slug} spells out "${readable[0]}". Write {{phone}} or {{email}} instead.`);
  writeJson(`city/${slug}.json`, data);
}

// Data files are for the app only: keep them out of search results, and revalidate them on every
// visit so a deploy is seen at once (the files are small; an unchanged file answers 304).
fs.writeFileSync(path.join(OUT, '.htaccess'),
  '<IfModule mod_headers.c>\n  Header set X-Robots-Tag "noindex"\n  Header set Cache-Control "no-cache"\n</IfModule>\n', 'utf8');

console.log(`✅  Generated public/data/ (${productFiles} product files, ${listKeys.size + 1} category lists, ${cityPages.length} city files)`);
