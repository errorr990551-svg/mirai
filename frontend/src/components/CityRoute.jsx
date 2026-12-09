import React from 'react';
import cityPages from '../data/cityPages.json';
import CitySEOPage from './CitySEOPage';

// Lazy-loaded wrapper so the city page data is only downloaded on city pages
const bySlug = new Map(cityPages.map((p) => [p.slug, p]));

export default function CityRoute({ slug }) {
  const page = bySlug.get(slug);
  return page ? <CitySEOPage page={page} /> : null;
}
