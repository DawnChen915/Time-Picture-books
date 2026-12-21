"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "选绘本" },
  { href: "/books", label: "我的书架" },
  { href: "/family", label: "家人档案" },
];

/** Creation tools: pages that read and write files in the repository, so only on the local dev server. */
const DEV_LINKS = process.env.NODE_ENV === "development"
  ? [
      { href: "/dev/story", label: "故事工作台" },
      { href: "/dev/cast", label: "角色与世界观" },
    ]
  : [];

/** `custom` hides the bookshelf and family profile where custom books aren't available. */
export function SiteHeader({ custom = true }: { custom?: boolean }) {
  const path = usePathname();
  const active = (href: string) => (href === "/" ? path === "/" || path.startsWith("/create") || path.startsWith("/library") : path.startsWith(href));
  return (
    <header className="border-b border-stone-200/70 bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="font-serif text-xl font-bold tracking-wide">
          时光绘本
        </Link>
        <nav className="flex flex-wrap items-center justify-end gap-1 text-sm">
          {LINKS.filter((l) => custom || l.href === "/").map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-full px-3 py-1.5 transition ${active(l.href) ? "bg-accent/10 font-medium text-accent" : "text-stone-500 hover:text-stone-800"}`}
            >
              {l.label}
            </Link>
          ))}
          {DEV_LINKS.length > 0 && <span className="mx-1 h-4 w-px bg-stone-300" aria-hidden />}
          {DEV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              title="创作工具，只在本地打开网站时显示"
              className={`rounded-full px-3 py-1.5 transition ${path.startsWith(l.href) ? "bg-stone-800 font-medium text-white" : "text-stone-500 ring-1 ring-stone-200 hover:text-stone-800"}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
