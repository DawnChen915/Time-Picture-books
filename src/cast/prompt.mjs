// 从角色库拼出图提示词。Node 脚本（scripts/draw-book.mjs）和网站（src/lib/illustrate.ts）共用。
import { CHARACTERS } from "./characters.mjs";
import { WORLDS } from "./worlds.mjs";

export { CHARACTERS, WORLDS };

/** @param {string} id */
export function getCharacter(id) {
  const c = CHARACTERS.find((c) => c.id === id);
  if (!c) throw new Error(`角色库里没有角色 ${id}（见 src/cast/characters.mjs）`);
  return c;
}

/** @param {string} id */
export function getWorld(id) {
  const w = WORLDS.find((w) => w.id === id);
  if (!w) throw new Error(`角色库里没有世界 ${id}（见 src/cast/worlds.mjs）`);
  return w;
}

/** Characters in a library book, in library order. @param {string} bookId */
export function charactersInBook(bookId) {
  return CHARACTERS.filter((c) => c.books.includes(bookId));
}

/** The world a library book is set in, if it has one. @param {string} bookId */
export function worldOfBook(bookId) {
  return WORLDS.find((w) => w.books.includes(bookId));
}

/** One character's look, for an image prompt. @param {string} id */
export function characterPrompt(id) {
  return getCharacter(id).prompt;
}

/** A world's place and style, for an image prompt. @param {string} id */
export function worldPrompt(id) {
  const w = getWorld(id);
  return `${w.prompt}\n画风：${w.style}`;
}

/**
 * The "角色" block for an image prompt: one line per character, so every page of a book describes
 * them the same way. @param {string[]} ids
 */
export function castPrompt(ids) {
  if (!ids.length) return "";
  return `角色（每个角色的长相、颜色和衣服都要和描述、参考图一致）：\n${ids.map((id) => `- ${characterPrompt(id)}`).join("\n")}`;
}

/**
 * Reference pictures for characters and a world, relative to the repository root, without duplicates.
 * `perCharacter` limits how many pictures each character contributes (image APIs take only a few).
 * @param {{ characters?: string[]; world?: string; perCharacter?: number; perWorld?: number }} opts
 */
export function referencesFor({ characters = [], world, perCharacter = 1, perWorld = 1 }) {
  const files = [
    ...characters.flatMap((id) => getCharacter(id).references.slice(0, perCharacter).map((r) => r.file)),
    ...(world ? getWorld(world).references.slice(0, perWorld).map((r) => r.file) : []),
  ];
  return [...new Set(files)];
}
