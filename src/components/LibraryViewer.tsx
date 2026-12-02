"use client";

import Link from "next/link";
import { getLibraryBook } from "@/library";
import { rangeLabel } from "@/lib/stages";
import { getPlayBook } from "@/play/scenes";
import { BookPageView, type PageContent } from "./BookPageView";
import { Flipbook } from "./Flipbook";
import { useSavedFamily } from "./useSavedFamily";

/** Reader for the ready-made books. Pictures are SVG drawn in the page, so there is nothing to wait for. */
export function LibraryViewer({ id }: { id: string }) {
  const book = getLibraryBook(id)!;
  const { family } = useSavedFamily();

  const content: PageContent = {
    title: book.title,
    subtitle: family ? `读给 ${family.childName} 听 · 适合 ${rangeLabel(book.ages)}` : `时光绘本 · 适合 ${rangeLabel(book.ages)}`,
    dedication: book.dedication,
    pages: book.pages,
    // Big type for the youngest readers (one short line a page); older books have longer sentences.
    large: book.ages[1] <= 3,
    lightCover: book.drawn || book.lightCover,
  };

  return (
    <Flipbook
      totalPages={book.pages.length + 2}
      fileName={`${book.title}.pdf`}
      canExport
      back={{ href: "/", label: "← 选绘本" }}
      status={
        <>
          <span>免费阅读 · {book.pages.length} 页</span>
          {/* Books with an interactive version (src/play/scenes.ts) can be played as well as read. */}
          {getPlayBook(book.id) && (
            <Link href={`/play/${book.id}`} className="rounded-full bg-amber-300 px-5 py-2 font-medium text-[#2a2140] hover:bg-amber-200">
              ▶ 互动版
            </Link>
          )}
        </>
      }
      renderPage={(index) => (
        <BookPageView
          content={content}
          index={index}
          picture={(slot) => {
            const Art = slot === 0 ? book.cover : book.pages[slot - 1].art;
            return <Art />;
          }}
        />
      )}
    />
  );
}
