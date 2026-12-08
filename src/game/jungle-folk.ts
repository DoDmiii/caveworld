/** Six shared uploaded atlases, with independent inhabitants and ordinary folk animation slots. */
import m0 from '@/assets/jungle-people/jungle-m0.png.asset.json';
import m1 from '@/assets/jungle-people/jungle-m1.png.asset.json';
import m2 from '@/assets/jungle-people/jungle-m2.png.asset.json';
import w0 from '@/assets/jungle-people/jungle-w0.png.asset.json';
import w1 from '@/assets/jungle-people/jungle-w1.png.asset.json';
import w2 from '@/assets/jungle-people/jungle-w2.png.asset.json';
import { JUNGLE_PEOPLE } from './jungle-people';
const URLS = { 'jungle-m0': m0.url, 'jungle-m1': m1.url, 'jungle-m2': m2.url, 'jungle-w0': w0.url, 'jungle-w1': w1.url, 'jungle-w2': w2.url };
export const JUNGLE_FOLK = JUNGLE_PEOPLE.map(p => ({ id: p.id, tex: p.look, url: URLS[p.look], walk: 6 as const, captive: p.captive,
  village: p.village, dx: p.dx, dy: p.dy, sleep: true as const, ...(p.female ? { death: true as const } : { warrior: true as const }) }));