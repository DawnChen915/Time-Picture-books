"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CastBrowser, type WorkbenchBook } from "../story/CastBrowser";
import { api, Notice, WorkbenchNav, type CastSummary } from "../story/ui";

/** The character and world library (src/cast): every world and character card, with pictures and open guesses. */
export function CastHome() {
  const router = useRouter();
  const [data, setData] = useState<{ books: WorkbenchBook[]; cast: CastSummary } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ books: WorkbenchBook[]; cast: CastSummary }>("/api/dev/story").then(setData, (e) => setError(e.message));
  }, []);

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <header className="space-y-2">
        <h1 className="font-serif text-2xl">角色与世界观</h1>
        <p className="text-sm text-stone-600">写新书时从这里挑角色和世界；角色卡上的设定会写进给 Claude 的提示词，设定图会带进每一页的出图。</p>
      </header>
      <WorkbenchNav current="cast" books={data?.books.length} characters={data?.cast.characters.length} />
      {error && <Notice kind="error">{error}</Notice>}
      {!data && !error && <p className="text-sm text-stone-500">读取中…</p>}
      {data && (
        <CastBrowser
          cast={data.cast}
          workbench={data.books}
          onStartBook={(character, world) => {
            const q = new URLSearchParams({ new: "1", ...(character ? { character } : {}), ...(world ? { world } : {}) });
            router.push(`/dev/story?${q}`);
          }}
        />
      )}
    </main>
  );
}
