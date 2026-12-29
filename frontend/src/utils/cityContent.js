// City copy, shared by the page (DetailedCityBlueprint.jsx) and the build (scripts/prerender.mjs), so the
// static HTML and the page the browser renders always say the same thing.
//
// A city entry with `bodyMarkdown` in cityPages.json takes all its copy from there. Supported: #, ##
// and ### headings, paragraphs, pipe tables, **bold** and [links](url), one blank line between blocks.
// The last two sections are "## Frequently Asked Questions" (one ### per question, one paragraph per
// answer, then links to nearby cities) and the closing call to action, shown above the quote form.

const SITE = 'https://miraitechnologies.net';

const tableCells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

function toBlock(chunk) {
  if (chunk.startsWith('### ')) return { type: 'h3', text: chunk.slice(4) };
  if (chunk.startsWith('|')) {
    const [head, , ...rows] = chunk.split('\n').map(tableCells);
    return { type: 'table', head, rows };
  }
  // A paragraph holding nothing but a bold link is a button.
  return { type: /^\*\*\[[^\]]+\]\([^)]+\)\*\*$/.test(chunk) ? 'cta' : 'p', text: chunk };
}

export function parseCityBody(markdown) {
  const [title, ...chunks] = markdown.trim().split(/\n{2,}/);
  const all = [{ blocks: [] }];
  for (const chunk of chunks) {
    if (chunk.startsWith('## ')) all.push({ h2: chunk.slice(3), blocks: [] });
    else all[all.length - 1].blocks.push(toBlock(chunk));
  }
  const intro = all.shift().blocks;
  const closing = all.pop();
  const faqSection = all.pop();
  const faqs = [];
  const related = []; // what follows the last answer
  for (const block of faqSection.blocks) {
    const last = faqs[faqs.length - 1];
    if (block.type === 'h3') faqs.push({ q: block.text, a: '' });
    else if (!last.a) last.a = block.text;
    else related.push(block);
  }
  return { h1: title.replace(/^# /, ''), intro, sections: all, faqHeading: faqSection.h2, faqs, related, closing };
}

// "text **bold** [link](url)" -> [{ text, bold, href }]; links to our own site become paths.
export function inlineParts(text) {
  const parts = [];
  text.split('**').forEach((piece, i) => {
    const bold = i % 2 === 1;
    let from = 0;
    for (const m of piece.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) {
      if (m.index > from) parts.push({ text: piece.slice(from, m.index), bold });
      parts.push({ text: m[1], bold, href: m[2].startsWith(`${SITE}/`) ? m[2].slice(SITE.length) : m[2] });
      from = m.index + m[0].length;
    }
    if (from < piece.length) parts.push({ text: piece.slice(from), bold });
  });
  return parts;
}

// Older city entries store these lists under two names each; read whichever is there.
export const trustParagraphs = (page) => page.whyTrust?.content || page.whyTrust?.points || [];
export const supplyCategories = (page) => {
  const { categories, groups = [] } = page.whatWeSupply || {};
  const [active, passives, diodes, connectors] = groups;
  return categories || { active, passives, diodes, connectors };
};
