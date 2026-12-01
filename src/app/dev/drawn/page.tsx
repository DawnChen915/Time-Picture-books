import { notFound } from "next/navigation";
import { DrawnSheet } from "./DrawnSheet";

export const metadata = { title: "代码画的绘本总览（开发用）" };

/** Development tool: every page of the SVG-drawn books on one screen, for checking the art side by side. */
export default function DrawnPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <DrawnSheet />;
}
