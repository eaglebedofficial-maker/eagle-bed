# Technical SEO and sitemaps - eaglebed.co.uk (audited 2026-11-29)

Score: 72/100. Crawl and indexation basics are sound (228/228 URLs return 200, no canonical mismatches, no redirects, no accidental noindex). Points are lost for junk sitemap URLs, a product HTML payload of about 1 MB, and live HTML that differs from the repo theme.

## Findings

### 1. High - Four junk "blogs" are in the sitemap and indexable
- sitemap_blogs_1.xml lists /blogs/news plus /blogs/contact, /blogs/warranty, /blogs/delivery-informaction and /blogs/delivery-returns.
- All four return 200 with a self-canonical and no noindex. Title is "CONTACT - Eagle Bed" (the others are similar). Each has an empty article list and about 206 KB of HTML.
- /pages/get-in-touch is also live (200, 19 words, in the pages sitemap, title "Get In Touch | Eagle Bed UK") and thin. It duplicates /pages/contact.
- Impact: thin and empty pages, one with a typo URL, are submitted to Google. They compete with /pages/contact, /pages/warranty, /pages/delivery-information and /pages/returns-policy.
- Fix:
  - Shopify admin > Online Store > Blog posts > Manage blogs: delete the four blogs, and make sure no menu or footer link points to them.
  - Add 301s in Online Store > Navigation > URL redirects: /blogs/contact to /pages/contact, /blogs/warranty to /pages/warranty, /blogs/delivery-informaction and /blogs/delivery-returns to /pages/delivery-information, /pages/get-in-touch to /pages/contact.
  - Delete or redirect the get-in-touch page.
  - If the blogs must stay, add `{% if blog.articles_count == 0 %}<meta name="robots" content="noindex">{% endif %}` in theme/layout/theme.liquid next to the existing robots block (line 9-11).

### 2. High - Product pages weigh about 1.07 MB of HTML on average (max 1.46 MB)
- Crawl averages by type (uncompressed bytes): products 1,069,681 (146 pages), collections 329,576, articles 220,485, pages 212,309, home 351,047. The 778 KB site average is driven by products.
- Breakdown of the heaviest product (/products/line-ambassador-upholstered-bed-frame, 1,459,721 bytes):
  - 785,588 bytes: one inline script marked `about="Option Set Data Parsed"`. It sets `window.TPOConfigs` for the Easify product-options app (extension easify-product-options). It carries 7 option sets with `option_set_count = 7`.
  - 168,392 bytes: the Product JSON-LD block, which holds 60 Offer entries (one per variant, 133 KB).
  - 97,313 bytes: the theme's `data-product-json`.
  - 69 KB: the Shopify web-pixels loader.
  - 34 KB: the Judge.me settings.
  - 57 `<img>` tags.
- JS execution and DOM parse cost hurt INP and LCP on mobile. Crawlers spend about 1 MB per product (Googlebot only processes the first 2 MB, so it is under the limit but not by much).
- Fix:
  - In the Easify app, reduce option-set data per product, or remove unused option sets. Ask Easify support about lazy-loading config or about the `Option Set Data Parsed` payload size.
  - Cut the JSON-LD Offers in theme/snippets/sr-schema.liquid: emit one AggregateOffer (lowPrice, highPrice, offerCount) or only a handful of Offers. This would save roughly 100 KB or more.
  - Consider whether `data-product-json` needs all variants.
- Not measured: Lighthouse and CrUX (PageSpeed API is blocked from this container).

### 3. Medium - Live HTML does not match the repo's theme.liquid
- Repo theme/layout/theme.liquid line 2 outputs `lang="en-GB"` and class `js sr-nojs`.
- The live homepage serves `<html class="js" lang="en">` with no `sr-nojs` class. The live theme is id 213270004043 (server-timing header) and assets load from /t/34/.
- Either the repo layout is not the published theme, or an app or another layer is rewriting the tag.
- The `content-language: en-GB` header is correct, but the on-page lang attribute should also be `en-GB` for a UK-only store.
- Fix: confirm the published theme is the repo version, then republish. Otherwise hard-code `lang="en-GB"`.

### 4. Medium - Sitemap index lists the agents.md "sitemap" and lacks lastmod
- sitemap.xml is a valid index with 6 children. The products, pages and collections children use `?from=&to=` parameters (Shopify-generated). All children return 200 and the total is 228 URLs (146 products, 28 articles, 26 collections, 22 pages, 5 blogs, 1 agentic_discovery).
- sitemap_agentic_discovery.xml (215 bytes) contains a single URL, https://www.eaglebed.co.uk/agents.md, with `changefreq` weekly. The file is Shopify-managed and cannot be edited.
- agents.md (text/markdown, 5,766 bytes) is a Shopify platform feature, so it is harmless but not a page for search. It is indexable by Google as a text file and counts as one of the 228 URLs.
- robots.txt only declares the main sitemap. The agent lines (agents.md, `/.well-known/ucp`, `/api/ucp/mcp`, the shop.com SKILL.md request) are Shopify defaults and do not block crawling.
- Fix: nothing mandatory. Optionally add `X-Robots-Tag: noindex` is not possible on Shopify, so leave it. Exclude it in your own reporting when counting indexable URLs.
- Resubmit sitemap.xml in GSC once the junk blogs are removed (Finding 1), as the growth plan already says.

### 5. Medium - Shopify duplicate paths are handled correctly (pass), but a few edge cases remain
- /collections/ottoman-beds/products/line-ambassador-upholstered-bed-frame 301s to /products/line-ambassador-upholstered-bed-frame.
- `?variant=` URLs return 200 with a canonical to the clean /products/ URL.
- Internal links are not collection-scoped: 0 `/collections/x/products/` hrefs on home, /collections/ottoman-beds, /collections/all and the sample product (31 plain /products/ links on a collection page, 26 on home).
- Trailing slash /pages/contact/ returns 200 with the canonical to the non-slash URL (fine).
- Wrong-case /Products/... returns a proper 404.
- /blogs/news?page=2 and /collections/ottoman-beds?page=2 are self-canonical with `rel="next"`. Fine for Google.
- /collections/all is `noindex, follow`. /search is `noindex, follow`.
- Faceted URLs: `?sort_by=` and `?filter.v.price.gte=` return 200 and canonical to the base collection. robots.txt disallows `sort_by` and multi-filter combinations. Single filter URLs are crawlable but canonicalised, which is acceptable.
- Low risk: `/blogs/news/tagged/ottoman` is a 404 (no tag pages), fine.

### 6. Medium - Pagination titles and shared homepage-like titles
- Duplicate title on two URLs: "Beds in West Yorkshire | Handmade in Dewsbury | Eagle Bed" is used by /pages/beds-west-yorkshire and the article /blogs/news/beds-in-west-yorkshire-handmade-beds-in-dewsbury-wakefield-and-leeds (flagged in the growth plan as a merge). Merge and 301 as the plan says.
- 9 pages have two H1s (for example /pages/contact, /pages/delivery-information, /pages/returns-policy, /pages/handmade-in-dewsbury). The theme page title block plus an H1 in the page body is the cause. Change the body H1 to H2 in the page content in Online Store > Pages.
- 4 pages lack a meta description; 6 titles exceed 60 characters and 4 are under 30. See the on-page findings.

### 7. Low - 404 behaviour is correct
- /nonexistent-xyz-123 and /products/nonexistent-xyz return a real 404 status. The body is the theme 404 template ("Page not found", title "404 Not Found - Eagle Bed"). Canonical is /404 (Shopify default, harmless).
- Improvement: add product and collection links on templates/404 to keep crawl paths and users moving.

### 8. Low - Security headers
- Present: `strict-transport-security: max-age=7889238` (about 91 days, no includeSubDomains or preload), `x-frame-options: DENY`, `x-content-type-options: nosniff`, `x-xss-protection`, CSP with only `block-all-mixed-content; frame-ancestors 'none'; upgrade-insecure-requests`.
- Missing: Referrer-Policy and Permissions-Policy. A full CSP is not realistic on Shopify. These headers are controlled by Shopify and cannot be changed in the theme (a `<meta name="referrer">` tag is possible). HSTS is platform-set.
- Cookies are Secure and HttpOnly. `cache-control: private, max-age=0, must-revalidate` on HTML is Shopify default (Cloudflare `DYNAMIC`).

### 9. Low - Apex domain and IndexNow
- http://www.eaglebed.co.uk/ 301s to https://. The apex https://eaglebed.co.uk/ did not connect from this container (curl 000 twice). Likely a proxy allowlist limit, so it is unverified. Check in a browser that eaglebed.co.uk redirects to www (Shopify admin > Settings > Domains).
- IndexNow: /indexnow.txt returns 404, and no key file is detected. Shopify has no native IndexNow. Bing is the main benefit. Options: Bing Webmaster Tools import from GSC and enable Bing's built-in submission, or an IndexNow app. Priority is low for a 228-URL site.

### 10. Low - Head and third-party weight
- theme/layout/theme.liquid loads Google Fonts (Bodoni Moda, Manrope) via a print-media/onload swap, plus preconnects to fonts.googleapis.com and fonts.gstatic.com, and also preloads Shopify theme fonts (lines 281 and 286). Two font systems are loaded. Consider self-hosting or dropping one.
- The product page loads these scripts: Easify product options, Judge.me, Omnisend, Dondy WhatsApp chat widget, Google merchant widget (merchantwidget.js), eb3d.js (loaded twice in the source), eb3d-chrome.js, eb3d-luxe.js and eb-cro-fixes-19nov.js. The duplicate eb3d.js include should be removed.
- Meta robots on indexable pages is only `max-image-preview:large` (good).
- Viewport is `width=device-width,initial-scale=1` (good, not blocking zoom).

### JS rendering
- The site is server-rendered Liquid. `is_spa` is false. Titles, canonicals, H1s and JSON-LD are all in the raw HTML. No rendering dependency for indexing (pass).

## What already works
- 228/228 sitemap URLs return 200. No redirects, no canonical mismatches, no noindex in the sitemap set.
- Valid sitemap index with Shopify-managed children. robots.txt is clean (no blanket blocks, sort_by and multi-filter traps disallowed, cart/checkout/account blocked, sitemap declared).
- Collection-scoped product URLs 301 to canonical /products/ and internal links already use canonical product URLs.
- `?variant=` and sort/filter URLs canonicalise correctly. Search and /collections/all are noindex.
- HTTPS, HSTS, X-Frame-Options, nosniff all set. Proper 404 status codes.
- Structured data present on all 227 HTML pages (Product, Offer, FAQPage, BreadcrumbList, Article).

## Not verifiable here
- PageSpeed, CrUX and Lighthouse numbers (blocked). Apex-domain redirect. Index coverage (no GSC access).
