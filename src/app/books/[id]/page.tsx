import { ComingSoon } from "@/components/ComingSoon";
import { customBooksEnabled } from "@/lib/features";
import { notFound } from "next/navigation";
import { BookViewer } from "@/components/BookViewer";
import { publicBook } from "@/lib/publicBook";
import { publicFamily } from "@/lib/publicFamily";
import { loadBook, loadFamily } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  if (!customBooksEnabled()) return <ComingSoon title="定制绘本" />;
  const { id } = await params;
  const book = await loadBook(id).catch(() => null);
  const family = book && (await loadFamily(book.familyId));
  if (!book || !family) notFound();
  return <BookViewer initialBook={publicBook(book)} initialFamily={publicFamily(family)} />;
}
