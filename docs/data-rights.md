# Data rights register

Every dataset the server serves has an entry here and in `src/core/rights.json` (the machine copy; a test fails if the two disagree).
In production a tool reading a dataset whose status is not `cleared` or `cleared_pending_legal_view` answers `data_unavailable`; in development it answers with a warning.

**Bases:** `open_licence`, `cdr_rule`, `written_permission`, `own_words_facts`, `link_only` (a source we only link to and never store; see `openspec/changes/switch-to-index-only`). **Statuses:** `cleared`, `cleared_pending_legal_view` (served, but blocks public listing), `pending`, `refused`, `withdrawn`.

Licence-heavy and regulated areas (domestic course facts, VTAC and VCAA data, home loans) are index-only since 27 Nov 2026: Ask Righto stores nothing from those sources, so there are no permission requests to send.

## energy-plans

- Owner: Australian Energy Regulator (Consumer Data Right product reference data)
- Basis: `cdr_rule`
- Status: `cleared`
- Review by: 2027-02-01
- Evidence: https://www.aer.gov.au/energy-product-reference-data (read 2026-11-11). CDR Rules rule 2.6: a data holder must not restrict use of disclosed product data. Only the Feb 2020 version of the rule was read; confirm it is unchanged.
- Condition: The Energy Made Easy and Victorian Energy Compare websites are not scraped; the API only.
- Condition: Links to Energy Made Easy and to retailer websites are links only: those pages are not fetched, read or stored by the server.
- Condition: Distributor and retailer meter data request pages and the AEMC rule on access to data are linked and paraphrased; nothing is stored from them but the link, the check date and a one-line note.
- Condition: A household's own interval readings, if supplied, are read for that request only: never stored or logged, with the NMI and meter serial dropped. They are the person's own data, not a dataset.

## cricos-register

- Owner: Australian Government Department of Education (CRICOS, on data.gov.au)
- Basis: `open_licence`
- Status: `cleared`
- Review by: 2027-08-01
- Evidence: https://data.gov.au/ (read 2026-11-12). CRICOS dataset published under CC BY 2.5 AU. Names, providers, codes and locations only; no ATARs.
- Attribution: Course names, codes and locations: CRICOS, Australian Government Department of Education, via data.gov.au, licensed CC BY 2.5 AU.

## intl-courses

- Owner: Australian Government Department of Education (CRICOS, on data.gov.au)
- Basis: `open_licence`
- Status: `cleared`
- Review by: 2027-08-01
- Evidence: https://data.gov.au/ (read 2026-11-12). CRICOS dataset published under CC BY 2.5 AU. Same source as the cricos-register entry; here used for fees, durations and locations of courses for international students. Which fields the file holds is confirmed in docs/cricos-columns.md once a real file is opened.
- Attribution: Course names, codes, fees, durations and locations: CRICOS, Australian Government Department of Education, via data.gov.au, licensed CC BY 2.5 AU. Fees are indicative.
- Condition: Fees shown as indicative, as published, with the file date.
- Condition: No English, entry-requirement, scholarship or intake facts are stored.

## admissions-links

- Owner: VTAC, UAC and QTAC, and the certificate authorities VCAA, NESA, the ACT Board of Senior Secondary Studies and QCAA (official admissions pages)
- Basis: `link_only`
- Status: `cleared`
- Review by: 2027-02-01
- Evidence: https://www.vtac.edu.au/copyright.html (read 2026-11-12). VTAC terms allow personal non-commercial use only and ban extraction without written permission. So Ask Righto stores and copies nothing from VTAC or VCAA: it only links to the pages and tells the user's own assistant what to read. On 28 Nov 2026 the device session read the terms: UAC, QTAC and NESA allow personal reading and a single personal copy and ban reproduction without written permission (https://uac.edu.au/about/privacy-legal, https://www.qtac.edu.au/legal-privacy-policies/, https://www.nsw.gov.au/education-and-training/nesa/copyright); the ACT government site is CC BY 4.0 (https://www.act.gov.au/copyright). QCAA's terms were not read (bot check). Links only and our own checklist wording fit all of them.
- Condition: Links and reading checklists only; no figure, date or rule from these pages is stored, cached or logged.
- Condition: Facts the assistant reads are quoted with the page link and time read, labelled as read by the assistant, and never sent back to or stored by the server.
- Condition: The assistant never gets past a bot check or login.
- Condition: Links are checked with `npm run sources:check`; the entries are marked unconfirmed until a person has opened each one.
- Condition: Still to read: QCAA terms (the site blocks plain reads) and the ACT BSSS page's own exceptions.

## cdr-banking-links

- Owner: Consumer Data Right Register and Data Standards Body (CDR banking product data)
- Basis: `link_only`
- Status: `cleared`
- Review by: 2027-02-01
- Evidence: https://www.cdr.gov.au/ (read 2026-11-27). Ask Righto stores no lender product data and does not fetch it. It links to the CDR Register and Standards and describes the object structure in its own words, from a real run of 12 lenders on 17 Nov 2026.
- Condition: No lender product, rate or fee is stored, cached or logged by the server.
- Condition: Figures the assistant fetches are quoted with lender, product link and time fetched, labelled as read from the lender, never sent back to the server.
- Condition: General information only: no ranking, suitability, approval or switching advice.

## cdr-banking-live

- Owner: Australian banks and other data holders (CDR banking product reference data), via the CDR Register
- Basis: `cdr_rule`
- Status: `cleared_pending_legal_view`
- Review by: 2027-02-01
- Evidence: https://www.cdr.gov.au/ (read 2026-11-27). Product reference data is public by Consumer Data Right rule. The proxy passes each request through to the lender's own public endpoint and stores nothing.
- Condition: Pass-through only: nothing from a lender response is stored, cached (beyond the in-memory Register brand list) or logged.
- Condition: Lender base URIs must be https, public hosts; redirects refused; responses capped at 2 MB.
- Condition: Figures are quoted with lender, product link and time fetched. General information only: no ranking, suitability, approval or switching advice.
- Condition: Credit legal view outstanding (AGENTS.md rule 5): public listing is blocked until it is recorded.

## health-cover-products

- Owner: Commonwealth Ombudsman (PrivateHealth.gov.au dataset, on data.gov.au)
- Basis: `open_licence`
- Status: `cleared_pending_legal_view`
- Review by: 2027-08-01
- Evidence: https://data.gov.au/data/dataset/private-health-insurance (read 2026-11-17). Dataset record and resource pages show Creative Commons Attribution 3.0 Australia, owned by the Ombudsman, monthly ZIP. No file has been opened yet; the ZIP's Readme.txt may add attribution wording. The privatehealth.gov.au site terms are unread.
- Attribution: Private health insurance product data: Commonwealth Ombudsman (PrivateHealth.gov.au), via data.gov.au, licensed CC BY 3.0 AU.
- Condition: Dataset only: the privatehealth.gov.au website is never scraped, framed or fetched.
- Condition: Results say the data covers products in the Ombudsman's file, not all funds or the whole market.
- Condition: Legal view outstanding (roadmap Phase 0): information-only comparison, Australian Consumer Law wording, tax agent services, privacy.

## health-cover-rates

- Owner: Australian Taxation Office and Department of Health, Disability and Ageing (rebate, Medicare levy surcharge and Lifetime Health Cover pages)
- Basis: `own_words_facts`
- Status: `cleared_pending_legal_view`
- Review by: 2027-04-01
- Evidence: https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/private-health-insurance-rebate/income-thresholds-and-rates-for-the-private-health-insurance-rebate (read 2026-11-17). Thresholds and rates re-keyed as numbers with source links; no page text copied. The ATO and Department of Health reuse licence has not been confirmed.
- Condition: Rows carry the source page's updated date, effective dates and status; a proposed change is never used in a figure.
- Condition: Reviewed each 1 April and 1 July.
- Condition: Licence of the ATO and Department of Health pages to be confirmed.

## career-outcomes

- Owner: Jobs and Skills Australia (employment projections, jobsandskills.gov.au)
- Basis: `open_licence`
- Status: `cleared_pending_legal_view`
- Review by: 2027-08-01
- Evidence: https://www.jobsandskills.gov.au/copyright-and-disclaimer (read 2026-11-18, page last modified 19 May 2025): site content is under CC BY 4.0 except third-party content, the Commonwealth Coat of Arms, trade marks and images; required attribution "© Commonwealth of Australia". The workbook carries no licence text of its own. Also https://www.jobsandskills.gov.au/data/employment-projections (read 2026-11-18): May 2025 to May 2035 projections, indicative, not reflecting generative AI. The earlier `labourmarketinsights.gov.au` site named in planning does not exist (no DNS record on 18 Nov 2026); the data.gov.au copies are frozen (CC BY 2.5 AU, last updated Aug 2023) and are not used.
- Attribution: Employment projections: Jobs and Skills Australia, © Commonwealth of Australia, licensed CC BY 4.0.
- Condition: Only the employment projections workbook is loaded. The OSCA and ANZSCO profile workbooks are ABS-derived and need ABS credit and their own review before use.
- Condition: JSA pages are linked, never framed, altered or reformatted on another site.
- Condition: Results carry the projections' own caveat: indicative, and not reflecting generative AI.
- Condition: Legal view outstanding (roadmap Phase 0): information-only use, JSA's no-warranty disclaimer.

## aer-benchmarks

- Owner: Australian Energy Regulator (Simple electricity and gas benchmarks, analysis by Frontier Economics, aer.gov.au)
- Basis: `open_licence`
- Status: `cleared_pending_legal_view`
- Review by: 2027-08-01
- Evidence: https://www.aer.gov.au/about/policies/disclaimer-copyright (read 2026-11-18): all material on the AER website is under CC BY 4.0, except the Coat of Arms, AER logos, content supplied by third parties and material where it is expressly stated otherwise. Attribution "Source: AER © Commonwealth of Australia"; if modified, "Source: Based on AER data". The workbook states no exception. Also https://www.aer.gov.au/documents/frontier-economics-simple-electricity-and-gas-benchmarks-june-2021 (read 2026-11-18): "Simple electricity and gas benchmarks - published December 2020. Updated June 2021 for postcodes" (XLSX). Frontier Economics did the analysis for the AER. No newer edition was found on 18 Nov 2026. The AER must update the benchmarks at least every three years under the National Energy Retail Rules, so a newer edition may be published; the loader is re-run if so.
- Attribution: Source: AER © Commonwealth of Australia, simple electricity and gas benchmarks (analysis by Frontier Economics), CC BY 4.0. Values re-keyed unchanged.
- Condition: Only the benchmark values and the postcode-to-zone lists are loaded, re-keyed unchanged. The workbook is not committed or republished; test fixtures are synthetic.
- Condition: Results call the figure typical household use for that zone and size, never the person's own, and carry the release date (December 2020, postcodes June 2021).
- Condition: Frontier Economics authored the analysis and the AER publishes it under the site licence; the legal view should note that.
- Condition: Legal view outstanding (roadmap Phase 0): information-only use.

## aemo-material

- Owner: Australian Energy Market Operator (AEMO)
- Basis: `open_licence`
- Status: `cleared`
- Review by: 2027-11-20
- Evidence: https://www.aemo.com.au/privacy-and-legal-notices/copyright-permissions (read 2026-11-20): AEMO's copyright permissions statement, pasted into the project thread by Iven on 20 Nov 2026: AEMO gives general permission for anyone to use AEMO Material for any purpose, with accurate and appropriate attribution to the material and to AEMO as author, and no specific permission is needed. Confidential documents and reports commissioned by others are not AEMO Material. The page address was confirmed by Iven on 20 Nov 2026 (the assistant could not fetch the page itself).
- Attribution: Meter data file rules and stream codes follow AEMO's Meter Data File Format Specification NEM12 & NEM13 and National Metering Identifier Procedure; distributor names follow AEMO's NMI allocation list. Source: AEMO.
- Condition: Only AEMO Material is used: the published NEM12/NEM13 specification, the NMI Procedure and the NMI allocation list. Confidential documents and reports commissioned by another body are not used.
- Condition: What we take is rules and names, written in our own words and code (record types, stream suffix meanings, interval lengths, distributor names). No AEMO document or table is copied into the repo or the product.
- Condition: Attribution is kept where the material is used: the readings docs and the readings tool's source name say AEMO is the author, and the recipe cites the document and edition it follows.
- Condition: The household's own readings file is the person's data, not AEMO Material, and is handled as the energy-plans entry says.

## vce-scaling

- Owner: VTAC (ATAR scaling reports)
- Basis: `written_permission`
- Status: `withdrawn`
- Review by: 2027-02-01
- Evidence: https://www.vtac.edu.au/copyright.html (read 2026-11-12). Withdrawn 27 Nov 2026: Ask Righto no longer stores scaling data or asks VTAC for permission. It links to the most recent scaling report (see admissions-links). Kept so the register shows the decision and so nothing registers this dataset again.
- Condition: Never stored. Links only.

## course-link-index

- Owner: Monash University, UNSW Sydney and the University of Technology Sydney (each from its own published international course guide); the University of Melbourne (from its own public course pages and sitemap); Queensland University of Technology (from its own published international study guide, checked against its active courses list); La Trobe University (from its own public handbook pages); the University of Queensland (from its own public program pages and sitemap); RMIT University (from its own public program pages and sitemap)
- Basis: `own_words_facts`
- Status: `cleared_pending_legal_view`
- Review by: 2027-08-01
- Evidence: https://www.monash.edu/study/courses/find-a-course (read 2026-12-04). Monash 2027 International Undergraduate Course Guide (PDF supplied by Iven; the public download link was not recorded). It prints COURSE CODE beside CRICOS CODE for 55 courses; only those identifier pairs are read.
- Evidence: https://www.unsw.edu.au/content/dam/pdfs/future-students/2027-INT-Guide.pdf (read 2026-12-05). UNSW 2027 International Student Guide. Its table prints program code beside CRICOS code (258 courses); only those identifier pairs are read.
- Evidence: https://uts.edu.au/for-students/admissions-entry/how-to-apply/international-applicants/international-guides-and-brochures/contentassets/utsi-listing-grid-international-undergraduate-course-summary-table.pdf (read 2026-12-05). UTS 2027 International Undergraduate Course Summary Table. It prints course code beside CRICOS code (52 distinct undergraduate courses); only those identifier pairs are read.
- Evidence: https://study.unimelb.edu.au/sitemaps/find-a-course.xml (read 2026-12-06). University of Melbourne: no guide pairs the codes. The official sitemap lists the course pages (robots.txt allows /find/); 68 course pages were read in a real browser and printed the course code and CRICOS code together; 196 more courses are paired only by exact, unique name match to a sitemap page (page not read). Only course codes, CRICOS codes, names and page paths are kept. The structure note was written from https://study.unimelb.edu.au/study-with-us/the-melbourne-curriculum and the nurse, lawyer and doctor pages under https://study.unimelb.edu.au/find/pathways/ (read 2026-12-06).
- Evidence: https://www.qut.edu.au/about/governance-and-policy/handbooks-course-lists-and-award-abbreviations/active-courses-list (read 2026-12-06). QUT 2027 International Study Guide (PDF supplied by Iven; the public download link was not recorded) prints course code beside CRICOS code (120 distinct pairs); only those identifier pairs are read. QUT's active courses list (263 courses; course code, title, CRICOS status; read in a real browser) is the cross-check: 111 pairs kept, the rest reported. Each kept course page was opened in a real browser and its source held both codes (110 of 111; one double degree has no page link).
- Evidence: https://handbook.latrobe.edu.au/sitemap.xml (read 2026-12-07). La Trobe University: no pairing guide was available. The handbook's robots.txt allows all; 451 of the 550 handbook course codes for 2027 that could carry a CRICOS code were read by a plain HTTP script 5.2 seconds apart (a handbook page's data holds the CRICOS code); 232 courses are kept where the CRICOS code is a live La Trobe course. The course page slugs on www.latrobe.edu.au (crawl delay 5 seconds) were checked in a real browser: 104 stayed at their address with a title equal to the course name. Only course codes, CRICOS codes, names and page slugs are kept.
- Evidence: https://study.uq.edu.au/sitemap.xml (read 2026-12-08). University of Queensland: no pairing guide (its international guide carries no codes). Its sitemap lists 349 program pages; robots.txt does not disallow /study-options/programs and sets no crawl delay; each page was read by a plain HTTP script 3.2 seconds apart (the page prints the program code and the CRICOS code); 299 courses are kept where the CRICOS code is a live UQ course. Only program codes, CRICOS codes, names and page paths are kept.
- Evidence: https://www.rmit.edu.au/sitemap.xml (read 2026-12-08). RMIT University: no pairing guide (its HE course list is fee bands only). Its sitemap lists 311 program pages (excluding online and skill sets); robots.txt sets no crawl delay and disallows /search?* and /archived/programs/, neither of which was touched; each page was read by a plain HTTP script 3.2 seconds apart (the plan table prints 'CRICOS <code>' per plan); 296 courses are kept where the CRICOS code is a live RMIT course. Only plan codes, CRICOS codes, names and page paths are kept.
- Condition: Decision of Iven, 6 Dec 2026: store the mapping from CRICOS course code to each university's own course code as an index of identifiers and URL inputs only.
- Condition: Only the CRICOS course code, the university's course code and the course name (as printed, completed from the CRICOS name where the printed line wrapped) are stored. No guide text, no PDF, no fee, score, entry or prerequisite fact.
- Condition: The pairs come from each university's own published guide for the edition named in the data file's header; the file records the source name, edition, read date and generation date.
- Condition: Re-read on 6 Dec 2026: the extracted text of the three guides holds no copyright, reproduction or licence notice (UNSW's carries only a disclaimer that programs and fees can change); the robots.txt files of the three universities allow the pages the links point at. Re-read the guides' terms before each yearly rebuild.
- Condition: Links built from the index are links only: the server never fetches or reads the university page; the user's own browsing assistant does.
- Condition: The legal view on holding identifier pairs read from a university's guide is still open. If it says no, delete the file for that provider; the tools then fall back to the provider link.
- Condition: University of Melbourne pairs read from its own pages: a row paired by name only is labelled a candidate until its page is read; the structure note carries no figure and names the pages it comes from. Only Melbourne's robots.txt was read on 6 Dec 2026; its website terms page was not read, which is noted for the legal view.
- Condition: QUT: pairs come from QUT's own guide and active list; QUT College courses (another provider) are excluded; QUT's website terms were not read, only its robots.txt, which is noted for the legal view.
- Condition: La Trobe: pairs come from La Trobe's own handbook pages; its website terms were not read, only robots.txt (handbook: allow all; www: crawl delay 5), noted for the legal view.
- Condition: UQ: pairs come from UQ's own program pages; its website terms were not read, only robots.txt, noted for the legal view.
- Condition: RMIT: pairs come from RMIT's own program pages; its website terms were not read, only robots.txt, noted for the legal view.
