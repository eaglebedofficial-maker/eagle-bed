#!/usr/bin/env python3
"""Save an 800px preview of a photo (cropped square to 2000x2000) with a labelled 200px grid,
so arrow coordinates can be read off in the 2000-scale used by the spec files.
Usage: python3 tools/product-cards/grid.py PHOTO_URL_OR_PATH OUT.jpg"""
import sys
from PIL import ImageDraw, ImageFont
sys.path.insert(0, __import__("os").path.dirname(__file__))
from dimension_card import load
im = load(sys.argv[1]); d = ImageDraw.Draw(im); f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 40)
for v in range(0, 2001, 200):
    d.line([(v, 0), (v, 2000)], fill=(255, 0, 0), width=4); d.line([(0, v), (2000, v)], fill=(0, 90, 255), width=4)
    d.text((v + 6, 6), str(v), fill=(255, 0, 0), font=f); d.text((6, v + 6), str(v), fill=(0, 90, 255), font=f)
im.thumbnail((800, 800)); im.save(sys.argv[2])
