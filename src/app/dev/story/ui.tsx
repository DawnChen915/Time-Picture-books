"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useState } from "react";
import type { Character, World } from "@/cast";

export type { Character, World };

/** The character and world library (src/cast), with the library books they appear in. */
export type CastSummary = {
  characters: Character[];
  worlds: World[];
  books: Record<string, { title: string; summary: string; cover: string | null }>;
};

/** A character's or world's main picture: its first reference. */
export const pictureOf = (x: { references: { file: string }[] }) => x.references[0]?.file ?? null;

export type CheckResult = { level: "error" | "warn"; rule: string; page: string | null; msg: string };

/** A brief as stored in brief.json. Characters and the world are library ids, or written out in full. */
export type BriefData = {
  id: string;
  theme: string;
  idea?: string;
  ages: [number, number];
  characters: (string | { id: string; name: string; [k: string]: unknown })[];
  world?: string | { id: string; name: string; [k: string]: unknown };
  pages?: number;
  notes?: string;
};

/** Pictures under public/ are served from the site root; character sheets elsewhere by /api/dev/cast-image. */
export const castImageUrl = (file: string) =>
  file.startsWith("public/") ? file.slice("public".length) : `/api/dev/cast-image?file=${encodeURIComponent(file)}`;

/** POST/GET JSON and throw the server's Chinese error message. */
export async function api<T = Record<string, unknown>>(url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, body === undefined ? { cache: "no-store" } : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  if (!res) throw new Error("连不上本地服务器：命令行窗口里的 npm run dev 还开着吗？");
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(json.error ?? `出错了（${res.status}）`), { results: json.results });
  return json as T;
}

export function Button({
  children,
  onClick,
  busy,
  disabled,
  kind = "primary",
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  busy?: boolean;
  disabled?: boolean;
  kind?: "primary" | "secondary" | "danger";
  type?: "button" | "submit";
}) {
  const style = {
    primary: "bg-accent text-white hover:brightness-95",
    secondary: "bg-white text-stone-700 ring-1 ring-stone-300 hover:bg-stone-50",
    danger: "bg-white text-red-700 ring-1 ring-red-300 hover:bg-red-50",
  }[kind];
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={busy || disabled}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${style}`}
    >
      {busy && <span className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  );
}

/** An error or note box. Multi-line messages (zod errors, check reports) keep their line breaks. */
export function Notice({ kind, children }: { kind: "error" | "ok" | "info" | "warn"; children: React.ReactNode }) {
  const style = {
    error: "bg-red-50 text-red-800 ring-red-200",
    ok: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    info: "bg-sky-50 text-sky-900 ring-sky-200",
    warn: "bg-amber-50 text-amber-900 ring-amber-200",
  }[kind];
  return <div className={`whitespace-pre-wrap rounded-lg px-4 py-3 text-sm ring-1 ${style}`}>{children}</div>;
}

export function CheckList({ results }: { results: CheckResult[] }) {
  if (!results.length) return <Notice kind="ok">✓ 四条规则都检查过了，没发现问题。（是否真的好笑、好念，还要人来读。）</Notice>;
  const errors = results.filter((r) => r.level === "error").length;
  return (
    <div className="space-y-1">
      <p className="text-sm text-stone-600">
        {errors} 个<span className="text-red-700">要改</span>，{results.length - errors} 个<span className="text-amber-700">提醒</span>
      </p>
      <ul className="space-y-1 text-sm">
        {results.map((r, i) => (
          <li key={i} className={r.level === "error" ? "text-red-700" : "text-amber-800"}>
            {r.level === "error" ? "✗" : "△"} [{r.rule}]{r.page ? ` ${r.page}` : ""} {r.msg}
          </li>
        ))}
      </ul>
    </div>
  );
}

const field = "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none";

/**
 * The brief form: theme, ages, characters and world picked from the library. Characters or a world
 * written out in brief.json (not from the library) are kept as they are.
 */
export function BriefForm({
  initial,
  cast,
  isNew,
  onSubmit,
  submitLabel,
  onShowCharacter,
}: {
  initial: BriefData;
  cast: CastSummary;
  isNew: boolean;
  onSubmit: (brief: BriefData) => Promise<void>;
  submitLabel: string;
  /** Open a character's full card (the ⓘ next to each picked character). */
  onShowCharacter?: (id: string) => void;
}) {
  const [b, setB] = useState<BriefData>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (patch: Partial<BriefData>) => setB((x) => ({ ...x, ...patch }));
  const picked = new Set(b.characters.filter((c): c is string => typeof c === "string"));
  const inline = b.characters.filter((c) => typeof c !== "string") as { id: string; name: string }[];
  const toggle = (id: string) =>
    set({ characters: picked.has(id) ? b.characters.filter((c) => c !== id) : [...b.characters, id] });
  const worldValue = typeof b.world === "string" ? b.world : b.world ? "__inline" : "";
  const worldOrder: (string | undefined)[] = [...cast.worlds.map((w) => w.id), undefined];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    // Drop empty optional fields so brief.json stays clean.
    const clean: BriefData = { ...b, id: b.id.trim() };
    for (const k of ["idea", "notes"] as const) if (!clean[k]?.trim()) delete clean[k];
    if (!clean.pages) delete clean.pages;
    if (!clean.world) delete clean.world;
    try {
      await onSubmit(clean);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      {isNew && (
        <label className="block space-y-1">
          <span className="text-sm font-medium">书的 id（英文小写和连字符，以后是图片文件夹的名字）</span>
          <input className={field} value={b.id} onChange={(e) => set({ id: e.target.value })} placeholder="比如 fox-first-snow" required />
        </label>
      )}
      <label className="block space-y-1">
        <span className="text-sm font-medium">这本书关于什么</span>
        <input className={field} value={b.theme} onChange={(e) => set({ theme: e.target.value })} placeholder="一种情绪、一个生活场景、一个认知点，比如：第一次自己睡觉" required />
      </label>
      <label className="block space-y-1">
        <span className="text-sm font-medium">一句话设想（可以不写，让 Claude 自己想）</span>
        <input className={field} value={b.idea ?? ""} onChange={(e) => set({ idea: e.target.value })} />
      </label>
      <div className="flex flex-wrap gap-6">
        <label className="space-y-1">
          <span className="block text-sm font-medium">年龄</span>
          <span className="flex items-center gap-2 text-sm">
            <input type="number" min={0} max={12} className={`${field} w-20`} value={b.ages[0]} onChange={(e) => set({ ages: [Number(e.target.value), b.ages[1]] })} />
            到
            <input type="number" min={0} max={12} className={`${field} w-20`} value={b.ages[1]} onChange={(e) => set({ ages: [b.ages[0], Number(e.target.value)] })} />
            岁
          </span>
        </label>
        <label className="space-y-1">
          <span className="block text-sm font-medium">内页数（不写就按年龄段）</span>
          <input
            type="number"
            min={4}
            max={30}
            className={`${field} w-28`}
            value={b.pages ?? ""}
            onChange={(e) => set({ pages: e.target.value ? Number(e.target.value) : undefined })}
          />
        </label>
        <label className="space-y-1">
          <span className="block text-sm font-medium">世界</span>
          <select
            className={`${field} w-56`}
            value={worldValue}
            onChange={(e) => set({ world: e.target.value === "__inline" ? b.world : e.target.value || undefined })}
          >
            <option value="">不指定（Claude 自己定一个地点）</option>
            {cast.worlds.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
            {worldValue === "__inline" && typeof b.world === "object" && <option value="__inline">{b.world.name}（简报里自己写的）</option>}
          </select>
        </label>
      </div>

      <div className="space-y-2">
        <span className="text-sm font-medium">角色（点选；第一个是主角）</span>
        {worldOrder.map((wid) => {
          const chars = cast.characters.filter((c) => c.worldId === wid);
          if (!chars.length) return null;
          return (
            <div key={wid ?? "none"} className="space-y-1">
              <p className="text-xs text-stone-500">{wid ? cast.worlds.find((w) => w.id === wid)?.name : "其他"}</p>
              <div className="flex flex-wrap gap-2">
                {chars.map((c) => {
                  const on = picked.has(c.id);
                  const order = b.characters.indexOf(c.id);
                  return (
                    <span key={c.id} className="inline-flex items-center">
                    <button
                      type="button"
                      onClick={() => toggle(c.id)}
                      title={`${c.role}\n性格：${c.personality.join("；")}`}
                      className={`flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm ring-1 transition ${on ? "bg-accent/10 ring-accent" : "bg-white ring-stone-200 hover:ring-stone-400"}`}
                    >
                      {pictureOf(c) ? (
                        <img src={castImageUrl(pictureOf(c)!)} alt="" loading="lazy" className="h-8 w-8 rounded-full object-cover" />
                      ) : (
                        <span className="h-8 w-8 rounded-full bg-stone-100" />
                      )}
                      {c.name}
                      {on && <span className="text-xs text-accent">{order === 0 ? "主角" : order + 1}</span>}
                    </button>
                    {onShowCharacter && (
                      <button type="button" onClick={() => onShowCharacter(c.id)} title="看角色卡" className="ml-0.5 px-1 text-stone-400 hover:text-accent">
                        ⓘ
                      </button>
                    )}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
        {inline.length > 0 && <p className="text-xs text-stone-500">简报里自己写的角色（在 brief.json 里改）：{inline.map((c) => c.name).join("、")}</p>}
      </div>

      <label className="block space-y-1">
        <span className="text-sm font-medium">其他要求（可以不写）</span>
        <textarea className={field} rows={3} value={b.notes ?? ""} onChange={(e) => set({ notes: e.target.value })} placeholder="比如：冬天，但画面要暖；小熊这时候要去冬眠了" />
      </label>

      {error && <Notice kind="error">{error}</Notice>}
      <Button type="submit" busy={busy} disabled={!b.characters.length}>
        {submitLabel}
      </Button>
    </form>
  );
}

/** The two halves of the workbench: the books and the character and world library. */
export function WorkbenchNav({ current, books, characters }: { current: "books" | "cast"; books?: number; characters?: number }) {
  const tab = (active: boolean) => `rounded-full px-4 py-2 text-sm transition ${active ? "bg-stone-800 text-white" : "text-stone-600 hover:bg-stone-100"}`;
  return (
    <nav className="flex gap-1">
      <Link href="/dev/story" className={tab(current === "books")}>
        我的书{books !== undefined ? ` ${books}` : ""}
      </Link>
      <Link href="/dev/cast" className={tab(current === "cast")}>
        角色与世界观{characters !== undefined ? ` ${characters}` : ""}
      </Link>
    </nav>
  );
}
