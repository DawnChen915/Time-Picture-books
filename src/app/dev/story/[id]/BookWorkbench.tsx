"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BookCast, CharacterModal, type WorkbenchBook } from "../CastBrowser";
import { api, BriefForm, Button, CheckList, Notice, type BriefData, type CastSummary, type CheckResult } from "../ui";

type Page = {
  beat: string;
  role: "setup" | "repeat" | "twist" | "ending" | "other";
  turn: "hook" | "reveal" | "none";
  text: string;
  pictureAdds: string;
  cast: string[];
  layout: "standard" | "full";
  imagePrompt: string;
};
type Board = {
  title: string;
  summary: string;
  dedication: string;
  logline: string;
  pattern: { repeated: string; twist: string };
  cover: { imagePrompt: string; cast: string[] };
  pages: Page[];
  selfCheck: Record<"turn" | "three" | "complement" | "aloud", string>;
};
type DrawPage = { page: string; size: string; prompt: string; pagePrompt: string; drafts: string[]; picked: boolean };
type State = {
  id: string;
  brief: BriefData;
  briefError: string | null;
  board: Board | null;
  boardError: string | null;
  results: CheckResult[];
  exported: { doc: boolean; script: boolean };
  drawing: { title: string; references: { file: string; exists: boolean }[]; pages: DrawPage[] } | null;
  drawError: string | null;
  hasClaudeKey: boolean;
  gemini: { provider: string; project: string | null; model: string; login: string };
};

const STEPS = [
  { key: "brief", label: "简报" },
  { key: "write", label: "写故事" },
  { key: "board", label: "分镜和检查" },
  { key: "export", label: "导出" },
  { key: "draw", label: "出图" },
] as const;
type StepKey = (typeof STEPS)[number]["key"];

const pageId = (i: number) => `p${String(i + 1).padStart(2, "0")}`;
const ROLE: Record<Page["role"], string> = { setup: "开场", repeat: "重复", twist: "反转", ending: "结尾", other: "" };
const TURN: Record<Page["turn"], string> = { hook: "钩子 →", reveal: "揭晓", none: "" };

/** One book in the workbench: the five steps of `npm run story` + drawing, as tabs. */
export function BookWorkbench({ id }: { id: string }) {
  const [state, setState] = useState<State | null>(null);
  const [cast, setCast] = useState<CastSummary | null>(null);
  const [books, setBooks] = useState<WorkbenchBook[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<StepKey | null>(null);

  const reload = useCallback(async () => {
    try {
      const s = await api<State>(`/api/dev/story/${id}`);
      setState(s);
      setError(null);
      return s;
    } catch (e) {
      setError((e as Error).message);
      return null;
    }
  }, [id]);

  useEffect(() => {
    reload().then((s) => {
      if (!s) return;
      // Open the first step that still needs doing.
      setStep((cur) => cur ?? (s.briefError ? "brief" : !s.board ? "write" : s.results.some((r) => r.level === "error") ? "board" : !s.exported.script ? "export" : "draw"));
    });
    api<{ cast: CastSummary; books: WorkbenchBook[] }>("/api/dev/story").then((d) => {
      setCast(d.cast);
      setBooks(d.books);
    }, () => {});
  }, [reload]);

  if (error && !state) return <main className="mx-auto max-w-5xl p-6"><Notice kind="error">{error}</Notice></main>;
  if (!state || !step) return <main className="mx-auto max-w-5xl p-6 text-sm text-stone-500">读取中…</main>;

  const errors = state.results.filter((r) => r.level === "error").length;
  const drawn = state.drawing?.pages.filter((p) => p.picked).length ?? 0;
  const status: Record<StepKey, string> = {
    brief: state.briefError ? "要改" : "✓",
    write: state.board ? "✓" : "",
    board: !state.board ? "" : errors ? `${errors} 个要改` : "✓",
    export: state.exported.script ? "✓" : "",
    draw: state.drawing ? `${drawn}/${state.drawing.pages.length}` : "",
  };

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <header className="space-y-1">
        <Link href="/dev/story" className="text-sm text-stone-500 hover:text-accent">
          ← 所有的书
        </Link>
        <h1 className="font-serif text-2xl">{state.board ? `《${state.board.title}》` : state.brief.theme}</h1>
        <p className="text-xs text-stone-400">workbench/{id}/</p>
      </header>

      {cast && (
        <BookCast
          cast={cast}
          workbench={books}
          characterIds={state.brief.characters.map((c) => (typeof c === "string" ? c : c.id))}
          worldId={typeof state.brief.world === "string" ? state.brief.world : null}
        />
      )}

      <nav className="flex flex-wrap gap-2">
        {STEPS.map((s, i) => (
          <button
            key={s.key}
            onClick={() => setStep(s.key)}
            className={`rounded-full px-4 py-2 text-sm ring-1 transition ${step === s.key ? "bg-accent text-white ring-accent" : "bg-white ring-stone-200 hover:ring-stone-400"}`}
          >
            {i + 1}. {s.label}
            {status[s.key] && <span className={`ml-2 text-xs ${step === s.key ? "text-white/80" : status[s.key] === "✓" ? "text-emerald-600" : "text-amber-700"}`}>{status[s.key]}</span>}
          </button>
        ))}
      </nav>

      {error && <Notice kind="error">{error}</Notice>}

      <section className="rounded-xl bg-white p-5 ring-1 ring-stone-200">
        {step === "brief" && (
          <BriefStep state={state} cast={cast} books={books} onSaved={async () => { await reload(); setStep("write"); }} />
        )}
        {step === "write" && <WriteStep state={state} onDone={async () => { await reload(); setStep("board"); }} />}
        {step === "board" && <BoardStep state={state} cast={cast} reload={reload} goWrite={() => setStep("write")} goExport={() => setStep("export")} />}
        {step === "export" && <ExportStep state={state} onDone={async () => { await reload(); }} goDraw={() => setStep("draw")} />}
        {step === "draw" && <DrawStep state={state} reload={reload} />}
      </section>
    </main>
  );
}

function BriefStep({ state, cast, books, onSaved }: { state: State; cast: CastSummary | null; books: WorkbenchBook[]; onSaved: () => Promise<void> }) {
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  if (!cast) return <p className="text-sm text-stone-500">读取角色库…</p>;
  return (
    <div className="space-y-4">
      {state.briefError && <Notice kind="error">{state.briefError}</Notice>}
      {saved && <Notice kind="ok">✓ 简报存好了</Notice>}
      <BriefForm
        initial={state.brief}
        cast={cast}
        isNew={false}
        submitLabel="保存简报"
        onShowCharacter={setOpen}
        onSubmit={async (brief) => {
          await api(`/api/dev/story/${state.id}`, { action: "saveBrief", brief });
          setSaved(true);
          await onSaved();
        }}
      />
      {state.board && <p className="text-xs text-stone-500">改了简报以后，要回到「写故事」重新写一版，分镜稿才会跟着变。</p>}
      {open && <CharacterModal id={open} cast={cast} workbench={books} onClose={() => setOpen(null)} onShowCharacter={setOpen} />}
    </div>
  );
}

/** Copy text to the clipboard; falls back to selecting a textarea when the browser refuses. */
async function copy(text: string, fallback: HTMLTextAreaElement | null) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    if (fallback) {
      fallback.focus();
      fallback.select();
      return document.execCommand("copy");
    }
    return false;
  }
}

function WriteStep({ state, onDone }: { state: State; onDone: () => Promise<void> }) {
  const [prompt, setPrompt] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [revise, setRevise] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ kind: "error" | "ok" | "info"; text: string } | null>(null);
  const promptBox = useRef<HTMLTextAreaElement>(null);
  const started = useRef(0);
  const [, tick] = useState(0);

  useEffect(() => {
    if (busy !== "write") return;
    const t = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, [busy]);

  if (state.briefError) return <Notice kind="error">简报还有问题，先回到「简报」改好。{"\n"}{state.briefError}</Notice>;

  async function makePrompt() {
    setBusy("prompt");
    setMsg(null);
    try {
      const { text } = await api<{ text: string }>(`/api/dev/story/${state.id}`, { action: "prompt" });
      setPrompt(text);
      await new Promise((r) => setTimeout(r, 0));
      const ok = await copy(text, promptBox.current);
      setCopied(ok ? "提示词已经复制好了，去 claude.ai 粘贴（Ctrl+V）。" : "浏览器没让自动复制：点一下下面的框，按 Ctrl+A 全选、Ctrl+C 复制。");
    } catch (e) {
      setMsg({ kind: "error", text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  }

  async function importReply() {
    setBusy("import");
    setMsg(null);
    try {
      await api(`/api/dev/story/${state.id}`, { action: "import", text: reply });
      setReply("");
      await onDone();
    } catch (e) {
      setMsg({ kind: "error", text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  }

  async function writeNow(withRevise: boolean) {
    setBusy("write");
    started.current = Date.now();
    setMsg({ kind: "info", text: "Claude 正在写，一般 1–3 分钟，别关这个页面…" });
    try {
      await api(`/api/dev/story/${state.id}`, { action: "write", revise: withRevise ? revise.trim() || true : false });
      setRevise("");
      setMsg(null);
      await onDone();
    } catch (e) {
      setMsg({ kind: "error", text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-8">
      {state.board && (
        <Notice kind="info">
          已经有一版分镜稿《{state.board.title}》。再写或再导入一版会把它替换掉（旧的一版自动留在 workbench/{state.id}/storyboard.v几.json）。
        </Notice>
      )}

      <div className="space-y-4">
        <h2 className="font-serif text-xl">用 claude.ai 写（不需要 API key）</h2>
        <ol className="space-y-5 text-sm">
          <li className="space-y-2">
            <p className="font-medium">① 复制提示词</p>
            <Button onClick={makePrompt} busy={busy === "prompt"}>
              {prompt ? "重新生成并复制" : "生成并复制提示词"}
            </Button>
            {copied && <p className="text-emerald-700">{copied}</p>}
            {prompt && (
              <details>
                <summary className="cursor-pointer text-stone-500">看看提示词（{prompt.length} 字）</summary>
                <textarea ref={promptBox} readOnly value={prompt} rows={10} className="mt-2 w-full rounded-lg border border-stone-300 p-2 font-mono text-xs" />
              </details>
            )}
            {!prompt && <textarea ref={promptBox} readOnly value="" className="hidden" />}
          </li>
          <li className="space-y-2">
            <p className="font-medium">② 打开 claude.ai，新建一个对话，粘贴，发送</p>
            <a href="https://claude.ai/new" target="_blank" rel="noreferrer" className="inline-block rounded-full bg-white px-4 py-2 text-sm ring-1 ring-stone-300 hover:bg-stone-50">
              打开 claude.ai ↗
            </a>
            <p className="text-stone-500">回复是一大段 JSON。想改哪里，可以直接在那个对话里接着说（比如“小鸟那一段不够好笑，再改改，还是只回复 JSON”），满意了再复制最新的回复。</p>
          </li>
          <li className="space-y-2">
            <p className="font-medium">③ 把 Claude 的回复整段复制过来，粘贴到这里</p>
            <p className="text-stone-500">在 claude.ai 里点回复下面的“复制”按钮最省事。前后多了几句话、或者带着 ```json 也没关系。</p>
            <textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              rows={8}
              placeholder='{ "title": "…", "pages": [ … ] }'
              className="w-full rounded-lg border border-stone-300 p-2 font-mono text-xs focus:border-accent focus:outline-none"
            />
            <Button onClick={importReply} busy={busy === "import"} disabled={!reply.trim()}>
              导入分镜稿
            </Button>
          </li>
        </ol>
      </div>

      <div className="space-y-3 border-t border-stone-200 pt-6">
        <h2 className="font-serif text-xl">让 Claude 直接写（需要 API key）</h2>
        {!state.hasClaudeKey && (
          <p className="text-sm text-stone-500">
            没有找到 ANTHROPIC_API_KEY，这部分先用不了。以后有了 key，写进仓库根目录的 .env.local（一行 ANTHROPIC_API_KEY=…），重启 npm run dev 就能用。
          </p>
        )}
        {state.hasClaudeKey && (
          <div className="space-y-3">
            <Button onClick={() => writeNow(false)} busy={busy === "write"} disabled={!!busy}>
              {state.board ? "重新写一版" : "写一版"}
            </Button>
            {state.board && (
              <div className="space-y-2">
                <textarea
                  value={revise}
                  onChange={(e) => setRevise(e.target.value)}
                  rows={3}
                  placeholder="修改意见，比如：第三次重复太像第二次，换个地方（不写就只按规则检查结果改）"
                  className="w-full rounded-lg border border-stone-300 p-2 text-sm focus:border-accent focus:outline-none"
                />
                <Button kind="secondary" onClick={() => writeNow(true)} busy={busy === "write"} disabled={!!busy}>
                  在这一版上改
                </Button>
              </div>
            )}
            {busy === "write" && <p className="text-sm text-stone-500">已经 {Math.round((Date.now() - started.current) / 1000)} 秒…</p>}
          </div>
        )}
      </div>

      {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}
    </div>
  );
}

const area = "w-full rounded-lg border border-stone-200 bg-stone-50/50 px-2 py-1.5 text-sm focus:border-accent focus:bg-white focus:outline-none";

function BoardStep({ state, cast, reload, goWrite, goExport }: { state: State; cast: CastSummary | null; reload: () => Promise<State | null>; goWrite: () => void; goExport: () => void }) {
  const [board, setBoard] = useState<Board | null>(state.board);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "error" | "ok"; text: string } | null>(null);

  useEffect(() => {
    setBoard(state.board);
    setDirty(false);
  }, [state.board]);

  if (state.boardError) return <Notice kind="error">{state.boardError}</Notice>;
  if (!board)
    return (
      <div className="space-y-3">
        <p className="text-sm text-stone-600">还没有分镜稿。</p>
        <Button onClick={goWrite}>去写故事</Button>
      </div>
    );

  const brief = state.brief;
  const nameOf = (cid: string) => {
    const c = brief.characters.find((x) => (typeof x === "string" ? x : x.id) === cid);
    return typeof c === "object" ? c.name : (cast?.characters.find((x) => x.id === cid)?.name ?? cid);
  };
  const editPage = (i: number, patch: Partial<Page>) => {
    setBoard({ ...board, pages: board.pages.map((p, j) => (j === i ? { ...p, ...patch } : p)) });
    setDirty(true);
  };
  const edit = (patch: Partial<Board>) => {
    setBoard({ ...board, ...patch });
    setDirty(true);
  };

  async function save() {
    setBusy(true);
    setMsg(null);
    try {
      await api(`/api/dev/story/${state.id}`, { action: "saveBoard", board });
      await reload();
      setMsg({ kind: "ok", text: "✓ 存好了，检查结果已经更新（上一版留在 storyboard.v几.json）。" });
    } catch (e) {
      setMsg({ kind: "error", text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  const pageIssues = (i: number) => state.results.filter((r) => r.page === pageId(i));
  const bookIssues = state.results.filter((r) => !r.page || !/^p\d+$/.test(r.page));
  const errors = state.results.filter((r) => r.level === "error").length;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="block">
          <span className="text-xs text-stone-500">书名</span>
          <input className={`${area} font-serif text-lg`} value={board.title} onChange={(e) => edit({ title: e.target.value })} />
        </label>
        <p className="text-sm text-stone-700">{board.logline}</p>
        <p className="text-sm text-stone-600">
          <b>重复的是：</b>
          {board.pattern.repeated}　<b>反转：</b>
          {board.pattern.twist}
        </p>
      </div>

      <div className="space-y-2">
        <h3 className="font-medium">规则检查</h3>
        <CheckList results={dirty ? [] : bookIssues} />
        {dirty && <p className="text-sm text-amber-700">有没保存的修改，保存后重新检查。</p>}
        {!dirty && bookIssues.length < state.results.length && <p className="text-xs text-stone-500">每页的问题标在那一页上。</p>}
      </div>

      <ol className="space-y-3">
        <li className="rounded-lg p-3 ring-1 ring-stone-200">
          <p className="text-sm font-medium">封面 <span className="text-xs text-stone-400">{board.cover.cast.map(nameOf).join("、")}</span></p>
          <label className="mt-2 block">
            <span className="text-xs text-stone-500">画面</span>
            <textarea className={area} rows={2} value={board.cover.imagePrompt} onChange={(e) => edit({ cover: { ...board.cover, imagePrompt: e.target.value } })} />
          </label>
        </li>
        {board.pages.map((p, i) => {
          const issues = dirty ? [] : pageIssues(i);
          const tags = [ROLE[p.role], TURN[p.turn], p.layout === "full" ? "满版" : ""].filter(Boolean);
          return (
            <li key={i} className={`rounded-lg p-3 ring-1 ${issues.some((r) => r.level === "error") ? "ring-red-300" : "ring-stone-200"}`}>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium">{pageId(i)}</span>
                {tags.map((t) => (
                  <span key={t} className={`rounded-full px-2 py-0.5 text-xs ${t === "反转" ? "bg-accent/15 text-accent" : t === "钩子 →" ? "bg-sky-100 text-sky-800" : "bg-stone-100 text-stone-600"}`}>
                    {t}
                  </span>
                ))}
                <span className="text-xs text-stone-400">{p.cast.map(nameOf).join("、") || "没有角色"}</span>
                <span className="text-xs text-stone-400">· {p.beat}</span>
              </div>
              <div className="mt-2 grid gap-3 md:grid-cols-2">
                <label className="block">
                  <span className="text-xs text-stone-500">文字（念出来的）</span>
                  <textarea className={`${area} font-serif text-base`} rows={Math.max(3, p.text.split("\n").length + 1)} value={p.text} onChange={(e) => editPage(i, { text: e.target.value })} />
                </label>
                <div className="space-y-2">
                  <label className="block">
                    <span className="text-xs text-stone-500">画面补上的（文字没说的）</span>
                    <textarea className={area} rows={2} value={p.pictureAdds} onChange={(e) => editPage(i, { pictureAdds: e.target.value })} />
                  </label>
                  <label className="block">
                    <span className="text-xs text-stone-500">出图画面</span>
                    <textarea className={area} rows={3} value={p.imagePrompt} onChange={(e) => editPage(i, { imagePrompt: e.target.value })} />
                  </label>
                </div>
              </div>
              {issues.length > 0 && (
                <ul className="mt-2 space-y-0.5 text-sm">
                  {issues.map((r, k) => (
                    <li key={k} className={r.level === "error" ? "text-red-700" : "text-amber-800"}>
                      {r.level === "error" ? "✗" : "△"} [{r.rule}] {r.msg}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>

      <details className="text-sm text-stone-600">
        <summary className="cursor-pointer">Claude 的自查、简介和献词</summary>
        <ul className="mt-2 space-y-1">
          <li><b>翻页：</b>{board.selfCheck.turn}</li>
          <li><b>三次：</b>{board.selfCheck.three}</li>
          <li><b>互补：</b>{board.selfCheck.complement}</li>
          <li><b>朗读：</b>{board.selfCheck.aloud}</li>
          <li><b>简介：</b>{board.summary}</li>
          <li className="whitespace-pre-wrap"><b>献词：</b>{board.dedication}</li>
        </ul>
      </details>

      <div className="sticky bottom-4 flex flex-wrap items-center gap-3 rounded-full bg-white/90 p-2 shadow-sm ring-1 ring-stone-200 backdrop-blur">
        <Button onClick={save} busy={busy} disabled={!dirty}>
          保存修改并重新检查
        </Button>
        {dirty && (
          <Button kind="secondary" onClick={() => { setBoard(state.board); setDirty(false); }}>
            放弃修改
          </Button>
        )}
        {!dirty && (
          <Button kind={errors ? "secondary" : "primary"} onClick={goExport}>
            下一步：导出 →
          </Button>
        )}
        {msg && <span className={`px-2 text-sm ${msg.kind === "error" ? "text-red-700" : "text-emerald-700"}`}>{msg.text}</span>}
      </div>
      <p className="text-xs text-stone-500">角色、节奏（重复 / 钩子 / 揭晓）这些结构上的改动，回到「写故事」让 Claude 改更稳。</p>
    </div>
  );
}

function ExportStep({ state, onDone, goDraw }: { state: State; onDone: () => Promise<void>; goDraw: () => void }) {
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<{ files: string[]; warnings: string[] } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  if (!state.board) return <p className="text-sm text-stone-600">还没有分镜稿，先写故事。</p>;
  const errors = state.results.filter((r) => r.level === "error").length;

  async function run(force: boolean) {
    setBusy(true);
    setErr(null);
    setOut(null);
    try {
      setOut(await api<{ files: string[]; warnings: string[] }>(`/api/dev/story/${state.id}`, { action: "export", force }));
      await onDone();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4 text-sm">
      <p>导出会生成三样东西（已经有的会被覆盖）：</p>
      <ul className="list-disc space-y-1 pl-6 text-stone-700">
        <li><code>docs/{state.board.title}-分镜.md</code>：给人看的分镜文档</li>
        <li><code>scripts/books/{state.id}.mjs</code>：每页的出图提示词，下一步「出图」用它</li>
        <li><code>workbench/{state.id}/library-entry.tsx.txt</code>：书稿片段，图画好以后贴进 src/library/stories.tsx</li>
      </ul>
      {errors > 0 && <Notice kind="warn">规则检查还有 {errors} 个要改的问题。可以先回「分镜和检查」改，也可以先强制导出看看。</Notice>}
      <div className="flex gap-3">
        <Button onClick={() => run(false)} busy={busy} disabled={errors > 0}>
          导出
        </Button>
        {errors > 0 && (
          <Button kind="secondary" onClick={() => run(true)} busy={busy}>
            先强制导出
          </Button>
        )}
      </div>
      {err && <Notice kind="error">{err}</Notice>}
      {out && (
        <Notice kind="ok">
          {out.files.map((f) => `✓ ${f}`).join("\n")}
          {out.warnings.length ? `\n\n${out.warnings.map((w) => `△ ${w}`).join("\n")}` : ""}
        </Notice>
      )}
      {(out || state.exported.script) && <Button onClick={goDraw}>下一步：出图 →</Button>}
    </div>
  );
}

function DrawStep({ state, reload }: { state: State; reload: () => Promise<State | null> }) {
  const [busy, setBusy] = useState<Record<string, number>>({});
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [login, setLogin] = useState<{ ok: boolean; text: string } | null>(null);
  const [checking, setChecking] = useState(false);
  const [batch, setBatch] = useState(false);
  const stop = useRef(false);
  const [bust, setBust] = useState(() => Date.now());
  const [, tick] = useState(0);

  useEffect(() => {
    if (!Object.keys(busy).length) return;
    const t = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, [busy]);

  if (state.drawError) return <Notice kind="error">读出图脚本出错：{state.drawError}</Notice>;
  if (!state.drawing) return <p className="text-sm text-stone-600">还没有出图脚本，先在「导出」那一步导出。</p>;
  const drawing = state.drawing;
  const g = state.gemini;
  const missingRefs = drawing.references.filter((r) => !r.exists);

  async function checkLogin() {
    setChecking(true);
    try {
      const r = await api<{ project: string; model: string; login: string }>(`/api/dev/story/${state.id}`, { action: "checkGemini" });
      setLogin({ ok: true, text: `✓ 登录正常：${r.login}，项目 ${r.project ?? "—"}，模型 ${r.model}` });
    } catch (e) {
      setLogin({ ok: false, text: (e as Error).message });
    } finally {
      setChecking(false);
    }
  }

  async function drawOne(page: string) {
    setBusy((b) => ({ ...b, [page]: Date.now() }));
    setErrs((e) => ({ ...e, [page]: "" }));
    try {
      await api(`/api/dev/story/${state.id}`, { action: "draw", page });
      await reload();
    } catch (e) {
      setErrs((x) => ({ ...x, [page]: (e as Error).message }));
      return false;
    } finally {
      setBusy((b) => {
        const n = { ...b };
        delete n[page];
        return n;
      });
    }
    return true;
  }

  async function drawMissing() {
    setBatch(true);
    stop.current = false;
    // One at a time: the Gemini platform rate-limits new projects.
    for (const p of drawing.pages.filter((p) => !p.drafts.length && !p.picked)) {
      if (stop.current) break;
      await drawOne(p.page);
    }
    setBatch(false);
  }

  async function pick(page: string, file: string) {
    try {
      await api(`/api/dev/story/${state.id}`, { action: "pick", page, file });
      await reload();
      setBust(Date.now());
    } catch (e) {
      setErrs((x) => ({ ...x, [page]: (e as Error).message }));
    }
  }

  const left = drawing.pages.filter((p) => !p.drafts.length && !p.picked).length;

  return (
    <div className="space-y-6 text-sm">
      <div className="space-y-2">
        <p>
          用 Gemini（{g.model}）出图，登录方式：{g.login}
          {g.provider === "vertex" ? `，Google Cloud 项目 ${g.project ?? "（没找到）"}` : ""}。每画一张大约 1–3 分钟，画好的候选图在 <code>.drafts/{state.id}/</code>，选定的复制到{" "}
          <code>public/library/{state.id}/</code>。
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button kind="secondary" onClick={checkLogin} busy={checking}>
            检查 Google 登录
          </Button>
          {!batch ? (
            <Button onClick={drawMissing} disabled={!left || missingRefs.length > 0}>
              没画过的 {left} 页各画一张
            </Button>
          ) : (
            <Button kind="danger" onClick={() => (stop.current = true)}>
              画完这张就停
            </Button>
          )}
        </div>
        {login && <Notice kind={login.ok ? "ok" : "error"}>{login.text}</Notice>}
        {missingRefs.length > 0 && <Notice kind="error">这些参考图找不到，先放进去才能出图：{"\n"}{missingRefs.map((r) => r.file).join("\n")}</Notice>}
        <details>
          <summary className="cursor-pointer text-stone-500">参考图（{drawing.references.length} 张，每页都会带上）</summary>
          <div className="mt-2 grid grid-cols-6 gap-2">
            {drawing.references.map((r) => (
              <img key={r.file} title={r.file} src={r.file.startsWith("public/") ? r.file.slice(6) : `/api/dev/cast-image?file=${encodeURIComponent(r.file)}`} alt="" className="aspect-video w-full rounded object-cover ring-1 ring-stone-200" />
            ))}
          </div>
        </details>
      </div>

      <ol className="space-y-4">
        {drawing.pages.map((p) => {
          const since = busy[p.page];
          const text = p.page === "cover" ? `《${drawing.title}》` : state.board?.pages[Number(p.page.slice(1)) - 1]?.text;
          return (
            <li key={p.page} className="space-y-2 rounded-lg p-3 ring-1 ring-stone-200">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-medium">{p.page === "cover" ? "封面" : p.page}</span>
                <span className="text-xs text-stone-400">{p.size}</span>
                {p.picked && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-800">已选定</span>}
                <span className="ml-auto" />
                <Button kind={p.drafts.length ? "secondary" : "primary"} onClick={() => drawOne(p.page)} busy={!!since} disabled={missingRefs.length > 0}>
                  {since ? `画着呢 ${Math.round((Date.now() - since) / 1000)} 秒` : p.drafts.length ? "再画一张" : "画这一页"}
                </Button>
              </div>
              {text && <p className="whitespace-pre-wrap font-serif text-stone-700">{text}</p>}
              <details>
                <summary className="cursor-pointer text-xs text-stone-500">这一页的画面：{p.pagePrompt.split("\n")[0].slice(0, 60)}…</summary>
                <pre className="mt-1 whitespace-pre-wrap rounded bg-stone-50 p-2 text-xs text-stone-600">{p.prompt}</pre>
              </details>
              {errs[p.page] && <Notice kind="error">{errs[p.page]}</Notice>}
              {(p.drafts.length > 0 || p.picked) && (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  {p.picked && (
                    <figure className="space-y-1">
                      <img src={`/library/${state.id}/${p.page}.jpg?v=${bust}`} alt="" className="w-full rounded ring-2 ring-emerald-500" />
                      <figcaption className="text-xs text-emerald-700">现在用的</figcaption>
                    </figure>
                  )}
                  {p.drafts.map((f) => (
                    <figure key={f} className="space-y-1">
                      <a href={`/api/dev/story/${state.id}/image?file=${f}`} target="_blank" rel="noreferrer">
                        <img src={`/api/dev/story/${state.id}/image?file=${f}`} alt="" className="w-full rounded ring-1 ring-stone-200" />
                      </a>
                      <figcaption className="flex items-center justify-between text-xs text-stone-500">
                        {f}
                        <button onClick={() => pick(p.page, f)} className="rounded-full px-2 py-0.5 text-accent ring-1 ring-accent/40 hover:bg-accent/10">
                          用这张
                        </button>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <p className="text-xs text-stone-500">
        想改某一页的画面：回「分镜和检查」改出图画面，保存，再「导出」一次，然后回来重画。图都选好以后，把 workbench/{state.id}/library-entry.tsx.txt 贴进 src/library/stories.tsx，书就会出现在网站上。
      </p>
    </div>
  );
}
