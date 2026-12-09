// Builds the static search index for /ic-part-search from content/ic/_parts.tsv.gz
// (one row per part: part number <TAB> manufacturer <TAB> category). Output goes to
// public/parts-data/ (served with X-Robots-Tag: noindex). Each search loads only the shard(s)
// for the typed prefix, so no other page carries this data.
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'content', 'ic', '_parts.tsv.gz');
const OUT = path.join(ROOT, 'public', 'parts-data');
const STATS = path.join(ROOT, 'scripts', 'data', 'ic_parts_stats.json');
const MAX_ROWS = 6000;

if (!fs.existsSync(SRC)) {
  console.log('ℹ️  No content/ic/_parts.tsv.gz — part search index skipped');
  process.exit(0);
}

const norm = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
// "Core" key: the part number without its leading letters (SN74HC595N -> 74HC595N, L7805CV -> 7805CV)
const core = (n) => { const m = n.match(/^[A-Z]+(\d[A-Z0-9]{2,})$/); return m ? m[1] : null; };

const lines = zlib.gunzipSync(fs.readFileSync(SRC)).toString('utf8').split('\n').filter(Boolean);
const makers = [], makerIdx = new Map(), cats = [], catIdx = new Map();
const idx = (list, map, v) => { if (!map.has(v)) { map.set(v, list.length); list.push(v); } return map.get(v); };
const rows = [];
for (const line of lines) {
  const [pn, mfr, cat] = line.split('\t');
  if (!pn || !norm(pn)) continue;
  rows.push([pn, idx(makers, makerIdx, mfr || 'Unknown'), idx(cats, catIdx, cat || 'Other'), norm(pn)]);
}

// Group rows by a prefix key; split any group larger than MAX_ROWS by one more character.
function shard(entries, keyOf) {
  const out = new Map();
  const place = (list, len) => {
    const groups = new Map();
    for (const e of list) {
      const k = keyOf(e).slice(0, len);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(e);
    }
    for (const [k, g] of groups) {
      if (g.length > MAX_ROWS && len < 8 && g.some(e => keyOf(e).length > len)) {
        const short = g.filter(e => keyOf(e).length <= len);
        const long = g.filter(e => keyOf(e).length > len);
        if (short.length) out.set(k + '~', short);  // exact-length keys live in "<key>~"
        place(long, len + 1);
      } else out.set(k, g);
    }
  };
  place(entries, 2);
  return out;
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const write = (name, data) => fs.writeFileSync(path.join(OUT, name), JSON.stringify(data));

const direct = shard(rows, e => e[3]);
const coreRows = rows.map(e => [e[0], e[1], e[2], core(e[3])]).filter(e => e[3]);
const cored = shard(coreRows, e => e[3]);
const manifest = { v: 1, generated: new Date().toISOString().slice(0, 10), total: rows.length, makers, cats, d: [], c: [] };
for (const [k, g] of direct) { write(`d-${k.replace('~', '_')}.json`, g.map(e => [e[0], e[1], e[2]])); manifest.d.push(k); }
for (const [k, g] of cored) { write(`c-${k.replace('~', '_')}.json`, g.map(e => [e[0], e[1], e[2]])); manifest.c.push(k); }
write('index.json', manifest);
// Data files are for the search page only, never for the index
fs.writeFileSync(path.join(OUT, '.htaccess'), '<IfModule mod_headers.c>\n  Header set X-Robots-Tag "noindex"\n  Header set Cache-Control "public, max-age=86400"\n</IfModule>\n');

// Stats for the static /ic-part-search page
const mCount = new Map(), cCount = new Map();
for (const r of rows) { mCount.set(r[1], (mCount.get(r[1]) || 0) + 1); cCount.set(r[2], (cCount.get(r[2]) || 0) + 1); }
const stats = {
  total: rows.length,
  makers: makers.length,
  topMakers: [...mCount].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([i, n]) => ({ name: makers[i], count: n })),
  categories: [...cCount].sort((a, b) => b[1] - a[1]).map(([i, n]) => ({ name: cats[i], count: n })),
};
fs.mkdirSync(path.dirname(STATS), { recursive: true });
fs.writeFileSync(STATS, JSON.stringify(stats, null, 1));
console.log(`✅ Part search index: ${rows.length} parts, ${makers.length} makers, ${manifest.d.length} + ${manifest.c.length} shards`);
