// 对照四条规则检查分镜稿。只做机器能看出来的事；是否真的好笑、好念，要人来读。
// 结果分两级：error（结构有问题，导出前要改）和 warn（提醒，可以有意为之）。
import { ageBand, MORAL_WORDS, SOUND_WORDS } from "./rules.mjs";

const chars = (s) => s.replace(/[\s\n]/g, "").length;
const HOOK_END = /(……|…|——|—|？|\?|，)$/;

export function check(board, brief) {
  const out = [];
  const add = (level, rule, page, msg) => out.push({ level, rule, page, msg });
  const band = ageBand(brief.ages);
  const ids = new Set(brief.characters.map((c) => (typeof c === "string" ? c : c.id)));
  const pages = board.pages;
  const label = (i) => `p${String(i + 1).padStart(2, "0")}`;

  // 页数
  const [minP, maxP] = brief.pages ? [brief.pages, brief.pages] : band.pages;
  if (pages.length < minP || pages.length > maxP) add("warn", "结构", null, `一共 ${pages.length} 页，这个年龄段一般 ${minP}–${maxP} 页`);

  // 1. 翻页就是剪辑
  pages.forEach((p, i) => {
    if (p.turn === "reveal" && pages[i - 1]?.turn !== "hook") add("error", "翻页", label(i), "这是揭晓页，但上一页不是钩子");
    if (p.turn === "hook") {
      if (i === pages.length - 1) add("error", "翻页", label(i), "最后一页不能停在钩子上，后面没有页可翻了");
      else if (pages[i + 1].turn !== "reveal") add("warn", "翻页", label(i), "这一页是钩子，但下一页没有标成揭晓");
      if (!HOOK_END.test(p.text.trim())) add("warn", "翻页", label(i), "钩子页通常停在半句话上（……、——、？），这页是句号结尾");
    }
  });
  if (!pages.some((p) => p.turn === "hook")) add("error", "翻页", null, "整本没有一页停在钩子上");

  // 2. 重复三次，然后反转
  const repeats = pages.map((p, i) => [p, i]).filter(([p]) => p.role === "repeat");
  const twistAt = pages.findIndex((p) => p.role === "twist");
  if (twistAt === -1) add("error", "三次", null, "没有反转页（role=twist）");
  const before = repeats.filter(([, i]) => twistAt === -1 || i < twistAt).length;
  if (before < 3) add("error", "三次", null, `反转之前只有 ${before} 页标成重复，规则是三次`);
  if (pages.filter((p) => p.role === "twist").length > 1) add("warn", "三次", null, "有不止一页标成反转");

  // 3. 文字和画面互补
  pages.forEach((p, i) => {
    if (!p.pictureAdds?.trim()) add("error", "互补", label(i), "没写画面要补什么（pictureAdds）");
    else if (p.text.includes(p.pictureAdds.trim())) add("warn", "互补", label(i), "画面补的东西文字里已经说了");
    if (!p.imagePrompt?.trim()) add("error", "互补", label(i), "没有出图提示词");
    for (const c of p.cast) if (!ids.has(c)) add("error", "互补", label(i), `出现了简报里没有的角色 id「${c}」`);
  });
  for (const c of board.cover.cast) if (!ids.has(c)) add("error", "互补", "封面", `出现了简报里没有的角色 id「${c}」`);
  const full = pages.filter((p) => p.layout === "full").length;
  if (full > 2) add("warn", "互补", null, `有 ${full} 页满版，满版留给一两个最大的场面`);

  // 4. 写给大人念出来
  pages.forEach((p, i) => {
    const n = chars(p.text);
    if (n > band.pageChars) add("warn", "朗读", label(i), `${n} 个字，这个年龄段每页最好不超过 ${band.pageChars} 个`);
    const longest = Math.max(...p.text.split("\n").map(chars));
    if (longest > band.lineChars) add("warn", "朗读", label(i), `有一行 ${longest} 个字，最好不超过 ${band.lineChars} 个，长句加个换行`);
  });
  const last = pages.at(-1)?.text ?? "";
  const moral = MORAL_WORDS.filter((w) => last.includes(w));
  if (moral.length) add("warn", "朗读", label(pages.length - 1), `结尾像在讲道理（${moral.join("、")}），换成一个画面或一句孩子气的话`);
  const all = pages.map((p) => p.text).join("");
  const sounds = SOUND_WORDS.filter((w) => all.includes(w));
  if (sounds.length === 0) add("warn", "朗读", null, "整本没有拟声词");
  if (!/[“"「]/.test(all)) add("warn", "朗读", null, "整本没有对话（可以有意为之）");

  return out;
}

export function formatReport(results) {
  if (!results.length) return "✓ 四条规则都检查过了，没发现问题。";
  const icon = { error: "✗", warn: "△" };
  const lines = results.map((r) => `${icon[r.level]} [${r.rule}]${r.page ? ` ${r.page}` : ""} ${r.msg}`);
  const errors = results.filter((r) => r.level === "error").length;
  lines.push("", `${errors} 个要改，${results.length - errors} 个提醒。`);
  return lines.join("\n");
}
