/** Reads chapter books' text from content/<id>/ at build time. Server only. */
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

export type Block = { kind: "p"; text: string } | { kind: "break" } | { kind: "picture"; src: string; caption: string };

export interface Chapter {
  title: string;
  /** Solar term the chapter happens in. */
  term?: string;
  blocks: Block[];
  /** Minutes to read it aloud, at about 220 characters a minute. */
  minutes: number;
  /** Its recording, if there is one (scripts/narrate.mjs). */
  audio?: { src: string; minutes: number };
}

const read = (id: string, name: string) => readFileSync(path.join(process.cwd(), "content", id, `${name}.md`), "utf8").replace(/\r\n/g, "\n");

/**
 * A chapter is plain Markdown: "# title", an optional "节气：…" line, then paragraphs separated by blank
 * lines. "***" is a pause between scenes, "![caption](p01)" a picture from public/library/<id>/.
 */
export function loadChapter(id: string, name: string): Chapter {
  const chapter: Chapter = { title: "", blocks: [], minutes: 1 };
  let characters = 0;
  for (const part of read(id, name).split(/\n{2,}/).map((s) => s.trim()).filter(Boolean)) {
    const picture = part.match(/^!\[(.*)\]\((.+)\)$/);
    if (part.startsWith("# ")) chapter.title = part.slice(2).trim();
    else if (part.startsWith("节气：")) chapter.term = part.slice(3).trim();
    else if (part === "***") chapter.blocks.push({ kind: "break" });
    else if (picture) chapter.blocks.push({ kind: "picture", caption: picture[1], src: `/library/${id}/${picture[2]}.jpg` });
    else {
      chapter.blocks.push({ kind: "p", text: part });
      characters += part.length;
    }
  }
  chapter.minutes = Math.max(1, Math.round(characters / 220));
  const src = `/library/${id}/audio/${name}.mp3`;
  const file = path.join(process.cwd(), "public", src);
  // The recordings are 48 kbit/s throughout, so 6000 bytes are a second.
  if (existsSync(file)) chapter.audio = { src, minutes: Math.max(1, Math.round(statSync(file).size / 6000 / 60)) };
  return chapter;
}

export const chapterFile = (n: number) => String(n).padStart(2, "0");
