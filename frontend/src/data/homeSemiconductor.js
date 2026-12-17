// Home page section for semiconductor distributor searches. Rendered by
// HomeSemiconductorSection.jsx and, as static HTML, by scripts/prerender.mjs.
// Checked against: TI SLOS414K (LM2904-Q1, revised April 2022) for AEC-Q100 temperature grade 1;
// onsemi MC7800/D Rev. 29 (November 2021) for the NCV prefix, the Pb-free "G" suffix and the
// MC7805CTG / MC7805BTG / NCV7805BTG temperature ranges and packages.
const homeSemiconductor = {
  eyebrow: 'Authorized lines and sourcing',
  heading: 'Semiconductor Distributor for Indian OEMs and EMS Lines',
  intro: [
    'Mirai Technologies is a semiconductor distributor in Mumbai, supplying manufacturers, EMS lines and R&D teams across India. We are an authorized distributor for four manufacturers: Texas Instruments, STMicroelectronics, Microchip Technology (including the former Atmel lines) and onsemi (including the former Fairchild lines).',
    'We also supply semiconductors from other makers, such as NXP, Infineon, Analog Devices and Vishay. Those makers are not among our authorized lines, so ask us about the source of any specific part before you order.',
  ],
  makersHeading: 'What we supply from our authorized lines',
  makers: [
    { name: 'Texas Instruments', families: 'Op-amps and comparators (LM358, LM393), voltage references and regulators (TL431, LM317, µA7805), SN74 logic, interface ICs and MSP430 microcontrollers.' },
    { name: 'STMicroelectronics', families: 'STM32 and STM8 microcontrollers, STripFET and MDmesh power MOSFETs, IGBTs, Transil TVS diodes, L78 and LD1117 regulators, op-amps and comparators.' },
    { name: 'Microchip (including Atmel)', families: 'PIC, AVR and SAM microcontrollers, AT89 8051-core microcontrollers, 24LC and AT24C serial EEPROMs, and MOSFET gate drivers.' },
    { name: 'onsemi (including Fairchild)', families: 'Power MOSFETs, including the FQP and FDP lines, IGBTs, rectifier, Schottky, Zener and TVS diodes, optocouplers, MC78 regulators and logic ICs.' },
  ],
  categoriesHeading: 'Semiconductor categories',
  categories: [
    { href: '/mosfet-distributor', label: 'MOSFET distributor' },
    { href: '/igbt-distributor', label: 'IGBT supplier' },
    { href: '/microcontroller-distributor', label: 'Microcontroller distributor' },
    { href: '/transistor-distributor', label: 'Transistor distributor' },
    { href: '/ic-distributor', label: 'IC distributor' },
    { href: '/voltage-regulator-distributor', label: 'Voltage regulator distributor' },
    { href: '/diode-rectifier-distributor', label: 'Diode and rectifier distributor' },
    { href: '/optocoupler-distributor', label: 'Optocoupler distributor' },
  ],
  reliability: {
    heading: 'High-reliability and automotive-grade semiconductors',
    paras: [
      'For automotive and other high-reliability designs, order the qualified version of a part, not the commercial one. AEC-Q100 is the Automotive Electronics Council stress-test qualification for integrated circuits; AEC-Q101 covers discrete semiconductors such as MOSFETs, diodes and transistors; AEC-Q200 covers passive components.',
      'The qualified version has its own order code. Texas Instruments adds -Q1 to the part number, and onsemi uses an NCV prefix on qualified ICs. Check the temperature grade as well: the TI LM2904-Q1, for example, is AEC-Q100 temperature grade 1, −40 °C to +125 °C.',
    ],
    example: {
      caption: 'One regulator, three order codes (onsemi MC7800 datasheet)',
      head: ['Order code', 'Junction temperature', 'AEC-Q100 qualified'],
      rows: [
        ['MC7805CTG', '0 °C to +125 °C', '—'],
        ['MC7805BTG', '−40 °C to +125 °C', '—'],
        ['NCV7805BTG', '−40 °C to +125 °C', 'Yes, PPAP capable'],
      ],
      note: 'All three are 5 V regulators in TO-220, and the final G marks a Pb-free part. Only the NCV code is sold as AEC-Q100 qualified: a wide temperature range alone does not make a part automotive-qualified. Put the full order code on your RFQ and purchase order.',
    },
  },
  secondSource: {
    heading: 'Second sourcing within authorized supply',
    intro: 'Many standard semiconductors are made by more than one of our authorized makers, so a second source can often stay within authorized supply.',
    head: ['Part', 'Function', 'Made by'],
    rows: [
      ['LM358', 'Dual op-amp', 'TI, ST, onsemi'],
      ['LM393', 'Dual comparator', 'TI, ST, onsemi'],
      ['TL431', 'Adjustable shunt reference', 'TI, ST, onsemi'],
      ['LM317', 'Adjustable positive regulator', 'TI, ST, onsemi'],
      ['7805', '5 V linear regulator', 'TI µA7805, ST L7805, onsemi MC7805'],
    ],
    checksHeading: 'A matching part number is not proof of a drop-in. Before you approve an alternate, compare its datasheet with the original for:',
    checks: [
      'The pinout in the exact package you use, and the package drawing',
      'Absolute maximum ratings, especially voltage and power dissipation',
      'Electrical characteristics at your operating point and over your temperature range',
      'Order-code suffixes for package, temperature range, packing and qualification',
    ],
    outro: 'Send us the part number and how it is used, and we suggest cross-referenced alternatives for your engineers to approve.',
  },
};

export default homeSemiconductor;
