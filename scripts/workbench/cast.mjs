// 读角色库和世界库（src/cast/，由角色库那边维护）。工作台不自己定义角色和世界，只在这里把它们取出来。
// 角色库还没建好、或者简报里直接写了角色时，用简报里写的。
import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const CAST_DIR = path.resolve(process.env.CAST_DIR ?? "src/cast");

async function load(file, name) {
  const full = path.join(CAST_DIR, file);
  if (!existsSync(full)) return [];
  const mod = await import(/* webpackIgnore: true */ pathToFileURL(full).href);
  const value = mod[name] ?? mod.default ?? [];
  return Array.isArray(value) ? value : Object.values(value);
}

let cache;

/** 网页（Next.js）里不能按路径动态加载角色库，由页面把已经 import 好的角色库交进来。 */
export function provideCast(lib) {
  cache = { characters: lib.characters, worlds: lib.worlds };
}

export async function loadCast() {
  cache ??= {
    characters: await load("characters.mjs", "CHARACTERS"),
    worlds: await load("worlds.mjs", "WORLDS"),
  };
  return cache;
}

const matches = (entry, key) => entry.id === key || entry.name === key || (entry.aliases ?? []).includes(key);

/** 把一个角色整理成工作台要用的几个字段。 */
function normalizeCharacter(c) {
  return {
    id: c.id,
    name: c.name,
    prompt: c.prompt ?? [c.look?.body, c.look?.outfit].filter(Boolean).join("，"),
    personality: c.personality ?? [],
    catchphrases: c.catchphrases ?? [],
    sounds: c.sounds ?? [],
    habits: c.habits ?? [],
    likes: c.likes ?? [],
    fears: c.fears ?? [],
    references: (c.references ?? []).map((r) => (typeof r === "string" ? { file: r } : r)),
    guesses: c.guesses ?? [],
  };
}

function normalizeWorld(w) {
  return {
    id: w.id,
    name: w.name,
    setting: w.setting ?? "",
    places: w.places ?? [],
    palette: w.palette ?? "",
    style: w.style ?? "",
    prompt: w.prompt ?? w.setting ?? "",
    references: (w.references ?? []).map((r) => (typeof r === "string" ? { file: r } : r)),
    guesses: w.guesses ?? [],
  };
}

/** 简报里的角色和世界 → 完整的角色和世界。找不到的报错，并列出库里有哪些。 */
export async function resolveCast(brief) {
  const lib = await loadCast();
  const characters = brief.characters.map((c) => {
    if (typeof c !== "string") return normalizeCharacter(c);
    const found = lib.characters.find((x) => matches(x, c));
    if (!found) {
      const known = lib.characters.map((x) => x.id).join("、") || "（角色库还是空的，可以先在简报里直接写角色）";
      throw new Error(`角色库里没有「${c}」。现有：${known}`);
    }
    return normalizeCharacter(found);
  });

  let world = null;
  if (typeof brief.world === "string") {
    const found = lib.worlds.find((x) => matches(x, brief.world));
    if (!found) {
      const known = lib.worlds.map((x) => x.id).join("、") || "（世界库还是空的）";
      throw new Error(`世界库里没有「${brief.world}」。现有：${known}`);
    }
    world = normalizeWorld(found);
  } else if (brief.world) {
    world = normalizeWorld(brief.world);
  }
  return { characters, world };
}
