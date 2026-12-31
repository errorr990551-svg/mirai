// JSON-LD of a product page. The static page (scripts/prerender.mjs) and the live page (utils/seo.js)
// use the same blocks, so a crawler reads the same facts whether or not it runs the page's scripts.
import { isManyMakers, isOwnListing } from './specRows.js';

const SITE = 'https://miraitechnologies.net';

export function productSchemas(product, categoryName) {
  const url = `${SITE}/product/${product.fullSlug}`;
  const price = Number(product.price) > 0 ? Number(product.price) : 0;
  const inStock = product.stockStatus === 'In Stock';
  // The page's own heading; a resistor or connector keeps its stock code for the sku only.
  const heading = String(product.h1 || product.name || product.partNumber);
  const name = isOwnListing(product) ? heading.replace(` (${product.partNumber})`, '') : heading;

  const schemas = [{
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name,
    // Product photos are served from the site root; a part without a photo has no image.
    ...(product.heroImage?.filename ? { image: [`${SITE}/${product.heroImage.filename}`] } : {}),
    description: product.shortDescription || product.description,
    sku: product.partNumber,
    mpn: product.partNumber,
    // A part sold without one named maker has no brand to report.
    ...(product.brand && !isManyMakers(product) ? { brand: { '@type': 'Brand', name: product.brand } } : {}),
    // The offer says what the page says: "In Stock", with a price only where the page shows one.
    // An on-request part has no offer, because we have not stated that we hold it.
    // No aggregateRating or review: the site has no customer reviews to report.
    ...(inStock || price ? {
      offers: {
        '@type': 'Offer',
        url,
        // The page shows its price before GST.
        ...(price ? {
          priceCurrency: 'INR',
          price,
          priceSpecification: { '@type': 'UnitPriceSpecification', priceCurrency: 'INR', price, valueAddedTaxIncluded: false },
        } : {}),
        itemCondition: 'https://schema.org/NewCondition',
        availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        seller: { '@type': 'Organization', name: 'Mirai Technologies', url: `${SITE}/` },
      },
    } : {}),
  }];

  if (product.faqs?.length) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: product.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.a },
      })),
    });
  }

  // The same four steps as the breadcrumb at the top of the page.
  const crumbs = [
    ['Home', `${SITE}/`],
    ['Products', `${SITE}/products`],
    [categoryName || product.categoryLabel || 'Catalog', `${SITE}/products/${product.category}`],
    [product.partNumber, url],
  ];
  schemas.push({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(([label, item], i) => ({ '@type': 'ListItem', position: i + 1, name: label, item })),
  });
  return schemas;
}
