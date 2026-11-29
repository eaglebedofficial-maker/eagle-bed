# Content Quality and On-Page SEO: www.eaglebed.co.uk

Audit date: 29 Nov 2026. Scope: E-E-A-T, thin pages, duplicate and cannibalising content, product descriptions, titles, meta descriptions, H1s, readability, internal linking from articles.
Data: raw/crawl.json (228 URLs) plus fresh raw fetches (render_page.py, `--mode never`) of all 28 articles, the 16 thin URLs, About, Handmade in Dewsbury, Beds West Yorkshire, 16 sampled products, and `/products.json?limit=250` (145 products, all `body_html` and image filenames). No GSC data was available, so any merge that depends on which URL already gets clicks says "check GSC first".

**Content Quality score: 64 / 100**

| Factor (this skill's internal weighting) | Score | Notes |
|---|---|---|
| Experience (20%) | 45 | No named people, no workshop photos in articles, 39% of product gallery images are AI-generated (Gemini) |
| Expertise (25%) | 65 | Accurate, specific guides (sizes, lift types, fabrics), but no author or credentials anywhere |
| Authoritativeness (25%) | 55 | Press page and Dewsbury story exist; no external citations or press mentions shown; reviews page says "zero reviews" |
| Trustworthiness (30%) | 72 | Clear prices, policies, phone and hours, and an unusually honest review policy; Gmail address, address missing from main content of Contact/About |
| Weighted E-E-A-T | **61** | |
| AI citation readiness | **74** | Answer-first intros, tables, FAQ blocks and consistent facts. Held back by no authorship, no dated updates on old posts, and duplicated/thin pages splitting signals |

---

## Findings

### 1. AI-generated images used as product gallery photos with "real photo" alt text: High
- **Evidence:** `/products.json` shows 68 of 145 products carry `Gemini_Generated_Image_*` files, which is 578 of 1,493 product images (39%). On `/products/bumper-upholstered-bed-frame`, 11 of the gallery thumbnails (`eb3d-thumb`) are Gemini files with alt text such as "close up fabric texture", "side profile", "bedroom lifestyle shot" and "handmade in the UK 5 year warranty". The first image is never AI (0 of 68), so the AI images are the supporting shots. Collection tiles in the mega-menu also use `Gemini_Generated_Image_4z54…`, `…9w8z…` and `…q135…` plus an Unsplash stock photo (`quilia-iAftdIcgpFc-unsplash.webp`), and these load on every page. The site's own Share Your Bedroom page says "Studio photos only get you so far… we are after honesty". AI shots presented as real product photos contradict that and carry consumer-protection risk (CAP Code / DMCC misleading-presentation rules) as well as a QRG trust problem.
- **Fix:** In Shopify Admin > Products > [product] > Media, replace the Gemini shots with real workshop and customer photos (the WhatsApp/IMG files already in use show that phone photos are available). If you keep any AI renders until then, label them in the alt text and caption ("Illustrative render, colour may vary"), the way the 3D colour preview already says "shape is illustrative". Replace the menu collection images under Admin > Products > Collections > [collection] > Image.

### 2. No author or experience layer on any of the 28 articles: High
- **Evidence:** No visible byline on any article. Article JSON-LD on every post says `"author":{"@type":"Person","name":"Eagle Bed"}`, which puts a brand into a Person type. The repo's `theme/snippets/sr-schema.liquid` line 122 uses `Organization`, so the live Person block comes from another source (Shopify/app article schema). The site names no people at all: no founder, maker or upholsterer on About, Handmade in Dewsbury, Press or any article. No founding year either ("founded"/"established"/"since" appear nowhere). None of the 28 articles has an in-body image (0 `<img>` inside `article-template__content`). Guides like "How Does an Ottoman Bed Work?" give no first-hand evidence such as photos of the strut, measured storage volume, or "we fit X N/m struts on a king".
- **Fix:** Create a real author, for example the owner or head upholsterer, with a 60-word bio and photo in the workshop. Set it per post under Admin > Online Store > Blog posts > [post] > Author, and show it in the article template (main-article section) as "Written by [Name], upholsterer at our Dewsbury workshop" with an "Updated [date]" line. Change the Article schema author to that Person, with `worksFor` set to the Organization (in `theme/snippets/sr-schema.liquid`, or by turning off the duplicate app/Shopify Article block). Add 2 to 4 real workshop photos to each buying guide. Add named people and a founding year to `/pages/about-us` and `/pages/handmade-in-dewsbury`.

### 3. Cannibalising and duplicate content clusters: High
| Cluster | URLs | Problem | Decision |
|---|---|---|---|
| West Yorkshire | `/pages/beds-west-yorkshire` (1,127w) vs `/blogs/news/beds-in-west-yorkshire-handmade-beds-in-dewsbury-wakefield-and-leeds` (214w) | Identical title "Beds in West Yorkshire \| Handmade in Dewsbury \| Eagle Bed" (the site's only duplicate title) | 301 the article to the page and delete the article |
| Bespoke / custom | `/pages/bespoke-beds-uk` (256w, title **"Free Great Britain Bed Delivery"**, H1 "Handmade Upholstered Beds Delivered Across Great Britain", body is delivery how-to), `/blogs/news/bespoke-beds-uk-what-does-bespoke-really-mean-for-your-bedroom` (250w), `/blogs/news/custom-made-beds-uk-bespoke-upholstered-beds-made-to-order` (228w; it says "This is a short overview… read Bespoke Beds UK") | The "bespoke" URL ranks for nothing bespoke and competes with `/pages/delivery-information` ("Free Delivery Across Great Britain \| Eagle Bed UK"). Two thin articles target the same intent. | Rewrite `/pages/bespoke-beds-uk` as the bespoke/custom hub (what you can customise, custom sizes, fabric sourcing, lead time, real examples, 800+ words, title "Bespoke Beds UK \| Custom Made to Order \| Eagle Bed"). Move its delivery content into `/pages/delivery-information`. 301 both articles to the page. Note that docs/02-organic-growth-plan.md also plans to merge city pages into `/pages/bespoke-beds-uk`; that only works once the page is about bespoke beds. |
| Ottoman guides | `/pages/ottoman-bed-frame-buying-guide` (290w), `/blogs/news/best-ottoman-beds-uk-2025` (428w, dated 1 Jan 2025, year in slug), `/blogs/news/ottoman-storage-beds-uk-how-much-storage-does-a-gas-lift-bed-give-you` (284w), `/blogs/news/how-do-ottoman-beds-work` (806w), `/blogs/news/ottoman-bed-vs-divan-bed-uk` (786w), `/collections/ottoman-beds` | Two short "ottoman buying guide" URLs compete with each other and with the collection | Merge the page and `best-ottoman-beds-uk-2025` into one undated guide of 1,200+ words. Keep whichever URL GSC shows with more clicks; if neither has clicks, keep `/pages/ottoman-bed-frame-buying-guide` because its URL has no year. 301 the other. Keep `how-do-ottoman-beds-work` (mechanism intent) and `ottoman-bed-vs-divan` (comparison intent). Have the collection link to the guide rather than repeat it. |
| General buying guides | `/pages/uk-bed-buying-guide` (1,428w), `/blogs/news/how-to-choose-the-best-bed-in-the-uk-2026-buying-guide` (645w), `/blogs/news/how-to-choose-upholstered-bed-uk` (494w) | Three "how to choose a bed" pages for the same intent | Make `/pages/uk-bed-buying-guide` the hub and 301 the 2026 article into it. Either refocus `how-to-choose-upholstered-bed-uk` on fabric and headboard choice only, or 301 it too. |
| Handmade quality | `/blogs/news/handmade-beds-uk-quality-guide` (367w, **zero internal links in the body**) vs `/pages/handmade-in-dewsbury` and `/pages/why-buy-from-eagle-bed` | Overlapping "why handmade" content | 301 to `/pages/handmade-in-dewsbury`, or expand it with frame-construction photos and links |
| Velvet | `best-velvet-bed-colours-2025` vs `velvet-bed-frames-uk-style-guide` (whose meta also promises "colours") | Mild overlap | Keep both. Remove the colour section from the style guide and link it to the colours post. |

### 4. Sixteen pages under 300 words: Medium overall (the cannibalising ones are counted under finding 3)
| URL | Words | Decision | Why / how |
|---|---|---|---|
| /blogs/contact | 1 | **Delete + 301** to /pages/contact | Empty one-post blog, still in the sitemap. Admin > Online Store > Blog posts > Manage blogs > delete; Admin > Online Store > Navigation > URL Redirects |
| /blogs/warranty | 1 | **Delete + 301** to /pages/warranty | Same |
| /blogs/delivery-informaction | 2 | **Delete + 301** to /pages/delivery-information | Misspelt stub. The menu already points to /pages/ (fixed), so only the sitemap entry remains |
| /blogs/delivery-returns | 3 | **Delete + 301** to /pages/returns-policy | Same |
| /pages/get-in-touch | 19 | **Delete + 301** to /pages/contact | Duplicate of Contact (phone/email only). Still linked from site chrome (found on /pages/about-us), so update that link |
| /blogs/news/best-beds-near-me-uk-luxury-handmade-beds-free-delivery | 178 | **Merge (301)** to /pages/beds-west-yorkshire | A doorway-style "near me" post with no local substance |
| /blogs/news/beds-in-west-yorkshire-… | 214 | **Merge (301)** to /pages/beds-west-yorkshire | Duplicate title (finding 3) |
| /blogs/news/custom-made-beds-uk-… | 228 | **Merge (301)** to /pages/bespoke-beds-uk | Finding 3 |
| /blogs/news/bespoke-beds-uk-what-does-bespoke-… | 250 | **Merge (301)** to /pages/bespoke-beds-uk | Finding 3 |
| /pages/bespoke-beds-uk | 256 | **Expand / rewrite** as the bespoke hub | Finding 3 |
| /blogs/news/ottoman-storage-beds-uk-how-much-storage-… | 284 | **Expand** (otherwise merge into how-do-ottoman-beds-work) | The slug asks "how much storage" and the post answers "email us… we will check". Measure the internal base depth and width per size and publish a cm/litre table with workshop photos. That is unique first-hand data |
| /pages/ottoman-bed-frame-buying-guide | 290 | **Merge / expand** (finding 3) | Also has a double H1 and a body-scraped meta description |
| /pages/finance-options | 260 | **Keep** | Utility page. Add a worked instalment example and FCA/eligibility wording |
| /pages/returns-policy | 255 | **Keep** | Policy pages can be short. Fix double H1 and long meta |
| /pages/contact | 217 | **Keep + expand** | Add the visible workshop address (Pepproyd Street, Dewsbury WF13 1PA, currently only in footer/schema), a map, visiting/collection arrangements, and response times |
| /pages/warranty | 177 | **Keep + expand** (~300w) | Add what is covered, by component, the mattress guarantee terms, claim steps and timescales. Or merge into /pages/aftercare-and-feedback and 301 |

None of these should be noindexed instead. Shopify can't noindex a blog listing without a theme edit, and redirecting is cleaner.

### 5. Product descriptions are about 56% shared boilerplate: Medium
- **Evidence:** Across all 145 `body_html` (median 390 words, min 303, max 1,229), 2,481 of 4,426 sentences (56%) appear word for word on 10 or more products. Top repeats: "Call 07417 439197 (Mon-Fri, 9am-6pm) or email…" (108 products), "Not sure which size you need?" (104), "Delivery is free across Great Britain and usually takes 3-5 working days; Northern Ireland is £90." (95), "Can I return it if it is not right?" (95), "Takes a standard UK mattress in the size you choose." (92). Median unique copy per product is about 115 words, and 31 products have under 100 unique words. The 15-product sample matched: unique sentences ranged from 117 words (bumper-upholstered-bed-frame, 16 of 26 sentences shared) to 686 words (hilton-wingback). The delivery/returns text is then repeated a second time by the theme's "Delivery and returns" / "The Eagle Bed promise" product blocks, so each PDP states the policy twice. The openings are good: no two products start the same way, and each describes the actual headboard design.
- **Fix:** In Admin > Products, remove the "Delivery, returns & warranty" paragraph and the generic delivery/returns FAQs from each description, because the theme block already covers them (Online Store > Themes > Customize > Product template). Use the space for product-specific facts: headboard height in cm, overall dimensions per size, base height, slat spacing, gas-strut rating, fabric rub count, and a real customer photo or quote. Start with the 31 products under 100 unique words.

### 6. Double H1 on 9 pages: Medium
- **Evidence:** /pages/contact ("Contact" + "Contact Eagle Bed"), /pages/delivery-information (both "Delivery Information"), /pages/returns-policy (both "Returns Policy"), /pages/share-your-bedroom ("Share Your Bedroom — Customer Photos | Eagle Bed" + "Share Your Bedroom"), /pages/handmade-in-dewsbury, /pages/ottoman-bed-frame-buying-guide ("…Buying Guide UK | Eagle Bed" + "…Buying Guide"), /pages/single-beds-3ft-uk ("…Mattresses | Eagle Bed" + "Single Beds (3FT) — Handmade in West Yorkshire"), /pages/press-and-media, /pages/bespoke-beds-uk (identical twice). The first H1 comes from the page title via the hero (`theme/sections/sr-page-hero.liquid` line 10, `<h1>{{ title }}</h1>`). The second is an `<h1>` typed into the page body. Three page titles also contain the SEO-title pipe and brand ("| Eagle Bed"), which then shows on screen as the H1.
- **Fix:** In Admin > Online Store > Pages > [page], change the body `<h1>` to `<h2>` (or delete it where it repeats the title). Set the page Title to a clean on-page heading ("Share Your Bedroom", "Ottoman Bed Buying Guide", "Single Beds 3ft") and keep the "| Eagle Bed" version in Search engine listing > Page title. Five articles (beds-in-west-yorkshire, bespoke, custom-made, ottoman-storage, small-double-beds) also repeat the article title as the first H2. Delete those headings.

### 7. Meta descriptions: 4 missing, 4 scraped from the body (320 chars), 5 too long: Medium
- **Evidence:** Missing: /blogs/contact, /blogs/warranty, /blogs/delivery-informaction, /blogs/delivery-returns (these go away with finding 4). Exactly 320 characters, which is Shopify's fallback when no SEO description is set, so in effect they have none: /pages/share-your-bedroom, /pages/reviews, /pages/aftercare-and-feedback, /pages/ottoman-bed-frame-buying-guide (the last starts "Ottoman Bed Frame &amp; Gas Lift Bed Buying GuideAn ottoman…", with the H1 and body run together). Over 160: /pages/returns-policy (173), /blogs/news/how-do-ottoman-beds-work (172, rewritten 24 Nov per ops/CHANGELOG.md), /pages/warranty (164), /pages/beds-west-yorkshire (161). Product metas are all 140 to 160 characters and unique. The `metadata_template.py` site-wide check reports `site_risk: low`, `templated_ratio: 0.0`, no `shared_cta_phrases`, and no templated, echo or brand-suffix flags across 227 pairs. The closing clauses are repetitive, though: 63 descriptions end with "Free delivery across Great Britain." and 41 with "Free GB delivery."
- **Fix:** Admin > Online Store > Pages > [page] > Search engine listing > Description: write 140 to 155 characters for the 4 scraped pages and trim the 4 long ones. Vary the closing USP over time (fabric swatches, 5-year warranty, Dewsbury workshop) so the CTA doesn't become a site-wide stamp.

### 8. Title tags: Shopify suffix on 8 articles and 5 blogs, 4 titles over 60: Low
- **Evidence:** These articles output `"<SEO title>\n – Eagle Bed"` because their SEO title lacks the brand, so the theme appends it (the `unless page_title contains shop.name` clause in `theme/layout/theme.liquid` lines 25-30; the live output also leaks a newline before the en dash): divan-base-buying-guide-uk (66 chars), how-to-choose-the-best-bed-in-the-uk-2026-buying-guide (69), how-do-ottoman-beds-work (66), storage-bed-small-uk-bedroom-guide (63), velvet-vs-boucle-bed (63), guest-bedroom-bed-guide-uk, how-to-care-for-an-upholstered-bed-and-mattress. The blogs: /blogs/news ("News – Eagle Bed", 17 chars) and the 4 stub blogs. One product is over 60: luxury-geometric-upholstered-bed (63). Short: /pages/get-in-touch (27). Everything else follows a consistent "Primary query | Qualifier | Eagle Bed" pattern, with only one duplicate (finding 3).
- **Fix:** Admin > Blog posts > [post] > Search engine listing: set titles of 60 characters or fewer that end in "| Eagle Bed", e.g. "Divan Base Buying Guide: Drawers or Ottoman? | Eagle Bed". Rename the blog "News" to "Bed Buying Guides" and give it an SEO title ("Bed Buying Guides & Advice UK | Eagle Bed"). In `theme/layout/theme.liquid`, change `{{ page_title }}` to `{{- page_title -}}` to remove the stray newline.

### 9. Freshness signals look bulk-backdated and are now stale: Medium
- **Evidence:** 13 of 28 articles carry sequential dates: 1, 2, 3, 4, 5, 6, 7, 8 Jan 2025 and 1, 2, 3, 4 Feb 2025. Five thin posts are dated 27 Jun 2026 and four are dated 8 Jul 2026. That pattern reads as a bulk publishing job, which is one of the QRG's "repetitive structure across pages" markers. Two slugs hard-code a year (`best-ottoman-beds-uk-2025`, `best-velvet-bed-colours-2025`) and `how-to-choose-the-best-bed-in-the-uk-2026-buying-guide` will date in 5 weeks. No article shows an "Updated" date, although /pages/handmade-in-dewsbury and /pages/press-and-media do ("Last updated: 30 September 2026"). /pages/reviews says Judge.me "is currently showing zero published reviews", but crawl.json shows AggregateRating/Review markup on /products/cambridge-storage-panel-bed-frame and /products/side-lift-ottoman-gas-lift-storage-bed, so the page is out of date.
- **Fix:** When merging or refreshing posts (findings 3 and 4), add a visible "Updated [date]" line and `dateModified` in the Article schema. Keep years out of new slugs. Put "2026" in the title only, and 301 when the slug changes. Update /pages/reviews whenever the review count changes, or have it pull the live count from the Judge.me metafield.

### 10. Trust details in the main content: Low
- **Evidence:** Contact, About, and every product description use a Gmail address (eaglebedofficial@gmail.com) and a mobile number. The street address appears only in the footer and schema on /pages/contact and /pages/about-us; it isn't in the main content. No page says whether customers can visit the workshop/showroom (the word "showroom" doesn't appear on Contact, About, Dewsbury or West Yorkshire pages), even though the brief describes a showroom.
- **Fix:** Set up a domain mailbox (e.g. hello@eaglebed.co.uk) in Admin > Settings > Store details and replace it site-wide. Add the address, visiting hours or "by appointment" wording, and a map to /pages/contact and /pages/about-us.

### 11. Internal linking from articles: Low (mostly good)
- **Evidence:** 27 of 28 articles link to collections in the body (2 to 9 unique collections each) and to products (1 to 6). The exception is /blogs/news/handmade-beds-uk-quality-guide, with 0 collection, product, blog or page links. Of the thin cannibal posts, near-me and beds-in-west-yorkshire link to 5 or 6 collections. That passes equity into pages that should be redirected instead.
- **Fix:** Add 3 or more contextual links to handmade-beds-uk-quality-guide if you keep it. After the 301s in findings 3 and 4, update in-body links in other articles that point at the redirected URLs (blog/page editor, find the old slug).

---

## What already works
- Answer-first writing. Most guides open with a direct 2-to-3-sentence answer ("The short answer: a divan base is…"), use H2 questions and tables, and many carry FAQ blocks (161 URLs have FAQPage). That's strong AI citation material.
- Readability is good. Median estimated Flesch reading ease is 68 across fetched articles and pages (range 52 for policies to 82), and average sentence length is 12 to 23 words.
- No keyword stuffing. Titles and H1s lead with the primary query naturally, product and collection titles are unique, and the metadata template check came back low risk.
- Facts are consistent everywhere: delivery 3 to 5 working days, NI £90, 14-day free returns with collection, 5-year frame warranty, £69.99 assembly, fabric list.
- Honest trust copy is rare and valuable: /pages/reviews refuses to show unverifiable stars, and /pages/why-buy-from-eagle-bed says when a mass-produced bed is the better choice.
- /pages/handmade-in-dewsbury (983w) has real process detail, prices and a dated "Last updated" line, and is the best E-E-A-T page on the site.
- Every product opens with its own unique design description. There are no near-duplicate product pages and no products under 300 words.
- The main menu now points to /pages/contact and /pages/delivery-information (growth plan item done).

---

## Structured findings (audit-data.json, category "Content Quality")
```json
{
  "category": "Content Quality",
  "score": 64,
  "eeat": {"experience": 45, "expertise": 65, "authoritativeness": 55, "trustworthiness": 72, "weighted": 61},
  "ai_citation_readiness": 74,
  "metadata_template": {"site_risk": "low", "templated_ratio": 0.0, "shared_cta_phrases": {}},
  "findings": [
    {"id": "content-ai-product-images", "severity": "High", "title": "68/145 products use Gemini AI images (578/1493 images) with real-photo alt text", "fix": "Replace with real photos or label as renders; Admin > Products > Media"},
    {"id": "content-no-authors", "severity": "High", "title": "No bylines, no named people; Article author is Person 'Eagle Bed'; no in-body images in 28 articles", "fix": "Real author + bio, Updated date, Person schema; theme/snippets/sr-schema.liquid"},
    {"id": "content-cannibalisation", "severity": "High", "title": "Duplicate/cannibal clusters: West Yorkshire, bespoke (page titled 'Free Great Britain Bed Delivery'), ottoman guides, general buying guides", "fix": "Consolidate with 301s; rewrite /pages/bespoke-beds-uk"},
    {"id": "content-thin-pages", "severity": "Medium", "title": "16 URLs under 300 words (4 empty blogs, get-in-touch, 6 thin posts/pages)", "fix": "5 delete+301, 4 merge, 3 expand, 4 keep"},
    {"id": "content-pdp-boilerplate", "severity": "Medium", "title": "56% of product-description sentences shared by 10+ products; 31 products <100 unique words; policy text repeated twice per PDP", "fix": "Remove policy boilerplate from body_html; add product-specific specs"},
    {"id": "content-double-h1", "severity": "Medium", "title": "9 pages with 2 H1s (hero title + body H1)", "fix": "Body H1 -> H2; clean page titles; sr-page-hero.liquid"},
    {"id": "content-meta-desc", "severity": "Medium", "title": "4 missing, 4 body-scraped 320-char, 4 over 160 chars", "fix": "Write 140-155 char descriptions"},
    {"id": "content-freshness", "severity": "Medium", "title": "Sequential backdated article dates, year slugs, no Updated dates; reviews page says zero reviews but 2 products have ratings", "fix": "Updated date + dateModified; refresh /pages/reviews"},
    {"id": "content-title-suffix", "severity": "Low", "title": "8 articles + 5 blogs get '\\n – Eagle Bed' suffix; 4 titles >60", "fix": "Set SEO titles with '| Eagle Bed' <=60; {{- page_title -}} in theme.liquid"},
    {"id": "content-trust-details", "severity": "Low", "title": "Gmail address; street address and visiting info absent from Contact/About main content", "fix": "Domain email; address + map on /pages/contact"},
    {"id": "content-article-links", "severity": "Low", "title": "handmade-beds-uk-quality-guide has zero internal links", "fix": "Add links or 301"}
  ]
}
```

**Score: 64/100.** The writing is honest, specific, answer-first and readable, and the facts are consistent. But there is no human authorship, 39% of product images are AI-generated, thin and cannibalising posts split the bespoke, ottoman and buying-guide topics, and product copy is over half boilerplate.
