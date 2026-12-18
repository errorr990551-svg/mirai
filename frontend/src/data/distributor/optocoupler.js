// Optocoupler distributor page.
// Part figures: onsemi MOC3010M-MOC3023M, MOC3051M-MOC3053M, MOC3031M-MOC3043M, MOC3061M-MOC3163M, 4N35, H11A1,
// H11AA1M/H11AA4M, H11L1M-H11L3M and FOD3120 datasheets. Links to the Broadcom-datasheet 6N137, 6N138 and HCPL-3150
// product pages and the onsemi-datasheet MOC3061, H11AA1 and H11L1 product pages.
export default {
  slug: 'optocoupler-distributor',
  categorySlug: 'integrated-circuit',
  title: 'Optocoupler Distributor in India',
  metaTitle: 'Optocoupler Distributor in India | Mirai Tech',
  metaDescription: 'Optocoupler distributor in India: phototransistor, triac-driver, logic-output and IGBT gate-drive optocouplers, with an authorized onsemi line. GST invoice.',
  h1: 'Optocoupler Distributor in India',
  author: 'Mirai Signal Isolation Desk',
  updatedDate: '2026-12-18',
  intro: "Mirai Technologies supplies optocouplers (opto-isolators) to manufacturers across India: phototransistor couplers for SMPS feedback and digital inputs, triac drivers for AC loads, logic-output couplers and IGBT gate-drive couplers. onsemi is an authorized line for us; other makers' parts, such as PC817-type couplers, are sourced on request.",
  sections: [
    {
      heading: 'Optocoupler Types and Where They Fit',
      content: 'An optocoupler passes a signal across an insulation barrier as light, so a fault or surge on one side cannot reach the other. The output stage decides what the coupler is used for:',
      table: {
        columns: ['Type', 'Example parts', 'Typical use'],
        rows: [
          ['Phototransistor output', '4N35 (CTR ≥ 100%), H11A1 (CTR ≥ 50%), PC817-type 4-pin parts', 'SMPS voltage feedback with a TL431, PLC and digital inputs'],
          ['Triac driver, random-phase', 'MOC3021M (400 V), MOC3052M (600 V)', 'Phase control of AC loads, driving power triacs'],
          ['Triac driver, zero-cross', 'MOC3041M (400 V), MOC3061M (600 V)', 'Switching heaters and lamps at the zero crossing, solid-state relays'],
          ['Gate-drive output', 'FOD3120 (2.5 A peak output)', 'IGBT and MOSFET gates in inverters and motor drives'],
          ['Logic output, high speed', '6N137-type couplers', 'Fast digital isolation such as UART and PWM signals'],
          ['AC input', 'H11AA1M (two LEDs in inverse parallel)', 'AC line monitoring, sensing DC of unknown polarity'],
          ['Schmitt-trigger output', 'H11L1M (1 MHz typical, built-in hysteresis)', 'Noise-immune logic isolation, AC-to-TTL square-wave shaping']
        ]
      },
      links: [
        { label: 'MOC3021 / MOC3022 / MOC3023 guide', href: '/product/integrated-circuit/moc3021' },
        { label: 'TL431 guide', href: '/product/integrated-circuit/tl431' },
        { label: '6N137 high-speed optocoupler', href: '/product/integrated-circuit/6n137' },
        { label: '6N138 / 6N139 high-gain optocoupler', href: '/product/integrated-circuit/6n138' },
        { label: 'H11AA1 AC-input optocoupler', href: '/product/integrated-circuit/h11aa1' },
        { label: 'H11L1 Schmitt-trigger optocoupler', href: '/product/integrated-circuit/h11l1' }
      ]
    },
    {
      heading: 'Current Transfer Ratio (CTR): Design for the Minimum',
      content: 'CTR is the output collector current divided by the input LED current. Datasheets give a minimum at one test point: onsemi specifies the 4N35 at 100% minimum and the H11A1 at 50% minimum, both at IF = 10 mA and VCE = 10 V. CTR also changes with LED current and temperature and falls slowly as the LED ages, so the output stage should still work with less than the datasheet minimum.',
      bullets: [
        'Many 4-pin phototransistor couplers (PC817 type) are sold in CTR ranks marked with a letter. The letter meanings differ between makers, so check the datasheet of the maker you actually buy.',
        'For SMPS feedback, check CTR at the low LED currents the TL431 loop really uses, not only at the 10 mA test point.',
        'A higher-CTR part is not automatically better in a feedback loop: it changes the loop gain and can affect stability.'
      ]
    },
    {
      heading: 'Triac Drivers: Random-Phase or Zero-Cross',
      content: 'The two kinds of triac driver look identical on a board but behave differently:',
      bullets: [
        'Random-phase drivers such as the MOC3021M and MOC3052M can fire the triac at any point in the mains cycle, which dimmers and motor speed controllers need.',
        'Zero-cross drivers such as the MOC3041M (400 V) and MOC3061M (600 V) switch on only near the zero crossing, which reduces inrush and conducted noise for heaters and lamps, but they cannot phase-control a load.',
        'On 230 V mains the peak is about 325 V before any transients. The 600 V MOC3052M (random-phase) and MOC3061M (zero-cross) leave more margin than the 400 V MOC3021M or MOC3041M.',
        'Drive the LED above the maximum trigger current (IFT) at your lowest operating temperature: onsemi gives 15 mA for the MOC3021M and MOC3041M and 10 mA for the MOC3052M.'
      ],
      links: [
        { label: 'MOC3061 / MOC3063 600 V zero-cross triac driver', href: '/product/integrated-circuit/moc3061' }
      ]
    },
    {
      heading: 'Isolation Ratings: What 4170 VRMS or 5000 VRMS Means',
      content: 'The headline isolation voltage is a one-minute test rating, not a working voltage. onsemi rates the MOC3021M at 4170 VAC RMS for 1 minute and describes this as an internal device dielectric breakdown rating.',
      bullets: [
        'For a safety design, use the working insulation voltage (VIORM) and the creepage and clearance distances your product\'s safety standard requires.',
        'Check the coupler\'s certifications, such as UL 1577 and DIN EN/IEC 60747-5-5, and order the option code that carries the approval you need.',
        'Wide lead-spacing package options give more creepage distance where the standard calls for it.'
      ]
    },
    {
      heading: 'IGBT and MOSFET Gate-Drive Optocouplers',
      content: "A gate-drive optocoupler combines isolation with an output stage strong enough to switch a power device directly. onsemi's FOD3120 delivers 2.5 A peak output current, is characterized for 35 kV/µs common-mode transient immunity and has a UL 1577 rating of 5000 VRMS for 1 minute.",
      bullets: [
        'Common-mode transient immunity (in kV/µs) matters most in high-side drivers, where the coupler\'s output side moves with the switch node.',
        'Fit the bypass capacitor the datasheet requires (0.1 µF across the output supply for the FOD3120) close to the pins.',
        'Check propagation delay and its part-to-part spread when setting dead time in a half-bridge.'
      ],
      links: [
        { label: 'IGBT supplier and distributor', href: '/igbt-distributor' },
        { label: 'HCPL-3150 IGBT gate-drive optocoupler', href: '/product/integrated-circuit/hcpl-3150' }
      ]
    },
    {
      heading: 'Ordering Optocouplers',
      content: 'Optocoupler order codes carry option letters for lead form (through-hole or gull-wing SMD), lead spacing, packing and safety approvals. Two parts with the same base number and different options are not interchangeable on a safety-approved product.',
      bullets: [
        'Put the full order code in your RFQ, including the option letters.',
        'State whether you need tubes (through-hole) or tape and reel (SMD).',
        'Name the makers your product\'s safety file is approved for.'
      ]
    }
  ],
  packageTableTitle: 'Optocoupler Packages Compared',
  packageTable: [
    { packageType: 'DIP-4', mounting: 'Through-hole', powerRating: '4-pin phototransistor couplers (PC817 type)', typicalUse: 'SMPS feedback, digital input isolation' },
    { packageType: 'DIP-6', mounting: 'Through-hole', powerRating: 'Phototransistor couplers (4N35, H11A1) and triac drivers (MOC30xx)', typicalUse: 'AC load control, I/O isolation' },
    { packageType: 'DIP-8', mounting: 'Through-hole', powerRating: 'Gate-drive (FOD3120) and logic-output couplers', typicalUse: 'Inverters, motor drives, fast digital isolation' },
    { packageType: 'Gull-wing SMD / SOP', mounting: 'Surface mount', powerRating: 'Surface-mount versions of DIP couplers; check creepage of the option ordered', typicalUse: 'High-density boards' }
  ],
  featuredParts: [
    { partNumber: 'MOC3021M', specs: 'Random-phase triac driver, 400 V, IFT ≤ 15 mA, DIP-6', brand: 'onsemi', application: 'Phase control of AC loads', href: '/product/integrated-circuit/moc3021' },
    { partNumber: 'MOC3052M', specs: 'Random-phase triac driver, 600 V, IFT ≤ 10 mA, DIP-6', brand: 'onsemi', application: '230 V AC load control' },
    { partNumber: 'MOC3041M', specs: 'Zero-cross triac driver, 400 V, IFT ≤ 15 mA, DIP-6', brand: 'onsemi', application: 'Heaters, lamps, solid-state relays' },
    { partNumber: 'MOC3061M', specs: 'Zero-cross triac driver, 600 V, IFT ≤ 15 mA, DIP-6', brand: 'onsemi', application: 'Zero-cross switching on 115/240 VAC lines', href: '/product/integrated-circuit/moc3061' },
    { partNumber: '4N35', specs: 'Phototransistor, CTR ≥ 100% (IF 10 mA, VCE 10 V)', brand: 'onsemi', application: 'Digital and feedback isolation' },
    { partNumber: 'H11A1', specs: 'Phototransistor, CTR ≥ 50% (IF 10 mA, VCE 10 V)', brand: 'onsemi', application: 'General-purpose isolation' },
    { partNumber: 'FOD3120', specs: '2.5 A gate drive, 35 kV/µs, 5000 VRMS (UL 1577), PDIP-8', brand: 'onsemi', application: 'IGBT and MOSFET gate drive' }
  ],
  faqs: [
    {
      q: 'What does the isolation voltage of an optocoupler mean?',
      a: 'It is a short test rating, usually for one minute, not a voltage the part can see continuously. onsemi rates the MOC3021M at 4170 VAC RMS for 1 minute. For a safety design, use the working insulation voltage and the creepage and clearance your safety standard requires.'
    },
    {
      q: 'Should I use MOC3021 or MOC3041?',
      a: 'Use the MOC3021 (random-phase) when you need to fire the triac at any point in the cycle, as in dimmers and speed controllers. Use the MOC3041 (zero-cross) for on/off switching of heaters and lamps, where switching at the zero crossing reduces inrush and noise.'
    },
    {
      q: 'Can I use a MOC3021 on 230 V mains?',
      a: 'The MOC3021M is rated 400 V peak blocking voltage, against a 325 V peak on 230 V mains, which leaves little margin for transients. A 600 V part such as the MOC3052M (random-phase) or MOC3061M (zero-cross) gives more headroom.'
    },
    {
      q: 'Which optocoupler should I use for SMPS feedback?',
      a: 'A phototransistor coupler (4N35, H11A1 or a PC817-type part) driven by a TL431 is the common choice. Check the CTR at the low LED current your loop uses and keep the same CTR rank in production, because CTR affects loop gain.'
    },
    {
      q: 'Are you an authorized optocoupler distributor?',
      a: 'Yes, for onsemi optocouplers, which come through the manufacturer channel with a Certificate of Conformance. Other makers\' couplers, such as PC817-type parts, can be sourced on request but are not authorized lines for us.'
    }
  ],
  related: [
    { label: 'MOC3021 / MOC3022 / MOC3023 guide', href: '/product/integrated-circuit/moc3021' },
    { label: 'IGBT supplier and distributor', href: '/igbt-distributor' },
    { label: 'Integrated circuits distributor', href: '/ic-distributor' },
    { label: 'Authorized semiconductor brands', href: '/authorized-distributor-brands' }
  ],
  sources: [
    'onsemi MOC3010M-MOC3023M, MOC3051M-MOC3053M, MOC3031M-MOC3043M and MOC3061M-MOC3163M triac driver datasheets',
    'onsemi 4N35 and H11A1 phototransistor optocoupler datasheets',
    'onsemi H11AA1M/H11AA4M AC-input and H11L1M-H11L3M Schmitt-trigger optocoupler datasheets',
    'onsemi FOD3120 gate drive optocoupler datasheet'
  ]
};
