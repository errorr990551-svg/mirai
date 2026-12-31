/**
 * build_products.mjs
 * Run: node scripts/build_products.mjs
 * Generates src/data/products.js from:
 * 1. extracted_products.json + Mirai_Technologies_SEO_Brief_v3_COMPLETE.xlsx (83 IC/semiconductors)
 * 2. mirai_content_batch2_capacitors_resistors.xlsx (384 SMD Capacitors + 612 Through-Hole Resistors)
 * 3. mirai_resistor_content_batch1.xlsx (714 SMD Resistors)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { fitTitle, fitDescription } from '../src/utils/metaFit.js';
import { isAuthorizedBrand } from '../src/utils/brandAuth.js';
import { addTvsGuides, addElectrolyticGuides, addSwitchGuides, addRelayGuides, addZenerGuides, addTerminalBlockGuides, buildCategoryGuides } from './product_guides.mjs';
import { addTantalumGuides, addChipResistorGuides, addThroughHoleResistorGuides, addInductorGuides, addCeramicGuides, addLedGuides, buildPassiveCategoryGuides } from './passive_guides.mjs';
import { applyProductMeta } from './product_meta.mjs';
import XLSX from 'xlsx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

// ── 1. Helper Functions ──────────────────────────────────────────────────────

// The sheets say "Contact via WhatsApp +91… or fill our enquiry form." The site shows phone and email
// only after a form is sent, so the answers point to the quote form.
function contactWording(text) {
  return String(text || '')
    .replace(/Contact via WhatsApp \+?[\d ]+ or fill our enquiry form\.?/gi, 'Send the part number and quantity with the Request a Quote button on this page.')
    .replace(/WhatsApp \+?\d+/gi, 'the quote form')
    .replace(/via WhatsApp/gi, 'via quote form');
}

function parseAEOFAQ(faqStr) {
  if (!faqStr) return [];
  const parts = String(faqStr).split('|').map(s => s.trim()).filter(Boolean);
  const faqs = [];
  parts.forEach(p => {
    const qMatch = p.match(/Q:\s*(.*?)\s*A:\s*(.*)/i);
    if (qMatch) {
      faqs.push({ q: qMatch[1].trim(), a: contactWording(qMatch[2].trim()) });
    }
  });
  return faqs;
}

function cleanUrlSlug(rawSlug, defaultPrefix, sku) {
  if (rawSlug) {
    // A bare '%' is not a valid URL character (Apache answers 400), so "5%" in a slug becomes "5".
    let slug = String(rawSlug).trim().replace(/^\/product\//, '').replace(/^\//, '').replace(/%/g, '').replace(/-{2,}/g, '-');
    if (slug) return slug;
  }
  const cleanSku = String(sku).toLowerCase().replace(/[^a-z0-9]/g, '-');
  return `${defaultPrefix}/${cleanSku}`;
}

function parseKeySpecs(raw) {
  if (!raw) return {};
  const specs = {};
  raw.split('\n').forEach(line => {
    line = line.replace(/^•\s*/, '').trim();
    if (!line) return;
    const colonIdx = line.indexOf(':');
    if (colonIdx > -1) {
      const key = line.slice(0, colonIdx).trim();
      const val = line.slice(colonIdx + 1).trim();
      specs[key] = val;
    }
  });
  return specs;
}

function truncateToWordBoundary(text, maxLen) {
  if (!text || text.length <= maxLen) return text || '';
  const truncated = text.slice(0, maxLen);
  const lastSpace = truncated.lastIndexOf(' ');
  if (lastSpace > 0) {
    return truncated.slice(0, lastSpace).trim();
  }
  return truncated.trim();
}

function cleanMetaTitle(title, partNumber) {
  if (!title) return `${partNumber} Supplier in India | Mirai Technologies`;
  if (title.includes('Rds') || title.includes('Rds(on') || title.includes('Rds(o') || title.includes('Rds(')) {
    const rdsIndex = title.search(/,\s*Rds/i);
    if (rdsIndex !== -1) {
      const prefix = title.substring(0, rdsIndex).trim();
      title = `${prefix} | Mirai Technologies`;
    }
  }
  return fitTitle(title.replace(/\s*\|\s*Buy Online India\b/i, ' | Mirai Technologies'));
}

function cleanMetaDescription(desc, partNumber, specs) {
  if (!desc) return `Get a quote for ${partNumber} from Mirai Technologies, Mumbai. Genuine components, low MOQ and fast delivery across India. GST invoice available.`;
  
  let rdsSpec = '';
  for (const key of Object.keys(specs)) {
    if (key.toLowerCase().includes('rds(on)')) {
      rdsSpec = specs[key].split(' ')[0].trim();
      break;
    }
  }
  
  if (rdsSpec) {
    desc = desc.replace(/Rds\(on\)=.*?(\s*₹)/i, `Rds(on)=${rdsSpec}. $1`);
  }
  
  desc = desc.replace(/\.\./g, '.');
  desc = desc.replace(/,\s*\./g, '.');
  desc = desc.replace(/\s+/g, ' ').trim();
  
  if (desc.length > 160) {
    desc = fitDescription(desc);
  } else if (desc.length < 140 && !/pan-india delivery/i.test(desc)) {
    const suffix = ' Pan-India delivery.';
    if (desc.length + suffix.length <= 160) {
      desc = desc + suffix;
    }
  }
  return desc;
}

function normalizeProductSlug(urlSlug, catSlug, partNum) {
  let effectiveCat = catSlug === 'electronic-components' ? 'integrated-circuit' : catSlug;
  let slug = urlSlug || `${effectiveCat}/${partNum.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
  const productId = slug.split('/').pop();
  if (slug.startsWith('integrated-circuits/') || 
      slug.startsWith('ic-chip/') || 
      slug.startsWith('ic/') || 
      slug.startsWith('electronic-components/') || 
      slug.startsWith('integrated-circuit/')) {
    slug = `integrated-circuit/${productId}`;
  }
  return slug;
}

// ── 2. Load Master Semiconductor Data ────────────────────────────────────────

const jsonPath = path.join(ROOT, 'extracted_products.json');
let masterData = [];
if (fs.existsSync(jsonPath)) {
  masterData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
}

// Corrections to the brief's rows, checked against the makers' datasheets (content/product-fixes.json).
// "set" holds the corrected value of each brief field that changed.
const fixesPath = path.join(ROOT, 'content', 'product-fixes.json');
if (fs.existsSync(fixesPath)) {
  const fixes = JSON.parse(fs.readFileSync(fixesPath, 'utf8'));
  let applied = 0;
  for (const raw of masterData) {
    const fx = fixes[raw['Part#']];
    if (!fx || typeof fx !== 'object') continue;
    for (const [field, value] of Object.entries(fx.set || {})) {
      if (!(field in raw)) throw new Error(`product-fixes: ${raw['Part#']} has no field "${field}"`);
      raw[field] = value;
    }
    raw.__fix = fx;
    applied++;
  }
  const missing = Object.keys(fixes).filter(k => !k.startsWith('_') && !masterData.some(r => r['Part#'] === k));
  if (missing.length) throw new Error(`product-fixes: no brief row for ${missing.join(', ')}`);
  console.log(`    Product corrections from datasheets: ${applied} rows (${Object.values(fixes).filter(f => f && f.verified).length} fully checked)`);
}

const excelPath = path.join(ROOT, 'Mirai_Technologies_SEO_Brief_v3_COMPLETE.xlsx');
let priceMap = {};
let keywordMap = {};
let imageMap = {};
let linkMap = {};
let categorySheetData = [];

if (fs.existsSync(excelPath)) {
  const wb = XLSX.readFile(excelPath);
  const pricesSheet   = XLSX.utils.sheet_to_json(wb.Sheets['💰 PRICES & STOCK']);
  const keywordsSheet = XLSX.utils.sheet_to_json(wb.Sheets['🔑 KEYWORDS']);
  const imagesSheet   = XLSX.utils.sheet_to_json(wb.Sheets['🖼️ IMAGE BRIEF']);
  categorySheetData   = XLSX.utils.sheet_to_json(wb.Sheets['🏷️ CATEGORY PAGES']);
  const linkMapSheet  = XLSX.utils.sheet_to_json(wb.Sheets['🔗 LINK MAP']);

  linkMapSheet.forEach(r => {
    const from = r['From Page'];
    if (!linkMap[from]) linkMap[from] = [];
    linkMap[from].push({
      toPartNumber:    r['To Page'],
      anchorText:      r['Anchor Text'] || '',
      location:        r['Location on Page'] || '',
      type:            r['Link Type'] || '',
      priority:        r['Priority'] || '',
    });
  });

  pricesSheet.forEach(r => {
    priceMap[r['Part#']] = {
      price:           r['Schema Price (numeric only)'] || null,
      priceDisplay:    r['IndiaMART Price'] || null,
      moq:             r['MOQ (pcs)'] || '10',
      stockStatus:     r['Stock Status'] || 'In Stock',
      whatsappUrl:     '',
      whatsappMsg:     '',
      bulkNote:        r['Bulk Pricing Note'] || '',
      gstRate:         r['GST Rate'] || '18% GST applicable',
    };
  });

  keywordsSheet.forEach(r => {
    keywordMap[r['Part#']] = {
      primaryKeyword:    r['Primary Keyword'] || '',
      searchIntent:      r['Search Intent'] || '',
      lsiKeywords:       r['LSI Keywords'] || '',
      longTailVariants:  r['Long-Tail Variants'] || '',
      contentType:       r['Content Type'] || '',
    };
  });

  imagesSheet.forEach(r => {
    const part = r['Part#'];
    if (!imageMap[part]) imageMap[part] = {};
    const type = r['Img#'] || '';
    if (type.includes('Hero'))    imageMap[part].hero    = r;
    if (type.includes('Pinout'))  imageMap[part].pinout  = r;
    if (type.includes('App'))     imageMap[part].appCircuit = r;
  });
}

const CATEGORY_SLUG_MAP = {
  'Integrated Circuit':   'integrated-circuit',
  'Integrated Circuits':  'integrated-circuit',
  'MOSFET Transistor':    'mosfet-transistor',
  'Transistor':           'transistor',
  'Microcontroller':      'microcontroller',
  'IC Chip':              'integrated-circuit',
  'Ic':                   'integrated-circuit',
  'Electronic Components':'integrated-circuit',
  // Labels used by content/product-fixes.json to move brief rows out of the wrong category.
  'Bridge Rectifier':     'rectifier-schottky-diode',
  'Rectifier Diode':      'rectifier-schottky-diode',
  'Voltage Regulator':    'voltage-regulator',
};

const REGULATOR_PARTS = new Set(['LM2596R5', 'LM2576ADJ', 'LM2596R5v2', 'L7824CV']);

function getCategorySlug(product) {
  const part = product['Part#'];
  if (REGULATOR_PARTS.has(part)) return 'voltage-regulator';
  return CATEGORY_SLUG_MAP[product['Category']] || 'integrated-circuit';
}

function parsePrice(part) {
  const p = priceMap[part];
  if (!p) return null;
  const num = parseFloat(String(p.price).replace(/[^\d.]/g, ''));
  return isNaN(num) ? null : num;
}

// ── 3. Build Master Semiconductor Products ──────────────────────────────────

const masterProducts = masterData.map(raw => {
  const partNum = raw['Part#'];
  const price   = priceMap[partNum] || {};
  const kw      = keywordMap[partNum] || {};
  const imgs    = imageMap[partNum] || {};
  const catSlug = getCategorySlug(raw);

  const urlSlug   = normalizeProductSlug(raw['URL Slug'], catSlug, partNum);
  const productId = urlSlug.split('/').pop();

  const rawLinks = linkMap[partNum] || [];
  const resolvedLinks = rawLinks.map(l => {
    const targetProduct = masterData.find(p => p['Part#'] === l.toPartNumber);
    let toSlug = '';
    if (targetProduct) {
      const targetCatSlug = getCategorySlug(targetProduct);
      const targetSlug = targetProduct['URL Slug'] || `${targetCatSlug}/${l.toPartNumber.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
      toSlug = normalizeProductSlug(targetSlug, targetCatSlug, l.toPartNumber);
    }
    return { ...l, toSlug };
  }).filter(l => l.toSlug);

  const alternativesLinks = resolvedLinks.filter(l => l.location === 'Alternatives table');
  const relatedLinks      = resolvedLinks.filter(l => l.location === 'Related Products' || l.location === 'See Also');
  // Related parts named in content/product-fixes.json ("related"); step 6 checks that their pages exist.
  for (const r of raw.__fix?.related || []) {
    relatedLinks.push({ anchorText: r.label, toPartNumber: r.part, toSlug: r.slug, location: 'Related Products' });
  }
  const fbtLinks          = resolvedLinks.filter(l => l.location === 'Frequently Bought Together');

  return {
    id:             productId,
    partNumber:     partNum,
    fullSlug:       urlSlug,
    name:           raw['Full Name'] || partNum,
    h1:             raw['H1 Tag'] || raw['Full Name'],
    category:       catSlug,
    categoryLabel:  raw['Category'],
    categoryGroup:  'Semiconductors',
    brand:          raw['Brand'] || '',
    package:        raw['Package'] || '',
    pins:           raw['Pins'] || '',
    supplyVoltage:  raw['Supply Voltage'] || '',
    currentOutput:  raw['Current/Output'] || '',
    applications:   raw['Applications'] || '',
    alternatives:   raw['Alternatives'] || '',
    datasheetUrl:   [].concat(raw.__fix?.source || [])[0]?.url || raw['Datasheet URL'] || '',
    priority:       raw['Priority'] || 'Medium',
    shortDescription: raw['Short Description (50-80 words)'] || '',
    longDescription: raw['Long Description (SEO/GEO)'] || raw['Short Description (50-80 words)'] || '',
    keySpecsRaw:    raw['Key Specifications'] || '',
    specs:          parseKeySpecs(raw['Key Specifications']),
    metaTitle:       cleanMetaTitle(raw['Meta Title (≤60 chars)'] || '', partNum),
    metaDescription: cleanMetaDescription(raw['Meta Description (≤160 chars)'] || '', partNum, parseKeySpecs(raw['Key Specifications'])),
    primaryKeyword:  raw['Primary Keyword'] || kw.primaryKeyword || '',
    lsiKeywords:     raw['LSI Keywords'] || kw.lsiKeywords || '',
    h2Tags:          raw['H2 Tags'] || '',
    price:           parsePrice(partNum),
    priceDisplay:    price.priceDisplay || null,
    moq:             price.moq || '10',
    stockStatus:     price.stockStatus || 'In Stock',
    whatsappUrl:     '',
    whatsappMsg:     '',
    bulkNote:        price.bulkNote || '',
    gstRate:         price.gstRate || '18% GST applicable',
    faqs: [
      { q: raw['FAQ Q1'] || '', a: contactWording(raw['FAQ A1']) },
      { q: raw['FAQ Q2'] || '', a: contactWording(raw['FAQ A2']) },
      { q: raw['FAQ Q3'] || '', a: contactWording(raw['FAQ A3']) },
      // Extra questions written from the datasheet in content/product-fixes.json.
      ...(raw.__fix?.verified || raw.__fix?.guideSources ? raw.__fix.moreFaqs || [] : []),
    ].filter(faq => faq.q),
    heroImage: {
      filename: raw['Hero Image Filename'] || '',
      alt:      raw['Hero Image Filename'] || '',
      title:    imgs.hero?.['Title Attribute'] || `Buy ${partNum} Online India`,
    },
    pinoutImage: {
      filename: raw['Pinout Image Filename'] || '',
      alt:      raw['Pinout Image Filename'] || '',
      title:    imgs.pinout?.['Title Attribute'] || `${partNum} Pinout Diagram`,
    },
    appCircuitImage: {
      filename: raw['App Circuit Image Filename'] || '',
      alt:      raw['App Circuit Image Filename'] || '',
      title:    imgs.appCircuit?.['Title Attribute'] || `${partNum} Application Circuit`,
    },
    alternativesLinks,
    relatedLinks,
    fbtLinks,
    // "source" is one datasheet or a list (a part made by two of the listed makers).
    specCheck: raw.__fix?.verified && raw.__fix.source ? { checked: raw.__fix.checked, sources: [].concat(raw.__fix.source) } : null,
    // Reference sections written from the same datasheet, or from the ones "guideSources" names
    // (content/product-fixes.json "guide").
    guide: raw.__fix?.guide?.length && (raw.__fix.verified || raw.__fix.guideSources)
      ? { sections: raw.__fix.guide, sources: [].concat(raw.__fix.guideSources || raw.__fix.source) } : undefined,
    updated: raw.__fix?.updated,
    titleSet: Boolean(raw.__fix?.set?.['Meta Title (≤60 chars)']),
    descSet: Boolean(raw.__fix?.set?.['Meta Description (≤160 chars)']),
  };
});

// ── 4. Load Batch 2 Excel Products (Capacitors & Resistors) ────────────────

const batch2Path = path.join(ROOT, 'mirai_content_batch2_capacitors_resistors.xlsx');
let smdCapacitors = [];
let thtResistors = [];

if (fs.existsSync(batch2Path)) {
  const wb2 = XLSX.readFile(batch2Path);
  const capRows = XLSX.utils.sheet_to_json(wb2.Sheets['SMD Capacitors']);
  const thrRows = XLSX.utils.sheet_to_json(wb2.Sheets['Through-Hole Resistors']);

  smdCapacitors = capRows.map(r => {
    const fullSlug = cleanUrlSlug(r['URL Slug'], 'capacitor', r.SKU);
    const productId = fullSlug.split('/').pop();
    return {
      id: productId,
      partNumber: r.SKU,
      fullSlug: fullSlug,
      name: r['Product Name'],
      h1: `${r['Product Name']}`,
      category: 'smd-ceramic-capacitor',
      categoryLabel: r['Sub-Category'] || 'SMD Ceramic Capacitor',
      categoryGroup: 'Passive Components',
      brand: r.Brand || 'Mirai Technologies',
      package: r.Package || '',
      packageSize: r['Package Size'] || '',
      capacitance: r.Capacitance || '',
      dielectric: r.Dielectric || '',
      voltageRating: r['Voltage Rating'] || '',
      applications: r['Key Applications'] || '',
      datasheetUrl: '',
      priority: 'Medium',
      shortDescription: r['Short Description'] || '',
      longDescription: r['Long Description (SEO/GEO)'] || r['Short Description'] || '',
      keySpecsRaw: `• Package: ${r.Package || ''}\n• Package Size: ${r['Package Size'] || ''}\n• Capacitance: ${r.Capacitance || ''}\n• Dielectric: ${r.Dielectric || ''}\n• Voltage Rating: ${r['Voltage Rating'] || ''}`,
      specs: {
        'Package': r.Package || '',
        'Package Size': r['Package Size'] || '',
        'Capacitance': r.Capacitance || '',
        'Dielectric': r.Dielectric || '',
        'Voltage Rating': r['Voltage Rating'] || '',
      },
      metaTitle: r['Meta Title (SEO)'] || `${r['Product Name']} | Mirai Technologies`,
      metaDescription: r['Meta Description (SEO)'] || `Buy ${r['Product Name']} from Mirai Technologies Mumbai. Low MOQ, GST invoice, pan-India delivery.`,
      primaryKeyword: `buy ${r.SKU} India`,
      lsiKeywords: `${r.SKU} price, ${r['Product Name']} distributor Mumbai, buy ${r.SKU} online`,
      h2Tags: `${r['Product Name']} Specifications, Applications, Buy in India, Why Mirai Technologies`,
      price: null,
      priceDisplay: null,
      moq: '100',
      stockStatus: 'In Stock',
      whatsappUrl: '',
      whatsappMsg: '',
      bulkNote: 'Contact for bulk tape & reel / OEM rates',
      gstRate: '18% GST applicable',
      faqs: parseAEOFAQ(r['FAQ Block (AEO Schema)']),
      heroImage: { filename: '', alt: '', title: `Buy ${r.SKU} Online India` },
      pinoutImage: { filename: '', alt: '', title: `${r.SKU} Specifications` },
      appCircuitImage: { filename: '', alt: '', title: `${r.SKU} Application` },
      alternativesLinks: [],
      relatedLinks: [],
      fbtLinks: [],
    };
  });

  thtResistors = thrRows.map(r => {
    const fullSlug = cleanUrlSlug(r['URL Slug'], 'resistor', r.SKU);
    const productId = fullSlug.split('/').pop();
    return {
      id: productId,
      partNumber: r.SKU,
      fullSlug: fullSlug,
      name: r['Product Name'],
      h1: `${r['Product Name']}`,
      category: 'through-hole-resistor',
      categoryLabel: r['Sub-Category'] || 'Through-Hole Resistor',
      categoryGroup: 'Passive Components',
      brand: r.Brand || 'Mirai Technologies',
      package: r.Package || 'Axial (THT)',
      packageSize: r['Package Size'] || '',
      resistance: r.Resistance || '',
      tolerance: r.Tolerance || '',
      powerRating: r['Power Rating'] || '',
      maxVoltage: r['Max Voltage'] || '',
      applications: r['Key Applications'] || '',
      datasheetUrl: '',
      priority: 'Medium',
      shortDescription: r['Short Description'] || '',
      longDescription: r['Long Description (SEO/GEO)'] || r['Short Description'] || '',
      keySpecsRaw: `• Package: ${r.Package || 'Axial (THT)'}\n• Resistance: ${r.Resistance || ''}\n• Tolerance: ${r.Tolerance || ''}\n• Power Rating: ${r['Power Rating'] || ''}\n• Max Voltage: ${r['Max Voltage'] || ''}`,
      specs: {
        'Package': r.Package || 'Axial (THT)',
        'Resistance': r.Resistance || '',
        'Tolerance': r.Tolerance || '',
        'Power Rating': r['Power Rating'] || '',
        'Max Voltage': r['Max Voltage'] || '',
      },
      metaTitle: r['Meta Title (SEO)'] || `${r['Product Name']} | Mirai Technologies`,
      metaDescription: r['Meta Description (SEO)'] || `Buy ${r['Product Name']} from Mirai Technologies Mumbai. Low MOQ, GST invoice, pan-India delivery.`,
      primaryKeyword: `buy ${r.SKU} India`,
      lsiKeywords: `${r.SKU} price, ${r['Product Name']} distributor Mumbai, buy ${r.SKU} online`,
      h2Tags: `${r['Product Name']} Specifications, Applications, Buy in India, Why Mirai Technologies`,
      price: null,
      priceDisplay: null,
      moq: '50',
      stockStatus: 'In Stock',
      whatsappUrl: '',
      whatsappMsg: '',
      bulkNote: 'Contact for bulk pack / OEM rates',
      gstRate: '18% GST applicable',
      faqs: parseAEOFAQ(r['FAQ Block (AEO Schema)']),
      heroImage: { filename: '', alt: '', title: `Buy ${r.SKU} Online India` },
      pinoutImage: { filename: '', alt: '', title: `${r.SKU} Specifications` },
      appCircuitImage: { filename: '', alt: '', title: `${r.SKU} Application` },
      alternativesLinks: [],
      relatedLinks: [],
      fbtLinks: [],
    };
  });
}

// ── 5. Load Batch 1 Resistor Products (SMD Resistors) ──────────────────────

const batch1Path = path.join(ROOT, 'mirai_resistor_content_batch1.xlsx');
let smdResistors = [];

if (fs.existsSync(batch1Path)) {
  const wb1 = XLSX.readFile(batch1Path);
  const smdRows = XLSX.utils.sheet_to_json(wb1.Sheets['Resistors - SEO Content']);

  smdResistors = smdRows.map(r => {
    const fullSlug = cleanUrlSlug(r['URL Slug'], 'resistor', r.SKU);
    const productId = fullSlug.split('/').pop();
    return {
      id: productId,
      partNumber: r.SKU,
      fullSlug: fullSlug,
      name: r['Product Name'],
      h1: `${r['Product Name']}`,
      category: 'smd-resistor',
      categoryLabel: r['Sub-Category'] || 'SMD Resistor',
      categoryGroup: 'Passive Components',
      brand: r.Brand || 'Mirai Technologies',
      package: r.Package || '',
      packageSize: r['Package Size'] || '',
      resistance: r.Resistance || '',
      tolerance: r.Tolerance || '',
      powerRating: r['Power Rating'] || '',
      maxVoltage: r['Max Voltage'] || '',
      operatingTemp: r['Operating Temp'] || '',
      applications: r['Key Applications'] || '',
      datasheetUrl: '',
      priority: 'Medium',
      shortDescription: r['Short Description'] || '',
      longDescription: r['Long Description (SEO/GEO)'] || r['Short Description'] || '',
      keySpecsRaw: `• Package: ${r.Package || ''}\n• Resistance: ${r.Resistance || ''}\n• Tolerance: ${r.Tolerance || ''}\n• Power Rating: ${r['Power Rating'] || ''}\n• Max Voltage: ${r['Max Voltage'] || ''}\n• Operating Temp: ${r['Operating Temp'] || ''}`,
      specs: {
        'Package': r.Package || '',
        'Resistance': r.Resistance || '',
        'Tolerance': r.Tolerance || '',
        'Power Rating': r['Power Rating'] || '',
        'Max Voltage': r['Max Voltage'] || '',
        'Operating Temp': r['Operating Temp'] || '',
      },
      metaTitle: r['Meta Title (SEO)'] || `${r['Product Name']} | Mirai Technologies`,
      metaDescription: r['Meta Description (SEO)'] || `Buy ${r['Product Name']} from Mirai Technologies Mumbai. Low MOQ, GST invoice, pan-India delivery.`,
      primaryKeyword: `buy ${r.SKU} India`,
      lsiKeywords: `${r.SKU} price, ${r['Product Name']} distributor Mumbai, buy ${r.SKU} online`,
      h2Tags: `${r['Product Name']} Specifications, Applications, Buy in India, Why Mirai Technologies`,
      price: null,
      priceDisplay: null,
      moq: '100',
      stockStatus: 'In Stock',
      whatsappUrl: '',
      whatsappMsg: '',
      bulkNote: 'Contact for bulk tape & reel / OEM rates',
      gstRate: '18% GST applicable',
      faqs: parseAEOFAQ(r['FAQ Block (AEO Schema)']),
      heroImage: { filename: '', alt: '', title: `Buy ${r.SKU} Online India` },
      pinoutImage: { filename: '', alt: '', title: `${r.SKU} Specifications` },
      appCircuitImage: { filename: '', alt: '', title: `${r.SKU} Application` },
      alternativesLinks: [],
      relatedLinks: [],
      fbtLinks: [],
    };
  });
}

// Helper for generic batch product mapping
function mapGenericProduct(r, defaultPrefix, categoryId, categoryGroup, defaultMoq = '50') {
  const fullSlug = cleanUrlSlug(r['URL Slug'], defaultPrefix, r.SKU);
  const productId = fullSlug.split('/').pop();
  
  const specKeys = ['Package', 'Package Size', 'Package Type', 'Inductance', 'Capacitance', 'Voltage Rating', 'Current Rating', 'Dielectric', 'Resistance', 'Tolerance', 'Power Rating', 'Max Voltage', 'Zener Voltage', 'Power Dissipation', 'Standoff Voltage', 'Color', 'Forward Voltage', 'Rated Current', 'Wavelength', 'Frequency', 'Load Capacitance', 'Pitch', 'Rows', 'Pin Count', 'Gender', 'Mount Type', 'Side', 'Orientation', 'Contact Orientation', 'Connector Type', 'Footprint', 'Actuator Height', 'Switch Type', 'Configuration', 'Coil Voltage', 'Contact Rating'];
  const specs = {};
  specKeys.forEach(k => {
    if (r[k]) specs[k] = String(r[k]).trim();
  });

  const keySpecsLines = Object.entries(specs).map(([k, v]) => `• ${k}: ${v}`).join('\n');

  return {
    id: productId,
    partNumber: r.SKU,
    fullSlug: fullSlug,
    name: r['Product Name'],
    h1: `${r['Product Name']}`,
    category: categoryId,
    categoryLabel: r['Sub-Category'] || r.Category || categoryId,
    categoryGroup: categoryGroup,
    brand: r.Brand || 'Mirai Technologies',
    package: r.Package || '',
    packageSize: r['Package Size'] || r['Package Type'] || '',
    applications: r['Key Applications'] || '',
    datasheetUrl: '',
    priority: 'Medium',
    // The FFC/FPC sheet repeats a word ("top contact contact orientation").
    shortDescription: (r['Short Description'] || '').replace(/\bcontact contact\b/g, 'contact'),
    longDescription: (r['Long Description (SEO/GEO)'] || r['Short Description'] || '').replace(/\bcontact contact\b/g, 'contact'),
    keySpecsRaw: keySpecsLines,
    specs: specs,
    metaTitle: r['Meta Title (SEO)'] || `${r['Product Name']} | Mirai Technologies`,
    metaDescription: r['Meta Description (SEO)'] || `Buy ${r['Product Name']} from Mirai Technologies Mumbai. Low MOQ, GST invoice, pan-India delivery.`,
    primaryKeyword: `buy ${r.SKU} India`,
    lsiKeywords: `${r.SKU} price, ${r['Product Name']} distributor Mumbai, buy ${r.SKU} online`,
    h2Tags: `${r['Product Name']} Specifications, Applications, Buy in India, Why Mirai Technologies`,
    price: null,
    priceDisplay: null,
    moq: defaultMoq,
    stockStatus: 'In Stock',
    whatsappUrl: '',
    whatsappMsg: '',
    bulkNote: 'Contact for bulk / OEM rates',
    gstRate: '18% GST applicable',
    faqs: parseAEOFAQ(r['FAQ Block (AEO Schema)']),
    heroImage: { filename: '', alt: '', title: `Buy ${r.SKU} Online India` },
    pinoutImage: { filename: '', alt: '', title: `${r.SKU} Specifications` },
    appCircuitImage: { filename: '', alt: '', title: `${r.SKU} Application` },
    alternativesLinks: [],
    relatedLinks: [],
    fbtLinks: [],
  };
}

// ── 5.1 Load Batch 3 Excel Products (Inductors, Electrolytic & Tantalum Capacitors) ──────
const batch3Path = path.join(ROOT, 'mirai_content_batch3_inductors_capacitors.xlsx');
let batch3Products = [];

if (fs.existsSync(batch3Path)) {
  const wb3 = XLSX.readFile(batch3Path);
  const indRows  = XLSX.utils.sheet_to_json(wb3.Sheets['SMD Inductors']);
  const elecRows = XLSX.utils.sheet_to_json(wb3.Sheets['Electrolytic Capacitors']);
  const tantRows = XLSX.utils.sheet_to_json(wb3.Sheets['Tantalum Capacitors']);

  const inductors = indRows.map(r => mapGenericProduct(r, 'inductor', 'smd-power-inductor', 'Passive Components', '50'));
  const elecCaps  = elecRows.map(r => mapGenericProduct(r, 'capacitor', 'electrolytic-capacitor', 'Passive Components', '10'));
  const tantCaps  = tantRows.map(r => mapGenericProduct(r, 'capacitor', 'tantalum-capacitor', 'Passive Components', '50'));

  batch3Products = [...inductors, ...elecCaps, ...tantCaps];
}

// ── 5.2 Load Batch 4 Excel Products (Diodes, LEDs & Crystals) ───────────────────
const batch4Path = path.join(ROOT, 'mirai_content_batch4_diodes_leds_crystals.xlsx');
let batch4Products = [];

if (fs.existsSync(batch4Path)) {
  const wb4 = XLSX.readFile(batch4Path);
  const zenerRows  = XLSX.utils.sheet_to_json(wb4.Sheets['Zener Diodes']);
  const rectRows   = XLSX.utils.sheet_to_json(wb4.Sheets['Rectifier-Schottky-Bridge']);
  const tvsRows    = XLSX.utils.sheet_to_json(wb4.Sheets['TVS Diodes']);
  const ledRows    = XLSX.utils.sheet_to_json(wb4.Sheets['LEDs']);
  const xtalRows   = XLSX.utils.sheet_to_json(wb4.Sheets['Crystals & Oscillators']);

  const zeners   = zenerRows.map(r => mapGenericProduct(r, 'diode', 'zener-diode', 'Semiconductors', '50'));
  const rects    = rectRows.map(r => mapGenericProduct(r, 'diode', 'rectifier-schottky-diode', 'Semiconductors', '50'));
  const tvss     = tvsRows.map(r => mapGenericProduct(r, 'diode', 'tvs-diode', 'Semiconductors', '50'));
  const leds     = ledRows.map(r => mapGenericProduct(r, 'led', 'led', 'Optoelectronics', '100'));
  const crystals = xtalRows.map(r => mapGenericProduct(r, 'crystal', 'crystal-oscillator', 'Frequency Control', '20'));

  batch4Products = [...zeners, ...rects, ...tvss, ...leds, ...crystals];
}

// ── 5.3 Load Batch 5 Excel Products (Connectors, Switches & Relays) ───────────
const batch5Path = path.join(ROOT, 'mirai_content_batch5_connectors_switches_relays.xlsx');
let batch5Products = [];

if (fs.existsSync(batch5Path)) {
  const wb5 = XLSX.readFile(batch5Path);
  const pinHeaderRows  = XLSX.utils.sheet_to_json(wb5.Sheets['Pin Headers'] || []);
  const jstRows       = XLSX.utils.sheet_to_json(wb5.Sheets['JST-Wire Connectors'] || []);
  const termBlockRows = XLSX.utils.sheet_to_json(wb5.Sheets['Terminal Blocks'] || []);
  const ffcRows       = XLSX.utils.sheet_to_json(wb5.Sheets['FFC-FPC Connectors'] || []);
  const usbRows       = XLSX.utils.sheet_to_json(wb5.Sheets['USB-Power Connectors'] || []);
  const switchRows    = XLSX.utils.sheet_to_json(wb5.Sheets['Switches'] || []);
  const relayRows     = XLSX.utils.sheet_to_json(wb5.Sheets['Relays'] || []);

  const pinHeaders  = pinHeaderRows.map(r => mapGenericProduct(r, 'connector', 'pin-header', 'Connectors', '50'));
  const jstConns    = jstRows.map(r => mapGenericProduct(r, 'connector', 'jst-wire-connector', 'Connectors', '50'));
  const termBlocks  = termBlockRows.map(r => mapGenericProduct(r, 'connector', 'terminal-block', 'Connectors', '20'));
  const ffcConns    = ffcRows.map(r => mapGenericProduct(r, 'connector', 'ffc-fpc-connector', 'Connectors', '50'));
  const usbConns    = usbRows.map(r => mapGenericProduct(r, 'connector', 'usb-power-connector', 'Connectors', '20'));
  const switches    = switchRows.map(r => mapGenericProduct(r, 'switch', 'switch', 'Electromechanical', '20'));
  const relays      = relayRows.map(r => mapGenericProduct(r, 'relay', 'relay', 'Electromechanical', '10'));

  batch5Products = [...pinHeaders, ...jstConns, ...termBlocks, ...ffcConns, ...usbConns, ...switches, ...relays];
}

// ── 5.4 Products from the owner's product data sheet (content/catalog/ic-stock.json) ──────────
// Logic and other ICs, regulators and IC sockets with the sheet's 1–9 pcs prices. Page text is
// written from the makers' datasheets (named in each product's specCheck); the file is generated
// by the stock-sheet generator, so fixes go there. Stock for parts that already have a page here
// (an IC family page or a product page) is in familyStock / productStock instead of a new page.
const stockSheetPath = path.join(ROOT, 'content', 'catalog', 'ic-stock.json');
const stockSheet = fs.existsSync(stockSheetPath)
  ? JSON.parse(fs.readFileSync(stockSheetPath, 'utf8'))
  : { products: [], familyStock: {}, productStock: {} };
const stockSheetProducts = stockSheet.products;

// ── 6. Merge All Products ────────────────────────────────────────────────────

const allProducts = [
  ...masterProducts,
  ...smdCapacitors,
  ...thtResistors,
  ...smdResistors,
  ...batch3Products,
  ...batch4Products,
  ...batch5Products,
  ...stockSheetProducts,
];

// Stock from the product data sheet for parts that already have a product page (usually a branded
// part such as TI's CD4001BE). The sheet lists them without a maker, so they are shown as related
// stock and never change the page's own price or Offer.
{
  let n = 0;
  for (const [slug, entry] of Object.entries(stockSheet.productStock || {})) {
    const p = allProducts.find(q => q.fullSlug === slug);
    if (!p) throw new Error(`ic-stock.json: productStock names ${slug}, which is not a product page`);
    p.relatedStock = entry.items;
    p.relatedStockNote = entry.note;
    n++;
  }
  if (n) console.log(`    Product data sheet: ${stockSheetProducts.length} new pages, related stock on ${n} existing pages`);
}
// IC family pages read their stock list from this small file (the full catalog stays out of the bundle).
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'icFamilyStock.json'), JSON.stringify(stockSheet.familyStock || {}), 'utf8');

// Product pages folded into a published IC family page (301-redirected by build_ic.mjs) are dropped here,
// so they are no longer prerendered, listed or put in the sitemap.
const icReplacedPath = path.join(ROOT, 'scripts', 'data', 'ic_replaced_slugs.json');
const icReplaced = new Set(fs.existsSync(icReplacedPath) ? JSON.parse(fs.readFileSync(icReplacedPath, 'utf8')) : []);
const products = allProducts.filter(p => !icReplaced.has(p.fullSlug));

// A related link must lead to a product page or an IC family page; any other target stops the build.
{
  const slugs = new Set([...products.map(p => p.fullSlug), ...icReplaced]);
  for (const p of products) {
    for (const l of p.relatedLinks || []) {
      if (!slugs.has(l.toSlug)) throw new Error(`related link on ${p.fullSlug} leads to ${l.toSlug}, which is not a page`);
    }
  }
}

// Reference sections from makers' datasheets on generic TVS pages (scripts/product_guides.mjs).
{
  const tvsRef = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'tvs-reference.json'), 'utf8'));
  console.log(`    TVS reference sections: ${addTvsGuides(products, tvsRef)} pages`);
  console.log(`    Electrolytic capacitor sections: ${addElectrolyticGuides(products)} pages`);
  console.log(`    Switch sections: ${addSwitchGuides(products)} pages`);
  console.log(`    Relay sections: ${addRelayGuides(products)} pages`);
  const zenerRef = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'zener-reference.json'), 'utf8'));
  console.log(`    Zener sections: ${addZenerGuides(products, zenerRef)} pages`);
  console.log(`    Terminal block sections: ${addTerminalBlockGuides(products)} pages`);
  const readRef = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', file), 'utf8'));
  console.log(`    Tantalum capacitor sections: ${addTantalumGuides(products, readRef('tantalum-reference.json'))} pages`);
  console.log(`    Ceramic capacitor sections: ${addCeramicGuides(products, readRef('ceramic-reference.json'))} pages`);
  console.log(`    SMD resistor sections: ${addChipResistorGuides(products, readRef('resistor-reference.json'))} pages`);
  console.log(`    Through-hole resistor sections: ${addThroughHoleResistorGuides(products)} pages`);
  console.log(`    Inductor sections: ${addInductorGuides(products, readRef('inductor-reference.json'))} pages`);
  console.log(`    LED sections: ${addLedGuides(products)} pages`);
}
if (icReplaced.size) console.log(`    Folded into IC family pages: ${allProducts.length - products.length} product pages`);

// Product-level wording fixes on the content-brief text:
// - "authorized distributor" stays only for the owner's authorized makers (isAuthorizedBrand);
// - a spec phrase the brief cut mid-word ("built-in crysta", "integrated MOSFE") is trimmed back
//   to its last whole item, judged against the words of the product's own descriptions;
// - "Fast pan-India delivery. Pan-India delivery." loses the repeat;
// - FAQ answers with a missing value ("has — voltage rating") are dropped.
{
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const sourceText = (p) => [p.name, p.h1, p.shortDescription, p.longDescription, p.keySpecsRaw, p.applications, p.package]
    .filter(Boolean).join(' \n ');
  // A token is a whole word when the product's own text has it with no letter or digit right
  // after it ("crysta" fails because the text has "crystal").
  // A bare number ("256", "1M", "5") at the end of a phrase is a value whose unit was cut off.
  const isWhole = (token, text) => {
    const t = token.replace(/[.,;]+$/, '');
    if (!t || /^rds\(on\)=/i.test(t)) return true;
    if (/^[\d.]+[kKmM]?$/.test(t)) return false;
    return new RegExp(`(?:^|[^\\p{L}\\p{N}])${esc(t)}(?![\\p{L}\\p{N}])`, 'iu').test(text);
  };
  const DANGLING = /\s+(?:with|and|or|for|of|to|in|on|the|a|an)$/i;
  // Cut phrases that cannot be finished from the product's own text, written out from the
  // brief's own name for the part ("Differential 8-Ch Analog MUX").
  const SPEC_PHRASE = {
    HCF4097BE: 'Differential 8-channel analog multiplexer',
  };
  // A phrase that ends on a modifier ("56-byte NV", "dual 24-bit") gets the acronym that
  // follows it in the product's own text ("NV SRAM", "24-bit ADCs").
  const addAcronym = (spec, text) => {
    const tail = spec.split(/\s+/).slice(-2).join(' ');
    const next = text.match(new RegExp(`${esc(tail)}\\s+([A-Z]{2,}s?)(?![\\p{L}\\p{N}])`, 'u'));
    return next && !new RegExp(`\\b${next[1]}\\b`).test(spec) ? `${spec} ${next[1]}` : spec;
  };
  const repairCutSpec = (raw, p) => {
    const text = sourceText(p);
    let spec = raw.trim();
    const tokens = spec.split(/\s+/);
    const last = tokens[tokens.length - 1];
    if (/\s$/.test(raw)) {
      // Cut just after a whole word: add the word that follows it in the product's own text.
      const tail = tokens.slice(-2).join(' ');
      const next = text.match(new RegExp(`${esc(tail)}\\s+([\\p{L}\\p{N}µΩ%/-]+)`, 'iu'));
      if (next) return `${spec} ${next[1]}`;
      const comma = spec.lastIndexOf(',');
      return comma > 0 ? spec.slice(0, comma) : spec;
    }
    if (isWhole(last, text)) return addAcronym(spec.replace(DANGLING, ''), text);
    // First try to finish the cut word from the same phrase in the product's own text,
    // keeping the brief's own wording and adding only the missing letters.
    for (let n = Math.min(4, tokens.length); n >= 2; n--) {
      const tail = tokens.slice(-n).join(' ');
      const hit = text.match(new RegExp(`${esc(tail)}[\\p{L}\\p{N}µΩ%/-]*`, 'iu'));
      if (hit && hit[0].length > tail.length) return addAcronym(spec + hit[0].slice(tail.length), text);
    }
    // Then from a single word of the text that starts with the cut letters (shortest such word).
    const frag = last.replace(/[.,;]+$/, '');
    if (frag.length >= 4 && /\p{L}$/u.test(frag)) {
      const words = [...text.matchAll(new RegExp(`(?:^|[^\\p{L}\\p{N}])(${esc(frag)}[\\p{L}]+)`, 'giu'))].map(x => x[1]);
      if (words.length) {
        const best = words.sort((a, b) => a.length - b.length)[0];
        return spec + best.slice(frag.length);
      }
    }
    // Otherwise drop the cut item (back to the last comma) or the cut word. Every word before
    // the cut was followed by a space or comma in the brief, so it is whole.
    const comma = spec.lastIndexOf(',');
    spec = (comma > 0 ? spec.slice(0, comma) : tokens.slice(0, -1).join(' ')).replace(/[\s,;:–-]+$/, '');
    return spec.replace(DANGLING, '');
  };
  const trimCutSpec = (desc, p) => {
    // The brief cut every spec phrase longer than 35 characters at exactly 35, so only those
    // are touched; shorter phrases are complete as written.
    const m = desc.match(/^(.*?Mirai Technologies,? Mumbai\.\s+)(.+?)(\.\s*₹.*)$/);
    if (!m || m[2].length !== 35) return desc;
    const spec = SPEC_PHRASE[p.partNumber] || repairCutSpec(m[2], p);
    return spec ? `${m[1]}${spec}${m[3]}` : desc;
  };
  // Titles of the form "PART – spec | Buy India": the brief cut the spec at 28 characters
  // (27 once a trailing space is dropped). The repaired description phrase carries the same
  // spec further, so the title is finished from it, to the end of the cut item; an item that
  // does not fit in 65 characters is dropped back to the last comma, and a single item that
  // does not fit keeps the phrase whole without the " | Buy India" suffix.
  const fixCutTitle = (title, desc, p) => {
    const m = String(title || '').match(/^(.+? – )(.+?)( \| Buy India)$/);
    if (!m || m[2].length < 27) return title;
    const dm = desc.match(/Mumbai\.\s+(.+?)\.\s*₹/);
    const dspec = dm ? dm[1].trim() : '';
    let spec = m[2].trim();
    let suffix = m[3];
    const fits = (s, suf = suffix) => (m[1] + s + suf).length <= 65;
    if (dspec && dspec.startsWith(spec.replace(/,$/, ''))) {
      if (spec.endsWith(',')) spec = spec.slice(0, -1);
      else {
        const comma = dspec.indexOf(',', spec.length);
        const completed = dspec.slice(0, comma === -1 ? dspec.length : comma).trim();
        if (fits(completed)) spec = completed;
        else if (spec.lastIndexOf(',') > 0) spec = spec.slice(0, spec.lastIndexOf(','));
        else { spec = completed; suffix = ''; }
      }
    } else {
      // The description phrase is shorter (its last item was cut and dropped) or unrelated:
      // keep the title's items while their last word is whole in the product's own text.
      const text = sourceText(p) + ' \n ' + dspec;
      for (let i = 0; i < 4 && spec; i++) {
        if (!spec.endsWith(',') && isWhole(spec.split(/\s+/).pop(), text)) break;
        const comma = spec.replace(/,$/, '').lastIndexOf(',');
        spec = comma > 0 ? spec.slice(0, comma) : spec.replace(/,$/, '').split(/\s+/).slice(0, -1).join(' ');
        spec = spec.replace(/[\s,;:–-]+$/, '');
      }
    }
    spec = spec.replace(DANGLING, '').replace(/[\s,;:–-]+$/, '');
    if (!spec) return title;
    if (!suffix && fits(spec, m[3])) suffix = m[3];
    return `${m[1]}${spec}${suffix}`;
  };
  // "National Semiconductor / TI" → "Texas Instruments": the authorized maker behind a product brand.
  const authorizedMakers = (brand) => [...new Set(String(brand).split(/\s*[/,&]\s*/).map((name) =>
    /^(?:texas|ti$|national)/i.test(name) ? 'Texas Instruments' : /^st/i.test(name) ? 'STMicroelectronics'
      : /^(?:microchip|atmel)/i.test(name) ? 'Microchip' : 'onsemi'))].join(' and ');
  // The brief's FAQ sentences in plain English: "is used for High-voltage …" gets a small letter,
  // "has 2V–6V supply voltage" becomes "runs from a 2V–6V supply", and the datasheet is mentioned
  // only where the page links to one.
  const plainAnswer = (answer, p) => {
    let a = answer
      .replace(/( is used for )([A-Z][a-z]+)(?=[ ,-])/, (all, lead, word) => (word === 'Arduino' ? all : lead + word.toLowerCase()))
      .replace(/^(The \S+) has (.+?) supply voltage\./, '$1 runs from a $2 supply.');
    if (!p.datasheetUrl) a = a.replace(/\s*See the official \S+ datasheet for complete electrical specifications\./, '');
    return a;
  };
  // A transistor or diode has a voltage rating, not a supply voltage: its answer is written in
  // content/product-fixes.json.
  const DISCRETE = /^(?:mosfet-transistor|transistor|diode|rectifier-schottky-diode)$/;
  const checkAnswer = (f, p) => {
    if (DISCRETE.test(p.category) && /supply voltage/i.test(f.q)) throw new Error(`${p.partNumber}: a discrete part has no supply voltage ("${f.q}")`);
    if (!p.datasheetUrl && /datasheet linked on this page|See the official/i.test(f.a)) throw new Error(`${p.partNumber}: an answer names a datasheet that the page does not link`);
  };
  let auth = 0, cut = 0, faqDropped = 0, faqAuth = 0, titles = 0;
  for (const p of products) {
    const authorized = isAuthorizedBrand(p.brand);
    let d = String(p.metaDescription || '');
    if (!authorized && /authori[sz]ed distributor/i.test(d)) { d = d.replace(/\s*Authori[sz]ed distributor\.?/gi, ''); auth++; }
    const trimmed = p.descSet ? d : trimCutSpec(d, p);
    if (trimmed !== d) { d = trimmed; cut++; }
    const t = p.titleSet ? p.metaTitle : fixCutTitle(p.metaTitle, d, p);
    if (t !== p.metaTitle) { p.metaTitle = t; titles++; }
    delete p.titleSet; delete p.descSet;
    // "₹—/pc." is the brief's placeholder for a part without a price: it is dropped.
    d = d.replace(/\s*₹\s*[—–-]+\s*\/\s*pc\.?/g, '');
    d = d.replace(/(Fast pan-India delivery\.)\s*Pan-India delivery\./i, '$1').replace(/\s+/g, ' ').trim();
    for (const filler of [' Low MOQ, GST invoice.', ' GST invoice.']) {
      if (d.length < 120 && !/GST invoice/i.test(d) && (d + filler).length <= 158) d += filler;
    }
    p.metaDescription = d;
    if (Array.isArray(p.faqs)) {
      const before = p.faqs.length;
      p.faqs = p.faqs.filter(f => !/\b(?:has|is) — /.test(f.a || ''));
      faqDropped += before - p.faqs.length;
      for (const f of p.faqs) {
        // 1999 is the year the company started, not the year of an authorization, so an authorized
        // brand is named and the year is said separately.
        const claim = authorized ? `, an authorized distributor for ${authorizedMakers(p.brand)}` : '';
        const a = String(f.a || '').replace(/\s*–\s*authori[sz]ed distributor since (\d{4})/gi, `${claim}, supplying electronic components since $1`);
        if (a !== f.a) { f.a = a; if (!authorized) faqAuth++; }
        f.a = plainAnswer(f.a, p);
        checkAnswer(f, p);
      }
    }
  }
  console.log(`    Wording: ${auth} descriptions and ${faqAuth} FAQ answers lost an "authorized" claim for a brand not on the list; ${cut} cut spec phrases trimmed; ${titles} cut titles finished; ${faqDropped} FAQ answers without a value dropped`);
}

// Variants that share a meta title (straight vs right-angle header, PCB vs socket relay,
// lit vs unlit switch) get the part of their name that tells them apart, so no two pages
// carry the same title. The variant text comes from the trailing "( … )" of the product name.
{
  const variantParts = (name) => {
    const m = String(name || '').match(/\(([^()]*(?:\([^()]*\)[^()]*)*)\)\s*$/);
    return m ? m[1].replace(/\s*\(([^()]*)\)/g, ', $1').split(/,\s*/).map(s => s.trim()).filter(Boolean) : [];
  };
  const byTitle = new Map();
  for (const p of products) {
    if (!p.metaTitle) continue;
    if (!byTitle.has(p.metaTitle)) byTitle.set(p.metaTitle, []);
    byTitle.get(p.metaTitle).push(p);
  }
  let fixed = 0;
  for (const [title, group] of byTitle) {
    if (group.length < 2) continue;
    const parts = group.map(p => variantParts(p.name));
    const common = parts.reduce((acc, ps) => acc.filter(x => ps.includes(x)));
    group.forEach((p, i) => {
      const extra = parts[i].filter(x => !common.includes(x)).join(', ');
      if (!extra) return;
      const [head, ...tail] = title.split(' | ');
      p.metaTitle = fitTitle([`${head}, ${extra}`, ...tail].join(' | '));
      fixed++;
    });
  }
  const left = new Map();
  for (const p of products) if (p.metaTitle) left.set(p.metaTitle, (left.get(p.metaTitle) || 0) + 1);
  const dupes = [...left].filter(([, n]) => n > 1);
  console.log(`    Meta titles: ${fixed} variant titles made unique, ${dupes.length} duplicate titles left`);
  dupes.slice(0, 5).forEach(([t, n]) => console.log(`      ${n}x ${t}`));
}

// ── 6b. Search titles, descriptions and headings ─────────────────────────────

{
  const m = applyProductMeta(products);
  console.log(`    Search titles: ${m.titles} written, ${m.withStock} with "In Stock" or "Get a Quote", ${m.withBrand} with our name`);
}

// ── 7. Build Categories Array ────────────────────────────────────────────────

const fallbackBaseCategories = [
  {
    id: 'integrated-circuit',
    name: 'Integrated Circuits',
    slug: 'integrated-circuit',
    metaTitle: 'Integrated Circuits (IC) Distributor India — Mirai Technologies',
    metaDescription: 'Op-amps, ADCs, DACs, I2C EEPROMs, CAN and interface ICs, motor and gate drivers and optocouplers in India, with authorized TI, ST, Microchip and onsemi lines.',
    h1: 'Integrated Circuits (ICs) Catalog',
    description: 'Op-amps, comparators, instrumentation and audio amplifiers, ADCs and DACs, serial EEPROMs, CAN controllers and transceivers, I/O expanders, motor and gate drivers, power-factor, SMPS and ballast controllers, optocouplers, isolation amplifiers, line drivers and receivers, real-time clocks and other integrated circuits.',
    priority: 'High',
  },
  {
    id: 'mosfet-transistor',
    name: 'MOSFET Transistors',
    slug: 'mosfet-transistor',
    metaTitle: 'Power MOSFET Distributor India — Mirai Technologies',
    metaDescription: 'Power MOSFETs in stock in India: N-channel and P-channel parts in SOT-23, TO-220, TO-220F, TO-247 and TO-3P, plus IGBTs, with authorized ST and onsemi lines.',
    h1: 'Power MOSFET Transistors Catalog',
    description: 'Power MOSFETs from Infineon (including International Rectifier), STMicroelectronics, onsemi (including Fairchild) and Vishay, from 30V logic-level parts to 1500V high-voltage devices, plus IGBTs, SCRs and a triac.',
    priority: 'High',
  },
  {
    id: 'transistor',
    name: 'BJT Transistors',
    slug: 'transistor',
    metaTitle: 'Transistor Distributor India — Mirai Technologies',
    metaDescription: 'PNP power transistors in stock in India, including the MJE2955T, in TO-220, TO-3P and TO-3 packages. NPN, Darlington and complementary pairs on request.',
    h1: 'Bipolar Junction Transistors (BJTs)',
    description: 'PNP power transistors in TO-220, TO-3P and TO-3 packages for amplifier output stages, linear regulators and switching. Send part numbers for NPN, Darlington and complementary pairs.',
    priority: 'High',
  },
  {
    id: 'microcontroller',
    name: 'Microcontrollers (MCU)',
    slug: 'microcontroller',
    metaTitle: 'Microcontroller Distributor India — Mirai Technologies',
    metaDescription: '8-bit microcontrollers in India: ATmega128A, ATmega32A and ATmega8535 (AVR), STM8S003, AT89S52 and Megawin 8051 parts, with authorized ST and Microchip lines.',
    h1: 'Microcontrollers (MCUs)',
    description: '8-bit microcontrollers for industrial control and embedded designs: AVR (ATmega128A, ATmega32A and ATmega8535), STM8 (STM8S003) and 8051 (AT89S52, Megawin MG82F6D17). STM32, PIC and other families are quoted on request.',
    priority: 'High',
  },
  {
    id: 'voltage-regulator',
    name: 'Voltage Regulators',
    slug: 'voltage-regulator',
    metaTitle: 'Voltage Regulator IC Distributor India — Mirai Technologies',
    metaDescription: 'Buck, linear and LDO voltage regulators in India: LM2596, L497x, MC34063, 78xx, 78Mxx, 79xx, 79Mxx, LM317 and 1117, with authorized TI, ST and onsemi lines.',
    h1: 'Voltage Regulators – Linear, LDO and Switching',
    description: 'Step-down (buck) switching regulators such as the LM2576, LM2596 and L4970/L4975/L4978, the MC34063 buck/boost converter, fixed positive 78xx and 78Mxx and negative 79xx and 79Mxx linear regulators, the adjustable LM317, low-dropout (LDO) regulators such as the 1117 types, LM1085, LM1086 and LM3940, and the KA431 shunt regulator.',
    priority: 'High',
  }
];

const catRows = categorySheetData.filter(r => typeof r['__EMPTY'] === 'number');

const baseCategories = catRows.length > 0
  ? catRows
      .filter(r => {
        const name = r['CATEGORY PAGE SEO BRIEFS – 8 LISTING PAGES (NEW in v3 – was missing before)'];
        return name && name !== 'Homepage';
      })
      .map(r => {
        const name     = r['CATEGORY PAGE SEO BRIEFS – 8 LISTING PAGES (NEW in v3 – was missing before)'];
        const urlSlug  = (r['__EMPTY_1'] || '').replace(/^products\//, '').replace(/\/$/, '');

        const categoryLinkKeyMap = {
          'integrated-circuit': 'Category: Integrated Circuit',
          'mosfet-transistor':  'Category: MOSFET Transistor',
          'transistor':         'Category: Transistor',
          'microcontroller':    'Category: Microcontroller',
          'ic-chip':            'Category: IC Chip',
          'electronic-components': 'Category: Electronic Components',
          'voltage-regulator':  'Category: Voltage Regulator',
        };

        const catLinkKey = categoryLinkKeyMap[urlSlug] || `Category: ${name}`;
        const rawCatLinks = linkMap[catLinkKey] || [];
        const navigationLinks = rawCatLinks.map(l => {
          const targetProduct = masterData.find(p => p['Part#'] === l.toPartNumber);
          let toSlug = '';
          if (targetProduct) {
            const targetCatSlug = getCategorySlug(targetProduct);
            toSlug = targetProduct['URL Slug'] || `${targetCatSlug}/${l.toPartNumber.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
          }
          return { ...l, toSlug };
        }).filter(l => l.toSlug);

        return {
          id:              urlSlug,
          name,
          slug:            urlSlug,
          metaTitle:       r['__EMPTY_2'] || '',
          metaDescription: r['__EMPTY_3'] || '',
          h1:              r['__EMPTY_4'] || name,
          h2Tags:          r['__EMPTY_5'] || '',
          primaryKeyword:  r['__EMPTY_6'] || '',
          lsiKeywords:     r['__EMPTY_7'] || '',
          description:     r['__EMPTY_8'] || '',
          featuredProducts:(r['__EMPTY_9'] || '').split(',').map(s => s.split('₹')[0].trim()).filter(Boolean),
          filters:         r['__EMPTY_10'] || '',
          sortOptions:     r['__EMPTY_11'] || '',
          priority:        r['__EMPTY_15'] || 'Medium',
          navigationLinks,
        };
      })
  : fallbackBaseCategories;

const passiveCategories = [
  {
    id: 'smd-ceramic-capacitor',
    name: 'SMD Ceramic Capacitors',
    slug: 'smd-ceramic-capacitor',
    metaTitle: 'SMD Ceramic Capacitors Distributor India | MLCC 0402-1812 — Mirai Technologies',
    metaDescription: 'Buy SMD ceramic capacitors (MLCC) in 0402 to 1812 sizes, C0G/NP0 and X7R, rated 16V to 100V. Low MOQ, GST invoice, pan-India delivery.',
    h1: 'SMD Ceramic Capacitors (MLCC) – Supplier in India',
    h2Tags: 'SMD Ceramic Capacitor Specifications, Package Sizes, C0G vs X7R Dielectric, Buy in India',
    primaryKeyword: 'SMD ceramic capacitor distributor India',
    lsiKeywords: '0402 MLCC capacitor, C0G NP0 capacitor buy, X7R SMD capacitor price Mumbai, surface mount ceramic capacitor reel',
    description: 'SMD ceramic capacitors (MLCC) in the EIA sizes 0402, 0603, 0805, 1206, 1210 and 1812, with C0G/NP0 and X7R dielectrics, rated 16V to 100V. For RF tuning, decoupling, high-frequency filtering and power management in OEM and EMS production. Sizes that the makers we checked do not list are quoted on request.',
    featuredProducts: [],
    filters: 'Package Size, Capacitance, Dielectric, Voltage Rating',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'through-hole-resistor',
    name: 'Through-Hole Resistors',
    slug: 'through-hole-resistor',
    metaTitle: 'Through-Hole Resistors Distributor India | Carbon & Metal Film — Mirai Technologies',
    metaDescription: 'Buy axial carbon film (5%) and metal film (1%) resistors from 1 Ohm to 2.2M Ohm, rated 1/4W, 1/2W and 1W. Low MOQ, GST invoice, pan-India delivery.',
    h1: 'Through-Hole Resistors – Carbon Film and Metal Film',
    h2Tags: 'Through-Hole Resistor Specifications, Axial Package, Carbon vs Metal Film, Buy in India',
    primaryKeyword: 'through hole resistor buy India',
    lsiKeywords: '1/4W carbon film resistor 5%, axial lead resistor distributor Mumbai, 1W metal film resistor 1%, THT resistor stockist',
    description: 'Through-hole axial resistors in E24 values from 1 Ohm to 2.2M Ohm: carbon film at 5% and metal film at 1% tolerance, rated 1/4W to 1W, for prototyping, power supplies, educational kits and PCB repair.',
    featuredProducts: [],
    filters: 'Resistance, Tolerance, Power Rating, Max Voltage',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'smd-resistor',
    name: 'SMD Chip Resistors',
    slug: 'smd-resistor',
    metaTitle: 'SMD Chip Resistors Distributor India | 0402, 0603, 0805, 1206 — Mirai Technologies',
    metaDescription: 'Buy 1% SMD chip resistors in 0402, 0603, 0805, 1206 and 1210 sizes, from 1 Ohm to 2.2M Ohm, rated 1/16W to 1/2W and -55°C to +155°C. GST invoice, low MOQ.',
    h1: 'SMD Chip Resistors – 1% Precision Surface Mount',
    h2Tags: 'SMD Resistor Specifications, 0402-1210 Packages, 1% Tolerance, Buy in India',
    primaryKeyword: 'SMD resistor distributor India',
    lsiKeywords: '0402 1% resistor, 0603 SMD chip resistor price, 0805 precision resistor stock, thick film chip resistor OEM',
    description: '1% SMD chip resistors in 0402, 0603, 0805, 1206 and 1210 surface-mount sizes, from 1 Ohm to 2.2M Ohm, rated 1/16W (0402) to 1/2W (1210) and -55°C to +155°C, for SMT PCB assembly and industrial electronics.',
    featuredProducts: [],
    filters: 'Package Size, Resistance, Tolerance, Power Rating',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'resistor',
    name: 'Resistors (SMD & Through-Hole)',
    slug: 'resistor',
    metaTitle: 'Resistors Distributor India | SMD Chip & Through-Hole Resistors — Mirai Technologies',
    metaDescription: 'Stockist of SMD chip resistors and through-hole axial resistors in India. 1,300+ resistor SKUs in stock. Low MOQ, GST billing, pan-India delivery.',
    h1: 'Resistors Catalog – SMD & Through-Hole',
    h2Tags: 'Resistor Types, SMD vs Through-Hole, Precision Values, Bulk Pricing',
    primaryKeyword: 'resistors distributor India',
    lsiKeywords: 'buy resistors online India, SMD resistor reel, carbon film resistor bulk, electronics components resistor',
    description: 'Complete catalog of over 1,300 resistor SKUs including 1% precision SMD chip resistors (0402-1210) and through-hole carbon/metal film axial resistors (1/4W-1W).',
    featuredProducts: [],
    filters: 'Sub-Category, Package, Resistance, Power Rating',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'capacitor',
    name: 'Capacitors (SMD Ceramic & MLCC)',
    slug: 'capacitor',
    metaTitle: 'Capacitors Distributor India | MLCC, Electrolytic, Tantalum',
    metaDescription: 'Buy capacitors in India: 900+ types, MLCC from 0402 to 1812, radial aluminium electrolytics up to 10,000uF and SMD tantalum in cases A to D. GST invoice.',
    h1: 'Capacitors Catalog – Ceramic, Electrolytic and Tantalum',
    h2Tags: 'Capacitor Types, MLCC Packages, Dielectric Ratings, Request a Quote',
    primaryKeyword: 'capacitor distributor India',
    lsiKeywords: 'buy MLCC capacitor India, SMD ceramic capacitor reel, C0G capacitor stock, X7R 50V capacitor',
    description: 'Complete catalog of 900+ capacitors: SMD ceramic (MLCC) in C0G/NP0 and X7R from 0402 to 1812, radial aluminium electrolytic from 1uF to 10,000uF (6.3V to 100V), and SMD tantalum in EIA cases A to D (4V to 35V).',
    featuredProducts: [],
    filters: 'Package, Capacitance, Dielectric, Voltage Rating',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'passive-components',
    name: 'Passive Components',
    slug: 'passive-components',
    metaTitle: 'Passive Components Distributor in Mumbai, India | Mirai',
    metaDescription: 'Passive components distributor and stockist in Mumbai: 2,600+ resistors, ceramic, electrolytic and tantalum capacitors and inductors, supplied across India.',
    h1: 'Passive Components Distributor in Mumbai, India',
    h2Tags: 'Passive Components Overview, Resistors, Capacitors, OEM Sourcing',
    primaryKeyword: 'passive components distributor India',
    lsiKeywords: 'buy passive components online, SMD resistors and capacitors Mumbai, electronics manufacturing components',
    description: 'Mirai Technologies is a passive components distributor on Lamington Road, Mumbai. We list over 2,600 parts: SMD chip and axial through-hole resistors, SMD ceramic (MLCC), radial electrolytic and SMD tantalum capacitors, and SMD inductors, for industrial and consumer electronics manufacturing across India.',
    featuredProducts: [],
    filters: 'Category, Package, Spec',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'smd-power-inductor',
    name: 'SMD Power Inductors',
    slug: 'smd-power-inductor',
    metaTitle: 'SMD Power Inductors Distributor India | 0402-1812 — Mirai Technologies',
    metaDescription: 'Buy SMD inductors in 0402, 0603, 0805, 1206, 1210 and 1812 sizes, from 1nH to 220uH, with value codes and rated currents. GST invoice, pan-India delivery.',
    h1: 'SMD Power Inductors – Supplier in India',
    h2Tags: 'SMD Inductor Specifications, Package Sizes, Inductance & Current Ratings, Buy in India',
    primaryKeyword: 'SMD power inductor distributor India',
    lsiKeywords: '0402 chip inductor, SMD power choke price Mumbai, 10uH SMD inductor reel, power inductor stockist',
    description: 'SMD inductors in the EIA sizes 0402 to 1812, from 1nH to 220uH, for DC-DC converters, filtering and RF circuits. The rated current depends on the value, type and make, so the pages give a maker\'s limits where we have the datasheet. Sizes that the makers we checked do not list are quoted on request.',
    featuredProducts: [],
    filters: 'Package, Inductance, Rated Current',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'inductor',
    name: 'Inductors (SMD & Power Chokes)',
    slug: 'inductor',
    metaTitle: 'Inductors Distributor India | SMD Power Inductors & Chokes — Mirai Technologies',
    metaDescription: 'SMD power inductors and RF chip inductors in India: 1nH to 220uH in sizes 0402 to 1812, for DC-DC converters, filters and RF. GST invoice, pan-India delivery.',
    h1: 'Inductors Catalog – SMD & Power Chokes',
    h2Tags: 'Inductor Types, Package Sizes, Power Filtering, Bulk Pricing',
    primaryKeyword: 'inductors distributor India',
    lsiKeywords: 'buy inductors online India, power choke reel, chip inductor bulk, electronic components inductor',
    description: 'Complete catalog of 390 SMD chip inductors in the sizes 0402 to 1812, for DC-DC converters, power supplies and noise suppression.',
    featuredProducts: [],
    filters: 'Package, Inductance, Rated Current',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'electrolytic-capacitor',
    name: 'Radial Electrolytic Capacitors',
    slug: 'electrolytic-capacitor',
    metaTitle: 'Radial Electrolytic Capacitors Distributor India — Mirai Technologies',
    metaDescription: 'Buy radial aluminium electrolytic capacitors from 1uF to 10,000uF, rated 6.3V to 100V. In-stock at Mirai Technologies Mumbai with GST billing.',
    h1: 'Radial Aluminium Electrolytic Capacitors',
    h2Tags: 'Electrolytic Capacitor Specifications, Voltage Ratings, Capacitance Range, Applications',
    primaryKeyword: 'radial electrolytic capacitor buy India',
    lsiKeywords: 'aluminium electrolytic capacitor 50V, radial lead capacitor Mumbai, bulk decoupling capacitor',
    description: 'Radial aluminium electrolytic capacitors from 1uF to 10,000uF, rated 6.3V to 100V, for power supply filtering, bulk decoupling and audio coupling in through-hole designs.',
    featuredProducts: [],
    filters: 'Capacitance, Voltage Rating, Package',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'tantalum-capacitor',
    name: 'SMD Tantalum Capacitors',
    slug: 'tantalum-capacitor',
    metaTitle: 'SMD Tantalum Capacitors: Case A to D Supplier, India | Mirai',
    metaDescription: 'Buy SMD tantalum capacitors in case A, B, C and D (0.1uF to 220uF, 4V to 35V). Case size chart, value codes and voltage guide. GST invoice, pan-India delivery.',
    h1: 'SMD Tantalum Capacitors (Case A-D)',
    h2Tags: 'Tantalum Capacitor Specifications, EIA Case Sizes, Voltage & Capacitance Ratings',
    primaryKeyword: 'SMD tantalum capacitor distributor India',
    lsiKeywords: 'case A tantalum cap, case B 10uF tantalum, low ESR tantalum capacitor India, surface mount tantalum',
    description: 'SMD tantalum capacitors in EIA case sizes A (3.2 x 1.6 mm), B (3.5 x 2.8 mm), C (6.0 x 3.2 mm) and D (7.3 x 4.3 mm), from 0.1uF to 220uF and 4V to 35V, for decoupling and power filtering.',
    featuredProducts: [],
    filters: 'Package, Capacitance, Voltage Rating',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'zener-diode',
    name: 'Zener Diodes',
    slug: 'zener-diode',
    metaTitle: 'Zener Diodes Distributor India | DO-41, SOD-123, SOD-323 — Mirai Technologies',
    metaDescription: 'Buy Zener diodes from 3.3V to 100V in DO-41 (1W), SOD-123 (0.5W) and SOD-323 (0.3W) packages. Low MOQ, GST billing, pan-India delivery.',
    h1: 'Zener Diodes – Voltage Reference & Protection',
    h2Tags: 'Zener Diode Specifications, Package Types, Voltage Ratings, Applications',
    primaryKeyword: 'zener diode distributor India',
    lsiKeywords: '5.1V zener diode, 12V zener diode SOD-123, zener diode price Mumbai, voltage regulator diode',
    description: 'Zener diodes in 37 standard voltages from 3.3V to 100V, each in DO-41 axial (1W), SOD-123 (0.5W) and SOD-323 (0.3W) surface-mount packages, for voltage regulation, simple references and clamping.',
    featuredProducts: [],
    filters: 'Package, Zener Voltage, Power Dissipation',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'rectifier-schottky-diode',
    name: 'Rectifier & Schottky Diodes',
    slug: 'rectifier-schottky-diode',
    metaTitle: 'Rectifier & Schottky Diodes Distributor India — Mirai Technologies',
    metaDescription: 'Buy rectifier diodes, Schottky diodes and bridge rectifiers in India: DO-41, DO-15, DO-27, SMA, SMB, SMC, DIP and GBPC packages, 20V to 1000V, up to 35A.',
    h1: 'Rectifiers, Schottky Diodes and Bridge Rectifiers',
    h2Tags: 'Rectifier Diode Specifications, Schottky vs Silicon, Current & Voltage Ratings',
    primaryKeyword: 'rectifier schottky diode distributor India',
    lsiKeywords: '1A 50V rectifier diode, Schottky diode SMA, bridge rectifier module, power diode India',
    description: 'Silicon rectifier diodes, Schottky diodes and bridge rectifiers rated 20V to 1000V and 0.5A to 35A, including DIP and GBPC bridges and an ultrafast dual rectifier, for AC-DC rectification, reverse polarity protection and freewheeling.',
    featuredProducts: [],
    filters: 'Package, Voltage Rating, Current Rating',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'tvs-diode',
    name: 'TVS Diodes (Transient Voltage Suppressors)',
    slug: 'tvs-diode',
    metaTitle: 'TVS Diodes Distributor India | ESD & Surge Protection — Mirai Technologies',
    metaDescription: 'Buy unidirectional and bidirectional TVS diodes from 5V to 200V standoff in DO-15 axial, SMB and SMC packages for surge and transient protection. GST invoice.',
    h1: 'TVS Diodes – ESD & Transient Surge Protection',
    h2Tags: 'TVS Diode Specifications, Standoff Voltage, Uni/Bidirectional, Surge Protection',
    primaryKeyword: 'TVS diode distributor India',
    lsiKeywords: '5V TVS diode, SMAJ5.0A surge protector, ESD protection diode India, transient voltage suppressor',
    description: 'Transient voltage suppressor (TVS) diodes from 5V to 200V standoff in DO-15 axial, SMB (DO-214AA) and SMC (DO-214AB) packages, unidirectional and bidirectional, to clamp ESD, switching transients and voltage surges.',
    featuredProducts: [],
    filters: 'Package, Standoff Voltage',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'diode',
    name: 'Diodes & Rectifiers',
    slug: 'diode',
    metaTitle: 'Diodes & Rectifiers Distributor India | Zener, TVS, Schottky — Mirai Technologies',
    metaDescription: 'Stockist of Zener, Schottky, TVS and general-purpose rectifier diodes in India. 480+ diode SKUs in stock, GST billing and pan-India delivery.',
    h1: 'Diodes & Rectifiers Catalog',
    h2Tags: 'Diode Categories, Zener vs TVS vs Schottky, Package Types, Bulk Supply',
    primaryKeyword: 'diodes distributor India',
    lsiKeywords: 'buy diodes online India, Schottky diode bulk, Zener diode stockist, TVS diode surge protection',
    description: 'Complete catalog of 485+ diode SKUs including Zener diodes, fast-switching Schottky barrier rectifiers, TVS surge protection diodes, and bridge rectifiers.',
    featuredProducts: [],
    filters: 'Sub-Category, Package, Spec',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'led',
    name: 'LEDs & Optoelectronics',
    slug: 'led',
    metaTitle: 'LEDs & Optoelectronics Distributor India | 3mm, 5mm, SMD — Mirai Technologies',
    metaDescription: 'Buy LEDs in 3mm and 5mm through-hole and 0805, 1206, 3528 and 5050 SMD packages: red, green, blue, yellow, orange, warm and cool white, UV and infrared.',
    h1: 'LEDs – Through-Hole and SMD',
    h2Tags: 'LED Specifications, Color & Wavelength, Forward Voltage, Package Sizes',
    primaryKeyword: 'LED distributor India',
    lsiKeywords: '3mm red LED, 0805 green SMD LED, white high brightness LED India, optoelectronic indicator',
    description: 'Single-colour LEDs in 3mm and 5mm through-hole and 0805, 1206, 3528 and 5050 surface-mount packages, in nine colours including warm and cool white, 395nm UV and 940nm infrared, for status indication, backlighting and illumination.',
    featuredProducts: [],
    filters: 'Package, Color, Forward Voltage',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'crystal-oscillator',
    name: 'Crystals & Crystal Oscillators',
    slug: 'crystal-oscillator',
    metaTitle: 'Quartz Crystals & Oscillators Distributor India — Mirai Technologies',
    metaDescription: 'Buy quartz crystals and 3.3V or 5V oscillators from 32.768kHz to 48MHz in HC-49S, SMD 3225, 5032, 7050 and DIP-14 packages. GST invoice, pan-India delivery.',
    h1: 'Quartz Crystals & Crystal Oscillators',
    h2Tags: 'Crystal Resonator Specifications, Frequency Range, Package Types, RTC & MCU Clocks',
    primaryKeyword: 'quartz crystal distributor India',
    lsiKeywords: '32.768kHz RTC crystal, 16MHz HC-49S crystal oscillator, SMD 3225 quartz crystal India',
    description: 'Quartz crystals (HC-49S, SMD 3225, 5032 and 7050) and active crystal oscillators for 3.3V or 5V supplies (SMD 3225, 5032 and DIP-14), from 32.768kHz to 48MHz, for microcontroller clocks, real-time clocks and communication interfaces.',
    featuredProducts: [],
    filters: 'Package, Frequency, Load Capacitance',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'pin-header',
    name: 'Pin Headers & Male Connectors',
    slug: 'pin-header',
    metaTitle: 'Pin Headers Distributor India | 2.54mm, 2.0mm, 1.27mm — Mirai',
    metaDescription: 'Buy male and female pin headers in 2.54mm, 2.0mm and 1.27mm pitch, 1-row and 2-row, 2 to 40 pins, straight, right-angle and SMD. Low MOQ, GST billing.',
    h1: 'Pin Headers – Male and Female',
    h2Tags: 'Pin Header Specifications, Pitch & Pin Counts, Straight vs Right-Angle, Applications',
    primaryKeyword: 'pin header distributor India',
    lsiKeywords: '2.54mm male header, Berg strip connector, 40 pin breakaway header India, PCB pin header',
    description: 'Male and female pin headers in 2.54mm, 2.0mm and 1.27mm pitch, single and double row, from 2 to 40 pins, in straight and right-angle through-hole and straight SMD versions, for board-to-board connections, sensor modules and development boards.',
    featuredProducts: [],
    filters: 'Pitch, Rows, Pin Count, Gender, Mount Type',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'jst-wire-connector',
    name: 'JST & Wire-to-Board Connectors',
    slug: 'jst-wire-connector',
    metaTitle: 'JST XH, PH & SM Type Connectors India | Dupont 2.54mm — Mirai',
    metaDescription: 'Buy XH (2.5mm), PH (2.0mm) and SM (2.5mm) type wire-to-board connectors and 2.54mm Dupont connectors, 2 to 10 pins, wire-side and PCB-side. GST invoice.',
    h1: 'JST-Type and Dupont Wire-to-Board Connectors',
    h2Tags: 'JST Connector Specifications, Series (XH/PH/VH), Wire Side vs PCB Side, Applications',
    primaryKeyword: 'JST wire connector distributor India',
    lsiKeywords: 'JST XH 2.5mm connector, JST PH 2.0mm cable connector, wire to board connector India',
    description: 'XH (2.5mm), PH (2.0mm) and SM (2.5mm) type wire-to-board connectors and 2.54mm Dupont connectors from 2 to 10 pins, each as a wire-side plug and a PCB-side receptacle, for power and signal wiring.',
    featuredProducts: [],
    filters: 'Pitch, Pin Count, Side',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'terminal-block',
    name: 'Terminal Blocks & Screw Terminals',
    slug: 'terminal-block',
    metaTitle: 'Screw Terminal Blocks Distributor India | 2.54mm to 7.5mm — Mirai',
    metaDescription: 'Buy PCB screw terminal blocks in 2.54mm, 3.5mm, 5.0mm, 5.08mm and 7.5mm pitch, 2 to 12 pins, straight and right-angle. Low MOQ, GST billing.',
    h1: 'PCB Screw Terminal Blocks',
    h2Tags: 'Terminal Block Specifications, Pitch Sizes, Screw vs Spring Clamp, High Current Ratings',
    primaryKeyword: 'terminal block distributor India',
    lsiKeywords: 'PCB screw terminal 5.08mm, 2 pin terminal block price Mumbai, terminal block supplier India, 2.54mm screw terminal',
    description: 'PCB screw terminal blocks in 2.54mm, 3.5mm, 5.0mm, 5.08mm and 7.5mm pitch, from 2 to 12 pins, in straight and right-angle versions, for power input, relay outputs and control wiring.',
    featuredProducts: [],
    filters: 'Pitch, Pin Count, Orientation',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'ffc-fpc-connector',
    name: 'FFC / FPC Flexible Ribbon Connectors',
    slug: 'ffc-fpc-connector',
    metaTitle: 'FFC / FPC Connectors Distributor India | 0.5mm & 1.0mm Pitch — Mirai',
    metaDescription: 'Buy FFC/FPC connectors in 0.5mm and 1.0mm pitch, 4 to 50 positions, top-contact or bottom-contact, for display and camera flex cables. GST invoice.',
    h1: 'FFC & FPC Connectors (Flexible Flat Cable)',
    h2Tags: 'FFC FPC Connector Specifications, Pitch (0.5mm/1.0mm), Contact Orientation, ZIF/NON-ZIF',
    primaryKeyword: 'FFC FPC connector distributor India',
    lsiKeywords: '0.5mm FPC connector flip lock, 30 pin ribbon cable connector, LCD flex connector India',
    description: 'FFC and FPC connectors in 0.5mm and 1.0mm pitch from 4 to 50 positions, with top or bottom contacts to suit the side of the flex cable that carries its exposed conductors, for LCD displays, camera modules and compact assemblies.',
    featuredProducts: [],
    filters: 'Pitch, Pin Count, Contact Orientation',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'usb-power-connector',
    name: 'USB & DC Power Connectors',
    slug: 'usb-power-connector',
    metaTitle: 'USB & DC Power Jack Connectors Distributor India | USB-C, USB-A, DC Jack — Mirai',
    metaDescription: 'Buy USB-A, USB-B, USB-C, Micro-USB and Mini-USB connectors and 5.5x2.1, 5.5x2.5, 3.5x1.35 and 4.0x1.7mm DC power jacks for PCB mounting. GST billing.',
    h1: 'USB Ports & DC Power Jack Connectors',
    h2Tags: 'USB Connector Specifications, Type-C / Type-A / Micro, DC Power Jacks, Power Ratings',
    primaryKeyword: 'USB power connector distributor India',
    lsiKeywords: 'USB Type C female socket PCB, 2.1mm DC barrel jack, USB A THT connector price Mumbai',
    description: 'USB-A, USB-B, USB-C, Micro-USB and Mini-USB PCB connectors and barrel DC power jacks in 5.5x2.1mm, 5.5x2.5mm, 3.5x1.35mm and 4.0x1.7mm, for power input, charging circuits and peripheral interfaces.',
    featuredProducts: [],
    filters: 'Connector Type, Mount Type',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'connectors',
    name: 'Connectors & Interconnects',
    slug: 'connectors',
    metaTitle: 'Connectors & Interconnects Distributor India | Pin Headers, JST, Terminals — Mirai',
    metaDescription: 'Stockist of pin headers, JST-style wire connectors, screw terminal blocks, FFC/FPC connectors, USB-C ports and DC jacks in India. Pan-India delivery.',
    h1: 'Connectors & Interconnect Systems Catalog',
    h2Tags: 'Connector Types, Wire-to-Board, Board-to-Board, High Current Terminals, Bulk Pricing',
    primaryKeyword: 'connectors distributor India',
    lsiKeywords: 'buy connectors online India, pin header bulk, JST connector reel, PCB terminal block stockist',
    description: 'Complete catalog of over 340 connector SKUs including pin headers, JST-type and Dupont wire-to-board connectors, PCB screw terminal blocks, FFC/FPC flex ribbon sockets, and USB/DC power connectors.',
    featuredProducts: [],
    filters: 'Sub-Category, Pitch, Pin Count, Mount Type',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'switch',
    name: 'Switches (Tactile, Slide, Toggle, Rocker)',
    slug: 'switch',
    metaTitle: 'Switches Distributor India | Tactile, Toggle, Rocker, DIP — Mirai',
    metaDescription: 'Buy tactile switches (3x3 to 12x12mm), slide, DIP, toggle, rocker and limit switches, with the contact rating stated for each part. GST billing.',
    h1: 'Switches – Tactile, Slide, Toggle, DIP, Rocker and Limit',
    h2Tags: 'Switch Specifications, Tactile Push Button Sizes, Slide & DIP Switch Types, Applications',
    primaryKeyword: 'switches distributor India',
    lsiKeywords: '6x6 tactile switch 4.3mm, DIP switch 4 position, slide switch PCB mount India, push button switch',
    description: 'SMD and through-hole tactile push buttons (3x3mm to 12x12mm), slide and DIP switches, panel-mount toggle and rocker switches, and lever, roller and plunger limit switches for user panels and control systems.',
    featuredProducts: [],
    filters: 'Switch Type, Footprint, Actuator Height',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'relay',
    name: 'Relays (Electromechanical & Reed)',
    slug: 'relay',
    metaTitle: 'Power Relays Distributor India | SPDT, DPDT, 3V-48V Coil — Mirai',
    metaDescription: 'Buy SPDT and DPDT relays with 3V to 48V coils and 5A to 20A 250VAC contacts, for PCB or plug-in socket mounting, plus 5V-24V reed relays. GST invoice.',
    h1: 'Relays – Electromechanical & Reed Relays',
    h2Tags: 'Relay Specifications, Coil Voltage Ratings, Contact Form (SPDT/DPDT), Contact Amperage',
    primaryKeyword: 'relays distributor India',
    lsiKeywords: '5V relay SPDT 10A, 12V DPDT relay, PCB relay price Mumbai, 5V reed relay, 20A power relay',
    description: 'SPDT and DPDT electromechanical relays with 3V, 5V, 6V, 9V, 12V, 24V and 48V coils and contacts rated 5A to 20A at 250VAC, for PCB or plug-in socket mounting, plus SPST reed relays with 5V, 12V and 24V coils for switching up to 1A at 200VDC.',
    featuredProducts: [],
    filters: 'Configuration, Coil Voltage, Contact Rating, Mount Type',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  },
  {
    id: 'electromechanical',
    name: 'Electromechanical Components',
    slug: 'electromechanical',
    metaTitle: 'Electromechanical Components Distributor India | Switches & Relays — Mirai',
    metaDescription: 'Stockist of tactile, DIP, slide, toggle, rocker and limit switches and 3V–48V coil relays in India. 185+ SKUs in stock, low MOQ and GST billing.',
    h1: 'Electromechanical Components Catalog',
    h2Tags: 'Switches & Relays, Industrial Power Control, Tactile Feedback, Bulk Supply',
    primaryKeyword: 'electromechanical components distributor India',
    lsiKeywords: 'buy switches and relays online India, tactile button bulk, 5V coil relay stock, PCB switch supplier',
    description: 'Complete catalog of 185+ electromechanical component SKUs including tactile push buttons, DIP, slide, toggle, rocker and limit switches, electromechanical relays and reed relays.',
    featuredProducts: [],
    filters: 'Sub-Category, Spec',
    sortOptions: 'Popularity, Name A-Z',
    priority: 'High',
    navigationLinks: []
  }
];

const categories = [...baseCategories, ...passiveCategories];

// Categories added with the product data sheet: logic ICs next to the other ICs, IC sockets with
// the connectors. Only added when products use them, so an empty category never gets a page.
{
  const used = new Set(stockSheetProducts.map(p => p.category));
  const add = (cat, afterId) => {
    if (!used.has(cat.id) || categories.some(c => c.id === cat.id)) return;
    const i = categories.findIndex(c => c.id === afterId);
    categories.splice(i === -1 ? categories.length : i + 1, 0, cat);
  };
  add({
    id: 'logic-ic',
    name: 'Logic ICs',
    slug: 'logic-ic',
    metaTitle: 'Logic ICs India – 74LS, 74HC, 74F & CD4000 Series | Mirai',
    metaDescription: 'Buy 74LS, 74HC, 74F and CD4000 logic ICs in India: gates, flip-flops, counters, decoders, multiplexers and shift registers, with prices and datasheet facts.',
    h1: 'Logic ICs – 74LS, 74HC, 74F and CD4000 Series',
    description: 'Standard logic ICs in stock: gates, inverters, flip-flops, latches, counters, decoders, multiplexers, shift registers and analog switches from the 74LS, 74HC, 74F and CD4000 families, each with its price and the datasheet its facts come from.',
    priority: 'High',
  }, 'integrated-circuit');
  add({
    id: 'ic-socket',
    name: 'IC Sockets',
    slug: 'ic-socket',
    metaTitle: 'DIP IC Sockets India – 6 to 40 Pin | Mirai Technologies',
    metaDescription: 'DIP IC sockets from 6 to 40 pins for through-hole PCBs, priced per piece. Fit ICs after soldering and swap them without desoldering. GST invoice.',
    h1: 'DIP IC Sockets',
    description: 'Through-hole DIP IC sockets in sizes from 6 to 40 pins, so an IC can be fitted after the board is soldered and replaced without desoldering.',
    priority: 'Medium',
  }, 'connectors');
}

// Fix MOSFET Category ID if present
const MOSFET_CAT = categories.find(c => c.slug === 'mosfet-transistor');
if (MOSFET_CAT) {
  MOSFET_CAT.id = 'mosfet-transistor';
}

// ── 7b. Pre-compute links for "Alternative / Compatible Parts" ───────────────
// Same loose matching the product page used at runtime, done once here so product pages
// do not need the full product list in the browser.
for (const p of products) {
  if (!p.alternatives || typeof p.alternatives !== 'string') continue;
  const matches = [];
  for (const alt of p.alternatives.split(',')) {
    const trimmed = alt.trim();
    if (!trimmed) continue;
    const t = trimmed.toLowerCase();
    // Never link a page to itself (e.g. "2SK1500" on the K1500 page, or a full order code).
    const m = products.find(q => q !== p && (q.partNumber.toLowerCase() === t || q.partNumber.toLowerCase().includes(t) || t.includes(q.partNumber.toLowerCase())));
    if (m) matches.push([trimmed, m.fullSlug]);
  }
  p.altMatches = matches;
}

// ── 8. Write Output file (src/data/products.js) ─────────────────────────────

const output = `// AUTO-GENERATED by scripts/build_products.mjs
// Do not edit manually – run: node scripts/build_products.mjs

export const categories = ${JSON.stringify(categories, null, 2)};

export const products = ${JSON.stringify(products, null, 2)};

export const getProductById = (id) => products.find(p => p.id === id || p.partNumber === id);

export const getProductBySlug = (slug) => {
  const clean = (slug || '').replace(/^\\/product\\//, '').replace(/^\\//, '');
  return products.find(p => p.fullSlug === clean || p.id === clean || p.partNumber === clean);
};

export const getProductsByCategory = (catSlug) => {
  if (catSlug === 'resistor') {
    return products.filter(p => p.category === 'resistor' || p.category === 'smd-resistor' || p.category === 'through-hole-resistor');
  }
  if (catSlug === 'capacitor') {
    return products.filter(p => p.category === 'capacitor' || p.category === 'smd-ceramic-capacitor' || p.category === 'electrolytic-capacitor' || p.category === 'tantalum-capacitor');
  }
  if (catSlug === 'inductor') {
    return products.filter(p => p.category === 'inductor' || p.category === 'smd-power-inductor');
  }
  if (catSlug === 'diode') {
    return products.filter(p => p.category === 'diode' || p.category === 'zener-diode' || p.category === 'rectifier-schottky-diode' || p.category === 'tvs-diode');
  }
  if (catSlug === 'led') {
    return products.filter(p => p.category === 'led' || p.category === 'optoelectronics');
  }
  if (catSlug === 'crystal-oscillator') {
    return products.filter(p => p.category === 'crystal-oscillator' || p.category === 'frequency-control');
  }
  if (catSlug === 'passive-components') {
    return products.filter(p => p.categoryGroup === 'Passive Components' || p.category === 'resistor' || p.category === 'capacitor' || p.category === 'smd-ceramic-capacitor' || p.category === 'smd-resistor' || p.category === 'through-hole-resistor' || p.category === 'smd-power-inductor' || p.category === 'inductor' || p.category === 'electrolytic-capacitor' || p.category === 'tantalum-capacitor');
  }
  if (catSlug === 'connectors' || catSlug === 'connector') {
    return products.filter(p => p.categoryGroup === 'Connectors' || p.category === 'pin-header' || p.category === 'jst-wire-connector' || p.category === 'terminal-block' || p.category === 'ffc-fpc-connector' || p.category === 'usb-power-connector' || p.category === 'connectors');
  }
  if (catSlug === 'electromechanical') {
    return products.filter(p => p.categoryGroup === 'Electromechanical' || p.category === 'switch' || p.category === 'relay');
  }
  return products.filter(p => p.category === catSlug);
};

export const getProductsByPriority = (catSlug) =>
  getProductsByCategory(catSlug).sort((a, b) => {
    const order = { High: 0, Medium: 1, Low: 2 };
    return (order[a.priority] ?? 1) - (order[b.priority] ?? 1);
  });

export const getCategoryById = (id) =>
  categories.find(c => c.id === id || c.slug === id);
`;


fs.writeFileSync(path.join(ROOT, 'src', 'data', 'products.js'), output, 'utf8');

console.log(`✅  Generated src/data/products.js`);

// ── 9. Small category summary for shared UI (navbar dropdown, city pages) ───────
// Keeps the multi-megabyte product list out of the main JS bundle: only pages that need
// full product data import src/data/products.js.
{
  const gen = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'products.js')).href + '?t=' + Date.now());
  const categoryCounts = Object.fromEntries(gen.categories.map(c => [c.id, gen.getProductsByCategory(c.id).length]));
  const summary = `// AUTO-GENERATED by scripts/build_products.mjs – category summary for shared UI.
// Do not import src/data/products.js from components that render on every page.

export const categories = ${JSON.stringify(gen.categories, null, 2)};

export const categoryCounts = ${JSON.stringify(categoryCounts, null, 2)};

export const totalProducts = ${gen.products.length};

export const getCategoryById = (id) => categories.find(c => c.id === id || c.slug === id);
`;
  fs.writeFileSync(path.join(ROOT, 'src', 'data', 'productCategories.js'), summary, 'utf8');

  // Buying guides for selected category pages, read by ProductsPage.jsx and scripts/prerender.mjs.
  const zenerRefForGuides = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'zener-reference.json'), 'utf8'));
  const readContent = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', file), 'utf8'));
  const categoryGuides = {
    ...buildCategoryGuides(gen.products, zenerRefForGuides),
    ...buildPassiveCategoryGuides(gen.products, { tantalum: readContent('tantalum-reference.json'), resistor: readContent('resistor-reference.json') }),
  };
  fs.writeFileSync(path.join(ROOT, 'src', 'data', 'categoryGuides.js'), `// AUTO-GENERATED by scripts/build_products.mjs from scripts/product_guides.mjs and
// scripts/passive_guides.mjs (buildCategoryGuides, buildPassiveCategoryGuides).
// Buying guides shown under the product grid on these category pages.

export const categoryGuides = ${JSON.stringify(categoryGuides, null, 2)};
`, 'utf8');
  console.log(`✅  Generated src/data/categoryGuides.js (${Object.keys(categoryGuides).join(', ')})`);

  // One JSON file per product category, loaded on demand by the product detail page
  const byCatDir = path.join(ROOT, 'src', 'data', 'products-by-category');
  fs.rmSync(byCatDir, { recursive: true, force: true });
  fs.mkdirSync(byCatDir, { recursive: true });
  const groups = new Map();
  for (const p of gen.products) {
    const cat = (p.fullSlug || '').split('/')[0] || p.category;
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat).push(p);
  }
  for (const [cat, list] of groups) fs.writeFileSync(path.join(byCatDir, `${cat}.json`), JSON.stringify(list), 'utf8');
  console.log(`✅  Generated src/data/products-by-category/ (${groups.size} files)`);
  console.log('✅  Generated src/data/productCategories.js');
}
console.log(`    Total Products: ${products.length} (Master: ${masterProducts.length}, Batch 5: ${batch5Products.length}, Capacitors: ${smdCapacitors.length}, THT Resistors: ${thtResistors.length}, SMD Resistors: ${smdResistors.length})`);
console.log(`    Total Categories: ${categories.length}`);
console.log(`    Category Slugs: ${categories.map(c => c.slug).join(', ')}`);
