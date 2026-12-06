import { describe, expect, it } from "vitest";
import {
  biomeAt,
  VELKA_VILLAGES,
  VELKA_OUTPOSTS,
  velkaSiteAt,
  velkaEdge,
  VILLAGES,
  BIOME_NAME,
  snowLine,
} from "@/game/biomes";
import { coastDepth, coastKind } from "@/game/coast";
import { TRIBES, TRIBE_IDS, FOLK_HOMES } from "@/game/tribe-registry";
import { LORE, EMPTY_LORE, recordLore, entryView } from "@/game/lore";
import { terrainAt } from "@/game/world-terrain";

const sites = [...VELKA_VILLAGES, ...VELKA_OUTPOSTS];

describe("Velka", () => {
  it("liegen in der Tundra, weit im Landesinneren und getrennt von allen anderen Dörfern", () => {
    for (const s of sites) {
      expect(biomeAt(s.x, s.y), s.name).toBe("velka");
      expect(coastKind(s.x, s.y), s.name).toBe("land");
      expect(coastDepth(s.x, s.y), s.name).toBeGreaterThan(s.r + 150);
      expect(terrainAt(s.x, s.y).walkable, s.name).toBe(true);
      for (const o of sites)
        if (o !== s)
          expect(Math.hypot(s.x - o.x, s.y - o.y), `${s.name}/${o.name}`).toBeGreaterThan(
            s.r + o.r,
          );
      for (const v of FOLK_HOMES)
        expect(Math.hypot(s.x - v.x, s.y - v.y), `${s.name}/${v.name}`).toBeGreaterThan(s.r + v.r);
    }
    expect(VELKA_VILLAGES.map((v) => v.name)).toEqual(["Velgrad", "Ledenez", "Zorjana"]);
  });
  it("das Velka-Biom beginnt westlich der Nordics und lässt deren Dörfer unberührt", () => {
    for (const v of VILLAGES) expect(biomeAt(v.x, v.y)).toBe("nordics");
    for (const y of [-1500, -900, -300, 100]) {
      if (y >= snowLine(velkaEdge(y) - 200)) continue;
      expect(biomeAt(velkaEdge(y) + 40, y)).toBe("nordics");
      expect(biomeAt(velkaEdge(y) - 40, y)).toBe("velka");
    }
    expect(biomeAt(-1800, 900)).not.toBe("velka"); // south of the snow line stays green
    expect(BIOME_NAME.velka).toContain("Velka");
  });
  it("ist ein eigenes Volk mit Notizbuch, aber noch ohne Dörfer in FOLK_HOMES", () => {
    expect(TRIBE_IDS).toContain("velka");
    expect(TRIBES.velka.villages).toEqual([]);
    expect(FOLK_HOMES.some((v) => (v.name as string) === "Velgrad")).toBe(false); // wartet auf Sprites und Bewohner
    expect(TRIBES.velka.biomes).toEqual(["velka"]);
    expect(velkaSiteAt(VELKA_VILLAGES[0].x, VELKA_VILLAGES[0].y)?.name).toBe("Velgrad");
    expect(velkaSiteAt(0, 0)).toBeUndefined();
  });
  it("das Notizbuch zeigt erst das Gerücht, dann mit Sichtung die erste Stufe", () => {
    expect(entryView(EMPTY_LORE, "velka").sections).toEqual([]);
    expect(LORE.velka.rumor.length).toBeGreaterThan(40);
    const s = recordLore(EMPTY_LORE, "velka", "met");
    expect([s.before, s.after]).toEqual([0, 1]);
    expect(entryView(s.state, "velka").sections.length).toBeGreaterThan(0);
  });
  it("benennt die Velka-Orte in den Texten so wie die Karte", () => {
    const text = JSON.stringify(LORE.velka);
    for (const s of sites) expect(text, s.name).toContain(s.name);
  });
});
