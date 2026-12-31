// Our business details as JSON-LD. The static pages (scripts/prerender.mjs) and the app
// (utils/seo.js, AboutUs.jsx) use the same objects, so a crawler reads the same address, opening
// hours and contacts whether or not it runs the page's scripts.

const SITE = 'https://miraitechnologies.net/';
const LOGO = `${SITE}images/mirai-technologies-logo.webp`;
const DESCRIPTION = 'Authorized electronic components distributor in Mumbai since 1999. Genuine ICs, MOSFETs, microcontrollers, capacitors, resistors and connectors with CoC, GST invoice and pan-India delivery.';
const EMAIL = 'sales@miraitechnologies.net';
const [SALES_LINE, ...OTHER_LINES] = ['+91-93213-98188', '+91-98201-22744', '+91-91368-10360'];

// The office and trade counter. The registered address (Tardeo) is only a billing address.
const ADDRESS = {
  '@type': 'PostalAddress',
  streetAddress: '401, Aditya Residency, Chunam Lane, Lamington Road',
  addressLocality: 'Mumbai',
  addressRegion: 'Maharashtra',
  postalCode: '400007',
  addressCountry: 'IN',
};
const INDIA = { '@type': 'Country', name: 'India' };
const LISTINGS = ['https://www.indiamart.com/mirai-technologies/'];

export const ORG_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE}#organization`,
  name: 'Mirai Technologies',
  url: SITE,
  logo: LOGO,
  image: `${SITE}images/mirai-technologies-og.png`,
  foundingDate: '1999',
  description: DESCRIPTION,
  telephone: SALES_LINE,
  email: EMAIL,
  address: ADDRESS,
  areaServed: INDIA,
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: SALES_LINE,
      contactType: 'sales',
      email: EMAIL,
      areaServed: 'IN',
      availableLanguage: ['en', 'hi', 'mr'],
    },
    ...OTHER_LINES.map((telephone) => ({ '@type': 'ContactPoint', telephone, contactType: 'sales' })),
  ],
  sameAs: LISTINGS,
};

export const LOCAL_BUSINESS_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${SITE}#localbusiness`,
  name: 'Mirai Technologies',
  url: SITE,
  logo: LOGO,
  image: LOGO,
  foundingDate: '1999',
  description: DESCRIPTION,
  telephone: SALES_LINE,
  email: EMAIL,
  priceRange: '$$',
  currenciesAccepted: 'INR',
  address: ADDRESS,
  hasMap: 'https://www.google.com/maps/search/?api=1&query=Mirai%20Technologies%2C%20Aditya%20Residency%2C%20Chunam%20Lane%2C%20Lamington%20Road%2C%20Mumbai%20400007',
  areaServed: INDIA,
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      // Open all day, every day: Google reads 00:00 to 23:59 as 24 hours
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '00:00',
      closes: '23:59',
    },
  ],
  sameAs: LISTINGS,
};
