import type { Metadata } from "next";
import { ChapterReader } from "@/components/ChapterReader";
import { CHAPTER_BOOKS, chapterName, getChapterBook } from "@/library/chapters";
import { chapterFile, loadChapter } from "@/lib/chapters";

type Params = Promise<{ id: string; chapter: string }>;

// Every chapter is built ahead, so the text files are only needed at build time.
export const dynamicParams = false;

export function generateStaticParams() {
  return CHAPTER_BOOKS.flatMap((b) => [...Array.from({ length: b.chapters }, (_, i) => String(i + 1)), "notes"].map((chapter) => ({ id: b.id, chapter })));
}

const load = (id: string, chapter: string) => loadChapter(id, chapter === "notes" ? "notes" : chapterFile(Number(chapter)));

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id, chapter } = await params;
  const { title } = load(id, chapter);
  return { title: `${chapter === "notes" ? title : `${chapterName(Number(chapter))} ${title}`} · ${getChapterBook(id)!.title}` };
}

export default async function ChapterPage({ params }: { params: Params }) {
  const { id, chapter } = await params;
  const book = getChapterBook(id)!;
  const number = chapter === "notes" ? "notes" : Number(chapter);
  const nextTitle = number !== "notes" && number < book.chapters ? loadChapter(id, chapterFile(number + 1)).title : undefined;
  return <ChapterReader key={chapter} id={id} number={number} chapter={load(id, chapter)} nextTitle={nextTitle} />;
}
