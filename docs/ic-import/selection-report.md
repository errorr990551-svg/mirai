# IC catalog import — Phase 1 selection report

Generated 2026-12-08 on branch `claude/wizardly-ptolemy-i313ay`. **Status: waiting for your approval. No content has been written.**

ZS-IC (zs-ic.com) was used only to check coverage: which base devices it lists, from which makers, in how many orderable versions, and with what lifecycle status. Nothing on a Mirai page will come from ZS-IC. Every fact will come from the manufacturer's datasheet, errata or application notes.

## 1. Summary

- **Candidates:** 340 base-device families (one page per family, not per orderable part number).
- **Found on ZS-IC:** 313. Not found: 27, listed in §6 and left out, as you asked (ZS-IC parts only).
- **Against Mirai's whole catalog (3,966 products, all categories):** 264 NEW, 40 EXISTS, 3 VARIANT-OF-EXISTING, 6 CONFLICT.
- **Batches:** 13 batches of up to 25 pages, 310 pages in total (§5).
- **Decisions:** on 2026-12-08 you filled the blank inputs and settled D1, D5 and D7 (§2, §4). Still open: D2, D3, D4 and D8 (my recommendations apply unless you object) and approval of this selection.
- **ZS-IC requests:** 1,354 in total this session, all cached in the scratchpad (not committed). This is more than one per family because the search API drops results on page 1 (§3.2). The main run (1,188 requests: all family searches and the category recount) kept at least 1.2 s between requests and got no errors or 429s. The 166 earlier probes paused about a second after each response, so a few may have come slightly faster than one per second.

## 2. Your inputs

The prompt's input fields were blank. You answered the open questions on 2026-12-08. This is how each answer is applied.

| Input | Your answer | How it is applied |
|---|---|---|
| Top-parts list | (blank) | Built from India-market staples, Mirai's own pages (application BOMs, city pages, existing products) and judgment. **Demand scores are judgment, not search-volume data.** |
| Authorized (franchised) distributor | Yes, for Texas Instruments, STMicroelectronics, Microchip / Atmel, onsemi / Fairchild | Pages say "authorized distributor" only on chips from these makers. The site-wide "Authorized Distributor Since 1999" line should become maker-aware (§11). |
| Brands you ship | "Everything is original" | Read as: you ship the original makers' parts, not UTC, HTC or HLF versions. Pages use the original makers' ordering codes and datasheets, and brand fields naming UTC, HTC or HLF get corrected (§7). Tell me if you meant something else. |
| Stock and price | "Everything is in stock"; no prices given | Pages and schema may say In Stock. Price stays "request a quote". |
| Popular chips not on ZS-IC | ZS-IC parts only | The 27 families not found on ZS-IC are out of scope (§6). |
| Misfiled products | Move the 4 non-chips | MB6S, BYQ28E200, Si2302 and DOPF2N65C move out of Integrated Circuits with 301s (§8.2). Misfiled ICs move through their family URLs (D1). |
| Batches | A 5-page pilot first, then 25 pages per batch | The pilot is proposed in §5; 13 batches follow. |

## 3. Method

### 3.1 Families

- Each family is one base device or one pin-compatible function sold under several makers' base numbers (for example LM358 and LM2904; MAX232 with ICL232, ST232, SP232, MAX202).
- Each has ZS-IC search prefixes and an anchored regex that decides which orderable part numbers belong to it. For example, `^LM(358|2904)(?![0-9]|LV)` keeps LM358DR2G and LM2904DR and rejects LM3580 and the unrelated LM358LV.
- Regexes were checked two ways:
  - against DigiKey's own "base product number" carried in the listings;
  - with unit tests on known traps: NXP's ADC0808S125 is not an ADC0808, and Fairchild opto codes like 4N25300W and 4N253SD are 4N25s.
- Logic, 78xx/79xx regulators and EEPROMs were fetched with shared maker prefixes (CD40, HEF40, 74HC, SN74HC, L78, MC78, AT24C, 24LC, …) and split by regex.

### 3.2 ZS-IC search API: a defect and the workaround

Two findings from the API:

**Page 1 can lose rows.** The list endpoint sometimes returns only a small separate result set on page 1, usually evaluation boards or unrelated parts. Pages 2 and later still count from the full result. Measured examples:

- `CD40` matches 1,735 listings. Page 1 returns only 4 CD4099 zener diodes, so without the workaround 496 logic ICs on that page are never returned.
- `ULN2003` page 1 returns only ULN2003AINE4; the full result has 48 listings. An earlier check in this session reported "ULN2003: only 1 listing" because of this. **That was wrong.**

Workaround: when page 1 is short, I request page 2 with page size equal to that row count. If it is empty, the result is complete. If not, page sizes double until the end. The windows tile the result exactly. Check: `4N3` reports 328 matches; page 1 returned 1, and the windows brought the total to 328, with no duplicates. **58 of 465 queries needed recovery.** None hit the 6,000-row cap.

**Category counts were wrong.** My first count reported 42 of 101 IC leaf categories as empty and 671,004 listings in total. Recounted at page size 20:

- 100 of 101 leaf categories are non-empty. Only *Embedded > Microcontrollers* [22] is empty; MCUs sit in [23].
- Known counts add up to **751,098** listings.
- 15 more categories are non-empty, but the API returned no count for them.

### 3.3 What ZS-IC data is (and is not)

- Listings are DigiKey-derived (DigiKey category names, "Discontinued at Digi-Key" status, DigiKey base product numbers).
- "Discontinued at Digi-Key" means DigiKey stopped stocking the part, not that the maker discontinued it. I count it as *not active* for prioritisation only.
- Every listing shows a stock figure ("NNNNN In Stock"), including parts marked Obsolete. I treated these as meaningless and never used them.
- Some rows are miscategorized; for example, Fairchild LM358M is filed under Comparators.
- Brands named on Mirai's own pages (UTC, HTC, HLF, IK Semi, DOINGTER) have no listings in the families searched, so ZS-IC cannot confirm those ordering codes.

### 3.4 Scoring

- **priority = demand × opportunity × lifecycle factor**
  - **Demand (1–5):** judgment of Indian buying and repair demand, informed by Mirai's own BOMs and mentions.
  - **Opportunity (1–5):** 1, plus 1 for each of:
    - two or more makers (Rochester aftermarket not counted);
    - 20 or more orderable versions (an ordering decoder adds value);
    - 30% or more not active (substitute guidance adds value);
    - a thin existing Mirai page to replace.
  - **Lifecycle factor:** 1.0 if any listing is Active, otherwise 0.8.
- **Supply:** you gave no stock data, so ability to supply is not scored.
- Variants folded into another page travel in that page's batch.

## 4. Decisions

Your answers on 2026-12-08 settled D1, D5 and D7. D2, D3, D4 and D8 are my recommendations and apply unless you object. D6 lists checks I make before writing.

**D1. One clean URL per family. Decided: yes.**
- Each family gets a URL at its base device, e.g. `/product/integrated-circuit/lm358`.
- Existing part-code pages 301 to it, e.g. `/product/integrated-circuit/lm358ld08t` → `/product/integrated-circuit/lm358`.
- §8.4 lists all 50 redirects, including the 4 approved non-chip moves.

**D2. Equivalents under other makers' base numbers share one page. Recommended: yes.**
- Examples: AMS1117 / LM1117 / LD1117 / AZ1117; MAX232 / ICL232 / ST232 / SP232 / MAX202; TL494 / KA7500; MAX485 / ST485 / SP485 / ADM485.
- The page leads with the most-searched number and has a cross-maker comparison table. Separate near-identical pages would be thin and compete with each other.

**D3. Close variants become a "which version to buy" section on an existing page. Recommended: yes.**
- 74HC4051 → 4051 page; 74HC4060 → 4060 page; LM2575 → LM2576 page.

**D4. Regulator hubs. Recommended: yes.**
- One 78xx page covers 7805–7824, plus one 78Lxx page and one 79xx page. L7824CV 301s to the 78xx page.
- The alternative is a page per voltage: 9 or more near-duplicate pages.

**D5. Duplicate pages merge into one. Decided: yes (part of your D1 answer).**
- LM2596 3 A step-down regulator: `/product/transistor/lm2596r5`, `/product/transistor/lm2596r5v2` → `/product/voltage-regulator/lm2596`
- ULN2003 7-channel Darlington array: `/product/integrated-circuit/uln2003ld16t`, `/product/integrated-circuit/uln2003d` → `/product/integrated-circuit/uln2003`
- DS1307 I2C real-time clock: `/product/integrated-circuit/ds1307`, `/product/integrated-circuit/in1307dt` → `/product/integrated-circuit/ds1307`
- AT89S51 / AT89S52 (and obsolete AT89C51/52): `/product/microcontroller/at89s52`, `/product/microcontroller/at89s5224pu` → `/product/microcontroller/at89s52`
- STM8S003: `/product/integrated-circuit/stm8s003f3p6tr`, `/product/microcontroller/stm8s003k3t6` → `/product/microcontroller/stm8s003`

**D6. Checks before writing.** These existing pages may be wrong today. Each is checked against the maker's datasheet before its family page is written:
- **PCF85163:** page claims a built-in crystal, ±1 ppm and SOIC-20, which do not fit a basic I²C RTC. Verify against the NXP PCF85163 datasheet.
- **AT28C16:** page lists AT28C16B in DIP-28; a 2K×8 parallel EEPROM is normally a 24-pin part. Confirm the ordering code and package from Microchip (Atmel) documentation.
- **4060:** "CD4060BL" (brand HLF / TI) is not a TI ordering code. You said all stock is original, so the CD4060B page lists the original makers' codes and this URL redirects to it (D1).
- **LM358:** LM358L-D08-T has the format of a UTC (Unisonic) ordering code, not a TI or ST one, although the page brand says "Texas Instruments / STMicro". You said all stock is original, so the LM358 page lists the original makers' codes and this URL redirects to it (D1).
- **LM339:** LM339L-D14-T has the format of a UTC ordering code, although the page brand says "Texas Instruments / ON Semi". You said all stock is original, so the LM339 page lists the original makers' codes and this URL redirects to it (D1).
- **ULN2003:** ULN2003L-D16-T is a UTC ordering code (its page brand says "UTC / TI"). You said all stock is original, so the merged ULN2003 page lists the original makers' codes.
- **ICL8038:** Lifecycle: the only ICL8038 listing on ZS-IC is not active. You confirmed it is in stock; the page should still state the lifecycle status and name current alternatives.

**D7. Popular chips not on ZS-IC. Decided: left out** (your answer: ZS-IC parts only). The 27 families are listed in §6 for reference.

**D8. Optocouplers stay under Integrated Circuits. Recommended: yes.**
- ZS-IC (DigiKey) files optocouplers under Isolators, but Mirai already lists 4N33M and MOC3023M as ICs, and PC817 and MOC3021 appear in its application BOMs.
- EL817C moves there from BJT transistors through the PC817 family URL (D1).

## 5. Prioritised batches

- **Columns:**
  - **D / O** = demand / opportunity.
  - **Life** = share of listings not active.
  - **Makers** = top makers by listing count.
  - **Class:** NEW (new page), EXISTS (improve the existing page), VARIANT (a section on another page), CONFLICT (merge or hub page, §4).
- Folded variants appear under their host page.

### Pilot: 5 pages from Batch 1

Each pilot page tests one kind of work, so your review covers every pattern before I write at scale.

- **78xx fixed positive regulators (7805, 7812, 7824 …)** at `/product/voltage-regulator/78xx`: tests how I build a family hub that replaces a single-voltage page. Replaces `/product/mosfet-transistor/l7824cv`.
- **LM358 / LM2904 dual op-amp** at `/product/integrated-circuit/lm358`: tests how I improve an existing page and redirect its part-code URL. Replaces `/product/integrated-circuit/lm358ld08t`.
- **PC817 / EL817 / LTV-817 phototransistor optocouplers** at `/product/integrated-circuit/pc817`: tests how I move a misfiled page into the right category. Replaces `/product/transistor/el817c`.
- **ULN2003 7-channel Darlington array** at `/product/integrated-circuit/uln2003`: tests how I merge duplicate pages into one. Replaces `/product/integrated-circuit/uln2003ld16t`, `/product/integrated-circuit/uln2003d`.
- **TL431 / TL432 adjustable shunt reference** at `/product/integrated-circuit/tl431`: tests how I write a new page.

### Batch 1

| # | Family | Class | Page | D | O | Priority | Listings | Life | Makers | Why |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 78xx fixed positive regulators (7805, 7812, 7824 …) | CONFLICT | `/product/voltage-regulator/78xx` (from L7824CV) | 5 | 5 | 25 | 855 | 60% | onsemi 452 · ST 163 · TI 122 · +7 | India's most-bought regulator family; Mirai's only page is L7824CV, so the family hub decision matters. |
| 2 | LM358 / LM2904 dual op-amp | EXISTS | `/product/integrated-circuit/lm358` (from LM358L-D08-T) | 5 | 5 | 25 | 328 | 33% | TI 175 · ST 44 · onsemi 41 · +7 | Single-supply dual op-amp in most Indian SMPS feedback, charger and sensor boards; LM2904 is its wide-temperature twin, and A/B grades plus many makers make an ordering decoder valuable. |
| 3 | LM324 / LM2902 quad op-amp | EXISTS | `/product/integrated-circuit/lm324` (from LM2902DT) | 5 | 5 | 25 | 294 | 45% | TI 156 · onsemi 52 · ST 31 · +7 | Quad sibling of LM358 in battery chargers, inverter sensing and bar-graph circuits (Mirai has LM2902DT, the wide-temperature version); output crossover distortion trips designers. |
| 4 | PC817 / EL817 / LTV-817 phototransistor optocouplers | EXISTS | `/product/integrated-circuit/pc817` (from EL817C) | 5 | 5 | 25 | 285 | 50% | Everlight 139 · Sharp 61 · onsemi 42 · +2 | Most-used optocoupler in Indian SMPS feedback and PLC inputs (in Mirai BOMs; EL817C page exists); CTR rank letters are the key decision. |
| 5 | LM339 / LM2901 quad comparator | EXISTS | `/product/integrated-circuit/lm339` (from LM339L-D14-T) | 5 | 5 | 25 | 218 | 38% | TI 118 · onsemi 37 · ROHM 21 · +6 | Quad comparator in Mirai's own UPS, solar and welding BOMs (has LM339L-D14-T page). |
| 6 | MOC3020 – MOC3023 random-phase triac drivers | EXISTS | `/product/integrated-circuit/moc3021` (from MOC3023M) | 5 | 5 | 25 | 100 | 36% | onsemi 54 · Lite-On 20 · Fairchild 13 · +2 | MOC3021 is in Mirai BOMs (MOC3023M page exists); suffix sets trigger current. |
| 7 | ULN2003 7-channel Darlington array | CONFLICT | `/product/integrated-circuit/uln2003` (from ULN2003L-D16-T, ULN2003D) | 5 | 5 | 25 | 61 | 34% | TI 44 · ST 8 · Diodes 6 · +3 | Relays and steppers everywhere; Mirai has two competing pages (ULN2003L-D16-T and ULN2003D). |
| 8 | 24C01 – 24C16 I2C EEPROMs (1–16 Kbit) | EXISTS | `/product/integrated-circuit/at24c02` (from AT24C16) | 5 | 4 | 20 | 1541 | 29% | Microchip 1221 · ST 123 · onsemi 110 · +3 | Settings memory in TV, meter and appliance boards (Mirai has AT24C16); device-address bits double as block select. |
| 9 | TL431 / TL432 adjustable shunt reference | NEW | `/product/integrated-circuit/tl431` | 5 | 4 | 20 | 832 | 46% | TI 398 · onsemi 169 · Diodes 98 · +10 | In nearly every SMPS opto-feedback loop; SOT-23 pin orders differ by maker (TL431 vs TL432). |
| 10 | UC3842 / UC3843 / UC3844 / UC3845 current-mode PWM | NEW | `/product/integrated-circuit/uc3842` | 5 | 4 | 20 | 528 | 52% | TI 250 · onsemi 167 · Unitrode 34 · +5 | Most common SMPS controller in Indian repair; the four suffixes differ in UVLO and duty limit, so wrong swaps are frequent. |
| 11 | 1117 LDO (AMS1117 / LM1117 / LD1117 / AZ1117) | NEW | `/product/voltage-regulator/ams1117` | 5 | 4 | 20 | 493 | 34% | TI 173 · Diodes 96 · onsemi 82 · +6 | 3.3 V LDO on almost every ESP/STM32 board; makers differ in output-capacitor stability rules. |
| 12 | MAX232 / MAX232A RS-232 transceivers | NEW | `/product/integrated-circuit/max232` | 5 | 4 | 20 | 407 | 48% | Maxim 162 · TI 90 · Renesas 53 · +5 | PLC, meter and programming cables; MAX232 (1 µF) vs MAX232A/MAX202 (0.1 µF) capacitor versions confuse buyers. |
| 13 | LM393 / LM2903 dual comparator | NEW | `/product/integrated-circuit/lm393` | 5 | 4 | 20 | 276 | 33% | TI 150 · onsemi 35 · ST 32 · +6 | Over/under-voltage cut-offs in inverters, chargers and stabilisers; open-collector pull-up and hysteresis are the usual errors. |
| 14 | LM317 adjustable positive regulator | NEW | `/product/voltage-regulator/lm317` | 5 | 4 | 20 | 214 | 34% | TI 94 · onsemi 71 · ST 18 · +7 | Bench supplies and chargers; resistor math, minimum load and protection diodes are top questions. |
| 15 | MAX485 / MAX481 / MAX483 / MAX487 RS-485 transceivers | NEW | `/product/integrated-circuit/max485` | 5 | 4 | 20 | 202 | 38% | Maxim 136 · MaxLinear 21 · ADI 21 · +3 | Modbus everywhere in Indian industry; slew-limited vs fast versions and fail-safe biasing matter. |
| 16 | 74xx595 — 8-bit shift register with output latch | NEW | `/product/integrated-circuit/74hc595` | 5 | 4 | 20 | 149 | 38% | TI 55 · onsemi 33 · Nexperia 24 · +5 | Most-used 74-series part in India (LED matrices, relay boards); HC vs HCT at 3.3 V is the key question. |
| 17 | TL494 / KA7500 PWM controller | NEW | `/product/integrated-circuit/tl494` | 5 | 4 | 20 | 82 | 56% | TI 53 · onsemi 26 · Fairchild 3 | ATX supplies, inverters and chargers; KA7500 clone and error-amp configuration questions. |
| 18 | LM2596 3 A step-down regulator | CONFLICT | `/product/voltage-regulator/lm2596` (from LM2596R5, LM2596R5v2) | 5 | 4 | 20 | 60 | 23% | TI 39 · National 10 · UMW 7 · +1 | On most Indian buck modules; Mirai has two duplicate LM2596 pages filed under transistors. |
| 19 | NE555 / SA555 / SE555 timer | NEW | `/product/integrated-circuit/ne555` | 5 | 4 | 20 | 57 | 53% | TI 37 · ST 6 · onsemi 5 · +5 | India's most-used hobby IC; NE/SA/SE prefixes are temperature grades, and reset/control-pin handling is the top question. |
| 20 | 4017 — decade counter / divider | NEW | `/product/integrated-circuit/cd4017b` | 5 | 4 | 20 | 41 | 37% | TI 12 · Harris 10 · onsemi 9 · +6 | Behind LED chasers and sequencers; one of India's best-selling hobby ICs. |
| 21 | PCF8574 / PCF8574A I2C I/O expander | NEW | `/product/integrated-circuit/pcf8574` | 5 | 4 | 20 | 41 | 44% | TI 32 · NXP 9 | Behind every 16x2 LCD I2C backpack; PCF8574 vs PCF8574A address ranges confuse buyers. |
| 22 | IR2110 / IR2113 high- and low-side gate driver | NEW | `/product/integrated-circuit/ir2110` | 5 | 4 | 20 | 29 | 79% | Infineon 28 · IR 1 | Inverters, e-bike controllers and induction cookers; bootstrap sizing is the top question and IR2110 vs IR2113 differ only in offset voltage. |
| 23 | 4051 — 8-channel analog multiplexer | EXISTS | `/product/integrated-circuit/cd4051b` (from CD4051BE) | 4 | 5 | 20 | 76 | 42% | TI 23 · onsemi 22 · NXP 11 · +7 | Mirai has CD4051BE filed under MOSFETs; on-resistance vs supply matters. |
|  | 74HC4051 8-channel analog multiplexer | VARIANT | → cd4051b | 3 | 5 | 15 | 144 | 31% | TI 33 · NXP 32 · onsemi 32 · +8 | Lower on-resistance than CD4051 but max ~10 V; often swapped incorrectly. |
| 24 | 4011 — quad 2-input NAND | EXISTS | `/product/integrated-circuit/cd4011b` (from CD4011BE) | 4 | 5 | 20 | 70 | 46% | onsemi 24 · TI 24 · NXP 8 · +4 | The most common gate in Indian hobby circuits (Mirai has CD4011BE). |
| 25 | AT89S51 / AT89S52 (and obsolete AT89C51/52) | CONFLICT | `/product/microcontroller/at89s52` (from AT89S52, AT89S5224PU) | 4 | 5 | 20 | 50 | 76% | Microchip 38 · Atmel 12 | The 8051 of Indian engineering syllabi; Mirai has duplicate AT89S52 pages. |

### Batch 2

| # | Family | Class | Page | D | O | Priority | Listings | Life | Makers | Why |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | µA741 / LM741 general-purpose op-amp | EXISTS | `/product/integrated-circuit/ua741` (from UA741CP) | 4 | 5 | 20 | 36 | 39% | TI 22 · ST 9 · onsemi 3 · +2 | College-lab classic (Mirai has UA741CP); dual-supply only, so single-supply misuse is the top question. |
| 2 | 24C32 – 24C512 I2C EEPROMs (32–512 Kbit) | NEW | `/product/integrated-circuit/at24c256` | 4 | 4 | 16 | 973 | 36% | Microchip 763 · onsemi 92 · ST 64 · +3 | Two-byte addressing means code for 24C02 does not work; page sizes differ. |
| 3 | 78Lxx 100 mA regulators (78L05 …) | NEW | `/product/voltage-regulator/78lxx` | 4 | 4 | 16 | 503 | 46% | onsemi 174 · TI 133 · ST 83 · +6 | TO-92 regulators whose pin order differs from 78xx, a classic board mistake. |
| 4 | MAX3232 3 V RS-232 transceivers | NEW | `/product/integrated-circuit/max3232` | 4 | 4 | 16 | 313 | 55% | TI 116 · Maxim 98 · MaxLinear 67 · +4 | 3.3 V RS-232 for modern MCUs. |
| 5 | 74xx14 — hex Schmitt inverter | NEW | `/product/integrated-circuit/74hc14` | 4 | 4 | 16 | 232 | 44% | TI 99 · onsemi 47 · NXP 30 · +9 | Signal cleanup and debouncing; most-asked 74-series part after 595. |
| 6 | MOC3031 – MOC3083 zero-cross triac drivers | NEW | `/product/integrated-circuit/moc3041` | 4 | 4 | 16 | 210 | 37% | onsemi 148 · Fairchild 42 · Lite-On 10 · +1 | Zero-cross drivers for SSRs and heaters; not usable for phase control like MOC3021. |
| 7 | TL081 / TL082 / TL084 JFET op-amps | NEW | `/product/integrated-circuit/tl082` | 4 | 4 | 16 | 178 | 44% | TI 121 · ST 47 · onsemi 6 · +3 | Often bought interchangeably with TL07x; a clear noise/price/grade comparison is missing in Indian listings. |
| 8 | TL071 / TL072 / TL074 low-noise JFET op-amps | NEW | `/product/integrated-circuit/tl072` | 4 | 4 | 16 | 173 | 52% | TI 130 · ST 35 · onsemi 7 · +1 | Audio preamp and guitar-pedal staple; single/dual/quad pinouts differ and phase-reversal near the negative rail bites. |
| 9 | 74xx165 — 8-bit parallel-in serial-out shift register | NEW | `/product/integrated-circuit/74hc165` | 4 | 4 | 16 | 140 | 40% | TI 51 · onsemi 29 · Nexperia 23 · +6 | Input expansion for MCUs. |
| 10 | MC34063 buck/boost/inverting controller | NEW | `/product/voltage-regulator/mc34063` | 4 | 4 | 16 | 79 | 56% | onsemi 35 · TI 21 · ST 12 · +3 | Car chargers and small converters; peak-current and timing-capacitor maths trip people. |
| 11 | 4069 — hex inverter (unbuffered) | NEW | `/product/integrated-circuit/cd4069ub` | 4 | 4 | 16 | 61 | 39% | onsemi 17 · TI 13 · NXP 10 · +6 | Crystal and RC oscillators; UB vs buffered matters. |
| 12 | 4066 — quad bilateral switch | NEW | `/product/integrated-circuit/cd4066b` | 4 | 4 | 16 | 56 | 43% | onsemi 23 · TI 16 · Nexperia 4 · +5 | Analog/digital switching; on-resistance vs supply and 4016 confusion. |
| 13 | NE5532 dual low-noise op-amp | NEW | `/product/integrated-circuit/ne5532` | 4 | 4 | 16 | 53 | 55% | TI 29 · onsemi 24 | Workhorse of Indian mixers, DJ preamps and PA amplifiers; heavily remarked in the grey market. |
| 14 | 4558 dual op-amp (RC4558 / NJM4558) | NEW | `/product/integrated-circuit/rc4558` | 4 | 4 | 16 | 50 | 44% | TI 26 · NJR 9 · ST 8 · +2 | Sits in most Indian audio amplifiers and overdrive pedals; makers' versions differ in noise and bandwidth. |
| 15 | 4093 — quad NAND Schmitt trigger | NEW | `/product/integrated-circuit/cd4093b` | 4 | 4 | 16 | 49 | 37% | TI 17 · onsemi 11 · NXP 8 · +4 | Debouncing and oscillators; hysteresis varies with supply. |
| 16 | 4511 — BCD to 7-segment latch/decoder/driver | NEW | `/product/integrated-circuit/cd4511b` | 4 | 4 | 16 | 30 | 47% | onsemi 11 · TI 10 · Harris 3 · +3 | Common-cathode display driving in counters and clocks. |
| 17 | MAX7219 / MAX7221 LED display drivers | NEW | `/product/integrated-circuit/max7219` | 4 | 4 | 16 | 23 | 39% | Maxim 22 · DITEL 1 | 8-digit 7-segment and 8x8 matrix modules; MAX7221 for EMI-sensitive designs. |
| 18 | ULN2801 – ULN2805 8-channel Darlington arrays | EXISTS | `/product/integrated-circuit/uln2803` (from ULN2804A) | 4 | 4 | 16 | 17 | 65% | TI 8 · ST 5 · Toshiba 3 · +1 | ULN2803 (TTL inputs) vs ULN2804 (6-15 V CMOS inputs) is a frequent wrong buy; Mirai has ULN2804A under transistors. |
| 19 | ESP32 (original) chips and modules | NEW | `/product/microcontroller/esp32` | 5 | 3 | 15 | 60 | 45% | Espressif 60 | Wi-Fi/BLE SoC; chip vs module, flash/PSRAM suffixes and revision differences confuse buyers. |
| 20 | ATmega328P / ATmega328PB | NEW | `/product/microcontroller/atmega328p` | 5 | 3 | 15 | 40 | 0% | Microchip 33 · Atmel 7 | Arduino Uno MCU; P vs non-P vs PB variants and fake chips are the big buying questions. |
| 21 | SG3525 / SG3527 PWM controller | NEW | `/product/integrated-circuit/sg3525` | 5 | 3 | 15 | 17 | 35% | onsemi 6 · ST 6 · Microchip 4 · +1 | Push-pull controller inside most Indian square-wave and modified-sine inverters; dead-time and soft-start set-up dominate. |
| 22 | DS1307 I2C real-time clock | CONFLICT | `/product/integrated-circuit/ds1307` (from DS1307, IN1307DT) | 5 | 3 | 15 | 15 | 53% | Maxim 15 | Clock and attendance projects; 5 V-only supply and crystal-load issues are classic. Mirai has DS1307 and the IN1307DT clone. |
| 23 | L293 / L293D dual H-bridge | NEW | `/product/integrated-circuit/l293d` | 5 | 3 | 15 | 15 | 47% | TI 9 · ST 5 · Unitrode 1 | Robotics kits; L293D (with clamp diodes) vs L293 (without) and its 600 mA limit matter. |
| 24 | 74xx00 — quad NAND | EXISTS | `/product/integrated-circuit/74hc00` (from SN74HCT00N) | 3 | 5 | 15 | 214 | 38% | TI 83 · onsemi 40 · NXP 32 · +8 | Mirai has SN74HCT00N; HC vs HCT vs LS input levels are the real buying decision. |
| 25 | 74xx245 — octal bus transceiver | EXISTS | `/product/integrated-circuit/74hc245` (from 74HC245D) | 3 | 5 | 15 | 179 | 40% | TI 68 · onsemi 45 · Nexperia 20 · +8 | Mirai has 74HC245D; direction-pin mistakes are common. |

### Batch 3

| # | Family | Class | Page | D | O | Priority | Listings | Life | Makers | Why |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | LM2576 3 A step-down regulator | EXISTS | `/product/voltage-regulator/lm2576` (from LM2576ADJ) | 3 | 5 | 15 | 166 | 42% | TI 78 · onsemi 37 · Microchip 24 · +3 | Mirai has LM2576ADJ; HV variant to 60 V input. |
|  | LM2575 1 A step-down regulator | VARIANT | → lm2576 | 2 | 5 | 10 | 248 | 49% | TI 126 · Microchip 48 · onsemi 39 · +5 | 1 A sibling of LM2576 sharing the same design rules. |
| 2 | 4001 — quad 2-input NOR | EXISTS | `/product/integrated-circuit/cd4001b` (from CD4001BE) | 3 | 5 | 15 | 74 | 40% | TI 28 · onsemi 23 · Harris 8 · +6 | SR latches and gated oscillators; Mirai's CD4001BE is filed under transistors. |
| 3 | OP07 precision op-amp | EXISTS | `/product/integrated-circuit/op07` (from OP07CP) | 3 | 5 | 15 | 69 | 46% | ADI 36 · TI 17 · Maxim 10 · +3 | Low-offset op-amp (Mirai has OP07CP) in weighing and instrumentation front ends; grades differ widely by maker. |
| 4 | 4049 — hex inverting buffer | EXISTS | `/product/integrated-circuit/cd4049ub` (from HEF4049BT) | 3 | 5 | 15 | 64 | 45% | onsemi 26 · TI 16 · Harris 7 · +6 | Mirai has HEF4049BT; level conversion from up to 15 V inputs. |
| 5 | ATmega16 / ATmega16A | EXISTS | `/product/microcontroller/atmega16` (from ATMEGA16A-PU) | 3 | 5 | 15 | 54 | 33% | Microchip 39 · Atmel 15 | Mirai has ATMEGA16A-PU (filed under ICs). |
| 6 | 4081 — quad AND | EXISTS | `/product/integrated-circuit/cd4081b` (from HEF4081BP) | 3 | 5 | 15 | 53 | 40% | TI 14 · onsemi 13 · NXP 7 · +7 | Mirai has HEF4081BP filed under transistors. |
| 7 | ATmega32 / ATmega32A | EXISTS | `/product/microcontroller/atmega32` (from ATMEGA32A-AU) | 3 | 5 | 15 | 51 | 41% | Microchip 39 · Atmel 12 | Mirai has ATMEGA32A-AU. |
| 8 | 4060 — 14-stage counter with oscillator | EXISTS | `/product/integrated-circuit/cd4060b` (from CD4060BL) | 3 | 5 | 15 | 45 | 38% | TI 15 · onsemi 12 · Nexperia 5 · +4 | Crystal timers (Mirai has CD4060BL). |
|  | 74HC4060 counter with oscillator | VARIANT | → cd4060b | 2 | 5 | 10 | 111 | 38% | TI 32 · Nexperia 21 · onsemi 18 · +7 | Faster than CD4060 but lower supply limit; crystal circuits differ. |
| 9 | 4047 — astable/monostable multivibrator | EXISTS | `/product/integrated-circuit/cd4047b` (from CD4047BE) | 3 | 5 | 15 | 29 | 45% | TI 15 · onsemi 3 · Nexperia 3 · +3 | Mirai has CD4047BE; drives square-wave inverters. |
| 10 | 93C46 / 93C56 / 93C66 / 93C86 Microwire EEPROMs | NEW | `/product/integrated-circuit/93c46` | 4 | 3 | 12 | 1561 | 22% | Microchip 1238 · onsemi 125 · Catalyst Semiconductor 115 · +3 | TV, car-ECU and AC settings memory serviced in Indian repair shops; ORG pin decides 8/16-bit. |
| 11 | W25Q SPI NOR flash (W25Q32 / W25Q64 / W25Q128 …) | NEW | `/product/integrated-circuit/w25q` | 4 | 3 | 12 | 1169 | 54% | Winbond 1169 | Firmware flash on ESP32/STM32 boards and TV mainboards. |
| 12 | ATtiny25 / ATtiny45 / ATtiny85 | NEW | `/product/microcontroller/attiny85` | 4 | 3 | 12 | 138 | 21% | Microchip 105 · Atmel 33 | 8-pin AVR for small projects (Digispark). |
| 13 | TLP250 gate-driver optocoupler | NEW | `/product/integrated-circuit/tlp250` | 4 | 3 | 12 | 63 | 75% | Toshiba 63 | Gate driver in Indian inverters and welding machines; TLP250 → TLP250H migration. |
| 14 | LNK302 – LNK306 (LinkSwitch-TN) | NEW | `/product/integrated-circuit/lnk302` | 4 | 3 | 12 | 40 | 60% | PI 40 | Non-isolated buck switcher inside Indian fan, AC and washing-machine controls. |
| 15 | MAX3485 3.3 V RS-485 transceivers | NEW | `/product/integrated-circuit/max3485` | 4 | 3 | 12 | 32 | 19% | Maxim 20 · ST 6 · MaxLinear 4 · +1 | 3.3 V RS-485 for ESP32/STM32 Modbus nodes. |
| 16 | TNY274 – TNY280 (TinySwitch-III) | NEW | `/product/integrated-circuit/tny274` | 4 | 3 | 12 | 32 | 34% | PI 32 | Higher-power TinySwitch generation in appliance SMPS. |
| 17 | IR2104 / IR2184 half-bridge drivers | NEW | `/product/integrated-circuit/ir2104` | 4 | 3 | 12 | 19 | 68% | Infineon 17 · IR 2 | Half-bridge with shutdown and fixed dead time; IR2184 is the higher-current upgrade. |
| 18 | LM386 low-voltage audio amplifier | NEW | `/product/integrated-circuit/lm386` | 4 | 3 | 12 | 18 | 39% | TI 12 · National 6 | In radios, intercoms and toys; gain-pin and bypass-capacitor mistakes cause most "it oscillates" questions. |
| 19 | LM3914 / LM3915 / LM3916 dot/bar display drivers | NEW | `/product/integrated-circuit/lm3914` | 4 | 3 | 12 | 13 | 69% | TI 11 · National 2 | VU meters and battery indicators; linear vs log vs VU scales. |
| 20 | 79xx fixed negative regulators | NEW | `/product/voltage-regulator/79xx` | 3 | 4 | 12 | 533 | 64% | onsemi 252 · TI 87 · ST 70 · +6 | Split-rail supplies; pinout differs from 78xx. |
| 21 | MAX803 / MAX809 / MAX810 reset supervisors | NEW | `/product/integrated-circuit/max809` | 3 | 4 | 12 | 434 | 32% | Maxim 180 · Diodes 114 · onsemi 89 · +4 | MCU reset ICs; push-pull vs open-drain and threshold suffix letters confuse buyers. |
| 22 | 4N25 – 4N37 phototransistor optocouplers | NEW | `/product/integrated-circuit/4n35` | 3 | 4 | 12 | 374 | 36% | onsemi 143 · Everlight 84 · Vishay 53 · +6 | General-purpose 6-pin optos with base pin; isolation and CTR grades differ. |
| 23 | 74xx74 — dual D flip-flop | NEW | `/product/integrated-circuit/74hc74` | 3 | 4 | 12 | 216 | 35% | TI 81 · onsemi 44 · NXP 34 · +7 | Dividers and synchronisers. |
| 24 | LMV321 / LMV358 / LMV324 low-voltage op-amps | NEW | `/product/integrated-circuit/lmv358` | 3 | 4 | 12 | 215 | 37% | TI 144 · National 21 · ST 19 · +5 | Rail-to-rail low-voltage versions of LM358/LM324; pin-compatible but not equivalent in supply range. |
| 25 | 74xx244 — octal 3-state buffer | NEW | `/product/integrated-circuit/74hc244` | 3 | 4 | 12 | 212 | 39% | TI 87 · onsemi 55 · NXP 28 · +7 | Bus buffering. |

### Batch 4

| # | Family | Class | Page | D | O | Priority | Listings | Life | Makers | Why |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 74xx04 — hex inverter | NEW | `/product/integrated-circuit/74hc04` | 3 | 4 | 12 | 210 | 40% | TI 71 · onsemi 52 · NXP 26 · +9 | Oscillators and inverters. |
| 2 | 74xx138 — 3-to-8 decoder | NEW | `/product/integrated-circuit/74hc138` | 3 | 4 | 12 | 195 | 43% | TI 77 · onsemi 39 · Nexperia 26 · +9 | Address decoding in 8051 lab boards. |
| 3 | 74xx125 — quad 3-state buffer | NEW | `/product/integrated-circuit/74hc125` | 3 | 4 | 12 | 176 | 35% | TI 60 · onsemi 36 · NXP 24 · +9 | Bus sharing; often used for level shifting. |
| 4 | 74xx573 — octal latch (flow-through pinout) | NEW | `/product/integrated-circuit/74hc573` | 3 | 4 | 12 | 157 | 44% | TI 43 · onsemi 39 · Nexperia 26 · +6 | 8051 address latch with friendlier pinout than 373. |
| 5 | 74xx164 — 8-bit serial-in parallel-out shift register | NEW | `/product/integrated-circuit/74hc164` | 3 | 4 | 12 | 130 | 36% | TI 38 · onsemi 25 · Nexperia 24 · +8 | Output expansion without a latch. |
| 6 | CMOS 555 timers (TLC555 / LMC555 / ICM7555) | NEW | `/product/integrated-circuit/tlc555` | 3 | 4 | 12 | 97 | 44% | TI 49 · Maxim 18 · NXP 12 · +4 | Run from 2 V with microamp current but cannot sink like NE555; drop-in caveats matter. |
| 7 | 4013 — dual D flip-flop | NEW | `/product/integrated-circuit/cd4013b` | 3 | 4 | 12 | 67 | 42% | onsemi 18 · TI 17 · NXP 11 · +7 | Toggle switches and dividers; unused-input handling is the classic fault. |
| 8 | 4052 — dual 4-channel analog multiplexer | NEW | `/product/integrated-circuit/cd4052b` | 3 | 4 | 12 | 65 | 40% | onsemi 21 · TI 18 · Nexperia 8 · +6 | Audio/input selectors. |
| 9 | 4053 — triple 2-channel analog switch | NEW | `/product/integrated-circuit/cd4053b` | 3 | 4 | 12 | 62 | 42% | onsemi 20 · TI 20 · NXP 7 · +5 | Signal routing; VEE pin confusion is common. |
| 10 | NE5534 single low-noise op-amp | NEW | `/product/integrated-circuit/ne5534` | 3 | 4 | 12 | 57 | 61% | TI 31 · onsemi 24 · National 1 · +1 | Single version with external compensation pin; used in pro-audio input stages, often misused at unity gain. |
| 11 | ATmega8 / ATmega8A | NEW | `/product/microcontroller/atmega8` | 3 | 4 | 12 | 55 | 40% | Microchip 38 · Atmel 17 | Classic 8 KB AVR in legacy products and kits. |
| 12 | 4050 — hex non-inverting buffer | NEW | `/product/integrated-circuit/cd4050b` | 3 | 4 | 12 | 48 | 50% | onsemi 18 · TI 14 · Harris 7 · +5 | Level shifting 5 V→3.3 V; why 4050 beats 4049 for that job. |
| 13 | ICL7107 3½-digit LED-display ADC | NEW | `/product/integrated-circuit/icl7107` | 3 | 4 | 12 | 46 | 39% | Maxim 16 · Microchip 14 · Renesas 10 · +1 | Panel voltmeters and DMM-style displays built in India. |
| 14 | LM311 single comparator | NEW | `/product/integrated-circuit/lm311` | 3 | 4 | 12 | 44 | 43% | TI 27 · onsemi 7 · National 6 · +2 | Single comparator with strobe and floating output stage for zero-cross detectors. |
| 15 | AT89C2051 / AT89C4051 20-pin 8051 | NEW | `/product/microcontroller/at89c2051` | 3 | 4 | 12 | 42 | 55% | Microchip 39 · Atmel 3 | Obsolete 20-pin 8051 still requested for legacy projects. |
| 16 | 40106 hex Schmitt-trigger inverter | NEW | `/product/integrated-circuit/cd40106b` | 3 | 4 | 12 | 41 | 39% | TI 12 · NXP 10 · onsemi 8 · +4 | Oscillators and noisy-input cleanup. |
| 17 | 4040 — 12-stage ripple counter | NEW | `/product/integrated-circuit/cd4040b` | 3 | 4 | 12 | 40 | 38% | onsemi 14 · TI 11 · NXP 6 · +4 | Timers and address generators. |
| 18 | SG3524 PWM controller | NEW | `/product/integrated-circuit/sg3524` | 3 | 4 | 12 | 38 | 34% | TI 21 · Microchip 7 · Unitrode 5 · +3 | Older inverter PWM controller still serviced. |
| 19 | NE556 dual timer | NEW | `/product/integrated-circuit/ne556` | 3 | 4 | 12 | 36 | 64% | TI 24 · ST 6 · onsemi 3 · +3 | Dual 555 whose pinout is not two 555s side by side. |
| 20 | SN75176 RS-485 transceiver | NEW | `/product/integrated-circuit/sn75176` | 3 | 4 | 12 | 36 | 75% | TI 33 · National 2 · UMW 1 | Legacy pin-compatible RS-485 part still in old controllers. |
| 21 | 4071 — quad OR | NEW | `/product/integrated-circuit/cd4071b` | 3 | 4 | 12 | 31 | 45% | onsemi 13 · TI 9 · ST 2 · +4 | Basic logic in kits. |
| 22 | LM833 dual audio op-amp | NEW | `/product/integrated-circuit/lm833` | 3 | 4 | 12 | 28 | 32% | TI 15 · onsemi 5 · ST 4 · +1 | Low-noise dual for tone controls and preamps; often the upgrade path from 4558. |
| 23 | LNK362 / LNK363 / LNK364 (LinkSwitch-XT) | EXISTS | `/product/integrated-circuit/lnk364` (from LNK364PN) | 3 | 4 | 12 | 26 | 50% | PI 26 | Mirai has LNK364PN; low-power isolated chargers and standby supplies. |
| 24 | ATmega2560 / ATmega1280 | NEW | `/product/microcontroller/atmega2560` | 3 | 4 | 12 | 25 | 48% | Microchip 20 · Atmel 5 | Arduino Mega MCU. |
| 25 | FL7733 primary-side PFC LED driver | EXISTS | `/product/integrated-circuit/fl7733` (from FL7733AMX) | 3 | 4 | 12 | 3 | 67% | onsemi 2 · Fairchild 1 | Mirai has FL7733AMX; bulb and tube-light drivers. |

### Batch 5

| # | Family | Class | Page | D | O | Priority | Listings | Life | Makers | Why |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | PIC16F877A | NEW | `/product/microcontroller/pic16f877a` | 5 | 2 | 10 | 54 | 28% | Microchip 54 | The MCU of Indian college projects; obsolete-status and PIC16F887 migration are key questions. |
| 2 | DS3231 / DS3232 TCXO real-time clocks | NEW | `/product/integrated-circuit/ds3231` | 5 | 2 | 10 | 21 | 29% | Maxim 21 | ZS-042 modules; DS3231SN (±2 ppm) vs DS3231M (±5 ppm) is a common surprise. |
| 3 | AT28C16 / AT28C64 / AT28C256 parallel EEPROMs | EXISTS | `/product/integrated-circuit/at28c16` (from AT28C16B) | 2 | 5 | 10 | 369 | 66% | Microchip 360 · Atmel 9 | Mirai has AT28C16B (identity to verify); retro computers and old controllers. |
| 4 | 74xx541 — octal buffer (flow-through) | EXISTS | `/product/integrated-circuit/74hc541` (from SN74HC541DWR) | 2 | 5 | 10 | 170 | 44% | TI 68 · onsemi 43 · NXP 20 · +5 | Mirai has SN74HC541DWR. |
| 5 | 4N32 / 4N33 Darlington optocouplers | EXISTS | `/product/integrated-circuit/4n33` (from 4N33M) | 2 | 5 | 10 | 76 | 49% | onsemi 27 · Everlight 24 · Vishay 19 · +3 | Mirai has 4N33M; high CTR but slow. |
| 6 | 4514 / 74HC4514 4-to-16 decoder | EXISTS | `/product/integrated-circuit/cd4514b` (from CD74HC4514E) | 2 | 5 | 10 | 59 | 58% | TI 16 · Nexperia 14 · NXP 13 · +5 | Mirai has CD74HC4514E; 4000-series and HC versions differ in supply range. |
| 7 | 4046 — phase-locked loop | EXISTS | `/product/integrated-circuit/cd4046b` (from CD4046BE) | 2 | 5 | 10 | 32 | 38% | onsemi 12 · TI 9 · Harris 5 · +4 | Mirai has CD4046BE; VCO component selection is the hard part. |
| 8 | 4075 — triple 3-input OR | EXISTS | `/product/integrated-circuit/cd4075b` (from HCF4075BEY) | 2 | 5 | 10 | 25 | 44% | TI 11 · Harris 7 · NXP 3 · +2 | Mirai has HCF4075BEY. |
| 9 | TNY264 / TNY266 / TNY268 (TinySwitch-II) | NEW | `/product/integrated-circuit/tny264` | 4 | 3 | 9.6 | 34 | 100% | PI 34 | Mobile chargers and appliance standby supplies; pin functions differ between TinySwitch generations. |
| 10 | MX25L SPI NOR flash | NEW | `/product/integrated-circuit/mx25l` | 3 | 3 | 9 | 222 | 57% | Macronix 222 | Firmware chips reflashed in Indian TV, set-top-box and router repair. |
| 11 | XC6206 SOT-23 LDO | NEW | `/product/voltage-regulator/xc6206` | 3 | 3 | 9 | 125 | 0% | Torex 117 · UMW 8 | Tiny LDO on low-cost dev boards (Torex). |
| 12 | 6N137 high-speed logic optocoupler | NEW | `/product/integrated-circuit/6n137` | 3 | 3 | 9 | 95 | 19% | Broadcom 43 · onsemi 17 · Everlight 12 · +7 | Isolated serial and PWM signals at 10 Mbit/s. |
| 13 | TJA1040 / TJA1050 / TJA1051 CAN transceivers | NEW | `/product/integrated-circuit/tja1050` | 3 | 3 | 9 | 49 | 59% | NXP 49 | NXP CAN transceivers; TJA1050 obsolete → TJA1051. |
| 14 | HCPL-3120 / ACPL-3130 IGBT gate-drive optocouplers | NEW | `/product/integrated-circuit/hcpl3120` | 3 | 3 | 9 | 34 | 21% | Broadcom 18 · onsemi 12 · Fairchild 4 | 2.5 A IGBT gate-drive opto in drives and inverters. |
| 15 | SN65HVD230 / 231 / 232 3.3 V CAN transceivers | NEW | `/product/integrated-circuit/sn65hvd230` | 3 | 3 | 9 | 32 | 50% | TI 32 | 3.3 V CAN for ESP32 TWAI and STM32. |
| 16 | TNY284 – TNY290 (TinySwitch-4) | NEW | `/product/integrated-circuit/tny284` | 3 | 3 | 9 | 32 | 38% | PI 32 | Latest TinySwitch generation; migration from TNY26x/27x. |
| 17 | DS1302 3-wire real-time clock | NEW | `/product/integrated-circuit/ds1302` | 3 | 3 | 9 | 26 | 58% | Maxim 26 | RTC with trickle charger. |
| 18 | TLP521-1 / -2 / -4 optocouplers | NEW | `/product/integrated-circuit/tlp521` | 3 | 3 | 9 | 21 | 0% | Toshiba 12 · Isocom 9 | Multi-channel optos, obsolete with common replacements. |
| 19 | ADC0803 / ADC0804 8-bit ADCs | NEW | `/product/integrated-circuit/adc0804` | 3 | 3 | 9 | 19 | 47% | TI 10 · National 4 · Harris 3 · +1 | Still taught in Indian engineering labs; obsolete, so sourcing matters. |
| 20 | CA3140 BiMOS op-amp | NEW | `/product/integrated-circuit/ca3140` | 3 | 3 | 9 | 18 | 39% | Renesas 13 · Rochester 3 · Harris 2 | Very-high-input-impedance op-amp common in Indian hobby and test circuits; lifecycle and substitutes matter. |
| 21 | ADC0808 / ADC0809 8-channel ADCs | NEW | `/product/integrated-circuit/adc0808` | 3 | 3 | 9 | 17 | 47% | TI 14 · National 2 · Rochester 1 | From 8051 lab manuals; obsolete. |
| 22 | IR2101 / IR2102 high/low-side drivers | NEW | `/product/integrated-circuit/ir2101` | 3 | 3 | 9 | 17 | 76% | Infineon 16 · IR 1 | Independent high/low inputs without dead time. |
| 23 | 4026 — decade counter with 7-segment driver | NEW | `/product/integrated-circuit/cd4026b` | 3 | 3 | 9 | 10 | 50% | Harris 5 · TI 5 | Classic counter projects driving displays directly. |
| 24 | ESP32-C3 chips and modules | NEW | `/product/microcontroller/esp32-c3` | 3 | 3 | 9 | 8 | 75% | RF Solutions 5 · Espressif 3 | Low-cost RISC-V Wi-Fi/BLE. |
| 25 | ADS1115 / ADS1015 I2C ADCs | NEW | `/product/integrated-circuit/ads1115` | 4 | 2 | 8 | 33 | 3% | TI 33 | 16-bit vs 12-bit siblings on hobby modules; PGA range vs supply is misunderstood. |

### Batch 6

| # | Family | Class | Page | D | O | Priority | Listings | Life | Makers | Why |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | PIC16F72 / PIC16F73 | NEW | `/product/microcontroller/pic16f72` | 4 | 2 | 8 | 26 | 4% | Microchip 26 | Mid-range PIC in Indian sine-wave inverter designs. |
| 2 | CP2102 / CP2104 USB-to-UART bridges | NEW | `/product/integrated-circuit/cp2102` | 4 | 2 | 8 | 17 | 65% | SiLabs 17 | Silicon Labs USB-UART; CP2102 vs CP2102N. |
| 3 | VIPer12A / VIPer22A offline switchers | NEW | `/product/integrated-circuit/viper12a` | 4 | 2 | 8 | 10 | 40% | ST 10 | ST switchers in SMPS and set-top boxes; frequent failure parts in repair. |
| 4 | MAX6675 thermocouple-to-digital converter | NEW | `/product/integrated-circuit/max6675` | 4 | 2 | 8 | 3 | 33% | Maxim 3 | K-type thermocouple modules; obsolete → MAX31855. |
| 5 | TDA7294 100 W DMOS audio amplifier | NEW | `/product/integrated-circuit/tda7294` | 4 | 2 | 8 | 3 | 33% | ST 3 | DIY and PA amplifier favourite; mute/standby sequencing and heatsink isolation matter. |
| 6 | MAX690 / MAX705 – MAX708 µP supervisors | NEW | `/product/integrated-circuit/max706` | 2 | 4 | 8 | 384 | 35% | Maxim 308 · ADI 76 | Supervisors with watchdog for industrial controllers. |
| 7 | 27C64 – 27C512 EPROMs | NEW | `/product/integrated-circuit/27c256` | 2 | 4 | 8 | 370 | 85% | Microchip 297 · ST 60 · Rochester 10 · +3 | UV/OTP EPROMs needed to repair old industrial machines. |
| 8 | LP2950 / LP2951 micropower LDOs | NEW | `/product/voltage-regulator/lp2951` | 2 | 4 | 8 | 325 | 49% | TI 141 · onsemi 107 · National 39 · +3 | Micropower LDO with shutdown and error flag. |
| 9 | 74xx08 — quad AND | NEW | `/product/integrated-circuit/74hc08` | 2 | 4 | 8 | 221 | 34% | TI 90 · onsemi 43 · NXP 26 · +9 | Basic logic. |
| 10 | 74xx32 — quad OR | NEW | `/product/integrated-circuit/74hc32` | 2 | 4 | 8 | 205 | 39% | TI 79 · onsemi 43 · NXP 29 · +8 | Basic logic. |
| 11 | 74xx373 — octal transparent latch | NEW | `/product/integrated-circuit/74hc373` | 2 | 4 | 8 | 173 | 43% | TI 60 · onsemi 45 · Nexperia 21 · +8 | Address latching in 8051 systems. |
| 12 | 74xx02 — quad NOR | NEW | `/product/integrated-circuit/74hc02` | 2 | 4 | 8 | 169 | 40% | TI 69 · onsemi 28 · NXP 26 · +6 | Basic logic; HC/HCT/LS choice. |
| 13 | 62256 32K×8 SRAM | NEW | `/product/integrated-circuit/62256` | 2 | 4 | 8 | 161 | 55% | Infineon 73 · Cypress 53 · Alliance Memory 22 · +1 | Parallel SRAM on retro and old industrial boards. |
| 14 | 74xx86 — quad XOR | NEW | `/product/integrated-circuit/74hc86` | 2 | 4 | 8 | 153 | 40% | TI 51 · onsemi 31 · NXP 22 · +9 | Parity and phase detection. |
| 15 | TLV431 low-voltage shunt reference | NEW | `/product/integrated-circuit/tlv431` | 2 | 4 | 8 | 151 | 42% | TI 108 · onsemi 29 · Diodes 12 · +1 | 1.24 V TL431 for 3.3 V supplies. |
| 16 | 74xx123 — dual retriggerable monostable | NEW | `/product/integrated-circuit/74hc123` | 2 | 4 | 8 | 110 | 46% | TI 39 · NXP 22 · Nexperia 21 · +7 | Pulse timing; RC limits differ from 4538. |
| 17 | H11L1 Schmitt-trigger optocoupler | NEW | `/product/integrated-circuit/h11l1` | 2 | 4 | 8 | 110 | 39% | onsemi 62 · Everlight 37 · Fairchild 7 · +2 | MIDI and clean digital isolation. |
| 18 | LM1084 / LM1085 / LM1086 high-current LDOs | NEW | `/product/voltage-regulator/lm1084` | 2 | 4 | 8 | 105 | 30% | TI 79 · National 26 | 3-5 A LDOs for high-current rails. |
| 19 | 74xx161 — synchronous 4-bit counter | NEW | `/product/integrated-circuit/74hc161` | 2 | 4 | 8 | 102 | 36% | TI 34 · onsemi 21 · NXP 12 · +8 | Counters and dividers. |
| 20 | LM2940 automotive LDO | NEW | `/product/voltage-regulator/lm2940` | 2 | 4 | 8 | 99 | 44% | TI 85 · National 14 | Reverse-battery-protected LDO with an output-capacitor ESR window. |
| 21 | 74LVC245 3.3 V octal transceiver | NEW | `/product/integrated-circuit/74lvc245` | 2 | 4 | 8 | 66 | 30% | TI 31 · Nexperia 16 · NXP 9 · +4 | 5 V-tolerant 3.3 V transceiver for MCU level shifting. |
| 22 | TL7702 / TL7705 supply supervisors | NEW | `/product/integrated-circuit/tl7705` | 2 | 4 | 8 | 64 | 44% | TI 52 · ST 12 | Classic reset controller in legacy boards. |
| 23 | X9C102 / X9C103 / X9C104 digital potentiometers | NEW | `/product/integrated-circuit/x9c103` | 2 | 4 | 8 | 63 | 70% | Renesas 61 · Xicor-Division of Intersil 2 | Digital pot modules. |
| 24 | LM337 adjustable negative regulator | NEW | `/product/voltage-regulator/lm337` | 2 | 4 | 8 | 53 | 51% | TI 30 · onsemi 14 · National 7 · +1 | Negative twin of LM317 with a different pinout. |
| 25 | LM2577 step-up regulator | NEW | `/product/voltage-regulator/lm2577` | 2 | 4 | 8 | 46 | 72% | TI 38 · National 8 | Boost regulator for 12→24 V conversion. |

### Batch 7

| # | Family | Class | Page | D | O | Priority | Listings | Life | Makers | Why |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 4024 — 7-stage ripple counter | NEW | `/product/integrated-circuit/cd4024b` | 2 | 4 | 8 | 43 | 46% | onsemi 13 · TI 12 · Harris 8 · +5 | Simple binary dividers. |
| 2 | 4027 — dual JK flip-flop | NEW | `/product/integrated-circuit/cd4027b` | 2 | 4 | 8 | 40 | 40% | TI 13 · onsemi 7 · NXP 5 · +5 | Counters and toggles in lab kits. |
| 3 | 4094 — 8-bit shift/store register | NEW | `/product/integrated-circuit/cd4094b` | 2 | 4 | 8 | 40 | 32% | onsemi 13 · TI 8 · NXP 7 · +3 | Serial-to-parallel with 3-state outputs. |
| 4 | ICL7106 3½-digit LCD ADC | NEW | `/product/integrated-circuit/icl7106` | 2 | 4 | 8 | 38 | 34% | Maxim 14 · Microchip 14 · Harris 5 · +1 | LCD multimeter ADC. |
| 5 | IR2130 / IR2132 / IR2136 three-phase drivers | NEW | `/product/integrated-circuit/ir2130` | 2 | 4 | 8 | 38 | 68% | Infineon 32 · IR 6 | BLDC and VFD bridges. |
| 6 | MC1458 / LM1458 dual op-amp | NEW | `/product/integrated-circuit/mc1458` | 2 | 4 | 8 | 37 | 51% | TI 18 · onsemi 8 · ST 6 · +2 | Dual-741 in legacy designs still serviced; lifecycle and modern substitutes matter. |
| 7 | 4070 — quad XOR | NEW | `/product/integrated-circuit/cd4070b` | 2 | 4 | 8 | 36 | 42% | TI 10 · onsemi 9 · NXP 5 · +4 | Parity and phase detectors. |
| 8 | 4538 — dual precision monostable | NEW | `/product/integrated-circuit/cd4538b` | 2 | 4 | 8 | 33 | 52% | onsemi 20 · NXP 4 · Nexperia 3 · +4 | Pulse stretching and timing. |
| 9 | INA128 / INA129 instrumentation amplifiers | NEW | `/product/integrated-circuit/ina128` | 2 | 4 | 8 | 33 | 30% | TI 30 · Burr-Brown 3 | AD620 alternative whose gain equations differ (50 kΩ vs 49.4 kΩ), a frequent drop-in mistake. |
| 10 | 4020 — 14-stage ripple counter | NEW | `/product/integrated-circuit/cd4020b` | 2 | 4 | 8 | 32 | 34% | TI 10 · onsemi 8 · Harris 6 · +4 | Long-interval timers and dividers. |
| 11 | PCA9306 I2C level translator | NEW | `/product/integrated-circuit/pca9306` | 2 | 4 | 8 | 32 | 41% | TI 16 · NXP 11 · onsemi 5 | Dual-supply I2C translator. |
| 12 | 4029 — presettable up/down counter | NEW | `/product/integrated-circuit/cd4029b` | 2 | 4 | 8 | 30 | 40% | TI 14 · onsemi 7 · Harris 6 · +2 | Up/down counting in lab kits. |
| 13 | 4518 — dual BCD up counter | NEW | `/product/integrated-circuit/cd4518b` | 2 | 4 | 8 | 29 | 38% | TI 13 · onsemi 7 · Harris 3 · +3 | Multi-digit counters. |
| 14 | 7406 / 74LS06 hex inverter, open-collector high-voltage | EXISTS | `/product/integrated-circuit/7406` (from SN74LS06N) | 2 | 4 | 8 | 25 | 44% | TI 25 | Mirai has SN74LS06N; drives relays/lamps up to 30 V. |
| 15 | LM723 voltage regulator | NEW | `/product/voltage-regulator/lm723` | 2 | 4 | 8 | 24 | 42% | TI 17 · ST 4 · onsemi 1 · +2 | Still found in Indian stabiliser and bench-supply repair; obsolete status matters. |
| 16 | 4543 — BCD to 7-segment LCD driver | NEW | `/product/integrated-circuit/cd4543b` | 2 | 4 | 8 | 23 | 39% | TI 11 · onsemi 7 · Nexperia 3 · +2 | LCD display driving. |
| 17 | OPA134 / OPA2134 / OPA4134 audio op-amps | NEW | `/product/integrated-circuit/opa2134` | 2 | 4 | 8 | 23 | 44% | TI 22 · Burr-Brown 1 | Audiophile FET-input op-amp for DAC output stages and op-amp rolling upgrades. |
| 18 | TCA9548A / PCA9548A I2C multiplexer | NEW | `/product/integrated-circuit/tca9548a` | 2 | 4 | 8 | 20 | 55% | TI 14 · NXP 6 | Resolves I2C address clashes. |
| 19 | 4097 — differential 8-channel multiplexer | EXISTS | `/product/integrated-circuit/cd4097b` (from HCF4097BE) | 2 | 4 | 8 | 15 | 73% | TI 14 · ST 1 | Mirai has HCF4097BE. |
| 20 | LF356 / LF357 JFET op-amps | EXISTS | `/product/integrated-circuit/lf356` (from LF357N) | 2 | 4 | 8 | 13 | 31% | TI 9 · National 3 · Advanced Micro Devices 1 | JFET op-amps (Mirai has LF357N); LF357 is decompensated, a classic substitution mistake. |
| 21 | TOP242 – TOP250 (TOPSwitch-GX) | NEW | `/product/integrated-circuit/top242` | 3 | 3 | 7.2 | 71 | 100% | PI 71 | Higher-power TOPSwitch generation in TVs/industrial SMPS. |
| 22 | TOP221 – TOP227 (TOPSwitch-II) | NEW | `/product/integrated-circuit/top221` | 3 | 3 | 7.2 | 38 | 100% | PI 38 | TV and monitor SMPS switchers; frequent repair item, obsolete. |
| 23 | TDA2030 / TDA2030A audio amplifier | NEW | `/product/integrated-circuit/tda2030` | 4 | 2 | 6.4 | 4 | 100% | ST 4 | 14 W Pentawatt amp on Indian 2.1-speaker boards; widely counterfeited. |
| 24 | MCP6001 / MCP6002 / MCP6004 rail-to-rail op-amps | NEW | `/product/integrated-circuit/mcp6002` | 3 | 2 | 6 | 54 | 0% | Microchip 54 | Low-cost 1.8-6 V rail-to-rail op-amps for 3.3 V sensor boards; SOT-23 R/U pinout variants cause board errors. |
| 25 | MCP2551 / MCP2561 / MCP2562 CAN transceivers | NEW | `/product/integrated-circuit/mcp2551` | 3 | 2 | 6 | 46 | 0% | Microchip 46 | MCP2551 is obsolete; MCP2561/2 migration is a common question. |

### Batch 8

| # | Family | Class | Page | D | O | Priority | Listings | Life | Makers | Why |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | MCP73831 / MCP73832 Li-ion chargers | NEW | `/product/integrated-circuit/mcp73831` | 3 | 2 | 6 | 37 | 0% | Microchip 37 | Branded SOT-23 alternative to TP4056. |
| 2 | MCP23017 / MCP23S17 / MCP23008 I/O expanders | NEW | `/product/integrated-circuit/mcp23017` | 3 | 2 | 6 | 31 | 0% | Microchip 31 | 16-/8-bit I2C/SPI I/O expansion. |
| 3 | BQ76920 / BQ76930 / BQ76940 BMS front ends | NEW | `/product/integrated-circuit/bq76920` | 3 | 2 | 6 | 28 | 0% | TI 28 | Multi-cell BMS AFEs for e-bike and e-rickshaw packs. |
| 4 | STM32F411 | NEW | `/product/microcontroller/stm32f411` | 3 | 2 | 6 | 28 | 0% | ST 28 | Black Pill v2/v3 MCU. |
| 5 | PIC12F629 / PIC12F675 | NEW | `/product/microcontroller/pic12f675` | 3 | 2 | 6 | 25 | 4% | Microchip 25 | 8-pin PIC in fan regulators and timers. |
| 6 | AD620 instrumentation amplifier | NEW | `/product/integrated-circuit/ad620` | 3 | 2 | 6 | 16 | 50% | ADI 16 | Single-resistor-gain in-amp for load cells, ECG and bridge sensors; gain formula and reference-pin errors are common. |
| 7 | ENC28J60 SPI Ethernet controller | NEW | `/product/integrated-circuit/enc28j60` | 3 | 2 | 6 | 14 | 36% | Microchip 14 | Ethernet for MCU projects. |
| 8 | IR2153 self-oscillating half-bridge driver | NEW | `/product/integrated-circuit/ir2153` | 3 | 2 | 6 | 12 | 92% | Infineon 12 | CFL ballasts, induction heaters and simple SMPS. |
| 9 | L6561 / L6562 transition-mode PFC controller | NEW | `/product/integrated-circuit/l6562` | 3 | 2 | 6 | 11 | 64% | ST 11 | PFC stage in LED drivers and ballasts. |
| 10 | 74LS47 BCD to 7-segment decoder/driver | NEW | `/product/integrated-circuit/74ls47` | 3 | 2 | 6 | 10 | 30% | TI 10 | Open-collector display driver from Indian digital-lab syllabi. |
| 11 | ATmega32U4 | NEW | `/product/microcontroller/atmega32u4` | 3 | 2 | 6 | 10 | 0% | Microchip 8 · Atmel 2 | Native-USB AVR (Leonardo/Pro Micro). |
| 12 | BTS7960 / BTN7960 43 A half-bridge | NEW | `/product/integrated-circuit/bts7960` | 3 | 2 | 6 | 10 | 90% | Infineon 10 | High-current motor modules; obsolete, so replacement guidance matters. |
| 13 | FT232R USB-to-UART bridge | NEW | `/product/integrated-circuit/ft232r` | 3 | 2 | 6 | 8 | 50% | FTDI 8 | FTDI bridge; genuine vs clone driver issues. |
| 14 | MT8870 / CM8870 DTMF decoders | NEW | `/product/integrated-circuit/mt8870` | 3 | 2 | 6 | 8 | 50% | Microchip 8 | Phone-controlled robot projects. |
| 15 | TMC2208 / TMC2209 silent stepper drivers | NEW | `/product/integrated-circuit/tmc2209` | 3 | 2 | 6 | 8 | 0% | Trinamic 4 · Fairchild 2 · Maxim 2 | Silent 3D-printer drivers (Trinamic/ADI). |
| 16 | LM3886 68 W audio amplifier | NEW | `/product/integrated-circuit/lm3886` | 3 | 2 | 6 | 6 | 17% | TI 4 · National 2 | High-end DIY amplifier; genuine-vs-fake identification is a key buyer need. |
| 17 | TXS0108E 8-bit bidirectional translator | NEW | `/product/integrated-circuit/txs0108e` | 3 | 2 | 6 | 6 | 33% | TI 6 | Auto-direction translator for open-drain buses; confused with TXB0108. |
| 18 | PAM8403 3 W class-D amplifier | NEW | `/product/integrated-circuit/pam8403` | 3 | 2 | 6 | 5 | 60% | Diodes 5 | Filterless class-D on USB speaker modules. |
| 19 | STM8S003 | CONFLICT | `/product/microcontroller/stm8s003` (from STM8S003F3P6TR, STM8S003K3T6) | 3 | 2 | 6 | 5 | 0% | ST 5 | Mirai has two STM8S003 pages in different categories. |
| 20 | TDA7297 dual-bridge audio amplifier | NEW | `/product/integrated-circuit/tda7297` | 3 | 2 | 6 | 4 | 75% | ST 4 | Bridge amp in TVs and multimedia speakers; repair-market item. |
| 21 | W5500 / W5100 hardwired TCP/IP Ethernet | NEW | `/product/integrated-circuit/w5500` | 3 | 2 | 6 | 4 | 0% | WIZnet 3 · Pulse Electronics 1 | WIZnet Ethernet offload for MCUs. |
| 22 | MP1584 3 A buck converter | NEW | `/product/voltage-regulator/mp1584` | 3 | 2 | 6 | 3 | 33% | MPS 3 | Mini buck modules (MPS). |
| 23 | LM4040 precision shunt reference | NEW | `/product/integrated-circuit/lm4040` | 2 | 3 | 6 | 788 | 28% | TI 427 · Maxim 181 · National 76 · +5 | Precision reference for ADC front ends. |
| 24 | ATSAMD21 | NEW | `/product/microcontroller/atsamd21` | 2 | 3 | 6 | 169 | 1% | Microchip 160 · Atmel 9 | Arduino Zero/MKR Cortex-M0+. |
| 25 | TLC2272 / TLC2274 rail-to-rail CMOS op-amps | NEW | `/product/integrated-circuit/tlc2272` | 2 | 3 | 6 | 127 | 32% | TI 127 | Single-supply precision op-amp used in sensor conditioning. |

### Batch 9

| # | Family | Class | Page | D | O | Priority | Listings | Life | Makers | Why |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 6N135 / 6N136 transistor-output optocouplers | NEW | `/product/integrated-circuit/6n136` | 2 | 3 | 6 | 122 | 25% | onsemi 32 · Everlight 24 · Broadcom 17 · +7 | Feedback isolation in drives. |
| 2 | TOP252 – TOP262 (TOPSwitch-HX) | NEW | `/product/integrated-circuit/top252` | 2 | 3 | 6 | 96 | 51% | PI 96 | Current TOPSwitch generation; replacement path for older parts. |
| 3 | GD25Q SPI NOR flash | NEW | `/product/integrated-circuit/gd25q` | 2 | 3 | 6 | 92 | 42% | GigaDevice 92 | GigaDevice alternative to W25Q. |
| 4 | LMV331 / LMV393 / LMV339 low-voltage comparators | NEW | `/product/integrated-circuit/lmv331` | 2 | 3 | 6 | 88 | 22% | TI 60 · National 11 · onsemi 7 · +2 | Low-voltage comparators for 3.3 V systems; not equal to LM393 above 5.5 V. |
| 5 | ADuM1200 / ADuM1201 digital isolators | NEW | `/product/integrated-circuit/adum1201` | 2 | 3 | 6 | 85 | 59% | ADI 85 | Replace optos for SPI/UART isolation. |
| 6 | ATtiny13 / ATtiny13A | NEW | `/product/microcontroller/attiny13` | 2 | 3 | 6 | 74 | 22% | Microchip 56 · Atmel 18 | Lowest-cost 8-pin AVR. |
| 7 | ATtiny2313 / ATtiny4313 | NEW | `/product/microcontroller/attiny2313` | 2 | 3 | 6 | 43 | 26% | Microchip 33 · Atmel 10 | 20-pin AVR. |
| 8 | 74AHCT125 quad buffer (3.3 V→5 V) | NEW | `/product/integrated-circuit/74ahct125` | 2 | 3 | 6 | 38 | 24% | TI 23 · Nexperia 8 · NXP 5 · +1 | Standard fix for driving 5 V WS2812 data from 3.3 V MCUs. |
| 9 | SN65HVD3082 – 3088 RS-485 transceivers | NEW | `/product/integrated-circuit/sn65hvd3082` | 2 | 3 | 6 | 29 | 59% | TI 29 | TI RS-485 family with fail-safe receivers. |
| 10 | MAX17043 / MAX17048 fuel gauges | NEW | `/product/integrated-circuit/max17043` | 2 | 3 | 6 | 28 | 32% | Maxim 28 | Li-ion fuel gauge on battery modules. |
| 11 | AD7705 / AD7706 16-bit sigma-delta ADCs | NEW | `/product/integrated-circuit/ad7705` | 2 | 3 | 6 | 26 | 46% | ADI 26 | Slow precision sensor ADC. |
| 12 | L6384 / L6386 / L6388 half-bridge drivers | NEW | `/product/integrated-circuit/l6384` | 2 | 3 | 6 | 20 | 60% | ST 20 | ST half-bridge drivers in ballasts and motor drives. |
| 13 | 7407 / 74LS07 hex buffer, open-collector high-voltage | NEW | `/product/integrated-circuit/7407` | 2 | 3 | 6 | 19 | 37% | TI 18 · Renesas 1 | Non-inverting sibling used for level translation to higher voltages. |
| 14 | CA3130 CMOS-output op-amp | NEW | `/product/integrated-circuit/ca3130` | 2 | 3 | 6 | 17 | 35% | Renesas 12 · Harris 3 · Rochester 2 | CMOS-output op-amp in timers and comparators; frequently confused with CA3140. |
| 15 | CS5460A / CS5463 power-measurement ICs | EXISTS | `/product/integrated-circuit/cs5460a` (from CS5460A) | 2 | 3 | 6 | 14 | 64% | Cirrus Logic 14 | Mirai has CS5460A; lifecycle and CS5463/CS5490 migration matter. |
| 16 | 4033 — decade counter with 7-segment driver and blanking | NEW | `/product/integrated-circuit/cd4033b` | 2 | 3 | 6 | 11 | 64% | TI 8 · Harris 2 · RCA 1 | Multi-digit counters with ripple blanking. |
| 17 | LM567 tone decoder | NEW | `/product/integrated-circuit/lm567` | 2 | 3 | 6 | 11 | 36% | TI 7 · National 3 · Rochester 1 | Tone decoder in IR/sound-activated projects. |
| 18 | DS12C887 / DS12887 RTC modules | EXISTS | `/product/integrated-circuit/ds12c887` (from DS12C887) | 2 | 3 | 6 | 8 | 50% | Maxim 8 | Mirai has DS12C887; built-in battery life and obsolescence matter. |
| 19 | ADS1230 20-bit bridge ADC | EXISTS | `/product/integrated-circuit/ads1230` (from ADS1230IPW) | 2 | 3 | 6 | 3 | 33% | TI 3 | Mirai has ADS1230IPW. |
| 20 | M57962L hybrid IGBT gate driver | EXISTS | `/product/integrated-circuit/m57962l` (from M57962L) | 2 | 3 | 6 | 2 | 50% | Powerex 2 | Mirai has M57962L; welding-machine IGBT driver with desaturation protection. |
| 21 | STM32F103C8 / STM32F103CB | NEW | `/product/microcontroller/stm32f103c8` | 5 | 1 | 5 | 10 | 0% | ST 10 | Blue Pill MCU; C8 vs CB flash and the CKS32/GD32 clone problem. |
| 22 | L298 dual full-bridge driver | NEW | `/product/integrated-circuit/l298` | 5 | 1 | 5 | 4 | 0% | ST 4 | L298N modules everywhere; needs external diodes and drops ~2-3 V. |
| 23 | P89V51RD2 8051 with ISP | NEW | `/product/microcontroller/p89v51rd2` | 3 | 2 | 4.8 | 9 | 100% | NXP 9 | NXP 8051 used on Indian college lab boards; obsolete. |
| 24 | TDA2050 audio amplifier | NEW | `/product/integrated-circuit/tda2050` | 3 | 2 | 4.8 | 2 | 100% | ST 2 | 32 W Pentawatt amp swapped for TDA2030 although supply limits differ. |
| 25 | 71M6541 – 71M6545 metering SoCs | NEW | `/product/integrated-circuit/71m6541` | 2 | 3 | 4.8 | 38 | 100% | Maxim 38 | Metering SoC family used in single-phase meters. |

### Batch 10

| # | Family | Class | Page | D | O | Priority | Listings | Life | Makers | Why |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | ICL8038 waveform generator | EXISTS | `/product/integrated-circuit/icl8038` (from ICL8038CCPD) | 2 | 3 | 4.8 | 1 | 100% | Renesas 1 | Mirai has ICL8038CCPD; long obsolete, so buyers need substitutes and fake warnings. |
| 2 | MCP2515 SPI CAN controller | NEW | `/product/integrated-circuit/mcp2515` | 4 | 1 | 4 | 19 | 0% | Microchip 19 | Arduino CAN modules; 8 MHz crystal and baud-config pitfalls. |
| 3 | ESP8266EX and ESP-WROOM-02 | NEW | `/product/microcontroller/esp8266` | 4 | 1 | 4 | 12 | 17% | Espressif 12 | Wi-Fi SoC behind ESP-01/ESP-12 boards. |
| 4 | TPA3116D2 class-D amplifier | NEW | `/product/integrated-circuit/tpa3116` | 4 | 1 | 4 | 2 | 0% | TI 2 | Inside most Bluetooth amplifier boards sold in India; thermal pad and supply decoupling are the usual failures. |
| 5 | A4988 microstepping stepper driver | NEW | `/product/integrated-circuit/a4988` | 4 | 1 | 4 | 1 | 0% | Allegro 1 | 3D printers and CNC; current-limit setting is the top question. |
| 6 | Si5351 clock generator | NEW | `/product/integrated-circuit/si5351` | 2 | 2 | 4 | 824 | 2% | Skyworks Solutions 824 | VFO and clock source in Indian ham-radio builds. |
| 7 | TC4426 / TC4427 / TC4428 dual 1.5 A drivers | NEW | `/product/integrated-circuit/tc4427` | 2 | 2 | 4 | 118 | 4% | Microchip 118 | Dual low-side driver; inverting vs non-inverting suffixes. |
| 8 | MCP1700 low-quiescent LDO | NEW | `/product/voltage-regulator/mcp1700` | 2 | 2 | 4 | 66 | 0% | Microchip 66 | 1.6 µA quiescent LDO for battery IoT nodes. |
| 9 | PIC16F628A / PIC16F648A | NEW | `/product/microcontroller/pic16f628a` | 2 | 2 | 4 | 58 | 9% | Microchip 58 | 18-pin PIC in legacy projects. |
| 10 | STM32F401 | NEW | `/product/microcontroller/stm32f401` | 2 | 2 | 4 | 49 | 0% | ST 49 | Black Pill v1.x MCU. |
| 11 | MCP41010 / MCP41050 / MCP41100 digital potentiometers | NEW | `/product/integrated-circuit/mcp41010` | 2 | 2 | 4 | 48 | 0% | Microchip 48 | SPI digital pots. |
| 12 | MCP7940N / MCP7940M real-time clocks | NEW | `/product/integrated-circuit/mcp7940n` | 2 | 2 | 4 | 43 | 0% | Microchip 43 | Low-cost I2C RTC with SRAM. |
| 13 | TC4420 / TC4429 6 A MOSFET drivers | NEW | `/product/integrated-circuit/tc4420` | 2 | 2 | 4 | 34 | 0% | Microchip 34 | High-current low-side driver. |
| 14 | LTC6804 / LTC6811 / LTC6813 multi-cell monitors | NEW | `/product/integrated-circuit/ltc6811` | 2 | 2 | 4 | 33 | 0% | ADI 33 | Cell monitors in EV battery packs. |
| 15 | STM8S103 | NEW | `/product/microcontroller/stm8s103` | 2 | 2 | 4 | 24 | 8% | ST 24 | Cheap STM8 dev boards; feature differences vs STM8S003. |
| 16 | AP2112 600 mA LDO | NEW | `/product/voltage-regulator/ap2112` | 2 | 2 | 4 | 20 | 20% | Diodes 20 | Low-dropout regulator on SparkFun-style boards. |
| 17 | MCP3905 / MCP3906 / MCP3909 energy-meter ICs | NEW | `/product/integrated-circuit/mcp3905` | 2 | 2 | 4 | 20 | 20% | Microchip 20 | Pulse-output energy meter ICs. |
| 18 | TLP350 gate-driver optocoupler | NEW | `/product/integrated-circuit/tlp350` | 2 | 2 | 4 | 17 | 82% | Toshiba 17 | Higher-current gate-drive opto. |
| 19 | ISD1820 / ISD1760 voice record/playback | NEW | `/product/integrated-circuit/isd1820` | 2 | 2 | 4 | 16 | 62% | Nuvoton 16 | Voice modules (Nuvoton). |
| 20 | TLC5940 16-channel PWM LED driver | NEW | `/product/integrated-circuit/tlc5940` | 2 | 2 | 4 | 15 | 40% | TI 15 | LED matrices and cubes. |
| 21 | AD633 analog multiplier | EXISTS | `/product/integrated-circuit/ad633` (from AD633JN) | 2 | 2 | 4 | 14 | 29% | ADI 14 | Mirai has AD633JN. |
| 22 | TPIC6B595 / TPIC6C595 power shift registers | NEW | `/product/integrated-circuit/tpic6b595` | 2 | 2 | 4 | 14 | 50% | TI 14 | Relays and large 7-segment digits. |
| 23 | DAC0800 / DAC0808 8-bit DACs | NEW | `/product/integrated-circuit/dac0808` | 2 | 2 | 4 | 13 | 46% | TI 13 | Lab-kit DAC. |
| 24 | L6599 LLC resonant controller | NEW | `/product/integrated-circuit/l6599` | 2 | 2 | 4 | 11 | 36% | ST 11 | LLC half-bridge in TV SMPS and LED drivers. |
| 25 | TPS5430 / TPS5431 3 A buck | NEW | `/product/voltage-regulator/tps5430` | 2 | 2 | 4 | 11 | 46% | TI 11 | Integrated buck for 5.5-36 V industrial inputs. |

### Batch 11

| # | Family | Class | Page | D | O | Priority | Listings | Life | Makers | Why |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | TBD62083 / TBD62003 DMOS transistor arrays | EXISTS | `/product/integrated-circuit/tbd62083` (from TBD62083APG) | 2 | 2 | 4 | 9 | 0% | Toshiba 9 | Mirai has TBD62083APG; lower-drop DMOS replacements for ULN2803/ULN2003. |
| 2 | VNH2SP30 / VNH5019 automotive full bridges | NEW | `/product/integrated-circuit/vnh2sp30` | 2 | 2 | 4 | 9 | 44% | ST 9 | Motor shields; VNH2SP30 obsolete → VNH5019/VNH7070. |
| 3 | ADE7753 / ADE7763 single-phase metering ICs | NEW | `/product/integrated-circuit/ade7753` | 2 | 2 | 4 | 8 | 50% | ADI 8 | Single-phase energy measurement. |
| 4 | ADS1232 / ADS1234 24-bit bridge ADCs | NEW | `/product/integrated-circuit/ads1232` | 2 | 2 | 4 | 7 | 43% | TI 7 | Weighing ADC one step above ADS1230. |
| 5 | ADS1255 / ADS1256 24-bit ADCs | NEW | `/product/integrated-circuit/ads1256` | 2 | 2 | 4 | 7 | 43% | TI 7 | 24-bit multi-channel ADC modules. |
| 6 | AD9850 / AD9851 DDS synthesizers | NEW | `/product/integrated-circuit/ad9850` | 2 | 2 | 4 | 6 | 33% | ADI 6 | Signal generators and ham radio. |
| 7 | IRS2092 class-D audio driver | NEW | `/product/integrated-circuit/irs2092` | 2 | 2 | 4 | 5 | 80% | Infineon 5 | Class-D controller for high-power amplifiers. |
| 8 | MAX4466 microphone preamp | NEW | `/product/integrated-circuit/max4466` | 2 | 2 | 4 | 4 | 50% | Maxim 4 | Electret mic preamp on hobby audio modules. |
| 9 | TDA2822 low-voltage dual amplifier | NEW | `/product/integrated-circuit/tda2822` | 2 | 2 | 4 | 4 | 50% | ST 4 | Portable speaker and toy amplifier. |
| 10 | TDA7439 audio processor | NEW | `/product/integrated-circuit/tda7439` | 2 | 2 | 4 | 4 | 75% | ST 4 | I2C tone/volume processor in home-theatre boards. |
| 11 | ATM90E26 / ATM90E32 metering AFEs | NEW | `/product/integrated-circuit/atm90e26` | 2 | 2 | 4 | 3 | 0% | Microchip 2 · Atmel 1 | Smart-meter front ends (Microchip). |
| 12 | LA4440 dual/bridge audio amplifier | NEW | `/product/integrated-circuit/la4440` | 2 | 2 | 4 | 3 | 33% | onsemi 3 | Sanyo amp still serviced in older Indian car stereos and amplifiers; long obsolete. |
| 13 | MP2307 3 A synchronous buck | NEW | `/product/voltage-regulator/mp2307` | 2 | 2 | 4 | 3 | 33% | MPS 3 | Synchronous buck modules (MPS). |
| 14 | PCF8591 8-bit I2C ADC/DAC | NEW | `/product/integrated-circuit/pcf8591` | 2 | 2 | 4 | 3 | 67% | NXP 3 | Hobby ADC/DAC module chip. |
| 15 | TDA7293 audio amplifier (parallel-capable) | NEW | `/product/integrated-circuit/tda7293` | 2 | 2 | 4 | 2 | 50% | ST 2 | Sibling of TDA7294 that can be paralleled; differences often unclear. |
| 16 | PCF85163 I2C real-time clock | EXISTS | `/product/integrated-circuit/pcf85163` (from PCF85163T) | 2 | 2 | 4 | 1 | 0% | NXP 1 | Mirai has PCF85163T, described as having an integrated crystal; that claim needs verification. |
| 17 | STR-W6753 / STR-W67xx quasi-resonant switchers | NEW | `/product/integrated-circuit/strw6753` | 2 | 2 | 3.2 | 12 | 100% | Sanken 12 | LCD-TV SMPS switcher with steady repair demand (Sanken). |
| 18 | TDA2003 car-radio amplifier | NEW | `/product/integrated-circuit/tda2003` | 2 | 2 | 3.2 | 4 | 100% | ST 4 | 10 W amp still serviced in repair shops. |
| 19 | XR2206 function generator | NEW | `/product/integrated-circuit/xr2206` | 2 | 2 | 3.2 | 3 | 100% | MaxLinear 3 | Function-generator kit IC with obsolete status and few direct replacements. |
| 20 | TDA7377 quad car-audio amplifier | NEW | `/product/integrated-circuit/tda7377` | 2 | 2 | 3.2 | 2 | 100% | ST 2 | Car head-unit amplifier frequently replaced in service. |
| 21 | AL8805 buck LED driver | NEW | `/product/integrated-circuit/al8805` | 2 | 2 | 3.2 | 1 | 100% | Diodes 1 | 30 V 1 A buck LED driver (Diodes Inc). |
| 22 | MCP3004 / MCP3008 10-bit SPI ADCs | NEW | `/product/integrated-circuit/mcp3008` | 3 | 1 | 3 | 19 | 0% | Microchip 19 | Raspberry Pi analog inputs. |
| 23 | MSP430G2553 / MSP430G2452 | NEW | `/product/microcontroller/msp430g2553` | 3 | 1 | 3 | 18 | 0% | TI 18 | LaunchPad MCU in Indian college courses. |
| 24 | INA219 current/power monitor | NEW | `/product/integrated-circuit/ina219` | 3 | 1 | 3 | 13 | 15% | TI 13 | I2C current/power monitor on hobby modules. |
| 25 | MAX31855 thermocouple-to-digital converter | NEW | `/product/integrated-circuit/max31855` | 3 | 1 | 3 | 12 | 0% | Maxim 12 | Successor to MAX6675 with fault detection. |

### Batch 12

| # | Family | Class | Page | D | O | Priority | Listings | Life | Makers | Why |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | HT7333 / HT7533 low-quiescent LDOs | NEW | `/product/voltage-regulator/ht7333` | 3 | 1 | 3 | 9 | 0% | UMW 9 | Holtek LDOs in Indian battery gadgets. |
| 2 | ESP32-S3 chips and modules | NEW | `/product/microcontroller/esp32-s3` | 3 | 1 | 3 | 8 | 12% | Espressif 8 | AI-capable successor; module suffix decoding. |
| 3 | PIC18F2550 / PIC18F4550 | NEW | `/product/microcontroller/pic18f4550` | 3 | 1 | 3 | 8 | 0% | Microchip 8 | USB PIC18 on Indian training boards. |
| 4 | PCF8563 I2C real-time clock | NEW | `/product/integrated-circuit/pcf8563` | 3 | 1 | 3 | 7 | 29% | NXP 7 | Low-power RTC with clock output. |
| 5 | PCA9685 16-channel PWM driver | NEW | `/product/integrated-circuit/pca9685` | 3 | 1 | 3 | 4 | 0% | NXP 4 | Servo and LED PWM driver. |
| 6 | TDA7388 4-channel car-radio amplifier | NEW | `/product/integrated-circuit/tda7388` | 3 | 1 | 3 | 3 | 0% | ST 3 | Head-unit bridge amp; common repair part. |
| 7 | DRV8825 stepper driver | NEW | `/product/integrated-circuit/drv8825` | 3 | 1 | 3 | 2 | 0% | TI 2 | Higher-current alternative to A4988. |
| 8 | MAX31865 RTD-to-digital converter | NEW | `/product/integrated-circuit/max31865` | 3 | 1 | 3 | 2 | 0% | Maxim 2 | PT100/PT1000 for Indian process instrumentation. |
| 9 | RP2040 | NEW | `/product/microcontroller/rp2040` | 3 | 1 | 3 | 2 | 0% | RPi 2 | Raspberry Pi Pico MCU; external flash selection matters. |
| 10 | TB6612FNG dual H-bridge | NEW | `/product/integrated-circuit/tb6612fng` | 3 | 1 | 3 | 1 | 0% | Toshiba 1 | Efficient MOSFET replacement for L298 in small robots. |
| 11 | MCP4921 / MCP4922 12-bit SPI DACs | NEW | `/product/integrated-circuit/mcp4921` | 2 | 1 | 2 | 19 | 0% | Microchip 19 | SPI DAC for waveform output. |
| 12 | MCP3204 / MCP3208 12-bit SPI ADCs | NEW | `/product/integrated-circuit/mcp3208` | 2 | 1 | 2 | 17 | 0% | Microchip 17 | 12-bit upgrade of MCP3008. |
| 13 | HCPL-7840 isolation amplifier | NEW | `/product/integrated-circuit/hcpl7840` | 2 | 1 | 2 | 15 | 13% | Broadcom 15 | Isolated current sensing in drives. |
| 14 | LAN8720 / LAN8742 Ethernet PHYs | NEW | `/product/integrated-circuit/lan8720` | 2 | 1 | 2 | 14 | 14% | Microchip 14 | RMII PHY for ESP32/STM32 Ethernet. |
| 15 | LTC3780 buck-boost controller | NEW | `/product/voltage-regulator/ltc3780` | 2 | 1 | 2 | 13 | 23% | ADI 13 | Buck-boost controller on high-power DIY modules. |
| 16 | STM32F030 Cortex-M0 | NEW | `/product/microcontroller/stm32f030` | 2 | 1 | 2 | 13 | 0% | ST 13 | Lowest-cost STM32 line. |
| 17 | DRV8833 dual H-bridge | NEW | `/product/integrated-circuit/drv8833` | 2 | 1 | 2 | 12 | 0% | TI 12 | Low-voltage battery robots. |
| 18 | HV9910 / HV9961 high-voltage LED drivers | NEW | `/product/integrated-circuit/hv9910` | 2 | 1 | 2 | 12 | 0% | Microchip 12 | Universal offline/high-voltage buck LED controller (Microchip). |
| 19 | LM1875 20 W audio amplifier | NEW | `/product/integrated-circuit/lm1875` | 2 | 1 | 2 | 10 | 0% | TI 10 | DIY favourite whose lifecycle status matters to buyers. |
| 20 | TXB0108 8-bit bidirectional translator | NEW | `/product/integrated-circuit/txb0108` | 2 | 1 | 2 | 9 | 22% | TI 9 | Push-pull auto-direction translator that fails on I2C; the TXS/TXB choice is a common error. |
| 21 | DRV8301 / DRV8302 BLDC pre-drivers | NEW | `/product/integrated-circuit/drv8301` | 2 | 1 | 2 | 8 | 25% | TI 8 | Three-phase pre-driver in e-bike/e-scooter controllers. |
| 22 | MAX98357 I2S class-D amplifier | NEW | `/product/integrated-circuit/max98357` | 2 | 1 | 2 | 8 | 25% | Maxim 8 | I2S amplifier used with ESP32 and Raspberry Pi audio. |
| 23 | TPS54331 3 A buck | NEW | `/product/voltage-regulator/tps54331` | 2 | 1 | 2 | 8 | 25% | TI 8 | 3.5-28 V integrated buck. |
| 24 | AD9833 low-power DDS | NEW | `/product/integrated-circuit/ad9833` | 2 | 1 | 2 | 7 | 29% | ADI 7 | Function generator modules. |
| 25 | LTC4054 Li-ion charger | NEW | `/product/integrated-circuit/ltc4054` | 2 | 1 | 2 | 6 | 0% | ADI 6 | The ThinSOT charger TP4056 copies. |

### Batch 13

| # | Family | Class | Page | D | O | Priority | Listings | Life | Makers | Why |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | N76E003 8051 | NEW | `/product/microcontroller/n76e003` | 2 | 1 | 2 | 4 | 0% | Nuvoton 4 | Nuvoton 8051 in low-cost appliances. |
| 2 | UM66 melody generator | NEW | `/product/integrated-circuit/um66` | 2 | 1 | 2 | 4 | 0% | Microchip 4 | TO-92 melody IC in doorbells and toys. |
| 3 | AD8232 single-lead ECG front end | NEW | `/product/integrated-circuit/ad8232` | 2 | 1 | 2 | 3 | 0% | ADI 3 | Heart-rate front end used in Indian biomedical student projects; module-level questions dominate. |
| 4 | INA226 current/power monitor | NEW | `/product/integrated-circuit/ina226` | 2 | 1 | 2 | 3 | 0% | TI 3 | 36 V higher-accuracy current/power monitor. |
| 5 | MCP4725 12-bit I2C DAC | NEW | `/product/integrated-circuit/mcp4725` | 2 | 1 | 2 | 3 | 0% | Microchip 3 | DAC with EEPROM on modules. |
| 6 | STPM32 / STPM33 / STPM34 metering ICs | NEW | `/product/integrated-circuit/stpm32` | 2 | 1 | 2 | 3 | 0% | ST 3 | ST metering front ends. |
| 7 | TDA7265 stereo audio amplifier | NEW | `/product/integrated-circuit/tda7265` | 2 | 1 | 2 | 3 | 0% | ST 3 | 25 W stereo amp in hi-fi kits. |
| 8 | ADE7758 three-phase metering IC | NEW | `/product/integrated-circuit/ade7758` | 2 | 1 | 2 | 2 | 0% | ADI 2 | Three-phase energy measurement. |
| 9 | ADE7953 single-phase metering IC | NEW | `/product/integrated-circuit/ade7953` | 2 | 1 | 2 | 2 | 0% | ADI 2 | Neutral-current measurement for anti-tamper meters. |
| 10 | BQ24650 MPPT solar charge controller | NEW | `/product/integrated-circuit/bq24650` | 2 | 1 | 2 | 2 | 0% | TI 2 | Solar MPPT charging for Li-ion/lead-acid. |

## 6. Candidates not found on ZS-IC (coverage gap, excluded)

Each was searched with the prefixes shown. Most are Chinese-market parts that DigiKey does not carry. You chose ZS-IC parts only, so these get no pages, and Mirai's existing pages among them are left as they are.

| Family | D | Prefixes searched | Mirai page | Why it was a candidate |
|---|---|---|---|---|
| CH340 USB-to-UART bridge | 5 | CH340 | CH340G | Mirai has CH340G; G/C/E/N/K variants differ in crystal needs (WCH). |
| TP4056 1 A Li-ion charger | 5 | TP4056 | – | On every 18650 charging module in India (NanJing Top Power). |
| DW01 1-cell Li-ion protection | 4 | DW01 | – | Protection IC paired with FS8205A on cell modules (Fortune). |
| HT12E / HT12D encoder/decoder | 4 | HT12 | – | RF remote projects in Indian colleges (Holtek). |
| HX711 24-bit load-cell ADC | 4 | HX711 | – | Weighing-scale modules (Avia). |
| STC89C52 / STC89C51 | 4 | STC89C5 | – | STC 8051 clone dominant in Indian kits. |
| XL4015 5 A buck converter | 4 | XL4015 | – | Popular 5 A buck module IC (XLSEMI). |
| BP2833 non-isolated buck LED driver | 3 | BP2833 | – | Bulb driver in Indian LED lamps (Bright Power). |
| EG8010 SPWM controller | 3 | EG8010 | – | Pure-sine inverter controller on Indian inverter boards (EGmicro). |
| IP5306 power-bank SoC | 3 | IP5306 | – | Power-bank controller (Injoinic). |
| MT3608 2 A boost converter | 3 | MT3608 | – | Popular boost module IC (Aerosemi). |
| PL2303 USB-to-serial bridge | 3 | PL2303 | – | Old cables; driver blocks for fake chips (Prolific). |
| PT2262 / PT2272 encoder/decoder | 3 | PT2262, PT2272 | – | 433 MHz remote encoders (Princeton). |
| PT4115 buck LED driver | 3 | PT4115 | – | Torch and spotlight driver (PowTech). |
| SM2082 linear constant-current LED driver | 3 | SM2082 | – | Linear driver in most Indian LED tube lights (Sunmoon). |
| TM1637 / TM1638 / TM1640 LED drivers | 3 | TM163, TM1640 | – | Cheap display modules (Titan Micro). |
| WS2811 / WS2812 addressable LED driver ICs | 3 | WS281 | – | Pixel strips; timing and 5 V data-level issues dominate questions. |
| XL6009 boost converter | 3 | XL6009 | – | Popular boost module IC (XLSEMI). |
| AMC7135 350 mA LED regulator | 2 | AMC7135 | – | Flashlight current regulator (ADDtek). |
| CH32V003 RISC-V MCU | 2 | CH32V003 | – | Ultra-low-cost RISC-V (WCH). |
| CN3791 MPPT solar Li-ion charger | 2 | CN3791 | – | Solar charger IC (Consonance). |
| EXB840 / EXB841 hybrid IGBT driver | 2 | EXB84 | – | Fuji hybrid in welding inverters; obsolete, cross-reference to M57962L. |
| GD32F103 | 2 | GD32F103 | – | GigaDevice STM32F103 alternative; timing and flash differences. |
| HT16K33 LED matrix driver | 2 | HT16K33 | – | LED matrix/keyscan driver (Holtek). |
| PT2399 echo/delay processor | 2 | PT2399 | – | Echo IC in karaoke boards (Princeton Technology). |
| MG82F6D17 | 1 | MG82F6D17 | MG82F6D17AE20 | Mirai has MG82F6D17AE20 (Megawin). |
| NSIP83086 (verify identity of Mirai page) | 1 | NSIP8308 | NSIP83086CD | Mirai has NSIP83086CD labelled an onsemi LED driver; part identity needs verification. |

## 7. Existing Mirai pages matched to families

| Mirai page | Category now | Family | Class | Notes |
|---|---|---|---|---|
| `4N33M` (/product/integrated-circuit/4n33m) | integrated-circuit | 4N32 / 4N33 Darlington optocouplers | EXISTS |  |
| `SN74LS06N` (/product/integrated-circuit/sn74ls06n) | integrated-circuit | 7406 / 74LS06 hex inverter, open-collector high-voltage | EXISTS |  |
| `SN74HCT00N` (/product/integrated-circuit/sn74hct00n) | integrated-circuit | 74xx00 — quad NAND | EXISTS |  |
| `74HC245D` (/product/integrated-circuit/74hc245d) | integrated-circuit | 74xx245 — octal bus transceiver | EXISTS |  |
| `SN74HC541DWR` (/product/integrated-circuit/sn74hc541dwr) | integrated-circuit | 74xx541 — octal buffer (flow-through) | EXISTS |  |
| `L7824CV` (/product/mosfet-transistor/l7824cv) | voltage-regulator | 78xx fixed positive regulators (7805, 7812, 7824 …) | CONFLICT | Category is right, but the URL is under /product/mosfet-transistor/ rather than /product/voltage-regulator/. Brand field "HLF / STMicro" names a non-original or unspecified maker; with original stock it should name the original maker. D4 hub decision: Mirai has only L7824CV (one voltage of a nine-voltage family). Proposed: one 78xx page covering every voltage, with /product/mosfet-transistor/l7824cv 301-redirected to it. |
| `AD633JN` (/product/integrated-circuit/ad633jn) | integrated-circuit | AD633 analog multiplier | EXISTS |  |
| `ADS1230IPW` (/product/integrated-circuit/ads1230ipw) | integrated-circuit | ADS1230 20-bit bridge ADC | EXISTS |  |
| `AT24C16` (/product/integrated-circuit/at24c16) | integrated-circuit | 24C01 – 24C16 I2C EEPROMs (1–16 Kbit) | EXISTS | No exact match for "AT24C16" among the 1,541 orderable codes on ZS-IC (page brand: HLF / Atmel). Brand field "HLF / Atmel" names a non-original or unspecified maker; with original stock it should name the original maker. |
| `AT28C16B` (/product/integrated-circuit/at28c16b) | integrated-circuit | AT28C16 / AT28C64 / AT28C256 parallel EEPROMs | EXISTS | No exact match for "AT28C16B" among the 369 orderable codes on ZS-IC (page brand: Atmel / Microchip). D6 check: page lists AT28C16B in DIP-28; a 2K×8 parallel EEPROM is normally a 24-pin part. Confirm the ordering code and package from Microchip (Atmel) documentation. |
| `AT89S52` (/product/microcontroller/at89s52) | microcontroller | AT89S51 / AT89S52 (and obsolete AT89C51/52) | CONFLICT | No exact match for "AT89S52" among the 50 orderable codes on ZS-IC (page brand: Microchip / Atmel). D5 duplicate pages: AT89S52, AT89S5224PU — merge into one page at /product/microcontroller/at89s52 and 301 the rest. |
| `AT89S5224PU` (/product/microcontroller/at89s5224pu) | microcontroller | AT89S51 / AT89S52 (and obsolete AT89C51/52) | CONFLICT | No exact match for "AT89S5224PU" among the 50 orderable codes on ZS-IC (page brand: Microchip / Atmel). (family notes in the row above) |
| `ATMEGA16A-PU` (/product/integrated-circuit/atmega16apu) | integrated-circuit | ATmega16 / ATmega16A | EXISTS | Filed under "integrated-circuit"; belongs in "microcontroller". |
| `ATMEGA32A-AU` (/product/microcontroller/atmega32aau) | microcontroller | ATmega32 / ATmega32A | EXISTS |  |
| `CD4001BE` (/product/transistor/cd4001be) | transistor | 4001 — quad 2-input NOR | EXISTS | Filed under "transistor"; belongs in "integrated-circuit". Brand field "HLF / TI" names a non-original or unspecified maker; with original stock it should name the original maker. |
| `CD4011BE` (/product/integrated-circuit/cd4011be) | integrated-circuit | 4011 — quad 2-input NAND | EXISTS |  |
| `CD4046BE` (/product/integrated-circuit/cd4046be) | integrated-circuit | 4046 — phase-locked loop | EXISTS |  |
| `CD4047BE` (/product/integrated-circuit/cd4047be) | integrated-circuit | 4047 — astable/monostable multivibrator | EXISTS |  |
| `HEF4049BT` (/product/integrated-circuit/hef4049bt) | integrated-circuit | 4049 — hex inverting buffer | EXISTS |  |
| `CD4051BE` (/product/mosfet-transistor/cd4051be) | mosfet-transistor | 4051 — 8-channel analog multiplexer | EXISTS | Filed under "mosfet-transistor"; belongs in "integrated-circuit". |
| `CD4060BL` (/product/integrated-circuit/cd4060bl) | integrated-circuit | 4060 — 14-stage counter with oscillator | EXISTS | No exact match for "CD4060BL" among the 45 orderable codes on ZS-IC (page brand: HLF / TI). Brand field "HLF / TI" names a non-original or unspecified maker; with original stock it should name the original maker. "CD4060BL" (brand HLF / TI) is not a TI ordering code. You said all stock is original, so the CD4060B page lists the original makers' codes and this URL redirects to it (D1). |
| `HCF4075BEY` (/product/integrated-circuit/hcf4075bey) | integrated-circuit | 4075 — triple 3-input OR | EXISTS |  |
| `HEF4081BP` (/product/transistor/hef4081bp) | transistor | 4081 — quad AND | EXISTS | No exact match for "HEF4081BP" among the 53 orderable codes on ZS-IC (page brand: NXP Semiconductors). Filed under "transistor"; belongs in "integrated-circuit". |
| `HCF4097BE` (/product/integrated-circuit/hcf4097be) | integrated-circuit | 4097 — differential 8-channel multiplexer | EXISTS | No exact match for "HCF4097BE" among the 15 orderable codes on ZS-IC (page brand: STMicroelectronics). |
| `CD74HC4514E` (/product/integrated-circuit/cd74hc4514e) | integrated-circuit | 4514 / 74HC4514 4-to-16 decoder | EXISTS | Existing page is the 74HC version (CD74HC4514E); the family page covers both the 4000-series and HC versions. |
| `CH340G` (/product/integrated-circuit/ch340g) | integrated-circuit | CH340 USB-to-UART bridge | NOT-ON-ZSIC | Not on ZS-IC, so out of scope; the page is left as it is. |
| `CS5460A` (/product/integrated-circuit/cs5460a) | integrated-circuit | CS5460A / CS5463 power-measurement ICs | EXISTS | No exact match for "CS5460A" among the 14 orderable codes on ZS-IC (page brand: Cirrus Logic). |
| `DS12C887` (/product/integrated-circuit/ds12c887) | integrated-circuit | DS12C887 / DS12887 RTC modules | EXISTS |  |
| `DS1307` (/product/integrated-circuit/ds1307) | integrated-circuit | DS1307 I2C real-time clock | CONFLICT | IN1307DT (brand IK Semi / HLF) is a DS1307-compatible part from another maker: cover it as an equivalent on the DS1307 page. D5 duplicate pages: DS1307, IN1307DT — merge into one page at /product/integrated-circuit/ds1307 and 301 the rest. |
| `IN1307DT` (/product/integrated-circuit/in1307dt) | integrated-circuit | DS1307 I2C real-time clock | CONFLICT | No exact match for "IN1307DT" among the 15 orderable codes on ZS-IC (page brand: IK SEMI / HLF). Brand field "IK SEMI / HLF" names a non-original or unspecified maker; with original stock it should name the original maker. (family notes in the row above) |
| `FL7733AMX` (/product/integrated-circuit/fl7733amx) | integrated-circuit | FL7733 primary-side PFC LED driver | EXISTS |  |
| `ICL8038CCPD` (/product/integrated-circuit/icl8038ccpd) | integrated-circuit | ICL8038 waveform generator | EXISTS | Brand field "Intersil / HLF" names a non-original or unspecified maker; with original stock it should name the original maker. Lifecycle: the only ICL8038 listing on ZS-IC is not active. You confirmed it is in stock; the page should still state the lifecycle status and name current alternatives. |
| `LF357N` (/product/integrated-circuit/lf357n) | integrated-circuit | LF356 / LF357 JFET op-amps | EXISTS | No exact match for "LF357N" among the 13 orderable codes on ZS-IC (page brand: National Semiconductor / TI). |
| `LM2576ADJ` (/product/transistor/lm2576adj) | voltage-regulator | LM2576 3 A step-down regulator | EXISTS | No exact match for "LM2576ADJ" among the 166 orderable codes on ZS-IC (page brand: HTC / TI). Category is right, but the URL is under /product/transistor/ rather than /product/voltage-regulator/. Brand field "HTC / TI" names a non-original or unspecified maker; with original stock it should name the original maker. |
| `LM2596R5` (/product/transistor/lm2596r5) | voltage-regulator | LM2596 3 A step-down regulator | CONFLICT | No exact match for "LM2596R5" among the 60 orderable codes on ZS-IC (page brand: HTC Korea / STMicro). Category is right, but the URL is under /product/transistor/ rather than /product/voltage-regulator/. Brand field "HTC Korea / STMicro" names a non-original or unspecified maker; with original stock it should name the original maker. D5 duplicate pages: LM2596R5, LM2596R5v2 — merge into one page at /product/voltage-regulator/lm2596 and 301 the rest. |
| `LM2596R5v2` (/product/transistor/lm2596r5v2) | voltage-regulator | LM2596 3 A step-down regulator | CONFLICT | No exact match for "LM2596R5v2" among the 60 orderable codes on ZS-IC (page brand: TI / Various). Category is right, but the URL is under /product/transistor/ rather than /product/voltage-regulator/. Brand field "TI / Various" names a non-original or unspecified maker; with original stock it should name the original maker. (family notes in the row above) |
| `LM2902DT` (/product/integrated-circuit/lm2902dt) | integrated-circuit | LM324 / LM2902 quad op-amp | EXISTS | Existing page is LM2902DT (the wide-temperature version); it becomes the LM324 / LM2902 page (see D1). |
| `LM339L-D14-T` (/product/integrated-circuit/lm339ld14t) | integrated-circuit | LM339 / LM2901 quad comparator | EXISTS | No exact match for "LM339L-D14-T" among the 218 orderable codes on ZS-IC (page brand: Texas Instruments / ON Semi). LM339L-D14-T has the format of a UTC ordering code, although the page brand says "Texas Instruments / ON Semi". You said all stock is original, so the LM339 page lists the original makers' codes and this URL redirects to it (D1). |
| `LM358L-D08-T` (/product/integrated-circuit/lm358ld08t) | integrated-circuit | LM358 / LM2904 dual op-amp | EXISTS | No exact match for "LM358L-D08-T" among the 328 orderable codes on ZS-IC (page brand: Texas Instruments / STMicro). LM358L-D08-T has the format of a UTC (Unisonic) ordering code, not a TI or ST one, although the page brand says "Texas Instruments / STMicro". You said all stock is original, so the LM358 page lists the original makers' codes and this URL redirects to it (D1). |
| `LNK364PN` (/product/integrated-circuit/lnk364pn) | integrated-circuit | LNK362 / LNK363 / LNK364 (LinkSwitch-XT) | EXISTS |  |
| `M57962L` (/product/integrated-circuit/m57962l) | integrated-circuit | M57962L hybrid IGBT gate driver | EXISTS | No exact match for "M57962L" among the 2 orderable codes on ZS-IC (page brand: Mitsubishi Electric). |
| `MG82F6D17AE20` (/product/microcontroller/mg82f6d17ae20) | microcontroller | MG82F6D17 | NOT-ON-ZSIC | Not on ZS-IC, so out of scope; the page is left as it is. |
| `MOC3023M` (/product/integrated-circuit/moc3023m) | integrated-circuit | MOC3020 – MOC3023 random-phase triac drivers | EXISTS |  |
| `NSIP83086CD` (/product/integrated-circuit/nsip83086cd) | integrated-circuit | NSIP83086 (verify identity of Mirai page) | NOT-ON-ZSIC | Not on ZS-IC, so out of scope; the page is left as it is. D6 identity: the page calls NSIP83086CD an onsemi constant-current LED driver (DIP-8). The NSIP prefix is not onsemi naming; confirm maker, function and package from the real datasheet before any content is written. |
| `OP07CP` (/product/integrated-circuit/op07cp) | integrated-circuit | OP07 precision op-amp | EXISTS |  |
| `EL817C` (/product/transistor/el817c) | transistor | PC817 / EL817 / LTV-817 phototransistor optocouplers | EXISTS | No exact match for "EL817C" among the 285 orderable codes on ZS-IC (page brand: Everlight Electronics). Filed under "transistor"; belongs in "integrated-circuit". |
| `PCF85163T` (/product/integrated-circuit/pcf85163t) | integrated-circuit | PCF85163 I2C real-time clock | EXISTS | No exact match for "PCF85163T" among the 1 orderable code on ZS-IC (page brand: NXP Semiconductors). D6 check: page claims a built-in crystal, ±1 ppm and SOIC-20, which do not fit a basic I²C RTC. Verify against the NXP PCF85163 datasheet. |
| `STM8S003F3P6TR` (/product/integrated-circuit/stm8s003f3p6tr) | integrated-circuit | STM8S003 | CONFLICT | Filed under "integrated-circuit"; belongs in "microcontroller". D5 duplicate pages: STM8S003F3P6TR, STM8S003K3T6 — merge into one page at /product/microcontroller/stm8s003 and 301 the rest. |
| `STM8S003K3T6` (/product/microcontroller/stm8s003k3t6) | microcontroller | STM8S003 | CONFLICT | No exact match for "STM8S003K3T6" among the 5 orderable codes on ZS-IC (page brand: STMicroelectronics). (family notes in the row above) |
| `TBD62083APG` (/product/integrated-circuit/tbd62083apg) | integrated-circuit | TBD62083 / TBD62003 DMOS transistor arrays | EXISTS |  |
| `UA741CP` (/product/integrated-circuit/ua741cp) | integrated-circuit | µA741 / LM741 general-purpose op-amp | EXISTS |  |
| `ULN2003L-D16-T` (/product/integrated-circuit/uln2003ld16t) | integrated-circuit | ULN2003 7-channel Darlington array | CONFLICT | No exact match for "ULN2003L-D16-T" among the 61 orderable codes on ZS-IC (page brand: UTC / TI). Brand field "UTC / TI" names a non-original or unspecified maker; with original stock it should name the original maker. ULN2003L-D16-T is a UTC ordering code (its page brand says "UTC / TI"). You said all stock is original, so the merged ULN2003 page lists the original makers' codes. D5 duplicate pages: ULN2003L-D16-T, ULN2003D — merge into one page at /product/integrated-circuit/uln2003 and 301 the rest. |
| `ULN2003D` (/product/integrated-circuit/uln2003d) | integrated-circuit | ULN2003 7-channel Darlington array | CONFLICT | No exact match for "ULN2003D" among the 61 orderable codes on ZS-IC (page brand: STMicro / TI). (family notes in the row above) |
| `ULN2804A` (/product/transistor/uln2804a) | transistor | ULN2801 – ULN2805 8-channel Darlington arrays | EXISTS | Filed under "transistor"; belongs in "integrated-circuit". |

Existing IC, MCU and regulator pages that match no candidate family: `Si2302`, `BYQ28E200`, `MB6S`, `DOPF2N65C`.
The four non-ICs among them are handled in §8.

## 8. Miscategorized products and proposed 301s

### 8.1 ICs filed in the wrong category or under a wrong URL prefix

| Product | Problem | Now | Proposed |
|---|---|---|---|
| CD4001BE | wrong category | transistor (`/product/transistor/cd4001be`) | integrated-circuit (`/product/integrated-circuit/cd4001b`) |
| CD4051BE | wrong category | mosfet-transistor (`/product/mosfet-transistor/cd4051be`) | integrated-circuit (`/product/integrated-circuit/cd4051b`) |
| HEF4081BP | wrong category | transistor (`/product/transistor/hef4081bp`) | integrated-circuit (`/product/integrated-circuit/cd4081b`) |
| L7824CV | right category, wrong URL prefix | voltage-regulator (`/product/mosfet-transistor/l7824cv`) | voltage-regulator (`/product/voltage-regulator/78xx`) |
| LM2596R5 | right category, wrong URL prefix | voltage-regulator (`/product/transistor/lm2596r5`) | voltage-regulator (`/product/voltage-regulator/lm2596`) |
| LM2596R5v2 | right category, wrong URL prefix | voltage-regulator (`/product/transistor/lm2596r5v2`) | voltage-regulator (`/product/voltage-regulator/lm2596`) |
| LM2576ADJ | right category, wrong URL prefix | voltage-regulator (`/product/transistor/lm2576adj`) | voltage-regulator (`/product/voltage-regulator/lm2576`) |
| ULN2804A | wrong category | transistor (`/product/transistor/uln2804a`) | integrated-circuit (`/product/integrated-circuit/uln2803`) |
| ATMEGA16A-PU | wrong category | integrated-circuit (`/product/integrated-circuit/atmega16apu`) | microcontroller (`/product/microcontroller/atmega16`) |
| STM8S003F3P6TR | wrong category | integrated-circuit (`/product/integrated-circuit/stm8s003f3p6tr`) | microcontroller (`/product/microcontroller/stm8s003`) |
| EL817C | wrong category | transistor (`/product/transistor/el817c`) | integrated-circuit (`/product/integrated-circuit/pc817`) |

### 8.2 Non-ICs filed under Integrated Circuits

| Product | Now | Proposed |
|---|---|---|
| MB6S | `/product/integrated-circuit/mb6s` | `/product/diode/mb6s` (move to "rectifier-schottky-diode"; approved) |
| BYQ28E200 | `/product/integrated-circuit/byq28e200` | `/product/diode/byq28e200` (move to "rectifier-schottky-diode"; approved) |
| Si2302 | `/product/integrated-circuit/si2302` | `/product/mosfet-transistor/si2302` (move to "mosfet-transistor"; approved) |
| DOPF2N65C | `/product/integrated-circuit/dopf2n65c` | `/product/mosfet-transistor/dopf2n65c` (move to "mosfet-transistor"; approved) |

### 8.3 Outside IC scope (noted, no change proposed in this project)

F4N65 (transistor: MOSFET → mosfet-transistor), 20D511K (mosfet-transistor: varistor → passive/circuit protection), BT139 (mosfet-transistor: triac), 16TTS12 (mosfet-transistor: SCR), 40TPS12 (mosfet-transistor: SCR), GT40J121 (mosfet-transistor: IGBT), FGL60N100 (mosfet-transistor: IGBT), 75N60 (mosfet-transistor: IGBT), A7847 (mosfet-transistor: bipolar transistor → transistor), NTC10D11 (transistor: NTC thermistor → passive).

### 8.4 Redirects (D1, approved)

These go in two places:
- `src/data/redirects.js` (`redirectsMap`), for client-side routing;
- `public/.htaccess`, for real 301s.

The existing rule `^product/(ic-chip|integrated-circuits|ic)/(.*)$` would chain into these. Phase 2 adds direct rules so no URL takes two hops.

```js
  "/product/integrated-circuit/lm358ld08t": "/product/integrated-circuit/lm358",
  "/product/integrated-circuit/lm2902dt": "/product/integrated-circuit/lm324",
  "/product/integrated-circuit/ua741cp": "/product/integrated-circuit/ua741",
  "/product/integrated-circuit/op07cp": "/product/integrated-circuit/op07",
  "/product/integrated-circuit/lf357n": "/product/integrated-circuit/lf356",
  "/product/integrated-circuit/lm339ld14t": "/product/integrated-circuit/lm339",
  "/product/integrated-circuit/icl8038ccpd": "/product/integrated-circuit/icl8038",
  "/product/transistor/cd4001be": "/product/integrated-circuit/cd4001b",
  "/product/integrated-circuit/cd4011be": "/product/integrated-circuit/cd4011b",
  "/product/integrated-circuit/cd4046be": "/product/integrated-circuit/cd4046b",
  "/product/integrated-circuit/cd4047be": "/product/integrated-circuit/cd4047b",
  "/product/integrated-circuit/hef4049bt": "/product/integrated-circuit/cd4049ub",
  "/product/mosfet-transistor/cd4051be": "/product/integrated-circuit/cd4051b",
  "/product/integrated-circuit/cd4060bl": "/product/integrated-circuit/cd4060b",
  "/product/integrated-circuit/hcf4075bey": "/product/integrated-circuit/cd4075b",
  "/product/transistor/hef4081bp": "/product/integrated-circuit/cd4081b",
  "/product/integrated-circuit/hcf4097be": "/product/integrated-circuit/cd4097b",
  "/product/integrated-circuit/cd74hc4514e": "/product/integrated-circuit/cd4514b",
  "/product/integrated-circuit/sn74hct00n": "/product/integrated-circuit/74hc00",
  "/product/integrated-circuit/74hc245d": "/product/integrated-circuit/74hc245",
  "/product/integrated-circuit/sn74hc541dwr": "/product/integrated-circuit/74hc541",
  "/product/integrated-circuit/sn74ls06n": "/product/integrated-circuit/7406",
  "/product/mosfet-transistor/l7824cv": "/product/voltage-regulator/78xx",
  "/product/transistor/lm2596r5": "/product/voltage-regulator/lm2596",
  "/product/transistor/lm2596r5v2": "/product/voltage-regulator/lm2596",
  "/product/transistor/lm2576adj": "/product/voltage-regulator/lm2576",
  "/product/integrated-circuit/lnk364pn": "/product/integrated-circuit/lnk364",
  "/product/integrated-circuit/fl7733amx": "/product/integrated-circuit/fl7733",
  "/product/integrated-circuit/uln2003ld16t": "/product/integrated-circuit/uln2003",
  "/product/integrated-circuit/uln2003d": "/product/integrated-circuit/uln2003",
  "/product/transistor/uln2804a": "/product/integrated-circuit/uln2803",
  "/product/integrated-circuit/tbd62083apg": "/product/integrated-circuit/tbd62083",
  "/product/integrated-circuit/at24c16": "/product/integrated-circuit/at24c02",
  "/product/integrated-circuit/at28c16b": "/product/integrated-circuit/at28c16",
  "/product/integrated-circuit/in1307dt": "/product/integrated-circuit/ds1307",
  "/product/integrated-circuit/pcf85163t": "/product/integrated-circuit/pcf85163",
  "/product/integrated-circuit/ads1230ipw": "/product/integrated-circuit/ads1230",
  "/product/integrated-circuit/ad633jn": "/product/integrated-circuit/ad633",
  "/product/integrated-circuit/atmega16apu": "/product/microcontroller/atmega16",
  "/product/microcontroller/atmega32aau": "/product/microcontroller/atmega32",
  "/product/microcontroller/at89s5224pu": "/product/microcontroller/at89s52",
  "/product/integrated-circuit/stm8s003f3p6tr": "/product/microcontroller/stm8s003",
  "/product/microcontroller/stm8s003k3t6": "/product/microcontroller/stm8s003",
  "/product/transistor/el817c": "/product/integrated-circuit/pc817",
  "/product/integrated-circuit/4n33m": "/product/integrated-circuit/4n33",
  "/product/integrated-circuit/moc3023m": "/product/integrated-circuit/moc3021",
  "/product/integrated-circuit/mb6s": "/product/diode/mb6s",
  "/product/integrated-circuit/byq28e200": "/product/diode/byq28e200",
  "/product/integrated-circuit/si2302": "/product/mosfet-transistor/si2302",
  "/product/integrated-circuit/dopf2n65c": "/product/mosfet-transistor/dopf2n65c",
```

```apache
  RewriteRule ^product/integrated-circuit/lm358ld08t/?$ /product/integrated-circuit/lm358 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/lm2902dt/?$ /product/integrated-circuit/lm324 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/ua741cp/?$ /product/integrated-circuit/ua741 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/op07cp/?$ /product/integrated-circuit/op07 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/lf357n/?$ /product/integrated-circuit/lf356 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/lm339ld14t/?$ /product/integrated-circuit/lm339 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/icl8038ccpd/?$ /product/integrated-circuit/icl8038 [R=301,L,NC]
  RewriteRule ^product/transistor/cd4001be/?$ /product/integrated-circuit/cd4001b [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/cd4011be/?$ /product/integrated-circuit/cd4011b [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/cd4046be/?$ /product/integrated-circuit/cd4046b [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/cd4047be/?$ /product/integrated-circuit/cd4047b [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/hef4049bt/?$ /product/integrated-circuit/cd4049ub [R=301,L,NC]
  RewriteRule ^product/mosfet-transistor/cd4051be/?$ /product/integrated-circuit/cd4051b [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/cd4060bl/?$ /product/integrated-circuit/cd4060b [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/hcf4075bey/?$ /product/integrated-circuit/cd4075b [R=301,L,NC]
  RewriteRule ^product/transistor/hef4081bp/?$ /product/integrated-circuit/cd4081b [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/hcf4097be/?$ /product/integrated-circuit/cd4097b [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/cd74hc4514e/?$ /product/integrated-circuit/cd4514b [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/sn74hct00n/?$ /product/integrated-circuit/74hc00 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/74hc245d/?$ /product/integrated-circuit/74hc245 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/sn74hc541dwr/?$ /product/integrated-circuit/74hc541 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/sn74ls06n/?$ /product/integrated-circuit/7406 [R=301,L,NC]
  RewriteRule ^product/mosfet-transistor/l7824cv/?$ /product/voltage-regulator/78xx [R=301,L,NC]
  RewriteRule ^product/transistor/lm2596r5/?$ /product/voltage-regulator/lm2596 [R=301,L,NC]
  RewriteRule ^product/transistor/lm2596r5v2/?$ /product/voltage-regulator/lm2596 [R=301,L,NC]
  RewriteRule ^product/transistor/lm2576adj/?$ /product/voltage-regulator/lm2576 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/lnk364pn/?$ /product/integrated-circuit/lnk364 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/fl7733amx/?$ /product/integrated-circuit/fl7733 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/uln2003ld16t/?$ /product/integrated-circuit/uln2003 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/uln2003d/?$ /product/integrated-circuit/uln2003 [R=301,L,NC]
  RewriteRule ^product/transistor/uln2804a/?$ /product/integrated-circuit/uln2803 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/tbd62083apg/?$ /product/integrated-circuit/tbd62083 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/at24c16/?$ /product/integrated-circuit/at24c02 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/at28c16b/?$ /product/integrated-circuit/at28c16 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/in1307dt/?$ /product/integrated-circuit/ds1307 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/pcf85163t/?$ /product/integrated-circuit/pcf85163 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/ads1230ipw/?$ /product/integrated-circuit/ads1230 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/ad633jn/?$ /product/integrated-circuit/ad633 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/atmega16apu/?$ /product/microcontroller/atmega16 [R=301,L,NC]
  RewriteRule ^product/microcontroller/atmega32aau/?$ /product/microcontroller/atmega32 [R=301,L,NC]
  RewriteRule ^product/microcontroller/at89s5224pu/?$ /product/microcontroller/at89s52 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/stm8s003f3p6tr/?$ /product/microcontroller/stm8s003 [R=301,L,NC]
  RewriteRule ^product/microcontroller/stm8s003k3t6/?$ /product/microcontroller/stm8s003 [R=301,L,NC]
  RewriteRule ^product/transistor/el817c/?$ /product/integrated-circuit/pc817 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/4n33m/?$ /product/integrated-circuit/4n33 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/moc3023m/?$ /product/integrated-circuit/moc3021 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/mb6s/?$ /product/diode/mb6s [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/byq28e200/?$ /product/diode/byq28e200 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/si2302/?$ /product/mosfet-transistor/si2302 [R=301,L,NC]
  RewriteRule ^product/integrated-circuit/dopf2n65c/?$ /product/mosfet-transistor/dopf2n65c [R=301,L,NC]
```

## 9. Ordering-suffix patterns and second sources

### 9.1 Suffix patterns observed per maker

- Normalisation keeps everything the family regex matches as the base. The rest of the orderable code is the suffix (grade, package, packing, finish).
- The table shows the commonest suffixes per maker across families, with the package most often listed for them.
- **These are observations from listings, used only for grouping.** Phase 3 takes every decoding from the maker's ordering-information table.

**Texas Instruments** (6800 listings): `N` → 14-PDIP (41 families); `D` → 14-SOIC (39 families); `DR` → 14-SOIC (39 families); `M` → 14-SOIC (33 families); `PWR` → 14-TSSOP (33 families); `DRG4` → 14-SOIC (33 families); `BPWR` → 16-TSSOP (32 families); `NSR` → 14-SO (31 families); `PW` → 14-TSSOP (31 families); `BE` → 16-PDIP (31 families)

**Microchip** (5447 listings): `-E/P` → 8-PDIP (9 families); `-I/P` → 8-PDIP (8 families); `-E/SN` → 8-SOIC (7 families); `T-E/SN` → 8-SOIC (7 families); `T-E/ST` → 8-TSSOP (7 families); `-I/SN` → 8-SOIC (6 families); `T-I/SN` → 8-SOIC (6 families); `-I/ST` → 8-TSSOP (6 families); `T-I/ST` → 8-TSSOP (6 families); `-E/ST` → 8-TSSOP (6 families)

**onsemi** (4138 listings): `N` → 14-MDIP (32 families); `M` → 6-DIP (30 families); `BDR2G` → 14-SOIC (29 families); `BCPG` → 16-PDIP (29 families); `BCN` → 16-PDIP (28 families); `ANG` → 14-PDIP (26 families); `BDG` → 14-SOIC (26 families); `AD` → 14-SOIC (24 families); `ADTR2G` → 14-TSSOP (22 families); `AN` → 8-PDIP (22 families)

**STMicroelectronics** (1647 listings): `M013TR` → 16-SO (28 families); `BEY` → 16-DIP (27 families); `RM13TR` → 14-SO (23 families); `B1R` → 14-DIP (22 families); `TTR` → 14-TSSOP (20 families); `D` → 8-SOIC (15 families); `N` → 14-DIP (14 families); `DT` → 8-SOIC (9 families); `CD` → 8-SOIC (9 families); `CN` → 8-DIP (9 families)

**Maxim (ADI)** (1332 listings): `C/D` → Die (5 families); `ESA+` → 8-SOIC (4 families); `ESA` → 8-SOIC (4 families); `ESA+T` → 8-SOIC (4 families); `CPA+` → 8-PDIP (3 families); `EPA+` → 8-PDIP (3 families); `CSA` → 8-SOIC (3 families); `CSA+` → 8-SOIC (3 families); `CSA+T` → 8-SOIC (3 families); `ECSA` → 8-SOIC (3 families)

**NXP** (817 listings): `BP,652` → 16-DIP (29 families); `PW,112` → 14-TSSOP (24 families); `PW,118` → 14-TSSOP (24 families); `N,652` → 14-DIP (22 families); `DB,112` → 14-SSOP (22 families); `D,652` → 20-SO (21 families); `D,653` → 14-SO (21 families); `DB,118` → 14-SSOP (18 families); `D/AUJ` → 14-SO (16 families); `BT,652` → 14-SO (16 families)

**Nexperia** (659 listings): `BT,652` → 16-SO (25 families); `BT,653` → 16-SO (25 families); `PW,112` → 14-TSSOP (24 families); `PW,118` → 14-TSSOP (24 families); `DB,112` → 14-SSOP (23 families); `DB,118` → 14-SSOP (23 families); `D,652` → 14-SO (22 families); `D,653` → 14-SO (22 families); `BQ,115` → 14-DHVQFN (2.5x3) (19 families); `D-Q100,118` → 14-SO (18 families)

**Fairchild** (565 listings): `N` → 14-DIP (21 families); `SJ` → 14-SOP (18 families); `SJX` → 14-SOP (18 families); `M` → 6-DIP (17 families); `MX` → 14-SOIC (15 families); `MTCX` → 14-TSSOP (15 families); `MTC` → 14-TSSOP (12 families); `VM` → 6-DIP (6 families); `BCMX` → 14-SOIC (6 families); `TVM` → 6-DIP (5 families)

**National Semiconductor** (512 listings): `J` → 14-CERDIP (12 families); `PC` → 14-DIP (10 families); `M` → 8-SOIC (9 families); `SC` → 14-SOP (9 families); `MX` → 8-SOIC (7 families); `M/NOPB` → 8-SOIC (5 families); `MX/NOPB` → 8-SOIC (4 families); `N` → 8-PDIP (4 families); `S-ADJ` → DDPAK/TO-263-5 (4 families); `T-ADJ` → TO-220-3 (4 families)

**Diodes Inc.** (493 listings): `S14-13` → 14-SO (11 families); `T14-13` → 14-TSSOP (11 families); `S-13` → 8-SO (4 families); `AS-13` → 8-SO (3 families); `M8-13` → 8-MSOP (3 families); `QS-13` → 8-SO (3 families); `SG-13` → 8-SO (3 families); `S16-13` → 16-SO (2 families); `T16-13` → 16-TSSOP (2 families); `AM8-13` → 8-MSOP (2 families)

**Analog Devices** (389 listings): `ARZ` → 8-SOIC (5 families); `AR` → 8-SOIC (4 families); `ANZ` → 8-PDIP (4 families); `AN` → 8-PDIP (3 families); `AR-REEL` → 8-SOIC (3 families); `ARZ-REEL` → 8-SOIC (3 families); `BR` → 8-SOIC (3 families); `BRZ` → 8-SOIC (3 families); `AR-REEL7` → 8-SOIC (2 families); `ARZ-REEL7` → 8-SOIC (2 families)

**Power Integrations** (369 listings): `GN` → SMD-8B (7 families); `GN-TL` → SMD-8B (7 families); `PN` → 8-PDIP-B (7 families); `PG` → 8-PDIP-C (5 families); `P` → 8-PDIP-B (4 families); `G` → SMD-8B (4 families); `G-TL` → SMD-8B (4 families); `PNAU` → 8-PDIP-C (4 families); `YN` → TO-220-7C (3 families); `DG` → SO-8C (3 families)

**Everlight** (320 listings): `(none)` → 6-DIP (5 families); `-V` → 6-DIP (5 families); `M` → 6-DIP (5 families); `M-V` → 6-DIP (5 families); `S(TA)` → 6-SMD (5 families); `S(TA)-V` → 6-SMD (5 families); `S(TB)` → 6-SMD (5 families); `S(TB)-V` → 6-SMD (5 families); `S1(TA)` → 6-SMD (5 families); `S1(TA)-V` → 6-SMD (5 families)

**Harris** (306 listings): `M` → 14-SOIC (20 families); `E` → 14-PDIP (20 families); `EX` → 14-PDIP (16 families); `BK` → 16-CFP (15 families); `BD3` → 16-CDIP (14 families); `M96` → 14-SOIC (13 families); `BD` → 16-CDIP (12 families); `BF` → 16-CDIP (10 families); `BEX` → 14-PDIP (9 families); `BK3` → 16-CFP (9 families)

**Catalyst Semiconductor** (220 listings): `YGI` → 8-TSSOP (3 families); `WGI` → 8-SOIC (3 families); `LI` → 8-PDIP (3 families); `WI-G` → 8-SOIC (3 families); `YI-GT3` → 8-TSSOP (3 families); `WI-GT3` → 8-SOIC (3 families); `YI-G` → 8-TSSOP (3 families); `YGI-T3` → 8-TSSOP (3 families); `LI-G` → 8-PDIP (2 families); `WGE` → 8-SOIC (2 families)

**Atmel** (206 listings): `AU` → 32-TQFP (7x7) (4 families); `8AU` → 44-TQFP (10x10) (4 families); `AUR` → 32-TQFP (7x7) (4 families); `16AU` → 44-TQFP (10x10) (4 families); `A-10TQ-2.7` → 8-TSSOP (3 families); `8MUR` → 44-VQFN (7x7) (3 families); `20SUR` → 8-SOIC (2 families); `20SU` → 8-SOIC (2 families); `AN` → 32-TQFP (7x7) (2 families); `MMH` → 28-VQFN (4x4) (2 families)

**Renesas** (205 listings): `P-E` → 16-DIP (6 families); `FP-E` → package not listed (6 families); `FPDEL-E` → package not listed (3 families); `AP-E` → package not listed (3 families); `N` → 8-PDIP (2 families); `AE` → 8-PDIP (2 families); `AM` → 8-SOIC (2 families); `AM96` → 8-SOIC (2 families); `AMZ` → 8-SOIC (2 families); `AMZ96` → 8-SOIC (2 families)

**Toshiba** (196 listings): `D` → 14-SOIC (20 families); `APF` → 14-DIP (12 families); `AF(EL,F)` → 16-SOP (8 families); `AFELF` → 14-SOP (4 families); `BF(EL,N,F)` → 14-SOP (3 families); `(SHORT,F)` → 6-DIP (2 families); `BFTEL` → 14-SOP (2 families); `BP(N,F)` → 14-DIP (2 families); `BFELNF` → 16-SOP (2 families); `APG,CN` → 16-DIP (2 families)

**Infineon** (193 listings): `PBF` → 8-PDIP (6 families); `SPBF` → 8-SOIC (6 families); `STRPBF` → 8-SOIC (6 families); `S` → 8-SOIC (6 families); `(none)` → 8-PDIP (5 families); `STR` → 8-SOIC (5 families); `C` → package not listed (5 families)

**MaxLinear (Exar)** (147 listings): `ECN-L` → 16-SOIC (3 families); `ECN-L/TR` → 16-SOIC (3 families); `ECP-L` → 16-PDIP (3 families); `EEN-L` → 16-SOIC (3 families); `EEN-L/TR` → 16-SOIC (3 families); `EEP-L` → 16-PDIP (3 families); `EICF` → package not listed (3 families); `ECT-L` → 16-SOIC (2 families); `ECT-L/TR` → 16-SOIC (2 families); `EET-L` → 16-SOIC (2 families)

**Nisshinbo (NJR)** (142 listings): `FA` → TO-220F (2 families); `A` → TO-92-3 (2 families); `L2A` → TO-92-3 (2 families); `UA` → SOT-89 (2 families); `UA-TE1` → SOT-89-3 (2 families); `SU3-TE1` → SOT-89-3 (2 families); `UA-TE2` → SOT-89 (2 families); `UATE1` → SOT-89 (2 families)

**ROHM** (116 listings): `DR` → 8-SOIC (4 families); `DT` → 8-SOP (4 families); `F-E2` → 8-SOP (4 families); `FVJ-E2` → 8-TSSOP-BJ (4 families); `MX` → 8-SOP (4 families); `PT` → 8-TSSOP-B (4 families); `PWR` → 8-TSSOP-B (4 families); `FJ-E2` → 8-SOP-J (4 families); `FV-E2` → 8-SSOP-B (4 families); `WDT` → 8-SOP-J (3 families)

**Broadcom** (109 listings): `-000E` → 8-DIP (5 families); `-500E` → 8-DIP Gull Wing (5 families); `-300E` → 8-DIP Gull Wing (5 families); `-060E` → 8-DIP (5 families); `-560E` → 8-DIP Gull Wing (5 families); `-360E` → 8-DIP Gull Wing (4 families); `(none)` → 8-DIP (4 families); `#300` → 8-DIP Gull Wing (4 families); `#500` → 8-DIP Gull Wing (4 families); `#360` → 8-DIP Gull Wing (3 families)

**Vishay** (96 listings): `(none)` → 6-DIP (4 families); `-X009T` → 6-SMD (4 families); `-X006` → 6-DIP (4 families); `-X007T` → 6-SMD (4 families); `-X009` → 6-SMD (3 families); `-X001` → 6-DIP (3 families); `-X017T` → 6-SMD (3 families); `-X007` → 6-SMD (3 families); `-X017` → 6-SMD (3 families); `-X000` → 6-DIP (2 families)

**Lite-On** (91 listings): `(none)` → 6-DIP (6 families); `M` → 6-DIP (6 families); `S` → 6-SMD (6 families); `S-TA1` → 6-SMD (6 families); `S-TA` → 6-SMD (4 families)

**UMW** (89 listings): `DR` → 8-SOP (4 families); `ADR` → 8-SOP (4 families); `A` → 8-SOP (3 families); `S` → SOT-23 (3 families); `HVS-12` → TO-263-5L (3 families); `HVS-ADJ` → TO-263-5L (3 families); `S-12` → TO-263-5L (3 families); `S-3.3` → TO-263-5L (3 families); `S-5.0` → TO-263-5L (3 families); `S-ADJ` → TO-263-5L (3 families)

**Espressif** (83 listings): `-N4` → 38-SMD Module (2 families)

**Micro Commercial Co** (68 listings): `CT-BP` → TO-220AB (2 families); `BP-AP` → TO-92 (2 families); `F-TP` → SOT-89 (2 families); `BP-BP` → TO-92 (2 families)

### 9.2 Second sources, legacy brands, alternate-source brands

- **Second-sourced:** 167 of 313 families on ZS-IC have two or more makers.
- **Legacy brands** (makers since acquired; listing count in brackets): Fairchild → onsemi (565), National Semiconductor → TI (512), Harris → TI / Renesas (306), Catalyst Semiconductor → onsemi (220), Atmel → Microchip (206), Cypress (Infineon) → Infineon (54), Motorola → onsemi / NXP (53), Unitrode → TI (41), Microsemi → Microchip (26), Sipex (MaxLinear) → MaxLinear (16), Micrel (Microchip) → Microchip (14), International Rectifier → Infineon (10), IDT → Renesas (5), Burr-Brown → TI (4), RCA → TI / Renesas (2), Philips → NXP/Nexperia (1), Sanyo → onsemi (1).
  - 26% of these listings are not active. A page should map each legacy code to the current maker's equivalent.
- **Aftermarket:** Rochester Electronics appears on 28 listings. It re-manufactures or stocks parts after the original maker stops. Listed for lifecycle notes only; not counted as a second source.
- **Alternate-source brands** (pin-compatible versions of other makers' parts) on ZS-IC: UMW (89 listings).
  - Brands named on Mirai's own pages (UTC, HTC, HLF, IK Semi, DOINGTER) are absent. You said all stock is original, so Phase 3 uses the original makers' datasheets.

## 10. ZS-IC IC categories → Mirai, with coverage

<details><summary>All 101 ZS-IC IC leaf categories (click to expand)</summary>

| ZS-IC leaf [id] | Listings | Mirai home | Candidate families |
|---|---|---|---|
| Audio Special Purpose [6] | 1,548 | integrated-circuit | 1: tda7439 |
| Clock/Timing > Application Specific Clock/Timing [108] | 8,581 | integrated-circuit | 0 (not targeted) |
| Clock/Timing > Clock Buffers, Drivers [98] | 4,505 | integrated-circuit | 0 (not targeted) |
| Clock/Timing > Clock Generators, PLLs, Frequency Synthesizers [102] | 33,087 | integrated-circuit | 5: cd4046, icl8038, lm567, si5351, xr2206 |
| Clock/Timing > Delay Lines [111] | 1,035 | integrated-circuit | 0 (not targeted) |
| Clock/Timing > IC Batteries [115] | 4 | integrated-circuit | 0 (not targeted) |
| Clock/Timing > Programmable Timers and Oscillators [112] | 23,280 | integrated-circuit | 3: cmos555, ne555, ne556 |
| Clock/Timing > Real Time Clocks [116] | 2,391 | integrated-circuit | 6: ds12c887, ds1302, ds1307, ds3231, mcp7940, pcf8563 |
| Data Acquisition > ADCs/DACs - Special Purpose [13] | 2,877 | integrated-circuit | 3: icl7106, icl7107, pcf8591 |
| Data Acquisition > Analog Front End (AFE) [3] | non-empty (no count) | integrated-circuit | 0 (not targeted) |
| Data Acquisition > Analog to Digital Converters (ADC) [16] | 15,900 | integrated-circuit | 11: ad7705, adc0804, adc0808, ads1115, ads1230, ads1232, ads1256, cs5460a … |
| Data Acquisition > Digital Potentiometers [12] | 6,397 | integrated-circuit | 2: mcp41xxx, x9c |
| Data Acquisition > Digital to Analog Converters (DAC) [18] | 12,308 | integrated-circuit | 4: adc0808, dac0808, mcp4725, mcp492x |
| Data Acquisition > Touch Screen Controllers [20] | 1,214 | integrated-circuit | 0 (not targeted) |
| Embedded > Application Specific Microcontrollers [19] | non-empty (no count) | integrated-circuit | 1: sg3524 |
| Embedded > CPLDs (Complex Programmable Logic Devices) [11] | 5,004 | integrated-circuit | 0 (not targeted) |
| Embedded > DSP (Digital Signal Processors) [17] | 4,140 | integrated-circuit | 0 (not targeted) |
| Embedded > FPGAs (Field Programmable Gate Array) [21] | 25,835 | integrated-circuit | 0 (not targeted) |
| Embedded > FPGAs (Field Programmable Gate Array) with Microcontrollers [9] | 81 | microcontroller | 0 (not targeted) |
| Embedded > Microcontrollers [22] | 0 | microcontroller | 0 (not targeted) |
| Embedded > Microcontrollers, Microprocessor, FPGA Modules [23] | 101,235 | microcontroller | 27: at89c2051, at89s5x, atmega16, atmega2560, atmega32, atmega328, atmega32u4, atmega8 … |
| Embedded > Microprocessors [54] | 10,412 | integrated-circuit | 0 (not targeted) |
| Embedded > PLDs (Programmable Logic Device) [59] | 975 | integrated-circuit | 0 (not targeted) |
| Embedded > System On Chip (SoC) [51] | 4,337 | integrated-circuit | 0 (not targeted) |
| Interface > Analog Switches - Special Purpose [10] | 2,472 | integrated-circuit | 0 (not targeted) |
| Interface > Analog Switches, Multiplexers, Demultiplexers [14] | 11,182 | integrated-circuit | 6: 74x4051, cd4051, cd4052, cd4053, cd4066, cd4097 |
| Interface > CODECS [52] | 1,655 | integrated-circuit | 0 (not targeted) |
| Interface > Controllers [7] | 3,542 | integrated-circuit | 5: cp210x, enc28j60, ft232r, mcp2515, w5500 |
| Interface > Direct Digital Synthesis (DDS) [5] | 122 | integrated-circuit | 2: ad9833, ad9850 |
| Interface > Drivers, Receivers, Transceivers [24] | 20,279 | integrated-circuit | 17: 7407, 74lvc245, 74x138, cd4511, cd4543, l293, lan87xx, max232 … |
| Interface > Encoders, Decoders, Converters [15] | non-empty (no count) | integrated-circuit | 2: cd4049, tmc220x |
| Interface > Filters - Active [32] | 1,030 | integrated-circuit | 0 (not targeted) |
| Interface > I/O Expanders [42] | non-empty (no count) | integrated-circuit | 2: mcp23017, pcf8574 |
| Interface > Modems - ICs and Modules [25] | 406 | integrated-circuit | 0 (not targeted) |
| Interface > Modules [27] | 143 | integrated-circuit | 2: cp210x, w5500 |
| Interface > Sensor and Detector Interfaces [33] | 1,498 | integrated-circuit | 3: cs5460a, max31855, max6675 |
| Interface > Sensor, Capacitive Touch [28] | non-empty (no count) | integrated-circuit | 0 (not targeted) |
| Interface > Serializers, Deserializers [26] | non-empty (no count) | integrated-circuit | 0 (not targeted) |
| Interface > Signal Buffers, Repeaters, Splitters [31] | non-empty (no count) | integrated-circuit | 0 (not targeted) |
| Interface > Signal Terminators [29] | 318 | integrated-circuit | 0 (not targeted) |
| Interface > Specialized [30] | 4,818 | integrated-circuit | 1: tca9548 |
| Interface > Telecom [34] | 4,346 | integrated-circuit | 2: lm567, mt8870 |
| Interface > UARTs (Universal Asynchronous Receiver Transmitter) [38] | 1,212 | integrated-circuit | 0 (not targeted) |
| Interface > Voice Record and Playback [35] | 556 | integrated-circuit | 1: isd1820 |
| Linear > Amplifiers > Audio Amplifiers [44] | 4,833 | integrated-circuit | 21: irs2092, la4440, lm1875, lm386, lm3886, lm833, max4466, max98357 … |
| Linear > Amplifiers > Instrumentation, OP Amps, Buffer Amps [47] | 31,955 | integrated-circuit | 22: 4558, ad620, ca3130, ca3140, hcpl7840, ina128, ina219, lf35x … |
| Linear > Amplifiers > Special Purpose Amplifiers [50] | non-empty (no count) | integrated-circuit | 0 (not targeted) |
| Linear > Amplifiers > Video Amps and Modules [46] | 1,719 | integrated-circuit | 0 (not targeted) |
| Linear > Analog Multipliers, Dividers [39] | non-empty (no count) | integrated-circuit | 1: ad633 |
| Linear > Comparators [37] | 4,835 | integrated-circuit | 5: lm311, lm339, lm358, lm393, lmv331 |
| Linear > Video Processing [48] | non-empty (no count) | integrated-circuit | 0 (not targeted) |
| Logic > Buffers, Drivers, Receivers, Transceivers [45] | 16,974 | integrated-circuit | 12: 7407, 74ahct125, 74lvc245, 74x125, 74x244, 74x245, 74x373, 74x541 … |
| Logic > Comparators [41] | 621 | integrated-circuit | 3: lm339, lm393, lmv331 |
| Logic > Counters, Dividers [49] | 3,375 | integrated-circuit | 11: 74x161, 74x4060, cd4017, cd4020, cd4024, cd4026, cd4029, cd4033 … |
| Logic > FIFOs Memory [58] | 4,231 | integrated-circuit | 0 (not targeted) |
| Logic > Flip Flops [57] | 7,356 | integrated-circuit | 4: 74x373, 74x74, cd4013, cd4027 |
| Logic > Gates and Inverters [56] | 15,504 | integrated-circuit | 21: 7406, 74x00, 74x02, 74x04, 74x08, 74x123, 74x125, 74x138 … |
| Logic > Gates and Inverters - Multi-Function, Configurable [55] | 1,808 | integrated-circuit | 5: 74x04, 74x14, cd40106, cd4049, cd4069 |
| Logic > Latches [53] | 3,293 | integrated-circuit | 3: 74x373, 74x573, 74x74 |
| Logic > Multivibrators [60] | non-empty (no count) | integrated-circuit | 3: 74x123, cd4047, cd4538 |
| Logic > Parity Generators and Checkers [69] | 326 | integrated-circuit | 0 (not targeted) |
| Logic > Shift Registers [62] | 2,619 | integrated-circuit | 5: 74x164, 74x165, 74x595, cd4094, tpic6b595 |
| Logic > Signal Switches, Multiplexers, Decoders [61] | 9,415 | integrated-circuit | 9: 74ls47, 74x138, cd4051, cd4052, cd4053, cd4066, cd4511, cd4514 … |
| Logic > Specialty Logic [67] | 1,810 | integrated-circuit | 0 (not targeted) |
| Logic > Translators, Level Shifters [63] | 2,887 | integrated-circuit | 3: pca9306, txb0108, txs0108 |
| Logic > Universal Bus Functions [66] | 698 | integrated-circuit | 0 (not targeted) |
| Memory > Batteries [65] | non-empty (no count) | integrated-circuit | 0 (not targeted) |
| Memory > Configuration Proms for FPGAs [68] | 636 | integrated-circuit | 0 (not targeted) |
| Memory > Controllers [70] | 336 | integrated-circuit | 0 (not targeted) |
| Memory > Memory [73] | 65,910 | integrated-circuit | 9: 27cxx, 62256, 93cxx, at24c-large, at24c-small, at28c, gd25qxx, mx25lxx … |
| Power Management (PMIC) > AC DC Converters, Offline Switches [72] | 4,687 | integrated-circuit | 11: lnk30x, lnk36x, strw67, tny26x, tny27x, tny28x, top22x, top24x … |
| Power Management (PMIC) > Battery Chargers [81] | 3,487 | integrated-circuit | 3: bq24650, ltc4054, mcp7383x |
| Power Management (PMIC) > Battery Management [75] | 5,723 | integrated-circuit | 3: bq769x0, ltc681x, max1704x |
| Power Management (PMIC) > Current Regulation/Management [104] | 1,513 | integrated-circuit | 2: ina219, ina226 |
| Power Management (PMIC) > DC DC Switching Controllers [82] | 12,280 | voltage-regulator | 7: lm2576, lm2596, ltc3780, sg3524, sg3525, tl494, uc384x |
| Power Management (PMIC) > Display Drivers [74] | 1,452 | integrated-circuit | 8: 74ls47, cd4033, cd4511, cd4543, icl7106, icl7107, lm3914, max7219 |
| Power Management (PMIC) > Energy Metering [83] | 628 | integrated-circuit | 8: 71m654x, ade7753, ade7758, ade7953, atm90e, cs5460a, mcp390x, stpm3x |
| Power Management (PMIC) > Full Half-Bridge Drivers [80] | 1,339 | integrated-circuit | 2: bts7960, l298 |
| Power Management (PMIC) > Gate Drivers [85] | 6,990 | integrated-circuit | 9: ir2101, ir2104, ir2110, ir213x, ir2153, l638x, m57962, tc4420 … |
| Power Management (PMIC) > Hot Swap Controllers [76] | 2,414 | integrated-circuit | 0 (not targeted) |
| Power Management (PMIC) > LED Drivers [79] | 7,031 | integrated-circuit | 5: al8805, fl7733, hv9910, pca9685, tlc5940 |
| Power Management (PMIC) > Laser Drivers [78] | 545 | integrated-circuit | 0 (not targeted) |
| Power Management (PMIC) > Lighting, Ballast Controllers [84] | non-empty (no count) | integrated-circuit | 0 (not targeted) |
| Power Management (PMIC) > Motor Drivers, Controllers [77] | 4,747 | integrated-circuit | 9: a4988, bts7960, drv8301, drv8825, drv8833, l293, tb6612, tmc220x … |
| Power Management (PMIC) > OR Controllers, Ideal Diodes [86] | 599 | integrated-circuit | 0 (not targeted) |
| Power Management (PMIC) > PFC (Power Factor Correction) [90] | 1,107 | integrated-circuit | 1: l6562 |
| Power Management (PMIC) > Power Distribution Switches, Load Drivers [87] | 7,496 | integrated-circuit | 2: tbd62083, uln2003 |
| Power Management (PMIC) > Power Management - Specialized [91] | 7,796 | integrated-circuit | 3: max809, tl431, tlv431 |
| Power Management (PMIC) > Power Over Ethernet (PoE) Controllers [89] | 884 | integrated-circuit | 0 (not targeted) |
| Power Management (PMIC) > Power Supply Controllers, Monitors [88] | non-empty (no count) | integrated-circuit | 2: l6599, uc384x |
| Power Management (PMIC) > RMS to DC Converters [93] | non-empty (no count) | integrated-circuit | 0 (not targeted) |
| Power Management (PMIC) > Special Purpose Regulators [94] | 5,315 | integrated-circuit | 2: max70x, max809 |
| Power Management (PMIC) > Supervisors [96] | 47,187 | integrated-circuit | 3: max70x, max809, tl7705 |
| Power Management (PMIC) > Thermal Management [92] | 559 | integrated-circuit | 1: max31865 |
| Power Management (PMIC) > V/F and F/V Converters [99] | 150 | integrated-circuit | 0 (not targeted) |
| Power Management (PMIC) > Voltage Reference [95] | 8,980 | integrated-circuit | 4: lm4040, lm723, tl431, tlv431 |
| Power Management (PMIC) > Voltage Regulators - DC DC Switching Regulators [114] | 37,863 | voltage-regulator | 11: 78lxx, lm2575, lm2576, lm2577, lm2596, mc34063, mp1584, mp2307 … |
| Power Management (PMIC) > Voltage Regulators - Linear [117] | 70,218 | voltage-regulator | 19: 1117, 78lxx, 78xx, 79xx, ap2112, ht73xx, lm108x, lm2576 … |
| Power Management (PMIC) > Voltage Regulators - Linear + Switching [100] | 1,710 | voltage-regulator | 0 (not targeted) |
| Power Management (PMIC) > Voltage Regulators - Linear Regulator Controllers [101] | 753 | voltage-regulator | 8: 78lxx, 78xx, 79xx, lm2596, lm2940, lm317, lm723, lp295x |
| Specialized ICs [103] | 7,779 | integrated-circuit | 36: 1117, 74ls47, 74lvc245, 74x04, 74x08, 74x138, 74x161, 74x244 … |

</details>

- **Large categories with no candidate family**, left out on purpose for now (low India hobby/repair demand, or not sold as standalone base devices): FPGAs (Field Programmable Gate Array) (25,835), Microprocessors (10,412), Application Specific Clock/Timing (8,581), CPLDs (Complex Programmable Logic Devices) (5,004), Clock Buffers, Drivers (4,505), System On Chip (SoC) (4,337), FIFOs Memory (4,231), DSP (Digital Signal Processors) (4,140), Analog Switches - Special Purpose (2,472), Hot Swap Controllers (2,414).
- **Outside ZS-IC's IC tree:** optocouplers come from *Isolators*, and ESP32/ESP8266 from *RF/IF and RFID*.

## 11. Problems in existing pages found during selection (to fix in Phase 2)

- **Fabricated rating on every product page:** `frontend/scripts/prerender.mjs` line ~1403 hard-codes `aggregateRating` 4.5 from 11 reviews. Your brief already asks to remove it.
- **"Authorized distributor" claims are not maker-specific.** You are authorized for Texas Instruments, STMicroelectronics, Microchip / Atmel, onsemi / Fairchild. The claim appears:
  - on every product page (other makers' chips and passives included), in the "Why Buy from Mirai" block of `frontend/src/components/ProductDetailPage.jsx` (line ~485);
  - in 83 of 3,966 meta descriptions;
  - in the first FAQ answer of 53 of 53 IC/MCU/regulator pages.
  - **Proposal:** show it only on products from those four makers. The same block promises "100% Genuine Components … full traceability and zero counterfeits" and "Same-Day Dispatch"; keep those only if you can back them up.
- **Brand fields that contradict "everything is original":** 10 in-scope pages name UTC, HTC, HLF or "Various" (notes in §7).
- **Prices in meta descriptions:** 83 pages state a ₹ price while their `price` field is empty. They come from one template that also adds "Authorized distributor", e.g. LM358L-D08-T: "Buy LM358L-D08-T from Mirai Technologies Mumbai. Dual op-amp, 3V–32V, 1MHz GBW, DIP-. ₹3.50/pc. Authorized distributor. Fast pan-India delivery.".
- **Thin, duplicated text on IC/MCU/regulator pages:**
  - short descriptions average 27 words;
  - 53 of 53 have an identical short and long description;
  - `longDescription` is never rendered.
- **Probable factual errors:** in scope, see D6 (PCF85163, AT28C16). Out of scope (not on ZS-IC) but possibly wrong on the live site: NSIP83086CD: the page calls it an onsemi constant-current LED driver in DIP-8, but "NSIP" is not onsemi part naming.
- **Stock:** all 3,966 products say "In Stock". You confirmed this is correct, so it is not treated as a problem.

## 12. Files

- **`frontend/content/ic/_selection.json`:** every family with its classification, proposed URL, existing pages, score, batch, ZS-IC queries/regex/statistics and orderable part numbers by maker.
  - Starts with `_`, so the Phase 2 loader must skip it.
- **ZS-IC raw responses and per-part package/status tables:** in the session scratchpad only.
  - They are not committed because the repo is public and your brief forbids copying ZS-IC attribute tables.
  - Phase 3 takes packages, temperature ranges and status from maker documents.

**Next step:** approve this selection, or tell me what to change (including D2, D3, D4 or D8). After approval I do Phase 2 (page architecture, redirects, removing the fake rating), then write the 5 pilot pages for your review. No product page changes before that.
