"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CastBrowser, CharacterModal, type WorkbenchBook } from "./CastBrowser";
import { api, BriefForm, castImageUrl, Notice, pictureOf, type BriefData, type CastSummary } from "./ui";

type BookRow = WorkbenchBook & { ages: [number, number]; updated: number };
type Tab = "books" | "cast";

/** The workbench home: the books in workbench/, the form for a new one, and the character and world library. */
export function StoryHome() {
  const router = useRouter();
  const [data, setData] = useState<{ books: BookRow[]; cast: CastSummary } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("books");
  // The new-book form, prefilled when started from a character or world card. `n` remounts the form.
  const [draft, setDraft] = useState<{ n: number; brief: BriefData } | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    api<{ books: BookRow[]; cast: CastSummary }>("/api/dev/story").then(setData, (e) => setError(e.message));
    if (location.hash === "#cast") setTab("cast");
  }, []);

  const switchTab = (t: Tab) => {
    setTab(t);
    history.replaceState(null, "", t === "cast" ? "#cast" : location.pathname);
  };

  function startBook(characterId: string | null, worldId?: string) {
    if (!data) return;
    const first = data.cast.characters.find((c) => c.worldId === worldId) ?? data.cast.characters[0];
    setDraft((d) => ({
      n: (d?.n ?? 0) + 1,
      brief: { id: "", theme: "", ages: [2, 4], characters: characterId ? [characterId] : first ? [first.id] : [], world: worldId },
    }));
    switchTab("books");
    setTimeout(() => document.getElementById("new-book")?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  const tabClass = (t: Tab) =>
    `rounded-full px-4 py-2 text-sm transition ${tab === t ? "bg-stone-800 text-white" : "text-stone-600 hover:bg-stone-100"}`;

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <header className="space-y-2">
        <h1 className="font-serif text-2xl">故事工作台</h1>
        <p className="text-sm text-stone-600">
          选角色和世界、写一句主题 → Claude 写分镜稿 → 对照四条规则检查 → 导出 → 用 Gemini 一页页出图。每本书存在仓库的
          <code className="mx-1 rounded bg-stone-100 px-1">workbench/书的id/</code>里。
        </p>
      </header>

      <nav className="flex gap-1">
        <button type="button" className={tabClass("books")} onClick={() => switchTab("books")}>
          我的书{data ? ` ${data.books.length}` : ""}
        </button>
        <button type="button" className={tabClass("cast")} onClick={() => switchTab("cast")}>
          角色与世界观{data ? ` ${data.cast.characters.length}` : ""}
        </button>
      </nav>

      {error && <Notice kind="error">{error}</Notice>}
      {!data && !error && <p className="text-sm text-stone-500">读取中…</p>}

      {data && tab === "cast" && <CastBrowser cast={data.cast} workbench={data.books} onStartBook={startBook} />}

      {data && tab === "books" && (
        <>
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl">已有的书</h2>
              {!draft && (
                <button onClick={() => startBook(null, data.cast.worlds[0]?.id)} className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white">
                  ＋ 新建一本
                </button>
              )}
            </div>
            {!data.books.length && <p className="text-sm text-stone-500">还没有书。</p>}
            <ul className="grid gap-3 sm:grid-cols-2">
              {data.books.map((b) => {
                const chars = b.characters.map((id) => data.cast.characters.find((c) => c.id === id)).filter(Boolean);
                const world = data.cast.worlds.find((w) => w.id === b.world);
                return (
                  <li key={b.id}>
                    <Link href={`/dev/story/${b.id}`} className="block space-y-2 rounded-xl bg-white p-4 ring-1 ring-stone-200 transition hover:ring-accent">
                      <div>
                        <p className="font-serif text-lg">{b.title ? `《${b.title}》` : "（还没写）"}</p>
                        <p className="text-sm text-stone-600">{b.theme}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        {chars.map((c) => {
                          const pic = c && pictureOf(c);
                          return pic ? (
                            <img key={c.id} src={castImageUrl(pic)} title={c.name} alt={c.name} loading="lazy" className="h-7 w-7 rounded-full object-cover ring-2 ring-white" />
                          ) : null;
                        })}
                        <span className="ml-1 text-xs text-stone-500">
                          {chars.map((c) => c?.name).join("、")}
                          {world ? ` · ${world.name}` : ""}
                        </span>
                      </div>
                      <p className="text-xs text-stone-400">
                        {b.id} · {b.ages?.join("–")} 岁 · {new Date(b.updated).toLocaleString("zh-CN")}
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
          {draft && (
            <section id="new-book" className="space-y-4 rounded-xl bg-white p-5 ring-1 ring-stone-200">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl">新建一本</h2>
                <button type="button" onClick={() => setDraft(null)} className="text-sm text-stone-400 hover:text-stone-700">
                  取消
                </button>
              </div>
              <BriefForm
                key={draft.n}
                initial={draft.brief}
                cast={data.cast}
                isNew
                submitLabel="建好，下一步写故事"
                onShowCharacter={setOpen}
                onSubmit={async (brief) => {
                  await api("/api/dev/story", { brief });
                  router.push(`/dev/story/${brief.id}`);
                }}
              />
            </section>
          )}
        </>
      )}

      {data && open && <CharacterModal id={open} cast={data.cast} workbench={data.books} onClose={() => setOpen(null)} onShowCharacter={setOpen} />}
    </main>
  );
}
