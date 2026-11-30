import { NextResponse } from "next/server";

/**
 * Custom books (family profiles, generated illustrations) store data on local disk (.data/).
 * Serverless hosts like Vercel have no persistent disk, so there they are off and the site shows
 * "即将上线"; the ready-made library still works. Override with ENABLE_CUSTOM_BOOKS=1 / 0.
 */
export function customBooksEnabled() {
  const flag = process.env.ENABLE_CUSTOM_BOOKS;
  if (flag === "1" || flag === "0") return flag === "1";
  return !process.env.VERCEL;
}

/** For API routes that write data: a clear 503 instead of a crash when custom books are off. */
export function customBooksUnavailable() {
  return customBooksEnabled() ? null : NextResponse.json({ error: "定制绘本即将上线，敬请期待" }, { status: 503 });
}
