#!/usr/bin/env python3
"""Generate simple, distinctive icons for each extension (rounded square + Arabic letter)."""
from PIL import Image, ImageDraw, ImageFont
import os, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FONT = '/usr/share/fonts/truetype/noto/NotoSansArabic-Bold.ttf'

EXTS = {
    'dirassa':  ('د', (13, 148, 136)),   # teal
    'mulakhas': ('م', (220, 38, 38)),    # red (video)
    'qari':     ('ق', (37, 99, 235)),    # blue
    'sakina':   ('س', (124, 58, 237)),   # purple
    'sahih':    ('ص', (22, 163, 74)),    # green
}

def rounded(draw, box, radius, fill):
    draw.rounded_rectangle(box, radius=radius, fill=fill)

for name, (letter, color) in EXTS.items():
    for size in (16, 48, 128):
        img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        rounded(d, [0, 0, size - 1, size - 1], int(size * 0.22), color + (255,))
        font = ImageFont.truetype(FONT, int(size * 0.62))
        bbox = d.textbbox((0, 0), letter, font=font)
        w, h = bbox[2] - bbox[0], bbox[3] - bbox[1]
        d.text(((size - w) / 2 - bbox[0], (size - h) / 2 - bbox[1] - size * 0.02),
               letter, font=font, fill=(255, 255, 255, 255))
        out = os.path.join(ROOT, 'extensions', name, 'icons', f'icon{size}.png')
        os.makedirs(os.path.dirname(out), exist_ok=True)
        img.save(out)
    print(f'{name}: icons done')
