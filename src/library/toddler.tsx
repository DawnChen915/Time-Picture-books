/*
 * Concept books for 1–2 year olds, drawn in SVG (no image generation): big and small, colours, peekaboo.
 * Same four rules as the story books, scaled down: a hook before each page turn, three repeats and a
 * twist, pictures that add something the words don't (a hidden ladybug), and lines made for reading aloud.
 */
import { Bubble, C, Cloud, Ground, INK, outline, Scene, Sparkle, Sun } from "./art";
import { Ball, Fish } from "./geometry";
import type { LibraryBook } from "./index";
import {
  Apple,
  BabyFace,
  Balloon,
  Banana,
  Bear,
  Blob,
  Box,
  CatHead,
  CatTail,
  Duck,
  Elephant,
  Frog,
  GRAY,
  Hand,
  Heart,
  Ladybug,
  Leaf,
  LilyPad,
  Melon,
  Mouse,
  Rabbit,
  RabbitEars,
  RainDrop,
  Rainbow,
  Shoe,
  Strawberry,
  thin,
  ToyCar,
  Umbrella,
} from "./toddler-art";

// ——————————————————— 大大小小 ———————————————————

const bigSmall: LibraryBook = {
  id: "big-small",
  title: "大大小小",
  summary: "大大的皮球，小小的皮球……翻一翻，比一比。每一页还藏着一只小瓢虫哦。",
  stage: "babble",
  ages: [1, 2],
  accent: GRAY,
  dedication: "送给小小的你：\n你会慢慢长大，\n抱抱永远这么大。",
  cover: () => (
    <Scene bg={C.cream} cover>
      <Ground y={590} fill="#D9EFD9" height={900} />
      <Elephant x={660} y={410} s={1.15} />
      <Mouse x={700} y={242} s={1.4} />
      <Ball x={210} y={520} r={70} />
      <Ball x={1020} y={560} r={30} />
      <Ladybug x={330} y={580} s={1.3} rot={-15} />
      <Sparkle x={250} y={170} r={30} />
      <Sparkle x={980} y={150} r={24} fill={C.pink} />
    </Scene>
  ),
  pages: [
    {
      text: "大大的皮球，\n小小的皮球。",
      art: () => (
        <Scene bg={C.mint}>
          <Ground y={530} fill="#BFE5C5" />
          <ellipse cx={470} cy={545} rx={170} ry={20} fill={INK} opacity={0.12} />
          <Ball x={470} y={340} r={195} />
          <ellipse cx={870} cy={538} rx={52} ry={9} fill={INK} opacity={0.12} />
          <Ball x={870} y={478} r={56} />
          <Ladybug x={470} y={138} s={1.4} />
        </Scene>
      ),
    },
    {
      text: "大大的苹果，\n小小的苹果。",
      art: () => (
        <Scene bg={C.blush}>
          <rect x={0} y={500} width={1200} height={130} fill="#E9C9A8" />
          <line x1={0} y1={500} x2={1200} y2={500} stroke={INK} strokeWidth={6} opacity={0.3} />
          <Apple x={470} y={330} r={160} />
          <Apple x={860} y={450} r={52} />
          <Ladybug x={882} y={392} s={0.9} rot={20} />
          <Sparkle x={210} y={150} r={26} />
        </Scene>
      ),
    },
    {
      text: "大大的鞋子，\n小小的鞋子。",
      art: () => (
        <Scene bg={C.cream}>
          <rect x={0} y={505} width={1200} height={125} fill="#F1DDC2" />
          <Shoe x={170} y={505} s={1.45} fill={C.blue} />
          <Shoe x={780} y={505} s={0.6} fill={C.pink} />
          <Ladybug x={580} y={430} s={1.1} rot={70} />
          <Sparkle x={1020} y={170} r={26} fill={C.teal} />
        </Scene>
      ),
    },
    {
      text: "大大的鱼，\n小小的鱼。",
      art: () => (
        <Scene bg="#D4EEF2">
          <ellipse cx={600} cy={650} rx={700} ry={70} fill="#F3DDB0" />
          {[120, 1080].map((sx) => (
            <path key={sx} d={`M ${sx} 630 q -28 -60 0 -120 t 0 -120`} fill="none" stroke={C.green} strokeWidth={18} strokeLinecap="round" />
          ))}
          <g transform="translate(470 300) scale(1.15)">
            <Fish fill={C.orange} />
          </g>
          <g transform="translate(900 430) scale(0.33)">
            <Fish fill={C.orange} />
          </g>
          <Bubble x={235} y={210} r={16} stroke="#fff" />
          <Bubble x={250} y={150} r={22} stroke="#fff" />
          <Bubble x={830} y={380} r={8} stroke="#fff" />
          <ellipse cx={960} cy={70} rx={70} ry={20} fill="#6DBF7E" {...outline} strokeWidth={5} />
          <Ladybug x={960} y={55} s={1} />
        </Scene>
      ),
    },
    {
      text: "大大的伞，\n小小的伞。",
      art: () => (
        <Scene bg="#E3EDF5">
          {Array.from({ length: 28 }, (_, i) => (
            <RainDrop key={i} x={60 + ((i * 173) % 1100)} y={40 + ((i * 97) % 300)} s={1.2} />
          ))}
          <rect x={0} y={540} width={1200} height={90} fill="#C9D6E2" />
          <Umbrella x={450} y={290} r={235} fill={C.red} />
          <Umbrella x={880} y={420} r={72} fill={C.yellow} />
          <Ladybug x={880} y={520} s={1.2} />
        </Scene>
      ),
    },
    {
      text: "咦？\n大大的……是谁呀？",
      art: () => (
        <Scene bg={C.sky}>
          <Ground y={540} fill="#BFE5C5" />
          <path d="M 520 -20 Q 900 140 1240 60 L 1240 -20 Z" fill={GRAY} {...outline} />
          {[620, 940].map((lx) => (
            <g key={lx}>
              <rect x={lx} y={40} width={210} height={540} rx={70} fill={GRAY} {...outline} />
              {[0, 1, 2].map((t) => (
                <ellipse key={t} cx={lx + 50 + t * 55} cy={560} rx={22} ry={14} fill="#fff" />
              ))}
            </g>
          ))}
          <Ladybug x={330} y={520} s={2} rot={-25} />
          <Sparkle x={250} y={420} r={22} />
        </Scene>
      ),
    },
    {
      text: "是大象！\n还有小小的老鼠，吱吱！",
      art: () => (
        <Scene bg={C.sky}>
          <Cloud x={1000} y={110} s={0.8} />
          <Ground y={540} fill="#BFE5C5" />
          <Elephant x={660} y={360} s={1.05} />
          <Mouse x={300} y={525} s={1.2} />
          <Ladybug x={720} y={196} s={1} />
        </Scene>
      ),
    },
    {
      text: "大大的抱抱，\n给小小的你。",
      art: () => (
        <Scene bg="#FCEFE6">
          <Heart x={250} y={150} s={70} />
          <Heart x={950} y={120} s={50} fill={C.red} />
          <Heart x={1020} y={300} s={36} />
          <Heart x={170} y={360} s={30} fill={C.red} />
          <Bear x={600} y={210} s={1.05} mood="sleep" />
          <Bear x={600} y={400} s={0.55} fill="#C9935F" />
          <ellipse cx={530} cy={470} rx={40} ry={95} transform="rotate(-62 530 470)" fill="#B07A4F" {...outline} />
          <ellipse cx={670} cy={470} rx={40} ry={95} transform="rotate(62 670 470)" fill="#B07A4F" {...outline} />
          <circle cx={585} cy={500} r={26} fill="#E7C9A6" {...outline} strokeWidth={6} />
          <circle cx={615} cy={500} r={26} fill="#E7C9A6" {...outline} strokeWidth={6} />
          <Ladybug x={1050} y={560} s={1.3} rot={-10} />
          <Ladybug x={1100} y={574} s={0.7} rot={-10} />
        </Scene>
      ),
    },
  ],
};

// ——————————————————— 五颜六色 ———————————————————

const colors: LibraryBook = {
  id: "colors",
  title: "五颜六色",
  summary: "红红的苹果、黄黄的香蕉、绿绿的青蛙、蓝蓝的大海……雨停了，天上出现了什么？",
  stage: "babble",
  ages: [1, 2],
  accent: C.purple,
  dedication: "送给正在认识颜色的你：\n世界是彩色的，\n你也是。",
  cover: () => (
    <Scene bg={C.sky} cover>
      <Sun cx={1040} cy={130} r={60} rays={10} />
      <Ground y={560} fill="#BFE5C5" height={900} />
      <Rainbow cx={600} cy={560} r={400} w={44} />
      <Cloud x={215} y={540} s={1.3} />
      <Cloud x={985} y={540} s={1.3} />
      <Apple x={430} y={500} r={46} />
      <Duck x={590} y={505} s={0.6} />
      <Frog x={770} y={500} s={0.55} />
    </Scene>
  ),
  pages: [
    {
      text: "红红的苹果，红红的草莓，\n红红的小汽车，嘀嘀！",
      art: () => (
        <Scene bg="#FFF0EC">
          <rect x={0} y={520} width={1200} height={110} fill="#F9D9CF" />
          <Apple x={250} y={370} r={120} />
          <Strawberry x={600} y={390} s={1.55} />
          <ToyCar x={950} y={535} s={1.3} fill={C.red} />
        </Scene>
      ),
    },
    {
      text: "黄黄的香蕉，黄黄的小鸭，\n黄黄的太阳，暖洋洋！",
      art: () => (
        <Scene bg="#FFF9E3">
          <rect x={0} y={520} width={1200} height={110} fill="#F6E7B5" />
          <Sun cx={1000} cy={150} r={80} face />
          <Banana x={260} y={420} s={1.4} rot={-12} />
          <Duck x={640} y={440} s={1.3} />
        </Scene>
      ),
    },
    {
      text: "绿绿的树叶，绿绿的西瓜，\n绿绿的小青蛙，呱呱呱！",
      art: () => (
        <Scene bg="#EEF8EC">
          <Ground y={535} fill="#CBEBC9" />
          <Leaf x={270} y={300} s={1.3} rot={-25} />
          <Melon x={620} y={420} rx={150} ry={115} />
          <Frog x={960} y={440} s={1.2} />
        </Scene>
      ),
    },
    {
      text: "蓝蓝的天空，蓝蓝的大海，\n蓝蓝的小鱼，游呀游！",
      art: () => (
        <Scene bg="#BFE3F7">
          <Cloud x={230} y={110} s={0.9} />
          <Cloud x={900} y={80} s={0.7} />
          <path d="M 0 330 Q 75 300 150 330 T 300 330 T 450 330 T 600 330 T 750 330 T 900 330 T 1050 330 T 1200 330 L 1200 630 L 0 630 Z" fill={C.blue} />
          <path d="M 0 420 Q 75 395 150 420 T 300 420 T 450 420 T 600 420 T 750 420 T 900 420 T 1050 420 T 1200 420 L 1200 630 L 0 630 Z" fill="#5A8FD6" />
          <g transform="translate(640 250) rotate(-20) scale(0.75)">
            <Fish fill="#3F6FB5" />
          </g>
          {[[520, 300], [770, 320], [560, 250], [740, 270]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={9} fill="#fff" />
          ))}
          <g transform="translate(260 500) scale(-0.35 0.35)">
            <Fish fill="#86B4EC" />
          </g>
        </Scene>
      ),
    },
    {
      text: "下雨啦，滴答，滴答……\n雨停了，天上有什么？",
      art: () => (
        <Scene bg="#E3E8EE">
          <Cloud x={380} y={140} s={1.7} fill="#B8C2CE" />
          <Cloud x={840} y={120} s={1.4} fill="#C7CFD9" />
          {Array.from({ length: 24 }, (_, i) => (
            <RainDrop key={i} x={200 + ((i * 131) % 820)} y={250 + ((i * 71) % 200)} s={1.3} />
          ))}
          <rect x={0} y={540} width={1200} height={90} fill="#C9D6E2" />
          <ellipse cx={600} cy={545} rx={240} ry={40} fill="#9CC3E6" />
          <Duck x={600} y={505} s={0.9} wingUp />
        </Scene>
      ),
    },
    {
      text: "是彩虹！\n红、橙、黄、绿、蓝、紫。",
      art: () => (
        <Scene bg={C.sky}>
          <Sun cx={1080} cy={100} r={50} rays={10} />
          <Rainbow cx={600} cy={560} r={440} w={52} />
          <Ground y={540} fill="#BFE5C5" />
          <Cloud x={170} y={530} s={1.4} />
          <Cloud x={1030} y={530} s={1.4} />
          <Sparkle x={600} y={250} r={26} />
        </Scene>
      ),
    },
    {
      text: "你喜欢\n什么颜色呀？",
      art: () => (
        <Scene bg={C.cream}>
          {[
            [300, 220, 62, C.red], [450, 150, 64, C.orange], [600, 220, 66, C.yellow],
            [750, 140, 62, C.green], [900, 225, 60, C.blue], [600, 380, 52, C.purple],
          ].map(([x, y, r, f], i) => (
            <Balloon key={i} x={x as number} y={y as number} r={r as number} fill={f as string} tx={600} ty={640} />
          ))}
          <Sparkle x={160} y={120} r={24} />
          <Sparkle x={1060} y={380} r={22} fill={C.pink} />
        </Scene>
      ),
    },
  ],
};

// ——————————————————— 躲猫猫 ———————————————————

const BUSH: [number, number, number][] = [
  [450, 450, 95], [560, 395, 115], [680, 405, 110], [790, 450, 90], [620, 470, 105],
];

function Pond({ children }: { children?: React.ReactNode }) {
  return (
    <>
      <rect x={0} y={300} width={1200} height={330} fill="#8FC9E8" />
      {[[200, 380], [520, 560], [950, 520], [340, 600]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={60} ry={10} fill="none" stroke="#fff" strokeWidth={5} opacity={0.6} />
      ))}
      {children}
    </>
  );
}

const peekaboo: LibraryBook = {
  id: "peekaboo",
  title: "躲猫猫",
  summary: "草丛后面、盒子里面、荷叶下面……谁藏起来了？翻一页就知道！",
  stage: "babble",
  ages: [1, 2],
  accent: C.green,
  dedication: "送给最会躲猫猫的你。",
  cover: () => (
    <Scene bg={C.mint} cover>
      <Ground y={560} fill="#BFE5C5" height={900} />
      <RabbitEars x={600} y={405} s={1.1} />
      <CatTail d="M 820 420 Q 900 330 860 250 Q 840 215 870 200" />
      <Blob circles={BUSH.map(([x, y, r]) => [x, y + 20, r * 1.1])} fill="#5FB27A" />
      <circle cx={570} cy={440} r={16} fill="#fff" {...outline} strokeWidth={4} />
      <circle cx={630} cy={440} r={16} fill="#fff" {...outline} strokeWidth={4} />
      <circle cx={574} cy={444} r={7} fill={INK} />
      <circle cx={634} cy={444} r={7} fill={INK} />
      <Sparkle x={220} y={200} r={30} />
      <Sparkle x={1000} y={160} r={24} fill={C.pink} />
    </Scene>
  ),
  pages: [
    {
      text: "躲猫猫，躲猫猫，\n谁藏在草丛后面？",
      art: () => (
        <Scene bg={C.mint}>
          <Ground y={540} fill="#BFE5C5" />
          <RabbitEars x={610} y={395} />
          <path d="M 540 170 q -16 -12 -8 -30 M 690 170 q 16 -12 8 -30" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
          <circle cx={892} cy={480} r={28} fill="#fff" {...thin} />
          <Blob circles={BUSH} fill="#5FB27A" />
          {[[480, 420], [610, 360], [730, 430]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={10} fill={[C.pink, C.yellow, "#fff"][i]} />
          ))}
        </Scene>
      ),
    },
    {
      text: "是小兔子！\n蹦，蹦，蹦！",
      art: () => (
        <Scene bg={C.mint}>
          <Ground y={540} fill="#BFE5C5" />
          <Blob circles={BUSH.map(([x, y, r]) => [x - 180, y, r])} fill="#5FB27A" />
          <ellipse cx={850} cy={548} rx={70} ry={12} fill={INK} opacity={0.12} />
          <Rabbit x={850} y={390} s={1.15} wave />
          <Sparkle x={1040} y={160} r={26} />
        </Scene>
      ),
    },
    {
      text: "躲猫猫，躲猫猫，\n谁藏在盒子里面？",
      art: () => (
        <Scene bg={C.blush}>
          <rect x={0} y={540} width={1200} height={90} fill="#F1D3D8" />
          <Box x={420} y={310} w={360} h={230}>
            <CatTail d="M 610 290 Q 640 200 600 140 Q 580 110 610 95" />
          </Box>
          <Sparkle x={250} y={180} r={26} fill={C.orange} />
        </Scene>
      ),
    },
    {
      text: "是小猫咪！\n喵——",
      art: () => (
        <Scene bg={C.blush}>
          <rect x={0} y={540} width={1200} height={90} fill="#F1D3D8" />
          <Box
            x={420}
            y={310}
            w={360}
            h={230}
            front={
              <>
                <ellipse cx={555} cy={318} rx={30} ry={18} fill="#F5A65B" {...thin} />
                <ellipse cx={665} cy={318} rx={30} ry={18} fill="#F5A65B" {...thin} />
              </>
            }
          >
            <CatHead x={610} y={240} s={1.25} />
          </Box>
          <Sparkle x={250} y={180} r={26} fill={C.orange} />
          <Sparkle x={990} y={150} r={22} />
        </Scene>
      ),
    },
    {
      text: "躲猫猫，躲猫猫，\n谁藏在荷叶下面？",
      art: () => (
        <Scene bg="#DFF2F7">
          <Pond>
            <LilyPad x={360} y={430} r={120} rot={30} />
            <g>
              <circle cx={640} cy={465} r={36} fill={C.yellow} {...thin} />
              <path d="M 606 462 Q 572 466 577 478 Q 592 488 610 478 Z" fill={C.orange} {...thin} />
              <circle cx={626} cy={455} r={6} fill={INK} />
            </g>
            <LilyPad x={770} y={440} r={118} rot={200} />
            <LilyPad x={1040} y={380} r={70} rot={120} />
          </Pond>
        </Scene>
      ),
    },
    {
      text: "是小鸭子！\n嘎，嘎，嘎！",
      art: () => (
        <Scene bg="#DFF2F7">
          <Pond>
            <LilyPad x={300} y={430} r={110} rot={30} />
            <LilyPad x={950} y={460} r={118} rot={200} />
            <Duck x={630} y={420} s={1.3} wingUp />
            <path d="M 500 470 Q 630 500 760 470" stroke="#fff" strokeWidth={6} fill="none" opacity={0.7} strokeLinecap="round" />
          </Pond>
        </Scene>
      ),
    },
    {
      text: "躲猫猫，躲猫猫，\n谁藏在小手后面？",
      art: () => (
        <Scene bg={C.lav}>
          <BabyFace x={600} y={330} r={170} />
          <Hand x={533} y={300} s={1.1} rot={-8} />
          <Hand x={667} y={300} s={1.1} flip rot={8} />
        </Scene>
      ),
    },
    {
      text: "在这里！\n是你呀！",
      art: () => (
        <Scene bg={C.lav}>
          <BabyFace x={600} y={330} r={170} mood="wow" />
          <Hand x={330} y={300} s={1.05} rot={-22} />
          <Hand x={870} y={300} s={1.05} flip rot={22} />
          <Sparkle x={200} y={130} r={30} />
          <Sparkle x={1000} y={130} r={26} fill={C.pink} />
          <Sparkle x={1050} y={480} r={22} fill={C.teal} />
          <Sparkle x={150} y={470} r={20} fill={C.orange} />
        </Scene>
      ),
    },
  ],
};

export const TODDLER_BOOKS = [bigSmall, colors, peekaboo];
