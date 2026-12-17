// Reference sections for generic product pages, written from makers' datasheets.
//
// TVS diodes: the catalog lists each TVS by its reverse stand-off voltage (VRWM) and package.
// For SMB and SMC this adds the limits of the industry-standard SMBJ/SMCJ part with the same
// stand-off voltage, copied from the datasheets named in content/tvs-reference.json, and for
// DO-15 it explains the two naming schemes buyers meet (stand-off vs P6KE breakdown voltage).
// The page's own product is not claimed to be that maker's part: the values are reference
// limits, and the text asks the buyer to name the make they need.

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
