import { useEffect, useState } from 'react';
import CitySEOPage from './CitySEOPage';
import { getDataFile } from '../utils/dataFiles';

// Loads only this city's data (public/data/city/<slug>.json, written by scripts/build_page_data.mjs)
// instead of all 140 city pages.
export default function CityRoute({ slug }) {
  const [state, setState] = useState({ slug: null, page: null });

  useEffect(() => {
    let alive = true;
    getDataFile(`city/${slug.replace(/^\/+|\/+$/g, '')}`)
      .then((page) => { if (alive) setState({ slug, page }); })
      .catch(() => { if (alive) setState({ slug, page: null }); });
    return () => { alive = false; };
  }, [slug]);

  if (state.slug !== slug) return <div className="min-h-screen" />;
  return state.page ? <CitySEOPage page={state.page} /> : null;
}
