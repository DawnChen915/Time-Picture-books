"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { castImageUrl, pictureOf, type CastSummary, type Character, type World } from "./ui";

/** Workbench books, to show which ones use a character or world. */
export type WorkbenchBook = { id: string; title: string | null; theme: string; characters: string[]; world: string | null };

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="space-y-1">
    <h4 className="text-xs font-medium tracking-wide text-stone-400">{title}</h4>
    <div className="text-sm leading-relaxed text-stone-700">{children}</div>
  </div>
);

function List({ items }: { items?: string[] }) {
  if (!items?.length) return null;
  return (
    <ul className="space-y-0.5">
      {items.map((x) => (
        <li key={x} className="flex gap-1.5">
          <span className="text-stone-300">·</span>
          <span>
            {x.includes("（新）") ? (
              <>
                {x.replace("（新）", "")}
                <span className="ml-1 rounded bg-sky-100 px-1 text-[10px] text-sky-800">新设定</span>
              </>
            ) : (
              x
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Swatches({ colors }: { colors: { name: string; hex?: string }[] }) {
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1">
      {colors.map((c) => (
        <span key={c.name} className="flex items-center gap-1.5 text-xs text-stone-600">
          <span className="inline-block h-4 w-4 rounded-full ring-1 ring-stone-300" style={{ background: c.hex ?? "#fff" }} />
          {c.name}
        </span>
      ))}
    </div>
  );
}

function Gallery({ refs }: { refs: { file: string; note: string }[] }) {
  if (!refs.length) return <p className="text-xs text-stone-400">还没有设定图</p>;
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {refs.map((r) => (
        <figure key={r.file} className="space-y-1">
          <a href={castImageUrl(r.file)} target="_blank" rel="noreferrer">
            <img src={castImageUrl(r.file)} alt="" loading="lazy" className="aspect-video w-full rounded-lg bg-stone-50 object-contain ring-1 ring-stone-200 transition hover:ring-accent" />
          </a>
          <figcaption className="text-xs text-stone-500">{r.note}</figcaption>
        </figure>
      ))}
    </div>
  );
}

/** Things not confirmed by the character notes, only inferred: shown so they can be checked. */
function Guesses({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <div className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900 ring-1 ring-amber-200">
      <p className="mb-1 font-medium">待确认（推测出来的，不是角色档案里写的）</p>
      <List items={items} />
    </div>
  );
}

function BookChips({ ids, cast, workbench }: { ids: string[]; cast: CastSummary; workbench: WorkbenchBook[] }) {
  if (!ids.length && !workbench.length) return <p className="text-xs text-stone-400">还没有书</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {ids.map((id) => {
        const b = cast.books[id];
        return (
          <a key={id} href={`/library/${id}`} target="_blank" rel="noreferrer" title={b?.summary} className="flex items-center gap-2 rounded-lg bg-white py-1 pl-1 pr-3 text-xs ring-1 ring-stone-200 hover:ring-accent">
            {b?.cover ? <img src={b.cover} alt="" loading="lazy" className="h-8 w-12 rounded object-cover" /> : <span className="h-8 w-12 rounded bg-stone-100" />}
            《{b?.title ?? id}》
          </a>
        );
      })}
      {workbench.map((b) => (
        <a key={b.id} href={`/dev/story/${b.id}`} className="flex items-center rounded-lg bg-sky-50 px-3 py-1 text-xs text-sky-900 ring-1 ring-sky-200 hover:ring-sky-400">
          工作台：{b.title ? `《${b.title}》` : b.theme}
        </a>
      ))}
    </div>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard.writeText(text).then(() => {
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      })}
      className="rounded-full px-2 py-0.5 text-xs text-accent ring-1 ring-accent/40 hover:bg-accent/10"
    >
      {done ? "已复制" : label}
    </button>
  );
}

/** Everything the library knows about one character. */
export function CharacterDetail({
  c,
  cast,
  workbench,
  onShowCharacter,
  onStartBook,
}: {
  c: Character;
  cast: CastSummary;
  workbench: WorkbenchBook[];
  onShowCharacter: (id: string) => void;
  onStartBook?: (characterId: string, worldId?: string) => void;
}) {
  const world = cast.worlds.find((w) => w.id === c.worldId);
  const pic = pictureOf(c);
  return (
    <article className="space-y-5">
      <header className="flex flex-wrap items-start gap-4">
        {pic && <img src={castImageUrl(pic)} alt="" className="h-28 w-48 rounded-xl bg-stone-50 object-contain ring-1 ring-stone-200" />}
        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="font-serif text-2xl">
            {c.name}
            {c.aliases?.length ? <span className="ml-2 text-sm text-stone-400">也叫 {c.aliases.join("、")}</span> : null}
          </h3>
          <p className="text-sm text-stone-600">
            {c.species} · {c.role}
          </p>
          <p className="text-xs text-stone-400">
            {c.id}
            {world ? ` · 住在${world.name}` : ""}
          </p>
          {onStartBook && (
            <button
              type="button"
              onClick={() => onStartBook(c.id, c.worldId)}
              className="mt-2 rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-white hover:brightness-95"
            >
              用{c.name}写一本新书
            </button>
          )}
        </div>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-4">
          <Section title="长相">
            <p>{c.look.body}</p>
            <div className="mt-2">
              <Swatches colors={c.look.colors} />
            </div>
          </Section>
          <Section title="衣着">{c.look.outfit}</Section>
          {c.look.props && <Section title="道具">{c.look.props}</Section>}
          {c.drawingNotes?.length ? (
            <Section title="画的时候要注意">
              <div className="text-rose-800">
                <List items={c.drawingNotes} />
              </div>
            </Section>
          ) : null}
          <Section title="出图描述">
            <p className="rounded-lg bg-stone-50 p-2 text-xs text-stone-600">{c.prompt}</p>
            <div className="mt-1">
              <CopyButton text={c.prompt} label="复制" />
            </div>
          </Section>
        </div>
        <div className="space-y-4">
          <Section title="性格">
            <List items={c.personality} />
          </Section>
          {c.ability && <Section title="本领">{c.ability}</Section>}
          {c.catchphrases.length > 0 && (
            <Section title="口头禅">
              <List items={c.catchphrases} />
            </Section>
          )}
          {c.sounds?.length ? (
            <Section title="声音">
              <List items={c.sounds} />
            </Section>
          ) : null}
          {c.habits?.length ? (
            <Section title="招牌动作和小毛病">
              <List items={c.habits} />
            </Section>
          ) : null}
          {c.likes?.length ? (
            <Section title="喜欢">
              <List items={c.likes} />
            </Section>
          ) : null}
          {c.fears?.length ? (
            <Section title="怕">
              <List items={c.fears} />
            </Section>
          ) : null}
        </div>
      </div>

      {c.relations?.length ? (
        <Section title="和谁在一起">
          <div className="flex flex-wrap gap-2">
            {c.relations.map((r) => {
              const other = cast.characters.find((x) => x.id === r.who);
              const otherPic = other && pictureOf(other);
              return other ? (
                <button
                  key={r.who}
                  type="button"
                  onClick={() => onShowCharacter(other.id)}
                  className="flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 text-xs ring-1 ring-stone-200 hover:ring-accent"
                >
                  {otherPic ? <img src={castImageUrl(otherPic)} alt="" loading="lazy" className="h-6 w-6 rounded-full object-cover" /> : <span className="h-6 w-6 rounded-full bg-stone-100" />}
                  <b className="font-medium">{other.name}</b>
                  <span className="text-stone-500">{r.note}</span>
                </button>
              ) : (
                <span key={r.who} className="rounded-full bg-stone-50 px-3 py-1 text-xs ring-1 ring-stone-200">
                  <b className="font-medium">{r.who}</b> <span className="text-stone-500">{r.note}</span>
                </span>
              );
            })}
          </div>
        </Section>
      ) : null}

      {c.storyIdeas?.length ? (
        <Section title="可以写的故事">
          <List items={c.storyIdeas} />
        </Section>
      ) : null}

      <Section title="出现在">
        <BookChips ids={c.books} cast={cast} workbench={workbench.filter((b) => b.characters.includes(c.id))} />
      </Section>

      <Section title="设定图和参考图（出图时会带上）">
        <Gallery refs={c.references} />
      </Section>

      <Guesses items={c.guesses} />
    </article>
  );
}

/** Everything the library knows about one world. */
export function WorldDetail({ w, cast, workbench }: { w: World; cast: CastSummary; workbench: WorkbenchBook[] }) {
  const pic = pictureOf(w);
  return (
    <article className="space-y-5">
      <header className="grid gap-4 md:grid-cols-[2fr_3fr]">
        {pic && (
          <a href={castImageUrl(pic)} target="_blank" rel="noreferrer">
            <img src={castImageUrl(pic)} alt="" className="aspect-video w-full rounded-xl bg-stone-50 object-cover ring-1 ring-stone-200" />
          </a>
        )}
        <div className="space-y-2">
          <h3 className="font-serif text-2xl">
            {w.name}
            {w.aliases?.length ? <span className="ml-2 text-sm text-stone-400">也叫 {w.aliases.join("、")}</span> : null}
          </h3>
          <p className="text-sm leading-relaxed text-stone-700">{w.setting}</p>
          <Swatches colors={w.palette} />
        </div>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        <Section title="地点">
          <ul className="space-y-2">
            {w.places.map((p) => (
              <li key={p.name}>
                <b className="font-medium">{p.name}</b>：{p.look}
              </li>
            ))}
          </ul>
        </Section>
        <div className="space-y-4">
          <Section title="画风">{w.style}</Section>
          {w.rules?.length ? (
            <Section title="系列规矩">
              <List items={w.rules} />
            </Section>
          ) : null}
          <Section title="出图描述">
            <p className="rounded-lg bg-stone-50 p-2 text-xs text-stone-600">{w.prompt}</p>
            <div className="mt-1">
              <CopyButton text={w.prompt} label="复制" />
            </div>
          </Section>
        </div>
      </div>

      <Section title="这里的书">
        <BookChips ids={w.books} cast={cast} workbench={workbench.filter((b) => b.world === w.id)} />
      </Section>

      <Section title="设定图和参考图">
        <Gallery refs={w.references} />
      </Section>

      <Guesses items={w.guesses} />
    </article>
  );
}

function CharacterTile({ c, onClick }: { c: Character; onClick: () => void }) {
  const pic = pictureOf(c);
  return (
    <button type="button" onClick={onClick} className="group overflow-hidden rounded-xl bg-white text-left ring-1 ring-stone-200 transition hover:ring-accent">
      {pic ? (
        <img src={castImageUrl(pic)} alt="" loading="lazy" className="aspect-[4/3] w-full bg-stone-50 object-cover transition group-hover:scale-[1.02]" />
      ) : (
        <div className="aspect-[4/3] w-full bg-stone-100" />
      )}
      <div className="space-y-1 p-3">
        <p className="font-serif text-lg">
          {c.name}
          {c.guesses.length > 0 && <span className="ml-2 align-middle text-xs text-amber-700" title="有待确认的推测">△{c.guesses.length}</span>}
        </p>
        <p className="line-clamp-2 text-xs text-stone-500">{c.role}</p>
        <div className="flex flex-wrap gap-1">
          {c.personality.slice(0, 3).map((p) => (
            <span key={p} className="max-w-full truncate rounded-full bg-stone-100 px-2 py-0.5 text-[11px] text-stone-600">
              {p.split(/[：:，,]/)[0]}
            </span>
          ))}
        </div>
      </div>
    </button>
  );
}

/** A dialog with one character's full card. Esc or a click outside closes it. */
export function CharacterModal({
  id,
  cast,
  workbench,
  onClose,
  onShowCharacter,
  onStartBook,
}: {
  id: string;
  cast: CastSummary;
  workbench: WorkbenchBook[];
  onClose: () => void;
  onShowCharacter: (id: string) => void;
  onStartBook?: (characterId: string, worldId?: string) => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const c = cast.characters.find((x) => x.id === id);
  if (!c) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-stone-900/40 p-4 md:p-10" onClick={onClose}>
      <div className="relative w-full max-w-4xl rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} className="absolute right-4 top-4 rounded-full px-2 text-xl text-stone-400 hover:text-stone-700" aria-label="关闭">
          ×
        </button>
        <CharacterDetail c={c} cast={cast} workbench={workbench} onShowCharacter={onShowCharacter} onStartBook={onStartBook} />
      </div>
    </div>
  );
}

/** The whole library: pick a world, see its card and the characters who live there. */
export function CastBrowser({
  cast,
  workbench,
  onStartBook,
}: {
  cast: CastSummary;
  workbench: WorkbenchBook[];
  onStartBook: (characterId: string | null, worldId?: string) => void;
}) {
  const [worldId, setWorldId] = useState<string | null>(cast.worlds[0]?.id ?? null);
  const [open, setOpen] = useState<string | null>(null);
  const world = cast.worlds.find((w) => w.id === worldId);
  const homeless = cast.characters.filter((c) => !c.worldId || !cast.worlds.some((w) => w.id === c.worldId));
  const chars = worldId ? cast.characters.filter((c) => c.worldId === worldId) : homeless;
  const guessCount = [...cast.characters, ...cast.worlds].reduce((n, x) => n + x.guesses.length, 0);

  return (
    <div className="space-y-6">
      <p className="text-sm text-stone-600">
        {cast.worlds.length} 个世界、{cast.characters.length} 个角色，来自 <code className="rounded bg-stone-100 px-1">src/cast/</code>（整理自 代码绘本样张/角色设定/角色档案.md 和设定图）。
        标<span className="mx-1 rounded bg-sky-100 px-1 text-[10px] text-sky-800">新设定</span>的是档案里新加、书里还没用过的；
        <span className="text-amber-700">△</span> 是推测出来、待你确认的（一共 {guessCount} 条）。
      </p>

      <nav className="flex flex-wrap gap-2">
        {cast.worlds.map((w) => {
          const n = cast.characters.filter((c) => c.worldId === w.id).length;
          const pic = pictureOf(w);
          return (
            <button
              key={w.id}
              type="button"
              onClick={() => setWorldId(w.id)}
              className={`flex items-center gap-2 rounded-full py-1 pl-1 pr-4 text-sm ring-1 transition ${worldId === w.id ? "bg-accent text-white ring-accent" : "bg-white ring-stone-200 hover:ring-stone-400"}`}
            >
              {pic ? <img src={castImageUrl(pic)} alt="" loading="lazy" className="h-7 w-7 rounded-full object-cover" /> : <span className="h-7 w-7 rounded-full bg-stone-100" />}
              {w.name}
              <span className={`text-xs ${worldId === w.id ? "text-white/80" : "text-stone-400"}`}>{n}</span>
            </button>
          );
        })}
        {homeless.length > 0 && (
          <button
            type="button"
            onClick={() => setWorldId(null)}
            className={`rounded-full px-4 py-1 text-sm ring-1 ${worldId === null ? "bg-accent text-white ring-accent" : "bg-white ring-stone-200"}`}
          >
            其他 {homeless.length}
          </button>
        )}
      </nav>

      <section className="space-y-3">
        <h3 className="font-serif text-xl">{world ? `住在${world.name}的角色` : "其他角色"}</h3>
        {!chars.length && <p className="text-sm text-stone-500">这里还没有角色。</p>}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {chars.map((c) => (
            <CharacterTile key={c.id} c={c} onClick={() => setOpen(c.id)} />
          ))}
        </div>
      </section>

      {world && (
        <section className="rounded-2xl bg-white p-5 ring-1 ring-stone-200">
          <h3 className="mb-3 text-xs font-medium tracking-wide text-stone-400">世界观</h3>
          <WorldDetail w={world} cast={cast} workbench={workbench} />
          <button
            type="button"
            onClick={() => onStartBook(null, world.id)}
            className="mt-4 rounded-full bg-white px-4 py-1.5 text-sm ring-1 ring-stone-300 hover:bg-stone-50"
          >
            在{world.name}写一本新书
          </button>
        </section>
      )}

      {open && (
        <CharacterModal
          id={open}
          cast={cast}
          workbench={workbench}
          onClose={() => setOpen(null)}
          onShowCharacter={setOpen}
          onStartBook={(cid, wid) => {
            setOpen(null);
            onStartBook(cid, wid);
          }}
        />
      )}
    </div>
  );
}

/** The characters and world of one book, as a strip of avatars; each opens its full card. */
export function BookCast({
  cast,
  characterIds,
  worldId,
  workbench,
}: {
  cast: CastSummary;
  characterIds: string[];
  worldId?: string | null;
  workbench: WorkbenchBook[];
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [showWorld, setShowWorld] = useState(false);
  const world = cast.worlds.find((w) => w.id === worldId);
  const chars = characterIds.map((id) => cast.characters.find((c) => c.id === id)).filter((c): c is Character => Boolean(c));
  if (!chars.length && !world) return null;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-stone-400">这本书的角色</span>
        {chars.map((c, i) => {
          const pic = pictureOf(c);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setOpen(c.id)}
              title={`${c.role}\n性格：${c.personality.join("；")}`}
              className="flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 text-sm ring-1 ring-stone-200 hover:ring-accent"
            >
              {pic ? <img src={castImageUrl(pic)} alt="" loading="lazy" className="h-7 w-7 rounded-full object-cover" /> : <span className="h-7 w-7 rounded-full bg-stone-100" />}
              {c.name}
              {i === 0 && <span className="text-xs text-accent">主角</span>}
            </button>
          );
        })}
        {world && (
          <button
            type="button"
            onClick={() => setShowWorld((x) => !x)}
            className={`rounded-full px-3 py-1.5 text-sm ring-1 ${showWorld ? "bg-accent/10 ring-accent" : "bg-white ring-stone-200 hover:ring-accent"}`}
          >
            世界：{world.name} {showWorld ? "▴" : "▾"}
          </button>
        )}
      </div>
      {world && showWorld && (
        <div className="rounded-2xl bg-white p-5 ring-1 ring-stone-200">
          <WorldDetail w={world} cast={cast} workbench={workbench} />
        </div>
      )}
      {open && <CharacterModal id={open} cast={cast} workbench={workbench} onClose={() => setOpen(null)} onShowCharacter={setOpen} />}
    </div>
  );
}
