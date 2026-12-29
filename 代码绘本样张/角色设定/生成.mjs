// 角色设定图：读 提示词.md，用 Nano Banana 3 生成，存进 候选/。
//
//   node 生成.mjs               每张没定稿的设定图先画一版（已经有候选图的就不画）
//   node 生成.mjs 小狐狸 松鼠    只画这几张（已经有候选图的，再多画一版）
//   先每页画一版，全部画完再检查，有问题的再点名重画（用户 2026-12-15 定的做法，省时间）
//   node 生成.mjs --dry         只列出要画什么，不调用 API
//   node 生成.mjs --list        列出能用的图片模型
//   node 生成.mjs --edit 候选/蜗牛-3.jpg 蜗牛 "要改什么"   只改一张图的局部，存成下一个版本号
//
// 登录方式（二选一）：
//   · Google 登录（默认）：用 gcloud auth application-default login 的 ADC 登录信息；没有的话，
//     借用 gcloud auth login 的登录。调用 Google Cloud 的 Gemini 平台（aiplatform.googleapis.com）。
//     项目 ID 取自 GOOGLE_CLOUD_PROJECT，或 gcloud 设置的配额项目 / 默认项目（time-picture-books-517304）。
//     LOCATION=global（默认）或 us-central1 等。
//   · API key：没有 ADC 登录、但 Time-Picture-books/.env.local 里有 GEMINI_API_KEY 时，改用 Gemini API（generativelanguage）。
// 可选环境变量：N=每张几版（默认 1）  STALL=连接上多少秒没数据就断开重试（默认 180）  SIZE=1K|2K|4K（默认 2K）  MODEL=（默认 gemini-nano-banana-3）
//              THINKING=minimal|medium|high   PROVIDER=vertex|gemini（强制选一种接口）
//              STREAM=0 不用流式（默认用：边想边传，连接上一直有数据，不容易被代理掐断）
//              THOUGHTS=0 不要思考摘要（默认要：流式时让谷歌把思路一段段传回来）
// 代理（HTTPS_PROXY）从 Time-Picture-books/.env.local 读取，和网站用同一个文件。
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const project = path.join(here, "..", "..");  // 仓库根目录
const require = createRequire(path.join(project, "package.json"));
const { fetch, Agent, ProxyAgent } = require("undici");

for (const line of readFileSync(path.join(project, ".env.local"), "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const MODEL = process.env.MODEL ?? "gemini-nano-banana-3";
const SIZE = process.env.SIZE ?? "2K";
const N = Number(process.env.N ?? 1);
const THINKING = process.env.THINKING;
const CONCURRENCY = Number(process.env.CONCURRENCY ?? 1); // Gemini 平台对新项目限流，一次一张最稳
// --file 指向别的提示词文件（例如某本书的 提示词.md）；参考图路径相对那个文件所在的文件夹。
const optValue = (flag) => {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const PROMPTS = path.resolve(optValue("--file") ?? path.join(here, "提示词.md"));
const BASE = path.dirname(PROMPTS);
const OUT = path.resolve(optValue("--out") ?? path.join(BASE, "候选"));
const proxy = process.env.GEMINI_PROXY || process.env.HTTPS_PROXY || process.env.https_proxy || process.env.ALL_PROXY;
// 流式时谷歌一直在传思考过程，正常的图两次数据之间不超过两分钟。代理有时把连接挂住不动、10 分钟后才断，
// 所以 STALL 秒（默认 180）没有新数据就当断开处理，马上重试。
// 流式时谷歌几秒到一分钟内就开始返回；有时连上了却一个字节都不回，也是 8–10 分钟才断，所以流式时也只等 120 秒。
const timeouts = {
  headersTimeout: process.env.STREAM === "0" ? 600_000 : 120_000,
  bodyTimeout: Number(process.env.STALL ?? 180) * 1000,
};
const dispatcher = proxy ? new ProxyAgent({ uri: proxy, ...timeouts }) : new Agent(timeouts);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- 登录 ----------

const gcloudDir = process.env.CLOUDSDK_CONFIG || (process.env.APPDATA ? path.join(process.env.APPDATA, "gcloud") : path.join(process.env.HOME ?? "", ".config", "gcloud"));
const adcFile = process.env.GOOGLE_APPLICATION_CREDENTIALS || path.join(gcloudDir, "application_default_credentials.json");
const adc = existsSync(adcFile) ? JSON.parse(readFileSync(adcFile, "utf8")) : null;

function gcloudProject() {
  const f = path.join(gcloudDir, "configurations", "config_default");
  if (!existsSync(f)) return null;
  return readFileSync(f, "utf8").match(/^\s*project\s*=\s*(\S+)/m)?.[1] ?? null;
}
const PROJECT = process.env.GOOGLE_CLOUD_PROJECT || adc?.quota_project_id || gcloudProject();
// 有 ADC 登录就走 Gemini 平台；只有 API key 时才走 Gemini API。
const PROVIDER = process.env.PROVIDER ?? (adc || PROJECT || !process.env.GEMINI_API_KEY ? "vertex" : "gemini");
const LOCATION = process.env.LOCATION ?? "global";

// 没有 ADC 时，借用 gcloud 命令行自己的登录（gcloud auth login）。
function gcloudToken() {
  const candidates = [
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Google", "Cloud SDK", "google-cloud-sdk", "bin", "gcloud.cmd"),
    process.env["ProgramFiles(x86)"] && path.join(process.env["ProgramFiles(x86)"], "Google", "Cloud SDK", "google-cloud-sdk", "bin", "gcloud.cmd"),
  ].filter((f) => f && existsSync(f));
  const gcloud = candidates[0] ? `"${candidates[0]}"` : "gcloud";
  try {
    return execSync(`${gcloud} auth print-access-token`, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, HTTPS_PROXY: proxy ?? "", HTTP_PROXY: proxy ?? "" } }).trim();
  } catch (e) {
    throw new Error(`没有 ADC 登录信息，gcloud 也取不到令牌：${String(e.stderr || e.message).trim().slice(0, 300)}。请运行 gcloud auth login`);
  }
}

let token = null;
async function accessToken() {
  if (token && token.until > Date.now() + 60_000) return token.value;
  if (!adc) {
    // gcloud 返回的令牌可能是它缓存的旧令牌，剩余时间不明，所以只用 10 分钟就重新取
    token = { value: gcloudToken(), until: Date.now() + 10 * 60_000 };
    return token.value;
  }
  if (adc.type !== "authorized_user") throw new Error(`暂不支持这种登录信息：${adc.type}`);
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    dispatcher,
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "refresh_token", client_id: adc.client_id, client_secret: adc.client_secret, refresh_token: adc.refresh_token }),
  });
  const j = await res.json();
  if (!res.ok) throw new Error(`刷新登录失败：${res.status} ${j.error_description ?? j.error ?? ""}。可以重新运行 gcloud auth application-default login`);
  token = { value: j.access_token, until: Date.now() + j.expires_in * 1000 };
  return token.value;
}

async function authHeaders() {
  if (PROVIDER === "gemini" && process.env.GEMINI_API_KEY) return { "x-goog-api-key": process.env.GEMINI_API_KEY };
  return { Authorization: `Bearer ${await accessToken()}`, ...(PROJECT ? { "x-goog-user-project": PROJECT } : {}) };
}

// ---------- 提示词 ----------

// 每一节：“## 名字”，一行“参考图：a.jpg、b.jpg”，一行“比例：16:9”，提示词写在以 > 开头的段落里。
// 可选一行“定稿：pages/p07.jpg”：那个文件在，就算画好了；不写就看 <名字>.jpg。
function readJobs() {
  const md = readFileSync(PROMPTS, "utf8");
  const jobs = [];
  for (const section of md.split(/^#{2,3} /m).slice(1)) {
    const lines = section.split(/\r?\n/);
    const name = lines[0].replace(/（.*$/, "").replace(/\s+/g, "").trim(); // “第 7 页（16:9）” → “第7页”
    const refLine = lines.find((l) => l.startsWith("参考图："));
    const prompt = lines.filter((l) => l.startsWith(">")).map((l) => l.replace(/^>\s?/, "")).join(" ").trim();
    if (!refLine || !prompt) continue;
    const refs = refLine.slice("参考图：".length).split("、").map((s) => s.trim()).filter((s) => s && s !== "无"); // “参考图：无” = 不带参考图
    const ratio = lines.find((l) => l.startsWith("比例："))?.slice("比例：".length).trim() || "16:9";
    // 参考图还没有（比如要参考同一本书里还没定稿的页）：先记下来，主程序跳过这一页，其余照画
    const missing = refs.filter((r) => !existsSync(path.join(BASE, r)));
    const final = lines.find((l) => l.startsWith("定稿："))?.slice("定稿：".length).trim() || `${name}.jpg`;
    jobs.push({ name, refs, ratio, prompt, final, missing });
  }
  return jobs;
}

const mime = (f) => (/\.png$/i.test(f) ? "image/png" : /\.webp$/i.test(f) ? "image/webp" : "image/jpeg");
const versions = (name) =>
  existsSync(OUT) ? readdirSync(OUT).map((f) => f.match(new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}-(\\d+)\\.(jpe?g|png)$`))).filter(Boolean).map((m) => Number(m[1])) : [];

// ---------- 调用 ----------

const STREAM = process.env.STREAM !== "0";
let THOUGHTS = process.env.THOUGHTS !== "0";
const clock = () => new Date().toTimeString().slice(0, 8);

// 读流式返回（SSE：每行 “data: {...}”），把各段拼成一个完整的回答。
async function readStream(res, t0) {
  const merged = { candidates: [{ content: { role: "model", parts: [] } }] };
  const decoder = new TextDecoder();
  let buf = "";
  let first = true;
  const handle = (line) => {
    if (!line.startsWith("data:")) return;
    const payload = line.slice(5).trim();
    if (!payload || payload === "[DONE]") return;
    const j = JSON.parse(payload);
    if (j.error) throw Object.assign(new Error(`流里返回错误：${JSON.stringify(j.error).slice(0, 500)}`), { fatal: true });
    const c = j.candidates?.[0];
    if (c?.content?.parts) merged.candidates[0].content.parts.push(...c.content.parts);
    if (c?.finishReason) merged.candidates[0].finishReason = c.finishReason;
    for (const key of ["usageMetadata", "promptFeedback", "modelVersion"]) if (j[key]) merged[key] = j[key];
  };
  for await (const chunk of res.body) {
    if (first) {
      console.log(`  …${clock()} 开始返回（等了 ${Math.round((Date.now() - t0) / 1000)} 秒）`);
      first = false;
    }
    buf += decoder.decode(chunk, { stream: true });
    for (let i; (i = buf.indexOf("\n")) >= 0; ) {
      handle(buf.slice(0, i).replace(/\r$/, ""));
      buf = buf.slice(i + 1);
    }
  }
  buf += decoder.decode();
  if (buf.trim()) handle(buf.trim());
  return merged;
}

// 网络断开（fetch failed / terminated）：几秒后马上重试，最多 6 次。
// 429（同时请求太多）和 5xx：按 30、60、60…秒重试，最多 10 次。以前翻倍等到 4 分钟，可同一时间别的请求都画出来了，白等（2026-12-29）。
async function api(url, init = {}, { stream = false } = {}) {
  for (let attempt = 1; ; attempt++) {
    const t0 = Date.now();
    let res, text;
    try {
      res = await fetch(url, {
        ...init,
        dispatcher,
        headers: { "Content-Type": "application/json", ...(await authHeaders()), ...init.headers },
      });
      if (res.ok && stream) return await readStream(res, t0);
      text = await res.text();
    } catch (e) {
      if (e.fatal) throw e;
      const why = [e.message, e.cause?.code ?? e.cause?.message].filter(Boolean).join(" · ");
      if (attempt < 6) {
        const wait = 3 * attempt;
        console.log(`  …${clock()} 网络断开（${why}，这次连了 ${Math.round((Date.now() - t0) / 1000)} 秒），${wait} 秒后重试`);
        await sleep(wait * 1000);
        continue;
      }
      throw new Error(`网络断开：${why}`);
    }
    if (res.ok) return JSON.parse(text);
    if (res.status === 401 && token && attempt < 3) {
      // gcloud 给的可能是快过期的缓存令牌：作废，重新取一个
      console.log("  …登录令牌失效，重新取一个再试");
      token = null;
      continue;
    }
    if ((res.status === 429 || res.status >= 500) && attempt < 10) {
      const wait = Math.min(60, 30 * attempt);
      console.log(`  …${clock()} ${res.status}，${wait} 秒后重试`);
      await sleep(wait * 1000);
      continue;
    }
    throw new Error(`${res.status} ${text.slice(0, 800)}`);
  }
}

function request(job) {
  const refs = job.refs.map((r) => ({ mime: mime(r), data: readFileSync(path.join(BASE, r)).toString("base64") }));
  if (PROVIDER === "gemini") {
    // Gemini API 的 Interactions 接口
    const body = {
      model: MODEL,
      input: [...refs.map((r) => ({ type: "image", mime_type: r.mime, data: r.data })), { type: "text", text: job.prompt }],
      response_format: { type: "image", mime_type: "image/jpeg", aspect_ratio: job.ratio, image_size: SIZE },
    };
    if (THINKING) body.generation_config = { thinking_level: THINKING };
    return { url: "https://generativelanguage.googleapis.com/v1beta/interactions", body, headers: { "Api-Revision": "2026-05-20" } };
  }
  // Google Cloud Gemini 平台（Vertex）的 generateContent 接口
  const body = {
    contents: [{ role: "user", parts: [...refs.map((r) => ({ inlineData: { mimeType: r.mime, data: r.data } })), { text: job.prompt }] }],
    generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: job.ratio, imageSize: SIZE } },
  };
  const thinking = { ...(THINKING ? { thinkingLevel: THINKING } : {}), ...(STREAM && THOUGHTS ? { includeThoughts: true } : {}) };
  if (Object.keys(thinking).length) body.generationConfig.thinkingConfig = thinking;
  const host = LOCATION === "global" ? "aiplatform.googleapis.com" : `${LOCATION}-aiplatform.googleapis.com`;
  const method = STREAM ? "streamGenerateContent?alt=sse" : "generateContent";
  return { url: `https://${host}/v1/projects/${PROJECT}/locations/${LOCATION}/publishers/google/models/${MODEL}:${method}`, body, stream: STREAM };
}

// 取最后一张图：Interactions 在 output_image / steps 里，generateContent 在 candidates 里。
function imageOf(j) {
  if (j.output_image?.data) return j.output_image.data;
  for (const step of [...(j.steps ?? [])].reverse()) {
    if (step.type !== "model_output") continue;
    const img = [...(step.content ?? [])].reverse().find((c) => c.type === "image" && c.data);
    if (img) return img.data;
  }
  const parts = j.candidates?.[0]?.content?.parts ?? [];
  return [...parts].reverse().find((p) => p.inlineData?.data && !p.thought)?.inlineData.data ?? null; // 跳过思考过程中的草图
}

function textOf(j) {
  return j.output_text ?? (j.candidates?.[0]?.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text).filter(Boolean).join(" ") ?? j.candidates?.[0]?.finishReason;
}

async function draw({ job, k }) {
  const started = Date.now();
  let j;
  try {
    const { url, body, headers, stream } = request(job);
    j = await api(url, { method: "POST", body: JSON.stringify(body), headers }, { stream });
  } catch (e) {
    // 万一这个模型不接受“思考摘要”这个设置，就不要它，再试一次
    if (!(THOUGHTS && STREAM && /^400 /.test(e.message) && /thought|thinking/i.test(e.message))) throw e;
    console.log("  …这个模型不接受思考摘要，去掉再试");
    THOUGHTS = false;
    const { url, body, headers, stream } = request(job);
    j = await api(url, { method: "POST", body: JSON.stringify(body), headers }, { stream });
  }
  let data = imageOf(j);
  // 流式偶尔只返回思考过程就断了（没有图，也没有 finishReason）：这不是模型拒绝，重新要一次
  for (let retry = 1; !data && STREAM && !j.candidates?.[0]?.finishReason && !j.promptFeedback?.blockReason && retry <= 2; retry++) {
    console.log(`  …${job.name}-${k} 只收到思考过程就断了，重画（第 ${retry} 次）`);
    const { url, body, headers, stream } = request(job);
    j = await api(url, { method: "POST", body: JSON.stringify(body), headers }, { stream });
    data = imageOf(j);
  }
  if (!data) {
    writeFileSync(path.join(OUT, `${job.name}-${k}-出错.json`), JSON.stringify(j, null, 2));
    const why = textOf(j) || j.candidates?.[0]?.finishReason || j.promptFeedback?.blockReason;
    throw new Error(`没有返回图片${why ? `：${String(why).slice(0, 300)}` : ""}`);
  }
  const file = `${job.name}-${k}.jpg`;
  writeFileSync(path.join(OUT, file), Buffer.from(data, "base64"));
  return { at: new Date().toISOString(), name: job.name, file, provider: PROVIDER, model: MODEL, size: SIZE, seconds: Math.round((Date.now() - started) / 1000), usage: j.usage ?? j.usageMetadata };
}

// ---------- 主程序 ----------

const rawArgs = process.argv.slice(2);
const args = rawArgs.filter((a, i) => !["--file", "--out"].includes(rawArgs[i - 1]));
const where = PROVIDER === "gemini" ? "Gemini API" : `Gemini 平台 · 项目 ${PROJECT ?? "（未设置）"}`;

if (PROVIDER === "vertex" && !args.includes("--dry") && !PROJECT) {
  console.error("不知道用哪个 Google Cloud 项目：请运行 gcloud auth application-default set-quota-project 你的项目ID，或设置 GOOGLE_CLOUD_PROJECT");
  process.exit(1);
}

if (args.includes("--list")) {
  const url = PROVIDER === "gemini" ? "https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000" : "https://aiplatform.googleapis.com/v1beta1/publishers/google/models?pageSize=500";
  const j = await api(url);
  const models = j.models ?? j.publisherModels ?? [];
  for (const m of models) if (/image|banana/i.test(m.name)) console.log(m.name, m.displayName ? `· ${m.displayName}` : "");
  console.log(`（${where}，共 ${models.length} 个模型，上面是图片模型）`);
  process.exit(0);
}

function appendLog(r) {
  const logPath = path.join(OUT, "log.json");
  const log = existsSync(logPath) ? JSON.parse(readFileSync(logPath, "utf8")) : [];
  log.push(r);
  writeFileSync(logPath, JSON.stringify(log, null, 2));
}

// 局部修改一张已有的图：node 生成.mjs --edit 候选/蜗牛-3.jpg 蜗牛 "要改什么"，结果存成 候选/蜗牛-<下一个号>.jpg
const editAt = args.indexOf("--edit");
if (editAt >= 0) {
  const [img, name, instruction] = args.slice(editAt + 1);
  if (!img || !name || !instruction) {
    console.error('用法：node 生成.mjs --edit 候选/蜗牛-3.jpg 蜗牛 "要改什么"');
    process.exit(1);
  }
  if (!existsSync(path.join(BASE, img))) throw new Error(`找不到要修改的图：${img}`);
  mkdirSync(OUT, { recursive: true });
  const job = { name, refs: [img], ratio: process.env.RATIO ?? "16:9", prompt: instruction };
  const k = Math.max(0, ...versions(name)) + 1;
  console.log(`${where} · ${MODEL}${STREAM ? " · 流式" : ""} · 修改 ${img} → ${name}-${k}.jpg`);
  const r = await draw({ job, k });
  appendLog({ ...r, editOf: img });
  console.log(`✓ ${r.file}（${r.seconds} 秒）`);
  process.exit(0);
}

const all = readJobs();
const names = args.filter((a) => !a.startsWith("--"));
for (const n of names) if (!all.some((j) => j.name === n)) throw new Error(`提示词.md 里没有「${n}」。现有：${all.map((j) => j.name).join("、")}`);
for (const j of all) if (names.includes(j.name) && j.missing.length) throw new Error(`「${j.name}」的参考图找不到：${j.missing.join("、")}`);
// 指定名字：再多画 N 版。不指定：已定稿的跳过，其余补到每张都有 N 版；参考图还没有的也先跳过。
const pending = names.length ? all.filter((j) => names.includes(j.name)) : all.filter((j) => !existsSync(path.join(BASE, j.final)));
for (const j of pending) if (j.missing.length) console.log(`先跳过「${j.name}」：参考图还没有（${j.missing.join("、")}）`);
const tasks = pending.filter((j) => !j.missing.length).flatMap((job) => {
  const have = versions(job.name);
  const count = names.length ? N : Math.max(0, N - have.length);
  const start = Math.max(0, ...have) + 1;
  return Array.from({ length: count }, (_, i) => ({ job, k: start + i }));
});
const jobs = [...new Set(tasks.map((t) => t.job))];

console.log(`${where} · ${MODEL} · ${SIZE}${STREAM ? " · 流式" : ""} · ${tasks.length} 张：${jobs.map((j) => `${j.name}（${j.ratio}）`).join("、") || "没有要画的"}`);
if (args.includes("--dry") || !tasks.length) process.exit(0);

mkdirSync(OUT, { recursive: true });
let next = 0;
let failed = 0;
await Promise.all(
  Array.from({ length: Math.min(CONCURRENCY, tasks.length) }, async () => {
    while (next < tasks.length) {
      const t = tasks[next++];
      try {
        const r = await draw(t);
        appendLog(r); // 每次都重新读写，两个脚本同时跑也不会互相覆盖
        console.log(`✓ ${r.file}（${r.seconds} 秒）`);
      } catch (e) {
        failed++;
        console.log(`✗ ${t.job.name}-${t.k}：${e.message}`);
      }
    }
  }),
);
console.log(`完成 ${tasks.length - failed} 张，失败 ${failed} 张。图在 候选/ 里。`);
