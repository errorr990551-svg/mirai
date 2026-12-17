// Microcontroller distributor page.
// Part figures: STMicroelectronics STM32F103x8/xB and STM8S003F3/K3 datasheets; Microchip PIC16F87XA
// (DS39582B), ATmega32A and AT89S52 datasheets; Texas Instruments MSP430G2x53 datasheet.
export default {
  slug: 'microcontroller-distributor',
  categorySlug: 'microcontroller',
  title: 'Microcontroller Distributor and Wholesale MCU Supplier in India',
  metaTitle: 'Microcontroller Distributor India | MCU Wholesale | Mirai',
  metaDescription: 'Microcontroller distributor and wholesale MCU supplier in India, authorized for Microchip (PIC, AVR, 8051), ST (STM32, STM8) and TI (MSP430).',
  h1: 'Microcontroller Distributor and Wholesale MCU Supplier in India',
  author: 'Embedded Systems Sourcing Team',
  updatedDate: '2026-12-17',
  intro: 'Mirai Technologies distributes 8-bit, 16-bit and 32-bit microcontrollers to OEM and EMS manufacturers across India. We are an authorized distributor for Microchip Technology (PIC, AVR and the former Atmel 8051 parts), STMicroelectronics (STM32 and STM8) and Texas Instruments (MSP430 and other TI MCUs), and we quote prototype and production quantities in tubes, trays or tape and reel with a GST invoice.',
  sections: [
    {
      heading: 'MCU Families We Supply',
      content: 'Our three authorized microcontroller lines cover most 8-bit, 16-bit and 32-bit designs built in India. Parts from other makers, such as NXP, can be sourced on request but are not authorized lines for us.',
      table: {
        columns: ['Maker', 'Family', 'Core', 'Where it is used'],
        rows: [
          ['Microchip', 'PIC10 / PIC12 / PIC16 / PIC18', '8-bit PIC', 'Appliances, sensors, simple control'],
          ['Microchip', 'AVR (ATmega, ATtiny)', '8-bit AVR', 'Industrial boards, Arduino-compatible designs'],
          ['Microchip (ex-Atmel)', 'AT89S51 / AT89S52', '8-bit 8051', 'Legacy designs, training kits, simple controllers'],
          ['Microchip', 'PIC24 / dsPIC33', '16-bit (dsPIC adds DSP instructions)', 'Motor control, digital power'],
          ['Microchip', 'PIC32 / SAM', '32-bit (MIPS and Arm Cortex-M)', 'Connected products, HMI'],
          ['STMicroelectronics', 'STM8', '8-bit', 'Cost-sensitive control'],
          ['STMicroelectronics', 'STM32', '32-bit Arm Cortex-M', 'Industrial control, metering, IoT, motor drives'],
          ['Texas Instruments', 'MSP430', '16-bit, ultra-low-power', 'Battery-powered metering and sensing'],
          ['Texas Instruments', 'C2000', '32-bit real-time control', 'Motor drives, solar inverters, digital power']
        ]
      },
      links: [
        { label: 'Microcontroller catalog', href: '/products/microcontroller' },
        { label: 'AT89S52 / AT89S51 guide', href: '/product/microcontroller/at89s52' }
      ]
    },
    {
      heading: 'Reading an MCU Order Code',
      content: 'The order code tells you package, memory size and temperature range, and a wrong letter can mean a part that does not fit your board or your environment. Examples from the makers\' datasheets:',
      table: {
        columns: ['Order code', 'What the code means'],
        rows: [
          ['STM32F103C8T6', 'STM32 family, F = general-purpose, 103 = subfamily, C = 48 pins, 8 = 64 KB Flash, T = LQFP, 6 = −40 to 85 °C (7 = −40 to 105 °C)'],
          ['PIC16F877A-I/P', 'I = industrial, −40 to +85 °C; P = PDIP (PT = TQFP, SO = SOIC, ML = QFN, SP = skinny PDIP). The PIC16LF877A runs from 2.0 to 5.5 V instead of 4.0 to 5.5 V'],
          ['ATmega32A-AU', 'AU = 44-lead TQFP; PU = 40-pin PDIP; MU = 44-pad QFN; an R suffix (ATmega32A-AUR) means tape and reel'],
          ['AT89S52-24PU', '24 = 24 MHz grade, P = 40-pin PDIP (the 44-lead TQFP is AT89S52-24AU), industrial range, green package'],
          ['MSP430G2553IN20', 'N20 = 20-pin PDIP; PW20 = 20-pin TSSOP; RHB32 = 32-pin QFN']
        ]
      },
      paragraphs: [
        'Quote the full code, including temperature grade and packing suffix, in every RFQ. A part with the same base number but a different suffix is a different product.'
      ]
    },
    {
      heading: 'Wholesale and Production Supply',
      content: 'For production builds, the questions that matter most are lifecycle, packing and handling:',
      bullets: [
        'Lifecycle: check the maker\'s status for each part (active, not recommended for new designs, or last-time buy) before you design it in, and watch product change notices for parts already in production.',
        'Packing: PDIP parts ship in tubes; QFP parts in trays or on tape and reel; QFN, SOIC and TSSOP parts mostly on tape and reel. Ask for the pack your assembly line uses.',
        'Moisture sensitivity: QFP and QFN microcontrollers are moisture-sensitive. They ship in sealed dry packs with desiccant and a humidity indicator card; parts exposed beyond their floor life may need baking before reflow, as set out in JEDEC J-STD-033.',
        'Programming: factory-new parts arrive blank (some families, such as STM32, also carry a built-in bootloader in system memory). If you need pre-programmed parts, agree the file, checksum and marking in advance.'
      ]
    },
    {
      heading: 'Checking Microcontrollers at Goods-In',
      content: 'Remarked and refurbished microcontrollers circulate in the open market. A few quick checks catch most of them before they reach your line:',
      bullets: [
        'Read the device ID with your programmer. AVR devices report signature bytes, PIC devices a device ID word and STM32 devices a device ID code; a mismatch means wrong or remarked silicon.',
        'Treat parts that arrive already programmed, read-protected or with changed configuration fuses as pulled or refurbished stock.',
        'Look at lead condition and coplanarity on QFP parts, and at markings, date codes and lot codes across a tray.',
        'Buy production quantities through the authorized channel. Mirai is authorized for Microchip, ST and TI microcontrollers.'
      ]
    },
    {
      heading: 'Pin-Compatible Alternatives Are Not Equivalents',
      content: "Some makers sell pin-compatible alternatives to popular MCUs; GigaDevice's GD32F103 series is a well-known example for the STM32F103. They are different silicon, with different clock limits, flash timing, peripherals and errata, so firmware has to be re-validated and your customer has to approve the change. Treat them as a redesign decision, not as a drop-in substitute on a purchase order."
    },
    {
      heading: 'What to Put in an MCU RFQ',
      bullets: [
        'Full order code with temperature grade, package and packing suffix.',
        'Quantity per build and expected annual volume.',
        'Whether you need blank or pre-programmed parts.',
        'Date-code limits and documents such as a Certificate of Conformance (CoC) and RoHS or REACH declarations.',
        'Alternatives your engineering team has already approved, if any.'
      ]
    }
  ],
  packageTableTitle: 'Microcontroller Packages Compared',
  packageTable: [
    { packageType: 'PDIP (28 / 40-pin)', mounting: 'Through-hole', powerRating: 'Socket-friendly; easy hand assembly and field replacement', typicalUse: 'Training kits, prototypes, legacy boards (AT89S52-24PU, ATmega32A-PU)' },
    { packageType: 'TQFP / LQFP (32 to 144 pins)', mounting: 'Surface mount', powerRating: 'Moisture-sensitive; shipped dry-packed in trays or reels', typicalUse: 'Industrial controllers, meters (ATmega32A-AU, STM32F103C8T6)' },
    { packageType: 'QFN / VQFN', mounting: 'Surface mount', powerRating: 'Exposed pad; smallest footprint; joints need X-ray or careful inspection', typicalUse: 'Compact and battery-powered products' },
    { packageType: 'SOIC / TSSOP / SSOP', mounting: 'Surface mount', powerRating: 'Low pin count (8 to 28 pins)', typicalUse: 'Sensor nodes, small controllers (MSP430G2553IPW20)' }
  ],
  featuredParts: [
    { partNumber: 'ATmega32A-AU', specs: '8-bit AVR, 32 KB Flash, 44-lead TQFP', brand: 'Microchip Technology', application: 'Industrial controllers', href: '/product/microcontroller/atmega32aau', inCatalog: true },
    { partNumber: 'STM8S003K3T6', specs: '8-bit STM8, 16 MHz, 8 KB Flash, LQFP32', brand: 'STMicroelectronics', application: 'Cost-sensitive control', href: '/product/microcontroller/stm8s003k3t6', inCatalog: true },
    { partNumber: 'AT89S52-24PU', specs: '8-bit 8051, 8 KB Flash, 24 MHz, 40-pin PDIP', brand: 'Microchip Technology (Atmel)', application: 'Legacy 8051 designs, training', href: '/product/microcontroller/at89s52' },
    { partNumber: 'PIC16F877A-I/P', specs: '8-bit PIC, 8K-word Flash, 20 MHz max, 40-pin PDIP', brand: 'Microchip Technology', application: 'Industrial embedded control' },
    { partNumber: 'STM32F103C8T6', specs: '32-bit Arm Cortex-M3, 72 MHz, 64 KB Flash, LQFP48', brand: 'STMicroelectronics', application: 'Industrial control, IoT' },
    { partNumber: 'MSP430G2553IN20', specs: '16-bit ultra-low-power, 16 KB Flash, 20-pin PDIP', brand: 'Texas Instruments', application: 'Battery-powered sensing' }
  ],
  faqs: [
    {
      q: 'Are you an authorized microcontroller distributor?',
      a: 'Yes, for Microchip Technology (including former Atmel parts), STMicroelectronics and Texas Instruments. Microcontrollers from these makers come through the manufacturer channel with a Certificate of Conformance. Other makers\' MCUs can be sourced on request, but they are not authorized lines for us.'
    },
    {
      q: 'Do you supply microcontrollers wholesale for production?',
      a: 'Yes. We quote full factory packs (tubes, trays and reels) for production as well as smaller quantities for prototypes and pilot builds. Send the full order code, quantity per build and annual volume for volume pricing.'
    },
    {
      q: 'What does the suffix on STM32F103C8T6 mean?',
      a: 'In ST\'s ordering scheme, C means 48 pins, 8 means 64 KB of Flash, T means an LQFP package and 6 means the −40 to 85 °C industrial range. A 7 in the last position means −40 to 105 °C.'
    },
    {
      q: 'What is the difference between PIC16F877A and PIC16LF877A?',
      a: 'They are the same device family with different supply ranges: the PIC16F877A runs from 4.0 to 5.5 V, the PIC16LF877A from 2.0 to 5.5 V, according to Microchip\'s datasheet. The speed limits at low voltage differ, so check the datasheet for your clock and supply.'
    },
    {
      q: 'Is GD32F103 the same as STM32F103?',
      a: 'No. GigaDevice\'s GD32F103 is pin-compatible with the STM32F103 but it is different silicon from a different maker, with its own clock limits, timing and errata. Firmware must be re-validated before it is used as an alternative.'
    },
    {
      q: 'Do you provide a Certificate of Conformance (CoC) with microcontroller orders?',
      a: 'Yes. Orders from our authorized lines can ship with a Certificate of Conformance and the date and lot codes of the parts supplied.'
    },
    {
      q: 'Can you supply pre-programmed microcontrollers?',
      a: 'Tell us in the RFQ. Factory-new parts arrive blank; programming needs an agreed file, checksum and marking before the order is confirmed.'
    }
  ],
  related: [
    { label: 'AT89S52 / AT89S51 8051 guide', href: '/product/microcontroller/at89s52' },
    { label: 'AT24C02 serial EEPROM', href: '/product/integrated-circuit/at24c02' },
    { label: 'Integrated circuits distributor', href: '/ic-distributor' },
    { label: 'Authorized semiconductor brands', href: '/authorized-distributor-brands' }
  ],
  sources: [
    'STMicroelectronics STM32F103x8/STM32F103xB datasheet (ordering information scheme)',
    'STMicroelectronics STM8S003F3/STM8S003K3 datasheet',
    'Microchip PIC16F87XA datasheet (DS39582B, product identification system)',
    'Microchip ATmega32A and AT89S52 datasheets (ordering information)',
    'Texas Instruments MSP430G2x53 datasheet (device options)'
  ]
};
