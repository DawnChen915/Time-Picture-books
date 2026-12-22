/**
 * Server side of the story workbench web page (/dev/story): the same steps as `npm run story`
 * (scripts/workbench/ops.mjs) plus drawing pages with Gemini (scripts/workbench/gemini.mjs).
 * Development only: it reads and writes files in the repository.
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { CHARACTERS, WORLDS } from "@/cast";
import { getLibraryBook } from "@/library";
import { getChapterBook } from "@/library/chapters";
import * as ops from "../../scripts/workbench/ops.mjs";
import * as draw from "../../scripts/workbench/draw.mjs";
import { checkLogin, drawImage, geminiSetup, ratioOf } from "../../scripts/workbench/gemini.mjs";

// The workbench loads the cast by file path in Node; in Next.js it gets the imported library instead.
ops.provideCast({ characters: CHARACTERS, worlds: WORLDS });

export { ops, draw };

export function devOnly() {
  return process.env.NODE_ENV === "development" ? null : NextResponse.json({ error: "只在本地开发时能用（npm run dev）" }, { status: 404 });
}

export function errorResponse(err: unknown, status = 400) {
  const e = err as { message?: string; results?: unknown };
  return NextResponse.json({ error: e?.message ?? String(err), results: e?.results }, { status });
}

/**
 * The whole character and world library for the browser and the brief form, plus the library books
 * they appear in (title, summary, cover picture if there is one).
 */
export function castLibrary() {
  const ids = new Set([...CHARACTERS.flatMap((c) => c.books), ...WORLDS.flatMap((w) => w.books)]);
  const books: Record<string, { title: string; summary: string; cover: string | null }> = {};
  for (const id of ids) {
    const b = getLibraryBook(id) ?? getChapterBook(id);
    books[id] = {
      title: b?.title ?? `（找不到 ${id}）`,
      summary: b?.summary ?? "",
      cover: existsSync(path.resolve("public", "library", id, "cover.jpg")) ? `/library/${id}/cover.jpg` : null,
    };
  }
  return { characters: CHARACTERS, worlds: WORLDS, books };
}

type Result = { level: "error" | "warn"; rule: string; page: string | null; msg: string };

/** Everything the book page shows. Each part that fails carries its own error instead of failing the whole page. */
export async function bookState(id: string) {
  const brief = ops.readBriefRaw(id);
  if (!brief) return null;
  let briefError: string | null = null;
  try {
    const parsed = ops.readBrief(id);
    await ops.resolveCast(parsed);
  } catch (e) {
    briefError = (e as Error).message;
  }

  let board = null;
  let boardError: string | null = null;
  let results: Result[] = [];
  if (ops.hasBoard(id)) {
    try {
      board = ops.readBoard(id);
      if (!briefError) results = ops.check(board, ops.readBrief(id));
    } catch (e) {
      boardError = (e as Error).message;
    }
  }

  let drawing = null;
  let drawError: string | null = null;
  try {
    const book = await draw.loadBook(id);
    if (book) {
      const drafts = draw.listDrafts(id);
      const picked = new Set(draw.pickedPages(id));
      drawing = {
        title: book.title as string,
        references: draw.referenceFiles(book).map((f: string) => ({ file: f, exists: existsSync(draw.referencePath(id, f)) })),
        pages: Object.keys(book.pages).map((page) => ({
          page,
          size: draw.sizeOf(book, page) as string,
          prompt: draw.promptFor(book, page) as string,
          pagePrompt: draw.specFor(book, page).prompt as string,
          drafts: ((drafts as Record<string, string[]>)[page] ?? []) as string[],
          picked: picked.has(page),
        })),
      };
    }
  } catch (e) {
    drawError = (e as Error).message;
  }

  const gemini = geminiSetup();
  return {
    id,
    brief,
    briefError,
    board,
    boardError,
    results,
    exported: { doc: board ? existsSync(path.resolve("docs", `${board.title}-分镜.md`)) : false, script: existsSync(draw.bookScript(id)) },
    drawing,
    drawError,
    hasClaudeKey: Boolean(process.env.ANTHROPIC_API_KEY),
    gemini: { provider: gemini.provider, project: gemini.project ?? null, model: gemini.model, login: gemini.login },
  };
}

/** Draw one page with Gemini and keep it as the next candidate in .drafts/<id>/. */
export async function drawPage(id: string, page: string) {
  const book = await draw.loadBook(id);
  if (!book) throw new Error("还没有出图脚本，先导出");
  if (!book.pages[page]) throw new Error(`出图脚本里没有 ${page} 这一页`);
  const files: string[] = draw.referenceFiles(book);
  const missing = files.filter((f) => !existsSync(draw.referencePath(id, f)));
  if (missing.length) throw new Error(`参考图找不到：${missing.join("、")}`);
  const prompt = draw.promptFor(book, page);
  const size = draw.sizeOf(book, page);
  const ratio = ratioOf(size);
  const r = await drawImage({ prompt, refs: files.map((f) => draw.referencePath(id, f)), ratio });
  const file = draw.saveDraft(id, page, r.image, { seconds: r.seconds, model: r.model, provider: r.provider, ratio, prompt });
  return { file, seconds: r.seconds };
}

export { checkLogin };
