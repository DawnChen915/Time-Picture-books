/* eslint-disable @next/next/no-img-element */
import { notFound } from "next/navigation";
import { CHARACTERS, WORLDS, type CastReference } from "@/cast";
import { getLibraryBook } from "@/library";

export const metadata = { title: "角色与世界观库（开发用）" };

/** Pictures under public/ are served from the site root; character sheets elsewhere are only listed. */
function Refs({ refs }: { refs: CastReference[] }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {refs.map((r) => (
        <figure key={r.file} className="text-xs text-stone-500">
          {r.file.startsWith("public/") ? (
            <img src={r.file.slice("public".length)} alt="" className="aspect-video w-full rounded object-cover ring-1 ring-stone-200" />
          ) : (
            <div className="flex aspect-video items-center justify-center rounded bg-stone-100 p-2 text-center">{r.file}</div>
          )}
          <figcaption className="mt-1">{r.note}</figcaption>
        </figure>
      ))}
    </div>
  );
}

function Guesses({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul className="mt-2 list-disc rounded bg-amber-50 py-2 pl-6 pr-3 text-xs text-amber-900">
      {items.map((g) => (
        <li key={g}>推测：{g}</li>
      ))}
    </ul>
  );
}

const bookTitles = (ids: string[]) => ids.map((id) => getLibraryBook(id)?.title ?? `⚠ 找不到 ${id}`).join("、");

/** Development tool: every character and world card in src/cast, with its pictures and what is still a guess. */
export default function CastPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <main className="mx-auto max-w-5xl space-y-10 p-6 text-sm leading-relaxed text-stone-700">
      <h1 className="font-serif text-2xl">角色与世界观库</h1>
      {WORLDS.map((w) => (
        <section key={w.id} className="space-y-3">
          <h2 className="font-serif text-xl">
            {w.name} <span className="text-sm text-stone-400">{w.id}</span>
          </h2>
          <p>{w.setting}</p>
          <p className="text-stone-500">书：{bookTitles(w.books)}</p>
          <div className="flex flex-wrap gap-2">
            {w.palette.map((c) => (
              <span key={c.name} className="flex items-center gap-1 text-xs">
                <span className="inline-block h-4 w-4 rounded-full ring-1 ring-stone-300" style={{ background: c.hex }} />
                {c.name}
              </span>
            ))}
          </div>
          <Refs refs={w.references} />
          <Guesses items={w.guesses} />
          <div className="grid gap-4 md:grid-cols-2">
            {CHARACTERS.filter((c) => c.worldId === w.id).map((c) => (
              <article key={c.id} className="space-y-2 rounded-lg p-4 ring-1 ring-stone-200">
                <h3 className="font-serif text-lg">
                  {c.name} <span className="text-sm text-stone-400">{c.id} · {c.role}</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {c.look.colors.map((col) => (
                    <span key={col.name} className="flex items-center gap-1 text-xs">
                      <span className="inline-block h-4 w-4 rounded-full ring-1 ring-stone-300" style={{ background: col.hex }} />
                      {col.name}
                    </span>
                  ))}
                </div>
                <p>{c.look.body}</p>
                <p>衣着：{c.look.outfit}</p>
                {c.look.props && <p>道具：{c.look.props}</p>}
                <p>性格：{c.personality.join("；")}</p>
                <p>口头禅：{c.catchphrases.join(" ")}</p>
                <p className="text-stone-500">书：{bookTitles(c.books)}</p>
                <Refs refs={c.references} />
                <Guesses items={c.guesses} />
              </article>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
