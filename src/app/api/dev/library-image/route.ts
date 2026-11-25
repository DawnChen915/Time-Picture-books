import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const PATH_RE = /^[a-z0-9-]+\/[a-z0-9-]+\.(jpg|png)$/;
const DATA_RE = /^data:image\/(jpeg|png);base64,([A-Za-z0-9+/=]+)$/;
const MAX_BYTES = 8 * 1024 * 1024;

/**
 * Development only: save an illustration for a ready-made book into public/library/<book>/<file>.
 * Used by /dev/import, which receives images from a Gemini tab. Disabled in production.
 */
export async function POST(req: Request) {
  if (process.env.NODE_ENV !== "development") return new NextResponse("not found", { status: 404 });
  // Only the import page on this same server may call this.
  const origin = req.headers.get("origin");
  if (!origin || new URL(origin).host !== req.headers.get("host")) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const body = (await req.json().catch(() => null)) as { path?: string; dataUrl?: string } | null;
  const rel = body?.path ?? "";
  const match = DATA_RE.exec(body?.dataUrl ?? "");
  if (!PATH_RE.test(rel) || !match) return NextResponse.json({ error: "invalid path or image" }, { status: 400 });
  const data = Buffer.from(match[2], "base64");
  if (data.length > MAX_BYTES) return NextResponse.json({ error: "image too large" }, { status: 400 });

  const file = path.join(process.cwd(), "public", "library", ...rel.split("/"));
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, data);
  return NextResponse.json({ path: `/library/${rel}`, bytes: data.length });
}
