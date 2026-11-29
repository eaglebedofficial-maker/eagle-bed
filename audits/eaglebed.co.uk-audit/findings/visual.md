# Visual / mobile / above-the-fold audit - eaglebed.co.uk

Method: Chromium, 375x812 (iPhone UA, touch) and 1366x768, five pages (home, /collections/ottoman-beds, /products/multi-mini-line-luxury-upholstered-bed, /pages/bespoke-beds-uk, /blogs/news/velvet-bed-frames-uk-style-guide). Screenshots: /home/user/eagle-bed/audits/eaglebed.co.uk-audit/screenshots/<page>/www_eaglebed_co_uk_{mobile,laptop}.png (+ mobile_full.png for home and product). DOM measurements are from a 375px viewport. Note: the page was rendered without the Chromium sandbox (running as root); the first capture attempts timed out at 30s (slow load) and succeeded with a 100s timeout. The product chosen is not a confirmed bestseller (no sales data available).

## Findings

### 1. Mobile home hero: primary CTA is below the fold (High)
At 375x812 the first screen is announcement bar (104px) + header + a ~760px-tall hero photo. The CTA "Shop wingback beds" sits at y=866 and "Browse all beds" at y=930, so neither is visible without scrolling. The first viewport has no CTA, no price, no review proof. The hero text block at ~y=1170 (2x screenshot) only starts after the photo.
Fix: on mobile cap the hero image to ~38-45vh (or place the text/CTA above the image, or overlay it), so headline + gold CTA land at y<700. Theme: the home hero section (sr-* hero section / its mobile CSS), and the rotating wingback/chesterfield/ottoman slide set.

### 2. Home H1 is a 14px eyebrow, not the value proposition (Medium)
The only H1 is "Handmade Upholstered Beds, Made in Dewsbury" rendered at 14px in gold; the big display line ("Deep-buttoned, the traditional way" / "Tall wings, deep channels, made by hand") is a slide heading, and it rotates. The keyword H1 is visually the weakest text on the screen, and the main promise changes per slide.
Fix: make the H1 the large line, or add a fixed, static one-line proposition ("Handmade upholstered beds. Free delivery across GB.") that does not rotate.

### 3. Mobile product page: price and Add to basket are below the fold (High)
Measured on the product page at 375x812: image gallery (~680px with a "Photos / 3D colour preview" toggle and thumbnail row) pushes the H1 to y=766, price (£269.09) to y=882 and the in-page "Add to basket" to y=2915 (after the size and fabric swatch selectors). First screen shows breadcrumb, toggle, image and a chat bubble only. A sticky bar (DIV.eb3d-sticky, y=828, 70px) shows title + price + "Add to basket" at the bottom, which is good, but on first paint the viewport shows no price.
Fix: shrink the gallery on mobile (aspect ratio ~4:3 or max 55vh), move the price and Klarna line directly under the H1 above the fold, collapse the breadcrumb to a single line, and put the Judge.me star rating next to the H1 (Judge.me text was detected on the page but there is no visible star summary in the first screen). Because the ATC button is ~2,100px below the price, the sticky bar must also scroll the user to the variant pickers instead of failing when required options (Fabric Type *) are unselected; check its behaviour on missing selection (theme.liquid / product section eb3d-sticky).

### 4. Chat widget overlaps content on every page (Medium)
SHOPIFY-CHAT (Shopify Inbox) is a fixed button at bottom right (~150x50px) and covers body copy on home (hero paragraph), product title, and collection chips; on mobile it also sits beside the sticky ATC bar region on the product page, competing with the ATC button.
Fix: Inbox settings, hide on product pages or move the offset above the sticky bar, or reduce to an icon-only bubble.

### 5. Trust signals are thin on mobile above the fold (High for conversion)
- Free delivery + 14-day free returns: visible in the announcement bar on every page (good). On desktop the bar switches to "Handmade in West Yorkshire . Call 07417 439197" (rotating), so free delivery is not constant.
- Reviews: no star rating or review count in the first viewport on home, collection or product pages. Text containing review/Judge.me is only on the product page, lower down. Collection and blog pages have no review text at all.
- Klarna/Clearpay: present as text on the product page ("Spread the cost with Klarna or Clearpay at checkout") but plain text with no logo, and absent from the collection and blog pages. Home mentions it somewhere below.
- Handmade/Dewsbury: strong (eyebrow on the home page, chip on collection).
- Prices: collection cards show prices at y~1294 (after ~1,290px of hero + intro + chips), so the first two screens of /collections/ottoman-beds show no products or prices. The H1 "Ottoman Beds" is at y=440 below a 430px decorative image, and the intro paragraph is truncated ("with 14-day...") with a Black Friday line.
Fix: add Judge.me preview badge + "Rated x/5 from N reviews" under the header or in the announcement bar; add a Klarna/Clearpay logo lockup and "from £x/month" to product-card and PDP price rows; keep a fixed trust strip (Free GB delivery - Handmade in Dewsbury - 14-day returns - Klarna) beneath the CTA on mobile.

### 6. Collection page: product grid pushed ~1,300px down (Medium)
Hero image (≈430px) + H1 + 6-line intro + 3 chips before filters/products. Mobile shoppers landing from Shopping/search expect products first.
Fix: on mobile hide the decorative hero image, shorten the intro to 2 lines (move long copy below the grid), show the first product row by y<700.

### 7. Tap targets and font sizes (Medium)
- No horizontal scroll on any page (scrollWidth=375). Good.
- Base font is 15px (a bit under the 16px guideline); 61 of 167 text elements on the home page and 86 of 209 on the collection page are under 14px (chip labels, card meta, tab labels).
- Small tap targets (<44px) in the first three screens: home 5 (hero tabs Wingback/Chesterfield/Ottoman 96x31, "All upholstered beds" 160x30, logo 105x28); collection 34, including carousel "Photo 1-4" dots at 28x27 and breadcrumb "Home" 38x18; PDP 7 (breadcrumb links 18px tall, Photos/3D toggle 40px, "See it in your colour" 40px); blog and bespoke in-body links ~19px high (inline text links, spaced tightly in lists).
Fix: min-height 44px on tabs, dots, breadcrumb links and list links; raise body to 16px; set chips and meta to at least 13-14px.

### 8. Sticky elements (Low-Medium)
Sticky announcement bar (52px, 65px tall) plus header consumes ~230px of the 812px viewport on mobile (28%). Collection page adds a sticky toolbar (eb3d-toolbar, 69px at y=877) and the PDP a 70px sticky ATC bar; together with the chat bubble they take a large part of small screens. No popups, newsletter modals or interstitials were detected on any page (good).
Fix: let the announcement bar scroll away on mobile; keep only header + ATC sticky.

### 9. Page load speed on first visit (Medium)
Initial automated captures with a 30s limit timed out on the home page and others; they only succeeded with a 100s timeout (via proxy, so partly environment). Home mobile full page is 12,820px tall and PDP 9,237px; large scroll-reveal sections render blank until scrolled (seen blank bands in the full-page capture), which may leave empty gaps for fast scrollers and for crawlers. Confirm with Lighthouse/CrUX in Search Console (PageSpeed API is blocked from here).

### 10. Bespoke and blog pages (Low)
Bespoke page: H1 "Handmade Upholstered Beds Delivered Across Great Britain" is at y=138 (good, above fold) but no CTA button appears in the first screens (only the "Ottoman Bed Buying Guide" link at y=3456); add a "Get a bespoke quote / Request fabric swatches" button above the fold plus phone/WhatsApp. Blog: H1 at y=167, readable, but there are no product CTA blocks until y~1984 and no price/review signal; add an inline product card near the top.

## What already works
- No horizontal scrolling, no popups/interstitials, H1 present on every page.
- Free delivery and 14-day returns visible in the announcement bar on mobile.
- Clean, premium look; the layout holds at both 375px and 1366px. Desktop hero is fine (H1 visible, "Shop Chesterfield beds" CTA at y=738 just inside 768px).
- PDP has a sticky ATC bar with price, Klarna/Clearpay text, 3D colour preview and a swatch picker.
- Collection page chips (37 designs, Handmade in Dewsbury, Free delivery across GB) state the proposition.

## Mobile funnel (2,679 sessions -> 65 carts -> 12 checkouts -> 2 orders)
Cart rate is 2.4% (low but not catastrophic) and the cart -> order rate is 3%; the largest drop is cart/checkout -> order (65 -> 12 -> 2). Likely causes from the visuals: (a) price, reviews and CTA not visible on first screen, (b) long configuration (size + fabric + options) before the Add to basket, (c) no payment/delivery reassurance next to ATC and cart, (d) bot/junk traffic inflating sessions (per the growth plan). Conversion-relevant fixes, in order:
1. PDP mobile first screen: H1 + stars + price + Klarna "from £x/mo" + sticky ATC visible without scrolling (finding 3).
2. Show the delivery promise ("Free delivery GB, 3-5 working days, handmade in Dewsbury, 14-day returns") and the phone number directly under ATC and in the cart drawer.
3. Add Apple Pay/Google Pay/Shop Pay express buttons in the cart, guest checkout, and show a delivery date estimate before checkout.
4. Home hero CTA above the fold; collection grid within the first screen (findings 1, 6).
5. Filter bot traffic in GA4/Shopify (junk referrers named in the growth plan) before judging the rate; add Clarity/Hotjar mobile session recordings to see where 65 carts drop.

Score: 62/100 - sound, clean mobile layout without popups or overflow, but CTA, price, reviews and product grid sit below the first mobile screen and tap targets and fonts are small.
