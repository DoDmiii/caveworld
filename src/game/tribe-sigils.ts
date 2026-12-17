// Uploaded tribal crests (white background removed, pixels otherwise untouched), shared by notebook and arrival banner.
import wenja from '@/assets/sigils/wenja.png.asset.json';
import nordics from '@/assets/sigils/nordics.png.asset.json';
import dragon from '@/assets/sigils/dragon.png.asset.json';
import oshkora from '@/assets/sigils/oshkora.png.asset.json';
import aruun from '@/assets/sigils/aruun.png.asset.json';
import velka from '@/assets/sigils/velka.png.asset.json';
import afrikaans from '@/assets/sigils/afrikaans.png.asset.json';
import type { TribeId } from './tribe-registry';

export const TRIBE_SIGIL: Record<TribeId, string> = {
  wenja: wenja.url,
  nordics: nordics.url,
  dragon: dragon.url,
  oshkora: oshkora.url,
  aruun: aruun.url,
  velka: velka.url,
  afrikaans: afrikaans.url,
};
