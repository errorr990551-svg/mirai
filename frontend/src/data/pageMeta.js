// One title and meta description per main page, used by the pre-render (scripts/prerender.mjs)
// and by the app after it loads, so search engines see the same text either way.
import { fitTitle, fitDescription } from '../utils/metaFit.js';

export const PAGE_META = {
  '/about': {
    title: 'About Us | Electronic Components Distributor Since 1999',
    description: 'Mirai Technologies supplies genuine, factory-traceable electronic components from Mumbai since 1999. ISO 9001:2015 certified with pan-India delivery.',
  },
  '/contact': {
    title: 'Contact Mirai Technologies | RFQ & Sourcing',
    description: 'Contact Mirai Technologies Mumbai. Send your BOM for fast RFQ pricing on genuine active and passive electronic components.',
  },
  '/certificate': {
    title: 'Quality Certificates & Compliance | Mirai Tech',
    description: 'ISO 9001:2015 certified and ANSI/ESD S20.20 compliant. How Mirai Technologies inspects, documents and traces the electronic components it supplies.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Mirai Technologies',
    description: 'What miraitechnologies.net collects when you browse or send an enquiry, which companies handle it, and how to have your details corrected or deleted.',
  },
  '/products': {
    title: 'Electronic Components Catalog India | Mirai Tech',
    description: 'Shop genuine electronic components – ICs, MOSFETs, microcontrollers, capacitors, resistors. Supplying industry since 1999. Pan-India delivery & GST invoice.',
  },
  '/blog': {
    title: 'Semiconductor Sourcing & Quality Blog | Mirai Tech',
    description: 'Read expert guides on electronic component sourcing, semiconductor lead times, counterfeit mitigation, and importing in India from the Mirai Technologies team.',
  },
  '/market-area': {
    title: 'Electronics Manufacturing & Distribution Hubs India | Mirai',
    description: 'Explore the major electronics manufacturing clusters we serve across India including Mumbai, Pune, Noida, Bengaluru, Chennai, Hyderabad, and Ahmedabad.',
  },
};

// Category listing pages (/products/<slug>): short descriptions get "Pan-India delivery." added
// once, long ones are cut to fit.
export function categoryMeta(category) {
  const title = fitTitle(category.metaTitle || `${category.name} Distributor India | Mirai Tech`);
  let description = category.metaDescription || `Buy genuine ${category.name} online from Mirai Technologies India. Factory original parts, low MOQ, GST billing and pan-India shipping.`;
  const suffix = ' Pan-India delivery.';
  if (description.length > 160) description = fitDescription(description);
  else if (description.length < 140 && !/pan-india/i.test(description) && description.length + suffix.length <= 160) description += suffix;
  return { title, description };
}

// /ic-part-search, from the part-list manifest (total part numbers and makers).
export const icSearchDescription = (total, makers) => total && makers
  ? `Search ${Number(total).toLocaleString('en-IN')} IC part numbers from ${Number(makers).toLocaleString('en-IN')} manufacturers and request a quote. Mirai Technologies, Mumbai, India.`
  : 'Search IC part numbers and request a quote from Mirai Technologies, Mumbai, India.';
