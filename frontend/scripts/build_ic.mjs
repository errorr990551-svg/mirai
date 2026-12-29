// Builds the IC family index from content/ic/*.json (files starting with "_" are data, not pages).
// - Validates every family file and fails the build on errors.
// - Writes src/data/icFamilies.js (light index for routes, hubs and redirects).
// - Writes scripts/data/ic_replaced_slugs.json (old product pages folded into a family page).
// - Rewrites the IC redirect block in public/.htaccess.
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIR = path.join(ROOT, 'content', 'ic');
const BASE = 'https://miraitechnologies.net';

export const AUTHORIZED_MAKERS = ['Texas Instruments', 'STMicroelectronics', 'Microchip Technology', 'onsemi'];
const AUTH_ALIASES = { 'Texas Instruments': 'Texas Instruments', 'TI': 'Texas Instruments', 'STMicroelectronics': 'STMicroelectronics', 'ST': 'STMicroelectronics', 'Microchip Technology': 'Microchip Technology', 'Microchip': 'Microchip Technology', 'Atmel': 'Microchip Technology', 'onsemi': 'onsemi', 'Fairchild': 'onsemi', 'Fairchild Semiconductor': 'onsemi', 'ON Semiconductor': 'onsemi' };
export const isAuthorized = (maker) => Boolean(AUTH_ALIASES[maker]);

const CATEGORY_LABELS = {
  'integrated-circuit': 'Integrated Circuits',
  'voltage-regulator': 'Voltage Regulators',
  'microcontroller': 'Microcontrollers',
  'mosfet-transistor': 'MOSFETs',
  'transistor': 'Transistors',
};

const errors = [];
const err = (id, msg) => errors.push(`${id}: ${msg}`);

function validate(f, file) {
  const id = f.id || file;
  if (f.id !== path.basename(file, '.json')) err(id, `id must match file name (${file})`);
  if (!['published', 'draft'].includes(f.status)) err(id, 'status must be "published" or "draft"');
  if (!/^\/product\/[a-z0-9-]+\/[a-z0-9-]+$/.test(f.url || '')) err(id, `bad url ${f.url}`);
  if (!CATEGORY_LABELS[f.category]) err(id, `unknown category ${f.category}`);
  if (f.url && f.category && !f.url.startsWith(`/product/${f.category}/`)) err(id, 'url must start with /product/<category>/');
  for (const k of ['name', 'h1', 'metaTitle', 'metaDescription', 'summary', 'lastReviewed']) if (!f[k]) err(id, `missing ${k}`);
  if (f.metaTitle && (f.metaTitle.length > 60 || f.metaTitle.length < 30)) err(id, `metaTitle length ${f.metaTitle.length} (30-60)`);
  if (f.metaDescription && (f.metaDescription.length > 158 || f.metaDescription.length < 110)) err(id, `metaDescription length ${f.metaDescription.length} (110-158)`);
  if (!Array.isArray(f.sources) || f.sources.length === 0) err(id, 'needs at least one source');
  const srcIds = new Set((f.sources || []).map(s => s.id));
  for (const s of f.sources || []) {
    if (!s.id || !s.maker || !s.title || !s.url || !s.revision) err(id, `source incomplete: ${JSON.stringify(s).slice(0, 80)}`);
    if (s.url && !/^https:\/\//.test(s.url)) err(id, `source url must be https: ${s.url}`);
    if (s.kind !== undefined && !['datasheet', 'application note', 'errata', 'user guide'].includes(s.kind)) err(id, `source ${s.id} has unknown kind ${s.kind}`);
  }
  const checkSrc = (where, list) => {
    if (!list || list.length === 0) err(id, `${where} has no sources`);
    for (const s of list || []) if (!srcIds.has(s)) err(id, `${where} cites unknown source ${s}`);
  };
  for (const [i, k] of (f.keyFacts || []).entries()) { if (!k.label || !k.value) err(id, `keyFacts[${i}] incomplete`); checkSrc(`keyFacts[${i}]`, k.sources); }
  for (const [i, b] of (f.blocks || []).entries()) {
    if (!['text', 'table'].includes(b.type)) err(id, `blocks[${i}] bad type`);
    if (!b.title) err(id, `blocks[${i}] needs a title`);
    checkSrc(`blocks[${i}] ${b.title}`, b.sources);
    if (b.type === 'table') {
      if (!Array.isArray(b.columns) || !Array.isArray(b.rows) || b.rows.length === 0) err(id, `blocks[${i}] table needs columns and rows`);
      for (const r of b.rows || []) if (r.length !== b.columns.length) err(id, `blocks[${i}] row width ${r.length} != ${b.columns.length}: ${JSON.stringify(r).slice(0, 60)}`);
    } else if (!Array.isArray(b.paragraphs) || b.paragraphs.length === 0) err(id, `blocks[${i}] text needs paragraphs`);
  }
  for (const [i, q] of (f.faqs || []).entries()) { if (!q.q || !q.a) err(id, `faqs[${i}] incomplete`); checkSrc(`faqs[${i}]`, q.sources); }
  for (const r of f.replaces || []) if (!/^\/product\/[a-z0-9-]+\/[a-z0-9-]+$/.test(r)) err(id, `bad replaces ${r}`);
  if ((f.replaces || []).includes(f.url)) err(id, 'replaces must not list the page\'s own url (a product at the same url is taken over automatically)');
  if (f.partRegex) { try { new RegExp(f.partRegex, 'i'); } catch (e) { err(id, `bad partRegex: ${e.message}`); } }
  if (f.searchQuery !== undefined && !/^[A-Za-z0-9]{3,20}$/.test(f.searchQuery)) err(id, `searchQuery must be 3-20 letters or digits: ${f.searchQuery}`);
  const blob = JSON.stringify(f);
  if (/aggregateRating|reviewCount|we tested|our tests|customers say/i.test(blob)) err(id, 'contains rating/review/testing claims');
}

const files = fs.readdirSync(DIR).filter(f => f.endsWith('.json') && !f.startsWith('_')).sort();
const families = [];
for (const file of files) {
  let f;
  try { f = JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8')); } catch (e) { err(file, `invalid JSON: ${e.message}`); continue; }
  validate(f, file);
  families.push(f);
}
const urls = new Map();
for (const f of families) {
  if (urls.has(f.url)) err(f.id, `duplicate url with ${urls.get(f.url)}`);
  urls.set(f.url, f.id);
}
if (errors.length) {
  console.error('❌ IC family validation failed:\n  ' + errors.join('\n  '));
  process.exit(1);
}

const published = families.filter(f => f.status === 'published');

// Count catalogue part numbers per family: the family page hides its part-search link when there are none
// (for example optocouplers, which are not in the IC part list).
const PARTS = path.join(DIR, '_parts.tsv.gz');
const partCounts = {};
if (fs.existsSync(PARTS)) {
  const pns = zlib.gunzipSync(fs.readFileSync(PARTS)).toString('utf8').split('\n')
    .map(l => { const i = l.indexOf('\t'); return i < 0 ? l : l.slice(0, i); }).filter(Boolean);
  for (const f of published) {
    let n = 0;
    if (f.partRegex) { const re = new RegExp(f.partRegex, 'i'); for (const pn of pns) if (re.test(pn)) n++; }
    partCounts[f.id] = n;
  }
}
const index = published.map(f => ({
  id: f.id, url: f.url, name: f.name, h1: f.h1, summary: f.summary,
  category: f.category, categoryLabel: CATEGORY_LABELS[f.category], subcategory: f.subcategory || '',
  makers: [...new Set((f.sources || []).map(s => s.maker))],
  metaTitle: f.metaTitle, metaDescription: f.metaDescription, lastReviewed: f.lastReviewed, updated: f.updated,
  partRegex: f.partRegex || null,
  // Seed query for the part-number search link (the id itself is not always a searchable prefix, e.g. "78xx").
  searchQuery: (f.searchQuery || f.id).toUpperCase(),
  partCount: partCounts[f.id] ?? null,
}));
const redirects = {};
for (const f of published) for (const r of f.replaces || []) {
  if (redirects[r] && redirects[r] !== f.url) err(f.id, `${r} is already folded into ${redirects[r]}`);
  if (urls.has(r)) err(f.id, `${r} is another family's url and cannot be redirected`);
  redirects[r] = f.url;
}
if (errors.length) {
  console.error('❌ IC family validation failed:\n  ' + errors.join('\n  '));
  process.exit(1);
}

fs.writeFileSync(path.join(ROOT, 'src', 'data', 'icFamilies.js'),
  `// Generated by scripts/build_ic.mjs — do not edit by hand.\n` +
  `export const icFamilies = ${JSON.stringify(index, null, 1)};\n\n` +
  `export const icRedirects = ${JSON.stringify(redirects, null, 1)};\n\n` +
  `export const AUTHORIZED_MAKERS = ${JSON.stringify(AUTHORIZED_MAKERS)};\n`, 'utf8');

// Route paths and redirects only, for the main bundle (App.jsx routes, RedirectHandler); the pages that
// show family details import icFamilies.js, which loads with them.
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'icRoutes.js'),
  `// Generated by scripts/build_ic.mjs — do not edit by hand.\n` +
  `export const icFamilyRoutes = ${JSON.stringify(index.map(f => ({ id: f.id, url: f.url })), null, 1)};\n\n` +
  `export const icRedirects = ${JSON.stringify(redirects, null, 1)};\n`, 'utf8');

fs.mkdirSync(path.join(ROOT, 'scripts', 'data'), { recursive: true });
// Product pages to drop: those 301-redirected to a family page, plus any product that sits at a
// family page's own URL (the family page takes that URL over, so there is never a second page there).
const dropped = [...new Set([...Object.keys(redirects), ...published.map(f => f.url)])].sort();
fs.writeFileSync(path.join(ROOT, 'scripts', 'data', 'ic_replaced_slugs.json'),
  JSON.stringify(dropped.map(r => r.replace(/^\/product\//, '')), null, 1), 'utf8');

// .htaccess redirect block (inserted before the static-file rules)
const HT = path.join(ROOT, 'public', '.htaccess');
let ht = fs.readFileSync(HT, 'utf8');
const BEGIN = '  # BEGIN IC-FAMILY-REDIRECTS (generated by scripts/build_ic.mjs)';
const END = '  # END IC-FAMILY-REDIRECTS';
const esc = s => s.replace(/^\//, '').replace(/[.+?^${}()|[\]\\]/g, '\\$&');
const block = [BEGIN, ...Object.entries(redirects).sort().map(([from, to]) => `  RewriteRule ^${esc(from)}/?$ ${to} [R=301,L,NC]`), END].join('\n');
if (ht.includes(BEGIN)) {
  ht = ht.replace(new RegExp(`${BEGIN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${END.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`), block);
} else {
  const anchor = '  # 3. Aliases for RFQ and BOM upload';
  if (!ht.includes(anchor)) { console.error('❌ .htaccess anchor not found'); process.exit(1); }
  ht = ht.replace(anchor, `${block}\n\n${anchor}`);
}
fs.writeFileSync(HT, ht, 'utf8');

console.log(`✅ IC families: ${families.length} files, ${published.length} published, ${Object.keys(redirects).length} redirects`);
const noParts = published.filter(f => partCounts[f.id] === 0).map(f => f.id);
if (noParts.length) console.log(`ℹ️  Families with no part numbers in the IC part list (search link hidden): ${noParts.join(', ')}`);
