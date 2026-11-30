#!/usr/bin/env python3
"""Eagle Bed branded product-gallery cards.

Builds extra gallery images for a product page from a REAL product photo,
with exact text drawn in code (AI image models misspell text):

  feature  - photo + product name + 4 feature badges (like a "Plush Velvet Bed" card)
  promise  - photo + the five Eagle Bed promises (true facts from ops/BRIEF.md)
  sizes    - photo + size table; only built when real dimensions are given

Usage:
  python3 tools/product-cards/make_cards.py --photo main.png --name "Royal Chesterfield Bed" \
      --tagline "Button-tufted Chesterfield" --feature "Deep diamond button tufting" \
      --feature "Matching scroll footboard" --feature "Optional ottoman gas-lift storage" \
      --feature "Plush Velvet, Naples, Chenille, Linen or Crushed Velvet" --out outdir
  add --sizes sizes.json  ({"Single": "W x L cm", ...} measured by the workshop) for the size card.
"""
import argparse
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

S = 2000
GOLD = (196, 160, 98)
CREAM = (250, 246, 238)
INK = (34, 30, 27)
FONT_SERIF = "/root/.local/share/fonts/Playfair-SemiBold.ttf"
FONT_ITALIC = "/root/.local/share/fonts/Playfair-MediumItalic.ttf"
FONT_SANS = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"
FONT_SANS_B = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"

PROMISE_SETS = {}
PROMISES = [
    ("Handmade to order", "in our own workshop in Dewsbury, West Yorkshire"),
    ("Free delivery", "across England, Scotland and Wales by our own team"),
    ("14-day free returns", "unused and in its original packaging"),
    ("5-year frame warranty", "on every bed we make"),
    ("Free fabric swatches", "see and feel the colour at home first"),
]
PROMISE_SETS["bed"] = PROMISES
# Mattresses and accessories: only facts that hold for them (no frame warranty, swatches or workshop claim).
PROMISE_SETS["mattress"] = [
    ("Free delivery", "across England, Scotland and Wales by our own team"),
    ("14-day free returns", "unused and in its original packaging"),
    ("5-year guarantee", "on our mattresses"),
    ("Pay your way", "card, PayPal or Klarna"),
    ("Real people to talk to", "a family-run business, happy to help"),
]
PROMISE_SETS["other"] = [
    ("Free delivery", "across England, Scotland and Wales by our own team"),
    ("14-day free returns", "unused and in its original packaging"),
    ("Pay your way", "card, PayPal or Klarna"),
    ("Real people to talk to", "a family-run business, happy to help"),
]
FOOTER = {"bed": "Handmade to order in our Dewsbury workshop  ·  Free GB delivery",
          "mattress": "Free delivery across Great Britain  ·  14-day free returns",
          "other": "Free delivery across Great Britain  ·  14-day free returns"}


def font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf", size)


def base(photo):
    im = Image.open(photo).convert("RGB")
    w, h = im.size
    side = min(w, h)
    im = im.crop(((w - side) // 2, (h - side) // 2, (w + side) // 2, (h + side) // 2))
    return im.resize((S, S), Image.LANCZOS)


def band(im, box, alpha=215, color=INK):
    over = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(over).rectangle(box, fill=color + (alpha,))
    return Image.alpha_composite(im.convert("RGBA"), over)


def gradient_top(im, height=620, alpha=235):
    over = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(over)
    for y in range(height):
        a = int(alpha * (1 - y / height) ** 1.4)
        d.line([(0, y), (S, y)], fill=INK + (a,))
    return Image.alpha_composite(im.convert("RGBA"), over)


def wordmark(d, x, y, size=54, anchor="la"):
    d.text((x, y), "EAGLE BED", font=font(FONT_SERIF, size), fill=GOLD, anchor=anchor)


def tick_badge(d, cx, cy, r=46):
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=GOLD)
    d.line([(cx - r * 0.45, cy + r * 0.02), (cx - r * 0.1, cy + r * 0.38), (cx + r * 0.5, cy - r * 0.35)],
           fill=CREAM, width=int(r * 0.22), joint="curve")


def wrap(d, text, f, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) <= maxw:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def feature_card(photo, name, tagline, features, out, kind="bed"):
    im = gradient_top(base(photo), height=700, alpha=250)
    # features in a 2 x 2 grid on a bottom band, so the bed stays fully visible
    top = S - 560
    im = band(im, (0, top, S, S), alpha=228)
    d = ImageDraw.Draw(im)
    wordmark(d, 100, 80)
    size = 112
    while size > 60 and d.textlength(name, font=font(FONT_SERIF, size)) > S - 200:
        size -= 4
    d.text((100, 150), name, font=font(FONT_SERIF, size), fill=CREAM)
    if tagline:
        d.text((104, 300), tagline, font=font(FONT_ITALIC, 64), fill=(236, 214, 170))
    d.line([(100, top + 1), (S - 100, top + 1)], fill=GOLD, width=4)
    f = font(FONT_SANS_B, 44)
    for i, t in enumerate(features):
        col, row = i % 2, i // 2
        x = 110 + col * 920
        cy = top + 110 + row * 190
        tick_badge(d, x + 44, cy + 8, r=42)
        for j, line in enumerate(wrap(d, t, f, 720)[:2]):
            d.text((x + 115, cy - 22 + j * 54), line, font=f, fill=CREAM)
    d.text((S // 2, S - 85), FOOTER[kind],
           font=font(FONT_SANS, 46), fill=GOLD, anchor="mm")
    im.convert("RGB").save(out, quality=92)


def promise_card(photo, name, out, kind="bed"):
    im = base(photo).filter(ImageFilter.GaussianBlur(3))
    im = band(im, (0, 0, S, S), alpha=200)
    d = ImageDraw.Draw(im)
    wordmark(d, S // 2, 170, size=70, anchor="mm")
    d.text((S // 2, 290), "The Eagle Bed promise", font=font(FONT_SERIF, 104), fill=CREAM, anchor="mm")
    nsz = 60
    while nsz > 36 and d.textlength(name, font=font(FONT_ITALIC, nsz)) > S - 240:
        nsz -= 3
    d.text((S // 2, 400), name, font=font(FONT_ITALIC, nsz), fill=GOLD, anchor="mm")
    items = PROMISE_SETS[kind]
    y = 560 + (5 - len(items)) * 120
    for title, sub in items:
        tick_badge(d, 300, y + 30, r=50)
        d.text((400, y - 10), title, font=font(FONT_SANS_B, 62), fill=CREAM)
        d.text((400, y + 66), sub, font=font(FONT_SANS, 44), fill=(225, 218, 205))
        y += 245
    d.text((S // 2, S - 110), "Questions? WhatsApp or call 07417 439197  ·  eaglebed.co.uk",
           font=font(FONT_SANS, 48), fill=GOLD, anchor="mm")
    im.convert("RGB").save(out, quality=92)


def sizes_card(photo, name, sizes, out):
    im = gradient_top(base(photo), height=700)
    d = ImageDraw.Draw(im)
    wordmark(d, 100, 90)
    d.text((100, 170), name + " sizes", font=font(FONT_SERIF, 100), fill=CREAM)
    rows = list(sizes.items())
    x0, y0, w, rh = 1050, 380, 860, 110
    im = band(im, (x0 - 30, y0 - 30, x0 + w + 30, y0 + rh * len(rows) + 90), alpha=215)
    d = ImageDraw.Draw(im)
    for i, (k, v) in enumerate(rows):
        y = y0 + i * rh
        d.text((x0 + 10, y + 20), k, font=font(FONT_SANS_B, 50), fill=CREAM)
        d.text((x0 + w - 10, y + 20), v, font=font(FONT_SANS, 50), fill=GOLD, anchor="ra")
        if i:
            d.line([(x0, y), (x0 + w, y)], fill=(90, 82, 74), width=2)
    d.text((x0 + w // 2, y0 + rh * len(rows) + 35), "Handmade: sizes can vary slightly",
           font=font(FONT_ITALIC, 40), fill=(225, 218, 205), anchor="mm")
    im.convert("RGB").save(out, quality=92)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--photo", required=True)
    ap.add_argument("--name", required=True)
    ap.add_argument("--tagline", default="")
    ap.add_argument("--feature", action="append", default=[])
    ap.add_argument("--sizes")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    slug = a.name.lower().replace(" ", "-")
    feature_card(a.photo, a.name, a.tagline, a.feature[:4], out / f"{slug}-features.jpg")
    promise_card(a.photo, a.name, out / f"{slug}-promise.jpg")
    if a.sizes:
        sizes_card(a.photo, a.name, json.loads(Path(a.sizes).read_text()), out / f"{slug}-sizes.jpg")
    print("written to", out)


if __name__ == "__main__":
    main()
