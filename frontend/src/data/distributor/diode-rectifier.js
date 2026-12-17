// Diode and rectifier distributor page.
// Part figures: onsemi 1N4001-1N4007, 1N5817-1N5819, 1N914/1N4148, MUR120-MUR160, 1N5221B-1N5252B,
// BZX79 and MMSZ5221B series datasheets; STMicroelectronics P6KE datasheet; Diodes Incorporated
// SMBJ5.0(C)A-SMBJ200A datasheet.
export default {
  slug: 'diode-rectifier-distributor',
  categorySlug: 'diode',
  title: 'Diode and Rectifier Distributor in India: Rectifier, Schottky, Zener and TVS Diodes',
  metaTitle: 'Diode & Rectifier Distributor India: Zener, TVS | Mirai',
  metaDescription: 'Diode and rectifier distributor in India: rectifier, ultrafast, Schottky, zener and TVS diodes and bridge rectifiers, with authorized onsemi and ST lines.',
  h1: 'Diode and Rectifier Distributor in India: Rectifier, Schottky, Zener and TVS Diodes',
  author: 'Mirai Technical Sourcing Team',
  updatedDate: '2026-12-17',
  intro: "Mirai Technologies supplies diodes and rectifiers to manufacturers across India: standard and ultrafast rectifiers, Schottky diodes, zener and TVS diodes, small-signal switching diodes and bridge rectifiers. onsemi and STMicroelectronics are authorized lines for us, and we also source diodes from other global makers for part numbers outside those lines, in bulk packs, ammo packs or tape and reel with a GST invoice.",
  sections: [
    {
      heading: 'Diode Types We Supply',
      content: 'Diodes look alike but are built for very different jobs. The figures below are from the makers\' datasheets for common parts in each group.',
      table: {
        columns: ['Type', 'Example parts', 'Key datasheet figures', 'Typical use'],
        rows: [
          ['Standard rectifier', '1N4001 to 1N4007 (onsemi)', '50 to 1000 V, 1 A, 30 A one-cycle surge; 1N4007 VF ≤ 1.1 V at 1 A', 'Mains rectification, reverse-polarity protection'],
          ['Ultrafast rectifier', 'MUR120 to MUR160 (onsemi)', 'Up to 600 V, 1 A; MUR160 trr ≤ 75 ns (IF = 1 A, 50 A/µs)', 'SMPS outputs, snubbers and clamps'],
          ['Schottky', '1N5817 to 1N5819 (onsemi, ST)', '20 to 40 V, 1 A; 1N5819 VF ≤ 0.6 V at 1 A', 'Low-voltage SMPS outputs, buck catch diodes, OR-ing'],
          ['Small-signal switching', '1N4148 (onsemi)', '100 V, 200 mA, trr 4 ns, DO-35', 'Logic clamps, signal steering'],
          ['Zener', '1N5221B to 1N5252B, BZX79 (DO-35); MMSZ52xx (SOD-123)', '500 mW; 2.4 to 24 V in the 1N52xxB series', 'References, gate and input clamps'],
          ['TVS', 'P6KE (DO-15), SMBJ (SMB)', '600 W peak pulse power (10/1000 µs)', 'Surge and ESD protection of supply and signal lines'],
          ['Bridge rectifier', 'Single-phase bridges in SMD and through-hole packages', 'Four diodes in one body; rating set by package and heatsinking', 'Mains inputs of SMPS, chargers and drives']
        ]
      },
      links: [
        { label: 'Diode catalog', href: '/products/diode' },
        { label: 'TVS diodes', href: '/products/tvs-diode' },
        { label: 'Zener diodes', href: '/products/zener-diode' },
        { label: 'Rectifier and Schottky diodes', href: '/products/rectifier-schottky-diode' }
      ]
    },
    {
      heading: 'TVS Diodes: Why "51 V" Can Mean Two Different Parts',
      content: 'TVS part numbers do not all encode the same voltage. In the SMBJ series the number is the stand-off voltage (VRWM), the highest voltage at which the diode stays off. In the P6KE series the number is the nominal breakdown voltage (VBR), which is above the stand-off voltage. Two parts with the same number can therefore protect very different lines:',
      table: {
        caption: 'Figures from the Diodes Incorporated SMBJ and STMicroelectronics P6KE datasheets; clamping at the stated 10/1000 µs peak pulse current.',
        columns: ['Part', 'Number means', 'Stand-off voltage', 'Breakdown voltage', 'Max clamping voltage'],
        rows: [
          ['SMBJ15A', 'Stand-off', '15 V', '16.7 V min', '24.4 V at 24 A'],
          ['P6KE15A', 'Breakdown', '13 V', '14.3 to 15.8 V', '21.2 V at 28 A'],
          ['SMBJ51A', 'Stand-off', '51 V', '56.7 V min', '82.4 V at 7.3 A'],
          ['P6KE47A', 'Breakdown', '40 V', '44.7 to 49.4 V', '64.8 V at 9.3 A']
        ]
      },
      bullets: [
        'Pick a stand-off voltage at or above the highest normal voltage on the line, including tolerance and ripple.',
        'Check that the maximum clamping voltage at your expected surge current is below what the protected circuit can survive.',
        'In both series a C before the A marks the bidirectional version (P6KE15CA, SMBJ51CA). Use bidirectional parts on AC lines and on signals that swing both ways.',
        'Peak pulse power is rated for a 10/1000 µs pulse: 600 W for both the SMBJ and P6KE series. Shorter pulses can carry more current, longer surges less.',
        'SMA, SMB and SMC are the surface-mount TVS packages in rising power order; DO-15 and DO-201 are the through-hole options.'
      ]
    },
    {
      heading: 'Zener Diodes: Test Current, Tolerance and Temperature',
      content: 'A zener voltage is only meaningful at the test current it was measured at, and different series use different test currents. Two "7.5 V" zeners from onsemi show why:',
      bullets: [
        '1N5236B (DO-35, 500 mW): 7.125 to 7.875 V at a test current of 20 mA.',
        'BZX79C7V5 (DO-35, 500 mW): 7.0 to 7.9 V at a test current of 5 mA. The "7V5" means 7.5 V; the V marks the decimal point.',
        'At a lower current than the test current, the zener voltage is lower; size the series resistor so the zener runs near its test current.',
        'Temperature coefficient changes sign with voltage. In onsemi\'s 1N52xxB table it is negative up to 3.9 V (−0.060 %/°C at 3.9 V), about ±0.030 %/°C at 4.7 to 5.1 V, and positive above that (+0.058 %/°C at 7.5 V).',
        'Power ratings assume a lead or board temperature: the BZX79 is rated 500 mW with the leads at or below 75 °C, and the SOD-123 MMSZ52xx series 500 mW on an FR-4 or FR-5 board.'
      ],
      links: [
        { label: 'Zener diode catalog', href: '/products/zener-diode' }
      ]
    },
    {
      heading: 'Rectifier, Ultrafast and Schottky: Choosing by Recovery and Forward Drop',
      content: 'Reverse recovery and forward voltage decide where each rectifier type belongs:',
      bullets: [
        'Standard rectifiers such as the 1N4007 are made for 50 or 60 Hz mains. In a switching converter their slow recovery causes heat and EMI.',
        'Ultrafast rectifiers such as the MUR160 recover in tens of nanoseconds and suit SMPS outputs, snubbers and clamps at hundreds of volts.',
        'Schottky diodes have almost no reverse-recovery charge and a low forward drop (1N5817: 0.45 V max at 1 A), but low reverse-voltage ratings (40 V for the 1N5819) and higher leakage, which rises with temperature.',
        'For a capacitor-input mains rectifier, check the one-cycle surge rating (IFSM) as well as average current: the switch-on charging current can be many times the running current.'
      ]
    },
    {
      heading: 'Global Diode Sourcing',
      content: 'Generic diode part numbers such as 1N4007, 1N4148 or SMBJ15A are made by many companies worldwide, and parts with the same number are not always identical in surge rating, leakage, recovery or package outline. When sourcing globally:',
      bullets: [
        'Name the maker or makers your design is approved for, or ask us to quote from our authorized onsemi and ST lines.',
        'Compare the datasheet figures that matter in your circuit (surge current, clamping voltage, leakage at temperature, recovery time), not just the part number.',
        'Check the package outline and polarity marking, especially for SMA, SMB and SMC parts, where pad sizes differ slightly between makers.',
        'For production, ask for one maker and consistent date codes per reel or bag.'
      ]
    },
    {
      heading: 'Ordering Diodes in Volume',
      content: 'Diodes are sold in large factory packs, and the packing is part of the order code. onsemi\'s 1N4148, for example, comes in bulk (1N4148), ammo pack (1N4148TA) and tape and reel (1N4148TR); its 1N52xxB zeners ship 5000 to a bulk bag or reel.',
      bullets: [
        'State bulk, ammo pack or tape and reel, depending on your insertion or placement process.',
        'For zener and TVS diodes, give voltage, tolerance and package, and the series if your design depends on it.',
        'List approved makers and any date-code limit in the RFQ.'
      ]
    }
  ],
  packageTableTitle: 'Diode Packages Compared',
  packageTable: [
    { packageType: 'DO-41', mounting: 'Through-hole, axial', powerRating: '1 A rectifiers such as the 1N4001 to 1N4007', typicalUse: 'Mains rectification, polarity protection' },
    { packageType: 'DO-35', mounting: 'Through-hole, axial glass', powerRating: '500 mW zeners (1N52xxB, BZX79), 1N4148', typicalUse: 'Signal diodes, references, clamps' },
    { packageType: 'DO-15', mounting: 'Through-hole, axial', powerRating: '600 W TVS (P6KE series)', typicalUse: 'Surge protection on supply inputs' },
    { packageType: 'SMA / SMB / SMC', mounting: 'Surface mount', powerRating: 'Rising power order; SMB holds 600 W TVS such as the SMBJ series', typicalUse: 'SMD rectifiers, Schottky and TVS diodes' },
    { packageType: 'SOD-123 / SOD-323', mounting: 'Surface mount', powerRating: 'Small-signal and zener diodes (MMSZ52xx: 500 mW on FR-4)', typicalUse: 'Compact boards' },
    { packageType: 'Bridge packages', mounting: 'SMD and through-hole', powerRating: 'Four diodes in one body; larger types need a heatsink', typicalUse: 'Mains input rectification' }
  ],
  featuredParts: [
    { partNumber: '1N4007', specs: '1000 V, 1 A, 30 A surge, VF ≤ 1.1 V at 1 A, DO-41', brand: 'onsemi', application: 'Mains rectification' },
    { partNumber: '1N5819', specs: 'Schottky 40 V, 1 A, VF ≤ 0.6 V at 1 A', brand: 'onsemi / STMicroelectronics', application: 'Low-voltage SMPS outputs' },
    { partNumber: '1N4148', specs: '100 V, 200 mA, trr 4 ns, DO-35', brand: 'onsemi', application: 'Signal switching and clamps' },
    { partNumber: 'MUR160', specs: 'Ultrafast 600 V, 1 A, trr ≤ 75 ns', brand: 'onsemi', application: 'SMPS snubbers and clamps' },
    { partNumber: 'P6KE15A', specs: 'TVS 600 W, 13 V stand-off, 14.3 to 15.8 V breakdown, DO-15', brand: 'STMicroelectronics', application: '12 V supply protection' },
    { partNumber: '1N5236B', specs: 'Zener 7.5 V (7.125 to 7.875 V at 20 mA), 500 mW, DO-35', brand: 'onsemi', application: 'References and clamps' }
  ],
  faqs: [
    {
      q: 'Why choose a Schottky diode over a standard silicon rectifier?',
      a: 'A Schottky diode has a lower forward drop (the 1N5819 is specified at 0.6 V maximum at 1 A, against 1.1 V for the 1N4007) and almost no reverse-recovery charge, which suits high-frequency SMPS. Its reverse-voltage rating is lower and its leakage higher, so it is not a direct replacement for a mains rectifier.'
    },
    {
      q: 'What does "TVS 51 V" mean?',
      a: 'It depends on the series. An SMBJ51A has a 51 V stand-off voltage and starts to break down at 56.7 V minimum; in the P6KE series the number is the nominal breakdown voltage, so the stand-off voltage is lower. Check which voltage your circuit needs before ordering.'
    },
    {
      q: 'What is the difference between unidirectional and bidirectional TVS diodes?',
      a: 'A unidirectional TVS clamps in one direction and conducts like a normal diode in the other; it suits DC lines. A bidirectional TVS (C in the part number, such as P6KE15CA) clamps both ways and suits AC lines and signals that swing above and below ground.'
    },
    {
      q: 'Which 7.5 V zener should I order?',
      a: 'Pick by power, package and test current. The onsemi 1N5236B is a 500 mW DO-35 part specified at 20 mA; the BZX79C7V5 is a 500 mW DO-35 part specified at 5 mA; the MMSZ52xx series is the SOD-123 surface-mount option. Higher-power zeners in DO-41 and SMD packages are also available.'
    },
    {
      q: 'Can I replace a 1N4007 with a 1N5819?',
      a: 'Only in low-voltage circuits. The 1N5819 is rated for 40 V reverse voltage against 1000 V for the 1N4007, so it cannot be used on mains or other high-voltage lines.'
    },
    {
      q: 'Do you supply diodes in bulk and on tape and reel?',
      a: 'Yes. Through-hole diodes come in bulk bags or ammo packs and surface-mount diodes on tape and reel. State the packing in your RFQ because it is part of the order code.'
    }
  ],
  related: [
    { label: 'TVS diode catalog', href: '/products/tvs-diode' },
    { label: 'Zener diode catalog', href: '/products/zener-diode' },
    { label: 'Voltage regulator distributor', href: '/voltage-regulator-distributor' },
    { label: 'Power MOSFET distributor', href: '/mosfet-distributor' }
  ],
  sources: [
    'onsemi 1N4001-1N4007, 1N5817-1N5819, 1N914/1N4148 and MUR120-MUR160 datasheets',
    'onsemi 1N5221B-1N5252B, BZX79 and MMSZ5221B series zener datasheets',
    'STMicroelectronics P6KExxA / P6KExxCA datasheet',
    'Diodes Incorporated SMBJ5.0(C)A - SMBJ200A datasheet'
  ]
};
