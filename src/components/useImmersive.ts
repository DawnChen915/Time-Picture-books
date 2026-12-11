"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

type FsElement = HTMLElement & { webkitRequestFullscreen?: (options?: FullscreenOptions) => Promise<void> | void };
type FsDocument = Document & {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

const fullscreenElement = (doc: FsDocument) => doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;

/**
 * Immersive reading: `ref`'s element goes full screen with the Fullscreen API where the browser has one
 * (desktop, Android, iPad). Where it doesn't (iPhone Safari) or the request is refused, `immersive` is
 * still true and the reader covers the viewport with CSS instead. Esc, the browser's own exit and
 * `exit()` all leave it.
 */
export function useImmersive(ref: RefObject<HTMLElement | null>) {
  const [immersive, setImmersive] = useState(false);
  const native = useRef(false);

  const enter = useCallback(() => {
    setImmersive(true);
    const el = ref.current as FsElement | null;
    const doc = document as FsDocument;
    const request = el?.requestFullscreen ?? el?.webkitRequestFullscreen;
    if (!el || !request || !(doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled)) return;
    try {
      void Promise.resolve(request.call(el, { navigationUI: "hide" })).catch(() => {});
    } catch {
      // Refused (no user gesture, iframe without permission…): the CSS version is already showing.
    }
  }, [ref]);

  const exit = useCallback(() => {
    const doc = document as FsDocument;
    if (fullscreenElement(doc)) {
      const leave = doc.exitFullscreen ?? doc.webkitExitFullscreen;
      try {
        void Promise.resolve(leave?.call(doc)).catch(() => {});
      } catch {}
    }
    setImmersive(false);
  }, []);

  // Leaving full screen from the browser (Esc, back gesture, system bar) ends immersive reading too.
  useEffect(() => {
    const doc = document as FsDocument;
    const onChange = () => {
      if (fullscreenElement(doc)) native.current = true;
      else if (native.current) {
        native.current = false;
        setImmersive(false);
      }
    };
    doc.addEventListener("fullscreenchange", onChange);
    doc.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      doc.removeEventListener("fullscreenchange", onChange);
      doc.removeEventListener("webkitfullscreenchange", onChange);
      if (fullscreenElement(doc)) void Promise.resolve((doc.exitFullscreen ?? doc.webkitExitFullscreen)?.call(doc)).catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (!immersive) return;
    // Dark page behind the reader (iPhone's side bars in landscape show it) and no scrolling underneath.
    document.documentElement.classList.add("tpb-immersive");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") exit();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.classList.remove("tpb-immersive");
      window.removeEventListener("keydown", onKey);
    };
  }, [immersive, exit]);

  return { immersive, enter, exit };
}
