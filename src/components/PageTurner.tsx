"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { curlFrame, type Corner } from "./pageCurl";
import { PageStateContext, type PageState } from "./pageState";

export interface TurnerApi {
  /** Turn to page `target` (any distance: one page curls over to reveal it). */
  go: (target: number) => void;
  /** Turn `delta` pages from the current one. */
  step: (delta: number) => void;
}

/**
 * A turn between two pages: `top` (the lower index) lies on `under` and curls over to reveal it.
 * Progress 0 = `top` lies flat, 1 = turned all the way over (so `under` shows). Turning forward runs
 * 0→1 from the current page; turning back runs 1→0 with the previous page as `top`.
 */
type Turn = { top: number; under: number; corner: Corner };

type Drag = {
  id: number;
  x0: number;
  y0: number;
  /** 0 until the press moves far enough sideways to be a drag; then 1 = forward, -1 = back. */
  dir: 0 | 1 | -1;
  samples: { x: number; t: number }[];
};

/** px a press has to move before it counts as a drag (shorter is a tap). */
const DRAG_SLOP = 8;
/** px/ms: a flick at least this fast turns the page however short it was. */
const FLICK = 0.35;
/** Duration of a turn started by an arrow, a dot or the keyboard. */
const TURN_MS = 640;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (k: number) => 1 - (1 - k) ** 3;
const easeInOut = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/**
 * The 4:3 page with paper page turns: drag (finger or mouse) to curl the page over, let go halfway
 * and it falls back, flick and it turns. Arrows, dots and keys go through `apiRef`. With
 * prefers-reduced-motion the page just fades to the next one.
 *
 * Every frame of a turn is applied straight to the DOM (clip-path and transform on a few layers), not
 * through React state, so it stays smooth on phones. The current page and its neighbours stay mounted
 * (hidden), so their pictures are loaded before the turn starts. PageStateContext tells each page which of
 * these it is, so that pictures that move only play on the open page.
 */
export function PageTurner({
  totalPages,
  renderPage,
  apiRef,
  onIndexChange,
  immersive,
  className,
  style,
}: {
  totalPages: number;
  renderPage: (index: number) => ReactNode;
  apiRef: RefObject<TurnerApi | null>;
  onIndexChange: (index: number) => void;
  /** Full-screen reading: the page takes every touch gesture (no scrolling or zooming). */
  immersive: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [turn, setTurn] = useState<Turn | null>(null);

  const live = useRef({ totalPages, reduced, onIndexChange });
  useLayoutEffect(() => {
    live.current = { totalPages, reduced, onIndexChange };
  });

  const indexRef = useRef(0);
  const turnRef = useRef<Turn | null>(null);
  const geom = useRef({ p: 0, dy: 0 });
  const size = useRef({ w: 1, h: 1 });
  const anim = useRef<{ raf: number; to: number } | null>(null);
  /** Animation to run once React has mounted the layers of a turn started by go(). */
  const queued = useRef<number | null>(null);
  const drag = useRef<Drag | null>(null);

  const boxRef = useRef<HTMLDivElement>(null);
  const pageEls = useRef(new Map<number, HTMLDivElement>());
  const flapRef = useRef<HTMLDivElement>(null);
  const flapShadeRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const shadowStripRef = useRef<HTMLDivElement>(null);

  /** Draw the current frame of the turn. */
  const apply = useCallback(() => {
    const t = turnRef.current;
    const top = t && pageEls.current.get(t.top);
    const flap = flapRef.current;
    const shade = flapShadeRef.current;
    const shadow = shadowRef.current;
    const strip = shadowStripRef.current;
    if (!t || !top || !flap || !shade || !shadow || !strip) return;
    const { w, h } = size.current;
    const { p, dy } = geom.current;
    const f = curlFrame(w, h, t.corner, p, dy);
    const stripHeight = `${2 * Math.hypot(w, h)}px`;

    top.style.clipPath = f.stay;
    flap.style.clipPath = f.lifted;
    flap.style.transform = f.flap;
    shade.style.transform = f.fold;
    shade.style.width = `${f.depth}px`;
    shade.style.height = stripHeight;
    // The page underneath is in the shadow of the lifted paper, darkest mid-turn.
    shadow.style.clipPath = f.lifted;
    strip.style.transform = f.fold;
    strip.style.width = `${Math.min(f.depth, w * 0.2)}px`;
    strip.style.height = stripHeight;
    strip.style.opacity = String(Math.sqrt(Math.sin(Math.PI * clamp01(p))));
  }, []);

  const show = useCallback((i: number) => {
    indexRef.current = i;
    setIndex(i);
    live.current.onIndexChange(i);
  }, []);

  /** End the turn at progress `to` (1: `under` shows, 0: `top` lies flat). */
  const finish = useCallback(
    (to: number) => {
      const t = turnRef.current;
      if (!t) return;
      turnRef.current = null;
      show(to >= 1 ? t.under : t.top);
      setTurn(null);
    },
    [show],
  );

  const animateTo = useCallback(
    (to: number, ms?: number) => {
      const from = geom.current.p;
      const fromDy = geom.current.dy;
      // After a drag the paper keeps its momentum (ease out); a button turn eases in and out.
      const duration = ms ?? Math.min(520, Math.max(160, Math.abs(to - from) * 650));
      const ease = ms ? easeInOut : easeOut;
      const start = performance.now();
      const tick = (now: number) => {
        const k = Math.min(1, (now - start) / duration);
        const e = ease(k);
        geom.current = { p: from + (to - from) * e, dy: fromDy * (1 - e) };
        apply();
        if (k < 1) anim.current = { raf: requestAnimationFrame(tick), to };
        else {
          anim.current = null;
          finish(to);
        }
      };
      anim.current = { raf: requestAnimationFrame(tick), to };
    },
    [apply, finish],
  );

  /** Jump a running turn to its end, so the next one starts from a settled page. */
  const settle = useCallback(() => {
    if (anim.current) {
      cancelAnimationFrame(anim.current.raf);
      const to = anim.current.to;
      anim.current = null;
      finish(to);
    } else if (queued.current !== null) {
      const to = queued.current;
      queued.current = null;
      finish(to);
    }
  }, [finish]);

  const begin = useCallback((t: Turn, p: number) => {
    const box = boxRef.current;
    if (box) size.current = { w: box.clientWidth || 1, h: box.clientHeight || 1 };
    turnRef.current = t;
    geom.current = { p, dy: 0 };
    setTurn(t);
  }, []);

  const go = useCallback(
    (target: number) => {
      if (drag.current?.dir) return;
      settle();
      const cur = indexRef.current;
      const to = Math.max(0, Math.min(live.current.totalPages - 1, target));
      if (to === cur) return;
      if (live.current.reduced) return show(to);
      const forward = to > cur;
      queued.current = forward ? 1 : 0;
      begin(forward ? { top: cur, under: to, corner: "bottom" } : { top: to, under: cur, corner: "bottom" }, forward ? 0 : 1);
    },
    [settle, show, begin],
  );

  useLayoutEffect(() => {
    apiRef.current = {
      go,
      step: (delta) => {
        settle();
        go(indexRef.current + delta);
      },
    };
  }, [apiRef, go, settle]);

  // A turn's layers are mounted: draw its first frame before the browser paints, then animate.
  // When it ends, take the leftover clip off every page.
  useLayoutEffect(() => {
    for (const [i, el] of pageEls.current) if (!turn || i !== turn.top) el.style.clipPath = "";
    if (!turn) return;
    apply();
    if (queued.current !== null) {
      const to = queued.current;
      queued.current = null;
      animateTo(to, TURN_MS);
    }
  }, [turn, apply, animateTo]);

  useEffect(() => () => cancelAnimationFrame(anim.current?.raf ?? 0), []);

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (drag.current || anim.current || turnRef.current) return;
    drag.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dir: 0, samples: [{ x: e.clientX, t: e.timeStamp }] };
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x0;
    const dy = e.clientY - d.y0;
    if (!d.dir) {
      if (Math.abs(dx) < DRAG_SLOP && Math.abs(dy) < DRAG_SLOP) return;
      const cur = indexRef.current;
      const dir = dx < 0 ? 1 : -1;
      // Mostly vertical: leave it to the page scroll. Nothing to turn to: ignore.
      if (Math.abs(dy) > Math.abs(dx) || (dir === 1 && cur >= live.current.totalPages - 1) || (dir === -1 && cur <= 0)) {
        drag.current = null;
        return;
      }
      d.dir = dir;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // The pointer is already gone (lifted between events): the drag still ends on pointerup/cancel.
      }
      const rect = e.currentTarget.getBoundingClientRect();
      size.current = { w: rect.width || 1, h: rect.height || 1 };
      if (!live.current.reduced) {
        // Grab low on the page to lift the bottom corner, high to lift the top one.
        const corner: Corner = d.y0 - rect.top > rect.height / 2 ? "bottom" : "top";
        begin(dir === 1 ? { top: cur, under: cur + 1, corner } : { top: cur - 1, under: cur, corner }, dir === 1 ? 0 : 1);
      }
    }
    d.samples.push({ x: e.clientX, t: e.timeStamp });
    if (d.samples.length > 8) d.samples.shift();
    if (live.current.reduced) return;
    // The fold follows the finger: the corner travels twice as far.
    const moved = dx / size.current.w;
    geom.current = { p: d.dir === 1 ? clamp01(-moved) : clamp01(1 - moved), dy };
    apply();
  }

  function endDrag(e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.dir) return;
    const dx = e.clientX - d.x0;
    const recent = d.samples.filter((s) => e.timeStamp - s.t < 100);
    const first = recent[0] ?? d.samples[d.samples.length - 1];
    const dt = e.timeStamp - first.t;
    const speed = dt > 0 ? ((e.clientX - first.x) / dt) * -d.dir : 0; // px/ms in the turning direction
    const far = Math.abs(dx) / size.current.w;
    const turnIt = !cancelled && (speed > FLICK || (far > 0.5 && speed > -FLICK / 2));

    if (live.current.reduced) {
      if (!cancelled && (turnIt || far > 0.2)) show(indexRef.current + d.dir);
      return;
    }
    const forward = d.dir === 1;
    animateTo(forward === turnIt ? 1 : 0);
  }

  const mounted = new Set<number>();
  for (const i of [index - 1, index, index + 1]) if (i >= 0 && i < totalPages) mounted.add(i);
  if (turn) mounted.add(turn.top).add(turn.under);

  return (
    <div
      ref={boxRef}
      className={`relative isolate select-none overflow-hidden ${className ?? ""}`}
      style={{ containerType: "inline-size", touchAction: immersive ? "none" : "pan-y pinch-zoom", ...style }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => endDrag(e, false)}
      onPointerCancel={(e) => endDrag(e, true)}
      onDragStart={(e) => e.preventDefault()}
    >
      {[...mounted]
        .sort((a, b) => a - b)
        .map((i) => {
          const role = turn ? (i === turn.top ? "top" : i === turn.under ? "under" : "off") : i === index ? "flat" : "off";
          const state: PageState = reduced ? "still" : role === "flat" ? "open" : role === "off" ? "away" : "turning";
          return (
            <div
              key={i}
              ref={(el) => {
                if (el) pageEls.current.set(i, el);
                else pageEls.current.delete(i);
              }}
              aria-hidden={role === "off" || undefined}
              className={`absolute inset-0 ${role === "flat" && reduced ? "animate-[pagefade_.25s_ease]" : ""}`}
              style={{ zIndex: role === "top" ? 3 : 1, visibility: role === "off" ? "hidden" : undefined }}
            >
              <PageStateContext.Provider value={state}>{renderPage(i)}</PageStateContext.Provider>
            </div>
          );
        })}
      {turn && (
        <>
          <div ref={shadowRef} aria-hidden className="pointer-events-none absolute inset-0 z-[2]">
            <div
              ref={shadowStripRef}
              className="absolute left-0 top-0 origin-top-left"
              style={{ background: "linear-gradient(90deg, rgba(45,30,15,.5), rgba(45,30,15,.2) 35%, rgba(45,30,15,0))" }}
            />
          </div>
          {/* The back of the turning page: the same page mirrored across the fold, seen through cream paper. */}
          <div ref={flapRef} aria-hidden className="pointer-events-none absolute inset-0 z-[4] origin-top-left will-change-transform">
            {renderPage(turn.top)}
            <div className="absolute inset-0 bg-[#fbf5ea]/[.88]" />
            <div
              ref={flapShadeRef}
              className="absolute left-0 top-0 origin-top-left"
              style={{
                background:
                  "linear-gradient(90deg, rgba(90,60,30,.3), rgba(255,255,255,.6) 6%, rgba(255,255,255,.15) 30%, rgba(90,60,30,.06) 75%, rgba(90,60,30,.16))",
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}
