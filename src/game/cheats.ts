// Engine-free parser for the cheat console, so commands can grow without touching the HUD or the engine.
import { WEATHER, type Weather } from './weather';
import { SEASON, type Season } from './seasons';

export type Cheat =
  | { kind: 'fly'; on: boolean }
  | { kind: 'raid' }
  | { kind: 'tp'; x: number; y: number }
  | { kind: 'weather'; weather: Weather | null }
  | { kind: 'time'; minutes: number }
  | { kind: 'season'; season: Season | null }
  | { kind: 'day'; days: number };

export const CHEAT_HELP = 'fly / walk / raid / tp x y / wetter regen|auto / zeit 18:30 / jahreszeit winter|auto / tag +3';

const WEATHER_WORDS: Record<string, Weather> = {
  klar: 'clear', clear: 'clear', sonne: 'clear', regen: 'rain', rain: 'rain', gewitter: 'thunder', thunder: 'thunder',
  schnee: 'snow', snow: 'snow', blizzard: 'blizzard', schneesturm: 'blizzard', hitze: 'heat', gluthitze: 'heat', heat: 'heat',
  staubsturm: 'sandstorm', sandsturm: 'sandstorm', sandstorm: 'sandstorm',
};
const SEASON_WORDS: Record<string, Season> = {
  'frühling': 'spring', fruehling: 'spring', spring: 'spring', sommer: 'summer', summer: 'summer',
  herbst: 'autumn', autumn: 'autumn', winter: 'winter',
};
const TIME_WORDS: Record<string, number> = {
  morgen: 7 * 60, sonnenaufgang: 6 * 60, mittag: 12 * 60, tag: 12 * 60, abend: 19 * 60, 'dämmerung': 20 * 60, nacht: 23 * 60, mitternacht: 0,
};

export function parseCheat(raw: string): Cheat | null {
  const [cmd = '', a = '', b = ''] = raw.trim().toLowerCase().split(/\s+/);
  if (cmd === 'fly') return { kind: 'fly', on: true };
  if (cmd === 'walk') return { kind: 'fly', on: false };
  if (cmd === 'raid') return { kind: 'raid' };
  if (cmd === 'tp' && /^-?\d+$/.test(a) && /^-?\d+$/.test(b)) return { kind: 'tp', x: Number(a), y: Number(b) };
  if (cmd === 'wetter' || cmd === 'weather') {
    if (a === 'auto') return { kind: 'weather', weather: null };
    const w = WEATHER_WORDS[a];
    return w ? { kind: 'weather', weather: w } : null;
  }
  if (cmd === 'jahreszeit' || cmd === 'season') {
    if (a === 'auto') return { kind: 'season', season: null };
    const s = SEASON_WORDS[a];
    return s ? { kind: 'season', season: s } : null;
  }
  if (cmd === 'zeit' || cmd === 'time') {
    const word = TIME_WORDS[a];
    if (word !== undefined) return { kind: 'time', minutes: word };
    const m = /^(\d{1,2})(?::(\d{2}))?$/.exec(a);
    if (!m) return null;
    const h = Number(m[1]), min = Number(m[2] ?? 0);
    return h < 24 && min < 60 ? { kind: 'time', minutes: h * 60 + min } : null;
  }
  if (cmd === 'tag' || cmd === 'day') {
    const m = /^\+?(\d{1,3})$/.exec(a);
    return m && Number(m[1]) > 0 ? { kind: 'day', days: Number(m[1]) } : null;
  }
  return null;
}

/** Minutes to add so the clock next shows `minutes` o'clock; the clock never runs backwards. */
export const minutesUntil = (minutesOfDay: number, target: number) => (((target - minutesOfDay) % 1440) + 1440) % 1440;

export function cheatMessage(c: Cheat): string {
  switch (c.kind) {
    case 'fly': return c.on ? 'Fliegen an' : 'Normal laufen';
    case 'raid': return 'Rachetrupp losgeschickt';
    case 'tp': return `Teleport nach ${c.x} ${c.y}`;
    case 'weather': return c.weather ? `Wetter: ${WEATHER[c.weather].name}` : 'Wetter wieder natürlich';
    case 'time': return `Uhrzeit: ${String(Math.floor(c.minutes / 60)).padStart(2, '0')}:${String(c.minutes % 60).padStart(2, '0')}`;
    case 'season': return c.season ? `Jahreszeit: ${SEASON[c.season].name}` : 'Jahreszeit wieder nach Kalender';
    case 'day': return `${c.days} ${c.days === 1 ? 'Tag' : 'Tage'} vorgespult`;
  }
}
