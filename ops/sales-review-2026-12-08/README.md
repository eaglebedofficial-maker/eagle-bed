# Sales review vs Sleep&Bed, 8 Dec 2026

## Facts (last 30 days unless stated)
| | Eagle Bed (1980382450) | Sleep&Bed (1432747258, read only) |
|---|---|---|
| Google Ads spend | £954 (PMax only, £30/day budget) | ~£1,282 (2 PMax £15 + £12/day, brand Search £3/day) |
| Ad sales (Google) | 3, £1,646 | ~20, £8,683 |
| ROAS | 1.7 | 6.8 |
Shopify (Eagle): 18 orders / £8,113 in 30 days; Nov 21 orders (best month); Dec so far 3.
Human funnel 30d: 1,946 sessions -> 225 add to cart -> 53 checkout -> 10 orders.

## Why Sleep&Bed wins
1. Same/similar designs, cheaper on Google Shopping (Standard Double):
   Cloud Teddy Bouclé Ottoman £428.99 vs £339.99; Line Ambassador £389.99 vs £329.99;
   Bumper Ottoman Divan £415.99 vs £369.99; Side Lift Ottoman base £284.99 vs £259.99;
   Ottoman gas-lift divan base £272.99 vs £249.99. Kids wing beds about equal.
2. Their ad money goes to products that sell (kids beds, wing beds, Teddy ottoman); ours went
   mostly to Grand Extra-Tall Panel Bed (~£131, 0 sales; 1 sale in 90 days).
3. ~£88/month of our spend went on other shops' names (Hale and Hale, Restium, Hugo and Sons...).
4. Separate brand Search campaign; focused PMax on chosen products.
5. Visible reviews (Trustpilot, Google map pack); Eagle has almost none.

## Changes made today (Eagle Google Ads only, via API)
- Filled the empty account negative list "Eagle Bed account negatives - other shops" with
  46 phrase negatives (competitor shop names). It was attached but had 0 keywords.
- Removed Grand Extra-Tall Panel Bed (4 variants) from PMax listing groups.
- Kept brand terms (2 of 3 ad sales came from "eagle beds"). Budget kept at £30/day.
- Christmas: CHRISTMAS26 (10%, to 25 Dec) already live and first in announcement bar.

## Not changed (owner decision)
- Prices. Matching Sleep&Bed needs cost data (still parked).

## Follow-up (owner decision: keep prices, push value)

- Prices unchanged.
- PMax asset group 6746837045 already carried the value points: "Made in Dewsbury", "5-Year Frame Warranty", "Free Delivery Across GB", "14-Day Free Returns", plus matching descriptions.
- Added promotion asset 446786053184 to PMax campaign 24218981435: 10% off "Handmade Beds", code CHRISTMAS26, Christmas, 8–25 Dec 2026. It ends automatically.
- Replaced duplicate headline "Upholstered beds by hand" (438246568901) with "10% Off With Code CHRISTMAS26" (446786051852).
- Reminder scheduled for 26 Dec to swap the headline back.

## Second round, 8 Dec (owner message: single prices, Christmas banner, £40, reviews, daily agents)

Findings
- Google Ads: the PMax listing groups only advertised about 9 products. Proven ad sellers were excluded ("No campaigns advertising this product"): Ottoman Gas Lift Divan Base single, Side Lift base single, Line Kids Velvet Bed, Mirror Strip Sunrise Bed, Cloud Teddy single.
- Homepage cards already showed the cheapest (single) price, but with no "From" or size label, so it read like a full price.
- Shopify "Best sellers" collection did not contain the 5 real top sellers by units (last 365 days).
- A CHRISTMAS26 promotion asset already existed (446768816233, added 7 Dec), so today's duplicate (446786053184) was unlinked.

Changes
- PMax 24218981435: added 14 listing-group units (all variants of Line Kids Velvet, Mini Line Wingback Kids, Mirror Strip Sunrise; singles of Ottoman Gas Lift base, Side Lift base, Cloud Teddy).
- Budget 15854162607: £30 → £40/day (owner limit). The 26 Dec January-sale routine also sets £40; the 1 Feb routine sets £30.
- Best sellers collection 697411010891: added Side Lift base, Ottoman Gas Lift base, Line Kids Velvet, Royal Chesterfield, Mirror Strip Sunrise; top 8 ordered by units sold.
- Live theme 214278144331 (published 8 Dec after the owner said yes): cards show "From £X" + "Price for Single (3FT)"; homepage hero line "Christmas sale: 10% off with code CHRISTMAS26".
- Google review requests sent to 7 buyers (#1038, #1039, #1041, #1042, #1043, #1046, #1047). Skipped: open owner issues (#1044, #1048, #1051, #1054), trade #1045, and orders too recent to be delivered.
- CEO sprint routine now runs daily (10:23). Owner orders written to HQ memory/business (newest wins).
- Social post routine: Christmas line + single "from" price until 25 Dec; Black Friday text removed.

## Third round, 8 Dec (owner: "focus on all products, make every product show on Google")

- PMax listing groups: the "everything else" node changed from EXCLUDED to INCLUDED, so every product in the Merchant feed is now eligible. Only the Grand Extra-Tall Panel Bed's 5 variants stay excluded (about £131 in 30 days, 0 ad sales). Google showed no feed disapprovals: every NOT_ELIGIBLE item said only "No campaigns advertising this product".
- Product SEO check: all 143 active products already have an SEO title, an SEO description and alt text on every image (589 images checked). Nothing missing.
- New smart collections (published to the Online Store): /collections/single-beds (lowest price first), /collections/boucle-beds, /collections/kids-wingback-beds, each with unique copy and an FAQ-free intro using BRIEF facts only.
- Main menu: Beds now also lists Single Beds, Double Beds and Bouclé Beds; Kids Beds lists All Kids Beds and Kids Wingback Beds. Backup in ops/backups/main-menu-2026-12-08.json.
- Gemini API key in the environment is rejected (API_KEY_INVALID), so the daily video agent cannot make videos until the owner adds a working key.

## Fourth round: ROAS vs Sleep&Bed (8 Dec, owner: "S&B 6.8, we are 1.7")

Last 30 days (8 Nov to 7 Dec), Google Ads, read-only for Sleep&Bed:

| | Spend | Sales value | ROAS | Clicks | Conversions | Conv. rate |
|---|---|---|---|---|---|---|
| Eagle (PMax, 1 asset group) | £954 | £2,276 | 2.4 | 1,449 | 4 | 0.28% |
| Sleep&Bed (2 PMax + brand Search) | £1,282 | £8,683 | 6.8 | 2,570 | 20 | 0.78% |

Both count sales with one purchase action, so the comparison is fair. The gap is conversion rate (S&B turns ~3x more clicks into orders), and S&B splits spend: PMax by category (ottoman / divan / rest), a "Focus" PMax on double & king, and £3/day brand Search (ROAS ~23).

Change made (Eagle 1980382450 only): excluded 70 variant item IDs of 3 products that took ad money for 90 days and do not sell:
- Line Bumper Ottoman Divan (15524049420619, 5 variants): ~£170 ad spend in 90 days, 0 sales in 365 days.
- Line Ambassador (15524048830795, 60 variants): ~£140 ad spend, 1 sale in 365 days.
- Stone Premium (15524051091787, 5 variants): ~£70 ad spend, 0 sales in 365 days.
Filters 6746837045~15685337375 and ~15686591452 to ~15686591656. The products are still on the website.

Funnel (Shopify, 30 days, search visitors): 1,147 sessions, 128 add to cart, 24 reached checkout, 2 orders. Most loss is cart to checkout. The abandoned-checkout automation status still cannot be read by API; the owner must check Marketing > Automations (see ops/email/flows/SETUP.md).

## Temu (8 Dec, owner: list all store products on Temu, old listings can be removed)

Temu is a Shopify sales channel (publication 354646688075). Before: 128 products on the Temu channel, 145 on the Online Store. Published the 17 website products that were missing (Grey Button-Tufted Platform Storage, Aurora Fan Panel, Aurora Luxury Vertical Panel, Windsor Chesterfield, Regal Luxe, Regal Goldline, Royal Chesterfield, Hampton Panel, Aurora Vertical Panel, Regal Haven, Amber Sunrise, Regal Panel, Prism Geometric, Aurora Line Tufted, Elegant Panel, Fluted Velvet, Grand Extra-Tall). After: 145 on Temu = every product on the website.
Not done from here: deleting and re-creating listings inside Temu Seller Center. Shopify's API cannot see the Temu side (listing status, approvals, compliance checks); the owner does that in Shopify admin > Temu app. 42 active products that are NOT on the website were not sent to Temu.

## Correction (9 Dec 00:05): Grand Extra-Tall back in the ads

Orders #1055 (£836.96) and #1056 (£629.97) on 8 Dec were both Grand Extra-Tall King, and both first arrived from Google PMax (utm google/cpc, pmax_all_products). Google Ads had shown this bed as "£131, 0 sales", but that was wrong: Google's own tracking misses some sales. Removed the 5 UNIT_EXCLUDED nodes (6746837045~15675078264/67/70/73/76), so it is advertised again.
Lesson for the agents: before excluding a product, check Shopify orders with first-visit utm google/cpc, not only Google Ads conversions. The other 3 exclusions stand (Shopify shows 0, 1 and 0 sales in 365 days from any source).
Shopify-confirmed Google-ad orders 8 Nov to 8 Dec: #1040, #1042, #1046, #1055, #1056 = £3,113.09 for about £1,000 spend (~3.1x).

## 26 Dec 2026: CHRISTMAS26 swap-back check
- Checked PMax asset group 6746837045 in Eagle Google Ads 1980382450 (Eagle account only).
- Headline 446786051852 "10% Off With Code CHRISTMAS26" was already REMOVED before this run, so nothing needed removing.
- "Upholstered beds by hand" (438246568901) was not re-added: the group already has 15 enabled headlines, which is the PMax maximum.
- Enabled headlines (15): Ottoman Storage Beds; Handmade Upholstered Beds; Wingback & Chesterfield Beds; Eagle Bed — Made By Hand; British Made Beds; Handcrafted in Yorkshire; Divan & Ottoman Beds; Luxury Upholstered Beds; Kids Beds Available; Shop Eagle Bed today; Free Delivery Across GB; 5-Year Frame Warranty; 14-Day Free Returns; Made in Dewsbury; Get a 5-year warranty.
- Promotion asset 446786053184 ends on its own (25 Dec). No changes were made in Google Ads today.
