// Search title, search description and page heading (H1) of every product page.
// Called once, as the last text step of build_products.mjs.
//
// Title:        IRFP4668 N-Channel MOSFET - Buy in India | In Stock | Mirai Technologies
//               The end is shortened first (Mirai Technologies → Mirai → nothing), so the part number,
//               the type and "Buy in India" stay inside the 60 characters Google shows.
// Description:  part number, type, maker, key specs, stock, bulk quantity, pan-India delivery, quote
//               request; 155 characters at most and never a price (most pages quote on request).
// H1:           the exact part number and what it is. A resistor, capacitor or connector starts with
//               its value, which is what buyers type, and ends with our stock code.
//
// Two rules the text must keep:
// - "In Stock" only where the product's own stockStatus says so; other parts say "Get a Quote".
// - A maker is named as the maker ("by Infineon") only where the product has a brand. Where the page
//   only follows a maker's datasheet it says so ("TI datasheet"): the stock itself can come from
//   another maker, who is confirmed with the quote.
import { fitTitle } from '../src/utils/metaFit.js';

const TITLE_MAX = 60;
const DESC_MAX = 155;

// The first 69 parts of the catalog: type for the title, type for the description, maker, key specs.
const PARTS = {
  '4N33M': ['Photodarlington Optocoupler', 'photodarlington optocoupler', 'onsemi / Vishay', 'CTR 500% min, 4,170V RMS isolation, DIP-6'],
  'STM8S003F3P6TR': ['Microcontroller', '8-bit microcontroller', 'STMicroelectronics', '16MHz, 8KB Flash, 1KB RAM, TSSOP-20'],
  'DS1307': ['Real-Time Clock IC', 'I2C real-time clock IC', 'Maxim / Analog Devices', '56-byte NV RAM, battery backup, DIP-8'],
  'ICL8038CCPD': ['Waveform Generator IC', 'waveform generator IC', 'Intersil / HLF', 'sine, square, triangle, up to 300kHz, DIP-14'],
  'SN74LS06N': ['Hex Inverter IC', 'hex inverter buffer', 'Texas Instruments', 'open-collector 30V, 40mA outputs, DIP-14'],
  'DS12C887': ['Real-Time Clock IC', 'real-time clock IC', 'Dallas / Maxim', 'built-in crystal and battery, 113-byte RAM, DIP-24'],
  'OP07CP': ['Precision Op-Amp IC', 'precision op-amp', 'Analog Devices / TI', '±60µV typical offset, 600kHz GBW, DIP-8'],
  'UA741CP': ['Op-Amp IC', 'general-purpose op-amp', 'Texas Instruments', '±15V supply, 0.5V/µs slew rate, DIP-8'],
  'LNK364PN': ['Off-Line Switcher IC', 'off-line switcher IC', 'Power Integrations', '700V MOSFET, 132kHz, up to 9W, DIP-8B'],
  'FL7733AMX': ['LED Driver IC', 'LED driver controller', 'onsemi', 'off-line, primary-side regulated, SOP-8'],
  'CH340G': ['USB to Serial IC', 'USB to UART bridge IC', 'WCH', 'USB 2.0 full speed, 50bps–2Mbps, SOIC-16'],
  'AD633JN': ['Analog Multiplier IC', 'analog multiplier', 'Analog Devices', 'four-quadrant, ±10V in and out, 1MHz, DIP-8'],
  'SN74HC541DWR': ['Octal Buffer IC', 'octal buffer/line driver', 'Texas Instruments', '3-state, 2V–6V supply, SOIC-20'],
  'HEF4049BT': ['Hex Inverting Buffer IC', 'hex inverting buffer', 'NXP', 'CMOS, 3V–15V supply, SOIC-16'],
  'CD4046BE': ['Phase-Locked Loop IC', 'phase-locked loop (PLL) IC', 'Texas Instruments', 'CMOS, VCO and two phase comparators, DIP-16'],
  'ADS1230IPW': ['20-Bit ADC IC', '20-bit ADC for bridge sensors', 'Texas Instruments', 'delta-sigma, internal PGA, TSSOP-16'],
  '74HC245D': ['Octal Bus Transceiver IC', 'octal bus transceiver', 'NXP / TI', '3-state, bidirectional, 2V–6V, SOIC-20'],
  'M57962L': ['IGBT Gate Driver IC', 'hybrid IGBT gate driver', 'Mitsubishi Electric', '2,500V RMS isolation, short-circuit protection'],
  'CS5460A': ['Energy Metering IC', 'single-phase energy metering IC', 'Cirrus Logic', '±0.1% linearity, SSOP-24'],
  'Si2302': ['N-Channel MOSFET', 'N-channel MOSFET', 'Vishay Siliconix', '20V, 2.6A, 57mΩ max RDS(on), SOT-23'],
  'LF357N': ['JFET Op-Amp IC', 'JFET op-amp', 'National / TI', '20MHz GBW, 50V/µs slew rate, DIP-8'],
  'AT28C16B': ['Parallel EEPROM IC', '16Kbit parallel EEPROM', 'Atmel (Microchip)', '2K×8, 150ns, DIP-24'],
  'IRFP4668': ['N-Channel MOSFET', 'N-channel MOSFET', 'Infineon (IR)', '200V, 130A, 9.7mΩ max RDS(on), TO-247AC'],
  'IRF4668': ['MOSFET', 'N-channel MOSFET', 'Infineon (IR)', '200V, 130A, 9.7mΩ max, TO-247AC', '(IRFP4668)'],
  'IRFP460': ['N-Channel MOSFET', 'N-channel MOSFET', 'Vishay (IR)', '500V, 20A, 0.27Ω max RDS(on), TO-247'],
  'P55NF06': ['N-Channel MOSFET', 'N-channel MOSFET', 'STMicroelectronics', '60V, 50A, 18mΩ max RDS(on), TO-220'],
  'STW4N150': ['N-Channel MOSFET', 'N-channel MOSFET', 'STMicroelectronics', '1500V, 4A, 7Ω max RDS(on), TO-247'],
  'DOPF20N65': ['N-Channel MOSFET', 'N-channel MOSFET', 'DOINGTER', '650V, 20A, low gate charge, TO-220F'],
  '16TTS12': ['SCR Thyristor', 'SCR thyristor', 'Vishay', '1200V, 16A RMS (10A average), TO-220AB'],
  '40TPS12': ['SCR Thyristor', 'SCR thyristor', 'Vishay', '1200V, 55A RMS (35A average), TO-247AC'],
  'DOP90NF06': ['N-Channel MOSFET', 'N-channel MOSFET', 'DOINGTER', '60V, 90A, 8mΩ RDS(on), TO-220'],
  'UTC4N80L': ['N-Channel MOSFET', 'N-channel MOSFET', 'UTC', '800V, 4A, isolated TO-220F'],
  'K1500': ['N-Channel MOSFET', 'N-channel MOSFET', 'NEC', 'TO-3P package', '(2SK1500)', '(2SK1500)'],
  'GT40J121': ['600V IGBT', 'N-channel IGBT', 'Toshiba', '600V, 40A, TO-3P, for inverters and motor drives'],
  'A7847': ['Isolation Amplifier', 'isolation amplifier', 'Broadcom / Avago', 'current sensing, 3,750V RMS, 8-pin SMD', '', '(QCPL-7847)'],
  '17N80C3': ['800V MOSFET & Equivalents', 'CoolMOS MOSFET', 'Infineon', '800V, 17A, ST and onsemi equivalents compared'],
  '20D511K': ['510V Varistor (MOV)', 'metal oxide varistor (MOV)', '', '510V ±10% at 1mA, 320V AC, 20mm disc'],
  'IRF9Z24N': ['P-Channel MOSFET', 'P-channel MOSFET', 'Infineon (IR)', '-55V, -12A, 0.175Ω max RDS(on), TO-220'],
  'IRFZ24N': ['N-Channel MOSFET', 'N-channel MOSFET', 'Infineon (IR)', '55V, 17A, 0.07Ω max RDS(on), TO-220'],
  'BT139': ['16A 600V TRIAC', 'TRIAC', 'NXP', '600V, 16A RMS, TO-220AB'],
  'IRFB4227': ['N-Channel MOSFET', 'N-channel MOSFET', 'Infineon (IR)', '200V, 65A, 24mΩ max RDS(on), TO-220AB'],
  'FGL60N100': ['1000V IGBT', 'N-channel IGBT', 'onsemi (Fairchild)', '1000V, 60A, TO-264'],
  '75N60': ['600V 75A IGBT', 'N-channel IGBT', '', '600V, 75A, TO-247'],
  'NTC10D11': ['NTC Thermistor', 'NTC thermistor', 'HEL', '10Ω, 11mm disc, for inrush current limiting'],
  'MJE2955T': ['PNP Power Transistor', 'PNP power transistor', 'onsemi / ST', '-60V, -10A, TO-220'],
  'HEF4081BP': ['Quad AND Gate IC', 'quad 2-input AND gate', 'NXP', 'CMOS, 3V–15V supply, DIP-14'],
  'F4N65': ['N-Channel MOSFET', 'N-channel MOSFET', '', '650V, 4A, TO-220F'],
  'CD4001BE': ['Quad NOR Gate IC', 'quad 2-input NOR gate', 'HLF / TI', 'CMOS, 3V–18V supply, DIP-14'],
  'ULN2804A': ['Darlington Array IC', '8-channel Darlington array', 'STMicroelectronics', '50V, 500mA per channel, DIP-18'],
  'A2031': ['PNP Transistor', 'PNP power transistor', 'Sanyo', '230V, 15A, TO-3P type', '(2SA2031)'],
  'EL817C': ['Optocoupler IC', 'phototransistor optocoupler', 'Everlight', 'CTR 200–400%, 5,000V RMS isolation, 4-pin DIP'],
  'LM2576ADJ': ['Buck Regulator IC', '3A buck regulator', 'HTC / TI', 'adjustable 1.23V–37V, 52kHz, TO-220-5'],
  'ATMEGA32A-AU': ['AVR Microcontroller', '8-bit AVR microcontroller', 'Microchip', '32KB Flash, 2KB SRAM, 16MHz, TQFP-44'],
  'MG82F6D17AE20': ['8051 Microcontroller', '8051 microcontroller', 'Megawin', '16KB Flash, 12-bit ADC, 1.8V–5.5V, DIP-20'],
  'STM8S003K3T6': ['8-Bit Microcontroller', '8-bit microcontroller', 'STMicroelectronics', '16MHz, 8KB Flash, 1KB RAM, LQFP-32'],
  'IN1307DT': ['Real-Time Clock IC', 'I2C real-time clock (DS1307 type)', 'Integral', '56-byte RAM, battery backup, SO-8'],
  'PCF85163T': ['I2C Real-Time Clock IC', 'real-time clock and calendar IC', 'NXP', 'I2C interface, SO-8'],
  'TBD62083APG': ['8-Ch DMOS Driver IC', '8-channel DMOS sink driver', 'Toshiba', '50V, 500mA per channel, DIP-18'],
  'CD4060BL': ['14-Stage Counter IC', '14-stage counter with oscillator', 'HLF / TI', 'CMOS, 3V–18V supply, DIP-16'],
  'SN74HCT00N': ['Quad NAND Gate IC', 'quad 2-input NAND gate', 'Texas Instruments', 'TTL-compatible, 4.5V–5.5V, DIP-14'],
  'CD4047BE': ['Multivibrator IC', 'monostable/astable multivibrator', 'Texas Instruments', 'CMOS, 3V–18V, DIP-14'],
  'ATMEGA16A-PU': ['AVR Microcontroller', '8-bit AVR microcontroller', 'Microchip', '16KB Flash, 1KB SRAM, 16MHz, DIP-40'],
  'BYQ28E200': ['Dual Ultrafast Rectifier', 'dual ultrafast rectifier', 'WeEn', '200V, 10A, 25ns max, TO-220AB'],
  'NSIP83086CD': ['Isolated RS-485 IC', 'isolated RS-485 transceiver', 'NOVOSENSE', '16Mbps, 5kV RMS, 20-pin SOP'],
  'CD74HC4514E': ['4-to-16 Decoder IC', '4-to-16 line decoder', 'Texas Instruments', 'input latch, 2V–6V supply, DIP-24'],
  'HCF4075BEY': ['Triple OR Gate IC', 'triple 3-input OR gate', 'STMicroelectronics', 'CMOS, 3V–15V supply, DIP-14'],
  'HCF4097BE': ['8-Ch Analog Multiplexer', 'differential 8-channel analog multiplexer', 'STMicroelectronics', '3V–20V, DIP-24'],
  'MB6S': ['600V Bridge Rectifier', 'bridge rectifier', '', '600V, 0.5A, SOIC-4 SMD'],
  'DOPF2N65C': ['N-Channel MOSFET', 'N-channel MOSFET', 'DOINGTER', '650V, 2A, low gate charge, TO-220F'],
};

// Headings of the parts whose catalog name does not start with the exact part number.
const HEADINGS = {
  P55NF06: 'P55NF06 N-Channel Power MOSFET 60V (STMicroelectronics)',
  UTC4N80L: 'UTC4N80L (UTC 4N80L-FC) N-Channel Power MOSFET 800V',
  NTC10D11: 'NTC10D11 (NTC 10D11) Inrush-Limiting Thermistor',
  HEF4081BP: 'HEF4081BP Quad 2-Input AND Gate IC (NXP)',
  ULN2804A: 'ULN2804A 8-Channel Darlington Array (STMicroelectronics)',
  LM2576ADJ: 'LM2576ADJ (LM2576T-ADJ) Adjustable Step-Down Regulator',
  BYQ28E200: 'BYQ28E200 (BYQ28E-200) Dual Ultrafast Rectifier Diode',
};

// Datasheet-checked parts whose type is too long for the template: a shorter form for the title only
// (the H1 and the text keep the full one). Keys are part numbers; "=…" replaces the part number too,
// "!…" is used even where the longer type would fit, because it is what buyers call the part.
const SHORT = {
  'CD4007': 'Dual Pair plus Inverter IC',
  'CD4009': 'Hex Inverting Buffer IC',
  'CD4010': 'Hex Non-Inverting Buffer IC',
  'CD4015': 'Dual 4-Stage Shift Register',
  'CD4020': '14-Stage Binary Counter IC',
  'CD4027': 'Dual J-K Flip-Flop IC',
  'CD4029': 'Binary/BCD Up/Down Counter',
  'CD4031': '64-Stage Shift Register',
  'CD4034': '8-Stage Bus Register IC',
  'CD4035': '4-Stage Shift Register',
  'CD4040': '12-Stage Binary Counter IC',
  'CD4050': 'Hex Non-Inverting Buffer IC',
  'CD4052': 'Dual 4-Channel Multiplexer',
  'CD4053': 'Triple 2-Ch Multiplexer IC',
  'CD4059': 'Divide-by-N Counter IC',
  'CD4067': '16-Channel Multiplexer IC',
  'CD4093': 'Quad NAND Schmitt Trigger',
  'CD4094': '8-Stage Shift Register IC',
  'CD40106': 'Hex Schmitt Trigger IC',
  'CD40109': 'Quad Level Shifter IC',
  'CD40193': '4-Bit Up/Down Counter IC',
  'CD4511': 'BCD-to-7-Segment Decoder IC',
  'CD4514': '!4-to-16 Line Decoder IC',
  'CD4538': 'Dual Monostable IC',
  'CD4541': 'Programmable Timer IC',
  'CD4543': 'BCD-to-7-Segment Decoder IC',
  '7407': 'Hex Buffer/Driver IC',
  '7414': 'Hex Schmitt Trigger IC',
  '7445': 'BCD-to-Decimal Decoder IC',
  '7446': 'BCD-to-7-Segment Decoder',
  '74F109': 'Dual J-K Flip-Flop IC',
  '74F113': 'Dual J-K Flip-Flop IC',
  '74F164': '8-Bit Shift Register IC',
  '74F194': '4-Bit Shift Register IC',
  '74F280': '9-Bit Parity Generator IC',
  '74F393': 'Dual 4-Bit Binary Counter',
  '74F574': 'Octal D-Type Flip-Flop IC',
  '74F64': 'AND-OR-Invert Gate IC',
  '74F640': 'Octal Bus Transceiver IC',
  '74F74': 'Dual D-Type Flip-Flop IC',
  '74HC109': 'Dual J-K Flip-Flop IC',
  '74HC123': 'Dual Monostable IC',
  '74HC14': 'Hex Schmitt Trigger IC',
  '74HC147': '10-to-4 Priority Encoder',
  '74HC148': '8-to-3 Priority Encoder IC',
  '74HC151': '8-to-1 Multiplexer IC',
  '74HC157': 'Quad 2-to-1 Multiplexer IC',
  '74HC158': 'Quad 2-to-1 Multiplexer IC',
  '74HC160': 'BCD Decade Counter IC',
  '74HC161': '4-Bit Binary Counter IC',
  '74HC163': '4-Bit Binary Counter IC',
  '74HC164': '8-Bit Shift Register IC',
  '74HC165': '8-Bit Shift Register IC',
  '74HC192': 'BCD Up/Down Counter IC',
  '74HC194': '4-Bit Shift Register IC',
  '74HC221': 'Dual Monostable IC',
  '74HC253': 'Dual 4-to-1 Multiplexer IC',
  '74HC257': 'Quad 2-to-1 Multiplexer IC',
  '74HC258': 'Quad 2-to-1 Multiplexer IC',
  '74HC280': '9-Bit Parity Generator IC',
  '74HC373': 'Octal D-Type Latch IC',
  '74HC374': 'Octal D-Type Flip-Flop IC',
  '74HC393': 'Dual 4-Bit Binary Counter',
  '74HC40103': '8-Stage Down Counter IC',
  '74HC40105': '4x16 FIFO Register IC',
  '74HC4020': '14-Stage Binary Counter',
  '74HC4024': '7-Stage Binary Counter IC',
  '74HC4040': '12-Stage Binary Counter',
  '74HC4053': 'Triple 2-Ch Multiplexer',
  '74HC4060': '14-Stage Binary Counter',
  '74HC423': 'Dual Monostable IC',
  '74HC4351': '8-Channel Multiplexer IC',
  '74HC4511': 'BCD-to-7-Segment Decoder',
  '74HC4543': 'BCD-to-7-Segment Decoder',
  '74HC573': 'Octal D-Type Latch IC',
  '74HC574': 'Octal D-Type Flip-Flop IC',
  '74HC646': 'Octal Bus Transceiver IC',
  '74HC73': 'Dual J-K Flip-Flop IC',
  '74HC86': 'Quad 2-Input XOR Gate IC',
  '74HC93': '4-Bit Binary Counter IC',
  '74LS07': 'Hex Buffer/Driver IC',
  '74LS109': 'Dual J-K Flip-Flop IC',
  '74LS122': 'Monostable Multivibrator IC',
  '74LS123': 'Dual Monostable IC',
  '74LS13': 'Dual NAND Schmitt Trigger',
  '74LS132': 'Quad NAND Schmitt Trigger',
  '74LS14': 'Hex Schmitt Trigger IC',
  '74LS147': '10-to-4 Priority Encoder',
  '74LS153': 'Dual 4-to-1 Multiplexer IC',
  '74LS157': 'Quad 2-to-1 Multiplexer IC',
  '74LS158': 'Quad 2-to-1 Multiplexer IC',
  '74LS161': '4-Bit Binary Counter IC',
  '74LS164': '8-Bit Shift Register IC',
  '74LS166': '8-Bit Shift Register IC',
  '74LS190': 'BCD Up/Down Counter IC',
  '74LS192': 'BCD Up/Down Counter IC',
  '74LS193': '4-Bit Up/Down Counter IC',
  '74LS194': '4-Bit Shift Register IC',
  '74LS197': '4-Bit Binary Counter IC',
  '74LS253': 'Dual 4-to-1 Multiplexer IC',
  '74LS257': 'Quad 2-to-1 Multiplexer IC',
  '74LS258': 'Quad 2-to-1 Multiplexer IC',
  '74LS26': 'Quad 2-Input NAND Gate IC',
  '74LS280': '9-Bit Parity Generator IC',
  '74LS299': '8-Bit Shift Register IC',
  '74LS323': '8-Bit Shift Register IC',
  '74LS352': 'Dual 4-to-1 Multiplexer IC',
  '74LS47': 'BCD-to-7-Segment Decoder IC',
  '74LS573': 'Octal D-Type Latch IC',
  '74LS629': 'Dual VCO Oscillator IC',
  '74LS669': '4-Bit Up/Down Counter IC',
  '74LS74': 'Dual D-Type Flip-Flop IC',
  '74LS95': '4-Bit Shift Register IC',
  'AD590': 'Temperature Sensor IC',
  'MCP3301': '13-Bit Differential ADC IC',
  'MCP4821': '12-Bit SPI DAC IC',
  'L293D': 'Motor Driver IC',
  'L298N': 'Motor Driver IC',
  'MC14490': 'Bounce Eliminator IC',
  'MC1496': 'Balanced Modulator IC',
  'MC34063': 'Buck/Boost Regulator IC',
  'INA106': 'Difference Amplifier IC',
  'INA122': 'Instrumentation Amplifier',
  'INA125': 'Instrumentation Amplifier',
  'INA126': 'Instrumentation Amplifier',
  '4N25': '=4N25 / 4N28 Optocoupler',
  '4N38': 'Phototransistor Optocoupler',
  '6N135': '=6N135 / 6N136 Optocoupler',
  '6N137': 'High-Speed Optocoupler',
  '6N138': '=6N138 / 6N139 Optocoupler',
  'CNY17': 'Phototransistor Optocoupler',
  'CNY74': '=CNY74-2 / CNY74-4 Optocoupler',
  'H11AA1': 'AC-Input Optocoupler',
  'HCPL-3700': 'AC/DC Threshold Detector',
  'HCPL-4504': 'High-Speed Optocoupler',
  'MCT62': '=MCT62 / MCT6 Dual Optocoupler',
  'MOC3041': 'Triac Driver Optocoupler',
  'MOC3051': 'Triac Driver Optocoupler',
  'MOC3061': '=MOC3061 / MOC3063 Triac Driver',
  'MOC3081': 'Triac Driver Optocoupler',
  'PS2501-4': '4-Channel Optocoupler',
  'HCPL-7840': '=HCPL-7840 (A7840) Isolation Amp',
  '78Mxx': '=78M05–78M15 500mA Regulators',
  '79Mxx': '=79M12 / 79M15 Negative Regulator',
  'AM26LV31': 'Quad Line Driver IC',
  'AM26LV32': 'Quad Line Receiver IC',
  'ATmega128A': 'AVR Microcontroller',
  'ATmega8535': 'AVR Microcontroller',
  'HCNW4506': 'Gate-Drive Optocoupler',
  'HCPL-3150': 'Gate-Drive Optocoupler',
  'IR2520D': 'Ballast Control IC',
  'L4970': '10A Step-Down Regulator',
  'L4975': '5A Step-Down Regulator',
  'L4978': '2A Step-Down Regulator',
  'L6565': 'SMPS Controller IC',
  'LM331': 'Voltage-Frequency Converter',
  'LM79xx': '=LM7905, LM7909, LM7912 Regulators',
  'LNK304PN': '=LNK304PN / LNK305PN / LNK306PN IC',
  'LNK419EG': '=LNK419EG / LNK420EG LED Driver IC',
  'LM10': 'Op-Amp with Reference IC',
  'LM337': '=LM337/LM137 Negative Regulator',
  'LM395': 'Power Transistor IC',
  'LM2676': '3A Step-Down Regulator',
  'LM2678': '5A Step-Down Regulator',
  'LM1875': '20W Audio Amplifier IC',
  'LF442': 'Dual JFET Op-Amp IC',
  'LF444': 'Quad JFET Op-Amp IC',
  'LM2574': '0.5A Step-Down Regulator',
  'LM2575': '1A Step-Down Regulator',
  'LM109': '=LM109 / LM309 5V Regulator IC',
  'LM2937': '500mA LDO Regulator',
  'LM120': '=LM120/LM320 Negative Regulator',
  'LM2941': 'Adjustable LDO Regulator',
  'LM285-1.2': 'Voltage Reference IC',
  'LM285-2.5': 'Voltage Reference IC',
  'LM336-2.5': 'Voltage Reference IC',
  'LM336-5.0': 'Voltage Reference IC',
  'LM723': 'Voltage Regulator IC',
  'LM140': 'Voltage Regulator IC',
  'UA9636': 'Dual Line Driver IC',
  'UA9637': 'Dual Line Receiver IC',
  'LM2577': 'Step-Up Regulator IC',
  'SN75176B': 'RS-485 Transceiver IC',
  'SN65HVD3082E': 'RS-485 Transceiver',
  'SN75173': 'Quad RS-485 Receiver IC',
  'SN75175': 'Quad RS-485 Receiver IC',
  'SN751177': '=SN751177 / SN751178 RS-485 IC',
  'SN75179B': 'RS-485 Driver/Receiver',
  'SN75468': '=SN75468 / SN75469 Darlington IC',
  '74121': 'Monostable Multivibrator',
  '78Lxx': '=78L05–78L24 100mA Regulators',
  '79Lxx': '=79L05–79L15 Negative Regulators',
  'HGTG10N120BND': '1200V IGBT',
  'HGTG5N120BND': '=HGTG5N120BND/HGTP5N120BND IGBT',
  'FGA15N120ANTDTU': '1200V IGBT',
  'HFA30PA60C': 'HEXFRED Diode',
  'STP80NF55': '=STP80NF55-06 / -08 MOSFET',
  'LM323': '3A 5V Regulator IC',
  'LM2907': '=LM2907 / LM2917 Frequency-to-Voltage IC',
};

// First sentence of the pages that cover several numbers of one series, and of CD4514.
const SERIES = {
  'CNY17': ['CNY17-2, CNY17-3 and CNY17-4 phototransistor optocouplers (onsemi datasheet), DIP-6'],
  'CNY74': ['CNY74-2 and CNY74-4 multichannel optocouplers (Vishay datasheet), DIP-8 and DIP-16'],
  '78Mxx': ['78M05, 78M08, 78M09, 78M12 and 78M15 500 mA positive voltage regulators, TO-252'],
  '79Mxx': ['79M12 and 79M15 500 mA negative voltage regulators (onsemi datasheet), TO-252/DPAK'],
  'LM79xx': ['LM7905, LM7909 and LM7912 1.5 A negative voltage regulators (TI and ST datasheets)'],
  '78Lxx': ['78L05, 78L08, 78L09, 78L12, 78L15, 78L24 and 78L33 100 mA positive regulators'],
  '79Lxx': ['79L05, 79L12 and 79L15 100 mA negative voltage regulators (ST datasheet)'],
  'STP80NF55': ['STP80NF55-06 and STP80NF55-08 55 V, 80 A N-channel MOSFETs (ST datasheet)'],
  'CD4514': ['CD4514 4-bit latch with 4-to-16 line decoder (TI datasheet), 3 V to 18 V supply, DIP-24',
    'CD4514 4-bit latch with 4-to-16 line decoder (TI datasheet), DIP-24'],
};

const MAKER_SHORT = [
  [/^texas instruments/i, 'TI'], [/^stmicro/i, 'ST'], [/^microchip/i, 'Microchip'], [/^atmel/i, 'Microchip'], [/^renesas/i, 'Renesas'],
  [/^vishay/i, 'Vishay'], [/^infineon/i, 'Infineon'], [/^power integrations/i, 'Power Integrations'], [/^broadcom/i, 'Broadcom'],
];
const shortMaker = (m) => (MAKER_SHORT.find(([re]) => re.test(m)) || [null, m])[1];

const inStock = (p) => p.stockStatus === 'In Stock';
const isPassive = (p) => /^Mirai Technologies$/i.test(String(p.brand || '').trim());
const DISCRETE = new Set(['mosfet-transistor', 'transistor', 'diode', 'rectifier-schottky-diode']);
const PACKAGE_TAIL = /,? (?:DIP|SOIC|SMD|TO|TSSOP|SSOP|TQFP|LQFP|SOP|SO|SOT)(?:-[\w.]+)*(?:\/DPAK)?$/;

// ── Title ─────────────────────────────────────────────────────────────────────
// keep: heads that say the same thing (tried first); short: heads that leave a detail out.
function buildTitle(p, keep, short) {
  const status = inStock(p) ? ' | In Stock' : ' | Get a Quote';
  const ends = [` - Buy in India${status} | Mirai Technologies`, ` - Buy in India${status} | Mirai`, ` - Buy in India${status}`];
  const plain = [' - Buy in India | Mirai', ' - Buy in India'];
  // "In Stock" is worth a shorter type; "Get a Quote" is not, so an on-request part keeps its full type first.
  const order = inStock(p) ? [[keep, ends], [short, ends], [keep, plain], [short, plain], [keep, [' | In Stock', '']]]
    : [[keep, ends], [keep, plain.slice(0, 1)], [short, ends], [keep, plain.slice(1)], [short, plain], [keep, ['']]];
  for (const [heads, tails] of order) {
    for (const tail of tails) for (const h of heads) if ((h + tail).length <= TITLE_MAX) return h + tail;
  }
  throw new Error(`product_meta: no title of ${TITLE_MAX} characters for ${p.partNumber} (${keep[0]})`);
}

// Discrete parts: "IRF540 N-Channel MOSFET", with the second part number buyers also type.
function discreteHead(p) {
  const n = p.name;
  // Drivers ("MOSFET driver") and op-amps ("MOSFET-input") are ICs; an IGBT can have a hyperfast diode inside.
  if (!DISCRETE.has(p.category) || /IGBT/.test(n)) return null;
  const second = n.match(/^(\S+) \/ (\S+) \d/)?.[2];
  const marking = n.match(/^\S+ \(((?!VS-)[^)]+)\)/)?.[1];
  const alias = second || (marking && !/PbF|-E$/.test(marking) && !/^\S+-E$/.test(marking) ? marking : '');
  const lead = alias ? (second ? `${p.partNumber} / ${second}` : `${p.partNumber} (${alias})`) : p.partNumber;
  const type = /P-Channel/.test(n) ? 'P-Channel MOSFET' : /MOSFET/.test(n) ? 'N-Channel MOSFET'
    : /Hyperfast/.test(n) ? 'Hyperfast Diode' : /Ultrafast Rectifier/.test(n) ? 'Ultrafast Diode' : /Schottky/.test(n) ? 'Schottky Rectifier'
    : /Thyristor/.test(n) ? 'SCR Thyristor' : /(NPN|PNP) Darlington/.test(n) ? `${n.match(/NPN|PNP/)[0]} Darlington Transistor`
    : /(NPN|PNP) Audio/.test(n) ? `${n.match(/NPN|PNP/)[0]} Power Transistor` : '';
  if (!type) return null;
  const last = type.split(' ').pop();
  return alias ? { keep: [`${lead} ${type}`], short: [`${lead} ${last}`] } : { keep: [`${lead} ${type}`], short: [] };
}

function semiconductorHeads(p) {
  const row = PARTS[p.partNumber];
  if (row) {
    const lead = row[4] ? `${p.partNumber} ${row[4]}` : p.partNumber;
    const h = `${lead} ${row[0]}`;
    return { keep: [h, h.replace(/ IC$/, '')], short: [] };
  }
  const short = SHORT[p.partNumber];
  if (short?.startsWith('!')) return { keep: [`${p.partNumber} ${short.slice(1)}`, `${p.partNumber} ${short.slice(1).replace(/ IC$/, '')}`], short: [] };
  const shortHeads = !short ? [] : short.startsWith('=') ? [short.slice(1)] : [`${p.partNumber} ${short}`, `${p.partNumber} ${short.replace(/ IC$/, '')}`];
  const discrete = discreteHead(p);
  if (discrete) return { keep: discrete.keep, short: [...shortHeads, ...discrete.short] };
  const head = p.metaTitle.split(' | ')[0].replace(PACKAGE_TAIL, '').replace(/,\s*$/, '');
  return { keep: [head, head.replace(/ IC$/, '')], short: shortHeads };
}

// Values, sizes and connectors: the title they had, without brackets and commas where that saves room.
function passiveHeads(p) {
  const head = p.metaTitle.split(' | ')[0].trim();
  const plain = head.replace(/[(),]/g, '').replace(/\s+/g, ' ').trim();
  const s = p.specs || {};
  const keep = [head, plain];
  const short = [];
  if (p.category === 'smd-ceramic-capacitor') short.push(`${s.Capacitance} ${s['Voltage Rating']} ${s.Dielectric.replace('/NP0', '')} ${s.Package} SMD Capacitor`);
  if (p.category === 'terminal-block') {
    const side = /right/i.test(s.Orientation) ? 'Right-Angle' : 'Straight';
    return { keep: [`${s['Pin Count']}-Pin ${s.Pitch} Screw Terminal Block, ${side}`, `${s['Pin Count']}-Pin ${s.Pitch} Screw Terminal Block ${side}`], short };
  }
  if (p.category === 'pin-header') {
    // "Right-Angle" exists only as THT, so the mount type is needed for straight headers alone.
    const mount = /right/i.test(s['Mount Type']) ? 'Right-Angle' : s['Mount Type'];
    const base = `${s['Pin Count']}-Pin ${s.Pitch} ${s.Gender} Header ${s.Rows}-Row`;
    return { keep: [`${base}, ${mount}`, `${base} ${mount}`], short };
  }
  if (p.category === 'through-hole-resistor') {
    const base = p.name.replace(/ \((\d+%)\)$/, ' $1'); // "1 Ohm 1/4W Carbon Film Resistor 5%"
    return { keep: [base], short };
  }
  return { keep, short };
}

// H1 of a value or connector: the value first, as buyers type it, and no brackets inside brackets.
// "0402 1% 1 Ohm 1/16W SMD Resistor" → "1 Ohm 0402 SMD Resistor 1% 1/16W".
function passiveHeading(p) {
  const name = p.name
    .replace(/^(\d{4}) (\d+%) (.+) (\d+\/\d+W) SMD Resistor$/, '$3 $1 SMD Resistor $2 $4')
    .replace(/^(\d{4}) (\S+) (\S+) (\S+) SMD Ceramic Capacitor$/, '$2 $4 $3 $1 SMD Ceramic Capacitor')
    .replace(/^(\d{4}) (\S+) SMD Power Inductor$/, '$2 $1 SMD Power Inductor')
    .replace(' - ', ', ')
    .replace(/ \((Straight|Right-Angle|Illuminated) (\([^()]+\))\)$/, ', $1 $2')
    .replace(/\) \(([^()]+)\)$/, '), $1');
  return `${name} (${p.partNumber})`;
}

// ── Description ───────────────────────────────────────────────────────────────
const TAIL = {
  stock: ['In stock, bulk quantity rates, pan-India delivery. Request a quote from Mirai Technologies.',
    'In stock, bulk quantity rates, pan-India delivery. Request a quote.', 'In stock, bulk quantity, pan-India delivery. Request a quote.'],
  request: ['On request in bulk quantity, with pan-India delivery. Request a quote from Mirai Technologies.',
    'On request in bulk quantity, with pan-India delivery. Request a quote.', 'On request, bulk quantity, pan-India delivery. Request a quote.'],
};
// The longest first part that still leaves room for the ending; then the longest ending that fits.
function withTail(p, fronts) {
  const tails = TAIL[inStock(p) ? 'stock' : 'request'];
  for (const front of fronts) {
    // "… (inverting and non-inverting) (TI datasheet)" → one pair of brackets.
    const text = `${front.replace(/[\s,.]+$/, '').replace(/\) \((?=[^)]*datasheets?\))/, '; ')}.`;
    if (`${text} ${tails[2]}`.length > DESC_MAX) continue;
    return `${text} ${tails.find((t) => `${text} ${t}`.length <= DESC_MAX)}`;
  }
  throw new Error(`product_meta: no description of ${DESC_MAX} characters for ${p.partNumber}`);
}

// One short fact from the spec list that the first sentence does not say yet.
function specFact(p, said) {
  const s = p.specs || {};
  const clean = (v) => String(v || '').split(/[;(]/)[0].replace(/,\s*$/, '').trim();
  const pick = [
    ['On-resistance (RDS(on))', (v) => `${v.split(' maximum')[0].trim()} max RDS(on)`, /^[\d.]+ m?Ω maximum/],
    ['Supply voltage (recommended)', (v) => `${v} supply`, /^[\d.]+ V to [\d.]+ V$/],
    ['Supply', (v) => `${v} supply`, /^[\d.]+ ?V (?:to|–) ?[\d.]+ ?V$/],
    ['Input voltage', (v) => `${v} input`, /^[\d.]+ V to [\d.]+ V$/],
    ['Reverse recovery time', (v) => `${v.split(' at')[0]} recovery`, /^[\d.]+ ns at/],
    ['Gain-bandwidth', (v) => `${v} GBW`, /^[\d.]+ MHz$/],
    ['Gain bandwidth', (v) => `${v.split(' ').slice(0, 2).join(' ')} GBW`, /^[\d.]+ MHz typical/],
  ];
  for (const [key, form, ok] of pick) {
    const v = key === 'On-resistance (RDS(on))' ? String(s[key] || '') : clean(s[key]);
    if (!ok.test(v)) continue;
    const fact = form(v);
    if (!said.includes(fact.split(' ')[0] + ' ' + fact.split(' ')[1])) return fact;
  }
  return '';
}

function semiconductorDescription(p) {
  const row = PARTS[p.partNumber];
  if (row) {
    const alias = row[4] || row[5];
    const lead = `Buy ${p.partNumber}${alias ? ` ${alias}` : ''} ${row[1]}${row[2] ? ` by ${row[2]}` : ''}`;
    const facts = row[3].split(', ');
    return withTail(p, facts.map((_, i) => `${lead}: ${facts.slice(0, facts.length - i).join(', ')}`));
  }
  if (SERIES[p.partNumber]) return withTail(p, SERIES[p.partNumber].map((t) => `Buy ${t}`));
  // "CD4007 dual complementary pair plus inverter, CD4000 CMOS, DIP-14. In stock at …" → first sentence.
  const m = p.metaDescription.match(/^(.*?)\. (?:In stock|Price on request)/);
  if (!m) throw new Error(`product_meta: ${p.partNumber} has a description in an unknown form: ${p.metaDescription}`);
  const parts = m[1].split(', ');
  const isPackage = (t) => /^(?:DIP|SOIC|SMD|TO|TSSOP|SSOP|TQFP|LQFP|SOP|SO|SOT|Multiwatt|eSIP)\b/.test(t);
  const isFamily = (t) => /^(?:CD4000|74\w*) (?:CMOS|TTL)$/.test(t);
  const pkg = parts.filter(isPackage);
  const family = parts.filter(isFamily);
  const what = parts.filter((t) => !isPackage(t) && !isFamily(t)).join(', ');
  const whatShort = what.replace(/ with (?:an? )?[^,]*$/, '').replace(/ \([^)]*(?:sections|enables)\)$/, '');
  const makers = [...new Set((p.specCheck?.sources || []).map((x) => shortMaker(x.maker)))].slice(0, 2);
  const sheet = makers.length ? ` (${makers.join(' and ')} datasheet${makers.length > 1 ? 's' : ''})` : '';
  const oneSheet = makers.length ? ` (${makers[0]} datasheet)` : '';
  const fact = specFact(p, what);
  const list = (...items) => items.flat().filter(Boolean).map((t) => `, ${t}`).join('');
  return withTail(p, [
    `Buy ${what}${sheet}${list(family, fact, pkg)}`,
    `Buy ${what}${sheet}${list(fact, pkg)}`,
    `Buy ${what}${oneSheet}${list(fact, pkg)}`,
    `Buy ${what}${oneSheet}${list(pkg)}`,
    `Buy ${whatShort}${oneSheet}${list(fact, pkg)}`,
    `Buy ${whatShort}${oneSheet}${list(pkg)}`,
    `Buy ${whatShort}${oneSheet}`,
    `Buy ${whatShort}`,
  ]);
}

function passiveDescription(p) {
  const d = p.metaDescription.replace(/\s+/g, ' ').trim();
  if (!inStock(p)) {
    // "Get a quote for a 33uF 25V … and see the nearest sizes Vishay makes. GST invoice, pan-India delivery."
    const m = d.match(/^Get a quote for (.*?\.) GST invoice, pan-India delivery\.$/);
    if (!m) throw new Error(`product_meta: ${p.partNumber} has a description in an unknown form: ${d}`);
    const texts = [m[1], m[1].replace(', and see the nearest sizes we list.', ', with the nearest sizes we list.')]
      .map((what) => `Request a quote for ${what} Bulk quantity, pan-India delivery.`);
    const text = texts.find((t) => t.length <= DESC_MAX);
    if (!text) throw new Error(`product_meta: description of ${p.partNumber} has ${texts[1].length} characters`);
    return text;
  }
  const front = d.split(/\.? (?:In-stock at|Genuine stock at|In stock at|GST invoice|Low MOQ)/)[0];
  if (!/^Buy /.test(front) || front === d) throw new Error(`product_meta: ${p.partNumber} has a description in an unknown form: ${d}`);
  return withTail(p, [front]);
}

// ── All products ──────────────────────────────────────────────────────────────
export function applyProductMeta(products) {
  const stats = { titles: 0, withStock: 0, withBrand: 0 };
  const seen = new Map();
  for (const p of products) {
    const passive = isPassive(p);
    const heads = passive ? passiveHeads(p) : semiconductorHeads(p);
    p.metaDescription = passive ? passiveDescription(p) : semiconductorDescription(p);
    p.metaTitle = buildTitle(p, heads.keep, heads.short);
    p.h1 = passive ? passiveHeading(p) : HEADINGS[p.partNumber] || String(p.h1 || p.name).replace(/ – Buy Online India$/, '');
    if (fitTitle(p.metaTitle) !== p.metaTitle) throw new Error(`product_meta: title of ${p.partNumber} would be cut: ${p.metaTitle}`);
    // The heading must carry the exact number people search for ("78Mxx" and similar are series pages).
    if (!/xx$/.test(p.partNumber) && !p.h1.includes(p.partNumber)) throw new Error(`product_meta: heading of ${p.partNumber} lacks the part number: ${p.h1}`);
    if (/₹/.test(p.metaTitle + p.metaDescription)) throw new Error(`product_meta: ${p.partNumber} has a price in its search text`);
    if (seen.has(p.metaTitle)) throw new Error(`product_meta: ${p.partNumber} and ${seen.get(p.metaTitle)} share the title "${p.metaTitle}"`);
    seen.set(p.metaTitle, p.partNumber);
    stats.titles++;
    if (/In Stock|Get a Quote/.test(p.metaTitle)) stats.withStock++;
    if (/Mirai/.test(p.metaTitle)) stats.withBrand++;
  }
  const unused = [...Object.keys(PARTS), ...Object.keys(SHORT), ...Object.keys(SERIES), ...Object.keys(HEADINGS)].filter((k) => !products.some((p) => p.partNumber === k));
  if (unused.length) throw new Error(`product_meta: no product for ${unused.join(', ')}`);
  return stats;
}
