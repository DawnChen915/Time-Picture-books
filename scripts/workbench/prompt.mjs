// 写稿提示词：四条规则 + 年龄段 + 角色和世界 + 一个现成的好例子。
import { RULES, ageBand, IMAGE_RULES } from "./rules.mjs";

/** 《魔法手电筒》的几页，标出每页用了哪条规则。给模型看"做到了是什么样"。 */
const EXAMPLE = `例子：《魔法手电筒》（3–5 岁）里的几页，以及它们怎么用规则——
p03「一只手电筒！\\n可是……墙角站着谁呀？高高的，伸着好多只长长的爪子……」 turn=hook，role=repeat（第一次）。停在钩子上，翻页才揭晓。画面：手电筒还没开，墙角的影子像怪兽。
p04「啪！\\n哈哈，才不是怪兽，是挂满衣服的衣帽架！」 turn=reveal。"啪"是拟声词，念出来好玩。
p05「窗帘后面，有一个圆滚滚的大影子，\\n一动，也不动……」 turn=hook，role=repeat（第二次，同一个句式）。
p07「床底下，亮着两只绿莹莹的眼睛，\\n一眨，一眨……」 turn=hook，role=repeat（第三次）。
p10「咚、咚、咚。\\n门口，出现了一个好大、好大的影子……」 turn=hook，role=twist：前三次都是东西，这次是真的有人。
p11「啪！\\n“还没睡呀，小手电筒大王？”」 turn=reveal。文字不说是谁，画面画出爸爸。
p12「豆豆把手电筒放在枕头边，开着。\\n万一，衣帽架也怕黑呢？」 role=ending。不讲"不要怕黑"的道理，用一个孩子气的念头收尾。`;

export const SYSTEM = `你是一位资深的中文儿童绘本作家，也是分镜师。你为「时光绘本」写现成的绘本：一本书由封面和若干内页组成，每页一张横幅插图加一两行朗读文字。

所有作品都按这四条规则写：
${RULES.map((r, i) => `${i + 1}. ${r.title}：${r.detail}`).join("\n")}

${EXAMPLE}

出图提示词的约定：
${IMAGE_RULES.map((r) => `- ${r}`).join("\n")}
- imagePrompt 只写这一页的画面（地点里的哪儿、谁在做什么、什么表情、镜头远近、主体在哪），不要写画风和角色长相，系统会拼上角色库里的描述。
- 文字没说、要靠画面补的笑点和线索，一定要写进 imagePrompt。

内容必须适合幼儿：没有暴力、真正吓人的东西或危险动作。害怕的情绪可以有，但要被温柔地化解。`;

function describeCast({ characters, world }) {
  const lines = ["角色（id 必须原样用在 cast 字段里；括号里的书名是出处，标“新”的是新设定。故事里的笑点尽量从他们的招牌动作、小毛病和怕的东西里长出来）："];
  for (const c of characters) {
    lines.push(`- ${c.id}「${c.name}」：${c.prompt}`);
    if (c.personality.length) lines.push(`  性格：${c.personality.join("、")}`);
    if (c.catchphrases.length) lines.push(`  口头禅：${c.catchphrases.join(" / ")}`);
    if (c.sounds.length) lines.push(`  声音：${c.sounds.join(" / ")}`);
    if (c.habits.length) lines.push(`  招牌动作和小毛病：${c.habits.join("；")}`);
    if (c.likes.length) lines.push(`  喜欢：${c.likes.join("、")}`);
    if (c.fears.length) lines.push(`  怕：${c.fears.join("、")}`);
  }
  if (world) {
    lines.push("", `世界「${world.name}」：${world.setting}`);
    for (const p of world.places) lines.push(`- ${p.name}：${p.look}`);
  } else {
    lines.push("", "世界：没有指定，你来定一个简单、温暖、孩子熟悉的地点，并在 imagePrompt 里写清楚。");
  }
  return lines.join("\n");
}

export function userPrompt(brief, cast) {
  const band = ageBand(brief.ages);
  const pages = brief.pages ?? band.pages[1] - 2;
  return [
    `请写一本给 ${brief.ages[0]}–${brief.ages[1]} 岁孩子的绘本，${pages} 页内页（pages 数组正好 ${pages} 项，不含封面）。`,
    `主题：${brief.theme}`,
    brief.idea && `已有的设想：${brief.idea}`,
    "",
    describeCast(cast),
    "",
    `文字长度：${band.note}；每页不超过 ${band.pageChars} 个字，每行不超过 ${band.lineChars} 个字。`,
    "结构：先想好重复三次的是什么、第四次怎么反转，再写每一页。每个揭晓页的前一页都要是 hook。",
    brief.notes && `其他要求：${brief.notes}`,
    "",
    "写完以后在 selfCheck 里对照四条规则自查，做得不够的地方老实写出来。",
  ]
    .filter((x) => x !== undefined && x !== null && x !== false)
    .join("\n");
}
