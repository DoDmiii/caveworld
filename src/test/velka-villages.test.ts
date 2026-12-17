import { describe, it, expect } from 'vitest';
import { VELKA_HOUSES, VELKA_SITES, VELKA_GATES, VELKA_WALL_BLOCKS, VELKA_FIRES } from '@/game/velka-villages';
import { FOLK_HOMES, villageTribe } from '@/game/tribe-registry';
import { FLAMMABLE_HOUSES, RUIN_TEXTURES, ruinKey } from '@/game/fire-art';
import { hutDoor, styleOf, furnishHut, hutOptions } from '@/game/interiors';
import { terrainAt, containsTerrainPoint } from '@/game/world-terrain';
import { ignite, rebuildDue, burnedOutAt, REBUILD_MINUTES } from '@/game/arson';

describe('Velka settlement rules', () => {
  it('gives every settlement an animated fire position and leaves the gate lane open', () => {
    expect(VELKA_FIRES).toHaveLength(5);
    for (const gate of VELKA_GATES) {
      for(let dy = -30; dy <= 30; dy += 5) for(const dx of [-8, 0, 8])
        expect(VELKA_WALL_BLOCKS.some(b => containsTerrainPoint(b, gate.x + dx, gate.y + dy))).toBe(false);
      expect(terrainAt(gate.x, gate.y).walkable).toBe(true);
    }
  });
  it('keeps each house and its doorstep on land in its own stable Velka home', () => {
    expect(new Set(VELKA_HOUSES.map(h => h.id)).size).toBe(VELKA_HOUSES.length);
    for (const h of VELKA_HOUSES) {
      expect(villageTribe(h.village)).toBe('velka');
      expect(FOLK_HOMES[h.village]?.name).toBe(h.name);
      const door = hutDoor(h);
      expect(terrainAt(door.x, door.y).walkable).toBe(true);
      expect(VELKA_WALL_BLOCKS.some(b => containsTerrainPoint(b, door.x, door.y))).toBe(false);
      expect(FLAMMABLE_HOUSES.find(f => f.id === h.id)?.owner).toBe('velka');
      expect(RUIN_TEXTURES[ruinKey(h.key)]).toBeTruthy();
    }
    expect(FOLK_HOMES.slice(18)).toEqual(VELKA_SITES);
  });
  it('opens wooden rooms with a hearth and free beds', () => {
    expect(styleOf('velka')).toBe('nordic');
    for(const h of VELKA_HOUSES) {
      const room = furnishHut(h.id, styleOf('velka'), hutOptions(h.id, 'velka', false));
      expect(room.some(f => f.kind === 'hearth')).toBe(true);
      expect(room.some(f => f.kind === 'bed')).toBe(true);
    }
  });
  it('rebuilds foreign Velka ruins two days after the flames end', () => {
    const s = ignite({}, 'velka:4:0', 'velka', 100, 22), f = s['velka:4:0']!;
    expect(rebuildDue(s, burnedOutAt(f) + REBUILD_MINUTES - 1, () => false)).toEqual([]);
    expect(rebuildDue(s, burnedOutAt(f) + REBUILD_MINUTES, () => false)).toEqual(['velka:4:0']);
    expect(rebuildDue(s, burnedOutAt(f) + REBUILD_MINUTES, () => true)).toEqual([]);
  });
});
