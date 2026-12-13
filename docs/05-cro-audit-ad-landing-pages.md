# CRO audit: Google Ads landing pages (13 Dec 2026)

Audit only. Nothing on the live site, theme, products or prices was changed.

**Pages tested** (Playwright, iPhone 13 profile first, then desktop 1440x900):
1. `/collections/ottoman-beds` (ad landing page, 37 products)
2. `/collections/wingback-beds` (ad landing page, 24 products)
3. `/products/grand-extra-high-vertical-panel-upholstered-bed-frame` (Grand Extra-Tall Panel Bed, from £312.99)
4. `/products/ottoman-gas-lift-divan-base` (Ottoman Gas Lift Divan Base, from £220.99, the best ad performer)
5. Basket (`/cart`), reached by a real add-to-basket on the Divan Base. Checkout could not be loaded (see "Not tested").

**Context used:** ~80% of ad clicks are mobile. Site conversion is 0.5–0.9%. AOV is about £565 and net margin about 8% after ads, so conversion rate is the main lever. Ad spend in the last 14 days averaged £32.64/day at £0.74 CPC (doc 03), which is roughly 1,300–1,600 ad clicks a month. Note: BRIEF caps Google Ads at £30/day in total. Nothing in this plan needs more ad spend.

---

## Top 5 quick wins (can ship this week)

| # | Fix | Who | Evidence |
|---|---|---|---|
| 1 | **Rewrite the first ~120 characters of the Ottoman Beds and Wingback Beds collection descriptions** so the two visible lines on mobile sell instead of explain. Suggested lead line: *"Handmade in Dewsbury. Free delivery across Great Britain in 3–5 working days. 10% off with CHRISTMAS26 until 25 Dec."* Keep the buying-guide text after it, and remove the code line on 26 Dec. | **Content change an agent can do in Shopify admin** (collection description) | On mobile the collection hero takes about 80% of the first screen (products start at ~540 of 664 px). It shows only a truncated buying-guide sentence: *"A gas lift ottoman bed has a mattress platform that rises on gas struts… storage…"* None of the offer, delivery or handmade facts are in the hero. |
| 2 | **Fix the contradictions in the two product descriptions.** On the Grand: the text lists Chenille, Linen and Crushed Velvet, but the picker offers Plush Velvet, Naples, Galaxy, Conniston and Teddy Boucle. The text also says *"call to confirm"* ottoman storage, but the picker already sells 5 ottoman/solid bases (+£29.99 to +£189.99). On the Divan Base: the text says "end-opening (this base)" and sends side-lift buyers to another product, but the picker offers left, right and foot opening. Say "headboard sold separately" near the top. Soften the claim "the most space-efficient way to add hidden storage to a UK bedroom" to a plain fact. | **Content change an agent can do in Shopify admin** (product description) | Text from both pages compared with the option picker on 13 Dec. When the description and the picker disagree, buyers doubt the order and phone or leave. |
| 3 | **Add "14-day free returns" to the trust row beside Add to basket, and rename the second "Fabric Type \*" heading to "Colour".** | **Owner/theme job** (theme block text plus the Easify product-options app label, about 10 minutes) | The PDP trust row lists free GB delivery, handmade, 5-year warranty, Klarna/Clearpay, swatches and phone, but not returns. Returns appear only in the rotating announcement bar and deep in the description. After you pick a fabric, a 15-colour list appears under a **second heading also labelled "Fabric Type \*"**. |
| 4 | **Ask every past customer for a genuine review** (Judge.me review-request email to all fulfilled orders), and show the store review count on PDPs. | **Owner job** (Judge.me settings, no theme change) | Both ad PDPs show **"Product reviews (0) · Store reviews (1) · Be the first to write a review"**. There are no stars on any collection card. For a £300–£800 made-to-order bed from a brand the buyer doesn't know, this is the biggest missing trust signal. Never seed or invent reviews. |
| 5 | **Publish the waiting theme copy "Eagle Bed PageSpeed fix 9 Nov - PUBLISH"**, then re-measure. | **Owner/theme job** (already prepared, owner publishes) | Simulated slow 4G with 4x CPU (iPhone 13): Divan Base **LCP 3.15 s**, Grand **LCP 4.02 s** (Google "good" is under 2.5 s). Full load took 8.7–9.0 s. PDPs make 310–320 requests, load **43 external scripts**, and transfer about 2.6–2.7 MB, including 205 KB for the product-options app and 430 KB of Shopify checkout preload. |

**Why these five:** they hit the three blockers below (trust, first-screen clarity, mobile speed). None changes a price, and each takes under an hour. #1 and #2 are text-only, so they can be backed up and reverted.

---

### CRO Plan: Google Ads landing pages → Add to basket → Checkout

**Goal of each page:** collections lead to a product click, PDPs lead to Add to basket, and the basket leads to checkout. One goal per page.
**Traffic:** warm-ish PMax clicks (Search is 89% of spend), mostly on mobile, from searches like "ottoman bed with high headboard" and "bed with tall headboard" (doc 03).

## 1. Conversion audit

### What's above the fold on mobile (iPhone 13, 390x664 CSS px)

| Page | First screen shows | Problem |
|---|---|---|
| Ottoman Beds | Rotating announcement bar (1 of 4 slides, 5 s each), header, breadcrumb, H1, 2 lines of buying-guide text cut off with "…", category chips, Filter/Sort. Products start at ~540 px, so only the tops of the first 2 photos show. | Most of the screen is a dark hero with no offer, price or delivery. |
| Wingback Beds | Same layout. Text: *"When choosing a velvet wingback bed, look for a wooden frame…"* | Same. |
| Grand PDP | Announcement bar, header, breadcrumb, Photos/3D toggle, main image, thumbnails, Chat bubble. | **No product name and no price on the first screen.** Both are just below the fold. |
| Divan Base PDP | Same as Grand. | Same. |
| Basket | Christmas announcement, "Your basket", 3-step progress (Basket / Delivery details / Payment), line item with all options, sticky "Order total £220.99 · Checkout securely" bar. | Good. Options are echoed clearly and the CTA is sticky. |

Desktop is fine: the name, price, Klarna line and size picker are all above the fold on PDPs.

### Heuristic scores (1 = poor, 5 = strong)

| Heuristic | Score | Specific issue found |
|---|---|---|
| **Clarity** | 3/5 | PDP value and price are below the fold on mobile. The collection hero leads with buying-guide text, not why to buy here. Collection card names run 4–5 lines (e.g. "Regal Goldline Panel Bed – Gold Pinstripe Upholstered Bed Frame"), so a screen holds only about 2 products. |
| **Relevance** | 3/5 | On the Ottoman Beds page (default "Best selling"), places 3–9 are **bed frames shown on slatted bases** (Grand, Royal Chesterfield, Elegant, Regal ×3), with ottoman only as a paid add-on. Their card prices ("From £312.99, Price for Single") **leave out the +£119.99 to +£189.99 ottoman base**, so a buyer clicks "ottoman" and later finds a higher price. Wingback Beds includes 2 headboards (£181.99) and non-wingback frames (e.g. Aurora Geometric Panel, Oxford Divan Storage). |
| **Motivation** | 2/5 | No product reviews (0) and 1 store review. No star ratings on cards. CHRISTMAS26 shows only on slide 1 of 4 in the rotating bar. It's not next to the price, the Add to basket button or the basket total. (The bar link `/discount/CHRISTMAS26` does auto-apply the code, which is good.) The delivery-date widget (Ordered 13 Dec → Ready 14–15 Dec → Delivered 16–18 Dec) is a strong, true motivator just before Christmas. |
| **Friction** | 3/5 | The PDP has 6 option groups (Size, Fabric, Colour [15], Headboard height on Grand, Base, Mattress, Delivery service). Add to basket is at **y≈2,450 px (Divan) / 2,790 px (Grand)**, which is about 4 screens down. A **sticky bar** ("Name · £price · Add to basket") appears after ~1,200 px of scroll. Missing required options are flagged inline ("This is a required field") and the page scrolls to them, which works. Price updates per size (Single £220.99 → King £305.99, sticky bar too). Adding to the basket redirects to /cart (no drawer). Speed: see the table below. |
| **Anxiety** | 3/5 | Present: free GB delivery 3–5 working days, 5-year warranty, Klarna/Clearpay, phone, Dewsbury workshop, free swatches. Missing near Add to basket: 14-day free returns. No reviews. The Klarna/Clearpay line gives no instalment amount. The basket handles this better: "14-day free returns · 5-year frame warranty · Pay in 3 with Klarna or Clearpay". |
| **Distraction** | 4/5 | No email pop-up and no spin-wheel, which is good. The Shopify Chat bubble sits bottom-right on every page. It covers product names/prices on collection cards and part of the PDP trust row, and it sits above the sticky Add to basket bar. The "Buy with Shop Pay" button under Add to basket is fine. |

### Page speed and Core Web Vitals (lab, rough)

Measured from a cloud container. Real UK 4G phones will differ, and analytics/pixel hosts were blocked by the sandbox (so real pages load **more** JS than measured here).

| Page | Mobile, no throttle: load / FCP / LCP / CLS | Mobile, slow 4G + 4x CPU: load / LCP | Weight / requests | Images |
|---|---|---|---|---|
| Ottoman Beds | 3.1 s / 1.58 s / 1.58 s / 0.002 | 7.3 s / 1.22 s | 2.2 MB / 209 | 689 KB |
| Wingback Beds | 2.9 s / 0.54 s / 0.67 s / 0.004 | not run | 2.4 MB / 213 | 818 KB |
| Grand PDP | 2.4 s / 0.61 s / 0.80 s / 0.003 | **9.0 s / 4.02 s** | 2.7 MB / 317 | 348 KB |
| Divan Base PDP | 2.6 s / 0.72 s / 0.88 s / 0.002 | **8.7 s / 3.15 s** | 2.6 MB / 308 | 302 KB |

- Desktop: LCP 0.86–1.32 s. CLS on PDPs is **0.079–0.088** (close to the 0.1 limit, likely the options app rendering in). Collections were 0.002.
- Image weight is reasonable. The weight comes from JavaScript and preloads: about 1 MB of `<link>` preloads (incl. Shopify checkout's 430 KB legacy bundle), 1.08 MB of script on PDPs, and the Easify options app's `priceSummary` JS at 205 KB.
- INP was not measured. A real-user check needs the CrUX/PageSpeed Insights field data for the domain.

### Pop-ups, cookie banner, broken elements, console

- **Pop-ups:** none (no newsletter or exit-intent).
- **Cookie banner:** Shopify reported region **"US"** for the test browser, so the UK consent banner never showed (`shouldShowBanner() = false`). **I could not test whether it covers Add to basket on a UK phone** (see "Not tested").
- **Broken or confusing elements:**
  - The colour list heading repeats "Fabric Type \*".
  - The fabric is spelled "Conniston" in the picker and "Coniston" in the Grand description. "Teddy Boucle" vs "Teddy Bouclé".
  - The Grand description lists fabrics the picker doesn't offer.
  - The Grand description says to call about ottoman storage that the picker already sells.
  - The Divan Base description says "end-opening (this base)" while the picker offers left/right/foot opening.
  - The Grand is called "Extra-Tall" on the site and "Extra-High" in the handle and ads. That's harmless, but keep ad copy matching the page H1.
- **Console:** every error and failed request traced back to hosts the test sandbox blocks: googletagmanager, connect.facebook.net, analytics.tiktok.com, shop.app, monorail/otlp Shopify telemetry, the WhatsApp chat widget API (`widget-view.dondy.net`), `omnisnippet1.com` and `gstatic` merchant widget. These are **not** site faults. One real (harmless) error: pressing Add to basket with options missing throws an uncaught `Error: Invalid options` from the options app. The inline message still shows correctly.
- **Many third-party tags:** GTM ×3 IDs, Facebook, TikTok, Omnisend (`omnisnippet1.com`), WhatsApp widget, Shopify Chat, Judge.me, Google merchant widget. That is two chat widgets (Shopify Chat plus WhatsApp). One is enough on mobile.

### CHRISTMAS26 visibility

| Place | Visible? |
|---|---|
| Announcement bar | Yes, slide 1 of 4 at 5 s each, so a visitor sees it only some of the time. It links to `/discount/CHRISTMAS26`, which auto-applies the code. |
| Collection hero / cards | No |
| PDP near price / Add to basket | No |
| Basket | Only in the announcement bar. The order summary doesn't mention it. |
| Checkout | Not tested |

### Price and delivery clarity

- Collection cards: "From £X · Price for Single" is clear. The ottoman-base surcharge on frame cards isn't shown (see Relevance).
- PDP: the price shows for the chosen size and updates. "Spread the cost with Klarna or Clearpay at checkout" sits under the price. Delivery is free across Great Britain in 3–5 working days, with a dated timeline widget, plus paid options (Room of Choice drop-off +£29.99, Room of Choice Assembly +£69.99). All of this matches BRIEF.
- Basket: "Delivery: Free across Great Britain" and "(Northern Ireland £90)". Correct per BRIEF.

## 2. Diagnosis: top 3 blockers, ranked

1. **No social proof at the decision point (Motivation/Anxiety).** 0 product reviews and 1 store review on £300–£800 made-to-order beds from an unfamiliar brand. Every other trust signal is in place, so this is the gap. It hits mobile visitors hardest, because they can't see the workshop and arrive cold from PMax.
2. **The first mobile screen doesn't sell (Clarity/Relevance).** Collections spend the first screen on a dark hero with a truncated how-to sentence. PDPs show no name or price before the scroll. The Christmas offer appears on 1 of 4 rotating slides. With 80% mobile traffic, most ad clicks see none of the offer, the delivery facts or the price on their first screen.
3. **Long, slow PDP on mobile (Friction).** 6–7 option groups with Add to basket about 4 screens down, plus LCP of 3–4 s on simulated 4G from heavy app JS. The sticky Add to basket bar, inline validation and dated delivery widget already work well. The remaining friction is weight and length, not broken mechanics.

(Supporting: the ottoman-collection price expectation gap, and the description/picker contradictions that feed doubt.)

## 3. Test backlog (ICE, 1–10 each, ICE = average)

"Job" column: **Owner/theme** = owner does it in the theme editor, an app or settings (and publishes). **Agent content** = text-only change to a collection or product description in Shopify admin (back up first and log in ops/CHANGELOG.md).

| # | Hypothesis ("If we ___, conversion will ___ because ___") | Heuristic | Job | I | C | E | ICE |
|---|---|---|---|---|---|---|---|
| 1 | If we lead both ad collection descriptions with *"Handmade in Dewsbury. Free delivery across Great Britain in 3–5 working days. 10% off with CHRISTMAS26 until 25 Dec."*, product-click and order rate will rise, because the only text on the first mobile screen will carry the offer and the risk-reducers instead of a how-to sentence. | Clarity / Motivation | **Agent content** | 6 | 6 | 10 | **7.3** |
| 2 | If we remove the description/picker contradictions (Grand fabrics and the "call to confirm" ottoman line; Divan end-vs-side opening; "headboard sold separately"; soften the "most space-efficient" superlative), fewer buyers will stall or phone, because the page will say one consistent thing. | Anxiety | **Agent content** | 4 | 7 | 10 | **7.0** |
| 3 | If we add "14-day free returns" to the PDP trust row and rename the colour heading to "Colour", Add to basket rate will rise, because the strongest risk reversal will sit by the button and the picker won't look broken. | Anxiety / Friction | Owner/theme | 5 | 7 | 9 | **7.0** |
| 4 | If we send Judge.me review requests to all past customers and show the store rating on PDPs and cards, conversion will rise, because cold mobile visitors get proof from real buyers. | Motivation | Owner | 9 | 8 | 6 | **7.7** |
| 5 | If we publish the prepared PageSpeed theme, mobile conversion will rise, because PDP LCP (3.2–4.0 s on 4G) drops toward 2.5 s and fewer people bounce before the gallery loads. | Friction | Owner/theme | 6 | 6 | 8 | **6.7** |
| 6 | If the mobile PDP shows the H1, price and a short "Free GB delivery · 5-yr warranty · 14-day returns" line **above** the gallery (or overlaps a compact title/price on the image), more visitors will scroll into the options, because price and value show on the first screen. | Clarity | Owner/theme | 7 | 6 | 5 | **6.0** |
| 7 | If we add a fixed CHRISTMAS26 line under the PDP price and in the basket summary ("10% off with code CHRISTMAS26 at checkout, ends 25 Dec"), more visitors will finish before 25 Dec, because the offer will sit where the decision happens rather than on a rotating slide. Remove on 26 Dec. | Motivation | Owner/theme | 6 | 6 | 8 | **6.7** |
| 8 | If we stop the announcement bar rotating on mobile (or show CHRISTMAS26 as a fixed first line until 25 Dec), more visitors will see the code, because 3 of the 4 slides currently hide it. | Motivation | Owner/theme | 4 | 6 | 9 | **6.3** |
| 9 | If the Ottoman Beds collection is manually sorted so true ottoman beds (gas-lift photos) come first, and frame-plus-ottoman-add-on products come later, product clicks will turn into baskets more often, because the photo and price match the "ottoman" search and there's no surprise of +£119.99 to +£189.99. | Relevance | Owner (collection sort setting; agent can do it with owner approval) | 6 | 6 | 8 | **6.7** |
| 10 | If the ottoman collection description adds one line, *"Prices on cards are for a Single with a standard base; on panel and wingback frames the gas-lift ottoman base is an add-on from £119.99"*, basket abandonment from price surprise will drop. | Relevance / Anxiety | **Agent content** | 4 | 6 | 10 | **6.7** |
| 11 | If Klarna/Clearpay on-site messaging shows the instalment amount under the price (e.g. "Pay in 3 with Klarna: 3 × £73.66"), more mobile visitors will add to basket, because a £565 order feels affordable. Do not say "0% interest" or mention DivideBuy. | Motivation | Owner/theme (Klarna/Clearpay app setting) | 5 | 6 | 7 | **6.0** |
| 12 | If we remove one of the two chat widgets (Shopify Chat or WhatsApp) and move the bubble so it doesn't overlap the sticky Add to basket bar, cards or trust row, Add to basket rate will rise a little, and we save a script. | Distraction / Friction | Owner/theme (app embed toggle) | 3 | 6 | 9 | **6.0** |
| 13 | If collection card titles are shortened on mobile (e.g. "Regal Goldline Panel Bed" with no SEO suffix on cards), more products fit per screen and product clicks rise. | Clarity | Owner/theme (card title truncation; product titles stay for SEO) | 4 | 5 | 6 | **5.0** |
| 14 | If the 43 PDP scripts are cut (audit Omnisend, TikTok, 3 GTM IDs, merchant widget; lazy-load chat), mobile LCP and INP will improve. | Friction | Owner/theme | 5 | 5 | 4 | **4.7** |
| 15 | If the Grand product option summary shows the running total (base + ottoman + mattress + delivery) next to the sticky Add to basket, fewer baskets are abandoned, because the full price is visible before checkout. | Anxiety | Owner/theme (options app setting) | 4 | 5 | 6 | **5.0** |
| 16 | If the hero on collection pages is made compact on mobile (title + one line + chips, about 250 px), the first product row will be visible on landing and product clicks will rise. | Clarity | Owner/theme | 6 | 6 | 5 | **5.7** |

**Order to ship:** 1, 2, 10 (agent, text-only, this week) → 4, 3, 5, 7/8 (owner, under an hour each) → 9, 6, 16, 11 → the rest.

All suggested copy uses BRIEF facts only. It avoids "leading", "best-selling", "mainland", sleep trials, DivideBuy, 0% interest and medical or fire-safety wording. "Free delivery across Great Britain" is the approved phrase.

## 4. Test designs (top 3) and the low-traffic reality

**Traffic is too low for real A/B tests.** About 1,300–1,600 ad clicks a month at ~0.7% gives about 9–11 ad orders a month.
- Detecting a lift from 0.7% to 0.9% conversion (+29%) at 95% confidence and 80% power needs about **31,000 visitors per arm**, or about 40 months of ad traffic.
- Even the leading metric, Add to basket rate (assume 4% → 5%), needs about **6,700 per arm**, or about 8–10 months.

**So:** ship the fixes **one batch at a time (sequentially)**, check them with qualitative evidence, and compare before and after on a few leading metrics. Don't run split tests.

| Test | Change | Primary metric | Guardrails | Window |
|---|---|---|---|---|
| A. "First-screen offer" (backlog 1, 7, 8, 10) | Collection lead lines + PDP CHRISTMAS26 line + non-rotating bar | Collection → product click-through (Shopify "sessions with product view"), then Add to basket rate | Orders and revenue per ad £ (MER), AOV (a code-led offer must not drag AOV down), refunds | 14 Dec – 25 Dec, compared with 29 Nov – 12 Dec. Remove the code lines on 26 Dec. |
| B. "Trust at the button" (backlog 3, 4, 11) | Returns in trust row, Colour label, review requests sent, Klarna amount | Add to basket rate → reached checkout rate | Phone-call volume (should fall or hold), return rate | 4 weeks after the reviews start showing |
| C. "Speed" (backlog 5, 14) | Publish PageSpeed theme, trim scripts | Mobile LCP (PageSpeed Insights field data or a rerun of this lab test), mobile bounce rate | Tracking still fires (Google Ads purchase conversion, Meta/TikTok pixels): don't lose the already-fragile attribution from doc 03 | 2 weeks before/after |

**Qualitative backup:** install Microsoft Clarity (free, owner job) for session recordings and heatmaps on the two collections and two PDPs. Watch 30 mobile ad sessions to see where people stop: option picker, price after the ottoman add-on, or the first screen. Also ask the phone line one question for two weeks: "What nearly stopped you ordering online?"

## 5. Measurement

- **Ground truth:** Shopify orders and revenue per day versus Google Ads spend (MER). Google's own conversion count is unreliable: 6 of 9 recent orders had no source data (doc 03). Don't judge a change on Google-reported conversions.
- **Funnel:** Shopify Analytics → Conversion funnel (Sessions → Added to cart → Reached checkout → Purchased), filtered to mobile and, where possible, to UTM/Google paid. Note the baseline for 29 Nov – 12 Dec **before** shipping anything.
- **Thresholds set now:** because these aren't powered tests, the rule is directional.
  - **Keep** a batch if Add to basket rate or reached-checkout rate rises at least 15% relative over 2+ weeks **and** MER does not fall.
  - **Iterate** if it's flat (within ±15%).
  - **Revert** if the funnel step or MER drops more than 15%, or phone complaints mention the change.
  - Make no call before 14 days, except to revert something broken.
- **Christmas caveat:** 14–25 Dec demand is seasonal. Read Test A as "did it help in season", and repeat the copy idea (without the code) in January before calling it a permanent win.
- **Log every change** with date and time in `ops/CHANGELOG.md`, and back up the description text before editing, so before/after windows line up.

---

## Not tested / limits

- **Checkout:** `/checkout` first redirects to `shop.app` (Shop Pay recognition), which the test sandbox blocks, so the Shopify checkout page never loaded. **Not checked:** the discount-code field, whether CHRISTMAS26 carries through, express buttons, Klarna/Clearpay/PayPal display, the number of steps, and mobile checkout speed. No payment details were entered and no order was placed. Test basket items were left in throwaway browser sessions only.
- **UK cookie/consent banner:** the test browser was located as "US", so the banner didn't show. **Can't confirm** whether it covers Add to basket on a UK phone. The owner should check on their own phone (incognito, 4G).
- **Shop Pay button on PDPs:** didn't test whether "Buy with Shop Pay" checks out **without** the required fabric/colour/delivery options. Worth one owner test order with Shop Pay, cancelled afterwards. If it skips the options, the workshop gets orders with no fabric chosen.
- **Real-user Core Web Vitals and INP:** lab only. Third-party analytics/pixel scripts were blocked in the sandbox, so real pages are a little heavier than measured.
- **Mobile Safari:** Chromium with the iPhone 13 profile, not real WebKit/iOS.
- **Analytics data** (funnel step rates, ad landing-page split) was not pulled for this audit. The numbers come from the brief and doc 03.

Screenshots taken for this audit (scratchpad, not committed): mobile/desktop folds, scrolled and full-page captures of all four pages, the add-to-basket validation state and the basket page.
