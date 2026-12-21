import { notFound } from "next/navigation";
import { CastHome } from "./CastHome";

export const metadata = { title: "角色与世界观（开发用）" };

/** Development tool: every character and world card in src/cast, with its pictures and what is still a guess. */
export default function CastPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <CastHome />;
}
