import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { CHARACTERS, WORLDS } from "@/cast";

export const runtime = "nodejs";

/**
 * Development only: serve a reference picture of the character library that is outside public/
 * (the character sheets in 代码绘本样张/), for /dev/cast. Only files the library names are served.
 */
export async function GET(req: Request) {
  if (process.env.NODE_ENV !== "development") return new NextResponse("not found", { status: 404 });
  const file = new URL(req.url).searchParams.get("file") ?? "";
  const known = [...CHARACTERS, ...WORLDS].some((x) => x.references.some((r) => r.file === file));
  if (!known) return new NextResponse("not found", { status: 404 });
  const data = await fs.readFile(path.join(process.cwd(), file)).catch(() => null);
  if (!data) return new NextResponse("not found", { status: 404 });
  return new NextResponse(new Uint8Array(data), { headers: { "content-type": file.endsWith(".png") ? "image/png" : "image/jpeg" } });
}
