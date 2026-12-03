import { describe, expect, it } from 'vitest';
import { TRIBE_IDS, TRIBES, FOLK_HOMES, VILLAGE_TRIBES, villageTribe, tribeOfVillage } from '@/game/tribe-registry';
import { NORDIC_FOLK, FOLK_HOMES as exposedHomes } from '@/game/nordic-folk';
import { TRIBE_IDS as loreIds, LORE } from '@/game/lore';
import { ARUUN_VILLAGES as artVillages } from '@/game/aruun-villages';
import { ARUUN_VILLAGES } from '@/game/biomes';

describe('Phase 0 culture registry compatibility', () => {
  it('keeps exactly the five existing cultures and lore keys', () => {
    expect(TRIBE_IDS).toEqual(['wenja', 'nordics', 'dragon', 'oshkora', 'aruun']);
    expect(loreIds).toBe(TRIBE_IDS);
    expect(Object.keys(TRIBES)).toEqual([...TRIBE_IDS]);
    for (const id of TRIBE_IDS) {
      expect(TRIBES[id].id).toBe(id);
      expect(TRIBES[id].loreId).toBe(LORE[id].id);
    }
  });
  it('keeps all eight saved home indices and coordinates', () => {
    expect(FOLK_HOMES.map(v => [v.name, v.x, v.y, v.r])).toEqual([
      ['Frostheim', 250, -350, 220], ['Gipfelwacht', -560, -1050, 185], ['Eisfurt', 1150, -880, 185],
      ['Drachenterrasse', 2330, -720, 200], ['Oshkora', 420, 2980, 280],
      ['Rabenhain', 2516, 644, 165], ['Nebelwacht', 2696, 1410, 165], ['Knochenufer', 2203, 1577, 165],
    ]);
    expect(exposedHomes).toBe(FOLK_HOMES);
    expect(artVillages).toBe(ARUUN_VILLAGES);
  });
  it('preserves every existing folk template home and spawn offset', () => {
    for (const t of NORDIC_FOLK) {
      const home = FOLK_HOMES[t.village];
      expect(t.x).toBe(home.x + t.dx);
      expect(t.y).toBe(home.y + t.dy);
      expect(villageTribe(t.village)).toBe(t.village < 3 ? 'nordics' : t.village === 3 ? 'dragon' : t.village === 4 ? 'oshkora' : 'aruun');
    }
  });
  it('assigns existing villages once without equating culture and biome', () => {
    expect(VILLAGE_TRIBES).toEqual(['nordics', 'nordics', 'nordics', 'dragon', 'oshkora', 'aruun', 'aruun', 'aruun']);
    expect(TRIBES.wenja.biomes).toEqual(['wenjaWest', 'wenjaEast']);
    expect(TRIBES.aruun.biomes).toEqual(['wenjaEast']);
    expect(TRIBES.oshkora.biomes).toEqual(['dry']);
    for (const id of TRIBE_IDS) for (const i of TRIBES[id].villages) expect(villageTribe(i)).toBe(id);
    expect(villageTribe(8)).toBeUndefined();
    expect(villageTribe(-1)).toBeUndefined();
    expect(tribeOfVillage(8)).toBe('aruun');
    expect(tribeOfVillage(-1)).toBe('nordics');
  });
});