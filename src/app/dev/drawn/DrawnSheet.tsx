"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { LIBRARY } from "@/library";

/** ?book=circle shows one book; without it, all drawn books. */
function Sheet() {
  const only = useSearchParams().get("book");
  const books = LIBRARY.filter((b) => b.drawn && (!only || b.id === only));
  return (
    <main className="space-y-8 p-4">
      {books.map((b) => (
        <section key={b.id}>
          <h2 className="mb-2 font-serif text-lg">
            {b.title} <span className="text-sm text-stone-400">{b.id}</span>
          </h2>
          <div className="grid grid-cols-4 gap-2">
            <div className="aspect-[4/3] overflow-hidden rounded ring-1 ring-stone-200">
              <b.cover />
            </div>
            {b.pages.map((p, i) => (
              <div key={i} className="aspect-[1200/630] self-end overflow-hidden rounded ring-1 ring-stone-200">
                <p.art />
              </div>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}

export function DrawnSheet() {
  return (
    <Suspense>
      <Sheet />
    </Suspense>
  );
}
