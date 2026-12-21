// 用 Gemini（Nano Banana）画一张图。登录方式和 代码绘本样张/角色设定/生成.mjs 一样：
//   · 默认走 Google Cloud 的 Gemini 平台（Vertex AI），用 gcloud 的登录信息：
//     先找 gcloud auth application-default login 留下的 ADC，没有就借用 gcloud auth login（gcloud auth print-access-token）。
//     项目取自 GOOGLE_CLOUD_PROJECT，或 ADC 的配额项目，或 gcloud 的默认项目。
//   · 只有 GEMINI_API_KEY、没有 gcloud 登录时才走 Gemini API。
// 代理：GEMINI_PROXY / HTTPS_PROXY（.env.local）。可选：GEMINI_IMAGE_MODEL（默认 gemini-nano-banana-3）、LOCATION（默认 global）、SIZE（默认 2K）。
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { Agent, fetch, ProxyAgent } from "undici";

const env = (k) => process.env[k];
const model = () => env("GEMINI_IMAGE_MODEL") ?? env("MODEL") ?? "gemini-nano-banana-3";
const location = () => env("LOCATION") ?? "global";
const imageSize = () => env("SIZE") ?? "2K";

let dispatcher;
function getDispatcher() {
  if (dispatcher) return dispatcher;
  const proxy = env("GEMINI_PROXY") || env("HTTPS_PROXY") || env("https_proxy") || env("ALL_PROXY");
  // 流式时谷歌一直在传思考过程；连上了却 2 分钟没开始返回、或者中途 3 分钟没新数据，就当断了，重试。
  const timeouts = { headersTimeout: 120_000, bodyTimeout: 180_000 };
  dispatcher = proxy ? new ProxyAgent({ uri: proxy, ...timeouts }) : new Agent(timeouts);
  return dispatcher;
}

// ---------- 登录 ----------

function gcloudDir() {
  return env("CLOUDSDK_CONFIG") || (env("APPDATA") ? path.join(env("APPDATA"), "gcloud") : path.join(env("HOME") ?? "", ".config", "gcloud"));
}

function readAdc() {
  const file = env("GOOGLE_APPLICATION_CREDENTIALS") || path.join(gcloudDir(), "application_default_credentials.json");
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
}

function gcloudProject() {
  const f = path.join(gcloudDir(), "configurations", "config_default");
  if (!existsSync(f)) return null;
  return readFileSync(f, "utf8").match(/^\s*project\s*=\s*(\S+)/m)?.[1] ?? null;
}

/** 现在会用哪种方式、哪个项目出图。 */
export function geminiSetup() {
  const adc = readAdc();
  const project = env("GOOGLE_CLOUD_PROJECT") || adc?.quota_project_id || gcloudProject();
  const provider = env("PROVIDER") ?? (adc || project || !env("GEMINI_API_KEY") ? "vertex" : "gemini");
  return { adc, project, provider, model: model(), login: adc ? "gcloud ADC" : provider === "gemini" ? "GEMINI_API_KEY" : "gcloud auth login" };
}

function gcloudToken() {
  const candidates = [
    env("LOCALAPPDATA") && path.join(env("LOCALAPPDATA"), "Google", "Cloud SDK", "google-cloud-sdk", "bin", "gcloud.cmd"),
    env("ProgramFiles(x86)") && path.join(env("ProgramFiles(x86)"), "Google", "Cloud SDK", "google-cloud-sdk", "bin", "gcloud.cmd"),
  ].filter((f) => f && existsSync(f));
  const gcloud = candidates[0] ? `"${candidates[0]}"` : "gcloud";
  const proxy = env("GEMINI_PROXY") || env("HTTPS_PROXY") || "";
  try {
    return execSync(`${gcloud} auth print-access-token`, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, HTTPS_PROXY: proxy, HTTP_PROXY: proxy } }).trim();
  } catch (e) {
    throw new Error(`没有 gcloud 登录信息，取不到令牌：${String(e.stderr || e.message).trim().slice(0, 300)}。请在命令行运行 gcloud auth login`);
  }
}

let token = null;
async function accessToken() {
  if (token && token.until > Date.now() + 60_000) return token.value;
  const adc = readAdc();
  if (!adc) {
    // gcloud 返回的可能是它缓存的旧令牌，剩余时间不明，只用 10 分钟
    token = { value: gcloudToken(), until: Date.now() + 10 * 60_000 };
    return token.value;
  }
  if (adc.type !== "authorized_user") throw new Error(`暂不支持这种登录信息：${adc.type}`);
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    dispatcher: getDispatcher(),
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "refresh_token", client_id: adc.client_id, client_secret: adc.client_secret, refresh_token: adc.refresh_token }),
  });
  const j = await res.json();
  if (!res.ok) throw new Error(`刷新 Google 登录失败：${res.status} ${j.error_description ?? j.error ?? ""}。请重新运行 gcloud auth application-default login`);
  token = { value: j.access_token, until: Date.now() + j.expires_in * 1000 };
  return token.value;
}

async function authHeaders(setup) {
  if (setup.provider === "gemini") return { "x-goog-api-key": env("GEMINI_API_KEY") };
  return { Authorization: `Bearer ${await accessToken()}`, ...(setup.project ? { "x-goog-user-project": setup.project } : {}) };
}

/** 只试一下能不能拿到登录令牌，不出图。 */
export async function checkLogin() {
  const setup = geminiSetup();
  if (setup.provider === "vertex" && !setup.project) throw new Error("不知道用哪个 Google Cloud 项目：在 .env.local 里写 GOOGLE_CLOUD_PROJECT=你的项目ID");
  await authHeaders(setup);
  return { provider: setup.provider, project: setup.project, model: setup.model, login: setup.login };
}

// ---------- 调用 ----------

async function readStream(res) {
  const merged = { candidates: [{ content: { role: "model", parts: [] } }] };
  const decoder = new TextDecoder();
  let buf = "";
  const handle = (line) => {
    if (!line.startsWith("data:")) return;
    const payload = line.slice(5).trim();
    if (!payload || payload === "[DONE]") return;
    const j = JSON.parse(payload);
    if (j.error) throw Object.assign(new Error(`谷歌返回错误：${JSON.stringify(j.error).slice(0, 500)}`), { fatal: true });
    const c = j.candidates?.[0];
    if (c?.content?.parts) merged.candidates[0].content.parts.push(...c.content.parts);
    if (c?.finishReason) merged.candidates[0].finishReason = c.finishReason;
    for (const key of ["usageMetadata", "promptFeedback", "modelVersion"]) if (j[key]) merged[key] = j[key];
  };
  for await (const chunk of res.body) {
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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 网络断开：几秒后重试，最多 5 次；429 和 5xx：30、60、120 秒退避。
async function call(setup, url, body, { stream, headers = {} }) {
  for (let attempt = 1; ; attempt++) {
    let res, text;
    try {
      res = await fetch(url, {
        method: "POST",
        dispatcher: getDispatcher(),
        headers: { "Content-Type": "application/json", ...(await authHeaders(setup)), ...headers },
        body: JSON.stringify(body),
      });
      if (res.ok && stream) return await readStream(res);
      text = await res.text();
    } catch (e) {
      if (e.fatal || attempt >= 5) throw new Error(`网络断开：${[e.message, e.cause?.code ?? e.cause?.message].filter(Boolean).join(" · ")}。检查代理（.env.local 里的 HTTPS_PROXY）是否开着`);
      await sleep(3000 * attempt);
      continue;
    }
    if (res.ok) return JSON.parse(text);
    if (res.status === 401 && token && attempt < 3) {
      token = null;
      continue;
    }
    if ((res.status === 429 || res.status >= 500) && attempt < 4) {
      await sleep(30_000 * 2 ** (attempt - 1));
      continue;
    }
    if (res.status === 401 || res.status === 403) {
      throw new Error(`Google 拒绝了（${res.status}）：登录过期或没有权限。先开代理，再在命令行运行 gcloud auth login（或 gcloud auth application-default login），然后重试。\n${text.slice(0, 300)}`);
    }
    throw new Error(`${res.status} ${text.slice(0, 600)}`);
  }
}

const mime = (f) => (/\.png$/i.test(f) ? "image/png" : /\.webp$/i.test(f) ? "image/webp" : "image/jpeg");

function imageOf(j) {
  if (j.output_image?.data) return j.output_image.data;
  for (const step of [...(j.steps ?? [])].reverse()) {
    const img = step.type === "model_output" && [...(step.content ?? [])].reverse().find((c) => c.type === "image" && c.data);
    if (img) return img.data;
  }
  const parts = j.candidates?.[0]?.content?.parts ?? [];
  return [...parts].reverse().find((p) => p.inlineData?.data && !p.thought)?.inlineData.data ?? null; // 跳过思考过程里的草图
}

function whyNoImage(j) {
  const text = j.output_text ?? (j.candidates?.[0]?.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text).filter(Boolean).join(" ");
  return text || j.candidates?.[0]?.finishReason || j.promptFeedback?.blockReason || "";
}

/**
 * 画一张图。refs 是参考图的绝对路径；ratio 如 "16:9"。返回 JPEG 的 Buffer 和用时等信息。
 * @param {{ prompt: string; refs?: string[]; ratio?: string }} job
 */
export async function drawImage({ prompt, refs = [], ratio = "16:9" }) {
  const setup = geminiSetup();
  if (setup.provider === "vertex" && !setup.project) throw new Error("不知道用哪个 Google Cloud 项目：在 .env.local 里写 GOOGLE_CLOUD_PROJECT=你的项目ID");
  const images = refs.map((f) => ({ mime: mime(f), data: readFileSync(f).toString("base64") }));
  const started = Date.now();
  let url, body, stream, headers;
  if (setup.provider === "gemini") {
    url = "https://generativelanguage.googleapis.com/v1beta/interactions";
    body = {
      model: setup.model,
      input: [...images.map((r) => ({ type: "image", mime_type: r.mime, data: r.data })), { type: "text", text: prompt }],
      response_format: { type: "image", mime_type: "image/jpeg", aspect_ratio: ratio, image_size: imageSize() },
    };
    headers = { "Api-Revision": "2026-05-20" };
    stream = false;
  } else {
    const host = location() === "global" ? "aiplatform.googleapis.com" : `${location()}-aiplatform.googleapis.com`;
    url = `https://${host}/v1/projects/${setup.project}/locations/${location()}/publishers/google/models/${setup.model}:streamGenerateContent?alt=sse`;
    body = {
      contents: [{ role: "user", parts: [...images.map((r) => ({ inlineData: { mimeType: r.mime, data: r.data } })), { text: prompt }] }],
      generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: ratio, imageSize: imageSize() }, thinkingConfig: { includeThoughts: true } },
    };
    stream = true;
  }
  let j = await call(setup, url, body, { stream, headers });
  let data = imageOf(j);
  // 流式偶尔只返回思考过程就断了（没有图也没有结束原因）：不是拒绝，再要一次
  for (let retry = 0; !data && stream && !j.candidates?.[0]?.finishReason && !j.promptFeedback?.blockReason && retry < 2; retry++) {
    j = await call(setup, url, body, { stream, headers });
    data = imageOf(j);
  }
  if (!data) {
    const why = whyNoImage(j);
    throw new Error(`Gemini 没有返回图片${why ? `：${String(why).slice(0, 300)}` : ""}`);
  }
  return { image: Buffer.from(data, "base64"), seconds: Math.round((Date.now() - started) / 1000), model: setup.model, provider: setup.provider };
}

/** "1536x864" → "16:9"：取 Gemini 支持的比例里最接近的。 */
export function ratioOf(size) {
  const [w, h] = String(size).split("x").map(Number);
  if (!w || !h) return "16:9";
  const options = ["1:1", "2:3", "3:2", "3:4", "4:3", "4:5", "5:4", "9:16", "16:9", "21:9"];
  return options.reduce((best, r) => {
    const [a, b] = r.split(":").map(Number);
    const [c, d] = best.split(":").map(Number);
    return Math.abs(a / b - w / h) < Math.abs(c / d - w / h) ? r : best;
  });
}
