/*
 * Concept books for 1–2 year olds: big and small, colours, peekaboo. Pictures painted in Gemini
 * (storyboard and prompts: docs/动物书-重画分镜.md), stored in public/library/<id>/.
 * Same four rules as the story books, scaled down: a hook before each page turn, three repeats and a
 * twist, pictures that add something the words don't (a hidden ladybug), and lines made for reading aloud.
 */
import type { LibraryBook } from "./index";
import { pic } from "./stories";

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

export const TODDLER_BOOKS = [bigSmall, colors, peekaboo];
