# Topic Clustering & Content Architecture — eaglebed.co.uk

Audit date: 29 Nov 2026. Inventory: 28 articles, 22 pages, 26 collections (raw/crawl.json). SERP checks were run via WebSearch (UK-phrased queries; the tool is US-located, so treat overlap counts as directional, not exact). There is no GSC or keyword-volume access, so volume is inferred from SERP type and competitor depth.

## SERP overlap matrix (top-10 shared URLs, approximate)

| Keyword A | Keyword B | Shared | Verdict |
|---|---|---|---|
| how to choose an upholstered bed uk | how to choose a bed uk buying guide | 6-7 (which.co.uk x5, next.co.uk, trustedtraders) | Same post: merge |
| bespoke beds uk | custom made beds uk | 4-5 (getlaidbeds m-t-m, revivalbeds bespoke, andsotobed, thewoodenbedcompany) | Same page: merge |
| how to clean a velvet bed frame | how to clean an upholstered bed | 4-5 (casper x2, amerisleep, saatva x2) | One post (do NOT write a separate velvet-cleaning post) |
| best bed for guest bedroom uk | small double bed spare room uk | 3-4 (dfs guest guide, yahoo, mattressnextday, dreams) | Same cluster, borderline merge |
| best beds for small bedrooms uk | storage bed for small bedroom uk | 3 (happybeds, archers, dreams space-saving) | Interlink, keep separate |
| velvet bed colours uk | velvet bed frame uk | 3 (argos, dreams, furniturevillage) | Interlink; both SERPs are commercial (shop pages), so a velvet collection is needed |
| ottoman bed buying guide uk | how much storage does an ottoman bed have | 2 (happybeds guide, dreams storage guide) | Interlink, keep separate |
| ottoman bed buying guide uk | how does an ottoman bed work | 0-1 | Separate |
| ottoman vs drawer storage bed | ottoman bed vs divan bed | 1-2 (idealhome, simba) | Separate. Gap: no page targets ottoman vs drawers |
| best mattress for ottoman bed | (no Eagle Bed page) | n/a | Gap. Weak SERP (product listings, Bedstar FAQ) |
| how to attach a headboard to a divan | (no Eagle Bed page) | n/a | Gap. Headboards hub has no spokes |
| box room bed ideas uk | (no Eagle Bed page) | n/a | Gap. UK-specific term, mixed intent |

## Hub-and-spoke map (after the merges below)

Pillar guide: /pages/uk-bed-buying-guide (1,428 words). Top commercial hub: /collections/upholstered-beds.

| Cluster | Hub (collection) | Sub-hubs | Spokes: existing (keep) | Spokes: new |
|---|---|---|---|---|
| A. Ottoman & storage | /collections/ottoman-beds | divan-ottoman-beds, double/king-size/single/small-double-ottoman-beds, storage-beds, storage-beds-with-drawers | best-ottoman-beds-uk-2025 (absorbs pages/ottoman-bed-frame-buying-guide), how-do-ottoman-beds-work, ottoman-storage-beds-uk-how-much-storage... (expand), ottoman-bed-vs-divan-bed-uk, storage-bed-small-uk-bedroom-guide | #1 ottoman vs drawers, #2 mattress for an ottoman bed |
| B. Divan | /collections/divan-beds | double-divan-beds, storage-beds-with-drawers, headboards | divan-base-buying-guide-uk, divan-bed-vs-bed-frame-uk, ottoman-bed-vs-divan-bed-uk (shared) | #7 attach a headboard to a divan |
| C. Headboard styles | /collections/wingback-beds, /collections/chesterfield-beds, /collections/panel-beds, /collections/headboards | king-size-beds | wingback-bed-buying-guide-uk, chesterfield-beds-uk-buying-guide, how-to-style-king-size-upholstered-bed-uk | #5 wingback vs chesterfield, #8 headboard size guide, #12 beds for sloping ceilings |
| D. Fabrics | **none exists**. Create /collections/velvet-beds (see F-4) | request-a-swatch page | velvet-bed-frames-uk-style-guide, best-velvet-bed-colours-2025, velvet-vs-boucle-bed, boucle-beds-trend, how-to-care-for-an-upholstered-bed-and-mattress (retarget to "how to clean an upholstered bed") | #11 best bed fabric for pets |
| E. Sizes & small rooms | /pages/bed-sizes-guide (pillar) + small-double-beds, double-beds, king-size-beds, super-king-beds, pages/single-beds-3ft-uk | small-double-storage/ottoman, single-storage-beds | best-beds-for-small-bedrooms, how-to-measure-bedroom-for-new-bed-uk, small-double-beds-uk-...spare-rooms, guest-bedroom-bed-guide-uk (conditional merge) | #3 king vs super king, #4 small double vs double, #9 box room beds |
| F. Mattresses | /collections/mattresses (publish /pages/mattress-guide as the pillar) | none | pocket-sprung-vs-memory-foam-mattress | #6 firmness guide, #2 (shared) |
| G. Kids | /collections/kids-beds | kids-single-beds | kids-upholstered-beds-uk-guide | #10 toddler to single bed |
| H. Brand, local, bespoke | /pages/bespoke-beds-uk, /pages/beds-west-yorkshire, /pages/handmade-in-dewsbury | why-buy-from-eagle-bed | none. All 5 local/brand articles get merged (F-1) | none |

Hubs with no supporting article today: panel-beds, headboards, super-king-beds, double-beds, single-*-beds, best-sellers. Clusters with only one spoke: mattresses, kids.

## Findings

### F-1. Five thin brand/local articles cannibalise the pages they copy (High)
Evidence (crawl.json word counts): `/blogs/news/beds-in-west-yorkshire-handmade-beds-in-dewsbury-wakefield-and-leeds` (214 words) has the **exact same title** as `/pages/beds-west-yorkshire` (1,127 words): "Beds in West Yorkshire | Handmade in Dewsbury | Eagle Bed". This is the only duplicate title in crawl-summary. Also `bespoke-beds-uk-what-does-bespoke-really-mean-for-your-bedroom` (250w), `custom-made-beds-uk-bespoke-upholstered-beds-made-to-order` (228w), `best-beds-near-me-uk-luxury-handmade-beds-free-delivery` (178w) and `handmade-beds-uk-quality-guide` (366w). SERP overlap between "bespoke beds uk" and "custom made beds uk" is 4-5 URLs, so one page should target both.
Fix: Shopify admin > Content > Menus > URL redirects (Online Store > Navigation > URL redirects). Copy any unique paragraph into the target first, then delete the article and add these 301s:
| From | 301 to |
|---|---|
| /blogs/news/beds-in-west-yorkshire-handmade-beds-in-dewsbury-wakefield-and-leeds | /pages/beds-west-yorkshire |
| /blogs/news/best-beds-near-me-uk-luxury-handmade-beds-free-delivery | /pages/beds-west-yorkshire (plan §2 said "noindex or merge"; merge is better because the page has the GBP/NAP signals) |
| /blogs/news/bespoke-beds-uk-what-does-bespoke-really-mean-for-your-bedroom | /pages/bespoke-beds-uk |
| /blogs/news/custom-made-beds-uk-bespoke-upholstered-beds-made-to-order | /pages/bespoke-beds-uk |
| /blogs/news/handmade-beds-uk-quality-guide | /pages/handmade-in-dewsbury |

### F-2. /pages/bespoke-beds-uk has the wrong title for its target query (High)
Evidence: title "Free Great Britain Bed Delivery | Eagle Bed", 256 words. The growth plan maps "bespoke beds / custom made beds uk / made to measure beds" to this URL, and two merge targets in F-1 point here.
Fix: Online Store > Pages > bespoke-beds-uk > SEO: title "Bespoke & Custom Made Beds UK | Handmade to Order | Eagle Bed". Assign the `page.bespoke` template (plan §1, still open; theme/sections/sr-bespoke.liquid). Grow it to about 1,000 words using the merged article content: what can be customised (size, headboard height, fabric), lead time, how quoting works, and 3 real examples.

### F-3. Duplicate "how to choose a bed" set: two articles plus the pillar page (High)
Evidence: `how-to-choose-the-best-bed-in-the-uk-2026-buying-guide` (645w), `how-to-choose-upholstered-bed-uk` (494w) and `/pages/uk-bed-buying-guide` (1,428w, "UK Upholstered Bed Buying Guide") all target one intent. The two queries share 6-7 top-10 URLs. theme/templates/collection.json guide_8 links both articles side by side.
Fix: 301 both articles to `/pages/uk-bed-buying-guide`, after moving the "5 steps" checklist into the page. In theme/templates/collection.json guide_8 `links`, replace the two article links with "UK upholstered bed buying guide|/pages/uk-bed-buying-guide".

### F-4. Two ottoman "buying guides" compete; the storage spoke is thin (High)
Evidence: `/pages/ottoman-bed-frame-buying-guide` (290w, 2 H1s, title "Ottoman Bed Frame & Gas Lift Bed Buying Guide UK") and `/blogs/news/best-ottoman-beds-uk-2025` (438w, "Ottoman Beds UK: Complete Buying Guide") target the same query. The guide is also under-length: SERP competitors (Happy Beds, Time4Sleep, Bedstar, Dreams) publish full guides. `ottoman-storage-beds-uk-how-much-storage...` is 284 words, but its query shares only 0-2 URLs with the other two, so it is a valid separate spoke.
Fix: 301 `/pages/ottoman-bed-frame-buying-guide` to `/blogs/news/best-ottoman-beds-uk-2025`. Expand the article to 2,000+ words: end vs side lift, room clearance, strut ratings, frame vs divan, sizes, and FAQ. Remove "2025" from the H1/title, but keep the handle to avoid another redirect. Expand the storage spoke to about 1,200 words with a storage-volume-by-size table (single to super king, in litres and cubic feet, measured from your own bases). Update theme/templates/collection.json guide_1 so the last link points to the article.

### F-5. No velvet collection, although 4 articles and 2 commercial SERPs depend on one (High)
Evidence: 4 fabric articles (velvet-bed-frames-uk-style-guide, best-velvet-bed-colours-2025, velvet-vs-boucle-bed, boucle-beds-trend) have no fabric hub, so their links scatter across wingback/chesterfield/upholstered. The "velvet bed frame uk" and "velvet bed colours" SERPs are dominated by category pages (Argos velvet filter, Furniture Village /velvet-beds, Furniturechoice /velvet-beds, Happy Beds /velvet-beds). Product titles already use "Velvet" (Mayfair, Mayfair Wingback, Fluted Velvet, Line Kids Velvet).
Fix: Products > Collections > Create collection "Velvet Beds" (smart: tag `fabric-velvet`, applied only to products genuinely offered in plush velvet). Publish only if it has 6 or more products, plus 150-300 words of unique copy and an `sr-collection-guide` block (theme/templates/collection.json, `only_on: velvet-beds`). Do not create a bouclé collection until there are 6 or more bouclé products (today there is 1, cloud-teddy-boucle-ottoman-gas-lift-storage-bed). Point bouclé articles to that product and /collections/upholstered-beds.

### F-6. Care article should own "how to clean an upholstered/velvet bed" (Medium)
Evidence: "how to clean a velvet bed frame" and "how to clean an upholstered bed" share 4-5 URLs. `how-to-care-for-an-upholstered-bed-and-mattress` (953w) mixes bed and mattress care.
Fix: Retitle to "How to Clean an Upholstered Bed (Velvet, Bouclé, Linen) | Eagle Bed". Add H2 sections for velvet (brush with the pile, no water rings) and bouclé (de-pilling), plus a short mattress-care H2 that links to /collections/mattresses. Do not write a separate velvet-cleaning post.

### F-7. Guest bedroom vs small double spare room overlap (Medium, conditional)
Evidence: 3-4 shared URLs. The CHANGELOG (24 Nov) shows guest-bedroom-bed-guide-uk at 38 impressions, 0 clicks, position 19.6. The guest SERP is mostly sofa beds, daybeds and airbeds, which Eagle Bed does not sell.
Fix: If the article is still at 0 clicks at the January GSC check, merge its divan/small-double advice into `small-double-beds-uk-the-complete-guide-for-spare-rooms` and 301 it there. Retitle the target "Small Double Bed for a Guest or Spare Room (4ft): UK Guide".

### F-8. Collection titles cannibalise each other on size × type (Medium)
Evidence (crawl titles):
- `/collections/best-sellers` "Signature Upholstered Beds UK | Handmade" vs `/collections/upholstered-beds` "Upholstered Beds UK | Handmade Bed Frames": same head term.
- `/collections/double-beds` "Double Bed Frames & Ottoman Beds UK" vs `/collections/double-ottoman-beds`. Same for `/collections/king-size-beds` "King Size Bed Frames & Ottoman Beds UK" vs `/collections/king-size-ottoman-beds`.
- `/collections/storage-beds` ("Drawer & Lift-Up Storage Beds") vs `/collections/storage-beds-with-drawers` vs `/collections/divan-beds` ("Upholstered Divans with Storage").
Fix (Products > Collections > [collection] > SEO): best-sellers becomes "Best Selling Beds | Most Popular Handmade Beds | Eagle Bed". Remove "& Ottoman Beds" from double-beds and king-size-beds titles ("Double Beds 4ft6 | Upholstered Bed Frames | Eagle Bed"). divan-beds becomes "Divan Beds UK | Upholstered Divan Bases | Eagle Bed", leaving "storage" to storage-beds. Each size collection should link down to its ottoman/divan/storage child in the intro copy.

### F-9. Collection guide links go through redirects; one link points to a 404 in the repo template (Medium)
Evidence: theme/templates/collection.json guide_2 and guide_8, and theme/sections/footer-group.json, link `/blogs/news/uk-bed-size-guide`, which redirects to the bed sizes guide. guide_4 links `/blogs/news/how-to-choose-a-chesterfield-bed`, which redirects to `chesterfield-beds-uk-buying-guide`, the same target as its second link. guide_6 and theme/templates/page.faq.json link `/pages/mattress-guide`, which **returns 404** (draft page). theme/templates/product.json `size_link` uses `shopify://pages/bed-size-guide` (also 404, draft). Note: the live /collections/mattresses currently renders different guide links ("Caring for your bed and mattress"), so the repo template may not match the live theme yet. Check before publishing.
Fix: Replace the redirected links with `/pages/bed-sizes-guide` and `/blogs/news/chesterfield-beds-uk-buying-guide`, and remove the duplicate Chesterfield link (use wingback-vs-chesterfield, #5, once it is live). Either publish /pages/mattress-guide (plan §1) or change the links to /collections/mattresses. Set product.json `size_link` to `shopify://pages/bed-sizes-guide`, and do NOT publish the draft `bed-size-guide`: it would duplicate `/pages/bed-sizes-guide` (1,351w).

### F-10. Article-to-collection anchors are generic, and there is no related-posts block (Medium)
Evidence: in best-ottoman-beds-uk-2025 the anchors are "Divan Beds collection", "Ottoman Beds collection" and "Mattresses collection". velvet-bed-frames-uk-style-guide links /collections/wingback-beds 3 times and /collections/ottoman-beds twice. Neither article has a related-articles section, so spoke-to-spoke links depend on hand-written body links. There is no article template in theme/templates (articles use the base theme).
Fix: Rewrite anchors per the matrix below (descriptive, query-matching, one link per target per article). Add a "Related guides" block: create theme/templates/article.json with an sr-guides section filtered by article tag (tag each article with its cluster, e.g. `cluster-ottoman`) so every spoke gets 3 or more same-cluster incoming links.

### F-11. Mattress and kids clusters have one spoke each; the headboards and panel hubs have none (Medium)
Evidence: mattresses has pocket-sprung-vs-memory-foam only. kids-beds has kids-upholstered-beds-uk-guide only. headboards and panel-beds guide blocks link to no topical article (guide_9 links velvet colours and king styling; guide_10 links only divans and swatches).
Fix: the content calendar below (#2, #6, #7, #8, #10).

### F-12. Thin spokes to expand rather than merge (Low)
how-to-measure-bedroom-for-new-bed-uk (393w), how-to-style-king-size-upholstered-bed-uk (367w): both are valid separate intents but under the 1,200-word spoke target. Expand each with a room-size table (measure) and 3 photo-led schemes from /pages/share-your-bedroom (style).

## Cannibalisation summary: merge with 301

| # | Remove | 301 target | When |
|---|---|---|---|
| 1 | /blogs/news/beds-in-west-yorkshire-handmade-beds-in-dewsbury-wakefield-and-leeds | /pages/beds-west-yorkshire | Week 1 |
| 2 | /blogs/news/best-beds-near-me-uk-luxury-handmade-beds-free-delivery | /pages/beds-west-yorkshire | Week 1 |
| 3 | /blogs/news/bespoke-beds-uk-what-does-bespoke-really-mean-for-your-bedroom | /pages/bespoke-beds-uk | Week 1 |
| 4 | /blogs/news/custom-made-beds-uk-bespoke-upholstered-beds-made-to-order | /pages/bespoke-beds-uk | Week 1 |
| 5 | /blogs/news/handmade-beds-uk-quality-guide | /pages/handmade-in-dewsbury | Week 1 |
| 6 | /blogs/news/how-to-choose-upholstered-bed-uk | /pages/uk-bed-buying-guide | Week 2 |
| 7 | /blogs/news/how-to-choose-the-best-bed-in-the-uk-2026-buying-guide | /pages/uk-bed-buying-guide | Week 2 |
| 8 | /pages/ottoman-bed-frame-buying-guide | /blogs/news/best-ottoman-beds-uk-2025 | Week 2 |
| 9 | /blogs/news/guest-bedroom-bed-guide-uk | /blogs/news/small-double-beds-uk-the-complete-guide-for-spare-rooms | Jan, only if still 0 clicks |
| (no action) | draft /pages/bed-size-guide | do not publish (duplicates /pages/bed-sizes-guide) | now |

Result: 28 articles go down to 21 (20 if #9 runs), and every remaining article has a unique primary query.

## Content gaps: 12 new pieces, Dec 2026 to Feb 2027 (priority order)

| # | Month | Working title | Target query (primary / secondary) | Intent | Template | Hub it feeds | Words |
|---|---|---|---|---|---|---|---|
| 1 | Dec | Ottoman vs Drawer Storage Bed: Which Is Better? | ottoman vs drawers bed / ottoman or drawer storage bed | Commercial investigation | Comparison | /collections/storage-beds, /collections/storage-beds-with-drawers | 1,400 |
| 2 | Dec | Best Mattress for an Ottoman Bed (Weight, Depth & Gas Lifts) | mattress for ottoman bed / ottoman bed mattress weight | Commercial | Buying guide | /collections/mattresses, /collections/ottoman-beds | 1,300 |
| 3 | Dec | King vs Super King Bed: Size, Room and Price Compared | king vs super king / super king bed size uk | Commercial investigation | Comparison | /collections/king-size-beds, /collections/super-king-beds | 1,300 |
| 4 | Dec | Small Double vs Double Bed: 4ft vs 4ft6 | small double vs double / 4ft vs 4ft6 bed | Commercial investigation | Comparison | /collections/small-double-beds, /collections/double-beds | 1,200 |
| 5 | Jan | Wingback vs Chesterfield Bed: Which Suits Your Room? | wingback vs chesterfield bed | Commercial investigation | Comparison | /collections/wingback-beds, /collections/chesterfield-beds | 1,300 |
| 6 | Jan | Mattress Firmness Guide UK: Soft, Medium or Firm? | mattress firmness guide / firm vs medium mattress | Informational | How-to/guide (after publishing /pages/mattress-guide as pillar) | /collections/mattresses | 1,500 |
| 7 | Jan | How to Attach a Headboard to a Divan Bed | how to attach headboard to divan bed / do headboards fit divan beds | Informational | How-to (with step photos from the workshop) | /collections/headboards, /collections/divan-beds | 1,200 |
| 8 | Jan | Headboard Size Guide UK: Widths and Heights (24" vs 54") | headboard sizes uk / headboard height guide | Informational | Size guide | /collections/headboards | 1,200 |
| 9 | Feb | Best Bed for a Box Room (UK Guide) | box room bed ideas / bed for box room | Commercial | Listicle/guide | /collections/single-ottoman-beds, /collections/single-storage-beds, /pages/single-beds-3ft-uk | 1,300 |
| 10 | Feb | Toddler Bed to Single Bed: When and What Size? | what size bed for a child / when to move to a single bed | Informational | Guide | /collections/kids-beds, /collections/kids-single-beds | 1,200 |
| 11 | Feb | Best Bed Fabric for Pets: Velvet, Bouclé or Weave? | best bed fabric for pets / velvet bed with cats | Commercial investigation | Comparison | /collections/velvet-beds (F-5), /pages/request-a-swatch | 1,300 |
| 12 | Feb | Beds for Sloping Ceilings & Loft Conversions | bed for sloping ceiling / loft conversion bedroom bed | Commercial | Guide | /collections/divan-beds, /collections/headboards (24"), /collections/ottoman-beds | 1,200 |

Every new piece links (a) to its hub collection with the primary-query anchor, (b) to 2 same-cluster spokes, and (c) to /pages/uk-bed-buying-guide or /pages/bed-sizes-guide. Each hub's `sr-collection-guide` block (theme/templates/collection.json) gets the new piece added to `links` on publish. Use Article + FAQPage schema (theme/snippets/sr-schema.liquid already emits these for 7 articles) and the E-E-A-T standard from seo-content: workshop photos, a named maker as author, and measured figures (e.g. real strut ratings and storage litres).

## Internal-link matrix: existing articles to collections (after merges)

Mandatory: every article links up to its primary hub, and the hub's guide block links back. Use one link per target per article, with exactly these anchors.

| Article (/blogs/news/...) | Primary hub + anchor | Secondary link + anchor | Spoke-to-spoke (same cluster) |
|---|---|---|---|
| best-ottoman-beds-uk-2025 | /collections/ottoman-beds "ottoman beds" | /collections/king-size-ottoman-beds "king size ottoman beds"; /collections/divan-ottoman-beds "ottoman divan beds" | how-do-ottoman-beds-work, ottoman-storage..., #1, #2 |
| how-do-ottoman-beds-work | /collections/ottoman-beds "gas lift ottoman beds" | /collections/divan-ottoman-beds "gas lift divan bases" | best-ottoman..., ottoman-storage..., #2 |
| ottoman-storage-beds-uk-how-much-storage... | /collections/ottoman-beds "ottoman storage beds" | /collections/double-ottoman-beds "double ottoman beds"; /collections/king-size-ottoman-beds "king size ottoman storage" | how-do..., #1 |
| ottoman-bed-vs-divan-bed-uk | /collections/ottoman-beds "ottoman beds" | /collections/divan-beds "divan beds" | divan-base-buying-guide-uk, best-ottoman... |
| storage-bed-small-uk-bedroom-guide | /collections/storage-beds "storage beds" | /collections/small-double-storage-beds "small double storage beds"; /collections/single-storage-beds "single storage beds" | best-beds-for-small-bedrooms, #1, #9 |
| divan-base-buying-guide-uk | /collections/divan-beds "divan beds" | /collections/storage-beds-with-drawers "divan beds with drawers"; /collections/divan-ottoman-beds "ottoman divan base" | divan-bed-vs-bed-frame-uk, #7 |
| divan-bed-vs-bed-frame-uk | /collections/divan-beds "upholstered divan beds" | /collections/upholstered-beds "upholstered bed frames" | divan-base..., ottoman-vs-divan |
| wingback-bed-buying-guide-uk | /collections/wingback-beds "wingback beds" | /collections/velvet-beds "velvet wingback beds" | chesterfield guide, #5 |
| chesterfield-beds-uk-buying-guide | /collections/chesterfield-beds "chesterfield beds" | /collections/headboards "buttoned headboards" | wingback guide, #5 |
| how-to-style-king-size-upholstered-bed-uk | /collections/king-size-beds "king size upholstered beds" | /collections/panel-beds "panel beds" | best-velvet-bed-colours, #3 |
| velvet-bed-frames-uk-style-guide | /collections/velvet-beds "velvet bed frames" | /collections/wingback-beds "velvet wingback beds" (once only) | colours, velvet-vs-boucle, #11 |
| best-velvet-bed-colours-2025 | /collections/velvet-beds "velvet beds" | /pages/request-a-swatch "order free velvet swatches" | velvet style guide, style-king |
| velvet-vs-boucle-bed | /collections/velvet-beds "velvet beds" | /products/cloud-teddy-boucle-ottoman-gas-lift-storage-bed "teddy bouclé ottoman bed" | boucle-beds-trend, care, #11 |
| boucle-beds-trend | /collections/upholstered-beds "upholstered beds" | /products/cloud-teddy-boucle-ottoman-gas-lift-storage-bed "bouclé storage bed" | velvet-vs-boucle, care |
| how-to-care-for-an-upholstered-bed-and-mattress | /collections/upholstered-beds "upholstered beds" | /collections/mattresses "mattresses"; /pages/aftercare-and-feedback "5-year guarantee and aftercare" | velvet-vs-boucle, #6 |
| best-beds-for-small-bedrooms | /collections/small-double-beds "small double beds" | /collections/storage-beds "storage beds for small rooms" | storage-bed-small, measure, #9 |
| how-to-measure-bedroom-for-new-bed-uk | /pages/bed-sizes-guide "UK bed sizes" | /collections/king-size-beds "king size beds" | best-beds-small, #3, #4 |
| small-double-beds-uk-...-spare-rooms | /collections/small-double-beds "4ft small double beds" | /collections/small-double-ottoman-beds "small double ottoman beds" | best-beds-small, #4 |
| guest-bedroom-bed-guide-uk (until merged) | /collections/small-double-beds "small double bed for a guest room" | /collections/double-divan-beds "double divan beds" | small-double guide |
| kids-upholstered-beds-uk-guide | /collections/kids-beds "kids beds" | /collections/kids-single-beds "kids single beds"; /collections/mattresses "children's mattresses" | #10 |
| pocket-sprung-vs-memory-foam-mattress | /collections/mattresses "pocket sprung and memory foam mattresses" | /pages/mattress-guide "mattress finder" (once published) | #2, #6 |

Reverse links (hub to spokes), in theme/templates/collection.json `sr-collection-guide` blocks: every hub listed above gets 2-4 of its spokes. Add new blocks for velvet-beds, king-size-beds/super-king-beds, small-double-beds and headboards (topical links, not just divans and swatches).

Pre-delivery checks: no two kept pieces share a primary query; every spoke has its hub link plus 2 or more same-cluster links plus a related-guides block (3+ incoming); all 21 kept articles and 12 new pieces map to a hub, so there are no orphans; spoke targets are 1,200-1,800 words and the pillar is 2,500+ (uk-bed-buying-guide should grow from 1,428 to 2,500 after absorbing #6/#7 in the merge table).

## What already works
- Every crawled URL returns 200, canonicals match, and there are no orphans (crawl-summary).
- The core comparison and buying-guide spokes exist and are distinct: ottoman vs divan, divan vs frame, divan base guide, velvet vs bouclé, wingback and chesterfield guides.
- The earlier duplicate set from plan §2 (ottoman-bed-vs-divan-bed, wingback-beds-guide, velvet-beds-uk-why...) is already gone from the sitemap.
- theme/sections/sr-collection-guide.liquid gives collections a mechanism to link down to guides (10 blocks written).
- Articles carry Article + Person schema (28/28), and 7 also have FAQPage.
- Article bodies already link to products and collections (best-ottoman: 11 body links; velvet style guide: 16).
- /pages/bed-sizes-guide (1,351w) and /pages/uk-bed-buying-guide (1,428w) are solid pillar candidates.

## Score: 58/100
The cluster foundations are good (distinct comparison spokes, collection guide blocks). However, 9 merge-worthy duplicates, a missing fabric hub, broken or redirected guide links and four hubs with no spokes are splitting authority across competing URLs.
