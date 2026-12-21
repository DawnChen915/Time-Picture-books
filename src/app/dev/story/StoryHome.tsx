"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, BriefForm, Notice, type BriefData, type CastSummary } from "./ui";

type BookRow = { id: string; theme: string; title: string | null; ages: [number, number]; updated: number };

/** The list of books in workbench/ and the form for a new one. */
export function StoryHome() {
  const router = useRouter();
  const [data, setData] = useState<{ books: BookRow[]; cast: CastSummary } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    api<{ books: BookRow[]; cast: CastSummary }>("/api/dev/story").then(setData, (e) => setError(e.message));
  }, []);

  const blank: BriefData = { id: "", theme: "", ages: [2, 4], characters: data?.cast.characters[0] ? [data.cast.characters[0].id] : [], world: data?.cast.worlds[0]?.id };

  return (
    <main className="mx-auto max-w-4xl space-y-8 p-6">
      <header className="space-y-2">
        <h1 className="font-serif text-2xl">故事工作台</h1>
        <p className="text-sm text-stone-600">
          选角色和世界、写一句主题 → Claude 写分镜稿 → 对照四条规则检查 → 导出 → 用 Gemini 一页页出图。每本书存在仓库的
          <code className="mx-1 rounded bg-stone-100 px-1">workbench/书的id/</code>里。
        </p>
      </header>
      {error && <Notice kind="error">{error}</Notice>}
      {!data && !error && <p className="text-sm text-stone-500">读取中…</p>}
      {data && (
        <>
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl">已有的书</h2>
              {!creating && (
                <button onClick={() => setCreating(true)} className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white">
                  ＋ 新建一本
                </button>
              )}
            </div>
            {!data.books.length && <p className="text-sm text-stone-500">还没有书。</p>}
            <ul className="grid gap-3 sm:grid-cols-2">
              {data.books.map((b) => (
                <li key={b.id}>
                  <Link href={`/dev/story/${b.id}`} className="block rounded-xl bg-white p-4 ring-1 ring-stone-200 transition hover:ring-accent">
                    <p className="font-serif text-lg">{b.title ? `《${b.title}》` : "（还没写）"}</p>
                    <p className="text-sm text-stone-600">{b.theme}</p>
                    <p className="mt-1 text-xs text-stone-400">
                      {b.id} · {b.ages?.join("–")} 岁 · {new Date(b.updated).toLocaleString("zh-CN")}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          {creating && (
            <section className="space-y-4 rounded-xl bg-white p-5 ring-1 ring-stone-200">
              <h2 className="font-serif text-xl">新建一本</h2>
              <BriefForm
                initial={blank}
                cast={data.cast}
                isNew
                submitLabel="建好，下一步写故事"
                onSubmit={async (brief) => {
                  await api("/api/dev/story", { brief });
                  router.push(`/dev/story/${brief.id}`);
                }}
              />
            </section>
          )}
        </>
      )}
    </main>
  );
}
