#!/usr/bin/env python3
"""Overlay TikTok / Reels / Shorts UI safe zones on a 1080x1920 still to check placement.

Usage: python3 tools/safezone.py still.png [out.png]
Red  = blocked by UI on TikTok (top 108, bottom 320, right rail 120)
Blue = conservative Reels zone (top 220, bottom 420)
Green box = universal safe area 900x1400 centered.
"""
import sys
from PIL import Image, ImageDraw

src = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else src.replace(".png", "-safezone.png")
im = Image.open(src).convert("RGBA").resize((1080, 1920))
ov = Image.new("RGBA", im.size, (0, 0, 0, 0))
d = ImageDraw.Draw(ov)
d.rectangle([0, 0, 1080, 108], fill=(255, 0, 0, 70))
d.rectangle([0, 1920 - 320, 1080, 1920], fill=(255, 0, 0, 70))
d.rectangle([1080 - 120, 700, 1080, 1600], fill=(255, 0, 0, 70))
d.line([0, 220, 1080, 220], fill=(60, 120, 255, 200), width=4)
d.line([0, 1500, 1080, 1500], fill=(60, 120, 255, 200), width=4)
d.rectangle([90, 260, 990, 1660], outline=(0, 255, 0, 220), width=5)
Image.alpha_composite(im, ov).convert("RGB").save(out)
print(out)
