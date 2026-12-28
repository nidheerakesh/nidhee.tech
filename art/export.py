"""Turns the renders into the web pictures the site uses.

    python art/export.py <folder of renders> public/cake
"""
import io
import struct
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops

source, target = map(Path, sys.argv[1:3])
WIDTHS = {"cake": 1440, "near": 1100, "close": 1500, "gauge": 416, "sponge-a": 1024, "sponge-b": 1024, "seam": 1600, "base": 2000, "raspberry": 420, "blackberry": 420, "keycap": 420}
QUALITY = {"sponge-a": 62, "sponge-b": 62, "close": 70, "near": 74}

for shot, target_width in WIDTHS.items():
    for side in ("sweet", "dark"):
        file = source / f"{shot}-{side}.png"
        if not file.exists():
            continue
        picture = Image.open(file)
        if shot == "seam":  # Soften the shadow the cream casts: dark and see-through means shadow, not cream.
            r, g, b, a = picture.split()
            shadow = Image.eval(r, lambda v: 140 if v < 40 else 255)
            picture = Image.merge("RGBA", (r, g, b, ImageChops.multiply(a, shadow)))
        if shot == "base":  # Even out the light from left to right, so the strip repeats without a joint.
            pixels = np.asarray(picture.convert("RGB"), float)
            width = pixels.shape[1]
            mirrored = np.concatenate([pixels, pixels[:, ::-1]], 1)  # No jump at the ends.
            broad = np.exp(-((np.fft.fftfreq(width * 2, 1 / (width * 2)) / 4) ** 2))[None, :, None]
            light = np.fft.ifft(np.fft.fft(mirrored, axis=1) * broad, axis=1).real[:, :width]
            picture = Image.fromarray(np.clip(pixels * pixels.mean(1, keepdims=True) / np.maximum(light, 1), 0, 255).astype("uint8"))
        if shot.startswith("sponge"):
            picture = picture.convert("RGB")
            print(shot, side, "average #%02x%02x%02x" % picture.resize((1, 1), Image.BOX).getpixel((0, 0)))
        if picture.width > target_width:
            picture = picture.resize((target_width, round(picture.height * target_width / picture.width)), Image.LANCZOS)
        name = {"base": "foot"}.get(shot, shot)
        name = name if shot.endswith("berry") or shot == "keycap" else f"{name}-{side}"
        if shot == "cake":  # Phones get a lighter copy.
            picture.resize((820, 957), Image.LANCZOS).save(target / f"{name}-small.webp", quality=76, method=6)
        picture.save(target / f"{name}.webp", quality=QUALITY.get(shot, 82), method=6)



for who in ("baker", "programmer"):  # Trimmed to the doll, both on the same size of card so they swap places exactly.
    file = source / f"doll-{who}.png"
    if file.exists():
        Image.open(file).crop((90, 40, 610, 920)).resize((390, 660), Image.LANCZOS).save(target / f"doll-{who}.webp", quality=84, method=6)


for toy in ("bear", "bunny", "octopus", "cat", "star", "strawberry"):  # The same crop for all, so they sit on one line.
    file = source / f"plush-{toy}.png"
    if file.exists():
        picture = Image.open(file).convert("RGBA")
        left, _, right, bottom = picture.getchannel("A").point(lambda v: 255 * (v > 20)).getbbox()
        side, bottom = round(picture.width * 0.79), bottom + round(picture.width * 0.012)
        left = (left + right - side) // 2
        picture.crop((left, bottom - side, left + side, bottom)).resize((520, 520), Image.LANCZOS).save(target / f"plush-{toy}.webp", quality=86, method=6)


def reel(name, folder, small, quality, small_quality, light=None):
    """Packs a moving shot into one file: a count, that many lengths, then the pictures one after another."""
    files = sorted(folder.glob("*.png"))
    if not files:
        return
    for suffix, fit, quality in (("", lambda p: p, quality), ("-small", small, small_quality)):
        def packed(file):
            part = io.BytesIO()
            picture = Image.open(file)
            if light:
                picture = light(picture, files.index(file) / (len(files) - 1))
            fit(picture).save(part, "WEBP", quality=quality, method=5)
            return part.getvalue()

        with ThreadPoolExecutor(4) as pool:
            parts = list(pool.map(packed, files))
        pack = struct.pack(f"<{len(parts) + 1}I", len(parts), *map(len, parts)) + b"".join(parts)
        (target / f"{name}{suffix}.reel").write_bytes(pack)
        print(name + suffix, len(parts), "pictures", len(pack) // 1024, "KB")


def brighten(picture, progress):
    """Deep in the dark cake there is little light left, so the last stretch is lifted until the crumb shows."""
    gain = 1 + 1.3 * min(1, max(0, (progress - 0.8) / 0.16))
    r, g, b, a = picture.convert("RGBA").split()
    return Image.merge("RGBA", (*(c.point(lambda v: min(255, round(v * gain if v < 100 else 100 * gain + (v - 100) * (255 - 100 * gain) / 155))) for c in (r, g, b)), a))


def middle(picture):
    """Phones only see the middle of the wide shot: the same 6 by 7 as the still."""
    width = picture.height * 6 / 7
    left = (picture.width - width) / 2
    return picture.resize((900, 1050), Image.LANCZOS, (left, 0, left + width, picture.height))


reel("turn", source / "turn-sweet", lambda p: p.resize((720, 840), Image.LANCZOS), 62, 50)
for side in ("sweet", "dark"):
    reel(f"slice-{side}", source / f"slice-{side}", middle, 58, 46, brighten if side == "dark" else None)
