// Integrated circuits distributor page.
// Figures: Texas Instruments LM358/LM2904, NE555/SA555/SE555 and UC3842 datasheets and package option
// addenda; onsemi LM358/LM2904/NCV2904 datasheet; STMicroelectronics LM358 datasheet. Family details
// are covered, with sources, on the linked IC guides.
export default {
  slug: 'ic-distributor',
  categorySlug: 'integrated-circuit',
  title: 'Integrated Circuits (IC) Distributor in India',
  metaTitle: 'Integrated Circuits Distributor in India | Mirai Tech',
  metaDescription: 'Integrated circuits distributor in India with authorized TI, ST, Microchip and onsemi lines: op-amps, comparators, timers, power management and logic ICs.',
  h1: 'Integrated Circuits (IC) Distributor in India',
  author: 'Mirai Semiconductor Desk',
  updatedDate: '2026-12-17',
  intro: 'Mirai Technologies distributes integrated circuits to OEM and EMS manufacturers across India, with authorized Texas Instruments, STMicroelectronics, Microchip and onsemi lines. Our catalog lists more than 250 IC part numbers, from op-amps, comparators and 555 timers to power-management, interface and logic ICs, and we quote other part numbers on request with a GST invoice.',
  sections: [
    {
      heading: 'IC Families We Supply',
      content: 'Most industrial and consumer boards built in India use a familiar set of analog, power and logic ICs. We keep datasheet-based guides to the most requested families, comparing makers, temperature grades and order codes:',
      table: {
        columns: ['Function', 'Common parts', 'Makers compared in our guides'],
        rows: [
          ['Op-amps', 'LM358 / LM2904, LM324 / LM2902', 'TI, onsemi, ST'],
          ['Comparators', 'LM393 / LM2903, LM339 / LM2901', 'TI, onsemi, ST'],
          ['Timers', 'NE555 / LM555', 'TI, onsemi'],
          ['Shunt references', 'TL431', 'TI, onsemi, ST'],
          ['PWM controllers', 'UC3842 to UC3845, TL494', 'TI, onsemi, ST'],
          ['Drivers', 'ULN2003 Darlington array, IR2110 gate driver', 'TI, ST; Infineon'],
          ['Interface', 'MAX232 (RS-232), PCF8574 (I2C I/O expander)', 'TI, ST'],
          ['Memory', 'AT24C02 serial EEPROM', 'Microchip, ST, onsemi'],
          ['Logic', '74HC595, CD4051, CD4011, CD4017, 74HC / 74LS families', 'TI, onsemi, ST']
        ]
      },
      links: [
        { label: 'LM358', href: '/product/integrated-circuit/lm358' },
        { label: 'LM393', href: '/product/integrated-circuit/lm393' },
        { label: 'NE555', href: '/product/integrated-circuit/ne555' },
        { label: 'TL431', href: '/product/integrated-circuit/tl431' },
        { label: 'UC3842', href: '/product/integrated-circuit/uc3842' },
        { label: 'ULN2003', href: '/product/integrated-circuit/uln2003' },
        { label: 'MAX232', href: '/product/integrated-circuit/max232' },
        { label: 'AT24C02', href: '/product/integrated-circuit/at24c02' },
        { label: '74HC595', href: '/product/integrated-circuit/74hc595' },
        { label: 'IC part search', href: '/ic-part-search' }
      ]
    },
    {
      heading: 'Industrial and Automotive Temperature Grades',
      content: 'Many classic ICs are sold under several numbers that share one die and pinout but are specified over different temperature ranges. For industrial equipment, check the range of the exact order code:',
      table: {
        caption: 'Operating ambient ranges from the Texas Instruments datasheets. Other makers can differ: onsemi rates its LM2904 for −40 to 105 °C and its LM2904V for −40 to 125 °C.',
        columns: ['Commercial part', 'Wider-range version', 'Range of the wider version'],
        rows: [
          ['LM358 (0 to 70 °C)', 'LM2904', '−40 to 125 °C'],
          ['NE555 (0 to 70 °C)', 'SA555 / SE555', '−40 to 85 °C / −55 to 125 °C'],
          ['LM393, LM339, LM324', 'LM2903, LM2901, LM2902', 'Wider ranges; see each guide']
        ]
      },
      bullets: [
        'Automotive versions carry their own codes: onsemi uses an NCV prefix (NCV2904) for parts it describes as AEC-Q100 qualified and PPAP capable; ST marks automotive grades with a Y (LM358YDT); TI\'s automotive parts carry a Q1 designation (the LM2904QDR is marked 2904Q1).',
        'Order the wider-range or automotive code your design needs. A commercial part that happens to work on the bench is not specified for the wider range.'
      ]
    },
    {
      heading: 'Decoding IC Order Codes',
      content: 'The suffix after the base number sets package, packing and sometimes grade. The same LM358 or LM2904 from three makers:',
      table: {
        columns: ['Maker', 'Order code', 'Meaning'],
        rows: [
          ['Texas Instruments', 'LM358P', 'PDIP-8, tube of 50'],
          ['Texas Instruments', 'LM358DR', 'SOIC-8, reel of 2500'],
          ['Texas Instruments', 'LM358PWR', 'TSSOP-8, reel of 2000'],
          ['onsemi', 'LM2904DR2G', 'SOIC-8 on tape and reel, Pb-free (G)'],
          ['STMicroelectronics', 'LM358DT', 'SO-8 on tape and reel'],
          ['STMicroelectronics', 'LM358YDT', 'SO-8, automotive grade']
        ]
      },
      paragraphs: [
        'Quote the full order code in every RFQ. If you only know the base number, tell us the package and quantity and we will quote the matching codes.'
      ]
    },
    {
      heading: 'Power Management ICs',
      content: 'Power management ICs are among the most requested parts for supplies, chargers and inverters. The main groups:',
      bullets: [
        'Linear and LDO regulators (78xx, LM317, 1117) and buck regulators (LM2596, LM2576): see the voltage regulator distributor page for selection and thermal sizing.',
        'Current-mode PWM controllers UC3842 to UC3845: the four differ only in undervoltage-lockout thresholds and maximum duty cycle. The UC3842 and UC3844 start at the higher threshold used in off-line supplies; the UC3844 and UC3845 limit duty cycle to 50%.',
        'Voltage-mode PWM controller TL494: two error amplifiers, dead-time control and two output transistors for push-pull or single-ended converters.',
        'TL431 shunt regulators set the output voltage of most off-line flyback supplies, together with an optocoupler.'
      ],
      links: [
        { label: 'Voltage regulator distributor', href: '/voltage-regulator-distributor' },
        { label: 'TL494 guide', href: '/product/integrated-circuit/tl494' }
      ]
    },
    {
      heading: 'Analog Sourcing: Same Number Does Not Mean Same Specs',
      content: 'Analog ICs from different makers can share a part number and pinout but differ in specification. One example: TI specifies 0.7 MHz gain-bandwidth for its LM358 and LM2904 (1.2 MHz for the newer LM358B), while ST\'s LM358 datasheet gives 1.1 MHz.',
      bullets: [
        'When a design moves to a different maker, compare the parameters your circuit depends on: input offset, common-mode range, output swing, bandwidth, slew rate and supply range.',
        'TI\'s newer B versions (LM358B, LM393B, LM339B) improve on the original specifications; check that the differences suit your circuit before switching.',
        'Some numbers change more than their specs: the AT24C02 is sold in several letter revisions with different supply ranges and page sizes.'
      ]
    },
    {
      heading: 'Counterfeit ICs and the Authorized Channel',
      content: 'Remarked ICs (an old or different chip sanded and re-marked as a more valuable part) and recycled parts pulled from scrap boards are the most common counterfeits. Standards such as SAE AS5553 (for equipment makers) and AS6081 (for distributors) describe how the industry detects and avoids them. Practical checks at goods-in:',
      bullets: [
        'Marking: does it survive a solvent wipe, and do the font, logo and date-code format match the maker\'s genuine parts?',
        'Package: are dimensions, mold marks and lead finish consistent across the lot?',
        'Date code: does it make sense for the part, and is it consistent within a reel or tube?',
        'Function: test a sample against the datasheet, especially parameters a cheaper die would fail.'
      ],
      paragraphs: [
        'Buying from the manufacturer\'s authorized channel avoids most of this risk. Mirai is authorized for Texas Instruments, STMicroelectronics, Microchip and onsemi.'
      ]
    },
    {
      heading: 'What to Send With an IC RFQ',
      bullets: [
        'Full order codes, or base numbers with package and temperature range.',
        'Quantity per build and expected annual volume.',
        'Approved makers and alternatives, if any.',
        'Date-code limits and the documents you need, such as a Certificate of Conformance (CoC) and RoHS or REACH declarations.'
      ]
    }
  ],
  packageTableTitle: 'IC Packages Compared',
  packageTable: [
    { packageType: 'PDIP-8 / 14 / 16', mounting: 'Through-hole', powerRating: 'Easy hand assembly and socketing; tubes', typicalUse: 'Analog and logic boards, repair and training' },
    { packageType: 'SOIC-8 / 14 / 16', mounting: 'Surface mount', powerRating: 'Standard SMD outline; tape and reel', typicalUse: 'Most production boards' },
    { packageType: 'TSSOP / MSOP', mounting: 'Surface mount', powerRating: 'Smaller pitch and body than SOIC', typicalUse: 'Compact boards' },
    { packageType: 'QFN / DFN', mounting: 'Surface mount', powerRating: 'Exposed pad for heat; joints need inspection', typicalUse: 'Space-limited and power ICs' }
  ],
  featuredParts: [
    { partNumber: 'LM358', specs: 'Dual op-amp, single supply, inputs include ground', brand: 'TI / onsemi / ST', application: 'Sensor and signal conditioning', href: '/product/integrated-circuit/lm358' },
    { partNumber: 'LM393', specs: 'Dual comparator, open-collector outputs, 2 V to 36 V supply', brand: 'TI / onsemi / ST', application: 'Level detection, protection circuits', href: '/product/integrated-circuit/lm393' },
    { partNumber: 'NE555', specs: 'Timer, monostable or astable, output up to 200 mA', brand: 'TI / onsemi', application: 'Pulse and PWM generation', href: '/product/integrated-circuit/ne555' },
    { partNumber: 'ULN2003', specs: '7 Darlington channels, 500 mA and 50 V each, flyback diodes', brand: 'TI / ST', application: 'Relay, lamp and stepper drivers', href: '/product/integrated-circuit/uln2003' },
    { partNumber: 'UC3842', specs: 'Current-mode PWM controller, drives a MOSFET directly', brand: 'TI / onsemi / ST', application: 'Off-line flyback supplies', href: '/product/integrated-circuit/uc3842' },
    { partNumber: 'MAX232', specs: 'Dual RS-232 driver and receiver from a single 5 V supply', brand: 'TI / ST', application: 'Serial interfaces', href: '/product/integrated-circuit/max232' }
  ],
  faqs: [
    {
      q: 'Are you an authorized IC distributor?',
      a: 'Yes, for Texas Instruments, STMicroelectronics, Microchip and onsemi. ICs from these makers come through the manufacturer channel with a Certificate of Conformance. Other makers\' ICs can be quoted on request, but they are not authorized lines for us.'
    },
    {
      q: 'What is the difference between LM358 and LM2904?',
      a: 'They share a die design and pinout but are specified over different temperature ranges: TI specifies the LM358 from 0 to 70 °C and the LM2904 from −40 to 125 °C. Use the LM2904 for industrial or automotive environments.'
    },
    {
      q: 'Do LM358 parts from different makers perform the same?',
      a: 'Not exactly. They are pin-compatible, but datasheet figures differ: TI gives 0.7 MHz gain-bandwidth for the LM358, ST gives 1.1 MHz. Compare the parameters your circuit depends on before mixing makers.'
    },
    {
      q: 'Do you supply power management ICs?',
      a: 'Yes: linear and LDO regulators, buck regulators, PWM controllers such as the UC3842 family and TL494, TL431 references and gate drivers. See the voltage regulator distributor page and the IC guides for details.'
    },
    {
      q: 'How do I find an IC that is not in your catalog?',
      a: 'Use the IC part search or send the part number with quantity in an RFQ. Our catalog lists the most common parts; other part numbers from our authorized lines are quoted on request.'
    },
    {
      q: 'What are ICs (integrated circuits) used for?',
      a: 'An integrated circuit combines many transistors and other components on one chip to perform a function such as amplification (op-amps), voltage comparison (comparators), timing (555 timers), power regulation, interfacing or logic.'
    }
  ],
  related: [
    { label: 'IC part search', href: '/ic-part-search' },
    { label: 'Logic IC catalog', href: '/products/logic-ic' },
    { label: 'Microcontroller distributor', href: '/microcontroller-distributor' },
    { label: 'Authorized semiconductor brands', href: '/authorized-distributor-brands' }
  ],
  sources: [
    'Texas Instruments LM358/LM2904 datasheet and package option addendum',
    'Texas Instruments NE555/SA555/SE555 and UC3842 datasheets',
    'onsemi LM358/LM2904/NCV2904 datasheet',
    'STMicroelectronics LM358 datasheet (order codes, automotive grade)'
  ]
};
