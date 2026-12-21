"""Copy the Gemini pages (pages/*.jpg, full size) into the app at reading size.

    python install.py

16:9 pages become 1920 wide; the 4:3 ones (cover, p11, p15: full-bleed) 1440 wide.
p11 came back with a white deckled border, which would show on a full-bleed page: CROP cuts it off
(still 4:3). Writes Time-Picture-books/public/library/red-berries/, which stories.tsx reads as pic("red-berries").
"""
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parents[1] / "public" / "library" / "red-berries"
NAMES = ["cover"] + [f"p{i:02d}" for i in range(1, 17)]
# left, top, right, bottom in the 2400x1792 original
CROP = {"p11": (142, 100, 2400 - 122, 1792 - 90)}

OUT.mkdir(parents=True, exist_ok=True)
total = 0
for name in NAMES:
    im = Image.open(HERE / "pages" / f"{name}.jpg").convert("RGB")
    if name in CROP:
        im = im.crop(CROP[name])
    width = 1440 if im.width / im.height < 1.5 else 1920
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    dest = OUT / f"{name}.jpg"
    im.save(dest, quality=84, optimize=True, progressive=True)
    size = dest.stat().st_size
    total += size
    print(f"{name}: {im.width}x{im.height}, {size // 1024} KB")
print(f"{len(NAMES)} files, {total // 1024} KB in all -> {OUT}")
