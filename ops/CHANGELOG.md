# Eagle Bed change log (rebuilt 4 Nov 2026; earlier log lost with the scratchpad — see git history and HQ memory notes)
## 2026-12-26 (CHRISTMAS26 ended; owner decision of 13 Dec: keep until 25 Dec)
- Google Ads 1980382450: REMOVED headline asset 446786051852 "10% Off With Code CHRISTMAS26" from asset groups 6746837045, 6784824641, 6784824674 (was still ENABLED). Both CHRISTMAS26 PROMOTION campaign_assets were already REMOVED. NEWYEAR27 promotion (asset 451452751894, 26 Dec-31 Jan) is ENABLED and matches an ACTIVE Shopify code (owner-approved per its title). Undo: re-link the asset as HEADLINE.
- Shopify collections ottoman-beds and wingback-beds: eb-hook now "Handmade in Dewsbury. Free delivery across Great Britain in 3–5 working days. " (code sentence removed; trailing space fixes the "Dec.A gas" join in the theme excerpt). This also covers the 08:20 reminder trig_01WC75ejLdMRB9YVMXoxkQwH.
- Checked: no CHRISTMAS26 on home/product/collection pages (live mobile check); Facebook page has no scheduled posts; latest Instagram post has no code.
- HQ adsGuardian/2026-12-26 actions updated (v2).
- Owner asked: collections ottoman-beds and wingback-beds eb-hook now "Handmade in Dewsbury. Free delivery across Great Britain in 3–5 working days. 10% off with code NEWYEAR27 until 31 Jan. " (code ACTIVE in Shopify until 31 Jan 23:59). Removal reminder set for 1 Feb 08:20 UK. Undo: delete the code sentence.
## 2026-12-24
- Page visit-our-workshop: removed "Batley" from the nearby-towns sentence (BRIEF: never mention Batley). Was "...Huddersfield, Batley and the rest of Kirklees"; now "...Huddersfield and the rest of Kirklees". Undo: re-add.
## 2026-12-13 (owner-ordered: remove street address everywhere)
Street name, district and postcode removed from all store content; location is now "Dewsbury" / "Dewsbury, West Yorkshire" only. Only the address wording changed; all other text byte-identical (verified by re-reading every resource after the write). Edits applied 13-24 Dec (session paused in between; each resource was re-checked unchanged before writing).
- Pages (8): contact, beds-leeds, beds-wakefield, bespoke-beds-uk, handmade-in-dewsbury, beds-west-yorkshire, trade, visit-our-workshop. Visit invitations on contact, beds-west-yorkshire and visit-our-workshop now say "Please call 07417 439197 first to arrange your visit and we will give you directions." visit-our-workshop: address block -> "Dewsbury, West Yorkshire", Google Maps query -> Eagle+Bed+Dewsbury, SEO description (global.description_tag) -> "Beds in Dewsbury, West Yorkshire, handmade at our workshop. Visit Mon-Fri 9am-6pm, feel the fabrics and order any size. Free GB delivery." beds-wakefield: "same WF postcode district" sentence -> "Our workshop is in Dewsbury, near Wakefield." Backups: ops/backups/2026-12-13_address_page_<handle>.html (+ _visit-our-workshop_seo-description.txt)
- Products (26): "our Pepproyd Street workshop in Dewsbury" -> "our workshop in Dewsbury" in descriptionHtml: side-lift-ottoman-gas-lift-storage-bed, mirror-strip-sunrise-upholstered-bed-frame, mayfair-kids-upholstered-bed, chester-kids-upholstered-bed, mini-line-wingback-kids-bed, line-wingback-kids-upholstered-bed, line-kids-upholstered-bed, middle-lines-kids-upholstered-bed, oxygen-upholstered-bed-frame, panel-line-upholstered-bed-frame, divan-drawer-storage-base, line-bumper-ottoman-divan-bed, chesterfield-upholstered-bed-frame, panel-line-border-upholstered-bed, mini-line-wingback-upholstered-bed, stone-upholstered-bed-frame, bumper-ottoman-gas-lift-divan-bed, grand-princess-upholstered-bed-frame, small-line-divan-upholstered-bed, upholstered-ottoman-storage-box, mayfair-ottoman-divan-bed, princess-luxury-upholstered-bed-frame, side-lift-open-ottoman-bed, multi-mini-line-divan-bed, royal-chesterfield-wingback-bed-frame, kensington-chesterfield-bed-frame. Backup: ops/backups/2026-12-13_address_removal_originals.json (products key)
- Collection (1): double-beds FAQ "workshop in Pepproyd Street, Eastborough, Dewsbury, West Yorkshire" -> "workshop in Dewsbury, West Yorkshire". Backup: ops/backups/2026-12-13_address_collection_double-beds.html
- Blog article (1): news/best-bed-for-box-room-uk "workshop on Pepproyd Street in Dewsbury" -> "workshop in Dewsbury". Backup: ops/backups/2026-12-13_address_article_news_best-bed-for-box-room-uk.html
- Final scan (24 Dec): 0 hits for Pepproyd / Eastborough / WF13 across 82 pages (body + SEO metafields), 258 products (description + SEO), 31 collections, 47 articles (body, summary, SEO). Product/collection/shop metafields (all namespaces incl. custom, global) had 0 hits.
- Theme 214278144331 MAIN: footer-group.json addresses -> "Dewsbury, West Yorkshire"; meta-tags.liquid schema streetAddress/postalCode removed, map query -> Eagle Bed Dewsbury; committed af5ff27a (see trust_3 line: published 13 Dec on owner approval).
- NOT changed: legal policies (refund, terms, privacy, shipping, contact information) - they contain no street address (and no geographic address at all). Store settings address (Settings > General: "Pepproyd street, Dewsbury, WF13 1PA") left as is; it is exposed via the published Shopify knowledge-base fact "Address" (shopify://shop/address) - owner to decide.
## 2026-12-13 (owner-ordered CRO fixes from docs/05-cro-audit-ad-landing-pages.md)
- Product "Ottoman Gas Lift Divan Base" description: now says foot-end / left / right opening (matches the Base Type picker), "base only, headboard sold separately", removed the "most space-efficient" superlative, removed Chenille (not in picker), workshop now "Dewsbury" only (street name removed per BRIEF), 2 new FAQs. Backup: ops/backups/2026-12-13_product_ottoman-gas-lift-divan-base_description.html
- Product "Grand Extra-Tall Panel Bed" description: removed "call to confirm" ottoman lines; now lists the Base Type options (ottoman bases from +£119.99); headboard heights 50/54/60"; fabrics now match picker (removed Chenille, Linen, Crushed Velvet). Backup: ops/backups/2026-12-13_product_grand-extra-high-vertical-panel_description.html
- Collections ottoman-beds and wingback-beds: prepended <p class="eb-hook"> "Handmade in Dewsbury. Free delivery across Great Britain in 3–5 working days. 10% off with code CHRISTMAS26 until 25 Dec." Ottoman-beds also got <p class="eb-pricenote"> after the eb-answer paragraph (card prices are for a Single; ottoman base is an add-on on frames). Undo: delete those paragraphs. Code text removal scheduled 26 Dec 08:20 (trig_01WC75ejLdMRB9YVMXoxkQwH).
- Theme "Eagle Bed – alt text fix 2 Dec 2026" (MAIN): templates/product.json trust_3 = "5-year warranty · 14-day free returns" (was default "5-year warranty"). Committed f0fb2ca6, PUBLISHED 13 Dec on owner yes (with address-removal commit af5ff27a), verified live on mobile. Undo: delete the trust_3 line.
- NOT done (owner): Easify colour heading rename, Judge.me review requests, collection manual sort. Audit's "publish PageSpeed fix 9 Nov" REJECTED: that copy predates the live 2 Dec theme and would roll back later fixes.
## 2026-12-13 (owner-ordered Google Ads review)
- Added 19 phrase negatives to PMax campaign 24218981435 on the owner's instruction: topnotch furnishers, comfy deluxe, everestbeds, everest beds, audreamy, william taylor, atlanta beds, hale & hale, slumbre, al sultan, ayzlan, darsons, bay beds, wolsey, midas beds, dusk beds, moorcroft, pscl, trustpilot. Undo: remove in Google Ads campaign negative keywords.
- No budget/bid/product changes. Plan + owner to-do: docs/03-google-ads-rescue-plan.md.
- Ad schedule added to PMax 24218981435 on the owner's instruction: Mon-Sun 07:00-24:00 Europe/London (90 days: 00-07h spent £282.60 for 1 conv). Undo: remove the 7 ad schedule criteria in the campaign.
- HQ: first Ads Guardian report written to ArtifactData adsGuardian/2026-12-13. Daily read-only scheduled task 'Eagle Bed Ads Guardian (daily)' 10:47 UK writes adsGuardian/<date>.
- Found: Merchant Center has a duplicate feed label GBP-GB-EN (same 145 products as GB); campaign uses GB, nothing lost. 70 items (Line Ambassador, Stone Premium, Line Bumper Ottoman) already excluded in PMax listing groups.
- Installed 27 skills from pm-claude-skills (ecommerce, growth, social) in .claude/skills.
- 10 more competitor phrase negatives added to PMax (from the Ads Guardian test run): dfs, 1 click beds, majestic bedrooms, elitebed, sosoftbeds, so soft beds, macba, bedroomking, johnstone, crafted beds. Unclear names (monaco, pristine, barron, obs, pascal, clyde, adora, elephant) left for the owner.
- Checked #1055/#1056: different customers, both paid, no refunds.
- PMax restructure on the owner's instruction: new asset groups 6784824641 'Ottoman & Divan Storage Beds' (product type ottoman bed + divan bed, URL /collections/ottoman-beds) and 6784824674 'Tall Headboard, Wingback & Chesterfield Beds' (custom label wingback + chesterfield + 5 Grand Extra-Tall items, URL /collections/wingback-beds). They reuse existing images/videos/descriptions and add new headlines + 14 search themes each. Asset Group 1 kept as catch-all. Undo: pause the new asset groups.
- 6 callouts added to the campaign (Handmade in Dewsbury, Free GB Delivery, 5-Year Frame Warranty, 14-Day Free Returns, Klarna & Clearpay, Choose Your Colour).
- Reminder scheduled for 26 Dec 08:13 UK to remove the CHRISTMAS26 headline + promotion.
- docs/04-paid-acquisition-plan.md written (targets: ROAS 5x near-term, scale/kill rules).
- Owner said profit is about 8%. Break-even ROAS = 12.5x; ads were losing about £340 per 14 days at 3.2x. (Owner then clarified the 8% is AFTER ads, so no loss; budget kept at £40, CHRISTMAS26 kept.) PAUSED Asset Group 1 (catch-all, homepage, most zero-sale spend) so the budget goes only to the 2 proven groups. Undo: enable asset group 6746837045.

## 4 Nov 2026
- FB/IG: posted 4 Nov 18:00 Vegas Luxury Bed (IG carousel id 18119848231975266; FB post 466446689880866_122226457142559693).
- HQ posts 1–4 Nov (11) marked status "skipped" (social post task did not run) so they are not posted late in a burst.
- HQ captions fixed (no hotel claims): 2026-11-09_0900, 2026-11-11_0900, 2026-11-16_0900; typo 2026-11-08_0900.
- HQ videos: 2026-11-08..11 video days created (waiting for phone photos).
- Publer TikTok: 5 Nov 13:00 Oxford Panel Storage Bed; 6 Nov 09:00 Side Lift Ottoman Storage Base.
- ops/ files rebuilt in the repo (AUTOPILOT_REGISTRY, BRIEF, QUEUE, CHANGELOG).
## 5 Nov 2026
- FB/IG: posted 5 Nov 09:00 Florida Panel Bed carousel (IG 18144878680719401; FB 466446689880866_122226548456559693); HQ post marked posted.
## 13 Nov 2026
- Black Friday intro line (facts only, no offer) added as the first paragraph (<p class="eb-seasonal">) of /collections/ottoman-beds and /collections/small-double-beds: "Shopping for a new bed this Black Friday? Every Eagle Bed [ottoman bed|small double] is handmade to order in our Dewsbury workshop and delivered free across Great Britain by our own team, usually within 3–5 working days, with 14-day free returns and Klarna or Clearpay at checkout." Backups: ops/backups/2026-11-13_collection_*_description.html. REMOVE the eb-seasonal paragraph on 1 Dec.

## 2026-11-24 (daily autopilot)
- /blogs/news/how-do-ottoman-beds-work (Article 1003914953035) SEO title "How Do Ottoman Beds Work? The Gas Lift Mechanism Explained" -> "How Does an Ottoman Bed Work? Gas Lift Beds Explained"; meta rewritten to answer "what is a gas lift bed" (top queries: how does an ottoman bed work, gas lift bed meaning). Backup: ops/backups/2026-11-24_article_how-do-ottoman-beds-work_seo.json. Measure 8 Dec.
- Re-measure of 19-20 Oct site rewrite (GSC site totals, 28 days before vs after, skipping 19-23 Oct): 21 Sep-18 Oct 125 clicks / 9,229 impr -> 24 Oct-20 Nov 171 clicks (+37%) / 16,766 impr (+82%); average position worse (more impressions on broader terms). guest-bedroom-bed-guide-uk: 38 impr, 0 clicks in 28 days, position 19.6 - weak; leave for now.
- Noted (not our change): Black Friday 10% off via compare-at prices, set 23 Nov ~11:07 UTC; HQ posts advertise "10% off every bed and mattress until Monday 30 November". No discount codes active.

## 2026-11-30 (daily autopilot, Monday)
- HQ post 2026-12-04_1300 caption: "hotel-style look" -> "statement look" (banned word).
- Ads review (read-only; OpenRush cannot write to Google Ads): 24-30 Nov PMax £296.90, 478 clicks, 1 conv (£510.97, ROAS 1.72). About £40 went on other retailers' brand names: topnotch furnishers, comfy deluxe ltd, everestbeds, audreamy, william taylor beds, atlanta beds, hale & hale beds, slumbre uk ltd, al sultan furnishing reviews, ayzlan, darsons bed shop, bay beds, wolsey bed frame. PREPARED: add these as account-level negative keywords (owner adds in Google Ads, or approves a tool that can write).

## 2026-12-01 (daily autopilot)
- Removed Black Friday <p class="eb-seasonal"> paragraph from /collections/ottoman-beds (682711056715) and /collections/small-double-beds (707621945675); rest of each description unchanged (verified live). Backups of the pre-change text: ops/backups/2026-12-01_collection_*_description.html (the ottoman one had been edited by HQ since 13 Nov: assembly prices, links to the new single/double ottoman collections).
- Seen (not our change): sale prices already restored (e.g. Arizona £383.99, no compare-at). New collections single-ottoman-beds and double-ottoman-beds exist (created 1 Dec 03:28 UTC by HQ/owner).
- New-year article (Article 1005561250123) scheduled to publish 1 Dec 09:00 UTC; not live at 07:50 UTC - link additions moved to 2 Dec.

## 2026-12-02 (daily autopilot)
- New-year article live (published 1 Dec 09:00 UTC): /blogs/news/new-year-bedroom-upgrade-ottoman-bed.
- /collections/ottoman-beds: added link to the new-year article at the end of the "Read our guides" line; nothing else changed. Backup: ops/backups/2026-12-02_collection_ottoman-beds_description.html.
- /collections/small-double-beds SEO title "Small Double Beds (4ft) | Handmade in UK | Eagle Bed" -> "Small Double Beds (4ft, 120 x 190 cm) | Handmade | Eagle Bed"; meta now opens "What size is a small double bed? 4ft wide, taking a 120 x 190 cm mattress." Backup: ops/backups/2026-12-02_collection_small-double-beds_seo.json. Measure 16 Dec.

## 2026-12-03 (daily autopilot)
- /blogs/news/how-do-ottoman-beds-work (Article 1003914953035): added a 4th "Related guides" item linking to /blogs/news/new-year-bedroom-upgrade-ottoman-bed; nothing else changed. Backup: ops/backups/2026-12-03_article_how-do-ottoman-beds-work_body.html.

## 2026-12-07 monthly search market-share review (OpenRush index, UK, 15 money terms)
| Site | Terms ranked (of 15) | Top 10 | Est. organic visits/mo |
|---|---|---|---|
| eaglebed.co.uk | 2 (gas lift ottoman bed #26, wingback bed #28) | 0 | ~3 |
| plushfurniture.co.uk | 2 (ottoman divan base #20, wingback bed #36) | 0 | ~2 |
| ottoman-bed.co.uk | 7 (gas lift ottoman bed #6, side lift ottoman bed #12, small double ottoman bed #33, ottoman bed king size #33, ottoman bed double #38) | 1 | ~109 |
| divanbasedirect.co.uk | 7 (divan bed with drawers #5, side lift ottoman bed #6, ottoman divan base #6, divan bed #22, gas lift ottoman bed #23) | 3 | ~134 |
Gaps with a matching Eagle Bed page: side lift ottoman bed (2,400/mo; Side Lift Ottoman Storage Base product), divan bed with drawers (1,300/mo; /collections/storage-beds-with-drawers), ottoman divan base (390/mo; /collections/divan-ottoman-beds). Index data, confidence 0.7.

## 2026-12-08
- Measured ottoman guide SEO title/meta change (24 Nov): 24-30 Nov 3 clicks/560 impr, 1-7 Dec 0/444 (pos 7.9). No CTR gain yet vs 0.47% baseline; re-measure 22 Dec.

## 2026-12-09 (daily autopilot)
- SEO title + meta for 3 gap pages (from 7 Dec market-share review); facts only, price from live (£249.99). Backup: ops/backups/2026-12-09_gap_pages_seo.json.
  - /products/side-lift-ottoman-gas-lift-storage-bed -> "Side Lift Ottoman Bed Base | Gas Lift Storage | Eagle Bed" (target: side lift ottoman bed, 2,400/mo)
  - /collections/storage-beds-with-drawers -> "Divan Beds with Drawers UK | Storage Beds | Eagle Bed" (target: divan bed with drawers, 1,300/mo)
  - /collections/divan-ottoman-beds -> "Ottoman Divan Base UK | Gas Lift Divan Beds | Eagle Bed" (target: ottoman divan base, 390/mo)
