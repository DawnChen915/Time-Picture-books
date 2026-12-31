# 第六集四条 Flow 片段的小修：python -X utf8 Flow/第六集修片.py [6-0 6-41 6-42 6-63]
# 原片在 下载/最长的一夜/，修好的写进 片段/。6-0 去掉发亮的眼睛；6-41 水滴不掉，直接冻住；6-42 去掉带连线的星座；6-63 擦掉从小狐狸脸前飞过的一片碎屑。
import subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageFilter

here = Path(__file__).parent
ff = imageio_ffmpeg.get_ffmpeg_exe()
names = {"6-0": "会走路的两棵树", "6-41": "掉不下来的一滴水", "6-42": "星星挪过去", "6-63": "南风"}
W, H = 1280, 720


def median(a, size):
    return np.asarray(Image.fromarray(a).filter(ImageFilter.MedianFilter(size)))


def soften(mask, grow, blur):
    m = Image.fromarray((mask * 255).astype("uint8")).filter(ImageFilter.MaxFilter(grow)).filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(m)[..., None] / 255


def mix(a, b, m):
    return (a * (1 - m) + b * m + 0.5).astype("uint8")


def big_blobs(mask, least):  # 只留宽或高超过 least 的连片
    mask, keep = mask.copy(), np.zeros_like(mask)
    h, w = mask.shape
    for y0, x0 in zip(*np.nonzero(mask)):
        if not mask[y0, x0]: continue
        mask[y0, x0] = False
        todo, seen = [(y0, x0)], [(y0, x0)]
        while todo:
            y, x = todo.pop()
            for v in range(max(0, y - 1), min(h, y + 2)):
                for u in range(max(0, x - 1), min(w, x + 2)):
                    if mask[v, u]: mask[v, u] = False; todo.append((v, u)); seen.append((v, u))
        ys, xs = zip(*seen)
        if max(max(ys) - min(ys), max(xs) - min(xs)) >= least: keep[ys, xs] = True
    return keep


def eyes(f, i, fs):
    f = f.copy(); x0, x1, y0, y1 = 645, 775, 296, 356
    a = f[y0:y1, x0:x1]; dark = median(a, 21)
    m = soften(a.max(2).astype(int) - dark.max(2) > 14, 7, 1.5)
    f[y0:y1, x0:x1] = mix(a, dark, m)
    return f


def stars(f, i, fs):
    t = i / 24; f = f.copy(); x1, y1 = int(W * (0.15 + 0.17 * t / 6)), int(H * 0.79)
    a = f[0:y1, 0:x1]; bg = median(a, 15)
    m = big_blobs(a.min(2).astype(int) - bg.min(2) > 26, 9); m[:, :int(W * 0.112)] = False
    f[0:y1, 0:x1] = mix(a, bg, soften(m, 5, 1.0))
    return f


def main(name):
    src = next((here / "下载/最长的一夜").glob(names[name] + "_*.mp4"))
    raw = subprocess.run([ff, "-loglevel", "error", "-i", str(src), "-an", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    fs = np.frombuffer(raw, "uint8").reshape(-1, H, W, 3)
    if name in ("6-0", "6-42"):
        fix = eyes if name == "6-0" else stars
        with ThreadPoolExecutor(6) as p: out = list(p.map(lambda i: fix(fs[i], i, fs), range(len(fs))))
    elif name == "6-41":  # 0–4.6 秒照旧；接着半秒里水滴慢慢变成冰，之后不动
        clear, frosty = fs[118].astype(float), fs[142].astype(float)
        k = np.clip((np.arange(H) / H - 0.24) / 0.10, 0, 1)[:, None, None]; ice = clear * (1 - k) + frosty * k
        out = list(fs[:111]) + [mix(fs[110], ice, j / 14) for j in range(1, 15)] + [ice.astype("uint8")] * 19
    else:
        out = list(fs)
        for i in range(41, 57):  # 碎屑飞过的地方换成前后九帧的中间值
            cx, cy = (np.interp(i, [p[0] for p in PATH], [p[k] for p in PATH]) for k in (1, 2))
            x0, x1, y0, y1 = int(cx * W) - 30, int(cx * W) + 30, int(cy * H) - 26, int(cy * H) + 26
            m = np.zeros((H, W)); m[y0 + 5:y1 - 5, x0 + 5:x1 - 5] = 1
            mid = fs[i].copy(); mid[y0 - 9:y1 + 9, x0 - 9:x1 + 9] = np.median(fs[i - 4:i + 5, y0 - 9:y1 + 9, x0 - 9:x1 + 9], axis=0)
            out[i] = mix(fs[i], mid, soften(m, 3, 3))
    tmp = here / f"片段/{name}.mp4"
    enc = subprocess.Popen([ff, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", "24", "-i", "-", "-c:v", "libx264", "-crf", "12", "-pix_fmt", "yuv420p", str(tmp)], stdin=subprocess.PIPE)
    for f in out: enc.stdin.write(f.tobytes())
    enc.stdin.close(); assert enc.wait() == 0
    print(name, len(out), "帧")


PATH = [(41, 0.545, 0.65), (43, 0.476, 0.62), (45, 0.44, 0.592), (47, 0.406, 0.605), (49, 0.377, 0.62), (51, 0.345, 0.6), (53, 0.304, 0.587), (55, 0.262, 0.575), (56, 0.24, 0.57)]
if __name__ == "__main__":
    for n in sys.argv[1:] or names: main(n)
