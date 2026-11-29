# E-commerce SEO findings: eaglebed.co.uk (audit date 2026-11-29)

Source: on-page analysis (static). Marketplace data: none (DataForSEO has no credentials; Amazon/eBay/OnBuy hosts are blocked from this sandbox and WebSearch is unavailable).
Evidence base: crawl.json (228 URLs), the public products.json (145 products, 763 variants), 12 live product pages sampled with their .js JSON (cambridge-storage-panel-bed-frame, mayfair-ottoman-gas-lift-divan-bed, chester-kids-upholstered-bed, memory-foam-mattress-uk, haven-upholstered-headboard, florida-panel-upholstered-bed-frame, side-lift-ottoman-gas-lift-storage-bed, hilton-wingback-upholstered-bed-frame, chesterfield-upholstered-bed-frame, divan-drawer-storage-base, 3000-pocket-sprung-mattress-uk, upholstered-ottoman-storage-box), and /collections/ottoman-beds live (plus a filtered/sorted variant).
Note: the sitemap "products" group has 146 URLs but one is the homepage; there are 145 real products.

## Findings

### 1. Compare-at "was" price is a flat 10% on every variant, set for Black Friday (High, legal/trust)
- products.json: 763/763 variants have compare_at_price, and price/compare_at = 0.90 on all 763. Every product shows "Save 10%" (class eb3d-price__save) on PDPs and cards. ops/CHANGELOG.md says the compare-at values were set 23 Nov ~11:07 UTC and promoted as "10% off ... until Monday 30 November".
- Today is 29 Nov; the promo ends tomorrow. Nothing in the repo or on the site removes the compare-at automatically. If the compare-at stays after 30 Nov, the store carries a permanent "was" price on all 145 products, which is the exact pattern docs/02-organic-growth-plan.md flags as a DMCC Act 2024 / CMA drip-pricing and reference-price risk.
- Good sign: the Shopify description text on all 145 products hard-codes a price table, and for 142/145 it equals the compare-at price (e.g. Mayfair Ottoman Single £363.99 vs live £327.59). That suggests the compare-at was a genuine earlier price, but only the owner can confirm it was charged for a meaningful recent period (CMA expects the "was" price to have been charged for at least 28 days, or a clear statement of how long).
- Fix: (a) on 1 Dec bulk-clear compare_at_price (Shopify admin > Products > select all > Bulk edit > Compare-at price, or a CSV import), and remove `<p class="eb-seasonal">` from /collections/ottoman-beds and /collections/small-double-beds as already planned; (b) keep a dated record of the pre-23-Nov prices as evidence; (c) never run a rolling discount; (d) add "Offer ends 30 Nov" text if sale is ever extended.

### 2. Hard-coded prices in product descriptions drift from live prices (High)
- All 145 descriptions contain "Sizes and prices Single (3FT) £xxx; ..." in the body. These copy into the Product JSON-LD "description" (up to 5,000 chars) and the Google Merchant feed description. 3/145 do not match compare-at prices (already stale).
- After the sale ends, the description will show a price that matches neither the live price nor the (cleared) compare-at: a Merchant Center "price mismatch / misleading price" risk and a trust issue.
- Fix: remove the price sentence from descriptions (bulk edit or Matrixify/CSV find-replace on "Sizes and prices ..."); the variant picker already shows live prices. If kept, build it from variant data in the section (eb3d-product; the live section file is not in this repo).

### 3. No GTIN/MPN anywhere; SKU missing on some products (High for Shopping, Medium otherwise)
- products.json: barcode populated on 0/763 variants in the feed (one sampled product, hilton-wingback-upholstered-bed-frame, has 8-digit barcodes 17486234... on all 5 variants but they are not emitted in schema; they look like internal numbers rather than GS1 GTINs). Rendered JSON-LD has no gtin/gtin13/mpn. sku present on 580/763 variants; products without SKU include haven-upholstered-headboard (0/5) and hilton-wingback-upholstered-bed-frame (0/5).
- For handmade own-brand furniture, GTINs are legitimately absent. Google still requires an identifier or `identifier_exists = no`, and brand + mpn are the fallback. Without it Merchant Center may limit free-listing visibility ("Missing value [gtin]" warnings).
- Fix: set the Shopify variant SKU on all 763 variants (pattern already used: EB-MAYOTT-3FT) and emit `"mpn": sku` in the Product/Offer JSON-LD; in the Google & YouTube channel mark "no GTIN" (identifier_exists=false). Remove the non-GTIN barcodes from Hilton or confirm they are real GTINs.

### 4. Product JSON-LD: three Product blocks per PDP, duplicated @id, noisy options markup (Medium)
- Each PDP has 3 JSON-LD scripts: FurnitureStore (id #store), a @graph with Product + BreadcrumbList + FAQPage (id ...#product), and a second standalone Product with the same @id carrying `additionalProperty`. The second block (about 10 KB) repeats "Fabric Type" five times with truncated strings such as "Blue, Grey, Cream, Black (Steel), Silver, ...and 10 more" and valueReference entries literally named "...and 10 more". Same pattern on all sampled products.
- Why it matters: duplicated entity ids are merged inconsistently by parsers; the junk values are low quality and could be rejected as spam markup. Organization @id also differs between nodes (#store vs #organization).
- The repo's theme/snippets/sr-schema.liquid does not match what is live: the repo version emits Org+WebSite and Product with Offer "PreOrder" for unavailable variants, no MerchantReturnPolicy, and a CollectionPage/ItemList for collections; the live pages have hasMerchantReturnPolicy and, on collections, only BreadcrumbList (no CollectionPage). Either the repo is out of date or the live output comes from the eb3d-product section / an app. Confirm which file produces the live JSON-LD (Online Store > Themes > Edit code) and keep the repo in sync.
- Fix: merge `additionalProperty` into the single Product node, emit one "Fabric" property with the family names only (Plush Velvet, Chenille, ...), drop the "...and N more" rows, and unify the Organization @id.

### 5. Offer-level schema completeness: strong, a few gaps (Medium)
Present on all 145 products (crawl: Product, Offer, Brand, OfferShippingDetails, MerchantReturnPolicy, ShippingDeliveryTime): name, description, 6 images, sku (most), brand Eagle Bed, category, price, GBP, availability, itemCondition, seller, free GB shipping (England/Scotland/Wales) plus £90 Northern Ireland, handling 1-2 days, transit 2-3 days, 14-day free-return policy with link.
Gaps:
- No priceValidUntil in the rendered Offer (repo snippet has it, live does not). Recommended for merchant listings.
- Offers are listed per variant (5 Offer nodes) with no AggregateOffer/lowPrice; acceptable, but Google may show the lowest price only. Consider `AggregateOffer` with lowPrice/highPrice/offerCount, or keep offers and add `"url"` with `?variant=`. (Current Offer urls use ?variant=ID while the canonical stays clean: good.)
- Shipping transit 2-3 days + handling 1-2 days totals 3-5 days, which matches "3-5 working days" copy. But products are made to order; handling time of 1-2 days is optimistic if the workshop turnaround is longer. Align schema, Merchant Center shipping settings and page copy.
- merchantReturnLink points to /policies/refund-policy, but the site also has /pages/returns-policy (crawled, own H1); two returns pages may disagree. Pick one URL as canonical and make sure both state "14 days, free, unused/unassembled".
- Availability: all 763 variants are available (no stock tracking). The repo snippet would mark unavailable as PreOrder; made-to-order beds should be MadeToOrder-style handling (schema.org has no such value; InStock plus honest lead time is acceptable).

### 6. Reviews markup on only 2 of 145 products, each backed by a single review (High for CTR, Medium for risk)
- Only cambridge-storage-panel-bed-frame and side-lift-ottoman-gas-lift-storage-bed carry AggregateRating (ratingValue 5.00, reviewCount 1, bestRating 5) via the Judge.me app markup. The Judge.me widget is on every PDP (about 180-230 jdgm references per page) but the rating badge is hidden when data-average-rating = 0.00, and the theme hides the preview badge on product, collection and index templates by CSS (`.jdgm-preview-badge[data-template=...]{display:none}`), so no stars are shown on cards or collections either.
- A single 5-star review is too thin to earn stars and will look manipulative if shown prominently.
- Fix: (a) Judge.me > Settings > Review request emails: automate post-delivery requests (14-21 days after delivery for made-to-order furniture), include photos; (b) import existing Google/Trustpilot/Facebook reviews through Judge.me import (only genuine ones); (c) show aggregate on products once >= 3-5 reviews; (d) use the shop-level count (sr-reviews.liquid reads shop.metafields.judgeme) on the homepage and collections as a store rating, but do not mark shop reviews up as product reviews; (e) group reviews across near-identical variants of the same design using Judge.me "product groups".
- Do not add Review markup by hand.

### 7. Product descriptions are templated: high near-duplication across the catalogue (High)
- Every description follows one skeleton (Key features, Sizes and prices, Materials & build, Mattress, Delivery/returns/warranty, FAQ, plus a closing "Compare with ..." line). Length is uniform: 94 of 145 sit between 2,000 and 2,500 plain-text characters; crawl shows 820-1,100 words per PDP (all text including menus and gallery).
- Similarity test (4-word shingle Jaccard against each product's nearest neighbour in the catalogue): median 0.55; 101/145 products >= 0.50 and 18/145 >= 0.70. Near-duplicate sets are the families Mayfair (10+ variants), Aurora, Regal, Monarch, Mini Line, Chester/Chesterfield, and the 17 headboards (identical 826-833 word counts across 8+ pages).
- Positive: it is original copy (not manufacturer copy-paste) and each page has its own FAQ with product-name questions, which is good structure. The risk is Google folding family variants into one cluster and canonicalising to a sibling.
- Fix, highest value first: rewrite the first 100 words and the FAQ for the top 20 revenue products (design story, headboard height in cm, what is different from the sibling, fabric photos); move shared boilerplate (delivery, returns, warranty, mattress) into a shared tab/section (theme section sr-pdp-extras.liquid already exists for this) so it is not repeated 145 times in the description field; add a distinguishing spec table (headboard height, bed length/width, storage depth).

### 8. Product titles: bed type present, size not, brand suffix repeated (Medium)
- All 145 titles contain the product type (bed, headboard, mattress, base, box) and all `<title>` tags end "| Eagle Bed" (crawl: 6 titles >60 chars, 4 <30 across the site). Sizes live in variants (Single 3FT ... Super King 6FT), so titles never name a size. That is correct for a size-selectable listing and there are separate size collections (single/double/king/small-double/super-king) that carry the size queries.
- Weaknesses: (a) generic type words only: some titles, e.g. "Elegant Panel Bed", "Tower Bed", "Star Unique Bed", "Coca Designer Bed", give no differentiating material/style; (b) Shopify product titles use an en-dash long form ("Mayfair Ottoman Storage Bed – End-Opening Gas Lift Ottoman Bed") but the SEO titles are shorter; keep these aligned for Shopping feed titles; (c) mattress titles are the only ones with size range ("Single to Super King") which is good.
- Fix: for the feed, set the Google Shopping title to "[Design] [Type], [Fabric], [Size range]" via the Google & YouTube app or a supplemental feed; leave on-page titles as is.

### 9. Images and alt text: the 5,906 empty alts are mostly intentional but include real gaps (Medium)
- Crawl: 8,241 images, 5,906 with alt="", 0 missing alt attribute. Sample PDP (mayfair-ottoman-gas-lift-divan-bed) has 53 img tags: 39 empty, 14 filled. Breakdown:
  - 9 in header/mega-menu: collection thumbnails (cdn/shop/collections/...), repeated on every page of the site (about 9 x 228 = 2,050 of the 5,906).
  - Gallery thumbnails (width=160, one per media item) all alt="" (decorative duplicates of the main images): correct, they duplicate the main image.
  - Related/"More from collection" product cards: theme/snippets/sr-card.liquid hard-codes `alt: ''` on both the main and hover image. This is acceptable only because the card link also contains the product name as text, but a linked image with empty alt inside an `aria-hidden` anchor is fine for accessibility and neutral for SEO.
  - Gallery main slides: first image alt is filled from Shopify media (e.g. "Mayfair Ottoman Storage Bed with a Mayfair line headboard and end-opening gas lift base, front view studio photo"); slides 2..N render `alt=""` in `<img>` and carry the text only in `data-alt`, e.g. "... (image 2)". Product media alt text in Shopify is set on 100% of sampled media (all 12 products), so the data is there; the eb3d-product section (live theme only, not in the repo) simply does not output it for slides 2+. Zoom/"lightbox" images at width=1000/720 carry `alt=""` too.
  - Mattress and "reasons" images in page body (e.g. 21.png, 148.png, WhatsAppImage...jpg) have `alt=""`; these are real content images (customer or workshop photos) that should be described.
- Pattern of alt text: "[Product] [descriptor], studio product photo" / "front view" / "(image N)". Auto-generated style, short, but unique per product. "studio product photo" is filler.
- Image sources: many are Gemini-generated PNGs (`Gemini_Generated_Image_*.png`) and `Screenshot_2025-12-22_...png`, `WhatsAppImage...jpg`. PNG is served through Shopify's CDN (served as WebP/AVIF automatically via srcset), but the filenames are non-descriptive and AI-generated images presented as product photos can mislead buyers on a handmade product. Consider whether CGI/AI imagery is clearly distinguishable from real workshop photos (trust and Google Merchant "misrepresentation" policy), and prefer real photos of real beds.
- Fix: in the eb3d-product section output `alt="{{ media.alt | escape }}"` for every gallery slide and zoom image (keep thumbs empty); in Shopify Admin > Content > Files bulk-edit alt for body images; rename key hero files before upload (e.g. mayfair-ottoman-bed-grey-velvet.webp).

### 10. Out-of-stock and discontinued handling is untested (Low/Medium)
- All 763 variants report available: true, so no out-of-stock states exist in the live data (made-to-order, inventory not tracked). That is fine, but there is no documented process for discontinued designs. Sitemap lists all 145 products with 200 status and no redirects in the crawl.
- sr-card.liquid shows a "Made to order" badge when `p.available == false`: this will mislabel a genuinely discontinued or sold-out item as made to order.
- Fix: when retiring a design, 301 it (Online Store > Navigation > URL Redirects) to its nearest sibling or the parent collection, never 404 a ranking page; use Draft status only after the redirect exists; rename the badge logic so "unavailable" is not shown as "Made to order".

### 11. Collection pages: structure good, faceting thin (Medium)
- 26 collections, all 200, canonical self-referencing, one H1 each, intro copy 429-1,542 words (largest ottoman-beds 1,542 words), a "How to choose" guide section (sr-collection-guide.liquid, template collection.json) with links to blog guides. Pagination is `?page=N` with rel=next, 24 per page.
- Filtering (collection.json: enable_filtering, enable_sorting): live filters are price range and availability only (`filter.v.price.gte/lte`, `filter.v.availability`). There are no Size, Type, Fabric, or Colour facets, so shoppers browse the 145-item "ottoman-beds" style lists by scrolling or using the 20+ size/type collections.
- Crawl control is good: filtered/sorted URLs canonicalise to the unfiltered collection (verified on `?filter.v.price.gte=100&sort_by=price-ascending`: canonical = /collections/ottoman-beds), and robots.txt disallows `/collections/*sort_by*`, multi-filter combos and `+` tag URLs. Sorting params are blocked, so no crawl trap.
- Collection pages list 144 product cards in the HTML for a 24-per-page collection (60 images, 36 empty alt); on /collections/ottoman-beds the page has 28 unique /products/ links (24 grid + related), so the extra "cards" are recommended or menu items.
- Collection schema is only BreadcrumbList (no CollectionPage/ItemList): the repo's sr-schema.liquid has the ItemList branch, but it is not live (see finding 4).
- Fix: add Size and Fabric/Type facets via Shopify Search & Discovery app (Apps > Search & Discovery > Filters; filters from product options "Size" and a "Type" metafield); the 12 products whose option is named "SIZE" (upper case) and one "Title" product (upholstered-ottoman-storage-box) should be renamed to "Size" or they will split filter values (Shopify merges case-insensitively but app filters can show both); deploy the CollectionPage ItemList schema.

### 12. Internal linking between collections and products (Low, strong)
- Orphans: 0 (every URL in the crawl has at least one inlink). All 145 products are linked from at least one collection, and PDPs have breadcrumbs (HTML + BreadcrumbList), a "More from [Collection]" block, a "Complete the bed" mattress block, and inline body links to sibling designs ("Compare with the Mayfair Ottoman Divan Bed or ..."), mattress products and the parent collection and relevant guide. Chip navigation on collections links to 11 type collections.
- Weakness: breadcrumb uses `product.collections.first` when no collection context, e.g. an ottoman product may crumb to a size collection ("Double Beds") instead of its type; crumb in the sampled page was correct (Ottoman Beds). Also the "More from Divan Ottoman Beds" block on the Mayfair Ottoman page picks the divan-ottoman collection while the breadcrumb says "Ottoman Beds". Check that the primary collection logic is deterministic (put the primary collection first, or use a `custom.primary_collection` metafield).
- Fix: sort the collection membership so the type collection is first in Shopify (Collections > Products > manual order), or add a metafield-driven crumb in sr-schema.liquid and the PDP section.

### 13. Variant URL handling (Low, good)
- Offer URLs use `?variant=ID`, canonical on every PDP is the clean product URL (12/12 sampled; crawl: 0 canonical mismatches). `robots` meta is `max-image-preview:large` only (no noindex anywhere). No separate indexable URL per size.
- Opportunity: size-specific searches ("king size ottoman bed") are served by the 20 size/type collections, not by PDPs. Good architecture.

### 14. Merchant Center / free listings readiness (Medium, cannot verify)
- Cannot check Merchant Center status (no credentials). Structurally ready: Product schema with price, availability, image, brand, shipping, returns; free GB delivery; own returns policy. Blockers to confirm in Merchant Center > Diagnostics: (1) price mismatch caused by the 23 Nov compare-at change and by hard-coded description prices (findings 1-2); (2) missing identifiers (finding 3); (3) shipping settings vs schema (NI £90, GB free, 3-5 days); (4) returns policy URL; (5) "misrepresentation" risk from AI-generated imagery and from "Save 10%" claims; (6) Product page loads about 1.0-1.1 MB HTML and the page timing max was 5.2 s in the crawl, which can fail Google's landing-page quality checks if slow.
- Fix: Shopify Admin > Sales channels > Google & YouTube; connect Merchant Center; map product_type to Google category (Furniture > Beds & Accessories > Beds & Bed Frames = 505764; Headboards = 505765 [verify]; Mattresses = 2696); enable free listings; run the "Shipping and returns" settings with the real GB and NI rates.

### 15. Page weight on product pages (Medium; cross-reference technical)
- Sampled PDP HTML: 0.99-1.13 MB (e.g. hilton 1,117,555 bytes; memory-foam-mattress 1,008,276 bytes); collection page 373 KB; site average 778 KB. Largest parts: inline Judge.me CSS/config (100+ KB), the ~20 KB JSON-LD, duplicated gallery markup, inlined option/swatch data. This delays rendering and Google-bot crawl budget is not a problem at 228 URLs, but LCP/INP on mobile product pages will suffer.

### 16. Marketplace presence (Not assessable)
- WebSearch was unavailable; amazon.co.uk, ebay.co.uk and onbuy.com return no response from this sandbox (connection blocked). No DataForSEO credentials. Nothing in the repo or in ops/ mentions marketplace listings. Recommendation: check manually whether Eagle Bed (or copies of its designs, which are generic upholstered bed styles) are on eBay UK, Amazon UK, OnBuy, Wayfair UK and Etsy; for a made-to-order, free-delivery brand, marketplaces are optional, and Google Shopping free listings plus Facebook/Instagram Shop (already posting to IG/FB per CHANGELOG) are higher-leverage first.

## What already works
- Product JSON-LD on all 145 products with Offer, per-variant price, GBP, availability, brand, SKU (mostly), free shipping with delivery times, NI surcharge, 14-day free return policy, FAQPage and BreadcrumbList.
- Clean canonicals (variant URLs do not create duplicates), 200 on all 228 URLs, no orphans, no noindex.
- Unique, descriptive SEO titles on all products; meta descriptions on all but 4 pages site-wide.
- Per-product media alt text is set in Shopify for 100% of sampled media; the first gallery image renders it.
- Faceted/sorted URLs are canonicalised and blocked in robots.txt; collections have intro copy and guide sections and link to blog guides.
- Judge.me installed and connected; the shop-level rating can be read by the theme.
- Related-product, mattress cross-sell and sibling links on every PDP; breadcrumbs both visible and marked up.
- Black Friday intro paragraph on collections added factually (no offer claim) and scheduled for removal on 1 Dec.

## Priority actions
1. 30 Nov/1 Dec: clear compare-at on all 763 variants; remove eb-seasonal paragraphs; keep a price-history record (Critical-adjacent, High).
2. Strip hard-coded price text from all 145 descriptions; verify Merchant Center price mismatches.
3. Assign SKUs everywhere, add mpn, declare identifier_exists=no.
4. Fix duplicate Product JSON-LD; sync repo sr-schema.liquid with live.
5. Review collection programme in Judge.me (target 3-5 reviews on the top 20 products).
6. Rewrite descriptions for the top 20 products; move boilerplate to a shared section.
7. Output gallery alt for all slides; describe body images.
8. Add Size/Fabric facets; add CollectionPage ItemList schema.

## Score: 68/100
Technically solid structured data, canonical and linking foundations (schema 78, images 60, content 55, reviews 25, pricing/legal 55) but weighed down by the blanket 10% compare-at that must be unwound within a day, price text baked into descriptions, no identifiers, near-duplicate templated copy and almost no review coverage.
