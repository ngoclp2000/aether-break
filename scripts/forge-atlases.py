"""Prepare and pack Aether Break sprites through Agent Sprite Forge."""
import argparse
import json
from pathlib import Path
from hashlib import sha256
import subprocess
import sys
import tempfile

from PIL import Image

PROJECT = Path(__file__).resolve().parent.parent
ART = PROJECT / "public/art"
RECIPES = PROJECT / "art-source/forge-sheets.json"
GROUPS = (
    "heroes", "foes", "residents", "extras", "props", "utility", "district",
    "equipment", "neighborhoods", "resident-poses", "hero-actions", "forge-combat", "skill-fx",
    "walk-kael", "walk-vex", "walk-lyra", "walk-nera", "walk-iona", "walk-soren",
)


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path, value):
    path.write_text(json.dumps(value, separators=(",", ":")) + "\n", encoding="utf-8")


def extract_frames(group, folder):
    folder.mkdir()
    atlas = Image.open(ART / f"{group}.webp").convert("RGBA")
    frames = read_json(ART / f"{group}.json")
    for key, (x, y, w, h) in frames.items():
        atlas.crop((x, y, x + w, y + h)).save(folder / f"{key}.png")
    return {key: folder / f"{key}.png" for key in frames}


def pack(forge, frames, output):
    script = forge / "assemble_frames.py"
    subprocess.run([sys.executable, str(script), "--input", *map(str, frames.values()),
                    "--output-dir", str(output)], check=True)
    report = read_json(output / "animation.json")
    if not report["validation"]["atlas_rgba_exact"]:
        raise ValueError("Forge did not verify atlas pixel fidelity.")
    width, height = report["frame_size"]
    columns = report["atlas"]["cols"]
    rects = {key: [i % columns * width, i // columns * height, width, height]
             for i, key in enumerate(frames)}
    atlas = Image.open(output / report["atlas"]["file"]).convert("RGBA")
    return atlas, rects


def save_atlas(atlas, rects, name, scratch):
    encoded = scratch / "verify.webp"
    atlas.save(encoded, lossless=True, exact=True, method=6)
    if Image.open(encoded).convert("RGBA").tobytes() != atlas.tobytes():
        raise ValueError(f"WebP round trip changed {name} pixels.")
    (ART / f"{name}.webp").write_bytes(encoded.read_bytes())
    write_json(ART / f"{name}.json", rects)


def sheet(forge, name, source, output):
    rows, cols, size, align, keys = read_json(RECIPES)[name]
    subprocess.run([sys.executable, str(forge / "generate2dsprite.py"), "process", "--input", str(source),
                    "--target", "asset", "--mode", "sheet", "--rows", str(rows), "--cols", str(cols),
                    "--cell-size", str(size), "--grid-rounding", "nearest", "--fit-scale", ".91",
                    "--key-quality", "soft", "--despill-radius", "1", "--align", align, "--strict-qc",
                    "--output-dir", str(output)], check=True)
    for i, key in enumerate(keys, 1):
        frame = output / f"sheet-{i}.png"
        with Image.open(frame) as image:
            rgba = image.convert("RGBA")
            alpha = rgba.getchannel("A").point(lambda value: 255 if value >= 142 else 0)
            rgba.putalpha(alpha)
            clean = Image.new("RGBA", rgba.size)
            clean.alpha_composite(rgba)
            if not alpha.getbbox() or alpha.getextrema()[0] != 0:
                raise ValueError(f"{key} needs both visible art and transparent margins.")
            clean.save(output / f"{key}.png")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("forge", type=Path, help="Agent Sprite Forge checkout")
    commands = parser.add_subparsers(dest="verb", required=True)
    prepare = commands.add_parser("sheet", help="Key and register a named source sheet")
    prepare.add_argument("recipe", choices=read_json(RECIPES))
    prepare.add_argument("input", type=Path)
    prepare.add_argument("output", type=Path)
    atlas = commands.add_parser("pack", help="Pack named RGBA frames from folders")
    atlas.add_argument("name", choices=GROUPS)
    atlas.add_argument("folders", type=Path, nargs="+")
    all_groups = commands.add_parser("repack", help="Rebuild the entire runtime sprite library")
    all_groups.add_argument("--group", nargs="+", choices=GROUPS)
    args = parser.parse_args()
    forge = args.forge.resolve() / "skills/generate2dsprite/scripts"
    if args.verb == "sheet":
        sheet(forge, args.recipe, args.input, args.output)
        return
    with tempfile.TemporaryDirectory(prefix="aether-sprites-") as folder:
        tmp = Path(folder)
        if args.verb == "pack":
            frames = {path.stem: path for folder in args.folders for path in sorted(folder.glob("*.png"))
                      if not path.name.startswith(("raw", "sheet"))}
            image, rects = pack(forge, frames, tmp / "packed")
            save_atlas(image, rects, args.name, tmp)
            return
        provenance = {}
        for group in args.group or GROUPS:
            frames = extract_frames(group, tmp / group)
            image, rects = pack(forge, frames, tmp / f"{group}-packed")
            save_atlas(image, rects, group, tmp)
            provenance[group] = {"frames": len(rects), "sha256": sha256((ART / f"{group}.webp").read_bytes()).hexdigest()}
        if not args.group:
            revision = subprocess.check_output(["git", "-C", str(args.forge), "rev-parse", "HEAD"], text=True).strip()
            write_json(ART / "forge-library.json", {"revision": revision, "atlases": provenance})


if __name__ == "__main__":
    main()
