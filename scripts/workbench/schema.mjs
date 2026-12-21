// 工作台的两种数据：输入的「故事简报」(brief) 和输出的「分镜稿」(storyboard)。
import { z } from "zod";

const Id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "用英文小写和连字符，比如 fox-dark-night");

/** 角色库里没有的角色，可以直接写在简报里（字段是角色库的子集）。 */
const InlineCharacter = z.object({
  id: Id,
  name: z.string(),
  prompt: z.string().describe("一段可以直接放进出图提示词的外观描述"),
  personality: z.array(z.string()).default([]),
  catchphrases: z.array(z.string()).default([]),
  sounds: z.array(z.string()).default([]),
  habits: z.array(z.string()).default([]),
  likes: z.array(z.string()).default([]),
  fears: z.array(z.string()).default([]),
  references: z.array(z.object({ file: z.string(), note: z.string().optional() })).default([]),
});

const InlineWorld = z.object({
  id: Id,
  name: z.string(),
  setting: z.string(),
  style: z.string().describe("画风段落"),
  prompt: z.string().optional(),
  references: z.array(z.object({ file: z.string(), note: z.string().optional() })).default([]),
});

export const Brief = z.object({
  id: Id.describe("书的 id，也是 public/library/<id>/ 和 scripts/books/<id>.mjs 的名字"),
  theme: z.string().describe("这本书关于什么：一种情绪、一个生活场景、一个认知点"),
  idea: z.string().optional().describe("可选：你已经有的一句话设想"),
  ages: z.tuple([z.number().int(), z.number().int()]),
  characters: z.array(z.union([z.string(), InlineCharacter])).min(1).describe("角色库里的 id，或者直接写一个角色"),
  world: z.union([z.string(), InlineWorld]).optional().describe("世界库里的 id，或者直接写一个世界"),
  pages: z.number().int().optional().describe("内页数，不含封面；不写就按年龄段"),
  notes: z.string().optional().describe("其他要求"),
});

const Page = z.object({
  beat: z.string().describe("这一页在故事里做什么，一句话，写给作者看"),
  role: z
    .enum(["setup", "repeat", "twist", "ending", "other"])
    .describe("setup 开场；repeat 三次重复中的一次；twist 打破重复的反转；ending 结尾；other 其他"),
  turn: z
    .enum(["hook", "reveal", "none"])
    .describe("hook：这一页停在钩子上，翻页才揭晓；reveal：这一页揭晓上一页的钩子；none：都不是"),
  text: z.string().describe("念出来的文字，中文，用 \\n 换行"),
  pictureAdds: z.string().describe("画面要补上、但文字没说的东西：笑点、线索、细节"),
  cast: z.array(z.string()).describe("这一页画面里出现的角色 id（只能用简报里的角色 id）"),
  layout: z.enum(["standard", "full"]).describe("full 是满版大场面，整本最多一两页"),
  imagePrompt: z.string().describe("这一页的画面，中文，只写场景、动作、表情、构图；不写画风和角色长相，系统会拼上"),
});

export const Storyboard = z.object({
  title: z.string().describe("书名，中文，短"),
  summary: z.string().describe("目录卡片上的一两句简介，可以停在悬念上"),
  dedication: z.string().describe("最后一页的献词，写给孩子，\\n 换行"),
  logline: z.string().describe("一句话讲清这个故事"),
  pattern: z.object({
    repeated: z.string().describe("重复三次的是什么"),
    twist: z.string().describe("第四次怎么打破"),
  }),
  cover: z.object({
    imagePrompt: z.string().describe("封面画面，中文；下面三分之一留给书名"),
    cast: z.array(z.string()),
  }),
  pages: z.array(Page),
  selfCheck: z
    .object({
      turn: z.string(),
      three: z.string(),
      complement: z.string(),
      aloud: z.string(),
    })
    .describe("对照四条规则，各用一两句话说这本书怎么做到的，或者哪里还没做到"),
});

/** @typedef {z.infer<typeof Brief>} BriefT */
/** @typedef {z.infer<typeof Storyboard>} StoryboardT */
