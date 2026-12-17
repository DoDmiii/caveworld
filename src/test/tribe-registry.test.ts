import { describe, expect, it } from 'vitest';
import { TRIBE_IDS, TRIBES, FOLK_HOMES, VILLAGE_TRIBES, villageTribe, tribeOfVillage } from '@/game/tribe-registry';
import { NORDIC_FOLK, FOLK_HOMES as exposedHomes } from '@/game/nordic-folk';
import { TRIBE_IDS as loreIds, LORE } from '@/game/lore';
import { ARUUN_VILLAGES as artVillages } from '@/game/aruun-villages';
import { ARUUN_VILLAGES } from '@/game/biomes';

describe('Phase 0 culture registry compatibility', () => {
  it('keeps the existing cultures and adds the Velka and lore keys', () => {
    expect(TRIBE_IDS).toEqual(['wenja', 'nordics', 'dragon', 'oshkora', 'aruun', 'velka', 'afrikaans']);
    expect(loreIds).toBe(TRIBE_IDS);
    expect(Object.keys(TRIBES).sort()).toEqual([...TRIBE_IDS].sort());
    for (const id of TRIBE_IDS) {
      expect(TRIBES[id].id).toBe(id);
      expect(TRIBES[id].loreId).toBe(LORE[id].id);
    }
  });
  it('keeps the older saved home indices and appends the Oshkora outposts', () => {
    expect(FOLK_HOMES.slice(0, 18).map(v => [v.name, v.x, v.y, v.r])).toEqual([
      ['Frostheim', 250, -350, 220], ['Gipfelwacht', -560, -1050, 185], ['Eisfurt', 1150, -880, 185],
      ['Drachenterrasse', 2330, -720, 200], ['Oshkora', 420, 2980, 280],
      ['Rabenhain', 2516, 644, 165], ['Nebelwacht', 2696, 1410, 165], ['Knochenufer', 2203, 1577, 165],
      ['Flussterrassen', 2750, -150, 150], ['Nebelpass', 2450, -1400, 110],
      ['Salzlagune', 600, 3800, 150], ['Hirten-Oase', -380, 2620, 110], ['Ockergrube', -550, 3600, 120], ['Akazienrast', 1350, 2850, 100],
      ['Kuba-Lichtung', 2350, 2850, 200], ['Mosi-Ufer', 1980, 3100, 130], ['Simbani', 2700, 2550, 140], ['Zambe-Kral', 2150, 3400, 110],
    ]);
    expect(exposedHomes).toBe(FOLK_HOMES);
    expect(artVillages).toBe(ARUUN_VILLAGES);
  });
  it('preserves every existing folk template home and spawn offset', () => {
    for (const t of NORDIC_FOLK) {
      const home = FOLK_HOMES[t.village];
      expect(t.x).toBe(home.x + t.dx);
      expect(t.y).toBe(home.y + t.dy);
      expect(villageTribe(t.village)).toBe(t.village >= 18 ? 'velka' : t.village >= 14 ? 'afrikaans' : t.village < 3 ? 'nordics' : t.village === 3 ? 'dragon' : t.village === 4 || t.village >= 10 ? 'oshkora' : t.village >= 8 ? 'dragon' : 'aruun');
    }
  });
  it('assigns existing villages once without equating culture and biome', () => {
    expect(VILLAGE_TRIBES).toEqual(['nordics', 'nordics', 'nordics', 'dragon', 'oshkora', 'aruun', 'aruun', 'aruun', 'dragon', 'dragon', 'oshkora', 'oshkora', 'oshkora', 'oshkora', 'afrikaans', 'afrikaans', 'afrikaans', 'afrikaans', 'velka', 'velka', 'velka', 'velka', 'velka']);
    expect(TRIBES.wenja.biomes).toEqual(['wenjaWest', 'wenjaEast']);
    expect(TRIBES.aruun.biomes).toEqual(['wenjaEast']);
    expect(TRIBES.oshkora.biomes).toEqual(['dry']);
    for (const id of TRIBE_IDS) for (const i of TRIBES[id].villages) expect(villageTribe(i)).toBe(id);
    expect(villageTribe(23)).toBeUndefined();
    expect(villageTribe(-1)).toBeUndefined();
    expect(tribeOfVillage(7)).toBe('aruun');
    expect(tribeOfVillage(9)).toBe('dragon');
    expect(tribeOfVillage(-1)).toBe('nordics');
  });
});