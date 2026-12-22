import { notFound } from "next/navigation";
import { ChapterBookHome } from "@/components/ChapterBookHome";
import { LibraryViewer } from "@/components/LibraryViewer";
import { getLibraryBook, LIBRARY } from "@/library";
import { CHAPTER_BOOKS, getChapterBook } from "@/library/chapters";
import { chapterFile, loadChapter } from "@/lib/chapters";

export function generateStaticParams() {
  return [...LIBRARY, ...CHAPTER_BOOKS].map((b) => ({ id: b.id }));
}

export default async function LibraryBookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const chapters = getChapterBook(id);
  if (chapters) {
    const contents = Array.from({ length: chapters.chapters }, (_, i) => {
      const { title, term, minutes } = loadChapter(id, chapterFile(i + 1));
      return { title, term, minutes };
    });
    return <ChapterBookHome id={id} contents={contents} />;
  }
  if (!getLibraryBook(id)) notFound();
  return <LibraryViewer id={id} />;
}
