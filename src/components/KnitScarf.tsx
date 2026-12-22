import type { Band } from "@/library/chapters";

/** Stitches across the scarf, and the size of one stitch. */
const ACROSS = 7;
const W = 9;
const H = 8;

function mix(a: string, b: string, t: number) {
  const n = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [x, y] = [n(a), n(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(",")})`;
}

/** One row of stitches as two paths: the dark gaps behind, and the V-shaped stitches in front. */
function Row({ band, r, rows, at, along, delay }: { band: Band; r: number; rows: number; at: number; along: "x" | "y"; delay?: number }) {
  const squeeze = band.tight ? 0.74 : 1;
  const wobble = Math.sin(at * 0.13) * 1.1; // a child's knitting: the edges are never straight
  const point = (u: number, v: number) => {
    const across = (u - (ACROSS * W) / 2) * squeeze + (ACROSS * W) / 2 + wobble + 3;
    return along === "y" ? `${across.toFixed(1)} ${v.toFixed(1)}` : `${v.toFixed(1)} ${across.toFixed(1)}`;
  };
  const colorOf = (s: number) => {
    if (band.lastRow && r === rows - 1) return band.lastRow;
    if (band.thread && r === Math.floor(rows / 2)) return band.thread;
    if (band.eyes && r === Math.floor(rows / 2) && (s === 2 || s === 4)) return band.eyes;
    return band.color;
  };
  const colors = new Map<string, { back: string; front: string }>();
  for (let s = 0; s < ACROSS; s++) {
    const [u, v] = [s * W, at];
    const paths = colors.get(colorOf(s)) ?? { back: "", front: "" };
    paths.back += `M${point(u, v)}L${point(u + W, v)}L${point(u + W, v + H + 0.6)}L${point(u, v + H + 0.6)}Z`;
    paths.front += `M${point(u + 1.7, v + 0.6)}Q${point(u + 3.4, v + 3.4)} ${point(u + W / 2 - 0.5, v + H - 0.6)}M${point(u + W - 1.7, v + 0.6)}Q${point(u + W - 3.4, v + 3.4)} ${point(u + W / 2 + 0.5, v + H - 0.6)}`;
    colors.set(colorOf(s), paths);
  }
  return (
    <g className={delay === undefined ? undefined : "knit-row"} style={delay === undefined ? undefined : { animationDelay: `${delay}ms` }}>
      {[...colors].map(([color, d]) => (
        <g key={color}>
          <path d={d.back} fill={mix(color, "#4B3A35", 0.3)} />
          <path d={d.front} fill="none" stroke={mix(color, "#FFFFFF", 0.12)} strokeWidth={3} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}

/** Dropped stitches: the page shows through, with the loose loops around the edge. */
function Hole({ at, along }: { at: number; along: "x" | "y" }) {
  const middle = (ACROSS * W) / 2 + 3;
  const [cx, cy] = along === "y" ? [middle, at] : [at, middle];
  return (
    <>
      <circle cx={cx} cy={cy} r={12.5} fill="var(--background)" stroke="#9FA9B5" strokeWidth={2} />
      <circle cx={cx} cy={cy} r={13.5} fill="none" stroke="#F1F6FA" strokeWidth={3} strokeDasharray="5 3.5" strokeLinecap="round" />
    </>
  );
}

const Needles = () => <path d="M19 -2L15 70M25 4L12 72" stroke="#A9794B" strokeWidth={2.6} strokeLinecap="round" />;

/** Yarn running on where nothing was knitted. */
function LooseYarn({ from, length, along }: { from: number; length: number; along: "x" | "y" }) {
  const p = (u: number, v: number) => (along === "y" ? `${u} ${v}` : `${v} ${u}`);
  return (
    <>
      {[14, 34, 54].map((u, i) => (
        <path key={u} d={`M${p(u, from - 2)}Q${p(u + (i % 2 ? -7 : 7), from + length / 2)} ${p(u, from + length + 2)}`} fill="none" stroke="#B7A390" strokeWidth={1.4} />
      ))}
    </>
  );
}

/** One chapter's stretch, upright, for the table of contents. Unread chapters are only an outline. */
export function KnitSwatch({ band, rows, knitted }: { band: Band | null; rows: number; knitted: boolean }) {
  const width = ACROSS * W + 6;
  const height = rows * H;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="block h-full w-full" preserveAspectRatio="none" aria-hidden>
      {!knitted || !band ? (
        band && <path d={`M4 0V${height}M${width - 4} 0V${height}`} stroke="#D6C9BA" strokeWidth={1.5} strokeDasharray="3 6" />
      ) : band.skipped ? (
        <LooseYarn from={0} length={height} along="y" />
      ) : band.fresh ? (
        <>
          {[0, 1, 2].map((r) => <Row key={r} band={band} r={r} rows={3} at={26 + r * H} along="y" />)}
          <path d="M-2 47L68 53M2 57L70 45" stroke="#A9794B" strokeWidth={2.6} strokeLinecap="round" />
        </>
      ) : (
        <>
          {/* A single row can't fill the space: it shows as one thin line between snowy ones. */}
          {Array.from({ length: rows }, (_, r) => (
            <Row key={r} band={band.rows === 1 ? { ...band, color: "#E3ECF4", thread: band.color } : band} r={r} rows={rows} at={r * H} along="y" />
          ))}
          {band.hole && <Hole at={height / 2} along="y" />}
        </>
      )}
    </svg>
  );
}

/** The whole scarf so far, lying on its side: grows by one stretch a chapter. The last stretch knits itself in. */
export function KnitScarf({ bands, upTo, knitting }: { bands: (Band | null)[]; upTo: number; knitting: boolean }) {
  const scarf = bands.filter((b): b is Band => !!b && !b.fresh);
  const total = scarf.reduce((n, b) => n + b.rows, 0) * H;
  const fresh = bands[upTo - 1]?.fresh ? bands[upTo - 1]! : null;
  const label = bands[upTo - 1]?.label ?? "";
  let at = 2;
  return (
    <svg viewBox={`0 0 ${total + 74} ${ACROSS * W + 8}`} className="block w-full" role="img" aria-label={`小狐狸的围巾，今晚织上去的是：${label}`}>
      {bands.slice(0, upTo).map((band, i) => {
        if (!band || band.fresh) return null;
        const start = at;
        at += band.rows * H;
        if (band.skipped) return <LooseYarn key={i} from={start} length={band.rows * H} along="x" />;
        const latest = i === upTo - 1;
        return (
          <g key={i} className={latest && !knitting ? "opacity-0" : undefined}>
            {Array.from({ length: band.rows }, (_, r) => (
              <Row key={r} band={band} r={r} rows={band.rows} at={start + r * H} along="x" delay={latest && knitting ? r * 160 : undefined} />
            ))}
            {band.hole && (
              <g className={latest && knitting ? "knit-row" : undefined} style={{ animationDelay: `${(band.rows / 2) * 160}ms` }}>
                <Hole at={start + (band.rows * H) / 2} along="x" />
              </g>
            )}
          </g>
        );
      })}
      {fresh && (
        <g transform={`translate(${total + 34} 0)`} className={knitting ? undefined : "opacity-0"}>
          {Array.from({ length: fresh.rows }, (_, r) => (
            <Row key={r} band={fresh} r={r} rows={fresh.rows} at={r * H} along="x" delay={knitting ? 400 + r * 500 : undefined} />
          ))}
          <Needles />
        </g>
      )}
    </svg>
  );
}
