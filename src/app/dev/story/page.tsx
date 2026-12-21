import { notFound } from "next/navigation";
import { StoryHome } from "./StoryHome";

export const metadata = { title: "故事工作台（开发用）" };

/** Development tool: the story workbench (npm run story) with buttons instead of commands. */
export default function StoryPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <StoryHome />;
}
