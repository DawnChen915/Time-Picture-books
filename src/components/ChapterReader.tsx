"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { chapterName, getChapterBook } from "@/library/chapters";
import type { Block, Chapter } from "@/lib/chapters";
import { ChapterAudio } from "./ChapterAudio";
import { KnitScarf } from "./KnitScarf";
import { useReadingProgress } from "./useReadingProgress";

const SIZES = [
  { label: "小", className: "text-[1.1875rem]" },
  { label: "中", className: "text-[1.375rem]" },
  { label: "大", className: "text-[1.75rem]" },
];
const SIZE_KEY = "tpb-chapter-size";

/** "**…**" is the only inline markup the texts use. */
const inline = (text: string) => text.split(/\*\*(.+?)\*\*/).map((s, i) => (i % 2 ? <strong key={i}>{s}</strong> : s));

function Passage({ blocks, indent }: { blocks: Block[]; indent: boolean }) {
  return blocks.map((b, i) => {
    if (b.kind === "break")
      return (
        <svg key={i} viewBox="0 0 48 12" className="mx-auto my-[2em] block h-3 w-12" aria-hidden>
          <path d="M4 2L9 9L14 2M19 2L24 9L29 2M34 2L39 9L44 2" fill="none" stroke="#C4B3A1" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    if (b.kind === "picture")
      return (
        <figure key={i} className="my-[1.6em] sm:-mx-12">
          {/* The pictures fade out into white paper; multiplying makes that paper the page's own colour. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.src} alt={b.caption} width={1600} height={1067} loading="lazy" className="h-auto w-full mix-blend-multiply" />
        </figure>
      );
    return (
      <p key={i} className={indent ? "indent-[2em]" : "mt-[1em]"}>
        {inline(b.text)}
      </p>
    );
  });
}

/** One chapter to read or read aloud: the text, the evening's stretch of scarf, and the way on. */
export function ChapterReader({ id, number, chapter, nextTitle }: { id: string; number: number | "notes"; chapter: Chapter; nextTitle?: string }) {
  const book = getChapterBook(id)!;
  const { finish } = useReadingProgress(id);
  const [size, setSize] = useState(1);
  const [reachedEnd, setReachedEnd] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = Number(localStorage.getItem(SIZE_KEY) ?? 1);
    if (SIZES[saved]) setSize(saved);
  }, []);

  useEffect(() => {
    if (number === "notes" || !end.current) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setReachedEnd(true);
        finish(number);
        seen.disconnect();
      },
      { threshold: 0.6 },
    );
    seen.observe(end.current);
    return () => seen.disconnect();
  }, [number, finish]);

  const choose = (i: number) => {
    setSize(i);
    try {
      localStorage.setItem(SIZE_KEY, String(i));
    } catch {
      // Private mode: the size just isn't remembered.
    }
  };

  const band = number === "notes" ? null : book.scarf[number - 1];
  const last = number === book.chapters;

  return (
    <main className="mx-auto max-w-[40rem] px-6 pb-24 pt-8">
      <div className="flex items-center justify-between gap-4 text-sm text-stone-500">
        <Link href={`/library/${id}`} className="hover:text-stone-800">← {book.title}</Link>
        <div role="group" aria-label="字的大小" className="flex items-baseline gap-1">
          {SIZES.map((s, i) => (
            <button
              key={s.label}
              type="button"
              onClick={() => choose(i)}
              aria-pressed={size === i}
              className={`h-9 w-9 rounded-full ${size === i ? "bg-stone-200/80 font-medium text-stone-800" : "hover:text-stone-800"}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <article className={`font-story leading-[2] text-[#3a322d] ${SIZES[size].className}`}>
        <header className="mb-[2em] mt-[2.2em] text-center">
          {number !== "notes" && (
            <p className="text-[0.8em] text-stone-500">
              {chapterName(number)}
              {chapter.term && ` · ${chapter.term}`}
            </p>
          )}
          <h1 className="mt-1 text-balance font-serif text-[1.7em] font-bold leading-snug">{chapter.title}</h1>
          {chapter.audio && number !== "notes" && (
            <ChapterAudio {...chapter.audio} title={`${chapterName(number)} ${chapter.title}`} book={book.title} cover={`/library/${id}/cover.jpg`} onEnd={() => finish(number)} />
          )}
        </header>
        <Passage blocks={chapter.blocks} indent={number !== "notes"} />
      </article>

      {number !== "notes" && (
        <div ref={end} className="mt-16">
          {band && (
            <figure>
              <KnitScarf bands={book.scarf} upTo={number} knitting={reachedEnd} />
              <figcaption className="mt-4 text-center text-sm text-stone-500">
                {band.skipped ? "这一截，小狐狸没有织。" : `今晚织上去的：${band.label}。`}
              </figcaption>
            </figure>
          )}
        </div>
      )}

      {last && <p className="mt-16 whitespace-pre-line text-center font-story text-xl leading-9 text-stone-600">{book.dedication}</p>}

      <nav className="mt-14 flex flex-col items-center gap-4 text-center">
        {nextTitle && number !== "notes" && (
          <Link href={`/library/${id}/${number + 1}`} className="rounded-full bg-accent px-7 py-3 font-medium text-white hover:brightness-95">
            {chapterName(number + 1)}：{nextTitle}
          </Link>
        )}
        {last && (
          <Link href={`/library/${id}/notes`} className="rounded-full bg-accent px-7 py-3 font-medium text-white hover:brightness-95">
            书里这些事，是真的
          </Link>
        )}
        <Link href={`/library/${id}`} className="text-sm text-stone-500 hover:text-stone-800">
          {nextTitle ? "今天就读到这儿，回目录" : "回目录"}
        </Link>
      </nav>
    </main>
  );
}
