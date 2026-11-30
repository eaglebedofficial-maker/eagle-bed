#!/usr/bin/env python3
"""Draw a measurement infographic on a REAL product photo (like competitor size images).

Only true numbers: pass them in the JSON spec. Anything not measured stays a plain label
(e.g. "WIDTH") with no number. Coordinates are on the 2000x2000 photo.

Spec JSON example (tools/product-cards/specs/royal-chesterfield-wingback.json):
{
  "photo": "path/or/url.jpg",
  "title": "Royal Chesterfield Wingback Bed",
  "lines": [ {"from": [1890, 415], "to": [1890, 1235], "label": "54\" headboard (137 cm)"},
             {"from": [270, 1560], "to": [1000, 1700], "label": "WIDTH"} ],
  "table_title": "Fits a standard UK mattress",
  "table": [["Single 3ft", "90 x 190 cm"], ...],
  "note": "Handmade: measurements can vary slightly"
}
"""
import io
import json
import math
import sys
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

S = 2000
GOLD = (196, 160, 98)
CREAM = (250, 246, 238)
INK = (34, 30, 27)
SERIF = "/root/.local/share/fonts/Playfair-SemiBold.ttf"
SANS = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"
SANS_B = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"


def load(src):
    if src.startswith("http"):
        src = io.BytesIO(urllib.request.urlopen(src).read())
    im = Image.open(src).convert("RGB")
    w, h = im.size
    s = min(w, h)
    return im.crop(((w - s) // 2, (h - s) // 2, (w + s) // 2, (h + s) // 2)).resize((S, S), Image.LANCZOS)


def pill(d, cx, cy, text, f):
    tw = d.textlength(text, font=f)
    h = f.size + 30
    d.rounded_rectangle((cx - tw / 2 - 26, cy - h / 2, cx + tw / 2 + 26, cy + h / 2), radius=h // 2, fill=INK)
    d.text((cx, cy), text, font=f, fill=CREAM, anchor="mm")


def arrow(d, a, b):
    d.line([a, b], fill=GOLD, width=7)
    for p, q in ((a, b), (b, a)):
        ang = math.atan2(q[1] - p[1], q[0] - p[0])
        for s in (-1, 1):
            t = ang + s * 0.45
            d.line([p, (p[0] + 34 * math.cos(t), p[1] + 34 * math.sin(t))], fill=GOLD, width=7)
        d.ellipse((p[0] - 12, p[1] - 12, p[0] + 12, p[1] + 12), fill=GOLD)


def place_table(im, spec, tw, th):
    """Put the size table in the quietest corner that no arrow passes through
    (spec "table_pos": "tl"/"tr"/"bl"/"br" forces a corner)."""
    m = 70
    corners = {"tl": (m, m), "tr": (S - m - tw, m), "bl": (m, S - m - th - 90), "br": (S - m - tw, S - m - th - 90)}
    pos = spec.get("table_pos", "auto")
    if pos in corners:
        return corners[pos]
    from PIL import ImageFilter, ImageStat
    edges = im.convert("L").filter(ImageFilter.FIND_EDGES)
    pts = []
    for ln in spec.get("lines", []):
        (x1, y1), (x2, y2) = ln["from"], ln["to"]
        pts += [(x1 + (x2 - x1) * t / 20, y1 + (y2 - y1) * t / 20) for t in range(21)]
    best = None
    for i, (name, (x, y)) in enumerate(corners.items()):
        hits = sum(1 for px, py in pts if x - 40 <= px <= x + tw + 40 and y - 40 <= py <= y + th + 40)
        busy = ImageStat.Stat(edges.crop((x, y, x + tw, y + th))).mean[0]
        score = hits * 1000 + busy + i * 2  # small preference for the order tl, tr, bl, br
        if best is None or score < best[0]:
            best = (score, (x, y))
    return best[1]


def build(spec, out):
    im = load(spec["photo"]).convert("RGBA")
    over = Image.new("RGBA", im.size, (0, 0, 0, 0))
    od = ImageDraw.Draw(over)
    rows = spec.get("table", [])
    tw, rh = 840, 92
    tx, ty = place_table(im, spec, tw, 150 + rh * len(rows)) if rows else (70, 70)
    if rows:
        od.rounded_rectangle((tx, ty, tx + tw, ty + 150 + rh * len(rows)), radius=28, fill=INK + (225,))
    im = Image.alpha_composite(im, over)
    d = ImageDraw.Draw(im)
    if rows:
        d.text((tx + 40, ty + 40), spec.get("table_title", "Sizes"), font=ImageFont.truetype(SERIF, 52), fill=GOLD)
        for i, (k, v) in enumerate(rows):
            y = ty + 140 + i * rh
            d.text((tx + 40, y), k, font=ImageFont.truetype(SANS_B, 44), fill=CREAM)
            d.text((tx + tw - 40, y), v, font=ImageFont.truetype(SANS, 44), fill=CREAM, anchor="ra")
    f = ImageFont.truetype(SANS_B, 46)
    for ln in spec.get("lines", []):
        a, b = tuple(ln["from"]), tuple(ln["to"])
        arrow(d, a, b)
        mx, my = (a[0] + b[0]) / 2 + ln.get("dx", 0), (a[1] + b[1]) / 2 + ln.get("dy", 0)
        pill(d, mx, my, ln["label"], f)
    d.text((S - 60, S - 60), "EAGLE BED", font=ImageFont.truetype(SERIF, 56), fill=GOLD, anchor="rs")
    if spec.get("note"):
        nf = ImageFont.truetype(SANS, 38)
        nw = d.textlength(spec["note"], font=nf)
        d.rounded_rectangle((50, S - 118, 90 + nw, S - 50), radius=34, fill=INK)
        d.text((70, S - 84), spec["note"], font=nf, fill=CREAM, anchor="lm")
    im.convert("RGB").save(out, quality=92)
    print("saved", out)


if __name__ == "__main__":
    build(json.loads(Path(sys.argv[1]).read_text()), sys.argv[2])
