import { notFound } from "next/navigation";
import { PlayViewer } from "@/components/PlayViewer";
import { getPlayBook, PLAY_BOOKS } from "@/play/scenes";

export function generateStaticParams() {
  return PLAY_BOOKS.map((b) => ({ id: b.id }));
}

export default async function PlayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!getPlayBook(id)) notFound();
  return <PlayViewer id={id} />;
}
