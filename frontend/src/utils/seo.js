function stripTrailingConnective(text) {
  let out = (text || '').trim();
  let prev;
  do {
    prev = out;
    out = out
      .replace(/[\s|,&/–—-]+$/u, '')
      .replace(/\s+(?:in|and|for|of|the|with|to|a|an|or|on|at|by|from)$/i, '')
      .trim();
  } while (out !== prev);
  return out;
}

function truncateToWordBoundary(text, maxLen) {
  if (!text || text.length <= maxLen) return text || '';
  const truncated = text.slice(0, maxLen);
  const lastSpace = truncated.lastIndexOf(' ');
  const base = lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated;
  return stripTrailingConnective(base);
}

export function updatePageSEO(title, description, canonical, robots, ogTitle, ogDescription, keywords, author, publisher) {
  let finalTitle = title || 'Mirai Technologies';
  if (finalTitle.length > 60) finalTitle = truncateToWordBoundary(finalTitle, 60);
  document.title = finalTitle;

  let finalDesc = description || '';
  if (finalDesc.length > 160) finalDesc = truncateToWordBoundary(finalDesc, 157) + '...';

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

  // og:url, og:type, og:site_name, og:image + Twitter card tags.
  const ogImage = 'https://miraitechnologies.net/banner.webp';
  const metaTags = [
    { attr: 'property', key: 'og:url', value: defaultCanonical },
    { attr: 'property', key: 'og:type', value: 'website' },
    { attr: 'property', key: 'og:site_name', value: 'Mirai Technologies' },
    { attr: 'property', key: 'og:image', value: ogImage },
    { attr: 'name', key: 'twitter:card', value: 'summary_large_image' },
    { attr: 'name', key: 'twitter:title', value: ogTitle || finalTitle },
    { attr: 'name', key: 'twitter:description', value: finalDesc },
    { attr: 'name', key: 'twitter:image', value: ogImage },
  ];
  metaTags.forEach(({ attr, key, value }) => {
    let el = document.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', value);
  });

  // Remove keywords tag if it exists
  let metaKeywords = document.querySelector('meta[name="keywords"]');
  if (metaKeywords) {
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


let schemaInitialized = false;

export function updateSchemaScripts(schemas) {
  // On the very first paint of a prerendered page, the static JSON-LD baked in
  // by the prerenderer is already complete and correct. Re-injecting here would
  // duplicate it (two Product/FAQ/Breadcrumb blocks, etc.), so skip once and let
  // the prerendered schema stand. On later client-side navigations we take over.
  if (!schemaInitialized && document.querySelector('script[data-prerender-schema]')) {
    schemaInitialized = true;
    return;
  }
  schemaInitialized = true;

  // Clear any existing schema (both prerendered and previously injected) so the
  // page never carries more than one set of structured data.
  document
    .querySelectorAll('script[data-dynamic-schema], script[data-prerender-schema]')
    .forEach(el => el.remove());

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
  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://miraitechnologies.net/#organization",
    "name": "Mirai Technologies",
    "url": "https://miraitechnologies.net/",
    "logo": "https://miraitechnologies.net/favicon.svg",
    "description": "Independent B2B stockist and distributor of ICs, MOSFETs, IGBTs, transistors, optocouplers & microcontrollers in Mumbai, India. Est. 1999.",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "B-1101, Kinjal Heights Wing B, Wadia Street, Near Tardeo Bus Terminal",
      "addressLocality": "Mumbai",
      "addressRegion": "Maharashtra",
      "postalCode": "400034",
      "addressCountry": "IN"
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+91-93213-98188",
      "contactType": "sales",
      "email": "sales@miraitechnologies.net",
      "areaServed": "IN",
      "availableLanguage": ["en", "hi", "mr"]
    },
    "sameAs": [
      "https://www.indiamart.com/mirai-technologies/"
    ]
  };

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Mirai Technologies - Mumbai Headquarters",
    "image": "https://miraitechnologies.net/banner.webp",
    "logo": "https://miraitechnologies.net/favicon.svg",
    "telephone": "+91-93213-98188",
    "email": "sales@miraitechnologies.net",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "B-1101, Kinjal Heights Wing B, Wadia Street, Near Tardeo Bus Terminal",
      "addressLocality": "Mumbai",
      "addressRegion": "Maharashtra",
      "postalCode": "400034",
      "addressCountry": "IN"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 18.9712,
      "longitude": 72.8152
    },
    "url": "https://miraitechnologies.net/",
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        "opens": "09:30",
        "closes": "18:30"
      }
    ]
  };

  updateSchemaScripts([orgSchema, localBusinessSchema]);
}

export function injectProductSchema(product, categorySlug) {
  const productSchema = {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": product.partNumber ? `${product.partNumber} ${product.name || ''}`.trim() : product.name,
    "description": product.shortDescription || product.description,
    "sku": product.partNumber,
    "mpn": product.partNumber,
    "brand": {
      "@type": "Brand",
      "name": product.brand || "Mirai Stock"
    }
  };

  // Only advertise an image we actually have (images are served from the site
  // root). Pointing at a non-existent /images/default.webp produced invalid
  // structured data on thousands of pages.
  if (product.heroImage?.filename) {
    productSchema.image = [`https://miraitechnologies.net/${product.heroImage.filename}`];
  }

  // Pricing is quote-based (no list price), so we expose availability via an
  // Offer without a fabricated price. A numeric "price": 0 told Google the
  // parts were free.
  productSchema.offers = {
    "@type": "Offer",
    "url": `https://miraitechnologies.net/product/${product.fullSlug || product.slug}`,
    "availability": product.stockStatus === 'Out of Stock'
      ? "https://schema.org/OutOfStock"
      : "https://schema.org/InStock",
    "itemCondition": "https://schema.org/NewCondition",
    "seller": {
      "@type": "Organization",
      "name": "Mirai Technologies",
      "url": "https://miraitechnologies.net"
    }
  };

  const schemas = [productSchema];

  if (product.faqs && product.faqs.length > 0) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": product.faqs.map(faq => ({
        "@type": "Question",
        "name": faq.q,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.a
        }
      }))
    });
  }

  schemas.push({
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
        "name": product.categoryLabel || categorySlug || "Catalog",
        "item": `https://miraitechnologies.net/products/${categorySlug || 'catalog'}`
      },
      {
        "@type": "ListItem",
        "position": 4,
        "name": product.partNumber || product.name
      }
    ]
  });

  updateSchemaScripts(schemas);
}

export function injectCategorySchema(category, categoryProducts = []) {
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

  updateSchemaScripts([itemListSchema, breadcrumbSchema]);
}

export function injectApplicationSchema(application) {
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "headline": application.title,
    "description": application.metaDescription,
    "author": {
      "@type": "Person",
      "name": application.author || "Senior Applications Engineer",
      "jobTitle": "Field Applications Engineer",
      "worksFor": {
        "@type": "Organization",
        "name": "Mirai Technologies"
      }
    },
    "publisher": {
      "@type": "Organization",
      "name": "Mirai Technologies",
      "logo": {
        "@type": "ImageObject",
        "url": "https://miraitechnologies.net/favicon.svg"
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
