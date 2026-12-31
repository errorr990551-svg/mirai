/**
 * build_agent_files.mjs
 * Run: node scripts/build_agent_files.mjs (part of `npm run build`, after build_page_data.mjs and before vite build)
 *
 * Writes what AI agents read, from the same data as the pages:
 *
 *   public/llms.txt                          guide to the site (https://llmstxt.org)
 *   public/.well-known/mcp/server-card.json  describes the product search server at /mcp
 *   public/data/agent.json                   tools and searchable product list for public/mcp.php (git-ignored)
 *
 * Phone numbers and email addresses are shown on this site only after an enquiry, so none may appear
 * here: the script stops if one does.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { products, categories, getProductsByCategory } from '../src/data/products.js';
import { icFamilies } from '../src/data/icFamilies.js';
import { categoryDistributorData } from '../src/data/categoryDistributorData.js';
import { applicationsData } from '../src/data/applicationsData.js';
import { blogPosts } from '../src/data/blog.js';
import { PAGE_META } from '../src/data/pageMeta.js';
import { CONTACT_DETAIL } from './html_to_markdown.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');
const SITE = 'https://miraitechnologies.net';
const MCP_URL = `${SITE}/mcp`;
const { server, tools } = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'agentTools.json'), 'utf8'));
const familyStock = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'icFamilyStock.json'), 'utf8'));

function write(rel, text) {
  const found = CONTACT_DETAIL.exec(text);
  if (found) throw new Error(`build_agent_files: ${rel} would show a phone number or email address (${text.slice(Math.max(0, found.index - 60), found.index)}…)`);
  const file = path.join(PUBLIC, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text, 'utf8');
}

const usedCategories = categories
  .map(c => ({ slug: c.slug, name: c.name, count: getProductsByCategory(c.slug).length + icFamilies.filter(f => f.category === c.slug).length }))
  .filter(c => c.count > 0);

// ── Product list for the search ───────────────────────────────────────────────
// One row per page: [id, part number, name, maker, package, type, status, price, other words, categories, pattern].
// The page of a product is /product/<id>. `Mirai Technologies` as brand only means that the maker is
// confirmed with the quote, so it is left out. An IC family guide has no single part number: its pattern
// finds it by any order code of the family.
const slugsOf = new Map();
for (const c of usedCategories) {
  for (const p of getProductsByCategory(c.slug)) slugsOf.set(p.fullSlug, [...(slugsOf.get(p.fullSlug) || []), c.slug]);
}
// Words that buyers use for a part and its page does not
const OTHER_WORDS = [
  [/ceramic capacitor/i, 'mlcc'],
  [/op-?amp/i, 'operational amplifier'],
  [/operational amplifier/i, 'op-amp'],
  [/\bLDO\b/, 'low-dropout regulator'],
  [/optocoupler/i, 'opto-isolator photocoupler'],
  [/\b(NPN|PNP)\b/, 'bjt bipolar'],
  [/crystal/i, 'xtal'],
];
const otherWords = (text) => OTHER_WORDS.filter(([pattern]) => pattern.test(text)).map(([, words]) => words).join(' ');
const rupees = (v) => `₹${Number.isInteger(v) ? v : Number(v).toFixed(2)}`;
const rows = products.map(p => [
  p.fullSlug,
  p.partNumber || '',
  p.name || '',
  p.brand && p.brand !== 'Mirai Technologies' ? p.brand : '',
  p.package || '',
  p.categoryLabel || '',
  p.stockStatus,
  p.priceDisplay || '',
  otherWords(`${p.name} ${p.categoryLabel}`),
  slugsOf.get(p.fullSlug) || [],
]);
for (const f of icFamilies) {
  const stock = familyStock[f.id] || [];
  rows.push([
    f.url.replace(/^\/product\//, ''),
    '',
    f.name,
    f.makers.join(', '),
    [...new Set(stock.map(s => s.package).filter(Boolean))].join(', '),
    f.subcategory,
    stock.length ? 'In Stock' : 'On request',
    stock.map(s => `${s.pn}${s.package ? ` ${s.package}` : ''} ${rupees(s.price)} + GST`).join('; '),
    [otherWords(`${f.name} ${f.subcategory}`), ...stock.map(s => s.pn)].filter(Boolean).join(' '),
    [f.category],
    f.partRegex || '',
  ]);
}
const ids = new Set(rows.map(r => r[0]));
if (ids.size !== rows.length) throw new Error('build_agent_files: two products share a page address');
const odd = rows.filter(r => !/^[a-z0-9][a-z0-9._-]*(\/[a-z0-9][a-z0-9._-]*)+$/.test(r[0]) || !['In Stock', 'On request'].includes(r[6]));
if (odd.length) throw new Error(`build_agent_files: unexpected id or stock status: ${odd.slice(0, 3).map(r => `${r[0]} (${r[6]})`).join(', ')}`);
write('data/agent.json', JSON.stringify({ server, tools, categories: usedCategories, products: rows }));

// ── Server card ───────────────────────────────────────────────────────────────
// Two layouts are in use, from the proposals SEP-1649 and SEP-2127; the file carries the fields of both.
write('.well-known/mcp/server-card.json', `${JSON.stringify({
  $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
  name: server.name,
  title: server.title,
  version: server.version,
  description: server.description,
  websiteUrl: SITE,
  documentationUrl: `${SITE}/llms.txt`,
  protocolVersion: '2025-11-25',
  supportedProtocolVersions: ['2026-07-28', '2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'],
  serverInfo: { name: server.name, title: server.title, version: server.version },
  remotes: [{ type: 'streamable-http', url: MCP_URL }],
  transport: { type: 'streamable-http', endpoint: MCP_URL },
  capabilities: { tools: { listChanged: false } },
  authentication: { required: false },
  instructions: server.instructions,
  tools,
}, null, 2)}\n`);

// ── llms.txt ──────────────────────────────────────────────────────────────────
const link = (title, url, note) => `- [${title}](${SITE}${url})${note ? `: ${note}` : ''}`;
const guides = Object.values(categoryDistributorData);
write('llms.txt', `# Mirai Technologies

> Electronic components distributor in Mumbai, India, since 1999. Supplies ICs, MOSFETs, transistors, IGBTs, optocouplers, voltage regulators, microcontrollers, diodes, resistors, capacitors, inductors, connectors, switches and relays to manufacturers, repairers and labs across India, with a GST invoice.

- Quotes: buyers send a part list or BOM through the [contact page](${SITE}/contact), and the team replies within 24 hours. Phone numbers and email are shown after an enquiry is sent.
- Stock and prices: each product page says "In Stock" or "On request". Where a price is published it is in rupees, per piece for 1 to 9 pieces, plus 18% GST.
- Office and trade counter: 401, Aditya Residency, Chunam Lane, Lamington Road, Mumbai 400 007.
- Authorized lines: Texas Instruments, STMicroelectronics, Microchip (including Atmel) and onsemi (including Fairchild).
- Markdown: every page is also served as Markdown. Request the same address with the header "Accept: text/markdown".
- Product search for agents: a read-only MCP server at ${MCP_URL} (streamable HTTP, no sign-in) with the tools ${tools.map(t => t.name).join(', ')}. Its description is at ${SITE}/.well-known/mcp/server-card.json.

## Company

${[
  link('About Mirai Technologies', '/about', PAGE_META['/about'].description),
  link('Contact and quote form', '/contact', PAGE_META['/contact'].description),
  link('Quality certificates', '/certificate', PAGE_META['/certificate'].description),
  link('Makers we supply', '/authorized-distributor-brands', 'which makers are authorized lines and which others we supply'),
  link('Cities we deliver to', '/market-area', PAGE_META['/market-area'].description),
  link('Privacy policy', '/privacy-policy', PAGE_META['/privacy-policy'].description),
].join('\n')}

## Products

${link('All products', '/products', `${rows.length.toLocaleString('en-US')} product pages and part guides`)}
${usedCategories.map(c => link(c.name, `/products/${c.slug}`, `${c.count.toLocaleString('en-US')} pages`)).join('\n')}

## Part guides from the makers' datasheets

${icFamilies.map(f => link(f.name, f.url, f.subcategory)).join('\n')}

## Buying guides by type of part

${guides.map(g => link(g.h1, `/${g.slug}`, g.metaDescription)).join('\n')}

## Parts by application

${applicationsData.map(a => link(a.title, `/applications/${a.slug}`, a.metaDescription)).join('\n')}

## Articles

${blogPosts.map(b => link(b.title, `/blog/${b.slug}`, b.metaDescription)).join('\n')}

## Optional

${[
  link('IC part number search', '/ic-part-search', 'part numbers we can quote that have no page of their own'),
  link('Sitemap', '/sitemap.xml', 'the address of every page'),
].join('\n')}
`);

console.log(`✅  Generated llms.txt, the MCP server card and data/agent.json (${rows.length} product pages, ${usedCategories.length} categories)`);
