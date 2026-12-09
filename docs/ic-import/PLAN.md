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

1. [ ] Crawl all ZS-IC IC leaf categories (part number, maker, category) → validate counts.
2. [ ] Baseline audit of the current build (titles, descriptions, canonicals, H1s, broken links,
       duplicates, thin pages, JSON-LD validity, sitemap) → `docs/ic-import/audit-baseline.md`.
3. [ ] IC family page system: content schema, React page, prerender, routes, sitemap, redirects,
       hubs (category + maker links).
4. [ ] Pilot family content: 78xx, LM358, PC817, ULN2003, TL431 (datasheets, fact-check).
5. [ ] Part finder: data pipeline from the crawl, shards, page, RFQ prefill, noindex for data.
6. [ ] Structured-data fixes (fake rating, zero prices) + Authorized Brands page limited to the
       four makers.
7. [ ] Performance: data split, lazy routes, caching headers; Lighthouse before/after.
8. [ ] QA loop: build, audit script, Playwright render checks, Lighthouse, proofreading. Repeat
       until clean.
9. [ ] Deploy 1 (merge to main), watch the Actions run, verify live URLs.
10. [ ] Family batches 1–13 (25 each): research → write → fact-check → QA → deploy per batch.
11. [ ] Thin-content pass on existing pages (analysis first; enrich, consolidate or noindex with
        documented criteria; fix impossible parts such as 0402 180 µH inductors).
12. [ ] Meta title/description/keywords/canonical pass for all page types; sitemap accuracy.
13. [ ] Final report to the owner; delete the scheduled resume task.

## Progress log

- 2026-12-09: network access to maker sites approved; scheduled resume task created
  (every 3 h). Full ZS-IC crawl started (step 1).
