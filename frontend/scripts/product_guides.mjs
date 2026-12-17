// Reference sections for generic product pages, written from makers' datasheets.
//
// TVS diodes: the catalog lists each TVS by its reverse stand-off voltage (VRWM) and package.
// For SMB and SMC this adds the limits of the industry-standard SMBJ/SMCJ part with the same
// stand-off voltage, copied from the datasheets named in content/tvs-reference.json, and for
// DO-15 it explains the two naming schemes buyers meet (stand-off vs P6KE breakdown voltage).
// The page's own product is not claimed to be that maker's part: the values are reference
// limits, and the text asks the buyer to name the make they need.

import { icFamilies } from '../src/data/icFamilies.js';

const num = (v) => String(Number(v));
// "Diodes Incorporated's", "STMicroelectronics'"
const poss = (name) => (/s$/.test(name) ? `${name}'` : `${name}'s`);

// "tvs-6p5v-smb-bidirectional-diode" -> { volts: 6.5, vslug: '6p5v', pkg: 'smb', bi: true }
const parseTvsId = (id) => {
  const m = /^tvs-(\d+(?:p\d+)?)v-(do-15|smb|smc)(-bidirectional)?-diode$/.exec(id || '');
  if (!m) return null;
  return { volts: Number(m[1].replace('p', '.')), vslug: `${m[1]}v`, pkg: m[2], bi: Boolean(m[3]) };
};

const PKG_LABEL = { 'do-15': 'DO-15', smb: 'SMB', smc: 'SMC' };

export function addTvsGuides(products, ref) {
  const slugs = new Set(products.map(p => p.fullSlug));
  const src = (i) => ref.sources[i];
  const rowFor = (series, volts) => {
    const s = ref.series[series];
    const r = s?.rows[volts.toFixed(1)];
    return r ? { part: r[0], biPart: r[1], vbrMin: r[2], vbrMax: r[3], itmA: r[4], irUA: r[5], vc: r[6], ipp: r[7], s } : null;
  };
  let n = 0;
  for (const p of products) {
    if (p.category !== 'tvs-diode') continue;
    const t = parseTvsId(p.id);
    if (!t) continue;
    const V = num(t.volts);
    const pkg = PKG_LABEL[t.pkg];
    const sib = (k) => {
      const slug = `diode/tvs-${t.vslug}-${k}${t.bi ? '-bidirectional' : ''}-diode`;
      return slugs.has(slug) ? slug : null;
    };
    const sections = [];
    const faqs = [];
    const sources = [];

    // The brief's "THT/SMD" placeholder is replaced with the package's real mounting type.
    if (p.specs?.['Package Type']) {
      p.specs['Package Type'] = t.pkg === 'do-15' ? 'Through-hole (axial leads)' : 'Surface mount';
      p.keySpecsRaw = Object.entries(p.specs).map(([k, v]) => `• ${k}: ${v}`).join('\n');
    }
    // Bidirectional pages called USB a "bidirectional data line"; USB lines do not go below ground.
    if (t.bi) {
      p.longDescription = String(p.longDescription || '').replace('bidirectional data lines (such as RS-485 or USB)', 'signal lines that swing below ground (such as RS-485)');
      p.applications = String(p.applications || '').replace('RS-485/USB data line protection', 'RS-485 line protection');
    }

    sections.push({
      heading: `What the ${V} V rating means`,
      paras: [
        `${V} V is the reverse stand-off voltage (VRWM): the highest voltage the diode can block continuously while passing only a small leakage current. It starts to conduct at its breakdown voltage (VBR), which is higher, and during a surge it holds the line at its clamping voltage (VC), which is higher again.`,
        `To choose one, take a stand-off voltage at or just above the highest normal voltage on the line, including tolerance and ripple, then check that the clamping voltage at your expected surge current is below what the protected circuit can withstand.`,
      ],
    });

    if (t.pkg === 'smb' || t.pkg === 'smc') {
      const series = t.pkg === 'smb' ? 'SMB' : 'SMC';
      const r = rowFor(series, t.volts);
      const s = ref.series[series];
      if (r) {
        const part = t.bi ? (r.biPart || r.part) : r.part;
        // Both datasheets: for bidirectional types with VRWM of 10 V and under, IR is doubled.
        const ir = t.bi && r.biPart && t.volts <= 10 ? r.irUA * 2 : r.irUA;
        const rows = [
          ['Reverse stand-off voltage (VRWM)', `${V} V`],
          [`Breakdown voltage (VBR) at ${num(r.itmA)} mA`, `${num(r.vbrMin)} V min, ${num(r.vbrMax)} V max`],
          ['Max. reverse leakage at VRWM', `${num(ir)} µA${ir !== r.irUA ? ` (twice the unidirectional ${num(r.irUA)} µA)` : ''}`],
          ['Max. clamping voltage (VC) at peak pulse current (IPP)', `${num(r.vc)} V at ${num(r.ipp)} A`],
          ['Peak pulse power', `${s.powerW} W`],
          ['Operating junction temperature', s.tj],
        ];
        const noBi = t.bi && !r.biPart;
        sections.push({
          heading: `${part} reference values (${pkg}, ${s.powerW} W)`,
          paras: [
            noBi
              ? `The industry-standard ${V} V stand-off part in ${pkg} is ${r.part}. ${poss(src(s.source).maker)} ${s.family} datasheet lists it as unidirectional only, with no bidirectional ${V} V version, so send us the maker and part number you need. Its limits at 25 °C:`
              : `The industry-standard part with a ${V} V stand-off voltage in ${pkg} is ${r.part}${r.biPart ? ` (unidirectional) or ${r.biPart} (bidirectional)` : ''}. ${poss(src(s.source).maker)} ${s.family} datasheet gives these limits at 25 °C:`,
          ],
          rows,
          note: `Other makers' ${s.family} parts can have slightly different limits (the breakdown maximum in particular), so check the datasheet of the make you order and name it in your enquiry.`,
        });
        sections.push({
          heading: 'What these numbers mean in a circuit',
          paras: [
            `On a line that normally sits at ${V} V or less, ${part} stays off and leaks no more than ${num(ir)} µA. A surge that drives ${num(r.ipp)} A through it is held at no more than ${num(r.vc)} V. If the part you are protecting cannot withstand ${num(r.vc)} V, choose a lower stand-off voltage, as long as it stays at or above the normal line voltage.`,
          ],
        });
        faqs.push({
          q: `What is the clamping voltage of a ${V}V TVS diode in ${pkg}?`,
          a: `For ${r.part}, the standard ${V} V stand-off part in ${pkg}, ${poss(src(s.source).maker)} datasheet gives a maximum clamping voltage of ${num(r.vc)} V at a peak pulse current of ${num(r.ipp)} A, and a breakdown voltage of ${num(r.vbrMin)} V to ${num(r.vbrMax)} V at ${num(r.itmA)} mA.`,
        });
        sources.push(src(s.source));
      } else {
        sections.push({
          heading: `${V} V in ${pkg}`,
          paras: [`${poss(src(s.source).maker)} ${s.family} datasheet has no ${V} V part, so send us the maker and part number you need and we will quote that part.`],
        });
        sources.push(src(s.source));
      }
      const smb = rowFor('SMB', t.volts);
      const smc = rowFor('SMC', t.volts);
      if (smb && smc) {
        const other = t.pkg === 'smb' ? sib('smc') : sib('smb');
        sections.push({
          heading: 'SMB or SMC?',
          paras: [
            `The same ${V} V stand-off voltage comes in SMB (${t.bi && smb.biPart ? smb.biPart : smb.part}, 600 W, ${num(smb.ipp)} A peak pulse current) and in the larger SMC (${t.bi && smc.biPart ? smc.biPart : smc.part}, 1500 W, ${num(smc.ipp)} A). Choose SMC where the surge energy is higher, for example on power inputs and long cable runs, and SMB where board space matters more.`,
          ],
          links: other ? [{ href: `/product/${other}`, label: `${V}V TVS diode in ${t.pkg === 'smb' ? 'SMC' : 'SMB'}${t.bi ? ' (bidirectional)' : ''}` }] : [],
        });
        if (!sources.includes(src(ref.series.SMB.source))) sources.push(src(ref.series.SMB.source));
        if (!sources.includes(src(ref.series.SMC.source))) sources.push(src(ref.series.SMC.source));
      }
    } else {
      const ex = ref.p6keExample;
      const links = [sib('smb'), sib('smc')].filter(Boolean)
        .map(slug => ({ href: `/product/${slug}`, label: `${V}V TVS diode in ${slug.includes('-smb') ? 'SMB' : 'SMC'}${t.bi ? ' (bidirectional)' : ''}` }));
      sections.push({
        heading: 'DO-15 part numbers: stand-off or breakdown voltage?',
        paras: [
          `This page lists the diode by its ${V} V stand-off voltage. Check which convention your drawing or BOM uses: in the common P6KE series (600 W, DO-15) the number in the part name is the nominal breakdown voltage, not the stand-off voltage. ${poss(src(ex.source).maker)} ${ex.part}, for example, breaks down at ${num(ex.vbrMin)}–${num(ex.vbrMax)} V and has a stand-off voltage of ${num(ex.vrm)} V.`,
          `So a "${V}V TVS" on a BOM can mean a part with a ${V} V stand-off voltage, or a P6KE part that breaks down at about ${V} V and has a lower stand-off voltage. Send us the full part number from your BOM and we will quote that exact part.`,
        ],
        links,
      });
      faqs.push({
        q: `Is the ${V}V on this DO-15 TVS diode the stand-off or the breakdown voltage?`,
        a: `It is the stand-off voltage (VRWM). P6KE-series DO-15 parts are named by their breakdown voltage instead, so a P6KE part's stand-off voltage is lower than the number in its name. Send us the exact part number from your BOM.`,
      });
      sources.push(src(ex.source));
    }

    sections.push({
      heading: 'Unidirectional or bidirectional?',
      paras: [
        `Use a unidirectional TVS on DC lines that only see one polarity, with the cathode band towards the positive side: it clamps positive surges and conducts like an ordinary diode on negative ones. Use a bidirectional TVS (C or CA suffix) on AC lines and on signal lines that swing below ground, such as RS-485.`,
      ],
    });

    p.guide = { sections, sources };
    p.faqs = [...(p.faqs || []), ...faqs];
    n++;
  }
  return n;
}

// Aluminium electrolytic capacitors (generic radial parts with no maker datasheet): the sections
// are worked from the part's own capacitance and voltage (ripple per ampere after a 50 Hz
// full-wave bridge, stored energy ½CV²) plus the factors that set the price, so nothing here is a
// series-specific figure such as ESR, ripple-current rating or can size.
const ELEC_VOLTS = [6.3, 10, 16, 25, 35, 50, 63, 100];
const ELEC_CAPS = [1, 2.2, 3.3, 4.7, 10, 22, 33, 47, 100, 220, 330, 470, 1000, 2200, 3300, 4700, 10000];
const capSlug = (c) => String(c).replace('.', 'p');

export function addElectrolyticGuides(products) {
  const bySlug = new Map(products.map(p => [p.fullSlug, p]));
  let n = 0;
  for (const p of products) {
    if (p.category !== 'electrolytic-capacitor') continue;
    const m = /^electrolytic-(\d+(?:p\d+)?)uf-(\d+(?:\.\d+)?)v-capacitor$/.exec(p.id || '');
    if (!m) continue;
    const C = Number(m[1].replace('p', '.'));
    const V = Number(m[2]);
    const cF = C / 1e6;
    const sections = [];
    const faqs = [];
    const link = (c, v) => {
      const slug = `capacitor/electrolytic-${capSlug(c)}uf-${v}v-capacitor`;
      return bySlug.has(slug) ? { href: `/product/${slug}`, label: `${c} µF ${v} V electrolytic capacitor` } : null;
    };
    const nextV = ELEC_VOLTS[ELEC_VOLTS.indexOf(V) + 1];
    const nextC = ELEC_CAPS[ELEC_CAPS.indexOf(C) + 1];

    sections.push({
      heading: `Choosing a ${C} µF ${V} V electrolytic capacitor`,
      paras: [
        `Voltage: ${V} V is the most the capacitor may see in service, counting the DC level plus the peak of any ripple. Leave a margin for mains variation and switch-on surges${nextV ? `; if the line can reach ${V} V, choose the next rating up, ${nextV} V` : ''}.`,
        'Polarity: aluminium electrolytic capacitors are polarised. The stripe on the sleeve marks the negative lead, and the capacitor must not see reverse voltage, so check the orientation before soldering.',
      ],
      links: [nextV && link(C, nextV), nextC && link(nextC, V)].filter(Boolean),
    });

    if (C >= 100) {
      const amps = 100 * cF; // load current that gives about 1 V peak-to-peak ripple
      const per = amps >= 1 ? `${Number(amps.toFixed(2))} A` : `${Math.round(amps * 1000)} mA`;
      sections.push({
        heading: `Ripple: how much load ${C} µF can carry`,
        paras: [
          `After a full-wave bridge on 50 Hz mains the capacitor is recharged 100 times a second, and the peak-to-peak ripple is roughly ΔV ≈ I ÷ (2 × 50 Hz × C). With ${C} µF that is about 1 V of ripple for every ${per} of load current, so doubling the capacitance halves the ripple.`,
          `The capacitor's ripple-current rating, which depends on the series, must also cover the load, so tell us your load current when you ask for a quote.`,
        ],
      });
      faqs.push({
        q: `How much ripple does a ${C}uF capacitor give?`,
        a: `After a 50 Hz full-wave bridge, roughly 1 V peak-to-peak for every ${per} of load current (ΔV ≈ I ÷ (2 × 50 Hz × C)). Check the capacitor's ripple-current rating as well.`,
      });
    }

    const energy = 0.5 * cF * V * V;
    if (energy >= 1) {
      sections.push({
        heading: `Stored energy at ${V} V`,
        paras: [
          `Charged to ${V} V, ${C} µF stores about ${Number(energy.toPrecision(2))} J (E = ½CV²). Shorted, that is enough to make a spark and damage tools or test probes, so discharge it through a resistor before handling or testing the board.`,
        ],
      });
    }

    sections.push({
      heading: `What sets the price of a ${C} µF ${V} V capacitor`,
      paras: [
        'Electrolytic capacitors with the same capacitance and voltage can differ a lot in price. The main factors are the temperature rating (85 °C or 105 °C), the rated life in hours at that temperature, the ripple-current and ESR rating (low-ESR types for switch-mode supplies cost more), the can size and lead spacing, the maker and the order quantity.',
        'For an exact price, send the quantity with any limits your design has: temperature rating, life, ripple current, maximum diameter and height, and lead spacing. We reply within 24 hours.',
      ],
    });
    faqs.push({
      q: `What affects the price of a ${C}uF ${V}V capacitor?`,
      a: 'Mainly the temperature rating (85 °C or 105 °C), rated life, ripple-current and ESR rating, can size and lead spacing, maker and quantity. Send these with your quantity and we will reply within 24 hours.',
    });

    p.guide = { sections, sources: [] };
    p.faqs = [...(p.faqs || []), ...faqs];
    n++;
  }
  return n;
}

// IC family pages (content/ic) are not in the product list, so links to them are checked here.
const FAMILY_URLS = new Set(icFamilies.map(f => f.url));
const pageExists = (slugs, slug) => slugs.has(slug) || FAMILY_URLS.has(`/product/${slug}`);

// Switches and relays: the catalog pages list only the configuration and rating, so these
// sections explain what those mean and how to apply them. They state nothing about a specific
// maker's part beyond the page's own listed rating, and point buyers to the maker's datasheet
// for figures that differ between makes (DC ratings, coil resistance, travel, contact plating).

const POLE_ROWS = {
  spst: ['SPST: single pole, single throw', 'One circuit, switched on or off. Usually 2 terminals.'],
  spdt: ['SPDT: single pole, double throw', 'One common terminal connected to either of two others: a changeover. Usually 3 terminals.'],
  dpst: ['DPST: double pole, single throw', 'Two separate circuits switched on or off together. Usually 4 terminals.'],
  dpdt: ['DPDT: double pole, double throw', 'Two separate changeover circuits operated together. Usually 6 terminals.'],
  dp3t: ['DP3T: double pole, triple throw', 'Two circuits, each connected to one of three terminals, one per switch position. Usually 8 terminals.'],
};
const POLE_MEANING = {
  spst: 'single pole, single throw: it switches one circuit on or off',
  spdt: 'single pole, double throw: one common terminal connects to either of two others, so it changes a circuit over between two paths',
  dpst: 'double pole, single throw: it switches two separate circuits on or off together, such as both wires of a mains supply',
  dpdt: 'double pole, double throw: two separate changeover circuits operated by the same actuator',
  dp3t: 'double pole, triple throw: two separate circuits, each connected to one of three terminals depending on the switch position',
};
const MAINS_V = 230;

function ratingParas(amps, volts) {
  const paras = [];
  if (volts >= 250) {
    paras.push(`${amps} A ${volts} V AC is the contact rating: the switch can make and break ${amps} A in a circuit of up to ${volts} V AC. India's ${MAINS_V} V AC mains is within it.`);
  } else {
    paras.push(`${amps} A ${volts} V AC is the contact rating: the switch can make and break ${amps} A in a circuit of up to ${volts} V AC. India's mains supply is ${MAINS_V} V AC, above this rating, so do not use it to switch ${MAINS_V} V mains. For mains, choose a switch rated 250 V AC.`);
  }
  paras.push('The rating is for resistive loads such as heaters. Motors, transformers, lamps and the input capacitors of power supplies draw a surge at switch-on several times their running current, so leave a margin above the running current for these loads.');
  paras.push('An AC rating does not cover DC. A DC arc does not stop at a current zero the way an AC arc does, so the DC rating of the same switch, where the maker gives one, is much lower. Ask for the DC rating before using it on a battery or DC supply.');
  return paras;
}

export function addSwitchGuides(products) {
  const bySlug = new Set(products.map(p => p.fullSlug));
  const link = (slug, label) => (bySlug.has(slug) ? { href: `/product/${slug}`, label } : null);
  let n = 0;
  for (const p of products) {
    if (p.category !== 'switch') continue;
    const id = p.id || '';
    const sections = [];
    const faqs = [];
    let m;

    if ((m = /^toggle-switch-(spst|spdt|dpst|dpdt)-(\d+)a-(\d+)vac$/.exec(id))) {
      const [, type, a, v] = m; const T = type.toUpperCase(); const amps = Number(a); const volts = Number(v);
      // The brief's text mixed up poles and positions, and offered 125 V AC parts for mains switching.
      p.longDescription = String(p.longDescription || '')
        .replace('provides a positive mechanical latch between ON and OFF (or multiple positions for multi-pole variants)', 'latches in each position, so the lever shows the switch state at a glance');
      if (volts < 250) {
        p.longDescription = p.longDescription.replace('It is built for mains power switching, equipment control panels, and industrial machine enclosures where a durable, visible switch position is required.', `It suits equipment control panels and machine enclosures where a durable, visible switch position is required, on circuits up to ${volts} V AC.`);
        p.shortDescription = String(p.shortDescription || '').replace('for mains power switching and equipment control panels', `for equipment control panels and circuits up to ${volts} V AC`);
        p.applications = `Equipment control panels and machine enclosures, on circuits up to ${volts} V AC`;
      }
      p.faqs = (p.faqs || []).map(f => (f.q === 'Is this switch suitable for mains power switching?'
        ? { q: `Is this switch suitable for ${MAINS_V} V mains?`, a: volts >= 250
          ? `Yes. It is rated ${amps} A at ${volts} V AC, which covers India's ${MAINS_V} V mains, as long as the load current, including any switch-on surge, stays within ${amps} A.`
          : `No. It is rated ${amps} A at ${volts} V AC, below India's ${MAINS_V} V mains. For mains switching choose a toggle switch rated 250 V AC.` }
        : f));
      sections.push({
        heading: `What ${T} means on a toggle switch`,
        paras: [`${T} stands for ${POLE_MEANING[type]}. The table shows the four common configurations.`,
          (type === 'spdt' || type === 'dpdt') ? `${T} toggle switches are made as ON-ON (two positions) or ON-OFF-ON (with a centre off position). Say which one you need when you order.` : ''].filter(Boolean),
        rows: ['spst', 'spdt', 'dpst', 'dpdt'].map(k => POLE_ROWS[k]),
        note: type === 'dpst' ? 'A DPST switch breaks both supply wires at once, so it suits a main on/off switch that must isolate both line and neutral.' : (type === 'spst' ? 'An SPST switch breaks one wire only: on mains, wire it in the line (phase) conductor, not the neutral.' : ''),
      });
      sections.push({
        heading: `Reading the ${amps}A ${volts}VAC rating`,
        paras: ratingParas(amps, volts),
        links: volts < 250 ? [link(`switch/toggle-switch-${type}-3a-250vac`, `${T} toggle switch, 3A 250VAC`)].filter(Boolean) : [],
      });
      faqs.push({ q: `What does ${T} mean on a toggle switch?`, a: `${T} stands for ${POLE_MEANING[type]}.` });
    } else if ((m = /^rocker-switch-(spst|dpst)-(\d+)a-(\d+)vac-(non-illuminated|illuminated)$/.exec(id))) {
      const [, type, a, v, lit] = m; const T = type.toUpperCase(); const amps = Number(a); const volts = Number(v);
      sections.push({
        heading: `${T} rocker switch: what it switches`,
        paras: [`${T} stands for ${POLE_MEANING[type]}.`,
          type === 'dpst' ? 'Because it breaks both supply wires at once, a DPST rocker suits the main on/off switch of mains equipment, where both line and neutral should be disconnected.' : 'An SPST rocker breaks one wire only. On mains, wire it in the line (phase) conductor, not the neutral, so the equipment is not live when switched off.',
          lit === 'illuminated' ? 'An illuminated rocker has a lamp that lights when the switch is on. Illuminated versions can have an extra terminal for the lamp, and the lamp is made for one supply voltage, so check the wiring diagram before connecting.' : ''].filter(Boolean),
        rows: ['spst', 'dpst'].map(k => POLE_ROWS[k]),
      });
      sections.push({ heading: `Reading the ${amps}A ${volts}VAC rating`, paras: ratingParas(amps, volts) });
      faqs.push({ q: `What is the difference between SPST and DPST rocker switches?`, a: 'An SPST rocker switches one circuit (one wire); a DPST rocker switches two circuits together, so it can disconnect both line and neutral of a mains supply.' });
      faqs.push({ q: `Can I use this rocker switch on ${MAINS_V}V mains?`, a: `Yes. It is rated ${amps} A at ${volts} V AC, which covers India's ${MAINS_V} V mains, as long as the load current, including any switch-on surge, stays within ${amps} A.` });
    } else if ((m = /^slide-switch-(spst|spdt|dpdt|dp3t)-(tht|smd)$/.exec(id))) {
      const [, type, mount] = m; const T = type.toUpperCase();
      sections.push({
        heading: `What ${T} means on a slide switch`,
        paras: [`${T} stands for ${POLE_MEANING[type]}.`],
        rows: ['spst', 'spdt', 'dpdt', 'dp3t'].map(k => POLE_ROWS[k]),
      });
      sections.push({
        heading: 'Where a slide switch fits',
        paras: [
          'Miniature PCB slide switches are made for signal and low-power circuits: power on/off on battery devices, choosing between two supplies, or setting a mode. Their contact ratings are usually a few hundred milliamps at a low DC voltage, so do not use one to switch mains, and check the rating of the exact switch before putting it in a power path.',
          mount === 'smd' ? 'The SMD version is placed and reflow-soldered with the rest of an SMT assembly. Through-hole versions are anchored more strongly, which helps where the switch is operated often.' : 'The through-hole version is anchored more strongly in the board than an SMD switch, which helps where the switch is operated often. SMD versions suit fully surface-mount assemblies.',
        ],
        links: [link(`switch/slide-switch-${type}-${mount === 'smd' ? 'tht' : 'smd'}`, `${T} slide switch (${mount === 'smd' ? 'THT' : 'SMD'})`)].filter(Boolean),
      });
      faqs.push({ q: `What does ${T} mean on a slide switch?`, a: `${T} stands for ${POLE_MEANING[type]}.` });
    } else if ((m = /^limit-switch-(pin-plunger|short-lever|long-lever|roller-lever)-(\d+)a-(\d+)vac$/.exec(id))) {
      const [, act, a, v] = m; const amps = Number(a); const volts = Number(v);
      const ACT = { 'pin-plunger': 'Pin plunger', 'short-lever': 'Short lever', 'long-lever': 'Long lever', 'roller-lever': 'Roller lever' };
      p.faqs = (p.faqs || []).map(f => (f.q === 'What is this switch commonly used for?'
        ? { q: f.q, a: 'End-stop detection and position sensing in 3D printers, CNC machines, vending equipment and automation. For machine guards and emergency stops, use a safety switch with positive-opening contacts instead.' }
        : f));
      sections.push({
        heading: 'Choosing the actuator',
        paras: [`This switch has a ${ACT[act].toLowerCase()} actuator. A lever lowers the force needed to operate the switch and increases its travel; a longer lever does more of both but is less precise about where the switch operates.`],
        rows: [
          ['Pin plunger', 'Short, precise travel in a straight line. Needs the most force, and the moving part must press squarely on the pin.'],
          ['Short lever', 'Less force and more travel than the pin plunger.'],
          ['Long lever', 'The least force and the most travel; the least precise operating position.'],
          ['Roller lever', 'For cams, slides and doors that move across the switch: the roller cuts wear and side load on the lever.'],
        ],
        links: Object.keys(ACT).filter(k => k !== act).map(k => link(`switch/limit-switch-${k}-${a}a-${v}vac`, `${ACT[k]} limit switch, ${a}A ${v}VAC`)).filter(Boolean),
      });
      sections.push({
        heading: 'Setting it up: travel figures and terminals',
        paras: [
          'Datasheets give four travel figures. Operating force is the force needed to operate the switch. Pretravel is the movement from rest to the point where the contacts change over. Overtravel is the further movement allowed after that point. Movement differential is the gap between the operate and release points. Set the stop so the actuator passes the operating point but stays within the overtravel: pushing past it can damage the switch.',
          'The SPDT contacts have three terminals: COM, NO (normally open) and NC (normally closed). At rest COM connects to NC; when the switch is pressed COM connects to NO. Many machine controllers wire end-stops through the NC contact, so a broken wire reads the same as a triggered stop and the machine halts.',
          'A standard micro limit switch is not made for machine guarding. For guard doors and emergency stops, use a safety switch with positive-opening (direct opening action) contacts.',
        ],
      });
      sections.push({
        heading: `Reading the ${amps}A ${volts}VAC rating`,
        paras: [
          `${amps} A ${volts} V AC is the contact rating for resistive loads, and India's ${MAINS_V} V mains is within it. Motors and solenoids, or any DC load, allow less current: ask for the maker's ratings for those loads.`,
          'When the switch feeds a microcontroller or PLC input it carries only a few milliamps, and contacts built for amps may not make reliable contact at such low currents. For logic-level signals, ask for a switch with gold-plated or low-current contacts.',
        ],
      });
      faqs.push({ q: 'What do NO and NC mean on a limit switch?', a: 'NC (normally closed) is connected to COM when the switch is not pressed; NO (normally open) connects to COM when it is pressed.' });
    }

    if (!sections.length) continue;
    p.guide = { sections, sources: [] };
    p.faqs = [...(p.faqs || []), ...faqs];
    n++;
  }
  return n;
}

export function addRelayGuides(products) {
  const bySlug = new Set(products.map(p => p.fullSlug));
  const uln = pageExists(bySlug, 'integrated-circuit/uln2003') ? { href: '/product/integrated-circuit/uln2003', label: 'ULN2003 relay driver' } : null;
  let n = 0;
  for (const p of products) {
    if (p.category !== 'relay') continue;
    const m = /^relay-(spdt|dpdt)-(\d+)v-(\d+)a-(\d+)vac-(thtpcb|pluginsocket)$/.exec(p.id || '');
    if (!m) continue;
    const [, type, cv, a, v, mount] = m; const T = type.toUpperCase(); const amps = Number(a); const volts = Number(v);
    const sections = [];
    sections.push({
      heading: `What ${cv}V, ${amps}A and ${volts}VAC mean on this relay`,
      paras: [`A relay has two separate ratings: the coil voltage, which operates it, and the contact rating, which is what it can switch. This one works from a ${cv} V coil and switches up to ${amps} A at ${volts} V AC.`],
      rows: [
        [`Coil: ${cv} V`, `The voltage that operates the relay. Much less may not pull it in reliably, and much more overheats the coil. The coil current is the coil voltage divided by the coil resistance given in the maker's datasheet.`],
        [`Contacts: ${amps} A ${volts} V AC`, `The most the contacts may switch for a resistive load at up to ${volts} V AC. India's ${MAINS_V} V mains is within it.`],
        [`Configuration: ${T}`, type === 'dpdt' ? 'Two independent changeover contacts, each with COM, NO and NC, operated together. Usually 8 pins, counting the two coil pins.' : 'One changeover contact with COM, NO and NC terminals. Usually 5 pins, counting the two coil pins.'],
        [mount === 'thtpcb' ? 'Mount: through-hole PCB' : 'Mount: plug-in socket', mount === 'thtpcb' ? 'Soldered into the board.' : 'Plugs into a matching socket, so the relay can be replaced in the field without soldering.'],
      ],
    });
    sections.push({
      heading: 'Driving the coil from a microcontroller',
      paras: [
        'A microcontroller pin usually cannot supply enough current for a relay coil. Switch the coil with an NPN transistor or a logic-level MOSFET, or with a driver IC such as the ULN2003.',
        'Fit a diode across the coil, cathode to the positive supply, to absorb the voltage spike when the coil turns off; without it the spike can destroy the transistor. The diode makes the contacts release a little more slowly. Where fast release matters, a Zener diode in series with it shortens the delay.',
      ],
      links: uln ? [uln] : [],
    });
    sections.push({
      heading: 'Loads that need a margin',
      paras: [
        `The ${amps} A rating is for resistive loads such as heaters. Motors, compressors, transformers, lamps and switch-mode power supplies draw a surge at switch-on, and inductive loads arc when the contacts open, so choose a relay rated well above the running current for these loads.`,
        `A ${volts} V AC rating does not cover ${volts} V DC. DC ratings for the same contacts are usually much lower, so check the relay's DC rating before switching a DC load.`,
      ],
    });
    p.guide = { sections, sources: [] };
    p.faqs = [...(p.faqs || []),
      { q: 'Do I need a diode across the relay coil?', a: 'Yes, when you switch the coil with a transistor or MOSFET: fit a diode across the coil, cathode to the positive side, to absorb the turn-off spike. Driver ICs such as the ULN2003 include these diodes; connect the driver\'s COM pin to the relay supply.' },
      { q: `Can this relay switch ${MAINS_V}V mains?`, a: `Yes, for loads up to ${amps} A at ${MAINS_V} V AC: its contacts are rated ${amps} A at ${volts} V AC. Allow a margin for motors, lamps and other loads with a switch-on surge.` },
    ];
    n++;
  }
  return n;
}

// Zener diodes: the catalog lists each Zener by voltage, package and power. DO-41 (1 W) pages get
// the JEDEC 1N4728A-1N4764A limits from Microchip's datasheet and SOD-123 (500 mW) pages get
// onsemi's MMSZ52xxB limits, both from content/zener-reference.json; SOD-323 (0.3 W) pages have
// no matching reference series there and get the general sections only.
const E24 = [1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1];
// Largest E24 value at or below x (so the current is at least the design value).
const e24Below = (x) => {
  const dec = 10 ** Math.floor(Math.log10(x));
  const m = x / dec;
  const v = [...E24].reverse().find(e => e <= m + 1e-9) || 1.0;
  return Number((v * dec).toPrecision(2));
};
const fmtW = (w) => (w >= 1 ? `${num(w)} W` : `${Math.round(w * 1000)} mW`);
const fmtP = (w) => `${Number(w.toFixed(w < 0.1 ? 3 : 2))} W`;
const fmtR = (r) => (r >= 1000 ? `${num(r / 1000)} kΩ` : `${num(r)} Ω`);
const ZENER_PKG = { 'do-41': 'DO-41', 'sod-123': 'SOD-123', 'sod-323': 'SOD-323' };
const ZENER_POWER = { 'do-41': 1, 'sod-123': 0.5, 'sod-323': 0.3 };
const zSlug = (v) => String(v).replace('.', 'p');

// Worked resistor example: 10 mA load plus 5 mA left in the Zener, from the smallest common
// supply with enough headroom. Shown only when the no-load dissipation stays within half the rating.
function zenerExample(V, P) {
  const vin = [5, 9, 12, 15, 24, 36, 48].find(s => s >= V + 1.5 && s >= 1.3 * V);
  if (!vin) return null;
  const R = e24Below((vin - V) / 0.015);
  const iz = (vin - V) / R; // no-load Zener current, A
  const pz = V * iz;
  if (pz > 0.5 * P) return null;
  const pr = (vin - V) * iz;
  const rw = [0.25, 0.5, 1, 2].find(w => w >= 2 * pr);
  return { vin, R, izmA: Number((iz * 1000).toFixed(1)), pz, pr, rw };
}

export function addZenerGuides(products, ref) {
  const slugs = new Set(products.map(p => p.fullSlug));
  let n = 0;
  for (const p of products) {
    if (p.category !== 'zener-diode') continue;
    const m = /^zener-(\d+(?:p\d+)?)v-(do-41|sod-123|sod-323)-diode$/.exec(p.id || '');
    if (!m) continue;
    const V = Number(m[1].replace('p', '.'));
    const pkgKey = m[2];
    const PKG = ZENER_PKG[pkgKey];
    const P = parseFloat(p.specs?.['Power Rating']) || ZENER_POWER[pkgKey];
    const Pw = fmtW(P);
    const sections = [];
    const faqs = [];
    const sources = [];

    const others = Object.keys(ZENER_PKG).filter(k => k !== pkgKey)
      .map(k => ({ slug: `diode/zener-${zSlug(V)}v-${k}-diode`, k }))
      .filter(o => slugs.has(o.slug))
      .map(o => ({ href: `/product/${o.slug}`, label: `${num(V)}V Zener, ${ZENER_PKG[o.k]} (${fmtW(ZENER_POWER[o.k])})` }));
    sections.push({
      heading: `What the ${num(V)} V and ${Pw} ratings mean`,
      paras: [
        `${num(V)} V is the nominal Zener voltage (VZ): the voltage the diode holds across itself when reverse current flows through it, measured at a stated test current (IZT). ${Pw} is the most power it may dissipate, VZ multiplied by the Zener current, under the board and temperature conditions its datasheet states.`,
        'A Zener works in reverse: connect the cathode, marked by the band, to the positive side. In the forward direction it conducts like an ordinary diode.',
      ],
      links: others,
    });

    const series = ref.series[pkgKey];
    const r = series?.rows[num(V)];
    if (r) {
      const src = ref.sources[series.source];
      sources.push(src);
      if (pkgKey === 'do-41') {
        const [part, vz, izt, zzt, ir, vr, izm, zzk, izk, is] = r;
        const lo = Number((vz * 0.95).toFixed(2)), hi = Number((vz * 1.05).toFixed(2));
        sections.push({
          heading: `${part} reference values (DO-41, 1 W)`,
          paras: [`The 1N4728A to 1N4764A series is JEDEC registered, so several makers build it to the same limits. The ${num(V)} V part is the ${part}. Its limits from Microchip's datasheet:`],
          rows: [
            ['Zener voltage, VZ', `${num(vz)} V ±5% (about ${lo} to ${hi} V) at IZT`],
            ['Test current, IZT', `${num(izt)} mA`],
            ['Dynamic impedance, ZZT at IZT', `${num(zzt)} Ω max`],
            ['Knee impedance, ZZK', `${num(zzk)} Ω max at ${num(izk)} mA`],
            ['Reverse leakage, IR', `${num(ir)} µA max at ${num(vr)} V`],
            ['Maximum regulator current, IZM', `${num(izm)} mA at 50 °C ambient`],
            ['Surge current, IS', `${num(is)} mA, 1/120 s pulse`],
            ['Forward voltage, VF', ref.notes['do-41'].vf],
            ['Power', ref.notes['do-41'].power],
          ],
          note: `In Microchip's numbering, the A suffix means ±5%, no suffix ±10%, C ±2% and D ±1%. These are reference limits for the registered part: our ${num(V)} V 1 W Zener is listed by voltage, so tell us the make and tolerance you need when you ask for a quote.`,
        });
        faqs.push({ q: `What is the tolerance of a ${num(V)}V zener diode?`, a: `The common 1 W part, the ${part}, is ±5%: about ${lo} to ${hi} V at its ${num(izt)} mA test current. ±2% and ±1% versions are made too; ask for them by suffix.` });
      } else {
        const [part, vmin, vz, vmax, izt, zzt, zzk, izk, ir, vr] = r;
        sections.push({
          heading: `${part} reference values (SOD-123, 500 mW)`,
          paras: [`onsemi's MMSZ52xxB series is a common 500 mW SOD-123 Zener range; the ${num(V)} V part is the ${part}. Its limits from onsemi's datasheet:`],
          rows: [
            ['Zener voltage, VZ', `${num(vmin)} to ${num(vmax)} V (${num(vz)} V nominal, ±5%) at IZT`],
            ['Test current, IZT', `${num(izt)} mA`],
            ['Dynamic impedance, ZZT at IZT', `${num(zzt)} Ω max`],
            ['Knee impedance, ZZK', `${num(zzk)} Ω max at ${num(izk)} mA`],
            ['Reverse leakage, IR', `${num(ir)} µA max at ${num(vr)} V`],
            ['Forward voltage, VF', ref.notes['sod-123'].vf],
            ['Power', ref.notes['sod-123'].power],
          ],
          note: `The B suffix means ±5%. These are reference limits for onsemi's part: our ${num(V)} V SOD-123 Zener is listed by voltage, so tell us the make and tolerance you need when you ask for a quote.`,
        });
        faqs.push({ q: `What is the tolerance of a ${num(V)}V zener diode?`, a: `The common 500 mW SOD-123 part, onsemi's ${part}, is ±5%: ${num(vmin)} to ${num(vmax)} V at its ${num(izt)} mA test current.` });
      }
    }

    const ex = zenerExample(V, P);
    const resistorParas = [
      'A Zener needs a resistor between the supply and the diode to set its current. Size it for the lowest supply voltage and the highest load current: R = (VIN − VZ) ÷ (IL + IZ), where IZ is the least current you want left in the Zener, a few milliamps and well above its knee current.',
      'Then check the worst case. With the load disconnected and the supply at its highest, all the current flows through the Zener, which dissipates VZ times that current. Keep it well inside the power rating, which applies only under the conditions the datasheet gives.',
    ];
    if (ex) {
      resistorParas.push(`Example: from a ${ex.vin} V supply with a 10 mA load and 5 mA left in the Zener, R = (${ex.vin} − ${num(V)}) V ÷ 15 mA ≈ ${num(Number((((ex.vin - V) / 0.015)).toFixed(0)))} Ω, so use ${fmtR(ex.R)}. With no load the Zener carries about ${num(ex.izmA)} mA and dissipates ${fmtP(ex.pz)}, inside its ${Pw} rating. The resistor dissipates ${fmtP(ex.pr)}, so a ${num(ex.rw)} W resistor is enough.`);
    } else {
      const p10 = V * 0.01;
      resistorParas.push(`At ${num(V)} V, every 10 mA through the Zener dissipates ${fmtP(p10)}${p10 >= P ? `, more than its ${Pw} rating` : `, ${Math.round(100 * p10 / P)}% of its ${Pw} rating`}, so keep the current low or choose a higher-power package.`);
    }
    sections.push({ heading: `Choosing the series resistor for a ${num(V)} V Zener`, paras: resistorParas });
    faqs.push({
      q: `What resistor do I need with a ${num(V)}V zener diode?`,
      a: ex
        ? `R = (VIN − VZ) ÷ (load current + Zener current). For example, from ${ex.vin} V with a 10 mA load and 5 mA left in the Zener, use ${fmtR(ex.R)}; with no load the Zener then dissipates ${fmtP(ex.pz)}.`
        : `R = (VIN − VZ) ÷ (load current + Zener current). At ${num(V)} V, check the no-load dissipation, VZ times the resistor current, against the ${Pw} rating.`,
    });

    sections.push({
      heading: 'Zener voltage, current and temperature',
      paras: [
        'The voltage is specified at the test current. At lower currents it is a little lower, and close to the knee the voltage becomes soft and noisy. It also drifts with temperature: Zeners below about 5 V fall in voltage as they warm up, those above about 6 V rise, and those between drift least.',
        'For a precise or stable reference, an adjustable shunt reference such as the TL431 holds its voltage far better than a Zener.',
      ],
      links: pageExists(slugs, 'integrated-circuit/tl431') ? [{ href: '/product/integrated-circuit/tl431', label: 'TL431 shunt reference' }] : [],
    });

    p.guide = { sections, sources };
    p.faqs = [...(p.faqs || []), ...faqs];
    n++;
  }
  return n;
}

// Screw terminal blocks: the catalog gives pitch, pin count and orientation only. The sections
// work out how far a near-miss pitch drifts over the row (arithmetic on the listed pitch) and
// give general wiring practice; current, voltage and wire ratings are left to the maker's datasheet.
const TB_NEIGHBOUR = {
  '2.54': { other: 2.5, why: '2.54 mm is 0.1 inch; 2.5 mm is a metric pitch' },
  '3.5': { other: 3.81, why: '3.81 mm is 0.15 inch; 3.5 mm is a metric pitch' },
  '5': { other: 5.08, why: '5.08 mm is 0.2 inch; 5.0 mm is a metric pitch' },
  '5.08': { other: 5.0, why: '5.08 mm is 0.2 inch; 5.0 mm is a metric pitch' },
  '7.5': { other: 7.62, why: '7.62 mm is 0.3 inch; 7.5 mm is a metric pitch' },
};
const mm = (x) => Number(x.toFixed(2)).toString();

export function addTerminalBlockGuides(products) {
  const slugs = new Set(products.map(p => p.fullSlug));
  let n = 0;
  for (const p of products) {
    if (p.category !== 'terminal-block') continue;
    const m = /^terminal-block-(\d+)pin-(\d+)p(\d+)mm-(straight|right-angle)$/.exec(p.id || '');
    if (!m) continue;
    const pins = Number(m[1]);
    const pitch = Number(`${m[2]}.${m[3]}`);
    const pitchLabel = `${m[2]}.${m[3]}`; // as listed: 2.54, 3.5, 5.0, 5.08, 7.5
    const nb = TB_NEIGHBOUR[num(pitch)];
    if (!nb) continue;
    const span = (pins - 1) * pitch;
    const spanOther = (pins - 1) * nb.other;
    const diff = Math.abs(spanOther - span);
    const sections = [];
    const link = (slug, label) => (slugs.has(slug) ? { href: `/product/${slug}`, label } : null);
    const otherPitchSlug = `connector/terminal-block-${pins}pin-${mm(nb.other).replace('.', 'p')}mm-${m[4]}`;
    const otherOrient = m[4] === 'straight' ? 'right-angle' : 'straight';

    sections.push({
      heading: `${pitchLabel} mm pitch: match the footprint exactly`,
      paras: [
        `Pitch is the distance between neighbouring pins, and the PCB footprint must match it exactly. ${nb.why}, and the two are easy to confuse.`,
        `Across this ${pins}-pin block the first and last pins are ${mm(span)} mm apart. On a ${mm(nb.other)} mm footprint they would be ${mm(spanOther)} mm apart, ${mm(diff)} mm ${spanOther > span ? 'more' : 'less'}. ${diff >= 0.3 ? 'That is enough to stop the pins going into the holes.' : 'The error grows with every pin, so on a longer row it soon becomes too large to fit.'} Check the pitch on the PCB drawing before you order.`,
      ],
      links: [link(otherPitchSlug, `${pins}-pin ${mm(nb.other)} mm terminal block`), link(`connector/terminal-block-${pins}pin-${m[2]}p${m[3]}mm-${otherOrient}`, `${pins}-pin ${pitchLabel} mm, ${otherOrient === 'straight' ? 'straight' : 'right-angle'}`)].filter(Boolean),
    });
    sections.push({
      heading: 'Wire entry and ratings',
      paras: [
        'Blocks are made with the wire entering parallel to the board or at right angles to it, and makers name these versions differently. The direction decides where the cable runs and how a screwdriver reaches the screws, so check the drawing against your enclosure, and tell us the wire direction you need when you order.',
        `Current and voltage ratings and the wire size range depend on the maker and the series. Larger pitches generally carry more current and take thicker wire${pitch < 3 ? ', and small pitches such as 2.54 mm are made for low-voltage, low-current wiring' : ''}. For mains wiring, also check the block's rated voltage and the creepage and clearance distances your safety standard requires. Send your current, voltage and wire size and we quote a block rated for them.`,
      ],
    });
    sections.push({
      heading: 'Wiring a screw terminal',
      paras: [
        'Strip the wire to the length in the maker\'s datasheet: too long leaves bare copper outside the block, too short and the clamp grips the insulation.',
        'On stranded wire, crimp a ferrule so that every strand is held. Do not tin stranded wire with solder before clamping it: solder creeps under the clamp pressure and the joint works loose.',
        'Tighten to the torque the datasheet gives, and put one wire in each clamp unless the datasheet allows two.',
      ],
    });

    p.guide = { sections, sources: [] };
    p.faqs = [...(p.faqs || []), {
      q: `Is a ${pitchLabel}mm terminal block the same as ${mm(nb.other)}mm?`,
      a: `No. ${nb.why}. Over this ${pins}-pin block the end pins would be ${mm(diff)} mm out on a ${mm(nb.other)} mm footprint, so order the pitch your PCB was drawn for.`,
    }];
    n++;
  }
  return n;
}
