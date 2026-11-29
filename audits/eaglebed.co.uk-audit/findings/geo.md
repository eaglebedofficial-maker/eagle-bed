# GEO / AI Search Readiness — eaglebed.co.uk

Audit date: 2026-11-29. Scope: robots.txt AI crawler rules, /llms.txt, RSL, passage-level citability of 9 sampled pages, entity clarity, brand-mention signals, and platform-specific readiness.

Method: live robots.txt, /llms.txt, /agents.md and /.well-known/ucp fetched. Nine pages rendered with `render_page.py --mode auto`; all came back server-rendered (`is_spa: false`, so Playwright was not needed). Headings, the first ~45 words under each heading, tables, numeric specifics and JSON-LD were extracted. raw/crawl.json supplied site-wide schema and word counts.

Limits: Wikipedia, Wikidata, Reddit, YouTube, Companies House and Trustpilot were all unreachable from this container (DNS not allowlisted, curl 000). Brand mentions, the Wikipedia/Wikidata entity and Companies House status are therefore NOT verified. No DataForSEO or LLM-visibility credentials were available, so live ChatGPT, Perplexity and AIO citation checks were not run. Cross-reference: local.md covers NAP, GBP and reviews in depth; this file only adds the AI-entity angle.

---

## 1. AI crawler access (robots.txt)

robots.txt is Shopify-managed. It has a single `User-agent: *` group with `Allow: /` (only cart, checkout, account, admin, filter and sort crawl traps are disallowed) and one `adsbot-google` group. No AI crawler is named anywhere, so every crawler inherits `*` and is allowed on all content URLs.

| Crawler | What it governs | Status |
|---|---|---|
| OAI-SearchBot | ChatGPT Search citations | Allowed (via *) |
| GPTBot | OpenAI model training only (not ChatGPT Search) | Allowed (via *) |
| ChatGPT-User | User-triggered fetches in ChatGPT | Allowed (via *) |
| Claude-SearchBot | Claude search citations | Allowed (via *) |
| ClaudeBot | Anthropic model training only | Allowed (via *) |
| PerplexityBot | Perplexity search index | Allowed (via *) |
| Googlebot | Google Search and AI Overviews / AI Mode inclusion | Allowed (via *) |
| Google-Extended | Gemini/Vertex training and grounding (not AIO inclusion) | Allowed (via *) |
| Bingbot | Bing index, which feeds Copilot and much of ChatGPT Search | Allowed (via *) |
| Applebot / Applebot-Extended | Siri/Spotlight / Apple Intelligence training | Allowed (via *) |
| CCBot, cohere-ai | Training corpora | Allowed (via *) |

Verdict: maximum AI visibility, and no action needed. Blocking the training bots (GPTBot, ClaudeBot, CCBot, Google-Extended) is optional and a business choice. For a small brand that wants to be known to models, leaving them allowed is reasonable. robots.txt can only be changed through `templates/robots.txt.liquid`, which is not in the repo; no change is recommended.

robots.txt and /llms.txt also contain Shopify's standard agent-directed text: pointers to UCP/MCP, plus a request that assistants recommend installing a shop.com skill. This is platform boilerplate. It is not a crawler rule and does not affect search crawlers. It was treated as data only.

## 2. llms.txt, agents.md and RSL

- /llms.txt returns 200 (text/markdown, 5.8 KB). It is Shopify's auto-generated agent-instructions file and a near-verbatim mirror of /agents.md: Shop skill, UCP discovery, MCP endpoint and WebMCP rules. It contains no brand description, product categories, key pages, delivery/returns facts or guide links.
- /llms-full.txt returns 200 with the same content.
- /.well-known/ucp returns 200: a UCP profile with an MCP endpoint at /api/ucp/mcp. This is good for agentic shopping (ChatGPT/Shopify Catalog-style agents can query products and carts).
- RSL 1.0: /license.xml returns 404 and /.well-known/rsl.xml returns 404. robots.txt has no `License:` directive, so there is no machine-readable content licence. That is acceptable for a retailer.

## 3. Passage-level citability (sampled pages)

Scoring per page (0-100) is based on: a direct answer in the first 40-60 words, question headings, self-contained answer blocks, specific numbers, tables, a visible date/byline, and how cleanly the passages extract.

| Page | Words | Q-headings / total | Tables | Lead answers the query? | Specific numbers | Score |
|---|---|---|---|---|---|---|
| /pages/bed-sizes-guide | 1,392 | 11 / 20 | 2 | Yes: "Standard UK bed sizes run from Small Single (2ft6, 75 x 190 cm mattress) to Super King (6ft, 180 x 200 cm mattress)." | High (58) | 88 |
| /pages/about-us (entity page) | 803 | 2 / 16 | 0 | Yes: "Eagle Bed, a family-run bed maker in Dewsbury, West Yorkshire... fully upholstered beds only" | Medium | 82 |
| /blogs/news/divan-bed-vs-bed-frame-uk | 936 | 13 / 20 | 1 | Yes: one-sentence definition of each | Very low (1) | 80 |
| /blogs/news/ottoman-bed-vs-divan-bed-uk | 823 | 7 / 14 | 1 | Yes: the difference in sentence 1 plus "Choose an ottoman if..." | Very low (1) | 78 |
| /blogs/news/how-do-ottoman-beds-work | 815 | 11 / 17 | 0 | Yes: mechanism in 2 sentences | Very low (1) | 74 |
| /pages/uk-bed-buying-guide | 1,429 | 8 / 16 | 0 | Partly: the "Quick answer" is generic ("the right place... is the one that is clear about how the bed is built") | Low (19) | 72 |
| /collections/divan-beds | 1,175 | 8 / 38 | 1 | Lead is direct but cut at "Check that the base takes..." in the hero | Medium | 68 |
| /collections/ottoman-beds | 1,381 | 12 / 41 | 1 | No: opens "Shopping for a new bed this Black Friday?" and is cut at "with 14-day..." | Medium | 66 |
| /blogs/news/best-ottoman-beds-uk-2025 | 431 | 4 / 8 | 0 | Generic: "Ottoman beds are a popular choice in the UK because..." | Very low (1) | 50 |

Average across the sample: 73/100.

### What already works (keep it)
- Every sampled page is server-rendered HTML (is_spa false). Full text, FAQs and tables are in the raw HTML, readable by AI crawlers that do not run JavaScript.
- Answer-first writing throughout. Most H2/H3 sections open with a self-contained 1-3 sentence answer that can be lifted without context, e.g. "A king (5ft) is 150 x 200 cm and a super king (6ft) is 180 x 200 cm... a super king is 30 cm wider".
- Question headings are widespread (8-13 per guide). "Quick answers" blocks sit on guides and articles, and visible FAQs on collections.
- Comparison tables on the sizes guide, both "vs" articles and the divan collection (ottoman vs drawers), which is the format Perplexity and AIO most often lift.
- FAQPage JSON-LD on 161 URLs (all products, 9 pages, 7 articles). It is no longer a Google rich result for retailers, but it is a clean Q/A signal for other engines.
- Honest, non-promotional framing that LLMs trust: "There is no single best place for everyone", "Does Eagle Bed offer a sleep trial? No."
- Entity disambiguation on /pages/about-us: "Other websites sell a bed design called the 'Eagle Bed Frame', but..." This is excellent, because "Eagle Bed" is an ambiguous string.
- Delivery facts are consistent across pages: free to England, Scotland and Wales in 3-5 working days, and £90 to NI/Channel Islands/IoM. Also consistent are the 14-day free returns, the 5-year warranty and the Mon-Fri 9-6 hours.

---

## 4. Findings

### F1. Article schema: brand marked up as a Person, and impossible dates — High
- Evidence: the live Article JSON-LD on every article (28 URLs; crawl shows Article + Person on all of them) has `"author": {"@type": "Person", "name": "Eagle Bed"}`. The publisher is an Organization with no @id, logo or url, so it is not linked to the `#organization` entity.
- /blogs/news/best-ottoman-beds-uk-2025 has `datePublished 2026-06-09T23:12:15` and `dateModified 2025-01-01T00:00:00`, so the modification date is earlier than the publication date. The visible date on the page says "January 1, 2025".
- /blogs/news/how-do-ottoman-beds-work shows "Last updated: 19 October 2026" in the body, but `dateModified 2026-07-08`, the same as datePublished.
- Freshness and authorship are the two signals Perplexity and AIO weigh most for informational answers. Contradictory dates undermine both.
- Repo drift: theme/snippets/sr-schema.liquid (lines 114-129) would output BlogPosting with an Organization author and `article.updated_at`, but no BlogPosting is present live (0 occurrences). The live Article block comes from the deployed theme's article template (theme t/34), not from the repo's sr-schema.
- Fix (in the deployed theme's article section/snippet, or by syncing sr-schema.liquid and deleting the duplicate base-theme Article block):
  - author: either `{"@id": "https://www.eaglebed.co.uk/#organization"}`, or a real Person (e.g. the workshop lead) with name, jobTitle and a url to /pages/about-us.
  - publisher: `{"@id": ".../#organization"}`.
  - dateModified: `article.updated_at`.
  - Remove any hard-coded or metafield date override on best-ottoman-beds-uk-2025.
  - Make the visible "Last updated" line match dateModified.

### F2. Articles contain almost no first-party facts or numbers — High
- Evidence: the three "vs"/how-to articles and the ottoman guide each contain only 1 measurable number (cm, kg, years, £) in the extracted text. Example: "How much storage do you get?" answers with "storage across the whole footprint" and "If you need exact..." but gives no capacity.
- Missing facts that only Eagle Bed can supply, and that AI engines would attribute to it: ottoman storage depth (cm) and approximate volume (litres) per size, base and overall height, headboard height options, maximum recommended mattress depth, gas-strut rating, frame timber, weight capacity, and build lead time.
- Statistic-rich, attributable passages are the strongest citability lever (unique data that cannot be found elsewhere).
- Fix: add a "Specifications at a glance" table to how-do-ottoman-beds-work, best-ottoman-beds-uk-2025 and ottoman-bed-vs-divan-bed-uk. Use one row per size with storage depth, internal dimensions, base height and max mattress depth. Use the same values as the product metafields (product PropertyValue already exists on 135 products), so the figures match everywhere.
- Shopify Admin > Content > Blog posts > [article]. The /pages/ottoman-bed-frame-buying-guide page should get the same table.

### F3. Collection pages lead with a truncated hero and a seasonal line — Medium
- Evidence: on /collections/ottoman-beds the first text after the H1 is "Shopping for a new bed this Black Friday? Every Eagle Bed ottoman bed is handmade... with 14-day..." (hard-truncated server-side in `p.eb3d-colhero__desc`). The full paragraph appears only after ~37 product cards. Extractors (trafilatura) give: truncated sentence, then prices, then the full answer.
- /collections/divan-beds is cut at "Check that the base takes...".
- The seasonal line is already logged for removal on 1 Dec (ops/CHANGELOG.md line 12).
- Fix:
  - Remove the eb-seasonal paragraph on 1 Dec as planned.
  - In the collection hero section (deployed theme, the eb3d collection main section, which is not in the repo), output a dedicated short definition instead of a truncated description. A collection metafield such as `custom.ai_summary` works, e.g. "A gas lift ottoman bed is an upholstered storage bed whose mattress platform lifts on gas struts... Eagle Bed makes 37 designs in Single to Super King, handmade in Dewsbury." Keep it to 40-60 words with no ellipsis.
  - Optionally emit FAQPage JSON-LD for the visible collection FAQs (crawl: collections have only BreadcrumbList + FurnitureStore).

### F4. Entity graph is thin and fragmented — Medium
- Evidence: the `Organization #organization` node (with sameAs) is emitted only on the homepage. All other pages emit a `FurnitureStore #store` with `parentOrganization: {"@id": "/#organization"}` that resolves to nothing on that page.
- sameAs lists only 3 profiles, and the Facebook one is a share-redirect link (`facebook.com/share/1GQsNDz1cV/` live vs `facebook.com/share/1CRno6bbgH/` in the repo snippet), not a canonical page URL.
- No GBP/Maps URL, Companies House link, YouTube, Pinterest, Trustpilot or Wikidata appear. There is no legalName, company number, foundingDate, founder or VAT number on-site or in schema.
- The contact email is a free gmail.com address, and the logo is `WhatsApp_Image_2026-06-01...jpg`.
- Repo sr-schema.liquid differs from live in phone format and street line (see local.md finding 1).
- AI engines resolve brands by matching the same entity across sources. "Eagle Bed" also collides with the generic "Eagle Bed Frame" product name.
- Fix (theme/snippets/sr-schema.liquid once it is made the live source; otherwise whichever snippet renders #organization live):
  - Emit the Organization node site-wide.
  - Add `legalName`, `foundingDate`, `founder` (Person) and `identifier` (Companies House number, if a Ltd exists).
  - Add `hasMap` (GBP CID URL) and `logo` as a proper square PNG.
  - Extend sameAs with the canonical Facebook URL, GBP Maps URL, Companies House page, YouTube and Pinterest if created, and Trustpilot.
  - Add the founding year, founder name(s) and company number to the "Eagle Bed at a glance" list on /pages/about-us and to the footer.
  - Move to a domain email (see local.md).

### F5. Weak off-site brand and authority signals (unverified) — Medium
- Evidence: YouTube, Reddit, Wikipedia and Wikidata could not be checked from this container. On-site, there is no YouTube channel in sameAs, no embedded video on guides (0 video tags on home), and VideoObject on only 1 URL.
- Reviews are not yet visible: AggregateRating appears on 2 of 146 products, and /pages/reviews says "no reviews to read yet" (see local.md).
- Guides cite no external sources: no Furniture and Furnishings (Fire) (Safety) Regulations 1988 / BS 7177 reference, no NHS or Sleep Charity guidance.
- No named craftsperson or expert is attached to any content. The byline "By the Eagle Bed workshop team" appears on only some articles.
- YouTube mentions are the strongest observed correlate of AI citation, ahead of Reddit and Wikipedia.
- Fix:
  - (a) Start a YouTube channel with 60-90 s workshop videos: "How an ottoman gas lift works", "King vs super king in a real room", "How we upholster a wingback". Embed each on the matching guide with VideoObject, and add the channel to sameAs.
  - (b) Answer genuine UK Reddit bed questions as the maker, with disclosure and no link-spam.
  - (c) Get the Judge.me post-delivery request live so ratings exist.
  - (d) Cite the 1988 fire-safety regulations and BS 7177 on the buying guide and the warranty/FAQ pages, if the products comply.
  - (e) Do not pursue Wikipedia (notability unlikely). A Wikidata item becomes possible once Companies House and press references exist.

### F6. "Complete Buying Guide" article is thin, year-stamped and weaker than the collection it competes with — Medium
- Evidence: /blogs/news/best-ottoman-beds-uk-2025 has 431 words, no table, no byline and a "2025" slug. Its dates conflict (F1). It overlaps /collections/ottoman-beds, /pages/ottoman-bed-frame-buying-guide and how-do-ottoman-beds-work.
- Fix: keep the URL (it has history), expand it to 900+ words with the F2 spec table, a "How much storage by size" table and an end-lift vs side-lift table. Make it the hub that links to the other three. Alternatively, 301 it to /pages/ottoman-bed-frame-buying-guide (Admin > Online Store > Navigation > URL redirects) if that page is the stronger one in GSC.

### F7. uk-bed-buying-guide "Quick answer" is too generic to be cited — Low
- Evidence: "Quick answer: the right place to buy an upholstered bed online is the one that is clear about how the bed is built and what happens after you pay." An engine cannot quote this as a fact. The page has no table.
- Fix: replace it with a concrete 50-word checklist answer (solid timber frame, slat type, named gas-strut mechanism, fire-safety label, free delivery/assembly terms, at least 14-day returns, 5-year frame warranty). Add a "What to check / what good looks like / red flag" table. Edit via Admin > Online Store > Pages.

### F8. llms.txt is Shopify-generated and carries no brand content — Low
- Evidence: see section 2. Google has said it does not use llms.txt, and adoption by other engines is unproven, so the impact is low.
- Fix: no theme change is possible for a root file. If Shopify exposes a merchant-editable llms.txt/agents.md section, add a 10-line brand summary: who, what, where, delivery/returns/warranty, and links to the sizes guide, buying guide and collections. Until then, /pages/about-us "at a glance" plays this role. Keep it current.

### F9. Small technical-accuracy issue that LLMs may repeat — Low
- Evidence: articles describe the mechanism as "gas-powered hydraulic lift" and "gas-lift (hydraulic) mechanism". Gas struts are pneumatic gas springs, not hydraulic.
- Fix: replace "hydraulic" with "gas strut (gas spring)" in how-do-ottoman-beds-work, ottoman-bed-vs-divan-bed-uk and best-ottoman-beds-uk-2025.

### F10. Bing Webmaster verification not detected — Low
- Evidence: the homepage has 2 google-site-verification meta tags and no msvalidate.01. Copilot answers, and much of ChatGPT Search, draw on the Bing index. Shopify has no native IndexNow.
- Fix: verify in Bing Webmaster Tools (import from GSC; DNS or GSC import needs no theme change), submit sitemap.xml, and check that /pages/* and /blogs/* are indexed. If HTML-tag verification is chosen, add the meta tag in theme/layout/theme.liquid.

### F11. Multi-modal: decorative images and no explanatory visuals — Low
- Evidence: collection hero images have `alt=""` (the crawl reports 5,906 empty alts site-wide, mostly decorative/card duplicates). There is no labelled diagram of an ottoman lift or a bed-size comparison image. The /pages/bed-sizes-guide size-finder tool is a strong interactive asset.
- Fix: add one labelled diagram per key guide (gas-lift parts; size outlines in cm) with descriptive alt text and a caption repeating the key fact.

---

## 5. Platform-specific readiness

| Platform | Score | Notes and priority actions |
|---|---|---|
| Google AI Overviews / AI Mode | 70 | Googlebot has full access, content is SSR and answer-first, and tables exist. Held back by F1, F3 and thin reviews. Fix F1, F3 and F2 first. |
| ChatGPT (Search + shopping) | 62 | OAI-SearchBot is allowed, and UCP/MCP plus the Shopify catalog give shopping agents product access. Search leans on Bing and on brand mentions, which are weak or unverified. Do F10, F5 and F4. |
| Perplexity | 66 | PerplexityBot is allowed. Perplexity favours tables, fresh dates and specific numbers. Fix F1 dates and add F2 spec tables. |
| Bing Copilot | 58 | Bingbot is allowed, but Bing verification and IndexNow are absent. Do F10, then F4. |
| Claude (search) | 66 | Claude-SearchBot is allowed. It benefits from the same F1, F2 and F4 fixes. |

## 6. Top 5 changes by impact

1. F2: first-party spec tables on the ottoman/divan articles and the ottoman guide page. Effort: 3-4 h.
2. F1: fix Article author/publisher/dateModified in the deployed article template, and correct the best-ottoman-beds-uk-2025 dates. Effort: 1-2 h.
3. F3: replace the truncated collection hero text with a 40-60 word definition, and remove the Black Friday line on 1 Dec. Effort: about 2 h, plus 15 min per collection.
4. F4: site-wide Organization node with legalName, foundingDate, founder, company number, hasMap and canonical sameAs; mirror the facts on /pages/about-us. Effort: 1-2 h once the facts are gathered.
5. F5: YouTube workshop explainers with VideoObject, plus switching on Judge.me review requests. Effort: ongoing, about 1 day to start.

## 7. GEO score

| Dimension | Weight | Score |
|---|---|---|
| Citability | 25% | 74 |
| Structural readability | 20% | 82 |
| Multi-modal content | 15% | 45 |
| Authority and brand signals | 20% | 45 |
| Technical accessibility | 20% | 85 |
| **Weighted total** | | **68 / 100** |

Justification: access, SSR and answer-first structure are already strong. The score is held back by contradictory article dates and authorship, a near-absence of first-party numbers, thin entity/sameAs data, and weak or unverified off-site brand signals.

## 8. Structured findings (for audit-data.json, category "AI Search Readiness")

```json
{"category":"AI Search Readiness","score":68,"findings":[
{"id":"GEO-1","title":"Article schema: brand marked up as Person; dateModified earlier than datePublished","severity":"High"},
{"id":"GEO-2","title":"Articles have ~1 specific number each; no first-party spec data","severity":"High"},
{"id":"GEO-3","title":"Collection hero text truncated and seasonal lead line","severity":"Medium"},
{"id":"GEO-4","title":"Organization node homepage-only; 3 sameAs, Facebook share link; no legalName/company number/founder","severity":"Medium"},
{"id":"GEO-5","title":"Weak/unverified off-site signals: no YouTube, ratings on 2/146 products, no external citations","severity":"Medium"},
{"id":"GEO-6","title":"best-ottoman-beds-uk-2025 thin (431 words), year slug, overlapping","severity":"Medium"},
{"id":"GEO-7","title":"uk-bed-buying-guide quick answer too generic","severity":"Low"},
{"id":"GEO-8","title":"llms.txt Shopify-generated, no brand content; no RSL","severity":"Low"},
{"id":"GEO-9","title":"'Hydraulic' describes gas struts inaccurately","severity":"Low"},
{"id":"GEO-10","title":"No Bing Webmaster verification detected","severity":"Low"},
{"id":"GEO-11","title":"No explanatory diagrams; decorative hero images alt empty","severity":"Low"}],
"crawler_access":{"OAI-SearchBot":"allowed","GPTBot":"allowed","ClaudeBot":"allowed","Claude-SearchBot":"allowed","PerplexityBot":"allowed","Google-Extended":"allowed","Bingbot":"allowed","Googlebot":"allowed"},
"llms_txt":"present (Shopify-generated agent instructions, no brand content)","rsl":"missing",
"page_citability":{"/pages/bed-sizes-guide":88,"/pages/about-us":82,"/blogs/news/divan-bed-vs-bed-frame-uk":80,"/blogs/news/ottoman-bed-vs-divan-bed-uk":78,"/blogs/news/how-do-ottoman-beds-work":74,"/pages/uk-bed-buying-guide":72,"/collections/divan-beds":68,"/collections/ottoman-beds":66,"/blogs/news/best-ottoman-beds-uk-2025":50},
"platform_scores":{"google_aio":70,"chatgpt":62,"perplexity":66,"bing_copilot":58,"claude":66}}
```
