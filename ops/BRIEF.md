# Eagle Bed BRIEF (owner facts override everything)
Store: Eagle Bed, www.eaglebed.co.uk (Shopify 0whctf-mu). HQ: https://claude.ai/artifact/H8ECqvxQbUQSABuMUK1iki
- Free delivery across Great Britain (England, Scotland, Wales); Northern Ireland, Jersey, Guernsey, Isle of Man £90; usually 3–5 working days, own team.
- 14-day free returns. 5-year frame warranty (mattresses: "5-year guarantee"). NO sleep trial.
- Phone 07417 439197, Mon–Fri 9am–6pm. Workshop Pepproyd Street, Eastborough, Dewsbury WF13 1PA — say Dewsbury only; never Batley, Howard Street or the owner's home.
- Pay: Klarna, Clearpay, card (Shopify Payments), PayPal, cash on delivery (call/email). DivideBuy NOT available — never claim it or 0% interest.
- Fabrics: solid colours, stripes, two-tone only. Fully upholstered beds only — no wooden or metal beds.
- Facebook https://www.facebook.com/share/1GQsNDz1cV/ (page 466446689880866), Instagram @eaglebed.co.uk (17841470771106154), TikTok @eagle.bed.
- NEVER: invented claims, fake reviews/links, "leading"/"best-selling"/award/medical/fire-safety/"mainland"/hotel claims; price changes without approval; ad spend increases; publishing themes (owner does it); model names in commits; PRs.
- Always back up before changing and log every change in ops/CHANGELOG.md.
- Google Ads account 1980382450, max £30/day total. Publer (Zapier) connection 02b20c7b-e221-87ad-adf1-90582cc221b7, workspace 6ada6085da10209b235463d7: TikTok 6ada61643266bfdcc843c976, YouTube 6ada6553da10209b23547110, Google 6ada657f13d9c2097b68f4e3; free plan max 10 scheduled per account; upload_media one at a time.
- Videos: original royalty-free music only (HQ music.js). The Claude app blocks website photos inside HQ and this container cannot download cdn.shopify.com — never work around either; owner picks photos from phone in HQ → Social.

## Update 9 Nov 2026 (relayed from the owner's HQ session)
- Cinema task "Eagle Bed cinematic 4K videos 9am & 6pm" now makes/posts 2 videos a day (runbook ops/cinema/RUNBOOK.md on branch claude/brave-hawking-hauac3).
- Daily step 6b: no more "waiting" phone-photo video days and no owner reminders to pick photos. Only schedule owner-made videos (Publer 12:00).
- Step 6: photo posts at 09:00/18:00 may be status "replaced" (correct). Only 13:00 photo post is expected.
- Zapier limit failures are reported by the cinema task; no second reminder.
- PageSpeed theme copy "Eagle Bed PageSpeed fix 9 Nov - PUBLISH" waits for the owner to publish.

## Zapier budget (owner update relayed 10 Nov 2026)
- 750 Zapier tasks/month (settings/main.zapierCap). Every Zapier execute = 1 task (inspect is free).
- After each execute: HQ ArtifactData usage/zapier-YYYY-MM (UK month): count +1, days.<date> +1, kinds.<post|publer|ads|video|other> +1 (read first, pin if_version; set if missing).
- Google Ads numbers: OpenRush get_ad_performance only. Zapier Google Ads only for owner-approved changes.
- No more Publer TikTok photo top-ups (cinema task posts TikTok/YouTube).
- Plan: videos ~240, 1pm photo ~60, rest owner jobs/retries. If usage >80% of cap before the 20th: tell owner once, skip optional work.

## Cinema runs, notes 12 Nov 2026 (agreed with the main HQ session)
- Pinterest (09:00 runs): pin queue is HQ ArtifactData "pins" (query posted==false, order by "order", limit 1) -> Zapier pinterest_create_pin -> update pins/<id> posted true, pinId, postedAt; usage kinds.pinterest +1. Ignore ops/seo-types/pin-queue.json.
- Photo posts at 09:00/13:00/18:00 alongside the 2 daily videos are intended (3 photos + 2 videos a day).
- Instagram "still processing": wait ~60s, retry once. Use the 1080p copy for Instagram.
- Run tools/cinema/autovideo.py with python3.13 (python3.11 PIL is broken in this container).

## Black Friday 2026 (seen 24 Nov)
Prices cut 10% with compare-at prices on 23 Nov (owner/HQ, not autopilot). Posts say: 10% off every bed and mattress until Monday 30 November, no code needed. Prices must go back after 30 Nov - owner's job; remind on 1 Dec.

## Christmas sale 2026 (seen 10 Dec)
Discount code CHRISTMAS26: 10% off, active 7 Dec - 25 Dec 23:59 UTC, title says 'owner approved 7 Dec 2026'. HQ posts say 'CHRISTMAS SALE: 10% off with code CHRISTMAS26 until 25 December' - verified true. After 25 Dec, check no posts still mention it.
