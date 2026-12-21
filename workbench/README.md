# 故事工作台

角色 + 世界 + 主题 → 分镜、每页文字、出图提示词 → 出图。每本书一个文件夹：`workbench/<书的 id>/`。

## 不用命令行：网页版

Windows 上双击仓库根目录的 `打开故事工作台.bat`：它会先把代码更新到最新（`git pull`），再启动网站、打开 http://localhost:3000/dev/story 。也可以自己 `npm run dev`。
本地打开网站时，顶部导航右边有「故事工作台」和「角色与世界观」（/dev/cast）两个入口；部署到线上的网站不显示。
下面每一步在网页上都有按钮：新建一本 → 简报 → 写故事 → 分镜和检查 → 导出 → 出图。

- **写故事**：没有 API key 时，点"生成并复制提示词"，到 claude.ai 粘贴发送，再把回复整段粘贴回来点"导入"。有 `ANTHROPIC_API_KEY` 时可以让 Claude 直接写、按意见改。
- **分镜和检查**：每页的文字、画面补什么、出图画面都能直接改，保存后马上重新检查；问题标在对应的那一页上。
- **出图**：用 Gemini（Nano Banana，走 Google Cloud 的 Gemini 平台，用 `gcloud auth login` 的登录，不用 API key），和 `代码绘本样张/角色设定/生成.mjs` 一样。一页一页画，候选图存在 `.drafts/<id>/`，点"用这张"复制成 `public/library/<id>/<页>.jpg`。提示词和 `npm run draw`（OpenAI）拼法一样，都来自 `scripts/books/<id>.mjs`。

网页和命令行共用 `scripts/workbench/ops.mjs`（每一步的逻辑）、`draw.mjs`（出图脚本的读法）、`gemini.mjs`（Gemini 出图）。网页只在本地开发时能打开。

```
brief.json         你写：主题、年龄、用哪些角色、哪个世界
   │  npm run story -- write <id>        （Claude 写，或者 prompt + import 走 claude.ai）
   ▼
storyboard.json    分镜稿：每页的文字、节奏、画面补什么、出图提示词；可以直接改
   │  npm run story -- check <id>        对照四条规则检查
   │  npm run story -- export <id>
   ▼
docs/<书名>-分镜.md              给人看的分镜
scripts/books/<id>.mjs           出图提示词 → npm run draw -- <id>
workbench/<id>/library-entry.tsx.txt   贴进 src/library/stories.tsx 的书稿（标成 draft）
```

## 1. 写简报

```
npm run story -- new snow-footprints
```

会建好 `workbench/snow-footprints/brief.json`，并列出角色库和世界库里有哪些。

| 字段 | 说明 |
|---|---|
| `id` | 书的 id，英文小写加连字符；也是插图文件夹 `public/library/<id>/` 的名字 |
| `theme` | 这本书关于什么 |
| `idea` | 可选，你已经有的一句话设想 |
| `ages` | 比如 `[2, 4]`，决定每页字数和页数 |
| `characters` | 角色库（`src/cast/`）里的 id；库里没有的，可以直接写 `{ "id", "name", "prompt" }` |
| `world` | 世界库里的 id，或直接写 `{ "id", "name", "setting", "style" }`；可以不写 |
| `pages` | 可选，内页数 |
| `notes` | 可选，其他要求 |

角色和世界只在角色库里定义一次，工作台读它的 `prompt`、`personality`、`catchphrases`、`references`、`style`。

## 2. 写分镜稿

有 Claude 的 key（`.env.local` 里的 `ANTHROPIC_API_KEY`，或 `ant auth login`）：

```
npm run story -- write snow-footprints
npm run story -- write snow-footprints --revise "小鸟那一段不够好笑"   # 在上一版上改，旧版留作 storyboard.v1.json
```

没有 key：

```
npm run story -- prompt snow-footprints        # 生成 prompt.md，整段贴到 claude.ai
npm run story -- import snow-footprints 回复.json
```

分镜稿每页有这些字段：

- `text`：念出来的文字，`\n` 换行
- `role`：`setup` 开场 / `repeat` 三次重复之一 / `twist` 反转 / `ending` 结尾
- `turn`：`hook` 停在钩子上 / `reveal` 揭晓上一页的钩子
- `pictureAdds`：画面要补上、文字没说的笑点和线索
- `cast`：画面里有哪些角色（出图时自动加上"这一页不要画别的角色"）
- `layout`：`full` 是满版大场面（4:3）
- `imagePrompt`：这一页的画面；画风和角色长相不用写，导出时从角色库拼上

## 3. 检查

```
npm run story -- check snow-footprints
```

四条规则（`scripts/workbench/rules.mjs`）里机器能查的部分：

| 规则 | 查什么 | 级别 |
|---|---|---|
| 翻页就是剪辑 | 每个揭晓页前面是钩子；钩子页停在半句话上；最后一页不是钩子 | 要改 / 提醒 |
| 重复三次，然后反转 | 反转之前至少三页重复，有一页反转 | 要改 |
| 文字和画面互补 | 每页写了画面补什么、有出图提示词；角色 id 都在简报里；满版不超过两页 | 要改 / 提醒 |
| 写给大人念出来 | 每页、每行的字数（按现有绘本量出来的上限）；结尾不讲道理；有拟声词、有对话 | 提醒 |

是否真的好笑、好念，要人来读。

## 4. 导出和出图

```
npm run story -- export snow-footprints      # 有"要改"的问题时不导出，加 --force 可以先导出看看
npm run draw -- snow-footprints              # 见 docs/插图制作.md
```

导出的出图脚本用角色库和世界库的参考图（路径相对仓库根目录）。没有参考图时 `draw-book` 只靠文字出图，角色可能每页长得不一样，最好先在 Gemini 里定好角色设定图，放进角色库。
