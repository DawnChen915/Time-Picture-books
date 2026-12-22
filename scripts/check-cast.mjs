// 检查角色库（src/cast/）有没有断掉的引用：书的 id、世界 id、角色 id、参考图文件。
//   npm run cast:check
import { existsSync, readFileSync } from "node:fs";
import { CHARACTERS, WORLDS } from "../src/cast/prompt.mjs";

const stories = ["src/library/stories.tsx", "src/library/toddler.tsx", "src/library/geometry.tsx", "src/library/chapters.ts"].map((f) => readFileSync(f, "utf8")).join("\n");
const bookExists = (id) => stories.includes(`id: "${id}"`);
const characterIds = new Set(CHARACTERS.map((c) => c.id));
const worldIds = new Set(WORLDS.map((w) => w.id));
const problems = [];

for (const [kind, list] of [["角色", CHARACTERS], ["世界", WORLDS]]) {
  const seen = new Set();
  for (const item of list) {
    const at = `${kind} ${item.id}`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.id)) problems.push(`${at}：id 要用小写英文和连字符`);
    if (seen.has(item.id)) problems.push(`${at}：id 重复`);
    seen.add(item.id);
    for (const b of item.books) if (!bookExists(b)) problems.push(`${at}：src/library 里没有书 ${b}`);
    for (const r of item.references) if (!existsSync(r.file)) problems.push(`${at}：参考图 ${r.file} 不存在`);
    if (!item.prompt?.trim()) problems.push(`${at}：没有 prompt`);
  }
}
for (const c of CHARACTERS) if (c.worldId && !worldIds.has(c.worldId)) problems.push(`角色 ${c.id}：没有世界 ${c.worldId}`);
for (const w of WORLDS)
  for (const who of w.recurringCast)
    if (/^[a-z0-9-]+$/.test(who) && !characterIds.has(who)) problems.push(`世界 ${w.id}：没有角色 ${who}`);
for (const f of (await import("node:fs")).readdirSync("scripts/books")) {
  const book = (await import(`./books/${f}`)).default;
  for (const id of [...(book.characters ?? []), ...Object.values(book.pages).flatMap((p) => p.characters ?? [])])
    if (!characterIds.has(id)) problems.push(`scripts/books/${f}：没有角色 ${id}`);
  if (book.world && !worldIds.has(book.world)) problems.push(`scripts/books/${f}：没有世界 ${book.world}`);
}

if (problems.length) {
  console.log(problems.map((p) => `✗ ${p}`).join("\n"));
  process.exit(1);
}
const guesses = [...CHARACTERS, ...WORLDS].reduce((n, x) => n + x.guesses.length, 0);
console.log(`✓ ${CHARACTERS.length} 个角色、${WORLDS.length} 个世界，引用都对得上（还有 ${guesses} 条推测待确认）`);
