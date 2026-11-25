"use client";

import { useEffect, useState } from "react";

/**
 * Gemini's page can't send requests to localhost (its CSP blocks it) and the in-app browser has no
 * popups, so images travel in the URL fragment instead: the Gemini tab navigates here with
 * `#tpb=<path>!<base64 jpeg>~<path>!<base64 jpeg>…`. The fragment never leaves this machine. Each
 * image is saved into public/library through the dev API, then the page goes back to Gemini.
 */
export function ImportReceiver() {
  const [log, setLog] = useState<{ path: string; ok: boolean; note: string }[]>([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const hash = location.hash;
    if (!hash.startsWith("#tpb=")) {
      setDone(true);
      return;
    }
    // Drop the image data from the address bar and history entry right away.
    history.replaceState(null, "", location.pathname);
    const items = hash
      .slice(5)
      .split("~")
      .map((entry) => entry.split("!"))
      .filter(([path, b64]) => path && b64);

    (async () => {
      let allOk = true;
      for (const [path, b64] of items) {
        const res = await fetch("/api/dev/library-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ path, dataUrl: `data:image/jpeg;base64,${b64}` }),
        }).catch(() => null);
        const json = res ? ((await res.json().catch(() => ({}))) as { bytes?: number; error?: string }) : { error: "连不上服务器" };
        allOk &&= Boolean(res?.ok);
        setLog((l) => [...l, { path, ok: Boolean(res?.ok), note: res?.ok ? `${Math.round((json.bytes ?? 0) / 1024)} KB` : (json.error ?? "失败") }]);
      }
      setDone(true);
      document.title = allOk ? `导入完成 ${items.length}` : "导入有失败";
      if (allOk && new URLSearchParams(location.search).get("stay") !== "1") setTimeout(() => history.back(), 800);
    })();
  }, []);

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-serif text-2xl font-bold">导入插图（开发用）</h1>
      <p className="mt-2 text-sm text-stone-500">{done ? "完成，正在返回…" : "正在保存到 public/library…"}</p>
      <ul className="mt-6 space-y-1 text-sm" id="tpb-log">
        {log.map((x, i) => (
          <li key={i} className={x.ok ? "text-emerald-700" : "text-red-600"}>
            {x.ok ? "✓" : "✗"} {x.path} · {x.note}
          </li>
        ))}
      </ul>
    </main>
  );
}
