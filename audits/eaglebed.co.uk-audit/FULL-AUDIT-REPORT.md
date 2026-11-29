# Eagle Bed SEO Audit: www.eaglebed.co.uk

Audited 29 November 2026 with Claude SEO v2.6.3. 228 sitemap URLs crawled (146 products, 26 collections, 22 pages, 28 articles, 5 blogs, 1 agentic file), plus 12 specialist reviews. Full evidence for every finding is in `findings/`. The prioritised task list is in `ACTION-PLAN.md` and `tasks.json`.

## SEO Health Score: 67 / 100

| Category | Weight | Score | Source |
|---|---|---|---|
| Technical SEO | 22% | 72 | findings/technical.md |
| Content quality | 23% | 64 | findings/content.md |
| On-page SEO | 20% | 66 | crawl + findings/content.md |
| Schema / structured data | 10% | 66 | findings/schema.md |
| Performance (Core Web Vitals, lab) | 10% | 58 | findings/performance.md |
| AI search readiness (GEO 68, agents 80) | 10% | 74 | findings/geo.md, findings/agentic.md |
| Images | 5% | 60 | findings/content.md, findings/ecommerce.md |

Supporting scores (not in the weighted total): e-commerce 68, visual/mobile 62, topic architecture 58, local 52, search experience 49, link-earning readiness 45 (backlink profile itself not measurable here).

**Business type:** e-commerce (Shopify) with a local workshop: handmade upholstered beds made in Dewsbury, West Yorkshire, delivered free across Great Britain.

### What the score means
The foundations are sound: every URL returns 200, canonicals are correct, filter and variant URLs are handled, pages are server-rendered, Product/Offer/shipping/returns markup is strong, and the writing answers questions directly. The score is held back by trust signals (almost no reviews, AI-generated product photos, no named people), a few pages that do the wrong job (the bespoke page is a delivery page), duplicate pages competing for the same searches, and heavy app scripts that slow phones down.

## Top 5 critical issues
1. **Black Friday "was" prices on every variant (Critical).** 763 variants carry compare-at = price / 0.90 from 23 Nov. Clear them on 1 Dec or they become permanent reference prices (DMCC Act risk), and the hard-coded prices in all 145 descriptions will then match nothing (Merchant Center mismatch).
2. **The bespoke page is a delivery page (Critical).** `/pages/bespoke-beds-uk` is titled "Free Great Britain Bed Delivery", has 238 words and never mentions bespoke. It is meant to rank for "bespoke beds" and "custom made beds uk".
3. **Reviews on 2 of 145 products (High).** No star snippets in Google, no social proof on any first screen, and `/pages/reviews` says there are none. The fix is review collection, not markup.
4. **AI-generated images presented as real photos (High).** 578 of 1,493 product images on 68 products are `Gemini_Generated_Image_*`, with alt text describing them as real shots.
5. **Heavy product pages (High).** Product HTML averages 1.07 MB; one inline Easify options script is 705-785 KB. Mobile LCP is 4.3-4.6 s on home, collection and product (target 2.5 s).

## Top 5 quick wins
1. Delete the 4 empty blogs and `/pages/get-in-touch`, add 301s, fix the menu links (30 minutes).
2. Turn on Judge.me automatic review requests (15 minutes; unlocks stars over the coming weeks).
3. Remove the duplicate H1 on 9 pages and the doubled " – Eagle Bed" title suffix.
4. Remove one of the two chat widgets and switch Judge.me to its lightweight widget.
5. Add size, fabric and storage-type filters in Search & Discovery.

## Technical SEO (72)
- Works: 228/228 URLs 200, no canonical mismatches, no accidental noindex; collection-scoped product URLs 301 to `/products/`; `?variant=`, sort and filter URLs canonicalise; `/search` and `/collections/all` noindex; real 404s; HTTPS and core security headers.
- High: 4 empty blogs indexable and in the sitemap (`/blogs/contact`, `/blogs/warranty`, `/blogs/delivery-informaction`, `/blogs/delivery-returns`), plus thin `/pages/get-in-touch`.
- High: product HTML 1.07 MB average (max 1.46 MB): Easify option data plus 168 KB of JSON-LD with 60 Offers.
- Medium: live HTML differs from the repo theme (`lang="en"` live vs `en-GB` in repo), so ABBAS 3D is not what's published.
- Medium: duplicate title on 2 URLs, 2 H1s on 9 pages, `eb3d.js` loaded twice on product pages.
- Low: no IndexNow key; Referrer-Policy and Permissions-Policy missing (platform-controlled).

## Content quality (64)
- Works: honest, specific, answer-first writing; median Flesch reading ease about 68.
- High: AI-generated product photography (see issue 4).
- High: no authors or named makers anywhere; Article author is a Person called "Eagle Bed"; article dates look bulk-backdated (1-8 Jan 2025).
- High: cannibalisation: bespoke (page + 2 posts), West Yorkshire (page + post with identical title), ottoman guides (page + post), three "how to choose a bed" guides.
- Medium: 16 thin pages (decisions: delete 5, merge 4, expand 3, keep 4).
- Medium: product copy is 56% boilerplate; 31 products have under 100 unique words; delivery/returns text appears twice per product page.

## On-page SEO (66)
- Titles mostly well-formed; 6 over 60 characters, 4 under 30, 1 duplicate pair.
- Meta descriptions: 4 missing, 4 body scrapes of 320 characters, 8 over 160.
- H1: 218 pages correct, 9 with two H1s (page hero + body heading).
- Internal links: no orphans; anchors to collections are generic; guide links in the repo theme point at 404s (`/pages/mattress-guide`, `/pages/bed-size-guide`).

## Schema & structured data (66)
- Works: Product + Offer + OfferShippingDetails + MerchantReturnPolicy on 145 products; BreadcrumbList on 171 pages; WebSite + SearchAction on home.
- High: the staged `theme/snippets/sr-schema.liquid` would remove live fields (return policy on offers, NI shipping rate, contactPoint, logo); patch before publishing.
- High: AggregateRating on 2 products only (review volume).
- High: 3-4 split Product nodes per product page (theme, Judge.me, v2-ai-data app).
- High: Article markup broken (http context, relative @id, author "Eagle Bed" Person, no image, dateModified before datePublished).
- Medium: collections have only BreadcrumbList live; FurnitureStore lacks geo, hasMap, image, sameAs; Organization only on home.
- Info: FAQPage on 161 pages gives no rich result (Google retired FAQ snippets).

## Performance (58, lab only)
Measured locally (Pixel 5 emulation, 4x CPU, ~1.6 Mbps). No field data: PageSpeed API needs a key.

| Template | TTFB | LCP | CLS | Long tasks | Requests | JS |
|---|---|---|---|---|---|---|
| Home | 0.19 s | 4.3 s | 0.22 | 170 ms | 169 | 595 KB |
| /collections/ottoman-beds | 0.17 s | 4.3 s | 0.005 | 238 ms | 175 | 583 KB |
| Product | 0.23 s | 4.6 s | 0.004 | 695 ms | 282 | 1.25 MB |

Causes: Easify options (705 KB inline + 340 KB JS), ~28 render-blocking Judge.me CSS files, home hero downloaded twice, home section shift after scroll, two chat widgets, Omnisend, Shoplift.

## Images (60)
- WebP, width/height set, lazy loading: good.
- 5,906 `alt=""` are mostly intentional (menu tiles, thumbnails, cards); real gaps are gallery slides 2+ and body images.
- Trust problem: AI-generated product images with "real photo" alt text.

## AI search readiness (74)
- GEO 68: all AI crawlers allowed; pages server-rendered; citability averages 73 (bed-sizes-guide 88, about-us 82, best-ottoman-beds-uk-2025 50). Weak: few hard numbers in guides, thin brand entity data, no named experts, Facebook share link instead of page URL. Platform estimates: Google AI Overviews 70, ChatGPT 62, Perplexity 66, Copilot 58.
- Agents 80: Shopify UCP/MCP endpoints live and valid (13 capabilities), add-to-basket and size options accessible (agent UX 100/100). `/.well-known/ucp` references the myshopify host; llms.txt is Shopify's generic file. Lighthouse agentic fraction not measured (needs an API key).

## E-commerce (68)
Compare-at pricing, hard-coded prices in descriptions, no GTIN/MPN (762/763 barcodes empty, ~183 variants with no SKU), templated descriptions, filters limited to price and availability, reviews hidden on collection cards. Marketplace presence could not be checked from this environment.

## Visual & mobile (62)
No popups or horizontal scroll. On a 375x812 phone: product price at y=882 and in-page Add to basket at y=2915; home CTA at y=866 under a ~760 px hero; first collection price at y=1294. No stars or review count on any first screen; Klarna shown as plain text; chat bubble overlaps content; about 35-40% of text under 14px. Screenshots in `screenshots/`.

## Search experience (49)
Collection pages are the right page type for 7 of 9 money keywords. Mismatches: the bespoke page (delivery content), no "visit us" page for local searchers, and "kids beds" (Google wants cabin/bunk beds; the range is upholstered). Buying advice sits below a 24-product grid.

## Local (52)
NAP consistent on site, but no visitor policy, no map or geo data, two separate business entities in schema, no reviews. Leeds/Bradford/Wakefield city pages referenced in the growth plan do not exist (404); keep the West Yorkshire hub and the 41 drafts unpublished. GBP and citations could not be verified from here.

## Topic architecture (58)
9 duplicate URLs to merge with 301s; no velvet collection for 4 velvet articles; 4 collections without a supporting article; 12 new articles planned for Dec-Feb with an article-to-collection link matrix (findings/cluster.md).

## Backlinks (45, readiness only)
The link profile could not be measured: Common Crawl was unreachable and no Moz/Bing keys are configured. The press page is strong. Next steps: Search Console links export, local press, Made in Britain/Yorkshire, supplier links, trade outreach, and the size-data PR idea.

## Limitations
- No Search Console, GA4, Merchant Center or PageSpeed field data (no credentials in this environment).
- Competitor sites, Google Maps, marketplaces and directories were blocked by the network allowlist; SERPs were approximated with web search.
- Pages were rendered without the Chromium sandbox because the tooling runs as root in this container.
