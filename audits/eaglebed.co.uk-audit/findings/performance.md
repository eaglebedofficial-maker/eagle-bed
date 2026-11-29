# Performance / Core Web Vitals - eaglebed.co.uk

Method: PSI API tried once (HTTP 429 keyless quota, no data). Measured locally with Playwright Chromium: Pixel 5 emulation, 4x CPU throttle, 150ms RTT / 1.6 Mbps down, via the audit proxy (TLS errors ignored because the proxy re-signs HTTPS; the proxy adds latency, so absolute ms are indicative). Single run per page, lab only, no CrUX (blocked/no key). INP not measurable in lab; long-task total used as a proxy. Session was not sandbox-flagged (Playwright launched with --no-sandbox).

## Measured (mobile, throttled)
| Page | TTFB | FCP | LCP | LCP element | CLS | Long-task TBT proxy | Requests | Transfer | JS | HTML (gz / raw) | DOM |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Home | 0.19s | 0.88s | 4.3s | hero collection webp 1200w (126KB decoded) | 0.22 (after scroll) | 170ms (5 tasks) | 169 | 2.17MB | 595KB | 68KB / 351KB | 1551 |
| /collections/ottoman-beds | 0.17s | 0.80s | 4.3s | collection banner 24_1.webp | 0.005 | 238ms (6) | 175 | 2.21MB | 583KB | 70KB / 373KB | 1477 |
| /products/cambridge-storage-panel-bed-frame | 0.23s | 0.98s | 4.6s | gallery image 405.jpg (width=1200) | 0.004 | 695ms (18) | 282 | 3.01MB | 1246KB | 92KB / 1,086KB | 2084 |
Direct curl TTFB 0.06-0.12s. Server response is excellent. Verdict (lab): LCP FAIL-ish (>2.5s, borderline Poor on product), CLS pass except home post-scroll, INP at risk on product pages.

## Findings

### 1. Product page ships ~1.1MB raw HTML, 705KB of it one inline script - High
Evidence: product HTML 1,085,151 bytes raw (92KB gzip); a single inline `<script about="Option Set Data Parsed">` (`const stringToFunction = ...`) is 705,050 bytes - the Easify product-options app block (cdn.shopify.com/extensions/.../easify-product-options-2154). Total inline JS 883KB. Plus easify priceSummary-*.js 230KB and product-options-c*.js 109KB. Cost: ~25KB/15% extra gzip over the other pages, but mainly parse/compile time on mobile: product page long tasks 18, TBT proxy 695ms vs 170-238ms elsewhere, DCL 6.1s vs 4.0s, load 11.5s vs 6.6s, 282 requests / 1.25MB JS. This explains the ~780KB average HTML.
Fix: Shopify admin > Apps > Easify > reduce option sets/rules on products (each option set is serialised into the page); remove option sets from products that do not need configuration; if bundle stays, ask Easify about "load on interaction". Alternatively replace with native variants/line-item properties in `theme/sections/sr-configurator.liquid` + `theme/assets/sr-configurator.js` (already in repo). Admin > Online Store > Themes > Customize > Product > App embeds: disable unused app blocks.

### 2. Judge.me loads ~30+ separate render-blocking CSS files on product pages - High
Evidence: product page `<head>` has ~36 blocking stylesheets/links; ~28 are cdn.shopify.com/extensions/.../judgeme-882/assets/*.css (layout, ReviewWidget, Stack, Cluster, Center, Text, Button, Icon, StarRating, VerifiedBadge, JmModal, ReviewItem, JCarousel...). 254 jdgm/judgeme string hits in HTML; inline `window.jdgmSettings` is 34KB on every page (home, collection too). cdn.shopify.com = 185 requests / 1.58MB on product page (vs 61 on home).
Fix: Judge.me admin > Settings > Widgets/Performance: use the "Preview badge"/lightweight widget, disable carousel/modal/"Siws" (social login) features not used, turn on lazy-load for the review widget; Online Store > Themes > Customize > turn off Judge.me app embed on templates not showing reviews (collection and home use the badge only). Verify the new-style widget CSS is deferred.

### 3. LCP ~4.3-4.6s on all three templates despite preloaded image - High
Evidence: LCP element is the preloaded hero/banner/gallery image (preload present, `<link rel=preload as=image>` for 1200-1400w). FCP is only ~0.9s, so the ~3.4s gap is resource load delay + duration + render delay: image is requested only after blocking CSS (7-36 stylesheets), and ~100 home requests compete (up to 169 requests, 2.2MB). Home loads two variants of the hero (width=1200 and width=1000, both 84KB) - wasted duplicate download. Home hero in this theme is the `eb3d-cine*` section (live Dawn-derived theme assets eb3d.css/eb3d.js/eb3d-luxe.js; these are not in the repo's theme/ layer). Hero is 126KB webp "Gemini_Generated_Image_9w8zss..." - OK format, heavy.
Fix: (a) make preload match the actually rendered srcset candidate (add `imagesrcset`/`imagesizes` to the preload so it does not double-fetch 1000w+1200w); `theme/sections/sr-hero.liquid` line 15 already uses fetchpriority=high/eager with widths 750-2400 - mirror this in the eb3d hero section of the live theme. (b) Cut blocking CSS: the fonts CSS is correctly async; `base.css`, `eb-cro-fixes-19nov.css`, `component-predictive-search.css` could be inlined/deferred (Customize > theme code > `layout/theme.liquid` lines 267-276). (c) Reduce hero to <=80KB at 750-1100w for mobile.

### 4. Home CLS 0.22 from a scroll-triggered shift in eb3d cinema section - Medium
Evidence: one layout shift of 0.204 at ~12.8s (after programmatic scroll) on `SECTION.eb3d.eb3d-cine...`; plus 0.013 at 3.3s on `.eb3d-slide__text`. Collection/product pages CLS 0.004-0.005. Lab observation after wheel scroll, so field value may differ, but it would put home over the 0.1 threshold if reproduced in CrUX.
Fix: give the eb3d cinema/slider section a fixed `min-height`/`aspect-ratio` and reserve text-block height; avoid re-flowing on scroll (eb3d.js / eb3d-luxe.js). Announcement bar text (P.announcement-bar__message) causes a tiny repeat shift on every page: fix height in `theme/sections/sr-announcement.liquid` / header group.

### 5. Third-party / app script load - Medium
Evidence (home, transfer): cdn.shopify.com 61 req 317KB, Shopify web pixels loader `wpm/...js` 89KB (cannot remove), Dondy WhatsApp chat widget ChatBubble.js 70KB on every page, Shopify chat agent-runtime 48KB (Shopify Inbox/chat web component; inline 15KB chat config), Omnisend omnisend-in-shop.js, Shop Pay/shop-js modules, Easify, Judge.me loader, Klarna on-site messaging (loads in product page via portable-wallets 84KB). Also `checkout-web/.../6ec9a0fa.js` 372KB (+36KB) is a Shopify speculative prefetch of checkout, counted in transfer but not render-blocking; plus `Prefetch` of homepage on product page.
Fix: remove one chat widget (keep either WhatsApp Dondy or Shopify chat; Admin > Online Store > Themes > Customize > App embeds); set the remaining one to load on first interaction/after 5s; Omnisend: Admin > Apps > Omnisend > only load popup on desktop / delay. Keep Judge.me/Klarna on product pages only.

### 6. Many unused preconnects, duplicate font preload, font stack - Low
Evidence: preconnect fonts.shopifycdn.com, fonts.googleapis.com, fonts.gstatic.com, shop.app; Assistant woff2 preloaded twice (duplicate `<link rel=preload as=font>`); loaded fonts: Bodoni Moda 400/500, Manrope 400-700, Assistant 400/700 (3 families). Product page also loads GT Standard (Shoplift A/B test) 63KB woff2 + test images ("galaxy.jpg") from cdn.shopify.com/shop-assets/shoplift - an A/B app injecting extra assets.
Fix: drop Assistant (theme body font) in Customize > Theme settings > Typography to match Manrope/Bodoni, which removes duplicate preload and 2 files; self-host Bodoni/Manrope woff2 (`theme/layout/theme.liquid` lines 20-23) to avoid google fonts hop (3 requests, 100-170KB); remove Shoplift if the test is finished.

### 7. Page weight/requests and DOM size - Medium
Evidence: 169-282 requests, 2.2-3.0MB, DOM 1477-2084 elements (limit guideline 1,500; product 2,084), 60+ `<img>` with `loading=lazy` and width/height present on all (good). Home HTML 351KB raw contains 125KB inline scripts, 32KB inline SVG, 25KB inline CSS.
Fix: trim product-page DOM (collapse accordion/guide content into on-demand sections, e.g. `theme/sections/sr-pdp-extras.liquid`), limit collection page to 24 cards with pagination, move inline SVG icons to a sprite (`theme/snippets/sr-icon.liquid`).

## What already works
- TTFB 0.06-0.23s (Shopify edge); FCP <1s; HTTP gzip/br.
- LCP image already preloaded (as=image) and hero uses eager + fetchpriority=high in sr-hero.liquid.
- All images served as WebP/JPG via Shopify CDN with `width=` param and srcset; width/height present (no image CLS); below-fold images `loading=lazy`.
- Theme JS is all `defer`; Google Fonts CSS loaded non-blocking (media=print swap) with font-display swap.
- Collection and product CLS ~0.004.

## Not verified
CrUX/PSI field data (blocked), real INP (needs field), WebPageTest-grade throttling. Re-check with PSI in a normal network after fixes 1-3.

SCORE: 58/100 - Excellent TTFB and layout stability on collection/product pages, but lab LCP ~4.3-4.6s on mobile, a 1.1MB product HTML/1.2MB JS from the Easify and Judge.me apps, and home CLS risk keep CWV at risk.
