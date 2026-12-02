"use client";

import { useEffect, useState } from "react";
import { RECIPES, render, type Output } from "./recipes";

function load(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`加载失败：${src}`));
    // Fresh copies: the paintings may have just been replaced.
    img.src = `${src}?v=${Date.now()}`;
  });
}

interface Made {
  output: Output;
  canvas?: HTMLCanvasElement;
  preview?: string;
  error?: string;
  saved?: string;
}

/** Previews every composed picture of a book; "全部保存" writes them into public/library. */
export function ComposeSheet() {
  const [book, setBook] = useState("");
  const [made, setMade] = useState<Made[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const id = new URLSearchParams(location.search).get("book") ?? Object.keys(RECIPES)[0];
    setBook(id);
    const recipe = RECIPES[id];
    if (!recipe) return;
    const outputs = recipe();
    setMade(outputs.map((output) => ({ output })));
    outputs.forEach((output, i) => {
      Promise.all(output.from.map(load))
        .then((images) => {
          const canvas = render(output, images);
          const preview = canvas.toDataURL("image/jpeg", 0.8);
          setMade((m) => m.map((x, j) => (j === i ? { ...x, canvas, preview } : x)));
        })
        .catch((e: Error) => setMade((m) => m.map((x, j) => (j === i ? { ...x, error: e.message } : x))));
    });
  }, []);

  async function saveAll() {
    setSaving(true);
    for (let i = 0; i < made.length; i++) {
      const m = made[i];
      if (!m.canvas) continue;
      const png = m.output.path.endsWith(".png");
      const dataUrl = m.canvas.toDataURL(png ? "image/png" : "image/jpeg", 0.9);
      const res = await fetch("/api/dev/library-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: m.output.path, dataUrl }),
      });
      const json = (await res.json().catch(() => ({}))) as { bytes?: number; error?: string };
      setMade((all) => all.map((x, j) => (j === i ? { ...x, saved: res.ok ? `✓ ${Math.round((json.bytes ?? 0) / 1024)} KB` : `✗ ${json.error}` } : x)));
    }
    setSaving(false);
    document.title = "合成完成";
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center gap-4">
        <h1 className="font-serif text-2xl font-bold">合成静态版插图 · {book}</h1>
        <button
          id="save-all"
          onClick={saveAll}
          disabled={saving || made.some((m) => !m.canvas && !m.error)}
          className="rounded-full bg-amber-300 px-4 py-1.5 font-bold disabled:opacity-50"
        >
          {saving ? "正在保存…" : "全部保存"}
        </button>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
        {made.map((m) => (
          <figure key={m.output.path} className="overflow-hidden rounded-lg bg-stone-100">
            {m.preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={m.preview} alt="" className="w-full" />
            ) : (
              <div className="flex aspect-video items-center justify-center text-sm text-stone-500">{m.error ?? "正在合成…"}</div>
            )}
            <figcaption className="px-2 py-1 text-xs text-stone-600">
              {m.output.path} {m.saved}
            </figcaption>
          </figure>
        ))}
      </div>
    </main>
  );
}
