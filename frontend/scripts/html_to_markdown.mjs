// Turns the page bodies that scripts/prerender.mjs writes into Markdown, for AI agents that ask for
// it (Accept: text/markdown, see public/.htaccess). It handles the tags those bodies use, not HTML in
// general: headings, paragraphs, lists, tables, links, bold, italics and code.

const SITE = 'https://miraitechnologies.net';
const TAG = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
const DROPPED = new Set(['script', 'style', 'button', 'input', 'select', 'textarea', 'label', 'svg', 'iframe', 'hr']);
const VOID = new Set(['br', 'hr', 'img', 'input']);
const BLOCK = new Set(['section', 'div', 'article', 'nav', 'header', 'footer', 'main', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'td', 'th', 'caption', 'hr', 'pre', 'blockquote']);
const ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rarr: '→', larr: '←', copy: '©', bull: '•', middot: '·',
  ndash: '–', mdash: '—', deg: '°', micro: 'µ', times: '×', plusmn: '±', le: '≤', ge: '≥', Omega: 'Ω', ohm: 'Ω', hellip: '…',
  rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”',
};

const decode = (text) => text.replace(/&(?:#(\d+)|#x([0-9a-f]+)|([a-z]+));/gi, (all, dec, hex, name) => {
  if (dec) return String.fromCodePoint(Number(dec));
  if (hex) return String.fromCodePoint(parseInt(hex, 16));
  if (!(name in ENTITIES)) throw new Error(`html_to_markdown: unknown entity ${all}`);
  return ENTITIES[name];
});

// HTML -> a tree of { tag, attrs, children }, with text as plain strings
function parse(html) {
  const root = { tag: 'div', children: [] };
  const open = [root];
  const top = () => open[open.length - 1];
  let from = 0;
  const text = (to) => { if (to > from) top().children.push(decode(html.slice(from, to))); };
  for (const m of html.matchAll(TAG)) {
    text(m.index);
    from = m.index + m[0].length;
    const tag = m[2]?.toLowerCase();
    if (!tag) continue; // comment
    if (m[1]) {
      const at = open.map(n => n.tag).lastIndexOf(tag);
      if (at > 0) open.length = at;
      continue;
    }
    const node = { tag, attrs: m[3], children: [] };
    top().children.push(node);
    if (!VOID.has(tag) && !m[3].endsWith('/')) open.push(node);
  }
  text(html.length);
  return root;
}

const attr = (node, name) => decode(new RegExp(`(?:^|\\s)${name}=(?:"([^"]*)"|'([^']*)')`, 'i').exec(node.attrs || '')?.slice(1).find(v => v !== undefined) || '');
const absolute = (url) => (url.startsWith('/') ? SITE + url : url);
const isBlock = (node) => typeof node !== 'string' && BLOCK.has(node.tag);
// Emphasis marks must touch the words they mark, so spaces move outside them.
const wrap = (mark, text) => text.replace(/^(\s*)([\s\S]*?)(\s*)$/, (all, a, b, c) => (b ? `${a}${mark}${b}${mark}${c}` : all));

function inline(node) {
  if (typeof node === 'string') return node.replace(/\s+/g, ' ');
  if (DROPPED.has(node.tag)) return '';
  const inner = node.children.map(inline).join(isBlock(node) ? ' ' : '');
  switch (node.tag) {
    case 'br': return '\n';
    case 'strong': case 'b': return wrap('**', inner);
    case 'em': case 'i': return wrap('*', inner);
    case 'code': return wrap('`', inner);
    case 'img': return attr(node, 'alt') ? `![${attr(node, 'alt')}](${absolute(attr(node, 'src'))})` : '';
    case 'a': {
      const label = inner.replace(/\s*→\s*$/, '').trim();
      const href = attr(node, 'href');
      return label && href ? `[${label}](${absolute(href)})` : inner;
    }
    default: return inner;
  }
}

const tidy = (text) => text.replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').trim();
const oneLine = (node) => tidy(node.children.map(inline).join(' ')).replace(/\n/g, ' ');

function rowsOf(node, rows = []) {
  for (const child of node.children) {
    if (typeof child === 'string') continue;
    if (child.tag === 'tr') rows.push(child.children.filter(c => c.tag === 'td' || c.tag === 'th'));
    else rowsOf(child, rows);
  }
  return rows;
}

function table(node) {
  const caption = node.children.find(c => c.tag === 'caption');
  const rows = rowsOf(node).filter(r => r.length);
  if (!rows.length) return [];
  const width = Math.max(...rows.map(r => r.length));
  const cells = (row) => Array.from({ length: width }, (_, i) => (row[i] ? oneLine(row[i]).replace(/\|/g, '\\|') : ''));
  const line = (list) => `| ${list.join(' | ')} |`;
  // A table of label/value pairs has no header row; Markdown needs one, so it gets an empty one.
  const hasHead = rows[0].every(c => c.tag === 'th');
  const head = hasHead ? cells(rows[0]) : Array(width).fill('');
  const body = (hasHead ? rows.slice(1) : rows).map(r => line(cells(r)));
  return [caption && oneLine(caption), [line(head), line(Array(width).fill('---')), ...body].join('\n')].filter(Boolean);
}

function list(node) {
  const items = node.children.filter(c => c.tag === 'li');
  return [items.map((item, i) => {
    const mark = node.tag === 'ol' ? `${i + 1}. ` : '- ';
    const nested = item.children.filter(c => c.tag === 'ul' || c.tag === 'ol');
    const own = oneLine({ children: item.children.filter(c => !nested.includes(c)) });
    return [mark + own, ...nested.flatMap(list).map(t => t.replace(/^/gm, ' '.repeat(mark.length)))].join('\n');
  }).join('\n')];
}

function blocks(node) {
  const out = [];
  let run = [];
  const flush = () => {
    const text = tidy(run.map(inline).join(''));
    if (text) out.push(text);
    run = [];
  };
  for (const child of node.children) {
    if (!isBlock(child)) { run.push(child); continue; }
    flush();
    if (DROPPED.has(child.tag)) continue;
    const level = /^h([1-6])$/.exec(child.tag)?.[1];
    if (level) { if (oneLine(child)) out.push(`${'#'.repeat(level)} ${oneLine(child)}`); }
    else if (child.tag === 'table') out.push(...table(child));
    else if (child.tag === 'ul' || child.tag === 'ol') out.push(...list(child));
    else out.push(...blocks(child));
  }
  flush();
  return out;
}

export const htmlToMarkdown = (html) => blocks(parse(html)).join('\n\n');

// Phone numbers and email addresses are shown only after an enquiry (see src/utils/contactDetails.js).
// Older page texts still name them in the static HTML; the Markdown sends readers to the contact page.
const PHONE = String.raw`\+?91[ -]?\d{5}[ -]?\d{5}`;
const EMAIL = String.raw`[\w.+-]+@[\w-]+(?:\.[\w-]+)+`;
export const CONTACT_DETAIL = new RegExp(`${PHONE}|${EMAIL}`);
const FORM = `[contact page](${SITE}/contact)`;
const REWRITES = [
  [new RegExp(`Call us at ${PHONE} or write to ${EMAIL} to get started\\.`, 'g'), `Send us your part list through the ${FORM} to get started.`],
  [new RegExp(`Reach our technical team at ${PHONE} `, 'g'), 'Our technical team is available '],
  [new RegExp(`([Cc]ontact us) at ${PHONE}`, 'g'), '$1'],
  [new RegExp(`(Send [\\w ]*?BOM) to ${EMAIL}(?: or)? (through|for)`, 'g'), (all, start, next) => `${start} ${next === 'for' ? 'through our quote form for' : 'through'}`],
  [new RegExp(`Email it to ${EMAIL}, or send the part list`, 'g'), 'Send the part list'],
  [new RegExp(`Email your BOM to ${EMAIL} or send it`, 'g'), 'Send your BOM'],
  [new RegExp(`email ${EMAIL} or use the contact page`, 'g'), 'use the contact page'],
  // Whole lines and short sentences that only hold contact details
  [new RegExp(`^(?:\\*\\*)?(?:Phone|Email|Contact):.*(?:${PHONE}|${EMAIL}).*\\n?`, 'gm'), ''],
  [new RegExp(` ?(?:Call|Contact us:|Contact:) ${PHONE}(?: or email)?(?: \\| ${EMAIL})?(?:\\.| \\| ${SITE})`, 'g'), ''],
];

export function withoutContactDetails(markdown, page) {
  let out = markdown;
  for (const [pattern, to] of REWRITES) out = out.replace(pattern, to);
  const left = CONTACT_DETAIL.exec(out);
  if (left) {
    throw new Error(`html_to_markdown: ${page} still shows a phone number or email address: "${out.slice(Math.max(0, left.index - 80), left.index + 40)}". Add a rewrite.`);
  }
  return out.replace(/\n{3,}/g, '\n\n').trim();
}
