"""Build Aether Break's static atlas from verified Agent Sprite Forge clips.

Run build_animation_clips.py in Forge before importing. This step uses Forge's
assemble_frames.py to pack the clip package's RGBA frames without rescaling.
"""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile

from PIL import Image

PROJECT = Path(__file__).resolve().parent.parent
SCHEMA = "generate2dsprite.animation_clips.v2"


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path, data):
    path.write_text(json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8")


def playback(doc):
    result = {}
    for name, clip in doc["clips"].items():
        elapsed = 0
        frames = []
        for index, duration in zip(clip["frames"], clip["duration_ms"], strict=True):
            elapsed += duration
            end = round(elapsed * 60 / 1000)
            if end <= (frames[-1]["end"] if frames else 0):
                raise ValueError(f"{name} has a frame shorter than one simulation tick.")
            frames.append({"name": doc["frames"][index]["name"], "end": end})
        result[name] = {"frames": frames, "ticks": frames[-1]["end"]}
    return result


def import_clips(forge, package):
    doc = read_json(package / "animation-clips.json")
    if doc["schema"] != SCHEMA or doc["frame_size"] != [64, 64] or doc["anchor_px"] != [32, 60]:
        raise ValueError("Use the Forge v2 combat manifest with 64×64 frames and anchor [32,60].")
    names = [record["name"] for record in doc["frames"]]
    if not all(re.fullmatch(r"[a-z][a-z0-9-]*", name) for name in names) or len(set(names)) != len(names):
        raise ValueError("Forge frame names must be unique lower-case asset keys.")
    sources = [(package / record["file"]).resolve() for record in doc["frames"]]
    for source in sources:
        if not source.is_relative_to(package.resolve()):
            raise ValueError("Forge frame lies outside the clip package.")
    clips = playback(doc)
    revision = subprocess.check_output(["git", "-C", str(forge), "rev-parse", "HEAD"], text=True).strip()
    with tempfile.TemporaryDirectory(prefix="aether-forge-") as tmp:
        stage = Path(tmp)
        packed = stage / "atlas"
        assembler = forge / "skills/generate2dsprite/scripts/assemble_frames.py"
        subprocess.run([sys.executable, str(assembler), "--input", *map(str, sources),
                        "--output-dir", str(packed)], check=True)
        report = read_json(packed / "animation.json")
        if not report["validation"]["atlas_rgba_exact"]:
            raise ValueError("Forge atlas verification failed.")
        cols = report["atlas"]["cols"]
        width, height = report["frame_size"]
        atlas = Image.open(packed / report["atlas"]["file"]).convert("RGBA")
        atlas_path = stage / "forge-combat.webp"
        atlas.save(atlas_path, lossless=True, exact=True)
        with Image.open(atlas_path) as decoded:
            if decoded.convert("RGBA").tobytes() != atlas.tobytes():
                raise ValueError("WebP round trip changed Forge atlas pixels.")
        frames = {
            name: [(i % cols) * width, (i // cols) * height, width, height]
            for i, name in enumerate(names)
        }
        art = PROJECT / "public/art"
        (art / "forge-combat.webp").write_bytes(atlas_path.read_bytes())
        write_json(art / "forge-combat.json", frames)
        write_json(PROJECT / "src/forge-combat-clips.json", clips)
        write_json(art / "forge-combat-source.json", {
            "tool": "https://github.com/0x0funky/agent-sprite-forge",
            "revision": revision,
            "artSource": doc["art_source"],
            "manifest": "art-source/forge-combat/clips.json",
            "frames": {name: sha256(source.read_bytes()).hexdigest()
                       for name, source in zip(names, sources, strict=True)},
        })


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("forge", type=Path, help="Agent Sprite Forge checkout")
    parser.add_argument("package", type=Path, help="Forge clip builder output")
    args = parser.parse_args()
    import_clips(args.forge.resolve(), args.package.resolve())
