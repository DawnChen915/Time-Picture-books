/**
 * Hand-shadow animals for the shadow-play scene, drawn as one filled path each so overlapping
 * parts don't darken twice. Shapes are in units where 1 ≈ half the animal's width; the caller
 * scales them. `t` is the time in seconds and drives the hopping and flapping.
 */
export type Animal = "rabbit" | "eagle";

export const ANIMALS: Animal[] = ["rabbit", "eagle"];

type Pt = [number, number];

function rotate([x, y]: Pt, [ox, oy]: Pt, a: number): Pt {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
}

/** Add an ellipse as its own sub-path (no line joining it to the previous shape). */
function oval(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot = 0) {
  ctx.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot));
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}

function polygon(ctx: CanvasRenderingContext2D, pts: Pt[]) {
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
  ctx.closePath();
}

/** A rabbit sitting sideways, hopping, ears wiggling. */
function rabbit(ctx: CanvasRenderingContext2D, t: number) {
  const hop = -Math.abs(Math.sin(t * 3.2)) * 0.22;
  const wiggle = Math.sin(t * 5) * 0.12;
  ctx.translate(0, hop);
  oval(ctx, 0, 0.12, 0.46, 0.32);
  oval(ctx, -0.2, 0.22, 0.3, 0.27);
  oval(ctx, 0.42, -0.16, 0.25, 0.2, -0.15);
  oval(ctx, -0.5, 0.04, 0.11, 0.11);
  oval(ctx, 0.3, 0.4, 0.13, 0.06);
  oval(ctx, 0.3, -0.62, 0.09, 0.3, -0.25 + wiggle);
  oval(ctx, 0.45, -0.6, 0.085, 0.28, 0.22 - wiggle);
}

/** An eagle seen from the front, wings flapping. */
function eagle(ctx: CanvasRenderingContext2D, t: number) {
  const flap = Math.sin(t * 5) * 0.35;
  const bob = Math.sin(t * 5 + 1.2) * 0.06;
  ctx.translate(0, bob);
  oval(ctx, 0, 0.1, 0.16, 0.38);
  oval(ctx, 0, -0.33, 0.12, 0.11);
  polygon(ctx, [
    [0.08, -0.36],
    [0.24, -0.3],
    [0.08, -0.26],
  ]);
  polygon(ctx, [
    [-0.13, 0.38],
    [0.13, 0.38],
    [0.24, 0.72],
    [0.08, 0.64],
    [0, 0.74],
    [-0.08, 0.64],
    [-0.24, 0.72],
  ]);
  const wing: Pt[] = [
    [0.08, -0.12],
    [0.45, -0.34],
    [0.96, -0.26],
    [1.0, -0.08],
    [0.88, -0.04],
    [0.88, 0.06],
    [0.74, 0.05],
    [0.72, 0.15],
    [0.57, 0.11],
    [0.52, 0.2],
    [0.36, 0.12],
    [0.1, 0.16],
  ];
  for (const side of [1, -1]) {
    const shoulder: Pt = [0.08 * side, -0.05];
    polygon(
      ctx,
      wing.map(([x, y]) => rotate([x * side, y], shoulder, -flap * side)),
    );
  }
}

/**
 * Fill one animal's silhouette centred on (x, y), `size` pixels per unit. The current fillStyle
 * and composite operation are used, so the caller decides how the shadow mixes with the wall.
 */
export function drawAnimal(ctx: CanvasRenderingContext2D, animal: Animal, x: number, y: number, size: number, t: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.beginPath();
  if (animal === "rabbit") rabbit(ctx, t);
  else eagle(ctx, t);
  ctx.fill();
  ctx.restore();
}
