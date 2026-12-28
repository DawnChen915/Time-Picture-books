# 把 pages/ 里的 3:2 插图做成 Flow 用的首帧：16:9，1920×1080，画放在正中，两边补白纸。
#
#   python -X utf8 首帧.py 4-20 4-25     → 首帧/4-20.jpg …
#
# 水彩纸提到纯白（同 ../../install.py）：视频和插图用同一个办法叠到米色页面上，看不出接缝。
import sys
from pathlib import Path
from PIL import Image

here = Path(__file__).parent
(here / "首帧").mkdir(exist_ok=True)
for name in sys.argv[1:]:
    im = Image.open(here.parent / "pages" / f"{name}.jpg").convert("RGB")
    im = im.resize((round(im.width * 1080 / im.height), 1080), Image.LANCZOS).point([min(255, round(v * 255 / 240)) for v in range(256)] * 3)
    page = Image.new("RGB", (1920, 1080), "white")
    page.paste(im, ((1920 - im.width) // 2, 0))
    page.save(here / "首帧" / f"{name}.jpg", quality=95)
    print(f"首帧/{name}.jpg")
