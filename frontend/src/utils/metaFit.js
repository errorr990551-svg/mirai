// Shared by the browser (seo.js) and the build (prerender.mjs, build_products.mjs), so the
// title and description a crawler sees in the static HTML match what the app sets at runtime.

const SEPARATOR = /\s+[|–—]\s+/;

function cutAtWord(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(' ');
  return (space > 0 ? cut.slice(0, space) : cut).trim();
}

// Remove separators or connector words left hanging at the end of a shortened phrase.
function trimDangling(text) {
  let t = text;
  for (let i = 0; i < 3; i++) {
    t = t.replace(/[\s|:;,&–—-]+$/u, '').replace(/\s+(?:and|or|for|with|in|of|the|to|by|from|at|on)$/i, '');
  }
  return t.trim();
}

// Fit a page title into `max` characters. Whole " | "-separated segments are kept from the
// left (the brand suffix goes first); only a single over-long topic is cut at a word.
export function fitTitle(title, max = 60) {
  const t = String(title || '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const segs = t.split(SEPARATOR);
  if (segs.length > 1) {
    const topic = segs.slice(0, -1);
    let kept = topic[0];
    if (kept.length <= max) {
      for (const s of topic.slice(1)) {
        if (`${kept} | ${s}`.length <= max) kept = `${kept} | ${s}`;
        else break;
      }
      return kept;
    }
    return trimDangling(cutAtWord(topic[0], max));
  }
  return trimDangling(cutAtWord(t, max));
}

// Fit a meta description into `max` characters, ending on a full sentence when one ends late
// enough, otherwise at a word boundary followed by an ellipsis.
export function fitDescription(desc, max = 160) {
  const d = String(desc || '').replace(/\s+/g, ' ').trim();
  if (d.length <= max) return d;
  const window = d.slice(0, max + 1);
  const ends = [...window.matchAll(/[.!?](?=\s|$)/g)].map(m => m.index + 1).filter(i => i <= max);
  const lastEnd = ends.length ? ends[ends.length - 1] : -1;
  if (lastEnd >= Math.min(100, max - 40)) return d.slice(0, lastEnd).trim();
  return trimDangling(cutAtWord(d, max - 1)) + '…';
}
