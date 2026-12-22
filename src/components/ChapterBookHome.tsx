"use client";

import Link from "next/link";
import { chapterName, getChapterBook } from "@/library/chapters";
import { rangeLabel } from "@/lib/stages";
import { KnitSwatch } from "./KnitScarf";
import { useReadingProgress } from "./useReadingProgress";

export interface ContentsEntry {
  title: string;
  term?: string;
  minutes: number;
}

/** Title page and contents of a chapter book. The scarf beside the list is knitted as far as the reader has read. */
export function ChapterBookHome({ id, contents }: { id: string; contents: ContentsEntry[] }) {
  const book = getChapterBook(id)!;
  const { finished } = useReadingProgress(id);
  // Carry on after the furthest chapter read; once the last one is read, go back for any that were skipped.
  const furthest = Math.max(0, ...finished);
  const skipped = contents.findIndex((_, i) => !finished.includes(i + 1)) + 1;
  const next = furthest < contents.length ? furthest + 1 : skipped || 1;
  const all = !skipped;
  const Cover = book.cover;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <Link href="/#growing" className="text-sm text-stone-500 hover:text-stone-800">← 选绘本</Link>
      <div className="mt-6 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-8 lg:self-start">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl shadow-md">
            <Cover />
          </div>
          <h1 className="mt-6 font-serif text-4xl font-bold tracking-wide">{book.title}</h1>
          <p className="mt-4 leading-8 text-stone-600">{book.summary}</p>
          <p className="mt-3 text-sm leading-7 text-stone-500">
            适合 {rangeLabel(book.ages)}。{book.howToRead}
          </p>
          <Link href={`/library/${id}/${next}`} className="mt-6 inline-block rounded-full bg-accent px-7 py-3 font-medium text-white hover:brightness-95">
            {all ? "从头再读一遍" : finished.length === 0 ? "从第一章开始读" : `接着读${chapterName(next)}`}
          </Link>
        </div>

        <ol>
          {contents.map((c, i) => {
            const read = finished.includes(i + 1);
            return (
              <li key={c.title}>
                <Link href={`/library/${id}/${i + 1}`} className="group flex h-[4.75rem] items-center gap-5 sm:gap-7">
                  <span className="h-full w-14 shrink-0 sm:w-16">
                    <KnitSwatch band={book.scarf[i]} rows={10} knitted={read} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-stone-500">
                      {chapterName(i + 1)}
                      {c.term && ` · ${c.term}`}
                    </span>
                    <span className="mt-0.5 block font-serif text-xl font-bold group-hover:text-accent">{c.title}</span>
                  </span>
                  <span className="shrink-0 text-sm tabular-nums text-stone-500">{read ? "读过了" : `${c.minutes} 分钟`}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </main>
  );
}
