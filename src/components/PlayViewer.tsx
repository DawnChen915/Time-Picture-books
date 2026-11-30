"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { DEFAULT_PARAMS, FlashlightRenderer, type LightParams } from "@/play/flashlight";
import { getPlayBook } from "@/play/scenes";
import { playChime, playClick, playRustle, unlockAudio } from "@/play/sounds";

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`插图加载失败：${src}`));
    img.src = src;
  });
}

/**
 * Full-screen interactive reader: the finger is the flashlight. Add `?debug` to the address for
 * sliders that tune the light while testing on a tablet.
 */
export function PlayViewer({ id }: { id: string }) {
  const book = getPlayBook(id)!;
  const scene = book.scenes[0];
  const [pw, ph] = scene.picture;

  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<FlashlightRenderer | null>(null);
  const pressed = useRef(false);

  const [images, setImages] = useState<{ dark: HTMLImageElement; lit: HTMLImageElement } | null>(null);
  const [loadError, setLoadError] = useState("");
  const [started, setStarted] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [tipOpen, setTipOpen] = useState(true);
  const [debug, setDebug] = useState(false);
  const [params, setParams] = useState<LightParams>(DEFAULT_PARAMS);
  const paramsRef = useRef(params);
  paramsRef.current = params;

  useEffect(() => {
    setDebug(new URLSearchParams(window.location.search).has("debug"));
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([loadImage(scene.dark), loadImage(scene.lit)])
      .then(([dark, lit]) => !cancelled && setImages({ dark, lit }))
      .catch((e: Error) => !cancelled && setLoadError(e.message));
    return () => {
      cancelled = true;
    };
  }, [scene]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = boxRef.current;
    if (!images || !canvas || !box) return;

    const renderer = new FlashlightRenderer(canvas, scene, images.dark, images.lit, paramsRef.current, {
      onTargetRevealed: () => {
        playClick();
        playRustle(0.08);
        playChime(0.35);
      },
      onSceneRevealed: () => setRevealed(true),
    });
    rendererRef.current = renderer;

    const fit = () => {
      const r = box.getBoundingClientRect();
      renderer.resize(r.width, r.height, window.devicePixelRatio || 1);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);

    let last = performance.now();
    let raf = requestAnimationFrame(function loop(now) {
      renderer.tick(Math.min(0.05, (now - last) / 1000));
      last = now;
      raf = requestAnimationFrame(loop);
    });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      rendererRef.current = null;
    };
  }, [images, scene]);

  useEffect(() => {
    rendererRef.current?.setParams(params);
  }, [params]);

  function start() {
    unlockAudio();
    playClick();
    rendererRef.current?.switchOn();
    setStarted(true);
    document.documentElement.requestFullscreen?.().catch(() => {});
  }

  function again() {
    rendererRef.current?.reset();
    setRevealed(false);
    playClick();
  }

  function aimAt(e: PointerEvent<HTMLDivElement>) {
    const canvas = canvasRef.current;
    if (!canvas || !started) return;
    const r = canvas.getBoundingClientRect();
    rendererRef.current?.pointTo((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  }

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
          pressed.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          aimAt(e);
        }}
        onPointerMove={(e) => {
          if (pressed.current || e.pointerType === "mouse") aimAt(e);
        }}
        onPointerUp={() => (pressed.current = false)}
        onPointerCancel={() => (pressed.current = false)}
      >
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        {started && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-[7%] pb-[3%] pt-[9%]">
            <p
              key={revealed ? "after" : "before"}
              className="whitespace-pre-line text-center font-serif text-[clamp(1rem,3cqw,2.4rem)] font-bold leading-relaxed tracking-wider text-white drop-shadow animate-[playtext_.7s_ease]"
            >
              {revealed ? scene.text.after : scene.text.before}
            </p>
          </div>
        )}

        {started && !revealed && tipOpen && scene.parentTip && (
          <div
            className="absolute left-[2%] top-[3%] flex max-w-[60%] items-center gap-2 rounded-full bg-black/45 py-1.5 pl-4 pr-1.5 text-[clamp(0.75rem,1.6cqw,1rem)] text-amber-100/90 backdrop-blur-sm"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <span>
              <b className="mr-1.5 font-medium text-amber-200">家长提示</b>
              {scene.parentTip}
            </span>
            <button aria-label="关闭提示" onClick={() => setTipOpen(false)} className="h-7 w-7 shrink-0 rounded-full text-amber-100/70 hover:bg-white/10">
              ✕
            </button>
          </div>
        )}

        {!started && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-[3%] bg-black/30" onPointerDown={(e) => e.stopPropagation()}>
            <p className="font-serif text-[clamp(1.2rem,3.6cqw,2.6rem)] font-bold tracking-wider text-white drop-shadow">{book.title}</p>
            {loadError ? (
              <p className="rounded-full bg-black/50 px-5 py-2 text-amber-100">{loadError}</p>
            ) : (
              <button
                onClick={start}
                disabled={!images}
                className="rounded-full bg-amber-300 px-[4%] py-[1.6%] text-[clamp(1rem,2.6cqw,1.8rem)] font-bold text-[#2a2140] shadow-[0_0_40px_rgba(255,214,120,0.55)] transition active:scale-95 disabled:opacity-50"
              >
                {images ? "点一下，打开手电筒" : "正在准备…"}
              </button>
            )}
            <p className="text-[clamp(0.75rem,1.6cqw,1rem)] text-white/60">手指按住屏幕，移到哪里，光就照到哪里</p>
          </div>
        )}

        {revealed && (
          <div
            className="absolute right-[3%] top-[4%] flex gap-2 opacity-0 animate-[playtext_.6s_ease_1.4s_forwards]"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <button onClick={again} className="rounded-full bg-amber-300 px-5 py-2 text-[clamp(0.85rem,1.8cqw,1.2rem)] font-bold text-[#2a2140] shadow-lg active:scale-95">
              再照一次
            </button>
          </div>
        )}
      </div>

      <Link
        href={`/library/${book.id}`}
        className="absolute left-3 top-3 rounded-full bg-white/10 px-3 py-1.5 text-sm text-white/70 backdrop-blur-sm hover:bg-white/20"
      >
        ← 回到绘本
      </Link>

      {debug && <TuningPanel params={params} onChange={setParams} renderer={rendererRef} />}
    </div>
  );
}

/** Sliders for tuning the light on a real device; shown with `?debug` in the address. */
function TuningPanel({
  params,
  onChange,
  renderer,
}: {
  params: LightParams;
  onChange: (p: LightParams) => void;
  renderer: React.RefObject<FlashlightRenderer | null>;
}) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setProgress(renderer.current?.progress ?? 0), 200);
    return () => clearInterval(id);
  }, [renderer]);

  const rows: { key: keyof LightParams; label: string; min: number; max: number; step: number }[] = [
    { key: "radius", label: "光圈大小", min: 0.05, max: 0.22, step: 0.005 },
    { key: "revealSeconds", label: "显形要照几秒", min: 0.4, max: 5, step: 0.1 },
    { key: "dim", label: "房间暗度", min: 0, max: 0.8, step: 0.05 },
  ];

  return (
    <div className="absolute bottom-3 left-3 w-64 rounded-xl bg-black/70 p-3 text-xs text-white/80 backdrop-blur" onPointerDown={(e) => e.stopPropagation()}>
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
