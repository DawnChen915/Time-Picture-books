import { NextResponse } from "next/server";
import { castSummary, devOnly, errorResponse, ops } from "@/lib/story-workbench";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The books in workbench/ and the character library, for /dev/story. */
export async function GET() {
  const blocked = devOnly();
  if (blocked) return blocked;
  return NextResponse.json({ books: ops.listBooks(), cast: castSummary() });
}

/** Start a new book: { brief } with at least an id. */
export async function POST(req: Request) {
  const blocked = devOnly();
  if (blocked) return blocked;
  try {
    const { brief } = await req.json();
    const file = await ops.createBook(brief);
    return NextResponse.json({ file });
  } catch (e) {
    return errorResponse(e);
  }
}
