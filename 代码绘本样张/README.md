# 代码绘本样张

每本书的设计、出图提示词和角色设定图。原来在仓库外面的 `时光绘本/代码绘本样张/`，2026-12-21 收进仓库。

## 里面有什么

- `角色设定/`：所有角色和场景的设定图（`*.jpg`），`角色档案.md`（每个角色的性格、口头禅、专属道具和颜色），`提示词.md`（设定图的出图提示词），`生成.mjs`（用 Nano Banana 3 出图的脚本），`参考/`（早期几批设定图）。
- 每本书一个文件夹：`设计.md`（故事和分镜）、`提示词.md`（每页的出图提示词）、`install.py`（把原尺寸图缩小后装进网站）。

| 文件夹 | 网站上的书（public/library/） |
|---|---|
| 水彩绘本 | rain-splash（哗啦啦，下雨啦） |
| 剪纸绘本 | fox-waits-for-dark（小狐狸等天黑） |
| 红果子不见了 | red-berries |
| 好长好长的红围巾 | red-scarf |
| 一朵云住进了我家 | cloud-at-home |
| 爸爸的脚步声 | dads-footsteps |
| 妈妈怎么抱抱你 | mama-hugs |
| 小熊自己穿衣服 | bear-gets-dressed |
| 小刺猬生气啦 | angry-hedgehog |
| 魔法手电筒 | magic-flashlight（只留了 p03 原图） |
| 叽叽叽，来了几只 | chirp-count（剪纸，代码画的，没有提示词） |
| 分你一个冬天 | share-a-winter（长篇，正文在 `content/share-a-winter/`） |
| 影子请假的那一天 | 还没上网站 |

`index.html`、`video/` 是最早的画风样张和抖音投票视频的代码。

## 没进仓库的

每本书的 `pages/`（原尺寸出图，每张 2–4 MB，一共约 400 MB）、`候选/`、`画风投票-抖音.mp4` 都写在 `.gitignore` 里，只留在本地。网站用的是 `install.py` 缩小过的版本，已经在 `public/library/` 里。

要重新出图或运行 `install.py`，把本地的 `pages/` 放回对应书的文件夹即可；有几处提示词拿别的书的 `pages/*.jpg` 当画风参考（比如 `../妈妈怎么抱抱你/pages/p09.jpg`），也需要本地有这些图。

## 怎么用

- 出图：`cd 代码绘本样张/角色设定 && node 生成.mjs --file ../某本书/提示词.md`。登录和代理读仓库根目录的 `.env.local`。
- 剪纸画风的书用代码画，不用提示词：`cd 代码绘本样张/剪纸绘本 && node build.mjs --book ../某本书 --install`。数量、位置必须准的早教书适合这样做。
- 装进网站：`python 代码绘本样张/某本书/install.py`，写到 `public/library/<id>/`。
