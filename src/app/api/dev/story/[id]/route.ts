import { NextResponse } from "next/server";
import { bookState, checkLogin, devOnly, draw, drawPage, errorResponse, ops } from "@/lib/story-workbench";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const blocked = devOnly();
  if (blocked) return blocked;
  const { id } = await params;
  try {
    const state = await bookState(id);
    if (!state) return NextResponse.json({ error: `没有 workbench/${id}/brief.json` }, { status: 404 });
    return NextResponse.json(state);
  } catch (e) {
    return errorResponse(e, 500);
  }
}

/**
 * One workbench step: { action, ... }.
 *   saveBrief { brief } · prompt · import { text } · saveBoard { board } · write { revise? }
 *   export { force? } · checkGemini · draw { page } · pick { page, file }
 */
export async function POST(req: Request, { params }: Ctx) {
  const blocked = devOnly();
  if (blocked) return blocked;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  try {
    switch (body.action) {
      case "saveBrief":
        await ops.saveBrief(id, body.brief);
        return NextResponse.json({ ok: true });
      case "prompt":
        return NextResponse.json(await ops.buildPrompt(id));
      case "import": {
        const { file, results } = ops.importReply(id, String(body.text ?? ""));
        return NextResponse.json({ file, results });
      }
      case "saveBoard": {
        const file = ops.saveBoard(id, body.board);
        return NextResponse.json({ file });
      }
      case "write": {
        const { file, model, seconds, results } = await ops.writeWithClaude(id, body.revise || false);
        return NextResponse.json({ file, model, seconds, results });
      }
      case "export":
        return NextResponse.json(await ops.exportBook(id, { force: Boolean(body.force) }));
      case "checkGemini":
        return NextResponse.json(await checkLogin());
      case "draw":
        return NextResponse.json(await drawPage(id, String(body.page)));
      case "pick":
        return NextResponse.json({ file: draw.pickDraft(id, String(body.page), String(body.file)) });
      default:
        return NextResponse.json({ error: `不认识的操作：${body.action}` }, { status: 400 });
    }
  } catch (e) {
    return errorResponse(e);
  }
}
