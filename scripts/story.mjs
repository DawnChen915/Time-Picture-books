// 故事工作台：角色 + 世界 + 主题 → 分镜、每页文字、出图提示词 → npm run draw。
//
//   npm run story -- new fox-dark-night          建一份简报 workbench/fox-dark-night/brief.json，填好它
//   npm run story -- write fox-dark-night        让 Claude 写分镜稿（需要 ANTHROPIC_API_KEY）
//   npm run story -- write fox-dark-night --revise "第三次重复太像第二次，换个地方"
//   npm run story -- prompt fox-dark-night       没有 API key 时：生成提示词，贴到 claude.ai 里写
//   npm run story -- import fox-dark-night 回复.json   把 claude.ai 写好的 JSON 存成分镜稿
//   npm run story -- check fox-dark-night        对照四条规则检查分镜稿
//   npm run story -- export fox-dark-night       导出分镜文档、出图脚本、书稿片段
//   npm run draw -- fox-dark-night               出图（scripts/draw-book.mjs）
//
// 详细说明见 workbench/README.md。
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, copyFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { Brief, Storyboard } from "./workbench/schema.mjs";
import { loadCast, resolveCast } from "./workbench/cast.mjs";
import { check, formatReport } from "./workbench/check.mjs";
import { SYSTEM, userPrompt } from "./workbench/prompt.mjs";
import { renderDrawScript, renderLibraryEntry, renderStoryboardDoc } from "./workbench/render.mjs";

for (const file of [".env", ".env.local"]) {
  if (!existsSync(file)) continue;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
  }
}

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return undefined;
  const [, value] = args.splice(i, 2);
  return value ?? true;
};
const revise = flag("revise");
const force = flag("force");
const [command, id, extra] = args;

const dir = (bookId) => path.resolve("workbench", bookId);
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const writeJson = (file, data) => writeFileSync(file, JSON.stringify(data, null, 2) + "\n");

function fail(msg) {
  console.log(`✗ ${msg}`);
  process.exit(1);
}

function readBrief(bookId) {
  const file = path.join(dir(bookId), "brief.json");
  if (!existsSync(file)) fail(`没有 ${path.relative(".", file)}，先运行 npm run story -- new ${bookId}`);
  const parsed = Brief.safeParse(readJson(file));
  if (!parsed.success) fail(`简报有问题：\n${z.prettifyError(parsed.error)}`);
  if (parsed.data.id !== bookId) fail(`简报里的 id 是 ${parsed.data.id}，和文件夹名 ${bookId} 不一样`);
  return parsed.data;
}

function readBoard(bookId) {
  const file = path.join(dir(bookId), "storyboard.json");
  if (!existsSync(file)) fail(`还没有分镜稿，先运行 npm run story -- write ${bookId}（或 prompt + import）`);
  const parsed = Storyboard.safeParse(readJson(file));
  if (!parsed.success) fail(`分镜稿格式不对：\n${z.prettifyError(parsed.error)}`);
  return parsed.data;
}

/** 保存分镜稿；旧的一版留作 storyboard.v1.json、v2……方便对比。 */
function saveBoard(bookId, board) {
  const file = path.join(dir(bookId), "storyboard.json");
  if (existsSync(file)) {
    const n = readdirSync(dir(bookId)).filter((f) => /^storyboard\.v\d+\.json$/.test(f)).length + 1;
    copyFileSync(file, path.join(dir(bookId), `storyboard.v${n}.json`));
  }
  writeJson(file, board);
  console.log(`✓ 分镜稿存在 ${path.relative(".", file)}`);
}

function printBoard(board) {
  console.log(`\n《${board.title}》 ${board.logline}\n重复：${board.pattern.repeated}\n反转：${board.pattern.twist}\n`);
  board.pages.forEach((p, i) => {
    const tag = [p.role !== "other" && p.role, p.turn !== "none" && p.turn].filter(Boolean).join("·");
    console.log(`p${String(i + 1).padStart(2, "0")} ${tag ? `[${tag}] ` : ""}${p.text.replace(/\n/g, " / ")}`);
  });
  console.log("");
}

const commands = {
  async new() {
    if (!id) fail("用法：npm run story -- new <书的 id>");
    const file = path.join(dir(id), "brief.json");
    if (existsSync(file)) fail(`${path.relative(".", file)} 已经有了`);
    mkdirSync(dir(id), { recursive: true });
    const lib = await loadCast();
    writeJson(file, {
      id,
      theme: "这本书关于什么，比如：第一次自己睡觉",
      idea: "可选：一句话设想；不写就让 Claude 自己想",
      ages: [2, 4],
      characters: lib.characters.length ? [lib.characters[0].id] : [{ id: "little-bear", name: "小熊", prompt: "棕色、圆滚滚的小熊，戴一条小红围巾" }],
      ...(lib.worlds.length ? { world: lib.worlds[0].id } : {}),
      notes: "可选：其他要求",
    });
    console.log(`✓ 建好了 ${path.relative(".", file)}，填好以后运行 npm run story -- write ${id}`);
    console.log(`角色库：${lib.characters.map((c) => `${c.id}（${c.name}）`).join("、") || "还是空的"}`);
    console.log(`世界库：${lib.worlds.map((w) => `${w.id}（${w.name}）`).join("、") || "还是空的"}`);
  },

  async prompt() {
    const brief = readBrief(id);
    const cast = await resolveCast(brief);
    const schema = JSON.stringify(z.toJSONSchema(Storyboard), null, 2);
    const file = path.join(dir(id), "prompt.md");
    writeFileSync(
      file,
      `${SYSTEM}\n\n---\n\n${userPrompt(brief, cast)}\n\n只回复一个 JSON 对象，符合下面的 JSON Schema，不要别的文字：\n\n\`\`\`json\n${schema}\n\`\`\`\n`,
    );
    console.log(`✓ 提示词在 ${path.relative(".", file)}。整段贴到 claude.ai，把回复的 JSON 存成文件，再运行：`);
    console.log(`  npm run story -- import ${id} <文件>`);
  },

  async import() {
    if (!extra) fail("用法：npm run story -- import <书的 id> <JSON 文件>");
    readBrief(id);
    const raw = readFileSync(extra, "utf8").replace(/^[\s\S]*?```(?:json)?\s*|```[\s\S]*$/g, "");
    const parsed = Storyboard.safeParse(JSON.parse(raw.trim() || readFileSync(extra, "utf8")));
    if (!parsed.success) fail(`JSON 格式不对：\n${z.prettifyError(parsed.error)}`);
    saveBoard(id, parsed.data);
    printBoard(parsed.data);
    console.log(formatReport(check(parsed.data, readBrief(id))));
  },

  async write() {
    const brief = readBrief(id);
    const cast = await resolveCast(brief);
    const boardFile = path.join(dir(id), "storyboard.json");
    let previous;
    let feedback;
    if (revise) {
      if (!existsSync(boardFile)) fail("还没有分镜稿可以改，先不带 --revise 写一版");
      previous = readBoard(id);
      const report = formatReport(check(previous, brief));
      feedback = [revise === true ? "" : `修改意见：${revise}`, `规则检查结果：\n${report}`].filter(Boolean).join("\n\n");
    }
    const { writeStoryboard } = await import("./workbench/write.mjs");
    console.log(`• 正在写《${brief.theme}》…（一般 1–3 分钟）`);
    const started = Date.now();
    const { storyboard, model, usage } = await writeStoryboard(brief, cast, { previous, feedback }).catch((err) => {
      if (/authentication|api.?key/i.test(err.message)) {
        fail(`没有 Claude 的登录信息：在 .env.local 里填 ANTHROPIC_API_KEY，或者运行 ant auth login。\n  也可以不用 key：npm run story -- prompt ${id}，把提示词贴到 claude.ai 里写。`);
      }
      throw err;
    });
    console.log(`  ${model}，${Math.round((Date.now() - started) / 1000)} 秒，输入 ${usage.input_tokens} / 输出 ${usage.output_tokens} tokens`);
    saveBoard(id, storyboard);
    printBoard(storyboard);
    console.log(formatReport(check(storyboard, brief)));
    console.log(`\n满意就运行 npm run story -- export ${id}；想改就 --revise "意见"，或者直接改 storyboard.json。`);
  },

  async check() {
    const brief = readBrief(id);
    const board = readBoard(id);
    printBoard(board);
    const results = check(board, brief);
    console.log(formatReport(results));
    if (results.some((r) => r.level === "error")) process.exitCode = 1;
  },

  async export() {
    const brief = readBrief(id);
    const board = readBoard(id);
    const cast = await resolveCast(brief);
    const results = check(board, brief);
    const report = formatReport(results);
    if (results.some((r) => r.level === "error") && !force) {
      console.log(report);
      fail("有要改的问题。改好再导出，或者加 --force 先导出看看。");
    }
    const outputs = [
      [path.join("docs", `${board.title}-分镜.md`), renderStoryboardDoc(board, brief, cast, report)],
      [path.join("scripts", "books", `${id}.mjs`), renderDrawScript(board, brief, cast)],
      [path.join("workbench", id, "library-entry.tsx.txt"), renderLibraryEntry(board, brief)],
    ];
    for (const [file, content] of outputs) {
      writeFileSync(file, content);
      console.log(`✓ ${file}`);
    }
    const refs = [...(cast.world?.references ?? []), ...cast.characters.flatMap((c) => c.references)];
    const missing = refs.filter((r) => !existsSync(r.file));
    if (!refs.length) console.log("△ 角色库里没有参考图，出图时只靠文字描述，角色可能每页长得不一样。");
    for (const r of missing) console.log(`△ 参考图 ${r.file} 不存在，出图前要先放进去`);
    mkdirSync(path.join("public", "library", id), { recursive: true });
    console.log(`\n下一步：npm run draw -- ${id}；书稿片段在 workbench/${id}/library-entry.tsx.txt，贴进 src/library/stories.tsx。`);
  },
};

if (!commands[command] || (command !== "new" && !id)) {
  console.log(readFileSync(new URL(import.meta.url), "utf8").split("\n").filter((l) => l.startsWith("//   ")).map((l) => l.slice(5)).join("\n"));
  process.exit(command ? 1 : 0);
}
try {
  await commands[command]();
} catch (err) {
  fail(err.message);
}
