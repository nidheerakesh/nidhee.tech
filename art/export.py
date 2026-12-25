"""Turns the renders into the web pictures the site uses.

    python art/export.py <folder of renders> public/cake
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops

source, target = map(Path, sys.argv[1:3])
WIDTHS = {"cake": 1200, "near": 1100, "close": 1500, "gauge": 416, "sponge-a": 1024, "sponge-b": 1024, "seam": 1600, "base": 2000, "raspberry": 420, "blackberry": 420}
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
        name = name if shot.endswith("berry") else f"{name}-{side}"
        if shot == "cake":  # Phones get a lighter copy.
            picture.resize((560, 653), Image.LANCZOS).save(target / f"{name}-small.webp", quality=76, method=6)
        picture.save(target / f"{name}.webp", quality=QUALITY.get(shot, 82), method=6)

# The turning cake: every frame on one sheet, seven to a row.
frames = sorted((source / "turn-sweet").glob("*.png"))
if frames:
    pictures = [Image.open(f) for f in frames]
    w, h = pictures[0].size
    sheet = Image.new("RGBA", (w * 7, h * -(-len(frames) // 7)))
    for i, picture in enumerate(pictures):
        sheet.paste(picture, (i % 7 * w, i // 7 * h))
    sheet.save(target / "turn.webp", quality=64, method=6)
