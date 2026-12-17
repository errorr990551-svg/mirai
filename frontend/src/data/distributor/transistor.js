// Transistor (BJT) distributor page.
// Part figures: onsemi BC546/BC547/BC548, 2N3903/2N3904, P2N2222A, PN2222A, TIP120/TIP122,
// MJD122/NJVMJD122 and MJE2955T/MJE3055T datasheets.
export default {
  slug: 'transistor-distributor',
  categorySlug: 'transistor',
  title: 'Transistor Distributor in India: BJT, Darlington and Power Transistors',
  metaTitle: 'Transistor Distributor India | BJT & Power | Mirai Tech',
  metaDescription: 'Transistor distributor in India for OEM and EMS buyers: small-signal and power BJTs, Darlingtons and complementary pairs, with authorized onsemi and ST lines.',
  h1: 'Transistor Distributor in India: BJT, Darlington and Power Transistors',
  author: 'Mirai Technologies Technical Sourcing Desk',
  updatedDate: '2026-12-17',
  intro: 'Mirai Technologies supplies bipolar junction transistors (BJTs) to manufacturers across India: small-signal NPN and PNP parts, Darlingtons and power transistors in TO-92, SOT-23, DPAK and TO-220 packages. onsemi and STMicroelectronics are authorized lines for us, and production quantities ship in bulk packs, ammo packs, tape and reel or tubes with a GST invoice.',
  sections: [
    {
      heading: 'Transistors We Supply',
      content: 'Most BJT requirements fall into four groups. Within each group, parts from different makers often share a part number but not every parameter, so the datasheet of the exact order code is what counts.',
      bullets: [
        'Small-signal NPN and PNP: the BC547/BC557 family, 2N3904/2N3906 and PN2222A, for relay, LED and logic-level drivers and for amplifier stages.',
        'Surface-mount versions: BC847/BC857 and MMBT3904/MMBT3906 in SOT-23 are the SMD counterparts of the BC547/BC557 and 2N3904/2N3906 families.',
        'Darlingtons: TIP120/TIP122 (NPN) with their PNP complements TIP125/TIP127, and the MJD122 in DPAK, for solenoid, relay and lamp drivers where base drive is weak.',
        'Power transistors: complementary pairs such as MJE3055T (NPN) and MJE2955T (PNP), 60 V and 10 A in TO-220, for output stages, linear regulators and motor drivers.'
      ],
      links: [
        { label: 'Transistor catalog', href: '/products/transistor' },
        { label: 'MOSFET distributor', href: '/mosfet-distributor' }
      ]
    },
    {
      heading: 'Choosing a BJT: the Datasheet Lines That Matter',
      content: 'A BJT that looks equivalent on the first page can still fail in your circuit. Check these figures against your operating point:',
      bullets: [
        'VCEO, the collector-emitter voltage with the base open, is the limit to design against. VCBO is higher and is not the working figure. Leave margin for inductive kicks and fit a flyback diode across relay coils.',
        'hFE (DC current gain) is a range that changes with collector current, temperature and VCE. onsemi specifies the BC547 in gain groups at IC = 2 mA, VCE = 5 V: A = 110 to 220, B = 200 to 450, C = 420 to 800. Design for the minimum of the group you buy.',
        'For saturated switching, drive the base hard: datasheets usually state VCE(sat) at IC/IB = 10, a forced gain far below the minimum hFE, so the transistor stays saturated across temperature and part-to-part spread.',
        'Darlingtons trade saturation voltage for gain. The TIP122 has a typical hFE of 2500, but its VCE(sat) can be up to 2.0 V at 3 A, which means up to 6 W of heat at that current. Size the heatsink for it, or consider a logic-level MOSFET.',
        'Power ratings depend on the heatsink: the TIP122 is rated 65 W at a case temperature of 25 °C but only 2 W in free air at 25 °C.',
        'Power BJTs are limited by second breakdown when voltage and current are high at the same time. Check the safe operating area (SOA) curve for linear amplifiers, regulators and current sources.'
      ]
    },
    {
      heading: 'TO-92 Pinouts Are Not Standard',
      content: 'The same TO-92 body is wired differently between part families, and sometimes between versions of the "same" part from one maker. Fitting a substitute without checking the pinout is a common cause of failed builds:',
      table: {
        caption: 'Pin order as given in onsemi datasheets (flat face towards you, leads down, left to right).',
        columns: ['Part', 'Pin 1', 'Pin 2', 'Pin 3'],
        rows: [
          ['BC547 (onsemi)', 'Collector', 'Base', 'Emitter'],
          ['2N3904 (onsemi)', 'Emitter', 'Base', 'Collector'],
          ['PN2222A (onsemi)', 'Emitter', 'Base', 'Collector'],
          ['P2N2222A (onsemi)', 'Collector', 'Base', 'Emitter']
        ]
      },
      paragraphs: [
        'PN2222A and P2N2222A are both 40 V NPN parts in TO-92, yet their pinouts are mirror images. Always check the datasheet of the exact order code before you release a substitute to production.'
      ]
    },
    {
      heading: 'Automotive-Grade Transistors',
      content: "onsemi sells automotive versions of many transistors with an NJV prefix; for example, NJVMJD122 alongside the MJD122 Darlington. onsemi describes these as AEC-Q101 qualified and PPAP capable, for automotive and other applications that need unique site and change-control requirements. Order the NJV code if your customer requires automotive qualification: the commercial part does not carry it."
    },
    {
      heading: 'Complementary Pairs for Push-Pull Stages',
      content: 'Push-pull output stages, H-bridges and class-AB amplifiers need an NPN and a PNP from the same complementary family, so that voltage rating, gain and switching speed are similar on both halves.',
      bullets: [
        'MJE3055T (NPN) and MJE2955T (PNP): 60 V, 10 A, TO-220.',
        'TIP120/TIP121/TIP122 (NPN) and TIP125/TIP126/TIP127 (PNP): Darlington pairs rated 60, 80 and 100 V.',
        'BC547 (NPN) and BC557 (PNP): small-signal pair for drivers and pre-amplifiers.'
      ],
      paragraphs: [
        'When buying for a matched stage, order both halves from the same maker and, where possible, the same date code.'
      ]
    },
    {
      heading: 'Remarked and Recycled Transistors',
      content: 'Popular power and audio transistors are often remarked, and parts pulled from scrapped boards are sold as new in the open market. Watch for:',
      bullets: [
        'Scratched, resurfaced or uneven package tops, and markings that rub off with solvent.',
        'Bent, re-tinned or shortened leads, or solder residue on the leads.',
        'Gain or VCE(sat) far outside the datasheet limits when measured at the datasheet test conditions.',
        'Mixed date codes or lot codes inside one bag, tube or reel.'
      ]
    },
    {
      heading: 'Ordering Transistors in Volume',
      content: 'Small-signal transistors come in several packs, and the packing suffix is part of the order code. The onsemi PN2222A, for example, is sold in bulk (PN2222ABU), ammo pack (PN2222ATA) and tape and reel (PN2222ATF). TO-220 power parts ship in rails, such as 50 per rail for the MJE2955TG.',
      bullets: [
        'Ask for ammo pack or tape and reel if your line uses automatic insertion or placement.',
        'State the gain group (for example BC547B) if your circuit depends on it.',
        'List approved alternatives and any date-code limit in the RFQ.'
      ]
    }
  ],
  packageTableTitle: 'Transistor Packages Compared',
  packageTable: [
    { packageType: 'TO-92', mounting: 'Through-hole', powerRating: 'Small-signal; pinout varies between part families', typicalUse: 'Relay and LED drivers, amplifier stages' },
    { packageType: 'SOT-23', mounting: 'Surface mount', powerRating: 'Small-signal; dissipation set by PCB copper', typicalUse: 'SMD versions of BC547 and 2N3904 families' },
    { packageType: 'DPAK (TO-252)', mounting: 'Surface mount', powerRating: 'MJD122: 100 V Darlington, 20 W class', typicalUse: 'Surface-mount relay, solenoid and lamp drivers' },
    { packageType: 'TO-220', mounting: 'Through-hole', powerRating: 'TIP122: 65 W at TC = 25 °C, 2 W in free air', typicalUse: 'Darlington drivers, complementary output stages' }
  ],
  featuredParts: [
    { partNumber: 'BC547B', specs: 'NPN 45 V, 100 mA, hFE 200–450 at 2 mA, TO-92', brand: 'onsemi', application: 'Small-signal switching and amplification' },
    { partNumber: '2N3904', specs: 'NPN 40 V, 200 mA, TO-92 (E-B-C)', brand: 'onsemi', application: 'General-purpose switching' },
    { partNumber: 'P2N2222A', specs: 'NPN 40 V, 600 mA, TO-92 (C-B-E)', brand: 'onsemi', application: 'Relay and LED drivers' },
    { partNumber: 'TIP122', specs: 'NPN Darlington 100 V, 5 A, 65 W (TC 25 °C), TO-220', brand: 'onsemi', application: 'Solenoid, relay and lamp drivers' },
    { partNumber: 'MJE2955T', specs: 'PNP −60 V, −10 A, TO-220', brand: 'onsemi / STMicroelectronics', application: 'Output stages, paired with MJE3055T', href: '/product/transistor/mje2955t', inCatalog: true },
    { partNumber: 'MJE3055T', specs: 'NPN 60 V, 10 A, TO-220', brand: 'onsemi', application: 'Complement of MJE2955T' }
  ],
  faqs: [
    {
      q: 'What is the difference between NPN and PNP transistors?',
      a: 'An NPN transistor turns on when current flows into the base, with the base held about 0.6 to 0.7 V above the emitter; it usually switches the low side of a load. A PNP transistor turns on when current flows out of the base, with the base below the emitter; it usually switches the high side.'
    },
    {
      q: 'Is BC547 the same as 2N3904?',
      a: 'They are both small-signal NPN transistors and are often interchangeable in simple switching circuits, but their pinouts are reversed (BC547: collector, base, emitter; 2N3904: emitter, base, collector in onsemi datasheets) and their voltage, current and gain ratings differ. Check both before substituting.'
    },
    {
      q: 'What do the A, B and C suffixes on BC547 mean?',
      a: 'They are gain groups. onsemi specifies hFE at IC = 2 mA, VCE = 5 V as 110 to 220 for BC547A, 200 to 450 for BC547B and 420 to 800 for BC547C.'
    },
    {
      q: 'When should I use a Darlington instead of a MOSFET?',
      a: 'A Darlington needs only a small base current, so it suits drivers fed from weak signals, but it saturates at around 1 to 2 V. At high load currents a logic-level MOSFET usually runs much cooler. Darlingtons remain common for relay, solenoid and lamp drivers and in existing designs.'
    },
    {
      q: 'Do you supply automotive-grade (AEC-Q101) transistors?',
      a: 'We can quote automotive order codes from our authorized onsemi line, such as NJV-prefixed parts. Qualification applies only to the automotive code, so specify it exactly on your purchase order.'
    },
    {
      q: 'What packing do transistors come in?',
      a: 'TO-92 parts come in bulk bags, ammo packs or tape and reel; SOT-23 parts on tape and reel; TO-220 parts in rails (tubes). The packing is part of the order code, so state it in your RFQ.'
    }
  ],
  related: [
    { label: 'Power MOSFET distributor', href: '/mosfet-distributor' },
    { label: 'ULN2003 Darlington array', href: '/product/integrated-circuit/uln2003' },
    { label: 'Optocoupler distributor', href: '/optocoupler-distributor' },
    { label: 'Authorized semiconductor brands', href: '/authorized-distributor-brands' }
  ],
  sources: [
    'onsemi BC546B, BC547A/B/C, BC548B/C datasheet',
    'onsemi 2N3903/2N3904, P2N2222A and PN2222A datasheets',
    'onsemi TIP120/TIP121/TIP122 (NPN), TIP125/TIP126/TIP127 (PNP) datasheet',
    'onsemi MJD122/NJVMJD122 datasheet',
    'onsemi and STMicroelectronics MJE2955T/MJE3055T datasheets'
  ]
};
