/** Ten shared uploaded Velka atlases in the ordinary folk slots (sleep at 200); the elder look has no attack row and stays unarmed. */
import m0 from '@/assets/velka-people/velka-m0.png.asset.json';
import m1 from '@/assets/velka-people/velka-m1.png.asset.json';
import m2 from '@/assets/velka-people/velka-m2.png.asset.json';
import m3 from '@/assets/velka-people/velka-m3.png.asset.json';
import m4 from '@/assets/velka-people/velka-m4.png.asset.json';
import m5 from '@/assets/velka-people/velka-m5.png.asset.json';
import w0 from '@/assets/velka-people/velka-w0.png.asset.json';
import w1 from '@/assets/velka-people/velka-w1.png.asset.json';
import w2 from '@/assets/velka-people/velka-w2.png.asset.json';
import w3 from '@/assets/velka-people/velka-w3.png.asset.json';
import { VELKA_PEOPLE, velkaVillage, type VelkaLook } from './velka-people';
const URLS: Record<VelkaLook, string> = { 'velka-m0': m0.url, 'velka-m1': m1.url, 'velka-m2': m2.url, 'velka-m3': m3.url, 'velka-m4': m4.url, 'velka-m5': m5.url,
  'velka-w0': w0.url, 'velka-w1': w1.url, 'velka-w2': w2.url, 'velka-w3': w3.url };
/** The staff-bearing elder was uploaded without an attack animation. */
export const VELKA_UNARMED: VelkaLook = 'velka-m2';
export const VELKA_FOLK = VELKA_PEOPLE.map(p => ({ id: p.id, tex: p.look, url: URLS[p.look], walk: 6 as const, captive: p.captive,
  village: velkaVillage(p), dx: p.dx, dy: p.dy, sleep: true as const, ...(p.female || p.look === VELKA_UNARMED ? { death: true as const } : { warrior: true as const }) }));
