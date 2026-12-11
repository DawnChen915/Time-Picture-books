"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ExportMenu } from "./ExportMenu";
import { PageTurner, type TurnerApi } from "./PageTurner";
import { useImmersive } from "./useImmersive";

/**
 * Reading shell shared by custom and ready-made books: paper page turns (drag, arrows, keyboard, page
 * dots), full-screen reading, and export as PDF or page images. `renderPage(i, forPdf)` draws page i;
 * the exported copy hides interactive bits like retry buttons.
 */
export function Flipbook({
  totalPages,
  renderPage,
  title,
  canExport,
  exportHint,
  status,
  banner,
  back = { href: "/", label: "← 返回" },
}: {
  totalPages: number;
  renderPage: (index: number, forPdf: boolean) => ReactNode;
  /** Book title, used for the exported file names. */
  title: string;
  canExport: boolean;
  exportHint?: string;
  /** Short progress text next to the export button. */
  status?: ReactNode;
  /** Shown between the toolbar and the page (avatars, errors…). */
  banner?: ReactNode;
  back?: { href: string; label: string };
}) {
  const [index, setIndex] = useState(0);
  const turner = useRef<TurnerApi>(null);
  const rootRef = useRef<HTMLElement>(null);
  const exportRoot = useRef<HTMLDivElement>(null);
  const { immersive, enter, exit } = useImmersive(rootRef);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") turner.current?.step(1);
      if (e.key === "ArrowLeft" || e.key === "PageUp") turner.current?.step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pageLabel = index === 0 ? "封面" : index === totalPages - 1 ? "完" : `${index} / ${totalPages - 2}`;

  return (
    <main
      ref={rootRef}
      className={
        immersive
          ? "fixed inset-0 z-50 flex touch-none select-none items-center justify-center bg-[#1b1714] p-2"
          : "mx-auto flex max-w-5xl flex-col px-4 py-6"
      }
    >
      {!immersive && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Link href={back.href} className="text-sm text-stone-500 hover:text-stone-800">
            {back.label}
          </Link>
          <div className="flex flex-wrap items-center gap-3 text-sm text-stone-500">
            {status}
            <ExportMenu rootRef={exportRoot} title={title} canExport={canExport} hint={exportHint} />
            <button
              onClick={enter}
              aria-label="全屏阅读"
              className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 font-medium text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50"
            >
              <FullscreenIcon />
              全屏
            </button>
          </div>
        </div>
      )}

      {!immersive && banner}

      <div
        className={immersive ? "relative" : "relative mx-auto w-full max-w-4xl"}
        // Full screen: as big as fits, 4:3, landscape or portrait.
        style={immersive ? { width: "min(100%, calc((100dvh - 1rem) * 4 / 3))" } : undefined}
      >
        <PageTurner
          totalPages={totalPages}
          renderPage={(i) => renderPage(i, false)}
          apiRef={turner}
          onIndexChange={setIndex}
          immersive={immersive}
          className={`aspect-[4/3] w-full ${immersive ? "rounded-lg shadow-2xl shadow-black/50" : "rounded-2xl shadow-xl ring-1 ring-stone-200"}`}
        />
        {!immersive && (
          <>
            <button
              aria-label="上一页"
              onClick={() => turner.current?.step(-1)}
              disabled={index === 0}
              className="absolute left-0 top-1/2 z-10 h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white text-xl shadow-md ring-1 ring-stone-200 disabled:opacity-0 xl:-translate-x-[130%]"
            >
              ‹
            </button>
            <button
              aria-label="下一页"
              onClick={() => turner.current?.step(1)}
              disabled={index === totalPages - 1}
              className="absolute right-0 top-1/2 z-10 h-11 w-11 -translate-y-1/2 translate-x-1/2 rounded-full bg-white text-xl shadow-md ring-1 ring-stone-200 disabled:opacity-0 xl:translate-x-[130%]"
            >
              ›
            </button>
          </>
        )}
      </div>

      {!immersive && (
        <div className="mt-5 flex justify-center gap-1.5">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              aria-label={i === 0 ? "封面" : i === totalPages - 1 ? "结尾" : `第 ${i} 页`}
              onClick={() => turner.current?.go(i)}
              className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-accent" : "w-2 bg-stone-300"}`}
            />
          ))}
        </div>
      )}

      {immersive && (
        // In landscape the controls sit beside the page; in portrait above and below it.
        <div className="pointer-events-none fixed inset-0 z-10 text-white">
          <span className="absolute left-[max(0.75rem,env(safe-area-inset-left))] top-[max(0.75rem,env(safe-area-inset-top))] rounded-full bg-black/40 px-3 py-1.5 text-sm tabular-nums text-white/90">
            {pageLabel}
          </span>
          <button
            onClick={exit}
            className="pointer-events-auto absolute right-[max(0.75rem,env(safe-area-inset-right))] top-[max(0.75rem,env(safe-area-inset-top))] flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-2 text-sm font-medium text-stone-800 shadow-lg hover:bg-white"
          >
            <span aria-hidden>✕</span> 退出全屏
          </button>
          <button
            aria-label="上一页"
            onClick={() => turner.current?.step(-1)}
            disabled={index === 0}
            className="pointer-events-auto absolute left-[max(0.75rem,env(safe-area-inset-left))] top-1/2 h-12 w-12 -translate-y-1/2 rounded-full bg-white/80 text-2xl text-stone-800 shadow-lg disabled:opacity-0 portrait:bottom-[max(1.25rem,env(safe-area-inset-bottom))] portrait:top-auto portrait:translate-y-0"
          >
            ‹
          </button>
          <button
            aria-label="下一页"
            onClick={() => turner.current?.step(1)}
            disabled={index === totalPages - 1}
            className="pointer-events-auto absolute right-[max(0.75rem,env(safe-area-inset-right))] top-1/2 h-12 w-12 -translate-y-1/2 rounded-full bg-white/80 text-2xl text-stone-800 shadow-lg disabled:opacity-0 portrait:bottom-[max(1.25rem,env(safe-area-inset-bottom))] portrait:top-auto portrait:translate-y-0"
          >
            ›
          </button>
          <p className="absolute inset-x-20 bottom-[max(2rem,calc(env(safe-area-inset-bottom)+0.75rem))] hidden text-center text-xs text-white/50 portrait:block">
            横过来看，画面更大
          </p>
        </div>
      )}

      {/* Off-screen copy of every page at a fixed size, used for PDF and image export. */}
      <div ref={exportRoot} aria-hidden className="pointer-events-none fixed left-[-20000px] top-0">
        {Array.from({ length: totalPages }, (_, i) => (
          <div key={i} data-pdf-page className="h-[900px] w-[1200px] overflow-hidden" style={{ containerType: "inline-size" }}>
            {renderPage(i, true)}
          </div>
        ))}
      </div>
    </main>
  );
}

function FullscreenIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden>
      <path d="M3 7.5V3h4.5M12.5 3H17v4.5M17 12.5V17h-4.5M7.5 17H3v-4.5" />
    </svg>
  );
}
