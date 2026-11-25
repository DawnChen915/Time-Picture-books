import { notFound } from "next/navigation";
import { ImportReceiver } from "./ImportReceiver";

export const metadata = { title: "导入插图（开发用）" };

/** Development tool: receives illustrations from a Gemini tab and saves them into public/library. */
export default function ImportPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <ImportReceiver />;
}
