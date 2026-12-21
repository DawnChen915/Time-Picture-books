import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { devOnly, draw } from "@/lib/story-workbench";

export const runtime = "nodejs";

/** A candidate picture from .drafts/<id>/ (not under public/, so it needs this route). Development only. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = devOnly();
  if (blocked) return blocked;
  const { id } = await params;
  const file = new URL(req.url).searchParams.get("file") ?? "";
  if (!/^[a-z0-9-]+$/.test(id) || !/^[\w-]+-\d+\.jpg$/.test(file)) return new NextResponse("not found", { status: 404 });
  const data = await fs.readFile(path.join(draw.draftsDir(id), file)).catch(() => null);
  if (!data) return new NextResponse("not found", { status: 404 });
  return new NextResponse(new Uint8Array(data), { headers: { "content-type": "image/jpeg", "cache-control": "no-store" } });
}
