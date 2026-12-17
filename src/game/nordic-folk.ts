import type * as Phaser from 'phaser';
import w0 from '@/assets/nordic-people/nordic-w0.png.asset.json';
import w1 from '@/assets/nordic-people/nordic-w1.png.asset.json';
import w3 from '@/assets/nordic-people/nordic-w3.png.asset.json';
import wr from '@/assets/nordic-people/nordic-warrior.png.asset.json';
import dw0 from '@/assets/dragon-people/dragon-w0.png.asset.json';
import dw1 from '@/assets/dragon-people/dragon-w1.png.asset.json';
import dw2 from '@/assets/dragon-people/dragon-w2.png.asset.json';
import dw3 from '@/assets/dragon-people/dragon-w3.png.asset.json';
import dw4 from '@/assets/dragon-people/dragon-w4.png.asset.json';
import dw2b from '@/assets/dragon-people/dragon-w2-bare.png.asset.json';
import dw3b from '@/assets/dragon-people/dragon-w3-bare.png.asset.json';
import dw4b from '@/assets/dragon-people/dragon-w4-bare.png.asset.json';
import dm1 from '@/assets/dragon-people/dragon-m1.png.asset.json';
import dm2 from '@/assets/dragon-people/dragon-m2.png.asset.json';
import dm3 from '@/assets/dragon-people/dragon-m3.png.asset.json';
import sw0 from '@/assets/desert-people/desert-w0.png.asset.json';
import sw1 from '@/assets/desert-people/desert-w1.png.asset.json';
import sw2 from '@/assets/desert-people/desert-w2.png.asset.json';
import sw3 from '@/assets/desert-people/desert-w3.png.asset.json';
import sw4 from '@/assets/desert-people/desert-w4.png.asset.json';
import sm0 from '@/assets/desert-people/desert-m0.png.asset.json';
import sm1 from '@/assets/desert-people/desert-m1.png.asset.json';
import sm2 from '@/assets/desert-people/desert-m2.png.asset.json';
import { FOLK_HOMES } from './tribe-registry';
export { FOLK_HOMES } from './tribe-registry';
import { ARUUN_FOLK } from './aruun-folk';
import { JUNGLE_FOLK } from './jungle-folk';
import { VELKA_FOLK } from './velka-folk';
import { DRAGON_OUTPOST_PEOPLE } from './dragon-outposts';
import { OSHKORA_OUTPOST_PEOPLE } from './oshkora-outposts';
import { CAMP_YARD, inCampYard, isCampDestination } from './tribe';
import { pickWander, type WanderHome } from './wander';
import type { Captive } from './captives';
import { newFighter, type Fighter } from './combat';
import { CHAMPION_HP, CHAMPION_SCALE } from './raid';
import { corpseParts } from './corpse-art';
import { ATTACK_START, folkDeathFrame } from './folk-animation';
import { bareTex } from './wolf-fur';
import { corpsePoolScale } from './corpse-hits';
export { ATTACK_START, DEATH_START } from './folk-animation';

// Atlas: 0–7 idle, then `walk` frames per direction; captives add 8 surrender + 8 bound frames.
// Only blond Nordic atlases (w0, w1, w3, m0, m2) may spawn in Nordic villages.
const T = [
  { id: 'nordic-w0', url: w0.url, walk: 6, captive: true, village: 0, dx: -40, dy: 10 },
  { id: 'nordic-m0', tex: 'nordic-warrior', url: wr.url, walk: 6, captive: true, village: 0, dx: 50, dy: -20 },
  { id: 'nordic-w1', url: w1.url, walk: 6, captive: true, village: 0, dx: 10, dy: 50 },
  { id: 'nordic-m2-f', tex: 'nordic-warrior', url: wr.url, walk: 6, captive: true, village: 0, dx: 0, dy: -90 },
  { id: 'nordic-w3', url: w3.url, walk: 6, captive: true, village: 2, dx: -20, dy: 20 },
  { id: 'nordic-m2', tex: 'nordic-warrior', url: wr.url, walk: 6, captive: true, village: 2, dx: 30, dy: -10 },
  { id: 'nordic-w0-g', tex: 'nordic-w0', url: w0.url, walk: 6, captive: true, village: 1, dx: -60, dy: 30 },
  { id: 'nordic-m0-g', tex: 'nordic-warrior', url: wr.url, walk: 6, captive: true, village: 1, dx: 50, dy: 40 },
  { id: 'nordic-w1-g', tex: 'nordic-w1', url: w1.url, walk: 6, captive: true, village: 1, dx: 0, dy: -10 },
  { id: 'nordic-w3-g', tex: 'nordic-w3', url: w3.url, walk: 6, captive: true, village: 1, dx: 20, dy: 10 },
  { id: 'nordic-m2-g', tex: 'nordic-warrior', url: wr.url, walk: 6, captive: false, village: 1, dx: 0, dy: 80 },
  { id: 'nordic-m0-gw', tex: 'nordic-warrior', url: wr.url, walk: 6, captive: false, village: 1, dx: -30, dy: -50 },
  { id: 'nordic-w1-e', tex: 'nordic-w1', url: w1.url, walk: 6, captive: true, village: 2, dx: 0, dy: 50 },
  { id: 'nordic-m0-e', tex: 'nordic-warrior', url: wr.url, walk: 6, captive: true, village: 2, dx: -60, dy: -30 },
  { id: 'nordic-w0-e', tex: 'nordic-w0', url: w0.url, walk: 6, captive: true, village: 2, dx: 50, dy: 40 },
  { id: 'nordic-m2-e', tex: 'nordic-warrior', url: wr.url, walk: 6, captive: false, village: 2, dx: 0, dy: -80 },
  // Champions: extra blond warriors, one per village; only a finisher kills them.
  { id: 'champion-0', tex: 'nordic-warrior', url: wr.url, walk: 6, captive: false, village: 0, dx: 0, dy: -20, champion: true },
  { id: 'champion-1', tex: 'nordic-warrior', url: wr.url, walk: 6, captive: false, village: 1, dx: 0, dy: -20, champion: true },
  { id: 'champion-2', tex: 'nordic-warrior', url: wr.url, walk: 6, captive: false, village: 2, dx: 0, dy: -20, champion: true },
  // Dragon people (village 3 = Drachenterrasse): same atlas layout as the Nordic warrior; men and the
  // three wolf hunters (Yozora, Yuki, Kasumi; pelt atlas + `-bare` atlas) are armed warriors.
  { id: 'dragon-w0', url: dw0.url, walk: 6, captive: true, village: 3, dx: -40, dy: 40, death: true },
  { id: 'dragon-w1', url: dw1.url, walk: 6, captive: true, village: 3, dx: 40, dy: 40, death: true },
  { id: 'dragon-w2', url: dw2.url, bareUrl: dw2b.url, walk: 6, captive: true, village: 3, dx: -110, dy: 60, warrior: true },
  { id: 'dragon-w3', url: dw3.url, bareUrl: dw3b.url, walk: 6, captive: true, village: 3, dx: -40, dy: -30, warrior: true },
  { id: 'dragon-w4', url: dw4.url, bareUrl: dw4b.url, walk: 6, captive: true, village: 3, dx: -80, dy: 90, warrior: true },
  { id: 'dragon-m1', url: dm1.url, walk: 6, captive: true, village: 3, dx: 40, dy: -30, warrior: true },
  { id: 'dragon-m2', url: dm2.url, walk: 6, captive: false, village: 3, dx: 0, dy: 110, warrior: true },
  { id: 'dragon-m3', url: dm3.url, walk: 6, captive: true, village: 3, dx: 110, dy: 60, warrior: true },
  // Oshkora (village 4): desert goat herders and farmers; the three men carry spears.
  { id: 'desert-w0', url: sw0.url, walk: 6, captive: true, village: 4, dx: -60, dy: 10, death: true },
  { id: 'desert-w1', url: sw1.url, walk: 6, captive: true, village: 4, dx: 60, dy: 85, death: true },
  { id: 'desert-w2', url: sw2.url, walk: 6, captive: true, village: 4, dx: -20, dy: 70, death: true },
  { id: 'desert-w3', url: sw3.url, walk: 6, captive: true, village: 4, dx: -110, dy: 40, death: true },
  { id: 'desert-w4', url: sw4.url, walk: 6, captive: true, village: 4, dx: 90, dy: -20, death: true },
  { id: 'desert-m0', url: sm0.url, walk: 6, captive: false, village: 4, dx: 0, dy: -60, warrior: true },
  { id: 'desert-m1', url: sm1.url, walk: 6, captive: true, village: 4, dx: 110, dy: 60, warrior: true },
  { id: 'desert-m2', url: sm2.url, walk: 6, captive: true, village: 4, dx: -70, dy: -50, warrior: true },
] as const;
const DRAGON_URLS = { 'dragon-w0': dw0.url, 'dragon-w1': dw1.url, 'dragon-m1': dm1.url, 'dragon-m2': dm2.url, 'dragon-m3': dm3.url };
/** Outpost inhabitants reuse dragon atlases under their own identities. */
const OUTPOST_FOLK = DRAGON_OUTPOST_PEOPLE.map(p => ({ id: p.id, tex: p.look, url: DRAGON_URLS[p.look], walk: 6 as const, captive: p.captive, village: p.village, dx: p.dx, dy: p.dy,
  ...(p.female ? { death: true as const } : { warrior: true as const }) }));
const DESERT_URLS = { 'desert-m0': sm0.url, 'desert-m1': sm1.url, 'desert-m2': sm2.url, 'desert-w0': sw0.url, 'desert-w1': sw1.url, 'desert-w3': sw3.url };
const DESERT_OUTPOST_FOLK = OSHKORA_OUTPOST_PEOPLE.map(p => ({ id: p.id, tex: p.look, url: DESERT_URLS[p.look], walk: 6 as const, captive: p.captive, village: p.village, dx: p.dx, dy: p.dy,
  ...(p.female ? { death: true as const } : { warrior: true as const }) }));
export const NORDIC_FOLK = [...T, ...ARUUN_FOLK, ...OUTPOST_FOLK, ...DESERT_OUTPOST_FOLK, ...JUNGLE_FOLK, ...VELKA_FOLK].map(t => ({ ...t, tex: 'tex' in t ? t.tex : t.id, x: FOLK_HOMES[t.village].x + t.dx, y: FOLK_HOMES[t.village].y + t.dy }));
export type FolkTemplate = typeof NORDIC_FOLK[number];
export const isChampion = (t: FolkTemplate) => 'champion' in t;
/** Men are warriors: armed, fight to the death. Women gather and panic when the village is attacked. */
export const isWarrior = (t: FolkTemplate) => t.tex === 'nordic-warrior' || 'warrior' in t;
/** Nordic warriors have four death directions; dragon and desert inhabitants have all eight. */
export const hasDeath = (t: FolkTemplate) => isWarrior(t) || 'death' in t;
const deathStart = (f: Folk) => folkDeathFrame(f.facing, f.t.village >= 3);
const surrenderFrame = (t: FolkTemplate, f: number) => 8 + 8 * t.walk + f;
export const surrenderFrameOf = (f: Folk) => surrenderFrame(f.t, f.facing);
export const boundFrame = (t: FolkTemplate, f: number) => 16 + 8 * t.walk + f;

export type Folk = {
  corpseHits?: number;
  pool?: Phaser.GameObjects.Ellipse;
  /** Current look when it differs from the template (wolf hunters without pelt). Never saved. */
  tex?: string | undefined;
  beheaded?: boolean | undefined;
  headPosition?: { x: number; y: number } | undefined;
  headSprite?: Phaser.GameObjects.Image | undefined;
  deathClock?: number | undefined;
  skullTaken?: boolean | undefined;
  combat: Fighter;
  sprite: Phaser.Physics.Arcade.Sprite; t: FolkTemplate; c: Captive;
  facing: number; next: number; until: number; tx: number; ty: number; seed: number;
};

/** Texture key currently shown for this inhabitant. */
export const folkTex = (f: Folk) => f.tex ?? f.t.tex;

export function preloadFolk(scene: Phaser.Scene) {
  for (const t of NORDIC_FOLK.filter((t, i, a) => a.findIndex(o => o.tex === t.tex) === i)) {
    scene.load.spritesheet(t.tex, t.url, { frameWidth: 32, frameHeight: 32 });
    if ('bareUrl' in t) scene.load.spritesheet(bareTex(t.tex), t.bareUrl, { frameWidth: 32, frameHeight: 32 });
  }
}

function createFolkAnims(scene: Phaser.Scene, t: FolkTemplate, tex: string) {
  if (scene.anims.exists(`${tex}-walk-0`)) return;
  for (let d = 0; d < 8; d++) {
    const s = 8 + d * t.walk;
    scene.anims.create({ key: `${tex}-walk-${d}`, frames: scene.anims.generateFrameNumbers(tex, { start: s, end: s + t.walk - 1 }), frameRate: 8, repeat: -1 });
    if (isWarrior(t)) scene.anims.create({ key: `${tex}-attack-${d}`, frames: scene.anims.generateFrameNumbers(tex, { start: ATTACK_START + d * 9, end: ATTACK_START + d * 9 + 8 }), frameRate: 18, repeat: 0 });
  }
}

export function createFolk(scene: Phaser.Scene, obstacles: Phaser.Physics.Arcade.StaticGroup): Folk[] {
  return NORDIC_FOLK.map((t, i) => {
    createFolkAnims(scene, t, t.tex);
    if ('bareUrl' in t) createFolkAnims(scene, t, bareTex(t.tex));
    const sprite = scene.physics.add.sprite(t.x, t.y, t.tex, 2).setSize(10, 7).setOffset(11, 23).setDepth(t.y).setPushable(false);
    if (isChampion(t)) sprite.setScale(CHAMPION_SCALE).setTint(0xffe6c0);
    scene.physics.add.collider(sprite, obstacles);
    return { sprite, t, combat: newFighter(isChampion(t) ? CHAMPION_HP : undefined), c: { id: t.id, state: 'free', x: t.x, y: t.y }, facing: 2, next: scene.time.now + 800 + i * 300, until: 0, tx: t.x, ty: t.y, seed: 977 + i * 151 };
  });
}

/** A dark pool stays under every corpse for as long as the body lies there. */
function corpseBlood(f: Folk) {
  const sc = f.sprite.scene;
  if (!f.pool?.active) f.pool = sc.add.ellipse(f.sprite.x + 2, f.sprite.y + 9, 22, 9, 0x5a0606, 0.8).setScale(corpsePoolScale(f.corpseHits ?? 0));
  f.pool.setPosition(f.sprite.x + 2, f.sprite.y + 9).setDepth(f.sprite.depth - 2).setVisible(f.sprite.visible);
}
/** Plays the death fall once, then poseFolk keeps the last frame. */
export function dieFolk(f: Folk) {
  poseFolk(f);
  if (f.beheaded || !hasDeath(f.t)) return;
  const sc = f.sprite.scene, st = deathStart(f), key = `${folkTex(f)}-death-${st}`;
  if (!sc.anims.exists(key)) sc.anims.create({ key, frames: sc.anims.generateFrameNumbers(folkTex(f), { start: st, end: st + 6 }), frameRate: 10, repeat: 0 });
  f.sprite.play(key);
}
/** Re-applies the visible pose after a state change. */
export function poseFolk(f: Folk) {
  const s = f.sprite; s.anims.stop(); s.setVelocity(0, 0);
  const body = s.body as Phaser.Physics.Arcade.Body;
  body.enable = f.c.state !== 'carried' && f.combat.phase === 'ready';
  s.setVisible(f.c.state !== 'carried');
  s.setAngle(0);
  s.setCrop();
  if (f.combat.phase === 'dead' && f.beheaded) {
    const art = corpseParts(s.scene, folkTex(f));
    if (art) {
      s.setTexture(art.bodyKey).setDepth(s.y - 4);
      corpseBlood(f);
      if (f.headPosition && !f.skullTaken && !f.headSprite?.active) {
        f.headSprite = s.scene.add.image(f.headPosition.x, f.headPosition.y, art.headKey).setScale(s.scaleX, s.scaleY).setDepth(f.headPosition.y);
      }
      return;
    }
  }
  if (s.texture.key !== folkTex(f)) s.setTexture(folkTex(f));
  if (f.combat.phase !== 'dead') {
    f.beheaded = false; f.headPosition = undefined; f.deathClock = undefined; f.skullTaken = undefined;
    f.headSprite?.destroy(); f.headSprite = undefined;
  }
  if (f.combat.phase === 'dead' && hasDeath(f.t)) {
    s.setFrame(deathStart(f) + 6).setDepth(s.y - 4);
    corpseBlood(f); return;
  }
  if (f.combat.phase === 'dead') corpseBlood(f); else (f as Folk & { pool?: Phaser.GameObjects.Ellipse }).pool?.destroy();
  if (f.combat.phase !== 'ready') {
    // Use this inhabitant's own lying pose; templates without it fall sideways, never borrow another ethnicity.
    const frame = boundFrame(f.t, 0);
    if (s.texture.has(String(frame))) s.setFrame(frame);
    else s.setFrame(f.facing).setAngle(90);
    s.setDepth(s.y);
    return;
  }
  if (f.c.state === 'surrender') s.setFrame(surrenderFrame(f.t, f.facing));
  else if (f.c.state === 'bound') s.setFrame(boundFrame(f.t, 0));
  else s.setFrame(f.facing);
  if (f.c.state === 'bound' || f.c.state === 'camp') s.setPosition(f.c.x, f.c.y);
  s.setDepth(s.y);
}

export function tickFolk(folk: Folk[], obstacles: Phaser.Physics.Arcade.StaticGroup | undefined, time: number, stopped: boolean, controlled: ReadonlySet<string> = new Set(), gather?: { x: number; y: number }) {
  for (const f of folk) {
    if (controlled.has(f.c.id)) { f.next = time + 600; continue; }
    if (f.combat.phase !== 'ready') continue;
    if (f.c.state !== 'free' && f.c.state !== 'camp') continue;
    const s = f.sprite, v = FOLK_HOMES[f.t.village];
    const home: WanderHome = f.c.state === 'camp'
      ? { allowed: isCampDestination, within: inCampYard, cx: CAMP_YARD.cx, cy: CAMP_YARD.cy }
      : { allowed: (x, y) => Math.hypot(x - v.x, y - v.y) < v.r * 0.6, within: (x, y) => Math.hypot(x - v.x, y - v.y) < v.r * 0.6, cx: v.x, cy: v.y };
    const clear = (x: number, y: number) => !obstacles?.getChildren().some(o => {
      const b = (o as Phaser.Physics.Arcade.Sprite).body;
      return b && x + 6 > b.x && x - 6 < b.x + b.width && y + 15 > b.y && y + 5 < b.y + b.height;
    });
    const rnd = () => { f.seed = f.seed * 16807 % 2147483647; return f.seed / 2147483647; };
    if (stopped) { s.setVelocity(0, 0); s.anims.stop(); s.setFrame(f.facing); f.next = time + 600; continue; }
    if (time > f.next) {
      // Abendfeuer: integrated camp members join the ring at the fire like the Wenja do.
      const atFire = gather && f.c.state === 'camp';
      const target = atFire ? pickWander(s.x, s.y, { ...home, within: (x, y) => Math.hypot(x - gather.x, y - gather.y) < 70, cx: gather.x, cy: gather.y + 26 }, clear, rnd, 46, 34) : pickWander(s.x, s.y, home, clear, rnd, 110, 90);
      f.tx = target.x; f.ty = target.y;
      f.until = time + 3200; f.next = time + 4500 + rnd() * 2500;
    }
    const dx = f.tx - s.x, dy = f.ty - s.y, d = Math.hypot(dx, dy);
    const b = s.body as Phaser.Physics.Arcade.Body;
    if (time < f.until && d > 4 && !b.blocked.none) f.until = 0;
    if (time < f.until && d > 4) {
      s.setVelocity(dx / d * 18, dy / d * 18);
      f.facing = (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8;
      s.play(`${folkTex(f)}-walk-${f.facing}`, true);
    } else { s.setVelocity(0, 0); s.anims.stop(); s.setFrame(f.facing); }
    s.setDepth(s.y);
  }
}
