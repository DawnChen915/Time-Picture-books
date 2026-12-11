/**
 * Geometry for the paper page turn. The page is bound on its left edge; a corner on the right (bottom
 * or top) is pulled across towards the left. The fold is the line halfway between where the corner
 * started and where it is now: the part of the page past the fold is lifted and flipped over it (its
 * back, the "flap", lies on top of the page), and the page underneath shows through where it was.
 *
 * Everything is returned as CSS strings (clip-path polygons and transforms, in page pixels), so a frame
 * is a handful of style writes with no layout.
 */

export type Corner = "bottom" | "top";

type Pt = { x: number; y: number };

export interface CurlFrame {
  /** clip-path for the turning page: the part still lying flat. */
  stay: string;
  /** clip-path for the lifted part: the flap (before it is flipped) and where the page underneath shows. */
  lifted: string;
  /** transform for the flap: a mirror across the fold. */
  flap: string;
  /** transform for a strip along the fold whose x axis points into the lifted part (shadow, shading). */
  fold: string;
  /** How far the lifted part reaches from the fold, px. 0 when the page is flat. */
  depth: number;
}

const EMPTY = "polygon(0 0, 0 0, 0 0)";
/** How much the corner rises (as a share of the page height) while it travels: makes the fold diagonal. */
const LIFT = 0.28;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Keep the part of a convex polygon where side(p) <= 0 (one Sutherland–Hodgman pass). */
function clipPolygon(poly: Pt[], side: (p: Pt) => number) {
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i];
    const prev = poly[(i + poly.length - 1) % poly.length];
    const sc = side(cur);
    const sp = side(prev);
    if ((sc <= 0) !== (sp <= 0)) {
      const t = sp / (sp - sc);
      out.push({ x: prev.x + (cur.x - prev.x) * t, y: prev.y + (cur.y - prev.y) * t });
    }
    if (sc <= 0) out.push(cur);
  }
  return out;
}

const toPolygon = (pts: Pt[]) => (pts.length < 3 ? EMPTY : `polygon(${pts.map((p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(", ")})`);

/** Pull point `p` back inside the circle (center c, radius r). */
function within(p: Pt, c: Pt, r: number): Pt {
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  const d = Math.hypot(dx, dy);
  return d <= r ? p : { x: c.x + (dx / d) * r, y: c.y + (dy / d) * r };
}

/**
 * The page at `progress` (0 = lying flat, 1 = turned all the way over to the left), with the corner
 * nudged `dy` px up or down by the reader's finger.
 */
export function curlFrame(w: number, h: number, corner: Corner, progress: number, dy = 0): CurlFrame {
  const p = clamp01(progress);
  const bottom = corner === "bottom";
  const c: Pt = { x: w, y: bottom ? h : 0 };
  // The corner travels to the mirror point left of the spine, rising off the edge on the way.
  const rise = LIFT * h * Math.sqrt(Math.sin(Math.PI * p));
  let t: Pt = { x: w - 2 * w * p, y: c.y + (bottom ? -rise : rise) + dy * Math.min(1, p * 3) };
  // Paper doesn't stretch: the corner stays within a page width of its end of the spine, and within
  // the diagonal of the other end.
  const near: Pt = { x: 0, y: c.y };
  const far: Pt = { x: 0, y: bottom ? 0 : h };
  t = within(t, near, w);
  t = within(t, far, Math.hypot(w, h));

  const vx = c.x - t.x;
  const vy = c.y - t.y;
  const len = Math.hypot(vx, vy);
  if (len < 0.5) return { stay: "none", lifted: EMPTY, flap: "none", fold: "none", depth: 0 };

  const n: Pt = { x: vx / len, y: vy / len };
  const m: Pt = { x: (c.x + t.x) / 2, y: (c.y + t.y) / 2 };
  const side = (q: Pt) => (q.x - m.x) * n.x + (q.y - m.y) * n.y; // > 0 on the corner's side
  const page: Pt[] = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ];
  const stay = clipPolygon(page, side);
  const lifted = clipPolygon(page, (q) => -side(q));
  const depth = Math.max(0, ...lifted.map(side));

  // Mirror across the fold: x' = x - 2((x - m)·n) n, as a CSS matrix with origin at the page's top left.
  const k = 2 * (m.x * n.x + m.y * n.y);
  const a = 1 - 2 * n.x * n.x;
  const b = -2 * n.x * n.y;
  const d = 1 - 2 * n.y * n.y;
  const flap = `matrix(${a}, ${b}, ${b}, ${d}, ${k * n.x}, ${k * n.y})`;

  const diag = Math.hypot(w, h);
  const fold = `translate(${m.x}px, ${m.y}px) rotate(${Math.atan2(n.y, n.x)}rad) translate(0, ${-diag}px)`;

  return { stay: toPolygon(stay), lifted: toPolygon(lifted), flap, fold, depth };
}
