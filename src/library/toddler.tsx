/*
 * Concept books for 1–3 year olds: big and small, colours, peekaboo, counting. Pictures painted in Gemini
 * (storyboard and prompts: docs/动物书-重画分镜.md) or cut from paper in code (代码绘本样张/), stored in public/library/<id>/.
 * Same four rules as the story books, scaled down: a hook before each page turn, three repeats and a
 * twist, pictures that add something the words don't (a hidden ladybug), and lines made for reading aloud.
 */
import type { LibraryBook } from "./index";
import { movingPic, pic } from "./stories";

// ——————————————————— 大大小小 ———————————————————
// Every page hides a little ladybug; page 6 shows only two big legs, page 7 reveals the elephant.

const bigSmallArt = pic("big-small");

const bigSmall: LibraryBook = {
  id: "big-small",
  title: "大大小小",
  summary: "大大的皮球，小小的皮球……翻一翻，比一比。每一页还藏着一只小瓢虫哦。",
  stage: "babble",
  ages: [1, 2],
  accent: "#AEB8C6",
  dedication: "送给小小的你：\n你会慢慢长大，\n抱抱永远这么大。",
  cover: bigSmallArt("cover"),
  pages: [
    { text: "大大的皮球，\n小小的皮球。", art: bigSmallArt("p01") },
    { text: "大大的苹果，\n小小的苹果。", art: bigSmallArt("p02") },
    { text: "大大的鞋子，\n小小的鞋子。", art: bigSmallArt("p03") },
    { text: "大大的鱼，\n小小的鱼。", art: bigSmallArt("p04") },
    { text: "大大的伞，\n小小的伞。", art: bigSmallArt("p05") },
    { text: "咦？\n大大的……是谁呀？", art: bigSmallArt("p06") },
    { text: "是大象！\n还有小小的老鼠，吱吱！", art: bigSmallArt("p07") },
    { text: "大大的抱抱，\n给小小的你。", art: bigSmallArt("p08") },
  ],
};

// ——————————————————— 五颜六色 ———————————————————
// One colour a page; it rains on page 5 and the rainbow comes on page 6. The duck is the same on pages 2, 5 and 6.

const colorsArt = pic("colors");

const colors: LibraryBook = {
  id: "colors",
  title: "五颜六色",
  summary: "红红的苹果、黄黄的香蕉、绿绿的青蛙、蓝蓝的大海……雨停了，天上出现了什么？",
  stage: "babble",
  ages: [1, 2],
  accent: "#A98BDB",
  dedication: "送给正在认识颜色的你：\n世界是彩色的，\n你也是。",
  cover: colorsArt("cover"),
  pages: [
    { text: "红红的苹果，红红的草莓，\n红红的小汽车，嘀嘀！", art: colorsArt("p01") },
    { text: "黄黄的香蕉，黄黄的小鸭，\n黄黄的太阳，暖洋洋！", art: colorsArt("p02") },
    { text: "绿绿的树叶，绿绿的西瓜，\n绿绿的小青蛙，呱呱呱！", art: colorsArt("p03") },
    { text: "蓝蓝的天空，蓝蓝的大海，\n蓝蓝的小鱼，游呀游！", art: colorsArt("p04") },
    { text: "下雨啦，滴答，滴答……\n雨停了，天上有什么？", art: colorsArt("p05") },
    { text: "是彩虹！\n红、橙、黄、绿、蓝、紫。", art: colorsArt("p06") },
    { text: "你喜欢\n什么颜色呀？", art: colorsArt("p07") },
  ],
};

// ——————————————————— 躲猫猫 ———————————————————
// Pairs of pages, hidden then found. Each "found" picture is the "hidden" one edited in Gemini, so the scene stays put.

const peekabooArt = pic("peekaboo");

const peekaboo: LibraryBook = {
  id: "peekaboo",
  title: "躲猫猫",
  summary: "草丛后面、盒子里面、荷叶下面……谁藏起来了？翻一页就知道！",
  stage: "babble",
  ages: [1, 2],
  accent: "#7CC68D",
  dedication: "送给最会躲猫猫的你。",
  cover: peekabooArt("cover"),
  pages: [
    { text: "躲猫猫，躲猫猫，\n谁藏在草丛后面？", art: peekabooArt("p01") },
    { text: "是小兔子！\n蹦，蹦，蹦！", art: peekabooArt("p02") },
    { text: "躲猫猫，躲猫猫，\n谁藏在盒子里面？", art: peekabooArt("p03") },
    { text: "是小猫咪！\n喵——", art: peekabooArt("p04") },
    { text: "躲猫猫，躲猫猫，\n谁藏在荷叶下面？", art: peekabooArt("p05") },
    { text: "是小鸭子！\n嘎，嘎，嘎！", art: peekabooArt("p06") },
    { text: "躲猫猫，躲猫猫，\n谁藏在小手后面？", art: peekabooArt("p07") },
    { text: "在这里！\n是你呀！", art: peekabooArt("p08") },
  ],
};

// ——————————————————— 叽叽叽，来了几只？ ———————————————————
// Counting to five, one bird and one chirp more each page, while the branch bends down to the sleeping fox's nose.
// Paper cut, drawn in code so every count is exact: 代码绘本样张/叽叽叽，来了几只/.
// "两只" for how many, "二" only when counting out loud. The number on the sun is the number of birds on the branch.

const chirpArt = movingPic("chirp-count");

const chirpCount: LibraryBook = {
  id: "chirp-count",
  title: "叽叽叽，来了几只？",
  summary: "小鸟一只一只飞来，停在长长的树枝上。来了几只，就叫几声“叽”。树枝越来越弯，树底下，小狐狸睡得正香……",
  stage: "babble",
  ages: [2, 3],
  accent: "#EFA04B",
  dedication: "送给正在数数的你：\n数错了也没关系，\n我们再数一遍。",
  cover: chirpArt("cover"),
  pages: [
    { text: "长长的树枝上，\n一只小鸟也没有。\n树底下，小狐狸睡着啦。呼——", art: chirpArt("p01") },
    { text: "飞来一只小鸟。\n叽！", art: chirpArt("p02") },
    { text: "又飞来一只。\n一只，两只。\n叽叽！", art: chirpArt("p03") },
    { text: "又飞来一只。\n一、二、三，三只小鸟。\n叽叽叽！", art: chirpArt("p04") },
    { text: "又飞来一只。\n一、二、三、四，四只小鸟。\n叽叽叽叽！树枝弯弯的。", art: chirpArt("p05") },
    { text: "最后飞来的，\n是最小最小的一只。\n轻一点，轻一点……", art: chirpArt("p06") },
    { text: "一、二、三、四、五，五只小鸟！\n叽叽叽叽叽！\n咦，树枝挠到了谁的鼻子？", art: chirpArt("p07") },
    { text: "阿——嚏！", art: chirpArt("p08"), layout: "full" },
    { text: "扑棱棱，都飞走啦。\n树枝上，还有几只小鸟？\n一只也没有啦。", art: chirpArt("p09") },
    { text: "天黑了，小鸟们飞回来睡觉。\n一、二、三、四、五，都到齐啦。\n这回停在哪儿？小狐狸的背上。", art: chirpArt("p10") },
  ],
};

// ——————————————————— 小青蛙在哪儿？ ———————————————————
// Position words in pairs: 上面/下面, 里面/外面, 前面/后面, then 里面/外面 once more when it rains.
// Paper cut, drawn in code: 代码绘本样张/小青蛙在哪儿/. A snail crosses the book and reaches the box on the last page.

const frogArt = movingPic("where-is-frog");

const whereIsFrog: LibraryBook = {
  id: "where-is-frog",
  title: "小青蛙在哪儿？",
  summary: "草地上有一个大箱子。小青蛙一会儿在上面，一会儿在下面，一会儿在里面……下雨了，它又跑到哪儿去啦？",
  stage: "babble",
  ages: [2, 3],
  accent: "#D2A36B",
  dedication: "送给爱躲猫猫的你：\n不管你在哪儿，\n我都找得到你。",
  cover: frogArt("cover"),
  pages: [
    { text: "草地上，有一个大箱子。\n小青蛙蹦过来啦。呱！", art: frogArt("p01") },
    { text: "小青蛙在哪儿？\n在箱子上面！", art: frogArt("p02") },
    { text: "小青蛙在哪儿？\n在箱子下面！", art: frogArt("p03") },
    { text: "小青蛙在哪儿？\n在箱子里面！", art: frogArt("p04") },
    { text: "小青蛙在哪儿？\n跳到箱子外面啦！", art: frogArt("p05") },
    { text: "小青蛙在哪儿？\n在箱子前面！", art: frogArt("p06") },
    { text: "咦？\n小青蛙在哪儿？", art: frogArt("p07") },
    { text: "在箱子后面！\n呱！", art: frogArt("p08") },
    { text: "滴答，滴答，下雨啦！\n大家都躲到箱子里面。\n咦？小青蛙在哪儿？", art: frogArt("p09") },
    { text: "在箱子外面！\n小青蛙最喜欢下雨啦。\n呱！呱！呱！", art: frogArt("p10"), layout: "full" },
  ],
};

// ——————————————————— 喵！汪！蛋动了！ ———————————————————
// Animal sounds for the youngest: one animal more each page, and every sound makes the egg move a little more.
// Paper cut, drawn in code: 代码绘本样张/喵！汪！蛋动了！/. Mother hen is somewhere on every page, looking for a worm.

const eggArt = movingPic("meow-woof");

const meowWoof: LibraryBook = {
  id: "meow-woof",
  title: "喵！汪！蛋动了！",
  summary: "草窝里有一个圆圆的蛋。小猫来叫一声，小狗来叫两声……咦，蛋动了！蛋壳里是谁呀？",
  stage: "babble",
  ages: [1, 2],
  accent: "#F3BD6A",
  dedication: "送给刚学会出声的你：\n你说的每一声，\n我们都听见啦。",
  cover: eggArt("cover"),
  pages: [
    { text: "草窝里，有一个圆圆的蛋。\n一动也不动。", art: eggArt("p01") },
    { text: "小猫来了。喵！\n蛋，一动也不动。", art: eggArt("p02") },
    { text: "小狗来了。汪！汪！\n咦，蛋晃了一下。", art: eggArt("p03") },
    { text: "小羊来了。咩——\n蛋，又晃了两下。", art: eggArt("p04") },
    { text: "奶牛来了。哞——\n哎呀，裂开一条缝！", art: eggArt("p05") },
    { text: "小鸭来了。嘎！嘎！嘎！\n咔嚓，咔嚓……", art: eggArt("p06") },
    { text: "蛋壳里，\n是谁呀？", art: eggArt("p07") },
    { text: "叽！\n是小鸡！", art: eggArt("p08"), layout: "full" },
    { text: "鸡妈妈跑回来啦。咯咯咯！\n抱一抱，暖暖的。", art: eggArt("p09") },
    { text: "喵！汪！咩！哞！嘎！咯！叽！\n你也来叫一叫！", art: eggArt("p10") },
  ],
};

// ——————————————————— 刷刷刷，啊—— ———————————————————
// Brushing teeth: two teeth, four, so many, none. "啊——" on every other page gets the mouth open.
// Paper cut, drawn in code: 代码绘本样张/刷刷刷，啊——/. The blue bird waits on the window sill with its own tiny brush.

const brushArt = movingPic("brush-teeth");

const brushTeeth: LibraryBook = {
  id: "brush-teeth",
  title: "刷刷刷，啊——",
  summary: "小兔子两颗牙，小河马牙大大，小鳄鱼的牙好多好多，刷呀刷不完！小蓝鸟也来刷牙，张开嘴——啊——",
  stage: "babble",
  ages: [1, 3],
  accent: "#7FB9B6",
  dedication: "送给今天晚上的你：\n啊——张大嘴，\n真好看的小牙。",
  cover: brushArt("cover"),
  pages: [
    { text: "天黑啦，要睡觉啦。\n谁来刷牙呀？", art: brushArt("p01") },
    { text: "小兔子，两颗牙。\n刷刷刷——啊——刷好啦！", art: brushArt("p02") },
    { text: "小河马，大大的牙。\n刷——刷——刷——\n啊——刷好啦！", art: brushArt("p03") },
    { text: "小鳄鱼，好多好多牙！\n刷刷刷刷刷刷刷刷……", art: brushArt("p04") },
    { text: "还没刷完呢！大家来帮忙：\n上面刷一刷，下面刷一刷，\n里面刷一刷，外面刷一刷。", art: brushArt("p05") },
    { text: "小蓝鸟也来啦。啊——\n咦？一颗牙也没有！", art: brushArt("p06") },
    { text: "没关系，一起来漱口。\n咕噜咕噜，咕噜咕噜……", art: brushArt("p07") },
    { text: "噗！", art: brushArt("p08"), layout: "full" },
    { text: "啊——\n看，白白的，亮亮的！", art: brushArt("p09") },
    { text: "现在，轮到你啦。\n啊——让我看看你的牙。", art: brushArt("p10") },
  ],
};

// ——————————————————— 咚咚咚，好了吗？ ———————————————————
// Going to the toilet, in a house cut open: unhurried on the left, a growing queue on the right, then the roles swap.
// Paper cut, drawn in code: 代码绘本样张/咚咚咚，好了吗/. The snail sets off for the queue on page 3 and never gets there.

const pottyArt = movingPic("knock-knock-potty");

const knockPotty: LibraryBook = {
  id: "knock-knock-potty",
  title: "咚咚咚，好了吗？",
  summary: "小熊坐在小马桶上，嗯——。小兔子来敲门：“好了吗？”“还没呢。”门外的队伍越排越长……扑通！",
  stage: "babble",
  ages: [2, 3],
  accent: "#F0C04A",
  dedication: "送给坐在小马桶上的你：\n拉出来了，真棒！\n没拉出来，也没关系。",
  cover: pottyArt("cover"),
  pages: [
    { text: "小熊的肚子，咕噜噜——\n“我要拉便便！”", art: pottyArt("p01") },
    { text: "脱下小裤裤，\n坐上小马桶。嗯——", art: pottyArt("p02") },
    { text: "咚咚咚！小兔子来敲门。\n“好了吗？”\n“还没呢。”", art: pottyArt("p03") },
    { text: "咚咚咚！松鼠也来了。\n“好了吗？”\n“还没呢。”", art: pottyArt("p04") },
    { text: "咚咚咚！小狐狸也来了。\n“好了吗？”\n“还——没——呢。”", art: pottyArt("p05") },
    { text: "不着急，慢慢来。\n嗯————", art: pottyArt("p06") },
    { text: "扑通！", art: pottyArt("p07"), layout: "full" },
    { text: "擦擦小屁股，提上小裤裤。\n哗啦啦——便便，再见！", art: pottyArt("p08") },
    { text: "搓搓小手，洗干净。\n“我好啦！”", art: pottyArt("p09") },
    { text: "轮到小兔子啦。\n咚咚咚！“好了吗？”\n“还没呢——”", art: pottyArt("p10") },
  ],
};

// ——————————————————— 嘘——都睡着啦 ———————————————————
// Bedtime: a firefly with a lantern says good night from home to home, each page darker than the last, then puts out its own light.
// Paper cut, drawn in code: 代码绘本样张/嘘——都睡着啦/. The five birds are the ones from 《叽叽叽，来了几只？》, in the same order.

const hushArt = movingPic("hush-goodnight");

const hushGoodnight: LibraryBook = {
  id: "hush-goodnight",
  title: "嘘——都睡着啦",
  summary: "小萤火虫提着小灯笼，一家一家去看：小鸟挤在一起睡，小鱼睁着眼睛睡，小蜗牛关上小门睡……咦，树上那两只亮晶晶的大眼睛是谁？",
  stage: "babble",
  ages: [1, 3],
  accent: "#4A5590",
  dedication: "送给今晚的你：\n灯关上了，我还在这儿。\n晚安。",
  cover: hushArt("cover"),
  pages: [
    { text: "天黑啦。小萤火虫提着小灯笼，\n一家一家去看看：\n大家都睡着了吗？", art: hushArt("p01") },
    { text: "小鸟，挤在一起睡。\n嘘——晚安，小鸟。", art: hushArt("p02") },
    { text: "小鸭子，把嘴巴藏在翅膀里睡。\n嘘——晚安，小鸭子。", art: hushArt("p03") },
    { text: "小鱼，睁着眼睛睡。\n嘘——晚安，小鱼。", art: hushArt("p04") },
    { text: "小蜗牛，关上小门睡。\n嘘——晚安，小蜗牛。", art: hushArt("p05") },
    { text: "小狐狸，抱着大尾巴睡。\n嘘——晚安，小狐狸。", art: hushArt("p06") },
    { text: "咦？树上有两只大眼睛，\n亮晶晶的！\n谁还没睡呀？", art: hushArt("p07") },
    { text: "是猫头鹰。咕——咕——\n“你们睡吧，我来看着月亮。”", art: hushArt("p08"), layout: "full" },
    { text: "小熊，要妈妈抱着睡。\n嘘——晚安，小熊。", art: hushArt("p09") },
    { text: "小萤火虫也困啦。\n它把小灯笼，轻轻地关上……\n晚安。", art: hushArt("p10") },
  ],
};

export const TODDLER_BOOKS = [bigSmall, colors, peekaboo, chirpCount, whereIsFrog, meowWoof, brushTeeth, knockPotty, hushGoodnight];
