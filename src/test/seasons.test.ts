import { describe, it, expect, afterEach } from 'vitest';
import { SEASON_DAYS, seasonAt, seasonInfo, seasonTemp, berryYield, snowOnGround, seasonPrice, setSeasonOverride, SEASON_FORAGE } from '@/game/seasons';
import { weatherAt, weatherTable, setWeatherOverride, WEATHER_SPAN } from '@/game/weather';
import { wareValue, quoteTrade } from '@/game/trade';
import { parseCheat, minutesUntil } from '@/game/cheats';

const DAY = 1440;
afterEach(() => { setSeasonOverride(null); setWeatherOverride(null); });

describe('Jahreszeiten', () => {
  it('jede Jahreszeit dauert 6 Spieltage, das Spiel beginnt im Frühling', () => {
    expect(SEASON_DAYS).toBe(6);
    expect(seasonAt(504)).toBe('spring');
    expect(seasonAt(5 * DAY + 1439)).toBe('spring');
    expect(seasonAt(6 * DAY)).toBe('summer');
    expect(seasonAt(12 * DAY)).toBe('autumn');
    expect(seasonAt(18 * DAY)).toBe('winter');
    expect(seasonAt(24 * DAY)).toBe('spring');
    expect(seasonInfo(19 * DAY)).toEqual({ season: 'winter', day: 2, year: 1 });
  });
  it('der Winter ist im Tal bitterkalt, im Dschungel kaum spürbar', () => {
    expect(seasonTemp('winter', 'wenjaWest')).toBeLessThan(-10);
    expect(seasonTemp('winter', 'jungle')).toBeGreaterThan(-5);
    expect(seasonTemp('spring', 'wenjaWest')).toBe(0);
  });
  it('im Winter schneit es im Tal, aber nie in Wüste oder Dschungel', () => {
    expect(snowOnGround('winter', 'wenjaWest')).toBe(true);
    expect(snowOnGround('winter', 'dry')).toBe(false);
    expect(snowOnGround('winter', 'jungle')).toBe(false);
    expect(weatherTable('temperate', 'winter').map(([w]) => w)).toContain('snow');
    for (let i = 0; i < 300; i++) {
      expect(['clear', 'rain', 'thunder']).toContain(weatherAt('tropic', i * WEATHER_SPAN));
      expect(['clear', 'heat', 'sandstorm']).toContain(weatherAt('dry', i * WEATHER_SPAN));
    }
    for (let i = 0; i < 18; i++) expect(['clear', 'snow', 'blizzard']).toContain(weatherAt('temperate', 18 * DAY + i * WEATHER_SPAN));
  });
  it('Sträucher sind im Winter kahl und tragen im Sommer doppelt', () => {
    expect(berryYield('winter', 'wenjaWest')).toBe(0);
    expect(berryYield('summer', 'wenjaWest')).toBe(2);
    expect(berryYield('winter', 'jungle')).toBe(1);
    expect(SEASON_FORAGE.winter).toBeLessThan(1);
  });
  it('im Winter steigen Pelze, Salz und Brennholz im Tauschwert', () => {
    expect(seasonPrice('winterFur', 'winter')).toBeGreaterThan(1);
    expect(wareValue('salt', 'nordics', 'winter')).toBeGreaterThan(wareValue('salt', 'nordics'));
    expect(wareValue('jade', 'dragon', 'winter')).toBe(wareValue('jade', 'dragon'));
    expect(quoteTrade({ wood: 2 }, { flint: 2 }, 'wenja', false, 'winter').accepted).toBe(true);
    expect(quoteTrade({ wood: 2 }, { flint: 2 }, 'wenja').accepted).toBe(false);
  });
});

describe('Cheat-Eingabe', () => {
  it('versteht Wetter, Uhrzeit, Jahreszeit und Tage', () => {
    expect(parseCheat('wetter regen')).toEqual({ kind: 'weather', weather: 'rain' });
    expect(parseCheat('Wetter auto')).toEqual({ kind: 'weather', weather: null });
    expect(parseCheat('zeit 18:30')).toEqual({ kind: 'time', minutes: 1110 });
    expect(parseCheat('zeit nacht')).toEqual({ kind: 'time', minutes: 1380 });
    expect(parseCheat('jahreszeit winter')).toEqual({ kind: 'season', season: 'winter' });
    expect(parseCheat('tag +3')).toEqual({ kind: 'day', days: 3 });
    expect(parseCheat('fly')).toEqual({ kind: 'fly', on: true });
    expect(parseCheat('tp 100 -20')).toEqual({ kind: 'tp', x: 100, y: -20 });
    expect(parseCheat('zeit 25')).toBeNull();
    expect(parseCheat('wetter lava')).toBeNull();
  });
  it('die Uhr läuft beim Stellen nie rückwärts', () => {
    expect(minutesUntil(600, 720)).toBe(120);
    expect(minutesUntil(720, 600)).toBe(1320);
    expect(minutesUntil(600, 600)).toBe(0);
  });
  it('erzwungenes Wetter und erzwungene Jahreszeit gelten sofort und lassen sich zurücknehmen', () => {
    setWeatherOverride('blizzard');
    expect(weatherAt('dry', 504)).toBe('blizzard');
    setWeatherOverride(null);
    expect(weatherAt('temperate', 504)).toBe('clear');
    setSeasonOverride('winter');
    expect(seasonAt(504)).toBe('winter');
    setSeasonOverride(null);
    expect(seasonAt(504)).toBe('spring');
  });
});
