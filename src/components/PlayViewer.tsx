"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { DEFAULT_PARAMS, type Images, type LightParams, type SceneView } from "@/play/flashlight";
import { getPlayBook, sceneImages } from "@/play/scenes";
import { playGoodnight, unlockAudio } from "@/play/sounds";
import { createSceneView } from "@/play/views";

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`插图加载失败：${src}`));
    img.src = src;
  });
}

/** Milliseconds of the fade to dark between scenes. */
const FADE_MS = 350;

/**
 * Full-screen interactive reader. Scenes never move on by themselves (except the moment the
 * flashlight is found), so there is time to talk.
 *
 * In the address, `?scene=3` opens at scene 3 and `?debug` shows sliders for tuning the light.
 */
export function PlayViewer({ id }: { id: string }) {
  const book = getPlayBook(id)!;
  const [pw, ph] = book.picture;

  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewRef = useRef<SceneView | null>(null);
  const pressed = useRef(false);
  const startedRef = useRef(false);

  const [images, setImages] = useState<Images | null>(null);
  const [loaded, setLoaded] = useState(0);
  const [loadError, setLoadError] = useState("");
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const [ended, setEnded] = useState(false);
  const [fading, setFading] = useState(false);
  const [tipOpen, setTipOpen] = useState(true);
  const [debug, setDebug] = useState(false);
  const [params, setParams] = useState<LightParams>(DEFAULT_PARAMS);
  const paramsRef = useRef(params);
  paramsRef.current = params;

  const scene = book.scenes[index];
  const last = index === book.scenes.length - 1;
  const textTop = scene.textAt === "top";
  // The end page's tip is a question for after the story, so it stays.
  const tip = done ? (scene.afterTip ?? (scene.kind === "end" ? scene.parentTip : undefined)) : scene.parentTip;

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setDebug(q.has("debug"));
    const n = Number(q.get("scene"));
    if (n >= 1 && n <= book.scenes.length) setIndex(n - 1);
  }, [book.scenes.length]);

  // Load every painting up front so turning to the next scene never waits.
  useEffect(() => {
    let cancelled = false;
    const srcs = [...new Set(book.scenes.flatMap(sceneImages))];
    Promise.all(
      srcs.map((src) =>
        loadImage(src).then((img) => {
          if (!cancelled) setLoaded((n) => n + 1);
          return [src, img] as const;
        }),
      ),
    )
      .then((pairs) => !cancelled && setImages(new Map(pairs)))
      .catch((e: Error) => !cancelled && setLoadError(e.message));
    return () => {
      cancelled = true;
    };
  }, [book]);
  const total = new Set(book.scenes.flatMap(sceneImages)).size;

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = boxRef.current;
    if (!images || !canvas || !box) return;

    const onDone = () => {
      setDone(true);
      // A new tip for after: show it even if the one before was closed.
      if (book.scenes[index].afterTip) setTipOpen(true);
    };
    const view = createSceneView(book.scenes[index], canvas, images, paramsRef.current, { onDone });
    viewRef.current = view;
    if (startedRef.current) view.enter();

    const fit = () => {
      const r = box.getBoundingClientRect();
      view.resize(r.width, r.height, window.devicePixelRatio || 1);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);

    let prev = performance.now();
    let raf = requestAnimationFrame(function loop(now) {
      view.tick(Math.min(0.05, (now - prev) / 1000));
      prev = now;
      raf = requestAnimationFrame(loop);
    });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      view.leave();
      viewRef.current = null;
    };
  }, [images, index, book]);

  useEffect(() => {
    viewRef.current?.setParams(params);
  }, [params]);

  const next = useCallback(() => {
    if (last) {
      setEnded(true);
      return;
    }
    setFading(true);
    setTimeout(() => {
      setIndex((i) => i + 1);
      setDone(false);
      setTipOpen(true);
      setFading(false);
    }, FADE_MS);
  }, [last]);

  // Finding the flashlight in the dark is the one moment that moves on by itself: it switches on.
  useEffect(() => {
    if (!done || scene.kind !== "grope") return;
    const t = setTimeout(next, 1300);
    return () => clearTimeout(t);
  }, [done, scene.kind, next]);

  function start() {
    unlockAudio();
    startedRef.current = true;
    setStarted(true);
    viewRef.current?.enter();
    document.documentElement.requestFullscreen?.().catch(() => {});
  }

  function again() {
    viewRef.current?.reset();
    setDone(false);
  }

  function fromTheStart() {
    setEnded(false);
    setFading(true);
    setTimeout(() => {
      setIndex(0);
      setDone(false);
      setTipOpen(true);
      setFading(false);
    }, FADE_MS);
  }

  function goodnight() {
    playGoodnight();
    setEnded(true);
  }

  function at(e: PointerEvent<HTMLDivElement>): [number, number] | null {
    const canvas = canvasRef.current;
    if (!canvas || !startedRef.current) return null;
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  }

  const label = "text-[clamp(0.85rem,1.8cqw,1.2rem)]";

  return (
    <div className="fixed inset-0 z-50 flex select-none items-center justify-center overflow-hidden overscroll-none bg-[#05070f]">
      <div
        ref={boxRef}
        className="relative"
        style={{
          width: `min(100vw, calc(100dvh * ${pw / ph}))`,
          aspectRatio: `${pw} / ${ph}`,
          containerType: "inline-size",
          touchAction: "none",
          WebkitTouchCallout: "none",
        }}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          const p = at(e);
          if (!p) return;
          pressed.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          viewRef.current?.press(p[0], p[1]);
        }}
        onPointerMove={(e) => {
          const p = at(e);
          if (p && (pressed.current || e.pointerType === "mouse")) viewRef.current?.move(p[0], p[1], true);
        }}
        onPointerUp={(e) => {
          pressed.current = false;
          viewRef.current?.lift();
          if (e.pointerType !== "mouse") viewRef.current?.release();
        }}
        onPointerCancel={() => {
          pressed.current = false;
          viewRef.current?.lift();
          viewRef.current?.release();
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") viewRef.current?.release();
        }}
      >
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        {started && (
          <div
            className={`pointer-events-none absolute inset-x-0 from-black/70 via-black/30 to-transparent px-[7%] ${
              textTop ? "top-0 bg-gradient-to-b pb-[9%] pt-[3%]" : "bottom-0 bg-gradient-to-t pb-[4%] pt-[9%]"
            }`}
          >
            <p
              key={`${index}-${done && scene.text.after !== scene.text.before ? "after" : "before"}`}
              className="whitespace-pre-line text-center font-serif text-[clamp(1rem,3cqw,2.4rem)] font-bold leading-relaxed tracking-wider text-white drop-shadow animate-[playtext_.7s_ease]"
            >
              {done ? scene.text.after : scene.text.before}
            </p>
            <div className="mt-[1.5%] flex justify-center gap-1.5">
              {book.scenes.map((s, i) => (
                <span key={s.id} className={`h-1.5 rounded-full transition-all ${i === index ? "w-5 bg-amber-200/90" : "w-1.5 bg-white/30"}`} />
              ))}
            </div>
          </div>
        )}

        {/* Taps go through the tip to the picture; only its ✕ takes them. */}
        {started && tipOpen && tip && (
          <div
            key={`tip-${index}-${tip}`}
            className={`pointer-events-none absolute ${textTop ? "bottom-[4%]" : "top-[3%]"} ${
              scene.tipAt === "right" ? "right-[3%] max-w-[45%]" : "left-1/2 max-w-[72%] -translate-x-1/2"
            } flex w-max items-center gap-2 rounded-full bg-black/45 py-1.5 pl-4 pr-1.5 text-[clamp(0.75rem,1.6cqw,1rem)] text-amber-100/90 backdrop-blur-sm`}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <span>
              <b className="mr-1.5 font-medium text-amber-200">家长提示</b>
              {tip}
            </span>
            <button
              aria-label="关闭提示"
              onClick={() => setTipOpen(false)}
              className="pointer-events-auto h-7 w-7 shrink-0 rounded-full text-amber-100/70 hover:bg-white/10"
            >
              ✕
            </button>
          </div>
        )}

        {started && done && scene.kind !== "grope" && (
          <div
            key={`after-${index}`}
            className="absolute inset-0 opacity-0 animate-[playtext_.6s_ease_.9s_forwards] pointer-events-none"
          >
            {(scene.kind === "door" || scene.kind === "reveal") && (
              <button
                onClick={again}
                onPointerDown={(e) => e.stopPropagation()}
                className={`pointer-events-auto absolute right-[3%] top-[4%] rounded-full bg-black/45 px-4 py-1.5 ${label} text-white/90 backdrop-blur-sm active:scale-95`}
              >
                {scene.kind === "door" ? "再来一次" : "再照一次"}
              </button>
            )}
            {last ? (
              <button
                onClick={goodnight}
                onPointerDown={(e) => e.stopPropagation()}
                className="pointer-events-auto absolute right-[3%] top-1/2 -translate-y-1/2 rounded-full bg-amber-300 px-[3%] py-[1.5%] text-[clamp(1rem,2.4cqw,1.6rem)] font-bold text-[#2a2140] shadow-[0_0_30px_rgba(255,214,120,0.5)] active:scale-95"
              >
                {book.finale ?? "晚安"}
              </button>
            ) : (
              <button
                aria-label="下一页"
                onClick={next}
                onPointerDown={(e) => e.stopPropagation()}
                className="pointer-events-auto absolute right-[2.5%] top-1/2 flex aspect-square w-[7%] min-w-12 -translate-y-1/2 items-center justify-center rounded-full bg-amber-300 text-[clamp(1.2rem,3cqw,2.2rem)] font-bold text-[#2a2140] shadow-[0_0_30px_rgba(255,214,120,0.5)] active:scale-95"
              >
                →
              </button>
            )}
          </div>
        )}

        {!started && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-[3%] bg-black/45" onPointerDown={(e) => e.stopPropagation()}>
            <p className="font-serif text-[clamp(1.4rem,4.2cqw,3rem)] font-bold tracking-wider text-white drop-shadow">{book.title}</p>
            {loadError ? (
              <p className="rounded-full bg-black/50 px-5 py-2 text-amber-100">{loadError}</p>
            ) : (
              <button
                onClick={start}
                disabled={!images}
                className="rounded-full bg-amber-300 px-[4%] py-[1.6%] text-[clamp(1rem,2.6cqw,1.8rem)] font-bold text-[#2a2140] shadow-[0_0_40px_rgba(255,214,120,0.55)] transition active:scale-95 disabled:opacity-60"
              >
                {images ? "点一下，开始讲故事" : `正在准备插图… ${loaded}/${total}`}
              </button>
            )}
            <p className="text-[clamp(0.75rem,1.6cqw,1rem)] text-white/65">{book.howTo}</p>
          </div>
        )}

        {ended && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-[4%] bg-[#0d0f1f]/95 text-center animate-[playtext_.8s_ease]"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <p className="whitespace-pre-line font-serif text-[clamp(1.1rem,3cqw,2.2rem)] leading-relaxed text-amber-50/90">{book.dedication}</p>
            <p className="font-serif text-[clamp(1.6rem,5cqw,3.4rem)] text-amber-100">完</p>
            <div className="flex gap-3">
              <button onClick={fromTheStart} className={`rounded-full bg-amber-300 px-5 py-2 ${label} font-bold text-[#2a2140] active:scale-95`}>
                再讲一遍
              </button>
              <Link href={`/library/${book.id}`} className={`rounded-full bg-white/15 px-5 py-2 ${label} text-white/85`}>
                回到绘本
              </Link>
            </div>
          </div>
        )}

        <div
          className="pointer-events-none absolute inset-0 bg-[#05070f] transition-opacity"
          style={{ opacity: fading ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
        />
      </div>

      <Link
        href={`/library/${book.id}`}
        className="absolute left-3 top-3 rounded-full bg-white/10 px-3 py-1.5 text-sm text-white/70 backdrop-blur-sm hover:bg-white/20"
      >
        ← 回到绘本
      </Link>

      {debug && <TuningPanel params={params} onChange={setParams} view={viewRef} scene={`${index + 1} · ${scene.id}`} />}
    </div>
  );
}

/** Sliders for tuning the light on a real device; shown with `?debug` in the address. */
function TuningPanel({
  params,
  onChange,
  view,
  scene,
}: {
  params: LightParams;
  onChange: (p: LightParams) => void;
  view: React.RefObject<SceneView | null>;
  scene: string;
}) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setProgress(view.current?.progress ?? 0), 200);
    return () => clearInterval(id);
  }, [view]);

  const rows: { key: keyof LightParams; label: string; min: number; max: number; step: number }[] = [
    { key: "radius", label: "光圈大小", min: 0.05, max: 0.22, step: 0.005 },
    { key: "revealSeconds", label: "显形要照几秒", min: 0.4, max: 5, step: 0.1 },
    { key: "dim", label: "房间暗度", min: 0, max: 0.8, step: 0.05 },
  ];

  return (
    <div className="absolute bottom-3 left-3 w-64 rounded-xl bg-black/70 p-3 text-xs text-white/80 backdrop-blur" onPointerDown={(e) => e.stopPropagation()}>
      <div className="mb-2 text-white/60">场景 {scene}</div>
      {rows.map((r) => (
        <label key={r.key} className="mb-2 block">
          <span className="flex justify-between">
            <span>{r.label}</span>
            <span className="tabular-nums">{params[r.key].toFixed(r.step < 0.01 ? 3 : 2)}</span>
          </span>
          <input
            type="range"
            min={r.min}
            max={r.max}
            step={r.step}
            value={params[r.key]}
            onChange={(e) => onChange({ ...params, [r.key]: Number(e.target.value) })}
            className="w-full"
          />
        </label>
      ))}
      <div className="tabular-nums">显形进度：{Math.round(progress * 100)}%</div>
    </div>
  );
}
