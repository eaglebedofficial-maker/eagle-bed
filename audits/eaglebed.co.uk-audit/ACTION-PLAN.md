# Eagle Bed SEO Action Plan

From the 29 Nov 2026 audit (health score 67/100). Owner: **You** = shop owner in Shopify admin, **Claude** = can be done by Claude in a session, **You + Claude** = needs your decision or access. Live tracker: see the published artifact.

## Phase 1: Critical fixes (by 12 Dec)

- [ ] **Clear the Black Friday 10% "was" prices on 1 December** — Critical · E-commerce · You · effort S · due 2026-12-01
  All 763 variants on 145 products have compare-at = price / 0.90 (set 23 Nov). Nothing clears it automatically. Left in place it becomes a permanent fake "was" price (DMCC Act 2024 risk). Bulk-clear compare-at in Shopify admin > Products > Bulk edit, and keep a copy of the pre-23-Nov prices. _(findings/ecommerce.md)_
- [ ] **Turn /pages/bespoke-beds-uk back into a bespoke page** — Critical · Content · You + Claude · effort M · due 2026-12-05
  It is titled "Free Great Britain Bed Delivery", has 238 words about delivery and never says bespoke, custom or quote. Admin > Online Store > Pages > Bespoke: assign template page.bespoke (quote form), title "Bespoke Beds UK | Made-to-Measure Upholstered Beds | Eagle Bed", write process, lead times, price guide and FAQ. It is the page meant to rank for "bespoke beds" and "custom made beds uk". _(findings/sxo.md)_
- [ ] **Remove the Black Friday intro line from 2 collections** — High · Content · Claude · effort S · due 2026-12-01
  Delete the <p class="eb-seasonal"> paragraph from /collections/ottoman-beds and /collections/small-double-beds (logged in ops/CHANGELOG.md, 13 Nov). Backups are in ops/backups/. _(findings/geo.md)_
- [ ] **Delete the 4 empty blogs and /pages/get-in-touch, then redirect** — High · Technical · You + Claude · effort S · due 2026-12-05
  /blogs/contact > /pages/contact; /blogs/warranty > /pages/warranty; /blogs/delivery-informaction > /pages/delivery-information; /blogs/delivery-returns > /pages/returns-policy; /pages/get-in-touch (19 words) > /pages/contact. Fix the main menu links that point at the blogs first (Navigation). Add 301s in Navigation > URL redirects. _(findings/technical.md)_
- [ ] **Strip hard-coded prices from all 145 product descriptions** — High · E-commerce · You + Claude · effort M · due 2026-12-05
  Every description has a "Sizes and prices: Single £xxx..." block. 142 match the compare-at value, and they feed JSON-LD and the Merchant feed, so after the sale they match nothing (Merchant Center price-mismatch risk). Remove the block; prices already show from variants. _(findings/ecommerce.md)_
- [ ] **Switch on Judge.me review requests and import past reviews** — High · Reviews · You · effort S · due 2026-12-05
  Only 2 of 145 products have a rating (1 review each) and /pages/reviews says there are none. Judge.me > Requests: automatic email 10 days after delivery; import any reviews from Facebook/Google/email; add the Google review link to delivery paperwork. Never invent ratings. This unlocks star snippets on all products. _(findings/schema.md)_
- [ ] **Merge 8 duplicate articles/pages with 301 redirects** — High · Content · You + Claude · effort M · due 2026-12-10
  Check Search Console clicks first. West Yorkshire article > /pages/beds-west-yorkshire (same title); bespoke-beds-uk-what-does-bespoke... and custom-made-beds-uk... > /pages/bespoke-beds-uk; handmade-beds-uk-quality-guide > /pages/handmade-in-dewsbury; best-beds-near-me-uk... > /pages/beds-west-yorkshire; how-to-choose-the-best-bed-in-the-uk-2026 and how-to-choose-upholstered-bed-uk > /pages/uk-bed-buying-guide; /pages/ottoman-bed-frame-buying-guide > /blogs/news/best-ottoman-beds-uk-2025 (then expand it). _(findings/cluster.md)_
- [ ] **Patch theme/snippets/sr-schema.liquid before publishing ABBAS 3D** — High · Technical · Claude · effort M · due 2026-12-10
  The staged snippet would drop live fields: hasMerchantReturnPolicy, the £90 Northern Ireland shipping rate, Organization contactPoint, alternateName and logo. Add them back, use one Facebook sameAs URL (live 1GQsNDz1cV vs repo 1CRno6bbgH), emit AggregateOffer instead of 60 Offers. Exact Liquid is in findings/schema.md. _(findings/schema.md)_
- [ ] **Publish the patched theme and confirm live = repo** — High · Technical · You + Claude · effort S · due 2026-12-12
  Live HTML serves lang="en" and lacks the sr-nojs class; the repo's theme.liquid has en-GB. Confirm which theme is published (id 213270004043), preview ABBAS 3D, then publish after t09 and t21. _(findings/technical.md)_
- [ ] **Replace or relabel the AI-generated product photos** — High · Trust · You · effort L · due 2026-12-19
  68 products use Gemini_Generated_Image_* gallery images (578 of 1,493), with alt text describing them as real shots. Mega-menu tiles use Gemini/Unsplash images. Take real workshop and bedroom photos (start with the 20 best sellers), or label renders clearly as "Illustration". Misleading images risk ASA/CAP rules and Google trust. _(findings/content.md)_

## Phase 2: High-impact improvements (by 19 Dec)

- [ ] **Fix Article markup on all 28 posts** — High · Schema · Claude · effort S · due 2026-12-12
  Live: http://schema.org context, relative @id, author is a Person named "Eagle Bed", no image, dateModified earlier than datePublished (velvet guide, ottoman guide). Use BlogPosting with absolute @id, an image, real dates, and author = a named maker Person with url (or Organization). _(findings/schema.md)_
- [ ] **Slim down Judge.me** — High · Performance · You · effort S · due 2026-12-12
  About 28 render-blocking Judge.me CSS files on product pages plus a 34 KB inline jdgmSettings script on every page. Judge.me > Settings: lightweight widget, disable unused features. _(findings/performance.md)_
- [ ] **Decide the visitor policy and set up Google Business Profile to match** — High · Local · You · effort S · due 2026-12-12
  The full Dewsbury address is everywhere but no page says whether people can visit. If visits are allowed (even by appointment): say so on Contact and /pages/beds-west-yorkshire with hours, directions and a map link. If not: make the GBP a service-area business with the address hidden. Then ask happy customers for Google reviews. _(findings/local.md)_
- [ ] **Cut the Easify product-options payload** — High · Performance · You + Claude · effort M · due 2026-12-19
  One inline Easify script is 705-785 KB of the ~1.1 MB product HTML, plus 340 KB of Easify JS: 18 long tasks, 695 ms blocking on mobile. Trim option sets to what each product uses, or move options to theme/sections/sr-configurator.liquid and remove Easify. _(findings/performance.md)_
- [ ] **Bring mobile LCP under 2.5 s and fix home CLS** — High · Performance · Claude · effort M · due 2026-12-19
  Lab LCP 4.3-4.6 s on home, collection and product. The home hero downloads twice (1000w and 1200w): add imagesrcset to the preload in theme/layout/theme.liquid, cut render-blocking CSS (lines 267-276). Reserve a fixed height for section.eb3d-cine (CLS 0.20 after scroll). _(findings/performance.md)_
- [ ] **Mobile product page: price, stars and Klarna under the title** — High · Conversion · Claude · effort M · due 2026-12-19
  At 375x812 the price is at y=882 (below the first screen) and Add to basket at y=2915. Shrink the mobile gallery, put star rating, price, "Pay in 3 with Klarna" and the delivery line straight under the H1. Mobile: 2,679 sessions > 65 carts > 2 orders. _(findings/visual.md)_
- [ ] **Mobile home hero: fixed headline and CTA above the fold** — High · Conversion · Claude · effort S · due 2026-12-19
  A ~760 px hero pushes "Shop wingback beds" to y=866; the only H1 is a 14px eyebrow and the headline rotates. Cap the image height, use one fixed H1 ("Handmade upholstered beds, delivered free across Great Britain"), CTA visible on first screen. _(findings/visual.md)_
- [ ] **Add a trust strip by Add to basket and in the cart** — High · Conversion · You + Claude · effort M · due 2026-12-19
  No stars or review count on any first screen; Klarna is plain text. Add: free GB delivery by our own team, 14-day returns, 5-year warranty, Klarna/Clearpay logos with "from £x/month", and express checkout buttons (Shop Pay, Apple/Google Pay). The biggest drop is cart > order. _(findings/visual.md)_
- [ ] **Add size, fabric/colour and storage-type filters** — High · E-commerce · You · effort S · due 2026-12-19
  Collections only filter on price and availability. Search & Discovery app > Filters: add Size, Colour/Fabric (from variant options or metafields), Storage type (ottoman / drawers / none). Filtered URLs already canonicalise correctly. _(findings/sxo.md)_
- [ ] **Add SKUs and MPNs for Google Shopping** — High · E-commerce · You + Claude · effort M · due 2026-12-19
  Barcode is empty on 762 of 763 variants and ~183 variants (Haven, Hilton) have no SKU. Give every variant a SKU, emit it as mpn in Product schema, and set identifier_exists = no in Merchant Center (handmade goods have no GTIN). Then check Merchant Center for price/misrepresentation warnings. _(findings/ecommerce.md)_
- [ ] **Fix the 9 pages with two H1s** — Medium · On-page · Claude · effort S · due 2026-12-12
  sr-page-hero.liquid prints the page title as H1 and the page body adds a second one: contact, delivery-information, share-your-bedroom, handmade-in-dewsbury, ottoman-bed-frame-buying-guide, returns-policy and 3 more. Change the body heading to H2. _(findings/content.md)_
- [ ] **Fix titles and meta descriptions** — Medium · On-page · Claude · effort S · due 2026-12-12
  theme.liquid appends " – Eagle Bed" to 8 articles and 5 blogs that already end in the brand, pushing 4 titles over 60 characters. 4 pages have no meta description, 4 are 320-character body scrapes and 4 are over 160 characters. Rewrite each to 140-155 characters with the main query and a reason to click. _(findings/content.md)_
- [ ] **Fix broken guide links in the repo theme before publishing** — Medium · Technical · Claude · effort S · due 2026-12-12
  theme/templates/collection.json and page.faq.json link to /pages/mattress-guide (404); product.json links to the draft /pages/bed-size-guide (404; would duplicate /pages/bed-sizes-guide). Links to uk-bed-size-guide and how-to-choose-a-chesterfield-bed go through redirects. _(findings/cluster.md)_
- [ ] **Turn on Google Ads auto-tagging and filter bot traffic** — Medium · Analytics · You · effort S · due 2026-12-12
  Shopify recorded 1 paid session in 60 days, so paid and organic are mixed. Google Ads > Settings > Auto-tagging on. Exclude the junk referrers (vivoooo, appleeee, oneplussss...) so conversion rate is real. _(findings/visual.md)_
- [ ] **Merge the split Product schema nodes** — Medium · Schema · You + Claude · effort S · due 2026-12-19
  Product pages carry 3-4 Product nodes: theme Product with offers, a Judge.me Product (relative @id, no offers), and a nameless v2-ai-data Product repeating "Fabric Type ...and N more". Turn off Judge.me JSON-LD (let the theme own aggregateRating) and disable or fix the v2-ai-data app block. _(findings/schema.md)_
- [ ] **Remove one chat widget and tidy app scripts** — Medium · Performance · You · effort S · due 2026-12-19
  Dondy WhatsApp (70 KB) and Shopify chat (48 KB) both load on every page, and the chat bubble covers content on mobile. Keep one. Review Omnisend and Shoplift (loads fonts and test images on product pages). eb3d.js is included twice on product pages; Assistant font preloaded twice. _(findings/performance.md)_
- [ ] **One business entity in schema with geo, map and sameAs** — Medium · Local · Claude · effort S · due 2026-12-19
  Home emits a separate Organization and FurnitureStore (no sameAs on the store). Merge into one node site-wide with legal name, company number, geo coordinates, hasMap, logo, image, priceRange, one Facebook page URL (not a share link), and the same phone and street format everywhere. _(findings/local.md)_
- [ ] **Collection pages: answer and shortcuts above the grid** — Medium · Conversion · Claude · effort M · due 2026-12-19
  The buying guide (sr-collection-guide) sits below a 24-product grid and the first price is at y=1294 on mobile. Add a one-line answer plus shortcut chips (sizes, storage type) above the grid, shorten the hero image, use manual sorting so ottoman grids lead with ottomans, add badges in sr-card.liquid. _(findings/sxo.md)_

## Phase 3: Content & authority (Jan-Feb 2027)

- [ ] **Put a real maker's name and face on the site** — High · Trust · You + Claude · effort M · due 2027-01-15
  No person is named anywhere; articles have no bylines. Add the founder/maker story with photos to About and Handmade in Dewsbury, bylines on articles linking to an author page, workshop photos in article bodies. Fix the bulk-backdated article dates (1-8 Jan 2025). _(findings/content.md)_
- [ ] **Build the core citations with identical NAP** — Medium · Local · You · effort M · due 2027-01-15
  Google Business Profile, Bing Places, Apple Business Connect, Yell, Thomson Local, Facebook page, Yelp UK, Cylex, Scoot, FreeIndex, Made in Britain / Made in Yorkshire directories. Same name, address, phone and website on each. Checklist in findings/local.md. _(findings/local.md)_
- [ ] **Create a Velvet Beds collection** — Medium · Content · You + Claude · effort M · due 2027-01-15
  Four velvet articles have no collection to link to, and Google ranks velvet category pages for "velvet bed frames". Create /collections/velvet-beds (automated: fabric = velvet) with an intro and buying guide, if it has 6+ products. No bouclé collection yet (only 1 product). _(findings/cluster.md)_
- [ ] **Retarget Kids Beds to "kids upholstered beds"** — Medium · Content · Claude · effort S · due 2027-01-15
  Google shows cabin, bunk and mid-sleeper beds for "kids beds"; the collection has 6 upholstered beds. Change title, H1 and intro to "Kids Upholstered Beds" and link the kids guide. _(findings/sxo.md)_
- [ ] **Add hard numbers to the guides** — Medium · AI search · Claude · effort M · due 2027-01-15
  How-to and comparison articles have about one number each. Add storage depth and volume (litres) per bed size, bed heights, max mattress depth, lift-mechanism weights, fire-safety standard (BS 7177 / FR regulations) with sources. Expand best-ottoman-beds-uk-2025 (431 words) and the ottoman-storage post, which never says how much storage there is. _(findings/geo.md)_
- [ ] **Internal links: descriptive anchors and related guides** — Medium · Content · Claude · effort S · due 2027-01-15
  Current anchors are generic ("Ottoman Beds collection"). Apply the article > collection anchor matrix in findings/cluster.md and add a related-guides block to articles. Fix competing collection titles (best-sellers vs upholstered-beds; double/king vs their ottoman sub-collections). _(findings/cluster.md)_
- [ ] **Write the 12 planned articles (Dec-Feb)** — Medium · Content · Claude · effort L · due 2027-02-28
  Start with "Ottoman vs Drawer Storage Bed". Full list with target query, intent and collection hub in findings/cluster.md. Each links to its collection with a descriptive anchor. _(findings/cluster.md)_
- [ ] **Rewrite product copy for the top 30 products** — Medium · Content · Claude · effort L · due 2027-02-28
  56% of description sentences repeat on 10+ products; 101 of 145 are 50%+ similar to a sibling; the 17 headboards are near-identical; delivery and returns text appears twice per page. Write unique copy (frame build, fabric, dimensions, who it suits) for the 30 best sellers, headboards first. _(findings/content.md)_
- [ ] **Start link building** — Medium · Backlinks · You · effort L · due 2027-02-28
  Export Search Console > Links to see the current profile. Then: Dewsbury Reporter / Examiner Live / Yorkshire Post story on the workshop; Made in Britain and Made in Yorkshire membership; ask fabric mills and suppliers for stockist links; pitch /pages/trade to letting agents and interior designers; a bed-size data piece for digital PR; alerts for unlinked "Eagle Bed" mentions. Plan in findings/backlinks.md. _(findings/backlinks.md)_
- [ ] **Use an @eaglebed.co.uk email address** — Low · Trust · You · effort S · due 2027-01-15
  The site, press page and schema use a Gmail address. Set up hello@ and press@eaglebed.co.uk forwarding (Shopify email forwarding or Google Workspace) and replace it everywhere. _(findings/backlinks.md)_

## Phase 4: Monitoring & tooling (Ongoing)

- [ ] **Capture an SEO baseline and re-audit in 30 days** — Low · Monitoring · Claude · effort S · due 2027-01-05
  Run /seo drift baseline on home, top collections and top products after the theme publish, then re-run /seo audit in early January and compare scores. _(findings/technical.md)_
- [ ] **Add a Google API key and verify Bing Webmaster Tools** — Low · Tooling · You · effort S · due 2027-01-15
  PageSpeed returned 429 without a key, so field Core Web Vitals and the Lighthouse agentic score could not be measured. Create a free Google Cloud API key (run /seo google setup). Verify the site in Bing Webmaster Tools (Copilot uses Bing's index) and add an IndexNow key. _(findings/agentic.md)_
- [ ] **Optional: state an AI-crawler policy** — Low · AI search · Claude · effort S · due 2027-01-31
  robots.txt only has a * group (everything allowed). Optionally add named AI user-agent groups and a Content-Signal line via templates/robots.txt.liquid. Shopify's llms.txt is generic and can't be replaced natively. _(findings/agentic.md)_
Live tracker: https://claude.ai/artifact/EBGqRfKiayYe4fkBc7rub1 (task status lives in its database, collection "tasks").
