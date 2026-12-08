# Eagle Bed change log (rebuilt 4 Nov 2026; earlier log lost with the scratchpad — see git history and HQ memory notes)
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

## 29 Nov 2026 (SEO audit fixes, audits/eaglebed.co.uk-audit)
- Live data changes:
  - /pages/bespoke-beds-uk rewritten as a real bespoke page (was a delivery page titled "Free Great Britain Bed Delivery"); new SEO title/description.
  - /pages/ottoman-bed-frame-buying-guide expanded into the single ottoman guide (merged the unpublished ottoman-bed-storage-guide page and the best-ottoman-beds-uk-2025 article); no hard-coded prices.
  - Deleted the 4 empty blogs (contact, warranty, delivery-informaction, delivery-returns; their only articles were already unpublished); unpublished /pages/get-in-touch.
  - Unpublished duplicate articles: beds-in-west-yorkshire..., best-beds-near-me..., bespoke-beds-uk-what-does..., custom-made-beds-uk..., handmade-beds-uk-quality-guide, how-to-choose-the-best-bed-in-the-uk-2026..., best-ottoman-beds-uk-2025. how-to-choose-upholstered-bed-uk kept (13 product pages link to it).
  - 301s: /blogs/contact > /pages/contact; /blogs/warranty > /pages/warranty; /blogs/delivery-informaction > /pages/delivery-information; /blogs/delivery-returns > /pages/returns-policy; /pages/get-in-touch > /pages/contact; the 6 unpublished articles above to beds-west-yorkshire / bespoke-beds-uk / handmade-in-dewsbury / uk-bed-buying-guide / ottoman-bed-frame-buying-guide. beds-leeds, beds-bradford, beds-wakefield and the old Batley article now 301 to /pages/beds-west-yorkshire.
  - Useful Links menu: Get In Touch > Contact Us; added Bespoke Beds.
  - SEO titles/descriptions: share-your-bedroom, reviews, beds-west-yorkshire, returns-policy, warranty, aftercare-and-feedback; article titles shortened (divan-base-buying-guide-uk, storage-bed-small-uk-bedroom-guide, how-do-ottoman-beds-work, velvet-vs-boucle-bed).
  - Kids Beds collection renamed "Kids Upholstered Beds" (handle unchanged) with new SEO title/description.
  - Articles how-do-ottoman-beds-work (link fix) and ottoman-storage-beds-uk-how-much-storage... (rewritten: storage area per size, what fits, ottoman vs drawers).
- Theme "Eagle Bed SEO audit fixes 29 Nov - PUBLISH" (id 214043361611, copy of the live CRO theme 213270004043), waiting for the owner to publish:
  - snippets/meta-tags.liquid: one business entity (FurnitureStore #organization) on every page with logo, image, hasMap, contactPoint, sameAs (Facebook page id URL instead of share link); WebSite on home.
  - sections/main-article.liquid: BlogPosting JSON-LD (https context, absolute @id, image, author/publisher = #organization, dateModified never before datePublished) replaces Shopify's default article structured_data.
  - sections/main-page.liquid: template H1 skipped when the page text has its own H1 (fixes 2 H1s on contact, delivery-information, share-your-bedroom, handmade-in-dewsbury, returns-policy, single-beds-3ft-uk, press-and-media).
  - assets/eb-cro-fixes-19nov.css: mobile first-screen fixes (product price y=915>765, home CTA y=866>695, first collection card y=1061>541).
- Scheduled: 1 Dec 08:35 London check-in for compare-at prices + Black Friday intro lines.
- Drift baselines for 5 key pages saved in audits/eaglebed.co.uk-audit/drift/baselines.db.
- 12 new articles scheduled in the News blog (isPublished false + future publishDate, 09:00Z each Wednesday, 2 Dec 2026 to 17 Feb 2027): ottoman-vs-drawer-storage-bed, best-mattress-for-ottoman-bed, king-vs-super-king-bed, small-double-vs-double-bed, wingback-vs-chesterfield-bed, mattress-firmness-guide-uk, how-to-attach-headboard-to-divan-bed, headboard-size-guide-uk, best-bed-for-box-room-uk, toddler-bed-to-single-bed, best-bed-fabric-for-pets, beds-for-sloping-ceilings-loft-conversions. Source: content/articles/.

## 2026-11-29 (late): description clean-up
- 30 rewritten product descriptions: Northern Ireland delivery now reads "£90" (was "90 pounds" or "charged separately").
- Fabric wording standardised to "Linen and Crushed Velvet are also options".
- Pre-fix copies are in ops/backups/2026-11-29_products_prefix/.
- Second batch of 15 descriptions rewritten (cloud-teddy, grand, elegant, cambridge, savoy, aurora-sunrise, regal-gold-trim, line-ambassador, luxury-fluted, aurora-line-tufted, luxury-geometric, amber-sunrise, regal-haven, aurora-vertical-panel, hampton). Originals are in ops/backups/2026-11-29_products/.
- New page /pages/visit-our-workshop (Page 724846149963): address, map link, Mon-Fri 9am-6pm, what you can do on a visit, FAQ. Added to the Useful Links menu.
- /pages/contact: added a "Visit Our Workshop" section (backup in ops/backups/2026-11-29_page_contact.html).
- Owner confirmed: customers can visit the workshop; Monarch offers ottoman storage; Regency is offered in all six fabrics (no copy change needed).
- 21 published News articles: descriptive collection anchors and 3 related-guide links each (backups in ops/backups/2026-11-29_articles/).
- how-to-choose-upholstered-bed-uk now links /pages/uk-bed-buying-guide (it previously linked the redirected 2026 guide).
- Anchor fix: 'upholstered velvet beds' changed to 'upholstered beds' (3 articles); 'children's mattresses' changed to 'mattresses' (kids guide).

## 2026-12-01 to 12-08: Black Friday clean-up (t01, t02)
- Scheduled check on 1 Dec: the eb-seasonal Black Friday paragraph was already gone from /collections/ottoman-beds and /collections/small-double-beds.
- Prices: the sale was ended in the store (most variants updated around 00:07-00:29 UTC on 1 Dec; the rest by 8 Dec), not by Claude. Checked 8 Dec: 0 of 1,295 variants have a compare-at price, and the prices equal the pre-sale compare-at values. No price writes were made by Claude.
