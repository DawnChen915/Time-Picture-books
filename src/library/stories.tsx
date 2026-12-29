/*
 * Ready-made story books with painted illustrations (made in Gemini, stored in public/library/<id>/).
 *
 * Written to four rules for picture books:
 * 1. Page turns are cuts: the page before a reveal ends on a hook (half a sentence, a tail at the edge).
 * 2. Repeat three times, then twist.
 * 3. Text and picture complement each other: the words leave things out, the picture adds the joke.
 * 4. Written to be read aloud: short lines, sound words, dialogue, no moral at the end.
 * The story workbench (npm run story, scripts/workbench/rules.mjs) writes and checks new books to these rules.
 */
import type { ComponentType } from "react";
import { MovingPicture } from "@/components/MovingPicture";
import type { LibraryBook } from "./index";

function photo(src: string): ComponentType {
  // eslint-disable-next-line @next/next/no-img-element
  const Photo = () => <img src={src} alt="" className="h-full w-full object-cover" />;
  Photo.displayName = `Photo(${src})`;
  return Photo;
}

export const pic = (book: string) => (name: string) => photo(`/library/${book}/${name}.jpg`);

/** Like pic, for a paper-cut book that moves in the reader (public/library/<id>/motion.js next to its pictures). */
export const movingPic = (book: string) => (name: string): ComponentType => {
  const Moving = () => <MovingPicture book={book} name={name} />;
  Moving.displayName = `Moving(${book}/${name})`;
  return Moving;
};

// ——————————————————— 魔法手电筒 (3–5) ———————————————————
// Fear of the dark, three times "a scary shadow → click → a friend", then the big shadow at the door.

const flash = pic("magic-flashlight");

const magicFlashlight: LibraryBook = {
  id: "magic-flashlight",
  title: "魔法手电筒",
  summary: "关灯以后，墙角、窗帘后、床底下都藏着黑影。啪！手电筒一照——",
  stage: "curious",
  ages: [3, 5],
  accent: "#3B4A7A",
  dedication: "送给关了灯，\n还睁着眼睛的你。",
  cover: flash("cover"),
  pages: [
    { text: "“晚安，豆豆。”\n灯关了，门轻轻合上了。", art: flash("p01") },
    { text: "房间黑漆漆的。\n豆豆有点点害怕，小手在枕头边摸呀摸，摸到了……", art: flash("p02") },
    { text: "一只手电筒！\n可是……墙角站着谁呀？高高的，伸着好多只长长的爪子……", art: flash("p03") },
    { text: "啪！\n哈哈，才不是怪兽，是挂满衣服的衣帽架！", art: flash("p04") },
    { text: "窗帘后面，有一个圆滚滚的大影子，\n一动，也不动……", art: flash("p05") },
    { text: "啪！\n是大熊呀。它坐在窗台上，等豆豆抱抱呢。", art: flash("p06") },
    { text: "床底下，亮着两只绿莹莹的眼睛，\n一眨，一眨……", art: flash("p07") },
    { text: "啪！\n“喵——”小花猫也睡不着。", art: flash("p08") },
    { text: "照一照，跳出一只小兔子！\n再照一照，飞出一只大老鹰！", art: flash("p09") },
    { text: "咚、咚、咚。\n门口，出现了一个好大、好大的影子……", art: flash("p10") },
    { text: "啪！\n“还没睡呀，小手电筒大王？”", art: flash("p11") },
    { text: "豆豆把手电筒放在枕头边，开着。\n万一，衣帽架也怕黑呢？", art: flash("p12") },
  ],
};

// ——————————————————— 扑通！洗澡啦 (1–3) ———————————————————
// Duck, piglet, bear jump in (each page shows the next guest's tail or ears at the door), then the elephant.

const bath = pic("bath-time");

const bathTime: LibraryBook = {
  id: "bath-time",
  title: "扑通！洗澡啦",
  summary: "小鸭子扑通，小猪扑通，小熊扑通……大象也要来洗澡！",
  stage: "babble",
  ages: [1, 3],
  accent: "#6BB7D6",
  dedication: "送给每天晚上\n都要扑通一下的你。",
  cover: bath("cover"),
  pages: [
    { text: "浴缸放满水啦，\n泡泡咕嘟咕嘟。\n谁先来？", art: bath("p01") },
    { text: "小鸭子来啦——\n扑通！", art: bath("p02") },
    { text: "小猪来啦——\n扑通！", art: bath("p03") },
    { text: "小熊来啦——\n扑通！", art: bath("p04") },
    { text: "大象也来啦……", art: bath("p05") },
    { text: "扑——通——！", art: bath("p06"), layout: "full" },
    { text: "哎呀，\n水都没有啦。", art: bath("p07") },
    { text: "大象鼻子吸一吸，喷一喷——\n哗啦啦！", art: bath("p08") },
    { text: "洗得香喷喷，\n擦得干干净。", art: bath("p09") },
    { text: "现在，\n轮到谁洗澡啦？", art: bath("p10") },
  ],
};

// ——————————————————— 慢慢来的生日蛋糕 (4–6) ———————————————————
// Three helpers each speed the turtle up and leave something on the cake; the "late" arrival is perfect for an owl.

const cake = pic("slow-cake");

const slowCake: LibraryBook = {
  id: "slow-cake",
  title: "慢慢来的生日蛋糕",
  summary: "乌龟要在天黑前把蛋糕送到猫头鹰家。兔子、青蛙和小鸟都来帮忙，可是蛋糕……",
  stage: "curious",
  ages: [4, 6],
  accent: "#E59A5B",
  dedication: "送给总是慢慢来的你：\n路上捡到的，都是礼物。",
  cover: cake("cover"),
  pages: [
    { text: "猫头鹰过生日，乌龟要给它送蛋糕。\n“我很快的，”乌龟说，“天黑以前一定到！”", art: cake("p01") },
    { text: "走呀走，\n走呀走。", art: cake("p02") },
    { text: "兔子蹦过来：\n“上来，我背你跑！”", art: cake("p03") },
    { text: "嗖——！\n好快，好快！", art: cake("p04") },
    { text: "到了小河边。\n青蛙说：“坐我的荷叶船吧！”", art: cake("p05") },
    { text: "晃呀晃——\n好稳，好稳！", art: cake("p06") },
    { text: "到了大山坡。\n小鸟们说：“我们抬你上去！”", art: cake("p07") },
    { text: "呼啦啦——\n飞起来啦！", art: cake("p08") },
    { text: "到了猫头鹰家，\n月亮已经爬得好高好高了。", art: cake("p09") },
    { text: "乌龟轻轻敲门：\n咚，咚，咚……", art: cake("p10") },
    { text: "门开了。猫头鹰揉揉眼睛：\n“哇，你来得正好，我刚睡醒！”", art: cake("p11") },
    { text: "“这是我见过的，\n最好看的蛋糕。”", art: cake("p12"), layout: "full" },
  ],
};

// ——————————————————— 阿嚏！ (1–2) ———————————————————
// Tap the animal's nose, ears, tummy…, it reacts; then the grown-up touches the child's own.
// Made to be played: the interactive version is /play/achoo (src/play/scenes.ts). Storyboard: docs/阿嚏-分镜.md

/** Each page's text before and after the child taps; the interactive version shows them one at a time. */
export const ACHOO_TEXT: { before: string; after: string }[] = [
  { before: "小熊要睡觉啦。\n咦，鼻子痒痒的……", after: "阿——阿——\n阿嚏！" },
  { before: "阿嚏！谁醒啦？\n是小兔。", after: "摸摸小兔的耳朵——\n耳朵竖起来啦！" },
  { before: "嘎嘎嘎，\n小鸭也来啦。", after: "挠挠小鸭的肚子——\n咯咯咯，好痒呀！" },
  { before: "呱，呱，\n小青蛙跳过来啦。", after: "小青蛙张大嘴巴——\n啊——呜，打了个大哈欠。" },
  { before: "咚，咚，咚，\n谁来啦？是大象。", after: "大象跺跺脚——\n咚！咚！咚！" },
  { before: "喵——\n小猫伸出小手。", after: "和小猫拍拍手——\n啪！" },
  { before: "大家都困啦。\n小熊也打了个哈欠……", after: "摸摸小熊的头。\n晚安，小熊。晚安，宝宝。" },
];

const achooPic = pic("achoo");

const achoo: LibraryBook = {
  id: "achoo",
  title: "阿嚏！",
  summary: "小熊要睡觉了，鼻子却痒痒的——阿嚏！摸摸小动物，再摸摸自己。",
  stage: "babble",
  ages: [1, 2],
  accent: "#D98A55",
  dedication: "送给每天晚上\n摸摸鼻子、揪揪耳朵\n才肯睡觉的你。",
  cover: achooPic("cover"),
  pages: ACHOO_TEXT.map((t, i) => ({ text: `${t.before}\n${t.after}`, art: achooPic(`p0${i + 1}`) })),
};

// ——————————————————— 雾蒙蒙的窗户 (2–4) ———————————————————
// Wipe the fog off the window to see who is outside: a duck, a puppy, a bird, then (the twist) Mum
// coming home. The rain stops: wipe the whole window, a rainbow. Last, the window fogs up again to draw on.
// Made to be played: /play/foggy-window (src/play/wipe.ts). Storyboard: docs/雾蒙蒙的窗户-分镜.md
// In the static book a page turn does the wiping: each foggy page (made by /dev/compose with the
// same fog as the interactive one) is followed by the clear one.

/** Each scene's text before the child wipes and after; the static book turns the page between them. */
export const FOGGY_TEXT: { before: string; after: string }[] = [
  { before: "下雨啦，滴答，滴答。\n窗户上雾蒙蒙的，外面有个黄黄的东西……", after: "擦一擦——\n是小鸭子！啪嗒，啪嗒，它在踩水坑。" },
  { before: "雾又来啦。\n这一团棕棕的，毛茸茸的……", after: "擦一擦——\n是小狗！浑身湿透啦，甩一甩，哗啦啦！" },
  { before: "雾又来啦。\n树上有个红红的小点点……", after: "擦一擦——\n是小鸟！躲在大叶子下面，啾啾，啾啾。" },
  { before: "雾又来啦。\n有个蓝蓝的、大大的东西，越来越近，越来越近……", after: "擦一擦——\n是妈妈！妈妈撑着伞回家啦！" },
  { before: "雨停啦。\n把整扇窗户都擦干净吧——", after: "哇——彩虹！\n小鸭子、小狗、小鸟，都出来看彩虹啦。" },
  { before: "呵——\n窗户上又起了一层雾。", after: "画一个笑脸。\n下雨天，真好。" },
];

const foggyPic = pic("foggy-window");
const staticPage = (n: number) => foggyPic(`s${String(n).padStart(2, "0")}`);
const lastFoggy = FOGGY_TEXT[FOGGY_TEXT.length - 1];

const foggyWindow: LibraryBook = {
  id: "foggy-window",
  title: "雾蒙蒙的窗户",
  summary: "下雨天，窗户上起了一层雾。擦一擦——外面是谁呀？",
  stage: "babble",
  ages: [2, 4],
  accent: "#7FA3C4",
  dedication: "送给下雨天\n趴在窗边的你。",
  lightCover: true,
  cover: foggyPic("cover"),
  pages: [
    ...FOGGY_TEXT.slice(0, -1).flatMap((t, i) => [
      { text: t.before, art: staticPage(i * 2 + 1) },
      { text: t.after, art: staticPage(i * 2 + 2) },
    ]),
    { text: `${lastFoggy.before}\n${lastFoggy.after}`, art: staticPage(FOGGY_TEXT.length * 2 - 1) },
  ],
};

// ——————————————————— 谁饿啦？ (1–3) ———————————————————
// Rumbling tummies: drag the right food to the bunny, the puppy, the monkey (the wrong one: 不要，不要！).
// The twist: the bear eats everything. Last the baby drinks up, and everyone's tummy is round. Good night.
// Made to be played: /play/who-is-hungry (src/play/feed.ts). Storyboard: docs/谁饿啦-分镜.md
// In the static book a page turn does the feeding: each "who is hungry?" page (the food laid out by
// /dev/compose, as in the interactive one) is followed by the one where it is eating.

/**
 * Each scene's text before feeding and after. `ask` is said on paper only, where the grown-up asks
 * the question the food on the screen asks by itself.
 */
export const HUNGRY_TEXT: { before: string; after: string; ask?: string }[] = [
  { before: "咕噜，咕噜，谁饿啦？\n是小兔。", after: "啊呜！胡萝卜。\n小兔吃得香喷喷。", ask: "小兔要吃哪一个？" },
  { before: "咕噜，咕噜，谁饿啦？\n是小狗。", after: "啊呜！肉骨头。\n小狗的尾巴摇呀摇。", ask: "小狗要吃哪一个？" },
  { before: "咕噜，咕噜，谁饿啦？\n是小猴。", after: "啊呜！香蕉。\n剥开皮，吃光光。", ask: "小猴要吃哪一个？" },
  { before: "咕噜——咕噜——好响呀！\n是大熊！", after: "大熊什么都爱吃。\n啊呜，啊呜，啊呜，全吃光啦！嗝！", ask: "大熊要吃哪一个？" },
  { before: "咕噜，咕噜……\n咦，还有谁饿啦？是宝宝！", after: "咕咚，咕咚，\n宝宝喝饱啦。" },
  { before: "大家都吃饱啦，\n小肚子圆滚滚。", after: "摸摸小肚子——\n晚安。" },
];

const hungryPic = pic("who-is-hungry");
const lastHungry = HUNGRY_TEXT[HUNGRY_TEXT.length - 1];

const whoIsHungry: LibraryBook = {
  id: "who-is-hungry",
  title: "谁饿啦？",
  summary: "咕噜，咕噜，谁饿啦？把好吃的喂给小兔、小狗、小猴……大熊来了，全吃光！",
  stage: "babble",
  ages: [1, 3],
  accent: "#E8864A",
  dedication: "送给每次吃饭\n都要啊呜一大口的你。",
  cover: hungryPic("cover"),
  pages: [
    ...HUNGRY_TEXT.slice(0, -1).flatMap((t, i) => [
      { text: t.ask ? `${t.before}\n${t.ask}` : t.before, art: hungryPic(`s${String(i * 2 + 1).padStart(2, "0")}`) },
      { text: t.after, art: hungryPic(`s${String(i * 2 + 2).padStart(2, "0")}`) },
    ]),
    { text: `${lastHungry.before}\n${lastHungry.after}`, art: hungryPic("s11") },
  ],
};

// ——————————————————— 小狐狸等天黑 (2–4) ———————————————————
// Paper cut, drawn entirely in code (代码绘本样张/剪纸绘本: node build.mjs --install repaints these pictures).
// Three times "天黑了吗？" "还没有呢。" (bird, tree, clouds); when night finally comes the picture shows the fox
// already asleep while the words still say "快看呀！", and on the last page the stars look at the fox instead.

const fox = pic("fox-waits-for-dark");

const foxWaitsForDark: LibraryBook = {
  id: "fox-waits-for-dark",
  title: "小狐狸等天黑",
  summary: "小狐狸要等到天黑看星星。“天黑了吗？”“还没有呢。”等呀等，等呀等——",
  stage: "babble",
  ages: [2, 4],
  accent: "#E2783A",
  dedication: "送给每天晚上\n都说“我还不困”的你。",
  cover: fox("cover"),
  pages: [
    { text: "太阳出来了。\n小狐狸说：“今天，我要等到天黑，看星星！”", art: fox("p01") },
    { text: "“天黑了吗？”小狐狸问小鸟。\n“还没有呢，太阳才刚起床。”", art: fox("p02") },
    { text: "“天黑了吗？”小狐狸问大树。\n“还没有呢，你看，太阳还高高的。”", art: fox("p03") },
    { text: "“天黑了吗？”小狐狸问云朵。\n云朵慢慢飘，变成小兔子，变成小鱼——\n“还没有呢。”", art: fox("p04") },
    { text: "小狐狸等呀等，等呀等……\n太阳慢慢落进湖里，\n天空变成了橘子的颜色。", art: fox("p05") },
    { text: "萤火虫提着小灯笼飞来了：\n“快啦，快啦，天就要黑啦——”", art: fox("p06") },
    { text: "天黑啦！\n一颗、两颗、三颗……好多好多星星！\n小狐狸，快看呀！", art: fox("p07"), layout: "full" },
    { text: "嘘——\n小狐狸睡着啦。\n星星眨眨眼睛：“晚安，小狐狸。”", art: fox("p08") },
  ],
};

// ——————————————————— 哗啦啦，下雨啦 (2–4) ———————————————————
// Fox series book 2, watercolour, painted in Gemini (代码绘本样张/水彩绘本: 设计.md, 提示词.md; python install.py
// copies pages/ here). Three times "X呢？" and each one hides (ants, bird, snail), then the twist: the frog
// dances in the rain. Page 6 shows the frog's legs in the reeds before the fox sees them.

const rain = pic("rain-splash");

const rainSplash: LibraryBook = {
  id: "rain-splash",
  title: "哗啦啦，下雨啦",
  summary: "下雨啦！小蚂蚁、小鸟、小蜗牛都躲起来了。那，小青蛙呢？",
  stage: "babble",
  ages: [2, 4],
  accent: "#7BAE7F",
  dedication: "送给每一个\n看见水坑就想跳的你。",
  lightCover: true,
  cover: rain("cover"),
  pages: [
    { text: "天阴阴的，风呼呼地吹。\n小狐狸在草地上追蝴蝶……\n滴答！什么东西落在鼻子上？", art: rain("p01") },
    { text: "哗啦啦——下雨啦！\n小狐狸赶紧躲到一片大大的叶子下面。", art: rain("p02") },
    { text: "小蚂蚁呢？\n躲在小蘑菇下面。", art: rain("p03") },
    { text: "小鸟呢？\n躲在密密的树叶里。", art: rain("p04") },
    { text: "小蜗牛呢？\n嘿，它把自己藏进了小房子里。", art: rain("p05") },
    { text: "那，小青蛙呢？\n小狐狸找呀找……", art: rain("p06") },
    { text: "呱呱！小青蛙在雨里跳舞呢！\n啪嗒、啪嗒、啪嗒！", art: rain("p07"), layout: "full" },
    { text: "“小狐狸，出来呀！”\n小狐狸伸出一只脚……", art: rain("p08") },
    { text: "扑通！\n小狐狸和小青蛙跳呀跳，\n水花溅得好高好高！", art: rain("p09"), layout: "full" },
    { text: "雨停了。\n天上一道彩虹，水坑里也有一道彩虹。", art: rain("p10") },
    { text: "小狐狸湿漉漉地回家了。\n“明天，还会下雨吗？”", art: rain("p11") },
  ],
};

// ——————————————————— 红果子不见了 (4–6) ———————————————————
// Fox series book 3, the first for 4–6: a small detective story. Watercolour, painted in Gemini
// (代码绘本样张/红果子不见了: 设计.md, 提示词.md; python install.py copies pages/ here). Three suspects each
// give one clue ("不过昨天晚上……"): heard rustling, saw something round, bumped into something prickly, so a
// child can shout "刺猬!" on page 8, three pages before the fox finds out. The pictures hide clues too:
// eyes in the grass (p1), holes in a fruit (p2), footprints (p5), spines on the floor (p7).
// No numbers in the text: Gemini can't count apples in a basket.

const berries = pic("red-berries");

const redBerries: LibraryBook = {
  id: "red-berries",
  title: "红果子不见了",
  summary: "小狐狸攒了一篮红果子过冬，可是每天早上，果子都会少一些。是谁拿走的呢？",
  stage: "curious",
  ages: [4, 6],
  accent: "#C9553F",
  dedication: "送给每一个\n睁大眼睛找线索的你。",
  lightCover: true,
  cover: berries("cover"),
  pages: [
    { text: "秋天，小狐狸摘了满满一篮红果子。\n“留着冬天吃！”\n它把篮子放在门边，睡觉去了。", art: berries("p01") },
    { text: "第二天早上——\n咦？果子怎么少了？\n地上还滚着一个，上面扎满了小小的洞。", art: berries("p02") },
    { text: "小狐狸去找松鼠。\n松鼠的腮帮子，鼓鼓的……\n“是你拿了我的红果子吗？”", art: berries("p03") },
    { text: "“噗！”松鼠吐出一嘴松子。\n“才不是我！不过昨天晚上，\n我听见树底下沙沙沙的，有谁跑过去了。”", art: berries("p04") },
    { text: "第二天早上，果子又少了！\n门口有一串小小的脚印，\n一直走到池塘边。", art: berries("p05") },
    { text: "“小青蛙，是你吗？”\n“呱！我只吃小虫子。”啪，舌头一卷。\n“不过昨天晚上，我看见一个圆滚滚的小家伙，在这儿喝水。”", art: berries("p06") },
    { text: "第三天早上，篮子里的果子快没了！\n小蜗牛刚好爬到门口：“我昨天晚上就出发来找你玩……\n路上被一个扎扎的东西撞了一下，转了三圈！”", art: berries("p07") },
    { text: "沙沙的、圆滚滚的、扎扎的……会是谁呢？\n“今天晚上，我们来抓它！”\n松鼠躲上房梁，青蛙躲进水罐，蜗牛躲进……自己的壳里。", art: berries("p08") },
    { text: "等呀等。大家一个一个都睡着了。\n只有小狐狸，眼睛睁得圆圆的——\n狐狸，最会等天黑了。", art: berries("p09") },
    { text: "沙沙，沙沙……\n一个圆圆的、长满尖刺的黑影子，\n滚进来了！", art: berries("p10") },
    { text: "“抓到你啦！”\n是一只小刺猬，背上扎满了红果子！", art: berries("p11"), layout: "full" },
    { text: "小刺猬缩成一团，小声地哭了：\n“对不起……我找不到妈妈了。\n我好饿，好饿。”", art: berries("p12") },
    { text: "小狐狸想了想，\n把最大、最红的那个果子，推到小刺猬面前。\n“吃吧。明天，我们帮你找妈妈。”", art: berries("p13") },
    { text: "第二天，大家帮小刺猬找妈妈。\n小鸟飞得高高的：“在那儿！”\n落叶堆里，刺猬妈妈正急得团团转呢。", art: berries("p14") },
    { text: "又过了一天，小狐狸打开门——\n哇！门口堆满了红果子！\n是刺猬妈妈和小刺猬，用背驮来的。", art: berries("p15"), layout: "full" },
    { text: "冬天来了。临睡前，\n小狐狸在门口放了一个红果子。\n明天早上，它会不见吗？\n不见了，才好呢。", art: berries("p16") },
  ],
};

// ——————————————————— 好长好长的红围巾 (2–4) ———————————————————
// Fox series book 4, back to 2–4, the winter after 红果子不见了. Watercolour, painted with Nano Banana 3
// (代码绘本样张/好长好长的红围巾: 设计.md, 提示词.md; python install.py copies pages/ here). Three times
// "咦，……是谁在发抖？" with only a part of the next friend showing (blue feathers, two ears, a tail), then
// "来，分你一截！". The words never say the scarf gets shorter: the picture shows it (dragging on p2, just
// off the ground on p7). Page 1 "太长啦！" turns into page 11 "刚刚好！"; the red yarn by the fire on p1
// is what the mother knits on p12. No numbers in the text.

const scarf = pic("red-scarf");

const redScarf: LibraryBook = {
  id: "red-scarf",
  title: "好长好长的红围巾",
  summary: "妈妈织的红围巾太长啦，一直拖到地上。小狐狸出门玩雪，遇见了冻得发抖的小鸟、兔子和松鼠……",
  stage: "babble",
  ages: [2, 4],
  accent: "#C23B3B",
  dedication: "送给每一个\n嫌围巾太长的你。",
  lightCover: true,
  cover: scarf("cover"),
  pages: [
    { text: "下雪啦！\n妈妈给小狐狸织了一条红围巾，\n绕一圈，再绕一圈，还拖到了地上。\n“妈妈，太长啦！”", art: scarf("p01") },
    { text: "小狐狸出门玩雪啦。\n红围巾在后面拖呀拖，像一条长长的红尾巴。\n咦，树枝上是谁在发抖？", art: scarf("p02") },
    { text: "是小蓝鸟！\n“冷，冷，好冷呀……”\n小狐狸把围巾松开一截：\n“来，分你一截！”", art: scarf("p03") },
    { text: "扑棱，扑棱，\n小鸟在前面飞，小狐狸在后面跟。\n咦，雪堆后面是谁在发抖？", art: scarf("p04") },
    { text: "是小兔子！\n“冷，冷，好冷呀……”\n“来，分你一截！”", art: scarf("p05") },
    { text: "扑棱，扑棱，蹦，蹦，蹦！\n小狐狸被拉得一跳一跳的。\n咦，树洞里是谁在发抖？", art: scarf("p06") },
    { text: "是松鼠！\n“冷，冷，好冷呀……”\n“来，分你一截！”\n这下，围巾一点儿也不拖地了。", art: scarf("p07") },
    { text: "小鸟要往天上飞，\n兔子要往前面蹦，\n松鼠要往树上爬——\n“哎哟，哎哟，哎哟哟！”", art: scarf("p08") },
    { text: "哧溜——！\n骨碌碌，骨碌碌……\n大家滚成了一个大雪球！", art: scarf("p09"), layout: "full" },
    { text: "咚！雪球停下来了，\n正好停在小狐狸的家门口。\n妈妈打开门：“哎呀，好大一个红雪球！”", art: scarf("p10") },
    { text: "炉火暖暖的，红果子茶热乎乎的。\n妈妈问：“围巾是不是织得太长啦？”\n小狐狸看看小鸟、兔子和松鼠——\n“不长，不长，刚刚好！”", art: scarf("p11") },
    { text: "夜里，雪还在下。\n好长好长的红围巾，\n盖着一串好朋友，\n暖暖和和地睡着啦。", art: scarf("p12"), layout: "full" },
  ],
};

// ——————————————————— 一朵云住进了我家 (5–7) ———————————————————
// A free story, not in the fox series: Xiaoman, a 6-year-old in an old red-brick compound, takes in a
// little cloud that got left behind after a storm. Gouache look, painted with Nano Banana 3
// (代码绘本样张/一朵云住进了我家: 设计.md, 提示词.md; python install.py copies pages/ here). It replaced
// 《影子请假的那一天》, whose pictures needed exact light and shadows the model could not draw. Seeds for
// 5–7: kettle steam is a tiny cloud and sun thins it (p10-11); moods as weather (p5); good intentions
// going wrong (p6-9); a goodbye with no moral, and the clothespin from p1 still on the line on p16.

const cloud = pic("cloud-at-home");

const cloudAtHome: LibraryBook = {
  id: "cloud-at-home",
  title: "一朵云住进了我家",
  summary: "雷雨过后，小满在阳台的晾衣杆上发现了一朵掉队的小云。它住进了小满家，心情全写在天气里……",
  stage: "curious",
  ages: [5, 7],
  accent: "#6E8FB0",
  dedication: "送给每一个\n伸手接过雨的你。",
  lightCover: true,
  cover: cloud("cover"),
  pages: [
    { text: "夜里下了一场好大的雷雨。\n第二天早上，小满去阳台收袜子，发现晾衣杆上挂着一朵小小的云。\n它的尾巴被晾衣夹夹住了，正一滴一滴地往下掉水。", art: cloud("p01") },
    { text: "小满轻轻松开夹子。\n小云落进她怀里，软软的，凉凉的，像刚从冰箱里拿出来的棉花糖。\n“你是不是掉队了？”\n小云点点头，又掉下一滴水。", art: cloud("p02") },
    { text: "妈妈说：“云怎么能住在家里呢？”\n小云一听，“哗”地下起了毛毛雨，正好下在妈妈的拖鞋上。\n妈妈看看拖鞋，又看看小云，叹了口气：“……那就先住一天吧。”", art: cloud("p03") },
    { text: "小云很快就找到了喜欢的地方：\n它喜欢浴室，因为那里潮乎乎的；\n它还喜欢趴在窗户上，望着天空发呆。", art: cloud("p04") },
    { text: "小满发现，小云的心情全写在天气里。\n开心的时候，它头上会冒出一弯小彩虹；\n难过的时候，它就下毛毛雨；\n生气的时候，它的肚子里会轰隆隆地打小雷。", art: cloud("p05") },
    { text: "小云很想帮忙。\n它给阳台上的花浇水，一直浇到花盆里能养鱼。\n爸爸说茶太烫，它就飘过去吹了一口凉气——\n茶杯上结了一层冰碴碴。", art: cloud("p06") },
    { text: "楼下的花猫正在晒太阳。\n小云觉得它有点儿脏，就好心给它洗了个澡。\n花猫“喵嗷”一声蹿上墙头，一整个下午都不理人。", art: cloud("p07") },
    { text: "小满带小云去小区里散步。\n小云看见王奶奶晒的大花被子，高兴得又冒出了彩虹——\n接着就是一场雨。\n“哎哟，我的被子！”王奶奶追了出来。", art: cloud("p08") },
    { text: "小满一边帮王奶奶收被子，一边对小云说：\n“开心是好事。可下雨之前，要先看看下面有什么呀。”\n小云不好意思地缩成一小团，认真地点了点头。", art: cloud("p09") },
    { text: "中午，太阳火辣辣的。\n小云在阳台上晒着晒着，越变越小，越变越薄，\n最后薄得像一张纸巾，都快看不见了。", art: cloud("p10") },
    { text: "小满吓坏了，抱起它就往厨房跑。\n她烧开一壶水，壶嘴“呼呼”地冒出白白的热气。\n小云大口大口地吸着热气，一点一点，又胖了回来。", art: cloud("p11") },
    { text: "晚上，全家一起包饺子。锅里的热气一团一团往上冒。\n小云吸呀吸，越长越大，越长越大……\n大到挤满了整个厨房，谁也看不见谁了。\n“小满，饺子在哪儿？”“妈妈，你在哪儿？”", art: cloud("p12") },
    { text: "小满打开窗户，小云挤出去一大半。\n天上，一大片云正慢慢飘过来，好像在找什么。\n小云不说话了，身上开始下毛毛雨。\n小满知道，它想家了。", art: cloud("p13") },
    { text: "小满抱了抱它，湿湿的，凉凉的。\n“去吧。”\n小云飘起来，飘过晾衣杆，飘过楼顶，\n飘进了那一大片云里。", art: cloud("p14") },
    { text: "第二天早上，小区里下了一场很小很小的雨。\n这场雨只下在小满家的阳台上，不多不少，正好浇透了她的花。\n雨停了，天上挂着一弯彩虹。", art: cloud("p15") },
    { text: "从那以后，每次下雨，小满都会伸出手，接住几滴雨。\n“你好呀。”她小声说。\n晾衣杆上，那个晾衣夹，她一直没有收。", art: cloud("p16") },
  ],
};

// ——————————————————— 爸爸的脚步声 (3–5) ———————————————————
// Waiting for Dad to come home from work, with Xiaoman's family from 一朵云住进了我家. Gouache look, painted
// with Nano Banana 3 (代码绘本样张/爸爸的脚步声: 设计.md, 提示词.md; python install.py copies pages/ here).
// The plot runs on sounds, so the pictures only show who is at the door: Grandma Wang, the basketball boy,
// the silent cat (no sound, so the stairwell light stays off, p4), then Dad's two coughs wake the light
// (p8). A refrain to shout together, "是爸爸！"; love both ways: Dad buys chestnuts thinking of her (p6),
// she covers him with her blanket (p12); the end is a wave goodbye and "小满已经开始等了".

const dad = pic("dads-footsteps");

const dadsFootsteps: LibraryBook = {
  id: "dads-footsteps",
  title: "爸爸的脚步声",
  summary: "天变成橘子色的时候，小满就趴到门边上等爸爸。楼道里的脚步声一次又一次响起来——是爸爸吗？",
  stage: "curious",
  ages: [3, 5],
  accent: "#D9913D",
  dedication: "送给每一个趴在门边的你，\n和每一个在回家路上的爸爸。",
  lightCover: true,
  cover: dad("cover"),
  pages: [
    { text: "天变成橘子色的时候，小满就趴到门边上了。\n“爸爸怎么还不回来呀？”\n妈妈说：“你仔细听。听见爸爸的脚步声，爸爸就到家啦。”", art: dad("p01") },
    { text: "楼道里响起了脚步声。咚——咚——咚——，慢慢的，还有塑料袋沙沙地响。\n“是爸爸！”小满打开门。\n是王奶奶，提着一大袋菜。“哟，小满又在等爸爸呀？”", art: dad("p02") },
    { text: "噔噔噔噔噔！脚步声一下子冲上来，又快又响。\n“是爸爸！”\n不是。是楼上的大哥哥，抱着篮球，一步跨两级台阶。", art: dad("p03") },
    { text: "这一回，一点声音也没有。\n楼道里的灯没有亮，黑乎乎的楼梯上，亮着两只圆圆的眼睛——\n“喵。”是花猫。", art: dad("p04") },
    { text: "小满不趴在门边了。\n她给爸爸摆好拖鞋，把最大最红的那颗草莓留在小碗里，\n又画了一张画：画的是爸爸。", art: dad("p05") },
    { text: "这时候，爸爸也在想小满。\n下班路上，他闻到一股甜甜的香味，停下来，买了一袋热乎乎的糖炒栗子。\n“小满最爱吃这个。”", art: dad("p06") },
    { text: "天黑透了。对面的窗户，一扇一扇亮起来。\n小满打了一个大大的哈欠。\n“小满，要不先睡吧？”“不，我要等爸爸。”", art: dad("p07") },
    { text: "咚——咚——咚——\n这个脚步声慢慢的，重重的，好像有点儿累。\n走到楼下，停了一下——\n“咳、咳。”楼道里的灯，一下子亮了。", art: dad("p08") },
    { text: "小满一骨碌爬起来：“是爸爸！”\n妈妈问：“你怎么知道？”\n“爸爸每次都咳两声，把楼道里的灯叫醒！”", art: dad("p09") },
    { text: "脚步声突然变快了：咚咚咚咚咚！\n门一开——“爸爸！”\n小满扑进爸爸怀里。爸爸的外套凉凉的，栗子热乎乎的。", art: dad("p10") },
    { text: "小满把大草莓给爸爸，爸爸把栗子剥给小满。\n小满给爸爸讲今天的事，讲呀讲呀……\n咦，爸爸怎么不说话了？", art: dad("p11") },
    { text: "爸爸靠在沙发上，先睡着了。\n小满轻轻地，给爸爸盖上她的小毯子。\n“爸爸，你今天辛苦啦。”", art: dad("p12") },
    { text: "第二天早上，爸爸出门上班了。\n小满趴在阳台上，看着爸爸走出楼门。爸爸回过头，冲她挥挥手。\n“爸爸，晚上见！”\n小满已经开始等了。", art: dad("p13") },
  ],
};

// ——————————————————— 妈妈怎么抱抱你 (1–3) ———————————————————
// One mother and baby a page, each with a real way of holding (pouch, back, feet, tummy, wing, trunk), and each
// one a hug the grown-up can play with the child straight away, the way 阿嚏！ has a touch on every page.
// Six gentle repeats, then the crocodile opens wide ("啊——呜！", turn the page) and is only carrying her
// babies in her mouth; a big bear hug, then night and the question the reader answers with a hug.
// Watercolour, painted with Nano Banana 3 (代码绘本样张/妈妈怎么抱抱你: 设计.md, 提示词.md; python install.py
// copies pages/ here).

const hug = pic("mama-hugs");

const mamaHugs: LibraryBook = {
  id: "mama-hugs",
  title: "妈妈怎么抱抱你",
  summary: "袋鼠妈妈把宝宝装进口袋，考拉妈妈把宝宝背在背上……鳄鱼妈妈张开大嘴巴——啊呜！读一页，抱一抱。",
  stage: "babble",
  ages: [1, 3],
  accent: "#E38B9B",
  dedication: "送给每一个\n被抱抱长大的你。",
  lightCover: true,
  cover: hug("cover"),
  pages: [
    { text: "袋鼠妈妈怎么抱宝宝？\n装进小口袋，\n暖暖和和，跳呀跳！", art: hug("p01") },
    { text: "考拉妈妈怎么抱宝宝？\n背在背上，\n爬呀爬，爬上大树！", art: hug("p02") },
    { text: "企鹅妈妈怎么抱宝宝？\n让宝宝站在脚背上，\n一步，一步，摇呀摇。", art: hug("p03") },
    { text: "水獭妈妈怎么抱宝宝？\n躺在水面上，宝宝睡在肚皮上，\n漂呀漂，漂呀漂。", art: hug("p04") },
    { text: "母鸡妈妈怎么抱宝宝？\n张开翅膀，把小鸡都藏起来——\n咦，谁探出了小脑袋？", art: hug("p05") },
    { text: "大象妈妈怎么抱宝宝？\n长长的鼻子，\n搂一搂，蹭一蹭。", art: hug("p06") },
    { text: "鳄鱼妈妈怎么抱宝宝？\n张开大嘴巴——\n啊——呜！", art: hug("p07") },
    { text: "别怕，别怕。\n鳄鱼妈妈把宝宝含在嘴里，轻轻的，\n送它们去河里玩。", art: hug("p08") },
    { text: "熊妈妈怎么抱宝宝？\n紧紧的，暖暖的——\n一个大大的熊抱！", art: hug("p09"), layout: "full" },
    { text: "天黑啦。\n小熊在妈妈怀里，睡着啦。\n你的妈妈，怎么抱抱你呀？", art: hug("p10") },
  ],
};

// ——————————————————— 小熊自己穿衣服 (2–3) ———————————————————
// "我自己穿！" Four times a garment goes on the wrong place (sock on an ear, trousers on the head, both arms in
// one sleeve, hat on the tail) and the child gets to shout "不对，不对！"; each page starts by putting the last
// one right. The twist swaps roles: Mum is still in pyjamas, and when Little Bear helps, she hangs her sock on
// her ear on purpose. Watercolour, Nano Banana 3 (代码绘本样张/小熊自己穿衣服: 设计.md, 提示词.md;
// python install.py copies pages/ here; character sheets 角色设定/小熊和熊妈妈.jpg, 小熊家.jpg).

const dressed = pic("bear-gets-dressed");

const bearGetsDressed: LibraryBook = {
  id: "bear-gets-dressed",
  title: "小熊自己穿衣服",
  summary: "“我自己穿！”袜子套到了耳朵上，裤子钻到了头上……不对，不对！小熊穿好啦——咦，妈妈怎么还穿着睡衣？",
  stage: "babble",
  ages: [2, 3],
  accent: "#E3B341",
  dedication: "送给每天早上\n都说“我自己来”的你。",
  lightCover: true,
  cover: dressed("cover"),
  pages: [
    { text: "早上，太阳出来啦。\n妈妈把衣服摆在小床上：“小熊，穿衣服啦。”\n“我自己穿！”", art: dressed("p01") },
    { text: "先穿袜子。套呀套——\n套在了耳朵上！\n不对，不对！袜子穿在哪儿呀？", art: dressed("p02") },
    { text: "对啦，袜子穿在脚上。\n再穿裤子。钻呀钻——\n钻到了头上！\n不对，不对！", art: dressed("p03") },
    { text: "对啦，裤子穿在腿上。\n再穿毛衣。拉呀拉——\n两只胳膊钻进了一条袖子！\n不对，不对！", art: dressed("p04") },
    { text: "对啦，一只胳膊一条袖子。\n再戴帽子。戴呀戴——\n戴在了小尾巴上！\n不对，不对！", art: dressed("p05") },
    { text: "对啦，帽子戴在头上。\n最后穿鞋子，左一只，右一只。\n小熊自己穿好啦！", art: dressed("p06") },
    { text: "小熊跑去找妈妈：\n“妈妈，你看！我自己穿的！”", art: dressed("p07") },
    { text: "妈妈转过身来——\n咦，妈妈还穿着睡衣呢！\n“妈妈，我来帮你穿！”", art: dressed("p08") },
    { text: "妈妈拿起大袜子，套呀套——\n“是套在耳朵上吗？”\n“不对，不对！”\n小熊笑得直打滚。", art: dressed("p09") },
    { text: "穿好啦！\n小熊和妈妈手拉手，\n出门去玩啦。", art: dressed("p10") },
  ],
};

const hedgehog = pic("angry-hedgehog");

const angryHedgehog: LibraryBook = {
  id: "angry-hedgehog",
  title: "小刺猬生气啦",
  summary: "塔倒了，小刺猬的刺“噌”地全竖起来，谁抱都喊“哎哟！好扎！”妈妈陪它一起吹吹气，刺一根根躺下来——这回抱抱一点也不扎。",
  stage: "babble",
  ages: [2, 3],
  accent: "#B07A52",
  dedication: "送给每一个会生气的你。\n生气了，我们一起吹吹气。",
  lightCover: true,
  cover: hedgehog("cover"),
  pages: [
    { text: "小刺猬在搭积木。\n一块，又一块——\n好高好高的塔！", art: hedgehog("p01") },
    { text: "小兔子蹦过来：“我也要玩！”\n蹦——\n哗啦啦！塔倒了。", art: hedgehog("p02") },
    { text: "小刺猬生气啦！\n身上的刺，噌——全竖起来了，\n像一个硬邦邦的刺球。", art: hedgehog("p03") },
    { text: "小兔子说：“对不起，我抱抱你。”\n“哎哟！好扎！”", art: hedgehog("p04") },
    { text: "小松鼠捧来一个大松果：\n“给你，别生气啦。”\n“哎哟！好扎！”", art: hedgehog("p05") },
    { text: "谁也不敢过来了。\n小刺猬一个人坐着，\n心里闷闷的。", art: hedgehog("p06") },
    { text: "刺猬妈妈来了。\n她没有抱，就坐在旁边：\n“塔倒了，你很生气，是不是？”\n小刺猬点点头。", art: hedgehog("p07") },
    { text: "“我们一起吹吹气。\n吸——呼——”\n背上的刺，软下来一点点。", art: hedgehog("p08") },
    { text: "“再来一次。吸——呼——”\n刺一根一根，都躺下来了。\n妈妈抱住小刺猬：一点也不扎！", art: hedgehog("p09") },
    { text: "小刺猬去找小兔子和小松鼠：\n“我们一起搭，好不好？”\n这一次的塔，比上次还要高！", art: hedgehog("p10") },
  ],
};

// ——————————————————— 雪地上的脚印 (2–4) ———————————————————
// Fox series, watercolour, made with the story workbench (workbench/snow-footprints, storyboard in
// docs/雪地上的脚印-分镜.md) and painted with Nano Banana 3. Three times "雪地上有一串脚印…… 是谁的呀？" with only a
// part of the friend showing (two ears, a feather, a tuft of fur), then the twist: the trail that goes round in
// a circle is the fox's own (it must end at the fox's feet, never near the rabbit). The words leave the small
// pine on page 8 and the big split prints on page 10 unmentioned on purpose: they are for the child to find.

const footprints = pic("snow-footprints");

const snowFootprints: LibraryBook = {
  id: "snow-footprints",
  title: "雪地上的脚印",
  summary: "下雪啦！雪地上有一串小脚印，一跳，一跳……是谁的呀？",
  stage: "babble",
  ages: [2, 4],
  accent: "#8E8FBC",
  dedication: "送给第一次\n踩进雪里的你。",
  lightCover: true,
  cover: footprints("cover"),
  pages: [
    { text: "下雪啦！\n森林白白的，软软的。", art: footprints("p01") },
    { text: "雪地上有一串小脚印，\n一跳，一跳……\n是谁的呀？", art: footprints("p02") },
    { text: "是小兔子！\n“我在找胡萝卜呀。”", art: footprints("p03") },
    { text: "雪地上又有一串脚印，\n细细的，像小树杈……\n是谁的呀？", art: footprints("p04") },
    { text: "扑棱棱！\n是小蓝鸟，\n它飞到树枝上去啦。", art: footprints("p05") },
    { text: "这一串脚印好大，好圆，\n咚，咚，咚……\n一直走到大树洞……", art: footprints("p06") },
    { text: "是小熊！\n“呼——我要睡一整个冬天啦，\n春天见。”", art: footprints("p07") },
    { text: "雪地上还有一串脚印，\n弯弯绕绕，\n绕了好大一个圈……", art: footprints("p08"), layout: "full" },
    { text: "小狐狸低头一看——\n哈哈，\n是我自己的！", art: footprints("p09") },
    { text: "小狐狸在雪地上跑呀跑，\n留下一串新脚印。\n明天，谁会来找它呢？", art: footprints("p10") },
  ],
};

export const STORY_BOOKS = [bathTime, magicFlashlight, slowCake, achoo, foggyWindow, whoIsHungry, foxWaitsForDark, rainSplash, redBerries, redScarf, cloudAtHome, dadsFootsteps, mamaHugs, bearGetsDressed, angryHedgehog, snowFootprints];
