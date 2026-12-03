"""
Draws lesson annotations on a frame: a title band on top, numbered marks on the screenshot,
and a parameter band at the bottom. Colors follow docs/02-design-system.md (brand #1BC8DC, ink #0B0B0F).

Mark types (coordinates in source-frame pixels):
  {"type": "circle", "x": 120, "y": 980, "r": 46}
  {"type": "box",    "x": 40,  "y": 900, "w": 200, "h": 80}
  {"type": "arrow",  "from": [300, 700], "to": [140, 960]}
  {"type": "label",  "x": 300, "y": 640, "text": "105%"}
"""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

BRAND = (27, 200, 220)
INK = (11, 11, 15)
WHITE = (255, 255, 255)
FONT_BOLD = "C:/Windows/Fonts/segoeuib.ttf"
FONT_REGULAR = "C:/Windows/Fonts/segoeui.ttf"


def _font(size: int, bold: bool = True) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(FONT_BOLD if bold else FONT_REGULAR, size)


def _wrap(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, max_width: int) -> list[str]:
    words, lines, line = text.split(), [], ""
    for word in words:
        candidate = f"{line} {word}".strip()
        if draw.textlength(candidate, font=font) <= max_width:
            line = candidate
        else:
            if line:
                lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def _arrow(draw: ImageDraw.ImageDraw, start: tuple[int, int], end: tuple[int, int], width: int) -> None:
    import math

    draw.line([start, end], fill=BRAND, width=width)
    angle = math.atan2(end[1] - start[1], end[0] - start[0])
    head = width * 4
    left = (end[0] - head * math.cos(angle - 0.45), end[1] - head * math.sin(angle - 0.45))
    right = (end[0] - head * math.cos(angle + 0.45), end[1] - head * math.sin(angle + 0.45))
    draw.polygon([end, left, right], fill=BRAND)


def annotate_frame(
    src: Path, out: Path, *, step_number: int, title: str, params: list[str], marks: list[dict]
) -> tuple[int, int]:
    """Returns (title band height, total height) so clips can be padded to the same canvas."""
    frame = Image.open(src).convert("RGB")
    w, h = frame.size
    scale = w / 576  # all sizes are tuned for a 576px-wide phone recording
    stroke = max(3, round(5 * scale))
    draw = ImageDraw.Draw(frame)

    for index, mark in enumerate(marks, start=1):
        kind = mark["type"]
        if kind == "circle":
            x, y, r = mark["x"], mark["y"], mark.get("r", 44)
            draw.ellipse([x - r, y - r, x + r, y + r], outline=BRAND, width=stroke)
            badge_at = (x + r * 0.7, y - r * 0.7)
        elif kind == "box":
            x, y, bw, bh = mark["x"], mark["y"], mark["w"], mark["h"]
            draw.rounded_rectangle([x, y, x + bw, y + bh], radius=round(12 * scale), outline=BRAND, width=stroke)
            badge_at = (x + bw, y)
        elif kind == "arrow":
            _arrow(draw, tuple(mark["from"]), tuple(mark["to"]), stroke)
            continue
        elif kind == "label":
            font = _font(round(24 * scale))
            text = mark["text"]
            tw = draw.textlength(text, font=font)
            pad = round(10 * scale)
            x, y = mark["x"], mark["y"]
            draw.rounded_rectangle([x, y, x + tw + pad * 2, y + font.size + pad * 2], radius=round(10 * scale), fill=BRAND)
            draw.text((x + pad, y + pad - round(2 * scale)), text, font=font, fill=INK)
            continue
        else:
            raise ValueError(f"unknown mark type: {kind}")

        if len(marks) > 1 and mark.get("number", True):
            br = round(16 * scale)
            bx, by = badge_at
            draw.ellipse([bx - br, by - br, bx + br, by + br], fill=BRAND, outline=WHITE, width=max(2, stroke // 2))
            nf = _font(round(18 * scale))
            label = str(index)
            draw.text((bx - draw.textlength(label, font=nf) / 2, by - nf.size * 0.62), label, font=nf, fill=INK)

    # Title band on top, parameter band at the bottom: the screenshot itself stays untouched.
    pad = round(22 * scale)
    title_font = _font(round(30 * scale))
    step_font = _font(round(20 * scale))
    measure = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    title_lines = _wrap(measure, title, title_font, w - pad * 2)
    top_h = pad + step_font.size + round(8 * scale) + len(title_lines) * round(title_font.size * 1.25) + pad

    param_font = _font(round(22 * scale), bold=False)
    param_lines: list[str] = []
    for p in params:
        param_lines += _wrap(measure, f"• {p}", param_font, w - pad * 2)
    bottom_h = (pad * 2 + len(param_lines) * round(param_font.size * 1.35)) if param_lines else 0
    if top_h % 2:
        top_h += 1
    if (top_h + h + bottom_h) % 2:  # H.264 needs even dimensions
        bottom_h += 1

    canvas = Image.new("RGB", (w, top_h + h + bottom_h), INK)
    canvas.paste(frame, (0, top_h))
    cd = ImageDraw.Draw(canvas)

    chip = f"BƯỚC {step_number}"
    chip_w = cd.textlength(chip, font=step_font) + round(20 * scale)
    cd.rounded_rectangle([pad, pad, pad + chip_w, pad + step_font.size + round(10 * scale)], radius=round(999), fill=BRAND)
    cd.text((pad + round(10 * scale), pad + round(2 * scale)), chip, font=step_font, fill=INK)
    y = pad + step_font.size + round(18 * scale)
    for line in title_lines:
        cd.text((pad, y), line, font=title_font, fill=WHITE)
        y += round(title_font.size * 1.25)

    if param_lines:
        y = top_h + h + pad
        cd.rectangle([0, top_h + h, w, top_h + h + round(4 * scale)], fill=BRAND)
        for line in param_lines:
            cd.text((pad, y), line, font=param_font, fill=WHITE)
            y += round(param_font.size * 1.35)

    canvas.save(out, quality=88, optimize=True)
    return top_h, canvas.height
