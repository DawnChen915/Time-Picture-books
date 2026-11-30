// Draw a library book's pages with the OpenAI image API, using the book's reference pictures.
//
//   npm run draw -- achoo                 draw every page in scripts/books/achoo.mjs
//   npm run draw -- achoo p01 p04         draw only these pages
//   npm run draw -- achoo --n 1           one candidate per page (default 2)
//   npm run draw -- achoo --pick p01=2    copy candidate 2 of p01 to public/library/achoo/p01.jpg
//
// Candidates go to .drafts/<book>/<page>-<k>.jpg (not committed). Drawing a page again adds new
// candidates after the existing ones instead of replacing them. Prompts, sizes and timings are
// logged to .drafts/<book>/log.json. The key and proxy come from .env.local, like the website.
import OpenAI, { toFile } from "openai";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ProxyAgent } from "undici";

for (const file of [".env", ".env.local"]) {
  if (!existsSync(file)) continue;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
  }
}

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const [value] = args.splice(i, 2).slice(1);
  return value;
};
const n = Number(flag("n", 2));
const quality = flag("quality", "high");
const pick = flag("pick", null);
const [bookId, ...only] = args;
if (!bookId) {
  console.log("用法：npm run draw -- <书的 id> [页 ...] [--n 2] [--quality high] [--pick p01=2]");
  process.exit(1);
}

const book = (await import(pathToFileURL(path.resolve("scripts/books", `${bookId}.mjs`)).href)).default;
const publicDir = path.resolve("public/library", bookId);
const drafts = path.resolve(".drafts", bookId);
mkdirSync(drafts, { recursive: true });

if (pick) {
  for (const choice of pick.split(",")) {
    const [page, k] = choice.split("=");
    const from = path.join(drafts, `${page}-${k}.jpg`);
    if (!existsSync(from)) {
      console.log(`✗ 没有 ${path.relative(".", from)}`);
      continue;
    }
    copyFileSync(from, path.join(publicDir, `${page}.jpg`));
    console.log(`✓ ${page}：用第 ${k} 张 → public/library/${bookId}/${page}.jpg`);
  }
  process.exit(0);
}

const proxy = process.env.OPENAI_PROXY || process.env.HTTPS_PROXY || process.env.https_proxy || process.env.ALL_PROXY || process.env.all_proxy;
const client = new OpenAI({
  timeout: 600_000,
  maxRetries: 1,
  ...(proxy ? { fetchOptions: { dispatcher: new ProxyAgent(proxy) } } : {}),
});
const model = process.env.OPENAI_IMAGE_MODEL ?? "gpt-image-2";
const references = await Promise.all(
  book.references.map((f) => toFile(readFileSync(path.join(publicDir, f)), f, { type: f.endsWith(".png") ? "image/png" : "image/jpeg" })),
);

/** The next free candidate number for a page, so new drafts never overwrite old ones. */
function nextNumber(page) {
  const taken = readdirSync(drafts)
    .map((f) => f.match(new RegExp(`^${page}-(\\d+)\\.jpg$`)))
    .filter(Boolean)
    .map((m) => Number(m[1]));
  return taken.length ? Math.max(...taken) + 1 : 1;
}

async function draw(page) {
  const spec = typeof book.pages[page] === "string" ? { prompt: book.pages[page] } : book.pages[page];
  const prompt = `${book.style}\n\n这一页：${spec.prompt}`;
  const size = spec.size ?? book.size ?? "1536x864";
  const started = Date.now();
  const res = await client.images.edit({ model, image: references, prompt, size, quality, n, output_format: "jpeg", output_compression: 90 });
  const first = nextNumber(page);
  const files = res.data.map((d, i) => {
    const name = `${page}-${first + i}.jpg`;
    writeFileSync(path.join(drafts, name), Buffer.from(d.b64_json, "base64"));
    return name;
  });
  return { page, files, seconds: Math.round((Date.now() - started) / 1000), model, size, quality, prompt };
}

const pages = only.length ? only : Object.keys(book.pages);
const unknown = pages.filter((p) => !book.pages[p]);
if (unknown.length) {
  console.log(`✗ ${bookId} 里没有这些页：${unknown.join(", ")}`);
  process.exit(1);
}
console.log(`• ${book.title}：${pages.length} 页，每页 ${n} 张，${model} / ${quality}`);

// A few at a time: enough to be quick without hitting the rate limit.
const results = [];
const queue = [...pages];
await Promise.all(
  Array.from({ length: Math.min(4, queue.length) }, async () => {
    for (let page = queue.shift(); page; page = queue.shift()) {
      try {
        const r = await draw(page);
        results.push(r);
        console.log(`✓ ${page}：${r.files.join("、")}（${r.seconds} 秒）`);
      } catch (err) {
        console.log(`✗ ${page}：${err.status ?? ""} ${err.message}`);
      }
    }
  }),
);

const logPath = path.join(drafts, "log.json");
const log = existsSync(logPath) ? JSON.parse(readFileSync(logPath, "utf8")) : [];
writeFileSync(logPath, JSON.stringify([...log, ...results.map((r) => ({ at: new Date().toISOString(), ...r }))], null, 2));
console.log(`草稿在 .drafts/${bookId}/，挑好以后：npm run draw -- ${bookId} --pick p01=1,p02=2`);
