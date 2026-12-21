// 把分镜稿变成仓库里已有的三种东西：
//   docs/<书名>-分镜.md        给人看的分镜（和现有分镜文档同一个格式）
//   scripts/books/<id>.mjs     给 npm run draw 用的出图提示词
//   书稿片段                   贴进 src/library/stories.tsx 的 LibraryBook
import { RULES } from "./rules.mjs";

const pageId = (i) => `p${String(i + 1).padStart(2, "0")}`;
const ROLE = { setup: "开场", repeat: "重复", twist: "反转", ending: "结尾", other: "" };
const TURN = { hook: "钩子 →", reveal: "揭晓", none: "" };
const cell = (s) => String(s ?? "").replace(/\|/g, "／").replace(/\n/g, "<br>");

function names(ids, cast) {
  return ids.map((id) => cast.characters.find((c) => c.id === id)?.name ?? id);
}

/** 一页完整的出图提示词：画面 + 谁在画面里 + 谁不在。 */
export function pagePrompt(imagePrompt, ids, cast) {
  const inPage = names(ids, cast);
  const absent = cast.characters.filter((c) => !ids.includes(c.id)).map((c) => c.name);
  return [
    imagePrompt.trim(),
    inPage.length ? `画面里的角色：${inPage.join("、")}。` : "这一页画面里没有角色。",
    absent.length ? `这一页不要画${absent.join("、")}。` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function renderDrawScript(board, brief, cast) {
  // 角色库的参考图路径相对仓库根目录；draw-book 把带 "/" 的参考图按仓库根目录读。世界和角色共用的图只给一次。
  const refs = [...(cast.world?.references ?? []), ...cast.characters.flatMap((c) => c.references)].filter(
    (r, i, all) => all.findIndex((x) => x.file === r.file) === i,
  );
  const references = refs.map((r) => r.file);
  const style = [
    `这是 ${brief.ages[0]}–${brief.ages[1]} 岁幼儿绘本《${board.title}》里的一页。`,
    references.length ? `参考图依次是：${refs.map((r) => r.note ?? r.file).join("；")}。角色的长相、比例、颜色和画风都要和参考图一致。` : "",
    cast.world?.style ? `画风：${cast.world.style}` : "画风：柔和的水彩加彩铅，有纸张质感；轮廓线清楚、圆润；颜色明亮温暖但不刺眼。",
    `角色：\n${cast.characters.map((c) => (c.prompt.startsWith(c.name) ? `- ${c.prompt}` : `- ${c.name}：${c.prompt}`)).join("\n")}`,
    cast.world ? (cast.world.prompt.startsWith("地点") ? cast.world.prompt : `地点：${cast.world.prompt}`) : "",
    "构图：主体大而清楚，放在画面中间，上下各留一些空间；背景简单干净，不要多余的角色和杂物。不要任何文字、字母或数字。",
  ]
    .filter(Boolean)
    .join("\n");

  const pages = {
    cover: { size: "1536x1152", prompt: `封面。${pagePrompt(board.cover.imagePrompt, board.cover.cast, cast)}\n画面下面三分之一简单干净，留着放书名（不要画任何字）。` },
  };
  board.pages.forEach((p, i) => {
    const prompt = pagePrompt(p.imagePrompt, p.cast, cast);
    pages[pageId(i)] = p.layout === "full" ? { size: "1536x1152", prompt } : prompt;
  });

  const book = { title: board.title, references, size: "1536x864", style, pages };
  return `// 《${board.title}》的出图提示词。由故事工作台生成（npm run story -- export ${brief.id}），分镜见 docs/${board.title}-分镜.md。
// 改提示词可以直接改这里；重新导出会覆盖这个文件。
const book = ${JSON.stringify(book, null, 2)};

export default book;
`;
}

export function renderStoryboardDoc(board, brief, cast, report) {
  const rows = board.pages.map(
    (p, i) =>
      `| ${i + 1} | ${cell(p.text)} | ${cell(p.pictureAdds)} | ${[ROLE[p.role], TURN[p.turn]].filter(Boolean).join(" · ")}${p.layout === "full" ? " · 满版" : ""} | ${cell(names(p.cast, cast).join("、"))} |`,
  );
  const prompts = board.pages.map((p, i) => `| ${pageId(i)}${p.layout === "full" ? "（4:3）" : ""} | ${cell(p.imagePrompt)} |`);
  return `# 《${board.title}》分镜（${brief.ages[0]}–${brief.ages[1]} 岁）

${board.logline}

> 由故事工作台生成：简报在 \`workbench/${brief.id}/brief.json\`，分镜稿在 \`workbench/${brief.id}/storyboard.json\`。改文字请改分镜稿，再运行 \`npm run story -- export ${brief.id}\`。

## 一、怎么用四条规则

- **重复的是：** ${board.pattern.repeated}
- **反转：** ${board.pattern.twist}

${RULES.map((r) => `- **${r.title}：** ${board.selfCheck[r.id]}`).join("\n")}

## 二、角色和地点

${cast.characters.map((c) => `- **${c.name}**（\`${c.id}\`）：${c.prompt}`).join("\n")}
${cast.world ? `- **地点：${cast.world.name}**（\`${cast.world.id}\`）：${cast.world.setting}` : "- **地点：** 简报没有指定世界，见每页的画面描述。"}

## 三、分镜

| 页 | 文字 | 画面补上的（文字没说的） | 节奏 | 角色 |
|---|---|---|---|---|
| 封面 | 《${board.title}》 | — | — | ${names(board.cover.cast, cast).join("、")} |
${rows.join("\n")}

## 四、出图

提示词在 \`scripts/books/${brief.id}.mjs\`，画风和角色描述来自角色库，每页自动加上"这一页不要画 XX"。

\`\`\`
npm run draw -- ${brief.id}                 # 每页 2 张候选，存到 .drafts/${brief.id}/
npm run draw -- ${brief.id} --pick p01=2    # 选定后存成 public/library/${brief.id}/p01.jpg
\`\`\`

| 页 | 画面 |
|---|---|
| cover（4:3） | ${cell(board.cover.imagePrompt)} |
${prompts.join("\n")}

## 五、规则检查

\`\`\`
${report}
\`\`\`
`;
}

/** 和 src/lib/stages.ts 的划分一致，按年龄段的中点算：[2, 4] 是 babble，[3, 5] 是 curious。 */
function stageFor([min, max]) {
  const mid = Math.floor((min + max) / 2);
  return mid <= 3 ? "babble" : mid <= 6 ? "curious" : "growing";
}

export function renderLibraryEntry(board, brief) {
  const varName = brief.id.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
  const pic = `${varName}Pic`;
  const pages = board.pages
    .map((p, i) => `    { text: ${JSON.stringify(p.text)}, art: ${pic}("${pageId(i)}")${p.layout === "full" ? ', layout: "full"' : ""} },`)
    .join("\n");
  return `// ——————————————————— ${board.title} (${brief.ages[0]}–${brief.ages[1]}) ———————————————————
// ${board.logline}
// Storyboard: docs/${board.title}-分镜.md (made with the story workbench: workbench/${brief.id}/)

const ${pic} = pic("${brief.id}");

const ${varName}: LibraryBook = {
  id: "${brief.id}",
  title: ${JSON.stringify(board.title)},
  summary: ${JSON.stringify(board.summary)},
  stage: "${stageFor(brief.ages)}",
  ages: [${brief.ages[0]}, ${brief.ages[1]}],
  accent: "#999999", // TODO：封面主色
  dedication: ${JSON.stringify(board.dedication)},
  cover: ${pic}("cover"),
  draft: true, // 插图画好、读过以后去掉
  pages: [
${pages}
  ],
};
// 记得把 ${varName} 加进文件末尾的 STORY_BOOKS。
`;
}
