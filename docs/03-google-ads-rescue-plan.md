# Google Ads rescue plan (13 Dec 2026)

Data: Google Ads account 1980382450 (via Composio) and Shopify, 29 Nov – 12 Dec 2026.

## 1. What actually happened (real numbers)

| | Last 14 days |
|---|---|
| Google Ads spend | **£456.98** (avg £32.64/day, budget £40/day) |
| Clicks / impressions | 617 / 35,228 (CPC £0.74) |
| Conversions Google *reports* | 1 (£629.97, order #1056) |
| Shopify orders (all channels) | **9 orders, £5,089.56** |
| Orders where Shopify can see a Google Ads click | 2: #1055 £836.96 and #1056 £629.97, both from PMax on the Grand Extra-High bed |
| Orders with **no source data at all** | 6 of 9 (cookie consent/tracking blocks it) |

The earlier 45 days (15 Oct – 28 Nov) were: £1,357.79 spend, 8.7 conv, £3,477.61 value (ROAS 2.6).

**Conclusion:** the ads are not "1 order for £600". Ads drove at least **£1,466.93 from £456.98 (ROAS 3.2)**, and probably more, because Google can't see 6 of the 9 orders. The biggest problem is **broken measurement**. With only 1 counted sale in 14 days, the "Maximise conversions" algorithm has almost nothing to learn from, so it spends blind.

## 2. Problems found

1. **Under-counted purchases.** Only "Google Shopping App Purchase" counts. #1055 was a PMax click but was not counted. 6/9 orders have no visit data at all, which points to consent mode / cookie banner blocking.
2. **Algorithm starving.** PMax runs on Maximise conversions with ~1 conversion per 2 weeks. Google needs about 15–30 a month to optimise.
3. **Competitor brand searches.** Money went on searches for other shops' names ("midas beds trustpilot", "dusk beds", "moorcroft", "pscl", plus 13 prepared on 30 Nov). **FIXED 13 Dec** (see section 3).
4. **One generic asset group**, landing page = homepage, ad strength "Average". Every product is in one bucket, so kids beds (£19, 0 sales) compete with the best-sellers.
5. **Winners are clear.** The Grand Extra-Tall / Extra-High panel bed gets the most spend (£62 across sizes) and produced both PMax sales. Searches about "ottoman bed with high headboard", "bed with tall headboard" and "large headboard double bed" are the top themes.
6. YouTube took £31.33 for 11 clicks and 0 sales. Search is 89% of spend, which is healthy.
7. 79% of spend is on mobile (£365), with ~1 sale. Mobile checkout and the product page speed matter (the PageSpeed theme fix is still waiting for the owner to publish).

## 3. Done today (13 Dec)

Added 19 phrase-match negative keywords to PMax campaign 24218981435:
topnotch furnishers, comfy deluxe, everestbeds, everest beds, audreamy, william taylor, atlanta beds, hale & hale, slumbre, al sultan, ayzlan, darsons, bay beds, wolsey, midas beds, dusk beds, moorcroft, pscl, trustpilot.
To undo one, remove it in Google Ads → Campaign → Negative keywords.

No budget, bid strategy or product changes were made. Changing the bid strategy now would restart learning in the busiest weeks.

## 4. Owner to-do (needs your logins; about 30 min in total)

**A. Fix tracking first. Without this, every other change is guesswork.**
1. Shopify admin → Settings → Customer privacy → Cookie banner: turn on **Google Consent Mode v2** (or check it is already on). This lets Google model the sales it can't see.
2. Shopify → Apps → **Google & YouTube** → Settings → Conversion tracking: turn on **Enhanced conversions**.
3. Google Ads → Goals → Summary: make sure **Purchase** is the only primary goal used by the PMax campaign. "Local actions" are set as primary but don't count; set them to secondary to keep it clean.

**B. Restructure PMax (after A, do it in Google Ads → the PMax campaign → Asset groups):**
1. New asset group **"Tall Headboard Beds"**: listing group = Grand Extra-Tall, Grand Extra-High, Royal Chesterfield and Wingback products. Final URL = the tall-headboard collection or product page. Headlines from section 6.
2. New asset group **"Ottoman Storage Beds"**: all ottoman / gas-lift / side-lift products. Final URL = /collections/ottoman-beds.
3. Keep the existing group for everything else. Add 5+ images, 1 vertical video (from the cinema videos) and all 15 headlines so ad strength reaches "Good/Excellent".
4. Turn **off Final URL expansion** (or exclude /pages/ and /blogs/ URLs), so clicks land on products.

**C. Christmas push (now – 18 Dec):** add the promotion asset "10% off – code CHRISTMAS26, until 25 Dec" and a sitelink/callout "Free GB delivery, 3–5 working days". Confirm your last order date for Christmas delivery before anyone writes "delivered by Christmas".

**D. Bidding (only after tracking shows at least 10 purchases in 30 days):** switch to **Maximise conversion value**, with no target for 2 weeks, then a target ROAS of 300%. Keep the budget at £40/day; don't raise it until ROAS is above 3 for 2 weeks running.

## 5. Weekly checks (agents, every Monday)
- Google Ads spend, clicks, conversions and value per day; product spend; search-term categories (Composio googleads GAQL, account 1980382450).
- **Match against Shopify orders**: count orders whose customerJourneySummary has utm_medium=cpc or campaign=pmax_all_products. Report the "true ROAS" = matched order value ÷ spend, next to Google's own number.
- New competitor brand names in search terms → add them as PMax phrase negatives (allowed, then log them). Never exclude our own product names (e.g. "ambassador", "chesterfield", "mayfair").
- Products with £15+ spend and 0 sales in 30 days → list them for the owner (don't exclude them without a yes).

## 6. Ad copy (facts from BRIEF only)
Headlines (≤30 chars): Handmade Beds in Dewsbury · Tall Headboard Beds · Upholstered Ottoman Beds · Free GB Delivery · 10% Off: Code CHRISTMAS26 · 5-Year Frame Warranty · Handmade Upholstered Beds · Gas Lift Ottoman Storage · Klarna & Clearpay Available · 14-Day Free Returns · Chesterfield & Wingback Beds · Delivered in 3–5 Working Days · Choose Your Fabric & Colour · Extra-High Headboard Beds · Order Online or Call Us
Descriptions (≤90): Handmade upholstered beds from our Dewsbury workshop. Free delivery across Great Britain. · Tall headboards, ottoman storage, your choice of fabric. 5-year frame warranty. · Pay with Klarna, Clearpay, PayPal or card. 14-day free returns. Order online today.
Never: "best-selling", "leading", awards, medical claims, "mainland", sleep trial, DivideBuy or 0% interest.

## 7. Prompt for ChatGPT (optional second opinion)
ChatGPT isn't connected to this workspace (Composio has no OpenAI connection), so I couldn't ask it myself. Paste this into ChatGPT if you want its view:

> You are a senior Google Ads PPC specialist for UK e-commerce furniture. My shop: Eagle Bed (eaglebed.co.uk), handmade upholstered beds and ottoman beds made in Dewsbury, UK. AOV ~£450–£600. Free GB delivery, 5-year frame warranty, 14-day returns, Klarna/Clearpay.
> Last 14 days: one Performance Max campaign, Maximise conversions, £40/day budget, spend £456.98, 617 clicks, CPC £0.74, 35,228 impressions, search impression share 16.6%. Google reports 1 conversion (£629.97). Shopify had 9 orders (£5,089.56); 2 of them came from PMax clicks, and 6 have no source data. Network split: Search £408.70, YouTube £31.33, Display £11.50. Mobile £365 of the spend. One asset group, ad strength Average, final URL = homepage. Top spend products: Grand Extra-Tall Panel Bed (all sizes, ~£62, both sales), kids velvet beds (£19, 0 sales), Line Ambassador bed (£19, 0). Top search themes: ottoman bed with high headboard, ottoman bed base, bed with tall headboard, side lift ottoman bed, small double ottoman bed.
> Give me: (1) the top 5 fixes ranked by expected revenue impact over the next 3 weeks (Christmas/January sale season), (2) the exact asset-group structure, (3) whether to change bid strategy now or wait, and why, (4) what to check in conversion tracking on Shopify. Be specific to these numbers. No generic advice.

## 8. Second opinion (free AI expert review, 13 Dec)
ChatGPT's API had no credit, so the same brief went to Composio's built-in AI model. It **agrees** with this plan on every main point:
- Fix and check purchase tracking **before** touching bids (only one primary Purchase action, transaction IDs match Shopify).
- Replace the homepage final URL with product pages, and check Final URL expansion.
- Split into two asset groups: **Tall Headboard Beds** (lead: Grand Extra-Tall Panel Bed product page) and **Ottoman Storage Beds**.
- **Keep Maximise conversions** for now. Review at 10+ verified purchases in a rolling 30 days. If £400 is spent with no verified purchase, check tracking, feed and pages first.
- **Don't** relaunch Search or Standard Shopping at £40/day. **Don't** pause products just because Google shows 0 sales (attribution is incomplete).
- Test the mobile buying path on a real phone (80% of spend is mobile).
- Remove CHRISTMAS26 assets after 25 Dec.

Its extra headlines (all ≤30 chars, allowed facts only): Grand Extra-Tall Panel Bed · Beds With Tall Headboards · Ottoman Storage Beds · Ottoman Bed Bases · Tall Headboard Bed Frames · Pay with PayPal or Card · CHRISTMAS26 Ends 25 Dec.

Weekly KPIs: spend ≤ £40/day · verified purchases (Ads vs Shopify) · Shopify revenue from paid clicks · true ROAS (provisional reference 3.2×) · add-to-cart → checkout progression (68 / 5 per 14 days now) · mobile conversion rate.

## 9. Deep dive, 90 days (14 Sep - 12 Dec) and changes made 13 Dec
- Total spend about £2,719, 13 Google conversions, about £5,515 value (Google ROAS 2.0; the real figure is higher, see section 1).
- **Winners:** Ottoman Gas Lift Divan Base (£151.78 spend, 3 sales, £1,533), Side Lift Ottoman Base (£173.38, 2, £540), Grand Extra-Tall Panel Bed (£176.36, 1 counted + 1 uncounted), Curved Wingback (£18.19, 1, £511), Line Kids Velvet (£64.08, 1, £506). Ottoman bases are the best value; give them their own asset group (section 4B).
- **Waste:** 69% of product spend (£1,307.65 of £1,905.98) went on beds with 0 sales. Line Bumper Ottoman Divan (£216.93) and Line Ambassador (£188.73) are already excluded now.
- **Time of day:** 00:00-07:00 spent £282.60 for 1 sale. **DONE:** ads now run 07:00-24:00 UK time.
- **Day:** Saturday is best (4.9 conv). Wednesday spent £449.82 for 0. Watch it, but don't cut it yet (sample too small).
- **Feed:** a duplicate feed label GBP-GB-EN holds the same 145 products. Remove it in Merchant Center to keep things clean. It causes no lost reach.
- **Location:** UK, "presence" targeting (correct).
- **Daily monitoring:** the "Ads Guardian" scheduled task runs at 10:47 UK every day, read-only, and writes to HQ → Google Ads Watch.
