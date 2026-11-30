import Link from "next/link";
import { primaryButton } from "./formStyles";

/** Shown in place of the custom-book pages where they aren't available yet. */
export function ComingSoon({ title }: { title: string }) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <div className="rounded-3xl bg-white/70 px-6 py-16 text-center ring-1 ring-stone-100">
        <p className="font-serif text-2xl font-bold">{title}即将上线</p>
        <p className="mt-3 text-sm text-stone-500">让宝宝当主角的定制绘本还在准备中。现在可以先读读免费的现成绘本。</p>
        <Link href="/" className={`${primaryButton} mt-8 inline-block`}>
          去读现成绘本
        </Link>
      </div>
    </main>
  );
}
