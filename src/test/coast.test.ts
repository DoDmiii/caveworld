import { describe, expect, it } from "vitest";
import {
  coastDepth,
  coastKind,
  coastWalkable,
  coastColor,
  onLand,
  coastOutline,
  BEACH_WIDTH,
  SHALLOW_SEA,
} from "@/game/coast";
import {
  MAP,
  LEGACY_MAP,
  VILLAGES,
  DRAGON_VILLAGE,
  OSHKORA,
  ARUUN_VILLAGES,
  CAMP_POS,
  riverX,
} from "@/game/biomes";
import { ARUUN_LAKES } from "@/game/aruun";
import { WATERHOLES, OUTCROPS } from "@/game/desert";
import { terrainAt, TERRAIN_BLOCKS } from "@/game/world-terrain";

const fixed = [
  ...VILLAGES.map((v) => ({ n: v.name, x: v.x, y: v.y, r: v.r })),
  { n: "Drachen", x: DRAGON_VILLAGE.x, y: DRAGON_VILLAGE.y, r: DRAGON_VILLAGE.r },
  { n: "Oshkora", x: OSHKORA.x, y: OSHKORA.y, r: OSHKORA.r },
  ...ARUUN_VILLAGES.map((v) => ({ n: v.name, x: v.x, y: v.y, r: v.r })),
  { n: "Lager", x: CAMP_POS.x, y: CAMP_POS.y, r: 200 },
  ...ARUUN_LAKES.map((l, i) => ({ n: `See${i}`, x: l.x, y: l.y, r: Math.max(l.rx, l.ry) })),
  ...WATERHOLES.map((w, i) => ({ n: `Wasserloch${i}`, x: w.x, y: w.y, r: w.r })),
  ...OUTCROPS.map((o, i) => ({ n: `Fels${i}`, x: o.x, y: o.y, r: o.r })),
];

describe("coast", () => {
  it("keeps every settlement, lake, waterhole and the start region well inland", () => {
    for (const f of fixed) expect(coastDepth(f.x, f.y), f.n).toBeGreaterThan(f.r + 150);
    for (const [x, y] of [
      [0, 0],
      [2048, 0],
      [0, 2048],
      [2048, 2048],
    ] as const)
      expect(coastDepth(x, y)).toBeGreaterThan(300);
  });
  it("is no longer a rectangle: the old map edges now lie inland and the shore curves", () => {
    let sea = 0,
      edge = 0;
    for (let t = 0; t <= 1; t += 0.02)
      for (const [x, y] of [
        [LEGACY_MAP.x, LEGACY_MAP.y + LEGACY_MAP.h * t],
        [LEGACY_MAP.x + LEGACY_MAP.w, LEGACY_MAP.y + LEGACY_MAP.h * t],
        [LEGACY_MAP.x + LEGACY_MAP.w * t, LEGACY_MAP.y],
        [LEGACY_MAP.x + LEGACY_MAP.w * t, LEGACY_MAP.y + LEGACY_MAP.h],
      ] as const) {
        edge++;
        if (!onLand(x, y)) sea++;
      }
    expect(sea).toBeGreaterThan(0); // bays cut into the old rectangle
    expect(sea).toBeLessThan(edge / 2); // but most of its edge is still land
    const s = coastOutline(),
      xs = s.map((q) => q.ax),
      ys = s.map((q) => q.ay);
    // A rectangle fills its bounding box; this outline must leave a large share of it as sea.
    const box = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
    let land = 0,
      n = 0;
    for (let y = Math.min(...ys); y < Math.max(...ys); y += 100)
      for (let x = Math.min(...xs); x < Math.max(...xs); x += 100) {
        n++;
        if (onLand(x, y)) land++;
      }
    expect(land / n).toBeLessThan(0.82);
    expect(box).toBeGreaterThan(0);
  });
  it("surrounds the land with sea up to the map bounds", () => {
    for (const [x, y] of [
      [MAP.x + 5, MAP.y + 5],
      [MAP.x + MAP.w - 5, MAP.y + 5],
      [MAP.x + 5, MAP.y + MAP.h - 5],
      [MAP.x + MAP.w - 5, MAP.y + MAP.h - 5],
      [MAP.x + 5, 640],
      [MAP.x + MAP.w - 5, 640],
    ] as const)
      expect(coastKind(x, y)).toBe("deep");
    for (const s of coastOutline()) {
      expect(s.ax).toBeGreaterThan(MAP.x + 450);
      expect(s.ax).toBeLessThan(MAP.x + MAP.w - 450);
      expect(s.ay).toBeGreaterThan(MAP.y + 450);
      expect(s.ay).toBeLessThan(MAP.y + MAP.h - 450);
    }
  });
  it("has beaches with wadeable shallows and cliff coasts with a blocked drop-off", () => {
    const kinds = new Set<string>();
    for (const s of coastOutline()) {
      const mx = (s.ax + s.bx) / 2,
        my = (s.ay + s.by) / 2,
        nx = -(s.by - s.ay),
        ny = s.bx - s.ax,
        l = Math.hypot(nx, ny) || 1;
      for (let d = -140; d <= 60; d += 4)
        kinds.add(coastKind(mx + (nx / l) * d, my + (ny / l) * d));
    }
    for (const k of ["land", "beach", "cliff", "dropoff", "shallow", "deep"])
      expect(kinds.has(k), k).toBe(true);
    expect(coastWalkable(0, 0)).toBe(true);
    expect(coastWalkable(MAP.x + 300, 640)).toBe(false);
  });
  it("colors sea by depth and leaves inland ground to the biome", () => {
    expect(coastColor(MAP.x + 300, 640, 0.5)![2]).toBeGreaterThan(60);
    expect(coastColor(0, 0, 0.5)).toBeUndefined();
    expect(BEACH_WIDTH).toBeLessThan(SHALLOW_SEA);
  });
  it("lets the river reach the sea at both mouths and fences the shore with colliders", () => {
    for (const y of [-1550, 3500]) {
      const d = coastDepth(riverX(y), y);
      expect(d).toBeGreaterThan(0);
      expect(d).toBeLessThan(260);
    }
    expect(TERRAIN_BLOCKS.sea.length).toBeGreaterThan(100);
    for (const b of TERRAIN_BLOCKS.sea) expect(terrainAt(b.x, b.y).walkable).toBe(false);
  });
});
