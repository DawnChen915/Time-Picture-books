# 把一章的朗读切成一条一条的字幕：每条最多两行，从哪一秒到哪一秒。
#
#   python -X utf8 分句.py 3        → 句/03.json（正文）
#   python -X utf8 分句.py 3 前情    → 句/03-前情.json（开头的“上一集”，录音见 前情.mjs）
#
# 录音脚本只记了每个自然段的起止时间。段落里面，朗读在标点处会停一下：找出这些停顿，
# 挑最合适的几个对上标点（位置要跟字数的比例差不多，停得越久越可信）。语速不对劲的会打印出来，要去听一听。
import json, re, sys, wave
from pathlib import Path
import numpy as np

here = Path(__file__).parent; repo = here.parents[2]
nn = f"{int(sys.argv[1]):02d}"; recap = "前情" in sys.argv
src = repo / (".drafts/recaps/.drafts" if recap else ".drafts") / "narration/share-a-winter" / nn
w = wave.open(str(src / "chapter.wav")); RATE = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
HOP = 0.01; n = int(RATE * HOP); e = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x) - n, n)]); db = 20 * np.log10(e + 1e-6)
ROW, MAX = 14, 26                       # 一行最多几个字，一条最多几个字
han = lambda s: len(re.findall(r"[\u4e00-\u9fff]", s))

def phrases(text):
    """在标点后面断开；引号跟着它自己那一边走。"""
    return [p for p in re.findall(r"[^，。！？：；…]*(?:[，。！？：；]|…+)+[”’]*|[^，。！？：；…]+$", text) if p]

def group(ps):
    """短的合成一条，句子说完了就尽量另起一条。"""
    out = []
    for p in ps:
        prev = out[-1] if out else None
        end = prev and re.search(r"[。！？][”’]*$", prev)
        if prev and han(prev) + han(p) <= (10 if end else MAX) and not (prev.endswith("”") and not end and han(prev) > 6): out[-1] += p
        else: out.append(p)
    return out

def rows(text):
    """两行尽量一样长，只在标点后面换行；一句里没有标点又太长，就在中间找个不拆词的地方。"""
    if han(text) <= ROW: return text
    cuts = [m.end() for m in re.finditer(r"[，。！？：；…、]+[”’]*|(?<=[\u4e00-\u9fff])(?=“)", text) if 0 < m.end() < len(text)]
    best = min(cuts, key=lambda c: max(han(text[:c]), han(text[c:])), default=None)
    if best and max(han(text[:best]), han(text[best:])) <= ROW + 2: return text[:best] + "|" + text[best:]
    mid = len(text) / 2
    soft = [m.end() for m in re.finditer(r"的|地|得|了|着|里|上|下|过", text) if 0 < m.end() < len(text) - 1 and text[m.end()] not in "，。！？：；”"]
    c = min(soft, key=lambda c: abs(c - mid), default=round(mid))
    return text[:c] + "|" + text[c:]

def quiet(a, b):
    """这一段里的停顿：(开始, 结束)。"""
    i, j = round(a / HOP), round(b / HOP); lim = max(-52, np.percentile(db[i:j], 90) - 30); out = []; s = None
    for k in range(i, j + 1):
        q = k < j and db[k] < lim
        if q and s is None: s = k
        if not q and s is not None:
            if k - s >= 7 and s > i + 5 and k < j - 5: out.append((s * HOP, k * HOP))
            s = None
    return out

lines, odd = [], []
for a, b, text in json.loads((src / "chapter.json").read_text(encoding="utf-8")):
    ps = phrases(text); gs = quiet(a, b); talk = b - a - sum(q - p for p, q in gs); chars = max(1, han(text))
    # 动态规划：第 i 个标点落在第 g 个停顿上，或者这里没停（只许在字幕内部）
    spots = [None]; need = np.cumsum([han(p) for p in ps])[:-1]
    said = [(p - a) - sum(q2 - p2 for p2, q2 in gs if q2 <= p) for p, q in gs]
    INF = 1e9; cost = [{-1: (0, [])}]
    for i, c in enumerate(need):
        strong = bool(re.search(r"[。！？…][”’]*$", ps[i])); now = {}
        for last, (v, path) in cost[-1].items():
            for g in range(last + 1, len(gs)):
                off = abs(said[g] - talk * c / chars); d = gs[g][1] - gs[g][0]
                k = v + off * 1.6 - min(d, 0.8) * (2.2 if strong else 1.2)
                if k < now.get(g, (INF,))[0]: now[g] = (k, path + [g])
            k = v + (3.0 if strong else 0.7)
            if k < now.get(last, (INF,))[0]: now[last] = (k, path + [None])
        cost.append(now)
    path = min(cost[-1].values())[1]
    # 没找到停顿的标点，两边并成一条
    parts, times = [ps[0]], [a]
    ends = []
    for i, g in enumerate(path):
        if g is None: parts[-1] += ps[i + 1]
        else: ends.append(gs[g][0]); times.append(gs[g][1]); parts.append(ps[i + 1])
    ends.append(b)
    merged = group(parts); k = 0; made = []
    for m in merged:
        s = k; t = ""
        while t != m: t += parts[k]; k += 1
        made.append([round(times[s] - (0.03 if s else 0), 2), round(ends[k - 1] + (0.04 if k < len(parts) else 0), 2), m])
    for s, t, m in made:
        v = han(m) / max(0.1, t - s)
        if han(m) > 3 and not 1.9 < v < 5.2 or han(m) > MAX + 2: odd.append(f"{s:7.2f}–{t:7.2f} 每秒 {v:.1f} 字 {m}")
        lines.append([s, t, rows(m)])
out = here / "句" / (f"{nn}-前情.json" if recap else f"{nn}.json"); out.parent.mkdir(exist_ok=True)
if out.exists() and "--redo" not in sys.argv: sys.exit(f"{out.name} 已经有了（可能手工改过断行）。真要重切，加 --redo")
out.write_text("[\n" + ",\n".join("  " + json.dumps(l, ensure_ascii=False) for l in lines) + "\n]\n", encoding="utf-8")
print(f"{out.name}：{len(lines)} 条"); print("\n".join(["要听一听："] + odd) if odd else "语速都正常")
