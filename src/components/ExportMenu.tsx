"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

type Kind = "pdf" | "zip" | "share";

const MENU_WIDTH = 256;

/**
 * "导出" button with a small menu: the whole book as a PDF, or as one JPEG per page (cover, pages,
 * dedication) in a ZIP. On phones that can share files, a third choice hands the pictures to the
 * system share sheet, where they can be saved to the photo album or sent to family.
 * Pages are drawn from `rootRef`'s off-screen copy of the book (see exportBook.ts).
 */
export function ExportMenu({ rootRef, title, canExport, hint }: { rootRef: RefObject<HTMLElement | null>; title: string; canExport: boolean; hint?: string }) {
  /** Open menu's left edge relative to the button, kept inside the screen (the toolbar wraps on phones). */
  const [menuLeft, setMenuLeft] = useState<number | null>(null);
  const open = menuLeft !== null;
  const setOpen = (o: boolean) => setMenuLeft(o ? placeMenu() : null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** Pictures rendered for sharing: shown in a sheet so the share starts from a fresh tap. */
  const [ready, setReady] = useState<File[] | null>(null);
  const [canShare, setCanShare] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  function placeMenu() {
    const r = wrap.current?.getBoundingClientRect();
    if (!r) return 0;
    const left = Math.min(Math.max(8, r.right - MENU_WIDTH), window.innerWidth - MENU_WIDTH - 8);
    return left - r.left;
  }

  useEffect(() => {
    try {
      const probe = new File([new Uint8Array([0xff])], "probe.jpg", { type: "image/jpeg" });
      setCanShare(matchMedia("(pointer: coarse)").matches && !!navigator.canShare?.({ files: [probe] }));
    } catch {
      setCanShare(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setMenuLeft(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuLeft(null);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function run(kind: Kind) {
    const root = rootRef.current;
    if (!root) return;
    setOpen(false);
    setError(null);
    setBusy("");
    try {
      const ex = await import("./exportBook");
      const progress = (done: number, total: number) => setBusy(`${done}/${total}`);
      if (kind === "pdf") await ex.exportBookPdf(root, title, progress);
      else {
        const files = await ex.renderBookImages(root, progress);
        if (kind === "zip") await ex.downloadImagesZip(files, title);
        else setReady(files);
      }
    } catch (err) {
      console.error(err);
      setError("导出没成功，请再试一次");
    } finally {
      setBusy(null);
    }
  }

  async function share(files: File[]) {
    try {
      await navigator.share({ files, title });
      setReady(null);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return; // closed the share sheet: keep the choice open
      const ex = await import("./exportBook");
      await ex.downloadImagesZip(files, title);
      setReady(null);
    }
  }

  async function zipReady(files: File[]) {
    const ex = await import("./exportBook");
    await ex.downloadImagesZip(files, title);
    setReady(null);
  }

  return (
    <div ref={wrap} className="relative">
      <button
        onClick={() => setOpen(!open)}
        disabled={!canExport || busy !== null}
        aria-haspopup="menu"
        aria-expanded={open}
        className="rounded-full bg-accent px-5 py-2 font-medium text-white disabled:opacity-50"
        title={canExport ? "" : hint}
      >
        {busy !== null ? `正在导出${busy ? ` ${busy}` : "…"}` : "导出 ▾"}
      </button>
      {error && <span className="absolute right-0 top-full mt-1 whitespace-nowrap text-xs text-red-600">{error}</span>}
      {open && (
        <div
          role="menu"
          className="absolute top-full z-30 mt-2 overflow-hidden rounded-2xl bg-white py-1.5 text-left shadow-lg ring-1 ring-stone-200"
          style={{ left: menuLeft, width: MENU_WIDTH }}
        >
          <MenuItem onClick={() => run("pdf")} label="PDF 文件" note="整本一个文件，适合打印" />
          <MenuItem onClick={() => run("zip")} label="图片（ZIP 打包）" note="每页一张 JPG，含封面和结尾页" />
          {canShare && <MenuItem onClick={() => run("share")} label="存到相册 / 发给家人" note="每页一张图片，用手机的分享面板" />}
        </div>
      )}
      {ready && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-4 sm:items-center" onClick={() => setReady(null)}>
          <div role="dialog" aria-label="图片已准备好" className="w-full max-w-sm rounded-3xl bg-white p-5 text-center shadow-xl" onClick={(e) => e.stopPropagation()}>
            <p className="font-medium text-stone-800">{ready.length} 张图片准备好了</p>
            <p className="mt-1 text-sm text-stone-500">在分享面板里选“存储图像”就能存进相册，也可以直接发给家人。</p>
            <button onClick={() => share(ready)} className="mt-4 w-full rounded-full bg-accent py-2.5 font-medium text-white">
              保存 / 分享图片
            </button>
            <button onClick={() => zipReady(ready)} className="mt-2 w-full rounded-full py-2.5 text-stone-600 ring-1 ring-stone-200">
              改为下载 ZIP
            </button>
            <button onClick={() => setReady(null)} className="mt-3 text-sm text-stone-400">
              取消
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuItem({ onClick, label, note }: { onClick: () => void; label: string; note: string }) {
  return (
    <button role="menuitem" onClick={onClick} className="block w-full px-4 py-2.5 text-left hover:bg-stone-50 focus:bg-stone-50 focus:outline-none">
      <span className="block font-medium text-stone-800">{label}</span>
      <span className="block text-xs text-stone-400">{note}</span>
    </button>
  );
}
