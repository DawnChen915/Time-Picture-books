# 把首帧、Flow 的视频片段、朗读合成一条竖屏短视频（1080×1920，30 帧）。
#
#   python 合成.py            → 好大好大的圣诞袜.mp4 和 封面.jpg
#   python 合成.py --stills   只出每个镜头一张静帧，存进 .drafts/video/xmas/，看排版用
#   python 合成.py --preview  不用 Flow 片段，全部用首帧推镜头 → 静态预览.mp4
#
# 剪辑表是 剪辑.json。镜头 N 有 视频/镜头N.mp4 就用它，没有就用 首帧/镜头N.jpg 慢慢推近。
# 片段比镜头短时，用 "path" 排时间：[[镜头第几秒, 片段第几秒], …]，可以放慢，也可以在平静的地方来回走，炉火才不会突然停住。
# 朗读在 朗读/（朗读.wav 和每一句的起止时间 朗读.json）。音乐盒是现算的《铃儿响叮当》（1857 年的曲子，没有版权问题）。
import json, math, subprocess, sys, wave
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
WORK = HERE.parents[1] / ".drafts/video/xmas"
WORK.mkdir(parents=True, exist_ok=True)
FF = imageio_ffmpeg.get_ffmpeg_exe()
W, H, FPS, RATE, FADE = 1080, 1920, 30, 48000, 0.4
STILLS, PREVIEW = "--stills" in sys.argv, "--preview" in sys.argv
CREAM, DARK = (255, 248, 234), (52, 30, 18)
ep = json.loads((HERE / "剪辑.json").read_text("utf8"))
smooth = lambda k: (k := min(1.0, max(0.0, k))) * k * (3 - 2 * k)

# ---------- 时间 ----------
cues = json.loads((HERE / "朗读/朗读.json").read_text("utf8"))
with wave.open(str(HERE / "朗读/朗读.wav")) as f:
    VRATE = f.getframerate()
    voice = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float64) / 32768
t = 0.0
for s in ep["shots"]:
    s["start"] = t
    t += s.get("lead", 0.3)
    for l in s["lines"]:
        l["cut"] = next([a, b] for a, b, text in cues if text.startswith(l["at"]))
        l["start"] = t
        l["end"] = t + l["cut"][1] - l["cut"][0]
        t = l["end"] + l.get("after", 0.5)
    s["end"] = t
TOTAL = t
if __name__ == "__main__":
    print(f"{ep['title']}：{TOTAL:.1f} 秒")
for s in ep["shots"] if __name__ == "__main__" else []:
    print(f"  镜头{s['n']}  {s['end'] - s['start']:.1f} 秒  {'／'.join(l['text'].replace('|', '') for l in s['lines'])}")


# ---------- 声音 ----------
def music_box(total):
    note = lambda n: 440 * 2 ** ((n - 69) / 12)
    G3, A3, C, D, E, F, G, A = 67, 69, 72, 74, 76, 77, 79, 81
    verse = [(G3, 1), (E, 1), (D, 1), (C, 1), (G3, 4), (G3, 1), (E, 1), (D, 1), (C, 1), (A3, 3), (A3, 1), (A3, 1), (F, 1), (E, 1), (D, 1), (G, 1), (G, 1), (G, 1), (G, 1), (A, 1), (G, 1), (F, 1), (D, 1), (C, 2), (G, 2)]
    first = [(E, 1), (E, 1), (E, 2), (E, 1), (E, 1), (E, 2), (E, 1), (G, 1), (C, 1.5), (D, 0.5), (E, 4), (F, 1), (F, 1), (F, 1.5), (F, 0.5), (F, 1), (E, 1), (E, 1), (E, 0.5), (E, 0.5)]
    tune = verse + first + [(E, 1), (D, 1), (D, 1), (E, 1), (D, 2), (G, 2)] + first + [(G, 1), (G, 1), (F, 1), (D, 1), (C, 4)]
    chords = {"C": (48, 55, 64), "F": (53, 60, 69), "G": (55, 62, 71), "D": (50, 57, 66)}
    bars = "CCCFFGGC" + "CCCCFCDG" + "CCCCFCGC"
    beat = (total - 3.2) / 96
    out = np.zeros(int(total * RATE) + RATE * 4)

    def pluck(freq, at, loud, ring):
        n = int(RATE * min(ring * 3, 3.5))
        x = np.arange(n) / RATE
        # 音乐盒的簧片：基音加几个不成倍数的泛音，高的灭得快
        y = sum(a * np.sin(2 * np.pi * freq * m * x) * np.exp(-x * d / ring) for m, a, d in ((1, 1, 2.2), (2.0, 0.28, 4), (4.07, 0.16, 9), (6.3, 0.05, 16)))
        i = int(at * RATE)
        y = (loud * y * np.minimum(1, x / 0.003))[: len(out) - i]
        out[i : i + len(y)] += y

    at = 0.4
    for n, b in tune:
        pluck(note(n + 12), at, 0.5, 1.1)
        at += b * beat
    for k, c in enumerate(bars):
        low, mid, high = chords[c]
        for q, n in enumerate((low, mid, high, mid) if k < len(bars) - 1 else (low, mid, high, low + 24)):
            pluck(note(n + 12), 0.4 + (k * 4 + q) * beat, 0.16, 1.3)
    room = out.copy()  # 一点点回声
    for d, a in ((0.031, 0.25), (0.067, 0.2), (0.113, 0.15), (0.171, 0.1)):
        room[int(d * RATE) :] += a * out[: -int(d * RATE)]
    return room[: int(total * RATE)]


def clip_of(s):
    f = HERE / f"视频/镜头{s['n']}.mp4"
    return f if f.exists() and not PREVIEW else None


def heard(f):
    raw = subprocess.run([FF, "-v", "error", "-i", str(f), "-vn", "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def sound():
    n = int(TOTAL * RATE)
    speech = np.zeros(n)
    for l in (l for s in ep["shots"] for l in s["lines"]):
        x = voice[int(l["cut"][0] * VRATE) : int(l["cut"][1] * VRATE)]
        x = np.interp(np.arange(int(len(x) * RATE / VRATE)) * VRATE / RATE, np.arange(len(x)), x)
        fade = int(0.012 * RATE)
        x[:fade] *= np.linspace(0, 1, fade)
        x[-fade:] *= np.linspace(1, 0, fade)
        i = int(l["start"] * RATE)
        speech[i : i + len(x)] += x[: n - i]
    level = lambda x: math.sqrt(np.mean(x[np.abs(x) > 0.01] ** 2) + 1e-12)
    m = music_box(TOTAL)
    m *= level(speech) / level(m) * 10 ** (ep.get("music", -15) / 20)
    talking = np.zeros(n)
    for l in (l for s in ep["shots"] for l in s["lines"]):
        talking[int(max(0, l["start"] - 0.25) * RATE) : int((l["end"] + 0.2) * RATE)] = 1
    k = int(0.3 * RATE)
    run = np.cumsum(np.concatenate([np.zeros(k), talking]))
    m *= 1.5 - 0.7 * (run[k:] - run[:-k]) / k  # 有人说话时音乐轻一点
    # Flow 片段自带的声音："sounds" 是 [[片段从, 到, 放在镜头第几秒], …]，不写就整条照放。下面铺一层连续的炉火声
    soft = lambda x, top: top * np.tanh(x / top)  # 炉火爆的那一下不刺耳
    fire = ep.get("fire")
    if fire and not PREVIEW and (HERE / fire["clip"]).exists():
        x, lap = heard(HERE / fire["clip"])[int(0.1 * RATE) : -int(0.1 * RATE)], int(0.5 * RATE)
        x[:lap] *= np.sqrt(np.linspace(0, 1, lap))
        x[-lap:] *= np.sqrt(np.linspace(1, 0, lap))
        bed = np.zeros(n + len(x))
        a = int(next(s["start"] for s in ep["shots"] if s["n"] == fire["fromShot"]) * RATE)
        for i in range(a, n, len(x) - lap):
            bed[i : i + len(x)] += x
        bed[a : a + RATE] *= np.linspace(0, 1, RATE)
        m += soft(bed[:n] * fire["loud"], 0.08)
    for s in ep["shots"]:
        f, loud = clip_of(s), s.get("clipSound", ep.get("clipSound", 1))
        if not f or not loud:
            continue
        x, fade = heard(f), int(0.15 * RATE)
        for a, b, at in s.get("sounds", [[s.get("from", 0), 99, 0]]):
            y = soft(x[int(a * RATE) : int(b * RATE)] * loud, 0.25)[: int((s["end"] - s["start"] - at) * RATE)]
            y[:fade] *= np.linspace(0, 1, fade)
            y[-fade:] *= np.linspace(1, 0, fade)
            i = int((s["start"] + at) * RATE)
            m[i : i + len(y)] += y[: n - i]
    mix = speech + m
    mix *= np.minimum(1, (TOTAL - np.arange(n) / RATE) / 1.2)
    out = WORK / "声音.wav"
    with wave.open(str(out), "wb") as f:
        f.setnchannels(1), f.setsampwidth(2), f.setframerate(RATE)
        f.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
    return out


# ---------- 画面 ----------
def font(size, weight):
    f = ImageFont.truetype("C:/Windows/Fonts/NotoSerifSC-VF.ttf", size)
    f.set_variation_by_axes([weight])
    return f


def words(text, y, size, weight, color=CREAM, shade=DARK, gap=1.4, glow=9, haze=0):
    """一层透明的字：奶油色，外面一圈深色的软影子，压在什么颜色上都看得清。"""
    layer, shadow = Image.new("RGBA", (W, H)), Image.new("L", (W, H))
    f, rows = font(size, weight), text.split("|")
    for d, how in ((ImageDraw.Draw(shadow), "shadow"), (ImageDraw.Draw(layer), "text")):
        for i, r in enumerate(rows):
            at = (W / 2, y + (i - (len(rows) - 1) / 2) * size * gap)
            # 行首的引号、行尾的标点悬在外面，字才看着居中
            hang = (f.getlength("“") if r[0] == "“" else 0) - sum(f.getlength(c) for c in r[len(r.rstrip("，。！？”")) :])
            at = (at[0] - hang / 2, at[1])
            if how == "shadow":
                d.text(at, r, 255, f, "mm", stroke_width=max(3, size // 14), stroke_fill=255)
            else:
                d.text(at, r, color + (255,), f, "mm", stroke_width=max(1, size // 40), stroke_fill=shade + (255,))
    shadow = shadow.filter(ImageFilter.GaussianBlur(glow)).point(lambda v: min(255, int(v * 1.25)))
    base = Image.new("RGBA", (W, H), shade + (0,))
    base.putalpha(shadow.point(lambda v: int(v * 0.72)))
    if haze:  # 字幕背后再垫一片很淡的暗影，压在雪地、叶子上也清楚
        wide = shadow.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(haze)).point(lambda v: min(150, int(v * 0.95)))
        back = Image.new("RGBA", (W, H), shade + (0,))
        back.putalpha(wide)
        base = Image.alpha_composite(back, base)
    layer = Image.alpha_composite(base, layer)
    box = layer.getbbox()
    return layer.crop(box), box[:2]


def put(frame, sprite, k=1.0):
    im, at = sprite
    if k <= 0:
        return
    frame.paste(im, at, im.getchannel("A").point(lambda v: int(v * k)) if k < 1 else im)


def view(im, s, t, a, b, how):
    """镜头从 a 慢慢走到 b，各是 [横, 竖, 放大]。"""
    k = (t - s["start"]) / (s["end"] - s["start"])
    k = smooth(k) if s.get("full") else smooth(0.5 * k + 0.25)
    cx, cy, z = (x + (y - x) * k for x, y in zip(a, b))
    scale = max(W / im.width, H / im.height) * z
    w, h = W / scale, H / scale
    x, y = min(max(cx * im.width - w / 2, 0), im.width - w), min(max(cy * im.height - h / 2, 0), im.height - h)
    return im.resize((W, H), how, (x, y, x + w, y + h))


def still(s, t):
    im = s.setdefault("im", Image.open(HERE / f"首帧/镜头{s['n']}.jpg").convert("RGB"))
    x, y, z = s.get("crop", [0.5, 0.5, 1.0])
    return view(im, s, t, *s.get("cam", [[x, y, z], [x, y, z * 1.07]]), Image.BICUBIC)


def load(s):
    """整条片段读进来，把 "patch" 里写的地方用同一条片段里干净的那一刻盖住。"""
    f = str(clip_of(s))
    w, h = imageio_ffmpeg.read_frames(f).__next__()["size"]
    raw = subprocess.run([FF, "-v", "error", "-i", f, "-an", "-r", "24", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    s["clip"] = [Image.frombuffer("RGB", (w, h), raw[i : i + w * h * 3], "raw", "RGB", 0, 1) for i in range(0, len(raw), w * h * 3)]
    for p in s.get("patch", []):
        mask = Image.new("L", (w, h))
        ImageDraw.Draw(mask).polygon([tuple(q) for q in p["area"]], fill=255)
        mask = mask.filter(ImageFilter.GaussianBlur(2.5))
        clean = s["clip"][round(p["clean"] * 24)]
        for i in range(round(p["from"] * 24), round(p["to"] * 24) + 1):
            s["clip"][i] = Image.composite(clean, s["clip"][i], mask)


def moving(s, t):
    """片段在这一刻的样子。没写 "path" 时：比镜头短就放慢（最多慢到 0.75 倍），还不够就停在最后一帧。"""
    if "clip" not in s:
        load(s)
    long, a, k = len(s["clip"]) / 24, s.get("from", 0), t - s["start"]
    if s.get("path"):
        at = np.interp(k, *zip(*s["path"]))
    else:
        at = a + k * s.get("speed", max(0.75, min(1, (long - a) / (s["end"] - s["start"]))))
    im = s["clip"][min(len(s["clip"]) - 1, int(at * 24 + 1e-6))]
    rest = s.get("crop", [0.5, 0.5, 1.0])  # 片段自己会动，默认不推镜头
    return view(im, s, t, *s.get("cam", [rest, rest]), Image.LANCZOS)


def picture(s, t):
    """这个镜头在 t 这一刻的画面，下雪的镜头带着雪（转场时雪跟着画面一起淡出）。"""
    pic = moving(s, t) if clip_of(s) else still(s, t)
    if s.get("snow"):
        snow(pic, t, s["snow"])
    return pic


FLAKES = []
for r in (3, 4, 6, 8):
    im = Image.new("L", (r * 4, r * 4))
    ImageDraw.Draw(im).ellipse((r, r, r * 3, r * 3), fill=235)
    FLAKES.append(im.filter(ImageFilter.GaussianBlur(r * 0.45)))
rng = np.random.default_rng(12)
SNOW = [(rng.random(), rng.random(), int(rng.integers(0, 4)), rng.uniform(0.7, 1.2), rng.uniform(0, 6.3)) for _ in range(150)]


def snow(frame, t, area):
    """雪花：越大的落得越快。area 是能下雪的地方，[左, 上, 右, 下]（0–1），椭圆形的洞口写 "oval"。"""
    x0, y0, x1, y1 = area[:4]
    oval = len(area) > 4
    for fx, fy, size, speed, phase in SNOW if not oval else SNOW[:26]:
        im = FLAKES[size if not oval else size // 2]
        y = (fy + t * (0.035 + 0.02 * size) * speed / (y1 - y0) * (1 if not oval else 0.6)) % 1
        x = (fx + 0.02 * math.sin(t * 0.8 * speed + phase)) % 1
        if oval and (x * 2 - 1) ** 2 + (y * 2 - 1) ** 2 > 0.85:
            continue
        frame.paste((255, 255, 255), (int((x0 + x * (x1 - x0)) * W - im.width / 2), int((y0 + y * (y1 - y0)) * H - im.height / 2)), im)


LABEL = words("时光绘本 · 圣诞特辑", 150, 36, 700, glow=8)
for s in ep["shots"]:
    for l in s["lines"]:
        l["sprite"] = words(l["text"], 1490, 66, 800, haze=34)
    if s.get("title"):
        s["titleSprite"] = words(s["title"]["text"], s["title"]["y"], s["title"]["size"], 900, glow=16, gap=1.25)


def dress(frame, s, t):
    """画面上面的东西：书名、字幕、品牌。"""
    if s.get("titleSprite"):
        a, b = s["title"].get("from", 0), s["title"].get("to", 99)
        k = (t - s["start"] - a) / 0.6
        put(frame, s["titleSprite"], min(1 if a < 0 else smooth(k), smooth((b - (t - s["start"])) / 0.4)))
    put(frame, LABEL)
    for l in s["lines"]:
        put(frame, l["sprite"], min((t - l["start"] + 0.1) / 0.15, (l["end"] + min(0.45, l.get("after", 0.5)) - t) / 0.15, 1))
    if t > TOTAL - 0.4:
        frame = Image.blend(frame, Image.new("RGB", (W, H), (28, 18, 14)), smooth((t - TOTAL + 0.4) / 0.4))
    return frame


def cover():
    c = ep["cover"]
    s = {"n": c["n"], "start": 0, "end": 1, "cam": [c["cam"], c["cam"]]}
    frame = still(s, 0)
    put(frame, words(c["text"], c["y"], 136, 900, glow=20, gap=1.25))
    put(frame, words("时光绘本 · 圣诞特辑", c["y"] - 230, 44, 700, glow=9))
    return frame


# ---------- 出片 ----------
if STILLS and __name__ == "__main__":
    for s in ep["shots"]:
        for i, l in enumerate(s["lines"] or [{"end": s["end"] - 0.5}]):
            t = l["end"] - 0.05
            dress(picture(s, t), s, t).save(WORK / f"镜头{s['n']:02d}-{i + 1}.jpg", quality=88)
    cover().save(WORK / "封面.jpg", quality=92)
    print(f"静帧在 {WORK}")
    sys.exit()

COLOR = ["-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]


def render(k):
    """一个镜头出一段。开头和上一个镜头的最后一帧叠化。"""
    s, part = ep["shots"][k], WORK / f"段{k:02d}.mp4"
    before = None
    if k:
        last = ep["shots"][k - 1]
        before = picture(last, last["end"] - 1 / FPS)
        last.pop("clip", None)
    enc = subprocess.Popen([FF, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", *COLOR,
        "-c:v", "libx264", "-threads", "2", "-preset", "veryfast" if PREVIEW else "medium", "-crf", "21" if PREVIEW else "18", str(part)], stdin=subprocess.PIPE)
    first = round(s["start"] * FPS)
    for i in range(round(s["end"] * FPS) - first):
        pic = picture(s, max(s["start"], (first + i) / FPS))
        if before is not None and i / FPS < FADE:
            pic = Image.blend(before, pic, smooth(i / FPS / FADE))
        enc.stdin.write(dress(pic, s, (first + i) / FPS).tobytes())
    enc.stdin.close()
    if enc.wait():
        raise RuntimeError(f"镜头{s['n']}：ffmpeg 出错了")
    return f"镜头{s['n']} 好了（{'Flow 片段' if clip_of(s) else '首帧推镜头'}）"


if __name__ == "__main__":
    wav = sound()
    norm = "loudnorm=I=-16:TP=-1.5:LRA=11"
    log = subprocess.run([FF, "-hide_banner", "-i", str(wav), "-af", norm + ":print_format=json", "-f", "null", "-"], capture_output=True, text=True, encoding="utf8", errors="replace").stderr
    m = json.loads(log[log.rindex("{") : log.rindex("}") + 1])
    with ProcessPoolExecutor(4) as pool:  # 四个镜头同时画，长的先画
        order = sorted(range(len(ep["shots"])), key=lambda k: ep["shots"][k]["start"] - ep["shots"][k]["end"])
        for done in pool.map(render, order):
            print(done, flush=True)
    (WORK / "段.txt").write_text("".join(f"file '段{k:02d}.mp4'\n" for k in range(len(ep["shots"]))), "utf8")
    part, out = WORK / "成片.mp4", HERE / ("静态预览.mp4" if PREVIEW else f"{ep['title']}.mp4")
    subprocess.run([FF, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(WORK / "段.txt"), "-i", str(wav), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
        "-af", f"{norm}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000",
        "-c:a", "aac", "-b:a", "160k", "-ac", "2", "-movflags", "+faststart", str(part)], check=True)
    out.write_bytes(part.read_bytes())
    cover().save(HERE / "封面.jpg", quality=93)
    print(f"{out.name}：{out.stat().st_size / 1048576:.1f} MB，{TOTAL:.1f} 秒")
