// Voltage regulator distributor page.
// Part figures: STMicroelectronics L78 datasheet; onsemi MC7800/NCV7800 and LM317 datasheets;
// Texas Instruments LM317, LM1117, LM2596, LM2576, TL431 and MC34063A datasheets.
export default {
  slug: 'voltage-regulator-distributor',
  categorySlug: 'voltage-regulator',
  title: 'Voltage Regulator IC Distributor in India: Linear, LDO and Switching Regulators',
  metaTitle: 'Voltage Regulator Distributor India: LDO & Buck | Mirai',
  metaDescription: 'Voltage regulator distributor and linear regulator wholesaler in India: 78xx, LM317, 1117 LDOs, LM2596 buck and TL431, with authorized TI, ST and onsemi lines.',
  h1: 'Voltage Regulator IC Distributor in India: Linear, LDO and Switching Regulators',
  author: 'Power IC Sourcing Specialist',
  updatedDate: '2026-12-17',
  intro: 'Mirai Technologies supplies linear, low-dropout (LDO) and switching voltage regulator ICs to power-supply and equipment makers across India, with authorized Texas Instruments, STMicroelectronics and onsemi lines. From 78xx and LM317 parts in TO-220 to 1117 LDOs in SOT-223 and LM2596 buck regulators, we quote prototype and wholesale quantities with a GST invoice.',
  sections: [
    {
      heading: 'Regulator Types We Supply',
      content: 'Choose the regulator type from the input-to-output difference and the load current first; the part number follows from there.',
      table: {
        columns: ['Type', 'Examples', 'When to use it'],
        rows: [
          ['Fixed linear', 'L7805 (ST), MC7805 and automotive NCV7800 series (onsemi), LM340 (TI)', 'Fixed rails at modest current where the input is only a few volts above the output'],
          ['Adjustable linear', 'LM317 (TI, onsemi, ST)', 'Rails from 1.25 V to 37 V at up to 1.5 A, set by two resistors'],
          ['Low-dropout (LDO)', 'LM1117 (TI), LD1117 (ST), NCP1117 (onsemi)', '3.3 V and other low-voltage rails; LM1117 drops 1.2 V at 800 mA'],
          ['Shunt regulator / reference', 'TL431 (TI, onsemi, ST)', 'Adjustable from about 2.5 V to 36 V; SMPS feedback with an optocoupler'],
          ['Buck switching regulator', 'LM2596 (150 kHz, 3 A), LM2576 (52 kHz, 3 A)', 'Higher currents or large voltage drops, where a linear part would overheat'],
          ['Buck / boost / inverting', 'MC34063A (1.5 A peak switch, up to 100 kHz)', 'Small step-up or negative rails']
        ]
      },
      links: [
        { label: '78xx guide', href: '/product/voltage-regulator/78xx' },
        { label: 'LM317 guide', href: '/product/voltage-regulator/lm317' },
        { label: '1117 LDO guide', href: '/product/voltage-regulator/lm1117' },
        { label: 'LM2596 guide', href: '/product/voltage-regulator/lm2596' },
        { label: 'TL431 guide', href: '/product/integrated-circuit/tl431' }
      ]
    },
    {
      heading: 'Sizing a Linear Regulator: a Worked Example',
      content: 'A linear regulator turns the voltage it drops into heat: P = (VIN − VOUT) × IOUT. Take an L7805 in TO-220 running from 12 V. ST gives its thermal resistance as 5 °C/W junction-to-case and 50 °C/W junction-to-ambient without a heatsink, and an operating junction range up to 125 °C.',
      bullets: [
        'At 0.5 A, it dissipates (12 − 5) × 0.5 = 3.5 W. In free air that would raise the junction about 3.5 × 50 = 175 °C above ambient, far beyond its limit, so the regulator would go into thermal shutdown.',
        'With a heatsink, at 40 °C ambient the total thermal resistance must stay below (125 − 40) ÷ 3.5 ≈ 24 °C/W. Subtract the 5 °C/W junction-to-case figure, and the heatsink plus insulating pad must be below about 19 °C/W.',
        'At 1 A the dissipation doubles to 7 W, and the heatsink plus pad must be below about 7 °C/W. At that point a buck regulator such as the LM2596 is usually the better choice.',
        'Headroom matters too: the L7805 has a typical dropout of 2 V at 1 A, so a 5 V output needs roughly 7 V or more at the input under load, including ripple troughs.'
      ]
    },
    {
      heading: 'LDO Stability and Output Capacitors',
      content: 'Low-dropout regulators are stable only with the output capacitor their datasheet asks for. TI\'s LM1117 datasheet requires a minimum of 10 µF tantalum at the output; replacing it with a small ceramic capacitor can make the regulator oscillate.',
      bullets: [
        'When you change LDO maker or part, check the output-capacitor value and ESR range in the new datasheet, not just the pinout.',
        'TI\'s LM1117 datasheet points to the TLV1117 as a newer drop-in alternative. Check its capacitor and dropout figures before switching a production design.',
        'Check the pinout and which pin the tab connects to in each maker\'s SOT-223 drawing before mixing makers on one board.'
      ]
    },
    {
      heading: 'Switching Regulators: Frequency, Parts and Layout',
      content: 'A buck regulator wastes far less power than a linear one at large voltage drops, at the cost of extra parts and switching noise.',
      bullets: [
        'Frequency sets the size of the inductor and capacitors: the LM2596 switches at 150 kHz, the older LM2576 at 52 kHz, so the LM2596 can use smaller filter parts.',
        'Fixed-output versions (3.3 V, 5 V and 12 V for the LM2596) need fewer parts; the adjustable version needs a resistor divider.',
        'Choose an inductor whose saturation current is above the peak switch current, and a Schottky catch diode rated for the full load current.',
        'Keep the input capacitor, switch and diode loop short and tight on the PCB: most noise and instability problems start there.',
        'Sensitive analog rails can follow the buck stage with a small LDO to remove switching ripple.'
      ]
    },
    {
      heading: 'Automotive and Industrial Temperature Grades',
      content: 'The same regulator is often sold in several temperature or qualification grades, and the order code tells them apart:',
      bullets: [
        'ST L78: L78xxC and L78xxAC versions are specified for a 0 to 125 °C junction temperature range; L78xxAB versions for −40 to 125 °C.',
        'TI LM1117: 0 to 125 °C junction temperature; the LM1117I is specified from −40 to 125 °C.',
        'onsemi: parts with an NCV prefix, such as the NCV7800 series, are AEC-Q100 qualified and PPAP capable for automotive use.'
      ]
    },
    {
      heading: 'Buying Regulators Wholesale',
      content: 'Regulators are bought in volume for power supplies, chargers and controllers, so small order-code details affect price and fit:',
      bullets: [
        'Specify the package and packing: TO-220 parts ship in tubes, SOT-223, DPAK and D2PAK parts mostly on tape and reel.',
        'Give quantity per build and annual volume so pricing can follow factory pack sizes.',
        'Name the output voltage and tolerance grade; some families have tighter "A" versions (such as the L7805A) with different limits.',
        'List approved alternatives and date-code limits in the RFQ.'
      ]
    }
  ],
  packageTableTitle: 'Regulator Packages Compared',
  packageTable: [
    { packageType: 'TO-220', mounting: 'Through-hole', powerRating: 'L7805: 5 °C/W junction-to-case, 50 °C/W junction-to-ambient (no heatsink)', typicalUse: 'Linear regulators on a heatsink; LM2576 / LM2596 in 5-lead TO-220' },
    { packageType: 'TO-220FP', mounting: 'Through-hole, insulated', powerRating: 'L7805: 5 °C/W junction-to-case, 60 °C/W junction-to-ambient', typicalUse: 'Mounting on a shared heatsink without a pad' },
    { packageType: 'D2PAK (TO-263)', mounting: 'Surface mount', powerRating: 'L7805: 3 °C/W junction-to-case, 62.5 °C/W junction-to-ambient', typicalUse: 'Surface-mount linear and buck regulators' },
    { packageType: 'DPAK (TO-252)', mounting: 'Surface mount', powerRating: 'L7805: 8 °C/W junction-to-case, 100 °C/W junction-to-ambient', typicalUse: 'Lower-current rails' },
    { packageType: 'SOT-223', mounting: 'Surface mount', powerRating: 'Tab soldered to PCB copper for heat spreading', typicalUse: '1117 LDOs (800 mA class)' },
    { packageType: 'TO-92 / SOT-23', mounting: 'Through-hole / surface mount', powerRating: 'Low power', typicalUse: 'TL431 references, low-current bias rails' }
  ],
  featuredParts: [
    { partNumber: 'L7805', specs: '5 V fixed, up to 1.5 A, 2 V typ dropout at 1 A, TO-220', brand: 'STMicroelectronics', application: '5 V logic and control supplies', href: '/product/voltage-regulator/78xx' },
    { partNumber: 'LM317', specs: '1.25 to 37 V adjustable, up to 1.5 A', brand: 'TI / onsemi / ST', application: 'Adjustable bench and control supplies', href: '/product/voltage-regulator/lm317' },
    { partNumber: 'LM1117', specs: '800 mA LDO, 1.2 V dropout at 800 mA, SOT-223', brand: 'Texas Instruments', application: '3.3 V rails from 5 V', href: '/product/voltage-regulator/lm1117' },
    { partNumber: 'LM2596', specs: '3 A buck, 150 kHz, 3.3 / 5 / 12 V and adjustable', brand: 'TI / onsemi', application: 'Efficient step-down rails', href: '/product/voltage-regulator/lm2596' },
    { partNumber: 'LM2576ADJ', specs: '3 A buck, 52 kHz, adjustable, TO-220-5', brand: 'Texas Instruments', application: 'Step-down supplies in older designs', href: '/product/voltage-regulator/lm2576adj', inCatalog: true },
    { partNumber: 'TL431', specs: 'Shunt regulator, 2.495 V typ reference, adjustable to 36 V', brand: 'TI / onsemi / ST', application: 'SMPS feedback, references', href: '/product/integrated-circuit/tl431' },
    { partNumber: 'MC34063A', specs: '1.5 A peak switch, buck / boost / inverting, up to 100 kHz', brand: 'Texas Instruments', application: 'Small step-up and negative rails' }
  ],
  faqs: [
    {
      q: 'What is the difference between a linear regulator and an LDO?',
      a: 'An LDO is a linear regulator designed to work with a small input-to-output difference. A standard 78xx needs about 2 V of headroom (the L7805 has a typical dropout of 2 V at 1 A), while the LM1117 LDO drops 1.2 V at 800 mA.'
    },
    {
      q: 'Why does my 7805 regulator get so hot?',
      a: 'A linear regulator burns the voltage it drops as heat: P = (VIN − VOUT) × IOUT. Dropping 12 V to 5 V at 0.5 A is 3.5 W; with the L7805\'s 50 °C/W free-air rating in TO-220, that would raise the junction about 175 °C above ambient. It needs a heatsink, a lower input voltage or a switching regulator.'
    },
    {
      q: 'Can I replace a 7805 with a switching regulator?',
      a: 'For high current or large voltage drops, yes: a buck regulator such as the LM2596 wastes far less power. It needs an inductor, a Schottky diode and capacitors, and it adds switching noise, so sensitive analog rails may still need a linear post-regulator.'
    },
    {
      q: 'Why does an LM1117 oscillate?',
      a: 'Usually because of the output capacitor. TI\'s LM1117 datasheet requires at least 10 µF tantalum at the output; a small ceramic capacitor alone may not keep it stable.'
    },
    {
      q: 'Do you supply automotive-grade voltage regulators?',
      a: 'We can quote automotive order codes from our authorized lines, such as onsemi\'s NCV-prefixed regulators, which onsemi describes as AEC-Q100 qualified and PPAP capable. Qualification applies only to the automotive code, so specify it exactly.'
    },
    {
      q: 'Do you sell linear regulators wholesale?',
      a: 'Yes. We quote full factory packs (tubes and reels) for production as well as small quantities for prototypes. Send the full order code, quantity per build and annual volume.'
    }
  ],
  related: [
    { label: 'Integrated circuits distributor', href: '/ic-distributor' },
    { label: 'Power MOSFET distributor', href: '/mosfet-distributor' },
    { label: 'Diode and rectifier distributor', href: '/diode-rectifier-distributor' },
    { label: 'UC3842 / UC3843 PWM controllers', href: '/product/integrated-circuit/uc3842' }
  ],
  sources: [
    'STMicroelectronics L78 positive voltage regulator datasheet (thermal data, dropout, temperature ranges)',
    'onsemi MC7800 / MC7800A / NCV7800 and LM317 datasheets',
    'Texas Instruments LM317, LM1117, LM2596, LM2576 and TL431 datasheets',
    'Texas Instruments MC33063A / MC34063A datasheet'
  ]
};
