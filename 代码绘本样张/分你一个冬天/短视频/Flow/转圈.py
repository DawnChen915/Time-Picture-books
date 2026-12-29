# 第五集“小兔子滴溜溜地转着圈”：Flow 那条只会滑、不会转，这里用四个姿势（加左右翻转共六个）拼一段，
# 从池塘左边一路转到右边，钻进芦苇丛。用法（在 短视频/ 里）：python -X utf8 Flow/转圈.py
#   底图 pages/5-8空.jpg，姿势 pages/5-8转圈.jpg（2×2：朝右、朝前、朝里偏右、朝里），做好的存成 Flow/片段/5-8转.mp4
import subprocess, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
import imageio_ffmpeg

W, H, FPS, SEC = 1620, 1080, 24, 11.0
base = Image.open("pages/5-8空.jpg").convert("RGB").resize((W, H), Image.LANCZOS)
sheet = Image.open("pages/5-8转圈.jpg").convert("RGB")
sw, sh = sheet.size

def cut(box):
    """从白纸上剪下一只：外面连着的白纸透明，里面的白肚皮、白尾巴留着"""
    im = sheet.crop([round(v * (sw if i % 2 == 0 else sh)) for i, v in enumerate(box)])
    line = Image.fromarray(((np.asarray(im).min(2) < 232) * 255).astype("uint8")).filter(ImageFilter.MaxFilter(5))
    f = ImageOps.expand(line, 4, 0); ImageDraw.floodfill(f, (0, 0), 128)
    a = Image.fromarray(((np.asarray(f) != 128) * 255).astype("uint8")).crop((4, 4, 4 + im.width, 4 + im.height)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
    im.putalpha(a); return im.crop(a.getbbox())

R, F, BR, B = cut((0, 0, .5, .49)), cut((.5, 0, 1, .49)), cut((0, .49, .5, 1)), cut((.5, .49, 1, 1))
m = ImageOps.mirror
turn = [R, F, m(R), m(BR), B, BR]              # 顺着转一圈
scale = 0.205 * W / R.width

def ease(k): return k * k * (3 - 2 * k)
def where(t):
    """(画面里的横、纵位置, 转了几圈)：先在左边打转，再一路转到右边"""
    k = min(1, t / 9.6)
    x = .27 + .13 * ease(min(1, t / 4.2)) + .43 * ease(max(0, min(1, (t - 3.9) / 5.6)))
    y = .72 + .02 * math.sin(t * 1.1) - .085 * ease(max(0, min(1, (t - 5) / 4.4)))
    return x, y, 6.4 * (k - .12 * k * k) / .88

rnd = random.Random(5); flakes = []
enc = subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(), "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1920x1080", "-r", str(FPS), "-i", "-",
                        "-c:v", "libx264", "-crf", "10", "-pix_fmt", "yuv420p", "Flow/片段/5-8转.mp4"], stdin=subprocess.PIPE)
paper = Image.new("RGB", (1920, 1080), base.getpixel((4, 540)))
trail = Image.new("L", (W, H), 0); last = None
reeds = Image.fromarray(np.uint8(np.clip((np.asarray(base).astype(int)[..., 0] - np.asarray(base).astype(int)[..., 2] - 26) * 8, 0, 255))).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1))
cover = Image.new("L", (W, H), 0); cover.paste(reeds.crop((int(.76 * W), int(.42 * H), W, int(.66 * H))), (int(.76 * W), int(.42 * H)))
for n in range(int(SEC * FPS)):
    t = n / FPS; x, y, turns = where(t); cx, cy = x * W, y * H
    d = ImageDraw.Draw(trail)                    # 冰上扫出来的弯弯的印子
    p = [(cx + s * 95 * math.cos(turns * 2 * math.pi), cy + 52 + s * 26 * math.sin(turns * 2 * math.pi)) for s in (1, -1)]
    if last and t < 9.2:
        for a, b in zip(last, p): d.line([a, b], fill=88, width=5)
    last = p
    im = base.copy(); im.paste((168, 196, 218), (0, 0), trail.filter(ImageFilter.GaussianBlur(1.6)))
    hide = ease(max(0, min(1, (t - 8.9) / .7)))  # 钻进芦苇丛
    k = turns * 6; pose = turn[int(k) % 6]; near = 1 - .10 * ease(max(0, min(1, (t - 5) / 4.4)))
    q = pose.resize((round(pose.width * scale * near), round(pose.height * scale * near)), Image.LANCZOS)
    if hide < 1:
        sd = Image.new("L", (W, H), 0); ImageDraw.Draw(sd).ellipse((cx - 118 * near, cy + 34, cx + 118 * near, cy + 82), fill=int(95 * (1 - hide)))
        im.paste((120, 146, 178), (0, 0), sd.filter(ImageFilter.GaussianBlur(9)))
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); layer.paste(q, (round(cx - q.width / 2), round(cy + 74 - q.height)), q)
        a = np.asarray(layer.getchannel("A")).astype(np.float32) * (1 - hide) * (1 - np.asarray(cover).astype(np.float32) / 255 * (x > .7))
        im.paste(layer.convert("RGB"), (0, 0), Image.fromarray(a.astype("uint8")))
    if t < 8.8 and n % 2 == 0:                   # 转起来带起的雪末
        for _ in range(3): flakes.append([cx + rnd.uniform(-120, 120), cy + rnd.uniform(40, 80), rnd.uniform(-70, 70), rnd.uniform(-95, -30), t, rnd.uniform(2, 4.5)])
    if 8.8 <= t < 9.5:                           # 芦苇丛上的雪扑簌簌掉下来
        for _ in range(5): flakes.append([(.80 + rnd.uniform(0, .13)) * W, rnd.uniform(.43, .56) * H, rnd.uniform(-70, 70), rnd.uniform(-120, 0), t, rnd.uniform(3, 7)])
    d = ImageDraw.Draw(im)
    for fx, fy, vx, vy, t0, r in flakes:
        s = t - t0
        if s < .9:
            r2 = r * (1 - s / .95); X, Y = fx + vx * s, fy + vy * s + 160 * s * s
            d.ellipse((X - r2, Y - r2, X + r2, Y + r2), fill=(255, 255, 255), outline=(184, 204, 222))
    out = paper.copy(); out.paste(im, (150, 0)); enc.stdin.write(out.tobytes())
enc.stdin.close(); enc.wait(); print("好了", SEC, "秒")
