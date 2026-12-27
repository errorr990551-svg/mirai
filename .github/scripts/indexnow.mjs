// Tells Bing, Yandex, Seznam and the other IndexNow search engines which pages are new, changed or gone.
// Reads the live sitemap, compares it with the last run (indexnow-state.json) and submits only the difference.
// The first run has nothing to compare with, so it submits every page once.
//
// SITE     https://example.com
// SITEMAP  /sitemap.xml (a sitemap index works too)
// KEY      IndexNow key; the same text must be live at SITE/KEY.txt
// COMPARE  "lastmod" when the sitemap dates are real, "content" when every build stamps today's date on every page
import crypto from 'node:crypto';
import fs from 'node:fs';

const { SITE, SITEMAP, KEY, COMPARE = 'lastmod', ENDPOINT = 'https://api.indexnow.org/indexnow' } = process.env;
const STATE = 'indexnow-state.json';
const host = new URL(SITE).host;

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; IndexNow-submitter)' }, signal: AbortSignal.timeout(30000) });
      if (res.ok) return await res.text();
      if (res.status < 500 && res.status !== 429) return null;
    } catch (err) {
      if (attempt === 3) throw err;
    }
    if (attempt === 3) return null;
    await new Promise((r) => setTimeout(r, attempt * 5000));
  }
}

async function readSitemap(url) {
  const xml = await get(url);
  if (!xml) throw new Error(`Cannot read ${url}`);
  const locs = (block) => block.match(/<loc>\s*(.*?)\s*<\/loc>/)?.[1].replaceAll('&amp;', '&');
  if (xml.includes('<sitemapindex')) {
    const maps = [];
    for (const [block] of xml.matchAll(/<sitemap>[\s\S]*?<\/sitemap>/g)) maps.push(...(await readSitemap(locs(block))));
    return maps;
  }
  return [...xml.matchAll(/<url>[\s\S]*?<\/url>/g)].map(([block]) => [locs(block), block.match(/<lastmod>\s*(.*?)\s*<\/lastmod>/)?.[1] ?? '']);
}

function fingerprint(html) {
  const text = [html.match(/<title>[\s\S]*?<\/title>/i)?.[0], html.match(/<meta[^>]+name="description"[^>]*>/i)?.[0],
    html.replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')].join(' ').replace(/\s+/g, ' ');
  return crypto.createHash('sha1').update(text).digest('hex').slice(0, 16);
}

if ((await get(`${SITE}/${KEY}.txt`))?.trim() !== KEY) throw new Error(`Key file is not live at ${SITE}/${KEY}.txt`);

const before = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {};
const now = {};
// A page can be in two sitemaps (pages and images); keep the entry that has a date.
for (const [url, date] of await readSitemap(SITE + SITEMAP)) if (new URL(url).host === host) now[url] = date || now[url] || '';
const urls = Object.keys(now);
const known = Object.keys(before);
if (urls.length < known.length / 2) throw new Error(`Sitemap shrank from ${known.length} to ${urls.length} pages; nothing submitted`);

if (COMPARE === 'content') {
  const queue = [...urls];
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let url; (url = queue.pop()); ) {
      const html = await get(url);
      if (html) now[url] = fingerprint(html);
      else if (url in before) now[url] = before[url];
      else delete now[url]; // not reachable yet: try again next time
    }
  }));
}

const changed = [...Object.keys(now).filter((u) => now[u] !== before[u]), ...known.filter((u) => !urls.includes(u))];
console.log(`${urls.length} pages in the sitemap, ${changed.length} new, changed or gone`);

for (let i = 0; i < changed.length; i += 10000) {
  const urlList = changed.slice(i, i + 10000);
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
  });
  console.log(`IndexNow answered ${res.status} for ${urlList.length} URLs`);
  if (res.status !== 200 && res.status !== 202) throw new Error(`IndexNow refused: ${res.status} ${(await res.text()).slice(0, 300)}`);
}
fs.writeFileSync(STATE, JSON.stringify(now));
