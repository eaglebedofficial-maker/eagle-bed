# Backlinks / Off-page Authority: eaglebed.co.uk

Data limits (stated up front): no backlink index was reachable.
- Common Crawl (commoncrawl_graph.py, tier 0): FAILED. "Could not find any Common Crawl web graph release"; curl to data.commoncrawl.org returned no response (host blocked by the sandbox allowlist). No PageRank, harmonic centrality or referring-domain data.
- Moz/Bing/DataForSEO: no credentials. WebSearch was not available to this agent, so no live mention/link discovery was possible.
- Therefore NO backlink health score is calculated (fewer than 4 factors have data). Referring-domain count, anchor mix, toxicity and velocity are UNMEASURED, not "bad". The score below grades only the on-site readiness for earning links.

## Findings

### 1. Backlink profile cannot be measured from this environment (High, process)
Evidence: CC graph lookup failed; no paid index. Fix: the owner should export Google Search Console > Links (top linking sites, top linked pages, top anchor text) and run a one-off Bing Webmaster Tools links export. Add free Moz/Ahrefs Webmaster Tools if wanted. Re-run `/seo backlinks` with those files, or supply a Moz key.

### 2. Name collision dilutes brand signals (High)
Evidence: /pages/press-and-media itself states "Several other UK retailers sell products called 'Eagle' beds... an unlinked mention is very likely to send readers to a different company." Unlinked mentions are therefore a real leak. Fix: run Google Alerts / Search Console queries for "Eagle Bed" + Dewsbury, and email every site that mentions the brand without a link asking for a link to https://www.eaglebed.co.uk/. Keep the exact-name "Eagle Bed Dewsbury" consistent in all citations (NAP).

### 3. Press page is strong, but contact is a Gmail address (Medium)
Evidence: press page (570 words) has boilerplate, quick facts, story angles, linkable resources. Contact is eaglebedofficial@gmail.com. Fix: use a domain address (press@eaglebed.co.uk, Shopify admin > Settings > Domains > email forwarding) to look credible to journalists. Add downloadable workshop images and a named spokesperson (Shopify Files, linked from the page).

### 4. Facebook URL inconsistent between press page/home render and schema (Low)
Evidence: press page and home render link facebook.com/share/1GQsNDz1cV/; theme/snippets/sr-schema.liquid line 30 and theme/sections/footer-group.json use /share/1CRno6bbgH/. Fix: confirm which is live and use one canonical page URL (the profile's real facebook.com/<pagename> URL is better than a /share/ link) in both files. The sameAs list also lacks Google Business Profile, Pinterest, YouTube, Trustpilot, Companies House.

### 5. No evidence of directory/trade-body/supplier citations in the repo or site (Medium)
Evidence: no mention of Made in Britain, Yell, Trustpilot or similar in docs/ or ops/. Footer/home outbound links go only to Instagram, TikTok, Facebook. Unverified whether listings exist. Fix: see plan below.

### 6. Trade page and bed-size data are linkable assets not yet promoted (Medium)
Evidence: /pages/trade (868 words, "Trade Beds for Landlords, Agents & Designers"); UK bed sizes guide and storage-bed guide are named as citable resources on the press page. No outreach is evidenced. Fix: see plan.

## Already works
- Dedicated, well-written /pages/press-and-media with boilerplate, facts, story angles and a request that mentions be linked.
- Social profiles (Instagram, TikTok, Facebook) linked in footer and Organization sameAs.
- /pages/trade, /pages/about-us and /pages/contact exist and are indexable (crawl.json).
- Original, citable content (size guide, ottoman/gas-lift guide, "how it's made") suited to link earning.

## Link-building plan (realistic, small UK handmade bed maker)
Priority order, low effort first:
1. Citations and listings (week 1-2): Google Business Profile (workshop/showroom, if customers can visit), Bing Places, Apple Business Connect, Yell, Thomson Local, Facebook Business, Trustpilot (Judge.me reviews can feed Google Seller Ratings), Companies House link, Dewsbury/Kirklees business directories, Kirklees Council and Locate in Kirklees / Leeds City Region / Yorkshire Chamber of Commerce membership. Keep name, address, phone identical.
2. Trade bodies: Made in Britain (collective mark and directory listing), Made in Yorkshire / Yorkshire Made-type regional initiatives, Furniture Makers' Company, BFM (British Furniture Confederation) or NBF (National Bed Federation, relevant to mattresses and bed makers; check eligibility and fees). Each gives a directory link.
3. Local press (week 2-6): Dewsbury Reporter / Batley and Spen news, Yorkshire Post, Examiner Live (Huddersfield), Yorkshire Live, Business Live. Angles from the press page: "made to order, own-team delivery", a local manufacturing story, apprenticeships/jobs, a workshop open day, a charity bed donation. Send a short release with 2 workshop photos and ask for a link to eaglebed.co.uk, not social profiles.
4. Supplier and fabric-mill links: ask fabric suppliers (the Plush Velvet, Chenille, Naples, Coniston and Teddy Boucle ranges), mattress spring/foam and timber suppliers for a "stockists/customers/case study" mention. Offer a short testimonial in exchange for a linked listing.
5. Interior bloggers and creators (UK bedroom/small-space/Yorkshire home bloggers): gift or discount a bed in exchange for an honest review with link; target "storage bed small bedroom" angles. Disclose per ASA/CMA rules (ads or gifted).
6. Trade page outreach: landlord associations (NRLA local branches, Leeds/Kirklees landlord forums), letting agents, HMO and student-let blogs, interior designers and home stagers, build-to-rent. Offer a trade discount page as a resource; link from "furniture for rental property" guides.
7. Digital PR from the bed-size guide data: build a small original dataset (e.g. UK bedroom sizes vs bed sizes, "how many UK bedrooms fit a king/super king", measuring mistakes from Eagle's own order/return data, ottoman gas-lift opening clearance measured in workshop). Publish as a data page with charts and pitch to home/property/money journalists, Reddit r/CasualUK-style communities cautiously, and use Journalist-request services (Qwoted, Featured, #journorequest on X/Bluesky) for expert quotes from the workshop. The press page already says unmeasured figures are left out; keep that honesty.
8. Competitor link gap: not discoverable here (competitor hosts blocked). Once a tool is available, export referring domains of 3-5 UK bed makers/retailers (e.g. other handmade/upholstered bed makers) and target shared sources: "best ottoman bed" roundups, bed-size and mattress guides, local directories.
9. Reclaim: search brand + "Eagle Bed" for unlinked mentions and for backlinks pointing at 404s (check Search Console Links > Top linked pages against crawl.json).

Avoid: paid link packages, PBNs, mass directory submissions, exact-match anchor pushing.

## Score
Off-page readiness: 45/100 (confidence low; backlink profile itself unmeasured). Good press kit and linkable content exist, but there is no evidence of earned links, citations, trade memberships or outreach, and no index data could be reached.
