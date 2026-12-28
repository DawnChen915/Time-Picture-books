// 录一集开头的“上一集”：读 前情/NN.md，用朗读正文的同一个声音。
//
//   node 前情.mjs 3      → .drafts/recaps/.drafts/narration/share-a-winter/03/chapter.wav 和 chapter.json
//
// 其实就是在 .drafts/recaps/ 里跑一遍 scripts/narrate.mjs，免得录音跑进网站的文件夹。文字没改过就不会重录。
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, "../../.."), n = Number(process.argv[2]), nn = String(n).padStart(2, "0");
if (!n) throw new Error("用法：node 前情.mjs <第几集>");
const room = path.join(repo, ".drafts/recaps"), content = path.join(room, "content/share-a-winter");
mkdirSync(path.join(content, "narration"), { recursive: true });
mkdirSync(path.join(room, "public/library/share-a-winter/audio"), { recursive: true });
copyFileSync(path.join(here, `前情/${nn}.md`), path.join(content, `${nn}.md`));
if (existsSync(path.join(here, `前情/${nn}.json`))) copyFileSync(path.join(here, `前情/${nn}.json`), path.join(content, `narration/${nn}.json`));
if (existsSync(path.join(repo, ".env.local"))) process.loadEnvFile(path.join(repo, ".env.local"));
process.exit(spawnSync(process.execPath, [path.join(repo, "scripts/narrate.mjs"), "share-a-winter", String(n), ...process.argv.slice(3)], { cwd: room, stdio: "inherit" }).status ?? 1);
