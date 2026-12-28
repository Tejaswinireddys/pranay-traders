#!/usr/bin/env python3
"""Make web-sized copies of the site photos and a tiny blurred preview of each.

Usage: python3 script/photos.py   (needs Pillow)

Reads client/src/assets/<name>.jpg, writes client/src/assets/photos/*.webp and
client/src/lib/photos.ts. Run it again after adding or replacing a photo.
"""
import base64
import io
from pathlib import Path

from PIL import Image, ImageCms, ImageOps

PHOTOS = [
    "hero", "gal_truck", "gal_wood", "prod_bbq", "prod_industrial", "prod_wood",
    "yard_pile", "yard_sack_emptied", "yard_sacks_filled", "yard_sacks_open",
    "yard_sacks_open_wide",
]
WIDTHS = [480, 960, 1600]
ASSETS = Path(__file__).resolve().parent.parent / "client/src/assets"
FIRST_FRAME = ASSETS.parent.parent / "public/media/sack/001.webp"
OUT = ASSETS / "photos"
TS = ASSETS.parent / "lib/photos.ts"


def load(name):
    image = ImageOps.exif_transpose(Image.open(ASSETS / f"{name}.jpg"))
    profile = image.info.get("icc_profile")
    image = image.convert("RGB")
    if profile:  # Convert once to sRGB, so the copies need no colour profile.
        source = ImageCms.ImageCmsProfile(io.BytesIO(profile))
        image = ImageCms.profileToProfile(image, source, ImageCms.createProfile("sRGB"))
        image.info.pop("icc_profile", None)
    return image


def camel(name):
    first, *rest = name.split("_")
    return first + "".join(part.title() for part in rest)


OUT.mkdir(exist_ok=True)
for old in OUT.glob("*.webp"):
    old.unlink()
imports, entries = [], []


def blur_of(image):
    tiny = io.BytesIO()
    size = (20, max(1, round(20 * image.height / image.width)))
    image.resize(size, Image.BOX).save(tiny, "WEBP", quality=45)
    return "data:image/webp;base64," + base64.b64encode(tiny.getvalue()).decode()


for name in PHOTOS:
    image = load(name)
    sizes = []
    for width in [w for w in WIDTHS if w < image.width * 0.85] + [min(image.width, WIDTHS[-1])]:
        if width in sizes:
            continue
        copy = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
        copy.save(OUT / f"{name}-{width}.webp", quality=72 if width < 1000 else 64, method=6)
        sizes.append(width)
        imports.append(f'import {camel(name)}{width} from "@/assets/photos/{name}-{width}.webp";')
    blur = blur_of(image)
    files = ", ".join(f"[{width}, {camel(name)}{width}]" for width in sizes)
    entries.append(
        f"  {camel(name)}: {{\n    width: {image.width},\n    height: {image.height},\n"
        f"    files: [{files}],\n    blur:\n      \"{blur}\",\n  }},"
    )

TS.write_text(
    "// Written by script/photos.py. Do not edit by hand.\n"
    + "\n".join(imports)
    + """

export interface PhotoData {
  width: number;
  height: number;
  /** Smallest first: [width in pixels, address]. */
  files: [number, string][];
  /** A 20-pixel copy, shown until the photo arrives. */
  blur: string;
}

export const PHOTOS = {
"""
    + "\n".join(entries)
    + "\n} satisfies Record<string, PhotoData>;\n\n"
    + "/** Preview of the first frame of the scroll-to-pour clip. */\n"
    + f'export const SACK_BLUR =\n  "{blur_of(Image.open(FIRST_FRAME).convert("RGB"))}";\n'
)
