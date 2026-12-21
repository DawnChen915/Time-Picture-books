// 出图脚本 scripts/books/<id>.mjs 的读法：每页的完整提示词、参考图、候选图、选定。
// scripts/draw-book.mjs（OpenAI）和网页 /dev/story（Gemini）共用，所以两边拼出来的提示词一样。
//
// 候选图存在 .drafts/<id>/<页>-<号>.jpg（不进 git），选定的复制成 public/library/<id>/<页>.jpg。
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { castPrompt, referencesFor, worldPrompt } from "../../src/cast/prompt.mjs";

export const DEFAULT_SIZE = "1536x864";

export const bookScript = (bookId) => path.resolve("scripts", "books", `${bookId}.mjs`);
export const draftsDir = (bookId) => path.resolve(".drafts", bookId);
export const publicDir = (bookId) => path.resolve("public", "library", bookId);

/** 读 scripts/books/<id>.mjs。文件改过就重新读（网页一直开着时，重新导出后能看到新的提示词）。 */
export async function loadBook(bookId) {
  const file = bookScript(bookId);
  if (!existsSync(file)) return null;
  const url = `${pathToFileURL(file).href}?v=${statSync(file).mtimeMs}`;
  return (await import(/* webpackIgnore: true */ url)).default;
}

export const specFor = (book, page) => (typeof book.pages[page] === "string" ? { prompt: book.pages[page] } : book.pages[page]);
export const sizeOf = (book, page) => specFor(book, page).size ?? book.size ?? DEFAULT_SIZE;

/** 一页的完整提示词：画风 + 世界 + 角色 + 这一页。页里可以用自己的 characters 只描述其中几个角色。 */
export function promptFor(book, page) {
  const spec = specFor(book, page);
  const worldBlock = book.world ? worldPrompt(book.world) : "";
  return [book.style, worldBlock, castPrompt(spec.characters ?? book.characters ?? []), `这一页：${spec.prompt}`].filter(Boolean).join("\n\n");
}

/** 参考图（相对仓库根目录或书的文件夹的写法，原样返回）。 */
export function referenceFiles(book) {
  return book.references ?? referencesFor({ characters: book.characters, world: book.world });
}

/** 带 "/" 的参考图相对仓库根目录；只有文件名的在 public/library/<id>/。 */
export const referencePath = (bookId, f) => (f.includes("/") ? path.resolve(f) : path.join(publicDir(bookId), f));

/** 一页下一个没用过的候选号，新画的不会盖掉旧的。 */
export function nextNumber(bookId, page) {
  const dir = draftsDir(bookId);
  if (!existsSync(dir)) return 1;
  const taken = readdirSync(dir)
    .map((f) => f.match(new RegExp(`^${page}-(\\d+)\\.jpg$`)))
    .filter(Boolean)
    .map((m) => Number(m[1]));
  return taken.length ? Math.max(...taken) + 1 : 1;
}

/** 每页的候选图文件名（按号排序）。 */
export function listDrafts(bookId) {
  const dir = draftsDir(bookId);
  const out = {};
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir)) {
    const m = f.match(/^(.+)-(\d+)\.jpg$/);
    if (m) (out[m[1]] ??= []).push({ file: f, n: Number(m[2]) });
  }
  for (const k of Object.keys(out)) out[k] = out[k].sort((a, b) => a.n - b.n).map((x) => x.file);
  return out;
}

export function saveDraft(bookId, page, image, logEntry) {
  const dir = draftsDir(bookId);
  mkdirSync(dir, { recursive: true });
  const file = `${page}-${nextNumber(bookId, page)}.jpg`;
  writeFileSync(path.join(dir, file), image);
  appendLog(bookId, [{ at: new Date().toISOString(), page, files: [file], ...logEntry }]);
  return file;
}

export function appendLog(bookId, entries) {
  const logPath = path.join(draftsDir(bookId), "log.json");
  const log = existsSync(logPath) ? JSON.parse(readFileSync(logPath, "utf8")) : [];
  writeFileSync(logPath, JSON.stringify([...log, ...entries], null, 2));
}

/** 把一张候选图定为这一页：复制成 public/library/<id>/<页>.jpg。 */
export function pickDraft(bookId, page, file) {
  if (!/^[\w-]+-\d+\.jpg$/.test(file) || !file.startsWith(`${page}-`)) throw new Error(`候选图名字不对：${file}`);
  const from = path.join(draftsDir(bookId), file);
  if (!existsSync(from)) throw new Error(`没有 .drafts/${bookId}/${file}`);
  mkdirSync(publicDir(bookId), { recursive: true });
  copyFileSync(from, path.join(publicDir(bookId), `${page}.jpg`));
  return `public/library/${bookId}/${page}.jpg`;
}

/** 已经选定的页（public/library/<id>/<页>.jpg 存在）。 */
export function pickedPages(bookId) {
  const dir = publicDir(bookId);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".jpg"))
    .map((f) => f.slice(0, -4));
}
