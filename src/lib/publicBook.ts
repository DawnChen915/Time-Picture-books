import { publicIllustration } from "./drawing";
import type { Book } from "./types";

/** Book data for the browser, with interrupted drawings put back in the queue. */
export function publicBook(b: Book): Book {
  return {
    ...b,
    cover: publicIllustration(b.cover),
    pages: b.pages.map((p) => ({ ...p, illustration: publicIllustration(p.illustration) })),
  };
}
