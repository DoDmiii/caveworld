import { describe, it, expect } from 'vitest';
import { AFRIKAANS_VILLAGES, JUNGLE_HOUSES, jungleVillageAt } from '@/game/jungle-villages';
import { FLAMMABLE_HOUSES, RUIN_TEXTURES, ruinKey } from '@/game/fire-art';
import { biomeAt } from '@/game/biomes';
import { terrainAt } from '@/game/world-terrain';
import { FOLK_HOMES } from '@/game/tribe-registry';
import { ignite, rebuildDue, burnedOutAt, REBUILD_MINUTES } from '@/game/arson';

describe('Afrikaans jungle villages', () => {
  it('lie on walkable jungle land', () => {
    for (const v of AFRIKAANS_VILLAGES) {
      expect(biomeAt(v.x, v.y)).toBe('jungle');
      expect(terrainAt(v.x, v.y).walkable).toBe(true);
    }
  });
  it('every hut burns with a matching ruin and sits in its village', () => {
    for (const h of JUNGLE_HOUSES) {
      expect(jungleVillageAt(h.x, h.y)?.name).toBe(h.name);
      expect(RUIN_TEXTURES[ruinKey(h.key)]).toBeTruthy();
      expect(FLAMMABLE_HOUSES.some(f => f.id === h.id && f.owner === 'jungle')).toBe(true);
    }
  });
  it('burnt jungle huts rebuild two days after the blaze', () => {
    const s = ignite({}, 'Kuba-Lichtung:1', 'jungle', 0);
    const f = s['Kuba-Lichtung:1']!;
    expect(rebuildDue(s, burnedOutAt(f) + REBUILD_MINUTES - 1, () => false)).toEqual([]);
    expect(rebuildDue(s, burnedOutAt(f) + REBUILD_MINUTES, () => false)).toEqual(['Kuba-Lichtung:1']);
  });
  it('append homes after all fourteen existing villages', () => {
    expect(FOLK_HOMES.length).toBe(23);
    expect(FOLK_HOMES[13]?.name).toBe('Akazienrast');
    expect(FOLK_HOMES.slice(14, 18)).toEqual(AFRIKAANS_VILLAGES);
  });
});
