import { notFound } from "next/navigation";
import { ComposeSheet } from "./ComposeSheet";

export const metadata = { title: "合成静态版插图（开发用）" };

/**
 * Development tool: makes the pictures of a static book that are built from the interactive one's
 * paintings (fogged windows, food laid out on the blanket), with the same drawing code, and saves
 * them into public/library. `?book=foggy-window`.
 */
export default function ComposePage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <ComposeSheet />;
}
