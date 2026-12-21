"""Copy the finished pages (pages/*.jpg, full size) into the app at reading size.

    python install.py

16:9 pages become 1920 wide; the 4:3 ones (cover, p09, p12: full-bleed) 1440 wide.
Pages 1 and 7-12 were drawn by 角色设定/生成.mjs; cover and 2-6 in Google Flow. All three 4:3 pages
are painted to the edge, so nothing is cropped. Writes Time-Picture-books/public/library/red-scarf/,
which stories.tsx reads as pic("red-scarf").
"""
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parents[1] / "public" / "library" / "red-scarf"
NAMES = ["cover"] + [f"p{i:02d}" for i in range(1, 13)]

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
