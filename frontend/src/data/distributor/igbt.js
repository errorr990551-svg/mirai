// IGBT supplier and distributor page.
// Part figures: onsemi FGL60N100BNTD, FGH60N60SMD, FGH40N60SMD and FOD3120 datasheets.
export default {
  slug: 'igbt-distributor',
  categorySlug: 'mosfet-transistor',
  title: 'IGBT Supplier and Distributor in India',
  metaTitle: 'IGBT Supplier & Distributor in India | Mirai Tech',
  metaDescription: 'IGBT supplier and distributor in India for UPS, welding, solar and motor-drive makers: 600 V to 1000 V discrete IGBTs from authorized onsemi and ST lines.',
  h1: 'IGBT Supplier and Distributor in India',
  author: 'Power Electronics Sourcing Team',
  updatedDate: '2026-12-17',
  intro: 'Mirai Technologies supplies discrete IGBTs to UPS, welding, solar inverter, motor drive and induction-heating manufacturers across India, with authorized onsemi (including former Fairchild parts) and STMicroelectronics lines. We are a distributor, not an IGBT manufacturer: the parts we supply are made by global semiconductor makers and come with their datasheets and, from our authorized lines, a Certificate of Conformance.',
  sections: [
    {
      heading: 'IGBT Suppliers vs IGBT Manufacturers in India',
      content: 'Buyers searching for IGBT manufacturers in India are usually looking for a dependable source of genuine parts. The IGBTs used in Indian inverters, welders and drives are mostly made by global semiconductor companies and reach OEMs through distributors. What matters to a buyer is which channel the parts come from:',
      bullets: [
        'Authorized distribution: parts bought from the manufacturer, with traceability to the factory and a Certificate of Conformance. Mirai is authorized for onsemi and STMicroelectronics.',
        'Other sources: parts from other makers, excess stock or the open market. Ask any supplier where the parts were bought and what documents come with them.',
        'IGBT power modules (half-bridge, six-pack and integrated power modules) are quoted on request; module makers are not authorized lines for us.'
      ]
    },
    {
      heading: 'Choosing the Voltage Class',
      content: 'The IGBT voltage class follows from the DC-link voltage, with margin for switching overshoot:',
      table: {
        columns: ['Mains supply', 'Approximate DC link', 'Usual IGBT class'],
        rows: [
          ['230 V single-phase', 'About 325 V rectified, up to about 400 V after PFC', '600 V or 650 V'],
          ['415 V three-phase', 'About 585 V rectified', '1200 V'],
          ['690 V three-phase', 'About 975 V rectified', '1700 V']
        ]
      },
      paragraphs: [
        'Resonant converters such as induction heaters can see collector voltages well above the DC link, which is why 1000 V and higher-rated discretes are used there. Always check the worst-case collector voltage, including turn-off overshoot, against VCES.'
      ]
    },
    {
      heading: 'Reading an IGBT Datasheet',
      content: 'Discrete IGBTs that look similar on the first page can differ widely in losses and robustness. The figures to compare:',
      bullets: [
        'Collector current at TC = 100 °C, not only at 25 °C. The FGL60N100BNTD is rated 60 A at TC = 25 °C but 42 A at 100 °C; the FGH40N60SMD 80 A at 25 °C and 40 A at 100 °C.',
        'VCE(sat) sets conduction loss: 2.5 V typical (2.9 V max) at 60 A for the 1000 V FGL60N100BNTD against 1.9 V typical at 60 A for the 600 V FGH60N60SMD. Higher-voltage parts generally have higher VCE(sat).',
        'Switching energies (Eon, Eoff) set switching loss. IGBTs have a turn-off tail current, which limits hard-switching frequency compared with MOSFETs; faster IGBT families trade some VCE(sat) for lower switching loss.',
        'Co-packed diode: many discrete IGBTs include an anti-parallel fast-recovery diode (the FGL60N100BNTD has one, rated 15 A continuous at TC = 100 °C). Check its rating against the freewheeling current in your circuit.',
        'Short-circuit withstand time, where specified, decides whether a motor drive can detect a fault and turn the IGBT off safely; not every discrete IGBT is rated for it.',
        'Temperature coefficient of VCE(sat): field-stop parts such as the FGH40N60SMD have a positive coefficient, which onsemi notes makes parallel operation easier.'
      ]
    },
    {
      heading: 'IGBT Technologies: NPT, Trench and Field Stop',
      content: 'Most discrete IGBTs sold today use non-punch-through (NPT) or field-stop trench structures rather than the older punch-through (PT) design. NPT and field-stop parts have a positive VCE(sat) temperature coefficient at high current, which helps current sharing between paralleled devices. The FGL60N100BNTD is an NPT trench IGBT; the FGH40N60SMD and FGH60N60SMD are field-stop IGBTs. Within one technology, makers offer faster and lower-VCE(sat) versions, so compare switching energies as well as the technology name.'
    },
    {
      heading: 'Gate Drive for IGBTs',
      content: 'Most IGBT failures in the field start at the gate driver. Points to check when you source the IGBT and its driver together:',
      bullets: [
        'Gate voltage: drive to the VGE the datasheet characterizes, commonly +15 V; many designs add a negative turn-off voltage or a Miller clamp to stop false turn-on in bridges.',
        'Isolation: gate-drive optocouplers such as onsemi\'s FOD3120 (2.5 A peak output, 35 kV/µs common-mode immunity) isolate and drive in one package; bootstrap drivers such as the IR2110 suit lower-voltage half-bridges.',
        'Gate resistance sets switching speed, losses and EMI; keep the gate loop short and use separate turn-on and turn-off resistors where needed.',
        'Protection: desaturation detection and a controlled soft turn-off protect the IGBT during short circuits.'
      ],
      links: [
        { label: 'IR2110 / IR2113 gate driver guide', href: '/product/integrated-circuit/ir2110' },
        { label: 'Optocoupler distributor', href: '/optocoupler-distributor' }
      ]
    },
    {
      heading: 'Counterfeit, Pulled and Refurbished IGBTs',
      content: 'Discrete IGBTs from scrapped welders and inverters are sometimes cleaned, re-marked and sold as new. Signs to look for:',
      bullets: [
        'Scratches, resurfacing or uneven marking on the package top; markings that rub off with solvent.',
        'Re-tinned, shortened or bent leads, or solder residue and heatsink compound on the tab.',
        'VCE(sat) or gate threshold outside datasheet limits when measured at the datasheet test conditions.',
        'Mixed date codes or lot codes in one tube. The FGL60N100BNTD, for example, ships 30 to a tube.'
      ]
    },
    {
      heading: 'Ordering IGBTs in Volume',
      bullets: [
        'Give the full order code, including any suffix for the co-packed diode or package option.',
        'State quantity per build and annual volume; TO-247 and TO-264 parts ship in tubes.',
        'If you parallel IGBTs, ask for parts from one maker and one date code.',
        'List approved alternatives and the documents you need, such as a Certificate of Conformance (CoC).'
      ]
    }
  ],
  packageTableTitle: 'IGBT Packages Compared',
  packageTable: [
    { packageType: 'TO-247', mounting: 'Through-hole', powerRating: 'FGH40N60SMD: 600 V, 40 A at TC = 100 °C', typicalUse: 'Solar inverters, UPS, welders, PFC' },
    { packageType: 'TO-264', mounting: 'Through-hole', powerRating: 'Larger body for bigger dies; FGL60N100BNTD: 1000 V, 42 A at TC = 100 °C', typicalUse: 'UPS and welding inverters' },
    { packageType: 'TO-3P', mounting: 'Through-hole', powerRating: 'Similar class to TO-247, different outline and mounting', typicalUse: 'Inverters and induction heaters' },
    { packageType: 'Power modules', mounting: 'Screw or press-fit terminals', powerRating: 'Multiple IGBTs and diodes on an insulated baseplate', typicalUse: 'Motor drives, large inverters (quoted on request)' }
  ],
  featuredParts: [
    { partNumber: 'FGL60N100BNTD', specs: '1000 V NPT trench, 60 A (TC 25 °C) / 42 A (TC 100 °C), VCE(sat) 2.5 V typ at 60 A, diode, TO-264', brand: 'onsemi (Fairchild)', application: 'UPS and welding inverters', href: '/product/mosfet-transistor/fgl60n100', inCatalog: true },
    { partNumber: 'FGH60N60SMD', specs: '600 V field stop, 120 A (TC 25 °C) / 60 A (TC 100 °C), VCE(sat) 1.9 V typ at 60 A, TO-247', brand: 'onsemi', application: 'Solar inverters, UPS, welders, PFC' },
    { partNumber: 'FGH40N60SMD', specs: '600 V field stop, 80 A (TC 25 °C) / 40 A (TC 100 °C), VCE(sat) 1.9 V typ at 40 A, TO-247', brand: 'onsemi', application: 'Solar inverters, UPS, welders, PFC' },
    { partNumber: 'FOD3120', specs: 'Gate-drive optocoupler, 2.5 A peak output, 35 kV/µs, PDIP-8', brand: 'onsemi', application: 'Isolated IGBT gate drive' }
  ],
  faqs: [
    {
      q: 'Are you an IGBT manufacturer in India?',
      a: 'No. Mirai Technologies is a distributor. We supply discrete IGBTs made by global semiconductor makers, with authorized onsemi and STMicroelectronics lines, to manufacturers across India.'
    },
    {
      q: 'IGBT or MOSFET: which should I use?',
      a: 'MOSFETs usually win at lower voltages and higher switching frequencies, where their fast switching and lack of tail current keep losses low. IGBTs usually win at high voltage and high current, such as 600 V to 1200 V inverters, welders and motor drives, where their lower conduction loss matters more.'
    },
    {
      q: 'What is the difference between IGBT and MOSFET switching losses?',
      a: 'A MOSFET turns off quickly with no tail current, so its switching loss is low at high frequency. An IGBT has lower conduction loss at high voltage but a turn-off tail current, so its switching loss rises faster with frequency.'
    },
    {
      q: 'Why is the FGL60N100 rated 60 A but my design can only use much less?',
      a: 'The 60 A figure is at a case temperature of 25 °C. At TC = 100 °C, onsemi rates it at 42 A, and the usable current in a real heatsink design also depends on switching losses and frequency.'
    },
    {
      q: 'Which voltage IGBT do I need for a 415 V three-phase drive?',
      a: 'Rectified 415 V gives a DC link of about 585 V, so 1200 V IGBTs are the usual choice. 600 V and 650 V parts suit 230 V single-phase equipment.'
    },
    {
      q: 'Do you supply IGBT modules?',
      a: 'We quote IGBT power modules on request. Module makers are not among our authorized lines, so ask about the source and documents before you order.'
    }
  ],
  related: [
    { label: 'Power MOSFET distributor', href: '/mosfet-distributor' },
    { label: 'IR2110 gate driver guide', href: '/product/integrated-circuit/ir2110' },
    { label: 'Optocoupler distributor', href: '/optocoupler-distributor' },
    { label: 'Welding machine components', href: '/applications/welding-machine-components' }
  ],
  sources: [
    'onsemi FGL60N100BNTD 1000 V, 60 A NPT trench IGBT datasheet',
    'onsemi FGH60N60SMD and FGH40N60SMD field stop IGBT datasheets',
    'onsemi FOD3120 gate drive optocoupler datasheet'
  ]
};
