import type * as Phaser from 'phaser';
import nordicBoy from '@/assets/children/child-nordic-boy.png.asset.json';
import nordicGirl from '@/assets/children/child-nordic-girl.png.asset.json';
import wenjaBoy from '@/assets/children/child-wenja-boy.png.asset.json';
import wenjaGirl from '@/assets/children/child-wenja-girl.png.asset.json';
import dragonBoy from '@/assets/children/child-dragon-boy.png.asset.json';
import dragonGirl from '@/assets/children/child-dragon-girl.png.asset.json';
import dragonGirl2 from '@/assets/children/child-dragon-girl-2.png.asset.json';
import aruunBoy from '@/assets/children/child-aruun-boy.png.asset.json';
import aruunGirl from '@/assets/children/child-aruun-girl.png.asset.json';
import oshkoraBoy from '@/assets/children/child-oshkora-boy.png.asset.json';
import oshkoraGirl from '@/assets/children/child-oshkora-girl.png.asset.json';
import velkaBoy from '@/assets/children/child-velka-boy.png.asset.json';
import velkaGirl from '@/assets/children/child-velka-girl.png.asset.json';
import afrikaansBoy from '@/assets/children/child-afrikaans-boy.png.asset.json';
import afrikaansGirl from '@/assets/children/child-afrikaans-girl.png.asset.json';
import { childPoseFrame, CHILD_SPEED, CHILD_WALKS, CHILD_WALK_FRAMES, CHILD_FRAMES, CHILD_DEATHS, CHILD_DEATH_FRAMES, HOME_RADIUS, NAME_RADIUS, childAnchor, childDeathFrame, childLook, type ChildLook } from './children';
import { FOLK_HOMES, type Folk } from './nordic-folk';
import type { Child } from './reproduction';
import { childPose, shouldKneel, type ChildPose } from './child-life';

// Every atlas starts with idle E,SE,S,SW,W,NW,N,NE, followed by eight walking rows.
const URLS: Record<ChildLook, string> = {
  'nordic-boy': nordicBoy.url, 'nordic-girl': nordicGirl.url, 'wenja-boy': wenjaBoy.url,
  'wenja-girl': wenjaGirl.url, 'dragon-boy': dragonBoy.url, 'dragon-girl': dragonGirl.url,
  'dragon-girl-2': dragonGirl2.url, 'aruun-boy': aruunBoy.url, 'aruun-girl': aruunGirl.url,
  'oshkora-boy': oshkoraBoy.url, 'oshkora-girl': oshkoraGirl.url,
  'velka-boy': velkaBoy.url, 'velka-girl': velkaGirl.url, 'afrikaans-boy': afrikaansBoy.url, 'afrikaans-girl': afrikaansGirl.url,
};
/** Child feet sit 7 px below the sprite centre; adults' 14 px – shift so both stand on the same line. */
const FEET = 7;

export type Kid = { pose?: ChildPose; shownPose?: ChildPose; c: Child; look: ChildLook; sprite: Phaser.GameObjects.Sprite; label: Phaser.GameObjects.Text; facing: number; tx: number; ty: number; next: number; until: number; seed: number };

export function preloadChildren(scene: Phaser.Scene) {
  for (const k of Object.keys(URLS) as ChildLook[]) scene.load.spritesheet(`child-${k}`, URLS[k], { frameWidth: CHILD_FRAMES[k], frameHeight: CHILD_FRAMES[k] });
}

function makeKid(scene: Phaser.Scene, c: Child, x: number, y: number, i: number): Kid | undefined {
  const look = childLook(c);
  if (!look) return undefined;
  const tex = `child-${look}`;
  if (CHILD_WALKS[look] && !scene.anims.exists(`${tex}-walk-0`)) for (let d = 0; d < 8; d++) {
    const s = 8 + d * CHILD_WALK_FRAMES;
    scene.anims.create({ key: `${tex}-walk-${d}`, frames: scene.anims.generateFrameNumbers(tex, { start: s, end: s + CHILD_WALK_FRAMES - 1 }), frameRate: 10, repeat: -1 });
  }
  const sprite = scene.add.sprite(x, y + FEET, tex, 2).setDepth(y);
  const label = scene.add.text(x, y - 10, c.name, { fontFamily: 'monospace', fontSize: '8px', color: '#fff3c4', stroke: '#1c1712', strokeThickness: 3 }).setOrigin(0.5, 1).setResolution(3).setVisible(false);
  return { c, look, sprite, label, facing: 2, tx: x, ty: y, next: scene.time.now + 500 + i * 250, until: 0, seed: 4111 + i * 97 };
}

function motherOf(folk: Folk[], id: string) {
  const f = folk.find(o => o.c.id === id);
  if (!f) return undefined;
  const st = f.c.state === 'free' ? 'free' as const : f.c.state === 'camp' ? 'camp' as const : 'other' as const;
  return { f, spot: { x: f.sprite.x, y: f.sprite.y, state: st, alive: f.combat.phase !== 'dead' } };
}

/** Adds sprites for newly born children and removes ones no longer in the state. */
export function syncChildren(scene: Phaser.Scene, kids: Kid[], children: readonly Child[], folk: Folk[]): Kid[] {
  const keep = kids.filter(k => { const ok = children.some(c => c.id === k.c.id); if (!ok) { k.sprite.destroy(); k.label.destroy(); } return ok; });
  children.forEach((c, i) => {
    if (keep.some(k => k.c.id === c.id)) return;
    const m = motherOf(folk, c.mother), home = FOLK_HOMES[m?.f.t.village ?? 0];
    const a = childAnchor(m?.spot, home);
    // Tied-up, adopted or dead children reappear where they were left.
    const kid = c.fate && c.x !== undefined && c.y !== undefined ? makeKid(scene, c, c.x, c.y, i) : makeKid(scene, c, a.x + ((i * 13) % 20) - 10, a.y + 12, i);
    if (kid) keep.push(kid);
  });
  return keep;
}

export type ChildWorld = { night: boolean; indoors: (id: string) => boolean; camp: { x: number; y: number } };

/** Uploaded death and pose rows show for real; looks without kneel/bound/sleep rows keep the restrained pose fallback. */
function showPose(k: Kid, pose: ChildPose, player: { x: number; y: number }) {
  const s = k.sprite;
  s.setVisible(pose !== 'hidden').setAngle(0).setScale(1).clearTint().setAlpha(1);
  // Looks with uploaded kneel/bound/sleep rows show them unaltered; older looks keep the tilt/tint stand-in.
  const drawn = pose === 'kneel' || pose === 'bound' || pose === 'sleep' ? childPoseFrame(k.look, pose, k.facing) : undefined;
  if (drawn !== undefined) { if (pose === 'sleep') s.setTint(0xb8c0d8); }
  else if (pose === 'kneel') s.setScale(1, 0.78);
  else if (pose === 'bound') s.setScale(1, 0.78).setTint(0xc8b898);
  else if (pose === 'sleep') s.setAngle(90).setTint(0xb8c0d8);
  else if (pose === 'dead' && !CHILD_DEATHS[k.look]) s.setAngle(90).setTint(0x9a5a50);
  if (k.c.fate === 'carried') { if (drawn === undefined) s.setAngle(90).setScale(1, 0.78).setTint(0xc8b898); s.setPosition(player.x, player.y - 12).setDepth(player.y + 1); }
}

function showDeath(k: Kid, replay: boolean, stopped: boolean) {
  const s = k.sprite, tex = `child-${k.look}`, key = `${tex}-death-${k.facing}`;
  if (!s.scene.anims.exists(key)) s.scene.anims.create({ key, frames: s.scene.anims.generateFrameNumbers(tex, { start: childDeathFrame(k.facing, 0), end: childDeathFrame(k.facing, CHILD_DEATH_FRAMES - 1) }), frameRate: 10, repeat: 0 });
  if (replay && !stopped) s.play(key);
  else if (!s.anims.isPlaying || stopped) { s.anims.stop(); s.setFrame(childDeathFrame(k.facing)); }
}

export function tickChildren(kids: Kid[], folk: Folk[], obstacles: Phaser.Physics.Arcade.StaticGroup | undefined, time: number, dt: number, stopped: boolean, player: { x: number; y: number }, world?: ChildWorld) {
  // Only the nearest child within reach shows its name, so names never stack.
  let nearest: Kid | undefined, best = NAME_RADIUS;
  for (const k of kids) { if (k.pose === 'hidden') continue; const d = Math.hypot(player.x - k.sprite.x, player.y - (k.sprite.y - FEET)); if (d < best) { best = d; nearest = k; } }
  for (const k of kids) {
    const s = k.sprite, x = s.x, y = s.y - FEET;
    k.label.setVisible(k === nearest && k.pose !== 'hidden' && k.c.fate !== 'carried').setPosition(x, y - 1).setDepth(y + 3000);
    const m = motherOf(folk, k.c.mother), home = FOLK_HOMES[m?.f.t.village ?? 0];
    // An orphaned child, or one whose mother was taken, drops to its knees when the player comes close.
    if (!stopped && m && !k.c.fate && shouldKneel(k.c, { alive: m.spot.alive, free: m.spot.state !== 'other' }, false) && Math.hypot(player.x - x, player.y - y) < 40) { k.c.fate = 'kneel'; k.c.x = Math.round(x); k.c.y = Math.round(y); }
    const pose = childPose(k.c, { night: !!world?.night, motherIndoors: !!m && !!world?.indoors(m.f.c.id), moving: time < k.until });
    const replay = k.shownPose !== pose;
    k.pose = pose; k.shownPose = pose;
    if (pose !== 'walk' && pose !== 'idle') {
      showPose(k, pose, player);
      if (pose === 'dead' && CHILD_DEATHS[k.look]) showDeath(k, replay, stopped);
      else { s.anims.stop(); s.setFrame((pose === 'hidden' || pose === 'dead' ? undefined : childPoseFrame(k.look, pose, k.facing)) ?? (pose === 'sleep' || pose === 'dead' ? 2 : k.facing)); }
      if (k.c.fate !== 'carried') s.setDepth(s.y - FEET);
      continue;
    }
    showPose(k, pose, player);
    if (stopped) { s.anims.stop(); s.setFrame(k.facing); continue; }
    const a = k.c.fate === 'camp' && world ? { x: world.camp.x, y: world.camp.y, r: HOME_RADIUS } : childAnchor(m?.spot, home);
    // Far away (mother carried off to camp, reload): appear beside her instead of crossing the map.
    if (Math.hypot(a.x - x, a.y - y) > 320) { s.setPosition(a.x + 10, a.y + 10 + FEET); k.tx = a.x + 10; k.ty = a.y + 10; continue; }
    const rnd = () => { k.seed = k.seed * 16807 % 2147483647; return k.seed / 2147483647; };
    const clear = (px: number, py: number) => !obstacles?.getChildren().some(o => {
      const b = (o as Phaser.Physics.Arcade.Sprite).body;
      return b && px + 4 > b.x && px - 4 < b.x + b.width && py + 2 > b.y && py - 2 < b.y + b.height;
    });
    const outside = Math.hypot(a.x - x, a.y - y) > a.r;
    // Spawned or pushed into a hut footprint: let the child walk out instead of freezing.
    const stuck = !clear(x, y);
    if (time > k.next || (outside && time > k.until)) {
      k.tx = x; k.ty = y;
      for (let t = 0; t < 12; t++) {
        const ang = rnd() * Math.PI * 2, r = rnd() * a.r * 0.8;
        const nx = a.x + Math.cos(ang) * r, ny = a.y + 10 + Math.sin(ang) * r * 0.7;
        if ([0.33, 0.66, 1].every(f => (stuck && f < 1) || clear(x + (nx - x) * f, y + (ny - y) * f))) { k.tx = nx; k.ty = ny; break; }
      }
      k.until = time + 2600; k.next = time + 2500 + rnd() * 3500;
    }
    const dx = k.tx - x, dy = k.ty - y, d = Math.hypot(dx, dy);
    if (time < k.until && d > 2) {
      const step = Math.min(d, CHILD_SPEED * (outside ? 2.2 : 1) * dt / 1000);
      const nx = x + dx / d * step, ny = y + dy / d * step;
      if (!clear(nx, ny) && !outside && !stuck) { k.until = 0; s.anims.stop(); s.setFrame(k.facing); continue; }
      s.setPosition(nx, ny + FEET);
      k.facing = (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8;
      if (CHILD_WALKS[k.look]) s.play(`child-${k.look}-walk-${k.facing}`, true);
      else s.setFrame(k.facing).setY(ny + FEET - (Math.floor(time / 120) % 2)); // idle-only look: a small toddling hop
    } else { s.anims.stop(); s.setFrame(k.facing); }
    s.setDepth(s.y - FEET);
  }
}
