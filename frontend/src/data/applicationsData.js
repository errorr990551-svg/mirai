// Technical Specifications & Applications Data for Mirai Technologies B2B Guides

export const applicationsData = [
  {
    slug: 'solar-inverter-components',
    title: 'Solar Inverter Power Semiconductors & Component BOM Guide',
    metaTitle: 'Solar Inverter Components & Semiconductors | Mirai Tech',
    metaDescription: 'Complete technical BOM guide for string solar inverters: High-voltage MOSFETs (1500V), IGBT modules, MPPT controllers, optocouplers & comparators.',
    primaryKeyword: 'components for solar inverter',
    secondaryKeywords: 'solar inverter mosfet, solar inverter igbt india, mppt power components, string inverter bom',
    author: 'Mirai Technologies',
    heroContent: 'Technical walkthrough of solar string inverter power topologies, MPPT boost stages, grid-tie DC-AC inversion, and component selection criteria for high-efficiency solar conversion.',
    sections: [
      {
        heading: 'Solar String Inverter Topology & Power Stage Overview',
        content: 'Modern solar string inverters convert variable DC voltage from photovoltaic arrays into clean, grid-synchronized AC power. The power conversion architecture typically comprises two primary stages: a DC-DC Maximum Power Point Tracking (MPPT) boost stage and a full-bridge DC-AC inverter stage. Selecting power semiconductors with low conduction and switching losses is essential to achieve >98% peak operating efficiency.'
      },
      {
        heading: 'Why High-Voltage Rating (650V / 1200V / 1500V) Matters',
        content: 'PV strings are designed for maximum system voltages of up to 1000 V or 1500 V DC, and a string\'s open-circuit voltage rises as the panels get colder. Every switch on the DC side must withstand the highest bus voltage plus switching spikes: a two-level stage on a 1000 V-class bus needs 1200 V-class devices, while 1500 V systems usually use three-level topologies, in which each device blocks only part of the bus voltage.'
      },
      {
        heading: 'Auxiliary Power Supply & Signal Isolation',
        content: 'An auxiliary flyback supply inside the inverter powers the gate drivers, sensing circuits and control microcontroller directly from the high-voltage DC bus. Its switch must be rated well above the bus voltage, because a flyback switch also sees the reflected output voltage and a leakage-inductance spike at turn-off; this is why 1500 V MOSFETs such as the STW4N150 are used on 1000 V-class buses. Optocouplers such as the PC817 carry control and feedback signals across the isolation barrier.'
      }
    ],
    bom: [
      { partNumber: 'STW4N150', category: 'Power MOSFET', specs: '1500V 4A N-Ch TO-247', application: 'Auxiliary Flyback Switch on 1000V-Class Buses', slug: 'mosfet-transistor', href: '/product/mosfet-transistor/stw4n150' },
      { partNumber: 'IRFP460', category: 'Power MOSFET', specs: '500V 20A N-Ch TO-247', application: 'Boost Stage in Small Single-Phase Inverters (DC Link Around 400V)', slug: 'mosfet-transistor', href: '/product/mosfet-transistor/irfp460' },
      { partNumber: 'FGH60N60SMD', category: 'Discrete IGBT', specs: '600V Field Stop, 60A at 100°C TO-247', application: 'Single-Phase Inverter Bridge & PFC', slug: 'igbts' },
      { partNumber: 'PC817', category: 'Optocoupler', specs: 'Phototransistor DIP-4', application: 'High-Voltage Galvanic Signal Isolation', slug: 'optocouplers' },
      { partNumber: 'LM339', category: 'Comparator IC', specs: 'Quad Voltage Comparator DIP-14', application: 'Grid Voltage & Current Sensing Protection', slug: 'integrated-circuit', href: '/product/integrated-circuit/lm339' }
    ]
  },
  {
    slug: 'welding-machine-components',
    title: 'Inverter Welding Machine IGBTs, MOSFETs & Repair Parts',
    metaTitle: 'Inverter Welding Machine IGBTs & MOSFETs India | Mirai Tech',
    metaDescription: 'Technical guide on inverter welder topology, IGBT thermal stress, switching frequency & repair sourcing. In-stock FGL60N100, IRFP460 & IR2110.',
    primaryKeyword: 'igbt for welding machine',
    secondaryKeywords: 'welding inverter igbt india, welding machine mosfet, arc welder repair parts, fgl60n100 welding igbt',
    author: 'Mirai Technologies',
    heroContent: 'Inverter arc welding machines subject power switching devices to extreme thermal cycling and high current pulses. Learn how to select and replace heavy-duty IGBTs and driver ICs.',
    sections: [
      {
        heading: 'Inverter Welder Power Topology (Half-Bridge & Full-Bridge)',
        content: 'Modern MMA and TIG inverter welding power supplies replace heavy 50Hz transformers with high-frequency (20kHz to 100kHz) SMPS circuits. A full-bridge or half-bridge configuration of discrete IGBTs switches rectified mains power into a high-frequency ferrite transformer, significantly reducing machine weight while enabling precise arc current regulation.'
      },
      {
        heading: 'Why Welding Kills IGBTs: Thermal Stress & Inductive Spikes',
        content: 'Short circuits are an inherent part of the SMAW (stick welding) process during arc ignition and droplet transfer. When arc short circuits occur, switching transistors experience sudden current spikes. Insufficient gate drive voltage, excessive dv/dt, or degraded thermal paste under TO-247 packages lead to thermal runaway and collector-emitter shorts.'
      },
      {
        heading: 'Repair vs New-Build Sourcing Guidance',
        content: 'When replacing blown IGBTs in welding machines, always replace all switching devices in the affected bridge leg simultaneously. Mixing different batch codes or brands causes current imbalance across parallel devices. Clean heat sinks thoroughly, apply fresh high-conductivity thermal paste, and inspect the gate-drive circuit (driver ICs or gate-drive optocouplers) and the gate resistors.'
      }
    ],
    bom: [
      { partNumber: 'FGL60N100', category: 'Discrete IGBT', specs: '1000V 60A NPT TO-264', application: 'Main Inverter Switching Bridge', slug: 'igbts', href: '/product/mosfet-transistor/fgl60n100' },
      { partNumber: 'IRFP460', category: 'Power MOSFET', specs: '500V 20A N-Ch TO-247', application: 'Auxiliary Power Supply & High-Freq Inverter', slug: 'mosfet-transistor', href: '/product/mosfet-transistor/irfp460' },
      { partNumber: 'IR2110', category: 'Gate Driver IC', specs: 'High/Low-Side Driver 500V DIP-14', application: 'Half-Bridge IGBT/MOSFET Gate Drive', slug: 'integrated-circuit', href: '/product/integrated-circuit/ir2110' },
      { partNumber: 'LM339', category: 'Comparator IC', specs: 'Quad Comparator DIP-14', application: 'Over-Current & Arc Protection Circuit', slug: 'integrated-circuit', href: '/product/integrated-circuit/lm339' }
    ]
  },
  {
    slug: 'smps-repair-parts',
    title: 'Industrial SMPS Repair Components & Troubleshooting Guide',
    metaTitle: 'SMPS Repair Components & Parts India | Mirai Technologies',
    metaDescription: 'Industrial power supply & SMPS repair guide: Identifying blown switching MOSFETs, PWM controllers, bridge rectifiers & optocouplers with replacement specs.',
    primaryKeyword: 'smps repair components india',
    secondaryKeywords: 'smps repair parts, power supply repair components india, blown smps mosfet replacement, industrial smps ic',
    author: 'Mirai Technologies',
    heroContent: 'Comprehensive component breakdown for diagnosing and repairing industrial Switched-Mode Power Supplies (SMPS), open-frame power units, and DIN-rail supplies.',
    sections: [
      {
        heading: 'Common SMPS Failure Modes & Diagnostic Flow',
        content: 'Industrial SMPS units fail from input surges, heat and heavy load transients. When a supply dies completely, the usual suspects are the primary switching MOSFET, the input bridge rectifier and the PWM controller IC. A blown input fuse usually points to a shorted primary MOSFET or bridge rectifier, so check both before fitting a new fuse.'
      },
      {
        heading: 'Identifying Blown Components & Substitution Rules',
        content: 'When the original switching MOSFET is obsolete or unavailable, the replacement must match or exceed its drain-source voltage (VDS) and continuous drain current (ID), have an RDS(on) equal to or lower than the original so it does not run hotter on the primary heat sink, and have a total gate charge (Qg) no higher than the original, so the controller can still switch it cleanly. Check the package and pinout too.'
      },
      {
        heading: 'Essential Auxiliary Circuit Components',
        content: 'Beyond the primary power switch, SMPS feedback networks rely on precision shunt regulators (TL431) and optocouplers (PC817) to maintain secondary voltage regulation. Always verify feedback optocouplers when an SMPS exhibits output voltage fluctuation or fails to start under load.'
      }
    ],
    bom: [
      { partNumber: 'IRFP460', category: 'Power MOSFET', specs: '500V 20A N-Ch TO-247', application: 'Primary Flyback / Forward Power Switch', slug: 'mosfet-transistor', href: '/product/mosfet-transistor/irfp460' },
      { partNumber: 'PC817', category: 'Optocoupler', specs: 'Phototransistor DIP-4', application: 'Secondary Feedback Voltage Isolation', slug: 'optocouplers' },
      { partNumber: 'LM339', category: 'Comparator IC', specs: 'Quad Voltage Comparator DIP-14', application: 'Over-Voltage & Short-Circuit Protection', slug: 'integrated-circuit', href: '/product/integrated-circuit/lm339' },
      { partNumber: 'NE555', category: 'Timer IC', specs: 'Precision Timer DIP-8', application: 'Auxiliary PWM Pulse Generation', slug: 'integrated-circuit', href: '/product/integrated-circuit/ne555' },
      { partNumber: 'LM7805', category: 'Voltage Regulator', specs: '5V 1.5A TO-220', application: 'Secondary Control Logic Voltage Rail', slug: 'integrated-circuit', href: '/product/voltage-regulator/78xx' }
    ]
  },
  {
    slug: 'ev-charger-components',
    title: 'EV Charger Power Electronics & Component Selection Guide',
    metaTitle: 'EV Charger Components & Power Electronics India | Mirai Tech',
    metaDescription: 'AC & DC EV charger power conversion guide: High-current MOSFETs, IGBTs, automotive-qualified rectifiers & gate drivers for EV charging stations.',
    primaryKeyword: 'ev charger components india',
    secondaryKeywords: 'ev charger mosfet india, ev charging power components, ac wallbox components, dc fast charger power stage',
    author: 'Mirai Technologies',
    heroContent: 'Technical guide on AC Level 2 wallbox chargers and DC Fast Charging (DCFC) power conversion modules, PFC stages, and power semiconductor requirements.',
    sections: [
      {
        heading: 'AC vs DC EV Charging Power Topologies',
        content: 'AC EV charging stations (Level 1 & Level 2 Wallboxes) pass AC grid power directly to the electric vehicle on-board charger (OBC), requiring relay control, safety isolation, and energy metering. In contrast, DC Fast Chargers (DCFC) perform high-power AC-to-DC rectification and DC-DC conversion within the charger cabinet, delivering up to 1000V DC directly to the vehicle battery pack.'
      },
      {
        heading: 'PFC & DC-DC Power Stage Requirements',
        content: 'The active Power Factor Correction (PFC) stage of a fast EV charger boosts rectified grid voltage while maintaining a near-unity power factor. Power MOSFETs and IGBTs operating in the PFC and resonant LLC DC-DC stages must provide extremely low switching losses and high thermal reliability.'
      },
      {
        heading: 'Automotive Qualification & Quality Questions',
        content: 'Outdoor chargers face heat, dust, humidity and wide temperature swings, so their components are chosen for at least the industrial temperature range (−40 °C to +85 °C). AEC-Q qualified parts are not required in a stationary charger, but some designers choose them for the extra qualification margin; ask for the exact order code of the qualified version when you need it.'
      }
    ],
    bom: [
      { partNumber: 'IRFP4668', category: 'Power MOSFET', specs: '200V 130A N-Ch TO-247', application: 'Synchronous Rectification in Low-Voltage (48-72V) Chargers', slug: 'mosfet-transistor', href: '/product/mosfet-transistor/irfp4668' },
      { partNumber: 'FGH60N60SMD', category: 'Discrete IGBT', specs: '600V Field Stop, 60A at 100°C TO-247', application: 'PFC Boost Stage', slug: 'igbts' },
      { partNumber: 'STP55NF06', category: 'Power MOSFET', specs: '60V 50A TO-220', application: 'Auxiliary Control & Lock Actuator Driver', slug: 'mosfet-transistor', href: '/product/mosfet-transistor/p55nf06' },
      { partNumber: 'PC817', category: 'Optocoupler', specs: 'Phototransistor DIP-4', application: 'Safety Interlock & Signal Isolation', slug: 'optocouplers' }
    ]
  },
  {
    slug: 'motor-drive-components',
    title: 'Motor Drive & Variable Frequency Drive (VFD) Components',
    metaTitle: 'Motor Drive & VFD Components India | Mirai Technologies',
    metaDescription: 'Three-phase motor drive & VFD component guide: Inverter bridge IGBTs, gate drivers, optocouplers & Darlington arrays for motor speed control.',
    primaryKeyword: 'motor drive components india',
    secondaryKeywords: 'vfd repair parts india, motor driver ic supplier india, 3 phase inverter igbt, vfd mainboard components',
    author: 'Mirai Technologies',
    heroContent: 'Technical guide on three-phase motor drive power bridges, gate driver isolation, and component selection for VFD manufacturing and industrial repair.',
    sections: [
      {
        heading: 'Three-Phase Inverter Bridge Architecture',
        content: 'Variable Frequency Drives (VFDs) control AC induction and BLDC motors by converting AC mains power into DC, then using a three-phase six-switch inverter bridge to generate pulse-width modulated (PWM) AC output at variable frequencies.'
      },
      {
        heading: 'Gate Drive Isolation & dv/dt Protection',
        content: 'High-side IGBTs in a three-phase bridge float at the DC bus potential, so their gate drive has to float with them. Dedicated gate driver ICs or isolated gate-drive optocouplers do this job; a triac driver optocoupler such as the MOC3021 is made for firing triacs on AC lines, not for driving IGBT gates. Check the offset-voltage and dv/dt ratings of the driver against the bus: the IR2110 is rated for a 500 V offset (600 V for the IR2113) and 50 V/ns of offset slew.'
      },
      {
        heading: 'IGBT vs MOSFET Selection by Power Level',
        content: 'For low-voltage motor drives (BLDC fans, e-bikes, power tools) and drives under about 500 W switching at high frequency, power MOSFETs give the lowest losses. Mains-powered VFDs use IGBTs, as discretes or modules: 600 V or 650 V parts for 230 V drives, whose DC bus is about 325 V, and 1200 V parts for 400-415 V drives, whose DC bus is about 565-590 V.'
      }
    ],
    bom: [
      { partNumber: 'FGH60N60SMD', category: 'Discrete IGBT', specs: '600V Field Stop, 60A at 100°C TO-247', application: 'Three-Phase Bridge in 230V Drives', slug: 'igbts' },
      { partNumber: 'IRFP4668', category: 'Power MOSFET', specs: '200V 130A TO-247', application: 'Low-Voltage BLDC Motor Drive Stage', slug: 'mosfet-transistor', href: '/product/mosfet-transistor/irfp4668' },
      { partNumber: 'ULN2003', category: 'Driver IC', specs: '7-Ch Darlington Array DIP-16', application: 'Relay & Indicator Peripheral Driver', slug: 'integrated-circuit', href: '/product/integrated-circuit/uln2003' },
      { partNumber: 'TIP122', category: 'Transistor', specs: '100V 5A NPN Darlington TO-220', application: '24V Fan, Relay & Solenoid Driver', slug: 'transistor' },
      { partNumber: 'IR2110', category: 'Gate Driver IC', specs: 'High/Low-Side Driver 500V DIP-14', application: 'Bridge Gate Drive (DC Bus up to 500V)', slug: 'integrated-circuit', href: '/product/integrated-circuit/ir2110' }
    ]
  },
  {
    slug: 'ups-inverter-components',
    title: 'UPS & Home Inverter Power Components & Repair BOM',
    metaTitle: 'UPS & Home Inverter Components India | Mirai Technologies',
    metaDescription: 'Home inverter & online UPS power component guide: low-RDS(on) MOSFETs (IRF3205), TRIACs, battery charger components & comparator ICs.',
    primaryKeyword: 'ups inverter components india',
    secondaryKeywords: 'home inverter mosfet india, ups repair parts, irf3205 inverter mosfet, bt136 triac ups',
    author: 'Mirai Technologies',
    heroContent: 'Comprehensive component guide for home sine-wave inverters, commercial UPS systems, and battery charging power stages.',
    sections: [
      {
        heading: 'Square Wave vs Pure Sine Wave Inverter Topologies',
        content: 'Home inverters run from low DC battery voltages of 12 V, 24 V or 48 V. A square-wave inverter switches the transformer primary at 50 Hz; a sine-wave inverter switches its MOSFET bridge with high-frequency PWM so that the output, after the transformer and filter, follows a sine wave. Low-voltage, high-current N-channel MOSFETs such as the IRF3205 or IRFZ44N (both 55 V) suit 12 V and 24 V systems; 48 V systems need higher-voltage parts.'
      },
      {
        heading: 'Battery Charging Stage & Relay Switching',
        content: 'When mains power is present, the inverter charges the battery. Many sine-wave designs charge through the same MOSFET bridge and transformer, run in reverse under PWM control, while older designs use SCR-controlled chargers. A comparator such as the LM339, or the microcontroller\'s ADC, watches the battery voltage to stop charging at the right level.'
      },
      {
        heading: 'Components That Fail Most in Service',
        content: 'Output short circuits, heavy surges and a reversed battery are the usual causes of MOSFET failure in the low-voltage bridge. Replace every MOSFET in the affected leg, check the gate resistors and driver stage, and find and fix the cause before powering the inverter again.'
      }
    ],
    bom: [
      { partNumber: 'IRF3205', category: 'Power MOSFET', specs: '55V 110A N-Ch TO-220', application: '12V Primary Inverter H-Bridge Switch', slug: 'mosfet-transistor' },
      { partNumber: 'IRFZ44N', category: 'Power MOSFET', specs: '55V 49A N-Ch TO-220', application: 'Compact Inverter Power Stage', slug: 'mosfet-transistor' },
      { partNumber: 'LM339', category: 'Comparator IC', specs: 'Quad Comparator DIP-14', application: 'Battery High/Low Cutoff Sensing', slug: 'integrated-circuit', href: '/product/integrated-circuit/lm339' },
      { partNumber: 'BT136', category: 'TRIAC', specs: '600V 4A TO-220', application: 'Small AC Load Switching & Phase Control', slug: 'igbts' },
      { partNumber: 'LM7805', category: 'Voltage Regulator', specs: '5V 1.5A TO-220', application: 'Microcontroller 5V Supply Rail', slug: 'integrated-circuit', href: '/product/voltage-regulator/78xx' }
    ]
  },
  {
    slug: 'mosfet-igbt-for-ev',
    title: 'MOSFET & IGBT Distributor for EV Manufacturers',
    metaTitle: 'MOSFETs & IGBTs for EV Design & Chargers | Mirai Tech',
    metaDescription: 'Power MOSFETs and IGBTs for EV motor controllers, chargers and battery management systems in India, with authorized STMicroelectronics and onsemi lines.',
    primaryKeyword: 'MOSFET IGBT distributor for EV manufacturers',
    secondaryKeywords: 'power electronics components for EV design, ev charger mosfet india, ev traction inverter igbt',
    author: 'Mirai Technologies',
    heroContent: 'Technical component sourcing guide for electric vehicle traction inverters, on-board chargers (OBC), battery management systems (BMS), and DC-DC converters.',
    sections: [
      {
        heading: 'Why Component Sourcing Matters for EV Programs',
        content: 'Electric vehicle powertrains and charging subsystems operate under harsh thermal stress, continuous high-current pulses, and strict automotive safety standards. Sourcing traceable power MOSFETs and IGBTs through authorized distribution channels reduces the risk of counterfeit or mishandled devices, early failures and assembly-line downtime.'
      },
      {
        heading: 'Key Power Semiconductors for Electric Vehicles',
        content: 'Car traction inverters use high-voltage, high-current devices: 650 V to 1200 V IGBT modules and SiC MOSFETs. Two- and three-wheeler motor controllers run from 48-72 V packs and use low-voltage silicon MOSFETs instead, rated with margin over the fully charged pack voltage. Battery management systems use small MOSFETs for cell balancing and low-RDS(on) power MOSFETs as the disconnect switch in low-voltage packs, and isolated gate drivers protect the control electronics from the high-voltage side.'
      },
      {
        heading: 'Brands & Documentation for EV Programs',
        content: 'We supply power semiconductors from STMicroelectronics and onsemi, both authorized lines for Mirai Technologies, and from other makers such as Infineon (including the former International Rectifier range) and Vishay, which are not authorized lines. Parts from our authorized lines ship with factory date codes, a Certificate of Conformance and a direct GST invoice; for other makers, ask about the source and documents when you request a quote.'
      }
    ],
    bom: [
      { partNumber: 'IRFP4668', category: 'Power MOSFET', specs: '200V 130A N-Ch TO-247', application: 'High-Current Battery Disconnect & BMS Switch', slug: 'mosfet-transistor', href: '/product/mosfet-transistor/irfp4668' },
      { partNumber: 'STP55NF06', category: 'Power MOSFET', specs: '60V 50A TO-220', application: 'Low-Voltage Auxiliary DC-DC Switch', slug: 'mosfet-transistor', href: '/product/mosfet-transistor/p55nf06' },
      { partNumber: 'PC817', category: 'Optocoupler', specs: 'Phototransistor DIP-4', application: 'Galvanic Signal Isolation for BMS Logic', slug: 'optocouplers' }
    ]
  },
  {
    slug: 'components-for-renewable-energy',
    title: 'Electronic Components for Renewable Energy & Solar Inverters',
    metaTitle: 'Renewable Energy & Solar Inverter Parts | Mirai Tech',
    metaDescription: 'MOSFET, IGBT & IC distributor for solar inverter and renewable energy manufacturers in India, with authorized ST, onsemi, TI and Microchip lines.',
    primaryKeyword: 'electronic components for renewable energy projects',
    secondaryKeywords: 'solar inverter MOSFET IGBT supplier India, MPPT components, grid tie inverter power semiconductors',
    author: 'Mirai Technologies',
    heroContent: 'Comprehensive sourcing guide for photovoltaic (PV) solar inverters, wind energy converters, and energy storage systems (ESS). High-voltage MOSFETs, IGBTs, voltage regulators, and ICs.',
    sections: [
      {
        heading: 'Component Reliability in Solar & Renewable Systems',
        content: 'Solar string inverters and energy storage converters run outdoors for years in high ambient temperatures, and every point of efficiency is energy the owner keeps; peak efficiencies around 98% are common in string inverters. Low-loss MOSFETs and IGBTs in the MPPT boost and inverter stages, run well inside their temperature ratings, are what make a long service life possible.'
      },
      {
        heading: 'Essential Power Devices for Solar Inverter Topologies',
        content: 'MPPT boost stages use 650 V to 1500 V devices, depending on the string voltage and topology. The DC-AC bridge uses 600 V or 1200 V IGBTs, or MOSFETs in smaller designs. Auxiliary supplies and control boards use linear regulators such as the LM7805 and LM317, switching regulators, and comparators such as the LM339 for fast protection.'
      },
      {
        heading: 'Sourcing & BOM Optimization for Renewable Energy Manufacturers',
        content: 'Send your BOM for one quote across MOSFETs, IGBTs, ICs and passives. Mirai Technologies has supplied Indian manufacturers from Mumbai since 1999, delivers across India and replies within 24 hours. Parts from our authorized lines (Texas Instruments, STMicroelectronics, Microchip and onsemi) ship with factory date codes, a Certificate of Conformance and a direct GST invoice.'
      }
    ],
    bom: [
      { partNumber: 'STW4N150', category: 'Power MOSFET', specs: '1500V 4A N-Ch TO-247', application: 'High-Voltage Auxiliary SMPS Switch', slug: 'mosfet-transistor', href: '/product/mosfet-transistor/stw4n150' },
      { partNumber: 'IRFP460', category: 'Power MOSFET', specs: '500V 20A N-Ch TO-247', application: 'Boost Stage (DC Link Around 400V)', slug: 'mosfet-transistor', href: '/product/mosfet-transistor/irfp460' },
      { partNumber: 'FGH60N60SMD', category: 'Discrete IGBT', specs: '600V Field Stop, 60A at 100°C TO-247', application: 'Single-Phase Inverter Bridge & PFC', slug: 'igbts' },
      { partNumber: 'LM339', category: 'Comparator IC', specs: 'Quad Voltage Comparator DIP-14', application: 'Grid Voltage Monitoring & Protection', slug: 'integrated-circuit', href: '/product/integrated-circuit/lm339' }
    ]
  },
  {
    slug: 'industrial-automation-components',
    title: 'Electronic Components for Industrial Automation & Control',
    metaTitle: 'Industrial Automation Electronic Components | Mirai',
    metaDescription: 'Distributor of microcontrollers, ICs, optocouplers & MOSFETs for industrial automation and PLC manufacturers in India.',
    primaryKeyword: 'industrial automation components distributor India',
    secondaryKeywords: 'PLC components supplier India, sensor components, industrial control ICs, optocouplers for automation',
    author: 'Mirai Technologies',
    heroContent: 'BOM component guide for industrial programmable logic controllers (PLCs), variable frequency drives (VFDs), robotics, and industrial sensor interface boards.',
    sections: [
      {
        heading: 'Uptime and Traceability in Industrial Automation',
        content: 'Factory automation systems require 24/7 uptime in electrically noisy environments with motor inductive kickbacks and transient spikes. Using genuine semiconductors with robust noise immunity reduces unplanned downtime and maintenance costs for OEM machinery builders.'
      },
      {
        heading: 'Core Components for PLCs, Drives & Sensors',
        content: 'Industrial control boards feature microcontrollers (Microchip PIC/AVR), 7-channel Darlington array drivers (ULN2003) for driving relays and solenoids, optical isolators (PC817 for field inputs, MOC3021 triac drivers for AC outputs), and power MOSFETs for actuator control.'
      },
      {
        heading: 'Authorized Lines & BOM Quotes',
        content: 'Mirai Technologies has supplied Indian machine builders and OEMs from Mumbai since 1999. We are an authorized distributor for Texas Instruments, STMicroelectronics, Microchip (including Atmel) and onsemi (including Fairchild), and also supply other makers\' parts, which are not authorized lines. Send your BOM and we reply within 24 hours; every order comes with a GST invoice, and we deliver across India.'
      }
    ],
    bom: [
      { partNumber: 'ULN2003', category: 'Driver IC', specs: '7-Ch Darlington Array DIP-16', application: 'PLC Relay & Solenoid Actuator Driver', slug: 'integrated-circuit', href: '/product/integrated-circuit/uln2003' },
      { partNumber: 'PC817', category: 'Optocoupler', specs: 'Phototransistor DIP-4', application: 'Industrial Digital Input Signal Isolation', slug: 'optocouplers' },
      { partNumber: 'TIP122', category: 'Transistor', specs: '100V 5A NPN Darlington TO-220', application: 'Heavy Duty DC Load Switch', slug: 'transistor' },
      { partNumber: 'LM358', category: 'Op-Amp IC', specs: 'Dual Operational Amplifier DIP-8', application: 'Analog Sensor Signal Conditioning', slug: 'integrated-circuit', href: '/product/integrated-circuit/lm358' }
    ]
  }
];

