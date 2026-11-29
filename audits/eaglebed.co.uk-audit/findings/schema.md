# Schema / Structured Data findings - eaglebed.co.uk

Audited 2026-11-29. Live HTML fetched for: home, 3 products (cambridge-storage-panel-bed-frame [has review], multi-mini-line-luxury-upholstered-bed, luxury-fluted-velvet-upholstered-bed-frame [video]), 2 collections (ottoman-beds, wingback-beds), 2 articles (velvet-bed-frames-uk-style-guide, best-beds-for-small-bedrooms), /pages/about-us, /pages/faq. Plus crawl.json schema_types for all 228 URLs and theme/snippets/sr-schema.liquid.
All JSON-LD parsed as valid JSON. No Microdata/RDFa. Rich Results Test not reachable from here (external host), so validation is by manual check against Google docs.

## KEY CONTEXT: the repo snippet is NOT what is live
theme/snippets/sr-schema.liquid (rendered from theme/layout/theme.liquid line 37) produces a combined ["Organization","FurnitureStore"] node, WebSite, Product with priceValidUntil, CollectionPage+ItemList on collections and BlogPosting on articles. None of that is on the live site. Live shows: separate Organization (home only) / FurnitureStore #store blocks, no priceValidUntil, BreadcrumbList-only collections, `Article` with `http://schema.org/` context. This matches docs/02-organic-growth-plan.md ("publish ABBAS 3D, fixes head/canonical/schema"): the repo version is staged and unpublished. Publishing it as-is would REGRESS several things the live site does well (see F2). Fix the snippet first, then publish.

## What already works (live)
- Product on 145/145 products, valid JSON, absolute image URLs (up to 6 images, width=1200), brand, sku per variant, category, one Offer per variant with price (string, e.g. "233.99"), priceCurrency GBP, availability, itemCondition, seller.
- Offer-level shippingDetails: free GB (ENG/SCT/WLS) and GBP 90 Northern Ireland, with handlingTime 1-2 and transitTime 2-3 days. Strong for merchant listings.
- hasMerchantReturnPolicy on every offer: GB, 14 days, FreeReturn, link https://www.eaglebed.co.uk/policies/refund-policy (200 OK). Matches the visible /pages/returns-policy ("14-Day Free Returns", we collect). Consistent.
- BreadcrumbList on all 145 products and 26 collections, absolute URLs, 3-level on products.
- Home: Organization (ContactPoint, ImageObject logo, 3 sameAs, address), WebSite + SearchAction (target https://www.eaglebed.co.uk/search?q={search_term_string}), FurnitureStore with address, telephone, openingHoursSpecification, priceRange, areaServed.
- Judge.me emits a valid aggregateRating + Review (ratingValue "5.00", reviewCount 1, 1 review) on the 2 products that have reviews.
- Phone, address, postcode identical across all blocks.
- No deprecated types (no HowTo, SpecialAnnouncement, etc.). @context https://schema.org on Product/FurnitureStore blocks.

## Findings

### F1. Only 2 of 145 products can show ratings: a review-volume problem, not a markup problem (High)
Evidence: Review/AggregateRating in schema on only /products/cambridge-storage-panel-bed-frame (ratingValue 5.00, reviewCount 1) and /products/side-lift-ottoman-gas-lift-storage-bed. Every other product page has Judge.me `data-average-rating='0.00'`. Judge.me therefore has nothing to pipe. The repo snippet already contains the metafield-driven aggregateRating (sr-schema.liquid lines 46, 66-68) and it correctly emits only when rating_count > 0. Do NOT fabricate or copy site-wide ratings onto products (Google manual-action risk; self-serving Organization ratings are ignored anyway).
Fix:
1. Real lever = collect reviews: Judge.me admin > Settings > Review requests: automatic request email ~7-14 days after delivery (made-to-order lead time + delivery), plus a reminder; import historic reviews (Judge.me > Reviews > Import) and Google/Trustpilot/Facebook testimonials if licensed to import.
2. Once reviews exist, the markup is ready (see F3 for the merged version).

### F2. Staged sr-schema.liquid would drop live fields if published as-is (High)
Compared to live Product offers, the repo snippet:
- has no hasMerchantReturnPolicy (live has it);
- uses one flat shippingDetails of free GB only, and loses the GBP 90 Northern Ireland rate that the live offers declare (misstates shipping to NI);
- dropped Organization alternateName, contactPoint, ImageObject logo;
- uses a different Facebook sameAs (https://www.facebook.com/share/1CRno6bbgH/) than live (https://www.facebook.com/share/1GQsNDz1cV/). One of them is wrong; confirm the real page and use one value everywhere.
Positive additions to keep: priceValidUntil, CollectionPage+ItemList, BlogPosting with image and Organization author, single combined org node on every page, Product `@id`.
Fix: patch sr-schema.liquid per F3/F4/F5 below before publishing, and do a diff of live vs preview JSON-LD (view-source) before go-live.

### F3. Product JSON-LD is split across 3-4 blocks and the rating block is a separate, offer-less Product (High)
Evidence on /products/cambridge-storage-panel-bed-frame (4 ld+json blocks):
 1. FurnitureStore @graph (head);
 2. main Product (@id https://www.eaglebed.co.uk/products/...#product) + BreadcrumbList + FAQPage in one @graph (body);
 3. Judge.me `class="jdgm-server-jld"` Product with RELATIVE @id "/products/...#product", only name/image/aggregateRating/review, no offers, no brand;
 4. `v2-ai-data` app snippet Product with only additionalProperty (customisation, fabric type, etc.), no name.
Products without reviews (e.g. multi-mini-line) have blocks 1, 2, 4. Google does not reliably merge a relative-@id fragment with the absolute one, so the rating may be evaluated as a separate Product with no offers, and block 4 is a nameless Product (will show as warnings/"missing name" in Rich Results Test). 
Fix (recommended): own the whole Product node in theme code.
 a) Judge.me admin > Settings > (SEO / structured data / "Rich snippets") turn off Judge.me's JSON-LD output (exact label varies; check Judge.me Settings > Preferences). Keep the widget.
 b) Add rating to the main node using the standard Shopify review metafields (Judge.me writes `reviews.rating` / `reviews.rating_count`; verify in Shopify admin > Settings > Custom data > Products that these metafields exist and are populated on the 2 reviewed products; fall back to Judge.me's `judgeme.badge` is HTML-only and not usable).
 c) Fold the app's additionalProperty into the main node (see snippet) or ask the app owner to attach to the same @id, or disable the v2-ai-data JSON-LD for products if it is an AI-visibility app you do not need.
Liquid (replace lines 46 and 66-68 of theme/snippets/sr-schema.liquid; the repo snippet already uses `rating.rating`, which is correct for the rating-typed metafield):
```liquid
{%- assign rating = product.metafields.reviews.rating.value -%}
{%- assign rating_count = product.metafields.reviews.rating_count.value | default: 0 -%}
...
{%- if rating != blank and rating_count > 0 %}
"aggregateRating": { "@type": "AggregateRating", "ratingValue": {{ rating.rating | json }}, "bestRating": {{ rating.scale_max | json }}, "worstRating": {{ rating.scale_min | json }}, "reviewCount": {{ rating_count | json }} },
{%- endif %}
```
Individual `review` entries cannot be read from metafields; stars in Google need only aggregateRating, so dropping Judge.me's block loses nothing needed. If you prefer to keep Judge.me's block, leave its output on and do not add aggregateRating to the theme block (otherwise two ratings = duplicates).

### F4. Product field gaps and a heavy payload (Medium)
- priceValidUntil missing on live offers (in repo, fine). Recommended for merchant listings; the repo expression `'now' | date: '%s' | plus: 31536000 | date: '%Y-12-31'` yields 31 Dec of next year: OK.
- No gtin/mpn. Custom made-to-order beds have no GTIN: acceptable, but add `"mpn": sku` (variant sku, e.g. EB-CAMSTO-3FT) at Offer level / Product level to help Merchant Center matching. Do not invent GTINs.
- availability is always InStock live; repo maps unavailable to PreOrder. For made-to-order lead times use InStock plus deliveryTime handlingTime (already there); raise handlingTime to the real build time if > 2 days (check: delivery copy says 3-5 working days, schema says handling 1-2 + transit 2-3 = 3-5, consistent).
- 5 offers x (2 shippingDetails + returnPolicy) repeated per variant = ~20 KB JSON-LD per product. Compact option: one AggregateOffer (lowPrice/highPrice/offerCount) with a single shared shippingDetails/returnPolicy, or define them once as Offer-level only on the first/default offer. Not urgent; keep per-variant offers if you want variant prices in Google.
- Staged repo version has `"price": {{ v.price | divided_by: 100.0 | json }}` -> number; fine.
Suggested addition to the Offer in sr-schema.liquid:
```liquid
"mpn": {{ v.sku | json }},
"hasMerchantReturnPolicy": { "@type": "MerchantReturnPolicy", "applicableCountry": "GB", "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow", "merchantReturnDays": 14, "returnMethod": "https://schema.org/ReturnByMail", "returnFees": "https://schema.org/FreeReturn", "merchantReturnLink": {{ shop.url | append: '/policies/refund-policy' | json }} },
"shippingDetails": [
 { "@type": "OfferShippingDetails", "shippingRate": { "@type": "MonetaryAmount", "value": 0, "currency": "GBP" }, "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "GB", "addressRegion": ["ENG","SCT","WLS"] }, "deliveryTime": { "@type": "ShippingDeliveryTime", "handlingTime": { "@type": "QuantitativeValue", "minValue": 1, "maxValue": 2, "unitCode": "DAY" }, "transitTime": { "@type": "QuantitativeValue", "minValue": 2, "maxValue": 3, "unitCode": "DAY" } } },
 { "@type": "OfferShippingDetails", "shippingRate": { "@type": "MonetaryAmount", "value": 90, "currency": "GBP" }, "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "GB", "addressRegion": "NIR" }, "deliveryTime": { "@type": "ShippingDeliveryTime", "handlingTime": { "@type": "QuantitativeValue", "minValue": 1, "maxValue": 2, "unitCode": "DAY" }, "transitTime": { "@type": "QuantitativeValue", "minValue": 2, "maxValue": 3, "unitCode": "DAY" } } }
]
```
(Confirm the GBP 90 NI rate and Highlands/islands policy with the business; the live markup says NI GBP 90 but nothing for Highlands/Channel Islands.)

### F5. Articles: wrong author type, no image, contradictory dates, http context (High)
Evidence (live, both articles): `"@context": "http://schema.org/"`, `@type: Article`, relative `@id` "/blogs/news/...#article", `author: {"@type":"Person","name":"Eagle Bed"}` (a company marked as Person, no url), `publisher: {"@type":"Organization","name":"Eagle Bed"}` (no logo/url/@id), NO `image`, huge `articleBody`. Velvet guide: datePublished 2026-06-09T23:12:46+01:00 but dateModified 2025-01-03T00:00:00+00:00 (before publish date) while the page says "Last updated: 20 October 2026". Best-beds-for-small-bedrooms page shows "Last updated: 19 November 2026". Google will see stale/invalid freshness signals. 28 of 33 /blogs/ URLs carry Article (the other 5 are the blog index/tag pages).
Fix: publish the staged BlogPosting in sr-schema.liquid (lines 114-132) and disable the app/theme Article block that currently emits this (the v2-ai-data / theme article section; check theme/sections article template and the app embed in Online Store > Themes > Customize > App embeds). Then:
- author: use a real named person where possible: `{"@type":"Person","name":"<real author>","url":"https://www.eaglebed.co.uk/pages/about-us"}`, otherwise keep Organization (as the repo does). The on-page byline "By the Eagle Bed workshop team" supports Organization.
- set dateModified from the real last-edit date. article.updated_at changes on any Shopify edit, which is acceptable; keep the on-page "Last updated" in sync (build it from `article.updated_at | date: '%-d %B %Y'`).
- image is present in the staged snippet only `if article.image`; make sure each article has a featured image set in Shopify admin > Online Store > Blog posts > Featured image (>=1200 px wide).
- add `"wordCount"` is optional; skip `articleBody`.

### F6. Collections have only BreadcrumbList live (Medium)
Evidence: /collections/ottoman-beds and /collections/wingback-beds have FurnitureStore + 331-byte BreadcrumbList only (26/26 collections). The staged snippet (sr-schema.liquid lines 100-113) adds CollectionPage + ItemList(24 product URLs, numberOfItems). That is correct and worth publishing, but Google gives no rich result for it; value is entity clarity for crawlers/AI. Improvements to staged code: put `"@id"` on CollectionPage, add `"isPartOf": {"@id": "https://www.eaglebed.co.uk/#website"}`, and cap ItemList to the products actually on page 1 (`paginate.items`) rather than a hard 24; `numberOfItems` should equal items listed:
```liquid
"mainEntity":{"@type":"ItemList","numberOfItems":{{ collection.products.size }},...
```
Do not add Product rich markup inside ItemList (Google does not support it for listing pages).

### F7. FurnitureStore/Organization local-business gaps (Medium)
Live and staged: has address, telephone, openingHoursSpecification (Mon-Fri 09:00-18:00), sameAs (home only), priceRange. Missing: `geo` (lat/long of the Pepproyd Street workshop - take from Google Maps, do not guess), `image` (storefront/showroom photo), `hasMap` (Google Maps URL), `logo` on the FurnitureStore node, `sameAs` on the FurnitureStore node and on non-home pages (live puts the Organization only on the home page; every other page carries just a FurnitureStore stub whose `parentOrganization` points at a #organization node that is not on that page). Logo file is `WhatsApp_Image_2026-06-01_at_3.17.06_PM.jpg`: use a clean square logo >= 112x112 px PNG/JPG. Opening hours: if the showroom is by appointment or open Saturday, the 09:00-18:00 Mon-Fri spec must match Google Business Profile (see local findings). Postal streetAddress "Pepproyd Street, Eastborough" (live) vs "Pepproyd Street" (repo) - pick one to match GBP.
Fix: in sr-schema.liquid org node add
```liquid
"geo": { "@type": "GeoCoordinates", "latitude": <from Google Maps>, "longitude": <from Google Maps> },
"hasMap": "<Google Maps share URL>",
"image": {{ showroom_image_url | json }},
"contactPoint": { "@type": "ContactPoint", "contactType": "customer service", "telephone": "+447417439197", "email": {{ shop.email | json }}, "areaServed": "GB", "availableLanguage": "English" }
```
Use one phone format everywhere (live mixes "+44 7417 439197" and the repo "+447417439197"; both valid, pick E.164). Also prefer a business-domain email over a gmail address in schema if one exists.

### F8. FAQPage on 161 pages: no Google SERP benefit (Info)
Evidence: FAQPage on 145 products, 9 pages (e.g. /pages/about-us, 2 Qs), 7 blog posts (e.g. best-beds-for-small-bedrooms, 8 Qs). Google retired FAQ rich results for all sites on 2026-05-07 (this supersedes the 2023 gov/health-only restriction), so there is no SERP feature to win. Any AI/GEO benefit is unconfirmed. It is not harmful and the staged theme already sets product-level `faq_schema: false` (tools/build_templates.py line 187), so publishing will drop 145 product FAQPage blocks. Recommendation: do not spend time adding more; the visible FAQ content is what matters. Note /pages/faq itself has no FAQPage (crawl shows no FAQPage), which is fine. For real customer Q&A use QAPage, not FAQPage.

### F9. WebSite/SearchAction only on home (Info, correct)
WebSite belongs on the home page only; SearchAction target resolves to /search?q=. Sitelinks search box is no longer a Google feature, so this has no visible benefit, harmless. Staged snippet emits WebSite on every page: prefer to wrap it in `{% if request.page_type == 'index' %}` to avoid duplicating the node.

### F10. VideoObject on fluted velvet product (Low)
Evidence: description is the product description with literal "\n" and ends "..." (truncated), uploadDate "2026-10-07" (no timezone), contentUrl ends `?v=0`, no `duration`, no `embedUrl`. Fix: set a clean one-sentence description, `uploadDate` ISO 8601 with offset (2026-10-07T09:00:00+01:00) and add `duration` ("PT0M45S"). Only 1 product has it.

### F11. Judge.me Review author privacy/quality (Low)
Review authorName shows "miss susan griffin" (lowercased full name). Judge.me admin > Settings > Reviewer name format: set to "First name + initial" to avoid exposing full names.

## Missing opportunities (do not exceed what is real)
- Product-level `review`/`aggregateRating` once reviews grow (F1/F3).
- `ProductGroup` + `hasVariant` (size variants) is the Google-preferred model for variants sharing one page; optional, only if Merchant Center variant grouping is wanted.
- `AboutPage`/`ContactPage` WebPage types for /pages/about-us and /pages/get-in-touch (no rich result; low).
- `Person` for the real author(s) with `sameAs` once an author byline exists.
- ProfilePage/LocalBusiness `department` for the showroom if appointments are offered (low).
Not recommended: HowTo, SpecialAnnouncement (deprecated), new FAQPage (no SERP benefit), Organization/site-wide self-serving AggregateRating.

## Priority order
1. F2 patch staged sr-schema.liquid (return policy, NI shipping, sameAs consistency) before publishing the theme.
2. F5 fix Article (author type, image, dates, https context) via the staged BlogPosting.
3. F3 de-duplicate Product blocks; one Product node owns rating.
4. F1 start a review-collection programme in Judge.me.
5. F7, F4, F6 enrichments; F8-F11 housekeeping.

## Score: 66/100
Live Product/Offer markup (shipping, returns, per-variant offers, breadcrumbs, org/search) is unusually complete and valid, but ratings are on 2 of 145 products, Articles have invalid/contradictory markup, products carry 3-4 split Product nodes, and the repo's improved snippet is unpublished and would regress shipping/returns if shipped unpatched.
