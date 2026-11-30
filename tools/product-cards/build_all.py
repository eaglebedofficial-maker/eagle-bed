#!/usr/bin/env python3
"""Build the Eagle Bed branded gallery set (features, promise, sizes) for every product spec.

Specs live in tools/product-cards/specs/<handle>.json:
{
  "handle": "...", "name": "Royal Chesterfield Wingback Bed", "tagline": "...",
  "type": "Bed Frame", "photo": "<cdn url>", "features": ["...", "...", "...", "..."],
  "sizes": ["Single 3FT", ...],              # the product's own Size option values
  "lines": [{"from": [x, y], "to": [x, y], "label": "WIDTH", "dx": 0, "dy": 0}, ...]
}
Only true facts: feature text comes from the product's own listing; dimension labels carry
numbers only when the listing states them (e.g. a 54" headboard). Mattress sizes are the
standard UK sizes the frames are built to take.

Usage: python3 tools/product-cards/build_all.py OUT_DIR [handle ...]
"""
import io
import json
import sys
import urllib.request
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
import dimension_card  # noqa: E402
import make_cards  # noqa: E402

UK = [
    (("small single", "2ft6", "2.6ft", "2'6", "2 ft 6", "2.6 ft"), "75 x 190 cm"),
    (("super king", "6ft", "6 ft"), "180 x 200 cm"),
    (("king", "5ft", "5 ft"), "150 x 200 cm"),
    (("small double", "4ft ", "4 ft "), "120 x 190 cm"),
    (("double", "4ft6", "4 ft 6"), "135 x 190 cm"),
    (("single", "3ft", "3 ft"), "90 x 190 cm"),
]


def mattress(size):
    s = size.lower() + " "
    for keys, dim in UK:
        if any(k in s for k in keys):
            return dim
    return None


def pretty(size):
    s = size.replace("FT", "ft").replace("(", "").replace(")", "").replace("Standard ", "")
    words = []
    for w in s.split():
        if w.isupper() and len(w) > 1 and not any(ch.isdigit() for ch in w):
            w = w.capitalize()
        words.append(w.replace("Super-king", "Super King").replace("Super-King", "Super King"))
    return " ".join(words)


def table_for(spec):
    rows, seen = [], set()
    for sz in spec.get("sizes", []):
        dim = mattress(sz)
        if dim and dim not in seen:
            seen.add(dim)
            rows.append([pretty(sz), dim])
    return rows


def fetch(url, dest):
    if not dest.exists():
        dest.write_bytes(urllib.request.urlopen(url, timeout=60).read())
    return dest


def build(spec, out_root, cache):
    out = out_root / spec["handle"]
    out.mkdir(parents=True, exist_ok=True)
    photo = fetch(spec["photo"], cache / (spec["handle"] + Path(spec["photo"].split("?")[0]).suffix))
    kind = "mattress" if spec.get("type") == "Mattress" else ("other" if spec.get("type") == "Storage Box" else "bed")
    make_cards.feature_card(str(photo), spec["name"], spec.get("tagline", ""), spec["features"][:4],
                            out / "02-features.jpg", kind=kind)
    make_cards.promise_card(str(photo), spec["name"], out / "03-promise.jpg", kind=kind)
    if spec.get("type") not in ("Mattress", "Storage Box") and spec.get("lines"):
        rows = table_for(spec)
        title = "Fits a standard UK mattress" if spec.get("type") != "Headboard" else "For a standard UK bed"
        dimension_card.build({"photo": str(photo), "lines": spec["lines"], "table": rows,
                              "table_title": title, "table_pos": spec.get("table_pos", "auto"),
                              "note": "Handmade to order: measurements can vary slightly"},
                             out / "01-sizes.jpg")


def main():
    out_root = Path(sys.argv[1])
    only = set(sys.argv[2:])
    cache = out_root / "_photos"
    cache.mkdir(parents=True, exist_ok=True)
    done = 0
    for f in sorted((HERE / "specs").glob("*.json")):
        spec = json.loads(f.read_text())
        if "handle" not in spec or (only and spec["handle"] not in only):
            continue
        try:
            build(spec, out_root, cache)
            done += 1
        except Exception as e:  # keep going; report at the end
            print("FAILED", spec.get("handle"), e)
    print("built", done)


if __name__ == "__main__":
    main()
