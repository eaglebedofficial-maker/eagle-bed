# Local SEO findings: eaglebed.co.uk

Scope and limits: WebSearch was not available, and Google Maps, Yell, Facebook, Bing and Companies House all returned no response from the container (allowlist). GBP rating, review count, categories and citation presence were NOT verified live. Only the site, the theme repo and ops notes were assessed. Proximity (about 55% of local ranking variance) is outside our control.

## Classification
- Business type: hybrid leaning service-area. The full address (Pepproyd Street, Eastborough, Dewsbury WF13 1PA) is shown in the footer on every page and in schema. There is NO showroom or visitor language anywhere. No "visit us", appointment, directions link or Maps embed (0 iframes, 0 google.com/maps links on contact, about, west-yorkshire or home). The site says "collected from our workshop and carried to your door". Treat it as a workshop plus national delivery business.
- Vertical: retail and furniture manufacturer. Schema subtype FurnitureStore is correct.
- GBP per ops/AUTOPILOT_REGISTRY.md (22-27 Oct): description, categories (Bed shop, Mattress store, Furniture store), 9 services and 4 posts were done. Weekly Monday GBP post via Zapier (ops/cinema/RUNBOOK.md). "Google review link for customers" is listed as a to-do (line 21).

## What already works
- NAP is identical across all 7 sampled pages' footers (contact, about, west-yorkshire, handmade-in-dewsbury, reviews, press, get-in-touch): Eagle Bed, Pepproyd Street, Eastborough, Dewsbury WF13 1PA, 07417 439197, Mon-Fri 9-6. It matches the live JSON-LD.
- FurnitureStore JSON-LD with address, telephone, email, openingHoursSpecification, priceRange and areaServed is on all 228 crawled URLs (174 also have Organization).
- Strong, honest local content. /pages/beds-west-yorkshire (1,127 words) and /pages/handmade-in-dewsbury (983 words) have FAQPage schema and cover Dewsbury, Huddersfield, Leeds, Wakefield, Bradford and Mirfield on ONE page, not as templated city pages. That is the correct doorway-safe pattern.
- The review policy page /pages/reviews is honest (verified buyers, no gating, no incentives). The site makes no unsupported star claims.
- GBP is set up and has a posting cadence.

## Findings

### 1. Two overlapping, inconsistent business entities in schema (Medium-High)
- Evidence: the live home page emits Organization #organization (sameAs, contactPoint, logo, no priceRange, no hours) and, separately, FurnitureStore #store (hours, priceRange, areaServed, no sameAs, no geo) linked by parentOrganization. The repo's theme/snippets/sr-schema.liquid instead outputs one node typed ["Organization","FurnitureStore"] at #organization with telephone "+447417439197" (no spaces) and streetAddress "Pepproyd Street" (no "Eastborough"). Live uses "+44 7417 439197" and "Pepproyd Street, Eastborough". So the repo file does not match what is live (another snippet or app is producing the live output), and the two disagree on phone format and street line.
- Impact: split entity signals, and a NAP mismatch in structured data. 53 crawled pages carry FurnitureStore but no Organization node.
- Fix: pick one source of truth. Output a single node, typed FurnitureStore (also Organization), @id #organization, containing everything. Make sr-schema.liquid authoritative and remove the other generator. Use E.164 phone "+447417439197" everywhere. Use the same streetAddress string in schema and footer.

### 2. sameAs Facebook URL differs between sources (Medium)
- Live home: https://www.facebook.com/share/1GQsNDz1cV/. sr-schema.liquid: https://www.facebook.com/share/1CRno6bbgH/. These are opaque "share" links, not a canonical page URL.
- Fix: use the canonical Facebook page URL (facebook.com/<pagename>). Add the GBP/Maps URL, Yell, Bing Places, Companies House and Trustpilot or Google review URLs to sameAs once they exist. YouTube or Pinterest if they exist.

### 3. No geo, hasMap, or Maps embed anywhere (High)
- Evidence: no geo, hasMap or maps links in schema or HTML. 0 iframes on contact, about and the local pages.
- Fix: add "geo" (GeoCoordinates, 5 decimals, taken from the GBP pin) and "hasMap" (the GBP Maps URL, or the Google "g.page" / CID link) to the schema node. On /pages/contact add a Google Maps embed (or a static map image linking to the GBP) plus a "Get directions" link. If visitors are not welcome, say so explicitly ("workshop, not a retail showroom, collection by appointment only").
- Theme file: theme/snippets/sr-schema.liquid (address block, line 26), and the contact page template (generated via tools/build_templates.py).

### 4. Visitor policy and workshop access are unstated (High, strategic)
- Evidence: no page says whether customers can visit, view beds or collect. "Collected from our workshop" on the home page only describes the delivery team. The GBP shows a physical address, so Google and users may expect a visitable shop. Google's guidelines require staffed hours at a shown address, or that the address be hidden for a SAB.
- Fix: decide and state it. Option A (visits by appointment): add a "Visit the workshop" block (appointment phone, parking, directions) on /pages/contact and /pages/about-us, and set the GBP hours accordingly. Option B (no visitors): set the GBP as a service-area business with the address hidden, and keep the address in the site footer as the registered workshop. Note that Mon-Fri 9-6 hours are in the footer, schema and GBP, so they must match.

### 5. openingHoursSpecification is incomplete (Low-Medium)
- Evidence: Mon-Fri only, with no Saturday or Sunday entry (that is acceptable if closed). There is no holiday handling and no seasonal (Black Friday and Christmas) special-hours entries. The GBP special hours were not verified.
- Fix: keep the hours identical in GBP, schema and footer. Add GBP special hours for 25-26 Dec and 1 Jan.

### 6. No review or rating data on the business entity; zero visible reviews (High)
- Evidence: no aggregateRating on the Organization or FurnitureStore. /pages/reviews says "While there are no reviews to read yet". Judge.me widgets exist on pages (jdgm count 176 in HTML), but the on-site review count appears to be zero or unsynced. The GBP review count and rating were not verifiable. Reviews are the 2nd-heaviest local dimension (20%).
- Fix: (a) Judge.me Admin > Review requests: automate post-delivery email at about day 7 and a second reminder. (b) Add the Google review link (already prepared per AUTOPILOT_REGISTRY line 21) to the Judge.me email and the delivery handover card, QR code on the delivery paperwork. (c) Reply to every GBP review within 48h. (d) Only add aggregateRating once real reviews are published (the theme already guards this with the reviews.* metafields), and never mark up reviews of the business itself on the site if they are self-served. (e) Embed Judge.me "all reviews" on /pages/reviews once reviews exist, and import Google reviews into Judge.me where permitted.
- Target: 10 reviews in 60 days, then a steady 1 per week.

### 7. Growth-plan city pages (Leeds, Bradford, Wakefield) do not exist on the live site, and the 41 drafts should stay drafts (Positive, with a caveat)
- Evidence: docs/02-organic-growth-plan.md line 44 says "3 are published (Leeds, Bradford, Wakefield), 41 are drafts". The sitemap crawl contains NO city pages. Guessed URLs /pages/leeds, /pages/beds-leeds and /pages/beds-in-leeds return 404 (one 301 on /pages/beds-leeds). The only local pages are /pages/beds-west-yorkshire and the blog post (below).
- Assessment: consistent with the plan's own advice. Do NOT publish templated city pages. The existing single West Yorkshire page, with a section per town, is low doorway risk. Its per-town paragraphs are still near-identical (about 45 words each, same "free by our own team, 3 to 5 working days, assembly £69.99" skeleton). Improve them with real details (an actual delivery note, a customer photo or review from that town, drive time from Dewsbury) or consolidate them. Swap test: swapping "Leeds" for "Bradford" changes nothing, so it fails the swap test per-section, but it passes at page level because it is a single hub page.
- Fix: before creating any city page, require 3 items: a real delivery in that town, a customer photo with permission, and a quote or review. Otherwise keep it as a section on /pages/beds-west-yorkshire.

### 8. Duplicate and thin local content (Medium)
- /blogs/news/beds-in-west-yorkshire-handmade-beds-in-dewsbury-wakefield-and-leeds (214 words) has the same title and meta as /pages/beds-west-yorkshire ("Beds in West Yorkshire | Handmade in Dewsbury | Eagle Bed"). This is cannibalisation. /blogs/news/best-beds-near-me-uk-luxury-handmade-beds-free-delivery is 178 words. The growth plan already says to noindex or merge it.
- Fix: 301 the West Yorkshire blog post to /pages/beds-west-yorkshire and the "near me" post to the home page or /pages/handmade-in-dewsbury (Shopify admin > Content > Menus > URL Redirects). Remove them from internal links.

### 9. Broken or odd contact URLs (Medium)
- /blogs/contact (1 word) and /blogs/delivery-informaction (2 words) and /blogs/delivery-returns (3 words) are thin one-post blogs still indexed or in the sitemap, and they carry the full FurnitureStore schema. /pages/get-in-touch is a 19-word page that duplicates /pages/contact. The growth plan notes the menu fix.
- Fix: redirect /blogs/contact to /pages/contact, /pages/get-in-touch to /pages/contact, the other two to their /pages equivalents. Delete the blogs.

### 10. Email is a Gmail address (Low)
- eaglebedofficial@gmail.com is shown in the footer, schema and contact page. It is less trustworthy for a business entity and cannot be matched to the domain in citation checks.
- Fix: use info@eaglebed.co.uk (Shopify Email forwarding or Google Workspace), and update schema, footer and GBP.

### 11. Local link and authority (Medium)
- The growth plan lists Yorkshire Post, Huddersfield Examiner and Dewsbury Reporter pitches and 10 local backlinks. Status unverified. /pages/press-and-media exists (570 words). There are no local sponsorship or community pages.
- Fix: prioritise local links such as Kirklees and Dewsbury business directories, Dewsbury Chamber, local trade and charity partnerships, the Made in Yorkshire / Yorkshire-made lists, and the Kirklees Council business directory.

### 12. Hours-of-service/areaServed mismatch (Low)
- Schema areaServed is "United Kingdom" (Country), but the delivery page excludes NI at £90 and says "Great Britain". Fix: use areaServed as GB nations (England, Scotland, Wales) and note NI as a surcharge, or keep UK since NI is served.

## Citation checklist (status unverified from the container; confirm each by hand)
Core, with name/address/phone exactly "Eagle Bed, Pepproyd Street, Eastborough, Dewsbury WF13 1PA, 07417 439197":
- [ ] Google Business Profile (set up, verify primary category = Bed shop; check rating, review count, Q&A, products, photos; recheck the phone and hours match)
- [ ] Bing Places for Business (import from GBP)
- [ ] Apple Business Connect (Apple Maps)
- [ ] Facebook page (the sameAs share-link needs a proper URL; add address, hours, website, CTA)
- [ ] Instagram and TikTok profile (website link and bio location)
- [ ] Yell.com
- [ ] Thomson Local
- [ ] Yelp UK (low value in the UK but cheap)
- [ ] Companies House record (registered office should match the workshop address; check for a Ltd number and add it to the footer and Terms)
- [ ] FreeIndex, Hotfrog UK, Cylex UK, Scoot, 192.com (business), BT/Thomson basic
- [ ] Trustpilot (claim the profile; the Judge.me review sync is useful)
- [ ] Furniture and sector: Made in Britain, Furniture Makers' Company or Guild, BFM/Furniture Industry Research Association, "Best of Yorkshire"/Made in Yorkshire, Houzz (UK), Which? Trusted Trader is not applicable to furniture
- [ ] Local: Kirklees Council business directory, Dewsbury Chamber, Yorkshire.com / Visit Kirklees "makers" listings
- [ ] Not suited: Checkatrade, TrustATrader and MyBuilder are home-services directories and do not fit a bed maker. Skip them.
- Run a NAP duplicate sweep with a "Eagle Bed" + "Dewsbury" + "07417 439197" search in Google and Bing and fix any variant (e.g. "EagleBed", "Eagle Bed Dewsbury" alternates in schema are fine).

## Top actions
1. Decide visitor policy and make the GBP, site and schema consistent (Finding 4).
2. Start a review engine: Judge.me automation plus Google review link (Finding 6).
3. Consolidate to one schema business node and align phone, street and Facebook URL (Findings 1, 2).
4. Add geo, hasMap, and a map embed or directions link on /pages/contact (Finding 3).
5. 301 the duplicate local blog post, the "near me" post, /pages/get-in-touch, /blogs/contact (Findings 8, 9).
6. Build the citation set above, starting with Bing Places, Apple Business Connect, Yell, Companies House, Facebook (checklist).
7. Differentiate the per-town sections or leave city pages unpublished (Finding 7).
8. Move to a domain email (Finding 10).
9. Local link outreach (Finding 11).
10. GBP special hours and areaServed tidy-up (Findings 5, 12).

## Score: 52/100
- GBP signals: about 14/25 (GBP set up with categories, services and posts; no Maps embed, no hasMap or geo, visitor stance unclear, live data unverified)
- Reviews: about 4/20 (no site reviews yet, no aggregateRating, Google reviews unverified)
- Local on-page: about 15/20 (consistent NAP, strong West Yorkshire and Dewsbury pages)
- NAP and citations: about 8/15 (site NAP consistent; schema variants differ; citations unverified)
- Local schema: about 6/10 (FurnitureStore on every page, hours and priceRange; no geo or hasMap, duplicate nodes)
- Local links: about 5/10 (plan exists, no evidence of delivery)
Justification: the on-site NAP and local content are sound, but there are no reviews, no map or geo signals, split schema entities and unverified citations.
