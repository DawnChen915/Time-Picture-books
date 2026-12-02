/*
 * Ready-made story books with painted illustrations (made in Gemini, stored in public/library/<id>/).
 *
 * Written to four rules for picture books:
 * 1. Page turns are cuts: the page before a reveal ends on a hook (half a sentence, a tail at the edge).
 * 2. Repeat three times, then twist.
 * 3. Text and picture complement each other: the words leave things out, the picture adds the joke.
 * 4. Written to be read aloud: short lines, sound words, dialogue, no moral at the end.
 */
import type { ComponentType } from "react";
import type { LibraryBook } from "./index";

function photo(src: string): ComponentType {
  // eslint-disable-next-line @next/next/no-img-element
  const Photo = () => <img src={src} alt="" className="h-full w-full object-cover" />;
  Photo.displayName = `Photo(${src})`;
  return Photo;
}

export const pic = (book: string) => (name: string) => photo(`/library/${book}/${name}.jpg`);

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

export const STORY_BOOKS = [bathTime, magicFlashlight, slowCake, achoo, foggyWindow, whoIsHungry];
