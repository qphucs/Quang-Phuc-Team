"""
Lesson builder: turns a source tutorial video + a lesson.json spec into lesson media.

    python tools/lesson-builder/build.py lia-cam            # build everything
    python tools/lesson-builder/build.py lia-cam --frames   # only extract raw frames to choose marks

Reads   content/lessons/<folder>/lesson.json
Writes  content/lessons/<folder>/assets/
          cover.jpg     cropped result frame for the lesson cover
          result.mp4    short result clip shown at the top of the lesson
          step-XX.jpg   annotated screenshot (title band, marks, parameter band)
          step-XX.mp4   one clip per step: the annotated screenshot for 2.5s, then the real action (sped up)

Media files never go to git (see .gitignore). Requires ffmpeg on PATH and Pillow.

Sources: `source.video` is the default video for every step. A lesson recorded in several files
(one screen recording per step) can set `"video"` on `cover`, `result`, a step's `frame` or `clip`
to override it, and a frame can use a ready screenshot with `"image"` instead of `"time"`.
All paths are relative to the lesson folder.
"""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from annotate import annotate_frame

ROOT = Path(__file__).resolve().parents[2]
FONT_BOLD = Path("C:/Windows/Fonts/segoeuib.ttf")
MAX_CLIP_BYTES = 3 * 1024 * 1024
STILL_SECONDS = 2.5
WIDTH = 576


def run(cmd: list[str]) -> None:
    result = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if result.returncode != 0:
        sys.stderr.write(result.stderr[-2000:])
        raise SystemExit(f"command failed: {' '.join(cmd[:4])} …")


def to_seconds(value: str | float | int) -> float:
    """Accepts 75, 75.5, "1:15", "1:15.5" or "0:01:15"."""
    if isinstance(value, (int, float)):
        return float(value)
    seconds = 0.0
    for part in str(value).split(":"):
        seconds = seconds * 60 + float(part)
    return seconds


def escape_path(path: Path) -> str:
    # ffmpeg filter arguments need forward slashes and an escaped drive colon: C\:/Windows/...
    return str(path).replace("\\", "/").replace(":", "\\:")


def crop_filter(crop: list[int] | None) -> list[str]:
    return [f"crop={crop[2]}:{crop[3]}:{crop[0]}:{crop[1]}"] if crop else []


def frame_filter(crop: list[int] | None, width: int | None) -> str:
    # Step stills are annotated at WIDTH px so marks, title band and clip canvas share one scale.
    return ",".join(crop_filter(crop) + ([f"scale={width}:-2:flags=lanczos"] if width else [])) or "null"


def extract_frame(video: Path, at: str | float, out: Path, crop: list[int] | None = None,
                  width: int | None = None) -> None:
    run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(to_seconds(at)), "-i", str(video),
         "-frames:v", "1", "-vf", frame_filter(crop, width), "-q:v", "2", str(out)])


def convert_image(image: Path, out: Path, crop: list[int] | None = None, width: int | None = None) -> None:
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(image), "-frames:v", "1",
         "-vf", frame_filter(crop, width), "-q:v", "2", str(out)])


def source_of(lesson_dir: Path, spec: dict, node: dict) -> Path:
    """The node's own "video" if set, else the lesson's default source video."""
    rel = node.get("video") or spec.get("source", {}).get("video")
    if not rel:
        raise SystemExit("no video: set source.video or a per-node \"video\"")
    video = (lesson_dir / rel).resolve()
    if not video.exists():
        raise SystemExit(f"source video not found: {video}")
    return video


def frame_to(lesson_dir: Path, spec: dict, frame: dict, out: Path, width: int | None = None) -> None:
    """Writes the frame (from "image" or from "video"/source at "time"), optionally scaled to `width`."""
    if "image" in frame:
        image = (lesson_dir / frame["image"]).resolve()
        if not image.exists():
            raise SystemExit(f"frame image not found: {image}")
        convert_image(image, out, frame.get("crop"), width)
    else:
        extract_frame(source_of(lesson_dir, spec, frame), frame["time"], out, frame.get("crop"), width)


def encode_until_small(build_cmd, out: Path) -> None:
    """Re-encode with a higher CRF until the clip fits the size budget (phones load it fast)."""
    crf = 28
    while True:
        run(build_cmd(crf))
        if out.stat().st_size <= MAX_CLIP_BYTES or crf >= 37:
            return
        crf += 3


def make_clip(video: Path, start, end, out: Path, *, speed: float = 1.0, crop: list[int] | None = None,
              width: int = WIDTH) -> None:
    """Silent H.264 clip of [start, end], sped up by `speed`."""
    filters = crop_filter(crop)
    if speed != 1.0:
        filters.append(f"setpts=PTS/{speed}")
    filters += [f"scale={width}:-2:flags=lanczos", "fps=30", "format=yuv420p"]
    encode_until_small(
        lambda crf: ["ffmpeg", "-y", "-loglevel", "error", "-ss", str(to_seconds(start)), "-to", str(to_seconds(end)),
                     "-i", str(video), "-vf", ",".join(filters), "-an", "-c:v", "libx264", "-preset", "veryfast",
                     "-crf", str(crf), "-movflags", "+faststart", str(out)],
        out,
    )


def make_step_clip(video: Path, still: Path, band_height: int, canvas_height: int, clip: dict, caption: str,
                   out: Path) -> None:
    """Annotated still first, then the action under the same title band, so both read as one card."""
    with tempfile.TemporaryDirectory() as tmp:
        text_file = Path(tmp) / "caption.txt"
        text_file.write_text(caption, encoding="utf-8")
        speed = clip.get("speed", 1.0)
        action = (
            f"[1:v]trim=start={to_seconds(clip['start'])}:end={to_seconds(clip['end'])},setpts=PTS-STARTPTS"
            + (f",setpts=PTS/{speed}" if speed != 1.0 else "")
            + f",scale={WIDTH}:-2:flags=lanczos,fps=30,"
            f"pad={WIDTH}:{canvas_height}:0:{band_height}:color=0x0B0B0F,"
            # expansion=none: captions may contain "%" (zoom values), which drawtext would treat as a variable
            f"drawtext=fontfile='{escape_path(FONT_BOLD)}':textfile='{escape_path(text_file)}':expansion=none:"
            "fontsize=28:fontcolor=white:x=22:y=(" + str(band_height) + "-text_h)/2,"
            "format=yuv420p,setsar=1[b]"
        )
        graph = f"[0:v]scale={WIDTH}:{canvas_height},fps=30,format=yuv420p,setsar=1[a];{action};[a][b]concat=n=2:v=1:a=0[v]"
        encode_until_small(
            lambda crf: ["ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-t", str(STILL_SECONDS), "-i", str(still),
                         "-i", str(video), "-filter_complex", graph, "-map", "[v]", "-an", "-c:v", "libx264",
                         "-preset", "veryfast", "-crf", str(crf), "-movflags", "+faststart", str(out)],
            out,
        )


def build(folder: str, frames_only: bool) -> None:
    lesson_dir = ROOT / "content" / "lessons" / folder
    spec = json.loads((lesson_dir / "lesson.json").read_text(encoding="utf-8"))

    if frames_only:
        raw = lesson_dir / "raw-frames"
        raw.mkdir(exist_ok=True)
        for i, step in enumerate(spec["steps"], start=1):
            if "frame" in step:
                frame_to(lesson_dir, spec, step["frame"], raw / f"step-{i:02d}.jpg", WIDTH)
        print(f"raw frames -> {raw}")
        return

    assets = lesson_dir / "assets"
    if assets.exists():
        shutil.rmtree(assets)
    assets.mkdir(parents=True)

    frame_to(lesson_dir, spec, spec["cover"], assets / "cover.jpg")
    result = spec["result"]
    make_clip(source_of(lesson_dir, spec, result), result["start"], result["end"], assets / "result.mp4",
              speed=result.get("speed", 1.0), crop=result.get("crop"), width=result.get("width", WIDTH))
    print("cover + result ok")

    for i, step in enumerate(spec["steps"], start=1):
        frame = step.get("frame")
        if not frame:
            print(f"step {i:02d} text only")
            continue
        raw_frame = assets / f"_raw-{i:02d}.jpg"
        frame_to(lesson_dir, spec, frame, raw_frame, WIDTH)
        still = assets / f"step-{i:02d}.jpg"
        band, height = annotate_frame(raw_frame, still, step_number=i, title=step["title"],
                                      params=step.get("params", []), marks=frame.get("marks", []))
        raw_frame.unlink()
        clip = step.get("clip")
        if clip:
            make_step_clip(source_of(lesson_dir, spec, clip), still, band, height, clip,
                           clip.get("caption", step["title"]), assets / f"step-{i:02d}.mp4")
        size = (assets / f"step-{i:02d}.mp4").stat().st_size // 1024 if clip else 0
        print(f"step {i:02d} ok ({size} KB)")

    print(f"assets -> {assets}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("folder", help="folder name under content/lessons/")
    parser.add_argument("--frames", action="store_true", help="only extract raw frames for each step")
    args = parser.parse_args()
    build(args.folder, args.frames)
