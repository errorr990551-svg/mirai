// Power MOSFET distributor page.
// Part figures: Infineon IRF3205PbF, IRFB4227PbF, IRFP4668PbF, IRFZ24NPbF and IRF9Z24NPbF datasheets;
// STMicroelectronics STP55NF06 and STW4N150 datasheets.
export default {
  slug: 'mosfet-distributor',
  categorySlug: 'mosfet-transistor',
  title: 'Power MOSFET Distributor and Supplier in India',
  metaTitle: 'Power MOSFET Distributor & Supplier in India | Mirai Tech',
  metaDescription: 'Power MOSFET distributor and supplier in India with authorized ST and onsemi lines: logic-level, automotive AEC-Q101, high-voltage and TO-252 parts.',
  h1: 'Power MOSFET Distributor and Supplier in India',
  author: 'Mirai Technologies Technical Sourcing Desk',
  updatedDate: '2026-12-17',
  intro: "Mirai Technologies supplies power MOSFETs to OEM and EMS manufacturers across India from Mumbai. We are an authorized distributor for STMicroelectronics and onsemi, and we also supply Infineon, Vishay and other makers' parts: from logic-level SOT-23 load switches to 1500 V TO-247 devices, in cut tape, tubes or full reels, with a GST invoice.",
  sections: [
    {
      heading: 'MOSFET Ranges We Supply, by Voltage Class',
      content: 'Power MOSFETs are usually shortlisted by voltage class first, because the class follows from the supply rail the part switches. RDS(on), package and gate drive are compared within that class.',
      bullets: [
        '20 to 40 V: battery packs, BMS load switches, synchronous buck converters and 12 V motor drives. Logic-level parts, with RDS(on) specified at a gate drive of 4.5 V or lower, are common in this class.',
        '55 to 100 V: 12 V, 24 V and 48 V systems such as inverters, e-bike and BLDC controllers, and solenoid drivers. Examples: IRF3205 (55 V, 8.0 mΩ max) and STP55NF06 (60 V, 18 mΩ max).',
        '150 to 250 V: 48 V-input converters and high-current inverter stages. Examples: IRFB4227 (200 V, 24 mΩ max, TO-220) and IRFP4668 (200 V, 9.7 mΩ max, TO-247AC).',
        '500 to 900 V: offline SMPS, PFC stages and LED drivers, where planar and superjunction MOSFETs compete on RDS(on), switching loss and cost.',
        '1000 to 1500 V: low-current, high-voltage switching such as auxiliary supplies fed from rectified three-phase mains. Example: STW4N150 (1500 V, 4 A, 6 Ω typical).'
      ],
      links: [
        { label: 'MOSFET catalog', href: '/products/mosfet-transistor' },
        { label: 'IGBT distributor', href: '/igbt-distributor' }
      ]
    },
    {
      heading: 'Datasheet Lines to Check Before You Order',
      content: 'Two MOSFETs with the same voltage and current on page one can behave very differently in your circuit. These are the figures worth checking against your operating point before you approve a part or an alternative:',
      bullets: [
        'The headline drain current is a case-temperature (TC = 25 °C) rating that assumes a perfect heatsink. The IRF3205PbF is rated 110 A at TC = 25 °C but 80 A at TC = 100 °C; on a real heatsink the usable current is set by your thermal design.',
        'RDS(on) is quoted at a stated gate voltage and drain current. A part specified only at VGS = 10 V is not fully enhanced by a 3.3 V or 5 V microcontroller pin: choose a logic-level part or add a gate driver.',
        'RDS(on) rises with junction temperature. Use the normalized RDS(on)-versus-temperature curve, not the 25 °C table value, when you calculate conduction loss.',
        'VGS(th) is where the MOSFET starts to conduct (the IRF3205PbF is specified at 2.0 to 4.0 V for a drain current of only 250 µA), not where it is fully on.',
        'Total gate charge (Qg) and gate-drain charge (Qgd) set gate-driver current and switching loss. Compare them, not input capacitance alone, when switching at tens of kilohertz or more.',
        'Body-diode reverse recovery (trr, Qrr) matters in half-bridges and synchronous rectifiers, where the diode conducts every cycle.',
        'Single-pulse avalanche energy (EAS) shows how much unclamped inductive energy the part can absorb: 760 mJ for the IRFP4668PbF against 71 mJ for the IRFZ24NPbF. Relay, solenoid and motor loads without a clamp depend on it.',
        'The safe operating area (SOA) graph decides whether a part survives linear-mode duty such as inrush limiting, hot-swap or an electronic load. A very low RDS(on) does not mean good linear-mode capability.'
      ]
    },
    {
      heading: 'Automotive-Grade MOSFETs (AEC-Q101)',
      content: "AEC-Q101 is the Automotive Electronics Council's stress-test qualification for discrete semiconductors. Makers sell automotive-qualified MOSFETs under their own order codes, usually marked with a prefix or suffix, and back them with production part approval (PPAP) documents and controlled change notification.",
      bullets: [
        'Order the automotive code, not the commercial part with the same base number. The silicon may be similar, but qualification, traceability and change control apply only to the automotive order code.',
        'Check the ordering table in the datasheet: it lists which codes are AEC-Q101 qualified and which packs (tape and reel or tube) they ship in.',
        'If your customer needs a maximum date-code age or a single lot per reel, write it into the purchase order so the quotation reflects it.',
        'Automotive programs often need the same part for many years. Ask for the lifecycle status of each part before you design it in, and plan last-time buys from product change notices.'
      ]
    },
    {
      heading: 'High-Voltage MOSFETs: Planar, Superjunction and 1500 V Parts',
      content: "Above about 500 V, a conventional planar MOSFET needs a large die to reach a low RDS(on). Superjunction (charge-balance) designs reach a much lower RDS(on) for the same voltage and die area, which is why they dominate offline power supplies and PFC stages. Infineon's CoolMOS and ST's MDmesh are superjunction families.",
      bullets: [
        'Superjunction parts switch very fast. When one replaces an older planar part, expect to revisit gate resistance, layout and snubbing to control ringing and EMI.',
        'Standard superjunction body diodes have high reverse-recovery charge. For hard-switched bridges and resonant (LLC, phase-shift) converters, makers offer fast-body-diode versions.',
        'Parts such as the STW4N150 (1500 V, 4 A, 6 Ω typical) are meant for low-current, high-voltage duty. Their RDS(on) is far too high for a main power stage.'
      ]
    },
    {
      heading: 'TO-252 (DPAK) and Other MOSFET Packages',
      content: 'TO-252, better known as DPAK, is a surface-mount package whose metal tab is the drain. It has no heatsink of its own: the PCB copper under the tab is the heatsink, so the junction-to-ambient figure in a datasheet only applies to the copper area given in its footnote.',
      bullets: [
        'DPAK (TO-252) and D2PAK (TO-263) are the surface-mount relatives of the TO-220. On both, the tab is the drain and the centre lead is trimmed; D2PAK has the larger tab for higher dissipation.',
        "The fully insulated TO-220FP needs no insulating pad, but its higher junction-to-case thermal resistance lowers the rating: ST's STP55NF06FP is rated 30 W against 110 W for the STP55NF06 in a standard TO-220 (TC = 25 °C).",
        'Power QFN packages (such as 5 × 6 mm) give the lowest resistance and inductance for their size but need thermal vias and a controlled reflow profile.',
        'When you change package to save space or cost, recheck the thermal path, not just the footprint.'
      ]
    },
    {
      heading: 'Counterfeit and Remarked MOSFETs: What to Watch For',
      content: 'Popular high-current part numbers are copied in the open market because a smaller, cheaper die can be packaged and marked as a premium part. Such a fake usually passes a quick diode or continuity check and fails under load.',
      bullets: [
        'Measure RDS(on) at the datasheet gate voltage and a realistic pulsed current, and compare it with the maximum. A much higher reading is the clearest sign of a smaller die.',
        'Compare gate charge or input capacitance with the datasheet: a smaller die shows much lower capacitance.',
        'Check that markings, date codes and lot codes are consistent across a tube or reel, and look for re-marking or resurfacing on the package top.',
        'Buy through the maker\'s authorized channel where you can. Mirai is authorized for STMicroelectronics and onsemi. For other makers, ask any supplier, including us, where the parts were bought and what documents come with them.'
      ]
    },
    {
      heading: 'Ordering MOSFETs in Volume',
      content: 'A complete RFQ line lets a distributor quote the right part the first time. For wholesale and production orders, include:',
      bullets: [
        'The full order code, including the packing suffix (tube, tape and reel) and any automotive prefix or suffix.',
        'Quantity per build and expected annual volume, so pricing can follow factory pack sizes. For example, the IRF3205PbF ships 50 to a tube and the IRFP4668PbF 25 to a tube.',
        'Alternatives your engineering team has already approved, if any.',
        'Date-code limits and the documents you need, such as a Certificate of Conformance (CoC) and RoHS or REACH declarations.'
      ]
    }
  ],
  packageTableTitle: 'MOSFET Packages Compared',
  packageTable: [
    { packageType: 'TO-220', mounting: 'Through-hole', powerRating: 'Infineon describes it as suited to about 50 W in commercial and industrial use; die ratings such as 200 W (IRF3205PbF at TC = 25 °C) assume an ideal heatsink', typicalUse: 'Inverters, motor drives, SMPS' },
    { packageType: 'TO-220FP', mounting: 'Through-hole, fully insulated', powerRating: 'No insulating pad needed, but lower rating: 30 W for STP55NF06FP vs 110 W in TO-220', typicalUse: 'SMPS and boards with a shared heatsink' },
    { packageType: 'TO-247', mounting: 'Through-hole', powerRating: 'Larger die and tab; IRFP4668PbF is rated 520 W at TC = 25 °C', typicalUse: 'Welding, solar and UPS inverters, high-current DC switching' },
    { packageType: 'D2PAK (TO-263)', mounting: 'Surface mount', powerRating: 'Drain tab soldered to PCB copper; dissipation depends on copper area and vias', typicalUse: 'Automotive and industrial modules, high-current boards' },
    { packageType: 'DPAK (TO-252)', mounting: 'Surface mount', powerRating: 'Smaller tab than D2PAK; PCB copper is the heatsink', typicalUse: 'DC-DC converters, LED drivers, 12 to 24 V loads' },
    { packageType: 'Power QFN (e.g. 5 × 6 mm)', mounting: 'Surface mount', powerRating: 'Exposed drain pad with very low junction-to-case resistance; needs thermal vias', typicalUse: 'Synchronous buck converters, BMS, motor drives' },
    { packageType: 'SOT-23', mounting: 'Surface mount', powerRating: 'Low power; check the PCB-mounted junction-to-ambient figure', typicalUse: 'Logic-level load switches, level shifting' }
  ],
  featuredParts: [
    { partNumber: 'IRFP4668PbF', specs: 'N-ch 200 V, 130 A (TC 25 °C), 9.7 mΩ max, TO-247AC', brand: 'Infineon', application: 'High-current inverter and DC switching', href: '/product/mosfet-transistor/irfp4668', inCatalog: true },
    { partNumber: 'IRFB4227PbF', specs: 'N-ch 200 V, 65 A (TC 25 °C), 24 mΩ max, TO-220', brand: 'Infineon', application: '200 V class switching stages', href: '/product/mosfet-transistor/irfb4227', inCatalog: true },
    { partNumber: 'STP55NF06', specs: 'N-ch 60 V, 50 A, 18 mΩ max, TO-220', brand: 'STMicroelectronics', application: '12 to 24 V motor and load switching', href: '/product/mosfet-transistor/p55nf06', inCatalog: true },
    { partNumber: 'STW4N150', specs: 'N-ch 1500 V, 4 A, 6 Ω typ, TO-247', brand: 'STMicroelectronics', application: 'High-voltage auxiliary supplies', href: '/product/mosfet-transistor/stw4n150', inCatalog: true },
    { partNumber: 'IRFZ24NPbF', specs: 'N-ch 55 V, 17 A, 70 mΩ max, TO-220', brand: 'Infineon', application: 'Low-current 12 V switching', href: '/product/mosfet-transistor/irfz24n', inCatalog: true },
    { partNumber: 'IRF9Z24NPbF', specs: 'P-ch −55 V, −12 A, 175 mΩ max, TO-220', brand: 'Infineon', application: 'High-side switching in 12 V systems', href: '/product/mosfet-transistor/irf9z24n', inCatalog: true },
    { partNumber: 'IRF3205PbF', specs: 'N-ch 55 V, 110 A (TC 25 °C), 8.0 mΩ max, TO-220', brand: 'Infineon', application: '12 V inverters and motor drives' }
  ],
  faqs: [
    {
      q: 'Are you an authorized MOSFET distributor?',
      a: 'We are an authorized distributor for STMicroelectronics and onsemi, so MOSFETs from those makers come through the manufacturer channel with a Certificate of Conformance. We also supply Infineon (including former International Rectifier parts), Vishay and other brands, which are not authorized lines for us; ask us about the source and documents before you order.'
    },
    {
      q: 'What is the difference between a MOSFET distributor, supplier and wholesaler?',
      a: 'The terms overlap in practice. An authorized distributor buys from the manufacturer under a franchise agreement. Independent suppliers and wholesalers buy from distributors, from other companies\' excess stock or on the open market. For production builds, the authorized channel gives you traceability back to the factory.'
    },
    {
      q: 'Which MOSFETs are AEC-Q101 qualified?',
      a: 'Only the automotive order codes. A commercial MOSFET and its automotive version can share a base part number, but AEC-Q101 qualification, PPAP support and change control apply to the automotive code alone. The datasheet ordering table shows which codes are qualified.'
    },
    {
      q: 'Can I replace a MOSFET with one that has a higher current rating?',
      a: 'Not automatically. A higher-current part usually has a larger die with more gate charge and capacitance, which can overload the gate driver or slow switching, and its threshold voltage, body diode and pinout can differ. Compare VDS, RDS(on) at your gate voltage, Qg, body-diode recovery and package before approving it.'
    },
    {
      q: 'Do you supply TO-252 (DPAK) MOSFETs?',
      a: 'Yes. We quote DPAK (TO-252) and D2PAK (TO-263) MOSFETs on tape and reel or cut tape. In both packages the tab is the drain and the PCB copper acts as the heatsink, so check the datasheet thermal figures against your board layout.'
    },
    {
      q: 'How can I tell if an IRF3205 or another high-current MOSFET is fake?',
      a: 'Measure RDS(on) at VGS = 10 V with a pulsed current; the IRF3205PbF maximum is 8.0 mΩ at 62 A. A much higher reading, low gate capacitance, inconsistent markings or mixed date codes in one tube all point to a smaller, remarked die. Buying through an authorized channel removes most of this risk.'
    },
    {
      q: 'What is the minimum order quantity (MOQ) for power MOSFETs?',
      a: 'We offer low MOQs for prototypes and EMS production batches. Small quantities can be supplied as cut tape or part tubes, and production orders in full factory packs such as tubes and reels.'
    }
  ],
  related: [
    { label: 'IGBT supplier and distributor', href: '/igbt-distributor' },
    { label: 'Transistor distributor (BJT and Darlington)', href: '/transistor-distributor' },
    { label: 'IR2110 high- and low-side gate driver', href: '/product/integrated-circuit/ir2110' },
    { label: 'Authorized semiconductor brands', href: '/authorized-distributor-brands' }
  ],
  sources: [
    'Infineon IRF3205PbF, IRFB4227PbF, IRFP4668PbF, IRFZ24NPbF and IRF9Z24NPbF datasheets',
    'STMicroelectronics STB55NF06 / STP55NF06 / STP55NF06FP datasheet',
    'STMicroelectronics STFW4N150 / STP4N150 / STW4N150 datasheet'
  ]
};
