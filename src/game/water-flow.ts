// Engine-free river flow: short light streaks that drift downstream along the great river, the mountain streams, the forest rivers and the fords.
import { MAP, STREAMS, STREAM_HALF, FORDS, riverX } from "./biomes";
import { ARUUN_RIVERS, ARUUN_RIVER_HALF } from "./aruun";
import { coastDepth } from "./coast";

type Pt = readonly [number, number];
export type WaterKind = "river" | "stream" | "forest" | "ford";
export type WaterLine = {
  kind: WaterKind;
  pts: readonly Pt[];
  cum: readonly number[];
  length: number;
  half: number;
  speed: number;
  density: number;
};
export type Streak = { line: number; s: number; off: number; age: number; life: number };
export type FlowState = { streaks: Streak[]; rnd: () => number };
export type StreakPose = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  alpha: number;
  kind: WaterKind;
};

/** Half width of the great river's water band (matches the painted ground). */
export const RIVER_HALF = 56;

const mk = (
  kind: WaterKind,
  pts: readonly Pt[],
  half: number,
  speed: number,
  density: number,
): WaterLine => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++)
    cum.push(cum[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  return { kind, pts, cum, length: cum[cum.length - 1]!, half, speed, density };
};

let lines: WaterLine[] | undefined;
/** Every flowing water line, downstream direction = point order. The great river flows south, the others towards it. */
export function waterLines(): readonly WaterLine[] {
  if (lines) return lines;
  const river: Pt[] = [];
  for (let y = MAP.y; y <= MAP.y + MAP.h; y += 40) {
    const x = riverX(y);
    if (coastDepth(x, y) > 30) river.push([x, y]);
  }
  lines = [mk("river", river, RIVER_HALF, 24, 3.2)];
  for (const s of STREAMS) lines.push(mk("stream", s, STREAM_HALF, 38, 5));
  for (const s of ARUUN_RIVERS) lines.push(mk("forest", s, ARUUN_RIVER_HALF, 15, 4.5));
  for (const fy of FORDS)
    lines.push(
      mk(
        "ford",
        [
          [riverX(fy), fy - 28],
          [riverX(fy), fy + 28],
        ],
        RIVER_HALF,
        46,
        12,
      ),
    );
  return lines;
}

const rand = (seed: number) => {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
};
const spawn = (st: Streak, line: number, rnd: () => number, ln: WaterLine) => {
  st.line = line;
  st.s = rnd() * ln.length;
  st.off = rnd() * 2 - 1;
  st.age = 0;
  st.life = 2.5 + rnd() * 4;
};

export function createFlow(seed = 31): FlowState {
  const rnd = rand(seed),
    streaks: Streak[] = [];
  waterLines().forEach((ln, i) => {
    const n = Math.max(2, Math.round((ln.length / 100) * ln.density));
    for (let k = 0; k < n; k++) {
      const st: Streak = { line: i, s: 0, off: 0, age: 0, life: 1 };
      spawn(st, i, rnd, ln);
      st.age = rnd() * st.life;
      streaks.push(st);
    }
  });
  return { streaks, rnd };
}

/** Streaks drift downstream, faster mid-stream than at the banks, fade in and out, and respawn elsewhere on their line. */
export function tickFlow(f: FlowState, dtMs: number) {
  const dt = Math.min(dtMs, 100) / 1000,
    all = waterLines();
  for (const st of f.streaks) {
    const ln = all[st.line]!;
    st.s += ln.speed * (1 - 0.55 * st.off * st.off) * dt;
    st.age += dt;
    if (st.age >= st.life || st.s >= ln.length) spawn(st, st.line, f.rnd, ln);
  }
}

export function streakPose(f: FlowState, st: Streak): StreakPose {
  const ln = waterLines()[st.line]!,
    c = ln.cum;
  let lo = 0,
    hi = c.length - 2;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (c[mid]! <= st.s) lo = mid;
    else hi = mid - 1;
  }
  const a = ln.pts[lo]!,
    b = ln.pts[lo + 1]!,
    seg = c[lo + 1]! - c[lo]! || 1,
    t = Math.min(1, (st.s - c[lo]!) / seg);
  const dx = (b[0] - a[0]) / seg,
    dy = (b[1] - a[1]) / seg,
    lateral = st.off * (ln.half - 6);
  return {
    x: a[0] + (b[0] - a[0]) * t - dy * lateral,
    y: a[1] + (b[1] - a[1]) * t + dx * lateral,
    dx,
    dy,
    alpha: Math.sin(Math.PI * Math.min(1, st.age / st.life)),
    kind: ln.kind,
  };
}
