// Which distributor page (/mosfet-distributor, /igbt-distributor, ...) covers a product, an IC
// family or a catalog category. Shared by the app (ProductDetailPage, IcFamilyPage, ProductsPage)
// and scripts/prerender.mjs + prerender_ic.mjs, so the prerendered HTML and the rendered page
// carry the same link and the same sentence.

export const DISTRIBUTOR_PAGES = {
  mosfet: { href: '/mosfet-distributor', label: 'power MOSFET distributor' },
  igbt: { href: '/igbt-distributor', label: 'IGBT supplier' },
  transistor: { href: '/transistor-distributor', label: 'transistor distributor' },
  microcontroller: { href: '/microcontroller-distributor', label: 'microcontroller distributor' },
  ic: { href: '/ic-distributor', label: 'IC distributor' },
  optocoupler: { href: '/optocoupler-distributor', label: 'optocoupler distributor' },
  regulator: { href: '/voltage-regulator-distributor', label: 'voltage regulator distributor' },
  diode: { href: '/diode-rectifier-distributor', label: 'diode and rectifier distributor' },
};

const OPTO = /optocoupler|opto-?isolator|photocoupler/i;
const MCU = /microcontroller|\bMCU\b/i;

// Products are matched on the folder of their URL (/product/<folder>/<part>) and, where a folder
// mixes part types, on the part's name.
export function distributorForProduct(product) {
  if (!product) return null;
  const folder = String(product.fullSlug || '').split('/')[0] || product.category;
  const text = `${product.partNumber || ''} ${product.name || ''}`;
  switch (folder) {
    case 'mosfet-transistor':
      // SCRs, triacs and a varistor are filed here too; no distributor page covers them.
      if (/\bIGBT\b/i.test(text)) return DISTRIBUTOR_PAGES.igbt;
      return /MOSFET|CoolMOS/i.test(text) ? DISTRIBUTOR_PAGES.mosfet : null;
    case 'transistor':
      // An NTC thermistor is filed here too.
      return /\btransistor\b/i.test(text) ? DISTRIBUTOR_PAGES.transistor : null;
    case 'microcontroller':
      return DISTRIBUTOR_PAGES.microcontroller;
    case 'integrated-circuit':
      if (OPTO.test(text)) return DISTRIBUTOR_PAGES.optocoupler;
      if (MCU.test(text)) return DISTRIBUTOR_PAGES.microcontroller;
      return DISTRIBUTOR_PAGES.ic;
    case 'logic-ic':
      return DISTRIBUTOR_PAGES.ic;
    case 'voltage-regulator':
      return DISTRIBUTOR_PAGES.regulator;
    case 'diode':
      return DISTRIBUTOR_PAGES.diode;
    default:
      return null;
  }
}

// IC family pages (src/data/icFamilies.js entries).
export function distributorForFamily(family) {
  if (!family) return null;
  if (family.category === 'voltage-regulator' || /shunt (voltage )?(reference|regulator)/i.test(family.subcategory || '')) return DISTRIBUTOR_PAGES.regulator;
  if (family.category === 'microcontroller') return DISTRIBUTOR_PAGES.microcontroller;
  if (OPTO.test(`${family.name || ''} ${family.subcategory || ''}`)) return DISTRIBUTOR_PAGES.optocoupler;
  return DISTRIBUTOR_PAGES.ic;
}

// Catalog category pages (/products/<id>). The integrated-circuit category also holds
// microcontrollers and optocouplers, and the MOSFET category holds IGBTs.
const CATEGORY_PAGES = {
  'integrated-circuit': ['ic', 'optocoupler', 'microcontroller'],
  'logic-ic': ['ic'],
  'mosfet-transistor': ['mosfet', 'igbt'],
  transistor: ['transistor'],
  microcontroller: ['microcontroller'],
  'voltage-regulator': ['regulator'],
  diode: ['diode'],
  'zener-diode': ['diode'],
  'rectifier-schottky-diode': ['diode'],
  'tvs-diode': ['diode'],
};

export function distributorsForCategory(categoryId) {
  return (CATEGORY_PAGES[categoryId] || []).map(k => DISTRIBUTOR_PAGES[k]);
}

// The sentence around the links: "Buying for production? Our <a>, <b> and <c> pages list ..."
export const DISTRIBUTOR_LEAD = 'Buying for production? Our ';
export const distributorTail = (n) => `${n > 1 ? ' pages list' : ' page lists'} the makers and packages we supply in volume, and which makers are authorized lines for us.`;
export const listSeparator = (i, n) => (i === 0 ? '' : i === n - 1 ? ' and ' : ', ');

// Static HTML version for the prerender (labels and hrefs are fixed strings above, so no escaping).
export function distributorNoteHtml(pages) {
  const list = (pages || []).filter(Boolean);
  if (!list.length) return '';
  const links = list.map((p, i) => `${listSeparator(i, list.length)}<a href="${p.href}">${p.label}</a>`).join('');
  return `<p>${DISTRIBUTOR_LEAD}${links}${distributorTail(list.length)}</p>`;
}
