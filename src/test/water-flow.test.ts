import { describe, expect, it } from "vitest";
import { createFlow, tickFlow, streakPose, waterLines, RIVER_HALF } from "@/game/water-flow";
import { riverX } from "@/game/biomes";
import { ARUUN_RIVER_HALF, aruunRiverDist } from "@/game/aruun";
import { streamDist, STREAM_HALF } from "@/game/biomes";
import { coastKind } from "@/game/coast";

describe("water flow", () => {
  it("covers the great river, streams, forest rivers and fords, all on land", () => {
    const kinds = new Set(waterLines().map((l) => l.kind));
    for (const k of ["river", "stream", "forest", "ford"])
      expect(kinds.has(k as never), k).toBe(true);
    const river = waterLines()[0]!;
    expect(river.length).toBeGreaterThan(5000);
    for (const [x, y] of river.pts) expect(coastKind(x, y)).not.toBe("deep");
  });
  it("keeps every streak inside its water band while it flows", () => {
    const f = createFlow();
    for (let step = 0; step < 60; step++) {
      tickFlow(f, 50);
      for (const st of f.streaks) {
        const p = streakPose(f, st),
          kind = waterLines()[st.line]!.kind;
        expect(p.alpha).toBeGreaterThanOrEqual(0);
        expect(p.alpha).toBeLessThanOrEqual(1);
        if (kind === "river" || kind === "ford")
          expect(Math.abs(p.x - riverX(p.y))).toBeLessThanOrEqual(RIVER_HALF + 8);
        else if (kind === "forest")
          expect(aruunRiverDist(p.x, p.y)).toBeLessThanOrEqual(ARUUN_RIVER_HALF);
        else
          expect(
            Math.min(streamDist(p.x, p.y), Math.abs(p.x - riverX(p.y)) < RIVER_HALF ? 0 : Infinity),
          ).toBeLessThanOrEqual(STREAM_HALF);
      }
    }
  });
  it("drifts downstream: the great river flows south, faster in the middle than at the banks", () => {
    const f = createFlow(),
      st = f.streaks.find((s) => waterLines()[s.line]!.kind === "river")!;
    st.age = 0;
    st.life = 99;
    st.off = 0;
    st.s = 1000;
    const y0 = streakPose(f, st).y;
    tickFlow(f, 100);
    const mid = streakPose(f, st).y - y0;
    st.off = 0.9;
    st.s = 1000;
    const y1 = streakPose(f, st).y;
    tickFlow(f, 100);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeGreaterThan(streakPose(f, st).y - y1);
  });
  it("is deterministic for a seed and respawns streaks that run out", () => {
    const a = createFlow(5),
      b = createFlow(5);
    for (let i = 0; i < 100; i++) {
      tickFlow(a, 40);
      tickFlow(b, 40);
    }
    expect(a.streaks.map((s) => [s.line, Math.round(s.s), Math.round(s.off * 100)])).toEqual(
      b.streaks.map((s) => [s.line, Math.round(s.s), Math.round(s.off * 100)]),
    );
    expect(a.streaks.length).toBeLessThan(1200);
  });
});
