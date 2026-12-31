"""Copy the finished pictures (pages/*.jpg, full size) into the app at reading size.

    python install.py

Also takes 短视频/pages/*.jpg, the pictures drawn for the short videos (1-3 = chapter 1, third picture),
but only those a chapter shows: a full-chapter video has many more pictures than the page needs.
A page picture no chapter shows any more (p04, replaced by 4-17; p06, replaced by 6-34) is left out too.

The 4:3 cover becomes 1440 wide, the 3:2 chapter pictures 1600 wide. Pictures are drawn with
提示词.md in this folder (角色设定/生成.mjs). Writes public/library/share-a-winter/, which
content/share-a-winter/*.md refers to by name (p01, p11b, 1-3 …).

The page multiplies these pictures onto its cream background, so the paper around each painting must
be pure white: its slight off-white is lifted to white here, or a faint box would show.
"""
import re
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parents[1] / "public" / "library" / "share-a-winter"
NAMES = ["cover"] + [f"p{i:02d}" for i in range(1, 14)] + ["p11b"]
TEXT = "".join(p.read_text(encoding="utf-8") for p in (HERE.parents[1] / "content" / "share-a-winter").glob("*.md"))
SHOWN = set(re.findall(r"^!\[.*\]\(([\w-]+)\)", TEXT, re.M))
SOURCES = [HERE / "pages" / f"{name}.jpg" for name in NAMES if name == "cover" or name in SHOWN] + [p for p in sorted((HERE / "短视频" / "pages").glob("*.jpg")) if p.stem in SHOWN]
PAPER = 240  # anything at least this bright in every channel is paper


def lift(value: int) -> int:
    return min(255, round(value * 255 / PAPER))


OUT.mkdir(parents=True, exist_ok=True)
total = 0
for src in SOURCES:
    name = src.stem
    if not src.exists():
        print(f"{name}: not drawn yet")
        continue
    im = Image.open(src).convert("RGB")
    width = 1440 if name == "cover" else 1600
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    if name != "cover":
        im = im.point([lift(v) for v in range(256)] * 3)
    dest = OUT / f"{name}.jpg"
    im.save(dest, quality=84, optimize=True, progressive=True)
    size = dest.stat().st_size
    total += size
    print(f"{name}: {im.width}x{im.height}, {size // 1024} KB")
print(f"{total // 1024} KB in all -> {OUT}")
