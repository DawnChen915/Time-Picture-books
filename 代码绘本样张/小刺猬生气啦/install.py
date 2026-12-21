"""Copy the finished pages (pages/*.jpg, full size) into the app at reading size.

    python install.py

16:9 pages become 1920 wide; the 4:3 cover 1440 wide. Pages are drawn in Google Flow
with 提示词.md in this folder (角色设定/生成.mjs can read the same file). Writes Time-Picture-books/public/library/angry-hedgehog/,
which stories.tsx reads as pic("angry-hedgehog").
"""
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parents[1] / "public" / "library" / "angry-hedgehog"
NAMES = ["cover"] + [f"p{i:02d}" for i in range(1, 11)]

OUT.mkdir(parents=True, exist_ok=True)
total = 0
for name in NAMES:
    im = Image.open(HERE / "pages" / f"{name}.jpg").convert("RGB")
    width = 1440 if im.width / im.height < 1.5 else 1920
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    dest = OUT / f"{name}.jpg"
    im.save(dest, quality=84, optimize=True, progressive=True)
    size = dest.stat().st_size
    total += size
    print(f"{name}: {im.width}x{im.height}, {size // 1024} KB")
print(f"{len(NAMES)} files, {total // 1024} KB in all -> {OUT}")
