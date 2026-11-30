import { Catalog } from "@/components/Catalog";
import { customBooksEnabled } from "@/lib/features";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <Catalog custom={customBooksEnabled()} />
    </main>
  );
}
