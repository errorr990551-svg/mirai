import { fitTitle, fitDescription } from './metaFit';
import { ORG_SCHEMA, LOCAL_BUSINESS_SCHEMA } from '../data/business';
import { productSchemas } from './productSchema';

export function updatePageSEO(title, description, canonical, robots, ogTitle, ogDescription, keywords, author, publisher) {
  const finalTitle = fitTitle(title || 'Mirai Technologies');
  document.title = finalTitle;

  const finalDesc = fitDescription(description || '');

  let metaDesc = document.querySelector('meta[name="description"]');
  if (!metaDesc) {
    metaDesc = document.createElement('meta');
    metaDesc.name = 'description';
    document.head.appendChild(metaDesc);
  }
  metaDesc.content = finalDesc;

  let metaRobots = document.querySelector('meta[name="robots"]');
  if (!metaRobots) {
    metaRobots = document.createElement('meta');
    metaRobots.name = 'robots';
    document.head.appendChild(metaRobots);
  }
  metaRobots.content = robots || 'index, follow';

  let linkCanonical = document.querySelector('link[rel="canonical"]');
  if (!linkCanonical) {
    linkCanonical = document.createElement('link');
    linkCanonical.rel = 'canonical';
    document.head.appendChild(linkCanonical);
  }
  const rawPath = window.location.pathname;
  const cleanPath = (rawPath.length > 1 && rawPath.endsWith('/')) ? rawPath.replace(/\/+$/, '') : rawPath;
  let defaultCanonical = `https://miraitechnologies.net` + (cleanPath === '/' ? '/' : cleanPath);
  if (canonical) {
    let cleanCanonical = canonical.trim();
    if (cleanCanonical !== 'https://miraitechnologies.net/' && cleanCanonical.endsWith('/')) {
      cleanCanonical = cleanCanonical.replace(/\/+$/, '');
    }
    defaultCanonical = cleanCanonical;
  }
  linkCanonical.href = defaultCanonical;

  let metaOgTitle = document.querySelector('meta[property="og:title"]');
  if (!metaOgTitle) {
    metaOgTitle = document.createElement('meta');
    metaOgTitle.setAttribute('property', 'og:title');
    document.head.appendChild(metaOgTitle);
  }
  metaOgTitle.content = ogTitle || title || '';

  let metaOgDesc = document.querySelector('meta[property="og:description"]');
  if (!metaOgDesc) {
    metaOgDesc = document.createElement('meta');
    metaOgDesc.setAttribute('property', 'og:description');
    document.head.appendChild(metaOgDesc);
  }
  metaOgDesc.content = ogDescription || description || '';

  // Meta keywords: set when given (short list), otherwise remove
  let metaKeywords = document.querySelector('meta[name="keywords"]');
  const kw = (Array.isArray(keywords) ? keywords : String(keywords || '').split(','))
    .map(k => String(k).trim()).filter(Boolean).slice(0, 10).join(', ');
  if (kw) {
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content = kw;
  } else if (metaKeywords) {
    metaKeywords.remove();
  }

  // Author
  let metaAuthor = document.querySelector('meta[name="author"]');
  if (!metaAuthor) {
    metaAuthor = document.createElement('meta');
    metaAuthor.name = 'author';
    document.head.appendChild(metaAuthor);
  }
  metaAuthor.content = author || 'Mirai Technologies';

  // Publisher
  let metaPublisher = document.querySelector('meta[name="publisher"]');
  if (!metaPublisher) {
    metaPublisher = document.createElement('meta');
    metaPublisher.name = 'publisher';
    document.head.appendChild(metaPublisher);
  }
  metaPublisher.content = publisher || 'Mirai Technologies';
}

export function updateMeta(title, description, keywords, author, publisher) {
  updatePageSEO(
    title,
    description,
    null,
    'index, follow',
    title,
    description,
    keywords,
    author,
    publisher
  );
}


// Types declared by a JSON-LD block (top-level @type plus any @graph node types)
const schemaTypes = (obj) => {
  const out = new Set();
  const add = (t) => (Array.isArray(t) ? t : [t]).forEach(x => x && out.add(x));
  if (obj && Array.isArray(obj['@graph'])) obj['@graph'].forEach(n => add(n && n['@type']));
  if (obj) add(obj['@type']);
  return out;
};

// alsoDrop: schema types to remove from the prerendered HTML even when this page injects none
// (a category page without FAQs must not keep another page's FAQPage block).
export function updateSchemaScripts(schemas, alsoDrop = []) {
  // Clear any existing dynamic schema script tags
  const existing = document.querySelectorAll('script[data-dynamic-schema]');
  existing.forEach(el => el.remove());

  // Prerendered pages already carry JSON-LD in the HTML. Drop those blocks when this page injects
  // the same types, so the rendered page has one block per type (duplicate FAQPage/Product
  // blocks are reported as errors by Google's rich results checks).
  const incoming = new Set(alsoDrop);
  schemas.forEach(s => schemaTypes(s).forEach(t => incoming.add(t)));
  document.querySelectorAll('script[type="application/ld+json"]:not([data-dynamic-schema])').forEach(el => {
    try {
      const types = schemaTypes(JSON.parse(el.textContent));
      if ([...types].some(t => incoming.has(t))) el.remove();
    } catch { /* leave blocks we cannot parse untouched */ }
  });

  // Inject new schema script tags
  schemas.forEach(schema => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-dynamic-schema', 'true');
    script.text = JSON.stringify(schema);
    document.head.appendChild(script);
  });
}

export function injectOrganizationSchema() {
  updateSchemaScripts([ORG_SCHEMA, LOCAL_BUSINESS_SCHEMA]);
}

export function injectProductSchema(product, categoryName) {
  updateSchemaScripts(productSchemas(product, categoryName));
}

export function injectCategorySchema(category, categoryProducts = [], faqs = []) {
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": category.name,
    "description": category.description,
    "itemListElement": categoryProducts.slice(0, 30).map((p, idx) => ({
      "@type": "ListItem",
      "position": idx + 1,
      "url": `https://miraitechnologies.net/product/${p.fullSlug || p.slug}`
    }))
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://miraitechnologies.net/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Products",
        "item": "https://miraitechnologies.net/products"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": category.name
      }
    ]
  };

  const schemas = [itemListSchema, breadcrumbSchema];
  if (faqs?.length) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqs.map(faq => ({
        "@type": "Question",
        "name": faq.q,
        "acceptedAnswer": { "@type": "Answer", "text": faq.a }
      }))
    });
  }
  updateSchemaScripts(schemas, ['FAQPage']);
}

export function injectApplicationSchema(application) {
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "headline": application.title,
    "description": application.metaDescription,
    "author": {
      "@type": "Organization",
      "name": "Mirai Technologies",
      "url": "https://miraitechnologies.net/"
    },
    "publisher": {
      "@type": "Organization",
      "name": "Mirai Technologies",
      "logo": {
        "@type": "ImageObject",
        "url": "https://miraitechnologies.net/images/mirai-technologies-logo.webp"
      }
    }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://miraitechnologies.net/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Applications",
        "item": "https://miraitechnologies.net/applications"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": application.title
      }
    ]
  };

  updateSchemaScripts([articleSchema, breadcrumbSchema]);
}

export function injectFAQSchema(faqs = []) {
  if (!faqs || faqs.length === 0) return;
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.q || faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.a || faq.answer
      }
    }))
  };
  updateSchemaScripts([faqSchema]);
}
