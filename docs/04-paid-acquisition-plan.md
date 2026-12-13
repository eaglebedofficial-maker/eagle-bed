# Paid Acquisition Plan: Eagle Bed Google Ads (13 Dec 2026)

Built with the paid-acquisition-plan skill from real Google Ads and Shopify data. Companion to docs/03-google-ads-rescue-plan.md.

## 1. Economic guardrails

| Input | Value | Source |
|---|---|---|
| Average order value | **£565** (9 orders, £5,089.56, 29 Nov–12 Dec) | Shopify |
| Repeat purchase | Low (people buy one bed every few years), so LTV ≈ one order | assumption |
| Gross margin | **Owner to confirm.** Planning figure: 50% | needs owner |
| Profit per order before ads | ≈ £282 at 50% margin | calculated |

- **Break-even cost per sale** = £282, which is a ROAS of 2x. Anything above 2x makes money at a 50% margin.
- **Target cost per sale: £113** (ROAS 5x). This is the realistic goal for the next 6–8 weeks.
- **Stretch goal: ROAS 8–10x.** Furniture shops reach this only with strong tracking, high-intent product groups and a site converting at 1.5%+. It's a 3–6 month goal, not a December one.
- **Today (true, from Shopify):** £456.98 spend / 2 ad orders = **£228 per sale, ROAS 3.2x**. That is profitable, but not yet efficient.

How to get from 3.2x to 5x: the same £40/day needs to bring **4 orders per 14 days instead of 2**. That comes from (a) not paying for the wrong clicks, (b) sending clicks to the right product page, and (c) the site turning more of those clicks into orders.

## 2. Channel allocation (budget stays at £40/day; no increases without proof)

| Channel | Role | Budget | Target cost per sale | Why |
|---|---|---|---|---|
| Google PMax (Search + Shopping) | High intent: people searching for beds | 100% (£40/day) | ≤ £113 | 89% of spend already goes on search/shopping; both proven sales came from here |
| Meta retargeting | Bring back site visitors | £0 now. Test £5/day only after Google holds 4x for 2 weeks, with owner approval | ≤ £113 | Beds take a long time to decide on, and retargeting is the cheapest second touch |
| Standard Search / Shopping | — | £0 | — | It would split a small budget and compete with PMax |

## 3. Account and campaign structure (live since 13 Dec)

One PMax campaign (24218981435), £40/day, Maximise conversions, UK presence-only, 07:00–24:00:

| Asset group | Products | Landing URL | Purpose |
|---|---|---|---|
| **Ottoman & Divan Storage Beds** (new) | product type "ottoman bed" + "divan bed" | /collections/ottoman-beds | Best value in 90 days: Gas Lift Divan Base £151.78 → £1,533 (10x) |
| **Tall Headboard, Wingback & Chesterfield Beds** (new) | custom label wingback + chesterfield + Grand Extra-Tall | /collections/wingback-beds | Both PMax sales on 8 Dec came from this group |
| Asset Group 1 (existing) | everything else (minus 70 excluded loser items) | homepage | catch-all, kept so nothing drops out |

Also on the campaign:
- 29 competitor-brand negative keywords.
- 6 sitelinks.
- 6 callouts (Handmade in Dewsbury, Free GB Delivery, 5-Year Frame Warranty, 14-Day Free Returns, Klarna & Clearpay, Choose Your Colour).
- The CHRISTMAS26 promotion, removed automatically on 26 Dec.

## 4. Creative testing plan
- **Cadence:** review asset performance every 2 weeks (not before 26 Dec, so the new groups can learn).
- **What to vary:** hook in the headline (storage vs. statement headboard vs. handmade in Dewsbury), image style (room shot vs. close-up of the fabric), and video (cinema videos from HQ).
- **Per cycle:** swap the 2 lowest-rated headlines and 1 image per asset group. Never more, so learning doesn't reset.
- **Winner rule:** an asset rated "Best" or "Good" for 2 reviews in a row stays. "Low" twice → replace.

## 5. Measurement
- **Primary:** "Google Shopping App Purchase", with enhanced conversions on and customer-data terms accepted.
- **Limit:** UK shoppers who reject cookies are invisible to Google, so Google under-counts (it saw 1 of 2 ad sales).
- **Truth metric: true ROAS** = Shopify orders with a Google ad click in their journey ÷ spend. The Ads Guardian reports this daily in HQ → Google Ads Watch.
- **Incrementality check (January):** compare January Shopify orders with ads on against the same weeks of 2026 and against organic trends in GA4. Do a proper holdout test only if spend goes above £60/day.

## 6. Scale and kill rules
| Rule | Threshold | Action |
|---|---|---|
| Learning period | 14 days after 13 Dec (until 27 Dec) | No structural changes, except emergency alerts |
| Scale | True ROAS ≥ 4x for 14 days AND ≥ 4 ad orders | Raise budget by 20% (owner yes), wait 7 days, repeat |
| Bid strategy | ≥ 10 Google-recorded purchases in 30 days | Switch to Maximise conversion value. After 2 more weeks, set target ROAS 400% |
| Product kill | Product £15+ spend and 0 sales in 30 days | Ads Guardian proposes an exclusion; owner approves |
| Asset group kill | Group £150+ spend and 0 ad orders in 30 days | Pause the group, move its products back to Asset Group 1 |
| Emergency | Day spend > £45, or 14 days > £300 with 0 sales | Ads Guardian alert; check tracking, feed and site first |

## Owner decisions needed
1. **Confirm your gross margin** (roughly what % of the price is left after materials, labour and delivery). That sets the real break-even point.
2. Unclear search names, which may be competitors or bed styles: monaco, pristine, barron, obs, pascal, clyde, adora, elephant.
3. The 9 feed items with brand "sleepbeds" / "sleepandbeds": should they be in Google Shopping at all?

## UPDATE 13 Dec (later): owner says profit is about 8%
- At £565 AOV, 8% profit is about £45 per order. **Break-even ROAS = 12.5x** (if the 8% is before ad spend).
- Last 14 days: ad sales £1,466.93 → about £117 profit against £456.98 spend, so **about £340 lost**.
- **CHRISTMAS26 (10% off) is larger than the 8% margin**, so discounted orders likely lose money before ads.
- Action taken: Asset Group 1 (catch-all) PAUSED, so spend goes only to the Ottoman/Divan and Tall Headboard/Wingback/Chesterfield groups.
- The targets in section 1 (5x) are NOT profitable at 8%. The real fix is margin: higher prices on the ad-advertised products, no blanket discounts, add-ons (mattress, headboard upgrade) to lift order value, and more organic/email sales that carry no ad cost.
- Decision for the owner: (a) is the 8% before or after ad spend? (b) cut the budget from £40/day to £20–25/day until true ROAS is above break-even?

## OWNER ANSWERS 13 Dec
- The 8% is net profit **after** ad spend, so the business is profitable overall. The "£340 lost" maths above does NOT apply. Gross margin before ads is higher (not given).
- Keep £40/day. Keep CHRISTMAS26 until 25 Dec (removed from ads automatically 26 Dec).
- The catch-all asset group stays paused (waste cut). The 5x target and the section 6 rules stand.
