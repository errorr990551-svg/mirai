// Content of /authorized-distributor-brands, rendered by AuthorizedBrandsPage.jsx and by
// scripts/prerender.mjs from this one object.
// Only the four owner-confirmed makers may be called "authorized" (docs/ic-import/PLAN.md rule 2).
// Part figures come from the makers' datasheets listed in `sources` (the same documents the IC
// family guides in content/ic/ cite). No stock, price or process claims beyond the site's own.

const authorizedBrands = {
  slug: 'authorized-distributor-brands',
  metaTitle: 'Semiconductor Distributor India: TI, ST, Microchip, onsemi',
  metaDescription: 'Authorized semiconductor distributor in India for Texas Instruments, STMicroelectronics, Microchip and onsemi, with factory date codes, CoC and GST invoice.',
  h1: 'Authorized Semiconductor Distributor in India: TI, ST, Microchip and onsemi',
  author: 'Mirai Technologies Technical Sourcing Desk',
  updatedDate: '2026-12-17',
  intro: 'Mirai Technologies is a Mumbai-based semiconductor distributor supplying OEM and EMS manufacturers across India since 1999. We are an authorized distributor for Texas Instruments, STMicroelectronics, Microchip (including Atmel) and onsemi (including Fairchild). Parts from these lines ship with factory date codes, a Certificate of Conformance (CoC) and a direct GST invoice.',

  brands: [
    {
      name: 'Texas Instruments (TI)',
      category: 'Analog ICs, Op-Amps, Timers, References & Power Management',
      description: 'Texas Instruments makes many of the most widely used analog ICs, including LM358 op-amps, NE555 and LM555 timers, TL431 shunt references and ULN2003 Darlington arrays. Our IC guides compare the TI datasheet versions of these parts and list their order codes.',
      href: '/product/integrated-circuit/lm358',
      linkLabel: 'LM358 and LM2904 guide'
    },
    {
      name: 'STMicroelectronics',
      category: 'Power MOSFETs, Microcontrollers, Regulators & Analog ICs',
      description: 'STMicroelectronics supplies power MOSFETs, STM32 and STM8 microcontrollers, L78 series voltage regulators and analog ICs such as the LM358 and TL431, used across industrial, automotive and consumer designs.',
      href: '/product/voltage-regulator/78xx',
      linkLabel: '78xx regulator guide'
    },
    {
      name: 'Microchip Technology (incl. Atmel)',
      category: 'PIC & AVR Microcontrollers, EEPROMs & Interface ICs',
      description: 'Microchip makes the PIC and AVR microcontroller families (AVR came with its acquisition of Atmel), along with serial EEPROMs and interface ICs for embedded designs from development to production.',
      href: '/microcontroller-distributor',
      linkLabel: 'Microcontroller sourcing'
    },
    {
      name: 'onsemi (incl. Fairchild)',
      category: 'Power Devices, Regulators, Optocouplers & Analog ICs',
      description: 'onsemi, which includes the former Fairchild Semiconductor, supplies IGBTs, power MOSFETs and transistors, MC7800 series regulators, TL431 references, optocouplers and logic ICs for power and industrial electronics.',
      href: '/product/integrated-circuit/tl431',
      linkLabel: 'TL431 guide'
    }
  ],

  // Supplied, but NOT authorized lines: never label these "authorized".
  otherBrands: [
    { name: 'Infineon Technologies (incl. International Rectifier)', category: 'IGBTs, Power MOSFETs & Gate Drivers', href: '/mosfet-distributor' },
    { name: 'NXP Semiconductors', category: 'Microcontrollers & Logic', href: '/microcontroller-distributor' },
    { name: 'Vishay Intertechnology', category: 'Diodes, Optocouplers & Passives', href: '/diode-rectifier-distributor' },
    { name: 'Rohm Semiconductor', category: 'Transistors, SiC Devices & Regulators', href: '/voltage-regulator-distributor' },
    { name: 'UTC (Unisonic Technologies)', category: 'Regulators, Op-Amps & Transistors', href: '/products/integrated-circuit' }
  ],

  sections: [
    {
      heading: 'What We Supply From Each Authorized Line',
      content: 'The table lists the main semiconductor families we supply from each authorized maker, with pages on this site that cover their parts and order codes.',
      table: {
        columns: ['Maker', 'Families we supply', 'Pages on this site'],
        rows: [
          ['Texas Instruments', 'Op-amps and comparators (LM358, LM324, LM393, LM339), 555 timers, TL431 references, ULN2003 Darlington arrays, LM317 regulators, TL494 PWM controllers, CD4000 and SN74 logic, precision ADCs', 'LM358, NE555, TL431, ULN2003 and TL494 guides; ADS1230IPW, UA741CP, CD4046BE'],
          ['STMicroelectronics', 'Power MOSFETs (STP55NF06, STW4N150), STM8 and STM32 microcontrollers, L78 and LM317 regulators, LM358 and TL431, ULN2003 and ULN2804A drivers, HCF4000 CMOS logic, M24C serial EEPROMs', 'P55NF06, STW4N150, STM8S003K3T6; 78xx and LM317 guides'],
          ['Microchip (incl. Atmel)', 'AVR microcontrollers (ATmega32A, ATmega16A), 8051 microcontrollers (AT89S52), PIC microcontrollers, AT24C serial EEPROMs, AT28C parallel EEPROMs', 'ATmega32A-AU, AT28C16B; AT89S52 and AT24C02 guides'],
          ['onsemi (incl. Fairchild)', 'IGBTs (FGL60N100BNTD), power transistors (MJE2955T), MC7800 regulators, LM317, TL431 and TL494, LM555 timers, MOC3021 triac-driver optocouplers, FL7733A LED driver controllers, CAT24C EEPROMs', 'FGL60N100, MJE2955T, FL7733AMX; MOC3021 and TL431 guides']
        ]
      },
      links: [
        { label: 'IC distributor', href: '/ic-distributor' },
        { label: 'MOSFET distributor', href: '/mosfet-distributor' },
        { label: 'Microcontroller distributor', href: '/microcontroller-distributor' },
        { label: 'IGBT supplier', href: '/igbt-distributor' },
        { label: 'FGL60N100', href: '/product/mosfet-transistor/fgl60n100' },
        { label: 'ATmega32A-AU', href: '/product/microcontroller/atmega32aau' },
        { label: 'P55NF06', href: '/product/mosfet-transistor/p55nf06' }
      ]
    },
    {
      heading: 'Second-Sourcing a BOM Line Across Authorized Makers',
      paragraphs: [
        'Many standard semiconductors are made by two or three of our authorized makers, so a BOM line can often be second-sourced inside the authorized channel instead of on the open market. That keeps factory traceability when your usual part is on long lead time or allocation.',
        'A second source is only safe when the package, pinout, temperature grade and the parameters your circuit relies on all match. Parts with the same base number are not always identical. These differences come from the makers\' own datasheets:'
      ],
      table: {
        columns: ['Part', 'Authorized makers', 'What differs between makers'],
        rows: [
          ['LM358 dual op-amp', 'TI, ST, onsemi', 'Gain bandwidth 0.7 MHz (TI LM358) against 1.1 MHz (ST). Input bias current 250 nA max (TI, onsemi) against 150 nA (ST). HBM ESD rating 500 V (TI), 300 V (ST), 250 V (onsemi LM358DG/DR2G).'],
          ['TL431 shunt reference', 'TI, ST, onsemi', 'Standard grade (2.440 V to 2.550 V) and A grade (2.470 V to 2.520 V) match at all three. The B grade is 2.483 V to 2.507 V at TI and ST but 2.485 V to 2.505 V at onsemi, and ST sells its B grade in SOT23-3 only.'],
          ['7805 regulator', 'ST (L7805), onsemi (MC7805), TI (µA7805, LM340)', 'Same lead order: input, ground, output, with ground on the tab. Standard parts are ±4% at 25 °C and A versions ±2%. Quiescent current is 3.2 mA typical (onsemi) to 4.3 mA (ST), and junction ranges differ by grade.'],
          ['LM317 adjustable regulator', 'TI, ST, onsemi', 'Same pin order (adjust, output, input, with the tab on output) and the same 1.25 V typical reference, so the same resistors set the same output. Check the temperature grade and package before substituting.'],
          ['ULN2003 Darlington array', 'TI, ST', 'Same outputs and pinout: 50 V, 500 mA per channel. Temperature range differs: TI ULN2003A −40 to 70 °C, TI ULN2003AI −40 to 105 °C, ST ULN2003 −40 to 85 °C.'],
          ['555 timer', 'TI (NE555, LM555), onsemi (LM555)', 'NE555 and LM555 are rated 0 to 70 °C. For wider ranges TI offers the SA555 (−40 to 85 °C), NA555 (−40 to 105 °C) and SE555 (−55 to 125 °C).']
        ]
      },
      bullets: [
        'Send the part number and the full order code you use now, with quantity and required date. We quote the equivalent order codes from our other authorized makers.',
        'Compare the alternate\'s datasheet against the parameters your circuit depends on, not only the headline ratings.',
        'Approve the alternate on your approved vendor list (AVL) before production, and build a pilot lot if any parameter differs.'
      ],
      links: [
        { label: 'LM358 guide', href: '/product/integrated-circuit/lm358' },
        { label: 'TL431 guide', href: '/product/integrated-circuit/tl431' },
        { label: '78xx guide', href: '/product/voltage-regulator/78xx' },
        { label: 'LM317 guide', href: '/product/voltage-regulator/lm317' },
        { label: 'ULN2003 guide', href: '/product/integrated-circuit/uln2003' },
        { label: 'NE555 guide', href: '/product/integrated-circuit/ne555' }
      ]
    },
    {
      heading: 'Automotive and High-Reliability Grades',
      paragraphs: [
        'For automotive and other high-reliability builds, the makers sell separately qualified order codes. AEC-Q100 is the Automotive Electronics Council stress-test qualification for integrated circuits and AEC-Q101 the one for discrete semiconductors. Qualification belongs to the automotive order code alone: the commercial part with the same base number does not carry it.',
        'Each maker marks its automotive codes differently:'
      ],
      table: {
        columns: ['Maker', 'How automotive parts are coded', 'Example'],
        rows: [
          ['Texas Instruments', 'Q1 designation on automotive devices', 'LM2904QDR, marked 2904Q1'],
          ['STMicroelectronics', 'Y in the order code for the automotive grade', 'LM358YDT (SO-8)'],
          ['onsemi', 'NCV prefix on ICs and NJV prefix on discretes, which onsemi describes as AEC-Q100 or AEC-Q101 qualified and PPAP capable', 'NCV2904 op-amp, NCV7800 regulators, NJVMJD122 Darlington']
        ]
      },
      bullets: [
        'Temperature grade is separate from qualification, and it can differ by maker. TI rates the LM358 for 0 to 70 °C and the LM2904, in the same pinout, for −40 to 125 °C; onsemi rates its LM2904 for −40 to 105 °C and its LM2904V for −40 to 125 °C.',
        'Put the complete automotive order code on your purchase order. A quote for the base number may be filled with the commercial part.',
        'For high-reliability builds, ask for the Certificate of Conformance with the shipment and check the date and lot codes on the packing against it.'
      ],
      links: [
        { label: 'IC temperature grades', href: '/ic-distributor' },
        { label: 'Automotive MOSFETs', href: '/mosfet-distributor' },
        { label: 'Automotive transistors', href: '/transistor-distributor' }
      ]
    },
    {
      heading: 'How to Check a Semiconductor Distributor Before You Order',
      bullets: [
        'Ask which makers the distributor is authorized for, and buy those makers\' parts from it. For any other maker, ask where the parts come from.',
        'Ask for a Certificate of Conformance and compare the date and lot codes on the reels, tubes or trays with it.',
        'Check that the invoice shows the full manufacturer order code, including the package, packing and temperature suffixes.',
        'For parts bought outside the authorized channel, ask how they were inspected and tested, for example to SAE AS6081, before you accept them.',
        'Compare quotes on the same order code, quantity and packing (tape and reel, tube or tray), so the prices are like for like.'
      ],
      links: [
        { label: 'Counterfeit checks for ICs', href: '/ic-distributor' },
        { label: 'Send an RFQ', href: '/contact' }
      ]
    }
  ],

  faqs: [
    {
      q: 'Which semiconductor brands is Mirai Technologies an authorized distributor for?',
      a: 'Texas Instruments, STMicroelectronics, Microchip Technology (including Atmel) and onsemi (including Fairchild). We also supply parts from other makers, such as Infineon, NXP, Vishay, Rohm and UTC, but those are not authorized lines.'
    },
    {
      q: "What does 'authorized semiconductor distribution' mean in practice?",
      a: 'The parts reach you through the manufacturer\'s own sales channel instead of the open market, so their date and lot codes trace back to the factory and the original reel, tube or tray packing is intact. From our authorized lines you get a Certificate of Conformance (CoC) and a GST invoice with the full manufacturer order code. Many OEM purchasing policies require this for production parts.'
    },
    {
      q: 'Can you second-source a part from another authorized maker?',
      a: 'Often, yes. The LM358, TL431, 7805, LM317 and ULN2003 are each made by two or three of our authorized makers. Send the order code you use now and we quote the equivalents. Check the datasheet differences before you switch: for example, LM358 gain bandwidth is 0.7 MHz at TI and 1.1 MHz at ST.'
    },
    {
      q: 'Do you supply automotive-grade (AEC-Q100 or AEC-Q101) parts?',
      a: 'We quote them on request where our authorized makers offer an automotive version: TI parts with a Q1 designation, ST order codes with a Y, and onsemi NCV (ICs) or NJV (discretes) parts. Qualification applies only to that order code, so specify it exactly on your purchase order.'
    },
    {
      q: "What's the difference between an authorized and an independent distributor?",
      a: 'An authorized distributor buys from the manufacturer under an agreement, so its parts come with factory date codes and a Certificate of Conformance (CoC). An independent distributor buys on the open market without such agreements. That is useful for obsolete or allocated parts, but those parts should be inspected and tested to a standard such as SAE AS6081 or IDEA-STD-1010 before use.'
    },
    {
      q: 'How quickly do you reply to a quote request?',
      a: 'We reply with pricing and availability within 24 hours. Send part numbers, quantities and the date you need the parts, or paste your part list into the form on the contact page.'
    }
  ],

  related: [
    { label: 'Integrated circuits (IC) distributor', href: '/ic-distributor' },
    { label: 'Power MOSFET distributor', href: '/mosfet-distributor' },
    { label: 'Microcontroller distributor', href: '/microcontroller-distributor' },
    { label: 'Transistor distributor', href: '/transistor-distributor' },
    { label: 'Voltage regulator distributor', href: '/voltage-regulator-distributor' },
    { label: 'IGBT supplier', href: '/igbt-distributor' },
    { label: 'IC part search', href: '/ic-part-search' }
  ],

  sources: [
    'Texas Instruments LM158, LM258, LM358, LM2904 (A, B, BA, V) Industry-Standard Dual Operational Amplifiers (SLOS068AB)',
    'onsemi Single Supply Dual Operational Amplifiers LM358, LM2904, NCV2904 (LM358/D, Rev. 36)',
    'STMicroelectronics LM158, LM258, LM358 Low-power dual operational amplifiers (DocID2163, Rev 15)',
    'Texas Instruments TL431, TL432 Precision Programmable Reference (SLVS543S)',
    'onsemi Programmable Precision References TL431A, B Series, NCV431A, B Series (TL431/D, Rev. 45)',
    'STMicroelectronics TL431, TL432 Automotive adjustable voltage reference (DocID4467, Rev 17)',
    'STMicroelectronics L78 Positive voltage regulator ICs (DS0422, Rev 38)',
    'onsemi MC7800, MC7800A, MC7800AE, NCV7800 Positive Voltage Regulators (MC7800/D, Rev. 29)',
    'Texas Instruments µA78xx Fixed Positive Voltage Regulators (SLVS056P) and LM340, LM340A and LM7805 Family (SNOSBT0L)',
    'Texas Instruments LM317 3-Pin Adjustable Regulator (SLVS044Z); onsemi LM317, NCV317 (LM317/D); STMicroelectronics LM217, LM317 (DS0433)',
    'Texas Instruments ULN200x, ULQ200x Darlington Transistor Arrays (SLRS027T); STMicroelectronics ULN2001–ULN2004 (DocID5279, Rev 14)',
    'Texas Instruments NA555, NE555, SA555, SE555 Precision Timers (SLFS022K) and LM555 Timer (SNAS548D); onsemi LM555 (Fairchild)',
    'onsemi MJD122/NJVMJD122 Darlington transistor datasheet'
  ]
};

export default authorizedBrands;
