import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { categories, products, getProductsByCategory } from '../src/data/products.js';
import { blogPosts } from '../src/data/blog.js';
import { applicationsData } from '../src/data/applicationsData.js';
import { icFamilies } from '../src/data/icFamilies.js';
import { categoryGuides } from '../src/data/categoryGuides.js';
import { privacyPolicy } from '../src/data/privacyPolicy.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const BASE_URL = 'https://miraitechnologies.net';
const TODAY = new Date().toISOString().split('T')[0];
const cityPages = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'cityPages.json'), 'utf8'));

// 1. Generate sitemap.xml content
let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

// Helper to add URL to xml
const seenUrls = new Set();
function addUrl(loc, priority = '0.5', changefreq = 'weekly', lastmod = null) {
  let cleanLoc = loc.trim();
  if (!cleanLoc.startsWith('/')) {
    cleanLoc = '/' + cleanLoc;
  }
  if (cleanLoc.length > 1 && cleanLoc.endsWith('/')) {
    cleanLoc = cleanLoc.slice(0, -1);
  }
  const fullUrl = `${BASE_URL}${cleanLoc === '/' ? '/' : cleanLoc}`;
  if (seenUrls.has(fullUrl)) {
    return;
  }
  seenUrls.add(fullUrl);

  xml += `  <url>\n`;
  xml += `    <loc>${fullUrl}</loc>\n`;
  // Only real modification dates; a build date on every URL is ignored by Google. After a deploy,
  // .github/scripts/indexnow.mjs submits the pages whose date changed to Bing.
  if (lastmod) xml += `    <lastmod>${lastmod}</lastmod>\n`;
  xml += `    <changefreq>${changefreq}</changefreq>\n`;
  xml += `    <priority>${priority}</priority>\n`;
  xml += `  </url>\n`;
}

// Add static & pillar pages
addUrl('/', '1.0', 'daily');
addUrl('/about', '0.8', 'monthly');
addUrl('/certificate', '0.8', 'monthly');
addUrl('/contact', '0.8', 'monthly');
addUrl('/privacy-policy', '0.3', 'yearly', privacyPolicy.updated);
addUrl('/products', '0.8', 'daily');
addUrl('/blog', '0.8', 'daily');
addUrl('/applications', '0.8', 'weekly');
addUrl('/authorized-distributor-brands', '0.9', 'weekly');
addUrl('/mosfet-distributor', '0.9', 'weekly');
addUrl('/transistor-distributor', '0.8', 'weekly');
addUrl('/microcontroller-distributor', '0.8', 'weekly');
addUrl('/voltage-regulator-distributor', '0.8', 'weekly');
addUrl('/diode-rectifier-distributor', '0.8', 'weekly');
addUrl('/optocoupler-distributor', '0.8', 'weekly');
addUrl('/igbt-distributor', '0.9', 'weekly');
addUrl('/ic-distributor', '0.9', 'weekly');

// Add application guides
applicationsData.forEach(app => {
  addUrl(`/applications/${app.slug}`, '0.8', 'weekly');
});

// Add category pages (using getProductsByCategory to capture grouped categories)
const activeCategories = categories.filter(cat => getProductsByCategory(cat.slug).length > 0);
activeCategories.forEach(category => {
  addUrl(`/products/${category.slug}`, '0.7', 'weekly', categoryGuides[category.id]?.updated);
});

// Add product pages. On this day every product page got its new title, description, heading,
// specification table and product data (scripts/product_meta.mjs, src/utils/specRows.js).
const PRODUCT_PAGES_UPDATED = '2026-12-31';
products.forEach(product => {
  addUrl(`/product/${product.fullSlug}`, '0.6', 'weekly', [product.updated, PRODUCT_PAGES_UPDATED].filter(Boolean).sort().pop());
});

// Add IC family guides and the IC part search page
icFamilies.forEach(f => {
  addUrl(f.url, '0.8', 'monthly', f.updated || f.lastReviewed);
});
addUrl('/ic-part-search', '0.7', 'monthly');

// Add blog posts
blogPosts.forEach(post => {
  addUrl(`/blog/${post.slug}`, '0.6', 'weekly', post.updatedDate || post.publishDate || null);
});

// Add market area
addUrl('/market-area', '0.7', 'weekly');

// Add city pages
cityPages.forEach(page => {
  addUrl(page.slug, '0.6', 'weekly', page.updated);
});

xml += `</urlset>\n`;

// Write to public/sitemap.xml
const publicSitemapPath = path.join(ROOT, 'public', 'sitemap.xml');
fs.writeFileSync(publicSitemapPath, xml, 'utf8');

// Copy to dist/sitemap.xml if dist directory exists
const distDir = path.join(ROOT, 'dist');
if (fs.existsSync(distDir)) {
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), xml, 'utf8');
}

console.log(`✅ Generated sitemap.xml with ${seenUrls.size} unique URLs.`);

// 2. Generate robots.txt content
const robotsTxt = `User-agent: *
Allow: /
Disallow: /cdn-cgi/

# Host preference (Strictly HTTPS, Non-WWW)
Host: ${BASE_URL}

# XML Sitemap
Sitemap: ${BASE_URL}/sitemap.xml
`;

fs.writeFileSync(path.join(ROOT, 'public', 'robots.txt'), robotsTxt, 'utf8');
if (fs.existsSync(distDir)) {
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');
}

console.log(`✅ Generated robots.txt`);
