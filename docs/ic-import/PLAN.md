# Mirai IC catalog + site SEO overhaul — working plan

Owner's instruction (2026-12-09): list all ZS-IC IC part numbers on the site without thin or
duplicate content, publish the IC pages as soon as possible, fix SEO/Core Web Vitals/thin content
site-wide, proofread and re-check in a loop, then deploy. The owner authorised going live
("proofread everything … then give it a go ahead").

Branch: `claude/wizardly-ptolemy-i313ay`. Deploy = merge into `main` and push (GitHub Actions →
Hostinger). Roll back with `git revert -m 1 <merge>` on `main` and push.

## Non-negotiable rules

1. **No fabrication.** No invented specs, prices, stock, ratings, reviews, test results, customer
   stories or "we tested" claims. Every technical fact on an IC page comes from the maker's
   datasheet (or errata/app note) and is listed in the page's `sources` with URL and revision.
2. **"Authorized distributor"** only for Texas Instruments, STMicroelectronics, Microchip/Atmel and
   onsemi/Fairchild (owner's list). Never for other makers.
3. **Stock/price:** owner said "everything is in stock" for the IC families; prices stay
   "request a quote". The 7.5-lakh part finder says "request a quote / we confirm availability",
   never "in stock".
4. **ZS-IC:** coverage reference and part-number list only. Keep only part number, maker and
   category. Never copy its text, descriptions, images, stock counts or attribute tables.
   ≥1.2 s between requests, cache in the scratchpad, stop on any error or 429. Raw responses are
   never committed.
5. **One page per base device (family)**, never per orderable part number.
6. **No thin or duplicate pages.** No page per part number for the 7.5 lakh list.
7. Every change is built, audited and proofread before deploy; fix → re-check until clean.

## Architecture decisions

- **All ~7.5 lakh ZS-IC IC part numbers → `/ic-part-search`** (one indexable page). Client-side
  search over sharded static JSON in `/parts-data/` (sharded by part-number prefix, loaded on
  demand, `X-Robots-Tag: noindex`). Result rows: part number, maker, category, link to the family
  page when one exists, "Request a quote" → `/contact?part=…&mfr=…`. No per-part URLs, so no thin
  pages, no hosting file-count problem, no extra JS on other pages.
- **IC family pages** (310 planned, `frontend/content/ic/_selection.json`): one JSON file per
  family in `frontend/content/ic/<id>.json`, rendered by a React page and by the prerender script
  from the same data. URL = `proposedUrl` from the selection file. Content: overview, key specs
  (datasheet-sourced), ordering-code decoder with every orderable part number from the makers'
  datasheets, pinout, design notes, alternatives, FAQs, sources, last-reviewed date. Schema:
  TechArticle + BreadcrumbList (no fake ratings, no zero prices).
- **Fact-check gate:** every number in a family JSON must be found in the cited datasheet text
  (`tools/factcheck_ic.py`); pages that fail are not published.
- **Performance:** take the 13 MB product list out of the main JS bundle (lazy per-category data,
  small summary for the navbar/city pages), lazy-load heavy routes, cache headers for hashed
  assets. Measure with Lighthouse before/after.
- **Structured data:** remove the hard-coded 4.5★/11-review `aggregateRating`; drop `price: 0`
  offers (no price → no Offer price).

## Steps (progress log at the bottom — tick as you go)

1. [x] Crawl all ZS-IC IC leaf categories (part number, maker, category) → validate counts.
2. [x] Baseline audit of the current build (titles, descriptions, canonicals, H1s, broken links,
       duplicates, thin pages, JSON-LD validity, sitemap) → `docs/ic-import/audit-baseline.md`.
3. [x] IC family page system: content schema, React page, prerender, routes, sitemap, redirects,
       hubs (category + maker links).
4. [x] Pilot family content: 78xx, LM358, NE555 (in place of PC817), ULN2003, TL431 (datasheets, fact-check).
5. [x] Part finder: data pipeline from the crawl, shards, page, RFQ prefill, noindex for data.
6. [x] Structured-data fixes (fake rating, zero prices) + Authorized Brands page limited to the
       four makers.
7. [x] Performance: data split, lazy routes, caching headers; Lighthouse before/after.
8. [x] QA loop: build, audit script, Playwright render checks, Lighthouse, proofreading. Repeat
       until clean.
9. [ ] Deploy 1 (merge to main), watch the Actions run, verify live URLs. Merged; upload blocked
       by the FTP login (see log).
10. [ ] Family batches 1–13 (25 each): research → write → fact-check → QA → deploy per batch.
11. [ ] Thin-content pass on existing pages (analysis first; enrich, consolidate or noindex with
        documented criteria; fix impossible parts such as 0402 180 µH inductors).
12. [ ] Meta title/description/keywords/canonical pass for all page types; sitemap accuracy.
13. [ ] Final report to the owner; delete the scheduled resume task.

## Progress log

- 2026-12-09: network access to maker sites approved; scheduled resume task created
  (every 3 h). Full ZS-IC crawl started (step 1).
- 2026-12-09: crawl finished: 767,882 IC products (101 categories; all 86 categories with a
  published total match it exactly, the 15 without one were paged to the end). After cleaning and
  de-duplication (same part number + maker): 754,984 part numbers from 352 makers in
  `frontend/content/ic/_parts.tsv.gz` (part number, maker, category only). Raw responses stay in
  the scratchpad, never in git.
- 2026-12-09: pilot pages done and fact-checked: 78xx, LM358, TL431, ULN2003, NE555. PC817 was
  replaced by NE555 because the PC817 makers' datasheet hosts were not reachable from the build
  environment; PC817 stays in the batch list.
- 2026-12-09: part finder live at /ic-part-search (prefix shards in /parts-data/, noindex header,
  quote links prefill the contact form). Per-part pages were not created (rule: one page per
  base device).
- 2026-12-09: structured data: removed the hard-coded 4.5★/11-review rating and ₹0 offers
  (product pages and 350 city ItemList entries); one JSON-LD block per type after hydration.
  Authorized Brands page limited to TI, ST, Microchip (incl. Atmel) and onsemi (incl. Fairchild);
  Infineon/IR, NXP, Vishay, Rohm and UTC listed as "other brands we supply".
- 2026-12-09: baseline audit findings (kept here instead of a separate file): 612 resistor URLs
  contained a raw "%" (Apache answers 400); 8 old URLs from Search Console fell back to the home
  page HTML with status 200; 13 legacy redirects took two hops; unknown URLs returned 200;
  17 titles were cut mid-phrase; 53 descriptions cut mid-word; 59 pairs of products shared a
  title; the schema logo URL did not exist; the favicon was the Vite default; 19 of 20 blog posts
  are template text (thin).
- 2026-12-09: fixes: "%" removed from resistor slugs (old form 301s); one generated block of
  server 301s from `src/data/legacyRedirects.json` (single hop, also used by the app);
  ErrorDocument 404 with a noindex app shell; unknown city pages 301 to /market-area;
  shared title/description fitting (`src/utils/metaFit.js`) for build and app; variant titles
  made unique; city descriptions rewritten as full sentences; brand logo, link-preview card,
  favicon and touch icon made from the existing navbar mark; "Buy Online" wording removed (the
  site takes quote requests). All 1,000 Search Console URLs now answer 200 directly or after one
  301, except /privacy-policy.php (no such page: 404).
- 2026-12-09: performance: main JS 14.5 MB → 0.66 MB (lazy routes, per-category product data,
  city data on demand), self-hosted fonts (no Google Fonts request), 1-year cache for hashed
  assets, HTML revalidated on every visit. Lighthouse mobile (simulated), live → new build:
  home 31 → 67 (FCP 15.8 → 2.7 s, LCP 17.8 → 5.5 s), resistor product page 48 → 66,
  NE555 guide 91, SEO 92 → 100. Remaining LCP cost is client-side rendering behind the loader;
  the next step would be server-side rendering or a static hero.
- 2026-12-09: deploy 1: main fast-forwarded to d2de35e. The "Deploy to Hostinger" run built and
  packaged the site (62 MB zip), but the FTP upload failed twice with "530 Login incorrect": the
  FTP_* secrets in GitHub no longer match the Hostinger FTP account (last good deploy 2026-11-03).
  Nothing was uploaded; production is unchanged. Owner action: update FTP_PASSWORD (and
  FTP_USERNAME / FTP_SERVER if they changed) under GitHub Settings → Secrets and variables →
  Actions, then re-run the workflow. Not retried further, to avoid a login lockout.
- 2026-12-09/10: family batch 1 (18 pages, each from the makers' datasheets and fact-checked
  line by line): LM324, LM339, LM393, LM317, LM2596, 1117 LDOs (LM1117/NCP1117/LD1117),
  74HC595, CD4011B, CD4017B, CD4051B, TL494, UC3842-5, MAX232/MAX202/ST232, PCF8574/PCF8574A,
  IR2110/IR2113, MOC3020M-MOC3023M, 24C01-24C16 EEPROMs (AT24C/M24C/CAT24C) and
  AT89S51/AT89S52. 23 family pages in all; 13 old product URLs folded into them with single-hop
  301s (L7824CV, LM358LD08T, ULN2003LD16T, ULN2003D, LM2902DT, LM339LD14T, LM2596R-5 ×2,
  CD4011BE, CD4051BE, MOC3023M, AT24C16, AT89S52-24PU). "Authorized" appears only next to the
  four authorized makers (the IR2110 page, Infineon only, makes no such claim); other makers'
  parts "have their own datasheets, which are not covered here". Own calculations are labelled
  "(our arithmetic)".
- 2026-12-10: part finder: each family has an optional search term; the part count comes from
  the ZS-IC list, and the search link is hidden when no part matches (MOC302x: optocouplers are
  not in the IC list).
- 2026-12-10: application pages: MOC3021 was shown as a mains opto-isolator for zero-cross
  detection; corrected to its real role (random-phase triac driver). BOM category links fixed.
- 2026-12-10: product pages: "Authorized distributor" wording (meta descriptions, FAQ answers,
  badge) now appears only for TI, ST, Microchip/Atmel and onsemi/Fairchild parts; 46 other-brand
  products say "supplying electronic components since 1999" instead. The Excel brief's titles
  and descriptions were cut mid-word at 28/35 characters ("8KB Flas", "built-in crysta"):
  52 titles and 40 descriptions finished from each product's own text; the "₹—/pc." placeholder
  removed from 3 descriptions.
- 2026-12-10: QA: 4,193 pages pass the meta audit (titles 25-65 chars, descriptions 70-165, no
  duplicates, canonicals present); 303,141 internal links across 8,384 HTML files, none broken;
  all 23 family pages and sample pages load in Chromium against Apache with the real .htaccess
  with no console errors; new 301s verified.
- 2026-12-10: Excel brief specs checked against the makers' datasheets. Corrections live in
  `frontend/content/product-fixes.json` (generator kept in the session scratchpad; applied by
  build_products.mjs). 25 products are checked line by line and show "Specifications checked
  against the <maker> datasheet <title> (<doc>, <rev>) on <date>" with a link (TI 13, ST 4,
  onsemi 3, Microchip/Atmel 3, Renesas 1, plus MJE2955T citing both onsemi and ST). Examples of
  brief errors fixed: UA741CP GBW not in TI's sheet; OP07CP offset/drift; ADS1230IPW is TSSOP-16;
  CD4060BL outputs; ULN2804A is the 6-15 V CMOS version; P55NF06 is 50 A; AT28C16 is 24-pin with
  hardware-only write protection; ICL8038 FM sweep is 35:1 typical and the part is obsolete;
  FL7733A input range/topology/protections; MJE2955T fT and temperature. 13 more products had
  unsupported claims removed without a datasheet in hand (no note shown). 31 products are from
  makers whose sites could not be reached here (Vishay, Nexperia/NXP, ADI/Maxim, Infineon,
  Toshiba, WCH, Everlight, Power Integrations, Cirrus, Megawin, DOINGTER, UTC, generic) and stay
  as briefed.
- 2026-12-10: alternatives: links to parts rated for less voltage than the part itself removed
  (IRFP460 on STW4N150/DOPF20N65/K1500, MJE2955T on A7847); no self-links; the box is hidden when
  nothing in it has a page.
- 2026-12-10: 11 brief products moved out of the wrong category with single-hop 301s (owner had
  approved the four non-ICs): MB6S, BYQ28E200 → /product/diode/; Si2302, DOPF2N65C, F4N65 →
  /product/mosfet-transistor/; CD4001BE, HEF4081BP, ULN2804A, EL817C → /product/integrated-circuit/;
  LM2576ADJ → /product/voltage-regulator/; A7847 → /product/transistor/. Still miscategorized for
  want of a category: BT139, 16TTS12, 40TPS12 (thyristors), 20D511K (varistor), NTC10D11
  (thermistor); IGBTs sit under MOSFETs.
- 2026-12-10: "authorized" claims limited to TI, ST, Microchip and onsemi site-wide: 50 city
  pages had claimed authorized status for Infineon, NXP and Vishay (and Infineon "authorized
  channels" for IGBTs); category metas said "Authorized stockist of" resistors, inductors,
  connectors, switches and relays; distributor pages called every listed maker a franchised
  line. Unsourced market statistics ("₹1.5 lakh crore… ELCINA 2024", "₹3,000 crore") and the
  "30+ professionals, 100+ manufacturers" line removed from the city template.
- Open: deploy (FTP secrets); thin template blog posts; thyristor/protection-device category.
