/* Drawings for the 1–2 year old books: everyday things and animals in the same flat, outlined style as art.tsx. */
import { useId } from "react";
import { C, Face, INK, outline, r1, starPath } from "./art";

export const SKIN = "#FFD9C2";
export const GRAY = "#AEB8C6";
/** Thinner outline for small things. Keeps its width when the drawing is scaled. */
export const thin = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round", strokeLinecap: "round", vectorEffect: "non-scaling-stroke" } as const;
const line = { ...outline, vectorEffect: "non-scaling-stroke" } as const;

/** Several circles drawn as one soft shape with a single outer outline (bushes, clouds). */
export function Blob({ circles, fill, sw = 8 }: { circles: [number, number, number][]; fill: string; sw?: number }) {
  return (
    <g>
      <g fill={INK}>{circles.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r + sw / 2} />)}</g>
      <g fill={fill}>{circles.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r - sw / 2} />)}</g>
    </g>
  );
}

export function Heart({ x, y, s, fill = C.pink }: { x: number; y: number; s: number; fill?: string }) {
  return (
    <path
      d={`M ${x} ${y + s * 0.35} C ${x - s * 0.55} ${y - s * 0.05}, ${x - s * 0.45} ${y - s * 0.55}, ${x} ${y - s * 0.22} C ${x + s * 0.45} ${y - s * 0.55}, ${x + s * 0.55} ${y - s * 0.05}, ${x} ${y + s * 0.35} Z`}
      fill={fill}
    />
  );
}

/** The little ladybug hidden on every page of 大大小小. */
export function Ladybug({ x, y, s = 1, rot = 0 }: { x: number; y: number; s?: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <circle cx={0} cy={-16} r={9} fill={INK} />
      <ellipse cx={0} cy={0} rx={16} ry={17} fill={C.red} stroke={INK} strokeWidth={3} />
      <line x1={0} y1={-17} x2={0} y2={17} stroke={INK} strokeWidth={2.5} />
      <circle cx={-7} cy={-4} r={3.2} fill={INK} />
      <circle cx={7} cy={-4} r={3.2} fill={INK} />
      <circle cx={-6} cy={8} r={2.6} fill={INK} />
      <circle cx={6} cy={8} r={2.6} fill={INK} />
    </g>
  );
}

export function Apple({ x, y, r, fill = C.red }: { x: number; y: number; r: number; fill?: string }) {
  const sw = Math.max(4, Math.min(8, r * 0.06));
  const d = `M ${x} ${y - r * 0.7} C ${x - r * 0.4} ${y - r * 1.05}, ${x - r * 1.1} ${y - r * 0.85}, ${x - r * 1.05} ${y - r * 0.1} C ${x - r} ${y + r * 0.7}, ${x - r * 0.45} ${y + r * 1.05}, ${x} ${y + r * 0.9} C ${x + r * 0.45} ${y + r * 1.05}, ${x + r} ${y + r * 0.7}, ${x + r * 1.05} ${y - r * 0.1} C ${x + r * 1.1} ${y - r * 0.85}, ${x + r * 0.4} ${y - r * 1.05}, ${x} ${y - r * 0.7} Z`;
  return (
    <g>
      <path d={`M ${x} ${y - r * 0.68} Q ${x + r * 0.02} ${y - r * 1.0} ${x + r * 0.12} ${y - r * 1.18}`} stroke={C.brown} strokeWidth={r * 0.09} strokeLinecap="round" fill="none" />
      <path d={d} fill={fill} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <ellipse cx={x + r * 0.38} cy={y - r * 1.02} rx={r * 0.3} ry={r * 0.13} transform={`rotate(-28 ${x + r * 0.38} ${y - r * 1.02})`} fill={C.green} stroke={INK} strokeWidth={sw * 0.7} />
      <ellipse cx={x - r * 0.5} cy={y - r * 0.25} rx={r * 0.12} ry={r * 0.24} fill="#fff" opacity={0.55} />
    </g>
  );
}

/** Sneaker seen from the side, toe to the right. (x, y) is the left end of the sole. */
export function Shoe({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 12 -30 C 2 -90 22 -135 70 -138 L 125 -140 C 140 -110 165 -94 205 -86 C 272 -76 300 -58 298 -28 L 12 -28 Z" fill={fill} {...line} />
      <path d="M 205 -86 C 255 -80 294 -62 298 -30 L 236 -30 C 232 -55 222 -72 205 -86 Z" fill="#fff" {...line} />
      <path d="M 40 -72 Q 120 -42 210 -62" stroke="#fff" strokeWidth={14 * Math.min(1, s * 1.2)} fill="none" strokeLinecap="round" />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={135 + i * 20} y1={-128 + i * 13} x2={152 + i * 20} y2={-108 + i * 13} stroke="#fff" strokeWidth={9 * Math.min(1, s * 1.2)} strokeLinecap="round" />
      ))}
      <rect x={0} y={-32} width={310} height={34} rx={15} fill="#fff" {...line} />
    </g>
  );
}

export function Umbrella({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) {
  const sw = Math.max(5, Math.min(8, r * 0.04));
  let d = `M ${x - r} ${y} A ${r} ${r} 0 0 1 ${x + r} ${y}`;
  for (let k = 3; k >= 0; k--) d += ` A ${r / 4} ${r / 6} 0 0 0 ${x - r + (k * r) / 2} ${y}`;
  return (
    <g>
      <path
        d={`M ${x} ${y} L ${x} ${y + r * 0.85} q 0 ${r * 0.22} ${-r * 0.18} ${r * 0.22} q ${-r * 0.16} 0 ${-r * 0.16} ${-r * 0.14}`}
        fill="none"
        stroke={INK}
        strokeWidth={Math.max(5, r * 0.06)}
        strokeLinecap="round"
      />
      <path d={d} fill={fill} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      {[-0.5, 0, 0.5].map((k) => (
        <path key={k} d={`M ${x} ${y - r} Q ${x + k * r * 0.75} ${y - r * 0.55} ${x + k * r} ${y}`} stroke={INK} strokeWidth={sw * 0.6} fill="none" opacity={0.35} />
      ))}
      <circle cx={x} cy={y - r - sw} r={sw * 1.5} fill={INK} />
    </g>
  );
}

export function RainDrop({ x, y, s = 1, fill = C.teal }: { x: number; y: number; s?: number; fill?: string }) {
  return <path d={`M ${x} ${y - 14 * s} Q ${x + 9 * s} ${y + 2 * s} ${x} ${y + 8 * s} Q ${x - 9 * s} ${y + 2 * s} ${x} ${y - 14 * s} Z`} fill={fill} />;
}

/** Elephant facing left; (x, y) is the middle of its body. */
export function Elephant({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 185 -10 Q 222 20 210 62" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <ellipse cx={210} cy={70} rx={9} ry={14} fill={INK} />
      {[-120, -55, 50, 110].map((lx) => (
        <g key={lx}>
          <rect x={lx - 27} y={40} width={54} height={118} rx={24} fill={GRAY} {...line} />
          <ellipse cx={lx - 11} cy={150} rx={7} ry={5} fill="#fff" />
          <ellipse cx={lx + 11} cy={150} rx={7} ry={5} fill="#fff" />
        </g>
      ))}
      <ellipse cx={25} cy={0} rx={180} ry={122} fill={GRAY} {...line} />
      <path d="M -235 -40 Q -300 40 -262 118" stroke={INK} strokeWidth={60} fill="none" strokeLinecap="round" />
      <path d="M -235 -40 Q -300 40 -262 118" stroke={GRAY} strokeWidth={46} fill="none" strokeLinecap="round" />
      <circle cx={-170} cy={-70} r={105} fill={GRAY} {...line} />
      <ellipse cx={-98} cy={-62} rx={72} ry={88} fill="#C7CFDA" {...line} />
      <ellipse cx={-96} cy={-60} rx={44} ry={58} fill={C.pink} opacity={0.55} />
      <circle cx={-205} cy={-92} r={10} fill={INK} />
      <circle cx={-202} cy={-96} r={3.5} fill="#fff" />
      <ellipse cx={-172} cy={-48} rx={17} ry={10} fill={C.pink} opacity={0.85} />
      <path d="M -226 -18 q 14 16 30 4" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </g>
  );
}

/** Small mouse sitting, facing left. */
export function Mouse({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const fur = "#CFC6BE";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 26 10 Q 62 22 58 -16" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <ellipse cx={6} cy={0} rx={30} ry={23} fill={fur} {...thin} />
      <circle cx={-12} cy={-33} r={12} fill={fur} {...thin} />
      <circle cx={10} cy={-35} r={12} fill={fur} {...thin} />
      <circle cx={-12} cy={-33} r={6} fill={C.pink} />
      <circle cx={10} cy={-35} r={6} fill={C.pink} />
      <circle cx={-20} cy={-13} r={19} fill={fur} {...thin} />
      <circle cx={-27} cy={-17} r={3.5} fill={INK} />
      <circle cx={-39} cy={-9} r={4} fill={C.pink} />
    </g>
  );
}

export function Bear({ x, y, s = 1, fill = "#B07A4F", mood = "smile" }: { x: number; y: number; s?: number; fill?: string; mood?: "smile" | "sleep" }) {
  const light = "#E7C9A6";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={150} rx={120} ry={110} fill={fill} {...line} />
      <ellipse cx={0} cy={165} rx={70} ry={68} fill={light} />
      <circle cx={-78} cy={-78} r={34} fill={fill} {...line} />
      <circle cx={78} cy={-78} r={34} fill={fill} {...line} />
      <circle cx={-78} cy={-78} r={17} fill={light} />
      <circle cx={78} cy={-78} r={17} fill={light} />
      <circle cx={0} cy={0} r={105} fill={fill} {...line} />
      <ellipse cx={0} cy={38} rx={44} ry={32} fill={light} />
      <ellipse cx={0} cy={22} rx={13} ry={9} fill={INK} />
      {mood === "sleep" ? (
        <>
          <path d="M -50 -12 q 14 12 28 0" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d="M 22 -12 q 14 12 28 0" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </>
      ) : (
        <>
          <circle cx={-36} cy={-14} r={10} fill={INK} />
          <circle cx={36} cy={-14} r={10} fill={INK} />
          <circle cx={-33} cy={-17} r={3.5} fill="#fff" />
          <circle cx={39} cy={-17} r={3.5} fill="#fff" />
        </>
      )}
      <path d="M -14 40 Q 0 54 14 40" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <ellipse cx={-62} cy={22} rx={15} ry={9} fill={C.pink} opacity={0.85} />
      <ellipse cx={62} cy={22} rx={15} ry={9} fill={C.pink} opacity={0.85} />
    </g>
  );
}

/** Standing rabbit, front view; (x, y) is the middle of its body. */
export function Rabbit({ x, y, s = 1, wave }: { x: number; y: number; s?: number; wave?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <RabbitEars x={0} y={0} />
      <ellipse cx={-30} cy={100} rx={28} ry={14} fill="#fff" {...thin} />
      <ellipse cx={30} cy={100} rx={28} ry={14} fill="#fff" {...thin} />
      <ellipse cx={0} cy={30} rx={62} ry={72} fill="#fff" {...thin} />
      <ellipse cx={0} cy={42} rx={34} ry={40} fill="#FCEFF2" />
      <ellipse cx={-60} cy={22} rx={14} ry={30} transform="rotate(20 -60 22)" fill="#fff" {...thin} />
      {wave ? (
        <ellipse cx={68} cy={-34} rx={14} ry={32} transform="rotate(-35 68 -34)" fill="#fff" {...thin} />
      ) : (
        <ellipse cx={60} cy={22} rx={14} ry={30} transform="rotate(-20 60 22)" fill="#fff" {...thin} />
      )}
      <circle cx={0} cy={-80} r={58} fill="#fff" {...thin} />
      <Face x={0} y={-74} s={0.72} />
      <ellipse cx={0} cy={-70} rx={7} ry={5} fill={C.pink} />
    </g>
  );
}

/** Just the long ears, in the rabbit's own coordinates (used alone when it hides). */
export function RabbitEars({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={-28} cy={-175} rx={21} ry={64} transform="rotate(-8 -28 -175)" fill="#fff" {...thin} />
      <ellipse cx={-28} cy={-170} rx={9} ry={44} transform="rotate(-8 -28 -170)" fill={C.pink} />
      <ellipse cx={28} cy={-175} rx={21} ry={64} transform="rotate(8 28 -175)" fill="#fff" {...thin} />
      <ellipse cx={28} cy={-170} rx={9} ry={44} transform="rotate(8 28 -170)" fill={C.pink} />
    </g>
  );
}

/** Ginger cat's head, front view. */
export function CatHead({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const fur = "#F5A65B";
  const stripe = "#D9822B";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <polygon points="-62,-20 -66,-98 -10,-58" fill={fur} {...thin} />
      <polygon points="62,-20 66,-98 10,-58" fill={fur} {...thin} />
      <polygon points="-55,-35 -58,-80 -26,-56" fill={C.pink} />
      <polygon points="55,-35 58,-80 26,-56" fill={C.pink} />
      <ellipse cx={0} cy={0} rx={78} ry={66} fill={fur} {...thin} />
      {[-18, 0, 18].map((dx) => (
        <line key={dx} x1={dx} y1={-60} x2={dx * 0.8} y2={-38} stroke={stripe} strokeWidth={7} strokeLinecap="round" />
      ))}
      <Face x={0} y={2} s={0.78} />
      <polygon points="-7,6 7,6 0,13" fill={C.pink} />
      {[-1, 1].map((k) => (
        <g key={k} stroke={INK} strokeWidth={3} strokeLinecap="round">
          <line x1={k * 44} y1={14} x2={k * 92} y2={4} />
          <line x1={k * 44} y1={22} x2={k * 92} y2={28} />
        </g>
      ))}
    </g>
  );
}

/** Ginger cat's striped tail curling up. */
export function CatTail({ d, w = 30 }: { d: string; w?: number }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth={w + 12} />
      <path d={d} stroke="#F5A65B" strokeWidth={w} />
      <path d={d} stroke="#D9822B" strokeWidth={w} strokeDasharray="14 26" />
    </g>
  );
}

/** Open cardboard box. (x, y) is the top-left corner of the front face. Children go inside it. */
export function Box({ x, y, w, h, children, front }: { x: number; y: number; w: number; h: number; children?: React.ReactNode; front?: React.ReactNode }) {
  const kraft = "#D9A066";
  return (
    <g>
      <polygon points={`${x + 34},${y - 48} ${x + w + 34},${y - 48} ${x + w + 14},${y - 120} ${x + 22},${y - 120}`} fill="#E6B57D" {...thin} />
      <polygon points={`${x},${y} ${x + 34},${y - 48} ${x + w + 34},${y - 48} ${x + w},${y}`} fill="#7A4E26" {...thin} />
      {children}
      <polygon points={`${x + w},${y} ${x + w + 34},${y - 48} ${x + w + 34},${y + h - 48} ${x + w},${y + h}`} fill="#C08548" {...thin} />
      <polygon points={`${x},${y} ${x + 34},${y - 48} ${x - 40},${y - 70} ${x - 66},${y - 14}`} fill="#E6B57D" {...thin} />
      <polygon points={`${x + w},${y} ${x + w + 34},${y - 48} ${x + w + 104},${y - 34} ${x + w + 70},${y + 16}`} fill="#E6B57D" {...thin} />
      <rect x={x} y={y} width={w} height={h} fill={kraft} {...thin} />
      <rect x={x + w / 2 - 22} y={y} width={44} height={h * 0.45} fill="#EAD2A8" opacity={0.8} />
      {front}
    </g>
  );
}

/** Duck seen from the side, facing left; (x, y) is the middle of its body. */
export function Duck({ x, y, s = 1, fill = C.yellow, wingUp }: { x: number; y: number; s?: number; fill?: string; wingUp?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <polygon points="62,-22 100,-50 84,2" fill={fill} {...thin} />
      <ellipse cx={10} cy={0} rx={78} ry={50} fill={fill} {...thin} />
      <circle cx={-46} cy={-58} r={40} fill={fill} {...thin} />
      <path d="M -82 -56 Q -118 -52 -113 -40 Q -98 -30 -80 -40 Z" fill={C.orange} {...thin} />
      <circle cx={-58} cy={-66} r={7} fill={INK} />
      <circle cx={-56} cy={-69} r={2.5} fill="#fff" />
      <ellipse cx={-38} cy={-44} rx={11} ry={7} fill={C.pink} opacity={0.85} />
      {wingUp ? (
        <ellipse cx={28} cy={-48} rx={22} ry={42} transform="rotate(35 28 -48)" fill="#F5C33B" {...thin} />
      ) : (
        <ellipse cx={22} cy={-4} rx={40} ry={23} transform="rotate(-12 22 -4)" fill="#F5C33B" {...thin} />
      )}
    </g>
  );
}

export function Frog({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={-72} cy={42} rx={42} ry={26} fill={C.green} {...thin} />
      <ellipse cx={72} cy={42} rx={42} ry={26} fill={C.green} {...thin} />
      <ellipse cx={0} cy={10} rx={82} ry={64} fill={C.green} {...thin} />
      <ellipse cx={0} cy={32} rx={50} ry={36} fill="#D3EDCB" />
      {[-1, 1].map((k) => (
        <g key={k}>
          <circle cx={k * 40} cy={-46} r={29} fill={C.green} {...thin} />
          <circle cx={k * 40} cy={-46} r={18} fill="#fff" />
          <circle cx={k * 38} cy={-44} r={9} fill={INK} />
        </g>
      ))}
      <path d="M -42 -4 Q 0 24 42 -4" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <ellipse cx={-58} cy={-2} rx={13} ry={8} fill={C.pink} opacity={0.85} />
      <ellipse cx={58} cy={-2} rx={13} ry={8} fill={C.pink} opacity={0.85} />
      <ellipse cx={-36} cy={70} rx={22} ry={11} fill={C.green} {...thin} />
      <ellipse cx={36} cy={70} rx={22} ry={11} fill={C.green} {...thin} />
    </g>
  );
}

export function Strawberry({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const seeds: [number, number][] = [
    [-30, -30], [0, -36], [30, -30], [-42, 2], [-14, -6], [14, -6], [42, 2], [-26, 30], [0, 26], [26, 30], [-10, 56], [12, 56],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 0 -62 C 56 -72 82 -32 62 14 C 46 54 16 84 0 90 C -16 84 -46 54 -62 14 C -82 -32 -56 -72 0 -62 Z" fill={C.red} {...thin} />
      {seeds.map(([sx, sy], i) => (
        <ellipse key={i} cx={sx} cy={sy} rx={3.5} ry={5.5} fill="#FFE08A" />
      ))}
      <path d={starPath(0, -64, 40, 16, 6)} fill={C.green} {...thin} />
      <line x1={0} y1={-70} x2={5} y2={-96} stroke="#4E9F63" strokeWidth={7} strokeLinecap="round" />
    </g>
  );
}

export function Banana({ x, y, s = 1, rot = 0 }: { x: number; y: number; s?: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M -112 -22 C -62 62 62 72 122 -32 C 72 22 -52 22 -112 -22 Z" fill={C.yellow} {...thin} />
      <path d="M -88 -4 C -38 38 48 44 100 -12" stroke="#E3B23C" strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={-113} cy={-23} rx={8} ry={6} fill={C.brown} />
      <ellipse cx={123} cy={-33} rx={8} ry={6} fill={C.brown} />
    </g>
  );
}

/** Small toy car; (x, y) is the ground point under its middle. */
export function ToyCar({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-62} y={-122} width={124} height={60} rx={20} fill={fill} {...thin} />
      <rect x={-50} y={-112} width={44} height={36} rx={8} fill={C.sky} {...thin} />
      <rect x={6} y={-112} width={44} height={36} rx={8} fill={C.sky} {...thin} />
      <rect x={-112} y={-78} width={224} height={58} rx={22} fill={fill} {...thin} />
      <circle cx={100} cy={-58} r={8} fill={C.yellow} />
      {[-60, 60].map((wx) => (
        <g key={wx}>
          <circle cx={wx} cy={-18} r={26} fill={INK} />
          <circle cx={wx} cy={-18} r={10} fill="#E8E4EE" />
        </g>
      ))}
    </g>
  );
}

export function Leaf({ x, y, s = 1, rot = 0, fill = C.green }: { x: number; y: number; s?: number; rot?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <line x1={-90} y1={0} x2={-128} y2={12} stroke="#4E9F63" strokeWidth={8} strokeLinecap="round" />
      <path d="M -90 0 Q 0 -78 92 0 Q 0 78 -90 0 Z" fill={fill} {...thin} />
      <line x1={-86} y1={0} x2={80} y2={0} stroke="#4E9F63" strokeWidth={5} strokeLinecap="round" />
      {[-45, 0, 45].map((vx) => (
        <g key={vx} stroke="#4E9F63" strokeWidth={4} strokeLinecap="round">
          <line x1={vx} y1={0} x2={vx + 26} y2={-30} />
          <line x1={vx} y1={0} x2={vx + 26} y2={30} />
        </g>
      ))}
    </g>
  );
}

/** Whole striped watermelon. */
export function Melon({ x, y, rx, ry }: { x: number; y: number; rx: number; ry: number }) {
  const id = useId();
  return (
    <g>
      <clipPath id={id}>
        <ellipse cx={x} cy={y} rx={rx} ry={ry} />
      </clipPath>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={C.green} />
      <g clipPath={`url(#${id})`} stroke="#3E8E55" strokeWidth={rx * 0.13} fill="none" strokeLinecap="round">
        {[-3, -2, -1, 0, 1, 2, 3].map((i) => {
          const sx = x + (i * rx) / 3.3;
          return <path key={i} d={`M ${sx} ${y - ry} Q ${sx + 18} ${y - ry / 2} ${sx} ${y} Q ${sx - 18} ${y + ry / 2} ${sx} ${y + ry}`} />;
        })}
      </g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" {...outline} />
      <ellipse cx={x - rx * 0.45} cy={y - ry * 0.45} rx={rx * 0.14} ry={ry * 0.1} fill="#fff" opacity={0.45} transform={`rotate(-30 ${x - rx * 0.45} ${y - ry * 0.45})`} />
      <path d={`M ${x} ${y - ry} q 6 -22 24 -20`} stroke="#4E9F63" strokeWidth={7} fill="none" strokeLinecap="round" />
    </g>
  );
}

export function Rainbow({ cx, cy, r, w }: { cx: number; cy: number; r: number; w: number }) {
  const colors = [C.red, C.orange, C.yellow, C.green, C.blue, C.purple];
  return (
    <g fill="none" strokeWidth={w}>
      {colors.map((c, i) => {
        const rr = r - i * w;
        return <path key={c} d={`M ${cx - rr} ${cy} A ${rr} ${rr} 0 0 1 ${cx + rr} ${cy}`} stroke={c} />;
      })}
    </g>
  );
}

export function Balloon({ x, y, r, fill, tx, ty }: { x: number; y: number; r: number; fill: string; tx: number; ty: number }) {
  const by = y + r * 1.15;
  return (
    <g>
      <path d={`M ${x} ${by + 8} Q ${r1((x + tx) / 2 + 30)} ${r1((by + ty) / 2)} ${tx} ${ty}`} stroke={INK} strokeWidth={3} fill="none" />
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.15} fill={fill} {...thin} />
      <polygon points={`${x - 9},${by + 10} ${x + 9},${by + 10} ${x},${by - 2}`} fill={fill} {...thin} />
      <ellipse cx={x - r * 0.4} cy={y - r * 0.45} rx={r * 0.15} ry={r * 0.26} fill="#fff" opacity={0.6} />
    </g>
  );
}

/** Lily pad: a circle with a notch. */
export function LilyPad({ x, y, r, rot = 0 }: { x: number; y: number; r: number; rot?: number }) {
  const a = 0.38;
  const p1 = [x + r * Math.cos(-a + (rot * Math.PI) / 180), y + r * Math.sin(-a + (rot * Math.PI) / 180)].map(r1);
  const p2 = [x + r * Math.cos(a + (rot * Math.PI) / 180), y + r * Math.sin(a + (rot * Math.PI) / 180)].map(r1);
  return (
    <g>
      <path d={`M ${x} ${y} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 1 0 ${p2[0]} ${p2[1]} Z`} fill="#6DBF7E" {...outline} strokeWidth={6} />
      {[150, 210, 270, 90].map((deg) => {
        const t = ((deg + rot) * Math.PI) / 180;
        return <line key={deg} x1={x} y1={y} x2={r1(x + r * 0.75 * Math.cos(t))} y2={r1(y + r * 0.75 * Math.sin(t))} stroke="#4E9F63" strokeWidth={4} strokeLinecap="round" />;
      })}
    </g>
  );
}

/** A small open hand, fingers up; flip mirrors it into a right hand. */
export function Hand({ x, y, s = 1, flip, rot = 0 }: { x: number; y: number; s?: number; flip?: boolean; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={-54} cy={8} rx={17} ry={36} transform="rotate(-35 -54 8)" fill={SKIN} {...thin} />
      {[-34, -11, 12, 35].map((fx, i) => (
        <rect key={fx} x={fx - 11} y={i === 0 || i === 3 ? -98 : -114} width={22} height={70} rx={11} fill={SKIN} {...thin} />
      ))}
      <rect x={-47} y={-60} width={94} height={110} rx={36} fill={SKIN} {...thin} />
    </g>
  );
}

export function BabyFace({ x, y, r, mood = "smile" }: { x: number; y: number; r: number; mood?: "smile" | "wow" }) {
  const hair = "#5B4636";
  return (
    <g>
      <circle cx={x - r * 0.97} cy={y + 8} r={r * 0.2} fill={SKIN} {...thin} />
      <circle cx={x + r * 0.97} cy={y + 8} r={r * 0.2} fill={SKIN} {...thin} />
      <circle cx={x} cy={y} r={r} fill={SKIN} {...outline} />
      <path d={`M ${x - r * 0.88} ${y - r * 0.38} Q ${x} ${y - r * 1.3} ${x + r * 0.88} ${y - r * 0.38} Q ${x + r * 0.3} ${y - r * 0.72} ${x - r * 0.1} ${y - r * 0.62} Q ${x - r * 0.5} ${y - r * 0.6} ${x - r * 0.88} ${y - r * 0.38} Z`} fill={hair} />
      <path d={`M ${x - r * 0.05} ${y - r * 0.95} q ${r * 0.18} ${-r * 0.3} ${r * 0.32} ${-r * 0.05} q ${-r * 0.1} ${-r * 0.1} ${-r * 0.16} ${r * 0.02}`} stroke={hair} strokeWidth={10} fill="none" strokeLinecap="round" />
      <Face x={x} y={y + r * 0.12} s={r / 105} mood={mood} />
    </g>
  );
}
