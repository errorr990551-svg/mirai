// Loads the per-page data files written to /data/ by scripts/build_page_data.mjs.
// Each page downloads only its own file instead of a whole catalog or city list.

const cache = new Map();

// Fetches /data/<path>.json once per page view; a failed request is not cached, so it can be retried.
export function getDataFile(path) {
  if (!cache.has(path)) {
    const request = fetch(`/data/${path}.json`).then((res) => {
      if (!res.ok) throw new Error(`${res.status} ${path}`);
      return res.json();
    });
    request.catch(() => cache.delete(path));
    cache.set(path, request);
  }
  return cache.get(path);
}

// Slugs that can name a data file: lower-case words joined by single slashes, nothing else.
export const isDataSlug = (slug) => /^[a-z0-9][a-z0-9._-]*(\/[a-z0-9][a-z0-9._-]*)*$/.test(slug) && !slug.includes('..');
