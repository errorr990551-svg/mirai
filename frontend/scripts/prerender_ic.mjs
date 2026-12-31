// Static HTML + structured data for IC family pages and the IC part search page.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { icFamilies, AUTHORIZED_MAKERS } from '../src/data/icFamilies.js';
import { icSearchDescription } from '../src/data/pageMeta.js';
import { distributorForFamily, distributorNoteHtml } from '../src/utils/distributorLinks.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BASE = 'https://miraitechnologies.net';
const AUTH_ALIASES = { 'Texas Instruments': 'Texas Instruments', 'STMicroelectronics': 'STMicroelectronics', 'Microchip Technology': 'Microchip Technology', 'Microchip': 'Microchip Technology', 'Atmel': 'Microchip Technology', 'onsemi': 'onsemi', 'Fairchild': 'onsemi' };
const isAuthorized = (m) => AUTHORIZED_MAKERS.includes(AUTH_ALIASES[m]);
const listJoin = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function loadFamily(id) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'ic', `${id}.json`), 'utf8'));
}

function table(columns, rows) {
  return `<table>\n<thead><tr>${columns.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>\n<tbody>\n${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('\n')}\n</tbody>\n</table>`;
}

function srcLine(ids, sources) {
  const list = (ids || []).map(id => sources.find(s => s.id === id)).filter(Boolean);
  if (!list.length) return '';
  return `<p><small>Source: ${list.map(s => `<a href="${esc(s.url)}" rel="noopener">${esc(s.maker)} ${esc(s.docNumber || s.kind || 'datasheet')}</a>`).join('; ')}</small></p>`;
}

// The makers' datasheets, linked near the top of the guide (application notes stay in the source list).
export function datasheetLinks(sources) {
  return (sources || []).filter(s => (s.kind || 'datasheet') === 'datasheet')
    .map(s => ({ url: s.url, label: `${s.maker}${s.docNumber ? ` ${s.docNumber}` : ''}${/\.pdf/i.test(s.url) ? ' (PDF)' : ''}` }));
}

// Product data for a guide. The parts in the "In stock at Mirai" table carry the price shown there, before GST.
// The maker of those parts is confirmed with the quote, so they name no brand. A family without that table has no
// offer, because the page does not say that we hold it.
function productData(f, meta, stock, url) {
  const context = { '@context': 'https://schema.org' };
  if (!stock.length) {
    const number = meta.name.split(/[\s/(]/)[0];
    return {
      ...context, '@type': 'Product', name: meta.name, description: f.summary, url, sku: number, mpn: number, category: meta.categoryLabel,
      ...(meta.makers.length === 1 ? { brand: { '@type': 'Brand', name: meta.makers[0] } } : {}),
    };
  }
  const items = stock.map(i => ({
    '@type': 'Product',
    name: [i.pn, i.package].filter(Boolean).join(' '),
    description: `${i.pn}: ${meta.subcategory || meta.name}${i.package ? `, ${i.package} package` : ''}`,
    sku: [i.pn, i.package].filter(Boolean).join('-'),
    mpn: i.pn,
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'INR',
      price: i.price,
      priceSpecification: { '@type': 'UnitPriceSpecification', priceCurrency: 'INR', price: i.price, valueAddedTaxIncluded: false },
      itemCondition: 'https://schema.org/NewCondition',
      availability: 'https://schema.org/InStock',
      seller: { '@type': 'Organization', name: 'Mirai Technologies', url: BASE + '/' },
    },
  }));
  if (items.length === 1) return { ...context, ...items[0], description: f.summary, url, category: meta.categoryLabel };
  return { ...context, '@type': 'ProductGroup', name: meta.name, description: f.summary, url, productGroupID: meta.id, category: meta.categoryLabel, hasVariant: items };
}

// Stock from the owner's product data sheet, written by build_products.mjs (part number, package, 1–9 pcs price).
const familyStockPath = path.join(ROOT, 'src', 'data', 'icFamilyStock.json');
const familyStock = fs.existsSync(familyStockPath) ? JSON.parse(fs.readFileSync(familyStockPath, 'utf8')) : {};
const rupees = (v) => `₹${Number.isInteger(v) ? v : Number(v).toFixed(2)}`;

export function renderIcFamily(meta) {
  const f = loadFamily(meta.id);
  const stock = familyStock[meta.id] || [];
  const sources = f.sources;
  const authorized = meta.makers.filter(isAuthorized);
  const related = (f.related || []).map(r => icFamilies.find(x => x.id === r)).filter(Boolean);
  const parts = [];
  parts.push(`<nav aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/products">Products</a> › <a href="/products/${meta.category}">${esc(meta.categoryLabel)}</a> › ${esc(meta.name)}</nav>`);
  parts.push(`<h1>${esc(f.h1)}</h1>`);
  parts.push(`<p>${esc(f.summary)}</p>`);
  parts.push(`<p><strong>Makers covered:</strong> ${meta.makers.map(m => esc(m) + (isAuthorized(m) ? ' (authorized)' : '')).join(', ')}.</p>`);
  if (authorized.length) parts.push(`<p>Mirai Technologies is an authorized distributor for ${esc(listJoin(authorized))}. Send the exact part number and quantity for price and delivery.</p>`);
  parts.push(`<p><a href="/contact?part=${encodeURIComponent(meta.name)}">Request a quote</a> · <a href="/ic-part-search">Search all IC part numbers</a></p>`);
  const datasheets = datasheetLinks(sources);
  if (datasheets.length) parts.push(`<p><strong>${datasheets.length > 1 ? 'Datasheets' : 'Datasheet'}:</strong> ${datasheets.map(d => `<a href="${esc(d.url)}" rel="noopener">${esc(d.label)}</a>`).join(', ')}</p>`);
  if (stock.length) {
    parts.push(`<h2>In stock at Mirai</h2>`);
    parts.push(table(['Part number', 'Package', 'Price (1–9 pcs)'], stock.map(i => [i.pn, i.package || 'Ask', `${rupees(i.price)} + ${i.gst ? `${i.gst}% ` : ''}GST`])));
    parts.push(`<p>Price per piece, excluding GST. The maker of stocked parts is confirmed with your quote; larger quantities are quoted on request.</p>`);
  }
  if (f.keyFacts?.length) {
    parts.push(`<h2>Key facts</h2>`);
    parts.push(table(['Parameter', 'Value'], f.keyFacts.map(k => [k.label, k.value])));
    parts.push(srcLine([...new Set(f.keyFacts.flatMap(k => k.sources))], sources));
  }
  for (const b of f.blocks) {
    parts.push(`<h2>${esc(b.title)}</h2>`);
    if (b.intro) parts.push(`<p>${esc(b.intro)}</p>`);
    if (b.type === 'text') {
      for (const p of b.paragraphs) parts.push(`<p>${esc(p)}</p>`);
      if (b.bullets) parts.push(`<ul>${b.bullets.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`);
    } else {
      parts.push(table(b.columns, b.rows));
    }
    if (b.note) parts.push(`<p>${esc(b.note)}</p>`);
    for (const l of b.links || []) parts.push(`<p><a href="${esc(l.href)}">${esc(l.label)}</a></p>`);
    parts.push(srcLine(b.sources, sources));
  }
  if (f.faqs?.length) {
    parts.push(`<h2>Frequently asked questions</h2>`);
    for (const q of f.faqs) parts.push(`<h3>${esc(q.q)}</h3>\n<p>${esc(q.a)}</p>`);
  }
  if (related.length) {
    parts.push(`<h2>Related chip families</h2><ul>${related.map(r => `<li><a href="${r.url}">${esc(r.name)}</a> — ${esc(r.subcategory)}</li>`).join('')}</ul>`);
  }
  parts.push(distributorNoteHtml([distributorForFamily(meta)]));
  parts.push(`<h2>Sources</h2>\n<p>Every specification on this page is taken from the manufacturers' documents listed below. Check the latest datasheet before you finalise a design. Last reviewed: ${esc(f.lastReviewed)}.</p>`);
  parts.push(`<ul>${sources.map(s => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.maker)}: ${esc(s.title)}</a> — ${s.docNumber || s.kind ? esc(s.docNumber || s.kind) + ', ' : ''}${esc(s.revision)}</li>`).join('')}</ul>`);

  const url = BASE + meta.url;
  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: f.h1,
      description: f.metaDescription,
      url,
      mainEntityOfPage: url,
      inLanguage: 'en-IN',
      datePublished: f.published || f.lastReviewed,
      dateModified: f.updated || f.lastReviewed,
      about: { '@type': 'Thing', name: meta.name },
      author: { '@type': 'Organization', name: 'Mirai Technologies', url: BASE + '/' },
      publisher: { '@type': 'Organization', name: 'Mirai Technologies', url: BASE + '/', logo: { '@type': 'ImageObject', url: BASE + '/images/mirai-technologies-logo.webp' } },
      citation: sources.map(s => ({ '@type': 'CreativeWork', name: s.title, url: s.url, publisher: { '@type': 'Organization', name: s.maker } })),
    },
    productData(f, meta, stock, url),
    ...(f.faqs?.length ? [{
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: f.faqs.map(q => ({ '@type': 'Question', name: q.q, acceptedAnswer: { '@type': 'Answer', text: q.a } })),
    }] : []),
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE}/` },
        { '@type': 'ListItem', position: 2, name: 'Products', item: BASE + '/products' },
        { '@type': 'ListItem', position: 3, name: meta.categoryLabel, item: `${BASE}/products/${meta.category}` },
        { '@type': 'ListItem', position: 4, name: meta.name, item: url },
      ],
    },
  ];
  return { body: parts.filter(Boolean).join('\n'), schemas, seo: { title: f.metaTitle, description: f.metaDescription, keywords: f.keywords || [], canonical: url } };
}

// "Chip family guides" block for category pages and the products index.
export function familyLinks(categorySlug) {
  const list = icFamilies.filter(f => !categorySlug || f.category === categorySlug);
  if (!list.length) return '';
  return `<h2>Chip family guides</h2>\n<ul>${list.map(f => `<li><a href="${f.url}">${esc(f.name)}</a> — ${esc(f.subcategory || f.categoryLabel)}</li>`).join('\n')}</ul>`;
}

export function renderPartSearch(stats) {
  const fmt = n => Number(n).toLocaleString('en-IN');
  const body = [
    `<h1>IC Part Number Search</h1>`,
    `<p>Search ${stats ? fmt(stats.total) : 'lakhs of'} integrated-circuit part numbers from ${stats ? fmt(stats.makers) : 'hundreds of'} manufacturers. Type at least three characters of a part number. Each result links to a quote request; we reply with price, availability and delivery time.</p>`,
    `<p>For the most-used chips we also publish detailed family guides written from the manufacturers' datasheets: ordering codes, key specifications, pinouts and alternatives.</p>`,
    familyLinks(null),
    stats?.topMakers?.length ? `<h2>Manufacturers with the most part numbers</h2>\n${table(['Manufacturer', 'Part numbers'], stats.topMakers.map(m => [m.name, fmt(m.count)]))}` : '',
    stats?.categories?.length ? `<h2>Part numbers by IC category</h2>\n${table(['Category', 'Part numbers'], stats.categories.map(c => [c.name, fmt(c.count)]))}` : '',
  ].filter(Boolean).join('\n');
  const url = BASE + '/ic-part-search';
  return {
    body,
    schemas: [{
      '@context': 'https://schema.org', '@type': 'WebPage', name: 'IC Part Number Search', url,
      description: 'Search integrated-circuit part numbers and request a quote from Mirai Technologies, Mumbai.',
      publisher: { '@type': 'Organization', name: 'Mirai Technologies', url: BASE + '/' },
    }],
    seo: {
      title: 'IC Part Number Search | Mirai Technologies',
      description: icSearchDescription(stats?.total, stats?.makers),
      keywords: ['IC part number search', 'integrated circuit search', 'IC distributor India', 'request IC quote'],
      canonical: url,
    },
  };
}
