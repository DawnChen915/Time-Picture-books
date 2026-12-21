import { notFound } from "next/navigation";
import { BookWorkbench } from "./BookWorkbench";

export const metadata = { title: "故事工作台（开发用）" };

export default async function StoryBookPage({ params }: { params: Promise<{ id: string }> }) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { id } = await params;
  return <BookWorkbench id={id} />;
}
