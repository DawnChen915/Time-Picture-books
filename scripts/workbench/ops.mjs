// 故事工作台的每一步（新建、提示词、导入、写稿、检查、导出）。命令行（scripts/story.mjs）和网页（/dev/story）共用。
// 出错时抛出 Error，消息是给人看的中文。所有路径相对仓库根目录（process.cwd()）。
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { Brief, Storyboard } from "./schema.mjs";
import { loadCast, provideCast, resolveCast } from "./cast.mjs";
import { check, formatReport } from "./check.mjs";
import { SYSTEM, userPrompt } from "./prompt.mjs";
import { renderDrawScript, renderLibraryEntry, renderStoryboardDoc } from "./render.mjs";

export { check, formatReport };

export const bookDir = (bookId) => path.resolve("workbench", bookId);
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const writeJson = (file, data) => writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
const rel = (file) => path.relative(".", file).split(path.sep).join("/");

function assertId(bookId) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(bookId ?? "")) throw new Error("书的 id 用英文小写和连字符，比如 fox-dark-night");
}

/** workbench/ 下的每本书：id、标题（有分镜稿时）、主题、最后改动时间。 */
export function listBooks() {
  const root = path.resolve("workbench");
  if (!existsSync(root)) return [];
  return readdirSync(root)
    .filter((d) => existsSync(path.join(root, d, "brief.json")))
    .map((id) => {
      const brief = readJson(path.join(root, id, "brief.json"));
      const boardFile = path.join(root, id, "storyboard.json");
      const board = existsSync(boardFile) ? readJson(boardFile) : null;
      const updated = Math.max(...readdirSync(path.join(root, id)).map((f) => statSync(path.join(root, id, f)).mtimeMs));
      const idOf = (x) => (typeof x === "string" ? x : x?.id);
      return {
        id,
        theme: brief.theme ?? "",
        title: board?.title ?? null,
        ages: brief.ages,
        characters: (brief.characters ?? []).map(idOf),
        world: brief.world ? idOf(brief.world) : null,
        updated,
      };
    })
    .sort((a, b) => b.updated - a.updated);
}

/** 一份新简报的样子（命令行 new 用；网页直接填表）。 */
export async function briefTemplate(bookId) {
  const lib = await loadCast();
  return {
    id: bookId,
    theme: "这本书关于什么，比如：第一次自己睡觉",
    idea: "可选：一句话设想；不写就让 Claude 自己想",
    ages: [2, 4],
    characters: lib.characters.length ? [lib.characters[0].id] : [{ id: "little-bear", name: "小熊", prompt: "棕色、圆滚滚的小熊，戴一条小红围巾" }],
    ...(lib.worlds.length ? { world: lib.worlds[0].id } : {}),
    notes: "可选：其他要求",
  };
}

/** 检查简报的格式，以及角色、世界在不在库里。 */
async function validateBrief(data) {
  assertId(data?.id);
  const parsed = Brief.safeParse(data);
  if (!parsed.success) throw new Error(`简报有问题：\n${z.prettifyError(parsed.error)}`);
  await resolveCast(parsed.data);
  return parsed.data;
}

/** 建一本新书：写下 brief.json。已经有了就报错。 */
export async function createBook(brief) {
  await validateBrief(brief);
  const file = path.join(bookDir(brief.id), "brief.json");
  if (existsSync(file)) throw new Error(`${rel(file)} 已经有了，换一个 id`);
  mkdirSync(bookDir(brief.id), { recursive: true });
  writeJson(file, brief);
  return rel(file);
}

/** 校验并保存简报（网页上改简报）。 */
export async function saveBrief(bookId, data) {
  const brief = await validateBrief(data);
  if (brief.id !== bookId) throw new Error(`简报里的 id 是 ${brief.id}，和文件夹名 ${bookId} 不一样`);
  writeJson(path.join(bookDir(bookId), "brief.json"), data);
  return brief;
}

export function readBrief(bookId) {
  assertId(bookId);
  const file = path.join(bookDir(bookId), "brief.json");
  if (!existsSync(file)) throw new Error(`没有 ${rel(file)}，先新建这本书`);
  const parsed = Brief.safeParse(readJson(file));
  if (!parsed.success) throw new Error(`简报有问题：\n${z.prettifyError(parsed.error)}`);
  if (parsed.data.id !== bookId) throw new Error(`简报里的 id 是 ${parsed.data.id}，和文件夹名 ${bookId} 不一样`);
  return parsed.data;
}

/** 简报原样（不校验），网页用来回填表单。 */
export function readBriefRaw(bookId) {
  assertId(bookId);
  const file = path.join(bookDir(bookId), "brief.json");
  return existsSync(file) ? readJson(file) : null;
}

export function hasBoard(bookId) {
  return existsSync(path.join(bookDir(bookId), "storyboard.json"));
}

export function readBoard(bookId) {
  const file = path.join(bookDir(bookId), "storyboard.json");
  if (!existsSync(file)) throw new Error("还没有分镜稿，先写一版（让 Claude 写，或者复制提示词到 claude.ai 再导入）");
  const parsed = Storyboard.safeParse(readJson(file));
  if (!parsed.success) throw new Error(`分镜稿格式不对：\n${z.prettifyError(parsed.error)}`);
  return parsed.data;
}

/** 保存分镜稿；旧的一版留作 storyboard.v1.json、v2……方便对比。 */
export function saveBoard(bookId, board) {
  const parsed = Storyboard.safeParse(board);
  if (!parsed.success) throw new Error(`分镜稿格式不对：\n${z.prettifyError(parsed.error)}`);
  const file = path.join(bookDir(bookId), "storyboard.json");
  if (existsSync(file)) {
    const n = readdirSync(bookDir(bookId)).filter((f) => /^storyboard\.v\d+\.json$/.test(f)).length + 1;
    copyFileSync(file, path.join(bookDir(bookId), `storyboard.v${n}.json`));
  }
  writeJson(file, parsed.data);
  return rel(file);
}

/** 没有 API key 时贴到 claude.ai 的整段提示词；同时存一份 prompt.md。 */
export async function buildPrompt(bookId) {
  const brief = readBrief(bookId);
  const cast = await resolveCast(brief);
  const schema = JSON.stringify(z.toJSONSchema(Storyboard), null, 2);
  const text = `${SYSTEM}\n\n---\n\n${userPrompt(brief, cast)}\n\n只回复一个 JSON 对象，符合下面的 JSON Schema，不要别的文字：\n\n\`\`\`json\n${schema}\n\`\`\`\n`;
  const file = path.join(bookDir(bookId), "prompt.md");
  writeFileSync(file, text);
  return { text, file: rel(file) };
}

/** claude.ai 的回复 → 分镜稿。回复里可以带 ```json 代码块和前后的话，只取第一个 { 到最后一个 }。 */
export function parseReply(text) {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  let raw = (fenced ? fenced[1] : text).trim();
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("没找到 JSON：回复里应该有一段以 { 开头、以 } 结尾的内容");
  raw = raw.slice(start, end + 1);
  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    throw new Error(`JSON 不完整或有错（可能回复被截断了，让 Claude "继续" 或者再生成一次）：${e.message}`);
  }
  const parsed = Storyboard.safeParse(data);
  if (!parsed.success) throw new Error(`JSON 格式不对：\n${z.prettifyError(parsed.error)}`);
  return parsed.data;
}

export function importReply(bookId, text) {
  const brief = readBrief(bookId);
  const board = parseReply(text);
  const file = saveBoard(bookId, board);
  return { board, file, results: check(board, brief) };
}

/** 让 Claude 直接写（需要 ANTHROPIC_API_KEY）。revise：修改意见；true 表示只按检查结果改。 */
export async function writeWithClaude(bookId, revise) {
  const brief = readBrief(bookId);
  const cast = await resolveCast(brief);
  let previous;
  let feedback;
  if (revise) {
    if (!hasBoard(bookId)) throw new Error("还没有分镜稿可以改，先写一版");
    previous = readBoard(bookId);
    const report = formatReport(check(previous, brief));
    feedback = [revise === true ? "" : `修改意见：${revise}`, `规则检查结果：\n${report}`].filter(Boolean).join("\n\n");
  }
  const { writeStoryboard } = await import("./write.mjs");
  const started = Date.now();
  const { storyboard, model, usage } = await writeStoryboard(brief, cast, { previous, feedback }).catch((err) => {
    if (/authentication|api.?key/i.test(err.message)) {
      throw new Error("没有 Claude 的登录信息：在 .env.local 里填 ANTHROPIC_API_KEY，或者运行 ant auth login。也可以不用 key：复制提示词到 claude.ai 里写，再把回复贴回来。");
    }
    throw err;
  });
  const file = saveBoard(bookId, storyboard);
  return { board: storyboard, file, model, usage, seconds: Math.round((Date.now() - started) / 1000), results: check(storyboard, brief) };
}

export function checkBook(bookId) {
  const brief = readBrief(bookId);
  const board = readBoard(bookId);
  return { board, results: check(board, brief) };
}

/** 导出分镜文档、出图脚本、书稿片段。有"要改"的问题时，除非 force，否则报错。 */
export async function exportBook(bookId, { force = false } = {}) {
  const brief = readBrief(bookId);
  const board = readBoard(bookId);
  const cast = await resolveCast(brief);
  const results = check(board, brief);
  const report = formatReport(results);
  if (results.some((r) => r.level === "error") && !force) {
    throw Object.assign(new Error(`${report}\n\n有要改的问题。改好再导出，或者先强制导出看看。`), { results });
  }
  const outputs = [
    [path.join("docs", `${board.title}-分镜.md`), renderStoryboardDoc(board, brief, cast, report)],
    [path.join("scripts", "books", `${bookId}.mjs`), renderDrawScript(board, brief, cast)],
    [path.join("workbench", bookId, "library-entry.tsx.txt"), renderLibraryEntry(board, brief)],
  ];
  for (const [file, content] of outputs) writeFileSync(file, content);
  const refs = [...(cast.world?.references ?? []), ...cast.characters.flatMap((c) => c.references)];
  const warnings = [];
  if (!refs.length) warnings.push("角色库里没有参考图，出图时只靠文字描述，角色可能每页长得不一样。");
  for (const r of refs.filter((r) => !existsSync(r.file))) warnings.push(`参考图 ${r.file} 不存在，出图前要先放进去`);
  mkdirSync(path.join("public", "library", bookId), { recursive: true });
  return { files: outputs.map(([f]) => f.split(path.sep).join("/")), warnings, results };
}

export { loadCast, provideCast, resolveCast };
