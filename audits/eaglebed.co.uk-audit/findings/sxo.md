# SXO Findings: Eagle Bed (www.eaglebed.co.uk)

Audit date: 29 Nov 2026. Area: Search Experience Optimisation (SERP intent vs landing page).
The SXO Gap Score is separate from the SEO Health Score.

## Method and data
- Target pages rendered with `render_page.py --mode always` (live DOM): `/pages/bespoke-beds-uk`, `/collections/ottoman-beds`, `/pages/beds-west-yorkshire`. The other landing pages come from `raw/crawl.json` (title, H1, words, schema, text sample).
- **Browser sandbox note:** the container runs as root, so Chromium rendered the pages **without its sandbox** (the plugin printed a `claude-seo warning`). Nothing was changed to work around this.
- SERPs: one WebSearch per keyword, UK phrasing ("… UK"). **This is a search index approximation, not a live google.co.uk SERP.** Positions, ads, AI Overview, local pack, PAA and Shopping units could not be seen. Page-type classification follows `page-type-taxonomy.md`.
- Personas (from the brief): **P1 Budget small-room buyer**, **P2 Design-led buyer (velvet/bespoke)**, **P3 Local Yorkshire buyer who wants to see it in person**. Each is scored 0-100 (Relevance, Clarity, Trust and Action, 25 points each).

---

## 1. SERP consensus vs Eagle Bed page type

| Keyword | What ranks (sample of 10-20 results) | Dominant type / confidence | Eagle page | Mismatch |
|---|---|---|---|---|
| ottoman beds | Next, Bensons, Oak Furniture Land, DFS, Furniture Choice, Furniture Village, Cotswold Co, The Range, Bed Kingdom, Simba, MattressNextDay: all **category pages** | Category/PLP, ~95% | /collections/ottoman-beds (PLP, 1,542 words) | ALIGNED (authority gap) |
| divan beds | Wayfair, Bensons x2, MattressNextDay, Bedstar, Furniture Village, Archers (PLP); Bedstar guide and Which? "types of bed" (guides) | PLP ~75%, guide ~20% | /collections/divan-beds (PLP, 1,326 words) | ALIGNED; MEDIUM offer gap (SERP divan = base + mattress set) |
| wingback bed | OFL x2, Happy Beds, Wowcher x2 (PLP/marketplace); Pascal Beds ("handmade in Yorkshire"), Bedroomking, Empire Warehouse, Wayfair, Heaven Beds, Reinforced Beds (**product pages**) | Mixed: PLP ~45%, PDP ~45%, marketplace ~10% | /collections/wingback-beds (PLP, 1,149 words) | ALIGNED; strong PDPs could rank as well |
| chesterfield bed | Furniture Choice, andsotobed, Fleming Howland, Wowcher (PLP); Dunelm, B&Q, Roseland, French Bedroom, Empire Warehouse, John Ryan, Bedstar (PDP); Happy Beds "what is a chesterfield bed" (blog); 1stdibs and uFurnish (marketplaces) | PDP ~50%, PLP ~30%, blog/marketplace ~20% | /collections/chesterfield-beds (PLP, 7 products) | LOW–MEDIUM: flagship PDPs need to carry the term too |
| upholstered beds uk | OFL x2, Bensons, andsotobed, MattressNextDay, Barker & Stonehouse, French Bedroom, Mattressman, Dreams PLP, uFurnish (PLP); Dreams "upholstered bed guide" | PLP ~90% | /collections/upholstered-beds (117 products) | ALIGNED |
| storage beds | Bensons, OFL, Next, MattressNextDay, Bed Kingdom, Simba, Castlery, Mattressman (PLP); "best storage beds UK" listicle syndicated across Scotsman, Yorkshire Post and others; Dreams storage beds guide | PLP ~70%, listicle/guide ~30% | /collections/storage-beds (45 products) | ALIGNED |
| kids beds | Bensons, DFS, Next, Dreams, Happy Beds, Time4Sleep, Mattressman, Bed Kingdom (PLP). The products are **cabin, bunk, mid-sleeper and character beds** | PLP ~90% | /collections/kids-beds (6 upholstered beds) | **HIGH: assortment mismatch** (page type fits, product type does not) |
| bespoke beds / made to measure | GetLaidBeds made-to-measure, Revival "Bespoke", Cotswold "bespoke upholstered beds", Wooden Bed Co "bespoke wooden beds", Glasswells (**service/landing pages** with process, pricing, lead time, guarantee) plus their explainer blogs, and Trustpilot | Service landing page ~70%, blog ~25% | /pages/bespoke-beds-uk = **a delivery-information page** | **CRITICAL** |
| beds dewsbury / west yorkshire | Directories (Friday-Ad, FreeIndex, Dewsbury Reporter "findit", yorkshire.com, Houzz); competitor **local store pages** (Bed Kingdom "Beds in Dewsbury" showroom, Bed-Saver Shipley showroom); a likely local pack (not visible) | Local business/store page + directory listings | /pages/beds-west-yorkshire (delivery-area explainer, 1,127 words) | **HIGH** (visit intent unmet; Eagle absent from the directories) |

Key insight: on 7 of the 9 money keywords, **Eagle's page type already matches Google** (collections vs category pages). The commercial gap is authority and on-page UX, not format. The two real **format mismatches** are bespoke (Critical) and local (High). Kids beds is an **offer mismatch**.

---

## 2. Findings

### F1. /pages/bespoke-beds-uk is a delivery page, not a bespoke page (CRITICAL)
- **Evidence (live render):** `<title>` is "Free Great Britain Bed Delivery | Eagle Bed". H1 "Handmade Upholstered Beds Delivered Across Great Britain" appears **twice**. There are 238 words: "Where we deliver", "How delivery works", Northern Ireland £90. The words "bespoke", "custom", "made to measure", "quote" and "dimensions" never appear in the content. The `sr-bespoke` quote form (`SrBespokeForm`) and `sr-process` are **absent**, so the page runs on the default page template, not `theme/templates/page.bespoke.json`. Plan §2 Week 1 ("Assign templates: bespoke-beds-uk → page.bespoke") is still open. The page also overlaps `/pages/delivery-information`.
- **SERP expects:** a service landing page with a "how it works" process, what can be changed (size, height, headboard, fabric), indicative pricing or uplift (GetLaidBeds lists £110–£120 alteration fees, Cotswold "from £1,299, 6–7 weeks"), lead time, guarantee, a quote/upload form and real examples.
- **Fix:**
  1. Shopify admin → Online Store → Pages → "bespoke-beds-uk" → Theme template = `page.bespoke`.
  2. Replace the page body. Move the delivery copy to `/pages/delivery-information`.
  3. SEO title: "Bespoke Beds UK | Made-to-Measure Upholstered Beds | Eagle Bed". Meta: "Custom size, height, headboard and fabric, handmade in our Dewsbury workshop. Send a photo or sketch for a free quote. Free GB delivery."
  4. In `page.bespoke.json`, set `sr-page-hero.title` to "Bespoke Beds, Handmade in Dewsbury". It is currently `""`, which falls back to the page title and duplicates the H1.
  5. Add a "What we can change / what it costs / how long it takes" block (`sr-rich`). Only use real lead times and uplifts from the owner.
  6. Add 3+ genuine bespoke examples (photo + brief + size).
  7. Then 301 the thin bespoke blogs into this page: `bespoke-beds-uk-what-does-bespoke-really-mean-for-your-bedroom` (250 words) and `custom-made-beds-uk-bespoke-upholstered-beds-made-to-order` (228 words).

### F2. Local page ignores "see it in person" intent; Eagle is absent from local directories (HIGH)
- **Evidence:** `/pages/beds-west-yorkshire` explains delivery to Huddersfield, Leeds, Wakefield and Bradford ("we sell them online and by phone"). The word "visit", any showroom wording, opening hours, a map or directions do not appear anywhere in the rendered text or the crawl. Opening hours exist only in JSON-LD (`theme/snippets/sr-schema.liquid` line 28: Mon–Fri 09:00–18:00, no weekend). Competitors ranking for Dewsbury (Bed Kingdom "Beds in Dewsbury: 3 miles away … showroom", Bed-Saver "on display in our showroom in Shipley", The Bed Village and Emperor Beds directory listings) all lead with an address and visiting hours. The page title is also **duplicated** by a 214-word blog post: `/blogs/news/beds-in-west-yorkshire-handmade-beds-in-dewsbury-wakefield-and-leeds`.
- **Fix:**
  1. The owner must state the visit policy (walk-in, by appointment or no visits). Then add a "Visit our Dewsbury workshop" block at the top of `/pages/beds-west-yorkshire` and `/pages/handmade-in-dewsbury`: address (Pepproyd Street, WF13 1PA), hours, "call 07417 439197 to book", a Google Maps embed or link, parking notes, and a "bring your swatches / sit on a bed" line, only if true.
  2. If visits are not possible, say so plainly and offer the substitutes: free swatches, a video call and a phone line.
  3. Add `hasMap` and any Saturday hours to `sr-schema.liquid`.
  4. 301 the duplicate blog post to the page (Shopify admin → Navigation → URL redirects).
  5. Claim listings on yell.com, the Dewsbury Reporter/Spenborough Guardian "findit" directory, yorkshire.com, FreeIndex and Houzz, with the same NAP. Recommend `/seo local` for GBP.

### F3. Kids beds: head term is cabin/bunk/mid-sleeper intent; Eagle sells 6 upholstered beds (HIGH)
- **Evidence:** every ranking page for "kids beds" is a large PLP led by cabin, bunk, mid-sleeper and character beds, often with safety-standard (EN 747) copy. `/collections/kids-beds` lists 6 upholstered single/small-double beds (crawl: "Filter 6 beds") at about £257–£316.
- **Fix:** stop competing for the head term. Retitle the collection (Shopify admin → Products → Collections → Kids Beds → SEO) to "Kids Upholstered Beds UK | Children's Velvet Beds | Eagle Bed" and set H1 "Kids Upholstered Beds". Target "children's upholstered bed", "kids velvet bed" and "girls/boys wingback bed". Add a short "Why upholstered rather than cabin?" intro (soft edges, grows into teens, small-double option). Merge the `kids-upholstered-beds-uk-guide` blog's size table into the collection. Make no safety-standard claims unless documented.

### F4. Collection filters only offer price and availability (HIGH, affects all 7 collections)
- **Evidence:** rendered `/collections/ottoman-beds` has only `filter.v.availability`, `filter.v.price.gte` and `filter.v.price.lte`. There is no Size, Fabric/Colour, Lift type (end/side) or Storage type filter. Ranking PLPs (Bensons, Next, OFL, Furniture Village) expose size, colour, material and storage facets. P1 needs "4ft small double + side lift". P2 needs "velvet + green".
- **Fix:** Shopify admin → Apps → Search & Discovery → Filters → add the variant options Size and Fabric/Colour, plus Product type. Add tag or metafield filters for `lift:end`/`lift:side` and `storage:ottoman`/`storage:drawers`. Make sure `eb3d-collection` (`theme/templates/collection.json`, `enable_filtering: true`) renders them as a mobile drawer.

### F5. Buying help sits below the grid; the only line above it is seasonal (MEDIUM, all collections)
- **Evidence:** in `theme/templates/collection.json`, `sr-collection-guide` is placed after `main`. On ottoman-beds, the rendered order is: H1 "Ottoman Beds" → truncated Black Friday line ("Shopping for a new bed this Black Friday? … with 14-day...") → 3 stat chips → 24-product grid → "About Ottoman Beds" → buying guide → FAQ. The good content (end vs side lift, size table, base vs full bed) is about 24 cards down on mobile. The H1 is a bare "Ottoman Beds", while the title leads with "Ottoman Beds UK | Gas Lift Storage Beds".
- **Fix:**
  1. Remove the `eb3d-seasonal` paragraph on 1 Dec (already scheduled in the CHANGELOG).
  2. Replace it with a one-sentence intent answer per collection, e.g. "Gas lift ottoman beds from £220.99, end or side lift, Single to Super King, handmade in Dewsbury."
  3. Add an above-grid "shortcut chips" row (new small section ordered before `main` in `collection.json`, or a block in `eb3d-collection`): size chips linking to `/collections/small-double-ottoman-beds` etc., "Side lift for narrow rooms", "Order free swatches", "Bespoke size? Get a quote".
  4. Keep the long guide below the grid.

### F6. Collections mix in off-type products without a visible cue (MEDIUM)
- **Evidence:** `/collections/ottoman-beds` row 1–2 shows "Royal Chesterfield Bed", "Grand Extra-Tall Panel Bed", "Regal Luxe Panel Bed" and "Fluted Velvet Bed", with no "ottoman" in the card title or image. The guide admits "many of our panel, wingback and Chesterfield designs … are also offered with an ottoman base". `/collections/wingback-beds` shows "Royal Chesterfield Bed" and "Aurora Fan Panel Bed" in the first 4 cards. Someone who searched "ottoman beds" sees closed headboard beds.
- **Fix:** sort the collection manually so true ottomans (Cloud Teddy Bouclé, Side Lift, Mayfair, Florida, Bumper) come first. Add a card badge ("Ottoman option", "Wingback") from a product tag/metafield in `theme/snippets/sr-card.liquid`. Use a lid-open lifestyle image as the second image on ottoman cards.

### F7. Thin social proof on every landing page (MEDIUM)
- **Evidence:** in the crawl, only **2 of 145** product pages carry `AggregateRating`/`Review`. Collection pages have no review strip. "Save 10%" compare-at badges sit on every card (Black Friday until 30 Nov). The 50%-off history is flagged in the plan. The authority gap against Bensons ("250,000+ 5 Star Trustpilot reviews"), Dreams and DFS is large.
- **Fix:** Judge.me → Settings → review request emails, with a photo incentive. Add `sr-reviews` (real Judge.me reviews only) under the grid on each money collection. Add "customer photo" proof (the `/pages/share-your-bedroom` UGC) to wingback, chesterfield and kids. Remove the compare-at prices after 30 Nov. See `/seo content` for E-E-A-T.

### F8. Divan beds: SERP sells base + mattress sets; Eagle's offer is unclear (MEDIUM)
- **Evidence:** the SERP summary and ranking PLPs (Bensons, MattressNextDay, Bedstar, Which?) define a divan as "base + matching mattress" and note that headboards are sold separately. Eagle's divan grid leads with "Ottoman Gas Lift Divan Base £220.99" and framed beds (Royal Chesterfield, Grand Extra-Tall Panel), with no "with mattress" price.
- **Fix:** add the first-line copy "Divan base only / with headboard / with mattress: choose on each bed". Offer a "Divan + mattress" bundle option, or link to `/collections/mattresses` with "pairs with" pricing. Put plain divan bases first.

### F9. Chesterfield and wingback: PDPs are a big share of the SERP (LOW–MEDIUM)
- **Evidence:** about 50% of "chesterfield bed" and about 45% of "wingback bed" results are single product pages from small makers. Pascal Beds ("Royal Wing … handmade in Yorkshire") is a direct regional competitor. Eagle's Chesterfield collection has only 7 products.
- **Fix:** pick one flagship PDP per style (e.g. Royal Chesterfield, Hilton Wingback). Give it a title leading with the generic term ("Chesterfield Bed – Royal Button-Tufted …"), a 300+ word workshop story, a lid/button close-up video and reviews. Link the collection hero to it.

### F10. Ottoman/storage: room-size intent of small-room buyers (LOW)
- **Evidence:** the SERP summary repeatedly surfaces "side-opening versions suit rooms with limited foot space" and "no extra floor space needed". Eagle has `blogs/news/storage-bed-small-uk-bedroom-guide` (828 words) and `best-beds-for-small-bedrooms` (1,250 words), but the collections link to them only from the bottom guide.
- **Fix:** add a "Small room? Side-lift and 4ft beds" callout above the grid on ottoman-beds and storage-beds, linking to `/collections/small-double-storage-beds` and the small-bedroom guide.

---

## 3. User stories (from SERP signals)
1. **Awareness:** "As a first-time buyer, I want to know what an ottoman/gas lift bed is and whether it's hard to open, so I can decide if I need one." *Signal: OFL ranks a "What is an ottoman bed?" block; The Range's "car boot" analogy; Eagle's own top GSC queries "how does an ottoman bed work" (CHANGELOG, 24 Nov).*
2. **Consideration:** "As someone with a small bedroom, I want to filter by 4ft and side-lift and see the cheapest option, so I don't waste time on beds that won't fit." *Signal: side-opening/foot-space notes in the ottoman SERP; size-led PLPs from Bensons and Next.*
3. **Consideration:** "As a design-led buyer, I want to compare velvet colours and see the buttoning up close before I pay £350+, so I'm confident in the finish." *Signal: Dreams/Bensons surface velvet and bouclé facets; chesterfield SERP is PDP-heavy with close-up imagery; "handmade by master craftsmen" claims.*
4. **Decision:** "As someone who wants a non-standard bed, I want to know what can be changed, roughly what it costs and how long it takes, so I can request a quote." *Signal: bespoke SERP pages show alteration fees, "from £1,299", "6–7 weeks", 10–12-year guarantees.*
5. **Decision (local):** "As a Yorkshire buyer, I want the address, opening hours and whether I can come and see a bed, so I can visit before ordering." *Signal: Dewsbury SERP is all directories and showroom pages with addresses and hours.*

---

## 4. Persona scores per landing page (0-100 each; R/C/T/A out of 25)

| Page | P1 Budget small-room | P2 Design-led velvet/bespoke | P3 Local visit | Weakest |
|---|---|---|---|---|
| /pages/bespoke-beds-uk | 22 (R4 C8 T6 A4) | **18** (R2 C4 T8 A4) | 30 (R8 C8 T10 A4) | P2 |
| /pages/beds-west-yorkshire | 50 (R12 C14 T12 A12) | 40 (R10 C10 T10 A10) | **44** (R16 C10 T12 A6) | P2/P3 |
| /collections/kids-beds | 46 (R12 C12 T10 A12) | 52 (R14 C12 T12 A14) | 30 | P3 |
| /collections/ottoman-beds | 64 (R20 C14 T13 A17) | 54 (R15 C12 T13 A14) | 32 (R10 C8 T10 A4) | P3 |
| /collections/storage-beds | 62 | 50 | 30 | P3 |
| /collections/divan-beds | 56 (offer unclear) | 46 | 30 | P3 |
| /collections/wingback-beds | 48 (no small-room cue) | 60 (R18 C13 T14 A15) | 30 | P3 |
| /collections/chesterfield-beds | 46 | 58 | 30 | P3 |
| /collections/upholstered-beds | 52 | 54 | 30 | P3 |

Improvement levers per persona (apply everywhere):
- **P3 Local (weakest site-wide, ~30):** one-line "Made in Dewsbury: visit/call us" strip with address and hours in the collection hero stats (`eb3d-collection` `stat_2` could link to `/pages/handmade-in-dewsbury`). Add a footer address with a Maps link in `theme/sections/sr-footer.liquid`. Add local reviews.
- **P2 Design-led:** fabric/colour filter (F4), swatch CTA above the grid (F5), close-up and lifestyle images, and a "Want a different size or height? Bespoke quote" link to the rebuilt page (F1).
- **P1 Budget small-room:** size filter, "from £" in the first line, small-room/side-lift chips (F10), Klarna "from £x/month" on cards, and an honest price with no fake "was" price.

---

## 5. SXO Gap Score per landing page (7 dimensions, 100 points)

| Page | Type /15 | Depth /15 | UX /15 | Schema /15 | Media /15 | Authority /15 | Fresh /10 | **Total** |
|---|---|---|---|---|---|---|---|---|
| ottoman-beds | 14 | 13 | 8 | 7 | 8 | 5 | 8 | **63** |
| storage-beds | 14 | 12 | 8 | 7 | 7 | 5 | 8 | **61** |
| wingback-beds | 13 | 11 | 8 | 7 | 9 | 5 | 8 | **61** |
| upholstered-beds | 14 | 11 | 7 | 7 | 8 | 5 | 8 | **60** |
| divan-beds | 12 | 12 | 7 | 7 | 7 | 5 | 8 | **58** |
| chesterfield-beds | 11 | 10 | 8 | 7 | 8 | 5 | 8 | **57** |
| kids-beds | 6 | 8 | 8 | 7 | 7 | 4 | 8 | **48** |
| beds-west-yorkshire | 7 | 12 | 6 | 8 | 3 | 4 | 8 | **48** |
| bespoke-beds-uk | 1 | 2 | 3 | 3 | 2 | 4 | 5 | **20** |

Schema note: collections carry only BreadcrumbList (crawl: 26/26). Adding an `ItemList` of products in `sr-schema.liquid` is optional; FAQ rich results are restricted, so the visible FAQs matter more for users than for markup. Use `/seo schema` if needed.

---

## 6. What already works
- Page type is right for 7 of 9 money keywords: dedicated collections with titles leading with the query ("Ottoman Beds UK | Gas Lift Storage Beds", "Wingback Beds UK | …").
- Collections have substantial unique copy (ottoman 1,542 words; divan 1,326) with genuinely useful guidance: end vs side lift, base vs full bed, a UK size table and honest FAQ ("What are the downsides of a gas lift ottoman bed?").
- Size sub-collections exist (single/small-double/double/king ottoman; single/double/small-double storage), which suits P1 once they are linked above the grid.
- A strong local proof page exists: `/pages/handmade-in-dewsbury` (983 words, "not a reseller or drop-shipper"). The bespoke template with quote form and 5-step process is already built (`theme/templates/page.bespoke.json`, `theme/sections/sr-bespoke.liquid`) and only needs assigning.
- Clear facts throughout: free GB delivery by own team, 3–5 working days, 14-day returns, 5-year warranty, Klarna/Clearpay, free swatches, assembly £69.99.

## 7. Limitations
- No live google.co.uk SERP: WebSearch is an index approximation. SERP features (local pack, Shopping, PAA, AI Overview, ads) and true positions were not observed. No GSC/DataForSEO credentials.
- Competitor pages were not fetched (network allowlist), so their depth, schema and media are inferred from SERP snippets.
- The visit/showroom policy could not be confirmed. The brief says "workshop/showroom", but no page says visits are possible. Owner input is needed before publishing visit copy.
- Only 3 pages were live-rendered. The other 6 landing pages use crawl.json data. Persona scores are analyst judgement against observed signals.
- Rendering was unsandboxed (root container).

## 8. Structured findings (for audit-data.json, category "Search Experience")
```json
[
 {"id":"SXO-1","severity":"Critical","title":"Bespoke landing page serves delivery content (title 'Free Great Britain Bed Delivery'); page.bespoke template not assigned","url":"/pages/bespoke-beds-uk","fix":"Admin > Pages > bespoke-beds-uk > template page.bespoke; new title/body; 301 thin bespoke blogs"},
 {"id":"SXO-2","severity":"High","title":"Local page has no visit info (address/hours/map); duplicate title with blog; absent from Dewsbury directories","url":"/pages/beds-west-yorkshire","fix":"Visit block + Maps, hasMap in sr-schema.liquid, 301 duplicate blog, claim directories"},
 {"id":"SXO-3","severity":"High","title":"'kids beds' SERP is cabin/bunk/mid-sleeper; collection has 6 upholstered beds","url":"/collections/kids-beds","fix":"Retarget to 'kids upholstered beds'"},
 {"id":"SXO-4","severity":"High","title":"Collection filters only price/availability","url":"/collections/*","fix":"Search & Discovery: Size, Fabric/Colour, Lift type, Storage type"},
 {"id":"SXO-5","severity":"Medium","title":"Buying help below grid; seasonal line is only above-grid copy","url":"/collections/*","fix":"Intent line + shortcut chips before main in collection.json"},
 {"id":"SXO-6","severity":"Medium","title":"Off-type products lead ottoman/wingback grids without badges","url":"/collections/ottoman-beds","fix":"Manual sort + badge in sr-card.liquid"},
 {"id":"SXO-7","severity":"Medium","title":"Reviews on 2/145 products; no review strip on collections","url":"site-wide","fix":"Judge.me requests + sr-reviews on collections"},
 {"id":"SXO-8","severity":"Medium","title":"Divan SERP expects base+mattress sets; offer unclear","url":"/collections/divan-beds","fix":"Bundle/with-mattress option + first-line copy"},
 {"id":"SXO-9","severity":"Low","title":"Chesterfield/wingback SERPs ~50% PDPs; no flagship PDP strategy","url":"/products/*","fix":"Flagship PDP per style"},
 {"id":"SXO-10","severity":"Low","title":"Small-room intent not surfaced above grid","url":"/collections/ottoman-beds,/collections/storage-beds","fix":"Side-lift/4ft callout"}
]
```

## Area score: 49 / 100
Collections match Google's category-page intent and carry strong copy. The score is pulled down by the bespoke page (which is actually a delivery page), the missing visit/local experience, the kids-beds offer mismatch and price-only filters that fail both small-room and design-led buyers.

Next steps: `/seo local` (GBP and directories), `/seo schema` (hasMap, ItemList), `/seo content` (reviews/E-E-A-T). Want a PDF report? Use `/seo google report`.
