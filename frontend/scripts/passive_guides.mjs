// Reference sections for the passive component and LED pages (tantalum and ceramic capacitors,
// resistors, inductors, LEDs) and the guides on their category pages.
//
// The catalog lists these parts by value and size, not by make. Codes, colour bands and circuit
// arithmetic are worked out from the page's own values; limits come from the maker datasheets in
// content/*-reference.json, are named as that maker's, and the text asks the buyer for the make
// they need. Same shapes as product_guides.mjs: p.guide = { sections, sources }, category guides
// as read by src/components/CategoryGuide.jsx.

import { num, listJoin, fmtR, E24 } from './product_guides.mjs';

// The day these texts last changed: set it again when you edit this file or the reference files.
// It becomes the pages' lastmod date in the sitemap, which tells Bing to read them again.
const UPDATED = '2026-12-29';

const ZEROS = ['no zeros', 'one zero', 'two zeros', 'three zeros', 'four zeros', 'five zeros', 'six zeros', 'seven zeros', 'eight zeros'];
const grp = (n) => Math.round(n).toLocaleString('en-US');
const sig = (x, n = 2) => num(Number(x.toPrecision(n)));
// "a" becomes "an" before numbers that start with a vowel sound: 8, 82, 820, 8.2, 11, 18 and size 1812.
const withAn = (x) => (typeof x === 'string'
  ? x.replace(/\b([Aa]) (?=(?:1812|8\d{0,2}|11|18)(?:[.,]\d+)*(?!\d))/g, '$1n ')
  : Array.isArray(x) ? x.map(withAn)
    : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, withAn(v)])) : x);
const addTo = (p, sections, sources, faqs, updated = UPDATED) => {
  p.guide = { sections: withAn(sections), sources };
  p.faqs = [...(p.faqs || []), ...withAn(faqs)];
  p.updated = updated;
};
// Wording for a size that none of the checked makers lists: the page stops claiming stock.
const ON_REQUEST = {
  ask: 'We quote this size on request. Other makers\' ranges differ, so if your BOM names a make and part number, send it and we will check it.',
  send: 'Other makers\' ranges differ, so send us the part number if your BOM names one.',
  note: 'Price and availability are quoted on request.',
  stock: 'This size is quoted on request: send the make and part number on your BOM, and price and availability come with the quote, with a GST invoice and pan-India delivery.',
};
// The stock sentence that ends the brief text of these pages.
const SUPPLY_TEXT = /Mirai Technologies (?:stocks|supplies) this [\s\S]*$/;
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// ── Tantalum capacitors ─────────────────────────────────────────────────────────────────────
// content/tantalum-reference.json holds the limits of the Vishay part in the same case with the
// same value, at the page's voltage or, where none is made, the next voltage up. A page whose size
// Vishay does not list has no row: it is quoted on request and names the nearest sizes instead.
const TANT_ID = /^tantalum-case([a-d])-(\d+(?:p\d+)?)uf-(\d+(?:\.\d+)?)v-capacitor$/;
const TANT_VOLTS = [4, 6.3, 10, 16, 25, 35];
const tantSlug = (k, c, v) => `capacitor/tantalum-case${k.toLowerCase()}-${String(c).replace('.', 'p')}uf-${v}v-capacitor`;
// Values of the radial electrolytic pages, in µF.
const ELEC_VALUES = [1, 2.2, 3.3, 4.7, 10, 22, 33, 47, 100, 220, 330, 470, 1000, 2200, 3300, 4700, 10000];
const elecSlug = (c, v) => `capacitor/electrolytic-${String(c).replace('.', 'p')}uf-${v}v-capacitor`;
const tantVolt = (v) => (v === 6.3 ? '6R3' : String(v).padStart(3, '0'));
const tantPart = (r, k) => r.part || (r.series === '293D'
  ? `293D${r.code}X${r.tol === '±20 %' ? 0 : 9}${tantVolt(r.volts)}${k}2TE3`
  : `T55${k}${r.code}M${tantVolt(r.volts)}C`);
const range = (xs, unit) => (xs.length > 1 ? `${num(xs[0])} to ${num(xs[1])} ${unit}` : `${num(xs[0])} ${unit}`);
const mm3 = (c) => `${c.l.toFixed(1)} × ${c.w.toFixed(1)} × ${c.h.toFixed(1)} mm`;
const tantSource = (ref, docNumber) => ref.sources.find(s => s.docNumber === docNumber);
const caseList = (ks) => `${ks.length > 1 ? 'cases' : 'case'} ${listJoin(ks)}`;
// Three-digit value code: two digits and the number of zeros, in picofarads.
const pfCode = (uF) => {
  const s = String(Math.round(uF * 1e6));
  return `${s.slice(0, 2)}${s.length - 2}`;
};
const pfCodeText = (code) => `${code}: ${code.slice(0, 2)} followed by ${ZEROS[Number(code[2])]}, in picofarads`;
// Body of the Vishay part: its own size where the datasheet differs from the EIA case.
const tantBody = (ref, series, k) => {
  const b = ref.bodies[`${series}|${k}`] || ref.cases[k];
  if (b.lMax) return `Up to ${mm3({ ...b, l: b.lMax })}`;
  if (b.hMax) return `${b.l.toFixed(1)} × ${b.w.toFixed(1)} mm, up to ${b.hMax.toFixed(1)} mm high`;
  return mm3(b);
};
const TANT_TYPE = { T55: 'polymer', T59: 'polymer', '595D': 'coated type' };
// One line of a size table: body, ESR and ripple current of the Vishay part.
const tantLine = (ref, r, k, V) => {
  const notes = [TANT_TYPE[r.series], r.volts !== V && `${r.volts} V part`].filter(Boolean);
  return `${tantBody(ref, r.series, k)}; ${range(r.esr, 'Ω')} ESR, ${range(r.ripple, 'A')} ripple${notes.length ? ` (${notes.join(', ')})` : ''}`;
};
// Values Vishay makes in a case for at least v volts, smallest first.
const tantValues = (ref, k, v) => Object.keys(ref.made).map(Number)
  .filter(c => (ref.made[c][k] || []).some(x => x >= v)).sort((a, b) => a - b);
const tantBodyText = (box) => `is EIA size ${box.eia}. The first four digits give the length and width in tenths of a millimetre, and the last two the maximum height, ${num(Number((box.h + box.tol).toFixed(1)))} mm.`;

// Vishay's recommended rating for a supply rail (Typical Performance Characteristics, below 85 °C).
const tantRail = {
  4: 'Its table starts with 6.3 V parts, for rails of 3.3 V or less, so keep a 4 V part to rails of about 2 V.',
  6.3: 'It recommends 6.3 V parts for rails of 3.3 V or less.',
  10: 'It recommends 10 V parts for a 5 V rail.',
  16: 'Its table pairs 10 V parts with a 5 V rail and 20 V parts with a 10 V rail, so a 16 V part suits rails up to about 8 V.',
  25: 'It recommends 25 V parts for a 12 V rail.',
  35: 'It recommends 35 V parts for a 15 V rail.',
};
// The rating and the one below it (Vishay's voltage derating note), for sizes that need a lower voltage.
const tantRailPair = {
  10: '10 V parts for a 5 V rail and 6.3 V parts for 3.3 V or less',
  16: '16 V parts for an 8 V rail and 10 V parts for 5 V',
  25: '25 V parts for a 12 V rail and 16 V parts for 8 V',
  35: '35 V parts for a 15 V rail and 25 V parts for 12 V',
};

// How to read the part number, by Vishay series. 293D and T55 are worded in addTantalumGuides.
const tantSeriesIntro = (r, K) => {
  const x9 = `X9 means ±10 % (X0 is ±20 %), ${tantVolt(r.volts)} is ${r.volts} V, ${K} the case and 2T tin terminals on a 7-inch reel.`;
  return {
    TMCM: `Vishay makes this size in its extended-range TMCM series, as ${r.part}. ${K} is the case, ${r.voltCode} means ${r.volts} V, ${r.code} is the value, ${r.tol === '±20 %' ? 'M ±20 %' : 'K ±10 % (M is ±20 %)'} and TRF a 7-inch reel with lead-free terminals. Its limits at 25 °C:`,
    '298D': `Vishay makes this size in its MicroTan range, as ${r.part}. ${x9} The terminals are under the body. Its limits at 25 °C:`,
    '595D': `Vishay makes this size as a conformal-coated part, ${r.part}. ${x9} The case code is the same as on molded parts, but Vishay gives slightly different pads for it, so check your board layout before you order. Its limits at 25 °C:`,
  }[r.series];
};

// A size Vishay does not list. The page stops claiming stock, says what Vishay makes in this case
// and links to the nearest sizes that have a part.
function tantalumOnRequest(p, { ref, K, C, V, page, slugs }) {
  const box = ref.cases[K];
  const volts = (k, c) => ref.made[c]?.[k] || [];
  const row = (k, c) => TANT_VOLTS.filter(v => v >= V).map(v => ref.rows[`${k}|${c}|${v}`]).find(Boolean);
  const fit = ['A', 'B', 'C', 'D', 'E'].filter(k => volts(k, C).some(v => v >= V));
  const small = C < tantValues(ref, K, 0)[0];
  // The value nearest to C in this case; for a size made in no case, the largest in D and E too.
  const inCase = small ? tantValues(ref, K, V) : tantValues(ref, K, V).reverse();
  const largest = (k) => tantValues(ref, k, V).at(-1);
  const near = fit.length ? [...fit.map(k => [k, C]), [K, inCase[0]]]
    : [[K, inCase[0]], ['D', largest('D')], ['E', largest('E')]].filter(([k], i, a) => a.findIndex(x => x[0] === k) === i);
  const exception = ref.exceptions[`${K}|${C}|${V}`];
  const elec = !small && slugs.has(elecSlug(C, V));
  // Vishay's product table, the one source with no document number.
  const used = new Set([tantSource(ref, undefined)]);
  if (exception) used.add(ref.sources[exception.src]);

  const sections = [{
    heading: 'Check this size before you order',
    paras: [
      exception?.note || (small
        ? `Vishay's product list has no ${C} µF tantalum capacitor in case ${K}. It makes ${C} µF only in ${caseList(fit)}, and case ${K} starts at ${tantValues(ref, K, 0)[0]} µF.`
        : `Vishay's product list has no ${C} µF ${V} V tantalum capacitor in case ${K}. In case ${K} it makes ${C} µF only up to ${Math.max(...volts(K, C))} V, and at ${V} V nothing above ${inCase[0]} µF.`),
      ON_REQUEST.ask,
    ],
  }];

  const paras = [small
    ? `The same value in ${caseList(fit)}, and the smallest value made in case ${K}. Vishay's limits at 25 °C:`
    : fit.length
      ? `The same value and voltage in ${fit.length > 1 ? 'larger cases' : 'a larger case'}, and the largest value made in case ${K} at ${V} V. Vishay's limits at 25 °C:`
      : `Vishay makes no ${C} µF ${V} V part in any case from A to E. The largest values it makes at ${V} V:`];
  const after = [];
  if (!small && tantRailPair[V]) {
    after.push(`Check the rating you need too. Vishay recommends ${tantRailPair[V]}, so if your supply voltage is lower, you have more sizes to choose from.`);
    used.add(tantSource(ref, '40246'));
  }
  if (!fit.length) {
    const half = [C / 2, 47, 33].find(c => page('D', c, V) && c * 2 > C * 0.9 && c * 2 < C * 1.1);
    if (half) after.push(`Capacitors in parallel add up: two ${half} µF ${V} V parts in case D give ${half * 2} µF.`);
  }
  if (elec) after.push(`We also list ${C} µF ${V} V as a radial aluminium electrolytic, for boards with room for a through-hole part.`);
  const links = near.map(([k, c]) => (page(k, c, V) ? [k, c] : k === K ? [K, inCase.find(x => page(K, x, V))] : null))
    .filter(x => x && x[1]).map(([k, c]) => ({ href: page(k, c, V), label: `${c}uF ${V}V tantalum, case ${k}` }));
  sections.push({
    heading: 'Nearest sizes Vishay makes',
    paras,
    rows: near.map(([k, c]) => {
      used.add(ref.sources[row(k, c).src]);
      return [`${c} µF ${V} V, case ${k}`, tantLine(ref, row(k, c), k, V)];
    }),
    note: `Each case has its own pads, so a change of case means a change to the board layout.${near.some(([k]) => k === 'E') ? ' Cases D and E share one footprint, but E is taller.' : ''}${near.some(([k, c]) => row(k, c).series === 'T59') ? ' The case E part here is Vishay\'s T59; its EL version suits the pads of standard molded parts.' : ''}`,
    links: [...links, ...(elec ? [{ href: `/product/${elecSlug(C, V)}`, label: `${C}uF ${V}V radial electrolytic` }] : [])],
  });
  if (after.length) sections.push({ heading: 'Other options', paras: after });

  const code = pfCode(C);
  sections.push({
    heading: `${C} µF ${V} V in case ${K}: size and value code`,
    paras: [`Case ${K} ${tantBodyText(box)}`],
    rows: [
      ['Body (L × W × H)', `${mm3(box)}, ±${box.tol} mm`],
      ['Value code', `${pfCodeText(code)} (${grp(C * 1e6)} pF)`],
    ],
  });

  const others = fit.filter(k => k !== K);
  p.stockStatus = 'On request';
  p.bulkNote = ON_REQUEST.note;
  p.shortDescription = `${C}uF SMD tantalum capacitor in EIA case ${K} (${p.packageSize}), rated ${V}V, quoted on request. ${small
    ? `Vishay makes ${C} µF in ${caseList(fit)} only.`
    : fit.length ? `Vishay makes ${C} µF at ${V} V or more in ${caseList(fit)}.`
      : `At ${V} V Vishay makes up to ${largest('D')} µF in case D and ${largest('E')} µF in case E.`}`;
  p.metaDescription = `Get a quote for a ${C}uF ${V}V SMD tantalum capacitor, EIA case ${K} (${box.eia}), and see the nearest sizes Vishay makes. GST invoice, pan-India delivery.`;
  p.longDescription = p.longDescription.replace(SUPPLY_TEXT, ON_REQUEST.stock);
  addTo(p, sections, ref.sources.filter(s => used.has(s)), [
    { q: `Is a ${C}uF ${V}V tantalum capacitor made in case ${K}?`, a: `${exception?.answer || (small
      ? `Not by Vishay, which makes ${C} µF only in ${caseList(fit)}.`
      : `Not by Vishay, whose largest value in case ${K} at ${V} V is ${inCase[0]} µF.`)} ${ON_REQUEST.send}` },
    { q: `What can I use instead of a ${C}uF ${V}V tantalum capacitor in case ${K}?`, a: others.length
      ? `The same value and voltage in ${caseList(others).replace(' and ', ' or ')}, or ${inCase[0]} µF in case ${K} if the circuit allows it. Each case has its own footprint, so check the pads first.`
      : `At ${V} V the largest values Vishay makes are ${largest('D')} µF in case D and ${largest('E')} µF in case E.${elec ? ` Where there is room for a through-hole part, a radial aluminium electrolytic also comes in ${C} µF ${V} V.` : ''}` },
  ]);
}

export function addTantalumGuides(products, ref) {
  const slugs = new Set(products.map(p => p.fullSlug));
  const [s293, sTr3, sT55, sPerf] = ref.sources;
  const page = (k, c, v) => {
    const slug = tantSlug(k, c, v);
    return ref.rows[`${k}|${c}|${v}`] && slugs.has(slug) ? `/product/${slug}` : null;
  };
  let n = 0;
  for (const p of products) {
    if (p.category !== 'tantalum-capacitor') continue;
    const m = TANT_ID.exec(p.id || '');
    if (!m) continue;
    const K = m[1].toUpperCase();
    const C = Number(m[2].replace('p', '.'));
    const V = Number(m[3]);
    const box = ref.cases[K];
    // Checked against the datasheet: the EIA body, for both kinds of page.
    p.faqs = (p.faqs || []).map(f => (/^What EIA case size/.test(f.q) ? { q: f.q, a: `Case ${K}, EIA ${box.eia}: ${box.l.toFixed(1)} x ${box.w.toFixed(1)} mm and ${box.h.toFixed(1)} mm high.` }
      : /^What voltage rating does it support/.test(f.q) ? { q: f.q, a: `It is rated for ${V}V. That is the limit, so choose a supply voltage below it.` } : f));
    n++;
    const r = ref.rows[`${K}|${C}|${V}`];
    if (!r) {
      tantalumOnRequest(p, { ref, K, C, V, page, slugs });
      continue;
    }
    const poly = r.series === 'T55';
    const coated = r.series === '595D';
    const same = r.volts === V;
    const part = tantPart(r, K);
    const codeText = pfCodeText(r.code);
    const pF = `${grp(C * 1e6)} pF`;
    const v125 = r.v125 ?? ref.category125[r.volts];
    const ownBody = ref.bodies[`${r.series}|${K}`];
    const sections = [];
    // Datasheets quoted on this page, for its Sources line.
    const used = new Set([ref.sources[r.src]]);
    if (r.series === '293D') used.add(sPerf);
    if (r.tr3 || (r.series === '293D' && !same)) used.add(sTr3);
    if (r.lowEsr) used.add(ref.sources[r.lowEsr.src]);
    // The TMCM datasheet has its own voltage table; the 298D and 595D ones point to the derating note.
    if (r.v125 && !r.work) used.add(tantSource(ref, '40246'));
    if (coated) used.add(tantSource(ref, '40074'));

    sections.push({
      heading: `${C} µF ${V} V in case ${K}: size, code and marking`,
      paras: [`Case ${K} ${tantBodyText(box)}`],
      rows: [
        ['Body (L × W × H)', `${mm3(box)}, ±${box.tol} mm`],
        ownBody ? [`Body of Vishay's ${r.series}`, `${tantBody(ref, r.series, K)}${ownBody.tol ? `, ±${ownBody.tol} mm` : ''}`] : null,
        ['Value code', `${codeText} (${pF})`],
        poly ? null : coated ? ['Positive end of the 595D', 'Marked by a small nib of tantalum wire'] : ['Printed on Vishay parts', K === 'A'
          ? `Band at the positive end, the letter ${r.mark?.[0] || ref.voltLetter[r.volts]} for ${r.volts} V and the code ${r.mark?.[1] || r.code}`
          : `Band at the positive end, ${C} for µF and ${r.volts === 6.3 ? '6 for 6.3 V' : `${r.volts} for volts`}`],
      ].filter(Boolean),
    });

    const intro = tantSeriesIntro(r, K) || (poly
      ? `Vishay lists this size as a polymer tantalum, the T55 series: ${part} followed by an ESR code. Its limits at 25 °C:`
      : same
        ? `Vishay's standard part in this size is ${part}. ${r.tol === '±20 %' ? 'X0 means ±20 %' : 'X9 means ±10 % (X0 is ±20 %)'}, ${tantVolt(r.volts)} is ${r.volts} V, ${K} the case and 2TE3 a 7-inch reel with lead-free terminals. Its limits at 25 °C:`
        : `Vishay's 293D and TR3 datasheets list no ${C} µF case ${K} part at ${V} V. The next voltage up is ${r.volts} V, as ${part}. A part with a higher voltage rating in the same case also works on a lower-voltage circuit, with more margin. Its limits at 25 °C:`);
    const lowEsr = r.tr3 ? ['TR3', r.tr3[0] === r.tr3[1] ? [r.tr3[0]] : r.tr3] : r.lowEsr ? [r.lowEsr.series, r.lowEsr.esr] : null;
    sections.push({
      heading: `Maker's limits: Vishay ${part}`,
      paras: [intro],
      rows: [
        ['Rated voltage', poly ? `${r.volts} V up to +105 °C` : `${r.volts} V up to +85 °C, falling to ${v125} V at +125 °C`],
        ['Tolerance', r.tol],
        ['Max. leakage current', `${num(r.dcl)} µA at rated voltage`],
        ['Max. dissipation factor', `${num(r.df)} % at 120 Hz`],
        ['Max. ESR', `${range(r.esr, 'Ω')} at 100 kHz${r.esr.length > 1 ? ', depending on the version' : ''}`],
        ['Max. ripple current', `${range(r.ripple, 'A')} RMS at 100 kHz`],
        lowEsr ? ['Low-ESR version', `Vishay ${lowEsr[0]} series, ${range(lowEsr[1], 'Ω')} in the same case at ${r.volts} V`] : null,
      ].filter(Boolean),
      note: `These are Vishay's limits for its own part. We list this capacitor by value, so tell us the make, tolerance and ESR you need when you ask for a quote.`,
    });

    const up = TANT_VOLTS.filter(v => v > V).map(v => page(K, C, v) && { href: page(K, C, v), label: `${C}uF ${v}V tantalum, case ${K}` }).filter(Boolean).slice(0, 2);
    // Vishay's advice for this rating, as a sentence.
    const advice = r.work ? `For the TMCM series Vishay recommends no more than ${num(r.work)} V on a ${V} V part, below +85 °C.` : tantRail[V];
    sections.push({
      heading: `What supply voltage a ${V} V part suits`,
      paras: poly
        ? [`${V} V is the limit, not the working voltage. Polymer tantalum capacitors need less margin than the standard manganese dioxide type: Vishay recommends no more than ${ref.polymerMax[V]} V on a ${V} V part, up to +105 °C.`,
          `If your make is a standard tantalum, keep to about half its rating instead.`]
        : [`${V} V is the limit, not the working voltage. ${r.work ? '' : 'Vishay advises running solid tantalum capacitors at about half their rating, for reliability and to guard against sudden failure. '}${advice}`,
          `Above +85 °C the limit itself falls, to ${r.v125 ?? ref.category125[V]} V at +125 °C for a ${V} V part.`],
      links: up,
    });

    sections.push({
      heading: coated ? 'Polarity: finding the positive end' : 'Polarity: the band is the positive end',
      paras: [`Tantalum capacitors are polarised. ${coated ? 'On molded parts the' : 'The'} band printed on the case marks the anode, the positive end. ${coated ? 'Vishay\'s coated 595D has a small nib of tantalum wire at that end instead. ' : ''}On aluminium electrolytic capacitors the stripe marks the negative lead, so check which type you are fitting. Reverse voltage damages the capacitor.`],
      links: slugs.has(elecSlug(C, V)) ? [{ href: `/product/${elecSlug(C, V)}`, label: `${C}uF ${V}V radial electrolytic` }] : [],
    });

    const others = ['A', 'B', 'C', 'D'].filter(k => k !== K && page(k, C, V));
    if (others.length) {
      const line = (k) => {
        const q = ref.rows[`${k}|${C}|${V}`];
        used.add(ref.sources[q.src]);
        return tantLine(ref, q, k, V);
      };
      sections.push({
        heading: `${C} µF ${V} V in other case sizes`,
        paras: [`The same value is listed in ${caseList(others)}. A larger case usually has lower ESR and carries more ripple current; a smaller one saves board space. Vishay's limits side by side:`],
        rows: [K, ...others].sort().map(k => [`Case ${k}${k === K ? ' (this page)' : ''}`, line(k)]),
        links: others.map(k => ({ href: page(k, C, V), label: `${C}uF ${V}V tantalum, case ${k}` })),
      });
    }

    p.metaDescription = String(p.metaDescription || '').replace(`EIA case ${K}.`, `EIA case ${K} (${box.eia}), value code ${r.code}.`);
    addTo(p, sections, ref.sources.filter(x => used.has(x)), [
      { q: `What is the code for a ${C}uF tantalum capacitor?`, a: `${codeText}, which is ${pF} or ${C} µF. Makers use it in part numbers, such as Vishay's ${part}${poly ? ' series' : ''}.` },
      { q: `What supply voltage can I use a ${V}V tantalum capacitor on?`, a: poly
        ? `Up to ${ref.polymerMax[V]} V for a polymer type such as Vishay's T55, up to +105 °C. For a standard tantalum capacitor keep to about half the rating.`
        : `${V} V is the absolute limit. ${r.work ? '' : 'Vishay advises using about half the rating. '}${advice}` },
      { q: 'Which end of a tantalum capacitor is positive?', a: coated
        ? 'On molded parts, the end with the printed band. On Vishay\'s coated 595D, the end with the small nib of tantalum wire. An aluminium electrolytic capacitor is the opposite: its stripe marks the negative lead.'
        : 'The end with the printed band. This is the opposite of an aluminium electrolytic capacitor, where the stripe marks the negative lead.' },
    ]);
  }
  return n;
}

// ── Shared for resistors, inductors, ceramics and LEDs ──────────────────────────────────────
// E96 is the 1 % series; the 96 values per decade are 10^(i/96) to three digits.
const E96 = Array.from({ length: 96 }, (_, i) => Math.round(10 ** (i / 96 + 2)) / 100);
// Rounds down, so a limit is never shown above the calculated value.
const down = (x, n = 3) => {
  const e = 10 ** (Math.floor(Math.log10(x) + 1e-9) - (n - 1));
  return Number((Math.floor(x / e + 1e-6) * e).toPrecision(n));
};
const fmtI = (a) => (a >= 1 ? `${num(a)} A` : a >= 1e-3 ? `${num(Number((a * 1e3).toPrecision(3)))} mA` : `${num(Number((a * 1e6).toPrecision(3)))} µA`);
const fmtMw = (w) => (w >= 1 ? `${sig(w, 3)} W` : `${sig(w * 1e3, 3)} mW`);
// Body sizes with at least one decimal: 1.0, 1.25, 3.2.
const dim = (x) => (Number.isInteger(x) ? x.toFixed(1) : num(x));
const ohmText = (r) => (r >= 1e6 ? `${num(r / 1e6)} MΩ` : fmtR(r));
// "9.1 Ohm" | "300K" | "1.1M" -> ohms
const parseOhm = (s) => {
  const m = /^(\d+(?:\.\d+)?)\s*(Ohm|K|M)$/.exec(s || '');
  return m ? Number((Number(m[1]) * { Ohm: 1, K: 1e3, M: 1e6 }[m[2]]).toPrecision(6)) : null;
};
const ohmLabel = (s) => s.replace(' Ohm', ' ohm');
// What a resistor of R ohms can take: the power rating or the voltage limit, whichever comes first.
const resistorLimit = (R, P, vMax) => {
  const vP = Math.sqrt(P * R);
  const v = down(Math.min(vP, vMax));
  return { v, i: down(Math.min(vP, vMax) / R), p: Math.min(vP, vMax) ** 2 / R, byVolts: vMax < vP };
};

// ── SMD chip resistors ──────────────────────────────────────────────────────────────────────
const SMD_SIZES = ['0402', '0603', '0805', '1206', '1210'];
const SMD_R = { '0402': '16w', '0603': '10w', '0805': '8w', '1206': '4w', '1210': '2w' };
const SMD_R_WATT = { '0402': 0.0625, '0603': 0.1, '0805': 0.125, '1206': 0.25, '1210': 0.5 };
// Vishay CRCW value code: four characters, the letter standing in for the decimal point (4K70).
const crcwCode = (ohm) => {
  const [u, l] = ohm >= 1e6 ? [1e6, 'M'] : ohm >= 1e3 ? [1e3, 'K'] : [1, 'R'];
  const v = ohm / u;
  return v >= 100 ? `${v.toFixed(0)}${l}` : (v >= 10 ? v.toFixed(1) : v.toFixed(2)).replace('.', l);
};
const e96Near = (ohm) => {
  const dec = 10 ** Math.floor(Math.log10(ohm) + 1e-9);
  const m = ohm / dec;
  if (E96.some(v => Math.abs(v - m) < 1e-6)) return null;
  const below = [...E96].reverse().find(v => v < m);
  const above = E96.find(v => v > m) || 10;
  return [below, above].map(v => Number((v * dec).toPrecision(3)));
};

export function addChipResistorGuides(products, ref) {
  const slugs = new Set(products.map(p => p.fullSlug));
  let n = 0;
  for (const p of products) {
    if (p.category !== 'smd-resistor') continue;
    const m = /^(\d{4})-1-(.+)-1-\d+w-resistor$/.exec(p.id || '');
    const R = parseOhm(p.specs?.Resistance);
    const box = m && ref.sizes[m[1]];
    if (!box || !R) continue;
    const [, size, val] = m;
    const T = ohmText(R);
    const label = p.specs.Resistance;
    const P = SMD_R_WATT[size];
    const L = resistorLimit(R, P, box.v);
    const code = crcwCode(R);
    const part = `CRCW${size}${code}FK${box.reel}`;
    const near = e96Near(R);
    const midLetter = /^\d+([RKM])\d/.exec(code);
    const slugFor = (s) => `resistor/${s}-1-${val}-1-${SMD_R[s]}-resistor`;
    const sections = [];

    sections.push({
      heading: `${T} 1 % in ${size}: size, series and part number`,
      paras: [`In Vishay's CRCW range this resistor is ${part}: ${size} is the size, ${code} the value${midLetter ? ` (the ${midLetter[1]} marks the decimal point)` : ''}, F ±1 %, K ±100 ppm/K and ${box.reel} a 7-inch reel of ${grp(box.reelQty)}. Other makers use their own codes, so send us the one on your BOM.`],
      rows: [
        ['Range at ±1 %', `${ohmText(Number((R * 0.99).toPrecision(5)))} to ${ohmText(Number((R * 1.01).toPrecision(5)))}`],
        ['Body', `${dim(box.l)} × ${dim(box.w)} mm (${size} inch, ${box.metric} metric)`],
        ['Standard series', near ? `E24. The nearest E96 values are ${ohmText(near[0])} and ${ohmText(near[1])}` : 'E24 and E96'],
      ],
    });

    sections.push({
      heading: `Voltage and current limits at ${T}`,
      paras: [L.byVolts
        ? `At ${T} the ${box.v} V limit of the ${size} size comes first. ${box.v} V drives only ${fmtI(L.i)} through it, which is ${fmtMw(L.p)}, so the ${box.pText} power rating is never reached.`
        : `At ${T} the power rating comes first. ${box.pText} is reached at ${num(L.v)} V, when ${fmtI(L.i)} flows, so the ${box.v} V limit of the ${size} size does not come into play.`],
      rows: [
        ['Highest voltage across it', `${num(L.v)} V`],
        ['Highest current through it', fmtI(L.i)],
        ['Power rating', `${box.pText} up to +70 °C, then less: about 65 % of it at +100 °C and zero at +155 °C (Vishay CRCW)`],
      ],
    });

    const sizes = SMD_SIZES.filter(s => slugs.has(slugFor(s)));
    const tht = `resistor/th-1-4w-${val}-1-metal-film-resistor`;
    if (sizes.length > 1) {
      sections.push({
        heading: `${T} 1 % in other sizes`,
        paras: ['A larger chip takes more voltage and power. The same value in each size:'],
        rows: sizes.map((s) => {
          const x = resistorLimit(R, SMD_R_WATT[s], ref.sizes[s].v);
          return [`${s}${s === size ? ' (this page)' : ''}`, `${ref.sizes[s].pText}; up to ${num(x.v)} V and ${fmtI(x.i)}`];
        }),
        links: [
          ...sizes.filter(s => s !== size).map(s => ({ href: `/product/${slugFor(s)}`, label: `${label} ${s} 1%` })),
          ...(slugs.has(tht) ? [{ href: `/product/${tht}`, label: `${label} 1/4W 1%, through-hole` }] : []),
        ],
      });
    }

    addTo(p, sections, ref.sources, [
      { q: `What is the Vishay part number for a ${ohmLabel(label)} ${size} 1% resistor?`, a: `${part}, on a 7-inch reel of ${grp(box.reelQty)}. We list this resistor by value, so tell us the make you need and we will quote that part.` },
      { q: `What is the maximum voltage for a ${ohmLabel(label)} ${size} resistor?`, a: L.byVolts
        ? `${box.v} V, the limit of the ${size} size. At ${T} that is only ${fmtI(L.i)} and ${fmtMw(L.p)}.`
        : `${num(L.v)} V, because the ${box.pText} power rating is reached there with ${fmtI(L.i)} flowing. The ${box.v} V limit of the ${size} size applies only to higher values.` },
      { q: `Is ${ohmLabel(label)} a standard 1% value?`, a: near
        ? `It is an E24 value, and makers such as Vishay list 1% chip resistors in the E24 series as well as E96. The nearest E96 values are ${ohmText(near[0])} and ${ohmText(near[1])}.`
        : 'Yes. It is in both the E24 and the E96 series.' },
    ]);
    n++;
  }
  return n;
}

// ── Through-hole resistors ──────────────────────────────────────────────────────────────────
const DIGIT_COLOUR = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'];
const MULT_COLOUR = { '-2': ['silver', '× 0.01'], '-1': ['gold', '× 0.1'], 0: ['black', '× 1'], 1: ['brown', '× 10'], 2: ['red', '× 100'], 3: ['orange', '× 1,000'], 4: ['yellow', '× 10,000'], 5: ['green', '× 100,000'] };
// Four bands for 5 % (two digits), five bands for 1 % (three digits).
const colourBands = (ohm, digits) => {
  const e = Math.floor(Math.log10(ohm) + 1e-9) - (digits - 1);
  const d = String(Math.round(ohm / 10 ** e));
  return { digits: [...d].map(x => [DIGIT_COLOUR[x], x]), mult: MULT_COLOUR[e], tol: digits === 3 ? ['brown', '±1 %'] : ['gold', '±5 %'] };
};
const THT_R = {
  '1-4w-5': { slug: (v) => `resistor/th-1-4w-${v}-5-resistor`, p: 0.25, pText: '1/4 W', v: 250, name: '1/4 W carbon film, 5 %', label: '1/4W 5%' },
  '1-2w-5': { slug: (v) => `resistor/th-1-2w-${v}-5-resistor`, p: 0.5, pText: '1/2 W', v: 350, name: '1/2 W carbon film, 5 %', label: '1/2W 5%' },
  '1w-5': { slug: (v) => `resistor/th-1w-${v}-5-carbon-film-resistor`, p: 1, pText: '1 W', v: 500, name: '1 W carbon film, 5 %', label: '1W 5%' },
  '1-4w-1': { slug: (v) => `resistor/th-1-4w-${v}-1-metal-film-resistor`, p: 0.25, pText: '1/4 W', v: 250, name: '1/4 W metal film, 1 %', label: '1/4W 1%' },
};

export function addThroughHoleResistorGuides(products) {
  const slugs = new Set(products.map(p => p.fullSlug));
  let n = 0;
  for (const p of products) {
    if (p.category !== 'through-hole-resistor') continue;
    const m = /^th-(1-4w|1-2w|1w)-(.+?)-([15])(?:-(?:carbon|metal)-film)?-resistor$/.exec(p.id || '');
    const R = parseOhm(p.specs?.Resistance);
    const type = m && THT_R[`${m[1]}-${m[3]}`];
    if (!type || !R) continue;
    const val = m[2];
    const tight = m[3] === '1';
    const T = ohmText(R);
    const label = p.specs.Resistance;
    const b = colourBands(R, tight ? 3 : 2);
    const seq = [...b.digits.map(x => x[0]), b.mult[0], b.tol[0]];
    const L = resistorLimit(R, type.p, type.v);
    const tol = tight ? 0.01 : 0.05;
    const sections = [];

    sections.push({
      heading: `${T} ${b.tol[1]} colour code: ${seq.join(', ')}`,
      paras: [tight
        ? `1 % resistors have five bands: three digits, a multiplier and the tolerance.${seq[0] === 'brown' ? ' Both ends are brown here, so start from the end where the bands sit closer together, and measure it if in doubt.' : ' Read it with the brown tolerance band on the right.'}`
        : '5 % resistors have four bands: two digits, a multiplier and the tolerance. Read it with the last gold band on the right.'],
      rows: [
        ...b.digits.map((x, i) => [`Band ${i + 1}`, `${cap(x[0])} = ${x[1]}`]),
        [`Band ${b.digits.length + 1}, multiplier`, `${cap(b.mult[0])} = ${b.mult[1]}`],
        [`Band ${b.digits.length + 2}, tolerance`, `${cap(b.tol[0])} = ${b.tol[1]}`],
        [`Range at ${b.tol[1]}`, `${ohmText(Number((R * (1 - tol)).toPrecision(5)))} to ${ohmText(Number((R * (1 + tol)).toPrecision(5)))}`],
      ],
    });

    sections.push({
      heading: `How much a ${T} ${type.pText} resistor can take`,
      paras: [L.byVolts
        ? `At ${T} the ${type.v} V limit comes first: it drives ${fmtI(L.i)} through the resistor, which is ${fmtMw(L.p)}, below its ${type.pText} rating.`
        : `At ${T} the power rating comes first: ${type.pText} is reached at ${num(L.v)} V, when ${fmtI(L.i)} flows.`,
      type.p >= 1
        ? 'The axial leads can be bent to lay it flat or to stand it upright (vertical mounting) where board space is short. Near its full rating it runs hot, so leave a gap under it and keep it away from capacitors.'
        : 'The axial leads can be bent to lay it flat on the board or to stand it upright (vertical mounting) where space is short.'],
    });

    const kinds = Object.entries(THT_R).filter(([, t]) => slugs.has(t.slug(val)));
    const chip = `resistor/1206-1-${val}-1-4w-resistor`;
    if (kinds.length > 1) {
      sections.push({
        heading: `${T} in other ratings`,
        rows: kinds.map(([, t]) => {
          const x = resistorLimit(R, t.p, t.v);
          return [`${t.name}${t === type ? ' (this page)' : ''}`, `Up to ${num(x.v)} V and ${fmtI(x.i)}`];
        }),
        note: 'Worked out from the power and voltage ratings on our pages. Some makers rate the same size lower, so tell us if your circuit needs the full voltage.',
        links: [
          ...kinds.filter(([, t]) => t !== type).map(([, t]) => ({ href: `/product/${t.slug(val)}`, label: `${label} ${t.label}` })),
          ...(slugs.has(chip) ? [{ href: `/product/${chip}`, label: `${label} 1206 1%, surface mount` }] : []),
        ],
      });
    }

    addTo(p, sections, [], [
      { q: `What is the colour code of a ${ohmLabel(label)} ${tight ? '1%' : '5%'} resistor?`, a: `${cap(seq.join(', '))}. ${tight ? 'The first three bands' : 'The first two bands'} give ${b.digits.map(x => x[1]).join('')}, ${b.mult[0]} multiplies it by ${b.mult[1].slice(2)}, and ${b.tol[0]} means ${b.tol[1].replace(' ', '')}.` },
      { q: `How much current can a ${ohmLabel(label)} ${p.specs['Power Rating']} resistor carry?`, a: `Up to ${fmtI(L.i)}, at ${num(L.v)} V. ${L.byVolts ? `The ${type.v} V limit sets this, not the power rating.` : `More than that exceeds its ${type.pText} rating.`}` },
      tight
        ? { q: 'Is a 50 ppm/°C version available?', a: 'Tolerance and temperature coefficient are separate ratings. Metal film resistors are made in versions such as 25, 50 and 100 ppm/°C, so give the figure you need with your enquiry and we will quote a part that meets it.' }
        : { q: `Can a 1% resistor replace this 5% one?`, a: `Yes, if its power and voltage ratings are at least as high. A 1% resistor of the same value always falls inside the ±5% range.` },
    ]);
    n++;
  }
  return n;
}

// ── SMD inductors and ceramic capacitors: shared ────────────────────────────────────────────
// The day these pages were checked size by size against the makers' tables (their lastmod date).
const CHECKED = '2026-12-30';
const COUNT = ['', '', 'two', 'three', 'four'];
const orList = (xs) => listJoin(xs).replace(' and ', ' or ');
// How to name the listed values next to a missing one: with a value on one side only, the size ends there.
const aroundName = (below, above, size) => (below && above ? `the nearest values in ${size}` : `the ${above ? 'smallest' : 'largest'} value we list in ${size}`);
// Close enough to be worth suggesting as a replacement.
const closeTo = (v) => (c) => c >= v / 3 && c <= v * 3;
// Common values first: E3, then E6, then the rest of E12.
const rarity = (v) => {
  const m = Math.round(v / 10 ** (Math.floor(Math.log10(v) + 1e-9) - 1));
  return [10, 22, 47].includes(m) ? 0 : [15, 33, 68].includes(m) ? 1 : 3;
};
// The fewest listed parts that add up to the target: any two, else up to `max` equal ones.
const addUp = (values, target, { pair, equal, max }) => {
  const off = (sum) => Math.abs(sum - target) / target;
  const pairs = values.flatMap((a, i) => values.slice(0, i + 1).map(b => [a, b].sort((x, y) => y - x)))
    .filter(q => off(q[0] + q[1]) <= pair)
    .sort((x, y) => rarity(x[0]) + rarity(x[1]) - rarity(y[0]) - rarity(y[1]) || off(x[0] + x[1]) - off(y[0] + y[1]));
  if (pairs.length) return pairs[0];
  for (let n = 2; n <= max; n++) {
    const v = values.filter(c => off(n * c) <= equal).sort((x, y) => off(n * x) - off(n * y))[0];
    if (v) return Array(n).fill(v);
  }
  return null;
};
const sumText = (parts, fmt) => {
  const sum = fmt(Number(parts.reduce((a, b) => a + b, 0).toPrecision(6)));
  return parts.every(v => v === parts[0]) ? `${COUNT[parts.length]} ${fmt(parts[0])} parts give ${sum}` : `${fmt(parts[0])} and ${fmt(parts[1])} give ${sum}`;
};

// ── SMD inductors ───────────────────────────────────────────────────────────────────────────
// content/inductor-reference.json holds the limits of maker parts in the page's size and value. A page
// with no such part stays in stock only where the reference names another maker's part (otherMakers);
// the others are quoted on request and name the nearest sizes instead. The catalog gives one current
// per size, so each page says that the real figure depends on the value and make.
const IND_ID = /^(\d{4})-((\d+(?:p\d+)?)(nh|uh))-power-inductor$/;
const IND_METRIC = { '0402': ['1005', '1.0 × 0.5'], '0603': ['1608', '1.6 × 0.8'], '0805': ['2012', '2.0 × 1.25'], '1206': ['3216', '3.2 × 1.6'], '1210': ['3225', '3.2 × 2.5'], '1812': ['4532', '4.5 × 3.2'] };
const indText = (nH) => (nH >= 1000 ? `${num(nH / 1000)} µH` : `${num(nH)} nH`);
const indCode = (nH) => {
  if (nH < 10) return nH.toFixed(1).replace('.', 'N');
  if (nH < 100) return `${num(nH)}N`;
  if (nH < 1000) return `R${num(nH / 10)}`;
  if (nH < 10000) return (nH / 1000).toFixed(1).replace('.', 'R');
  let u = nH / 1000;
  let e = 0;
  while (u >= 100) { u /= 10; e += 1; }
  return `${num(u)}${e}`;
};
const indCodeText = (nH) => {
  const c = indCode(nH);
  if (nH < 10) return `${c}: N marks the decimal point, in nanohenries`;
  if (nH < 100) return `${c}: ${num(nH)} nanohenries`;
  if (nH < 1000) return `${c}: R marks the decimal point, so 0.${c.slice(1)} µH`;
  if (nH < 10000) return `${c}: R marks the decimal point, in microhenries`;
  return `${c}: ${c.slice(0, 2)} followed by ${ZEROS[Number(c[2])]}, in microhenries`;
};
const fmtHz = (f) => (f >= 1e9 ? `${num(f / 1e9)} GHz` : f >= 1e6 ? `${num(f / 1e6)} MHz` : `${num(f / 1e3)} kHz`);
const fmtX = (x) => (x >= 1000 ? `${sig(x / 1000, 3)} kΩ` : `${sig(x, 3)} Ω`);
const nearestTo = (size) => (a, b) => Math.abs(a - size) - Math.abs(b - size);

// A size that none of the checked series lists. Returns its sections and questions, and changes the
// page's stock status and short texts.
function inductorOnRequest(x, { ref, pages, line, makerOf, srcOf, codeRows, used }) {
  const { p, size, nH, label } = x;
  const T = indText(nH);
  const code = indCode(nH);
  const small = nH < 10;
  // One series per maker: the one that starts lowest or goes up highest in this size.
  const nearest = {};
  for (const [s, v] of Object.entries(ref.series)) {
    if (v.size !== size || !v.max) continue;
    const maker = makerOf(s);
    if (!nearest[maker] || (small ? v.min < nearest[maker].min : v.max > nearest[maker].max)) nearest[maker] = { s, ...v };
  }
  const makers = Object.keys(nearest);
  const checked = `The ${listJoin(makers)} series we checked`;
  const reach = Object.entries(nearest).map(([maker, v]) => {
    used.add(srcOf(v.s));
    const between = nH > v.min && nH < v.max;
    const what = between ? `has ${indText(v.values.filter(n => n < nH).at(-1))} and then ${indText(v.values.find(n => n > nH))}`
      : small ? `starts at ${indText(v.min)}` : `goes up to ${indText(v.max)}`;
    return { between, text: `${maker}'s ${v.s} series ${what}` };
  }).sort((a, b) => b.between - a.between).map(r => r.text).join(', and ');

  const stocked = pages.filter(o => o.stock);
  const inSize = stocked.filter(o => o.size === size).sort((a, b) => a.nH - b.nH);
  const below = inSize.filter(o => o.nH < nH).at(-1);
  const above = inSize.find(o => o.nH > nH);
  const around = [below, above].filter(Boolean);
  const same = stocked.filter(o => o.nH === nH).sort((a, b) => nearestTo(Number(size))(Number(a.size), Number(b.size))).slice(0, 3)
    .sort((a, b) => Number(a.size) - Number(b.size));
  const aroundText = aroundName(below, above, size);
  const sections = [{
    heading: 'Check this size before you order',
    paras: [`${checked} do not list ${T} in ${size}. ${reach}.`, ON_REQUEST.ask],
  }, {
    heading: 'Nearest sizes we list',
    paras: [`${same.length ? `The same value in ${same.length > 1 ? `${small ? 'smaller' : 'larger'} sizes` : `a ${small ? 'smaller' : 'larger'} size`}, and ${aroundText}` : cap(aroundText)}, with the rated current of a maker's part where we have its datasheet:`],
    rows: [...same, ...around].map(o => [`${indText(o.nH)}, ${o.size}`, o.rows.length || o.power.length ? line(o, used) : `${IND_METRIC[o.size][1]} mm; the rated current depends on the make`]),
    note: `Each size has its own pads, so a change of size means a change to the board layout.${small ? '' : ' At the same value a larger part usually carries more current.'}`,
    links: [...same, ...around].map(o => ({ href: o.href, label: `${o.label} ${o.size} inductor` })),
  }];

  const sum = small ? null : addUp(inSize.map(o => o.nH), nH, { pair: 0.075, equal: 0, max: 0 });
  const other = small
    ? 'At a few nanohenries, the pads and tracks around a large chip add inductance of the same order, so 0402 and 0603 parts are the usual choice for values like this.'
    : sum && `Inductors in series add up, if they are far enough apart not to couple: ${sumText(sum, indText)}. Their DC resistances add up too, and each one must carry the full current.`;
  if (other) sections.push({ heading: 'Other options', paras: [other] });
  sections.push({ heading: `${T} in ${size}: code and size`, rows: codeRows });

  p.stockStatus = 'On request';
  p.bulkNote = ON_REQUEST.note;
  // The catalog's current per size says nothing about a part that no maker was found for.
  delete p.specs['Rated Current'];
  p.keySpecsRaw = String(p.keySpecsRaw || '').split('\n').filter(l => !/Rated Current/.test(l)).join('\n');
  p.shortDescription = `${label} SMD ${nH < 1000 ? 'chip inductor' : 'inductor'} in ${size} package (code ${code}), quoted on request. ${checked} do not list this value in ${size}.`;
  p.metaDescription = `Get a quote for a ${label} ${size} SMD inductor (${IND_METRIC[size][0]} metric, code ${code}), and see the nearest sizes we list. GST invoice, pan-India delivery.`;
  p.longDescription = p.longDescription.replace(SUPPLY_TEXT, ON_REQUEST.stock);
  const close = around.map(o => o.nH).filter(closeTo(nH));
  const instead = [same.length && `${T} in ${orList(same.map(o => o.size))}`, close.length && `${orList(close.map(indText))} in ${size} if the circuit allows it`].filter(Boolean).join(', or ');
  const faqs = [
    { q: `Is a ${label} inductor made in ${size}?`, a: `Not in the ${listJoin(makers)} series we checked. ${reach}. ${ON_REQUEST.send}` },
    { q: `What can I use instead of a ${label} ${size} inductor?`, a: `${cap(instead)}. Each size has its own pads, so check the board layout first.` },
  ];
  return { sections, faqs };
}

export function addInductorGuides(products, ref) {
  const srcOf = (s) => ref.sources[ref.series[s].source];
  const makerOf = (s) => srcOf(s).maker;
  const pages = products.filter(p => p.category === 'smd-power-inductor').map((p) => {
    const m = IND_ID.exec(p.id || '');
    if (!m || !IND_METRIC[m[1]]) return null;
    const nH = Number((Number(m[3].replace('p', '.')) * (m[4] === 'uh' ? 1000 : 1)).toPrecision(6));
    const rows = ref.rows[`${m[1]}|${num(nH)}`] || [];
    return { p, size: m[1], nH, rows, power: ref.power[`${m[1]}|${num(nH)}`] || [], stock: rows.length > 0 || Boolean(ref.otherMakers[p.id]), href: `/product/${p.fullSlug}`, label: p.specs.Inductance };
  }).filter(Boolean);
  // One line of a size table: the part with the highest rated current that we have data for.
  const line = (x, used) => {
    const b = [...x.rows.map(r => ({ s: r.s, a: r.ma / 1000, dcr: r.dcr })), ...x.power.map(r => ({ s: r.s, a: r.heat, dcr: r.dcr / 1000 }))].reduce((a, r) => (r.a > a.a ? r : a));
    used.add(srcOf(b.s));
    return `${fmtI(b.a)}, up to ${num(Number(b.dcr.toPrecision(4)))} Ω DC resistance (${makerOf(b.s)} ${b.s})`;
  };

  for (const x of pages) {
    const { p, size, nH, rows, power, label } = x;
    const T = indText(nH);
    const listed = p.specs['Rated Current'];
    const code = indCode(nH);
    const [metric, body] = IND_METRIC[size];
    const rf = nH < 100;
    const mid = nH >= 100 && nH < 1000;
    const maker = rows.length ? makerOf(rows[0].s) : null;
    const used = new Set();
    const codeRows = [
      ['Value code', indCodeText(nH)],
      ['Same value written as', nH >= 1000 ? `${grp(nH)} nH` : `${num(nH / 1000)} µH`],
      ['Body', `${body} mm (${size} inch, ${metric} metric)`],
    ];

    // The brief text gave every value the same DC-DC wording, a wirewound body and a ferrite core;
    // small RF values are none of these by default, and construction depends on the make.
    p.shortDescription = rf || mid
      ? `${label} SMD chip inductor in ${size} package (code ${code}) for RF matching, filters and chokes.`
      : `${label} SMD inductor in ${size} package (code ${code}) for supply filtering and DC-DC converters.`;
    p.longDescription = String(p.longDescription || '')
      .replace(/^This (.+?) SMD power inductor is built in the (.+?) for space-constrained power circuits\. Rated for a maximum current of [^,]+, it is suited to .+?\. Its shielded ferrite core construction .+?\. /, (_, v, pkg) => (rf || mid
        ? `This ${v} SMD inductor is built in the ${pkg}. Inductors of this value work in RF matching networks, filters and chokes. Type (ceramic or ferrite, wirewound or multilayer), tolerance and current rating depend on the make, so name them in your enquiry. `
        : `This ${v} SMD power inductor is built in the ${pkg}. It is suited to supply filtering, DC-DC converters and noise suppression. Type (wirewound or multilayer, shielded or not), saturation current and rated current depend on the make, so name them in your enquiry. `));
    if (rf || mid) {
      p.applications = 'RF matching networks, antenna filters, RF chokes, noise filtering';
      p.metaTitle = String(p.metaTitle || '').replace('SMD Power Inductor', `SMD Chip Inductor (${code})`);
    } else {
      p.metaTitle = String(p.metaTitle || '').replace('SMD Power Inductor', `SMD Power Inductor (${code})`);
    }
    p.metaDescription = String(p.metaDescription || '').replace(/, rated current [^.]+(?:\.\d+)?m?A\./, ` (${metric} metric, code ${code})${rf || mid ? ' for RF matching and filters' : ' for filters and DC-DC converters'}.`);
    const chips = rows.length > 1
      ? `${T} chips are rated ${listJoin(rows.map(r => `${fmtI(r.ma / 1000)} (${r.s})`))}`
      : rows.map(r => `${T} ${r.s} chip is rated ${fmtI(r.ma / 1000)}`)[0];
    const heat = power.map(r => r.heat).sort((a, b) => a - b);
    p.faqs = (p.faqs || []).map(f => (/^What is the rated current/.test(f.q)
      ? { q: f.q, a: x.stock
        ? `We list ${listed} for the ${size} size in general, but the real rating depends on the make and type.${chips ? ` ${maker}'s ${chips}.` : ''}${heat.length ? ` Vishay's shielded power type${heat.length > 1 ? 's' : ''} in this size and value carr${heat.length > 1 ? 'y' : 'ies'} ${[...new Set([heat[0], heat.at(-1)])].map(fmtI).join(' to ')}.` : ''} Tell us the current you need.`
        : 'It depends on the make and type, so it comes with the quote. Tell us the current you need.' }
      : /^What is it typically used for/.test(f.q) && (rf || mid)
        ? { q: f.q, a: 'RF matching, filters, chokes and noise suppression.' }
        : f));
    const codeFaq = { q: `What is the code for a ${label} inductor?`, a: `${indCodeText(nH)}. It appears in makers' part numbers${rows.find(r => r.part) ? `, such as ${maker}'s ${rows.find(r => r.part).part}` : ''}.` };

    if (!x.stock) {
      const { sections, faqs } = inductorOnRequest(x, { ref, pages, line, makerOf, srcOf, codeRows, used });
      addTo(p, sections, ref.sources.filter(s => used.has(s)), [...faqs, codeFaq], CHECKED);
      continue;
    }

    const sections = [];
    // Reactance at frequencies the part can work at: half the best listed self-resonance, and well
    // below it for sizes whose datasheet we have not read.
    const srf = rows.length ? Math.max(...rows.map(r => r.srf)) * 1e6 : nH >= 10000 ? 2e6 : rf && Number(size) > 805 ? 2e8 : Infinity;
    const freqs = (rf ? [1e8, 9e8, 2.4e9] : mid ? [1e6, 1e7, 1e8] : [1e5, 1e6, 1e7]).filter(f => f <= srf / 2);
    sections.push({
      heading: `${T} in ${size}: code, size and reactance`,
      rows: [...codeRows, freqs.length ? ['Reactance (2πfL)', freqs.map(f => `${fmtX(2 * Math.PI * f * nH * 1e-9)} at ${fmtHz(f)}`).join(', ')] : null].filter(Boolean),
    });

    if (rows.length) {
      rows.forEach(r => used.add(srcOf(r.s)));
      const multi = rows.length > 1;
      const each = (f) => rows.map(r => `${f(r)}${multi ? ` (${r.s})` : ''}`).join('; ');
      const name = (r) => `${ref.series[r.s].type} ${r.s} series${r.part ? ` (${r.part})` : ''}`;
      // The current rating with its condition: "1.05 A (IMCH-1812, for at most 10 % less inductance)".
      const current = (r) => {
        const notes = [multi && r.s, ref.series[r.s].currentNote].filter(Boolean).join(', ');
        return `${fmtI(r.ma / 1000)}${!notes ? '' : multi ? ` (${notes})` : `, ${notes}`}`;
      };
      sections.push({
        heading: `Maker's limits: ${maker} ${multi ? rows.map(r => r.s).join(' and ') : rows[0].part || rows[0].s}`,
        paras: [multi
          ? `Two ${maker} types in this size and value are the ${name(rows[0])} and the ${name(rows[1])}. Their limits side by side:`
          : `${maker} makes ${T} in ${size} in its ${name(rows[0])}. Its limits:`],
        rows: [
          ['Tolerance', each(r => r.tol)],
          ['Max. DC resistance', each(r => `${num(r.dcr)} Ω`)],
          ['Rated DC current', rows.map(current).join('; ')],
          [`${ref.series[rows[0].s].srfTyp ? 'Typical' : 'Min.'} self-resonant frequency`, each(r => fmtHz(r.srf * 1e6))],
          rows[0].q ? ['Min. Q', each(r => `${num(r.q)}${r.qAt ? ` at ${fmtHz(r.qAt * 1e6)}` : ''}`)] : null,
        ].filter(Boolean),
        note: `These are ${maker}'s limits for its own parts. The ${listed} shown on this page is a general figure for the ${size} size: the real rating depends on the value, type and make. Tell us the current you need and we will quote a part that carries it.`,
      });
    }

    if (power.length) {
      power.forEach(r => used.add(srcOf(r.s)));
      sections.push({
        heading: `Shielded power types of ${T} in ${size}`,
        paras: ['For DC-DC converters Vishay also makes this value and size as a shielded power inductor:'],
        rows: power.map(r => [`Vishay ${r.s}`, `${fmtI(r.heat)} heating current, ${fmtI(r.sat)} saturation current, max. ${num(r.dcr)} mΩ (${r.part})`]),
        note: `The heating current warms the part by about 40 °C. At the saturation current the inductance has dropped by about ${ref.series[power[0].s].drop} %. Keep the average current of the converter below the first and its peak current below the second.`,
      });
    }

    sections.push(rf ? {
      heading: `Where a ${T} inductor is used`,
      paras: [`${T} is a radio-frequency value: antenna and amplifier matching, RF filters and chokes. Tolerance, Q and self-resonant frequency matter more here than current. Choose a part that resonates well above your working frequency, because above resonance it behaves like a capacitor.`],
    } : mid ? {
      heading: `Where a ${T} inductor is used`,
      paras: [`${T} suits RF chokes, VHF and HF filters and noise filtering on signal and supply lines. Very fast DC-DC converters also use values in this range, but they need a power type with a high enough saturation current${power.length ? ', such as the shielded types above' : ''}. Tell us which of these you need.`],
    } : {
      heading: `Choosing a ${T} ${size} inductor for a power circuit`,
      paras: [`Check two currents. The saturation current is where the inductance starts to collapse, and it must be above the peak current of the converter. The temperature-rise current must be above its average current. At the same size, both fall as the inductance goes up.`,
        power.length
          ? `The shielded types above are made for this job; the other chips in this size suit filters and supply lines with little current. For more current, ask us for ${T} in a larger case.`
          : size === '0402' || size === '0603'
            ? `Parts this small are for filters and low-current converters. For more current use ${T} in a larger size.`
            : `If your supply needs more current than a ${size} part can carry, ask us for a shielded power inductor of ${T} in a larger case.`],
    });

    const others = pages.filter(o => o.nH === nH && o.size !== size && o.rows.length);
    if (others.length) {
      sections.push({
        heading: `${T} in other sizes`,
        paras: ['One part of this value in each size, with its rated current and maximum DC resistance:'],
        rows: [...(rows.length ? [x] : []), ...others].sort((a, b) => a.size.localeCompare(b.size)).map(o => [`${o.size}${o === x ? ' (this page)' : ''}`, line(o, used)]),
        links: others.map(o => ({ href: o.href, label: `${o.label} ${o.size} inductor` })),
      });
    }

    addTo(p, sections, ref.sources.filter(s => used.has(s)), [
      codeFaq,
      { q: `What size is a ${size} inductor in millimetres?`, a: `${body} mm. ${size} is the inch code; the metric code for the same size is ${metric}, which some makers use in their part numbers.` },
    ], CHECKED);
  }
  return pages.length;
}

// ── SMD ceramic capacitors ──────────────────────────────────────────────────────────────────
// content/ceramic-reference.json says which value and voltage combinations the checked Vishay and
// KEMET series list. A size that none of them lists at the page's voltage stays in stock only where
// the reference names another maker's part (otherMakers); the others are quoted on request.
const CER_ID = /^(\d{4})-(\d+(?:p\d+)?)(pf|nf|uf)-(x7r|c0g)-(\d+)v-capacitor$/;
const capText = (pF) => (pF >= 1e6 ? `${num(pF / 1e6)} µF` : pF >= 1000 ? `${num(pF / 1000)} nF` : `${num(pF)} pF`);
const capCode = (pF) => {
  if (pF < 10) return pF.toFixed(1).replace('.', 'R');
  let u = pF;
  let e = 0;
  while (u >= 100) { u = Math.round(u) / 10; e += 1; }
  return `${Math.round(u)}${e}`;
};
const capValue = (code) => (code.includes('R') ? Number(code.replace('R', '.')) : Number(code.slice(0, 2)) * 10 ** Number(code[2]));
const CER_TOL = { BCD: '±0.1, ±0.25 and ±0.5 pF', FGJK: '±1 %, ±2 %, ±5 % and ±10 %', FGJKM: '±1 %, ±2 %, ±5 %, ±10 % and ±20 %', JKM: '±5 %, ±10 % and ±20 %', KM: '±10 % and ±20 %', K: '±10 % only', J: '±5 % only' };
const CER_SERIES = {
  VJ: 'Vishay\'s VJ Commercial series',
  W1BC: 'Vishay\'s Basic Commodity series (W1BC)',
  OMD: 'Vishay\'s Open Mode Design (OMD) series, made for boards that flex,',
  KX7R: 'KEMET\'s commercial X7R series',
  KC0G: 'KEMET\'s commercial C0G series',
};
const KEMET_VOLT = { 16: '4', 25: '3', 50: '5', 100: '1' };
const ratings = (row, series) => [...new Set(series.flatMap(s => row[s] || []))].sort((a, b) => a - b);

// A size that none of the checked series lists at the page's voltage. All of these pages are X7R.
function ceramicOnRequest(x, { ref, pages, partOf, makerOf, srcOf, codeRow, slugs, used }) {
  const { p, size, pF, V, code, row, label } = x;
  const T = capText(pF);
  const box = ref.sizes[size];
  // The series that cover this size, as text: W1BC ends at 1210, and OMD was read for 1812 only.
  const series = ['VJ', size === '1812' ? 'OMD' : 'W1BC', 'KX7R'];
  series.forEach(s => used.add(srcOf(s)));
  const who = `Vishay's VJ Commercial and ${ref.series[series[1]].name} series and KEMET's commercial X7R series`;
  const low = Math.max(0, ...ratings(row, series));
  const lists = low ? `list ${T} X7R in ${size} only up to ${low} V` : `do not list ${T} X7R in ${size}`;
  // What they do list in this size at this voltage, next to the value asked for.
  const values = Object.entries(ref.rows).filter(([k, r]) => k.startsWith(`X7R|${size}|`) && ratings(r, series).includes(V)).map(([k]) => capValue(k.split('|')[2])).sort((a, b) => a - b);
  const lower = values.filter(c => c < pF).at(-1);
  const higher = values.find(c => c > pF);
  const near = higher ? `The nearest values they list in this size at ${V} V are ${capText(lower)} and ${capText(higher)}.` : `The largest value they list in this size at ${V} V is ${capText(lower)}.`;

  const stocked = pages.filter(o => o.stock && o.D === 'X7R');
  const inSize = stocked.filter(o => o.size === size).sort((a, b) => a.pF - b.pF);
  const below = inSize.filter(o => o.pF < pF).at(-1);
  const above = inSize.find(o => o.pF > pF);
  const around = [below, above].filter(Boolean);
  const sameValue = stocked.filter(o => o.pF === pF).sort((a, b) => a.size.localeCompare(b.size));
  // 1812 is the largest size listed, so there the same value exists only in smaller parts at 50 V.
  const larger = sameValue.filter(o => o.V >= V).slice(0, 2);
  const lessVolts = larger.length ? [] : sameValue.slice(-1);
  const same = [...larger, ...lessVolts];
  const aroundText = aroundName(below, above, size);
  const line = (o) => {
    const a = partOf(o);
    const b = ref.sizes[o.size];
    if (a) used.add(srcOf(a.s));
    return `${dim(b.l)} × ${dim(b.w)} mm${a ? `, up to ${num(a.h)} mm high (${makerOf(a.s)} ${a.part})` : ''}`;
  };
  const sections = [{
    heading: 'Check this size before you order',
    paras: [`${who} ${lists}. ${near}`, ON_REQUEST.ask],
  }, {
    heading: 'Nearest sizes we list',
    paras: [`${larger.length ? `The same value in ${larger.length > 1 ? 'larger sizes' : 'a larger size'}, and ${aroundText}` : lessVolts.length ? `The same value for up to ${lessVolts[0].V} V in ${lessVolts[0].size}, and ${aroundText}` : cap(aroundText)}:`],
    rows: [...same, ...around].map(o => [`${capText(o.pF)} ${o.V} V, ${o.size}`, line(o)]),
    note: same.length ? `Each size has its own pads, so a change of size means a change to the board layout.${larger.length ? ' Under the same DC voltage a larger X7R part usually keeps more of its capacitance.' : ''}` : undefined,
    links: [...same, ...around].map(o => ({ href: o.href, label: `${o.label} X7R ${o.V}V, ${o.size}` })),
  }];

  const options = [];
  if (above) options.push(`For decoupling and supply filtering the exact value rarely matters, so ${capText(above.pF)} in ${size} is the simple choice.`);
  const sum = addUp(inSize.map(o => o.pF), pF, { pair: 0.05, equal: 0.15, max: 4 });
  if (sum) options.push(`Capacitors in parallel add up: ${sumText(sum, capText)}.`);
  const x5r = Math.max(0, ...(ref.rows[`X5R|${size}|${code}`]?.W1BC || []));
  if (x5r) {
    used.add(srcOf('W1BC'));
    options.push(`X5R parts hold more capacitance in the same size, but are rated up to +85 °C only. Vishay's W1BC series lists ${T} X5R in ${size} up to ${num(x5r)} V.`);
  }
  // With no larger value in this size, a radial electrolytic is the usual way to more capacitance.
  const uF = pF / 1e6;
  const elec = above ? null : ELEC_VALUES.find(c => c >= uF && slugs.has(elecSlug(c, V)));
  if (elec) options.push(`${elec === uF ? `We also list ${T} ${V} V as a radial aluminium electrolytic` : `As a radial aluminium electrolytic, the next value up that we list is ${elec} µF ${V} V`}, for boards with room for a through-hole part. It is polarised and has a higher ESR than a ceramic, so keep a small ceramic capacitor next to it.`);
  if (options.length) {
    sections.push({ heading: 'Other options', paras: options, links: elec ? [{ href: `/product/${elecSlug(elec, V)}`, label: `${elec}uF ${V}V radial electrolytic` }] : [] });
  }
  sections.push({
    heading: `${T} ${V} V X7R in ${size}: value code and body`,
    rows: [codeRow, ['Body', `${dim(box.l)} × ${dim(box.w)} mm (${size} inch, ${box.metric} metric)`]],
  });

  p.stockStatus = 'On request';
  p.bulkNote = ON_REQUEST.note;
  p.shortDescription = `${label} X7R multilayer ceramic capacitor (MLCC) in ${size} package, rated ${V}V, quoted on request. The Vishay and KEMET series we checked ${low ? `list this value in ${size} only up to ${low} V` : `do not list this value in ${size}`}.`;
  p.metaDescription = `Get a quote for a ${label} ${V}V X7R ceramic capacitor in ${size} (${box.metric} metric, code ${code}), and see the nearest sizes we list. GST invoice, pan-India delivery.`;
  p.longDescription = p.longDescription.replace(SUPPLY_TEXT, ON_REQUEST.stock);
  const close = around.map(o => o.pF).filter(closeTo(pF));
  const instead = [
    larger.length ? `${T} in ${orList(larger.map(o => o.size))}` : lessVolts.length ? `${T} in ${lessVolts[0].size} if ${lessVolts[0].V} V is enough` : null,
    close.length ? `${orList(close.map(capText))} in ${size} if the circuit allows it` : null,
    elec ? `a radial aluminium electrolytic of ${elec} µF ${V} V if the board has room for a through-hole part` : null,
  ].filter(Boolean).join(', or ');
  const faqs = [
    { q: `Is a ${label} ${V}V X7R capacitor made in ${size}?`, a: `Not in the maker series we checked: ${who} ${lists}. ${ON_REQUEST.send}` },
    { q: `What can I use instead of a ${label} ${V}V X7R capacitor in ${size}?`, a: `${cap(instead)}.${same.length ? ' Each size has its own pads, so check the board layout first.' : ''}` },
  ];
  return { sections, faqs };
}

export function addCeramicGuides(products, ref) {
  const slugs = new Set(products.map(p => p.fullSlug));
  const makerOf = (s) => ref.series[s].maker;
  const srcOf = (s) => ref.sources[ref.series[s].source];
  const pages = products.filter(p => p.category === 'smd-ceramic-capacitor').map((p) => {
    const m = CER_ID.exec(p.id || '');
    if (!m) return null;
    const [, size, digits, unit, diel, volts] = m;
    const pF = Number((Number(digits.replace('p', '.')) * { pf: 1, nf: 1e3, uf: 1e6 }[unit]).toPrecision(6));
    const D = diel.toUpperCase();
    const V = Number(volts);
    const row = ref.rows[`${D}|${size}|${capCode(pF)}`] || {};
    const made = Object.values(row).some(l => l.some(v => v >= V));
    return { p, size, pF, D, V, code: capCode(pF), row, made, stock: made || Boolean(ref.otherMakers[p.id]), href: `/product/${p.fullSlug}`, label: p.specs.Capacitance, c0g: `capacitor/${size}-${digits}${unit}-c0g-${volts}v-capacitor` };
  }).filter(Boolean);
  // The maker part shown for a page: the one the reference names, or VJ Commercial at the page's
  // voltage (at the next voltage up where no series lists the exact one).
  const partOf = (x) => {
    if (!x.made) return null;
    const own = ref.parts[`${x.D}|${x.size}|${x.code}|${x.V}`];
    if (own) return own;
    const x7r = x.D === 'X7R';
    const v = x.row.VJ.find(n => n >= x.V);
    return {
      s: 'VJ', v, h: ref.sizes[x.size].t, tol: x7r ? 'JKM' : x.pF >= 10 ? 'FGJK' : 'BCD', df: x7r ? (v > 25 ? 2.5 : 3.5) : 0.1,
      part: `VJ${x.size}${x7r ? 'Y' : 'A'}${x.code}${x7r ? 'K' : x.pF >= 10 ? 'J' : 'C'}X${ref.voltCode[v]}`,
    };
  };
  // What the order code says.
  const readPart = (x, a) => {
    const tol = x.D === 'X7R' ? 'K ±10 %' : x.pF >= 10 ? 'J ±5 %' : 'C ±0.25 pF';
    if (makerOf(a.s) === 'KEMET') return `${x.size} is the size, ${x.code} the value, ${tol}, ${KEMET_VOLT[a.v]} ${a.v} V, ${x.D === 'X7R' ? 'R' : 'G'} the ${x.D} dielectric and TU a 7-inch reel.`;
    const start = `${x.size} is the size, ${x.D === 'X7R' ? 'Y' : 'A'} the ${x.D} dielectric, ${x.code} the value, ${tol}, X tin-plated ends`;
    if (a.s === 'VJ') return `${start} and ${ref.voltCode[a.v]} ${a.v} V. Marking and reel codes follow.`;
    if (a.s === 'W1BC') return `${start}, ${ref.voltCode[a.v]} ${a.v} V, ${a.part.at(-5)} a 7-inch reel and W1BC the series.`;
    return `${start}, ${ref.voltCode[a.v]} ${a.v} V, A an unmarked part, T a 7-inch reel and 4X the series.`;
  };
  // The highest rating listed for a value in one size, and by whom.
  const top = (row) => {
    const v = Math.max(...Object.values(row).flat());
    return { v, who: listJoin([...new Set(Object.keys(row).filter(s => row[s].includes(v)).map(makerOf))]) };
  };

  for (const x of pages) {
    const { p, size, pF, D, V, code, row, label } = x;
    const x7r = D === 'X7R';
    const box = ref.sizes[size];
    const T = capText(pF);
    const used = new Set();
    const codeText = pF < 10 ? `${code}: R marks the decimal point, in picofarads` : `${code}: ${code.slice(0, 2)} followed by ${ZEROS[Number(code[2])]}, in picofarads`;
    const codeRow = ['Value code', `${codeText}${pF >= 1000 ? ` (${grp(pF)} pF)` : ''}`];
    const part = partOf(x);
    const codeFaq = { q: `What is the code for a ${label} ceramic capacitor?`, a: `${codeText}${pF >= 1000 ? `, which is ${grp(pF)} pF or ${num(pF / 1e6)} µF` : ''}. It appears in makers' part numbers${part ? `, such as ${makerOf(part.s)}'s ${part.part}` : ''}.` };

    if (!x.stock) {
      const { sections, faqs } = ceramicOnRequest(x, { ref, pages, partOf, makerOf, srcOf, codeRow, slugs, used });
      addTo(p, sections, ref.sources.filter(s => used.has(s)), [...faqs, codeFaq], CHECKED);
      continue;
    }

    const sections = [];
    if (part) {
      const own = Object.keys(row).filter(s => makerOf(s) === makerOf(part.s));
      own.forEach(s => used.add(srcOf(s)));
      sections.push({
        heading: `${T} ${V} V ${D} in ${size}: code, size and part number`,
        paras: [part.v === V
          ? `In ${CER_SERIES[part.s]} this capacitor is ${part.part}: ${readPart(x, part)} Other makers use their own codes, so send us the one on your BOM.`
          : `${CER_SERIES[part.s]} lists this value from ${part.v} V, as ${part.part}: ${readPart(x, part)} A ${part.v} V part can be used on a ${V} V circuit.`],
        rows: [
          codeRow,
          ['Body', `${dim(box.l)} × ${dim(box.w)} mm (${size} inch, ${box.metric} metric), up to ${num(part.h)} mm high ${part.s === 'VJ' ? 'in this series' : 'on this part'}`],
          ['Tolerances offered', CER_TOL[part.tol]],
          ['Voltage ratings listed', `${listJoin(ratings(row, own).map(num))} V (${listJoin(own.map(s => ref.series[s].name))} series)`],
          part.df ? ['Max. dissipation factor', `${num(part.df)} %`] : pF < 30 ? ['Min. Q', num(400 + 20 * pF)] : ['Max. dissipation factor', '0.1 %'],
        ],
      });
    } else {
      sections.push({
        heading: `${T} ${V} V ${D} in ${size}: code and size`,
        rows: [codeRow, ['Body', `${dim(box.l)} × ${dim(box.w)} mm (${size} inch, ${box.metric} metric)`]],
      });
    }

    if (x7r) {
      const lo = pF * 0.9 * 0.85;
      const hi = pF * 1.1 * 1.15;
      const ageing = part && makerOf(part.s) === 'Vishay'
        ? 'It also loses up to 1 % per tenfold increase in age, and its capacitance falls when DC voltage is applied.'
        : 'It also loses a little capacitance as it ages, and more when DC voltage is applied.';
      sections.push({
        heading: 'What X7R does to the value',
        paras: [`X7R may change by up to ±15 % between −55 and +125 °C. Added to a ±10 % tolerance, a ${T} part can measure anywhere from ${capText(Number(lo.toPrecision(3)))} to ${capText(Number(hi.toPrecision(3)))}. ${ageing} That is fine for decoupling and filtering. For timing and tuned circuits use a C0G type instead.`],
        links: slugs.has(x.c0g) ? [{ href: `/product/${x.c0g}`, label: `${label} C0G ${size}` }] : [],
      });
    } else {
      sections.push({
        heading: 'Why C0G for this value',
        paras: [`C0G (also called NP0) changes by no more than 30 ppm per °C between −55 and +125 °C, so over a 100 °C swing a ${T} part moves by at most ${num(Number((pF * 0.003).toPrecision(2)))} pF. It does not age. That makes it the right choice for oscillators, timing, filters and RF circuits, where X7R would drift.`],
      });
    }

    const others = pages.filter(o => o !== x && o.D === D && o.pF === pF && o.made);
    if (others.length) {
      const all = [...(part ? [x] : []), ...others].sort((a, b) => a.size.localeCompare(b.size));
      all.forEach(o => Object.keys(o.row).forEach(s => used.add(srcOf(s))));
      sections.push({
        heading: `${T} ${D} in other sizes`,
        paras: [`A larger case is made for higher voltages and is easier to solder by hand. The highest rating of ${T} ${D} in each size, in the maker series listed under Sources:`],
        rows: all.map((o) => { const t = top(o.row); return [`${o.size}${o === x ? ' (this page)' : ''}`, `${num(t.v)} V (${t.who})`]; }),
        links: others.map(o => ({ href: o.href, label: `${label} ${D} ${o.V}V, ${o.size}` })),
      });
    }

    const t = part && top(row);
    const upTo = !t ? '' : t.v > V ? ` In ${size}, ${t.who} ${t.who.includes(' and ') ? 'list' : 'lists'} ${T} ${D} up to ${num(t.v)} V.` : ` In ${size}, the series we checked list ${T} ${D} only up to ${num(t.v)} V, so a higher rating may need a larger size.`;
    addTo(p, sections, ref.sources.filter(s => used.has(s)), [
      codeFaq,
      { q: `Can I use a higher voltage capacitor than ${V}V?`, a: `Yes, if it has the same value, dielectric and size.${upTo} ${x7r ? 'An X7R part also loses less capacitance when it runs well below its rated voltage.' : 'The higher rating only adds safety margin.'}` },
    ], CHECKED);
  }
  return pages.length;
}

// ── LEDs ────────────────────────────────────────────────────────────────────────────────────
// Series resistors are worked out from the page's own forward voltage range and current.
const LED_ID = /^led-(red|green|blue|yellow|orange|white-cool-6500k|white-warm-3000k|uv-395nm|infrared-940nm)-(0805|1206|3528|5050|3mm|5mm)-(smd|tht)(-high-brightness)?$/;
const LED_NAME = { red: 'red', green: 'green', blue: 'blue', yellow: 'yellow', orange: 'orange', 'white-cool-6500k': 'cool white', 'white-warm-3000k': 'warm white', 'uv-395nm': '395 nm UV', 'infrared-940nm': '940 nm infrared' };
const LED_BODY = {
  '3mm': '3 mm round lens (T-1), two leads', '5mm': '5 mm round lens (T-1 3/4), two leads',
  '0805': '2.0 × 1.25 mm (0805 inch, 2012 metric)', '1206': '3.2 × 1.6 mm (1206 inch, 3216 metric)',
  3528: '3.5 × 2.8 mm', 5050: '5.0 × 5.0 mm, usually with three LED chips and six pads',
};
const LED_COLOUR = {
  red: ['Red, 620–625 nm', 'Red has the lowest forward voltage of the visible colours, so it also runs from a 3.3 V supply.'],
  green: ['Green: check which type you need', 'Two kinds of green LED are sold. Yellow-green ones (about 570 nm) have a forward voltage near 2 V. Pure green ones (about 520 nm) are much brighter and usually need about 3 V. Name the wavelength or a part number in your enquiry, and allow for the higher voltage on a 3.3 V supply.'],
  blue: ['Blue, 465–470 nm', 'Blue needs about 3 V, so a 3.3 V supply leaves too little for a series resistor. Use 5 V or more, or a constant-current LED driver.'],
  yellow: ['Yellow, 585–590 nm', 'This is the amber-yellow used for warning and status lamps. Its forward voltage is close to that of red, so it also runs from a 3.3 V supply.'],
  orange: ['Orange, 600–605 nm', 'Orange sits between yellow and red. Its forward voltage is close to that of red, so it also runs from a 3.3 V supply.'],
  'white-cool-6500k': ['Cool white, 6500 K', '6500 K is a bluish daylight white. If the light should look like a filament lamp, choose 3000 K warm white instead. Colour temperature varies between batches, so ask for one bin when the LEDs sit side by side.'],
  'white-warm-3000k': ['Warm white, 3000 K', '3000 K is a yellowish white close to a halogen lamp. For a daylight look choose 6500 K cool white instead. Colour temperature varies between batches, so ask for one bin when the LEDs sit side by side.'],
  'uv-395nm': ['What 395 nm UV is used for', '395 nm is UV-A, right at the edge of visible light, so the LED also shows a violet glow. It makes fluorescent inks, dyes and security marks light up, and it cures many UV adhesives and resins. It is not a disinfecting LED: that takes UV-C light, around 250 to 280 nm. Do not look into a lit UV LED, and use UV-blocking glasses when you work with several of them.'],
  'infrared-940nm': ['What 940 nm infrared is used for', '940 nm is invisible, so it suits remote controls, beam and proximity sensors and night-vision lighting, not indicator lamps. Pair it with a photodiode, phototransistor or receiver made for 940 nm. Many phone cameras show it as a faint glow, which is a quick way to test it. Do not stare into a lit infrared LED: the eye does not blink at light it cannot see.'],
};
const LED_W = [[0.25, '1/4 W', '1-4w'], [0.5, '1/2 W', '1-2w'], [1, '1 W', '1w']];
const e24Up = (x) => {
  const dec = 10 ** Math.floor(Math.log10(x) + 1e-9);
  const v = E24.find(e => e * dec >= x - 1e-6);
  return Number(((v || 10) * dec).toPrecision(2));
};
const thtResistorSlug = (R, w) => {
  const v = (R >= 1e6 ? `${num(R / 1e6)}m` : R >= 1000 ? `${num(R / 1000)}k` : `${num(R)}ohm`).replace('.', 'p');
  return w === '1w' ? `resistor/th-1w-${v}-5-carbon-film-resistor` : `resistor/th-${w}-${v}-5-resistor`;
};

export function addLedGuides(products) {
  const slugs = new Set(products.map(p => p.fullSlug));
  let n = 0;
  for (const p of products) {
    if (p.category !== 'led') continue;
    const m = LED_ID.exec(p.id || '');
    const vf = /^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)V$/.exec(p.specs?.['Forward Voltage'] || '');
    if (!m || !vf) continue;
    const [, colour, pkg, mount, hb] = m;
    const [lo, hi] = [Number(vf[1]), Number(vf[2])];
    const name = LED_NAME[colour];
    const what = `${name} ${/mm$/.test(pkg) ? pkg.replace('mm', ' mm') : pkg} LED`;
    // A 5050 usually holds three chips that share the 60 mA, 20 mA each.
    const three = pkg === '5050';
    const I = 0.02;
    // Resistor for `count` LEDs in series on a supply: 20 mA at the lowest forward voltage, never more.
    const pick = (vs, count = 1) => {
      const R = e24Up((vs - count * lo) / I);
      const iMax = (vs - count * lo) / R;
      const iMin = (vs - count * hi) / R;
      const w = iMax * iMax * R;
      const W = LED_W.find(x => x[0] >= 2 * w) || LED_W[2];
      return { R, iMin, iMax, w, W, slug: thtResistorSlug(R, W[2]) };
    };
    const fmtRange = (x) => { const [a, b] = [Math.round(x.iMin * 1000), Math.round(x.iMax * 1000)]; return a === b ? `${b} mA` : `${a} to ${b} mA`; };
    const row = (x) => `${ohmText(x.R)}, ${x.W[1]} (${fmtRange(x)}, ${fmtMw(x.w)} in the resistor)`;
    // As many LEDs in series on 12 V as leave about 1.5 V or more for the resistor (five at most;
    // three for a 5050, which is how 12 V LED strips use its three chips).
    const series = Math.min(three ? 3 : 5, Math.floor(10.5 / hi));
    const five = pick(5);
    const twelve = pick(12);
    const string = pick(12, series);
    const twentyFour = pick(24);
    const low = 3.3 - hi >= 0.6 ? pick(3.3) : null;
    const sections = [];

    sections.push({
      heading: `Series resistor for a ${what}`,
      paras: [`An LED needs a resistor in series, or it draws too much current. With a forward voltage of ${vf[1]} to ${vf[2]} V, these values keep the current at 20 mA or less${three ? ' through each chip. A 5050 LED usually holds three chips that share the 60 mA rating, so give each chip its own resistor' : ''}:`],
      rows: [
        ['3.3 V supply', low ? row(low) : 'Too low for a series resistor. Use 5 V or more, or an LED driver'],
        ['5 V supply', row(five)],
        ['12 V supply', row(twelve)],
        [`12 V supply, ${series} ${three ? 'chips' : 'LEDs'} in series`, row(string)],
        ['24 V supply', row(twentyFour)],
      ],
      note: `The resistor rating is at least twice the heat it has to lose. Resistance = (supply voltage − forward voltage) ÷ current.`,
      links: [...new Map([five, twelve, string, twentyFour].filter(x => slugs.has(x.slug)).map(x => [x.slug, { href: `/product/${x.slug}`, label: `${ohmText(x.R).replace(' Ω', ' ohm').replace(' kΩ', 'K')} ${x.W[1].replace(' ', '')} resistor` }])).values()],
    });

    sections.push({
      heading: 'Size and polarity',
      rows: [
        ['Body', LED_BODY[pkg]],
        ['Positive side (anode)', mount === 'tht' ? 'The longer lead' : 'The end without the mark'],
        ['Negative side (cathode)', mount === 'tht' ? 'The shorter lead, next to the flat on the rim' : three ? 'Usually shown by a cut corner; three pads for three chips' : 'Usually shown by a notch, a cut corner or a green mark'],
      ],
      note: mount === 'tht' ? null : `${pkg === '3528' ? '3528 is the body size in tenths of a millimetre. ' : pkg === '5050' ? '5050 is the body size in tenths of a millimetre. ' : `${pkg} is the body size in hundredths of an inch. `}Makers mark SMD LEDs in different ways, so check the drawing in the datasheet of the make you buy.`,
    });

    sections.push({ heading: LED_COLOUR[colour][0], paras: [LED_COLOUR[colour][1]] });

    const sib = (k, mnt, b) => `led/led-${colour}-${k}-${mnt}${b ? '-high-brightness' : ''}`;
    const sameColour = [['3mm', 'tht'], ['5mm', 'tht'], ['0805', 'smd'], ['1206', 'smd'], ['3528', 'smd'], ['5050', 'smd']]
      .filter(([k, mnt]) => k !== pkg && slugs.has(sib(k, mnt, hb)))
      .map(([k, mnt]) => ({ href: `/product/${sib(k, mnt, hb)}`, label: `${cap(name)} ${k} LED${hb ? ', high-brightness' : ''}` }));
    const twin = sib(pkg, mount, !hb);
    sections.push({
      heading: `${cap(name)} LEDs in other sizes`,
      links: [...(slugs.has(twin) ? [{ href: `/product/${twin}`, label: `${cap(name)} ${pkg} LED, ${hb ? 'standard' : 'high-brightness'}` }] : []), ...sameColour],
    });

    // The brief text used one wording for every colour; UV and infrared LEDs are not indicator lamps.
    p.longDescription = String(p.longDescription || '').replace(/ (SMD|THT) \(\1\)/, ' $1');
    if (colour === 'infrared-940nm' || colour === 'uv-395nm') {
      const ir = colour === 'infrared-940nm';
      p.applications = ir ? 'Remote controls, object and proximity sensors, night-vision lighting' : 'Fluorescent ink and security mark checking, UV adhesive curing, inspection lamps';
      p.shortDescription = String(p.shortDescription || '')
        .replace('for general indication and lighting applications', ir ? 'for remote controls, sensors and night-vision lighting' : 'for fluorescence, UV curing and inspection lamps')
        .replace('higher luminous intensity than standard-output variants for visible indication in bright ambient light', 'higher output than the standard version');
      p.longDescription = p.longDescription
        .replace('Its dominant wavelength', 'Its peak wavelength')
        .replace('It is suited to status indication, backlighting, and general-purpose lighting applications in consumer and industrial electronics.', ir ? 'Its light is invisible, so it is used in remote controls, object and proximity sensors, and night-vision lighting.' : 'It is used to make fluorescent inks and security marks glow, to cure UV adhesives and in inspection lamps.')
        .replace('binned for higher luminous intensity than standard-output LEDs of the same color and package', 'binned for higher output than the standard version')
        .replace('It is suited to outdoor-visible indicators, dashboard and panel displays, and applications where the LED must remain legible in bright ambient light.', ir ? 'Its light is invisible, so it is used in remote controls, object and proximity sensors, and night-vision lighting.' : 'It is used to make fluorescent inks and security marks glow, to cure UV adhesives and in inspection lamps.');
      p.faqs = (p.faqs || []).map(f => (/^How is a high-brightness LED different/.test(f.q) ? { q: f.q, a: `It is binned for higher output at the same forward current.` } : f));
    }

    addTo(p, sections, [], [
      { q: `What resistor does a ${what} need on 12V?`, a: `${ohmText(twelve.R)}, rated ${twelve.W[1]}, for ${three ? 'each chip' : 'a single LED'}. That gives ${fmtRange(twelve)}. With ${series} ${three ? 'chips' : 'LEDs'} in series use ${ohmText(string.R)}.` },
      mount === 'tht'
        ? { q: 'Which lead of the LED is positive?', a: 'The longer lead is the anode, the positive side. The shorter lead, next to the flat on the rim, is the cathode.' }
        : { q: `How big is a ${pkg} LED?`, a: `${LED_BODY[pkg].replace(/, usually.*/, '')}.${three ? ' It usually holds three LED chips with separate pads.' : ''}` },
      colour === 'uv-395nm' ? { q: 'Is a 395 nm UV LED harmful to the eyes?', a: 'Do not look into a lit UV LED. 395 nm is UV-A and appears dim, so it is easy to underestimate. Use UV-blocking glasses with arrays or lamps.' }
        : colour === 'infrared-940nm' ? { q: 'Can you see the light of a 940 nm LED?', a: 'No. 940 nm is infrared and invisible to the eye. Many phone cameras show it as a faint glow, which is a quick way to check that the LED works.' }
          : null,
    ].filter(Boolean));
    n++;
  }
  return n;
}

// ── Category pages: tantalum case sizes, passive components ─────────────────────────────────
function tantalumCategoryGuide(products, ref) {
  const slugs = new Set(products.map(p => p.fullSlug));
  const count = products.filter(p => p.category === 'tantalum-capacitor').length;
  if (!count) return null;
  const [s293, sTr3, sT55, sPerf] = ref.sources;
  const href = (k, c, v) => (slugs.has(tantSlug(k, c, v)) ? `/product/${tantSlug(k, c, v)}` : null);
  const cell = (k, c, v, text) => (href(k, c, v) ? { text, href: href(k, c, v) } : text);
  const uF = (r) => `${num(r[0])} to ${num(r[1])} µF`;
  const example = { A: ['A', 10, 16], B: ['B', 33, 10], C: ['C', 10, 35], D: ['D', 220, 10] };
  const common = [['A', 1, 35], ['A', 4.7, 16], ['A', 10, 16], ['B', 10, 25], ['C', 10, 35], ['B', 22, 16], ['C', 22, 25], ['B', 33, 10], ['C', 47, 16], ['D', 47, 25], ['B', 100, 6.3], ['C', 100, 10], ['D', 100, 16], ['C', 150, 6.3], ['D', 220, 10]]
    .map(([k, c, v]) => ({ k, c, v, r: ref.rows[`${k}|${c}|${v}`] })).filter(x => x.r && x.r.volts === x.v && x.r.series === '293D');
  const topVolts = [6.3, 10, 16, 25, 35];
  const codes = [['104', 0.1], ['105', 1], ['475', 4.7], ['106', 10], ['226', 22], ['336', 33], ['476', 47], ['107', 100], ['157', 150], ['227', 220]];
  return {
    updated: UPDATED,
    heading: 'Tantalum Capacitor Case Sizes A, B, C, D and E Compared',
    intro: `We list ${count} SMD tantalum capacitors in cases A to D, from 0.1 µF to 220 µF and 4 V to 35 V. The case letter fixes the footprint. The figures on this page come from Vishay's product table and its datasheets for 293D, TR3 and T55 parts; most makers use the same letters for cases A to D.`,
    sections: [
      {
        heading: 'Case A vs case B vs case C vs case D',
        table: {
          head: ['Case', 'EIA code', 'Length × width × height', 'Values Vishay makes (293D)', 'Example'],
          rows: ['A', 'B', 'C', 'D', 'E'].map((k) => {
            const b = ref.cases[k];
            const e = example[k];
            return [k, b.eia, `${b.l.toFixed(1)} × ${b.w.toFixed(1)} × ${b.h.toFixed(1)} mm`, uF(ref.range293D[k]), e ? cell(...e, `${e[1]} µF ${e[2]} V, case ${k}`) : 'On request'];
          }),
        },
        paras: [
          'A larger case holds more capacitance at a higher voltage, usually has lower ESR and carries more ripple current. A smaller case saves board space. Cases have different pads, so a B part does not fit an A or C footprint.',
          'Cases D and E share one footprint. E is taller, so check the height above the board before you swap them. Some makers call the taller size X.',
        ],
      },
      {
        heading: 'Largest value made in each case',
        paras: ['The higher the voltage, the less capacitance fits into a case. These are the largest values in Vishay\'s range:'],
        table: {
          head: ['Case', ...topVolts.map(v => `${v} V`)],
          rows: ['A', 'B', 'C', 'D', 'E'].map(k => [k, ...topVolts.map((v) => {
            const c = tantValues(ref, k, v).at(-1);
            return cell(k, c, v, `${c} µF`);
          })]),
        },
        note: 'Small values go the other way: Vishay makes 0.1 µF only in case A, 0.22 and 0.33 µF in cases A and B, and 0.47 µF in cases A, B and C. Sizes outside these limits are marked On Request in our list, and each of those pages shows the nearest sizes made. Other makers\' ranges differ, so send us the part number on your BOM.',
      },
      {
        heading: 'Which voltage rating for which supply?',
        paras: [`Standard tantalum capacitors need a wide voltage margin, because one that is overstressed can fail short and burn. Vishay recommends using about half the rated voltage. Its table for circuits below +85 °C:`],
        table: { head: ['Supply rail', 'Rating to choose'], rows: [...ref.railToRating.map(([a, b]) => [a, `${b} V`]), ['24 V', '50 V, or two parts in series']] },
        note: `Polymer tantalum capacitors need less margin: for its T55 series Vishay allows up to ${ref.polymerMax[10]} V on a 10 V part and ${ref.polymerMax[16]} V on a 16 V part.`,
      },
      {
        heading: 'Reading the value code',
        paras: ['The first two digits are the value and the third is the number of zeros, in picofarads. So 106 is 10 followed by six zeros: 10,000,000 pF, or 10 µF.'],
        table: { head: ['Code', 'Value'], rows: codes.map(c => [c[0], `${num(c[1])} µF`]) },
        bullets: [
          `Case A is too small for figures, so Vishay prints the voltage as a letter: ${[4, 6.3, 10, 16, 20, 25, 35, 50].map(v => `${ref.voltLetter[v]} for ${v} V`).join(', ')}. A part marked A106 is 10 µF, 10 V.`,
          'Cases B to E show the value in µF and the voltage in figures. Vishay prints 6 on a 6.3 V part.',
          'The printed band marks the positive end. This is the opposite of an aluminium electrolytic capacitor, where the stripe marks the negative lead.',
        ],
      },
      {
        heading: 'Common values compared',
        table: {
          head: ['Capacitor', 'Case', 'Code', 'Max. ESR, standard', 'Max. ESR, low-ESR type'],
          rows: common.map(x => [cell(x.k, x.c, x.v, `${num(x.c)} µF ${x.v} V`), x.k, x.r.code, `${range(x.r.esr, 'Ω')}`, x.r.tr3 ? `${range(x.r.tr3[0] === x.r.tr3[1] ? [x.r.tr3[0]] : x.r.tr3, 'Ω')}` : 'Not listed']),
        },
        note: 'Vishay 293D (standard) and TR3 (low ESR) limits at +25 °C and 100 kHz. Other makers differ, so name the ESR you need.',
      },
      {
        heading: 'Standard, low-ESR or polymer?',
        bullets: [
          'Standard (manganese dioxide) parts such as Vishay 293D suit general decoupling and timing, and hold their value well over temperature.',
          'Low-ESR parts such as Vishay TR3 suit the output of switching regulators, where ripple current heats the capacitor.',
          'Polymer parts such as Vishay T55 have the lowest ESR and need less voltage margin. They are rated up to +105 °C, against +125 °C for the standard type with a reduced voltage.',
          'Some voltage regulators need a minimum ESR to stay stable, so check the regulator datasheet before you change type.',
        ],
      },
      {
        heading: 'Buying tantalum capacitors in India',
        bullets: [
          'Send the value, voltage, case letter, tolerance, ESR limit if there is one, the make on your BOM and the quantity.',
          `Reel sizes depend on the case. Vishay packs ${grp(ref.reel7.A)} pieces of case A or B, and ${grp(ref.reel7.C)} of case C or D, on a 7-inch reel.`,
          'We quote by quantity from Mumbai, deliver across India and invoice with GST.',
        ],
      },
    ],
    faqs: [
      { q: 'What is the difference between case A, case B and case C tantalum capacitors?', a: 'The size. Case A is 3.2 x 1.6 mm, case B 3.5 x 2.8 mm and case C 6.0 x 3.2 mm. The larger the case, the more capacitance and voltage it can hold, and the lower its ESR usually is. Each has its own footprint.' },
      { q: 'What does 107 mean on a tantalum capacitor?', a: '10 followed by seven zeros in picofarads, which is 100 µF. In the same way 106 is 10 µF and 105 is 1 µF.' },
      { q: 'What is the largest tantalum capacitor in case A?', a: `It depends on the voltage. Vishay's largest values in case A are ${listJoin(TANT_VOLTS.map(v => `${tantValues(ref, 'A', v).at(-1)} µF at ${v} V`))}.` },
      { q: 'Can I replace a tantalum capacitor with one of a higher voltage?', a: 'Yes, if the capacitance and case are the same. A higher rating adds margin. Compare the ESR as well, because some regulator circuits depend on it.' },
      { q: 'Do you supply SMD tantalum capacitors in bulk?', a: 'Yes. We supply cases A to D from Mumbai to customers across India, with a GST invoice. Send the value, voltage, case and quantity for a quote.' },
    ],
    sources: [s293, sTr3, sT55, sPerf, tantSource(ref, undefined)],
  };
}

function passiveCategoryGuide(products, resistorRef) {
  const n = (cat) => products.filter(p => p.category === cat).length;
  const kinds = [
    ['SMD chip resistors', 'smd-resistor', '0402 to 1210, 1 Ω to 2.2 MΩ, 1 %, 1/16 W to 1/2 W'],
    ['Through-hole resistors', 'through-hole-resistor', '1/4 W, 1/2 W and 1 W, carbon film 5 % and metal film 1 %, 1 Ω to 2.2 MΩ'],
    ['Ceramic capacitors (MLCC)', 'smd-ceramic-capacitor', '0402 to 1812, C0G and X7R, 16 V to 100 V'],
    ['Aluminium electrolytic capacitors', 'electrolytic-capacitor', 'Radial, 1 µF to 10,000 µF, 6.3 V to 100 V'],
    ['Tantalum capacitors', 'tantalum-capacitor', 'Cases A to D, 0.1 µF to 220 µF, 4 V to 35 V'],
    ['SMD inductors', 'smd-power-inductor', '0402 to 1812, 1 nH to 220 µH'],
  ].map(([text, cat, range]) => ({ text, cat, range, count: n(cat) })).filter(k => k.count);
  const total = kinds.reduce((a, k) => a + k.count, 0);
  if (!total) return null;
  const city = (slug, label) => ({ href: `/electronic-component-distributor-in-${slug}`, label });
  return {
    updated: UPDATED,
    heading: 'Passive Components Distributor and Stockist in Mumbai, India',
    intro: `Mirai Technologies has supplied electronic components from Lamington Road, Mumbai since 1999. We list ${grp(total)} passive parts (resistors, capacitors and inductors) for manufacturers, design teams and repair companies in Mumbai, Navi Mumbai and across India.`,
    sections: [
      {
        heading: 'Passive components we list',
        table: { head: ['Type', 'Range', 'Parts listed'], rows: kinds.map(k => [{ text: k.text, href: `/products/${k.cat}` }, k.range, grp(k.count)]) },
        note: 'Need a value, size or make that is not listed? Send the part number and we will check it for you.',
      },
      {
        heading: 'One quote for the passives on your BOM',
        paras: ['Passives are cheap per piece, but one missing value stops the line. Send the whole list in one enquiry, with the make on your BOM and whether an equivalent is acceptable. What we need for each type:'],
        bullets: [
          'Resistors: value, tolerance, size and power rating, and the temperature coefficient if your circuit depends on it.',
          'Ceramic capacitors: value, voltage, dielectric (C0G or X7R), size and tolerance.',
          'Electrolytic capacitors: value, voltage, can size, lead spacing and temperature rating (85 °C or 105 °C).',
          'Tantalum capacitors: value, voltage, case letter and ESR limit.',
          'Inductors: value, size, rated and saturation current, DC resistance, and for RF parts the self-resonant frequency.',
        ],
        links: [{ href: '/contact', label: 'Send your BOM' }],
      },
      {
        heading: 'Chip sizes: inch and metric codes',
        paras: ['The same chip has two size codes, and 0402 and 0603 exist in both systems. Check which one your drawing uses. The resistor ratings are those of the standard Vishay CRCW range.'],
        table: {
          head: ['Inch code', 'Metric code', 'Body', 'Resistor rating'],
          rows: SMD_SIZES.map(s => { const b = resistorRef.sizes[s]; return [s, b.metric, `${dim(b.l)} × ${dim(b.w)} mm`, `${b.pText}, ${b.v} V`]; }),
        },
      },
      {
        heading: 'Supply in Mumbai, Navi Mumbai and across India',
        paras: ['Our office and trade counter are on Lamington Road, Mumbai. We dispatch from there to factories in Navi Mumbai (Rabale, Mahape, Turbhe), Thane and Pune, and to every other part of India. SMD parts are supplied on tape and reel or as cut tape. Every order comes with a GST invoice, and we reply to enquiries within 24 hours.'],
        links: [city('mumbai', 'Mumbai'), city('navi-mumbai', 'Navi Mumbai'), city('thane', 'Thane'), city('pune', 'Pune'), city('hyderabad', 'Hyderabad'), city('bengaluru', 'Bengaluru'), city('delhi', 'Delhi'), city('chennai', 'Chennai'), city('ahmedabad', 'Ahmedabad')],
      },
    ],
    faqs: [
      { q: 'Is there a passive components distributor in Mumbai?', a: 'Yes. Mirai Technologies supplies resistors, capacitors and inductors from its office on Lamington Road, Mumbai, to customers in Mumbai, Navi Mumbai and across India, with a GST invoice.' },
      { q: 'Do you supply passive components on reels?', a: 'Yes. SMD resistors, ceramic and tantalum capacitors and inductors are supplied on tape and reel or as cut tape. Tell us the quantity and the reel size your machine takes.' },
      { q: 'Can I send a full BOM with hundreds of passives?', a: 'Yes. Send it as one enquiry with values, sizes, tolerances and quantities. We quote the whole list together and mark any line that needs a different make.' },
      { q: 'Can you match the exact make on my BOM?', a: 'Tell us the make and part number and we will quote that part. If it is hard to get, we suggest an equivalent for your approval before anything is supplied.' },
    ],
    sources: resistorRef.sources,
  };
}

export function buildPassiveCategoryGuides(products, { tantalum, resistor }) {
  const out = {};
  const t = tantalumCategoryGuide(products, tantalum);
  if (t) out['tantalum-capacitor'] = t;
  const p = passiveCategoryGuide(products, resistor);
  if (p) out['passive-components'] = p;
  return out;
}
