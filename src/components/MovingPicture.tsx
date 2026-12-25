"use client";

import { useContext, useEffect, useRef, type MouseEvent } from "react";
import {
  playAhh,
  playBaa,
  playBrush,
  playClap,
  playClick,
  playCluck,
  playCroak,
  playDoor,
  playDrip,
  playFlush,
  playGurgle,
  playHoot,
  playKnock,
  playMeow,
  playMm,
  playMoo,
  playPlop,
  playPop,
  playQuack,
  playRumble,
  playShh,
  playSneeze,
  playSnore,
  playSparkle,
  playSpit,
  playSplash,
  playTweet,
  playWoof,
  unlockAudio,
} from "@/play/sounds";
import { PageStateContext, type PageState } from "./pageState";

/** What a tap on a page sets off; `again` starts the page over. */
type Hit = { sound: keyof typeof SOUNDS; bird?: number; soft?: boolean; delay?: number; splash?: number; low?: boolean; slow?: boolean; shine?: boolean; long?: boolean; again?: boolean };

/** The sounds a book.js can ask for. Nothing sounds until a tap. */
const SOUNDS = {
  chirp: (h: Hit) => playTweet(h.bird ?? 0, h.soft),
  sneeze: (h: Hit) => playSneeze(h.delay),
  pop: (h: Hit) => playPop(h.delay),
  splash: (h: Hit) => playSplash(h.delay),
  /** `splash`: how long after its croak the frog lands in the puddle. */
  frog: (h: Hit) => {
    playCroak(h.soft);
    if (h.splash) playSplash(h.splash);
  },
  cat: () => playMeow(),
  dog: () => playWoof(),
  sheep: () => playBaa(),
  cow: () => playMoo(),
  duck: (h: Hit) => playQuack(h.soft),
  hen: (h: Hit) => playCluck(h.soft),
  click: () => playClick(),
  brush: (h: Hit) => playBrush(h.slow),
  /** `low`: a big animal; `shine`: its teeth glint as well. */
  ahh: (h: Hit) => {
    playAhh(h.low);
    if (h.shine) playSparkle(0.35);
  },
  gurgle: (h: Hit) => playGurgle(h.low),
  spit: () => playSpit(),
  sparkle: () => playSparkle(),
  /** Three knocks; `low`: a big animal answers from inside. */
  knock: (h: Hit) => {
    playKnock();
    playMm(h.low, false, 2.3);
  },
  /** 嗯——; `long`: with all its might. */
  mm: (h: Hit) => playMm(h.low, h.long),
  rumble: () => playRumble(),
  plop: () => playPlop(),
  flush: () => playFlush(),
  clap: () => playClap(),
  shh: () => playShh(),
  /** `low`: a big animal. */
  snore: (h: Hit) => playSnore(h.low),
  hoot: () => playHoot(),
  drip: () => playDrip(),
  door: () => playDoor(),
};

/** One page of a book's motion.js. Times are in seconds, x and y in the page's own units (w × h). */
type MotionPage = {
  w: number;
  h: number;
  /** Draw the moment `t` after the page was opened; `clock` runs on across pages (clouds, breathing). */
  frame(c: CanvasRenderingContext2D, t: number, clock: number): void;
  tap(x: number, y: number, t: number): Hit | null;
};
type Motion = { open(name: string, width: number): MotionPage };

/** Still sharp on a large screen; at 1920 a small laptop graphics card dropped below 60 frames a second. */
const MAX_WIDTH = 1440;

const books = new Map<string, Promise<Motion>>();
/** The drawing code of a book, written by 代码绘本样张/剪纸绘本/build.mjs. Loaded once, when the book is opened. */
function loadMotion(book: string) {
  let m = books.get(book);
  if (!m) {
    m = import(/* webpackIgnore: true */ `/library/${book}/motion.js`) as Promise<Motion>;
    // Try again next time instead of keeping the failure.
    m.catch(() => books.delete(book));
    books.set(book, m);
  }
  return m;
}

/**
 * A page of a paper-cut book that moves. The still picture is always there; where the page is being read
 * (see PageStateContext) a canvas on top plays it. Before the page is opened the canvas waits on the first
 * moment, while the paper turns it holds still, and once the page is out of sight it goes back to the start.
 * Exports, the book list and readers who prefer reduced motion get the still picture only.
 */
export function MovingPicture({ book, name }: { book: string; name: string }) {
  const state = useContext(PageStateContext);
  return (
    <div className="relative h-full w-full">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/library/${book}/${name}.jpg`} alt="" className="h-full w-full object-cover" />
      {state !== "still" && <Stage book={book} name={name} state={state} />}
    </div>
  );
}

function Stage({ book, name, state }: { book: string; name: string; state: Exclude<PageState, "still"> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const page = useRef<MotionPage | null>(null);
  /** Seconds this page has been playing. */
  const time = useRef(0);
  const redraw = useRef(() => {});

  // Set the page up at the size it is shown at, and again when that changes (full screen, turning the phone).
  useEffect(() => {
    const canvas = ref.current!;
    let gone = false;
    let motion: Motion | null = null;
    redraw.current = () => page.current?.frame(canvas.getContext("2d")!, time.current, performance.now() / 1000);
    const fit = () => {
      const width = Math.min(MAX_WIDTH, Math.round(canvas.clientWidth * (window.devicePixelRatio || 1)));
      if (!motion || !width || (page.current && canvas.width === width)) return;
      const p = motion.open(name, width);
      canvas.width = width;
      canvas.height = Math.round((width * p.h) / p.w);
      page.current = p;
      redraw.current();
      canvas.style.opacity = "1";
    };
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);
    loadMotion(book)
      .then((m) => {
        if (gone) return;
        motion = m;
        fit();
      })
      // Without the drawing code the still picture simply stays.
      .catch((e) => console.error(`《${book}》的动画没有加载出来`, e));
    return () => {
      gone = true;
      ro.disconnect();
      page.current = null;
    };
  }, [book, name]);

  useEffect(() => {
    if (state === "away") {
      time.current = 0;
      redraw.current();
    }
    if (state !== "open") return;
    let prev = performance.now();
    let raf = requestAnimationFrame(function loop(now) {
      // A tab in the background gets no frames: go on from where it was.
      if (page.current) time.current += Math.min(0.1, Math.max(0, (now - prev) / 1000));
      prev = now;
      redraw.current();
      raf = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(raf);
  }, [state]);

  function onClick(e: MouseEvent<HTMLCanvasElement>) {
    const p = page.current;
    if (!p || state !== "open") return;
    // object-fit: cover — the picture is scaled to fill the box and trimmed evenly.
    const r = e.currentTarget.getBoundingClientRect();
    const k = Math.max(r.width / p.w, r.height / p.h);
    const hit = p.tap((e.clientX - r.left - r.width / 2) / k + p.w / 2, (e.clientY - r.top - r.height / 2) / k + p.h / 2, time.current);
    if (!hit) return;
    if (hit.again) time.current = 0;
    unlockAudio();
    SOUNDS[hit.sound]?.(hit);
  }

  return <canvas ref={ref} onClick={onClick} className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-200" />;
}
