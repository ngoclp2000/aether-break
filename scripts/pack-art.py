"""Prepare a clean pixel-art atlas from a grid of source sprites.

Requires Pillow. Source sheets use a flat magenta key and generous gutters.
Use --transparent for prepared RGBA atlases with registered frame cells.
Optional boxes in the manifest replace the equal-grid crop for individual cells.
"""
import argparse
import json
from pathlib import Path

from PIL import Image

RESAMPLE = Image.Resampling


def trim_key(image):
    image = image.convert("RGBA")
    pixels = []
    data = image.get_flattened_data() if hasattr(image, "get_flattened_data") else image.getdata()
    for red, green, blue, alpha in data:
        keyed = red > 115 and blue > 105 and green < min(red, blue) * .67 and abs(red - blue) < 95
        pixels.append((0, 0, 0, 0) if keyed else (red, green, blue, alpha))
    image.putdata(pixels)
    bbox = image.getbbox()
    if not bbox:
        raise ValueError("Cell has no visible artwork")
    return image.crop(bbox)


def sprite_frame(image, width, height, pad, floor, scale=None, transparent=False):
    image = image.copy()
    resample = RESAMPLE.NEAREST if transparent else RESAMPLE.LANCZOS
    if scale is None:
        image.thumbnail((width - pad * 2, height - pad * 2), resample)
    else:
        image = image.resize((round(image.width * scale), round(image.height * scale)), resample)
    alpha = image.getchannel("A").point(lambda value: 255 if value >= 145 else 0)
    # Keep a prepared pixel palette and the frame margins from its source atlas.
    rgb = image if transparent else image.convert("RGB").quantize(colors=58).convert("RGBA")
    rgb.putalpha(alpha)
    frame = Image.new("RGBA", (width, height))
    left = (width - rgb.width) // 2
    top = height - pad - rgb.height if floor else (height - rgb.height) // 2
    frame.alpha_composite(rgb, (left, top))
    return frame


def pack(layout, source, destination, transparent=False):
    image = Image.open(source)
    columns, rows = layout["grid"]
    crops = {}
    for index, key in enumerate(layout["keys"]):
        x, y = index % columns, index // columns
        default_box = (
            round(image.width * x / columns), round(image.height * y / rows),
            round(image.width * (x + 1) / columns), round(image.height * (y + 1) / rows),
        )
        box = layout.get("boxes", {}).get(key, default_box)
        crop = image.crop(box)
        crops[key] = crop.convert("RGBA") if transparent else trim_key(crop)
    width, height = layout["frame"]
    padding = layout["padding"]
    scale = None
    if layout.get("common_scale"):
        scale = min(1, (width - padding * 2) / max(crop.width for crop in crops.values()),
                    (height - padding * 2) / max(crop.height for crop in crops.values()))
    atlas_columns = min(6, len(crops))
    atlas = Image.new("RGBA", (atlas_columns * width, ((len(crops) + atlas_columns - 1) // atlas_columns) * height))
    frames = {}
    for index, (key, crop) in enumerate(crops.items()):
        x = index % atlas_columns * width
        y = index // atlas_columns * height
        atlas.alpha_composite(sprite_frame(crop, width, height, padding, True, scale, transparent), (x, y))
        frames[key] = [x, y, width, height]
    atlas.save(destination, lossless=True, method=6)
    destination.with_suffix(".json").write_text(json.dumps(frames, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sheet", type=Path)
    parser.add_argument("layout", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--group", choices=("heroes", "foes", "props", "extras", "residents", "utility", "district"))
    parser.add_argument("--transparent", action="store_true", help="Preserve frame margins and colors from an existing RGBA atlas")
    args = parser.parse_args()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    layout = json.loads(args.layout.read_text())
    pack(layout[args.group] if args.group else layout, args.sheet, args.output, args.transparent)
