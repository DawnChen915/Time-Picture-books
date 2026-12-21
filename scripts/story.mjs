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
// 不想用命令行：npm run dev，打开 http://localhost:3000/dev/story ，同样的步骤都有按钮。
// 详细说明见 workbench/README.md。
import { existsSync, readFileSync } from "node:fs";
import * as ops from "./workbench/ops.mjs";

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

function fail(msg) {
  console.log(`✗ ${msg}`);
  process.exit(1);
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
    const file = await ops.createBook(await ops.briefTemplate(id));
    const lib = await ops.loadCast();
    console.log(`✓ 建好了 ${file}，填好以后运行 npm run story -- write ${id}`);
    console.log(`角色库：${lib.characters.map((c) => `${c.id}（${c.name}）`).join("、") || "还是空的"}`);
    console.log(`世界库：${lib.worlds.map((w) => `${w.id}（${w.name}）`).join("、") || "还是空的"}`);
  },

  async prompt() {
    const { file } = await ops.buildPrompt(id);
    console.log(`✓ 提示词在 ${file}。整段贴到 claude.ai，把回复的 JSON 存成文件，再运行：`);
    console.log(`  npm run story -- import ${id} <文件>`);
  },

  async import() {
    if (!extra) fail("用法：npm run story -- import <书的 id> <JSON 文件>");
    const { board, file, results } = ops.importReply(id, readFileSync(extra, "utf8"));
    console.log(`✓ 分镜稿存在 ${file}`);
    printBoard(board);
    console.log(ops.formatReport(results));
  },

  async write() {
    console.log(`• 正在写《${ops.readBrief(id).theme}》…（一般 1–3 分钟）`);
    const { board, file, model, usage, seconds, results } = await ops.writeWithClaude(id, revise);
    console.log(`  ${model}，${seconds} 秒，输入 ${usage.input_tokens} / 输出 ${usage.output_tokens} tokens`);
    console.log(`✓ 分镜稿存在 ${file}`);
    printBoard(board);
    console.log(ops.formatReport(results));
    console.log(`\n满意就运行 npm run story -- export ${id}；想改就 --revise "意见"，或者直接改 storyboard.json。`);
  },

  async check() {
    const { board, results } = ops.checkBook(id);
    printBoard(board);
    console.log(ops.formatReport(results));
    if (results.some((r) => r.level === "error")) process.exitCode = 1;
  },

  async export() {
    const { files, warnings } = await ops.exportBook(id, { force: Boolean(force) }).catch((err) => {
      if (err.results) fail(err.message.replace("先强制导出看看", "加 --force 先导出看看"));
      throw err;
    });
    for (const f of files) console.log(`✓ ${f}`);
    for (const w of warnings) console.log(`△ ${w}`);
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
