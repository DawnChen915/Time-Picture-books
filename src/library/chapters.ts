/**
 * Chapter books: long stories where the words carry the book and the pictures only help
 * (one or two a chapter). The text lives in content/<id>/01.md, 02.md …, read on the server by
 * src/lib/chapters.ts; the pictures in public/library/<id>/. Read at /library/<id>/<chapter>.
 */
import type { ComponentType } from "react";
import type { StageId } from "@/lib/stages";
import { pic } from "./stories";

/** One chapter's stretch of the scarf the book knits as it is read (components/KnitScarf.tsx). */
export interface Band {
  /** What the fox knitted that night, in words. */
  label: string;
  /** Length along the scarf. */
  rows: number;
  color: string;
  /** Knitted too tight: this stretch is narrower. */
  tight?: boolean;
  /** Two stitches of another colour in the middle. */
  eyes?: string;
  /** One row of another colour in the middle, or as the last row. */
  thread?: string;
  lastRow?: string;
  /** Dropped stitches: a round hole. */
  hole?: boolean;
  /** Nothing was knitted: only the loose yarn runs on. */
  skipped?: boolean;
  /** The first rows of a new scarf, still on the needles. */
  fresh?: boolean;
}

export interface ChapterBook {
  id: string;
  title: string;
  summary: string;
  stage: StageId;
  ages: [number, number];
  /** How to read it, for the grown-up choosing the book. */
  howToRead: string;
  dedication: string;
  cover: ComponentType;
  chapters: number;
  /** One entry per chapter; null before the scarf is begun. */
  scarf: (Band | null)[];
  draft?: boolean;
}

// ——————————————————— 分你一个冬天 (7+) ———————————————————
// The fox forest's first long story, the winter after 好长好长的红围巾. The hedgehog, frog and snail sleep
// through winter, so the fox promises to keep it for them and knits one stretch of scarf a day. Every
// request made in chapter 1 is answered in chapter 12. Notes: 代码绘本样张/分你一个冬天/设计.md

const shareAWinter: ChapterBook = {
  id: "share-a-winter",
  title: "分你一个冬天",
  summary: "小刺猬、小青蛙和小蜗牛要睡一整个冬天，谁也没见过冬天是什么样的。小狐狸说：“我替你们看！看完了，给你们留着！”可是，冬天要怎么留呢？",
  stage: "growing",
  ages: [7, 10],
  howToRead: "认字的孩子可以自己读；再小一点的，每天晚上听大人读一章，正好读十二个晚上。",
  dedication: "送给睡着的你，\n和替你醒着的人。",
  cover: pic("share-a-winter")("cover"),
  chapters: 12,
  scarf: [
    null,
    { label: "雪白，白里头透着一点点蓝", rows: 8, color: "#E3ECF4" },
    { label: "夜蓝，里头有两点冰蓝", rows: 8, color: "#3F5684", eyes: "#B5E2F5" },
    { label: "浅灰，细细的一行，要用爪子才摸得到", rows: 1, color: "#B9BEC4" },
    { label: "冰蓝，织得特别紧", rows: 6, color: "#9CC8DF", tight: true },
    { label: "最深的蓝，织得很宽，最后一行是橘红", rows: 13, color: "#26365E", lastRow: "#E27B3C" },
    { label: "泥巴色，里头有一根红的", rows: 8, color: "#94704F", thread: "#CC3A33" },
    { label: "这一截没有织", rows: 3, color: "#C9B8A6", skipped: true },
    { label: "红果子的红", rows: 6, color: "#C93D35" },
    { label: "雪白，当中空着一个洞", rows: 9, color: "#E3ECF4", hole: true },
    { label: "驯鹿毛的颜色", rows: 8, color: "#E6D6B8" },
    { label: "新的一条，第一行，绿的", rows: 2, color: "#94B75E", fresh: true },
  ],
};

export const CHAPTER_BOOKS: ChapterBook[] = [shareAWinter];

export const PUBLISHED_CHAPTER_BOOKS = CHAPTER_BOOKS.filter((b) => !b.draft);

const NUMERALS = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"];
export const chapterName = (n: number) => `第${NUMERALS[n - 1] ?? n}章`;

export function getChapterBook(id: string) {
  return CHAPTER_BOOKS.find((b) => b.id === id);
}
