import { describe, expect, it } from 'vitest';
import { BANNER_COOLDOWN_MS, BANNER_SETTLE_MS, newBannerState, stepBanner, territoryAt, type BannerState, type Territory } from '@/game/territory';
import { TRIBE_IDS } from '@/game/tribe-registry';
import { BIOME_TRIBE, TRIBE_SEAT } from '@/game/territory';
import { biomeAt } from '@/game/biomes';
import { onLand } from '@/game/coast';

/** Stand in one place long enough for the border to count. */
function settle(state: BannerState, here: Territory, now: number) {
  const first = stepBanner(state, here, now);
  return stepBanner(first.state, here, now + BANNER_SETTLE_MS);
}

describe('Stammesgebiete', () => {
  it('setzt jedes Kartenwappen auf festes Land im eigenen Gebiet', () => {
    for (const tribe of TRIBE_IDS) {
      const seat = TRIBE_SEAT[tribe];
      expect(onLand(seat.x, seat.y, 150), tribe).toBe(true);
      expect(BIOME_TRIBE[biomeAt(seat.x, seat.y)], tribe).toBe(tribe);
    }
  });

  it('ordnet jedem Volk ein Land zu', () => {
    expect(new Set(Object.values(BIOME_TRIBE))).toEqual(new Set(TRIBE_IDS));
    expect(territoryAt('velka', 'Tundra der Velka')).toEqual({ tribe: 'velka', place: 'Tundra der Velka', village: false });
    expect(territoryAt('wenjaEast', 'Flussufer').tribe).toBe('aruun');
  });

  it('erkennt Dörfer und das eigene Lager am Namen', () => {
    expect(territoryAt('velka', 'Velgrad')).toEqual({ tribe: 'velka', place: 'Velgrad', village: true });
    expect(territoryAt('dry', 'Oshkora')).toEqual({ tribe: 'oshkora', place: 'Oshkora', village: true });
    expect(territoryAt('wenjaWest', 'Höhlenlager')).toEqual({ tribe: 'wenja', place: 'Höhlenlager', village: true });
  });

  it('zeigt das Banner erst nach kurzem Verweilen hinter der Grenze', () => {
    const land = territoryAt('nordics', 'Schneegebirge der Nordics');
    const first = stepBanner(newBannerState(), land, 0);
    expect(first.show).toBeNull();
    expect(stepBanner(first.state, land, BANNER_SETTLE_MS - 1).show).toBeNull();
    expect(stepBanner(first.state, land, BANNER_SETTLE_MS).show).toEqual(land);
  });

  it('meldet ein Dorf beim Betreten, aber nicht das Verlassen ins selbe Land', () => {
    const land = territoryAt('velka', 'Tundra der Velka');
    const village = territoryAt('velka', 'Velgrad');
    const a = settle(newBannerState(), land, 0);
    const b = settle(a.state, village, 10_000);
    expect(b.show).toEqual(village);
    const c = settle(b.state, land, 20_000);
    expect(c.show).toBeNull();
  });

  it('hält jedes Dorf volle zwölf Minuten ruhig, ohne neue Orte zu unterdrücken', () => {
    expect(BANNER_COOLDOWN_MS).toBe(12 * 60 * 1000);
    const village = territoryAt('velka', 'Velgrad');
    const land = territoryAt('velka', 'Tundra der Velka');
    const first = settle(newBannerState(), village, 0);
    const left = settle(first.state, land, 10_000);
    const early = settle(left.state, village, 600_000);
    expect(early.show).toBeNull();
    const neighbor = settle(early.state, territoryAt('velka', 'Ledenez'), 610_000);
    expect(neighbor.show?.place).toBe('Ledenez');
    const before = settle(neighbor.state, village, 720_000 - 1);
    expect(before.show).toBeNull();
    // The first announcement was at 1200 ms: exactly twelve minutes later is 721200 ms.
    expect(settle(neighbor.state, village, 720_000).show).toEqual(village);
  });

  it('wiederholt dasselbe Gebiet erst nach der Wartezeit', () => {
    const home = territoryAt('wenjaWest', 'Westliches Grünes Tal der Wenja');
    const north = territoryAt('nordics', 'Schneegebirge der Nordics');
    const a = settle(newBannerState(), north, 0);
    const b = settle(a.state, home, 10_000);
    expect(b.show).toEqual(home);
    const soon = settle(b.state, north, 20_000);
    expect(soon.show).toBeNull();
    const back = settle(soon.state, home, 30_000);
    const later = settle(back.state, north, BANNER_SETTLE_MS + BANNER_COOLDOWN_MS + 1);
    expect(later.show).toEqual(north);
  });
});
